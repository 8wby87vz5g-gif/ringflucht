// Builds portal-specific ZIP packages from index.html.
// Each variant injects a small adapter (window.RingfluchtPortal) before the game script.
// SDK URLs and API calls follow the official docs (checked 18.12.2026):
//   CrazyGames  https://sdk.crazygames.com/crazygames-sdk-v3.js  (SDK.init, game.gameplayStart/Stop, ad.requestAd)
//   GameDistribution https://html5.api.gamedistribution.com/main.min.js (gdsdk.showAd/preloadAd)
//   GamePix     https://integration.gamepix.com/sdk/v3/gamepix.sdk.js (GamePix.lifecycle.*, GamePix.ads.reward/interstitial)
//   Y8          https://cdn.y8.com/minimal-sdk/2-0/y8.min.js (y8.sdk().init(appId, adConfig), showAd)
// The Y8 App ID / Game ID come from the Y8 Developer Portal after creating the game entry.
// Set them with env vars: Y8_APP_ID=... Y8_GAME_ID=... node tools/build-portals.mjs
// Run: node tools/build-portals.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const mainTag = '<script>\n(() => {';
if (!html.includes(mainTag)) { console.error('main script tag not found'); process.exit(1); }
const Y8_APP_ID = JSON.stringify(process.env.Y8_APP_ID || '');
const Y8_GAME_ID = JSON.stringify(process.env.Y8_GAME_ID || '');

const COMMON = `
  try{ if(!localStorage.getItem('ringflucht.v1.lang')) localStorage.setItem('ringflucht.v1.lang','en'); }catch(e){}
  function loadScript(src, ok){ return new Promise(function(res){ if (ok()) return res(true); var s=document.createElement('script'); s.src=src; s.async=true; s.onload=function(){res(true)}; s.onerror=function(){res(false)}; document.head.appendChild(s); }); }
  function safe(fn){ try{ return fn(); }catch(e){} }
  var adAudio=false;
  function audioMuted(){ return adAudio; }
`;

