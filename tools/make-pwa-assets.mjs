// Generates PWA icons + iOS splash screens with a local headless Chrome (no external assets).
// Run: node tools/make-pwa-assets.mjs
import { chromium } from 'playwright-core';
import { findChrome } from '../scripts/session-check.mjs';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ICONS = path.join(ROOT, 'pwa', 'icons');
const SPLASH = path.join(ROOT, 'pwa', 'splash');
fs.mkdirSync(ICONS, { recursive: true });
fs.mkdirSync(SPLASH, { recursive: true });

const svg = (size, maskable) => {
  const s = maskable ? 0.72 : 0.88; // maskable: content inside safe zone
  const c = size / 2, r = size * 0.30 * s, w = size * 0.105 * s;
  const rr = size * 0.22 * (maskable ? 1 : 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="42%" r="72%"><stop offset="0" stop-color="#16235a"/><stop offset="0.55" stop-color="#080d22"/><stop offset="1" stop-color="#04060d"/></radialGradient>
    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff3d81"/><stop offset="0.5" stop-color="#ff7a3d"/><stop offset="1" stop-color="#ffd23f"/></linearGradient>
    <radialGradient id="core" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff"/><stop offset="0.35" stop-color="#ff7aa8"/><stop offset="1" stop-color="#ff3d81"/></radialGradient>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${size * 0.022}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect width="${size}" height="${size}" rx="${maskable ? 0 : rr}" fill="url(#bg)"/>
  <g filter="url(#glow)">
    <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="url(#ring)" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * r * 0.72).toFixed(2)} ${(2 * Math.PI * r * 0.28).toFixed(2)}" transform="rotate(-112 ${c} ${c})"/>
    <circle cx="${c}" cy="${c}" r="${size * 0.085 * s}" fill="url(#core)"/>
  </g>
  <circle cx="${c}" cy="${c}" r="${size * 0.075 * s}" fill="#fff" opacity="0.92"/>
</svg>`;
};

const splashHtml = (w, h, iconPng) => `<!doctype html><html><body style="margin:0;width:${w}px;height:${h}px;background:radial-gradient(circle at 50% 44%, #101a45 0%, #060a18 58%, #04060d 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Segoe UI',system-ui,sans-serif;color:#eef2ff">
  <img src="${iconPng}" style="width:${Math.round(Math.min(w, h) * 0.30)}px;height:${Math.round(Math.min(w, h) * 0.30)}px">
  <div style="margin-top:26px;font-size:${Math.round(w * 0.052)}px;font-weight:900;letter-spacing:.04em">RING<span style="background:linear-gradient(90deg,#ff3d81,#ffd23f);-webkit-background-clip:text;color:transparent">FLUCHT</span></div>
  <div style="margin-top:10px;font-size:${Math.round(w * 0.022)}px;opacity:.65">Ein Tippen. Zwei Seiten. Kein Ende.</div>
</body></html>`;

const browser = await chromium.launch({ executablePath: findChrome(), headless: true });

async function shootSvg(size, file) {
  const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><body style="margin:0;background:transparent">${svg(size, file.includes('maskable'))}</body></html>`);
  await page.screenshot({ path: file, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
  console.log('icon', path.relative(ROOT, file));
}

await shootSvg(192, path.join(ICONS, 'icon-192.png'));
await shootSvg(512, path.join(ICONS, 'icon-512.png'));
await shootSvg(512, path.join(ICONS, 'maskable-512.png'));
await shootSvg(1024, path.join(ICONS, 'icon-1024.png'));
await shootSvg(180, path.join(ICONS, 'apple-touch-icon.png'));
await shootSvg(32, path.join(ICONS, 'favicon-32.png'));

const iconData = 'data:image/svg+xml;base64,' + Buffer.from(svg(512, false)).toString('base64');
const SPLASHES = [[1170, 2532, 'splash-1170x2532.png'], [1290, 2796, 'splash-1290x2796.png'], [1536, 2048, 'splash-1536x2048.png'], [2048, 2732, 'splash-2048x2732.png']];
for (const [w, h, name] of SPLASHES) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(splashHtml(w, h, iconData));
  await page.screenshot({ path: path.join(SPLASH, name) });
  await page.close();
  console.log('splash', name);
}
await browser.close();
