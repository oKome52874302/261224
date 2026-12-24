// オンライン対戦(シングルス)。自分の状態だけを部屋に載せ、相手のものを読む。
// 決まり: 打球は打った人が決め、落下・ネット・アウトは受ける側が決める。だから両者の判定が食い違わない。
// 座標は「自分側が+」で送り、受け取る側で左右前後を反転する。届いた値はすべて検査してから使う。
const LINK={api:undefined,room:null,host:false,me:null,peer:null,r:{},gm:0,rtt:120,sentB:0,sentP:0,echo:0,wait:0,lost:0,cfg:null};
const num=(v,m)=>typeof v=='number'&&isFinite(v)?clamp(v,-m,m):null;
const flip=a=>({x:-a[0],y:a[1],z:-a[2]});
const vec=(a,m)=>Array.isArray(a)&&a.length==3&&a.every(v=>num(v,m)!==null)?a.map(v=>num(v,m)):null;
const rd=v=>Math.round(v*1e4)/1e4, put=o=>LINK.room?.presence(o).catch(()=>{});
const ost=(t,bad)=>{const e=$('ost');e.textContent=t;e.classList.toggle('bad',!!bad)};
const WHYNOT='この画面からはオンライン対戦に接続できません。公開リンクで開いただけの人やサインインしていない人は、まだ参加できない仕組みです。ページの持ち主から個別に招待してもらい、サインインして開いてください。';
async function netApi(){if(LINK.api)return LINK.api;ost('接続しています…');let a=null;try{a=window.GAME_ROOM?window.GAME_ROOM:window.claude?.use?await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),20000))]):null}catch{}
 if(!a){ost(WHYNOT,true);return null}return LINK.api=a}
function lobby(id){$('lob').hidden=!id;$('opn').hidden=!!id;$('rid').textContent=id||''}
async function netOpen(id,host){if(LINK.busy)return;LINK.busy=true;$('omk').disabled=$('ojn').disabled=true;try{await netLeave();const a=await netApi();if(!a)return;let r;
  try{r=await(a.p2p?a.join(id,host):a.join('bd-'+id))}catch(e){if(e?.code=='taken'){LINK.busy=false;return netOpen(newId(),true)}if(e?.code=='missing')return ost('ルームID '+id+' が見つかりません。番号と、相手が待機中かを確かめてください。',true);if(e?.message&&a.p2p)return ost(e.message,true);ost(['not_permitted','not_granted','revoked'].includes(e?.code)?WHYNOT:'部屋に入れませんでした。少し待ってから、もう一度試してください。',true);return}
  Object.assign(LINK,{room:r,host,id,peer:null,r:{},gm:0,lost:0,cfg:null,me:null,rtt:120,joined:Date.now()});
  put({role:host?'h':'g',v:1,to:null,gm:0});lobby(id);ost(host?'相手がIDを入力すると始まります。':'部屋を探しています…');
  r.onPeers(c=>netPeers(c.peers),e=>{ost('接続が切れました。',true);netGone()});
  if(!host)setTimeout(()=>{if(LINK.room===r&&!LINK.peer&&!LINK.full){ost('ルームID '+id+' が見つかりません。番号と、相手が待機中かを確かめてください。',true);netLeave()}},8000)
 }finally{LINK.busy=false;$('omk').disabled=$('ojn').disabled=false}}
