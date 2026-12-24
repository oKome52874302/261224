// オンライン対戦。シングルス(2人)とダブルス(2〜4人、空きはCPU)
// 席: 0・1=ホスト側のチーム、2・3=相手チーム。シングルスは0と2だけを使う。CPUの席はホストの端末が動かす。
// 決まり: 打った人の端末が打球と「次に取る席」を決め、取る人の端末がネット・アウト・落下を決める。
// どの球にも決める端末が1つしかないので、何人いても判定が食い違わない。
// 位置と打球は「ホスト側が+z」の向きで送り、相手チームの端末では180度回して使う。届いた値はすべて検査する。
const LINK={api:undefined,room:null,host:false,me:null,hostId:null,ps:new Map(),seen:new Map(),gm:0,slot:0,sl:[],cfg:null,team:new Map(),sentB:0};
const num=(v,m)=>typeof v=='number'&&isFinite(v)?clamp(v,-m,m):null;
const vec=(a,m)=>Array.isArray(a)&&a.length==3&&a.every(v=>num(v,m)!==null)?a.map(v=>num(v,m)):null;
const rd=v=>Math.round(v*1e4)/1e4, put=o=>LINK.room?.presence(o).catch(()=>{});
const ost=(t,bad)=>{const e=$('ost');e.textContent=t;e.classList.toggle('bad',!!bad)};
const WHYNOT='この画面からはオンライン対戦に接続できません。公開リンクで開いただけの人やサインインしていない人は、まだ参加できない仕組みです。ページの持ち主から個別に招待してもらい、サインインして開いてください。';
async function netApi(){if(LINK.api)return LINK.api;ost('接続しています…');let a=null;try{a=window.GAME_ROOM?window.GAME_ROOM:window.claude?.use?await Promise.race([window.claude.use('room'),new Promise(r=>setTimeout(()=>r(null),20000))]):null}catch{}
 if(!a){ost(WHYNOT,true);return null}return LINK.api=a}
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), nameOf=r=>typeof r?.nm=='string'?r.nm.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,8):'';
const CLOSED='接続が切れました。', NOROOM=id=>'ルームID '+id+' が見つかりません。番号と、相手が待機中かを確かめてください。';
function lobby(id){$('lob').hidden=!id;$('opn').hidden=!!id;$('rid').textContent=id||''}
async function netOpen(id,host){if(LINK.busy)return;document.activeElement?.blur?.();LINK.busy=true;$('omk').disabled=$('ojn').disabled=true;let again=false;
 try{await netLeave();const a=await netApi();if(!a)return;let r;
  try{r=await(a.p2p?a.join(id,host):a.join('bd2-'+id))}catch(e){if(e?.code=='taken'){again=true;return}if(e?.code=='missing')return ost(NOROOM(id),true);if(e?.message&&a.p2p)return ost(e.message,true);return ost(['not_permitted','not_granted','revoked'].includes(e?.code)?WHYNOT:'部屋に入れませんでした。少し待ってから、もう一度試してください。',true)}
  Object.assign(LINK,{room:r,host,id,me:null,hostId:null,ps:new Map(),seen:new Map(),gm:0,cfg:null,team:new Map(),echo:{},rm:0,left:false});
  put({role:host?'h':'g',v:2,gm:0,nm:$('onm').value.slice(0,8)||null});lobby(id);ost(host?'':'部屋を探しています…');netLobby();
  r.onPeers(c=>netPeers(c.peers),()=>{if(LINK.room===r){LINK.dead=true;if(mode=='home'){netLeave();ost(CLOSED,true)}}});
  if(!host)setTimeout(()=>{if(LINK.room===r&&!LINK.hostId){netLeave();ost(NOROOM(id),true)}},8000)
 }finally{LINK.busy=false;$('omk').disabled=$('ojn').disabled=false;if(again)netOpen(newId(),true)}}
async function netLeave(){const r=LINK.room;LINK.room=null;LINK.dead=false;LINK.hostId=null;lobby('');if(r)try{r.presence({bye:1}).catch(()=>{});await new Promise(q=>setTimeout(q,120));await r.leave()}catch{}}

