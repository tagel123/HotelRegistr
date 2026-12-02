// Hotel Star Re-Assessment – server for Render (or any Node host).
// Stores hotels, assessments, settings and user accounts as JSON documents in PostgreSQL
// (DATABASE_URL) or, if DATABASE_URL is not set, in a local JSON file (development only).
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const CITY = process.env.CITY_NAME || 'Bishoftu';
const USER = process.env.APP_USER || 'inspector';
const PASS = process.env.APP_PASSWORD || '';
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN = process.env.ADMIN_PASSWORD || '';
const PROD = process.env.NODE_ENV === 'production';
const DATA_COLS = ['hotels', 'assessments', 'settings'];      // shared with every signed-in user
const ALL_COLS = [...DATA_COLS, 'users'];                      // users never leave the server except in admin backups
const ID_RE = /^[A-Za-z0-9_\-.:@+~]{1,120}$/;

// ---------- roles ----------
const ROLES = {
  admin:      { label: 'Administrator', write: true, finalise: true, remove: true, admin: true },
  supervisor: { label: 'Supervisor',    write: true, finalise: true, remove: true, admin: false },
  inspector:  { label: 'Inspector',     write: true, finalise: false, remove: false, admin: false },
  viewer:     { label: 'Viewer',        write: false, finalise: false, remove: false, admin: false },
};
const can = (req, perm) => !!ROLES[req.user?.role]?.[perm];