async function netLeave(){const r=LINK.room;LINK.room=null;LINK.peer=null;LINK.full=false;lobby('');if(r)try{r.presence({bye:1}).catch(()=>{});await new Promise(q=>setTimeout(q,120));await r.leave()}catch{}}
function netPeers(ps){if(!LINK.room)return;const me=ps.find(p=>p.sameTab);if(!me)return;LINK.me=me.peer;const ot=ps.filter(p=>!p.sameTab&&p.kind=='viewer');
 if(!LINK.peer){
  if(LINK.host){if(ot.some(p=>p.presence.role=='h'&&p.peer<LINK.me)){const id=newId();ost('');netOpen(id,true);return}
   const g=ot.find(p=>p.presence.role=='g'&&p.presence.v===1);if(g){LINK.peer=g.peer;LINK.r=g.presence;netHostStart()}}
  else{const h=ot.find(p=>p.presence.role=='h');if(h&&h.presence.to===LINK.me)LINK.peer=h.peer;else if(h&&h.presence.to){LINK.full=true;ost('この部屋は対戦中です。',true);netLeave();return}}
  if(!LINK.peer)return}
 const p=ot.find(q=>q.peer===LINK.peer);if(!p){if(!LINK.lost)LINK.lost=performance.now();return}
 if(p.presence.bye){netGone();netRev();return}
 if(LINK.lost){LINK.lost=0;if(S?.net&&mode=='play')say('')}LINK.r=p.presence;const r=LINK.r;
 if(typeof r.pg=='number'&&r.pg!==LINK.echo){LINK.alive=performance.now();LINK.echo=r.pg;put({po:r.pg})}
 if(typeof r.po=='number'&&r.po!==LINK.gotP){LINK.gotP=r.po;const d=performance.now()-r.po;if(d>0&&d<3000)LINK.rtt+=(d-LINK.rtt)*.3}
 if(!LINK.host&&r.to===LINK.me&&Number.isInteger(r.gm)&&r.gm>LINK.gm&&r.cfg){const c=r.cfg,lv=num(c.lv,4),pt=[5,11,21].includes(c.pt)?c.pt:5;netStart(r.gm,{lv:Math.max(0,Math.round(lv??0)),pt,srv:c.srv===0?1:0})}
 if(LINK.host&&LINK.gm&&r.rm===LINK.gm+1&&LINK.rm===LINK.gm+1)netHostStart();
 netRev()}
function netHostStart(){const c={lv:lvi,pt:goal,srv:Math.random()<.5?0:1};if(LINK.cfg){c.lv=LINK.cfg.lv;c.pt=LINK.cfg.pt}LINK.cfg=c;const g=LINK.gm+1;put({to:LINK.peer,gm:g,cfg:c});netStart(g,c)}
function netStart(g,c){LINK.gm=g;LINK.alive=performance.now();LINK.rm=0;LINK.wait=0;put({gm:g,sh:null,rs:null,cu:null,rm:null,pz:null});ost('');inp.x=inp.z=0;newMatch({...c,net:true});show('play')}
// 相手が消えて6秒たったら終わりにする
function netGone(){LINK.lost=LINK.lost||performance.now()-9e3}
// 生存の合図が途絶えたら退出とみなす。一時停止中(着信など)は長めに待つ
const netDead=()=>!LINK.room||(LINK.lost&&performance.now()-LINK.lost>6000)||(LINK.gm>0&&performance.now()-LINK.alive>(LINK.r.pz?60000:12000));
function netRev(){if(mode!='rev'||!S?.net)return;const b=$('again'),d=netDead();b.disabled=d||!!LINK.rm;b.textContent=d?'相手が退出しました':LINK.rm?'相手の返事を待っています':LINK.r.rm===LINK.gm+1?'再戦を受ける':'同じ相手と再戦'}
function netRematch(){LINK.rm=LINK.gm+1;put({rm:LINK.rm});netRev();if(LINK.host&&LINK.r.rm===LINK.rm)netHostStart()}
// 送る
const rno=()=>S.score[0]+S.score[1];
function netShot(c,from,v){put({sh:{r:rno(),n:S.R.shots.length,f:[from.x,from.y,from.z].map(rd),v:[v.vx,v.vy,v.vz].map(rd),k:c.kind,rw:c.row,cl:c.col}})}
function netResult(w,code){put({rs:{r:rno(),w,c:code}})}
// 打つ直前のラケット面を先に知らせる。相手はこれを読んで動く
function netCue(){const s=S,at=ideal();if(at==null||at-s.t>.5)return;const key=rno()+'/'+s.R.shots.length+'/'+s.q.i;if(LINK.cu===key)return;LINK.cu=key;const u=at-s.tHit,P=s.pts.reduce((a,b)=>Math.abs(b.t-u)<Math.abs(a.t-u)?b:a),c=choose({x:P.x,y:P.y,z:off(P.y,P.z)},s.q.row,s.q.col,-1);
 put({cu:{r:rno(),n:s.R.shots.length,d:rd(Math.max(0,at-s.t)),P:[P.x,P.y,P.z].map(rd),v:[c.v.vx,c.v.vy,c.v.vz].map(rd),k:c.kind}})}
