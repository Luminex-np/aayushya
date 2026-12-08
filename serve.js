// AAYUSHYA local server: serves the site and runs the Private room on your own computer.
// Needs only Node.js, no packages. Start it with "Start AAYUSHYA.cmd" or: node serve.js
//
// Your content lives in the data/ folder next to this file:
//   data/db.json     every memory, letter, chapter, setting (created from seed.json on first run)
//   data/uploads/    photos and videos you upload in the Private room
//   data/auth.json   your password (hashed, one for the private room) and login sessions
// Never commit data/ to GitHub. It is listed in .gitignore.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { exec } = require('child_process');

const root = __dirname, dataDir = path.join(root, 'data'), upDir = path.join(dataDir, 'uploads');
const dbFile = path.join(dataDir, 'db.json'), authFile = path.join(dataDir, 'auth.json');
const port = Number(process.env.PORT) || 8765, host = process.env.HOST || '127.0.0.1', url = 'http://localhost:' + port + '/';
const TYPES = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json',
  '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.gif':'image/gif', '.svg':'image/svg+xml', '.ico':'image/x-icon',
  '.mp4':'video/mp4', '.webm':'video/webm', '.mov':'video/quicktime', '.mp3':'audio/mpeg' };
const UPLOAD_EXT = { 'image/jpeg':'.jpg', 'image/png':'.png', 'image/webp':'.webp', 'image/gif':'.gif', 'video/mp4':'.mp4', 'video/webm':'.webm', 'video/quicktime':'.mov' };
const MAX_JSON = 5 * 1024 * 1024, MAX_UPLOAD = 60 * 1024 * 1024, SEG = /^[A-Za-z0-9_-]{1,64}$/;

/* ---------- storage ---------- */
fs.mkdirSync(upDir, { recursive: true });
function readJSON(f, fallback){ try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return fallback; } }
function writeJSON(f, obj){ const tmp = f + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(obj, null, 1)); fs.renameSync(tmp, f); }
let db = readJSON(dbFile, null);
if (!db) { db = readJSON(path.join(root, 'seed.json'), {}); writeJSON(dbFile, db); console.log('Created data/db.json from seed.json'); }
const USERS = ['aayush'];   // one profile for the private room
let auth = readJSON(authFile, { users: {}, sessions: [] });
if (auth.hash) { auth = { users: { aayush: { salt: auth.salt, hash: auth.hash } }, sessions: [] }; }   // older single-password file
auth.users = auth.users || {}; auth.sessions = (auth.sessions || []).filter(x => x && x.h);
function saveDb(){ writeJSON(dbFile, db); }
function saveAuth(){ writeJSON(authFile, auth); }

/* ---------- auth ---------- */
function hashPw(pw, salt){ return crypto.scryptSync(String(pw), salt, 64).toString('hex'); }
function sha(t){ return crypto.createHash('sha256').update(t).digest('hex'); }
function cookies(req){ const out = {}; (req.headers.cookie || '').split(';').forEach(c => { const i = c.indexOf('='); if (i > 0) out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); }); return out; }
function userOf(req){ const t = cookies(req).aay_s; if (!t) return null; const h = sha(t), s = auth.sessions.find(x => x.h === h); return s ? s.u : null; }

/* ---------- live updates ---------- */
const streams = new Set();
function broadcast(){ for (const res of streams) { try { res.write('data: change\n\n'); } catch (e) {} } }

