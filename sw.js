/* Keeps the app on the phone so it opens without internet. With internet, the newest version is used. */
const BOX="gawork-21",FILES=["./","places.json","manifest.json","icon-192.png","icon-512.png","overtime-pay-by-country.html","fake-overseas-job-offers.html","keep-your-own-work-record.html","free-payslip-maker.html","passport-number-check.html","about.html"];
self.addEventListener("install",e=>e.waitUntil(caches.open(BOX).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("gawork-")&&x!==BOX).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  u.search="";u.hash="";
  const key=u.href.endsWith("/index.html")?u.href.slice(0,-10):u.href;
  const net=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(BOX)).put(key,r.clone());return r});
  e.respondWith((async()=>{
    const old=await(await caches.open(BOX)).match(key);
    if(!old)return net.catch(async()=>e.request.mode==="navigate"?(await caches.open(BOX)).match(self.registration.scope):Response.error());
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),4000))]);
  })());
  e.waitUntil(net.catch(()=>{}));
});
