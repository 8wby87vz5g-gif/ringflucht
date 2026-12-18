// RINGFLUCHT leaderboard API – Cloudflare Worker + D1.
// GET  /api/board?date=YYYY-MM-DD  -> top scores of that day (best time per player)
// POST /api/score {day, name, time} -> stores a daily-run score, returns rank + top list

const MAX_NAME = 16;
const MIN_TIME = 0.1;
const MAX_TIME = 600;
const TOP_N = 20;
const MIN_GAP_MS = 10000;
const MAX_PER_IP_PER_DAY = 80;

function originAllowed(o) {
  if (!o) return false;
  if (o === 'https://8wby87vz5g-gif.github.io') return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;
  // Game portals that embed the game in an iframe.
  return /^https:\/\/([a-z0-9-]+\.)?(itch\.io|itch\.zone|crazygames\.com|poki\.com|poki\.io)$/.test(o);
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

// The daily run uses the player's local date. Accept ±1 day around UTC today so all time zones work.
function dayOk(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const t = Date.parse(day + 'T00:00:00Z');
  if (!Number.isFinite(t)) return false;
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.abs(t - today) <= 86400000;
}

function cleanName(raw) {
  if (typeof raw !== 'string') return 'Spieler';
  const s = raw
    .normalize('NFKC')
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME)
    .trim();
  return s || 'Spieler';
}

async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}

async function board(env, day) {
  const top = await env.DB
    .prepare('SELECT name, MIN(time) AS time FROM scores WHERE day = ?1 GROUP BY name COLLATE NOCASE ORDER BY time ASC LIMIT ?2')
    .bind(day, TOP_N)
    .all();
  const tot = await env.DB
    .prepare('SELECT COUNT(DISTINCT name COLLATE NOCASE) AS total FROM scores WHERE day = ?1')
    .bind(day)
    .first();
  return {
    top: ((top && top.results) || []).map(r => ({ name: r.name, time: Math.round(r.time * 10) / 10 })),
    total: (tot && tot.total) || 0
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const o = request.headers.get('Origin');

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(o) });
    if (o && !originAllowed(o)) return json({ error: 'origin' }, 403, o);

    try {
      if (request.method === 'GET' && url.pathname === '/api/board') {
        const day = url.searchParams.get('date') || new Date().toISOString().slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ error: 'date' }, 400, o);
        const b = await board(env, day);
        return json({ day, top: b.top, total: b.total }, 200, o);
      }

      if (request.method === 'POST' && url.pathname === '/api/score') {
        let body;
        try { body = await request.json(); } catch (_) { return json({ error: 'json' }, 400, o); }
        if (!body || typeof body !== 'object') return json({ error: 'body' }, 400, o);

        const day = body.day;
        const time = Number(body.time);
        const name = cleanName(body.name);
        if (!dayOk(day)) return json({ error: 'day' }, 400, o);
        if (!Number.isFinite(time) || time < MIN_TIME || time > MAX_TIME) return json({ error: 'time' }, 400, o);
        const t = Math.round(time * 10) / 10;

        const ipHash = await sha('ringflucht|' + (request.headers.get('CF-Connecting-IP') || 'unknown'));
        const now = Date.now();
        const recent = await env.DB.prepare('SELECT ts FROM scores WHERE ip_hash = ?1 ORDER BY ts DESC LIMIT 1').bind(ipHash).first();
        if (recent && now - recent.ts < MIN_GAP_MS) {
          return json({ error: 'rate', retry: Math.ceil((MIN_GAP_MS - (now - recent.ts)) / 1000) }, 429, o);
        }
        const cnt = await env.DB.prepare('SELECT COUNT(*) AS c FROM scores WHERE ip_hash = ?1 AND ts > ?2').bind(ipHash, now - 86400000).first();
        if (cnt && cnt.c >= MAX_PER_IP_PER_DAY) return json({ error: 'limit' }, 429, o);

        await env.DB.prepare('INSERT INTO scores (day, name, time, ts, ip_hash) VALUES (?1, ?2, ?3, ?4, ?5)').bind(day, name, t, now, ipHash).run();

        const b = await board(env, day);
        const better = await env.DB.prepare('SELECT COUNT(DISTINCT name COLLATE NOCASE) AS c FROM scores WHERE day = ?1 AND time < ?2').bind(day, t).first();
        const rank = Math.min(b.total, ((better && better.c) || 0) + 1);
        return json({ ok: true, day, name, time: t, rank, total: b.total, top: b.top }, 201, o);
      }

      return json({ error: 'notfound' }, 404, o);
    } catch (err) {
      return json({ error: 'server' }, 500, o);
    }
  }
};
