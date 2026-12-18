// Real browser tests for RINGFLUCHT with local Chrome (Playwright, no cloud).
// Usage: npm run test:browser   (desktop + smartphone + portal packages)
//        npm run test:browser:headed
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { findChrome } from './session-check.mjs';

const BASE = process.env.BASE_URL || 'https://ringflucht.muray-d.de/';
const HEADED = process.argv.includes('--headed');
const SHOT_DIR = path.join(process.cwd(), 'marketing', 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

let pass = 0, fail = 0;
const ok = (cond, name, extra) => {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra !== undefined ? JSON.stringify(extra).slice(0, 400) : ''); }
};
const isVisible = (page, sel) => page.locator(sel).isVisible();
const num = s => parseFloat(String(s).replace(',', '.'));

async function waitBoard(page, timeout = 20000) {
  await page.waitForFunction(() => {
    const n = document.getElementById('boardNote');
    return n && n.textContent && !/Lädt|Loading/i.test(n.textContent);
  }, { timeout });
  return page.locator('#boardNote').textContent();
}

function attachErrors(page, label, ignore = []) {
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') { const t = m.text(); if (/status of 429/.test(t)) return; if (!ignore.some(r => r.test(t))) errors.push('console: ' + t); } });
  page.on('requestfailed', r => {
    const u = r.url();
    if (!/^https?:/.test(u)) return;
    if ((r.failure()?.errorText || '').includes('ERR_ABORTED')) return;
    if (ignore.some(rx => rx.test(u))) return;
    errors.push('requestfailed: ' + u + ' ' + (r.failure()?.errorText || ''));
  });
  return errors;
}

