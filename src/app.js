{
const S = STANDARD, E = ENGINE;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => new Date().toISOString().slice(0, 10);
const stars = n => n >= 6 ? '★★★★★ Deluxe' : n > 0 ? '★'.repeat(n) : '—';
const fmt = x => (Math.round(x * 10) / 10).toFixed(1);
const addMonths = (d, m) => { const x = new Date(d + 'T00:00:00'); x.setMonth(x.getMonth() + m); return x.toISOString().slice(0, 10); };
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); };

// ---------- inventory fields registered for each hotel ----------
const INV = [
  ['rooms', 'Guest rooms (total)'], ['suites', 'Suites'], ['singles', 'Single rooms'], ['doubles', 'Double/twin rooms'],
  ['beds', 'Beds'], ['floors', 'Floors (storeys)'], ['lifts', 'Guest lifts'], ['staff', 'Full-time staff'],
  ['restaurants', 'Restaurants'], ['bars', 'Bars'], ['diningSeats', 'Dining seats'], ['meetingRooms', 'Meeting/conference rooms'],
  ['meetingCap', 'Largest meeting room (persons)'], ['parking', 'Parking spaces'], ['minRoomM2', 'Smallest room size (m²)'], ['yearBuilt', 'Year built'],
  ['yearRenovated', 'Last renovation (year)'],
];
const FAC = [['pool', 'Swimming pool'], ['gym', 'Gym'], ['spa', 'Spa / sauna / steam'], ['business', 'Business centre'], ['smokingRoom', 'Smoking room'],
  ['roomService', 'Room service'], ['dryClean', 'Dry cleaning'], ['airportShuttle', 'Airport shuttle'], ['cctv', 'CCTV'], ['generator', 'Standby generator']];

// ---------- data store: shared db, local fallback ----------
const st = { hotels: {}, assess: {}, db: null, canWrite: true, ready: false, view: 'dashboard', hotelId: null, assessId: null, cat: 'mand', editing: null, q: '', fv: '' };
const queues = {};
function persistLocal() { try { localStorage.setItem('hsr-data', JSON.stringify({ hotels: st.hotels, assess: st.assess })); } catch (e) {} }
async function save(col, id, obj) {
  const key = col + '/' + id;
  (col === 'hotels' ? st.hotels : st.assess)[id] = obj;
  if (!st.db) { persistLocal(); return; }
  const prev = queues[key] || Promise.resolve();
  queues[key] = prev.then(() => st.db.collection(col).doc(id).set(JSON.parse(JSON.stringify(obj)))).catch(e => {
    if (e && e.code === 'invalid_argument') { st.canWrite = false; render(); toast('You have view-only access – changes are not saved.'); }
    else if (e && e.code === 'quota_exceeded') toast('Storage is full: ' + (e.message || 'delete old records'));
    else toast('Could not save – will retry on next change.');
  });
  return queues[key];
}
async function remove(col, id) {
  delete (col === 'hotels' ? st.hotels : st.assess)[id];
  if (!st.db) { persistLocal(); return; }
  try { await st.db.collection(col).doc(id).delete(); } catch (e) { toast('Delete failed.'); }
}
const pending = {};
function saveSoon(col, id, obj) { clearTimeout(pending[id]); pending[id] = setTimeout(() => save(col, id, obj), 700); }

