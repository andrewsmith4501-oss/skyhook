'use strict';
// Offline play: serve from the saved copy, refresh it in the background. Raise the number with each release.
const NAME='skyhook-11';
const FILES=['./','index.html','game.css','open.css','story.css','metro.js','street.js','district.js','renderer.js','audio.js','missions.js','story.js','saves.js','hq.js','main.js','manifest.webmanifest','art/arcade.woff2','art/portrait.jpg','art/skyline.jpg','art/rivals.jpg','art/panel-city.jpg','art/panel-harbor.jpg','art/panel-rivet.jpg','art/panel-sideband.jpg','art/panel-crown.jpg','art/panel-dark.jpg','art/panel-hero.jpg','art/panel-echo.jpg','art/panel-roof.jpg','art/panel-maestro.jpg','art/panel-duo.jpg','art/panel-tower.jpg','art/panel-dawn.jpg','art/panel-sam.jpg','art/panel-door.jpg','art/panel-kitchen.jpg','art/panel-bin.jpg','art/panel-lift.jpg','art/icon-192.png','art/icon-512.png','art/icon-180.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('skyhook-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(caches.open(NAME).then(async c=>{
  const saved=await c.match(e.request,{ignoreSearch:true});
  const fresh=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  if(saved){e.waitUntil(fresh.catch(()=>{}));return saved}
  return fresh;
 }));
});