async function testView(browser, spec) {
  const { name, contextOptions, mobile } = spec;
  console.log(`\n=== ${name} ===`);
  const context = await browser.newContext(contextOptions);
  // Deterministic start: skip the automatic first-visit tutorial (tested separately via #btnTutorial).
  await context.addInitScript(() => { try { localStorage.setItem('ringflucht.v1.visited', '1'); localStorage.setItem('ringflucht.v1.tutorialDone', '1'); } catch (_) {} });
  const page = await context.newPage();
  const errors = attachErrors(page, name);

  const resp = await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 45000 });
  ok(resp && resp.status() === 200, `${name}: page loads (HTTP 200)`, resp && resp.status());
  await page.waitForSelector('#menu:not(.hidden)', { timeout: 15000 });
  ok((await page.title()).includes('RINGFLUCHT'), `${name}: title contains RINGFLUCHT`, await page.title());
  ok((await page.locator('.logo').first().innerText()).replace(/\s+/g, '') === 'RINGFLUCHT', `${name}: logo rendered`);

  // Layout fits the screen
  const layout = await page.evaluate(() => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const ids = ['btnLang', 'btnAch', 'btnSkins', 'btnSettings', 'btnDaily', 'btnWeekly', 'btnTutorial', 'btnFree', 'nameInput'];
    const rects = {};
    for (const id of ids) {
      const el = document.getElementById(id);
      const r = el.getBoundingClientRect();
      rects[id] = { left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
    }
    const c = document.getElementById('c');
    return {
      vw, vh, scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight,
      bodyScrollW: document.body.scrollWidth, rects,
      canvas: { w: c.width, h: c.height },
      dpr: window.devicePixelRatio,
      menuScrollable: document.getElementById('menu').scrollHeight > document.getElementById('menu').clientHeight
    };
  });
  ok(layout.scrollW <= layout.vw + 1 && layout.bodyScrollW <= layout.vw + 1, `${name}: no horizontal overflow`, layout);
  for (const [id, r] of Object.entries(layout.rects)) {
    ok(r.left >= -1 && r.right <= layout.vw + 1 && r.w > 0 && r.h > 0, `${name}: ${id} inside viewport width`, r);
  }
  for (const id of ['btnDaily', 'btnWeekly', 'btnTutorial', 'btnFree']) {
    ok(layout.rects[id].h >= 44, `${name}: ${id} touch height >= 44px`, layout.rects[id].h);
  }
  ok(layout.canvas.w >= Math.round(layout.vw * Math.min(layout.dpr, 2)) - 2, `${name}: canvas uses full resolution`, layout.canvas);
  console.log(`INFO ${name}: viewport ${layout.vw}x${layout.vh} dpr=${layout.dpr} menuScrollable=${layout.menuScrollable}`);

  // Leaderboard loads
  const note = await waitBoard(page);
  ok(!/Fehler|error|offline/i.test(note), `${name}: leaderboard loads from API`, note);

  // Language toggle
  await page.click('#btnLang');
  ok(await page.evaluate(() => document.documentElement.lang) === 'en' && (await page.locator('#btnDaily').textContent()).includes('Daily'), `${name}: switches to English`);
  await page.click('#btnLang');
  ok(await page.evaluate(() => document.documentElement.lang) === 'de' && (await page.locator('#btnDaily').textContent()).includes('Tageslauf'), `${name}: switches back to German`);

  // Panels
  await page.click('#btnSettings');
  ok(await isVisible(page, '#settings'), `${name}: settings panel opens`);
  await page.click('#setContrast');
  ok(await page.evaluate(() => document.body.classList.contains('hc')), `${name}: high contrast toggles on`);
  await page.click('#setContrast');
  await page.click('#setClose');
  ok(await isVisible(page, '#menu'), `${name}: settings closes to menu`);
  await page.click('#btnSkins');
  ok(await page.locator('#skinGrid .skin').count() === 8, `${name}: skins panel shows 8 colors`);
  await page.click('#skinsClose');
  await page.click('#btnAch');
  ok(await page.locator('#achList li').count() === 10, `${name}: achievements panel shows 10 items`);
  await page.click('#achClose');

  // Weekly tab
  await page.click('#tabWeekly');
  await page.waitForResponse(r => r.url().includes('/api/board?week='), { timeout: 20000 }).catch(() => null);
  const weekNote = await waitBoard(page);
  ok(!/Fehler|error|offline/i.test(weekNote), `${name}: weekly leaderboard loads`, weekNote);
  await page.click('#tabDaily');
  await waitBoard(page);

  // Menu screenshot
  await page.screenshot({ path: path.join(SHOT_DIR, `menu-${name}.png`) });

  // Daily run (real session + real score submit)
  const uname = 'Pruefbot' + Math.floor(Math.random() * 900 + 100);
  await page.fill('#nameInput', uname);
  const sessionResp = page.waitForResponse(r => r.url().includes('/api/session'), { timeout: 20000 });
  await page.click('#btnDaily');
  const sResp = await sessionResp;
  ok(sResp.status() === 201, `${name}: daily session opened (201)`, sResp.status());
  ok(await isVisible(page, '#hud'), `${name}: HUD visible in daily run`);
  ok((await page.locator('#hudMode').textContent()).includes('Tageslauf'), `${name}: daily mode label`);
  await page.waitForTimeout(1300);
  const t1 = num(await page.locator('#hudTime').textContent());
  ok(t1 > 0.5, `${name}: timer runs`, t1);

  // Input: keys on desktop, taps on touch
  if (mobile) {
    await page.touchscreen.tap(layout.vw * 0.25, layout.vh * 0.7);
    await page.waitForTimeout(200);
    await page.touchscreen.tap(layout.vw * 0.75, layout.vh * 0.7);
  } else {
    await page.keyboard.down('ArrowRight'); await page.waitForTimeout(350); await page.keyboard.up('ArrowRight');
    await page.keyboard.down('KeyA'); await page.waitForTimeout(350); await page.keyboard.up('KeyA');
  }
  await page.waitForTimeout(300);
  const t2 = num(await page.locator('#hudTime').textContent());
  ok(t2 > t1, `${name}: input accepted, run continues`, { t1, t2 });

  await page.screenshot({ path: path.join(SHOT_DIR, `gameplay-${name}.png`) });

  // Idle until the run ends
  const scorePromise = page.waitForResponse(r => r.url().includes('/api/score'), { timeout: 80000 }).catch(() => null);
  await page.waitForSelector('#over:not(.hidden)', { timeout: 80000 });
  const overT = num(await page.locator('#overTime').textContent());
  ok(overT > 0, `${name}: game over shows final time`, overT);
  let scResp = await scorePromise;
  if (scResp && scResp.status() === 429) {
    // Anti-cheat rate limit (10 s between scores per IP): wait for the retry window, then use the built-in button.
    const j = await scResp.json().catch(() => ({}));
    await page.waitForTimeout(((Number(j.retry) || 10) + 1) * 1000);
    const retryResp = page.waitForResponse(r => r.url().includes('/api/score'), { timeout: 20000 });
    await page.waitForSelector('#lbRetry:not(.hidden)', { timeout: 5000 });
    await page.click('#lbRetry');
    scResp = await retryResp;
  }
  ok(scResp && scResp.status() === 201, `${name}: score submitted to live API (201)`, scResp && scResp.status());
  await page.waitForFunction(() => /Platz|Rank/.test(document.getElementById('lbMine').textContent || ''), { timeout: 10000 }).catch(() => null);
  const mine = await page.locator('#lbMine').textContent();
  ok(/Platz|Rank/.test(mine), `${name}: rank shown after submit`, mine);
  ok(!(await isVisible(page, '#btnRevive')), `${name}: no revive button without ads configured`);
  ok(!(await isVisible(page, '#consent')), `${name}: no ad consent popup without ads configured`);
  await page.screenshot({ path: path.join(SHOT_DIR, `over-${name}.png`) });

  // Over layout fits
  const overLayout = await page.evaluate(() => {
    const r = document.getElementById('over');
    const buttons = [...r.querySelectorAll('button:not(.hidden)')].map(b => { const x = b.getBoundingClientRect(); return { id: b.id, l: x.left, r: x.right, h: x.height }; });
    return { scrollW: document.documentElement.scrollWidth, vw: window.innerWidth, buttons };
  });
  ok(overLayout.scrollW <= overLayout.vw + 1, `${name}: over screen no horizontal overflow`, overLayout);
  ok(overLayout.buttons.every(b => b.l >= -1 && b.r <= overLayout.vw + 1), `${name}: over buttons inside viewport`, overLayout.buttons);

  // Again -> new session
  const session2 = page.waitForResponse(r => r.url().includes('/api/session'), { timeout: 25000 });
  await page.click('#btnAgain');
  const s2 = await session2;
  ok(s2.status() === 201, `${name}: restart opens new session (201)`, s2.status());

  // Pause / resume / quit
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  ok(await isVisible(page, '#pause'), `${name}: Escape pauses run`);
  await page.click('#btnResume');
  await page.waitForTimeout(200);
  ok(!(await isVisible(page, '#pause')) && await isVisible(page, '#hud'), `${name}: resume continues run`);
  await page.keyboard.press('Escape');
  await page.click('#btnQuit');
  await page.waitForSelector('#menu:not(.hidden)');
  ok(!(await isVisible(page, '#hud')), `${name}: quit returns to menu`);

  // Free play: no score request
  let freeScore = 0;
  const onReq = r => { if (r.url().includes('/api/score')) freeScore++; };
  page.on('request', onReq);
  await page.click('#btnFree');
  ok(await isVisible(page, '#hud'), `${name}: free play starts`);
  await page.waitForTimeout(700);
  await page.keyboard.press('Escape');
  await page.click('#btnQuit');
  await page.waitForSelector('#menu:not(.hidden)');
  page.off('request', onReq);
  ok(freeScore === 0, `${name}: free play sends no score`, freeScore);

  // Tutorial hint
  await page.click('#btnTutorial');
  await page.waitForSelector('#tutHint:not(.hidden)', { timeout: 5000 });
  const hint = await page.locator('#tutHint').textContent();
  ok(/Tippe|Tap/i.test(hint), `${name}: tutorial shows hint`, hint);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#menu:not(.hidden)');

  // Legal pages
  for (const f of ['datenschutz.html', 'impressum.html']) {
    const r = await context.request.get(new URL(f, BASE).href);
    const body = await r.text();
    ok(r.status() === 200 && body.includes('MURAY AI Agency'), `${name}: ${f} reachable and filled`, r.status());
  }

  ok(errors.length === 0, `${name}: no console/page/network errors`, errors);
  await context.close();
}