// ---------- storage ----------
let store;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.PGSSL === 'disable' ? false : { rejectUnauthorized: false } });
  store = {
    async init() {
      await pool.query(`CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, data JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (col, id))`);
      await pool.query(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v BIGINT NOT NULL)`);
      await pool.query(`INSERT INTO meta (k, v) VALUES ('rev', 0) ON CONFLICT (k) DO NOTHING`);
    },
    async rev() { return Number((await pool.query(`SELECT v FROM meta WHERE k='rev'`)).rows[0].v); },
    async bump(client = pool) { await client.query(`UPDATE meta SET v = v + 1 WHERE k='rev'`); },
    async all(cols = DATA_COLS) {
      const out = Object.fromEntries(cols.map(c => [c, {}]));
      for (const r of (await pool.query(`SELECT col, id, data FROM docs WHERE col = ANY($1)`, [cols])).rows) out[r.col][r.id] = r.data;
      return out;
    },
    async list(col) { return (await this.all([col]))[col]; },
    async get(col, id) { const r = await pool.query(`SELECT data FROM docs WHERE col=$1 AND id=$2`, [col, id]); return r.rows[0]?.data || null; },
    async put(col, id, data) {
      const c = await pool.connect();
      try { await c.query('BEGIN'); await c.query(`INSERT INTO docs (col, id, data, updated_at) VALUES ($1,$2,$3,now()) ON CONFLICT (col, id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`, [col, id, data]); if (col !== 'users') await this.bump(c); await c.query('COMMIT'); }
      catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    },
    async del(col, id) { await pool.query(`DELETE FROM docs WHERE col=$1 AND id=$2`, [col, id]); if (col !== 'users') await this.bump(); },
    async replaceAll(data) { // collections missing from data are left untouched (e.g. users in an old backup)
      const cols = ALL_COLS.filter(c => data[c] && typeof data[c] === 'object');
      const c = await pool.connect();
      try {
        await c.query('BEGIN'); await c.query('DELETE FROM docs WHERE col = ANY($1)', [cols]);
        for (const col of cols) for (const [id, d] of Object.entries(data[col])) await c.query(`INSERT INTO docs (col, id, data) VALUES ($1,$2,$3)`, [col, id, d]);
        await this.bump(c); await c.query('COMMIT');
      } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    },
  };
} else {
  const file = process.env.DATA_FILE || path.join(__dirname, 'data', 'store.json');
  let mem = { rev: 0, hotels: {}, assessments: {}, settings: {}, users: {} };
  const flush = () => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(mem)); fs.renameSync(file + '.tmp', file); };
  store = {
    async init() { try { mem = { ...mem, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (e) {} console.warn('DATABASE_URL not set – using local file ' + file + ' (not for production: Render\'s disk is wiped on restart).'); },
    async rev() { return mem.rev; },
    async all(cols = DATA_COLS) { return Object.fromEntries(cols.map(c => [c, mem[c] || {}])); },
    async list(col) { return mem[col] || {}; },
    async get(col, id) { return (mem[col] || {})[id] || null; },
    async put(col, id, data) { (mem[col] = mem[col] || {})[id] = data; if (col !== 'users') mem.rev++; flush(); },
    async del(col, id) { if (mem[col]) delete mem[col][id]; if (col !== 'users') mem.rev++; flush(); },
    async replaceAll(data) { for (const c of ALL_COLS) if (data[c] && typeof data[c] === 'object') mem[c] = data[c]; mem.rev++; flush(); },
  };
}

// ---------- passwords and sessions ----------
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const hashPw = (pw, salt = crypto.randomBytes(16).toString('hex')) => ({ salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') });
const checkPw = (pw, u) => !!u?.hash && safeEq(crypto.scryptSync(String(pw), u.salt, 64).toString('hex'), u.hash);
// key covers both env passwords, so changing either one ends all existing sessions
const SECRET = crypto.createHash('sha256').update('hsr|' + (process.env.SESSION_SECRET || '') + '|' + PASS + '|' + ADMIN).digest('hex');
const SESSION_HOURS = Number(process.env.SESSION_HOURS || 12);
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
const makeToken = d => { const v = Buffer.from(JSON.stringify({ ...d, exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url'); return v + '.' + sign(v); };
const readToken = t => { if (!t || !t.includes('.')) return null; const [v, sig] = t.split('.'); if (!safeEq(sig, sign(v))) return null; try { const d = JSON.parse(Buffer.from(v, 'base64url').toString()); return d.exp > Date.now() ? d : null; } catch (e) { return null; } };
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
const COOKIE = 'hsr_session';
const pv = u => u.hash.slice(0, 12); // password version: resetting a password ends that user's sessions
const publicUser = (id, u) => ({ id, username: u.username, name: u.name || '', role: u.role, active: u.active !== false, createdAt: u.createdAt, lastLogin: u.lastLogin || null });
const BUILTIN = () => [ADMIN && ADMIN_USER.toLowerCase(), PASS && USER.toLowerCase()].filter(Boolean);

// ---------- app ----------
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
const wrap = fn => (req, res, next) => fn(req, res, next).catch(e => { console.error(e); res.status(500).json({ error: 'server_error' }); });
app.get('/healthz', (req, res) => res.send('ok'));
app.use((req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' }); next(); });
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));

// brute-force guard: 8 failures per IP in 15 minutes locks that IP for 15 minutes
const fails = new Map();
const blocked = ip => { const f = fails.get(ip); return f && f.n >= 8 && Date.now() - f.t < 15 * 60e3; };
const fail = ip => { const f = fails.get(ip); if (!f || Date.now() - f.t > 15 * 60e3) fails.set(ip, { n: 1, t: Date.now() }); else f.n++; };

app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/api/brand', wrap(async (req, res) => { const s = await store.list('settings'); res.json({ city: s.system?.city || '', cityOm: s.system?.cityOm || '' }); }));
app.post('/login', wrap(async (req, res) => {
  const ip = req.ip || 'x';
  if (blocked(ip)) return res.redirect(303, '/login?e=locked');
  const u = String(req.body?.username || '').trim(), p = String(req.body?.password || ''), ul = u.toLowerCase();
  let tok = null;
  const users = await store.list('users');
  const hit = Object.entries(users).find(([, x]) => x.username.toLowerCase() === ul);
  if (hit && hit[1].active !== false && checkPw(p, hit[1])) {
    tok = { u: hit[1].username, uid: hit[0], pv: pv(hit[1]) };
    await store.put('users', hit[0], { ...hit[1], lastLogin: new Date().toISOString() });
  } else if (!hit && ADMIN && safeEq(ul, ADMIN_USER.toLowerCase()) && safeEq(p, ADMIN)) tok = { u: ADMIN_USER, role: 'admin' };
  else if (!hit && PASS && safeEq(ul, USER.toLowerCase()) && safeEq(p, PASS)) tok = { u: USER, role: 'inspector' };
  else if (!PASS && !PROD) tok = { u: u || 'local', role: 'admin' };
  if (!tok) { fail(ip); return res.redirect(303, '/login?e=1'); }
  fails.delete(ip);
  res.set('Set-Cookie', `${COOKIE}=${makeToken(tok)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_HOURS * 3600}${req.secure ? '; Secure' : ''}`);
  res.redirect(303, '/');
}));
app.post('/logout', (req, res) => { res.set('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`); res.redirect(303, '/login?out=1'); });

