// Functional test for the leaderboard API (local or remote).
// Usage: node test-api.mjs [baseUrl]
const BASE = process.argv[2] || 'http://127.0.0.1:8787';
const H = { 'Content-Type': 'application/json', Origin: 'https://8wby87vz5g-gif.github.io' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function ok(cond, name, extra) {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra !== undefined ? JSON.stringify(extra) : ''); }
}
async function post(path, body, headers = H) {
  const r = await fetch(BASE + path, { method: 'POST', headers, body: JSON.stringify(body) });
  let j = null; try { j = await r.json(); } catch (_) {}
  return { status: r.status, j };
}
async function get(path, headers = H) {
  const r = await fetch(BASE + path, { headers });
  let j = null; try { j = await r.json(); } catch (_) {}
  return { status: r.status, j, headers: r.headers };
}
const today = new Date().toISOString().slice(0, 10);
const uniq = 'T' + Math.random().toString(36).slice(2, 8);

// 1. CORS
let r = await get('/api/board?date=' + today, { Origin: 'https://evil.example' });
ok(r.status === 403, 'evil origin blocked', r.status);
r = await get('/api/board?date=' + today, { Origin: 'https://ringflucht.muray-d.de' });
ok(r.status === 200 && r.headers.get('access-control-allow-origin') === 'https://ringflucht.muray-d.de', 'new domain origin allowed', r.status);

// 2. session + valid score
let s = await post('/api/session', { day: today, mode: 'daily' });
ok(s.status === 201 && s.j && s.j.sid, 'session created', s);
const sid = s.j.sid;
await sleep(1300);
r = await post('/api/score', { sid, day: today, name: uniq, time: 0.5 });
ok(r.status === 201 && r.j.ok && r.j.rank >= 1, 'valid score accepted', r);

// 3. replay of the same session
r = await post('/api/score', { sid, day: today, name: uniq, time: 0.5 });
ok(r.status === 409 && r.j.error === 'used', 'replay rejected (single use)', r);

// 4. score longer than elapsed time
await sleep(1600);
s = await post('/api/session', { day: today, mode: 'daily' });
const sid2 = s.j.sid;
r = await post('/api/score', { sid: sid2, day: today, name: uniq + 'x', time: 120 });
ok(r.status === 400 && r.j.error === 'implausible', 'implausible time rejected', r);

// 5. unknown session
await sleep(1600);
r = await post('/api/score', { sid: '00000000-0000-0000-0000-000000000000', day: today, name: uniq, time: 0.2 });
ok(r.status === 400 && r.j.error === 'session', 'unknown session rejected', r);

// 6. wrong day for session
await sleep(1600);
s = await post('/api/session', { day: today, mode: 'daily' });
r = await post('/api/score', { sid: s.j.sid, day: '2020-01-01', name: uniq, time: 0.2 });
ok(r.status === 400 && r.j.error === 'day', 'wrong day rejected', r);

// 7. name filter
await sleep(1600);
s = await post('/api/session', { day: today, mode: 'daily' });
await sleep(1100);
r = await post('/api/score', { sid: s.j.sid, day: today, name: 'fuckyou', time: 0.4 });
ok(r.status === 400 && r.j.error === 'name', 'bad name rejected', r);
await sleep(1600);
s = await post('/api/session', { day: today, mode: 'daily' });
await sleep(1100);
r = await post('/api/score', { sid: s.j.sid, day: today, name: 'www.spam.de', time: 0.4 });
ok(r.status === 400 && r.j.error === 'name', 'link name rejected', r);

// 8. too fast second session (rate limit)
s = await post('/api/session', { day: today, mode: 'daily' });
ok(s.status === 429, 'session rate limit works', s);

// 9. weekly session + board
await sleep(1600);
s = await post('/api/session', { day: '2099-W01', mode: 'weekly' });
ok(s.status === 400 && s.j.error === 'day', 'wrong week rejected', s);
// compute current ISO week
function isoWeek(d) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())); const dow = x.getUTCDay() || 7; x.setUTCDate(x.getUTCDate() + 4 - dow); const y = x.getUTCFullYear(); const week = Math.ceil(((x - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7); return y + '-W' + String(week).padStart(2, '0'); }
const wk = isoWeek(new Date());
await sleep(1600);
s = await post('/api/session', { day: wk, mode: 'weekly' });
ok(s.status === 201 && s.j.sid, 'weekly session created', s);
await sleep(1100);
r = await post('/api/score', { sid: s.j.sid, day: wk, mode: 'weekly', name: uniq + 'W', time: 0.4 });
ok(r.status === 201 && r.j.mode === 'weekly', 'weekly score accepted', r);
r = await get('/api/board?week=' + wk);
ok(r.status === 200 && r.j.top.some(x => x.name === uniq + 'W'), 'weekly board shows score', r.j);
r = await get('/api/board?date=' + today);
ok(r.status === 200 && r.j.top.some(x => x.name === uniq) && !r.j.top.some(x => x.name === uniq + 'W'), 'daily board separate from weekly', r.j);

console.log('\nRESULT pass=' + pass + ' fail=' + fail + ' today=' + today + ' week=' + wk);
process.exit(fail ? 1 : 0);
