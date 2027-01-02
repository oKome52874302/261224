// オフラインでも遊べるようにする。
// ファイルを更新したら、下の CACHE の番号を1つ上げる（例 court-2 → court-3）。
// 番号を上げないと、前に遊んだ人の端末に古いファイルが残ることがある。
const CACHE='court-10';
const FILES=['./','./index.html','./manifest.webmanifest','./lib/three.min.js',
 './physics.js','./scene.js','./drill.js','./game.js','./config.js','./relay.js',
 './p2p.js','./net.js','./appraise.js','./record.js','./review.js',
 './icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 // 1つ取れなくても残りは入れる
 await Promise.allSettled(FILES.map(f=>c.add(new Request(f,{cache:'reload'}))));
 self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
 await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 // 自分のファイル: まず保存した物を返し、裏で新しい物を取り直す
 if(u.origin===location.origin){e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const hit=await c.match(r,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res}).catch(()=>null);
  return hit||await net||new Response('オフラインです',{status:503,headers:{'content-type':'text/plain;charset=utf-8'}});
 })());return}
 // 文字の見た目(Google Fonts): 一度取れたら保存して、次からはそれを使う
 if(/(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith((async()=>{
  const c=await caches.open(CACHE),hit=await c.match(r);
  if(hit)return hit;
  try{const res=await fetch(r);if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}
  catch(err){return Response.error()}})());
});
