// Builds the GameMonetize package only. Other portal packages are not touched.
// SDK per https://github.com/MonetizeGame/GameMonetize.com-SDK (checked 24.12.2026):
//   window.SDK_OPTIONS = { gameId, onEvent }, loader https://api.gamemonetize.com/sdk.js, ads by sdk.showBanner(),
//   SDK_GAME_PAUSE = pause and mute, SDK_GAME_START = resume.
// The SDK has no reward callback. A second chance is granted only after an ad really started (PAUSE) and ended (START).
// Run: node tools/build-gamemonetize.mjs   (GAMEMONETIZE_GAME_ID overrides the public game ID)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const GAME_ID = process.env.GAMEMONETIZE_GAME_ID || 'pb2k9piqgbbqvqjnteq6cv69tpw3d90i';
// Set to true once worker/src/index.js with the gamemonetize origins is deployed.
const LEADERBOARD = false;
const OUT = path.join(ROOT, 'dist', 'gamemonetize');
const PKG = path.join(OUT, 'package');
const ZIP = path.join(OUT, 'ringflucht-gamemonetize.zip');

const ADAPTER = `(function(){
  try{ if(!localStorage.getItem('ringflucht.v1.lang')) localStorage.setItem('ringflucht.v1.lang','en'); }catch(e){}
  var START_TIMEOUT=10000, AD_TIMEOUT=180000;
  var adPlaying=false, playing=false, game=null, request=null, adTimer=0;
  function settle(shown){ var r=request; request=null; if(r){ clearTimeout(r.timer); r.resolve(shown); } }
  function adStart(){
    if(adPlaying) return;
    adPlaying=true; if(request) clearTimeout(request.timer);
    if(game) game.pause();
    adTimer=setTimeout(function(){ adEnd(false); }, AD_TIMEOUT);
  }
  function adEnd(completed){
    var shown=adPlaying; clearTimeout(adTimer); adPlaying=false;
    if(shown&&game) game.resume();
    settle(shown&&completed);
  }
  window.SDK_OPTIONS={ gameId:${JSON.stringify(GAME_ID)}, onEvent:function(a){
    if(a.name==='SDK_GAME_PAUSE') adStart();
    else if(a.name==='SDK_GAME_START') adEnd(true);
  } };
  var s=document.createElement('script'); s.id='gamemonetize-sdk'; s.async=true; s.src='https://api.gamemonetize.com/sdk.js';
  document.head.appendChild(s);
  function showAd(){ return new Promise(function(resolve){
    if(request||adPlaying||!window.sdk||typeof window.sdk.showBanner!=='function') return resolve(false);
    request={ resolve:resolve, timer:setTimeout(function(){ settle(false); }, START_TIMEOUT) };
    try{ window.sdk.showBanner(); }catch(e){ settle(false); }
  }); }
  // Keep the legal links reachable, drop the other footer links.
  var foot=document.getElementById('foot'), legal=['lnkPrivacy','lnkImprint'].map(function(id){ return document.getElementById(id); });
  var adPrefs=document.getElementById('adPrefs');
  legal.forEach(function(a){ a.target='_blank'; a.rel='noopener'; });
  foot.replaceChildren(legal[0],' \\u00b7 ',legal[1],adPrefs);
  window.RingfluchtPortal={ hideExternalLinks:false, adsEnabled:true,
    audioMuted:function(){ return adPlaying; },
    adPlaying:function(){ return adPlaying; },
    bindGame:function(g){ game=g; if(adPlaying) g.pause(); },
    loadingDone:function(){},
    gameplayStart:function(){ playing=true; },
    gameplayEnd:function(){ playing=false; },
    rewarded:showAd,
    // The game asks 0.9 s after game over. Skip the ad if a new round is already running.
    interstitial:function(){ return playing ? Promise.resolve(false) : showAd(); } };
})();`;

const PRIVACY_ADS = `<h2>5. Werbung</h2>
<p>Diese Fassung des Spiels läuft auf dem Portal GameMonetize (GMO Holding Ltd.). Beim Start lädt das Spiel ein Skript von GameMonetize, das zwischen Runden und vor einer „Zweiten Chance“ Werbung anzeigen kann. Dabei können GameMonetize und dessen Werbepartner Daten wie deine IP-Adresse, Geräte- und Browserdaten und dein Nutzungsverhalten verarbeiten und auf deinem Gerät speichern (Cookies oder ähnliche Techniken). Einzelheiten stehen in der <a href="https://gamemonetize.com/privacypolicy" target="_blank" rel="noopener">Datenschutzerklärung von GameMonetize</a>. Google AdSense ist in dieser Fassung nicht eingebaut.</p>
`;

function replaceOnce(text, search, replacement, label) {
  if (text.split(search).length !== 2) throw new Error('expected exactly one match: ' + label);
  return text.replace(search, () => replacement);
}
function replaceSection(html, number, replacement) {
  const start = html.search(new RegExp('<h2[^>]*>\\s*' + number + '\\.'));
  if (start < 0) throw new Error('privacy section ' + number + ' not found');
  const next = html.indexOf('<h2', start + 3);
  if (next < 0) throw new Error('end of privacy section ' + number + ' not found');
  return html.slice(0, start) + replacement + html.slice(next);
}

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const mainTag = '<script>\n(() => {';
let index = replaceOnce(read('index.html'), mainTag, '<script>' + ADAPTER + '</script>\n' + mainTag, 'main script tag');
index = replaceOnce(index, '<link rel="manifest" href="/manifest.webmanifest">\n', '', 'manifest link');
// The leaderboard server does not accept requests from GameMonetize yet, so the package does not show a leaderboard.
if (!LEADERBOARD) index = replaceOnce(index, '</head>', '<style>.nameRow, #board, #lbMine, #lbRetry { display: none !important; }</style>\n</head>', 'head end');
let privacy = replaceSection(read('datenschutz.html'), 5, PRIVACY_ADS);
privacy = replaceSection(privacy, 8, '');
privacy = replaceOnce(privacy, 'href="/support"', 'href="https://ringflucht.muray-d.de/support" target="_blank" rel="noopener"', 'support link');
const imprint = replaceOnce(read('impressum.html'), 'einen Drittanbieter (Google)', 'das Portal GameMonetize', 'ad provider in imprint');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(PKG, { recursive: true });
fs.writeFileSync(path.join(PKG, 'index.html'), index);
fs.writeFileSync(path.join(PKG, 'datenschutz.html'), privacy);
fs.writeFileSync(path.join(PKG, 'impressum.html'), imprint);

if (process.platform === 'win32') {
  const quote = p => "'" + p.replace(/'/g, "''") + "'";
  execFileSync('powershell.exe', ['-NoProfile', '-Command', `Compress-Archive -Path ${quote(path.join(PKG, '*'))} -DestinationPath ${quote(ZIP)} -Force`], { stdio: 'inherit' });
} else {
  execFileSync('zip', ['-q', '-X', ZIP, 'index.html', 'datenschutz.html', 'impressum.html'], { cwd: PKG, stdio: 'inherit' });
}
const data = fs.readFileSync(ZIP);
console.log('built', ZIP, data.length + ' bytes', 'sha256 ' + crypto.createHash('sha256').update(data).digest('hex'));
