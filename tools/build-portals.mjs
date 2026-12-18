// Builds portal-specific ZIP packages from index.html.
// Each variant injects a small adapter (window.RingfluchtPortal) before the game script.
// Run: node tools/build-portals.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const mainTag = '<script>\n(() => {';
if (!html.includes(mainTag)) { console.error('main script tag not found'); process.exit(1); }

const COMMON = `
  function loadScript(src, ok){ return new Promise(function(res){ if (ok()) return res(true); var s=document.createElement('script'); s.src=src; s.async=true; s.onload=function(){res(true)}; s.onerror=function(){res(false)}; document.head.appendChild(s); }); }
  function safe(fn){ try{ return fn(); }catch(e){} }
`;

const ADAPTERS = {
  'crazygames': {
    hideExternalLinks: true,
    sdk: 'https://sdk.crazygames.com/crazygames-sdk-v3.js',
    code: `(function(){${COMMON}
  var sdk=null, ready=false, started=false;
  function init(){ sdk=(window.CrazyGames&&window.CrazyGames.SDK)||null; if(sdk&&sdk.init){ sdk.init().then(function(){ready=true}).catch(function(){}); } }
  loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js', function(){ return !!(window.CrazyGames&&window.CrazyGames.SDK); }).then(init);
  function sdkMuted(){ try{ return !!(sdk&&sdk.game&&sdk.game.settings&&sdk.game.settings.muteAudio); }catch(e){ return false; } }
  function ad(type, name){ return new Promise(function(resolve){
    if(!sdk||!sdk.ad||!ready) return resolve(false);
    var done=false; function fin(v){ if(!done){done=true; resolve(v);} }
    try{ sdk.ad.requestAd(type,{ adStarted:function(){}, adFinished:function(){fin(true)}, adError:function(){fin(false)} }); }catch(e){ fin(false); }
    setTimeout(function(){ if(!done && type!=='rewarded') fin(true); }, 12000);
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true,
    audioMuted:sdkMuted,
    loadingDone:function(){ safe(function(){ sdk&&sdk.game&&sdk.game.loadingStop&&sdk.game.loadingStop(); }); },
    gameplayStart:function(){ if(started) return; started=true; safe(function(){ sdk&&sdk.game&&sdk.game.loadingStart&&sdk.game.loadingStart(); sdk&&sdk.game&&sdk.game.loadingStop&&sdk.game.loadingStop(); }); safe(function(){ sdk&&sdk.game&&sdk.game.gameplayStart&&sdk.game.gameplayStart(); }); },
    gameplayEnd:function(){ safe(function(){ sdk&&sdk.game&&sdk.game.gameplayStop&&sdk.game.gameplayStop(); }); },
    rewarded:function(){ return ad('rewarded','rewarded'); },
    interstitial:function(){ return ad('midgame','midgame'); } };
})();`
  },
  'gamedistribution': {
    hideExternalLinks: true,
    code: `(function(){${COMMON}
  var sdk=null, ready=false;
  function init(){ sdk=window.gdsdk||null; ready=!!sdk; }
  loadScript('https://html5.api.gamedistribution.com/main.min.js', function(){ return !!window.gdsdk; }).then(init);
  function ad(type){ return new Promise(function(resolve){
    if(!sdk||!sdk.showAd) return resolve(false);
    var done=false; function fin(v){ if(!done){done=true; resolve(v);} }
    try{ var p=sdk.showAd(type==='rewarded'?'rewarded':undefined); if(p&&p.then){ p.then(function(){fin(true)}).catch(function(){fin(false)}); } else fin(true); }catch(e){ fin(false); }
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true,
    loadingDone:function(){}, gameplayStart:function(){ safe(function(){ sdk&&sdk.on&&0; }); }, gameplayEnd:function(){},
    rewarded:function(){ return ad('rewarded'); },
    interstitial:function(){ return ad('interstitial'); } };
})();`
  },
  'gamepix': {
    hideExternalLinks: true,
    code: `(function(){${COMMON}
  var ready=false;
  loadScript('https://integration.gamepix.com/sdk/v3/gamepix-web-sdk.js', function(){ return !!window.GamePix; }).then(function(){ try{ if(window.GamePix&&GamePix.init){ Promise.resolve(GamePix.init()).then(function(){ready=true}).catch(function(){}); } else ready=!!window.GamePix; }catch(e){} });
  function ad(kind){ return new Promise(function(resolve){
    try{
      if(!window.GamePix||!ready) return resolve(false);
      if(kind==='rewarded'&&GamePix.ads&&GamePix.ads.reward){ Promise.resolve(GamePix.ads.reward()).then(function(r){resolve(r!==false)}).catch(function(){resolve(false)}); }
      else if(kind==='interstitial'&&GamePix.ads&&GamePix.ads.interstitial){ Promise.resolve(GamePix.ads.interstitial()).then(function(){resolve(true)}).catch(function(){resolve(false)}); }
      else resolve(false);
    }catch(e){ resolve(false); }
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true,
    loadingDone:function(){ safe(function(){ GamePix.lifecycle&&GamePix.lifecycle.loaded&&GamePix.lifecycle.loaded(); }); },
    gameplayStart:function(){ safe(function(){ GamePix.lifecycle&&GamePix.lifecycle.gameStart&&GamePix.lifecycle.gameStart(); }); },
    gameplayEnd:function(){ safe(function(){ GamePix.lifecycle&&GamePix.lifecycle.gameEnd&&GamePix.lifecycle.gameEnd(); }); },
    rewarded:function(){ return ad('rewarded'); },
    interstitial:function(){ return ad('interstitial'); } };
})();`
  },
  'y8': {
    hideExternalLinks: true,
    code: `(function(){${COMMON}
  var sdk=null;
  // Y8 SDK API varies by account version. Everything is guarded: without SDK the game stays playable, ads stay off.
  loadScript('https://cdn.y8.com/sdk/y8-sdk.js', function(){ return !!window.Y8; }).then(function(){ sdk=window.Y8||null; });
  function ad(type){ return new Promise(function(resolve){
    try{
      if(!sdk) return resolve(false);
      if(type==='rewarded'&&sdk.ads&&sdk.ads.showRewarded){ Promise.resolve(sdk.ads.showRewarded()).then(function(r){resolve(r!==false)}).catch(function(){resolve(false)}); }
      else if(type==='interstitial'&&sdk.ads&&sdk.ads.showInterstitial){ Promise.resolve(sdk.ads.showInterstitial()).then(function(){resolve(true)}).catch(function(){resolve(false)}); }
      else resolve(false);
    }catch(e){ resolve(false); }
  }); }
  window.RingfluchtPortal={ hideExternalLinks:true, loadingDone:function(){}, gameplayStart:function(){}, gameplayEnd:function(){},
    rewarded:function(){ return ad('rewarded'); }, interstitial:function(){ return ad('interstitial'); } };
})();`
  }
};

