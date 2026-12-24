// 中継所を使う通信。config.js に中継所の住所(GAME_RELAY)がある時だけ働く。
// 参加者同士は直接つながらないので、お互いのIPアドレスは見えない。つながらない時も、直接の通信には切り替えない。
(()=>{
const URL0=window.GAME_RELAY;if(!URL0)return;
const fail=(code,message)=>Object.assign(new Error(message||''),{code});
const NG='中継所につながりませんでした。通信環境を確かめて、もう一度試してください。';
async function join(id,host){
 const token=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
 let me='',mine={},ps={},ws=null,live=true,dirty=false,last=0;const subs=[];const obj=d=>d&&typeof d=='object'&&!Array.isArray(d);
 const list=()=>me?[{peer:me,sameTab:true,isMe:true,kind:'viewer',presence:mine},...Object.entries(ps).map(([k,d])=>({peer:k,sameTab:false,isMe:false,kind:'viewer',presence:d}))]:[];
 let q=false;const fire=()=>{if(q)return;q=true;setTimeout(()=>{q=false;if(live&&me)subs.forEach(f=>f({peers:list()}))},0)};
 const open=()=>new Promise((ok,ng)=>{let done=false;const w=new WebSocket(URL0.replace(/\/$/,'')+'/room/'+id);const t=setTimeout(()=>end(fail('x',NG)),10000);
  const end=e=>{if(done)return;done=true;clearTimeout(t);if(e){try{w.close()}catch{}ng(e)}else ok()};
  w.onopen=()=>w.send(JSON.stringify({hello:{host,token}}));
  w.onmessage=ev=>{let d;try{d=JSON.parse(ev.data)}catch{return}if(!obj(d))return;
   if(d.err)return end(d.err=='taken'||d.err=='missing'?fail(d.err):fail('x',d.err=='full'?'この部屋は満員です（4人まで）。':NG));
   if(d.you){me=d.you;ws=w;ps={};for(const k in d.a||{})if(obj(d.a[k]))ps[k]=d.a[k];dirty=true;fire();return end()}
   if(d.x){delete ps[d.x];fire()}else if(d.k&&obj(d.p)){ps[d.k]=d.p;fire()}};
  w.onerror=()=>end(fail('x',NG));w.onclose=()=>{end(fail('x',NG));if(ws===w){ws=null;if(live)retry()}}});
 // 電波が切れたら、同じ合言葉でつなぎ直す
 let tries=0;const retry=()=>{if(!live)return;if(tries++>8){me&&(ps={});fire();return}setTimeout(()=>{if(live&&!ws)open().then(()=>{tries=0},()=>retry())},tries<3?300:1500)};
 await open();
 const tick=setInterval(()=>{const n=performance.now();if(!dirty||!ws||ws.readyState!=1||n-last<45||ws.bufferedAmount>32768)return;dirty=false;last=n;ws.send(JSON.stringify({m:mine}))},12);
 return{name:id,
  presence:async o=>{if(!live)throw fail('closed');mine={...mine};for(const k in o)o[k]===null?delete mine[k]:mine[k]=o[k];dirty=true;fire()},
  onPeers:f=>{subs.push(f);fire();return()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}},peers:list,
  leave:async()=>{if(!live)return;if(ws&&ws.readyState==1)ws.send(JSON.stringify({m:mine}));await new Promise(r=>setTimeout(r,80));live=false;clearInterval(tick);try{ws&&ws.close(1000)}catch{}}}}
window.GAME_ROOM={p2p:true,relay:true,join};
})();
