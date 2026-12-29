// Reseau d'abord (3 s), sinon copie locale : l'application s'ouvre aussi sans connexion.
const C='mes-finances-4',F=['./','index.html','store.js','manifest.webmanifest','figtree.woff2','gabarito.woff2','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mes-finances-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),k=e.request.mode==='navigate'?'./':e.request;
    try{const r=await fetch(e.request,{signal:AbortSignal.timeout(3000)});if(r.ok){c.put(k,r.clone());return r}throw 0}catch{return(await c.match(k,{ignoreSearch:true}))||Response.error()}})())});
