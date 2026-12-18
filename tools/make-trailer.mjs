// Builds the 16:9 app trailer (1920x1080, ~25 s, DE + EN) from existing real gameplay clips.
// Usage: node tools/make-trailer.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const VID = path.join(ROOT, 'marketing', 'videos');
const OUT = VID;
const TMP = path.join(os.tmpdir(), 'rf-trailer');
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
const FONT = "C\\:/Windows/Fonts/arialbd.ttf";
const SEG = 5; // seconds per clip
const CLIPS = ['ringflucht-01-30-sekunden', 'ringflucht-04-rekord-schlagen', 'ringflucht-06-tageslauf', 'ringflucht-08-knapp', 'ringflucht-09-einhand'];
const CAPS = {
  de: ['Ein Tippen. Zwei Seiten. Kein Ende.', 'Die Ringe werden immer schneller.', 'Jeden Tag ein neuer Tageslauf.', 'Nur noch eine Runde!', 'Kostenlos spielen: ringflucht.muray-d.de'],
  en: ['One tap. Two sides. No end.', 'The rings get faster and faster.', 'A new daily run every day.', 'Just one more run!', 'Play free: ringflucht.muray-d.de']
};

function run(args, cwd) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { cwd, encoding: 'utf8' });
  if (r.status !== 0) { console.error('FFMPEG FAIL:', (r.stderr || '').slice(0, 800)); process.exit(1); }
}

for (const lang of ['de', 'en']) {
  const files = CLIPS.map(c => path.join(VID, `${c}-${lang}.mp4`));
  for (const f of files) if (!fs.existsSync(f)) { console.error('missing', f); process.exit(1); }
  CAPS[lang].forEach((t, i) => fs.writeFileSync(path.join(TMP, `cap-${lang}-${i}.txt`), t, 'utf8'));
  const inputs = [];
  const fc = [];
  files.forEach((f, i) => {
    inputs.push('-i', f);
    const start = 2;
    // foreground: 9:16 scaled to height 1080, centered; background: blurred fill
    fc.push(`[${i}:v]trim=start=${start}:duration=${SEG},setpts=PTS-STARTPTS,fps=30,split=2[fg${i}][bg${i}]`);
    fc.push(`[bg${i}]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,boxblur=24:4,eq=brightness=-0.28:saturation=1.25[bgb${i}]`);
    fc.push(`[fg${i}]scale=-2:1080:flags=lanczos[fgs${i}]`);
    fc.push(`[bgb${i}][fgs${i}]overlay=(W-w)/2:0[v${i}]`);
    fc.push(`[${i}:a]atrim=start=${start}:duration=${SEG},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=0.3,afade=t=out:st=${SEG - 0.4}:d=0.4[a${i}]`);
  });
  fc.push(`[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[vc]`);
  fc.push(`[a0][a1][a2][a3][a4]concat=n=5:v=0:a=1,volume=0.85[ac]`);

  const overlays = [
    `drawtext=fontfile='${FONT}':text='RINGFLUCHT':fontsize=92:fontcolor=white:borderw=8:bordercolor=black@0.9:x=90:y=70`,
    `drawtext=fontfile='${FONT}':text='MURAY GAMES':fontsize=34:fontcolor=0x22d3ee:borderw=5:bordercolor=black@0.9:x=98:y=178`
  ];
  CAPS[lang].forEach((t, i) => {
    const a = i * SEG + 0.15, b = (i + 1) * SEG - 0.15;
    const last = i === 4;
    overlays.push(`drawtext=fontfile='${FONT}':textfile=cap-${lang}-${i}.txt:fontsize=${last ? 58 : 50}:fontcolor=${last ? '0xffd23f' : 'white'}:borderw=6:bordercolor=black@0.92:x=90:y=${last ? 900 : 860}:enable='between(t,${a},${b})':line_spacing=8`);
  });
  // end card dark band + play hint
  overlays.push(`drawbox=x=0:y=0:w=1920:h=1080:color=black@0.0:t=fill:enable='between(t,20,25)'`);
  fc.push(`[vc]${overlays.join(',')}[vout]`);
  fc.push(`[ac]afade=t=out:st=${SEG * 5 - 1.2}:d=1.2[aout]`);

  const out = path.join(OUT, `trailer-ringflucht-${lang}.mp4`);
  run([...inputs, '-filter_complex', fc.join(';'), '-map', '[vout]', '-map', '[aout]',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '30',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '44100', '-t', String(SEG * 5), '-movflags', '+faststart', out], TMP);
  console.log('trailer', path.basename(out), fs.statSync(out).size, 'bytes');
}
fs.rmSync(TMP, { recursive: true, force: true });
