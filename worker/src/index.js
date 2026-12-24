// RINGFLUCHT leaderboard API – Cloudflare Worker + D1.
// GET  /api/board?date=YYYY-MM-DD        -> top scores of that daily run
// GET  /api/board?week=YYYY-Www          -> top scores of that weekly run
// POST /api/session {day, mode}          -> opens a single-use game session (must be called when the run starts)
// POST /api/score {sid, day, name, time, events} -> replays the run on the server and stores the verified time
// POST /api/event {e, v, m, d}           -> privacy-friendly usage counters (no IP, no cookies)
// GET  /api/stats                        -> aggregate visitor/run numbers (today + total)
//
// Anti-cheat model:
//  - Only runs started through /api/session count. The session stores the server start time.
//  - Every score is re-simulated on the server: the ring sequence comes from the mode + period seed,
//    the input timeline (left/right/none) comes from the client. The server computes the survival time
//    itself and stores that value. A time that does not match the replay is rejected.
//  - A score cannot be longer than the real time since the session started (+2.5 s tolerance).
//  - Every session can be used once (atomic update). Sessions are bound to the hashed IP.
//  - Names are cleaned and checked against a blocklist; links are rejected.
//  - Rejected requests are counted in the abuse table (only a salted IP hash is stored).

import { simulateRun } from './engine.js';

const MAX_NAME = 16;
const MIN_TIME = 0.1;
const MAX_TIME = 14400;
const TOP_N = 20;
const MIN_GAP_MS = 10000;
const MAX_PER_IP_PER_DAY = 80;
const MIN_SESSION_GAP_MS = 800;
const MAX_SESSIONS_PER_IP_PER_DAY = 400;
const SESSION_MAX_AGE_MS = 5 * 3600 * 1000;
const ELAPSED_TOLERANCE_MS = 2500;
// Shop products (prices in euro cents). Must match the SHOP list in index.html.
const PRODUCTS = {
  remove_ads: { cents: 299 },
  skins_neon: { cents: 199 },
  skins_galaxy: { cents: 299 },
  fx_gold: { cents: 299 },
  starter: { cents: 499 }
};
const TIME_MATCH_TOLERANCE = 0.5;
const MAX_EVENTS_PER_IP_PER_DAY = 400;

const BLOCKLIST = [
  'hitler', 'nazi', 'nigger', 'nigga', 'faggot', 'fick', 'fuck', 'scheisse', 'scheiße',
  'arschloch', 'hurensohn', 'wichser', 'porno', 'porn', 'rape', 'bitch', 'cunt',
  'asshole', 'whore', 'slut', 'bastard', 'missgeburt', 'verpiss', 'schwuchtel', 'spast'
];

