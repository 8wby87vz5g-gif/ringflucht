// Deterministic re-simulation of a daily/weekly run.
// The server rebuilds the exact same ring sequence from the mode + period seed and replays the
// player's input timeline (left/right/none). The score that counts is the survival time the server
// computes itself. A forged time cannot pass: without matching inputs the simulated player dies on
// the first ring.

const STEP = 1 / 120;
const MAX_T = 14400;
const MAX_EVENTS = 20000;
const PR = 0.70, PTOL = 0.05, PHALF = 0.085, PSPEED = 4.2;

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const wrap = a => a - Math.round(a / (Math.PI * 2)) * Math.PI * 2;
const mod = (a, m) => ((a % m) + m) % m;
const round1 = v => Math.round(v * 10) / 10;

export function seedFor(mode, day) {
  return mode === 'weekly' ? 'ringflucht|weekly|' + day : 'ringflucht|daily|' + day;
}

export function validEvents(ev) {
  if (!Array.isArray(ev) || ev.length > MAX_EVENTS) return false;
  let lastT = -1;
  for (const e of ev) {
    if (!Array.isArray(e) || e.length !== 2) return false;
    const t = e[0], d = e[1];
    if (typeof t !== 'number' || !Number.isFinite(t) || t < 0 || t > MAX_T || t < lastT) return false;
    if (d !== -1 && d !== 0 && d !== 1) return false;
    lastT = t;
  }
  return true;
}

export function simulateRun(mode, day, events) {
  if (mode !== 'daily' && mode !== 'weekly') return { ok: false, error: 'mode' };
  if (!validEvents(events)) return { ok: false, error: 'events' };
  const rnd = mulberry32(hash(seedFor(mode, day)));
  let t = 0, pAng = -Math.PI / 2, spawnT = 0.8, prevGc = -Math.PI / 2, wallCount = 0, walls = [];
  let d = 0, ei = 0;
  const bandOut = PR + PTOL, bandIn = PR - PTOL;

  function spawnWall() {
    // Must match spawnWall() in index.html exactly.
    const diff = Math.min(1, t / 60);
    const deep = Math.min(1, Math.max(0, (t - 60) / 7140));
    const speed = 0.38 + 0.44 * diff + 0.30 * deep;
    const thick = 0.17;
    const gapHalf = 0.52 - 0.24 * diff - 0.10 * deep;
    const maxDelta = 1.10 + 0.50 * deep;
    let gc = prevGc + (rnd() * 2 - 1) * maxDelta;
    gc = -Math.PI / 2 + mod(gc + Math.PI / 2, Math.PI * 2);
    const dir = wallCount % 2 === 0 ? 1 : -1;
    const rotSpeed = (wallCount < 3 || rnd() < 0.35) ? 0 : dir * (0.18 + 0.45 * diff + 0.30 * deep);
    walls.push({ r: 1.55, thick, gapHalf, gc, rot: 0, rotSpeed, speed });
    prevGc = gc; wallCount++;
  }

  // Input events apply at the first step whose time has reached the event time.
  while (t < MAX_T) {
    while (ei < events.length && Math.round(events[ei][0] * 1000000) <= Math.round(t * 1000000)) { d = events[ei][1]; ei++; }
    t = Math.round((t + STEP) * 1000000) / 1000000;
    pAng += d * PSPEED * STEP;
    spawnT -= STEP;
    if (spawnT <= 0) { spawnWall(); spawnT += 0.80 / walls[walls.length - 1].speed; }
    for (let i = 0; i < walls.length; i++) {
      const w = walls[i];
      w.rot += w.rotSpeed * STEP;
      w.r -= w.speed * STEP;
      const rOut = w.r + w.thick;
      if (w.r < bandOut && rOut > bandIn) {
        const margin = w.gapHalf - PHALF - Math.abs(wrap(pAng - (w.gc + w.rot)));
        if (margin < 0) return { ok: true, time: round1(t), walls: wallCount };
      }
    }
    // Drop walls that are already fully inside the core (same threshold as the client fade-out).
    if (walls.length) walls = walls.filter(w => w.r + w.thick > 0.26);
  }
  return { ok: true, time: MAX_T, walls: wallCount };
}
