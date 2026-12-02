// Builds public/index.html from src/ (shell + standard + engine + app).
const fs = require('fs'), path = require('path');
const r = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const strip = t => t.replace(/if \(typeof module !== 'undefined'\) module\.exports = \{ \w+ \};/g, '');
const html = r('shell.html')
  .replace('<script>\n/*__STANDARD__*/', "<script>window.HSR_BACKEND = 'api';</script>\n<script>\n/*__STANDARD__*/")
  .replace('/*__STANDARD__*/', () => strip(r('standard.js')))
  .replace('/*__ENGINE__*/', () => strip(r('engine.js')))
  .replace('/*__APP__*/', () => r('app.js'));
fs.mkdirSync(path.join(__dirname, '..', 'public'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'public', 'index.html'), html);
console.log('public/index.html', html.length, 'bytes');
