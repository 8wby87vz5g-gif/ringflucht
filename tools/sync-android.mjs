// Syncs the web build into the Android project.
// The download folder (site/downloads) is NOT part of the app assets:
// otherwise the APK would contain a copy of itself (and exceed size limits).
// Usage: node tools/sync-android.mjs   (or: cd mobile && npm run sync:android)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOBILE = path.join(ROOT, 'mobile');
const PUBLIC = path.join(MOBILE, 'android', 'app', 'src', 'main', 'assets', 'public');

const r = spawnSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['cap', 'sync', 'android'], { cwd: MOBILE, stdio: 'inherit', shell: process.platform === 'win32' });
if (r.status !== 0) process.exit(r.status || 1);

// Remove download binaries and any APK/AAB from the app assets.
let removed = 0;
const dl = path.join(PUBLIC, 'downloads');
if (fs.existsSync(dl)) { fs.rmSync(dl, { recursive: true, force: true }); removed++; }
const walk = dir => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(apk|aab)$/i.test(e.name)) { fs.rmSync(p, { force: true }); removed++; }
  }
};
if (fs.existsSync(PUBLIC)) walk(PUBLIC);
console.log('Android sync done. Removed from app assets: ' + removed + ' download file(s)/folder(s).');
