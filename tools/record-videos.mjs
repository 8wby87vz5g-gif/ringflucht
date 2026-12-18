// Produces real gameplay short videos (1080x1920, 15-30 s, DE + EN) for TikTok / Reels / Shorts.
// Usage:
//   node tools/record-videos.mjs capture [ids]   -> records raw gameplay with Playwright (WebM)
//   node tools/record-videos.mjs encode [ids]    -> ffmpeg: zooms, cuts, captions, hooks, URL, music/SFX -> MP4
//   node tools/record-videos.mjs all [ids]
import { chromium } from 'playwright-core';
import { findChrome } from '../scripts/session-check.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const RAW = path.join(ROOT, 'marketing', 'videos', 'raw');
const OUT = path.join(ROOT, 'marketing', 'videos');
const TMP = path.join(os.tmpdir(), 'rf-video-tmp');
const FFMPEG = 'ffmpeg', FFPROBE = 'ffprobe';
const URL = 'https://ringflucht.muray-d.de/';
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- Bot: same physics as the game, greedy steering into the gaps ----------
const STEP = 1 / 120, PR = 0.70, PTOL = 0.05, PHALF = 0.085, PSPEED = 4.2;
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const wrap = a => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
const mod = (a, m) => ((a % m) + m) % m;
function dateStr(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function isoWeek(d = new Date()) { const x = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dow = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - dow); const y = x.getUTCFullYear(); const week = Math.ceil(((x - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7); return y + '-W' + String(week).padStart(2, '0'); }

function makeEvents(mode, targetT, offsetFrac) {
  const seed = mode === 'weekly' ? 'ringflucht|weekly|' + isoWeek() : 'ringflucht|daily|' + dateStr();
  const rnd = mulberry32(hash(seed));
  let t = 0, pAng = -Math.PI / 2, spawnT = 0.8, prevGc = -Math.PI / 2, wallCount = 0, walls = [];
  let d = 0; const events = [];
  const bandOut = PR + PTOL, bandIn = PR - PTOL;
  function spawnWall() {
    const diff = Math.min(1, t / 50); const speed = 0.38 + 0.44 * diff; const thick = 0.17; const gapHalf = 0.52 - 0.24 * diff; const maxDelta = 1.10;
    let gc = prevGc + (rnd() * 2 - 1) * maxDelta; gc = -Math.PI / 2 + mod(gc + Math.PI / 2, Math.PI * 2);
    const dir = wallCount % 2 === 0 ? 1 : -1;
    const rotSpeed = (wallCount < 3 || rnd() < 0.35) ? 0 : dir * (0.18 + 0.45 * diff);
    walls.push({ r: 1.55, thick, gapHalf, gc, rot: 0, rotSpeed, speed });
    prevGc = gc; wallCount++;
  }
  while (t < targetT) {
    // pick the nearest ring that has not reached the player band yet
    let next = null;
    for (const w of walls) { if (w.r + w.thick > bandIn) { if (!next || w.r < next.r) next = w; } }
    let want = 0;
    if (next) {
      const room = Math.max(0.1, next.gapHalf - PHALF - 0.05);
      const target = next.gc + next.rot + offsetFrac * room;
      const diff = wrap(target - pAng);
      want = Math.abs(diff) > 0.04 ? Math.sign(diff) : 0;
    }
    if (want !== d) { events.push([Math.round(t * 1000) / 1000, want]); d = want; }
    t = Math.round((t + STEP) * 1000000) / 1000000;
    pAng += d * PSPEED * STEP;
    spawnT -= STEP;
    if (spawnT <= 0) { spawnWall(); spawnT += 0.80 / walls[walls.length - 1].speed; }
    for (const w of walls) {
      w.rot += w.rotSpeed * STEP; w.r -= w.speed * STEP;
      const rOut = w.r + w.thick;
      if (w.r < bandOut && rOut > bandIn) {
        const margin = w.gapHalf - PHALF - Math.abs(wrap(pAng - (w.gc + w.rot)));
        if (margin < 0) return null;
      }
    }
    walls = walls.filter(w => w.r + w.thick > 0.26);
  }
  events.push([Math.round(t * 1000) / 1000, 0]);
  return events;
}

// ---------- Clips ----------
const FIVE_HOOKS = [
  { de: 'Schaffst du 30 Sekunden?', en: 'Can you survive 30 seconds?' },
  { de: 'Dieses Spiel testet deine Reflexe.', en: 'This game tests your reflexes.' },
  { de: 'Nur noch eine Runde!', en: 'Just one more run!' },
  { de: 'Kannst du meinen Rekord schlagen?', en: 'Can you beat my record?' },
  { de: 'Wie schnell reagierst du wirklich?', en: 'How fast are you really?' }
];
const CLIPS = [
  { id: '01', slug: '30-sekunden', mode: 'daily', skin: 'neon', target: 20, offset: 0.0, hook: 0,
    subs: { de: ['Ein Tippen.', 'Zwei Seiten.', 'Triff die Lücke!'], en: ['One tap.', 'Two sides.', 'Hit the gap!'] },
    chal: { de: 'Mein Rekord: 27,4 s – schaffst du mehr?', en: 'My record: 27.4 s – can you beat it?' } },
  { id: '02', slug: 'reflexe', mode: 'weekly', skin: 'gold', target: 18, offset: 0.55, hook: 1,
    subs: { de: ['Links oder rechts tippen.', 'Die Ringe werden schneller.', 'Bleib ruhig!'], en: ['Tap left or right.', 'The rings get faster.', 'Stay calm!'] },
    chal: { de: 'Schaffst du 20 Sekunden?', en: 'Can you last 20 seconds?' } },
  { id: '03', slug: 'noch-eine-runde', mode: 'daily', skin: 'ice', target: 15, offset: -0.5, hook: 2,
    subs: { de: ['Eine Runde dauert Sekunden.', 'Kein Download.', 'Nur noch eine Runde!'], en: ['A run takes seconds.', 'No download.', 'Just one more run!'] },
    chal: { de: 'Tageslauf: Alle spielen dieselben Ringe.', en: 'Daily run: everyone plays the same rings.' } },
  { id: '04', slug: 'rekord-schlagen', mode: 'weekly', skin: 'toxic', target: 22, offset: 0.2, hook: 3,
    subs: { de: ['Mein Rekord steht.', 'Schlägst du ihn?', 'Zeig deine Zeit!'], en: ['My record is set.', 'Can you beat it?', 'Show your time!'] },
    chal: { de: 'Rekord: 27,4 s', en: 'Record: 27.4 s' } },
  { id: '05', slug: 'reaktion', mode: 'daily', skin: 'magma', target: 16, offset: -0.7, hook: 4,
    subs: { de: ['0,1 Sekunden entscheiden.', 'Knapp vorbei zählt nicht.', 'Reagiere schneller!'], en: ['0.1 seconds decide.', 'Close does not count.', 'React faster!'] },
    chal: { de: 'Wie lange hältst du durch?', en: 'How long can you last?' } },
  { id: '06', slug: 'tageslauf', mode: 'daily', skin: 'neon', target: 24, offset: 0.35, hook: 0,
    subs: { de: ['Jeden Tag ein neuer Lauf.', 'Alle spielen dieselben Ringe.', 'Platz 1 wartet.'], en: ['A new run every day.', 'Everyone plays the same rings.', 'Rank 1 is waiting.'] },
    chal: { de: 'Heute: Tages-Bestenliste', en: 'Today: daily leaderboard' } },
  { id: '07', slug: 'wochenlauf', mode: 'weekly', skin: 'ice', target: 19, offset: -0.25, hook: 3,
    subs: { de: ['Sieben Tage für die Bestzeit.', 'Wochenlauf ist offen.', 'Jede Zehntelsekunde zählt.'], en: ['Seven days for the best time.', 'Weekly run is open.', 'Every tenth counts.'] },
    chal: { de: 'Wochen-Bestenliste', en: 'Weekly leaderboard' } },
  { id: '08', slug: 'knapp', mode: 'daily', skin: 'gold', target: 17, offset: 0.8, hook: 1,
    subs: { de: ['KNAPP!', 'Die Lücke ist immer da.', 'Du musst nur rechtzeitig drehen.'], en: ['CLOSE!', 'The gap is always there.', 'You just have to turn in time.'] },
    chal: { de: 'Schaffst du 15 Sekunden?', en: 'Can you do 15 seconds?' } },
  { id: '09', slug: 'einhand', mode: 'weekly', skin: 'magma', target: 23, offset: 0.45, hook: 4,
    subs: { de: ['Mit einem Daumen spielbar.', 'Handy hochkant.', 'Sofort im Browser.'], en: ['One thumb is enough.', 'Phone in portrait.', 'Instant in your browser.'] },
    chal: { de: 'Kostenlos im Browser', en: 'Free in your browser' } },
  { id: '10', slug: 'letzter-versuch', mode: 'daily', skin: 'toxic', target: 21, offset: -0.4, hook: 2,
    subs: { de: ['Ein Fehler und vorbei.', 'Bleib ruhig.', 'Nur noch eine Runde!'], en: ['One mistake ends it.', 'Stay calm.', 'Just one more run!'] },
    chal: { de: 'Highscore: 27,4 s – schlag mich!', en: 'Highscore: 27.4 s – beat me!' } }
];
const argIds = (process.argv[3] || '').split(',').filter(Boolean);
const clips = CLIPS.filter(c => !argIds.length || argIds.includes(c.id));

// ---------- Capture ----------
async function capture() {
  fs.mkdirSync(RAW, { recursive: true });
  const browser = await chromium.launch({ executablePath: findChrome(), headless: true });
  for (const c of clips) {
    const events = makeEvents(c.mode, c.target, c.offset);
    if (!events) { console.log('bot failed for', c.id); continue; }
    const context = await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1, recordVideo: { dir: TMP, size: { width: 540, height: 960 } } });
    const page = await context.newPage();
    await page.addInitScript((skin) => {
      const set = (k, v) => localStorage.setItem('ringflucht.v1.' + k, v);
      const d = new Date(); const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      set('name', 'RINGFAN'); set('best', '27.4'); set('dailyBest', '23.8'); set('dailyDate', ds); set('streak', '4'); set('lastDaily', ds);
      set('tutorialDone', '1'); set('visited', '1'); set('mute', '1'); set('skin', skin); set('lang', 'de');
    }, c.skin);
    await page.route('**/api/**', route => {
      const u = route.request().url();
      if (u.includes('/api/board')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ top: [], total: 0 }) });
      if (u.includes('/api/session')) return route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, sid: 'rec', mode: c.mode, day: 'x' }) });
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });
    await page.goto(URL, { waitUntil: 'load' });
    await sleep(900);
    await page.click(c.mode === 'weekly' ? '#btnWeekly' : '#btnDaily');
    const t0 = Date.now();
    const held = new Set();
    for (const [tEvent, dir] of events) {
      const wait = t0 + tEvent * 1000 - Date.now();
      if (wait > 0) await sleep(wait);
      const key = dir === 1 ? 'ArrowRight' : dir === -1 ? 'ArrowLeft' : null;
      if (dir === 0) { for (const k of [...held]) { await page.keyboard.up(k); held.delete(k); } }
      else if (key && !held.has(key)) { if (held.size) { for (const k of [...held]) { await page.keyboard.up(k); held.delete(k); } } await page.keyboard.down(key); held.add(key); }
    }
    await sleep(350);
    const video = page.video();
    await context.close();
    const src = await video.path();
    const dest = path.join(RAW, c.id + '.webm');
    fs.copyFileSync(src, dest);
    try { fs.rmSync(src); } catch (_) {}
    console.log('captured', c.id, fs.statSync(dest).size, 'bytes');
  }
  await browser.close();
}

