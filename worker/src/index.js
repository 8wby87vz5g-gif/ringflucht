// RINGFLUCHT leaderboard API – Cloudflare Worker + D1.
// GET  /api/board?date=YYYY-MM-DD        -> top scores of that daily run
// GET  /api/board?week=YYYY-Www          -> top scores of that weekly run
// POST /api/session {day, mode}          -> opens a single-use game session (must be called when the run starts)
// POST /api/score {sid, day, name, time} -> stores a score for a valid, unused session
//
// Anti-cheat model:
//  - A run only counts when it was started through /api/session. The session stores the server start time.
//  - A score is accepted only if it is not longer than the real time elapsed since the session started (+1 s tolerance).
//  - Every session can be used once (atomic update), so scores cannot be replayed or duplicated.
//  - Sessions are bound to the hashed IP; scores are rate limited per IP.
//  - Names are cleaned and checked against a blocklist; links are rejected.
//  - Rejected requests are counted in the abuse table (only a salted IP hash is stored).

const MAX_NAME = 16;
const MIN_TIME = 0.1;
const MAX_TIME = 600;
const TOP_N = 20;
const MIN_GAP_MS = 10000;
const MAX_PER_IP_PER_DAY = 80;
const MIN_SESSION_GAP_MS = 1500;
const MAX_SESSIONS_PER_IP_PER_DAY = 400;
const SESSION_MAX_AGE_MS = 3 * 3600 * 1000;
const ELAPSED_TOLERANCE_MS = 1000;

const BLOCKLIST = [
  'hitler', 'nazi', 'nigger', 'nigga', 'faggot', 'fick', 'fuck', 'scheisse', 'scheiße',
  'arschloch', 'hurensohn', 'wichser', 'porno', 'porn', 'rape', 'bitch', 'cunt',
  'asshole', 'whore', 'slut', 'bastard', 'missgeburt', 'verpiss', 'schwuchtel', 'spast'
];

function originAllowed(o) {
  if (!o) return false;
  if (o === 'https://8wby87vz5g-gif.github.io') return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;
  if (o === 'https://ringflucht.muray-d.de') return true;
  // Game portals that embed the game in an iframe.
  return /^https:\/\/([a-z0-9-]+\.)?(itch\.io|itch\.zone|crazygames\.com|poki\.com|poki\.io|gamedistribution\.com|gamepix\.com|y8\.com|y8\.zone|muray-d\.de)$/.test(o);
}

function corsHeaders(o) {
  const h = {
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
  if (originAllowed(o)) h['Access-Control-Allow-Origin'] = o;
  return h;
}

function json(data, status, o) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...corsHeaders(o)
    }
  });
}