async function testPortals(browser) {
  console.log('\n=== Portal packages ===');
  const root = path.join(process.cwd(), 'dist', 'portals');
  const dirs = fs.existsSync(root) ? fs.readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name) : [];
  ok(dirs.length >= 5, 'portal builds exist', dirs);
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '');
    if (rel && !rel.endsWith('/') && !fs.existsSync(path.join(root, rel))) {
      if (rel.endsWith('.js')) { res.writeHead(200, { 'Content-Type': 'application/javascript' }); return res.end(''); }
      res.writeHead(204); return res.end();
    }
    const file = path.join(root, rel, 'index.html');
    if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  for (const dir of dirs) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    // Skip the automatic first-visit tutorial so the menu stays open during the package checks.
    await context.addInitScript(() => { try { localStorage.setItem('ringflucht.v1.visited', '1'); localStorage.setItem('ringflucht.v1.tutorialDone', '1'); } catch (_) {} });
    const page = await context.newPage();
    // Simulate missing portal SDK: the game must stay playable.
    await page.route('**/*', route => {
      const u = route.request().url();
      if (u.startsWith(`http://127.0.0.1:${port}/`)) return route.continue();
      return route.abort();
    });
    const errors = attachErrors(page, dir, [/sdk|gamedistribution|gamepix|y8|crazygames|ringflucht-api|ERR_FAILED/i]);
    await page.goto(`http://127.0.0.1:${port}/${dir}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#menu:not(.hidden)', { timeout: 10000 });
    const hasAdapter = await page.evaluate(() => !!window.RingfluchtPortal);
    if (dir === 'itch') {
      ok(!hasAdapter, `${dir}: base package without portal SDK`);
      ok(await isVisible(page, '#foot'), `${dir}: own legal links stay visible`);
    } else {
      ok(hasAdapter, `${dir}: portal adapter injected`);
      ok(!(await isVisible(page, '#foot')), `${dir}: external links hidden on portal`);
    }
    await page.click('#btnFree');
    await page.waitForTimeout(700);
    ok(await isVisible(page, '#hud') && num(await page.locator('#hudTime').textContent()) > 0, `${dir}: game runs without SDK`);
    ok(errors.length === 0, `${dir}: no page errors`, errors);
    await context.close();
  }
  server.close();
}

const browser = await chromium.launch({ executablePath: findChrome(), headless: !HEADED });
try {
  await testView(browser, {
    name: 'desktop',
    mobile: false,
    contextOptions: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }
  });
  await testView(browser, {
    name: 'mobile',
    mobile: true,
    contextOptions: {
      viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36'
    }
  });
  await testPortals(browser);
} finally {
  await browser.close();
}
console.log(`\nRESULT pass=${pass} fail=${fail}`);
process.exit(fail ? 1 : 0);
