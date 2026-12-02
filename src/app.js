{
const S = STANDARD, E = ENGINE;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => new Date().toISOString().slice(0, 10);
const stars = n => n >= 6 ? '★★★★★ Deluxe' : n > 0 ? '★'.repeat(n) : '—';
const sLab = n => n >= 6 ? '5★D' : n > 0 ? n + '★' : 'Basic';
const fmt = x => (Math.round(x * 10) / 10).toFixed(1);
const addMonths = (d, m) => { const x = new Date(d + 'T00:00:00'); x.setMonth(x.getMonth() + m); return x.toISOString().slice(0, 10); };
const DEF_EN = 'Bishoftu City Administration', DEF_OM = 'Bulchiinsa Magaalaa Bishooftuu';
function setBrand() { const e = (st.settings && st.settings.system?.city) || DEF_EN, o = (st.settings && st.settings.system?.cityOm) || DEF_OM; $('#bn-en').textContent = e; $('#bn-om').textContent = o; document.title = 'Hotel Star Re-Assessment · ' + e; }
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2400); };
const initials = n => String(n || '?').replace(/^sample:\s*/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();

// ---------- icons ----------
const P = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  hotel: '<path d="M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4M9 17h6"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 21l5-3 5 3-1.5-7"/>',
  book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  play: '<path d="M7 4v16l13-8z"/>', trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
  up: '<path d="M12 20V8M6 14l6-6 6 6M4 4h16"/>', copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', check: '<path d="M5 12.5 10 17 19 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17.5v.5"/>', arrowUp: '<path d="M12 19V5M5 12l7-7 7 7"/>', arrowDown: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  equal: '<path d="M5 9h14M5 15h14"/>', back: '<path d="M15 6l-6 6 6 6"/>', next: '<path d="M9 6l6 6-6 6"/>', spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', unlock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M17 6l3 3M14 9l2 2"/>', send: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/>', shield: '<path d="M12 3 4 6v6c0 4.5 3.4 8.2 8 9 4.6-.8 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>', pin: '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>', db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', save: '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v6h8V3M7 21v-7h10v7"/>',
};
const I = (k, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const VI = { below: 'arrowDown', above: 'arrowUp', same: 'equal' };
const verdictText = v => v === 'below' ? 'Below current rating' : v === 'above' ? 'Eligible for higher' : 'Rating confirmed';
const vPill = v => `<span class="pill p-${v}">${I(VI[v])}${verdictText(v)}</span>`;
const SEAL = n => `<svg class="badge-seal" viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="sg" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe79a"/><stop offset="1" stop-color="#b8901c"/></radialGradient></defs>
  <g fill="url(#sg)">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(60 + 52 * Math.cos(i * Math.PI / 12)).toFixed(1)}" cy="${(60 + 52 * Math.sin(i * Math.PI / 12)).toFixed(1)}" r="7"/>`).join('')}<circle cx="60" cy="60" r="52"/></g>
  <circle cx="60" cy="60" r="43" fill="none" stroke="#7a5a08" stroke-opacity=".45" stroke-width="1.5" stroke-dasharray="3 3"/>
  <text x="60" y="${n >= 6 ? 62 : 71}" text-anchor="middle" font-family="Noto Serif,Georgia,serif" font-weight="700" font-size="${n ? 34 : 22}" fill="#4a3600">${n >= 6 ? '5★' : n ? n + '★' : 'Basic'}</text>
  ${n >= 6 ? '<text x="60" y="84" text-anchor="middle" font-size="13" font-weight="700" letter-spacing="1" fill="#4a3600">DELUXE</text>' : ''}</svg>`;
const LOGO = '<svg class="seal" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#0d0d0d"/><circle cx="24" cy="24" r="17.5" fill="none" stroke="#c9a227" stroke-width="1.6" stroke-dasharray="2 2.4"/><path d="M24 11.5l3.6 7.6 8.3 1-6.1 5.7 1.6 8.2L24 30l-7.4 4 1.6-8.2-6.1-5.7 8.3-1z" fill="#f4d677"/></svg>';

// ---------- inventory fields ----------
const INV = [
  ['rooms', 'Guest rooms (total)'], ['suites', 'Suites'], ['singles', 'Single rooms'], ['doubles', 'Double/twin rooms'],
  ['beds', 'Beds'], ['floors', 'Floors (storeys)'], ['lifts', 'Guest lifts'], ['staff', 'Full-time staff'],
  ['restaurants', 'Restaurants'], ['bars', 'Bars'], ['diningSeats', 'Dining seats'], ['meetingRooms', 'Meeting/conference rooms'],
  ['meetingCap', 'Largest meeting room (persons)'], ['parking', 'Parking spaces'], ['minRoomM2', 'Smallest room size (m²)'], ['yearBuilt', 'Year built'],
  ['yearRenovated', 'Last renovation (year)'],
];
const FAC = [['pool', 'Swimming pool'], ['gym', 'Gym'], ['spa', 'Spa / sauna / steam'], ['business', 'Business centre'], ['smokingRoom', 'Smoking room'],
  ['roomService', 'Room service'], ['dryClean', 'Dry cleaning'], ['airportShuttle', 'Airport shuttle'], ['cctv', 'CCTV'], ['generator', 'Standby generator']];

// ---------- data store ----------
const st = { hotels: {}, assess: {}, settings: {}, adminKey: (() => { try { return sessionStorage.getItem('hsr-admin') || ''; } catch (e) { return ''; } })(), adminOk: false, adminRequired: false, me: null, selSub: '', db: null, canWrite: true, ready: false, view: 'dashboard', assessId: null, cat: 'mand', editing: null, q: '', fv: '', f: { sub: '', wor: '', held: '', verdict: '' }, city: '' };
const queues = {};
const setConn = (t, k) => { $('#conn').textContent = t; $('#dot').className = 'dot ' + (k || ''); };
const bucket = col => col === 'hotels' ? st.hotels : col === 'settings' ? st.settings : st.assess;
function persistLocal() { try { localStorage.setItem('hsr-data', JSON.stringify({ hotels: st.hotels, assess: st.assess, settings: st.settings })); } catch (e) {} }
async function save(col, id, obj) {
  const key = col + '/' + id;
  bucket(col)[id] = obj;
  if (!st.db) { persistLocal(); return; }
  const prev = queues[key] || Promise.resolve();
  queues[key] = prev.then(() => st.db.collection(col).doc(id).set(JSON.parse(JSON.stringify(obj)))).catch(e => {
    if (e && e.message === '403') { toast('Your role does not allow this change.'); st.pull && st.pull(true); }
    else if (e && e.code === 'invalid_argument') { st.canWrite = false; render(); toast('You have view-only access – changes are not saved.'); }
    else if (e && e.code === 'quota_exceeded') toast('Storage is full: ' + (e.message || 'delete old records'));
    else toast('Could not save – will retry on next change.');
  });
  return queues[key];
}
async function remove(col, id) {
  delete bucket(col)[id];
  if (!st.db) { persistLocal(); return; }
  try { await st.db.collection(col).doc(id).delete(); } catch (e) { toast('Delete failed.'); }
}
const pending = {};
function saveSoon(col, id, obj) { clearTimeout(pending[id]); pending[id] = setTimeout(() => save(col, id, obj), 700); }
const isTyping = () => { const a = document.activeElement; return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && /text|number|date|email|search/.test(a.type))); };

async function initApi() {
  const j = async (url, opt) => { const r = await fetch(url, { headers: { 'Content-Type': 'application/json', ...(st.adminKey ? { 'X-Admin-Key': st.adminKey } : {}) }, ...opt }); if (r.status === 401) { location.href = 'login'; throw new Error('401'); } if (!r.ok) throw new Error(r.status); return r.status === 204 ? null : r.json(); };
  let rev = -1;
  const pull = async force => {
    try {
      const x = await j('api/rev'); if (x.rev === rev && !force) return;
      const d = await j('api/state'); rev = d.rev; st.hotels = d.hotels; st.assess = d.assessments; st.settings = d.settings || {}; st.adminRequired = !!d.adminRequired; st.me = d.me || null; if (!st.adminRequired || st.me?.role === 'admin') st.adminOk = true;
      st.city = st.settings.system?.city || ''; setBrand();
      setConn('Server database · live', 'ok'); st.ready = true; if (!isTyping()) render();
    } catch (e) { setConn('Server not reachable – retrying', 'err'); st.ready = true; render(); }
  };
  st.db = { collection: col => ({ doc: id => ({
    set: obj => j(`api/${col}/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(obj) }),
    delete: () => j(`api/${col}/${encodeURIComponent(id)}`, { method: 'DELETE' }) }) }) };
  st.j = j; st.pull = pull; await pull(); setInterval(pull, 8000);
  if (st.adminKey && st.adminRequired) { try { await j('api/admin/check', { method: 'POST' }); st.adminOk = true; render(); } catch (e) { st.adminKey = ''; } }
}
async function initStore() {
  if (window.HSR_BACKEND === 'api') return initApi();
  let db = null;
  try { db = await window.claude?.use?.('db'); } catch (e) { db = null; }
  if (!db) {
    try { const d = JSON.parse(localStorage.getItem('hsr-data') || '{}'); st.hotels = d.hotels || {}; st.assess = d.assess || {}; st.settings = d.settings || {}; } catch (e) {}
    st.adminOk = true; st.city = st.settings.system?.city || ''; setBrand();
    setConn('Offline copy in this browser', ''); st.ready = true; render(); return;
  }
  st.db = db; st.adminOk = true;
  try { const u = await window.claude.use('user'); const w = u ? await u.can('data.write') : null; if (w === false) st.canWrite = false; } catch (e) {}
  let got = 0;
  const timer = setTimeout(() => { setConn('Database not reachable yet', 'err'); st.ready = true; render(); }, 10000);
  const sub = (col, target) => db.collection(col).onSnapshot(snap => {
    const o = {}; snap.docs.forEach(d => { if (d.exists) o[d.id] = d.data(); });
    st[target] = o;
    if (target === 'settings') { st.city = st.settings.system?.city || ''; setBrand(); }
    if (!snap.metadata.fromCache && ++got >= 3) { clearTimeout(timer); setConn(st.canWrite ? 'Shared database · live' : 'Shared database · view only', 'ok'); }
    st.ready = true; if (!isTyping()) render();
  }, e => { clearTimeout(timer); setConn('Database error: ' + (e.code || 'unavailable'), 'err'); st.ready = true; render(); });
  sub('hotels', 'hotels'); sub('assessments', 'assess'); sub('settings', 'settings');
}

// ---------- helpers ----------
const hotelList = () => Object.entries(st.hotels).map(([id, h]) => ({ id, ...h })).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
const assessOf = hid => Object.entries(st.assess).map(([id, a]) => ({ id, ...a })).filter(a => a.hotelId === hid).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.updatedAt || 0) - (a.updatedAt || 0));
const latestFinal = hid => assessOf(hid).find(a => a.status === 'final');
const hotelFor = a => { const h = st.hotels[a.hotelId] || {}; return { ...h, currentStar: a.curStar ?? h.currentStar }; };
const evalA = a => E.evaluate(S, hotelFor(a), a);
const isApi = () => window.HSR_BACKEND === 'api';
const ROLE_INFO = { admin: ['Administrator', 'shield', 'Everything: users, sub-cities and woredas, settings, backup and restore, plus all supervisor work.'],
  supervisor: ['Supervisor', 'award', 'Registers hotels and assesses; finalises or reopens assessments; deletes hotels.'],
  inspector: ['Inspector', 'clip', 'Registers and edits hotels; fills in assessments and submits them for review.'],
  viewer: ['Viewer', 'eye', 'Read-only: dashboard, hotel register and results.'] };
const may = perm => !isApi() || !st.me ? (perm === 'write' || perm === 'finalise' || perm === 'remove' ? st.canWrite : true) : !!st.me.perms?.[perm];
const ro = () => !st.canWrite || !may('write');
const dis = () => ro() ? 'disabled' : '';
const rows = () => hotelList().map(h => { const a = latestFinal(h.id); return { h, a, ev: a ? evalA(a) : null, any: assessOf(h.id)[0] }; });
const draftPill = a => a.status === 'submitted' ? `<span class="pill p-draft">${I('send')}Awaiting review</span>` : `<span class="pill p-draft">${I('edit')}Draft</span>`;
const verdictOf = r => r.ev ? r.ev.verdict : 'none';
const byName = (a, b) => a.name.localeCompare(b.name, undefined, { numeric: true });
const LOC = () => (st.settings.locations?.subcities || []).slice().sort(byName);
// Filters offer only the sub-cities created in Administration; hotel records are used only until that list exists
const subNames = () => { const L = LOC().map(x => x.name); const n = new Set(L.length ? L : hotelList().map(h => h.subcity).filter(Boolean)); return [...n].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })); };
const woredasOf = sub => { const x = LOC().find(c => c.name === sub); return x ? (x.woredas || []).slice().sort(byName).map(w => w.name) : []; };
const saveLocs = list => save('settings', 'locations', { subcities: list, updatedAt: Date.now() });
const woredaOpts = (sub, cur, all = 'Select woreda…') => { const ws = woredasOf(sub); if (cur && !ws.includes(cur)) ws.unshift(cur); return `<option value="">${sub ? (ws.length ? all : 'No woredas under this sub-city') : 'Choose a sub-city first'}</option>` + ws.map(w => `<option ${w === cur ? 'selected' : ''}>${esc(w)}</option>`).join(''); };

