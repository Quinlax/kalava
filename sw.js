// Kalava offline cache. Bump happens automatically: the version below changes with every build.
const CACHE='kalava-5a4c0d19b8';
const SHELL=['./','index.html','manifest.webmanifest','fonts/piazzolla-latin-opsz-normal.woff2','fonts/piazzolla-latin-ext-opsz-normal.woff2','fonts/onest-latin-wght-normal.woff2','fonts/onest-latin-ext-wght-normal.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  // page: network first (so new puzzles arrive), cache when offline; everything else: cache first
  if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return r;}).catch(()=>caches.match('index.html')));return;}
  e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;})));
});