// every route below needs a valid session; a user's current role is read from the database each time
app.use(wrap(async (req, res, next) => {
  if (!PASS && PROD) return res.status(503).send('APP_PASSWORD is not set. Add it in the Render dashboard (Environment) to open the app.');
  const s = readToken(cookies(req)[COOKIE]);
  if (s && s.uid) {
    const u = await store.get('users', s.uid);
    if (u && u.active !== false && s.pv === pv(u) && ROLES[u.role]) { req.user = { u: u.username, uid: s.uid, name: u.name || '', role: u.role }; return next(); }
  } else if (s && ROLES[s.role]) { req.user = { u: s.u, role: s.role, builtin: true }; return next(); }
  if (!PASS && !PROD) { req.user = { u: 'local', role: 'admin', builtin: true }; return next(); }
  if (req.path.startsWith('/api/')) return res.status(401).json({ error: 'signin_required' });
  res.redirect(303, '/login');
}));
const need = perm => (req, res, next) => can(req, perm) ? next() : res.status(403).json({ error: 'forbidden', need: perm });
const me = req => ({ user: req.user.u, name: req.user.name || '', role: req.user.role, builtin: !!req.user.builtin, perms: ROLES[req.user.role] });

app.get('/api/me', (req, res) => res.json(me(req)));
app.get('/api/rev', wrap(async (req, res) => res.json({ rev: await store.rev() })));
app.get('/api/state', wrap(async (req, res) => res.json({ rev: await store.rev(), city: CITY, adminRequired: true, me: me(req), roles: ROLES, ...(await store.all()) })));
app.post('/api/admin/check', (req, res) => can(req, 'admin') ? res.json({ ok: true }) : res.status(403).json({ error: 'admin_required' }));

// ---------- own account ----------
app.post('/api/account/password', wrap(async (req, res) => {
  if (!req.user.uid) return res.status(400).json({ error: 'builtin', message: 'This built-in account’s password is set in the Render dashboard.' });
  const u = await store.get('users', req.user.uid), { current = '', next: nw = '' } = req.body || {};
  if (!checkPw(current, u)) return res.status(403).json({ error: 'wrong_password', message: 'Current password is incorrect.' });
  if (String(nw).length < 8) return res.status(400).json({ error: 'weak', message: 'New password must have at least 8 characters.' });
  const h = hashPw(String(nw)), nu = { ...u, ...h, updatedAt: new Date().toISOString() };
  await store.put('users', req.user.uid, nu);
  res.set('Set-Cookie', `${COOKIE}=${makeToken({ u: nu.username, uid: req.user.uid, pv: pv(nu) })}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_HOURS * 3600}${req.secure ? '; Secure' : ''}`);
  res.json({ ok: true });
}));