// ---- 部屋の人の出入り ----
// ps: いま見えている人の状態  seen: 生存確認(最後に合図が変わった時刻・往復時間・見えなくなった時刻)
const alive=id=>{if(id===LINK.me)return!LINK.dead;const q=LINK.seen.get(id),r=LINK.ps.get(id),now=performance.now();return!!q&&!!r&&!r.bye&&!(q.gone&&now-q.gone>6000)&&now-q.at<(r.pz?60000:12000)};
const inMatch=id=>alive(id)&&(id===LINK.me||LINK.ps.get(id).q!==LINK.gm);
function netPeers(list){if(!LINK.room)return;const me=list.find(p=>p.sameTab);if(!me)return;LINK.me=me.peer;const now=performance.now(),ot=list.filter(p=>!p.sameTab&&p.kind=='viewer'&&p.presence&&(p.presence.v===2||p.presence.role)),ids=new Set(ot.map(p=>p.peer));let echo=false;
 for(const p of ot){const r=p.presence;LINK.ps.set(p.peer,r);let q=LINK.seen.get(p.peer);if(!q)LINK.seen.set(p.peer,q={at:now,rtt:140});q.gone=0;
  if(typeof r.pg=='number'&&r.pg!==q.pg){q.pg=r.pg;q.at=now;LINK.echo[p.peer]=r.pg;echo=true}
  const b=r.po&&r.po[LINK.me];if(typeof b=='number'&&b!==q.po){q.po=b;const d=now-b;if(d>0&&d<3000)q.rtt+=(d-q.rtt)*.3}}
 for(const[id,q]of LINK.seen)if(!ids.has(id)){q.gone=q.gone||now;if(!LINK.gm){LINK.seen.delete(id);LINK.ps.delete(id)}}
 if(echo)put({po:{...LINK.echo}});
 if(LINK.host){if(ot.some(p=>p.presence.role=='h'&&p.peer<LINK.me)){netOpenLater();return}}
 else{const h=LINK.hostId?LINK.ps.get(LINK.hostId):null;if(!h){const x=ot.find(p=>p.presence.role=='h'&&p.presence.v===2);if(x)LINK.hostId=x.peer}
  const r=LINK.ps.get(LINK.hostId);if(r){
   if(!LINK.gm&&!inLobby(r)&&(r.run||(Array.isArray(r.lb)&&r.lb.length>=4))){const t=r.run?'この部屋は対戦中です。終わってから入り直してください。':'この部屋は満員です（4人まで）。';netLeave();ost(t,true);return}
   netCfg(r)}}
 netLobby();netRev()}
const netOpenLater=()=>{const t=newId();setTimeout(()=>netOpen(t,true),0)};
const inLobby=r=>Array.isArray(r.lb)&&r.lb.some(a=>Array.isArray(a)&&a[0]===LINK.me);
// 参加者の一覧。ホストが決めて配る
function roster(){if(!LINK.host){const r=LINK.ps.get(LINK.hostId);return Array.isArray(r?.lb)?r.lb.filter(a=>Array.isArray(a)&&typeof a[0]=='string').slice(0,4).map(a=>[a[0],a[1]===1?1:0,nameOf({nm:a[2]})]):[]}
 const T=LINK.team;if(LINK.me&&!T.has(LINK.me))T.set(LINK.me,0);for(const id of[...T.keys()])if(id!==LINK.me&&!alive(id))T.delete(id);
 for(const id of LINK.ps.keys())if(!T.has(id)&&T.size<4&&alive(id)&&LINK.ps.get(id).v===2){const n=t=>[...T.values()].filter(v=>v==t).length;T.set(id,n(1)<=n(0)&&n(1)<2?1:n(0)<2?0:1)}
 return[...T].map(([id,t])=>[id,t,id===LINK.me?nameOf({nm:$('onm').value}):nameOf(LINK.ps.get(id))])}