// 相手の体と打球。tickの頭で毎回呼ぶ
function netTick(dt){const s=S,r=LINK.r,now=performance.now(),o=s.os[0];
 if(now-LINK.sentB>45){LINK.sentB=now;put({b:[rd(s.p.x),rd(s.p.z)]})}
 if(netDead()){say('相手が退出しました','');if(!LINK.over){LINK.over=true;setTimeout(()=>{LINK.over=false;if(mode!='play'||!S.net)return;if(S.rallies.length)finish();else{netLeave();show('home');ost('相手が退出しました。',true)}},1800)}return}
 if(LINK.lost){say('','接続を確認しています…')}
 if(r.gm!==LINK.gm)return;
 if(s.ph!='set'&&Array.isArray(r.b)){const x=num(r.b[0],4),z=num(r.b[1],8);if(x!==null&&z!==null){const k=1-Math.exp(-14*dt),ax=(-x-o.x)*k,az=(Math.min(-z,-.45)-o.z)*k;o.x+=ax;o.z+=az;o.vx+=(ax/dt-o.vx)*.1;o.vz+=(az/dt-o.vz)*.1}}
 const n=s.R.shots.length,here=q=>q&&q.r===rno()&&q.n===n,plan=(P,k,v,T)=>{const m=hyp(v.x,v.y,v.z)||1,low=P.y<1.3;s.plan={who:o,g:-1,T,P,dx:clamp(P.x+(low?.65:.42),-3.5,3.5),dz:Math.min(-.55,P.z-.3),c:{kind:k},n:[v.x/m,v.y/m,v.z/m]}};
 const turn=s.ph=='their'||(s.ph=='rally'&&s.last==0);
 if(turn){const q=r.cu;const qk=q&&LINK.gm+'/'+q.r+'/'+q.n+'/'+q.k+'/'+q.v;if(here(q)&&NAME[q.k]&&LINK.seen!==qk){LINK.seen=qk;const P=vec(q.P,9),v=vec(q.v,140),d=num(q.d,1);if(P&&v&&d!==null)plan(flip(P),q.k,flip(v),s.t+Math.max(0,d))}
  const h=r.sh;if(here(h)&&NAME[h.k]){const f=vec(h.f,9),v=vec(h.v,140);if(f&&v&&f[2]>0&&f[1]>0){const F=flip(f),W=flip(v);Object.assign(s.sh,F);plan(F,h.k,W,s.t);const sv=n==0;launch(1,{kind:h.k,row:num(h.rw,2)??0,col:num(h.cl,1)??0},{vx:W.x,vy:W.y,vz:W.z},0);planMate();if(sv)say('');if(s.q&&tm=='self')s.q=null,paint()}}}
 const g=r.rs;if(g&&g.r===rno()&&s.last==0&&s.ph=='rally'&&['net','serve','in','out'].includes(g.c))rule(g.w===0?1:0,g.c);
 // 打った球が落ちたのに返事が来ない
 if(s.hold&&s.ph=='rally'){s.hold+=dt/L.ts;if(s.hold>2.5)say('',r.pz?'相手が一時停止中です':'相手の返事を待っています')}else if(s.ph=='their'&&r.pz)say('相手のサーブ','相手が一時停止中です')}
const newId=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
$('omk').onclick=()=>netOpen(newId(),true);
$('ojn').onclick=()=>{const id=$('oid').value.normalize('NFKC').replace(/\D/g,'');if(id.length!=6)return ost('6けたの数字を入力してください。',true);netOpen(id,false)};
$('oid').value=store.get('rid','');$('oid').oninput=e=>store.set('rid',e.target.value.slice(0,12));$('oid').onkeydown=e=>{if(e.key=='Enter')$('ojn').click()};
$('ocx').onclick=()=>{netLeave();ost('')};
const RURL=()=>location.href.split('#')[0]+'#'+LINK.id;
if(window.GAME_ROOM)$('ocp').textContent='招待リンクをコピー';
$('ocp').onclick=()=>navigator.clipboard.writeText(window.GAME_ROOM?RURL():LINK.id).then(()=>ost((window.GAME_ROOM?'招待リンク':'ID')+'をコピーしました。相手を待っています。'),()=>ost('コピーできませんでした。番号を直接伝えてください。'));
setInterval(()=>{if(!LINK.room||!LINK.peer)return;put({pg:Math.round(performance.now())});if(S?.net)netRev()},1000);
// 招待リンク(#ルームID)から来た人は、IDを入れた状態で始める
{const m=/^#(\d{6})$/.exec(location.hash);if(window.GAME_ROOM&&m){$('oid').value=m[1];setTimeout(()=>{$('md').children[2].click();ost('招待されています。「入る」を押すと始まります。')},0)}}
