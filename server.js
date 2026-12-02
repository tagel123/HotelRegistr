// Hotel Star Re-Assessment – server for Render (or any Node host).
// Stores hotels and assessments as JSON documents in PostgreSQL (DATABASE_URL)
// or, if DATABASE_URL is not set, in a local JSON file (for development only).
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const CITY = process.env.CITY_NAME || 'Bishoftu';
const USER = process.env.APP_USER || 'inspector';
const PASS = process.env.APP_PASSWORD || '';
const ADMIN = process.env.ADMIN_PASSWORD || '';
const COLS = new Set(['hotels', 'assessments', 'settings']);
const ID_RE = /^[A-Za-z0-9_\-.:@+~]{1,120}$/;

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
    async all() {
      const out = { hotels: {}, assessments: {}, settings: {} };
      for (const r of (await pool.query(`SELECT col, id, data FROM docs`)).rows) out[r.col][r.id] = r.data;
      return out;
    },
    async put(col, id, data) {
      const c = await pool.connect();
      try { await c.query('BEGIN'); await c.query(`INSERT INTO docs (col, id, data, updated_at) VALUES ($1,$2,$3,now()) ON CONFLICT (col, id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`, [col, id, data]); await this.bump(c); await c.query('COMMIT'); }
      catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    },
    async del(col, id) { await pool.query(`DELETE FROM docs WHERE col=$1 AND id=$2`, [col, id]); await this.bump(); },
    async replaceAll(data) {
      const c = await pool.connect();
      try {
        await c.query('BEGIN'); await c.query('DELETE FROM docs');
        for (const col of COLS) for (const [id, d] of Object.entries(data[col] || {})) await c.query(`INSERT INTO docs (col, id, data) VALUES ($1,$2,$3)`, [col, id, d]);
        await this.bump(c); await c.query('COMMIT');
      } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
    },
  };
} else {
  const file = process.env.DATA_FILE || path.join(__dirname, 'data', 'store.json');
  let mem = { rev: 0, hotels: {}, assessments: {}, settings: {} };
  const flush = () => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(mem)); fs.renameSync(file + '.tmp', file); };
  store = {
    async init() { try { mem = { ...mem, ...JSON.parse(fs.readFileSync(file, 'utf8')) }; } catch (e) {} console.warn('DATABASE_URL not set – using local file ' + file + ' (not for production: Render\'s disk is wiped on restart).'); },
    async rev() { return mem.rev; },
    async all() { return { hotels: mem.hotels, assessments: mem.assessments, settings: mem.settings || {} }; },
    async put(col, id, data) { (mem[col] = mem[col] || {})[id] = data; mem.rev++; flush(); },
    async del(col, id) { if (mem[col]) delete mem[col][id]; mem.rev++; flush(); },
    async replaceAll(data) { mem = { rev: mem.rev + 1, hotels: data.hotels || {}, assessments: data.assessments || {}, settings: data.settings || {} }; flush(); },
  };
}

// ---------- app ----------
const app = express();
app.disable('x-powered-by');
app.get('/healthz', (req, res) => res.send('ok'));