function netLobby(){if(!LINK.room||!LINK.me)return;const R=roster(),key=JSON.stringify([R,mode=='play']);if(key===LINK.lkey&&LINK.lroom===LINK.room)return;LINK.lkey=key;LINK.lroom=LINK.room;if(LINK.host)put({lb:R});
 const box=$('mem');box.textContent='';for(const t of[0,1]){const c=document.createElement('div'),h=document.createElement('b');h.textContent='チーム'+'AB'[t];c.append(h);
  const L=R.filter(a=>a[1]===t);L.forEach(a=>{const i=R.indexOf(a),b=document.createElement(LINK.host?'button':'span');b.className='mb';b.textContent=(a[2]||'プレイヤー'+(i+1))+(a[0]===LINK.me?'（自分）':'');if(LINK.host){b.setAttribute('aria-label',b.textContent+'を反対のチームへ移す');if(LINK.pick===a[0])b.classList.add('pk');b.onclick=()=>{const T=LINK.team,k=LINK.pick;LINK.pick=null;if(k&&k!==a[0]&&T.has(k)&&T.get(k)!==t){T.set(k,t);T.set(a[0],1-t);ost('入れ替えました。')}else if(k===a[0])ost('');else if(R.filter(q=>q[1]===1-t).length>=2){LINK.pick=a[0];ost('入れ替える相手を、反対のチームから選んでください。')}else{T.set(a[0],1-t);ost('')}LINK.lkey='';netLobby()}}c.append(b)});
  for(let i=L.length;i<2;i++){const e=document.createElement('span');e.className='mb cpu';e.textContent='空き';c.append(e)}box.append(c)}
 $('hs').hidden=!LINK.host;$('gwt').hidden=LINK.host||!LINK.hostId;if(!LINK.host&&LINK.hostId&&$('ost').textContent.startsWith('部屋を探して'))ost('');
 $('ogs').disabled=R.length!=2;$('ogd').disabled=R.length<2;$('ohn').textContent=R.length<2?'相手が入ると始められます。':R.length==2?'シングルスか、CPUを2人入れたダブルスを選べます。':R.length==3?'ダブルスの空き1人はCPUが入ります。名前を押すとチームを移せます。':'4人そろいました。名前を2人続けて押すと、チームを入れ替えられます。'}

// ---- 試合を始める ----
// 席の人の名前。名前なしの人は部屋での番号で呼ぶ
const nmOf=x=>{if(!x)return'';if(x==='ai')return'CPU';const R=roster(),i=R.findIndex(a=>a[0]===x);return(R[i]&&R[i][2])||(i<0?'プレイヤー':'プレイヤー'+(i+1))};
const nmClean=a=>[0,1,2,3].map(i=>typeof a?.[i]=='string'?a[i].replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,8):'');
// 名札と文章に使う名前を、自分から見た並びに直す
function netTags(){const n=i=>LINK.sl[i]==='ai'?'CPU':LINK.nm[i]||'相手',t=1-teamMe();S.tag={m:S.dbl?n(LINK.slot^1):'',os:S.os.map((_,i)=>n(t*2+i))}}
function netHostStart(db,sl){const c={gm:LINK.gm+1,lv:lvi,pt:goal,srv:Math.random()<.5?0:1,db:db?1:0,sl,nm:sl.map(x=>nmOf(x))};if(LINK.cfg&&LINK.keep){c.lv=LINK.cfg.lv;c.pt=LINK.cfg.pt}LINK.keep=false;put({cfg:c,run:1});netStart(c)}
function hostGo(db){const R=roster(),mine=R.find(a=>a[0]===LINK.me),me=R.filter(a=>a[1]===mine[1]&&a!==mine).map(a=>a[0]),ot=R.filter(a=>a[1]!==mine[1]).map(a=>a[0]);
 if(!db){if(R.length!=2)return;return netHostStart(false,[LINK.me,null,R.find(a=>a!==mine)[0],null])}
 if(R.length<2)return;netHostStart(true,[LINK.me,me[0]||'ai',ot[0]||'ai',ot[1]||'ai'])}