// ---------- user management (administrators) ----------
const UNAME = /^[a-z0-9._-]{3,32}$/;
app.get('/api/users', need('admin'), wrap(async (req, res) => {
  const users = Object.entries(await store.list('users')).map(([id, u]) => publicUser(id, u)).sort((a, b) => a.username.localeCompare(b.username));
  res.json({ users, builtin: [ADMIN && { username: ADMIN_USER, role: 'admin' }, PASS && { username: USER, role: 'inspector' }].filter(Boolean), roles: ROLES });
}));
app.post('/api/users', need('admin'), wrap(async (req, res) => {
  const b = req.body || {}, username = String(b.username || '').trim().toLowerCase(), role = String(b.role || ''), name = String(b.name || '').trim().slice(0, 80), pw = String(b.password || '');
  if (!UNAME.test(username)) return res.status(400).json({ message: 'User name: 3–32 lowercase letters, digits, dot, dash or underscore.' });
  if (!ROLES[role]) return res.status(400).json({ message: 'Choose a valid role.' });
  if (pw.length < 8) return res.status(400).json({ message: 'Password must have at least 8 characters.' });
  const users = await store.list('users');
  if (BUILTIN().includes(username) || Object.values(users).some(u => u.username.toLowerCase() === username)) return res.status(409).json({ message: 'That user name is already taken.' });
  const id = 'u' + crypto.randomBytes(8).toString('hex');
  await store.put('users', id, { username, name, role, active: true, ...hashPw(pw), createdAt: new Date().toISOString(), createdBy: req.user.u });
  res.status(201).json({ ok: true, id });
}));
app.put('/api/users/:id', need('admin'), wrap(async (req, res) => {
  const id = req.params.id, u = await store.get('users', id), b = req.body || {};
  if (!u) return res.status(404).json({ message: 'User not found.' });
  const self = req.user.uid === id, nu = { ...u, updatedAt: new Date().toISOString() };
  if (b.name !== undefined) nu.name = String(b.name).trim().slice(0, 80);
  if (b.role !== undefined) { if (!ROLES[b.role]) return res.status(400).json({ message: 'Choose a valid role.' }); if (self && b.role !== 'admin') return res.status(400).json({ message: 'You cannot remove your own administrator role.' }); nu.role = b.role; }
  if (b.active !== undefined) { if (self && !b.active) return res.status(400).json({ message: 'You cannot disable your own account.' }); nu.active = !!b.active; }
  if (b.password) { if (String(b.password).length < 8) return res.status(400).json({ message: 'Password must have at least 8 characters.' }); Object.assign(nu, hashPw(String(b.password))); }
  await store.put('users', id, nu); res.json({ ok: true, user: publicUser(id, nu) });
}));
app.delete('/api/users/:id', need('admin'), wrap(async (req, res) => {
  if (req.user.uid === req.params.id) return res.status(400).json({ message: 'You cannot delete your own account.' });
  await store.del('users', req.params.id); res.status(204).end();
}));

// ---------- data ----------
app.get('/api/export', need('admin'), wrap(async (req, res) => {
  res.set('Content-Disposition', `attachment; filename="hotel-assessments-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({ exportedAt: new Date().toISOString(), standard: 'ES 3808-1:2014', ...(await store.all(ALL_COLS)) });
}));
app.post('/api/import', need('admin'), wrap(async (req, res) => {
  const d = req.body || {};
  if (typeof d.hotels !== 'object' || typeof d.assessments !== 'object') return res.status(400).json({ error: 'expected { hotels, assessments }' });
  for (const col of ALL_COLS) for (const [id, v] of Object.entries(d[col] || {})) if (!ID_RE.test(id) || typeof v !== 'object' || Array.isArray(v) || v === null) return res.status(400).json({ error: 'bad document ' + col + '/' + id });
  for (const v of Object.values(d.users || {})) if (!v.username || !v.hash || !v.salt || !ROLES[v.role]) return res.status(400).json({ error: 'bad user record' });
  await store.replaceAll(d); res.json({ ok: true });
}));
app.put('/api/:col/:id', wrap(async (req, res) => {
  const { col, id } = req.params;
  if (!DATA_COLS.includes(col) || !ID_RE.test(id)) return res.status(400).json({ error: 'bad path' });
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ error: 'body must be an object' });
  if (col === 'settings' && !can(req, 'admin')) return res.status(403).json({ error: 'forbidden', need: 'admin' });
  if (!can(req, 'write')) return res.status(403).json({ error: 'forbidden', need: 'write' });
  if (col === 'assessments' && !can(req, 'finalise')) {
    const old = await store.get('assessments', id);
    if ((old && old.status === 'final') || req.body.status === 'final') return res.status(403).json({ error: 'forbidden', need: 'finalise' });
  }
  await store.put(col, id, req.body); res.status(204).end();
}));
app.delete('/api/:col/:id', wrap(async (req, res) => {
  const { col, id } = req.params;
  if (!DATA_COLS.includes(col) || !ID_RE.test(id)) return res.status(400).json({ error: 'bad path' });
  if (!can(req, col === 'settings' ? 'admin' : 'remove')) return res.status(403).json({ error: 'forbidden' });
  await store.del(col, id); res.status(204).end();
}));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

store.init().then(() => app.listen(PORT, () => console.log(`Hotel Star Re-Assessment on :${PORT} (${CITY})`)))
  .catch(e => { console.error('Database initialisation failed', e); process.exit(1); });
