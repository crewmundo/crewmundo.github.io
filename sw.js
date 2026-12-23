/* Keeps the app on the phone so it opens without internet. With internet, the newest version is used. */
const BOX="gawork-29",FILES=["./","places.json","manifest.json","icon-192.png","icon-512.png","overtime-pay-by-country.html","fake-overseas-job-offers.html","keep-your-own-work-record.html","free-payslip-maker.html","passport-number-check.html","about.html"];
self.addEventListener("install",e=>e.waitUntil(caches.open(BOX).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("gawork-")&&x!==BOX).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  /* a screenshot shared from the phone: it is kept on the phone until the app has read it */
  if(e.request.method==="POST"&&u.origin===location.origin&&u.searchParams.has("share")){e.respondWith((async()=>{try{const f=(await e.request.formData()).getAll("pics").filter(x=>x&&x.size),c=await caches.open("crewshare");for(const k of await c.keys())await c.delete(k);let i=0;for(const x of f.slice(0,60))await c.put(self.registration.scope+"shared/"+i++,new Response(x,{headers:{"content-type":x.type||"image/png"}}))}catch(z){}return Response.redirect(self.registration.scope+"?shared",303)})());return}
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