// ホストから配られた試合の設定を読む(ホスト以外)
function netCfg(r){const c=r.cfg;if(!c||!Number.isInteger(c.gm)||!Array.isArray(c.sl)||c.sl.length!=4||!c.sl.every(x=>x===null||(typeof x=='string'&&x.length<80)))return;
 if(c.gm>LINK.gm&&r.run){const i=c.sl.indexOf(LINK.me);if(i<0){return}const lv=num(c.lv,4);netStart({gm:c.gm,lv:Math.max(0,Math.round(lv??0)),pt:[5,11,21].includes(c.pt)?c.pt:5,srv:c.srv===1?1:0,db:c.db===1?1:0,sl:c.sl,nm:c.nm})}
 else if(c.gm===LINK.gm&&S?.net)c.sl.forEach((x,i)=>{if(x==='ai'&&LINK.sl[i]!=='ai'&&i!==LINK.slot){LINK.sl[i]='ai';if(mode=='play')netTags(),note('抜けた人の代わりにCPUが入ります',1.6)}})}
function netStart(c){Object.assign(LINK,{gm:c.gm,cfg:c,sl:[...c.sl],nm:nmClean(c.nm),slot:c.sl.indexOf(LINK.me),rm:0,cu:'',shs:[],beh:0,over:false,cueK:''});const now=performance.now();for(const q of LINK.seen.values())q.at=now;
 put({gm:c.gm,sh:null,rs:null,cu:null,rm:null,pz:null,q:null,gs:null,b:null});ost('');inp.x=inp.z=0;dbl=!!c.db;const T=LINK.slot>>1;LINK.f=T?-1:1;newMatch({lv:c.lv,pt:c.pt,srv:c.srv===T?0:1,net:true,odd:LINK.slot&1});netTags();serveSay();show('play')}

// ---- 席と体の対応 ----
const teamMe=()=>LINK.slot>>1, slotOf=b=>b===S.p?LINK.slot:b===S.m?LINK.slot^1:(1-teamMe())*2+S.os.indexOf(b);
const bodyOf=i=>i===LINK.slot?S.p:(i>>1)===teamMe()?S.m:S.os[i&1];
const ownS=i=>i===LINK.slot||(LINK.host&&LINK.sl[i]==='ai'), ownB=b=>ownS(slotOf(b));
const srcOf=i=>LINK.sl[i]==='ai'?LINK.hostId:LINK.sl[i];
const can3=a=>[rd(LINK.f*a[0]),rd(a[1]),rd(LINK.f*a[2])], loc=a=>({x:LINK.f*a[0],y:a[1],z:LINK.f*a[2]});
const rno=()=>S.score[0]+S.score[1];
const lastTo=()=>{const R=S.R.shots;return R.length?R[R.length-1].to:slotOf(S.server)};

// ---- 打球が決まった直後(自分の端末の球も、届いた球も) ----
function netAfter(by,who){const s=S,A=s.R.shots,R=A[A.length-1],g=by==0?-1:1,cands=by==0?s.os:s.dbl?[s.p,s.m]:[s.p],first=A.length==1;let b=null;const rc=LINK.rcv;
 if(rc){const x=rc.to;if(Number.isInteger(x)&&x>=0&&x<4&&cands.includes(bodyOf(x)))b=bodyOf(x)}
 if(!b){if(first)b=s.recv;else{let bs=-1e9;for(const q of cands){const ai=LINK.sl[slotOf(q)]==='ai',it=intercept(s.pts,q,g,ai?L.v:PV,.25),sc=it?(it.ok?0:-5)-dist(q,it):-99;if(sc>bs){bs=sc;b=q}}}}
 R.to=slotOf(b);if(by==1)R.mine=b===s.p;
 if(!rc){const v=R.v;LINK.shs=[...LINK.shs,{r:rno(),n:A.length-1,s:slotOf(by==0?(who?s.m:s.p):s.os[who]),to:R.to,f:can3([R.from.x,R.from.y,R.from.z]),v:can3([v.vx,v.vy,v.vz]),k:R.kind,rw:R.row,cl:R.col}].slice(-3);put({sh:LINK.shs})}
 let pl=null;if(b!==s.p&&ownB(b)){const it=intercept(s.pts,b,g,L.v,L.react);if(it)pl=mkPlan(b,g,it,goesOut()&&Math.random()<L.leave)}
 if(g<0){s.o=b;s.plan=pl}else{s.mp=pl;if(s.dbl&&!first)s.call={t:s.t+.12*L.ts,x:R.mine?'お願い！':'まかせて！'}}}
