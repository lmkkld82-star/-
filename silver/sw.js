const CACHE='silver-v3';
const FILES=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable.png'];
// the Firebase library the app imports; cached at install so the next launch works without internet
const FB='https://www.gstatic.com/firebasejs/10.12.2/';
const LIBS=[FB+'firebase-app.js',FB+'firebase-firestore.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).then(()=>Promise.allSettled(LIBS.map(u=>c.add(u))))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin===location.origin){
    // the app itself: newest from the network, cached copy when offline
    e.respondWith(fetch(req).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));return res;})
      .catch(()=>caches.match(req).then(r=>r||caches.match('index.html'))));
    return;
  }
  // versioned Firebase library and fonts: keep a copy so the app opens offline
  if((url.hostname==='www.gstatic.com'&&url.pathname.startsWith('/firebasejs/'))||url.hostname==='fonts.gstatic.com'||url.hostname==='fonts.googleapis.com'){
    e.respondWith(caches.match(req,{ignoreVary:true}).then(hit=>hit||fetch(req).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return res;})));
  }
});
