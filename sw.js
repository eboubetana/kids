// Keeps the street of games (not the games: each has its own sw.js) working offline. Change V whenever a file changes.
const V='rue-10',FILES=['./','index.html','jeux.json','pause.js','manette.js','compat.js','manette.html','squishis/gochi-hand.woff2','manifest.webmanifest','icon-192.png','icon-512.png'];
const fresh=f=>new Request(f,{cache:'reload'});
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(V);await c.addAll(FILES.map(fresh));
  const games=await(await c.match('jeux.json')).json();
  await c.addAll(games.map(g=>fresh(g.dossier+'/icon-512.png')));
  await self.skipWaiting();
})()));
// marche and pizzeria: games taken off the street, their downloads are deleted from the tablets too.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rue-')&&n!==V||/^(marche|pizzeria)-\d+$/.test(n)).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request).catch(err=>{
    if(e.request.mode==='navigate')return Response.redirect(self.registration.scope);   // a game not downloaded yet, without internet: back to the street
    throw err;
  })));
});