const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'server_error' }); });
// ---------- sign-in (login page + signed session cookie) ----------
// Two accounts: inspector (APP_USER / APP_PASSWORD) and administrator (ADMIN_USER / ADMIN_PASSWORD).
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
// key covers both passwords, so changing either one ends all existing sessions
const SECRET = crypto.createHash('sha256').update('hsr|' + (process.env.SESSION_SECRET || '') + '|' + PASS + '|' + ADMIN).digest('hex');
const SESSION_HOURS = Number(process.env.SESSION_HOURS || 12);
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('base64url');
const makeToken = (u, role) => { const v = Buffer.from(JSON.stringify({ u, role, exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url'); return v + '.' + sign(v); };
const readToken = t => { if (!t || !t.includes('.')) return null; const [v, sig] = t.split('.'); if (!safeEq(sig, sign(v))) return null; try { const d = JSON.parse(Buffer.from(v, 'base64url').toString()); return d.exp > Date.now() ? d : null; } catch (e) { return null; } };
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
const COOKIE = 'hsr_session';
app.set('trust proxy', 1);
app.use((req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' }); next(); });
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
// simple brute-force guard: 8 failures per IP in 15 minutes locks that IP for 15 minutes
const fails = new Map();
const blocked = ip => { const f = fails.get(ip); return f && f.n >= 8 && Date.now() - f.t < 15 * 60e3; };
const fail = ip => { const f = fails.get(ip); if (!f || Date.now() - f.t > 15 * 60e3) fails.set(ip, { n: 1, t: Date.now() }); else f.n++; };
app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/api/brand', wrap(async (req, res) => { const s = (await store.all()).settings || {}; res.json({ city: s.system?.city || '', cityOm: s.system?.cityOm || '' }); }));
app.post('/login', (req, res) => {
  const ip = req.ip || 'x';
  if (blocked(ip)) return res.redirect(303, '/login?e=locked');
  const u = String(req.body?.username || '').trim(), p = String(req.body?.password || '');
  let role = null;
  if (ADMIN && safeEq(u.toLowerCase(), ADMIN_USER.toLowerCase()) && safeEq(p, ADMIN)) role = 'admin';
  else if (PASS && safeEq(u.toLowerCase(), USER.toLowerCase()) && safeEq(p, PASS)) role = 'inspector';
  else if (!PASS && process.env.NODE_ENV !== 'production') role = ADMIN ? 'inspector' : 'admin';
  if (!role) { fail(ip); return res.redirect(303, '/login?e=1'); }
  fails.delete(ip);
  res.set('Set-Cookie', `${COOKIE}=${makeToken(u || role, role)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_HOURS * 3600}${req.secure ? '; Secure' : ''}`);
  res.redirect(303, '/');
});
app.post('/logout', (req, res) => { res.set('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`); res.redirect(303, '/login?out=1'); });
app.use((req, res, next) => {
  if (!PASS && process.env.NODE_ENV === 'production') return res.status(503).send('APP_PASSWORD is not set. Add it in the Render dashboard (Environment) to open the app.');
  const s = readToken(cookies(req)[COOKIE]);
  if (s) { req.user = s; return next(); }
  if (!PASS && process.env.NODE_ENV !== 'production') { req.user = { u: 'local', role: ADMIN ? 'inspector' : 'admin' }; return next(); }
  if (req.path.startsWith('/api/')) return res.status(401).json({ error: 'signin_required' });
  res.redirect(303, '/login');
});
app.get('/api/me', (req, res) => res.json({ user: req.user.u, role: req.user.role, adminRequired: !!ADMIN }));

// Administrator actions (area lists, settings, restore) need ADMIN_PASSWORD when it is set.
const isAdmin = req => !ADMIN || req.user?.role === 'admin' || safeEq(String(req.headers['x-admin-key'] || ''), ADMIN);
const needAdmin = (req, res, next) => isAdmin(req) ? next() : res.status(403).json({ error: 'admin_required' });
app.post('/api/admin/check', (req, res) => isAdmin(req) ? res.json({ ok: true }) : res.status(403).json({ error: 'admin_required' }));
app.get('/api/rev', wrap(async (req, res) => res.json({ rev: await store.rev() })));
app.get('/api/state', wrap(async (req, res) => res.json({ rev: await store.rev(), city: CITY, adminRequired: !!ADMIN, me: { user: req.user.u, role: req.user.role }, ...(await store.all()) })));
app.get('/api/export', wrap(async (req, res) => {
  res.set('Content-Disposition', `attachment; filename="hotel-assessments-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({ exportedAt: new Date().toISOString(), standard: 'ES 3808-1:2014', ...(await store.all()) });
}));
app.post('/api/import', needAdmin, wrap(async (req, res) => {
  const d = req.body || {};
  if (typeof d.hotels !== 'object' || typeof d.assessments !== 'object') return res.status(400).json({ error: 'expected { hotels, assessments }' });
  d.settings = d.settings && typeof d.settings === 'object' ? d.settings : {};
  for (const col of COLS) for (const [id, v] of Object.entries(d[col])) if (!ID_RE.test(id) || typeof v !== 'object' || Array.isArray(v) || v === null) return res.status(400).json({ error: 'bad document ' + col + '/' + id });
  await store.replaceAll(d); res.json({ ok: true });
}));
app.put('/api/:col/:id', wrap(async (req, res) => {
  const { col, id } = req.params;
  if (col === 'settings' && !isAdmin(req)) return res.status(403).json({ error: 'admin_required' });
  if (!COLS.has(col) || !ID_RE.test(id)) return res.status(400).json({ error: 'bad path' });
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) return res.status(400).json({ error: 'body must be an object' });
  await store.put(col, id, req.body); res.status(204).end();
}));
app.delete('/api/:col/:id', wrap(async (req, res) => {
  const { col, id } = req.params;
  if (col === 'settings' && !isAdmin(req)) return res.status(403).json({ error: 'admin_required' });
  if (!COLS.has(col) || !ID_RE.test(id)) return res.status(400).json({ error: 'bad path' });
  await store.del(col, id); res.status(204).end();
}));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

store.init().then(() => app.listen(PORT, () => console.log(`Hotel Star Re-Assessment on :${PORT} (${CITY})`)))
  .catch(e => { console.error('Database initialisation failed', e); process.exit(1); });
