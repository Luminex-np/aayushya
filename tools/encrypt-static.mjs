// Encrypt your local content into private/ so GitHub Pages can serve it safely.
// Set the password in the environment (never in a file or git):
//   PowerShell:  $env:AAYUSHYA_PASSWORD = 'your password'; node tools/encrypt-static.mjs
//   macOS/Linux: AAYUSHYA_PASSWORD='your password' node tools/encrypt-static.mjs
// Run it again after every edit in the Private room, then commit private/ and push.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline/promises';

const root = path.resolve(process.argv[2] || path.join(import.meta.dirname, '..'));
const dataDir = path.join(root, 'data');
const outDir = path.join(root, 'private');
const mediaOut = path.join(outDir, 'media');
const ITER = 250000, VERIFY = 'AAYUSHYA_OK_V1';
const MIME = { '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.gif':'image/gif',
  '.mp4':'video/mp4', '.webm':'video/webm', '.mov':'video/quicktime', '.mp3':'audio/mpeg' };

let pw = process.env.AAYUSHYA_PASSWORD;
if(!pw){
  if(!process.stdin.isTTY){ console.error('Set AAYUSHYA_PASSWORD first. See the top of this file.'); process.exit(1); }
  const rl = readline.createInterface({ input:process.stdin, output:process.stderr });
  pw = await rl.question('Password to encrypt with: ');
  rl.close();
}
if(String(pw).length < 6){ console.error('Use at least 6 characters.'); process.exit(1); }

const dbFile = path.join(dataDir, 'db.json');
if(!fs.existsSync(dbFile)){ console.error('No data/db.json found. Run the site locally and add your content first.'); process.exit(1); }

const salt = crypto.randomBytes(16);
const key = crypto.pbkdf2Sync(String(pw), salt, ITER, 32, 'sha256');
function seal(buf){
  const iv = crypto.randomBytes(12), cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  return { iv: iv.toString('base64'), data: Buffer.concat([cipher.update(buf), cipher.final(), cipher.getAuthTag()]) };
}
function sealToFile(file, dest){
  const sealed = seal(fs.readFileSync(file));
  fs.writeFileSync(dest, sealed.data);
  return sealed.iv;
}

fs.mkdirSync(mediaOut, { recursive:true });
for(const f of fs.readdirSync(mediaOut)) fs.rmSync(path.join(mediaOut, f), { recursive:true, force:true });

const dbIv = sealToFile(dbFile, path.join(outDir, 'db.enc'));
const verifier = seal(Buffer.from(VERIFY, 'utf8'));
const media = fs.readdirSync(path.join(dataDir, 'uploads'), { withFileTypes:true })
  .filter(e => e.isFile()).map(e => e.name).sort().map(id => ({
    id,
    file: 'private/media/' + id + '.enc',
    iv: sealToFile(path.join(dataDir, 'uploads', id), path.join(mediaOut, id + '.enc')),
    type: MIME[path.extname(id).toLowerCase()] || 'application/octet-stream'
  }));

const manifest = {
  v: 1,
  user: 'aayush',
  salt: salt.toString('base64'),
  iterations: ITER,
  verifier: { iv: verifier.iv, data: verifier.data.toString('base64') },
  db: { file: 'private/db.enc', iv: dbIv },
  media
};
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log('Encrypted into private/: ' + media.length + ' media files and your content. Commit private/ and push.');
