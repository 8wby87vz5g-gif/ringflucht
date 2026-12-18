// Captures real gameplay screenshots in Google Play phone format (1080x1920) from the live game.
// Usage: node tools/make-store-assets.mjs
import { chromium } from 'playwright-core';
import { findChrome } from '../scripts/session-check.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'marketing', 'store', 'screenshots');
fs.mkdirSync(OUT, { recursive: true });
const URL = 'https://ringflucht.muray-d.de/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
const context = await browser.newContext({
  viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true
});
const page = await context.newPage();
await page.route('**/api/**', route => {
  const u = route.request().url();
  if (u.includes('/api/board')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ top: [{ name: 'NOVA', time: 27.4 }, { name: 'KIRA', time: 21.8 }, { name: 'ZED', time: 18.2 }], total: 3 }) });
  return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
});
await page.addInitScript(() => {
  const set = (k, v) => localStorage.setItem('ringflucht.v1.' + k, v);
  const d = new Date(); const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  set('name', 'RINGFAN'); set('best', '27.4'); set('bestLevel', '5'); set('dailyBest', '23.8'); set('dailyDate', ds);
  set('streak', '4'); set('lastDaily', ds); set('tutorialDone', '1'); set('visited', '1'); set('mute', '1');
  set('skin', 'neon'); set('lang', 'de'); set('consent', 'no');
});
await page.goto(URL, { waitUntil: 'load' });
await page.waitForSelector('#menu:not(.hidden)', { timeout: 15000 });
await sleep(900);
const shot = async name => { await page.screenshot({ path: path.join(OUT, name), type: 'png' }); console.log('shot', name); };

// 1 Menu with leaderboard
await shot('01-menu.png');

// 2 Gameplay (free play, real physics)
await page.click('#btnFree');
await sleep(1600);
await shot('02-gameplay.png');

// 3 Game over (no input -> real crash)
await page.waitForSelector('#over:not(.hidden)', { timeout: 20000 });
await sleep(4600); // let the achievement toast clear
await shot('03-game-over.png');

// 4 Skins panel
await page.evaluate(() => { const b = document.getElementById('btnMenu') || document.getElementById('overMenu'); if (b) b.click(); });
await sleep(400);
if (!(await page.locator('#menu').isVisible())) {
  const back = page.locator('#over button').filter({ hasText: /Menü|Menu/i }).first();
  if (await back.count()) { await back.click(); await sleep(400); }
}
await page.click('#btnSkins');
await sleep(450);
await shot('04-skins.png');
await page.click('#skinsClose');
await sleep(300);

// 5 Achievements panel
await page.click('#btnAch');
await sleep(450);
await shot('05-achievements.png');
await page.click('#achClose');
await sleep(300);

await browser.close();
console.log('done', fs.readdirSync(OUT).join(', '));
