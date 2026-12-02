// Scoring engine for ES 3808-1:2014 re-assessment.
// answers: { [itemId]: { [partIndex]: optionIndex | true } }   mand: { [reqId]: true | false }
const ENGINE = (() => {
  const partMax = p => p[0] === 't' ? p[1] : Math.max(...p[2].map(o => o[0]));
  const partScore = (p, v) => {
    if (p[0] === 't') return v === true ? p[1] : 0;
    return (v === undefined || v === null || v === '' || !p[2][v]) ? 0 : p[2][v][0];
  };
  const applies = (item, hotel) => item.appliesIf !== 'floors3' || Number(hotel?.floors || 0) >= 3;
  const itemMax = item => Math.min(item.max, item.parts.reduce((s, p) => s + partMax(p), 0));
  const starLabel = s => s >= 6 ? '5★ Deluxe' : s >= 1 ? s + '★' : 'Not rated (Basic)';

  function itemResult(item, ans = {}, hotel) {
    if (!applies(item, hotel)) return { na: true, score: 0, max: 0, answered: true, fail: false };
    const max = itemMax(item);
    let raw = 0, answered = false, fail = false, levelPts = null;
    item.parts.forEach((p, i) => {
      const v = ans[i];
      if (p[0] === 'p' && p[1] === 'Level') levelPts = partScore(p, v);
      if (v !== undefined && v !== null && v !== '') answered = true;
      raw += partScore(p, v);
      if (p[0] === 'p' && v !== undefined && v !== null && v !== '' && p[2][v] && p[2][v][1].startsWith('!')) fail = true;
    });
    // checklist-only items count as answered once opened (all-unticked is a valid answer)
    if (item.parts.every(p => p[0] === 't')) answered = ans.__seen === true || answered;
    return { na: false, score: Math.min(raw, max), max, answered, fail, levelPts };
  }

  function gradeFromPct(pct, thresholds) {
    for (const t of thresholds) if (pct >= t.min) return t.star;
    return 0;
  }

  function mandatoryStatus(std, hotel, mand = {}) {
    return std.mandatory.map(r => {
      let met = mand[r.id];
      if (r.auto === 'rooms') met = Number(hotel?.rooms || 0) >= 10;
      return { ...r, met: met === true ? true : met === false ? false : null };
    });
  }
  // highest star whose compulsory requirements are all met (unknown counts as not met)
  function mandatoryCap(reqs) {
    let cap = 6;
    for (const r of reqs) if (r.met !== true) cap = Math.min(cap, Math.min(...r.stars) - 1);
    return Math.max(cap, 0);
  }

  function evaluate(std, hotel, assessment) {
    const answers = assessment?.answers || {};
    const sec = Object.fromEntries(std.sections.map(s => [s.id, { score: 0, max: 0 }]));
    const cats = std.categories.map(c => {
      let score = 0, max = 0, answered = 0, total = 0;
      const items = c.items.map(it => {
        const r = itemResult(it, answers[it.id], hotel);
        if (!r.na) { score += r.score; max += r.max; total++; if (r.answered) answered++; }
        return { item: it, ...r };
      });
      sec[c.section].score += score; sec[c.section].max += max;
      return { cat: c, score, max, pct: max ? 100 * score / max : 0, items, answered, total };
    });
    for (const s of Object.values(sec)) s.pct = s.max ? 100 * s.score / s.max : 0;
    const secGrades = Object.fromEntries(Object.entries(sec).map(([k, s]) => [k, gradeFromPct(s.pct, std.thresholds)]));
    const pointsStar = Math.min(...Object.values(secGrades));
    const reqs = mandatoryStatus(std, hotel, assessment?.mand);
    const cap = mandatoryCap(reqs);
    const achieved = Math.min(pointsStar, cap);
    const fails = cats.flatMap(c => c.items.filter(i => i.fail).map(i => ({ cat: c.cat, item: i.item })));
    const current = Number(hotel?.currentStar || 0);
    const verdict = achieved < current ? 'below' : achieved > current ? 'above' : 'same';
    const total = { score: cats.reduce((s, c) => s + c.score, 0), max: cats.reduce((s, c) => s + c.max, 0) };
    total.pct = total.max ? 100 * total.score / total.max : 0;
    const answeredItems = cats.reduce((s, c) => s + c.answered, 0), totalItems = cats.reduce((s, c) => s + c.total, 0);
    return { cats, sec, secGrades, pointsStar, reqs, cap, achieved, current, verdict, fails, total,
      complete: answeredItems === totalItems && reqs.every(r => r.met !== null), answeredItems, totalItems,
      remedy: fails.length > 0 };
  }

  // What a hotel must do to reach `target` stars.
  function gapTo(std, ev, target) {
    const t = std.thresholds.find(x => x.star === target);
    if (!t) return null;
    const reqs = ev.reqs.filter(r => r.stars.includes(target) && r.met !== true);
    const sections = std.sections.map(s => {
      const x = ev.sec[s.id];
      const need = Math.max(0, Math.ceil(t.min / 100 * x.max - x.score - 1e-9));
      // improvement opportunities in this section, largest gain first
      const opps = ev.cats.filter(c => c.cat.section === s.id).flatMap(c => c.items
        .filter(i => !i.na && i.score < i.max)
        .map(i => ({ cat: c.cat, item: i.item, score: i.score, max: i.max, gain: i.max - i.score, next: nextStep(i.item, i) })))
        .sort((a, b) => b.gain - a.gain);
      const picked = []; let acc = 0;
      for (const o of opps) { if (acc >= need && picked.length >= 5) break; picked.push(o); acc += o.gain; }
      return { sec: s, need, pct: x.pct, min: t.min, picks: need > 0 ? picked : [], reachable: acc >= need };
    });
    return { target, label: t.label, reqs, sections,
      ok: reqs.length === 0 && sections.every(s => s.need === 0) };
  }
  // first better option for a graded item (what to aim for next)
  function nextStep(item, r) {
    const lv = item.parts.find(p => p[0] === 'p' && p[1] === 'Level');
    if (!lv) return null;
    const cur = r.levelPts || 0;
    const better = lv[2].filter(o => o[0] > cur).sort((a, b) => a[0] - b[0])[0];
    return better ? { pts: better[0], text: better[1].replace(/^!/, '') } : null;
  }

  return { evaluate, gapTo, itemResult, itemMax, starLabel, partMax, partScore, applies };
})();
if (typeof module !== 'undefined') module.exports = { ENGINE };