function originAllowed(o) {
  if (!o) return false;
  if (o === 'https://8wby87vz5g-gif.github.io') return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;
  // Capacitor Android/iOS WebView origin for the installed app.
  if (o === 'https://localhost') return true;
  if (o === 'https://ringflucht.muray-d.de') return true;
  // Game portals that embed the game in an iframe.
  return /^https:\/\/([a-z0-9-]+\.)?(itch\.io|itch\.zone|crazygames\.com|poki\.com|poki\.io|gamedistribution\.com|gamepix\.com|y8\.com|y8\.zone|gamemonetize\.com|gamemonetize\.co|gamemonetize\.games|muray-d\.de)$/.test(o);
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

function isoWeek(d) {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = x.getUTCDay() || 7;
  x.setUTCDate(x.getUTCDate() + 4 - dow);
  const y = x.getUTCFullYear();
  const week = Math.ceil(((x - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7);
  return y + '-W' + String(week).padStart(2, '0');
}
// Daily runs use a local date (YYYY-MM-DD), weekly runs an ISO week (YYYY-Www).
// Accept +-1 period around UTC now so all time zones work.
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

function utcDay() { return new Date().toISOString().slice(0, 10); }

async function addMetric(env, day, metric, amount) {
  await env.DB
    .prepare('INSERT INTO metrics (day, metric, value) VALUES (?1, ?2, ?3) ON CONFLICT(day, metric) DO UPDATE SET value = value + ?3')
    .bind(day, metric, amount)
    .run();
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
        if (Math.random() < 0.05) {
          try {
            await env.DB.prepare('DELETE FROM sessions WHERE start_ts < ?1').bind(now - 2 * 86400000).run();
            await env.DB.prepare('DELETE FROM abuse WHERE ts < ?1').bind(now - 30 * 86400000).run();
            await env.DB.prepare('DELETE FROM event_rate WHERE day < ?1').bind(utcDay().slice(0, 8) + '01').run();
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
        const reported = Number(body.time);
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
        if (!Number.isFinite(reported) || reported < MIN_TIME || reported > MAX_TIME) return reject('time', 400);
        const elapsed = now - sess.start_ts;
        const rT = Math.round(reported * 10) / 10;
        if (elapsed > SESSION_MAX_AGE_MS) return reject('expired', 400);
        if (rT * 1000 > elapsed + ELAPSED_TOLERANCE_MS) return reject('implausible', 400);

        // Server-side replay: the server rebuilds the run from seed + input timeline and uses its own time.
        const sim = simulateRun(mode, day, body.events);
        if (!sim.ok) return reject('replay', 400);
        if (Math.abs(sim.time - rT) > TIME_MATCH_TOLERANCE) return reject('implausible', 400);
        const t = sim.time;
        if (t < MIN_TIME) return reject('time', 400);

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

      if (request.method === 'POST' && url.pathname === '/api/event') {
        let body;
        try { body = await request.json(); } catch (_) { return json({ error: 'json' }, 400, o); }
        if (!body || typeof body !== 'object') return json({ error: 'body' }, 400, o);
        const ev = String(body.e || '');
        const day = utcDay();
        const now = Date.now();
        const ipHash = await sha('ringflucht|ev|' + (request.headers.get('CF-Connecting-IP') || 'unknown'));
        // Simple daily cap per IP so counters cannot be flooded.
        const rl = await env.DB.prepare('INSERT INTO event_rate (ip_hash, day, c) VALUES (?1, ?2, 1) ON CONFLICT(ip_hash, day) DO UPDATE SET c = c + 1 RETURNING c').bind(ipHash, day).first();
        if (rl && rl.c > MAX_EVENTS_PER_IP_PER_DAY) return json({ error: 'limit' }, 429, o);

        const vid = typeof body.v === 'string' && body.v.length >= 6 && body.v.length <= 64 ? body.v : '';
        const vhash = vid ? (await sha('ringflucht-v|' + vid)).slice(0, 32) : '';
        const mode = ['daily', 'weekly', 'free', 'tutorial'].includes(body.m) ? body.m : '';

        if (ev === 'view') {
          await addMetric(env, day, 'views', 1);
          if (vhash) {
            const v = await env.DB.prepare('SELECT last_day, days FROM visitors WHERE vhash = ?1').bind(vhash).first();
            if (!v) await env.DB.prepare('INSERT INTO visitors (vhash, first_day, last_day, days, runs) VALUES (?1, ?2, ?2, 1, 0)').bind(vhash, day).run();
            else if (v.last_day !== day) await env.DB.prepare('UPDATE visitors SET last_day = ?2, days = days + 1 WHERE vhash = ?1').bind(vhash, day).run();
            else await env.DB.prepare('UPDATE visitors SET last_day = last_day WHERE vhash = ?1').bind(vhash).run();
          }
        } else if (ev === 'start') {
          await addMetric(env, day, 'starts', 1);
          if (mode) await addMetric(env, day, 'start_' + mode, 1);
        } else if (ev === 'run') {
          const dur = Number(body.d);
          if (!Number.isFinite(dur) || dur <= 0 || dur > MAX_TIME) return json({ error: 'd' }, 400, o);
          await addMetric(env, day, 'runs', 1);
          await addMetric(env, day, 'run_seconds', Math.round(Math.min(dur, MAX_TIME) * 10) / 10);
          if (mode) await addMetric(env, day, 'runs_' + mode, 1);
          if (vhash) await env.DB.prepare('UPDATE visitors SET runs = runs + 1 WHERE vhash = ?1').bind(vhash).run();
        } else if (ev === 'share') {
          await addMetric(env, day, 'shares', 1);
        } else if (ev === 'install') {
          // PWA install or native app first start (anonymous counter).
          await addMetric(env, day, 'installs', 1);
          const p = ['android', 'ios', 'web'].includes(body.p) ? body.p : 'web';
          await addMetric(env, day, 'install_' + p, 1);
        } else if (ev === 'ad') {
          // Ad impression counter. kind: rewarded | interstitial. No revenue is stored here.
          const k = ['rewarded', 'interstitial'].includes(body.k) ? body.k : 'interstitial';
          await addMetric(env, day, 'ad_impressions', 1);
          await addMetric(env, day, 'ad_' + k, 1);
          const p = ['android', 'ios', 'web', 'portal'].includes(body.p) ? body.p : 'web';
          await addMetric(env, day, 'ad_' + p, 1);
        } else if (ev === 'iap') {
          // In-app purchase counter. Test purchases are counted separately and never as revenue.
          const prod = PRODUCTS[body.product] ? body.product : 'unknown';
          if (body.test) {
            await addMetric(env, day, 'iap_test', 1);
          } else {
            await addMetric(env, day, 'iap_count', 1);
            await addMetric(env, day, 'iap_' + prod, 1);
            await addMetric(env, day, 'iap_revenue_cents', PRODUCTS[prod].cents);
          }
        } else if (ev === 'err') {
          // Client crash / JS error counter (no stack trace, no personal data).
          await addMetric(env, day, 'errors', 1);
          const where = String(body.w || '').replace(/[^a-z0-9_.:-]/gi, '').slice(0, 40);
          if (where) await addMetric(env, day, 'err_' + where, 1);
        } else {
          return json({ error: 'event' }, 400, o);
        }
        return json({ ok: true }, 202, o);
      }

      if (request.method === 'POST' && url.pathname === '/api/iap/verify') {
        // Server-side purchase verification.
        // Test mode (test: true) only confirms the flow and never grants a real entitlement or revenue.
        // Live verification needs store credentials (Google Play service account / App Store key) and is
        // intentionally rejected until they are configured.
        let body;
        try { body = await request.json(); } catch (_) { return json({ error: 'json' }, 400, o); }
        if (!body || typeof body !== 'object') return json({ error: 'body' }, 400, o);
        const prod = PRODUCTS[body.product];
        if (!prod) return json({ ok: false, error: 'product' }, 400, o);
        if (body.test === true) return json({ ok: true, test: true, product: body.product, priceCents: prod.cents }, 200, o);
        const liveReady = (env.IAP_LIVE === '1') && (env.GOOGLE_PLAY_SERVICE_ACCOUNT || env.APPLE_ISSUER_ID);
        if (!liveReady) return json({ ok: false, error: 'live_not_configured' }, 501, o);
        const platform = body.platform === 'ios' ? 'ios' : 'android';
        const receipt = typeof body.receipt === 'string' ? body.receipt.slice(0, 4096) : '';
        if (!receipt) return json({ ok: false, error: 'receipt' }, 400, o);
        // Live store check is implemented when credentials exist (see docs/MOBILE.md).
        return json({ ok: false, error: 'live_verifier_missing' }, 501, o);
      }

      if (request.method === 'GET' && url.pathname === '/api/stats') {
        const day = url.searchParams.get('date') || utcDay();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return json({ error: 'date' }, 400, o);
        const today = await env.DB.prepare('SELECT metric, value FROM metrics WHERE day = ?1').bind(day).all();
        const total = await env.DB.prepare('SELECT metric, SUM(value) AS value FROM metrics GROUP BY metric').all();
        const vis = await env.DB.prepare('SELECT COUNT(*) AS visitors, SUM(CASE WHEN days >= 2 THEN 1 ELSE 0 END) AS ret, SUM(CASE WHEN runs > 0 THEN 1 ELSE 0 END) AS players FROM visitors').first();
        const toObj = rows => { const r = {}; for (const x of (rows || [])) r[x.metric] = x.value; return r; };
        const mk = (o) => ({ views: o.views || 0, starts: o.starts || 0, runs: o.runs || 0, shares: o.shares || 0, runSeconds: Math.round((o.run_seconds || 0) * 10) / 10, avgRunSeconds: o.runs ? Math.round(((o.run_seconds || 0) / o.runs) * 10) / 10 : 0,
          installs: o.installs || 0, errors: o.errors || 0, adImpressions: o.ad_impressions || 0, rewardedAds: o.ad_rewarded || 0, interstitialAds: o.ad_interstitial || 0,
          iapCount: o.iap_count || 0, iapTest: o.iap_test || 0, iapRevenueCents: o.iap_revenue_cents || 0 });
        const byPlatform = { android: 0, ios: 0, web: 0, portal: 0 };
        for (const x of ((total && total.results) || [])) {
          if (x.metric.startsWith('ad_') && byPlatform[x.metric.slice(3)] !== undefined) byPlatform[x.metric.slice(3)] = Number(x.value) || 0;
        }
        return json({ ok: true, day, today: mk(toObj(today && today.results)), total: mk(toObj(total && total.results)), uniqueVisitors: (vis && vis.visitors) || 0, returningVisitors: (vis && vis.ret) || 0, players: (vis && vis.players) || 0, adsByPlatform: byPlatform, adRevenueEur: 0, iapRevenueEur: 0, note: 'Ad and IAP revenue stay 0 until payout reports exist; counters are events, not money.' }, 200, o);
      }

      return json({ error: 'notfound' }, 404, o);
    } catch (err) {
      return json({ error: 'server' }, 500, o);
    }
  }
};
