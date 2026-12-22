const prefix = 'ritm-' + self.registration.scope + '-';
const cacheName = prefix + 'v13';
const files = ['./','./index.html','./style.css','./routine.css','./routine.js','./sounds.js','./experience.js','./app.js','./features.css','./habits.js','./rewards.js','./insights.js','./motion.js','./picker.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/maskable.png','./icons/apple-touch-icon.png'];
files.push('./scan.js');
const urls = new Set(files.map(file=>new URL(file,self.registration.scope).href));
// Large OCR assets are fetched only when a screenshot is selected.
const scanFiles = new Set(['tesseract.min.js','worker.min.js','tesseract-core-lstm.wasm.js','rus.traineddata.gz','eng.traineddata.gz']
  .map(file=>new URL('./ocr/'+file,self.registration.scope).href));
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
  if(scanFiles.has(url.href)){
    event.respondWith(caches.open(cacheName).then(async cache=>{
      const cached=await cache.match(url.href);
      if(cached)return cached;
      const response=await fetch(event.request);
      if(response.ok)await cache.put(url.href,response.clone()).catch(()=>{});
      return response;
    }));
    return;
  }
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
