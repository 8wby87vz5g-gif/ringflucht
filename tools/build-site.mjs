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
`);
console.log('site built:', fs.readdirSync(SITE).join(', '));