function netResult(w,c){put({rs:{r:rno(),n:S.R.shots.length,w:w==0?teamMe():1-teamMe(),c}})}
const netState=()=>put({gs:{r:rno(),sc:teamMe()?[S.score[1],S.score[0]]:[...S.score],sv:S.srv==0?teamMe():1-teamMe(),ps:teamMe()?[S.pos[1],S.pos[0]]:[...S.pos]}});
// 打つ直前のラケット面を先に知らせる。ほかの人はこれを読んで動く
const sendCue=(b,d,P,v,k)=>put({cu:{r:rno(),n:S.R.shots.length,s:slotOf(b),d:rd(Math.max(0,d)),P:can3([P.x,P.y,P.z]),v:can3([v.vx,v.vy,v.vz]),k}});
function netCue(){const s=S,at=ideal();if(at==null||at-s.t>.5)return;const key=rno()+'/'+s.R.shots.length+'/'+s.q.i;if(LINK.cu===key)return;LINK.cu=key;const u=at-s.tHit,P=s.pts.reduce((a,b)=>Math.abs(b.t-u)<Math.abs(a.t-u)?b:a),c=choose({x:P.x,y:P.y,z:off(P.y,P.z)},s.q.row,s.q.col,-1);sendCue(s.p,at-s.t,P,c.v,c.kind)}
function servePlan(b,g){const s=S,pl={serve:true,who:b,g,T:s.t+(.9+Math.random()*1.1)*L.ts,P:{x:b.x+g*.35,y:1.12,z:b.z-g*.45,t:0},dx:b.x,dz:b.z,go:1e9};if(g<0)s.plan=pl;else s.mp=pl}

