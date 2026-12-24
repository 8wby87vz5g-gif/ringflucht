// Tests dist/gamemonetize/package in local Chrome with a simulated GameMonetize SDK (no real ads, no live server calls).
// Desktop runs in a cross-origin iframe, as on the portal. Phones run without the frame, because Chrome's
// device emulation misplaces taps inside frames.
// Usage: node tools/build-gamemonetize.mjs && node scripts/test-gamemonetize.mjs   (CHROME_PATH sets the browser)
import { chromium, devices } from 'playwright-core';
import { findChrome } from './session-check.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PKG = path.join(process.cwd(), 'dist', 'gamemonetize', 'package');
const SHOTS = process.env.SHOT_DIR || '';
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name, extra === undefined ? '' : JSON.stringify(extra).slice(0, 400)); } };

const server = http.createServer((req, res) => {
  const name = req.url.split('?')[0].slice(1);
  if (name === 'host') { res.writeHead(200, { 'Content-Type': 'text/html' }); res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}iframe{border:0;width:100vw;height:100vh;display:block}</style><iframe id="g" allow="autoplay" src="http://localhost:' + server.address().port + '/index.html"></iframe>'); return; }
  const file = path.join(PKG, path.basename(name || 'index.html'));
  if (!fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(fs.readFileSync(file));
});
await new Promise(r => server.listen(0, r));
const port = server.address().port;

// window.__mode: 'ad' = pause then start, 'nofill' = start only, 'silent' = no event at all
const MOCK = `window.__calls=0;window.__mode='ad';window.__adMs=1500;
window.sdk={showBanner:function(){window.__calls++;var e=window.SDK_OPTIONS.onEvent;
if(window.__mode==='ad'){setTimeout(function(){e({name:'SDK_GAME_PAUSE'});setTimeout(function(){e({name:'SDK_GAME_START'})},window.__adMs)},150)}
else if(window.__mode==='nofill'){setTimeout(function(){e({name:'SDK_GAME_START'})},150)}}};
window.SDK_OPTIONS.onEvent({name:'SDK_READY'});`;


async function open(options, { sdk = true, lateSize = false } = {}) {
  // Own browser per case: a second window in the same browser can hide the first one, which pauses the game.
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true, args: ['--no-sandbox'] });
  const ctx = await browser.newContext(options);
  const errors = [], external = [];
  await ctx.route(u => !['localhost', '127.0.0.1'].includes(u.hostname), route => {
    const url = route.request().url(); external.push(url);
    if (sdk && url === 'https://api.gamemonetize.com/sdk.js') return route.fulfill({ contentType: 'text/javascript', body: MOCK });
    return route.abort();
  });
  // Free play is random and an idle player can survive for a minute. A fixed ring pattern keeps rounds short.
  await ctx.addInitScript(() => { Math.random = () => 0.9; });
  if (lateSize) await ctx.addInitScript(() => {
    if (window === top) return;
    const real = Object.getOwnPropertyDescriptor(window, 'innerWidth').get, start = performance.now();
    Object.defineProperty(window, 'innerWidth', { get: () => performance.now() - start < 300 ? 0 : real.call(window) });
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`http://127.0.0.1:${port}/` + (options.isMobile ? 'index.html' : 'host'));
  const game = options.isMobile ? page.mainFrame() : await page.waitForSelector('#g').then(h => h.contentFrame());
  await game.waitForFunction(() => window.RingfluchtPortal);
  await page.waitForTimeout(500);
  return { browser, page, game, errors, external };
}
const visible = (g, sel) => g.locator(sel).isVisible();
const waitOver = g => g.locator('#over').waitFor({ state: 'visible', timeout: 30000 }).catch(async () => {
  if (SHOTS) await g.page().screenshot({ path: path.join(SHOTS, 'stuck.png') });
  throw new Error('no game over: ' + await g.evaluate(() => JSON.stringify({ time: document.getElementById('hudTime').textContent, open: ['menu', 'over', 'pause', 'hud'].filter(i => !document.getElementById(i).classList.contains('hidden')), hidden: document.hidden, ad: RingfluchtPortal.adPlaying(), revive: document.getElementById('reviveMsg').textContent })));
});
const calls = g => g.evaluate(() => window.__calls);

