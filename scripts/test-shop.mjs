// Shop + monetization test mode checks (web build, local static server).
// Usage: node scripts/test-shop.mjs [baseUrl]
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
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg' };
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
    const f = path.join(SITE, p);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  base = 'http://127.0.0.1:' + server.address().port;
}
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 240) : ''); } };

const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await ctx.addInitScript(() => { try { localStorage.setItem('ringflucht.v1.visited', '1'); localStorage.setItem('ringflucht.v1.lang', 'de'); } catch (_) {} });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
// block external API calls made by the test so only test data is used
await ctx.route('https://ringflucht-api.luedeckemurat.workers.dev/**', route => {
  if (route.request().url().endsWith('/api/iap/verify')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, test: true }) });
  return route.fulfill({ status: 200, contentType: 'application/json', body: '{"top":[],"total":0}' });
});
await page.goto(base + '/', { waitUntil: 'load' });
await page.waitForTimeout(500);
ok(await page.isVisible('#btnShop'), 'shop button visible on web');
await page.click('#btnShop');
await page.waitForTimeout(300);
const cards = await page.$$eval('#shopList .shopCard', els => els.map(e => e.innerText.replace(/\s+/g, ' ')));
ok(cards.length === 5, '5 products listed', cards.length);
const all = cards.join(' | ');
ok(/Werbung entfernen.*2,99 €/.test(all) && /Neon-Skin-Paket.*1,99 €/.test(all) && /Galaxy-Skin-Paket.*2,99 €/.test(all) && /Gold-Effekt-Paket.*2,99 €/.test(all) && /Starterpaket.*4,99 €/.test(all), 'all prices shown as proposed', cards);
ok(/Testmodus/.test(await page.innerText('#shopNote')), 'test mode note visible');
// buy remove_ads
await page.click('#shopList .shopCard:nth-child(1) .shopBuy');
await page.waitForTimeout(1300);
let owned = await page.evaluate(() => JSON.parse(localStorage.getItem('ringflucht.v1.owned') || '[]'));
ok(owned.includes('remove_ads'), 'remove_ads granted after test purchase', owned);
ok(await page.evaluate(() => document.querySelector('#shopList .shopCard:nth-child(1) .shopBuy').textContent === 'Gekauft'), 'button switches to Gekauft');
// buy starter -> unlocks packs
await page.click('#shopList .shopCard:nth-child(5) .shopBuy');
await page.waitForTimeout(1300);
owned = await page.evaluate(() => JSON.parse(localStorage.getItem('ringflucht.v1.owned') || '[]'));
ok(owned.includes('skins_neon') && owned.includes('skins_galaxy') || owned.includes('skins_neon') && owned.includes('fx_gold'), 'starter bundle grants its parts', owned);
ok(!owned.includes('skins_galaxy'), 'starter does not grant galaxy (not part of bundle)', owned);
await page.click('#shopClose');
await page.waitForTimeout(400);
// skins panel shows Prism + Galaxy as unlocked/selectable
await page.click('#btnSkins');
await page.waitForTimeout(300);
const skinText = await page.innerText('#skinsPanel');
ok(/Prisma/.test(skinText) && /Galaxy/.test(skinText), 'paid skins are listed in the skins panel');
const prismDisabled = await page.$$eval('#skinsPanel .skin', els => { const b = els.find(e => /Prisma/.test(e.textContent)); return b ? b.disabled : null; });
const galaxyDisabled = await page.$$eval('#skinsPanel .skin', els => { const b = els.find(e => /Galaxy/.test(e.textContent)); return b ? b.disabled : null; });
ok(prismDisabled === false && galaxyDisabled === true, 'purchased Prism skin unlocked, unpurchased Galaxy skin still locked', { prismDisabled, galaxyDisabled });
await page.click('#skinsClose');
await page.waitForTimeout(300);
// Language switch keeps shop localized + English price format
await page.click('#btnSettings'); await page.waitForTimeout(200);
await page.click('#setLang'); await page.waitForTimeout(200);
await page.click('#setClose'); await page.waitForTimeout(300);
await page.click('#btnShop'); await page.waitForTimeout(300);
const enCards = await page.$$eval('#shopList .shopCard', els => els.map(e => e.innerText.replace(/\s+/g, ' ')));
ok(/Remove ads.*€2\.99/.test(enCards.join(' | ')) && /Test mode/.test(await page.innerText('#shopNote')), 'English shop strings and prices', enCards);
ok(errors.length === 0, 'no JS errors', errors.slice(0, 3));
await browser.close();
if (server) server.close();
console.log('\nRESULT pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
