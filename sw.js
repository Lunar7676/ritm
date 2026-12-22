const prefix = 'ritm-' + self.registration.scope + '-';
const cacheName = prefix + 'v11';
const files = ['./','./index.html','./style.css','./routine.css','./routine.js','./sounds.js','./experience.js','./app.js','./features.css','./habits.js','./rewards.js','./insights.js','./motion.js','./picker.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable.png','./icons/apple-touch-icon.png'];
const urls = new Set(files.map(file=>new URL(file,self.registration.scope).href));
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  url.search='';
  if(!urls.has(url.href))return;
  event.respondWith(caches.open(cacheName).then(async cache=>{
    try{
      const response=await fetch(event.request);
      if(response.ok)await cache.put(url.href,response.clone());
      return response.ok?response:(await cache.match(url.href))||response;
    }catch{
      return (await cache.match(url.href))||Response.error();
    }
  }));
});