// ---- 毎tick ----
function netEnd(t){if(LINK.over)return;LINK.over=true;say(t,'');setTimeout(()=>{if(!LINK.over||!S?.net||mode=='home'||mode=='rev')return;if(S.rallies.length)finish();else{netBack();ost(t+'。',true)}},1800)}
function netTick(dt){const s=S,now=performance.now();if(LINK.over)return;
 if(now-LINK.sentB>45){LINK.sentB=now;const b={};for(const q of[s.p,s.m,...s.os])if(q&&ownB(q))b[slotOf(q)]=[rd(LINK.f*q.x),rd(LINK.f*q.z)];put({b})}
 // 抜けた人の扱い: ホストが抜けたら終わり、シングルスも終わり、ダブルスはCPUに交代
 if(!LINK.room||LINK.dead)return netEnd(CLOSED.slice(0,-1));
 for(let i=0;i<4;i++){const id=LINK.sl[i];if(!id||id==='ai'||id===LINK.me||inMatch(id))continue;
  if(!s.dbl)return netEnd('相手が退出しました');if(id===LINK.hostId)return netEnd('ホストが退出しました');
  if(LINK.host){LINK.sl[i]='ai';LINK.cfg={...LINK.cfg,sl:[...LINK.sl]};put({cfg:LINK.cfg});netTags();note('抜けた人の代わりにCPUが入ります',1.6)}}
 // みんなの位置
 if(s.ph!='set')for(let i=0;i<4;i++){const src=LINK.sl[i]&&!ownS(i)&&LINK.ps.get(srcOf(i));if(!src||src.gm!==LINK.gm||!src.b)continue;const a=src.b[i];if(!Array.isArray(a))continue;const x=num(a[0],4),z=num(a[1],8),o=bodyOf(i);if(x===null||z===null||!o)continue;
  const g=o===s.m?1:-1,tx=LINK.f*x,tz=g*Math.max(.45,g*LINK.f*z),k=1-Math.exp(-14*dt),ax=(tx-o.x)*k,az=(tz-o.z)*k;o.x+=ax;o.z+=az;o.vx+=(ax/dt-o.vx)*.1;o.vz+=(az/dt-o.vz)*.1}
 // CPUのサーブ(途中で交代した時も)
 if(s.ph=='their'&&s.server!==s.p&&ownB(s.server)&&!(s.srv==0?s.mp:s.plan)?.serve)servePlan(s.server,s.srv==0?1:-1);
 // 次に打つ席が自分の端末でなければ、その人の端末から届くのを待つ
 const live=s.ph=='their'||s.ph=='rally';
 if(live){const n=s.R.shots.length,to=lastTo(),r=!ownS(to)&&LINK.ps.get(srcOf(to));
  if(r&&r.gm===LINK.gm){const b=bodyOf(to),g=(to>>1)===teamMe()?1:-1,R0=rno(),mk=(P,k,v,T)=>{const m=hyp(v.x,v.y,v.z)||1,low=P.y<1.3,pl={who:b,g,T,P,dx:clamp(P.x-g*(low?.65:.42),-3.5,3.5),dz:g*Math.max(.55,Math.abs(P.z)+.3),c:{kind:k},v:null,n:[v.x/m,v.y/m,v.z/m],done:true};if(g<0){s.plan=pl;s.o=b}else s.mp=pl};
   const q=r.cu;if(q&&q.r===R0&&q.n===n&&q.s===to&&NAME[q.k]){const key=[LINK.gm,q.r,q.n,q.k,q.v].join();if(LINK.cueK!==key){LINK.cueK=key;const P=vec(q.P,9),v=vec(q.v,140),d=num(q.d,1);if(P&&v&&d!==null)mk(loc(P),q.k,loc(v),s.t+Math.max(0,d))}}
   const h=Array.isArray(r.sh)&&r.sh.find(a=>a&&a.r===R0&&a.n===n&&a.s===to);if(h&&NAME[h.k]){const f=vec(h.f,9),v=vec(h.v,140);if(f&&v&&f[1]>0){const F=loc(f),W=loc(v);if(F.z*g>0){
     Object.assign(s.sh,F);mk(F,h.k,W,s.t);LINK.rcv=h;launch(g>0?0:1,{kind:h.k,row:Math.round(num(h.rw,2)??0),col:Math.round(num(h.cl,1)??0)},{vx:W.x,vy:W.y,vz:W.z},g>0?1:to&1);LINK.rcv=null;if(n==0)say('');if(s.q&&tm=='self')s.q=null,paint()}}}
   else{const e=r.rs;if(e&&s.ph=='rally'&&e.r===R0&&e.n===n&&['net','serve','in','out'].includes(e.c))rule(e.w===teamMe()?0:1,e.c)}}
  if(s.hold&&s.ph=='rally'){s.hold+=dt/L.ts;if(s.hold>2.5&&r)say('',r.pz?'次に打つ人が一時停止中です':'次に打つ人の返事を待っています')}else if(s.ph=='their'&&r&&r.pz)say('','サーブの人が一時停止中です')}
 // 自分だけ遅れた時は、進んでいる人の得点に合わせる
 let ah=null;for(const r of LINK.ps.values())if(r.gm===LINK.gm&&r.gs&&Number.isInteger(r.gs.r)&&r.gs.r>rno()&&r.gs.r<70&&(!ah||r.gs.r>ah.r))ah=r.gs;
 if(!ah||s.ph=='end'||s.ph=='set')LINK.beh=0;else{LINK.beh=LINK.beh||now;if(now-LINK.beh>1800){LINK.beh=0;const ok=a=>Array.isArray(a)&&a.length==2&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=30);if(ok(ah.sc)&&ok(ah.ps)&&ah.sc[0]+ah.sc[1]===ah.r){const t=teamMe();s.score=[ah.sc[t],ah.sc[1-t]];s.pos=[ah.ps[t]&1,ah.ps[1-t]&1];s.srv=ah.sv===t?0:1;if(over())finish();else startRally()}}}}

