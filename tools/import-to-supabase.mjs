// Copies everything from your local site (data/db.json and data/uploads) into Supabase. Safe to run again.
// Needs your service_role key, which can do anything in your project: use it only here, never put it in the site or on GitHub.
//
//   cd tools
//   npm install
//   set SUPABASE_URL=https://xxxx.supabase.co            (PowerShell: $env:SUPABASE_URL="https://xxxx.supabase.co")
//   set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   (PowerShell: $env:SUPABASE_SERVICE_ROLE_KEY="...")
//   node import-to-supabase.mjs
import { readFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';
import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first (see the top of this file).'); process.exit(1); }
const sb = createClient(url, key, { auth: { persistSession: false } });
const dataDir = join(process.cwd(), '..', 'data');
if (!existsSync(join(dataDir, 'db.json'))) { console.error('No data/db.json found. Run the site locally first.'); process.exit(1); }
const db = JSON.parse(readFileSync(join(dataDir, 'db.json'), 'utf8'));
const TYPES = { '.jpg':'image/jpeg', '.png':'image/png', '.webp':'image/webp', '.gif':'image/gif', '.mp4':'video/mp4', '.webm':'video/webm', '.mov':'video/quicktime' };

const { data: members, error: mErr } = await sb.from('members').select('user_id,name');
if (mErr) { console.error('Could not read members. Did you run supabase/schema.sql?', mErr.message); process.exit(1); }
const uid = Object.fromEntries(members.map(m => [m.name, m.user_id]));
if (!uid.aayush) { console.error('Add your two users with supabase/members.sql first.'); process.exit(1); }

// 1. photos and videos
const upDir = join(dataDir, 'uploads'); let files = 0;
if (existsSync(upDir)) for (const f of readdirSync(upDir)) {
  const { error } = await sb.storage.from('media').upload(f, readFileSync(join(upDir, f)), { contentType: TYPES[extname(f).toLowerCase()] || 'application/octet-stream', upsert: true });
  if (error) console.warn('  could not upload', f, error.message); else files++;
}
console.log('Uploaded', files, 'files');

// 2. content
const rows = [];
for (const [coll, docs] of Object.entries(db)) { if (coll === 'sealed') continue; for (const [id, data] of Object.entries(docs || {})) rows.push({ coll, id, data, updated_at: new Date().toISOString() }); }
for (let i = 0; i < rows.length; i += 200) { const { error } = await sb.from('docs').upsert(rows.slice(i, i + 200)); if (error) { console.error('Content upload failed:', error.message); process.exit(1); } }
console.log('Copied', rows.length, 'documents');

// 3. sealed letters, keeping who wrote them
const sealed = Object.entries(db.sealed || {}).map(([id, s]) => {
  const letter = (db.letters || {})[id] || {};
  return { id, body: s.body || '', author: uid[s.by || letter.by || 'aayush'] || uid.aayush, unlock_at: new Date(s.unlockAt || letter.unlockAt || Date.now()).toISOString() };
});
if (sealed.length) { const { error } = await sb.from('sealed').upsert(sealed); if (error) { console.error('Sealed letters failed:', error.message); process.exit(1); } }
console.log('Copied', sealed.length, 'sealed letters');
console.log('Done. Open the site, sign in, and check everything is there.');
