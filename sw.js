// 離線快取：第一次在有網路時打開後，題庫、標準答案與圖都存進瀏覽器，之後沒網路也能開。
const V='fe-202612150800';
const CORE=["./", "index.html", "data.json", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "fig/p006-1.webp", "fig/p010-1.webp", "fig/p011-1.webp", "fig/p015-1.webp", "fig/p017-1.webp", "fig/p019-1.webp", "fig/p021-1.webp", "fig/p022-1.webp", "fig/p023-1.webp", "fig/p030-1.webp", "fig/p034-1.webp", "fig/p036-1.webp", "fig/p037-1.webp", "fig/p038-1.webp", "fig/p039-1.webp", "fig/p040-1.webp", "fig/p041-1.webp", "fig/p045-1.webp", "fig/p050-1.webp", "fig/p055-1.webp", "fig/p058-1.webp", "fig/p061-1.webp", "fig/p063-1.webp", "fig/p064-1.webp", "fig/p066-1.webp", "fig/p077-1.webp", "fig/p079-1.webp", "fig/p080-1.webp", "fig/p081-1.webp", "fig/p083-1.webp", "fig/p090-1.webp", "fig/p091-1.webp", "fig/p093-1.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  // 先用快取（秒開、離線可用），同時在背景更新
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:!font});
    const net=fetch(e.request).then(r=>{if(r&&(r.ok||r.type==='opaque'))c.put(e.request,r.clone());return r}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const r=await net;if(r)return r;
    if(e.request.mode==='navigate')return (await c.match('index.html'))||Response.error();
    return Response.error()}))
});