// ---- 試合のあと ----
function netRev(){if(mode!='rev'||!S?.net)return;const b=$('again'),H=[...new Set(LINK.sl.filter(x=>x&&x!=='ai'))],on=H.filter(alive),want=on.filter(id=>id===LINK.me?LINK.rm:LINK.ps.get(id)?.rm===LINK.gm+1),hostOk=LINK.host||alive(LINK.hostId),solo=on.length<2;
 $('toh').textContent='部屋に戻る';b.disabled=!hostOk||solo||!!LINK.rm;b.textContent=!hostOk?'ホストが退出しました':solo?'ほかの人が退出しました':LINK.rm?`返事を待っています（${want.length}/${on.length}）`:want.length?`再戦を受ける（${want.length}/${on.length}）`:'同じ組み合わせで再戦';
 if(LINK.host&&!solo&&want.length===on.length){LINK.keep=true;netHostStart(S.dbl,LINK.sl.map(x=>x&&x!=='ai'&&!alive(x)?'ai':x))}}
function netRematch(){LINK.rm=LINK.gm+1;put({rm:LINK.rm});netRev()}
// 振り返りから部屋へ戻る。部屋はそのままで、ホストが次を始められる
function netBack(){S.net=false;put({rm:null,q:LINK.gm,...(LINK.host?{run:null}:{})});if(!LINK.room||LINK.dead||(!LINK.host&&!alive(LINK.hostId))){netLeave();ost('部屋は閉じられました。',true)}LINK.lkey='';show('home');netLobby()}

const newId=()=>String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
$('omk').onclick=()=>netOpen(newId(),true);
$('ojn').onclick=()=>{const id=$('oid').value.normalize('NFKC').replace(/\D/g,'');if(id.length!=6)return ost('6けたの数字を入力してください。',true);netOpen(id,false)};
$('oid').value=store.get('rid','');$('oid').oninput=e=>store.set('rid',e.target.value.slice(0,12));$('oid').onkeydown=e=>{if(e.key=='Enter')$('ojn').click()};
$('onm').value=store.get('nm','');$('onm').oninput=e=>{store.set('nm',e.target.value.slice(0,8));if(LINK.room){put({nm:e.target.value.slice(0,8)||null});netLobby()}};
$('ogs').onclick=()=>hostGo(false);$('ogd').onclick=()=>hostGo(true);
$('ocx').onclick=()=>{netLeave();ost('')};
const RURL=()=>location.href.split('#')[0]+'#'+LINK.id;
if(window.GAME_ROOM)$('ocp').textContent='招待リンクをコピー';
if(window.GAME_ROOM&&!window.GAME_ROOM.relay)$('oip').hidden=false;
$('ocp').onclick=()=>navigator.clipboard.writeText(window.GAME_ROOM?RURL():LINK.id).then(()=>ost((window.GAME_ROOM?'招待リンク':'ID')+'をコピーしました。'),()=>ost('コピーできませんでした。番号を直接伝えてください。'));
setInterval(()=>{if(!LINK.room)return;put({pg:Math.round(performance.now())});if(mode=='home'){netLobby();if(!LINK.host&&LINK.hostId&&!alive(LINK.hostId)){netLeave();ost('ホストが部屋を閉じました。',true)}}netRev()},1000);
// 招待リンク(#ルームID)から来た人は、IDを入れた状態で始める
{const m=/^#(\d{6})$/.exec(location.hash);if(window.GAME_ROOM&&m){$('oid').value=m[1];setTimeout(()=>{$('md').children[2].click();ost('招待されています。「入る」を押すと参加します。')},0)}}