// REST backend (self-hosted server, e.g. Render): same document model over /api
async function initApi() {
  const j = async (url, opt) => { const r = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...opt }); if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.json(); };
  let rev = -1;
  const pull = async () => {
    try {
      const x = await j('api/rev'); if (x.rev === rev) return;
      const d = await j('api/state'); rev = d.rev; st.hotels = d.hotels; st.assess = d.assessments;
      if (d.city) document.querySelector('.top small').textContent = d.city + ' · inspection against ES 3808-1:2014 · Hotels – Rating Requirements and Classification';
      $('#conn').textContent = 'Server database · live'; st.ready = true; if (!isTyping()) render();
    } catch (e) { $('#conn').textContent = 'Server not reachable – retrying'; st.ready = true; render(); }
  };
  st.db = { collection: col => ({ doc: id => ({
    set: obj => j(`api/${col}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(obj) }),
    delete: () => j(`api/${col}/${encodeURIComponent(id)}`, { method: 'DELETE' }) }) }) };
  st.pull = pull; await pull(); setInterval(pull, 8000);
}
async function initStore() {
  if (window.HSR_BACKEND === 'api') return initApi();
  let db = null;
  try { db = await window.claude?.use?.('db'); } catch (e) { db = null; }
  if (!db) {
    try { const d = JSON.parse(localStorage.getItem('hsr-data') || '{}'); st.hotels = d.hotels || {}; st.assess = d.assess || {}; } catch (e) {}
    $('#conn').textContent = 'Offline copy – shared database not available in this view';
    st.ready = true; render(); return;
  }
  st.db = db;
  try { const u = await window.claude.use('user'); const w = u ? await u.can('data.write') : null; if (w === false) st.canWrite = false; } catch (e) {}
  let got = 0;
  const timer = setTimeout(() => { $('#conn').textContent = 'Shared database not reachable yet – data may be out of date'; st.ready = true; render(); }, 10000);
  const sub = (col, target) => db.collection(col).onSnapshot(snap => {
    const o = {}; snap.docs.forEach(d => { if (d.exists) o[d.id] = d.data(); });
    st[target] = o;
    if (!snap.metadata.fromCache && ++got >= 2) { clearTimeout(timer); $('#conn').textContent = st.canWrite ? 'Shared database · live' : 'Shared database · view only'; }
    st.ready = true; if (!isTyping()) render();
  }, e => { clearTimeout(timer); $('#conn').textContent = 'Database error: ' + (e.code || 'unavailable'); st.ready = true; render(); });
  sub('hotels', 'hotels'); sub('assessments', 'assess');
}
const isTyping = () => { const a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /text|number|date|email|search/.test(a.type))); };

// ---------- helpers ----------
const hotelList = () => Object.entries(st.hotels).map(([id, h]) => ({ id, ...h })).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
const assessOf = hid => Object.entries(st.assess).map(([id, a]) => ({ id, ...a })).filter(a => a.hotelId === hid).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.updatedAt || 0) - (a.updatedAt || 0));
const latestFinal = hid => assessOf(hid).find(a => a.status === 'final');
const hotelFor = a => { const h = st.hotels[a.hotelId] || {}; return { ...h, currentStar: a.curStar ?? h.currentStar }; };
const evalA = a => E.evaluate(S, hotelFor(a), a);
const verdictText = v => v === 'below' ? 'Below current rating' : v === 'above' ? 'Eligible for higher rating' : 'Rating confirmed';
const ro = () => !st.canWrite;

// ---------- routing ----------
const VIEWS = ['dashboard', 'hotels', 'hotel', 'assess', 'report', 'standard'];
function go(v) { if (location.hash !== '#' + v) location.hash = v; else { st.view = v; render(); } }
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); st.view = VIEWS.includes(v) ? v : 'dashboard'; render(); });

function render() {
  const v = st.view;
  document.querySelectorAll('#nav a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + (v === 'hotel' ? 'hotels' : v) ? 'page' : 'false'));
  if (!st.ready) return;
  const app = $('#app');
  app.innerHTML = v === 'hotels' ? vHotels() : v === 'hotel' ? vHotel() : v === 'assess' ? vAssess() : v === 'report' ? vReport() : v === 'standard' ? vStandard() : vDash();
  if (v === 'report' || v === 'dashboard') app.querySelectorAll('[data-w]').forEach(el => el.style.width = el.dataset.w + '%');
}

// ---------- dashboard ----------
function vDash() {
  const hs = hotelList();
  if (!hs.length) return emptyState();
  const rows = hs.map(h => { const a = latestFinal(h.id); return { h, a, ev: a ? evalA(a) : null }; });
  const done = rows.filter(r => r.ev);
  const below = done.filter(r => r.ev.verdict === 'below'), above = done.filter(r => r.ev.verdict === 'above');
  const remedy = done.filter(r => r.ev.remedy);
  const drafts = hs.filter(h => !latestFinal(h.id) && assessOf(h.id).length).length;
  // matrix current x achieved
  const lv = [0, 1, 2, 3, 4, 5, 6];
  const mx = lv.map(c => lv.map(x => done.filter(r => r.ev.current === c && r.ev.achieved === x).length));
  const usedC = lv.filter(c => mx[c].some(n => n)), usedX = lv.filter(x => lv.some(c => mx[c][x]));
  // weakest categories
  const catAvg = S.categories.map(c => { const v = done.map(r => r.ev.cats.find(x => x.cat.id === c.id)).filter(x => x && x.max); return { c, pct: v.length ? v.reduce((s, x) => s + x.pct, 0) / v.length : null }; }).filter(x => x.pct !== null).sort((a, b) => a.pct - b.pct);
  const failReq = {}; done.forEach(r => r.ev.reqs.filter(q => q.met === false && q.stars.includes(Math.max(1, r.ev.current))).forEach(q => failReq[q.text] = (failReq[q.text] || 0) + 1));
  const topReq = Object.entries(failReq).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const line = r => `<tr><td><a href="#report" data-open-report="${esc(r.a.id)}">${esc(r.h.name)}</a></td><td>${esc(r.h.subcity || '')}</td><td class="n"><span class="stars">${stars(r.ev.current)}</span></td><td class="n"><span class="stars">${stars(r.ev.achieved)}</span></td><td class="n">${fmt(r.ev.sec.S1.pct)}% / ${fmt(r.ev.sec.S2.pct)}%</td><td>${r.ev.remedy ? 'Fix by ' + esc(addMonths(r.a.date, S.remedyMonths)) : ''}</td></tr>`;
  const tbl = (list, empty) => list.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Hotel</th><th>Sub-city</th><th class="n">Current</th><th class="n">Assessed</th><th class="n">Sec 1 / Sec 2</th><th>Remedy</th></tr></thead><tbody>${list.map(line).join('')}</tbody></table></div>` : `<p class="note">${empty}</p>`;
  return `<div class="kpis">
    <div class="kpi"><b>${hs.length}</b><span>Hotels registered</span></div>
    <div class="kpi"><b>${done.length}</b><span>With a final assessment</span></div>
    <div class="kpi pk"><b>${below.length}</b><span>Below their current star</span></div>
    <div class="kpi em"><b>${above.length}</b><span>Eligible to apply for a higher star</span></div>
    <div class="kpi"><b>${remedy.length}</b><span>Under the 3-month remedy rule</span></div>
    <div class="kpi"><b>${hs.length - done.length}</b><span>Not yet assessed${drafts ? ` (${drafts} in progress)` : ''}</span></div></div>
  <div class="two"><section class="panel"><h2>Current vs assessed star</h2><p class="note">Rows: star held today. Columns: star the assessment supports. Pink cells lose a star; green cells qualify for more.</p>
    ${done.length ? `<div class="scroll"><table class="mx"><thead><tr><th>Held ↓ / Assessed →</th>${usedX.map(x => `<th>${x >= 6 ? '5★D' : x ? x + '★' : 'Basic'}</th>`).join('')}</tr></thead><tbody>${usedC.map(c => `<tr><th>${c >= 6 ? '5★D' : c ? c + '★' : 'None'}</th>${usedX.map(x => { const n = mx[c][x]; return `<td class="${!n ? '' : x < c ? 'hl' : x > c ? 'up' : 'eq'}">${n || ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="note">No final assessments yet.</p>'}</section>
  <section class="panel"><h2>Weakest areas across the city</h2><p class="note">Average score by category in the latest final assessments.</p>
    <div class="hbars">${catAvg.map(x => `<div class="r"><span>${esc(x.c.name)}</span><div class="t2"><i data-w="${x.pct.toFixed(1)}"></i></div><b class="n">${Math.round(x.pct)}%</b></div>`).join('') || '<p class="note">No data yet.</p>'}</div>
    ${topReq.length ? `<h3 style="margin-top:16px">Most-missed compulsory requirements</h3><ul>${topReq.map(([t, n]) => `<li>${esc(t)} – <b>${n}</b></li>`).join('')}</ul>` : ''}</section></div>
  <section style="margin-top:24px"><h2>Below current rating</h2>${tbl(below, 'No hotel is below its rating.')}</section>
  <section style="margin-top:24px"><h2>Recommended to apply for a higher star</h2>${tbl(above, 'No hotel currently qualifies for a higher star.')}</section>`;
}
function emptyState() {
  return `<div class="empty"><h2>No hotels registered yet</h2><p>Register each hotel with what it has, then run a full assessment against ES 3808-1:2014.</p>
  <div class="bar" style="justify-content:center"><button class="btn pri" data-act="new-hotel" ${ro() ? 'disabled' : ''}>Register a hotel</button><button class="btn" data-act="sample" ${ro() ? 'disabled' : ''}>Add a sample hotel to try it</button></div></div>`;
}

// ---------- hotel register ----------
function vHotels() {
  const hs = hotelList();
  if (!hs.length) return emptyState();
  const q = st.q.toLowerCase();
  const rows = hs.map(h => { const a = latestFinal(h.id), ev = a ? evalA(a) : null, any = assessOf(h.id)[0]; return { h, a, ev, any }; })
    .filter(r => (!q || [r.h.name, r.h.subcity, r.h.licence, r.h.woreda].join(' ').toLowerCase().includes(q)) && (!st.fv || (st.fv === 'none' ? !r.ev : r.ev && r.ev.verdict === st.fv)));
  return `<div class="bar"><h2 class="grow">Hotel register</h2><button class="btn pri" data-act="new-hotel" ${ro() ? 'disabled' : ''}>Register hotel</button></div>
  <div class="bar"><input type="search" id="q" placeholder="Search name, sub-city, licence…" value="${esc(st.q)}" aria-label="Search hotels" style="max-width:340px">
  <select id="fv" aria-label="Filter by result" style="max-width:240px"><option value="">All results</option><option value="below" ${st.fv === 'below' ? 'selected' : ''}>Below current rating</option><option value="same" ${st.fv === 'same' ? 'selected' : ''}>Rating confirmed</option><option value="above" ${st.fv === 'above' ? 'selected' : ''}>Eligible for higher</option><option value="none" ${st.fv === 'none' ? 'selected' : ''}>Not yet assessed</option></select></div>
  <div class="scroll"><table class="stack"><thead><tr><th>Hotel</th><th>Sub-city / woreda</th><th class="n">Rooms</th><th class="n">Current</th><th class="n">Assessed</th><th>Result</th><th>Actions</th></tr></thead><tbody>
  ${rows.map(r => `<tr><td><b>${esc(r.h.name)}</b><br><span class="note">Licence ${esc(r.h.licence || '—')}</span></td><td>${esc(r.h.subcity || '')} ${r.h.woreda ? '· W' + esc(r.h.woreda) : ''}</td><td class="n">${esc(r.h.rooms || '—')}</td>
  <td class="n"><span class="stars">${stars(Number(r.h.currentStar || 0))}</span></td><td class="n">${r.ev ? `<span class="stars">${stars(r.ev.achieved)}</span>` : '—'}</td>
  <td>${r.ev ? `<span class="pill p-${r.ev.verdict}">${verdictText(r.ev.verdict)}</span>` : r.any ? '<span class="pill p-draft">Draft in progress</span>' : '<span class="note">Not assessed</span>'}</td>
  <td><div class="bar" style="margin:0;gap:6px"><button class="btn sm" data-edit="${esc(r.h.id)}">Profile</button><button class="btn sm em" data-assess="${esc(r.h.id)}" ${ro() ? 'disabled' : ''}>${r.any && r.any.status !== 'final' ? 'Continue' : 'Assess'}</button>${r.a ? `<button class="btn sm" data-open-report="${esc(r.a.id)}">Report</button>` : ''}</div></td></tr>`).join('')}
  </tbody></table></div>${rows.length ? '' : '<p class="note">No hotels match.</p>'}`;
}
function vHotel() {
  const h = st.editing || {};
  const inp = (k, lab, type = 'text', extra = '') => `<label class="f">${lab}<input type="${type}" name="${k}" value="${esc(h[k] ?? '')}" ${extra} ${ro() ? 'disabled' : ''}></label>`;
  const hist = h.id ? assessOf(h.id) : [];
  return `<form id="hform"><div class="bar"><h2 class="grow">${h.id ? esc(h.name || 'Hotel profile') : 'Register a hotel'}</h2><button type="button" class="btn" data-act="back-hotels">Back to register</button><button class="btn pri" ${ro() ? 'disabled' : ''}>Save hotel</button></div>
  <fieldset><legend>Identity and licence</legend><div class="grid">${inp('name', 'Hotel name *', 'text', 'required')}${inp('licence', 'Licence / registration no.')}${inp('subcity', 'Sub-city')}${inp('woreda', 'Woreda')}${inp('address', 'Address / location')}${inp('phone', 'Phone')}${inp('email', 'Email', 'email')}${inp('owner', 'Owner / company')}${inp('gm', 'General manager')}</div></fieldset>
  <fieldset><legend>Rating held today</legend><div class="grid"><label class="f">Current star<select name="currentStar" ${ro() ? 'disabled' : ''}>${[0, 1, 2, 3, 4, 5, 6].map(s => `<option value="${s}" ${Number(h.currentStar || 0) === s ? 'selected' : ''}>${s >= 6 ? '5★ Deluxe' : s ? s + '★' : 'Not rated'}</option>`).join('')}</select></label>${inp('awarded', 'Date awarded', 'date')}${inp('certNo', 'Rating certificate no.')}</div></fieldset>
  <fieldset><legend>What the hotel has (inventory)</legend><div class="grid">${INV.map(([k, l]) => inp(k, l, 'number', 'min="0" step="any"')).join('')}</div>
  <p class="plabel">Facilities and services on site</p><div class="grid">${FAC.map(([k, l]) => `<label class="opt"><input type="checkbox" name="fac_${k}" ${h.fac?.[k] ? 'checked' : ''} ${ro() ? 'disabled' : ''}><span>${l}</span></label>`).join('')}</div>
  <label class="f" style="margin-top:10px">Other notes<textarea name="notes" ${ro() ? 'disabled' : ''}>${esc(h.notes || '')}</textarea></label></fieldset>
  ${h.id ? `<fieldset><legend>Assessment history</legend>${hist.length ? `<table><tbody>${hist.map(a => { const ev = evalA(a); return `<tr><td>${esc(a.date)}</td><td>${esc(a.inspector || '')}</td><td>${a.status === 'final' ? `<span class="pill p-${ev.verdict}">${stars(ev.achieved)} · ${verdictText(ev.verdict)}</span>` : '<span class="pill p-draft">Draft</span>'}</td><td><button type="button" class="btn sm" data-open-assess="${esc(a.id)}">Open</button> <button type="button" class="btn sm" data-open-report="${esc(a.id)}">Report</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="note">No assessments yet.</p>'}</fieldset>
  <div class="bar"><button type="button" class="btn del" data-act="del-hotel" ${ro() ? 'disabled' : ''}>${st.confirmDel ? 'Click again to delete hotel and its assessments' : 'Delete hotel'}</button></div>` : ''}</form>`;
}

// ---------- assessment ----------
function curAssess() { return st.assessId && st.assess[st.assessId] ? { id: st.assessId, ...st.assess[st.assessId] } : null; }
function vAssess() {
  const a = curAssess();
  if (!a) {
    const hs = hotelList();
    if (!hs.length) return emptyState();
    return `<h2>Start or continue an assessment</h2><p class="note">Choose the hotel. The assessment is done in full against every criterion, regardless of the star it holds today.</p>
    <div class="scroll"><table class="stack"><thead><tr><th>Hotel</th><th class="n">Current</th><th>Latest</th><th></th></tr></thead><tbody>${hs.map(h => { const x = assessOf(h.id)[0]; return `<tr><td>${esc(h.name)}</td><td class="n"><span class="stars">${stars(Number(h.currentStar || 0))}</span></td><td>${x ? esc(x.date) + (x.status === 'final' ? ' · final' : ' · draft') : '—'}</td><td><button class="btn sm em" data-assess="${esc(h.id)}" ${ro() ? 'disabled' : ''}>${x && x.status !== 'final' ? 'Continue draft' : 'New assessment'}</button></td></tr>`; }).join('')}</tbody></table></div>`;
  }
  const h = hotelFor(a), ev = evalA(a), fin = a.status === 'final', dis = (ro() || fin) ? 'disabled' : '';
  const catBtn = (id, name, sub) => `<button data-cat="${id}" aria-current="${st.cat === id}"><span>${esc(name)}</span><small>${sub}</small></button>`;
  const mandMet = ev.reqs.filter(r => r.met !== null).length;
  const nav = catBtn('mand', 'Compulsory requirements', `${mandMet}/${ev.reqs.length}`) +
    S.sections.map(s => `<div class="sec">${esc(s.name)}</div>` + ev.cats.filter(c => c.cat.section === s.id).map(c => catBtn(c.cat.id, c.cat.no + '. ' + c.cat.name, `${c.answered}/${c.total} · ${c.score}/${c.max}`)).join('')).join('');
  let body;
  if (st.cat === 'mand') {
    body = `<h2>Compulsory requirements</h2><p class="note">Each must be met for the star levels shown. A requirement not met caps the result below that level, whatever the points. Room count is taken from the hotel profile.</p>` +
      ev.reqs.map(r => `<div class="req"><div class="t"><b>${esc(r.cat)}</b> · ${esc(r.text)}<br><span class="note">Required for ${r.stars.length >= 6 ? 'all stars' : r.stars.filter(s => s < 6).map(s => s + '★').join(', ')}</span></div>
      ${r.auto ? `<span class="pill ${r.met ? 'p-above' : 'p-below'}">${r.met ? 'Met' : 'Not met'} (${esc(h.rooms || 0)} rooms)</span>` :
      `<div class="seg" role="group" aria-label="${esc(r.text)}"><button class="y" aria-pressed="${r.met === true}" data-mand="${r.id}" data-v="1" ${dis}>Met</button><button class="n" aria-pressed="${r.met === false}" data-mand="${r.id}" data-v="0" ${dis}>Not met</button></div>`}</div>`).join('');
  } else {
    const c = ev.cats.find(x => x.cat.id === st.cat) || ev.cats[0];
    const ans = a.answers || {};
    body = `<div class="bar"><h2 class="grow">${c.cat.no}. ${esc(c.cat.name)}</h2><span class="sc">${c.score} / ${c.max} · ${Math.round(c.pct)}%</span></div>` + c.items.map(ir => {
      const it = ir.item, av = ans[it.id] || {};
      if (ir.na) return `<div class="item"><header><h3>${esc(it.name)}</h3><span class="note">Not applicable – building has fewer than 3 floors</span></header></div>`;
      const parts = it.parts.map((p, pi) => {
        if (p[0] === 't') return `<label class="opt"><input type="checkbox" data-it="${it.id}" data-p="${pi}" ${av[pi] === true ? 'checked' : ''} ${dis}><span class="pt">+${p[1]}</span><span>${esc(p[2])}</span></label>`;
        const name = `r_${it.id}_${pi}`;
        return `<div class="plabel">${esc(p[1] === 'Level' ? 'Choose the description that matches what you observe' : p[1])}</div>` + p[2].map((o, oi) => `<label class="opt ${o[1].startsWith('!') ? 'bad' : ''}"><input type="radio" name="${name}" data-it="${it.id}" data-p="${pi}" value="${oi}" ${String(av[pi]) === String(oi) ? 'checked' : ''} ${dis}><span class="pt">${o[0]}</span><span>${esc(o[1].replace(/^!/, ''))}${o[1].startsWith('!') ? ' <b>(unacceptable)</b>' : ''}</span></label>`).join('') +
          (p[1] !== 'Level' ? `<label class="opt"><input type="radio" name="${name}" data-it="${it.id}" data-p="${pi}" value="" ${av[pi] === undefined || av[pi] === '' || av[pi] === null ? 'checked' : ''} ${dis}><span class="pt">0</span><span>None / not provided</span></label>` : '');
      }).join('');
      return `<div class="item ${ir.fail ? 'fail' : ''}"><header><h3>${esc(it.name)}</h3><span class="sc">${ir.score} / ${ir.max}</span></header>${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}${parts}
      <label class="f" style="margin-top:8px">Evidence / observation<textarea data-note="${it.id}" ${dis}>${esc(a.notes?.[it.id] || '')}</textarea></label></div>`;
    }).join('');
  }
  return `<div class="bar"><h2 class="grow">${esc(h.name || 'Hotel')} <span class="stars" style="font-size:16px">${stars(Number(h.currentStar || 0))} held</span></h2>
    <label class="f" style="max-width:170px">Date<input type="date" id="adate" value="${esc(a.date)}" ${dis}></label>
    <label class="f" style="max-width:240px">Inspector(s)<input type="text" id="ainsp" value="${esc(a.inspector || '')}" ${dis}></label></div>
  <div class="live" aria-live="polite"><span>Section 1 <b>${fmt(ev.sec.S1.pct)}%</b></span><span>Section 2 <b>${fmt(ev.sec.S2.pct)}%</b></span><span>Points support <b>${E.starLabel(ev.pointsStar)}</b></span><span>Compulsory cap <b>${E.starLabel(ev.cap)}</b></span>
    <span>Result <b class="stars">${ev.achieved ? stars(ev.achieved) : 'Not rated'}</b></span><span class="pill p-${ev.verdict}">${verdictText(ev.verdict)}</span><span class="note">${ev.answeredItems}/${ev.totalItems} criteria · ${fin ? 'Final' : 'Draft – saved automatically'}</span>
    <span class="grow"></span>${fin ? `<button class="btn sm" data-act="reopen" ${ro() ? 'disabled' : ''}>Reopen</button>` : `<button class="btn sm em" data-act="finalise" ${ro() ? 'disabled' : ''}>Finalise</button>`}<button class="btn sm" data-open-report="${esc(a.id)}">View result</button></div>
  <div class="assess"><div class="cats">${nav}</div><div>${body}
  <div class="bar" style="margin-top:12px">${navNext()}</div></div></div>`;
}
function navNext() {
  const ids = ['mand', ...S.categories.map(c => c.id)], i = ids.indexOf(st.cat);
  return (i > 0 ? `<button class="btn" data-cat="${ids[i - 1]}">← Previous</button>` : '') + (i < ids.length - 1 ? `<button class="btn pri" data-cat="${ids[i + 1]}">Next →</button>` : `<button class="btn em" data-act="finalise" ${ro() ? 'disabled' : ''}>Finalise assessment</button>`);
}
function visitCat(id) {
  st.cat = id;
  const a = curAssess(); if (!a || a.status === 'final' || ro()) return;
  const c = S.categories.find(x => x.id === id); if (!c) return;
  const ans = a.answers = a.answers || {}; let ch = false;
  c.items.filter(it => it.parts.every(p => p[0] === 't')).forEach(it => { ans[it.id] = ans[it.id] || {}; if (!ans[it.id].__seen) { ans[it.id].__seen = true; ch = true; } });
  if (ch) { const { id: _, ...doc } = a; save('assessments', a.id, doc); }
}

// ---------- report ----------
function meter(label, pct, current) {
  return `<div class="meter"><div class="lab"><b>${label}</b><span>${fmt(pct)}%</span></div><div class="track"><div class="fill" data-w="${Math.min(100, pct).toFixed(1)}"></div>
  ${S.thresholds.map(t => `<div class="tick" style="left:${t.min}%" title="${t.label} ≥ ${t.min}%"><span>${t.star >= 6 ? '5★D' : t.star + '★'}</span></div>`).join('')}</div></div>`;
}
function gapHtml(ev, target, title) {
  const g = E.gapTo(S, ev, target); if (!g) return '';
  if (g.ok) return `<h3>${title}</h3><p>All compulsory requirements and section thresholds for ${g.label} are met.</p>`;
  return `<h3>${title}</h3>
  ${g.reqs.length ? `<p class="plabel">Compulsory requirements to put in place</p><ul>${g.reqs.map(r => `<li><b>${esc(r.cat)}:</b> ${esc(r.text)}${r.met === null ? ' <span class="note">(not yet checked)</span>' : ''}</li>`).join('')}</ul>` : ''}
  ${g.sections.filter(s => s.need > 0).map(s => `<p class="plabel">${esc(s.sec.name)}: ${fmt(s.pct)}% now, ${s.min}% needed – gain at least ${s.need} points. Biggest opportunities:</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Area</th><th>Criterion</th><th class="n">Now</th><th class="n">Possible</th><th>What to improve</th></tr></thead><tbody>
  ${s.picks.map(p => `<tr><td>${esc(p.cat.name)}</td><td>${esc(p.item.name)}</td><td class="n">${p.score}</td><td class="n">${p.max}</td><td>${p.next ? `Reach: ${esc(p.next.text)} (${p.next.pts} pts)` : 'Provide the missing facilities/services listed in this criterion'}</td></tr>`).join('')}
  </tbody></table></div>${s.reachable ? '' : '<p class="note">Even full marks in the remaining criteria would not close this gap.</p>'}`).join('')}`;
}
function vReport() {
  const a = curAssess();
  if (!a) return `<h2>Result &amp; recommendation</h2><p class="note">Open a hotel's assessment from the register or the dashboard to see its result.</p>`;
  const h = hotelFor(a), ev = evalA(a), cur = ev.current;
  const head = ev.verdict === 'below' ? `Scores below its ${E.starLabel(cur)} rating` : ev.verdict === 'above' ? `Qualifies for ${E.starLabel(ev.achieved)} – recommend applying` : `${E.starLabel(cur)} rating confirmed`;
  const why = ev.cap < ev.pointsStar ? `Points support ${E.starLabel(ev.pointsStar)}, but compulsory requirements limit the result to ${E.starLabel(ev.cap)}.` : `Both sections must reach the threshold; the lower section decides. Section 1 supports ${E.starLabel(ev.secGrades.S1)}, Section 2 supports ${E.starLabel(ev.secGrades.S2)}.`;
  let rec = '';
  if (ev.verdict === 'below') rec = gapHtml(ev, cur, `What ${esc(h.name)} must improve to keep ${E.starLabel(cur)}`);
  else if (ev.verdict === 'above') rec = `<p>The hotel meets every requirement for <b>${E.starLabel(ev.achieved)}</b>. Recommend it applies for regrading to ${E.starLabel(ev.achieved)}.</p>` + (ev.achieved < 6 ? gapHtml(ev, ev.achieved + 1, `Further path to ${E.starLabel(ev.achieved + 1)}`) : '');
  else rec = `<p>The hotel keeps its ${E.starLabel(cur)} rating.</p>` + (cur < 6 ? gapHtml(ev, cur + 1, `Path to ${E.starLabel(cur + 1)}`) : '');
  return `<div class="bar"><h2 class="grow">${esc(h.name)} · assessment of ${esc(a.date)}</h2><button class="btn" data-open-assess="${esc(a.id)}">Open assessment</button><button class="btn pri" data-act="copy">Copy report text</button></div>
  ${a.status !== 'final' ? '<div class="flag"><b>Draft.</b> This result is provisional until the assessment is finalised.</div>' : ''}
  ${!ev.complete ? `<div class="flag">${ev.totalItems - ev.answeredItems} criteria and ${ev.reqs.filter(r => r.met === null).length} compulsory requirements are not yet recorded; unrecorded items count as zero / not met.</div>` : ''}
  <div class="verdict ${ev.verdict}"><div class="big">${ev.achieved >= 6 ? '5★ D' : ev.achieved ? ev.achieved + '★' : 'Basic'}</div><div><h2>${head}</h2><p style="margin:.4em 0 0">Held today: <b>${E.starLabel(cur)}</b> · Assessed: <b>${E.starLabel(ev.achieved)}</b> · Total ${ev.total.score}/${ev.total.max} (${fmt(ev.total.pct)}%)</p><p style="margin:.3em 0 0">${why}</p></div></div>
  ${ev.remedy ? `<div class="flag"><b>3-month remedy rule.</b> ${ev.fails.length} criterion${ev.fails.length > 1 ? 'a are' : ' is'} at an unacceptable level: ${ev.fails.map(f => esc(f.item.name) + ' (' + esc(f.cat.name) + ')').join('; ')}. Grading is suspended until these are fixed to the inspectors' satisfaction, by <b>${esc(addMonths(a.date, S.remedyMonths))}</b>. If not fixed in time, the grading application is rejected.</div>` : ''}
  <div class="two"><section class="panel"><h3>Section scores against star thresholds</h3>${meter('Section 1 · Standard criteria', ev.sec.S1.pct)}${meter('Section 2 · Category-specific', ev.sec.S2.pct)}
  <p class="note">Thresholds: 5★ Deluxe 90%, 5★ 80%, 4★ 70%, 3★ 60%, 2★ 50%, 1★ 30%, in both sections.</p></section>
  <section class="panel"><h3>Compulsory requirements</h3>${ev.reqs.filter(r => r.met !== true).length ? `<ul>${ev.reqs.filter(r => r.met !== true).map(r => `<li><b>${r.met === false ? 'Not met' : 'Not checked'}</b> – ${esc(r.text)} <span class="note">(${r.stars.length >= 6 ? 'all stars' : r.stars.filter(s => s < 6).map(s => s + '★').join(', ')})</span></li>`).join('')}</ul>` : '<p>All compulsory requirements are met.</p>'}</section></div>
  <section style="margin-top:22px"><h2>Recommendation</h2>${rec}</section>
  <section style="margin-top:22px"><h2>Scores by category</h2><div class="scroll"><table class="stack"><thead><tr><th>Category</th><th>Section</th><th class="n">Score</th><th class="n">Max</th><th class="n">%</th></tr></thead><tbody>
  ${ev.cats.map(c => `<tr><td>${c.cat.no}. ${esc(c.cat.name)}</td><td>${c.cat.section === 'S1' ? 'Section 1' : 'Section 2'}</td><td class="n">${c.score}</td><td class="n">${c.max}</td><td class="n">${Math.round(c.pct)}%</td></tr>`).join('')}</tbody></table></div></section>`;
}
function reportText(a) {
  const h = hotelFor(a), ev = evalA(a), L = [];
  L.push(`HOTEL STAR RE-ASSESSMENT – ${S.code}`, `Hotel: ${h.name || ''} (licence ${h.licence || '—'}), ${h.subcity || ''}`, `Assessment date: ${a.date}  Inspector(s): ${a.inspector || ''}  Status: ${a.status}`, '',
    `Rating held: ${E.starLabel(ev.current)}   Assessed: ${E.starLabel(ev.achieved)}   Result: ${verdictText(ev.verdict)}`,
    `Section 1: ${fmt(ev.sec.S1.pct)}%   Section 2: ${fmt(ev.sec.S2.pct)}%   Total: ${ev.total.score}/${ev.total.max}`);
  if (ev.cap < ev.pointsStar) L.push(`Compulsory requirements cap the result at ${E.starLabel(ev.cap)}.`);
  if (ev.remedy) L.push('', `REMEDY: unacceptable criteria must be fixed by ${addMonths(a.date, S.remedyMonths)}: ` + ev.fails.map(f => f.item.name).join('; '));
  const unmet = ev.reqs.filter(r => r.met !== true); if (unmet.length) L.push('', 'Compulsory requirements not met:', ...unmet.map(r => ' - ' + r.text));
  const target = ev.verdict === 'below' ? ev.current : Math.min(6, ev.achieved + 1);
  const g = E.gapTo(S, ev, target);
  if (g && !g.ok) { L.push('', (ev.verdict === 'below' ? 'To keep ' : 'To reach ') + g.label + ':'); g.sections.filter(s => s.need).forEach(s => { L.push(` ${s.sec.name}: +${s.need} points needed`); s.picks.forEach(p => L.push(`  - ${p.cat.name} / ${p.item.name}: ${p.score}/${p.max}${p.next ? ' → ' + p.next.text : ''}`)); }); }
  if (ev.verdict === 'above') L.push('', `RECOMMENDATION: apply for regrading to ${E.starLabel(ev.achieved)}.`);
  L.push('', 'Category scores:', ...ev.cats.map(c => ` ${c.cat.no}. ${c.cat.name}: ${c.score}/${c.max}`));
  return L.join('\n');
}

// ---------- standard reference ----------
function vStandard() {
  return `<h2>${esc(S.code)} · ${esc(S.title)}</h2>
  <div class="two" style="margin-top:14px"><section class="panel"><h3>How the star is decided</h3><ol>
  <li>Every criterion is scored on site. Graded criteria: pick the description that matches. Checklist criteria: tick what is present.</li>
  <li>Section 1 (exterior, bedrooms, bathrooms) and Section 2 (all other categories) are scored as a percentage of their maximum.</li>
  <li>The star is the highest level whose minimum is reached in <b>both</b> sections: ${S.thresholds.map(t => `${t.label} ≥ ${t.min}%`).join(', ')}; below 30% is Basic.</li>
  <li>The result is then capped by the compulsory requirements for each level.</li>
  <li>A criterion at the unacceptable level gives 3 months to remedy, with grading suspended; if not fixed, the application is rejected.</li>
  <li>The result is compared with the star held today: below → improvement list; equal → confirmed; above → recommend applying for the higher star.</li></ol>
  <p class="note">The printed standard's subtotal boxes do not always equal the sum of their criteria (e.g. Bedrooms shows 317 but its criteria add to 282). This system uses the maximum actually achievable from the criteria, so percentages are fair. Lifts count only for buildings of 3 floors or more.</p></section>
  <section class="panel"><h3>Maximum points used</h3><table><tbody>${S.categories.map(c => `<tr><td>${c.no}. ${esc(c.name)}</td><td>${c.section === 'S1' ? 'Sec 1' : 'Sec 2'}</td><td class="n">${c.items.reduce((s, i) => s + E.itemMax(i), 0)}</td><td class="n note">doc ${c.docMax}</td></tr>`).join('')}</tbody></table></section></div>
  ${window.HSR_BACKEND === 'api' ? `<section class="panel" style="margin-top:22px"><h3>Backup and restore</h3><p class="note">Download a copy of every hotel and assessment regularly. Restoring replaces all current data with the file's contents.</p>
  <div class="bar"><a class="btn pri" href="api/export" download>Download backup (.json)</a><label class="btn" style="display:inline-flex;align-items:center">Restore from backup…<input type="file" id="importFile" accept="application/json,.json" hidden ${ro() ? 'disabled' : ''}></label></div></section>` : ''}
  <section style="margin-top:22px"><h3>Compulsory requirements by star</h3><div class="scroll"><table class="stack"><thead><tr><th>Area</th><th>Requirement</th>${[1, 2, 3, 4, 5].map(s => `<th class="n">${s}★</th>`).join('')}</tr></thead><tbody>${S.mandatory.map(r => `<tr><td>${esc(r.cat)}</td><td>${esc(r.text)}</td>${[1, 2, 3, 4, 5].map(s => `<td class="n">${r.stars.includes(s) ? '●' : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}

// ---------- actions ----------
function newAssessment(hid) {
  const draft = assessOf(hid).find(x => x.status !== 'final');
  if (draft) { st.assessId = draft.id; st.cat = 'mand'; go('assess'); return; }
  const h = st.hotels[hid]; const id = uid('a');
  save('assessments', id, { hotelId: hid, date: today(), inspector: '', status: 'draft', curStar: Number(h.currentStar || 0), answers: {}, mand: {}, notes: {}, updatedAt: Date.now() });
  st.assessId = id; st.cat = 'mand'; go('assess');
}
function sample() {
  const id = uid('h');
  save('hotels', id, { name: 'Sample: Entoto View Hotel', licence: 'SAMPLE-001', subcity: 'Bole', woreda: '03', currentStar: 3, rooms: 48, floors: 5, lifts: 1, staff: 62, restaurants: 1, bars: 1, diningSeats: 60, meetingRooms: 2, meetingCap: 80, parking: 20, minRoomM2: 18, yearBuilt: 2012, fac: { roomService: true, cctv: true, generator: true, smokingRoom: true }, notes: 'Sample record for trying the system – delete when done.', createdAt: Date.now() });
  const ans = {}; let k = 0;
  for (const c of S.categories) for (const it of c.items) { ans[it.id] = { __seen: true }; it.parts.forEach((p, i) => { k++; if (p[0] === 't') ans[it.id][i] = k % 3 !== 0; else ans[it.id][i] = Math.min(p[2].length - 1, (k % 4 === 0) ? 3 : 2); }); }
  const mand = Object.fromEntries(S.mandatory.map(r => [r.id, r.id !== 'm_drycl' && r.id !== 'm_business']));
  const aid = uid('a');
  save('assessments', aid, { hotelId: id, date: today(), inspector: 'Sample inspector', status: 'final', curStar: 3, answers: ans, mand, notes: {}, updatedAt: Date.now() });
  st.assessId = aid; toast('Sample hotel added'); go('report');
}
document.addEventListener('click', e => {
  const t = e.target.closest('button,a'); if (!t) return;
  const d = t.dataset;
  if (d.openReport) { e.preventDefault(); st.assessId = d.openReport; go('report'); return; }
  if (d.openAssess) { st.assessId = d.openAssess; st.cat = 'mand'; go('assess'); return; }
  if (d.assess) { newAssessment(d.assess); return; }
  if (d.edit) { st.editing = { id: d.edit, ...st.hotels[d.edit] }; st.confirmDel = false; go('hotel'); return; }
  if (d.cat) { visitCat(d.cat); render(); window.scrollTo({ top: 0 }); return; }
  if (d.mand) { const a = curAssess(); if (!a) return; a.mand = { ...(a.mand || {}), [d.mand]: d.v === '1' }; a.updatedAt = Date.now(); const { id, ...doc } = a; save('assessments', id, doc); render(); return; }
  const act = d.act;
  if (act === 'new-hotel') { st.editing = {}; go('hotel'); }
  else if (act === 'sample') sample();
  else if (act === 'back-hotels') go('hotels');
  else if (act === 'del-hotel') {
    if (!st.confirmDel) { st.confirmDel = true; render(); return; }
    const hid = st.editing.id; assessOf(hid).forEach(a => remove('assessments', a.id)); remove('hotels', hid); st.editing = null; st.confirmDel = false; toast('Hotel deleted'); go('hotels');
  }
  else if (act === 'finalise' || act === 'reopen') {
    const a = curAssess(); if (!a) return;
    const ev = evalA(a);
    if (act === 'finalise' && !ev.complete && !st.confirmFin) { st.confirmFin = true; toast(`${ev.totalItems - ev.answeredItems} criteria / ${ev.reqs.filter(r => r.met === null).length} requirements unrecorded – press Finalise again to confirm`); return; }
    st.confirmFin = false; a.status = act === 'finalise' ? 'final' : 'draft'; a.updatedAt = Date.now(); const { id, ...doc } = a; save('assessments', id, doc);
    if (act === 'finalise') { toast('Assessment finalised'); go('report'); } else render();
  }
  else if (act === 'copy') {
    const a = curAssess(); if (!a) return;
    navigator.clipboard.writeText(reportText(a)).then(() => toast('Report copied – paste into a letter or email'), () => toast('Copy was blocked by the browser'));
  }
});
document.addEventListener('change', e => {
  const t = e.target, a = curAssess();
  if (t.id === 'importFile' && t.files[0]) {
    t.files[0].text().then(txt => { const d = JSON.parse(txt); if (!d.hotels || !d.assessments) throw new Error('not a backup');
      return fetch('api/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ hotels: d.hotels, assessments: d.assessments }) }).then(r => { if (!r.ok) throw new Error(r.status); }); })
      .then(() => { toast('Backup restored'); st.pull && st.pull(); }, () => toast('That file is not a valid backup')); t.value = ''; return;
  }
  if (t.id === 'fv') { st.fv = t.value; render(); return; }
  if (t.dataset.it && a) {
    const ans = a.answers = a.answers || {}; const o = ans[t.dataset.it] = { ...(ans[t.dataset.it] || {}) };
    o[t.dataset.p] = t.type === 'checkbox' ? t.checked : (t.value === '' ? '' : Number(t.value));
    a.updatedAt = Date.now(); const { id, ...doc } = a; save('assessments', id, doc); render(); return;
  }
  if ((t.id === 'adate' || t.id === 'ainsp') && a) { a[t.id === 'adate' ? 'date' : 'inspector'] = t.value; a.updatedAt = Date.now(); const { id, ...doc } = a; save('assessments', id, doc); }
});
document.addEventListener('input', e => {
  const t = e.target, a = curAssess();
  if (t.id === 'q') { st.q = t.value; const pos = t.selectionStart; render(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos); return; }
  if (t.dataset.note && a) { a.notes = { ...(a.notes || {}), [t.dataset.note]: t.value }; a.updatedAt = Date.now(); const { id, ...doc } = a; st.assess[id] = doc; saveSoon('assessments', id, doc); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'hform') return; e.preventDefault();
  const f = new FormData(e.target), h = { ...(st.editing || {}) }; const id = h.id || uid('h'); delete h.id;
  for (const k of ['name', 'licence', 'subcity', 'woreda', 'address', 'phone', 'email', 'owner', 'gm', 'awarded', 'certNo', 'notes']) h[k] = (f.get(k) || '').toString().trim();
  h.currentStar = Number(f.get('currentStar') || 0);
  for (const [k] of INV) { const v = f.get(k); h[k] = v === '' || v === null ? '' : Number(v); }
  h.fac = Object.fromEntries(FAC.map(([k]) => [k, f.get('fac_' + k) === 'on']));
  if (!h.name) { toast('Hotel name is required'); return; }
  h.createdAt = h.createdAt || Date.now(); h.updatedAt = Date.now();
  save('hotels', id, h); st.editing = { id, ...h }; toast('Hotel saved'); render();
});

st.view = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';
if (st.view === 'hotel') st.view = 'hotels';
render();
initStore();
}