// Daily runs use a local date (YYYY-MM-DD), weekly runs an ISO week (YYYY-Www).
// Accept +-1 period around UTC now so all time zones work.
function isoWeek(d) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - dow);
  const y = x.getUTCFullYear();
  const week = Math.ceil(((x - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return y + '-W' + String(week).padStart(2, '0');
}
function periodOk(mode, day) {
  if (mode === 'daily') {
    if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
    const t = Date.parse(day + 'T00:00:00Z');
    if (!Number.isFinite(t)) return false;
    const now = new Date();
    const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    return Math.abs(t - today) <= 86400000;
  }
  if (mode === 'weekly') {
    if (typeof day !== 'string' || !/^\d{4}-W\d{2}$/.test(day)) return false;
        const now = new Date();
    const cur = isoWeek(now);
    const prev = isoWeek(new Date(now.getTime() - 7 * 86400000));
    const next = isoWeek(new Date(now.getTime() + 7 * 86400000));
    return day === cur || day === prev || day === next;
  }
  return false;
}

const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '$': 's', '@': 'a', '!': 'i' };
function cleanName(raw) {
  if (typeof raw !== 'string') return { name: 'Spieler' };
  let s = raw
    .normalize('NFKC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (/https?:\/\/|www\.|\.(com|de|net|org|io|ru|xyz)\b/i.test(s)) return { error: 'name' };
  s = s.replace(/[^\p{L}\p{N} _.\-]/gu, '').slice(0, MAX_NAME).trim();
  if (!s) return { name: 'Spieler' };
  const probe = s.toLowerCase().replace(/[013457$@!]/g, c => LEET[c] || c).replace(/[^a-z]/g, '');
  if (probe && BLOCKLIST.some(w => probe.includes(w))) return { error: 'name' };
  return { name: s };
}

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

async function board(env, mode, day) {
  const top = await env.DB
    .prepare('SELECT name, MIN(time) AS time FROM scores WHERE mode = ?1 AND day = ?2 GROUP BY name COLLATE NOCASE ORDER BY time ASC LIMIT ?3')
    .bind(mode, day, TOP_N)
    .all();
  const tot = await env.DB
    .prepare('SELECT COUNT(DISTINCT name COLLATE NOCASE) AS total FROM scores WHERE mode = ?1 AND day = ?2')
    .bind(mode, day)
    .first();
  return {
    top: ((top && top.results) || []).map(r => ({ name: r.name, time: Math.round(r.time * 10) / 10 })),
    total: (tot && tot.total) || 0
  };
}

async function logAbuse(env, ipHash, reason, now) {
  try {
    await env.DB.prepare('INSERT INTO abuse (ts, ip_hash, reason) VALUES (?1, ?2, ?3)').bind(now, ipHash, reason).run();
  } catch (_) {}
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const o = request.headers.get('Origin');

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(o) });
    if (o && !originAllowed(o)) return json({ error: 'origin' }, 403, o);

    try {
      if (request.method === 'GET' && url.pathname === '/api/board') {
        let mode = 'daily', day = url.searchParams.get('date') || new Date().toISOString().slice(0, 10);
        if (url.searchParams.get('week')) { mode = 'weekly'; day = url.searchParams.get('week'); }
        if (mode === 'daily' && !/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ error: 'date' }, 400, o);
        if (mode === 'weekly' && !/^\d{4}-W\d{2}$/.test(day)) return json({ error: 'week' }, 400, o);
        const b = await board(env, mode, day);
        return json({ day, week: mode === 'weekly' ? day : undefined, mode, top: b.top, total: b.total }, 200, o);
      }

      if (request.method === 'POST' && url.pathname === '/api/session') {
        let body;
        try { body = await request.json(); } catch (_) { return json({ error: 'json' }, 400, o); }
        if (!body || typeof body !== 'object') return json({ error: 'body' }, 400, o);
        const mode = body.mode === 'weekly' ? 'weekly' : 'daily';
        const day = body.day;
        const now = Date.now();
        const ipHash = await sha('ringflucht|' + (request.headers.get('CF-Connecting-IP') || 'unknown'));
        if (!periodOk(mode, day)) { await logAbuse(env, ipHash, 'session-period', now); return json({ error: 'day' }, 400, o); }

        const last = await env.DB.prepare('SELECT start_ts FROM sessions WHERE ip_hash = ?1 ORDER BY start_ts DESC LIMIT 1').bind(ipHash).first();
        if (last && now - last.start_ts < MIN_SESSION_GAP_MS) return json({ error: 'rate', retry: 1 }, 429, o);
        const cnt = await env.DB.prepare('SELECT COUNT(*) AS c FROM sessions WHERE ip_hash = ?1 AND start_ts > ?2').bind(ipHash, now - 86400000).first();
        if (cnt && cnt.c >= MAX_SESSIONS_PER_IP_PER_DAY) return json({ error: 'limit' }, 429, o);

        const sid = crypto.randomUUID();
        await env.DB.prepare('INSERT INTO sessions (id, mode, day, start_ts, used, ip_hash) VALUES (?1, ?2, ?3, ?4, 0, ?5)').bind(sid, mode, day, now, ipHash).run();
        // Occasional cleanup of old sessions and abuse rows.
        if (Math.random() < 0.05) {
          try {
            await env.DB.prepare('DELETE FROM sessions WHERE start_ts < ?1').bind(now - 2 * 86400000).run();
            await env.DB.prepare('DELETE FROM abuse WHERE ts < ?1').bind(now - 30 * 86400000).run();
          } catch (_) {}
        }
        return json({ ok: true, sid, mode, day, serverTime: now }, 201, o);
      }

      if (request.method === 'POST' && url.pathname === '/api/score') {
        let body;
        try { body = await request.json(); } catch (_) { return json({ error: 'json' }, 400, o); }
        if (!body || typeof body !== 'object') return json({ error: 'body' }, 400, o);

        const sid = typeof body.sid === 'string' ? body.sid : '';
        const day = body.day;
        const time = Number(body.time);
        const now = Date.now();
        const ipHash = await sha('ringflucht|' + (request.headers.get('CF-Connecting-IP') || 'unknown'));
        const reject = async (error, status) => { await logAbuse(env, ipHash, error, now); return json({ error }, status, o); };

        if (!sid || sid.length > 64) return reject('session', 400);
        const sess = await env.DB.prepare('SELECT mode, day, start_ts, used, ip_hash FROM sessions WHERE id = ?1').bind(sid).first();
        if (!sess || sess.ip_hash !== ipHash) return reject('session', 400);
        if (sess.used) return reject('used', 409);
        const mode = sess.mode === 'weekly' ? 'weekly' : 'daily';
        if (sess.day !== day) return reject('day', 400);
        if (!periodOk(mode, day)) return reject('period', 400);
        if (!Number.isFinite(time) || time < MIN_TIME || time > MAX_TIME) return reject('time', 400);
        const elapsed = now - sess.start_ts;
        const t = Math.round(time * 10) / 10;
        if (elapsed > SESSION_MAX_AGE_MS) return reject('expired', 400);
        if (t * 1000 > elapsed + ELAPSED_TOLERANCE_MS) return reject('implausible', 400);

        const cleaned = cleanName(body.name);
        if (cleaned.error) return reject('name', 400);
        const name = cleaned.name;

        const prev = await env.DB.prepare('SELECT ts FROM scores WHERE ip_hash = ?1 ORDER BY ts DESC LIMIT 1').bind(ipHash).first();
        if (prev && now - prev.ts < MIN_GAP_MS) {
          return json({ error: 'rate', retry: Math.ceil((MIN_GAP_MS - (now - prev.ts)) / 1000) }, 429, o);
        }
        const cnt = await env.DB.prepare('SELECT COUNT(*) AS c FROM scores WHERE ip_hash = ?1 AND ts > ?2').bind(ipHash, now - 86400000).first();
        if (cnt && cnt.c >= MAX_PER_IP_PER_DAY) return json({ error: 'limit' }, 429, o);

        // Single use: only the request that flips used 0 -> 1 may store a score.
        const upd = await env.DB.prepare('UPDATE sessions SET used = 1 WHERE id = ?1 AND used = 0').bind(sid).run();
        if (!upd || !upd.meta || upd.meta.changes !== 1) return reject('used', 409);

        await env.DB.prepare('INSERT INTO scores (day, name, time, ts, ip_hash, mode) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(day, name, t, now, ipHash, mode).run();

        const b = await board(env, mode, day);
        const better = await env.DB.prepare('SELECT COUNT(DISTINCT name COLLATE NOCASE) AS c FROM scores WHERE mode = ?1 AND day = ?2 AND time < ?3').bind(mode, day, t).first();
        const rank = Math.min(b.total, ((better && better.c) || 0) + 1);
        return json({ ok: true, day, mode, name, time: t, rank, total: b.total, top: b.top }, 201, o);
      }

      return json({ error: 'notfound' }, 404, o);
    } catch (err) {
      return json({ error: 'server' }, 500, o);
    }
  }
};