/* ---------- helpers ---------- */
function send(res, code, obj, headers){ res.writeHead(code, Object.assign({ 'Content-Type':'application/json', 'Cache-Control':'no-store' }, headers || {})); res.end(JSON.stringify(obj)); }
function body(req, limit){ return new Promise((resolve, reject) => { const chunks = []; let n = 0; req.on('data', c => { n += c.length; if (n > limit) { reject(Object.assign(new Error('too big'), { code:'too_big' })); req.destroy(); } else chunks.push(c); }); req.on('end', () => resolve(Buffer.concat(chunks))); req.on('error', reject); }); }
function visibleDb(){ const out = {}; for (const c of Object.keys(db)) { if (c !== 'sealed') out[c] = db[c]; } return out; }
function canReadSealed(user, s){ return !!s && (s.by === user || (!s.by && user === 'aayush') || (s.unlockAt && s.unlockAt <= Date.now())); }
function parsePath(p, needId){ const s = String(p || '').split('/'); if (s.length !== (needId ? 2 : 1) && !(needId === null && s.length <= 2)) return null; if (!s.every(x => SEG.test(x))) return null; return s; }
function sameOrigin(req){ const o = req.headers.origin; if (!o) return true; try { return new URL(o).host === req.headers.host; } catch (e) { return false; } }