// ---------- tooltip layer (all text set with textContent) ----------
const TIPS = new Map(); let tipN = 0;
const tipKey = (title, lines) => { const k = 't' + (tipN++); TIPS.set(k, { title, lines }); return k; };
function showTip(el, x, y) {
  const d = TIPS.get(el.dataset.t); if (!d) return;
  const t = $('#tip'); t.replaceChildren();
  const h = document.createElement('div'); h.className = 't'; h.textContent = d.title; t.append(h);
  for (const [lab, val, col] of d.lines) {
    const r = document.createElement('div'); r.className = 'l';
    const a = document.createElement('span'); if (col) { const k = document.createElement('i'); k.className = 'k'; k.style.background = col; a.append(k); }
    a.append(document.createTextNode(lab)); const b = document.createElement('b'); b.textContent = val; r.append(a, b); t.append(r);
  }
  t.classList.add('on');
  const w = t.offsetWidth, hh = t.offsetHeight;
  if (x == null) { const rc = el.getBoundingClientRect(); x = rc.left + rc.width / 2; y = rc.top; }
  t.style.left = Math.min(innerWidth - w - 8, Math.max(8, x + 14)) + 'px';
  t.style.top = (y - hh - 12 < 8 ? y + 18 : y - hh - 12) + 'px';
}
const hideTip = () => $('#tip').classList.remove('on');
document.addEventListener('pointermove', e => { const m = e.target.closest?.('[data-t]'); if (m) showTip(m, e.clientX, e.clientY); else hideTip(); });
document.addEventListener('focusin', e => { const m = e.target.closest?.('[data-t]'); if (m) showTip(m); });
document.addEventListener('focusout', hideTip);
window.addEventListener('scroll', hideTip, { passive: true });

// ---------- routing & shell ----------
const MENU = [['dashboard', 'Dashboard', 'dash'], ['hotels', 'Hotel register', 'hotel'], ['assess', 'Assessment', 'clip'], ['report', 'Result', 'award'], ['standard', 'Standard', 'book'], ['admin', 'Administration', 'shield']];
const TITLES = { dashboard: ['Overview', 'City dashboard'], hotels: ['Registry', 'Hotel register'], hotel: ['Registry', 'Hotel profile'], assess: ['Inspection', 'Assessment'], report: ['Inspection', 'Result & recommendation'], standard: ['Reference', 'ES 3808-1:2014'], admin: ['System', 'Administration'], account: ['Account', 'My account'] };
const VIEWS = Object.keys(TITLES);
const closeDrawer = () => $('#shell').classList.remove('drawer');
function go(v) { closeDrawer(); if (location.hash !== '#' + v) location.hash = v; else { st.view = v; render(); } }
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); st.view = VIEWS.includes(v) ? v : 'dashboard'; closeDrawer(); render(); window.scrollTo({ top: 0 }); });
$('#hamb').onclick = () => $('#shell').classList.add('drawer');
$('#scrim').onclick = closeDrawer;
$('#collapse').onclick = () => { const r = $('#shell').classList.toggle('rail'); try { localStorage.setItem('hsr-rail', r ? '1' : ''); } catch (e) {} setTimeout(drawAll, 280); };
try { if (localStorage.getItem('hsr-rail')) $('#shell').classList.add('rail'); } catch (e) {}

let obs = null;
function render() {
  const v = st.view, cur = v === 'hotel' ? 'hotels' : v;
  const below = st.ready ? rows().filter(r => r.ev && r.ev.verdict === 'below').length : 0;
  $('#menu').innerHTML = MENU.filter(([k]) => k !== 'admin' || may('admin')).map(([k, l, ic]) => `<a href="#${k}" data-label="${l}" aria-current="${k === cur ? 'page' : 'false'}">${I(ic)}<span>${l}</span>${k === 'dashboard' && below ? `<em class="badge" title="Hotels below their rating">${below}</em>` : ''}</a>`).join('');
  const [cr, ti] = TITLES[v]; $('#crumb').textContent = cr; $('#title').textContent = ti;
  if (!st.ready) return;
  TIPS.clear(); tipN = 0; hideTip();
  const app = $('#app');
  const html = v === 'hotels' ? vHotels() : v === 'hotel' ? vHotel() : v === 'assess' ? vAssess() : v === 'report' ? vReport() : v === 'standard' ? vStandard() : v === 'admin' ? vAdmin() : v === 'account' ? vAccount() : vDash();
  $('#tact').innerHTML = topActions(v);
  app.innerHTML = `<div class="view">${html}</div>`;
  drawAll();
  requestAnimationFrame(() => requestAnimationFrame(() => app.querySelectorAll('[data-w]').forEach(el => el.style.width = el.dataset.w + '%')));
  if (obs) obs.disconnect();
  obs = new ResizeObserver(() => { clearTimeout(obs.h); obs.h = setTimeout(drawAll, 80); });
  app.querySelectorAll('.fig').forEach(f => obs.observe(f));
}
function topActions(v) {
  const me = window.HSR_BACKEND === 'api' && st.me ? `<span class="me">${I(ROLE_INFO[st.me.role]?.[1] || 'user')}<a href="#account" title="My account"><b>${esc(st.me.name || st.me.user)}</b> · ${ROLE_INFO[st.me.role]?.[0] || st.me.role}</a><form method="post" action="logout"><button class="ib" data-tip="Sign out" aria-label="Sign out">${I('logout')}</button></form></span>` : '';
  return actions(v) + me;
}
function actions(v) {
  const a = curAssess();
  if (v === 'dashboard' || v === 'hotels') return `<button class="ib" data-act="new-hotel" data-tip="Register hotel" aria-label="Register hotel" ${dis()}>${I('plus')}</button>`;
  if (v === 'report' && a) return `<button class="ib" data-open-assess="${esc(a.id)}" data-tip="Open assessment" aria-label="Open assessment">${I('clip')}</button><button class="ib" data-act="copy" data-tip="Copy report text" aria-label="Copy report text">${I('copy')}</button>`;
  if (v === 'assess' && a) return `<button class="ib" data-open-report="${esc(a.id)}" data-tip="View result" aria-label="View result">${I('award')}</button>`;
  if (v === 'admin' && window.HSR_BACKEND === 'api' && st.adminOk) return `<a class="ib" href="api/export" download data-tip="Download backup" aria-label="Download backup">${I('down')}</a>`;
  return '';
}

