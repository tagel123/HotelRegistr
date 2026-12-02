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

// Password-protect everything else (HTTP Basic auth). Set APP_PASSWORD on Render.
const safeEq = (a, b) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
app.use((req, res, next) => {
  if (!PASS) {
    if (process.env.NODE_ENV === 'production') return res.status(503).send('APP_PASSWORD is not set. Add it in the Render dashboard (Environment) to open the app.');
    return next();
  }
  const [type, cred] = (req.headers.authorization || '').split(' ');
  if (type === 'Basic' && cred) {
    const s = Buffer.from(cred, 'base64').toString(); const i = s.indexOf(':');
    if (i > 0 && safeEq(s.slice(0, i), USER) && safeEq(s.slice(i + 1), PASS)) return next();
  }
  res.set('WWW-Authenticate', 'Basic realm="Hotel Star Re-Assessment", charset="UTF-8"').status(401).send('Sign in required');
});
app.use((req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' }); next(); });
app.use(express.json({ limit: '5mb' }));

// Administrator actions (area lists, settings, restore) need ADMIN_PASSWORD when it is set.
const isAdmin = req => !ADMIN || safeEq(String(req.headers['x-admin-key'] || ''), ADMIN);
const needAdmin = (req, res, next) => isAdmin(req) ? next() : res.status(403).json({ error: 'admin_required' });
app.post('/api/admin/check', (req, res) => isAdmin(req) ? res.json({ ok: true }) : res.status(403).json({ error: 'admin_required' }));
const wrap = fn => (req, res) => fn(req, res).catch(e => { console.error(e); res.status(500).json({ error: 'server_error' }); });
app.get('/api/rev', wrap(async (req, res) => res.json({ rev: await store.rev() })));
app.get('/api/state', wrap(async (req, res) => res.json({ rev: await store.rev(), city: CITY, adminRequired: !!ADMIN, ...(await store.all()) })));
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
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));

store.init().then(() => app.listen(PORT, () => console.log(`Hotel Star Re-Assessment on :${PORT} (${CITY})`)))
  .catch(e => { console.error('Database initialisation failed', e); process.exit(1); });
