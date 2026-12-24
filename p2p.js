// 外部公開版の通信。PeerJSで2人のブラウザを直接つなぐ(WebRTC)。
// net.jsが使う「部屋」と同じ形(presence / onPeers / leave)を用意する
(()=>{
const PRE='court-me-badminton-v1-';
const cfg=window.GAME_PEER||{}; // 自分の接続サーバーを使う時は config.js で指定
const fail=(code,message)=>Object.assign(new Error(message||''),{code});
const TEXT={network:'接続サーバーにつながりませんでした。通信環境を確かめて、もう一度試してください。',rtc:'相手と直接つながりませんでした。どちらかがWi-Fiとモバイル通信を切り替えると、つながることがあります。',old:'このブラウザはオンライン対戦に対応していません。'};
async function join(id,host){
 if(!window.Peer||!window.RTCPeerConnection)throw fail('x',TEXT.old);
 const peer=host?new Peer(PRE+id,cfg):new Peer(cfg),links=new Map(),subs=[];let mine={},live=true,dirty=false;
 await new Promise((ok,ng)=>{const t=setTimeout(()=>{peer.destroy();ng(fail('x',TEXT.network))},12000);
  peer.once('open',()=>{clearTimeout(t);ok()});
  peer.once('error',e=>{clearTimeout(t);peer.destroy();ng(e.type=='unavailable-id'?fail('taken'):fail('x',TEXT.network))})});
 const list=()=>[{peer:peer.id,sameTab:true,isMe:true,kind:'viewer',presence:mine},...[...links].filter(([,l])=>l.data).map(([k,l])=>({peer:k,sameTab:false,isMe:false,kind:'viewer',presence:l.data}))];
 let q=false;const fire=()=>{if(q)return;q=true;setTimeout(()=>{q=false;if(live)subs.forEach(f=>f({peers:list()}))},0)};
 const wire=c=>{links.set(c.peer,{c,data:null});
  c.on('data',d=>{const l=links.get(c.peer);if(!l||!d||typeof d!='object'||Array.isArray(d))return;l.data=Object.freeze({...d});dirty=true;fire()});
  const gone=()=>{if(links.get(c.peer)?.c===c){links.delete(c.peer);fire()}};c.on('close',gone);c.on('error',gone);
  c.on('open',()=>{c.send(mine)})};
 const tick=setInterval(()=>{if(!dirty)return;dirty=false;for(const l of links.values())if(l.c.open&&(l.c.dataChannel?.bufferedAmount||0)<65536)l.c.send(mine)},33);
 const stop=()=>{live=false;clearInterval(tick);peer.destroy()};
 // 接続サーバーとだけ切れた時はつなぎ直す。対戦の通信は続いている
 peer.on('disconnected',()=>{if(live&&!peer.destroyed)setTimeout(()=>{try{live&&peer.reconnect()}catch{}},2000)});
 if(host){peer.on('connection',c=>{if(links.size>=4)return c.close();wire(c)});peer.on('error',()=>{})}
 else await new Promise((ok,ng)=>{const c=peer.connect(PRE+id,{reliable:true,serialization:'json'});const t=setTimeout(()=>{stop();ng(fail('x',TEXT.rtc))},15000);wire(c);
  c.once('open',()=>{clearTimeout(t);ok()});peer.on('error',e=>{clearTimeout(t);if(!c.open){stop();ng(e.type=='peer-unavailable'?fail('missing'):fail('x',TEXT.rtc))}})});
 return{name:id,
  presence:async o=>{if(!live)throw fail('closed');mine={...mine};for(const k in o)o[k]===null?delete mine[k]:mine[k]=o[k];dirty=true;fire()},
  onPeers:f=>{subs.push(f);fire();return()=>{const i=subs.indexOf(f);if(i>=0)subs.splice(i,1)}},peers:list,
  leave:async()=>{if(!live)return;for(const l of links.values())if(l.c.open)l.c.send(mine);await new Promise(r=>setTimeout(r,150));stop()}}}
window.GAME_ROOM={p2p:true,join};
addEventListener('pagehide',()=>{});
})();
