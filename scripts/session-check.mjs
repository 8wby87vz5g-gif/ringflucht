// Checks which services are logged in inside the local Chrome profile.
// Copies the profile to a temp folder first, so the live profile is never touched.
// Usage: node scripts/session-check.mjs [url ...]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe'
].filter(Boolean);
export function findChrome() {
  const hit = CHROME_CANDIDATES.find(p => fs.existsSync(p));
  if (!hit) throw new Error('No Chrome/Edge browser found. Set CHROME_PATH.');
  return hit;
}

const SRC_USER_DATA = path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'User Data');
const SKIP_DIRS = new Set(['Cache', 'Code Cache', 'GPUCache', 'GrShaderCache', 'GraphiteDawnCache', 'ShaderCache',
  'DawnCache', 'DawnGraphiteCache', 'DawnWebGPUCache', 'Service Worker', 'Crashpad', 'BrowserMetrics',
  'component_crx_cache', 'extensions_crx_cache', 'OptimizationGuidePredictionModels', 'Safe Browsing', 'SSLErrorAssistant']);

export function copyProfile() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rf-profile-'));
  const dst = path.join(tmp, 'User Data');
  fs.mkdirSync(path.join(dst, 'Default'), { recursive: true });
  for (const f of ['Local State', 'Last Version']) {
    const s = path.join(SRC_USER_DATA, f);
    if (fs.existsSync(s)) fs.copyFileSync(s, path.join(dst, f));
  }
  const srcDefault = path.join(SRC_USER_DATA, 'Default');
  for (const entry of fs.readdirSync(srcDefault, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    if (!entry.isFile()) continue; // skip subfolders (only top-level DBs/cookies/prefs matter)
    if (/\.(log|ldb)$/i.test(entry.name)) continue;
    try { fs.copyFileSync(path.join(srcDefault, entry.name), path.join(dst, 'Default', entry.name)); } catch (_) {}
  }
  // Session cookies live in Default/Network. Chrome locks this file while it is open.
  const srcNet = path.join(srcDefault, 'Network');
  fs.mkdirSync(path.join(dst, 'Default', 'Network'), { recursive: true });
  let netCopied = false;
  if (fs.existsSync(srcNet)) {
    for (const name of ['Cookies', 'Cookies-journal']) {
      try { fs.copyFileSync(path.join(srcNet, name), path.join(dst, 'Default', 'Network', name)); netCopied = true; } catch (_) {}
    }
  }
  if (!netCopied) console.error('Hinweis: Chrome laeuft und sperrt die Cookie-Datei. Fuer angemeldete Sitzungen Chrome schliessen und erneut starten.');
  return { tmp, dir: dst };
}

export async function openLoggedInContext() {
  const prof = copyProfile();
  const context = await chromium.launchPersistentContext(prof.dir, {
    executablePath: findChrome(),
    headless: true,
    viewport: { width: 1280, height: 900 },
    args: ['--no-first-run', '--no-default-browser-check']
  });
  return { context, cleanup: async () => { await context.close().catch(() => {}); fs.rmSync(prof.tmp, { recursive: true, force: true }); } };
}

if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('scripts/session-check.mjs')) {
  const urls = process.argv.slice(2).length ? process.argv.slice(2) : [
    'https://itch.io/dashboard',
    'https://itch.io/user/settings',
    'https://developer.crazygames.com/',
    'https://adsense.google.com/'
  ];
  const { context, cleanup } = await openLoggedInContext();
  const page = await context.newPage();
  for (const url of urls) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(3000);
      const info = await page.evaluate(() => {
        const text = (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 220);
        const loggedOut = /log in|sign in|anmelden|login/i.test(document.body?.innerText || '') && document.querySelectorAll('form input[type=password]').length > 0;
        return { title: document.title, url: location.href, hasPasswordForm: loggedOut, text };
      });
      console.log(JSON.stringify({ requested: url, ...info }, null, 1));
    } catch (e) {
      console.log(JSON.stringify({ requested: url, error: e.message.split('\n')[0] }));
    }
  }
  await cleanup();
}