const layouts = [
  ['desktop 960x600', { viewport: { width: 960, height: 600 } }],
  ['iPhone 13', { ...devices['iPhone 13'], defaultBrowserType: undefined }],
  ['Pixel 7', { ...devices['Pixel 7'], defaultBrowserType: undefined }],
  ['Pixel 7 landscape', { ...devices['Pixel 7 landscape'], defaultBrowserType: undefined }]
].map(([label, options]) => async () => {
  const { browser, page, game, errors, external } = await open(options);
  const press = sel => options.hasTouch ? game.locator(sel).tap() : game.locator(sel).click();
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, label.replace(/ /g, '-') + '-menu.png') });
  ok(await game.evaluate(() => document.documentElement.lang === 'en' || /Free/i.test(document.getElementById('btnFree').textContent)), label + ': English by default');
  ok(await game.evaluate(() => /^[a-z0-9]{32}$/.test(window.SDK_OPTIONS.gameId)), label + ': game ID set');
  ok((await game.locator('#foot a').count()) === 2 && await game.locator('#lnkPrivacy').getAttribute('target') === '_blank', label + ': only legal links in footer');
  ok(await game.evaluate(() => { const b = document.getElementById('btnFree').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth; }), label + ': menu fits the width');
  ok((await calls(game)) === 0, label + ': no ad before play');
  ok(!(await visible(game, '#board')) && !(await visible(game, '#nameInput')), label + ': no dead leaderboard shown');

  await press('#btnFree');
  ok(await visible(game, '#hud'), label + ': round starts');
  await waitOver(game);
  ok(await visible(game, '#btnRevive'), label + ': second chance offered');
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, label.replace(/ /g, '-') + '-over.png') });

  // Ad with a reward
  await press('#btnRevive');
  await page.waitForTimeout(700);
  const during = await game.evaluate(() => ({ playing: RingfluchtPortal.adPlaying(), muted: RingfluchtPortal.audioMuted() }));
  ok(during.playing && during.muted, label + ': muted during ad', during);
  await game.evaluate(() => document.getElementById('btnAgain').click());
  ok(await visible(game, '#over'), label + ': no new round can start under the ad');
  await game.locator('#over').waitFor({ state: 'hidden', timeout: 5000 });
  ok(!(await game.evaluate(() => RingfluchtPortal.audioMuted())), label + ': sound back after ad');
  ok((await calls(game)) === 1, label + ': one ad request for one second chance');
  await waitOver(game);
  ok(!(await visible(game, '#btnRevive')), label + ': only one second chance per run');

  // No ad available
  await game.evaluate(() => { window.__mode = 'nofill'; });
  await press('#btnAgain'); await waitOver(game);
  await press('#btnRevive'); await page.waitForTimeout(600);
  ok(await visible(game, '#over') && (await game.locator('#reviveMsg').textContent()).length > 0, label + ': no reward without an ad');

  // An ad that starts inside a running round pauses and resumes it
  await press('#btnAgain');
  await page.waitForTimeout(300);
  await game.evaluate(() => SDK_OPTIONS.onEvent({ name: 'SDK_GAME_PAUSE' }));
  const t1 = await game.locator('#hudTime').textContent(); await page.waitForTimeout(500);
  const t2 = await game.locator('#hudTime').textContent();
  ok(await visible(game, '#pause') && t1 === t2, label + ': running round paused by ad', { t1, t2 });
  await game.evaluate(() => SDK_OPTIONS.onEvent({ name: 'SDK_GAME_START' }));
  await page.waitForTimeout(500);
  ok(!(await visible(game, '#pause')) && (await game.locator('#hudTime').textContent()) !== t2, label + ': round resumes after ad');

  ok(!external.some(u => /googlesyndication|doubleclick|google/.test(u)), label + ': no AdSense request');
  ok(external.every(u => /^https:\/\/(api\.gamemonetize\.com\/sdk\.js|ringflucht-api\.)/.test(u)), label + ': no unexpected external request', [...new Set(external)]);
  ok(errors.length === 0, label + ': no JS errors', errors);
  await browser.close();
});

const every3rd = async () => { // Every third free run without a second chance asks for one interstitial
  const { browser, page, game } = await open({ viewport: { width: 960, height: 600 } });
  const seen = [];
  for (let i = 0; i < 3; i++) {
    await game.locator(i ? '#btnAgain' : '#btnFree').click(); await waitOver(game); await page.waitForTimeout(1300); seen.push(await calls(game));
  }
  ok(seen.join() === '0,0,1', 'interstitial only after the third free run', seen);
  await browser.close();
};
const silentSdk = async () => { // SDK that never answers
  const { browser, page, game } = await open({ viewport: { width: 960, height: 600 } });
  await game.evaluate(() => { window.__mode = 'silent'; });
  await game.locator('#btnFree').click(); await waitOver(game); await game.locator('#btnRevive').click();
  await page.waitForTimeout(10500);
  ok(await visible(game, '#btnRevive') && await visible(game, '#btnAgain'), 'silent SDK: request ends after 10 s, game usable');
  await browser.close();
};
const blockedSdk = async () => { // SDK blocked (ad blocker)
  const { browser, page, game, errors } = await open({ viewport: { width: 960, height: 600 } }, { sdk: false });
  await game.locator('#btnFree').click(); await waitOver(game); await game.locator('#btnRevive').click(); await page.waitForTimeout(300);
  await game.locator('#btnAgain').click();
  ok(await visible(game, '#hud') && errors.length === 0, 'blocked SDK: game stays playable', errors);
  await browser.close();
};
// Three at a time: more parallel canvases slow the game down.
const lateSize = async () => { // Frame reports width 0 at first and sends no resize event
  const { browser, page, game } = await open({ viewport: { width: 960, height: 600 } }, { lateSize: true });
  await game.locator('#btnFree').click(); await page.waitForTimeout(6000);
  ok(await visible(game, '#over'), 'late frame size: rings are drawn and hit');
  await browser.close();
};
const queue = [every3rd, lateSize, ...layouts, silentSdk, blockedSdk];
await Promise.all([1, 2, 3].map(async () => { while (queue.length) await queue.shift()(); }));
server.close();
console.log(`\nRESULT pass=${pass} fail=${fail}`);
process.exit(fail ? 1 : 0);