const OUT = path.join(ROOT, 'dist', 'portals');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function buildVariant(name, adapter) {
  const dir = path.join(OUT, name);
  fs.mkdirSync(dir, { recursive: true });
  let out = html;
  if (adapter) {
    const sdkTag = adapter.sdk ? '<script src="' + adapter.sdk + '"></script>\n' : '';
    out = out.replace(mainTag, sdkTag + '<script>' + adapter.code + '</script>\n' + mainTag);
  }
  fs.writeFileSync(path.join(dir, 'index.html'), out);
  for (const f of ['impressum.html', 'datenschutz.html']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  const zip = path.join(OUT, 'ringflucht-' + name + '.zip');
  const ps = `Compress-Archive -Path '${path.join(dir, '*').replace(/'/g, "''")}' -DestinationPath '${zip.replace(/'/g, "''")}' -Force`;
  execFileSync('powershell.exe', ['-NoProfile', '-Command', ps], { stdio: 'inherit' });
  console.log('built', name, fs.statSync(zip).size + ' bytes');
  return zip;
}

for (const [name, a] of Object.entries(ADAPTERS)) buildVariant(name, a);
// itch.io / GitHub Pages base package (no portal SDK, own AdSense slot)
buildVariant('itch', null);
// keep the existing top-level portal zip in sync
fs.copyFileSync(path.join(OUT, 'ringflucht-itch.zip'), path.join(ROOT, 'dist', 'ringflucht-portal.zip'));
console.log('done. packages in', OUT);
