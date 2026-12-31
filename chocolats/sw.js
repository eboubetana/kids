// Keeps the game playable offline. Change V whenever a file changes.
const V='chocolats-1',FILES=['./','index.html','../pause.js','../manette.js','../compat.js','jeu.js','grilles.js','croise.js','dessins-en.js','voix.js','voix.bin','../labo/dessins.js','../labo/decor.js','../labo/andika.woff2','../labo/modak.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('chocolats-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
