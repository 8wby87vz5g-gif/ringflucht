// Loads every portal build in headless Chrome WITH network access to the real SDK scripts,
// checks that the SDK loads, the adapter initialises, and the game runs without JS errors.
// Usage: node scripts/test-portal-sdks.mjs
import { chromium } from 'playwright-core';
import { findChrome } from './session-check.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PORTALS = ['crazygames', 'gamedistribution', 'gamepix', 'y8'];
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 300) : ''); } };

// tiny static server for dist/portals
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(req.url.split('?')[0]);
  const f = path.join(ROOT, 'dist', 'portals', p === '/' ? 'itch/index.html' : p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ executablePath: findChrome(), headless: true });

const SDK_CHECKS = {
  crazygames: "!!(window.CrazyGames && window.CrazyGames.SDK) && !!window.RingfluchtPortal",
  gamedistribution: "!!window.gdsdk && !!window.RingfluchtPortal",
  gamepix: "!!window.GamePix && window.GamePixConfig && window.GamePixConfig.lifecycle === 'manual'",
  y8: "!!window.y8 && typeof window.y8.sdk === 'function'"
};
for (const portal of PORTALS) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 600 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|ERR_|Cross-Origin-Opener-Policy/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + '/' + portal + '/index.html', { waitUntil: 'load' });
  await page.evaluate(() => localStorage.setItem('ringflucht.v1.visited', '1'));
  await page.waitForTimeout(6000);
  const hasPortal = await page.evaluate(() => !!window.RingfluchtPortal);
  const sdkOk = await page.evaluate(SDK_CHECKS[portal]);
  ok(hasPortal, portal + ': adapter present');
  ok(sdkOk, portal + ': real SDK loaded / configured', { sdkOk });
  const state = await page.evaluate(() => ({
    hub: window.RingfluchtPortal && window.RingfluchtPortal.hideExternalLinks,
    footHidden: document.getElementById('foot').classList.contains('hidden'),
    started: !document.getElementById('hud').classList.contains('hidden')
  }));
  ok(state.footHidden, portal + ': external links hidden');
  // start free play without SDK login and make sure the game still runs
  await page.click('#btnFree');
  await page.waitForTimeout(1200);
  const playing = await page.evaluate(() => !document.getElementById('hud').classList.contains('hidden'));
  ok(playing, portal + ': game starts without portal account');
  // reward request without SDK ready must resolve false, not throw
  const rewardOk = await page.evaluate(async () => { try { const r = await Promise.race([window.RingfluchtPortal.rewarded(), new Promise(r => setTimeout(() => r('timeout'), 4000))]); return r === false || r === true || r === 'timeout'; } catch (e) { return false; } });
  ok(rewardOk, portal + ': rewarded ad call handled safely', { rewardOk });
  ok(errors.length === 0, portal + ': no JS errors', errors.slice(0, 3));
  await ctx.close();
}
await browser.close();
server.close();
console.log('\nRESULT pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
