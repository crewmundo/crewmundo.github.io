/* Keeps the photo tool on the device. With internet, the newest version is used. */
const BOX="cwphoto-1",LIB="cwphoto-lib",FILES=["./","tool.js","tool.css","face.tflite","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(BOX).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("cwphoto-")&&x!==BOX&&x!==LIB).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 if(u.origin==="https://cdn.jsdelivr.net"&&/mediapipe|pdfjs-dist/.test(u.pathname)){e.respondWith(caches.open(LIB).then(async c=>{const o=await c.match(u.href);if(o)return o;const r=await fetch(u.href,{mode:"cors",credentials:"omit"});if(r.ok)c.put(u.href,r.clone());return r}));return}
 if(u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;const key=e.request.mode==="navigate"?"./":e.request;
 const net=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(BOX)).put(key,r.clone());return r});e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{const o=await caches.match(key,{ignoreSearch:true});if(!o)return net;return Promise.race([net.catch(()=>o),new Promise(ok=>setTimeout(()=>ok(o),4000))])})())});
