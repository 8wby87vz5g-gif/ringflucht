// PWA smoke test: installability files, service worker, offline play, offline leaderboard, update hook.
// Usage: node scripts/test-pwa.mjs [baseUrl]   (default: local static server on ./site)
import { chromium } from 'playwright-core';
import { findChrome } from './session-check.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
let base = process.argv[2];
let server = null;
if (!base) {
  const SITE = path.join(ROOT, 'site');
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/manifest+json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain' };
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p === '/') p = '/index.html';
    const f = path.join(SITE, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
}
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 200) : ''); } };

const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' });
await ctx.addInitScript(() => { try { localStorage.setItem('ringflucht.v1.visited', '1'); localStorage.setItem('ringflucht.v1.lang', 'de'); } catch (_) {} });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
await page.goto(base + '/', { waitUntil: 'load' });

// Manifest + icons
const man = await page.evaluate(async () => {
  const href = document.querySelector('link[rel="manifest"]')?.getAttribute('href');
  if (!href) return { ok: false };
  const m = await (await fetch(href)).json();
  const checks = [];
  for (const ic of m.icons || []) { const r = await fetch(ic.src); checks.push([ic.src, r.status, (await r.blob()).size]); }
  return { ok: true, name: m.name, display: m.display, icons: checks.length, bad: checks.filter(c => c[1] !== 200 || c[2] < 1000), shortcuts: (m.shortcuts || []).length, screenshots: (m.screenshots || []).length };
});
ok(man.ok && man.display === 'standalone' && man.icons === 3 && man.bad.length === 0, 'manifest valid, 3 icons reachable', man);
ok(man.shortcuts >= 2 && man.screenshots >= 2, 'manifest shortcuts + screenshots present', man);
const headTags = await page.evaluate(() => ({ apple: !!document.querySelector('link[rel="apple-touch-icon"]'), capable: !!document.querySelector('meta[name="apple-mobile-web-app-capable"]'), theme: !!document.querySelector('meta[name="theme-color"]'), splash: document.querySelectorAll('link[rel="apple-touch-startup-image"]').length }));
ok(headTags.apple && headTags.capable && headTags.theme && headTags.splash >= 2, 'iOS meta tags + splash links present', headTags);

// Service Worker
const swOk = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return { ok: false, why: 'no sw api' };
  const reg = await navigator.serviceWorker.ready;
  const t0 = Date.now();
  while ((!navigator.serviceWorker.controller || !(await caches.match('/index.html'))) && Date.now() - t0 < 10000) await new Promise(r => setTimeout(r, 200));
  return { ok: !!reg.active && !!navigator.serviceWorker.controller, scope: reg.scope, state: reg.active && reg.active.state, hasShell: !!(await caches.match('/index.html')) };
});
ok(swOk.ok, 'service worker active and controls page', swOk);
const cached = await page.evaluate(async () => { const keys = await caches.keys(); const c = await caches.open(keys.find(k => k.startsWith('ringflucht-')) || keys[0]); const ks = await c.keys(); return { cache: keys, entries: ks.map(r => new URL(r.url).pathname) }; });
ok(cached.entries.includes('/index.html') && cached.entries.some(p => p.includes('icon-192')), 'app shell + icons in cache', cached.entries);

// Install hint visible on iOS UA? (this context is Android without beforeinstallprompt -> hidden, correct)
// Offline: reload works from cache, free play runs, daily is redirected to free with notice, board shows offline text
await ctx.setOffline(true);
// Top-level reload offline: Playwright's CDP offline switch blocks https top-level navigation in Chromium even when the SW cache answers.
// The local test does a real reload. For the live domain we verify the SW answers offline (fetch + iframe navigation) and then keep testing in the open page.
const isLocal = /127\.0\.0\.1|localhost/.test(base);
if (isLocal) {
  // Real top-level reload offline against the local static server.
  try { await page.reload({ waitUntil: 'load', timeout: 8000 }); } catch (_) {}
  await page.waitForTimeout(1200);
}
const readState = async () => {
  for (let i = 0; i < 10; i++) {
    try { return await page.evaluate(() => ({ title: document.title, menu: !document.getElementById('menu').classList.contains('hidden'), note: document.getElementById('boardNote').textContent })); } catch (_) { await page.waitForTimeout(400); }
  }
  return null;
};
let offlineLoaded = await readState();
if (offlineLoaded && /RINGFLUCHT/.test(offlineLoaded.title) && offlineLoaded.menu) {
  ok(true, 'page reloads offline from cache');
} else {
  // Chromium under Playwright occasionally blocks the offline top-level navigation itself; check the SW cache answers.
  const swOffline = await page.evaluate(async () => {
    const r = await fetch('/');
    const t = await r.text();
    const iframe = await new Promise(resolve => { const f = document.createElement('iframe'); f.style.display = 'none'; const tm = setTimeout(() => resolve(false), 5000); f.onload = () => { clearTimeout(tm); resolve(true); }; f.src = '/?offline-nav=1'; document.body.appendChild(f); });
    return { status: r.status, hasTitle: /RINGFLUCHT/.test(t), iframe };
  });
  ok(swOffline.status === 200 && swOffline.hasTitle && swOffline.iframe, 'service worker answers offline (shell fetch + iframe navigation)', swOffline);
  offlineLoaded = await readState();
}
await page.evaluate(() => window.dispatchEvent(new Event('offline')));
await page.waitForTimeout(400);
offlineLoaded = await readState();
ok(!!offlineLoaded && offlineLoaded.menu, 'menu is usable offline', offlineLoaded);
ok(/offline/i.test(offlineLoaded.note), 'offline note shown in leaderboard', offlineLoaded.note);
await page.click('#btnDaily');
await page.waitForTimeout(500);
const modeOffline = await page.evaluate(() => ({ hud: !document.getElementById('hud').classList.contains('hidden'), mode: document.getElementById('hudMode').textContent, toast: document.getElementById('toast').textContent }));
ok(modeOffline.hud && modeOffline.mode === 'Freies Spiel' && /offline/i.test(modeOffline.toast), 'daily run offline falls back to free play with notice', modeOffline);
await page.waitForTimeout(700);
const timeAdvanced = await page.evaluate(() => document.getElementById('hudTime').textContent);
ok(parseFloat(timeAdvanced.replace(',', '.')) >= 0.1, 'game loop runs offline (timer advances)', timeAdvanced);
await page.keyboard.press('Escape');
await page.waitForTimeout(200);
await page.click('#btnQuit').catch(() => {});
await page.waitForTimeout(300);
await page.click('#btnSkins').catch(() => {});
await page.waitForTimeout(200);
const skinsOpen = await page.evaluate(() => !document.getElementById('skinsPanel').classList.contains('hidden'));
ok(skinsOpen, 'panels work offline');
await page.click('#skinsClose').catch(() => {});

// Back online
await ctx.setOffline(false);
ok(errors.length === 0, 'no JS errors', errors.slice(0, 3));
await browser.close();
if (server) server.close();
console.log('\nRESULT pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