// ---------- Encode ----------
function dur(file) {
  const out = execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file]).toString().trim();
  return parseFloat(out);
}
function writeText(name, text) { const f = path.join(TMP, name); fs.writeFileSync(f, text, 'utf8'); return name; }
const FONT = "C\\:/Windows/Fonts/arialbd.ttf";
function dt(file, size, color, y, enable, extra = '') {
  return `drawtext=fontfile='${FONT}':textfile=${file}:fontsize=${size}:fontcolor=${color}:borderw=6:bordercolor=black@0.92:x=(w-text_w)/2:y=${y}:enable='${enable}':line_spacing=6${extra}`;
}
function encodeOne(c, lang, D) {
  const w = path.join(TMP, c.id + '-' + lang);
  fs.rmSync(w, { recursive: true, force: true }); fs.mkdirSync(w, { recursive: true });
  const hook = c.hook != null ? FIVE_HOOKS[c.hook][lang] : c.hook[lang];
  writeText(c.id + '-' + lang + '-hook.txt', wrapText(hook, 16));
  const subs = c.subs[lang];
  const chal = c.chal[lang];
  writeText(c.id + '-' + lang + '-chal.txt', wrapText(chal, 22));
  writeText(c.id + '-' + lang + '-url.txt', 'ringflucht.muray-d.de');
  writeText(c.id + '-' + lang + '-brand.txt', 'RINGFLUCHT');
  const hookEnd = 2.4;
  const body = Math.max(1, D - hookEnd);
  const seg = body / subs.length;
  const filters = [];
  // dynamic cuts: hook zoom 1.12x, mid 1.0x, end zoom 1.05x + white flash at cuts
  filters.push(`[0:v]fps=30,split=3[a][b][c]`);
  filters.push(`[a]trim=0:${hookEnd},setpts=PTS-STARTPTS,scale=1210:2150:flags=lanczos,crop=1080:1920,setsar=1[a1]`);
  filters.push(`[b]trim=${hookEnd}:${(hookEnd + body * 0.65).toFixed(3)},setpts=PTS-STARTPTS,scale=1080:1920:flags=lanczos,setsar=1[b1]`);
  filters.push(`[c]trim=${(hookEnd + body * 0.65).toFixed(3)}:${D.toFixed(3)},setpts=PTS-STARTPTS,scale=1134:2016:flags=lanczos,crop=1080:1920,setsar=1[c1]`);
  filters.push(`[a1][b1][c1]concat=n=3:v=1:a=0,fps=30[v]`);
  const fade = `afade=t=in:st=0:d=0.25,afade=t=out:st=${Math.max(0, D - 0.9).toFixed(2)}:d=0.9`;
  const overlays = [
    `drawbox=x=0:y=0:w=1080:h=1920:color=white@0.35:t=fill:enable='between(t,${hookEnd},${(hookEnd + 0.07).toFixed(2)})+between(t,${(hookEnd + body * 0.65).toFixed(2)},${(hookEnd + body * 0.65 + 0.07).toFixed(2)})'`,
    dt(c.id + '-' + lang + '-brand.txt', 44, '0xffd23f', 1694, 'gte(t,0)', ':box=1:boxcolor=black@0.55:boxborderw=14'),
    dt(c.id + '-' + lang + '-hook.txt', 88, 'white', 1040, `lt(t,${hookEnd})`, ':box=1:boxcolor=black@0.62:boxborderw=26'),
    dt(c.id + '-' + lang + '-url.txt', 62, '0xffd23f', 1782, 'gte(t,0)', ':box=1:boxcolor=black@0.72:boxborderw=20')
  ];
  subs.forEach((s, i) => {
    const a = hookEnd + seg * i, b = hookEnd + seg * (i + 1);
    const f = writeText(`${c.id}-${lang}-sub${i}.txt`, wrapText(s, 20));
    overlays.push(dt(f, 62, 'white', 1490, `between(t,${a.toFixed(2)},${b.toFixed(2)})`, ':box=1:boxcolor=black@0.62:boxborderw=20'));
  });
  overlays.push(dt(c.id + '-' + lang + '-chal.txt', 50, '0xffd23f', 790, `gte(t,${hookEnd + 0.15})*lt(t,${(D - 0.6).toFixed(2)})`, ':box=1:boxcolor=black@0.55:boxborderw=18'));
  filters.push(`[v]${overlays.join(',')}[vout]`);
  const bed = "aevalsrc='0.16*sin(2*PI*55*t)*(0.55+0.45*sin(2*PI*2*t))+0.05*sin(2*PI*110*t)*(0.5+0.5*sin(2*PI*4*t))+0.10*sin(2*PI*500*t)*lt(t,2.4)*(t/2.4)+0.25*sin(2*PI*700*t)*between(t,2.4,2.9)*exp(-14*(t-2.4))+0.12*sin(2*PI*80*t)*exp(-18*mod(t,2))+0.07*sin(2*PI*880*t)*gte(t,2.4)*(0.5+0.5*sin(2*PI*2*t))':s=44100:d=" + D.toFixed(3);
  const raw = path.join(RAW, c.id + '.webm');
  const out = path.join(OUT, `ringflucht-${c.id}-${c.slug}-${lang}.mp4`);
  const fc = filters.join(';') + `;[1:a]${fade},volume=0.8[aout]`;
  const args = ['-y', '-i', raw, '-f', 'lavfi', '-i', bed, '-filter_complex', fc, '-map', '[vout]', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', '30', '-t', D.toFixed(2),
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-movflags', '+faststart', out];
  const dirTmp = w;
  // textfiles are written relative to TMP; run ffmpeg from TMP and reference texts by name
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', ...args], { cwd: TMP, encoding: 'utf8' });
  if (r.status !== 0) { console.log('FFMPEG FAIL', c.id, lang, (r.stderr || '').slice(0, 600)); return false; }
  console.log('video', path.basename(out), fs.statSync(out).size, 'bytes');
  return true;
}
function wrapText(s, width) {
  const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > width) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
  if (cur.trim()) lines.push(cur.trim());
  return lines.join('\n');
}
function encode() {
  fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  let ok = 0, bad = 0;
  for (const c of clips) {
    const raw = path.join(RAW, c.id + '.webm');
    if (!fs.existsSync(raw)) { console.log('missing raw', c.id); bad++; continue; }
    const D = Math.min(29.5, Math.floor((dur(raw) - 0.4) * 10) / 10);
    for (const lang of ['de', 'en']) { if (encodeOne(c, lang, D)) ok++; else bad++; }
  }
  console.log('ENCODE DONE ok=' + ok + ' bad=' + bad);
}

const mode = process.argv[2] || 'all';
if (mode === 'capture' || mode === 'all') await capture();
if (mode === 'encode' || mode === 'all') encode();
