// Builds the GameMonetize upload package from index.html.
// Docs: https://github.com/MonetizeGame/GameMonetize.com-SDK
//   window.SDK_OPTIONS = { gameId, onEvent } with events SDK_READY, SDK_GAME_PAUSE, SDK_GAME_START
//   ads are requested with window.sdk.showBanner()
// Run: GAMEMONETIZE_GAME_ID=... node tools/build-gamemonetize.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const GAME_ID = process.env.GAMEMONETIZE_GAME_ID || 'pb2k9piqgbbqvqjnteq6cv69tpw3d90i';
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const mainTag = '<script>\n(() => {';
if (!html.includes(mainTag)) { console.error('main script tag not found'); process.exit(1); }

const ADAPTER = `(function(){
  try{ if(!localStorage.getItem('ringflucht.v1.lang')) localStorage.setItem('ringflucht.v1.lang','en'); }catch(e){}
  var adAudio=false, ready=false, pendingReward=null, startAdShown=false;
  function audioMuted(){ return adAudio; }
  function settle(v){ var cb=pendingReward; pendingReward=null; adAudio=false; if(cb) cb(v); }
  window.SDK_OPTIONS = {
    gameId: ${JSON.stringify(GAME_ID)},
    onEvent: function(a){
      var n = a && a.name;
      if (n === 'SDK_READY') { ready = true; return; }
      if (n === 'SDK_GAME_PAUSE') { adAudio = true; return; }
      if (n === 'SDK_GAME_START') { settle(true); return; }
      if (n === 'SDK_ERROR' || n === 'SDK_BLOCKED') { settle(false); return; }
    }
  };
  (function(d){
    if (d.getElementById('gamemonetize-sdk')) return;
    var first = d.getElementsByTagName('script')[0];
    var s = d.createElement('script');
    s.id = 'gamemonetize-sdk';
    s.async = true;
    s.src = 'https://api.gamemonetize.com/sdk.js';
    s.onload = function(){ ready = true; };
    if (first && first.parentNode) first.parentNode.insertBefore(s, first);
    else d.head.appendChild(s);
  })(document);
  function showAd(){
    try{
      if (!ready || !window.sdk || typeof window.sdk.showBanner !== 'function') return false;
      window.sdk.showBanner();
      return true;
    }catch(e){ return false; }
  }
  window.RingfluchtPortal = { hideExternalLinks:true, audioMuted:audioMuted,
    loadingDone:function(){
      if (startAdShown) return;
      startAdShown = true;
      setTimeout(function(){ showAd(); }, 600);
    },
    gameplayStart:function(){}, gameplayEnd:function(){},
    rewarded:function(){ return new Promise(function(resolve){
      if (pendingReward) return resolve(false);
      var done = false;
      function fin(v){ if (done) return; done = true; resolve(v); }
      pendingReward = fin;
      if (!showAd()) { pendingReward = null; return resolve(false); }
      setTimeout(function(){ if (!done) { done = true; if (pendingReward === fin) pendingReward = null; resolve(false); } }, 20000);
    }); },
    interstitial:function(){ showAd(); return Promise.resolve(true); } };
})();`;

const OUT = path.join(ROOT, 'dist', 'gamemonetize');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

let out = html.replace(mainTag, '<script>' + ADAPTER + '</script>\n' + mainTag);
if (!out.includes('gamemonetize-sdk')) { console.error('adapter injection failed'); process.exit(1); }
fs.writeFileSync(path.join(OUT, 'index.html'), out);
for (const f of ['impressum.html', 'datenschutz.html']) fs.copyFileSync(path.join(ROOT, f), path.join(OUT, f));
console.log('built', path.join(OUT, 'index.html'), fs.statSync(path.join(OUT, 'index.html')).size, 'bytes');
