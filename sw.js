// オフラインでも動くようにアプリ本体をキャッシュ（index.html を変えたら CACHE の番号を上げる）
const CACHE='kuroban-v7';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./wood.jpg','./washi.jpg','./marble.jpg','./dune.jpg'];
// 新しい版を入れるときは、ブラウザの一時保存（HTTPキャッシュ）を通さずに必ずサーバーから取る
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
// 同じドメインのほかのアプリのキャッシュは消さない
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kuroban-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.open(CACHE).then(cc=>cc.match(e.request,{ignoreSearch:true})).then(hit=>{
    const nav=e.request.mode==='navigate';
    const net=fetch(e.request,nav?{cache:'no-cache'}:undefined).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp)).catch(()=>{})}return r.ok||!hit?r:hit}).catch(()=>hit);
    // ページを開き直すときは最新バージョン優先。オフラインや低速回線の場合は保存版に戻す。
    return nav?(hit?Promise.race([net,new Promise(resolve=>setTimeout(()=>resolve(hit),3000))]):net):hit||net;
  }));
});
