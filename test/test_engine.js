const { STANDARD } = require('../src/standard.js');
const { ENGINE } = require('../src/engine.js');
const assert = require('assert');
// helper: answer every item at a given "fraction" of quality: best (index 0) or ticks all
function answersAt(levelIdx, tickAll) {
  const a = {};
  for (const c of STANDARD.categories) for (const it of c.items) {
    a[it.id] = { __seen: true };
    it.parts.forEach((p, i) => {
      if (p[0] === 't') a[it.id][i] = tickAll;
      else a[it.id][i] = Math.min(levelIdx, p[2].length - 1);
    });
  }
  return a;
}
const allMand = v => Object.fromEntries(STANDARD.mandatory.map(r => [r.id, v]));
const hotel = { rooms: 60, floors: 5, currentStar: 3 };

// maxima
const maxes = STANDARD.categories.map(c => [c.name, c.items.reduce((s, i) => s + ENGINE.itemMax(i), 0), c.docMax]);
console.table(maxes);

// 1. perfect hotel -> deluxe
let ev = ENGINE.evaluate(STANDARD, hotel, { answers: answersAt(0, true), mand: allMand(true) });
console.log('perfect', ev.sec.S1.pct.toFixed(1), ev.sec.S2.pct.toFixed(1), ev.achieved, ev.verdict, ev.complete);
assert.equal(ev.achieved, 6); assert.equal(ev.verdict, 'above'); assert.ok(ev.complete);

// 2. same but missing dry cleaning -> capped at 3
ev = ENGINE.evaluate(STANDARD, hotel, { answers: answersAt(0, true), mand: { ...allMand(true), m_drycl: false } });
assert.equal(ev.cap, 3); assert.equal(ev.achieved, 3); assert.equal(ev.verdict, 'same');

// 3. missing entry requirement -> 0
ev = ENGINE.evaluate(STANDARD, hotel, { answers: answersAt(0, true), mand: { ...allMand(true), m_statutory: false } });
assert.equal(ev.achieved, 0); assert.equal(ev.verdict, 'below');

// 4. rooms auto: 8 rooms -> 0
ev = ENGINE.evaluate(STANDARD, { ...hotel, rooms: 8 }, { answers: answersAt(0, true), mand: allMand(true) });
assert.equal(ev.achieved, 0);

// 5. mid hotel: level index 3 everywhere, no ticks
ev = ENGINE.evaluate(STANDARD, hotel, { answers: answersAt(3, false), mand: allMand(true) });
console.log('mid', ev.sec.S1.pct.toFixed(1), ev.sec.S2.pct.toFixed(1), 'grades', ev.secGrades, 'achieved', ev.achieved, ev.verdict);
const gap = ENGINE.gapTo(STANDARD, ev, 3);
console.log('gap to 3★', gap.sections.map(s => [s.sec.id, s.need, s.picks.length, s.reachable]), gap.ok);
assert.ok(gap.sections.some(s => s.need > 0) || gap.ok);

// 6. unacceptable level -> remedy flag
const a = answersAt(1, true); const bld = STANDARD.categories[0].items[0]; a[bld.id][0] = 5;
ev = ENGINE.evaluate(STANDARD, hotel, { answers: a, mand: allMand(true) });
assert.ok(ev.remedy); assert.equal(ev.fails[0].item.id, 'ext.bld');

// 7. lifts N/A for 2-floor hotel: max S2 smaller
const e2 = ENGINE.evaluate(STANDARD, { ...hotel, floors: 2 }, { answers: {}, mand: {} });
const e5 = ENGINE.evaluate(STANDARD, hotel, { answers: {}, mand: {} });
assert.equal(e5.sec.S2.max - e2.sec.S2.max, 50);
assert.ok(!e5.complete);

// 8. section rule: strong S1, weak S2 -> min
const a8 = answersAt(0, true);
for (const c of STANDARD.categories.filter(c => c.section === 'S2')) for (const it of c.items) it.parts.forEach((p, i) => { a8[it.id][i] = p[0]==='t' ? false : p[2].length - 1; });
ev = ENGINE.evaluate(STANDARD, hotel, { answers: a8, mand: allMand(true) });
console.log('strong S1/weak S2', ev.secGrades, ev.achieved);
assert.equal(ev.achieved, Math.min(ev.secGrades.S1, ev.secGrades.S2));
// nextStep
const g = ENGINE.gapTo(STANDARD, ev, 4);
console.log('first pick', g.sections[1].picks[0]?.item.name, g.sections[1].picks[0]?.next);
console.log('ALL TESTS PASSED');