/* ---------- API ---------- */
async function api(req, res, u){
  const user = userOf(req), route = u.pathname;
  if (req.method === 'POST' && !sameOrigin(req)) return send(res, 403, { error:'Wrong origin' });

  if (route === '/api/me') return send(res, 200, { authed: !!user, user, setup: { aayush: !auth.users.aayush } });

  if (route === '/api/login' && req.method === 'POST') {
    const { user: who, password } = JSON.parse((await body(req, 10000)).toString() || '{}');
    if (!USERS.includes(who)) return send(res, 400, { error:'Sign in first.' });
    const rec = auth.users[who];
    if (!rec) {
      if (!password || String(password).length < 6) return send(res, 400, { error:'Choose a password with at least 6 characters.' });
      const salt = crypto.randomBytes(16).toString('hex'); auth.users[who] = { salt, hash: hashPw(password, salt) };
    } else {
      const ok = crypto.timingSafeEqual(Buffer.from(hashPw(password || '', rec.salt), 'hex'), Buffer.from(rec.hash, 'hex'));
      if (!ok) { await new Promise(r => setTimeout(r, 600)); return send(res, 401, { error:'That password is not right.' }); }
    }
    const token = crypto.randomBytes(32).toString('hex'); auth.sessions = auth.sessions.slice(-29).concat({ h: sha(token), u: who }); saveAuth();
    return send(res, 200, { ok:true, user: who }, { 'Set-Cookie': 'aay_s=' + token + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000' });
  }
  if (route === '/api/logout' && req.method === 'POST') {
    const t = cookies(req).aay_s; if (t) { const h = sha(t); auth.sessions = auth.sessions.filter(x => x.h !== h); saveAuth(); }
    return send(res, 200, { ok:true }, { 'Set-Cookie': 'aay_s=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }

  // everything below needs a signed-in user
  if (!user) return send(res, 401, { error:'Sign in first.' });

  if (route === '/api/events') {
    res.writeHead(200, { 'Content-Type':'text/event-stream', 'Cache-Control':'no-store', 'Connection':'keep-alive' });
    res.write('retry: 3000\n\n'); streams.add(res); req.on('close', () => streams.delete(res)); return;
  }

  if (route === '/api/db') return send(res, 200, { docs: visibleDb() });

  if (route === '/api/doc') {
    const p = parsePath(u.searchParams.get('path'), true); if (!p) return send(res, 400, { error:'Bad path' });
    const d = db[p[0]] && db[p[0]][p[1]];
    if (p[0] === 'sealed' && d && !canReadSealed(user, d)) return send(res, 403, { error:'Sealed' });
    return send(res, 200, { exists: !!d, data: d || null });
  }

  if (route === '/api/write' && req.method === 'POST') {
    if (!/application\/json/.test(req.headers['content-type'] || '')) return send(res, 415, { error:'JSON only' });
    const { op, path: p, data } = JSON.parse((await body(req, MAX_JSON)).toString() || '{}');
    if (op === 'add') {
      const s = parsePath(p, false); if (!s || s[0] === 'sealed') return send(res, 400, { error:'Bad path' });
      const id = crypto.randomBytes(8).toString('hex'); (db[s[0]] = db[s[0]] || {})[id] = data || {}; saveDb(); broadcast(); return send(res, 200, { id });
    }
    const s = parsePath(p, true); if (!s) return send(res, 400, { error:'Bad path' });
    const coll = (db[s[0]] = db[s[0]] || {});
    if (s[0] === 'sealed') {
      const cur = coll[s[1]];
      if (cur && cur.by && cur.by !== user) return send(res, 403, { error:'Only the person who wrote this letter can change it before it opens.' });
      if (op === 'delete') delete coll[s[1]];
      else coll[s[1]] = Object.assign({}, op === 'update' ? cur : {}, data || {}, { by: user });
      saveDb(); return send(res, 200, { ok:true });
    }
    if (op === 'set') coll[s[1]] = data || {};
    else if (op === 'update') { if (!coll[s[1]]) return send(res, 404, { error:'Not found' }); coll[s[1]] = Object.assign({}, coll[s[1]], data || {}); }
    else if (op === 'delete') delete coll[s[1]];
    else return send(res, 400, { error:'Bad op' });
    saveDb(); broadcast(); return send(res, 200, { ok:true });
  }

  if (route === '/api/upload' && req.method === 'POST') {
    if (req.headers['x-aay'] !== '1') return send(res, 400, { error:'Bad request' });
    const ext = UPLOAD_EXT[(req.headers['content-type'] || '').split(';')[0]]; if (!ext) return send(res, 415, { error:'Photos (JPG, PNG, WebP, GIF) and videos (MP4, WebM, MOV) only.' });
    let buf; try { buf = await body(req, MAX_UPLOAD); } catch (e) { return send(res, 413, { error:'File is too big (60 MB max).', code:'too_big' }); }
    const id = crypto.randomBytes(12).toString('hex') + ext; fs.writeFileSync(path.join(upDir, id), buf); return send(res, 200, { id });
  }
  return send(res, 404, { error:'Not found' });
}

/* ---------- static files ---------- */
function serveFile(res, file){
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type':'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control':'no-store' });
    fs.createReadStream(file).pipe(res);
  });
}
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url || '/', 'http://localhost'); let p = decodeURIComponent(u.pathname);
    if (p.startsWith('/api/')) return await api(req, res, u);
    if (p.startsWith('/_blob/')) { if (!userOf(req)) { res.writeHead(401); return res.end(); } const id = p.slice(7); if (!/^[a-f0-9]{24}\.[a-z0-9]{2,5}$/.test(id)) { res.writeHead(404); return res.end(); } return serveFile(res, path.join(upDir, id)); }
    if (p.endsWith('/')) p += 'index.html';
    const file = path.normalize(path.join(root, p)), rel = path.relative(root, file);
    if (rel.startsWith('..') || path.isAbsolute(rel) || /^(data|tools|\.git)([\\/]|$)/.test(rel) || /^(serve\.js|seed\.json)$/.test(rel)) { res.writeHead(403); return res.end('Forbidden'); }
    serveFile(res, file);
  } catch (e) { console.error(e); if (!res.headersSent) send(res, 500, { error:'Server error' }); }
});
function openBrowser(){ exec(process.platform === 'win32' ? 'start "" "' + url + '"' : process.platform === 'darwin' ? 'open "' + url + '"' : 'xdg-open "' + url + '"'); }
server.on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log('AAYUSHYA is already running. Opening ' + url); openBrowser(); setTimeout(() => process.exit(0), 1500); }
  else console.error(e);
});
server.listen(port, host, () => {
  console.log('AAYUSHYA is running at ' + url);
  console.log('Sign in on the landing page: tap anywhere, then type a password. The first time, the password you type becomes your password.');
  console.log('Close this window to stop it.');
  if (!process.env.NO_BROWSER) openBrowser();
});