// ---------- charts (hand-built SVG, drawn at real pixel size) ----------
const CH = {};
function drawAll() { document.querySelectorAll('.fig[data-chart]').forEach(f => { const fn = CH[f.dataset.chart]; if (fn && f.clientWidth) fn(f); }); }
const svg = (W, H, body, cls = '') => `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" class="${cls}" role="img">${body}</svg>`;
const DSTARS = [0, 1, 2, 3, 4, 5, 6];
const VCOL = { below: 'var(--bad)', same: 'var(--neu)', above: 'var(--good)', none: 'var(--na)' };
const VLAB = { below: 'Below rating', same: 'Confirmed', above: 'Eligible for higher', none: 'Not assessed' };
function dashData() {
  const f = st.f;
  const all = rows().filter(r => (!f.sub || (r.h.subcity || '') === f.sub) && (!f.wor || (r.h.woreda || '') === f.wor) && (f.held === '' || Number(r.h.currentStar || 0) === Number(f.held)));
  const scoped = all.filter(r => !f.verdict || verdictOf(r) === f.verdict);
  return { all, scoped, done: scoped.filter(r => r.ev) };
}
CH.bars = fig => {
  const { done } = dashData(); const W = fig.clientWidth, H = fig.clientHeight, m = { l: 30, r: 6, t: 20, b: 28 };
  if (!done.length) { fig.innerHTML = '<p class="note" style="position:absolute;top:42%;width:100%;text-align:center">No final assessments in this selection</p>'; return; }
  const held = DSTARS.map(s => done.filter(r => r.ev.current === s).length), asd = DSTARS.map(s => done.filter(r => r.ev.achieved === s).length);
  const nice = Math.max(2, Math.ceil(Math.max(...held, ...asd) / 2) * 2);
  const bw = (W - m.l - m.r) / DSTARS.length, inner = Math.max(6, Math.min(26, (bw - 12) / 2)), y = v => H - m.b - (H - m.t - m.b) * v / nice;
  let g = '';
  for (let k = 0; k <= 4; k++) { const v = nice * k / 4; if (v % 1) continue; const yy = y(v); g += `<line x1="${m.l}" x2="${W - m.r}" y1="${yy}" y2="${yy}" stroke="var(--grid)"/><text x="${m.l - 8}" y="${yy + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${v}</text>`; }
  const bar = (x, v, col, lab, s) => { if (!v) return ''; const yy = y(v), h = H - m.b - yy, r = Math.min(4, h, inner / 2); const k = tipKey(`${s ? sLab(s) : 'Basic / not rated'} · ${lab}`, [['Hotels', String(v), col]]);
    return `<path class="mark" tabindex="0" data-t="${k}" d="M${x},${H - m.b}V${yy + r}q0,-${r} ${r},-${r}h${inner - 2 * r}q${r},0 ${r},${r}V${H - m.b}z" fill="${col}"/><text x="${x + inner / 2}" y="${yy - 6}" text-anchor="middle" font-size="11.5" font-weight="700" fill="var(--ink)">${v}</text>`; };
  DSTARS.forEach((s, i) => { const cx = m.l + bw * i + bw / 2; g += bar(cx - inner - 1, held[i], 'var(--held)', 'Star held', s) + bar(cx + 1, asd[i], 'var(--as)', 'Star assessed', s) + `<text x="${cx}" y="${H - 9}" text-anchor="middle" font-size="12" fill="var(--mut)">${sLab(s)}</text>`; });
  g += `<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" stroke="var(--axis)"/>`;
  fig.innerHTML = svg(W, H, g);
};
CH.donut = fig => {
  const { all } = dashData(); const W = fig.clientWidth, H = fig.clientHeight, R = Math.min(W, H) / 2 - 6, r0 = R * .64, cx = W / 2, cy = H / 2;
  const keys = ['below', 'same', 'above', 'none'], vals = keys.map(k => all.filter(r => verdictOf(r) === k).length), tot = vals.reduce((a, b) => a + b, 0);
  const pt = (rad, a) => `${(cx + rad * Math.cos(a)).toFixed(2)},${(cy + rad * Math.sin(a)).toFixed(2)}`;
  let a0 = -Math.PI / 2, g = '';
  keys.forEach((k, i) => {
    const v = vals[i]; if (!v) return; const span = 2 * Math.PI * v / tot, gap = tot > v ? .02 : 0, a1 = a0 + span;
    const key = tipKey(VLAB[k], [['Hotels', `${v} (${Math.round(100 * v / tot)}%)`, VCOL[k]], ['Click', 'filter dashboard']]);
    let d;
    if (tot === v) d = `M${cx - R},${cy}a${R},${R} 0 1,0 ${2 * R},0a${R},${R} 0 1,0 ${-2 * R},0zM${cx - r0},${cy}a${r0},${r0} 0 1,1 ${2 * r0},0a${r0},${r0} 0 1,1 ${-2 * r0},0z`;
    else { const s = a0 + gap, e = a1 - gap, big = e - s > Math.PI ? 1 : 0; d = `M${pt(R, s)}A${R},${R} 0 ${big} 1 ${pt(R, e)}L${pt(r0, e)}A${r0},${r0} 0 ${big} 0 ${pt(r0, s)}z`; }
    g += `<path class="mark ${st.f.verdict === k ? 'hot' : ''}" tabindex="0" role="button" aria-label="Filter: ${VLAB[k]}" data-t="${key}" data-fv="${k}" d="${d}" fill="${VCOL[k]}" fill-rule="evenodd"/>`; a0 = a1;
  });
  g += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Noto Serif,Georgia,serif" font-weight="700" font-size="32" fill="var(--ink)">${tot}</text><text x="${cx}" y="${cy + 24}" text-anchor="middle" font-size="12" fill="var(--mut)">hotels</text>`;
  fig.innerHTML = svg(W, H, g, st.f.verdict ? 'dim' : '');
};
CH.scatter = fig => {
  const { done } = dashData(); const W = fig.clientWidth, H = fig.clientHeight, m = { l: 48, r: 14, t: 12, b: 42 };
  const lo = 20, x = v => m.l + (W - m.l - m.r) * (Math.max(lo, Math.min(100, v)) - lo) / (100 - lo), y = v => H - m.b - (H - m.t - m.b) * (Math.max(lo, Math.min(100, v)) - lo) / (100 - lo);
  let g = '';
  [[30, .05], [50, .08], [60, .11], [70, .15], [80, .2], [90, .26]].forEach(([t, o]) => { g += `<rect x="${x(t)}" y="${y(100)}" width="${x(100) - x(t)}" height="${y(t) - y(100)}" fill="var(--as)" fill-opacity="${o}"/>`; });
  S.thresholds.slice().reverse().forEach(t => { g += `<text x="${x(t.min) + 5}" y="${y(t.min) - 6}" font-size="10.5" font-weight="700" fill="var(--em-ink)">${t.star >= 6 ? '5★D' : t.star + '★'}</text>`; });
  for (let v = 20; v <= 100; v += 20) g += `<text x="${x(v)}" y="${H - m.b + 16}" text-anchor="middle" font-size="11" fill="var(--mut)">${v}%</text><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${v}%</text>`;
  g += `<line x1="${m.l}" x2="${W - m.r}" y1="${H - m.b}" y2="${H - m.b}" stroke="var(--axis)"/><line x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H - m.b}" stroke="var(--axis)"/>
    <text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle" font-size="12" fill="var(--mut)">Section 1 · standard criteria</text>
    <text transform="translate(13 ${(m.t + H - m.b) / 2}) rotate(-90)" text-anchor="middle" font-size="12" fill="var(--mut)">Section 2 · category-specific</text>`;
  done.forEach(r => { const px = x(r.ev.sec.S1.pct), py = y(r.ev.sec.S2.pct), k = tipKey(r.h.name || 'Hotel', [['Section 1', fmt(r.ev.sec.S1.pct) + '%'], ['Section 2', fmt(r.ev.sec.S2.pct) + '%'], ['Held → assessed', `${sLab(r.ev.current)} → ${sLab(r.ev.achieved)}`, VCOL[r.ev.verdict]]]);
    g += `<g class="mark" tabindex="0" role="button" aria-label="Open result" data-t="${k}" data-open-report="${esc(r.a.id)}"><circle cx="${px}" cy="${py}" r="14" fill="transparent"/><circle cx="${px}" cy="${py}" r="7" fill="${VCOL[r.ev.verdict]}" stroke="var(--surf)" stroke-width="2"/></g>`; });
  fig.innerHTML = svg(W, H, g);
};
CH.heat = fig => {
  const { done } = dashData(); const list = done.slice().sort((a, b) => a.ev.total.pct - b.ev.total.pct).slice(0, st.heatAll ? 999 : 12);
  if (!list.length) { fig.style.height = '60px'; fig.innerHTML = '<p class="note">No final assessments in this selection.</p>'; return; }
  const W = fig.clientWidth, narrow = W < 620, lw = narrow ? 96 : 180, ch = 30, top = narrow ? 26 : 70, H = top + list.length * (ch + 2) + 2;
  fig.style.height = H + 'px';
  const cw = (W - lw - (narrow ? 0 : 56)) / S.categories.length; let g = '';
  S.categories.forEach((c, i) => { const xx = lw + cw * i + cw / 2; g += narrow ? `<text x="${xx}" y="${top - 9}" text-anchor="middle" font-size="11" fill="var(--mut)">${c.no}</text>`
    : `<text transform="translate(${xx - 2} ${top - 8}) rotate(-40)" font-size="11" fill="var(--mut)">${esc(c.name.length > 17 ? c.name.slice(0, 16) + '…' : c.name)}</text>`; });
  list.forEach((r, j) => {
    const yy = top + j * (ch + 2), nm = r.h.name || 'Hotel', cut = narrow ? 12 : 24;
    g += `<text x="0" y="${yy + ch / 2 + 4}" font-size="12.5" font-weight="600" fill="var(--ink)">${esc(nm.length > cut ? nm.slice(0, cut - 1) + '…' : nm)}</text>`;
    r.ev.cats.forEach((c, i) => { const p = c.max ? c.pct / 100 : 0, k = tipKey(nm, [[c.cat.no + '. ' + c.cat.name, c.max ? Math.round(c.pct) + '%' : 'n/a', 'var(--as)'], ['Points', `${c.score} / ${c.max}`]]);
      g += `<g class="mark" tabindex="0" data-t="${k}" data-open-report="${esc(r.a.id)}"><rect x="${(lw + cw * i + 1).toFixed(1)}" y="${yy}" width="${(cw - 2).toFixed(1)}" height="${ch}" rx="4" fill="var(--as)" fill-opacity="${(0.08 + 0.92 * p).toFixed(2)}"/>${cw > 30 ? `<text x="${lw + cw * i + cw / 2}" y="${yy + ch / 2 + 4}" text-anchor="middle" font-size="11" font-weight="600" fill="${p > .55 ? '#fff' : 'var(--ink)'}">${Math.round(p * 100)}</text>` : ''}</g>`; });
  });
  fig.innerHTML = svg(W, H, g);
};
CH.radar = fig => {
  const a = curAssess(); if (!a) return; const ev = evalA(a);
  const W = fig.clientWidth, H = fig.clientHeight, cx = W / 2, cy = H / 2, small = W < 460, R = Math.min(W / 2 - (small ? 24 : 96), H / 2 - 24), n = ev.cats.length;
  const ang = i => -Math.PI / 2 + 2 * Math.PI * i / n, P2 = (i, v) => [(cx + R * v * Math.cos(ang(i))).toFixed(1), (cy + R * v * Math.sin(ang(i))).toFixed(1)];
  let g = '';
  [.2, .4, .6, .8, 1].forEach(v => g += `<polygon points="${ev.cats.map((_, i) => P2(i, v).join(',')).join(' ')}" fill="none" stroke="var(--grid)"/>`);
  ev.cats.forEach((c, i) => { const [x2, y2] = P2(i, 1), [lx, ly] = P2(i, 1.1).map(Number); g += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="var(--grid)"/><text x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end'}" font-size="11" fill="var(--mut)">${small ? c.cat.no : esc(c.cat.name.length > 18 ? c.cat.name.slice(0, 17) + '…' : c.cat.name)}</text>`; });
  const tgt = S.thresholds.find(t => t.star === Math.max(1, ev.verdict === 'below' ? ev.current : Math.min(6, ev.achieved + 1)));
  if (tgt) g += `<polygon points="${ev.cats.map((_, i) => P2(i, tgt.min / 100).join(',')).join(' ')}" fill="none" stroke="var(--gold)" stroke-width="2" stroke-dasharray="5 4"/>`;
  g += `<polygon points="${ev.cats.map((c, i) => P2(i, c.pct / 100).join(',')).join(' ')}" fill="var(--as)" fill-opacity=".2" stroke="var(--as)" stroke-width="2" stroke-linejoin="round"/>`;
  ev.cats.forEach((c, i) => { const [px, py] = P2(i, c.pct / 100), k = tipKey(c.cat.no + '. ' + c.cat.name, [['Score', `${c.score} / ${c.max}`], ['Share of maximum', Math.round(c.pct) + '%', 'var(--as)']]);
    g += `<g class="mark" tabindex="0" data-t="${k}"><circle cx="${px}" cy="${py}" r="13" fill="transparent"/><circle cx="${px}" cy="${py}" r="5" fill="var(--as)" stroke="var(--surf)" stroke-width="2"/></g>`; });
  fig.innerHTML = svg(W, H, g);
  const tl = fig.parentElement.querySelector('[data-tl]'); if (tl && tgt) tl.textContent = `${tgt.label} threshold (${tgt.min}%)`;
};

// ---------- dashboard ----------
function vDash() {
  const hs = hotelList();
  if (!hs.length) return emptyState();
  const { all, scoped, done } = dashData(), f = st.f;
  const below = done.filter(r => r.ev.verdict === 'below'), above = done.filter(r => r.ev.verdict === 'above'), remedy = done.filter(r => r.ev.remedy);
  const avg = done.length ? done.reduce((s, r) => s + r.ev.total.pct, 0) / done.length : 0;
  const subs = subNames();
  const kpi = (ic, cls, val, lab, fv, tip) => `<button class="kpi" ${fv ? `data-fv="${fv}" aria-pressed="${f.verdict === fv}"` : 'aria-pressed="false"'} title="${tip}"><span class="ic ${cls}">${I(ic)}</span><b>${val}</b><span>${lab}</span></button>`;
  const catAvg = S.categories.map(c => { const v = done.map(r => r.ev.cats.find(x => x.cat.id === c.id)).filter(x => x && x.max); return { c, pct: v.length ? v.reduce((s, x) => s + x.pct, 0) / v.length : null }; }).filter(x => x.pct !== null).sort((a, b) => a.pct - b.pct);
  const failReq = {}; done.forEach(r => r.ev.reqs.filter(q => q.met === false).forEach(q => failReq[q.text] = (failReq[q.text] || 0) + 1));
  const topReq = Object.entries(failReq).sort((a, b) => b[1] - a[1]).slice(0, 5), mReq = Math.max(1, ...topReq.map(x => x[1]));
  return `<div class="filters"><label class="f">Sub-city<select id="f-sub"><option value="">All sub-cities</option>${subs.map(s => `<option ${f.sub === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></label>
  <label class="f">Woreda<select id="f-wor" ${f.sub ? '' : 'disabled'}>${woredaOpts(f.sub, f.wor, 'All woredas').replace('<option value="">Select woreda…</option>', '<option value="">All woredas</option>')}</select></label>
  <label class="f">Star held<select id="f-held"><option value="">All ratings</option>${DSTARS.map(s => `<option value="${s}" ${f.held !== '' && Number(f.held) === s ? 'selected' : ''}>${s ? sLab(s) : 'Not rated'}</option>`).join('')}</select></label>
  <label class="f">Result<select id="f-verdict"><option value="">All results</option>${['below', 'same', 'above', 'none'].map(k => `<option value="${k}" ${f.verdict === k ? 'selected' : ''}>${VLAB[k]}</option>`).join('')}</select></label>
  ${f.sub || f.wor || f.held !== '' || f.verdict ? `<button class="btn" data-act="clear-f">${I('x')}Clear filters</button>` : ''}<span class="grow"></span><span class="note">${scoped.length} of ${hs.length} hotels in view</span></div>
  <div class="kpis">${kpi('hotel', 'h', all.length, 'Hotels in selection', '', 'All registered hotels in the current filter')}${kpi('clip', '', done.length, `Assessed · avg ${Math.round(avg)}%`, '', 'Hotels with a final assessment')}${kpi('arrowDown', 'b', below.length, 'Below current star', 'below', 'Click to show only these')}
  ${kpi('arrowUp', '', above.length, 'Eligible for higher star', 'above', 'Click to show only these')}${kpi('clock', 'g', remedy.length, 'In 3-month remedy', '', 'Hotels with an unacceptable criterion')}${kpi('alert', 'g', all.filter(r => !r.ev).length, 'Not yet assessed', 'none', 'Click to show only these')}</div>
  <div class="grid2"><section class="card"><header><div class="grow"><h2>Star held vs star assessed</h2><p>Hotels per rating today and per rating the assessments support.</p></div></header>
    <div class="fig" data-chart="bars" style="height:290px"></div><div class="legend"><span><i style="background:var(--held)"></i>Star held</span><span><i style="background:var(--as)"></i>Star assessed</span></div></section>
  <section class="card"><header><div class="grow"><h2>Result mix</h2><p>Click a segment to filter the whole dashboard.</p></div></header>
    <div class="fig" data-chart="donut" style="height:230px"></div><div class="legend" style="justify-content:center">${['below', 'same', 'above', 'none'].map(k => `<span><i style="background:${VCOL[k]}"></i>${VLAB[k]}</span>`).join('')}</div></section></div>
  <div class="grid2"><section class="card"><header><div class="grow"><h2>Where each hotel stands</h2><p>Each dot is a hotel. Deeper green = higher star supported by both sections. Click a dot to open its result.</p></div></header>
    <div class="fig" data-chart="scatter" style="height:380px"></div><div class="legend">${['below', 'same', 'above'].map(k => `<span><i style="background:${VCOL[k]};border-radius:50%"></i>${VLAB[k]}</span>`).join('')}</div></section>
  <section class="card"><header><div class="grow"><h2>Weakest areas</h2><p>Average category score across assessed hotels.</p></div></header>
    ${catAvg.map(x => { const k = tipKey(x.c.name, [['Average score', Math.round(x.pct) + '%', 'var(--as)'], ['Hotels', String(done.length)]]); return `<div class="mark" tabindex="0" data-t="${k}" style="display:grid;grid-template-columns:minmax(0,1fr) 44px;gap:4px 10px;margin:9px 0;font-size:14px"><span>${esc(x.c.name)}</span><b style="text-align:right">${Math.round(x.pct)}%</b><div class="mini" style="grid-column:1/-1;margin:0"><i data-w="${x.pct.toFixed(1)}" style="width:0"></i></div></div>`; }).join('') || '<p class="note">No data yet.</p>'}
    ${topReq.length ? `<h3 style="margin-top:18px">Most-missed compulsory requirements</h3>${topReq.map(([t, n]) => `<div style="margin:8px 0;font-size:13.5px"><div class="row" style="flex-wrap:nowrap"><span class="grow">${esc(t)}</span><b>${n}</b></div><div class="mini"><i data-w="${(100 * n / mReq).toFixed(0)}" style="width:0;background:var(--bad)"></i></div></div>`).join('')}` : ''}</section></div>
  <section class="card" style="margin-top:18px"><header><div class="grow"><h2>Score heatmap</h2><p>Category scores per assessed hotel, weakest first. Hover a cell for figures; click to open the result.</p></div>${done.length > 12 ? `<button class="btn sm" data-act="heat-all">${st.heatAll ? 'Show 12 weakest' : `Show all ${done.length}`}</button>` : ''}</header>
    <div class="fig" data-chart="heat"></div><p class="note" style="margin-top:8px">Columns: ${S.categories.map(c => `${c.no} ${esc(c.name)}`).join(' · ')}</p></section>
  <section class="card tcard" style="margin-top:18px"><header><h2>Hotels in view</h2></header>${hotelTable(scoped)}</section>`;
}
function hotelTable(list) {
  if (!list.length) return '<p class="note" style="padding:0 20px 18px">No hotels match.</p>';
  return `<div class="scroll"><table class="stk"><thead><tr><th>Hotel</th><th class="oc">Area</th><th class="n oc">Rooms</th><th class="n">Held</th><th class="n">Assessed</th><th class="n">Sec 1 / Sec 2</th><th>Result</th><th class="n">Actions</th></tr></thead><tbody>
  ${list.map(r => `<tr><td><div class="who"><span class="ava">${esc(initials(r.h.name))}</span><div><b>${esc(r.h.name)}</b><small>Licence ${esc(r.h.licence || '—')}</small></div></div></td>
  <td class="oc">${esc(r.h.subcity || '')}${r.h.woreda ? ' · ' + esc(r.h.woreda) : ''}</td><td class="n oc">${esc(r.h.rooms || '—')}</td><td class="n"><span class="stars">${stars(Number(r.h.currentStar || 0))}</span></td>
  <td class="n">${r.ev ? `<span class="stars">${stars(r.ev.achieved)}</span>` : '—'}</td><td class="n">${r.ev ? fmt(r.ev.sec.S1.pct) + '% / ' + fmt(r.ev.sec.S2.pct) + '%' : '—'}</td>
  <td>${r.ev ? vPill(r.ev.verdict) + (r.ev.remedy ? ` <span class="pill p-draft">${I('clock')}Fix by ${esc(addMonths(r.a.date, S.remedyMonths))}</span>` : '') : r.any ? draftPill(r.any) : '<span class="pill p-none">Not assessed</span>'}</td>
  <td><div class="acts"><button class="ib" data-edit="${esc(r.h.id)}" data-tip="Profile" aria-label="Profile">${I('edit')}</button><button class="ib" data-assess="${esc(r.h.id)}" data-tip="${r.any && r.any.status !== 'final' ? 'Continue draft' : 'New assessment'}" aria-label="Assess" ${dis()}>${I('play')}</button>${r.a ? `<button class="ib" data-open-report="${esc(r.a.id)}" data-tip="Result" aria-label="Result">${I('award')}</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
}
function emptyState() {
  return `<div class="card empty">${LOGO}<h2>No hotels registered yet</h2><p class="note">Register each hotel with what it has, then run a full assessment against ES 3808-1:2014.</p>
  <div class="row" style="justify-content:center;margin-top:14px"><button class="btn pri" data-act="new-hotel" ${dis()}>${I('plus')}Register a hotel</button><button class="btn" data-act="sample" ${dis()}>${I('spark')}Add a sample hotel</button></div></div>`;
}

// ---------- hotel register ----------
function vHotels() {
  const hs = hotelList(); if (!hs.length) return emptyState();
  const q = st.q.toLowerCase(), R = rows();
  const list = R.filter(r => (!q || [r.h.name, r.h.subcity, r.h.licence, r.h.woreda].join(' ').toLowerCase().includes(q)) && (!st.fv || verdictOf(r) === st.fv));
  const cnt = k => R.filter(r => verdictOf(r) === k).length;
  return `<div class="filters"><div class="search" style="flex:1 1 260px;max-width:400px">${I('search')}<input type="search" id="q" placeholder="Search name, area, licence…" value="${esc(st.q)}" aria-label="Search hotels"></div>
  <div class="chipset" role="radiogroup" aria-label="Filter by result">${[['', 'All', hs.length], ['below', 'Below rating', cnt('below')], ['same', 'Confirmed', cnt('same')], ['above', 'Eligible for higher', cnt('above')], ['none', 'Not assessed', cnt('none')]].map(([k, l, n]) => `<label class="chip"><input type="radio" name="fv" value="${k}" ${st.fv === k ? 'checked' : ''}>${l} <b>${n}</b></label>`).join('')}</div>
  <span class="grow"></span><button class="btn pri" data-act="new-hotel" ${dis()}>${I('plus')}Register hotel</button></div>
  <section class="card tcard">${hotelTable(list)}</section>`;
}
function areaFields(h) {
  const subs = LOC().map(x => x.name);
  if (!subs.length) return `<label class="f">Sub-city<input type="text" name="subcity" value="${esc(h.subcity || '')}" ${dis()}></label><label class="f">Woreda<input type="text" name="woreda" value="${esc(h.woreda || '')}" ${dis()}></label>
    <p class="note" style="grid-column:1/-1;margin:-4px 0 0">${I('pin')} Add sub-cities and woredas under <a href="#admin">Administration</a> to choose them from a list.</p>`;
  if (h.subcity && !subs.includes(h.subcity)) subs.unshift(h.subcity);
  const wd = !h.subcity || !woredasOf(h.subcity).length && !h.woreda;
  return `<label class="f">Sub-city *<select name="subcity" id="h-sub" required ${dis()}><option value="">Select sub-city…</option>${subs.map(x => `<option value="${esc(x)}" ${x === h.subcity ? 'selected' : ''}>${esc(x)}${LOC().some(c => c.name === x) ? '' : ' (not in list)'}</option>`).join('')}</select></label>
  <label class="f">Woreda<select name="woreda" id="h-wor" ${wd || ro() ? 'disabled' : ''}>${woredaOpts(h.subcity, h.woreda)}</select></label>`;
}
function vHotel() {
  const h = st.editing || {};
  const inp = (k, lab, type = 'text', extra = '') => `<label class="f">${lab}<input type="${type}" name="${k}" value="${esc(h[k] ?? '')}" ${extra} ${dis()}></label>`;
  const hist = h.id ? assessOf(h.id) : [];
  return `<form id="hform"><div class="filters"><button type="button" class="btn" data-act="back-hotels">${I('back')}Register</button><span class="grow"></span>${h.id ? `<button type="button" class="btn" data-assess="${esc(h.id)}" ${dis()}>${I('play')}Assess</button>` : ''}<button class="btn pri" ${dis()}>${I('save')}Save hotel</button></div>
  <div class="grid2 even" style="margin-top:0"><section class="card"><header><div class="grow"><h2>Identity and licence</h2></div></header><div class="formgrid">${inp('name', 'Hotel name *', 'text', 'required')}${inp('licence', 'Licence / registration no.')}${areaFields(h)}${inp('address', 'Address / location')}${inp('phone', 'Phone')}${inp('email', 'Email', 'email')}${inp('owner', 'Owner / company')}${inp('gm', 'General manager')}</div></section>
  <section class="card"><header><div class="grow"><h2>Rating held today</h2><p>Scoring ignores this; the result is compared with it at the end.</p></div></header>
  <div class="chipset" role="radiogroup" aria-label="Current star">${DSTARS.map(s => `<label class="chip"><input type="radio" name="currentStar" value="${s}" ${Number(h.currentStar || 0) === s ? 'checked' : ''} ${dis()}>${s ? `<span class="stars">${'★'.repeat(Math.min(5, s))}</span>${s >= 6 ? ' Deluxe' : ''}` : 'Not rated'}</label>`).join('')}</div>
  <div class="formgrid" style="margin-top:14px">${inp('awarded', 'Date awarded', 'date')}${inp('certNo', 'Rating certificate no.')}</div></section></div>
  <section class="card" style="margin-top:18px"><header><div class="grow"><h2>What the hotel has</h2><p>Room count and floors feed the compulsory-requirement and lift checks.</p></div></header><div class="formgrid">${INV.map(([k, l]) => inp(k, l, 'number', 'min="0" step="any"')).join('')}</div>
  <p class="plabel" style="margin-top:16px">Facilities and services on site</p><div class="chipset">${FAC.map(([k, l]) => `<label class="chip"><input type="checkbox" name="fac_${k}" ${h.fac?.[k] ? 'checked' : ''} ${dis()}>${I('check')}${l}</label>`).join('')}</div>
  <label class="f" style="margin-top:14px">Other notes<textarea name="notes" ${dis()}>${esc(h.notes || '')}</textarea></label></section>
  ${h.id ? `<section class="card tcard" style="margin-top:18px"><header><h2>Assessment history</h2></header>${hist.length ? `<div class="scroll"><table class="stk"><thead><tr><th>Date</th><th>Inspector</th><th>Result</th><th class="n">Open</th></tr></thead><tbody>${hist.map(a => { const ev = evalA(a); return `<tr><td>${esc(a.date)}</td><td>${esc(a.inspector || '')}</td><td>${a.status === 'final' ? `<span class="stars">${stars(ev.achieved)}</span> ${vPill(ev.verdict)}` : draftPill(a)}</td><td><div class="acts"><button type="button" class="ib" data-open-assess="${esc(a.id)}" data-tip="Assessment" aria-label="Open assessment">${I('clip')}</button><button type="button" class="ib" data-open-report="${esc(a.id)}" data-tip="Result" aria-label="Open result">${I('award')}</button></div></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="note" style="padding:0 20px 18px">No assessments yet.</p>'}</section>
  <div class="row" style="margin-top:18px"><button type="button" class="btn del" data-act="del-hotel" ${may('remove') && !ro() ? '' : 'disabled title="Only supervisors and administrators can delete hotels"'}>${I('trash')}${st.confirmDel ? 'Click again to delete hotel and its assessments' : 'Delete hotel'}</button></div>` : ''}</form>`;
}

// ---------- assessment ----------
function curAssess() { return st.assessId && st.assess[st.assessId] ? { id: st.assessId, ...st.assess[st.assessId] } : null; }
const ring = p => { const r = 10, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="${r}" fill="none" stroke="var(--grid)" stroke-width="4"/><circle cx="13" cy="13" r="${r}" fill="none" stroke="var(--as)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(c * Math.min(1, p)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 13 13)"/></svg>`; };
function vAssess() {
  const a = curAssess();
  if (!a) {
    const hs = hotelList(); if (!hs.length) return emptyState();
    return `<p class="note" style="margin:0 0 14px">Choose the hotel. The assessment covers every criterion, whatever star the hotel holds today.</p><section class="card tcard"><div class="scroll"><table class="stk"><thead><tr><th>Hotel</th><th class="n">Held</th><th>Latest</th><th class="n"></th></tr></thead><tbody>${hs.map(h => { const x = assessOf(h.id)[0]; return `<tr><td><div class="who"><span class="ava">${esc(initials(h.name))}</span><b>${esc(h.name)}</b></div></td><td class="n"><span class="stars">${stars(Number(h.currentStar || 0))}</span></td><td>${x ? esc(x.date) + (x.status === 'final' ? ' · final' : ' · draft') : '—'}</td><td><div class="acts"><button class="btn sm pri" data-assess="${esc(h.id)}" ${dis()}>${I('play')}${x && x.status !== 'final' ? 'Continue draft' : 'New assessment'}</button></div></td></tr>`; }).join('')}</tbody></table></div></section>`;
  }
  const h = hotelFor(a), ev = evalA(a), fin = a.status === 'final', d = (ro() || fin) ? 'disabled' : '', canFin = may('finalise') && st.canWrite;
  const mandMet = ev.reqs.filter(r => r.met !== null).length;
  const catBtn = (id, name, sub, p) => `<button data-cat="${id}" aria-current="${st.cat === id}">${ring(p)}<span>${esc(name)}</span><small>${sub}</small></button>`;
  const nav = catBtn('mand', 'Compulsory', `${mandMet}/${ev.reqs.length}`, mandMet / ev.reqs.length) +
    S.sections.map(s => `<div class="sec">${esc(s.name)}</div>` + ev.cats.filter(c => c.cat.section === s.id).map(c => catBtn(c.cat.id, c.cat.no + '. ' + c.cat.name, `${Math.round(c.pct)}%`, c.total ? c.answered / c.total : 1)).join('')).join('');
  let body;
  if (st.cat === 'mand') {
    body = `<section class="card"><header><div class="grow"><h2>Compulsory requirements</h2><p>Each must be met for the star levels shown. One not met caps the result below that level, whatever the points.</p></div></header>` +
      ev.reqs.map(r => `<div class="req"><div class="t"><b>${esc(r.cat)}</b> · ${esc(r.text)}<br><span class="note">Required for ${r.stars.length >= 6 ? 'all stars' : r.stars.filter(s => s < 6).map(s => s + '★').join(', ')}</span></div>
      ${r.auto ? `<span class="pill ${r.met ? 'p-above' : 'p-below'}">${I(r.met ? 'check' : 'x')}${r.met ? 'Met' : 'Not met'} · ${esc(h.rooms || 0)} rooms</span>` :
      `<div class="seg" role="group" aria-label="${esc(r.text)}"><button class="y" aria-pressed="${r.met === true}" data-mand="${r.id}" data-v="1" ${d}>${I('check')}Met</button><button class="n" aria-pressed="${r.met === false}" data-mand="${r.id}" data-v="0" ${d}>${I('x')}Not met</button></div>`}</div>`).join('') + '</section>';
  } else {
    const c = ev.cats.find(x => x.cat.id === st.cat) || ev.cats[0], ans = a.answers || {};
    body = `<div class="row" style="margin-bottom:12px"><h2 class="grow">${c.cat.no}. ${esc(c.cat.name)}</h2><span class="sc">${c.score} / ${c.max} · ${Math.round(c.pct)}%</span></div>` + c.items.map(ir => {
      const it = ir.item, av = ans[it.id] || {};
      if (ir.na) return `<section class="card item"><header><h3>${esc(it.name)}</h3><span class="note">Not applicable – fewer than 3 floors</span></header></section>`;
      const parts = it.parts.map((p, pi) => {
        if (p[0] === 't') return `<label class="opt"><input type="checkbox" data-it="${it.id}" data-p="${pi}" ${av[pi] === true ? 'checked' : ''} ${d}><span class="pt">+${p[1]}</span><span>${esc(p[2])}</span></label>`;
        const name = `r_${it.id}_${pi}`;
        return `<div class="plabel">${esc(p[1] === 'Level' ? 'Choose the description that matches what you observe' : p[1])}</div><div class="opts">` + p[2].map((o, oi) => `<label class="opt ${o[1].startsWith('!') ? 'bad' : ''}"><input type="radio" name="${name}" data-it="${it.id}" data-p="${pi}" value="${oi}" ${String(av[pi]) === String(oi) ? 'checked' : ''} ${d}><span class="pt">${o[0]}</span><span>${esc(o[1].replace(/^!/, ''))}${o[1].startsWith('!') ? ' <b>· unacceptable</b>' : ''}</span></label>`).join('') +
          (p[1] !== 'Level' ? `<label class="opt"><input type="radio" name="${name}" data-it="${it.id}" data-p="${pi}" value="" ${av[pi] === undefined || av[pi] === '' || av[pi] === null ? 'checked' : ''} ${d}><span class="pt">0</span><span>None / not provided</span></label>` : '') + '</div>';
      }).join('');
      return `<section class="card item ${ir.fail ? 'fail' : ''}"><header><h3>${esc(it.name)}</h3><span class="sc">${ir.score} / ${ir.max}</span></header>${it.note ? `<p class="note">${esc(it.note)}</p>` : ''}${it.parts.every(p => p[0] === 't') ? '<div class="plabel">Tick what is present</div>' : ''}<div class="opts">${parts}</div>
      <label class="f" style="margin-top:10px">Evidence / observation<textarea data-note="${it.id}" ${d}>${esc(a.notes?.[it.id] || '')}</textarea></label></section>`;
    }).join('');
  }
  const ids = ['mand', ...S.categories.map(c => c.id)], i = ids.indexOf(st.cat);
  const pager = `<div class="row" style="margin-top:6px">${i > 0 ? `<button class="btn" data-cat="${ids[i - 1]}">${I('back')}Previous</button>` : ''}<span class="grow"></span>${i < ids.length - 1 ? `<button class="btn pri" data-cat="${ids[i + 1]}">Next${I('next')}</button>` : (canFin ? `<button class="btn pri" data-act="finalise" ${fin ? 'disabled' : ''}>${I('lock')}Finalise assessment</button>` : `<button class="btn pri" data-act="submit" ${ro() || fin || a.status === 'submitted' ? 'disabled' : ''}>${I('send')}${a.status === 'submitted' ? 'Submitted for review' : 'Submit for review'}</button>`)}</div>`;
  const m = (lab, val, pct) => `<div class="m"><small>${lab}</small><b>${val}</b>${pct != null ? `<div class="mini"><i data-w="${Math.min(100, pct).toFixed(1)}" style="width:0"></i></div>` : ''}</div>`;
  return `<div class="filters"><div class="who"><span class="ava">${esc(initials(h.name))}</span><div><b>${esc(h.name || 'Hotel')}</b><small><span class="stars">${stars(Number(h.currentStar || 0))}</span> held · ${fin ? 'final' : a.status === 'submitted' ? 'awaiting review by a supervisor' : 'draft, saved automatically'}</small></div></div><span class="grow"></span>
    <label class="f" style="flex:0 1 170px">Date<input type="date" id="adate" value="${esc(a.date)}" ${d}></label><label class="f" style="flex:0 1 240px">Inspector(s)<input type="text" id="ainsp" value="${esc(a.inspector || '')}" ${d}></label></div>
  <section class="card summary" aria-live="polite">${m('Section 1', fmt(ev.sec.S1.pct) + '%', ev.sec.S1.pct)}${m('Section 2', fmt(ev.sec.S2.pct) + '%', ev.sec.S2.pct)}${m('Points support', sLab(ev.pointsStar))}${m('Compulsory cap', sLab(ev.cap))}
    <div class="m"><small>Result · ${ev.answeredItems}/${ev.totalItems} criteria</small><b class="stars">${ev.achieved ? stars(ev.achieved) : 'Not rated'}</b></div>
    <div class="row">${vPill(ev.verdict)}${canFin ? (fin ? `<button class="ib" data-act="reopen" data-tip="Reopen to edit" aria-label="Reopen">${I('unlock')}</button>` : `<button class="ib" data-act="finalise" data-tip="Finalise" aria-label="Finalise">${I('lock')}</button>`) : fin ? '' : `<button class="ib" data-act="submit" data-tip="${a.status === 'submitted' ? 'Submitted for review' : 'Submit for review'}" aria-label="Submit for review" ${ro() || a.status === 'submitted' ? 'disabled' : ''}>${I('send')}</button>`}</div></section>
  <div class="assess"><nav class="card cats" aria-label="Assessment sections">${nav}</nav><div>${body}${pager}</div></div>`;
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
function meter(label, pct) {
  return `<div class="meter"><div class="lab"><b>${label}</b><span>${fmt(pct)}%</span></div><div class="track"><div class="fill" data-w="${Math.min(100, pct).toFixed(1)}"></div>
  ${S.thresholds.map(t => `<div class="tick" style="left:${t.min}%"><span>${t.star >= 6 ? '5★D' : t.star + '★'}</span></div>`).join('')}</div></div>`;
}
function gapHtml(ev, target, title) {
  const g = E.gapTo(S, ev, target); if (!g) return '';
  if (g.ok) return `<h3>${title}</h3><p>All compulsory requirements and section thresholds for ${g.label} are met.</p>`;
  return `<h3 style="margin:6px 0 10px">${title}</h3>
  ${g.reqs.length ? `<p class="plabel">Compulsory requirements to put in place</p><ul class="checks">${g.reqs.map(r => `<li><span class="${r.met === null ? 'q' : 'x'}">${I(r.met === null ? 'alert' : 'x')}</span><span><b>${esc(r.cat)}:</b> ${esc(r.text)}${r.met === null ? ' <span class="note">(not yet checked)</span>' : ''}</span></li>`).join('')}</ul>` : ''}
  ${g.sections.filter(s => s.need > 0).map(s => `<p class="plabel" style="margin-top:16px">${esc(s.sec.name)}: ${fmt(s.pct)}% now, ${s.min}% needed – gain at least ${s.need} points. Biggest opportunities:</p>
  <div class="scroll"><table class="stk"><thead><tr><th>Area</th><th>Criterion</th><th class="n">Now</th><th class="n">Possible</th><th>What to improve</th></tr></thead><tbody>
  ${s.picks.map(p => `<tr><td>${esc(p.cat.name)}</td><td><b>${esc(p.item.name)}</b></td><td class="n">${p.score}</td><td class="n">${p.max}</td><td>${p.next ? `Reach: ${esc(p.next.text)} <span class="note">(${p.next.pts} pts)</span>` : 'Provide the missing facilities/services in this criterion'}</td></tr>`).join('')}
  </tbody></table></div>${s.reachable ? '' : '<p class="note">Even full marks in the remaining criteria would not close this gap.</p>'}`).join('')}`;
}
function vReport() {
  const a = curAssess();
  if (!a) return `<section class="card empty">${LOGO}<h2>No assessment selected</h2><p class="note">Open a hotel's result from the register or the dashboard.</p><button class="btn pri" data-act="back-hotels">${I('hotel')}Hotel register</button></section>`;
  const h = hotelFor(a), ev = evalA(a), cur = ev.current;
  const head = ev.verdict === 'below' ? `Scores below its ${E.starLabel(cur)} rating` : ev.verdict === 'above' ? `Qualifies for ${E.starLabel(ev.achieved)} – recommend applying` : `${E.starLabel(cur)} rating confirmed`;
  const why = ev.cap < ev.pointsStar ? `Points support ${E.starLabel(ev.pointsStar)}, but compulsory requirements limit the result to ${E.starLabel(ev.cap)}.` : `Both sections must reach the threshold; the lower decides. Section 1 supports ${E.starLabel(ev.secGrades.S1)}, Section 2 supports ${E.starLabel(ev.secGrades.S2)}.`;
  let rec;
  if (ev.verdict === 'below') rec = gapHtml(ev, cur, `What ${esc(h.name)} must improve to keep ${E.starLabel(cur)}`);
  else if (ev.verdict === 'above') rec = `<p>The hotel meets every requirement for <b>${E.starLabel(ev.achieved)}</b>. Recommend it applies for regrading.</p>` + (ev.achieved < 6 ? gapHtml(ev, ev.achieved + 1, `Further path to ${E.starLabel(ev.achieved + 1)}`) : '');
  else rec = `<p>The hotel keeps its ${E.starLabel(cur)} rating.</p>` + (cur < 6 ? gapHtml(ev, cur + 1, `Path to ${E.starLabel(cur + 1)}`) : '');
  const unmet = ev.reqs.filter(r => r.met !== true);
  return `${a.status !== 'final' ? `<div class="flag">${I(a.status === 'submitted' ? 'send' : 'edit')}<div><b>${a.status === 'submitted' ? 'Awaiting review.' : 'Draft.'}</b> This result is provisional until a supervisor or administrator finalises the assessment.</div></div>` : ''}
  ${!ev.complete ? `<div class="flag">${I('alert')}<div>${ev.totalItems - ev.answeredItems} criteria and ${ev.reqs.filter(r => r.met === null).length} compulsory requirements are not yet recorded; they count as zero / not met.</div></div>` : ''}
  <section class="hero ${ev.verdict === 'below' ? 'below' : ''}">${SEAL(ev.achieved)}<div><div style="font-size:13px;color:rgb(255 255 255/.75)">${esc(h.name)} · assessed ${esc(a.date)}${a.inspector ? ' by ' + esc(a.inspector) : ''}</div><h2>${head}</h2><p>${why}</p></div>
    <div class="cmp"><div><small>Held</small>${sLab(cur)}</div>${I(VI[ev.verdict])}<div><small>Assessed</small>${sLab(ev.achieved)}</div><div><small>Total</small>${Math.round(ev.total.pct)}%</div></div></section>
  ${ev.remedy ? `<div class="flag b">${I('clock')}<div><b>3-month remedy rule.</b> ${ev.fails.length} ${ev.fails.length > 1 ? 'criteria are' : 'criterion is'} at an unacceptable level: ${ev.fails.map(f => esc(f.item.name) + ' (' + esc(f.cat.name) + ')').join('; ')}. Grading is suspended until fixed to the inspectors' satisfaction, by <b>${esc(addMonths(a.date, S.remedyMonths))}</b>; otherwise the application is rejected.</div></div>` : ''}
  <div class="grid2 even" style="margin-top:0"><section class="card"><header><div class="grow"><h2>Category profile</h2><p>Score by category. The dashed gold ring is the ${ev.verdict === 'below' ? 'threshold to keep the current star' : 'next star threshold'}.</p></div></header>
    <div class="fig" data-chart="radar" style="height:360px"></div><div class="legend"><span><i style="background:var(--as)"></i>Assessed score</span><span><i style="background:var(--gold)"></i><span data-tl>Threshold</span></span></div></section>
  <section class="card"><header><div class="grow"><h2>Sections against star thresholds</h2><p>Both sections must clear a threshold for that star.</p></div></header>${meter('Section 1 · Standard criteria', ev.sec.S1.pct)}${meter('Section 2 · Category-specific', ev.sec.S2.pct)}
    <h3 style="margin-top:4px">Compulsory requirements</h3>${unmet.length ? `<ul class="checks">${unmet.map(r => `<li><span class="${r.met === false ? 'x' : 'q'}">${I(r.met === false ? 'x' : 'alert')}</span><span>${esc(r.text)} <span class="note">· ${r.met === false ? 'not met' : 'not checked'} · ${r.stars.length >= 6 ? 'all stars' : r.stars.filter(s => s < 6).map(s => s + '★').join(', ')}</span></span></li>`).join('')}</ul>` : `<ul class="checks"><li><span class="ok">${I('check')}</span>All ${ev.reqs.length} compulsory requirements are met.</li></ul>`}</section></div>
  <section class="card" style="margin-top:18px"><header><div class="grow"><h2>Recommendation</h2></div><button class="btn" data-act="copy">${I('copy')}Copy report text</button></header>${rec}</section>
  <section class="card tcard" style="margin-top:18px"><header><h2>Scores by category</h2></header><div class="scroll"><table><thead><tr><th>Category</th><th>Section</th><th class="n">Score</th><th class="n">Max</th><th style="width:34%">Share of maximum</th></tr></thead><tbody>
  ${ev.cats.map(c => `<tr><td>${c.cat.no}. ${esc(c.cat.name)}</td><td>${c.cat.section === 'S1' ? 'Section 1' : 'Section 2'}</td><td class="n">${c.score}</td><td class="n">${c.max}</td><td><div class="row" style="flex-wrap:nowrap"><div class="mini grow" style="margin:0"><i data-w="${c.pct.toFixed(1)}" style="width:0"></i></div><b style="min-width:40px;text-align:right">${Math.round(c.pct)}%</b></div></td></tr>`).join('')}</tbody></table></div></section>`;
}
function reportText(a) {
  const h = hotelFor(a), ev = evalA(a), L = [];
  L.push(`${(st.settings.system?.city || DEF_EN).toUpperCase()} (${st.settings.system?.cityOm || DEF_OM})`, 'Oromia Regional State, Ethiopia', '', `HOTEL STAR RE-ASSESSMENT – ${S.code}`, `Hotel: ${h.name || ''} (licence ${h.licence || '—'}), ${h.subcity || ''}`, `Assessment date: ${a.date}  Inspector(s): ${a.inspector || ''}  Status: ${a.status}`, '',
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

// ---------- standard ----------
function vStandard() {
  const mx = S.categories.map(c => ({ c, m: c.items.reduce((s, i) => s + E.itemMax(i), 0) })), top = Math.max(...mx.map(x => x.m));
  return `<div class="grid2 even" style="margin-top:0"><section class="card"><header><div class="grow"><h2>How the star is decided</h2></div></header><ol style="padding-left:20px;margin:0;display:grid;gap:6px">
  <li>Every criterion is scored on site: pick the matching description for graded criteria, tick what is present for checklists.</li>
  <li>Section 1 (exterior, bedrooms, bathrooms) and Section 2 (all other categories) are each scored as a percentage.</li>
  <li>The star is the highest level reached in <b>both</b> sections: ${S.thresholds.map(t => `${t.label} ≥ ${t.min}%`).join(', ')}; below 30% is Basic.</li>
  <li>The result is capped by the compulsory requirements for each level.</li>
  <li>A criterion at the unacceptable level gives 3 months to remedy, with grading suspended; if not fixed, the application is rejected.</li>
  <li>The result is compared with the star held today: below → improvement list; equal → confirmed; above → recommend applying.</li></ol>
  <p class="note">Printed subtotals do not always equal the sum of their criteria (Bedrooms shows 317; its criteria add to 282). The system uses the achievable maximum so percentages are fair. Lifts count only for buildings of 3+ floors.</p></section>
  <section class="card"><header><div class="grow"><h2>Maximum points by category</h2><p>Achievable maximum used here, with the printed subtotal after the slash.</p></div></header>
  ${mx.map(({ c, m }) => { const k = tipKey(c.name, [['Used maximum', String(m), c.section === 'S1' ? 'var(--held)' : 'var(--as)'], ['Printed subtotal', String(c.docMax)]]); return `<div class="mark" tabindex="0" data-t="${k}" style="display:grid;grid-template-columns:minmax(0,1fr) 74px;gap:4px 10px;margin:8px 0;font-size:14px"><span>${c.no}. ${esc(c.name)}</span><b style="text-align:right">${m} <span class="note">/${c.docMax}</span></b><div class="mini" style="grid-column:1/-1;margin:0"><i data-w="${(100 * m / top).toFixed(1)}" style="width:0;background:${c.section === 'S1' ? 'var(--held)' : 'var(--as)'}"></i></div></div>`; }).join('')}
  <div class="legend"><span><i style="background:var(--held)"></i>Section 1</span><span><i style="background:var(--as)"></i>Section 2</span></div></section></div>
  <section class="card tcard" style="margin-top:18px"><header><h2>Compulsory requirements by star</h2></header><div class="scroll"><table class="stk"><thead><tr><th>Area</th><th>Requirement</th>${[1, 2, 3, 4, 5].map(s => `<th class="n">${s}★</th>`).join('')}</tr></thead><tbody>${S.mandatory.map(r => `<tr><td>${esc(r.cat)}</td><td>${esc(r.text)}</td>${[1, 2, 3, 4, 5].map(s => `<td class="n" style="color:var(--em)">${r.stars.includes(s) ? I('check') : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
}

// ---------- administration ----------
function vAdmin() {
  if (isApi() && !may('admin')) return `<section class="card empty" style="max-width:520px;margin:20px auto">${I('lock', 'i big')}<h2 style="margin-top:8px">Administrators only</h2><p class="note">Ask an administrator if you need a change to users, sub-cities, woredas or settings.</p></section>`;
  const locs = LOC(), hs = hotelList(), A = Object.values(st.assess);
  const hotelsIn = (sub, wor) => hs.filter(h => h.subcity === sub && (wor === undefined || h.woreda === wor)).length;
  if (!locs.some(c => c.name === st.selSub)) st.selSub = locs[0]?.name || '';
  const sel = locs.find(c => c.name === st.selSub);
  const unknown = [...new Set(hs.map(h => h.subcity).filter(x => x && !locs.some(c => c.name === x)))];
  const unknownW = hs.filter(h => h.subcity && h.woreda && locs.some(c => c.name === h.subcity) && !woredasOf(h.subcity).includes(h.woreda)).length;
  const samples = hs.filter(h => /^sample:/i.test(h.name || '') || /^SAMPLE-/i.test(h.licence || '')).length;
  const wCount = locs.reduce((n, c) => n + (c.woredas || []).length, 0);
  const kpi = (ic, cls, v, l) => `<div class="kpi" style="cursor:default"><span class="ic ${cls}">${I(ic)}</span><b>${v}</b><span>${l}</span></div>`;
  return `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">${kpi('pin', 'h', locs.length, 'Sub-cities')}${kpi('pin', '', wCount, 'Woredas')}${kpi('hotel', 'h', hs.length, 'Hotels registered')}${kpi('clip', '', A.filter(a => a.status === 'final').length, 'Final assessments')}${kpi('edit', 'g', A.filter(a => a.status !== 'final').length, 'Drafts in progress')}</div>
  <section class="card" style="margin-top:18px"><header><div class="grow"><h2>Sub-cities and woredas</h2><p>Create the sub-cities, then the woredas under each one. These lists drive the hotel form and the dashboard filters.</p></div>
    ${unknown.length || unknownW ? `<button class="btn" data-act="adm-import">${I('down')}Add ${unknown.length ? unknown.length + ' sub-cit' + (unknown.length > 1 ? 'ies' : 'y') : ''}${unknown.length && unknownW ? ' and ' : ''}${unknownW ? 'woredas' : ''} from hotel records</button>` : ''}</header>
    <div class="admgrid">
      <div class="admlist"><form data-form="add-sub" class="row" style="flex-wrap:nowrap;margin-bottom:10px"><input type="text" id="new-sub" placeholder="New sub-city name" aria-label="New sub-city name" ${dis()}><button class="ib" data-tip="Add sub-city" aria-label="Add sub-city" ${dis()}>${I('plus')}</button></form>
        ${locs.length ? `<div class="sublist" role="listbox" aria-label="Sub-cities">${locs.map(c => `<button class="subitem" role="option" aria-selected="${c.name === st.selSub}" data-sel-sub="${esc(c.name)}">${I('pin')}<span class="grow">${esc(c.name)}</span><small>${(c.woredas || []).length} woreda${(c.woredas || []).length === 1 ? '' : 's'} · ${hotelsIn(c.name)} hotel${hotelsIn(c.name) === 1 ? '' : 's'}</small></button>`).join('')}</div>` : '<p class="note">No sub-cities yet. Add the first one above.</p>'}
      </div>
      <div class="admdetail">${sel ? `<form data-form="ren-sub" class="row" style="flex-wrap:nowrap"><label class="f grow">Sub-city name<input type="text" id="ren-sub" value="${esc(sel.name)}" ${dis()}></label><button class="ib" style="align-self:flex-end" data-tip="Save name" aria-label="Save sub-city name" ${dis()}>${I('save')}</button>
          <button type="button" class="ib danger" style="align-self:flex-end" data-act="del-sub" data-tip="${hotelsIn(sel.name) ? 'Has hotels – cannot delete' : st.confirmSub === sel.name ? 'Click again to delete' : 'Delete sub-city'}" aria-label="Delete sub-city" ${hotelsIn(sel.name) || ro() ? 'disabled' : ''}>${I('trash')}</button></form>
        ${st.confirmSub === sel.name ? `<p class="flag b" style="margin-top:10px">${I('alert')}<span>Click the bin again to delete <b>${esc(sel.name)}</b> and its ${(sel.woredas || []).length} woredas.</span></p>` : ''}
        <h3 style="margin:18px 0 8px">Woredas in ${esc(sel.name)}</h3>
        <form data-form="add-wor" class="row" style="flex-wrap:nowrap;margin-bottom:12px"><input type="text" id="new-wor" placeholder="New woreda, e.g. 01" aria-label="New woreda name" ${dis()}><button class="btn pri" ${dis()}>${I('plus')}Add woreda</button></form>
        ${(sel.woredas || []).length ? `<div class="wlist">${(sel.woredas || []).slice().sort(byName).map(w => { const n = hotelsIn(sel.name, w.name); return `<div class="wchip"><span class="grow"><b>${esc(w.name)}</b><small>${n} hotel${n === 1 ? '' : 's'}</small></span>
          <button class="ib" data-ren-wor="${esc(w.id)}" data-tip="Rename" aria-label="Rename woreda ${esc(w.name)}" ${dis()}>${I('edit')}</button><button class="ib danger" data-del-wor="${esc(w.id)}" data-tip="${n ? 'Has hotels – cannot delete' : 'Delete woreda'}" aria-label="Delete woreda ${esc(w.name)}" ${n || ro() ? 'disabled' : ''}>${I('trash')}</button></div>`; }).join('')}</div>` : '<p class="note">No woredas yet in this sub-city.</p>'}
        ${st.renWor ? `<form data-form="ren-wor" class="row" style="margin-top:12px;flex-wrap:nowrap"><label class="f grow">Rename woreda<input type="text" id="ren-wor" value="${esc((sel.woredas || []).find(w => w.id === st.renWor)?.name || '')}"></label><button class="btn pri" style="align-self:flex-end">${I('save')}Save</button><button type="button" class="btn" style="align-self:flex-end" data-act="ren-wor-cancel">Cancel</button></form>` : ''}`
        : '<div class="empty" style="padding:30px 10px">' + I('pin') + '<p class="note">Select or add a sub-city to manage its woredas.</p></div>'}</div>
    </div></section>
  ${isApi() ? usersCard() : ''}
  <div class="grid2 even"><section class="card"><header><div class="grow"><h2>System settings</h2><p>Shown in the banner beside the Oromia flag and on copied reports.</p></div></header>
    <form data-form="sys" class="formgrid" style="grid-template-columns:minmax(0,1fr)"><label class="f">Administration name (English)<input type="text" id="sys-city" value="${esc(st.settings.system?.city || DEF_EN)}" ${dis()}></label><label class="f">Administration name (Afaan Oromo)<input type="text" id="sys-cityom" value="${esc(st.settings.system?.cityOm || DEF_OM)}" lang="om" ${dis()}></label><div><button class="btn pri" ${dis()}>${I('save')}Save</button></div></form></section>
  <section class="card"><header><div class="grow"><h2>Data</h2><p>${window.HSR_BACKEND === 'api' ? 'Download a backup regularly. Restoring replaces all hotels, assessments and settings with the file contents.' : 'Sample records can be removed here.'}</p></div></header>
    <div class="row">${window.HSR_BACKEND === 'api' ? `<a class="btn pri" href="api/export" download>${I('down')}Download backup</a><label class="btn">${I('up')}Restore from backup…<input type="file" id="importFile" accept="application/json,.json" hidden ${dis()}></label>` : ''}
    <button class="btn del" data-act="del-samples" ${samples && !ro() ? '' : 'disabled'}>${I('trash')}${st.confirmSamples ? 'Click again to remove' : 'Remove sample records'} (${samples})</button></div></section></div>
  ${isApi() ? '' : `<section class="card" style="margin-top:18px"><header><div class="grow"><h2>Access</h2></div></header><ul class="checks"><li><span class="ok">${I('check')}</span><span>Who can view or edit is set from this page's Share menu. Contributors and above can change data.</span></li></ul></section>`}`;
}
// ---------- users (server mode) ----------
const genPw = () => { const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const r = crypto.getRandomValues(new Uint32Array(12)); return [...r].map(x => c[x % c.length]).join(''); };
async function api(url, method = 'GET', body) {
  const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 401) { location.href = 'login'; throw new Error('401'); }
  const d = r.status === 204 ? {} : await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.message || d.error || ('Error ' + r.status));
  return d;
}
async function loadUsers() { st.usersLoading = true; try { const d = await api('api/users'); st.users = d.users; st.builtinUsers = d.builtin; } catch (e) { toast(e.message); st.users = []; } st.usersLoading = false; if (st.view === 'admin') render(); }
const roleSel = (id, cur, extra = '') => `<select ${id ? `id="${id}"` : ''} ${extra}>${Object.entries(ROLE_INFO).map(([k, [l]]) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
const when = t => { if (!t) return 'Never'; const d = new Date(t), m = (Date.now() - d) / 6e4; return m < 1 ? 'Just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : d.toISOString().slice(0, 10); };
function usersCard() {
  if (!st.users && !st.usersLoading) loadUsers();
  const U = st.users || [], counts = Object.fromEntries(Object.keys(ROLE_INFO).map(k => [k, U.filter(u => u.role === k && u.active).length]));
  return `<section class="card tcard" style="margin-top:18px"><header><div class="grow"><h2>Users and roles</h2><p>Give each person their own sign-in and the role that matches their work. Role changes apply immediately.</p></div>
    <button class="btn pri" data-act="user-new">${I('plus')}Add user</button></header>
    <div style="padding:0 20px"><div class="roles4">${Object.entries(ROLE_INFO).map(([k, [l, ic, d]]) => `<div class="rolecard"><span class="ic">${I(ic)}</span><div><b>${l}</b> <span class="note">· ${counts[k] || 0} active</span><p>${d}</p></div></div>`).join('')}</div>
    ${st.newPw ? `<div class="flag" style="margin-top:14px">${I('key')}<div class="grow"><b>Give this password to ${esc(st.newPw.who)}:</b> <code class="pw">${esc(st.newPw.pw)}</code><br><span class="note">It is shown only once. They can change it under My account after signing in.</span></div><button class="btn sm" data-act="copy-pw">${I('copy')}Copy</button><button class="ib" data-act="hide-pw" aria-label="Dismiss" data-tip="Dismiss">${I('x')}</button></div>` : ''}
    ${st.userForm ? `<form data-form="user-new" class="card" style="margin-top:14px;background:var(--surf2)"><h3 style="margin-bottom:12px">New user</h3><div class="formgrid">
      <label class="f">Full name<input type="text" id="nu-name" required maxlength="80" placeholder="e.g. Chaltu Bekele"></label>
      <label class="f">User name<input type="text" id="nu-user" required pattern="[a-z0-9._-]{3,32}" placeholder="e.g. chaltu.b" autocapitalize="none" spellcheck="false" title="3–32 lowercase letters, digits, dot, dash or underscore"></label>
      <label class="f">Role${roleSel('nu-role', 'inspector')}</label>
      <label class="f">Temporary password<span class="row" style="flex-wrap:nowrap;gap:6px"><input type="text" id="nu-pw" required minlength="8" value="${genPw()}" autocomplete="off" spellcheck="false"><button type="button" class="ib" data-act="gen-pw" data-tip="Generate another" aria-label="Generate password">${I('spark')}</button></span></label></div>
      <div class="row" style="margin-top:14px"><button class="btn pri">${I('plus')}Create user</button><button type="button" class="btn" data-act="user-cancel">Cancel</button></div></form>` : ''}</div>
    ${st.usersLoading && !st.users ? '<p class="note" style="padding:16px 20px">Loading users…</p>' : `<div class="scroll" style="margin-top:14px"><table class="stk"><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Last sign-in</th><th class="n">Actions</th></tr></thead><tbody>
    ${U.map(u => { const self = u.username === st.me?.user; return `<tr><td><div class="who"><span class="ava">${esc(initials(u.name || u.username))}</span><div><b>${esc(u.name || u.username)}${self ? ' <span class="note">(you)</span>' : ''}</b><small>${esc(u.username)}</small></div></div></td>
      <td>${roleSel('', u.role, `data-user-role="${esc(u.id)}" aria-label="Role for ${esc(u.username)}" ${self ? 'disabled' : ''} style="max-width:180px;min-height:38px"`)}</td>
      <td>${u.active ? `<span class="pill p-above">${I('check')}Active</span>` : `<span class="pill p-below">${I('lock')}Disabled</span>`}</td><td>${when(u.lastLogin)}</td>
      <td><div class="acts"><button class="ib" data-user-reset="${esc(u.id)}" data-tip="Reset password" aria-label="Reset password">${I('key')}</button>
      <button class="ib" data-user-toggle="${esc(u.id)}" data-tip="${u.active ? 'Disable sign-in' : 'Enable sign-in'}" aria-label="${u.active ? 'Disable' : 'Enable'}" ${self ? 'disabled' : ''}>${I(u.active ? 'lock' : 'unlock')}</button>
      <button class="ib danger" data-user-del="${esc(u.id)}" data-tip="${st.confirmUser === u.id ? 'Click again to delete' : 'Delete user'}" aria-label="Delete user" ${self ? 'disabled' : ''}>${I('trash')}</button></div></td></tr>`; }).join('') || '<tr><td colspan="5" class="note">No users yet. Add the first one above.</td></tr>'}</tbody></table></div>`}
    <p class="note" style="padding:12px 20px 18px;margin:0">${I('alert')} Built-in accounts managed in the Render dashboard (Environment): ${(st.builtinUsers || []).map(b => `<b>${esc(b.username)}</b> (${ROLE_INFO[b.role][0]})`).join(', ') || 'none'}. Keep the built-in administrator as an emergency account and give everyone else a personal user.</p></section>`;
}
// ---------- my account ----------
function vAccount() {
  if (!isApi() || !st.me) return `<section class="card empty">${I('user', 'i big')}<h2>My account</h2><p class="note">Accounts are managed by Claude's Share menu for this version.</p></section>`;
  const r = ROLE_INFO[st.me.role] || [st.me.role, 'user', ''];
  return `<div class="grid2 even" style="margin-top:0"><section class="card"><header><span class="ava" style="width:56px;height:56px;font-size:20px">${esc(initials(st.me.name || st.me.user))}</span><div class="grow"><h2>${esc(st.me.name || st.me.user)}</h2><p>${esc(st.me.user)} · ${r[0]}</p></div></header>
    <p class="plabel">What your role allows</p><p style="margin-top:0">${r[2]}</p>
    <ul class="checks">${[['write', 'Register hotels and fill in assessments'], ['finalise', 'Finalise and reopen assessments'], ['remove', 'Delete hotels'], ['admin', 'Manage users, areas, settings and backups']].map(([k, l]) => `<li><span class="${may(k) ? 'ok' : 'x'}">${I(may(k) ? 'check' : 'x')}</span>${l}</li>`).join('')}</ul></section>
  <section class="card"><header><div class="grow"><h2>Change password</h2><p>${st.me.builtin ? 'This built-in account’s password is set in the Render dashboard (Environment).' : 'Use at least 8 characters. Your other devices will be signed out.'}</p></div></header>
    ${st.me.builtin ? '' : `<form data-form="my-pw" class="formgrid" style="grid-template-columns:minmax(0,1fr)"><label class="f">Current password<input type="password" id="pw-cur" autocomplete="current-password" required></label><label class="f">New password<input type="password" id="pw-new" autocomplete="new-password" minlength="8" required></label><label class="f">Repeat new password<input type="password" id="pw-rep" autocomplete="new-password" minlength="8" required></label><div><button class="btn pri">${I('key')}Change password</button></div></form>`}
    <form method="post" action="logout" style="margin-top:18px"><button class="btn">${I('logout')}Sign out</button></form></section></div>`;
}
function locMut(fn) { const list = JSON.parse(JSON.stringify(st.settings.locations?.subcities || [])); const r = fn(list); if (r === false) return; saveLocs(list); render(); }
function cascade(match, patch) { hotelList().filter(match).forEach(h => { const { id, ...doc } = h; save('hotels', id, { ...doc, ...patch(doc), updatedAt: Date.now() }); }); }
document.addEventListener('submit', e => {
  const k = e.target.dataset?.form; if (!k) return; e.preventDefault();
  const val = id => ($('#' + id)?.value || '').trim();
  if (k === 'unlock') {
    st.adminKey = val('adm-key');
    st.j('api/admin/check', { method: 'POST' }).then(() => { st.adminOk = true; try { sessionStorage.setItem('hsr-admin', st.adminKey); } catch (x) {} toast('Administration unlocked'); render(); }, () => { st.adminKey = ''; toast('Wrong administrator password'); });
    return;
  }
  if (k === 'user-new') {
    const b = { name: val('nu-name'), username: val('nu-user').toLowerCase(), role: $('#nu-role').value, password: $('#nu-pw').value };
    api('api/users', 'POST', b).then(() => { st.userForm = false; st.newPw = { who: b.name || b.username, pw: b.password }; toast(`User ${b.username} created`); loadUsers(); }, x => toast(x.message));
    return;
  }
  if (k === 'my-pw') {
    const c = $('#pw-cur').value, n = $('#pw-new').value, r = $('#pw-rep').value;
    if (n !== r) { toast('The new passwords do not match'); return; }
    api('api/account/password', 'POST', { current: c, next: n }).then(() => { toast('Password changed'); render(); }, x => toast(x.message));
    return;
  }
  if (k === 'add-sub') { const n = val('new-sub'); if (!n) return; if (LOC().some(c => c.name.toLowerCase() === n.toLowerCase())) { toast('That sub-city already exists'); return; }
    st.selSub = n; locMut(l => { l.push({ id: uid('s'), name: n, woredas: [] }); }); toast(`Sub-city “${n}” added – now add its woredas`); setTimeout(() => $('#new-wor')?.focus(), 50); return; }
  if (k === 'ren-sub') { const n = val('ren-sub'), old = st.selSub; if (!n || n === old) return; if (LOC().some(c => c.name.toLowerCase() === n.toLowerCase())) { toast('That name is already used'); return; }
    locMut(l => { l.find(c => c.name === old).name = n; }); cascade(h => h.subcity === old, () => ({ subcity: n })); st.selSub = n; toast('Sub-city renamed; hotel records updated'); return; }
  if (k === 'add-wor') { const n = val('new-wor'); if (!n) return; if (woredasOf(st.selSub).some(w => w.toLowerCase() === n.toLowerCase())) { toast('That woreda already exists here'); return; }
    locMut(l => { const c = l.find(x => x.name === st.selSub); (c.woredas = c.woredas || []).push({ id: uid('w'), name: n }); }); toast(`Woreda “${n}” added to ${st.selSub}`); setTimeout(() => $('#new-wor')?.focus(), 50); return; }
  if (k === 'ren-wor') { const n = val('ren-wor'), sub = st.selSub; let old = ''; if (!n) return;
    if (woredasOf(sub).some(w => w.toLowerCase() === n.toLowerCase())) { toast('That woreda already exists here'); return; }
    locMut(l => { const w = l.find(x => x.name === sub).woredas.find(x => x.id === st.renWor); old = w.name; w.name = n; }); cascade(h => h.subcity === sub && h.woreda === old, () => ({ woreda: n })); st.renWor = null; render(); toast('Woreda renamed; hotel records updated'); return; }
  if (k === 'sys') { const n = val('sys-city') || DEF_EN, o = val('sys-cityom') || DEF_OM; save('settings', 'system', { ...(st.settings.system || {}), city: n, cityOm: o, updatedAt: Date.now() }); st.city = n; setBrand(); toast('Settings saved'); render(); }
});

// ---------- actions ----------
function newAssessment(hid) {
  const draft = assessOf(hid).find(x => x.status !== 'final');
  if (draft) { st.assessId = draft.id; st.cat = 'mand'; go('assess'); return; }
  const h = st.hotels[hid]; const id = uid('a');
  save('assessments', id, { hotelId: hid, date: today(), inspector: st.me ? (st.me.name || st.me.user) : '', status: 'draft', curStar: Number(h.currentStar || 0), answers: {}, mand: {}, notes: {}, updatedAt: Date.now() });
  st.assessId = id; st.cat = 'mand'; go('assess');
}
function sample() {
  const id = uid('h');
  save('hotels', id, { name: 'Sample: Hora Lake View Hotel', licence: 'SAMPLE-001', subcity: 'Hora', woreda: '01', currentStar: 3, rooms: 48, floors: 5, lifts: 1, staff: 62, restaurants: 1, bars: 1, diningSeats: 60, meetingRooms: 2, meetingCap: 80, parking: 20, minRoomM2: 18, yearBuilt: 2012, fac: { roomService: true, cctv: true, generator: true, smokingRoom: true }, notes: 'Sample record for trying the system – delete when done.', createdAt: Date.now() });
  const ans = {}; let k = 0;
  for (const c of S.categories) for (const it of c.items) { ans[it.id] = { __seen: true }; it.parts.forEach((p, i) => { k++; if (p[0] === 't') ans[it.id][i] = k % 3 !== 0; else ans[it.id][i] = Math.min(p[2].length - 1, (k % 4 === 0) ? 3 : 2); }); }
  const mand = Object.fromEntries(S.mandatory.map(r => [r.id, r.id !== 'm_drycl' && r.id !== 'm_business']));
  const aid = uid('a');
  save('assessments', aid, { hotelId: id, date: today(), inspector: 'Sample inspector', status: 'final', curStar: 3, answers: ans, mand, notes: {}, updatedAt: Date.now() });
  st.assessId = aid; toast('Sample hotel added'); go('report');
}
const saveA = a => { a.updatedAt = Date.now(); const { id, ...doc } = a; save('assessments', id, doc); };
document.addEventListener('click', e => {
  const t = e.target.closest('button,a,[data-open-report],[data-fv]'); if (!t) return;
  const d = t.dataset;
  if (d.openReport) { e.preventDefault(); st.assessId = d.openReport; go('report'); return; }
  if (d.openAssess) { st.assessId = d.openAssess; st.cat = 'mand'; go('assess'); return; }
  if (d.assess) { newAssessment(d.assess); return; }
  if (d.edit) { st.editing = { id: d.edit, ...st.hotels[d.edit] }; st.confirmDel = false; go('hotel'); return; }
  if (d.cat) { visitCat(d.cat); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (d.fv !== undefined && st.view === 'dashboard') { st.f.verdict = st.f.verdict === d.fv ? '' : d.fv; render(); return; }
  if (d.mand) { const a = curAssess(); if (!a) return; a.mand = { ...(a.mand || {}), [d.mand]: d.v === '1' }; saveA(a); const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.userReset) { const u = (st.users || []).find(x => x.id === d.userReset); const pw = genPw(); api('api/users/' + encodeURIComponent(d.userReset), 'PUT', { password: pw }).then(() => { st.newPw = { who: u?.name || u?.username, pw }; toast('Password reset; their other sessions are signed out'); render(); }, x => toast(x.message)); return; }
  if (d.userToggle) { const u = (st.users || []).find(x => x.id === d.userToggle); api('api/users/' + encodeURIComponent(d.userToggle), 'PUT', { active: !u.active }).then(() => { toast(u.active ? 'Sign-in disabled' : 'Sign-in enabled'); loadUsers(); }, x => toast(x.message)); return; }
  if (d.userDel) { if (st.confirmUser !== d.userDel) { st.confirmUser = d.userDel; render(); return; } st.confirmUser = null; api('api/users/' + encodeURIComponent(d.userDel), 'DELETE').then(() => { toast('User deleted'); loadUsers(); }, x => toast(x.message)); return; }
  if (d.act === 'user-new') { st.userForm = true; render(); $('#nu-name')?.focus(); return; }
  if (d.act === 'user-cancel') { st.userForm = false; render(); return; }
  if (d.act === 'gen-pw') { $('#nu-pw').value = genPw(); return; }
  if (d.act === 'hide-pw') { st.newPw = null; render(); return; }
  if (d.act === 'copy-pw') { navigator.clipboard.writeText(st.newPw?.pw || '').then(() => toast('Password copied'), () => toast('Copy blocked – select and copy it')); return; }
  if (d.selSub !== undefined) { st.selSub = d.selSub; st.renWor = null; st.confirmSub = null; render(); return; }
  if (d.renWor) { st.renWor = d.renWor; render(); $('#ren-wor')?.focus(); return; }
  if (d.delWor) { locMut(l => { const c = l.find(x => x.name === st.selSub); c.woredas = c.woredas.filter(w => w.id !== d.delWor); }); toast('Woreda deleted'); return; }
  const act = d.act;
  if (act === 'del-sub') { if (st.confirmSub !== st.selSub) { st.confirmSub = st.selSub; render(); return; } const n = st.selSub; st.confirmSub = null; locMut(l => { l.splice(l.findIndex(c => c.name === n), 1); }); st.selSub = ''; toast(`Sub-city “${n}” deleted`); return; }
  if (act === 'ren-wor-cancel') { st.renWor = null; render(); return; }
  if (act === 'adm-lock') { st.adminOk = false; st.adminKey = ''; try { sessionStorage.removeItem('hsr-admin'); } catch (x) {} render(); return; }
  if (act === 'adm-import') { locMut(l => { hotelList().forEach(h => { if (!h.subcity) return; let c = l.find(x => x.name === h.subcity); if (!c) { c = { id: uid('s'), name: h.subcity, woredas: [] }; l.push(c); } if (h.woreda && !c.woredas.some(w => w.name === h.woreda)) c.woredas.push({ id: uid('w'), name: h.woreda }); }); }); toast('Areas added from hotel records'); return; }
  if (act === 'del-samples') { if (!st.confirmSamples) { st.confirmSamples = true; render(); return; } st.confirmSamples = false; hotelList().filter(h => /^sample:/i.test(h.name || '') || /^SAMPLE-/i.test(h.licence || '')).forEach(h => { assessOf(h.id).forEach(a => remove('assessments', a.id)); remove('hotels', h.id); }); toast('Sample records removed'); render(); return; }
  if (act === 'new-hotel') { st.editing = {}; go('hotel'); }
  else if (act === 'sample') sample();
  else if (act === 'back-hotels') go('hotels');
  else if (act === 'clear-f') { st.f = { sub: '', wor: '', held: '', verdict: '' }; render(); }
  else if (act === 'heat-all') { st.heatAll = !st.heatAll; render(); }
  else if (act === 'del-hotel') {
    if (!st.confirmDel) { st.confirmDel = true; render(); return; }
    const hid = st.editing.id; assessOf(hid).forEach(a => remove('assessments', a.id)); remove('hotels', hid); st.editing = null; st.confirmDel = false; toast('Hotel deleted'); go('hotels');
  }
  else if (act === 'submit') { const a = curAssess(); if (!a || a.status === 'final') return; a.status = 'submitted'; a.submittedBy = st.me?.user || ''; a.submittedAt = Date.now(); saveA(a); toast('Submitted for review'); render(); }
  else if (act === 'finalise' || act === 'reopen') {
    const a = curAssess(); if (!a) return; const ev = evalA(a);
    if (act === 'finalise' && !ev.complete && !st.confirmFin) { st.confirmFin = true; toast(`${ev.totalItems - ev.answeredItems} criteria / ${ev.reqs.filter(r => r.met === null).length} requirements unrecorded – press Finalise again to confirm`); return; }
    st.confirmFin = false; a.status = act === 'finalise' ? 'final' : 'draft'; if (act === 'finalise') { a.finalisedBy = st.me?.user || ''; a.finalisedAt = Date.now(); } saveA(a);
    if (act === 'finalise') { toast('Assessment finalised'); go('report'); } else render();
  }
  else if (act === 'copy') { const a = curAssess(); if (!a) return; navigator.clipboard.writeText(reportText(a)).then(() => toast('Report copied – paste into a letter or email'), () => toast('Copy was blocked by the browser')); }
});
document.addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('svg') && e.target.matches?.('.mark[role=button],.mark[data-open-report]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  if (e.key === 'Escape') closeDrawer();
});
document.addEventListener('change', e => {
  const t = e.target, a = curAssess();
  if (t.id === 'importFile' && t.files[0]) {
    t.files[0].text().then(txt => { const dd = JSON.parse(txt); if (!dd.hotels || !dd.assessments) throw new Error('not a backup');
      return fetch('api/import', { method: 'POST', body: JSON.stringify({ hotels: dd.hotels, assessments: dd.assessments, settings: dd.settings || {} }), headers: { 'Content-Type': 'application/json', ...(st.adminKey ? { 'X-Admin-Key': st.adminKey } : {}) } }).then(r => { if (!r.ok) throw new Error(r.status); }); })
      .then(() => { toast('Backup restored'); st.pull && st.pull(); }, () => toast('That file is not a valid backup')); t.value = ''; return;
  }
  if (t.id === 'f-sub' || t.id === 'f-wor' || t.id === 'f-held' || t.id === 'f-verdict') { st.f[t.id.slice(2)] = t.value; if (t.id === 'f-sub') st.f.wor = ''; render(); return; }
  if (t.id === 'h-sub') { const w = $('#h-wor'); w.innerHTML = woredaOpts(t.value, ''); w.disabled = !t.value || !woredasOf(t.value).length; if (!w.disabled) w.focus(); return; }
  if (t.dataset.userRole) { api('api/users/' + encodeURIComponent(t.dataset.userRole), 'PUT', { role: t.value }).then(() => { toast('Role changed to ' + ROLE_INFO[t.value][0]); loadUsers(); }, x => { toast(x.message); loadUsers(); }); return; }
  if (t.id === 'adm-sub-pick') { st.selSub = t.value; render(); return; }
  if (t.name === 'fv') { st.fv = t.value; render(); return; }
  if (t.dataset.it && a) {
    const ans = a.answers = a.answers || {}; const o = ans[t.dataset.it] = { ...(ans[t.dataset.it] || {}) };
    o[t.dataset.p] = t.type === 'checkbox' ? t.checked : (t.value === '' ? '' : Number(t.value));
    saveA(a); const y = scrollY; render(); scrollTo(0, y); return;
  }
  if ((t.id === 'adate' || t.id === 'ainsp') && a) { a[t.id === 'adate' ? 'date' : 'inspector'] = t.value; saveA(a); }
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