const ADAPTERS = {
  'crazygames': {
    code: `(function(){${COMMON}
  var sdk=null, ready=false;
  function init(){ sdk=(window.CrazyGames&&window.CrazyGames.SDK)||null; if(sdk&&sdk.init){ Promise.resolve(sdk.init()).then(function(){ready=true}).catch(function(){}); } }
  loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js', function(){ return !!(window.CrazyGames&&window.CrazyGames.SDK); }).then(init);
  function ad(type){ return new Promise(function(resolve){
    if(!sdk||!sdk.ad||!ready) return resolve(false);
    var done=false; function fin(v){ if(!done){done=true; adAudio=false; resolve(v);} }
    try{
      sdk.ad.requestAd(type,{ adStarted:function(){ adAudio=true; }, adFinished:function(){fin(true)}, adError:function(){fin(false)} });
    }catch(e){ fin(false); }
    setTimeout(function(){ if(!done && type!=='rewarded') fin(true); }, 12000);
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true, adsEnabled:true, audioMuted:audioMuted,
    loadingDone:function(){ safe(function(){ sdk&&sdk.game&&sdk.game.loadingStop&&sdk.game.loadingStop(); }); },
    gameplayStart:function(){ safe(function(){ sdk&&sdk.game&&sdk.game.loadingStop&&sdk.game.loadingStop(); sdk&&sdk.game&&sdk.game.gameplayStart&&sdk.game.gameplayStart(); }); },
    gameplayEnd:function(){ safe(function(){ sdk&&sdk.game&&sdk.game.gameplayStop&&sdk.game.gameplayStop(); }); },
    rewarded:function(){ return ad('rewarded'); },
    interstitial:function(){ return ad('midgame'); } };
})();`
  },
  'gamedistribution': {
    code: `(function(){${COMMON}
  var sdk=null, ready=false;
  loadScript('https://html5.api.gamedistribution.com/main.min.js', function(){ return !!window.gdsdk; }).then(function(){ sdk=window.gdsdk||null; ready=!!sdk; });
  function ad(type){ return new Promise(function(resolve){
    if(!sdk||!sdk.showAd) return resolve(false);
    var done=false; function fin(v){ if(!done){done=true; adAudio=false; resolve(v);} }
    try{
      adAudio=true;
      var p=sdk.showAd(type==='rewarded'?'rewarded':undefined);
      if(p&&p.then){ p.then(function(){fin(true)}).catch(function(){fin(false)}); } else fin(true);
    }catch(e){ fin(false); }
    setTimeout(function(){ if(!done && type!=='rewarded') fin(true); }, 15000);
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true, adsEnabled:true, audioMuted:audioMuted,
    loadingDone:function(){}, gameplayStart:function(){}, gameplayEnd:function(){},
    rewarded:function(){ return ad('rewarded'); },
    interstitial:function(){ return ad('interstitial'); } };
})();`
  },
  'gamepix': {
    code: `(function(){${COMMON}
  window.GamePixConfig={ lifecycle:'manual' };
  var ready=false;
  loadScript('https://integration.gamepix.com/sdk/v3/gamepix.sdk.js', function(){ return !!window.GamePix; }).then(function(){ ready=!!window.GamePix; safe(function(){ GamePix.events.on('pause', function(){ adAudio=true; }); GamePix.events.on('resume', function(){ adAudio=false; }); }); });
  function ad(kind){ return new Promise(function(resolve){
    try{
      if(!window.GamePix||!ready||!GamePix.ads) return resolve(false);
      adAudio=true;
      var fn = kind==='rewarded' ? GamePix.ads.reward : GamePix.ads.interstitial;
      Promise.resolve(fn.call(GamePix.ads)).then(function(r){ adAudio=false; if(kind==='rewarded') resolve(r===true || (r && r.success!==false) || (r && r.rewarded===true)); else resolve(true); }).catch(function(){ adAudio=false; resolve(false); });
    }catch(e){ adAudio=false; resolve(false); }
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true, adsEnabled:true, audioMuted:audioMuted,
    loadingDone:function(){ safe(function(){ GamePix.lifecycle&&GamePix.lifecycle.loading&&GamePix.lifecycle.loading(100); GamePix.lifecycle&&GamePix.lifecycle.loaded&&GamePix.lifecycle.loaded(); }); },
    gameplayStart:function(){ safe(function(){ GamePix.lifecycle&&GamePix.lifecycle.gameStart&&GamePix.lifecycle.gameStart(); }); },
    gameplayEnd:function(){ safe(function(){ GamePix.lifecycle&&GamePix.lifecycle.gameEnd&&GamePix.lifecycle.gameEnd(); }); },
    rewarded:function(){ return ad('rewarded'); },
    interstitial:function(){ return ad('interstitial'); } };
})();`
  },
  'y8': {
    code: `(function(){${COMMON}
  var y8Sdk=null, ready=false, cfg={ appId:${Y8_APP_ID}, gameId:${Y8_GAME_ID} };
  function init(){
    try{
      if(!window.y8||!window.y8.sdk) return;
      y8Sdk=window.y8.sdk();
      if(cfg.appId){
        var adCfg = cfg.gameId ? { gameId:cfg.gameId, preloadAdBreaks:'auto', sound:'on', onReady:function(){ ready=true; } } : undefined;
        y8Sdk.init({ appId:cfg.appId, autoLogin:false }, adCfg);
        if(!adCfg) ready=true;
      }
    }catch(e){}
  }
  loadScript('https://cdn.y8.com/minimal-sdk/2-0/y8.min.js', function(){ return !!window.y8; }).then(function(){
    if(!window.y8) return;
    window.addEventListener('y8sdk.ready', init, { once:true });
    if(window.y8.emitReadyEvent) setTimeout(function(){ if(!y8Sdk) window.y8.emitReadyEvent(); }, 2500);
  });
  function ad(type){ return new Promise(function(resolve){
    if(!y8Sdk || !ready || !y8Sdk.showAd) return resolve(false);
    var done=false; function fin(v){ if(!done){ done=true; adAudio=false; resolve(v); } }
    try{
      y8Sdk.showAd({
        type: type==='rewarded' ? 'reward' : 'next',
        name: type==='rewarded' ? 'zweite-chance' : 'round-end',
        beforeReward: type==='rewarded' ? function(showAdFn){ try{ showAdFn(); }catch(e){} } : undefined,
        beforeAd: function(){ adAudio=true; },
        afterAd: function(){ adAudio=false; },
        adViewed: function(){ if(type==='rewarded') fin(true); },
        adDismissed: function(){ if(type==='rewarded') fin(false); },
        adBreakDone: function(info){
          if(type==='rewarded'){ if(info && info.breakStatus==='viewed') fin(true); else fin(false); }
          else fin(true);
        }
      });
    }catch(e){ fin(false); }
    setTimeout(function(){ if(!done) fin(false); }, 20000);
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true, adsEnabled:true, audioMuted:audioMuted,
    loadingDone:function(){}, gameplayStart:function(){}, gameplayEnd:function(){},
    rewarded:function(){ return ad('rewarded'); },
    interstitial:function(){ return ad('interstitial'); } };
})();`
  }
};

const OUT = path.join(ROOT, 'dist', 'portals');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function buildVariant(name, adapterCode) {
  const dir = path.join(OUT, name);
  fs.mkdirSync(dir, { recursive: true });
  let out = html;
  if (adapterCode) out = out.replace(mainTag, '<script>' + adapterCode + '</script>\n' + mainTag);
  fs.writeFileSync(path.join(dir, 'index.html'), out);
  for (const f of ['impressum.html', 'datenschutz.html']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  const zip = path.join(OUT, 'ringflucht-' + name + '.zip');
  const ps = `Compress-Archive -Path '${path.join(dir, '*').replace(/'/g, "''")}' -DestinationPath '${zip.replace(/'/g, "''")}' -Force`;
  execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
  console.log('built', name, fs.statSync(zip).size + ' bytes');
  return zip;
}

for (const [name, a] of Object.entries(ADAPTERS)) buildVariant(name, a.code);
// itch.io / GitHub Pages base package (no portal SDK, own AdSense slot)
buildVariant('itch', null);
fs.copyFileSync(path.join(OUT, 'ringflucht-itch.zip'), path.join(ROOT, 'dist', 'ringflucht-portal.zip'));
console.log('done. packages in', OUT, '| Y8 IDs configured:', !!process.env.Y8_APP_ID);
