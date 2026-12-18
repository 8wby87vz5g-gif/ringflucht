// Builds the static site folder for the custom domain (Cloudflare Worker static assets).
// Run: node tools/build-site.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SITE = path.join(ROOT, 'site');
fs.rmSync(SITE, { recursive: true, force: true });
fs.mkdirSync(path.join(SITE, 'marketing'), { recursive: true });

for (const f of ['index.html', 'impressum.html', 'datenschutz.html']) {
  fs.copyFileSync(path.join(ROOT, f), path.join(SITE, f));
}
for (const f of ['og.jpg', 'cover-itch.png']) {
  const src = path.join(ROOT, 'marketing', f);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(SITE, 'marketing', f));
}
// manifest screenshots + PWA files
fs.mkdirSync(path.join(SITE, 'marketing', 'screenshots'), { recursive: true });
for (const f of ['01-menu-desktop.png', '05-menu-mobile.png', '06-gameplay-mobile.png']) {
  fs.copyFileSync(path.join(ROOT, 'marketing', 'screenshots', f), path.join(SITE, 'marketing', 'screenshots', f));
}
const buildStamp = String(Date.now());
fs.copyFileSync(path.join(ROOT, 'pwa', 'manifest.webmanifest'), path.join(SITE, 'manifest.webmanifest'));
fs.writeFileSync(path.join(SITE, 'sw.js'), fs.readFileSync(path.join(ROOT, 'pwa', 'sw.js'), 'utf8').replaceAll('__BUILD__', buildStamp));
fs.cpSync(path.join(ROOT, 'pwa', 'icons'), path.join(SITE, 'icons'), { recursive: true });
fs.cpSync(path.join(ROOT, 'pwa', 'splash'), path.join(SITE, 'splash'), { recursive: true });
// Support page (static HTML, linked from stores and the app footer)
if (fs.existsSync(path.join(ROOT, 'support.html'))) fs.copyFileSync(path.join(ROOT, 'support.html'), path.join(SITE, 'support.html'));
// Android APK download (stable URL for QR codes): https://ringflucht.muray-d.de/downloads/ringflucht.apk
const apkSrc = path.join(ROOT, 'dist', 'ringflucht-5.0.0-release.apk');
if (fs.existsSync(apkSrc)) {
  fs.mkdirSync(path.join(SITE, 'downloads'), { recursive: true });
  fs.copyFileSync(apkSrc, path.join(SITE, 'downloads', 'ringflucht.apk'));
}

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(SITE, 'sitemap.xml'),
`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://ringflucht.muray-d.de/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://ringflucht.muray-d.de/impressum.html</loc><priority>0.2</priority></url>
  <url><loc>https://ringflucht.muray-d.de/datenschutz.html</loc><priority>0.2</priority></url>
</urlset>
`);
fs.writeFileSync(path.join(SITE, 'robots.txt'),
`User-agent: *
Allow: /

Sitemap: https://ringflucht.muray-d.de/sitemap.xml
`);
fs.writeFileSync(path.join(SITE, '_headers'),
`/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()
  X-Frame-Options: SAMEORIGIN
/index.html
  Cache-Control: public, max-age=300
/sw.js
  Cache-Control: no-cache
  Service-Worker-Allowed: /
/manifest.webmanifest
  Content-Type: application/manifest+json
  Cache-Control: public, max-age=300
/icons/*
  Cache-Control: public, max-age=604800
/splash/*
  Cache-Control: public, max-age=604800
/downloads/ringflucht.apk
  Content-Type: application/vnd.android.package-archive
  Content-Disposition: attachment; filename="ringflucht-5.0.0.apk"
  Cache-Control: public, max-age=300
`);
console.log('site built:', fs.readdirSync(SITE).join(', '));
