const $=i=>document.getElementById(i), store={get(k,d){try{return JSON.parse(localStorage.getItem('bd-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('bd-'+k,JSON.stringify(v))}catch{}}};
let lvi=clamp(store.get('lv5',[0,2,4][store.get('lv',0)]??0)|0,0,4), goal=[5,11,21].includes(store.get('pt',5))?store.get('pt',5):5, snd=store.get('snd',true), md=['s','d','o','p'].includes(store.get('md'))?store.get('md'):store.get('dbl',false)?'d':'s', dbl=md=='d';
let drill=DR[store.get('dr','corner')]?store.get('dr','corner'):'corner';
let hand=store.get('hand','r')=='l'?'l':'r';
let ct=store.get('ct','flick')=='pad'?'pad':'flick';
let tm=store.get('tm2','auto')=='self'?'self':'auto';
let L=LV[lvi], mode='home', S=null, inp={x:0,z:0}, keys={}, actx=null;
const body=(x,z)=>({x,z,vx:0,vz:0}), at0=b=>({x:b.x,z:b.z});
// p=自分 m=パートナー os=相手(1か2人) o=いま打つ相手。s.plan=相手側の打つ予定, s.mp=パートナーの打つ予定
function newMatch(c){const l=c?c.lv:lvi;L=LV[l];PV=L.pv;HW=dbl?3.05:2.59;CX=dbl?2.55:2.2;const os=dbl?[body(-1,-3.4),body(1,-3.4)]:[body(0,-3.4)];
 S={dbl,net:!!c?.net,odd:c?.odd||0,goal:c?c.pt:goal,score:[0,0],srv:c?c.srv:Math.random()<.5?0:1,rallies:[],t:0,p:body(0,3.4),m:dbl?body(1,4.5):null,os,o:os[0],pos:[0,0],att:[true,true],sh:{x:0,y:1,z:-2,vx:0,vy:0,vz:0},yw:0,pt:-.05,cd:0,nt:0,rg:-1,ms:0,q:null,n:0,hold:0,lvl:l,drill:c?.drill?{k:c.drill,i:0,deck:c.drill=='tut'?[]:drillDeck(DR[c.drill])}:null};startRally()}
function startRally(){if(S.drill)return S.drill.k=='tut'?tutStep():drillRally();const s=S,even=s.score[s.srv]%2==0,e=even?1:-1; // 偶数はサーバーから見て右
 s.ph='set';s.phT=s.t+1;s.q=s.plan=s.mp=s.pts=s.last=s.call=null;s.live=s.netted=false;s.hold=0;s.cd=s.nt=0;s.rg=-1;s.side=e;s.att=[true,true];s.set=[];
 // ダブルス: pos[側]=右コートにいる人。サーブ側が得点した時だけ左右を入れ替える
 const pick=side=>s.dbl?(even?s.pos[side]:1-s.pos[side]):0, mine=s.odd?[s.m,s.p]:[s.p,s.m], sv=pick(s.srv), rc=pick(1-s.srv);
 const sx=s.srv==0?1:-1,A=s.srv==0?mine:s.os,B=s.srv==0?s.os:mine;s.server=A[sv];s.recv=B[rc];s.o=s.srv==0?s.recv:s.server;
 s.set.push([A[sv],.5*e*sx,2.5*sx],[B[rc],-1.1*e*sx,-(s.dbl?3.05:3.5)*sx]);if(s.dbl)s.set.push([A[1-sv],-.3*e*sx,4.7*sx],[B[1-rc],.9*e*sx,-4.8*sx]);
 s.R={srv:s.srv,sd:e,t0:s.t,snaps:[],shots:[]};hud();
 serveSay()}
// サーブの案内。オンラインでは名前で呼ぶ
function serveSay(){const s=S,meS=s.server==s.p,meR=s.recv==s.p,nm=b=>{const t=s.tag&&(b==s.m?s.tag.m:s.tag.os[s.os.indexOf(b)]);return t?escT(t):b==s.m?'パートナー':'相手'};say(meS?'あなたのサーブ':nm(s.server)+'のサーブ',s.dbl&&s.srv==1?'受けるのは'+(meR?'あなた':nm(s.recv)):'')}
const escT=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const say=(a,b)=>{$('msg').innerHTML=a||b?`<b>${a}</b><span${a?'':' style="font-size:24px;font-weight:900"'}>${b||''}</span>`:''};
function hud(){$('score').style.visibility=S.drill?.k=='tut'?'hidden':'';$('n0').textContent=S.drill?'成功':'あなた';$('n1').textContent=S.drill?'失敗':'相手';$('s0').textContent=S.score[0];$('s1').textContent=S.score[1];$('sv0').className=!S.drill&&S.srv==0?'on':'';$('sv1').className=!S.drill&&S.srv==1?'on':'';paint()}
const paint=()=>[...$('pad').children].forEach((b,i)=>b.classList.toggle('on',!!S?.q&&S.q.i==i));
function press(i){if(mode!='play'||!S||S.ph=='end'||S.ph=='set')return;if(tm=='self'&&S.ph!='mine'){if(S.q||S.t<S.cd)return;if(S.ph!='rally'||S.last!=1){S.ms=.8;return}}S.q={i,row:i/3|0,col:i%3-1,t:S.t};if(tm=='self'&&S.ph=='rally')S.ms=.6;paint()}
function hitSnd(p){if(!snd||!actx)return;const n=actx.sampleRate*.07|0,b=actx.createBuffer(1,n,actx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/n*9);const s=actx.createBufferSource(),f=actx.createBiquadFilter(),g=actx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=1100+900*p;f.Q.value=1.2;g.gain.value=.5+.8*p;s.connect(f);f.connect(g);g.connect(actx.destination);s.start()}
const UPK={lob:1,clear:1,slong:1}, HARD={smash:1,drive:1,push:1};
// ダブルスの自分の理想の位置。攻め=前後、守り=左右
function homeMe(){const s=S;if(!s.dbl)return{x:0,z:3.4};if(s.att[0])return s.m.z>3.7?{x:0,z:2.6,f:'前'}:{x:0,z:4.8,f:'後ろ'};const r=s.m.x<0;return{x:r?1.4:-1.4,z:3.9,f:r?'右':'左'}}
function launch(by,c,v,who=0){const s=S,sh=s.sh,from={x:sh.x,y:Math.max(.1,sh.y),z:sh.z};Object.assign(sh,from,v);s.pts=path(from,v);s.hold=0;s.tHit=s.t;s.last=by;s.ph='rally';s.live=true;s.netted=false;
 const e=s.pts[s.pts.length-1],h=homeMe();s.R.shots.push({by,who,t:s.t,kind:c.kind,row:c.row,col:c.col,tx:c.tx,tz:c.tz,from,v,land:{x:e.x,z:e.z},T:e.t,p:at0(s.p),m:s.m&&at0(s.m),o:at0(by==1?s.os[who]:s.o),os:s.os.map(q=>({x:q.x,z:q.z,vx:q.vx,vz:q.vz})),h,att:s.att[0],cand:c.cand});
 s.att[by]=!UPK[c.kind];if(UPK[c.kind])s.att[1-by]=true;else if(HARD[c.kind])s.att[1-by]=false;hitSnd(AMP[c.kind]>.6?1:.2);if(s.net)netAfter(by,who)}
function serveShot(p,row,col,side,e){const long=row==0,kind=long?'slong':'sshort',tx=-e*(1.3+col*e*-.75),d=long?(dbl?5.45:6.05):2.45;return{kind,row:long?0:2,col,tx,tz:side*d,v:solve(p,tx,side*d,kind)}}
// 打てる度合い。2.35mの高さで体の近くが最高
const val=(x,y,z,px,pz)=>{const d=hyp(x-px,z-pz);return d<L.reach&&y<HMAX&&y>.12&&z>.08?2.35+Math.min(0,y-2.35)-Math.max(0,y-2.35)*.5-Math.max(0,d-.75)*.5+.4:0};
// 今の動きのまま行った時の、一番良い打点の時刻
function ideal(){const s=S,a=s.t-s.tHit;let b=0,at=null;for(const c of s.pts){const u=clamp(c.t-a,0,.35),q=val(c.x,c.y,c.z,s.p.x+s.p.vx*u,s.p.z+s.p.vz*u);if(q>b+.01){b=q;at=s.tHit+c.t}}return at}
const note=(t,d=.7)=>{say('',t);S.nt=S.t+d*L.ts};
function whiff(){const s=S,at=ideal(),R=s.R.shots[s.R.shots.length-1],er=at==null?null:(s.q.t-at)/L.ts;if(R.mine)R.whiff={er};s.q=null;s.cd=s.t+.3*L.ts;s.ms=1;paint();note('空振り'+(er==null?'（届かない）':er<0?'（早い）':'（遅い）'))}
function meHit(){const s=S,q=s.q,sh=s.sh;sh.z=off(sh.y,sh.z);const p={x:sh.x,y:sh.y,z:sh.z};const c=choose(p,q.row,q.col,-1);c.cand=true; // 配球の比較は、打った瞬間に重くならないよう振り返りで計算する
 const d=hyp(sh.x-s.p.x,sh.z-s.p.z),bad=.25+Math.max(0,d-.7)*.7+Math.max(0,.9-sh.y)*.5+hyp(s.p.vx,s.p.vz)*.05;
 let v=c.v,er=null,b2=bad;if(tm=='self'){const at=ideal();er=at==null?0:(q.t-at)/L.ts;const o=clamp((Math.abs(er)-.07)/.16,0,1)*L.tw,g=(er<0?-1:1),gs=hand=='l'?-g:g;b2+=o*.7;
  v={vx:v.vx+gs*o*.16*Math.abs(v.vz),vz:v.vz*(1-g*o*.08),vy:v.vy*(1-g*o*.08)}} // 早い=左へ引っかけて長め、遅い=右へ流れて短め(右利き)
 let jv=jitter(v,b2);if(!clears(p,jv)&&clears(p,c.v)&&(L.easy||q.row==0||b2<.8))jv=c.v; // 無理のない打点ならネットにしない
 {const a=path(p,jv).pop(),b=path(p,c.v).pop();if(!isIn(a.x,a.z)&&isIn(b.x,b.z)&&(L.easy||b2<.55))jv=c.v} // ラインぎわを狙っても、良い打点ならアウトにしない
 launch(0,c,jv);Object.assign(s.R.shots[s.R.shots.length-1],{bad,er});if(er!=null){note(Math.abs(er)<=.07?'ぴったり':er<0?'早い':'遅い',.5);if(Math.abs(er)<=.07)hitSnd(1);try{navigator.vibrate?.(Math.abs(er)<=.07?25:10)}catch{}}s.ms=1;s.q=s.mp=null;paint();planOpp()}
function badServe(e,srv,side){if(S.drill)return false;const sz=srv==0?-1:1,sx=srv==0?-side:side; // 対角のサービスコート
 return e.z*sz<SSL-.03||e.x*sx<-.03||(dbl&&e.z*sz>5.95)}
// AIが打ちに行く予定を作る。g=-1:相手側 1:パートナー
function mkPlan(who,g,it,leave){it={...it,z:off(it.y,it.z)};const low=it.y<1.3;return{who,g,T:S.t+it.t,P:it,dx:clamp(it.x-g*(low?.65:.42),-3.5,3.5),dz:g*Math.max(.55,Math.abs(it.z)+(low?.35:.25)),go:S.t+L.react,leave}}
const goesOut=()=>{const s=S,e=s.pts[s.pts.length-1];return!isIn(e.x,e.z)||(s.R.shots.length==1&&badServe(e,s.R.srv,s.side))};
const dist=(b,it)=>hyp(b.x-it.x,b.z-it.z);
function planOpp(){if(S.net)return;if(S.drill){S.plan=null;return}const s=S,first=s.R.shots.length==1;s.plan=null;let best=null;
 for(const b of first?[s.recv]:s.os){const it=intercept(s.pts,b,-1,L.v,L.react);if(!it)continue;const sc=(it.ok?0:-5)-dist(b,it);if(!best||sc>best.sc)best={sc,b,it}}
 if(!best)return;s.o=best.b;s.plan=mkPlan(best.b,-1,best.it,goesOut()&&Math.random()<L.leave)}
// 相手の球を自分とパートナーのどちらが取るか
var SVFLUB=.08, DESPB=.18; // サーブを外す確率／パートナーが無理に拾いにいく確率の下限
// 同じ球種が続いた回数。ネット前の打ち合いが延々と続くのを止めるのに使う
const netRun=()=>{const a=S.R.shots;let n=0;for(let i=a.length-1;i>=0&&/^(net|block)$/.test(a[i].kind);i--)n++;return n};
// 担当は陣形で決まる。攻めの前後なら深さ、守りの左右なら左右で分ける
function owner(ref){const s=S;
 if(s.att[0]){const iFront=s.p.z<s.m.z;return(Math.abs(ref.z)<3.3)==iFront?0:1}
 const iLeft=s.p.x<s.m.x;return(ref.x<0)==iLeft?0:1}
function planMate(){if(S.net)return;const s=S,R=s.R.shots[s.R.shots.length-1];R.mine=true;if(!s.dbl)return;s.mp=null;
 const a=intercept(s.pts,s.p,1,PV,.25),b=intercept(s.pts,s.m,1,L.v,L.react);
 if(s.R.shots.length==1){const mt=s.recv==s.m;R.mine=!mt;if(mt&&b)s.mp=mkPlan(s.m,1,b,goesOut()&&Math.random()<.85);return}
 // 二人の真ん中から、同じ速さ・同じ反応で見た落下点。ここを基準にすると、
 // プレイヤーとAIの能力差で担当が入れ替わらない
 const ref=intercept(s.pts,{x:(s.p.x+s.m.x)/2,z:(s.p.z+s.m.z)/2},1,5,.25)||b||a;
 let mate=false,dp=9,dm=9;
 if(ref){dp=dist(s.p,ref);dm=dist(s.m,ref);mate=owner(ref)==1;
  if(mate&&dp+.7<dm)mate=false;else if(!mate&&dm+.7<dp)mate=true}
 // 担当が届かない球は、もう一方が近い時だけ出る。
 // 能力差だけで担当が入れ替わらないよう、距離の条件を必ず付ける
 if(mate&&!(b&&b.ok)&&a&&a.ok&&dp<dm)mate=false;
 else if(!mate&&!(a&&a.ok)&&b&&b.ok&&dm<dp)mate=true;
 R.mine=!mate;
 if(mate&&b)s.mp=mkPlan(s.m,1,b,goesOut()&&Math.random()<.85);
 else if(!mate&&ref&&dp>2.2&&!goesOut()&&Math.random()<DESPB+s.lvl*.08){
  // 自分の球でも、遠くて間に合わなかった時はパートナーが無理にでも拾いにいく。
  // 自分が打つはずだった時刻より後ろで迎えるので、自分が打てた時は出番がない
  const c=intercept(s.pts,s.m,1,L.v*1.35,Math.max(.1,L.react*.5),a?a.t+.06:0);
  if(c&&dist(s.m,c)<3.4){s.mp=mkPlan(s.m,1,c,false);s.mp.desp=true}}
 s.call={t:s.t+Math.min(.22,L.react)*L.ts,x:mate?'まかせて！':'お願い！'}}
function decide(pl){const s=S,P=pl.P,g=pl.g,b=pl.who,at={x:P.x,y:P.y,z:P.z},no=g<0?L.noise:.55;if(pl.fix)pl.c=pl.fix;else if(pl.serve)pl.c=serveShot(at,Math.random()<(s.dbl?.25:.45)?0:2,Math.round(rnd()*1.4),-g,g*s.side);
 else{const df=g<0?(s.m?[s.p,s.m]:[s.p]):s.os,o=options(at,df,-g,g<0?PV*.85:L.v,g<0?.28:L.react,b),mix=s.dbl?{clear:.35,lob:.4,drive:.3,block:.2,smash:.35,push:.2}:{clear:.75,lob:.4,drive:.15,block:.1};
  const nr=netRun();if(pl.desp){mix.lob=(mix.lob||0)+.9;mix.block=(mix.block||0)+.6;mix.smash=-1;mix.drop=-.6}
  for(const a of o){a.r.score+=(mix[a.kind]||0)*Math.random()*1.3;
   // ネット前の打ち合いは、現実には何本も続かない。続くほど選びにくくする
   if(a.kind=='net'){a.r.score-=nr*.35;
    if(a.col&&Math.sign(a.tx)!=Math.sign(at.x)&&Math.abs(at.x)>.6)a.r.score-=.55+nr*.25}
   else if(nr>=2&&/^(lob|clear|push|drive)$/.test(a.kind))a.r.score+=.4}
  o.sort((a,b)=>b.r.score-a.r.score);const T=g<0?L.temp:.2,w=o.map(a=>Math.exp((a.r.score-o[0].r.score)/T));let r=Math.random()*w.reduce((a,b)=>a+b);let i=0;while(i<8&&(r-=w[i])>0)i++;pl.c=o[i]}
 const stretch=pl.serve?0:Math.max(0,hyp(pl.dx-b.x,pl.dz-b.z)-.3);
 const flub=pl.serve&&!s.drill&&Math.random()<SVFLUB; // たまにサーブを外す
 pl.v=jitter(pl.c.v,(pl.serve?.35:1)*no*(.7+stretch*.6+Math.max(0,.8-P.y)*.6)*(pl.desp?1.5:1));
 // 外す時は、狙い自体を短すぎる（ネット）か長すぎる（ライン外）所に置く
 if(flub){const c=pl.c,tz=c.tz*(Math.random()<.5?.42:1.2),w=solve(at,c.tx,tz,c.kind);if(w)pl.v=jitter(w,.2)}
 if((g>0||pl.fix)&&!clears(at,pl.v)&&!flub)pl.v=pl.c.v;if(pl.fix){const e=path(at,pl.v).pop();if(!isIn(e.x,e.z))pl.v=pl.c.v}const m=hyp(pl.v.vx,pl.v.vy,pl.v.vz);pl.n=[pl.v.vx/m,pl.v.vy/m,pl.v.vz/m]}
function award(w,why){const s=S;if(s.ph=='end')return;s.ph='end';s.phT=s.t+(s.drill?.9:1.7)*L.ts;s.live=false;s.nt=0;s.call=null;s.rg=-1;s.q=null;s.R.end=s.t;s.R.win=w;s.R.why=why;s.score[w]++;if(w==s.srv)s.pos[w]=1-s.pos[w];s.srv=w;s.R.score=[...s.score];s.rallies.push(s.R);if(s.net)netState();hud();say(s.drill?(w==0?'成功':'失敗'):w==0?'ポイント':'失点',s.drill&&w==0?'':why)}
// 判定の言葉。w=取った側, code=理由
function rule(w,code){const R=S.R,l=R.shots[R.shots.length-1],h=S.last,nm=(l.who&&!l.by?'パートナーの':'')+NAME[l.kind];award(w,S.drill?drillWhy(h,code):code=='net'?(h==0?nm+'がネット':'相手がネット'):code=='serve'?'サーブがコート外':code=='in'?(h==0?'相手が届かない':S.dbl?(l.mine?'あなたの球が落ちた':'パートナーが届かない'):'シャトルが床に落ちた'):h==0?nm+'がアウト':'相手がアウト')}
const over=()=>{if(S.drill?.k=='tut')return false;if(S.drill)return S.rallies.length>=DN;const[a,b]=S.score,m=Math.max(a,b),G=S.goal,cap={5:7,11:15,21:30}[G];return m>=G&&(Math.abs(a-b)>1||m>=cap)};
function move(b,tx,tz,vmax,dt,acc){let dx=tx,dz=tz;const l=hyp(dx,dz);if(l>1){dx/=l;dz/=l}const k=1-Math.exp(-acc*dt);b.vx+=(dx*vmax-b.vx)*k;b.vz+=(dz*vmax-b.vz)*k;b.x+=b.vx*dt;b.z+=b.vz*dt}
// 打たない時に戻る場所
function base(b,g){const s=S;if(!s.dbl)return[clamp(s.last==1&&s.pts?s.pts[s.pts.length-1].x*.12:0,-.4,.4),-3.4];
 const o=g>0?s.p:s.os.find(q=>q!=b),sx=clamp(s.sh.x*.25,-.7,.7);
 if(s.att[g>0?0:1]){const lim=g>0?3.7:Math.abs(b.z),fr=Math.abs(o.z)>lim+(b.fr?-.35:.35);b.fr=fr;return[sx,g*(fr?2.2:5)]}
 const r=o.x<(b.rt?.25:-.25);b.rt=r;return[r?1.4:-1.4,g*3.9]}
function ai(b,g,pl,dt){const s=S;let tx=0,tz=0;const my=pl&&pl.who==b;
 if(s.ph!='end'){if(my&&pl.serve&&!pl.done){}else if(my&&!pl.leave&&!pl.done){if(s.t>pl.go){tx=(pl.dx-b.x)*5;tz=(pl.dz-b.z)*5}}else if(s.ph=='rally'&&!(my&&s.t<pl.T+.2)){const h=base(b,g);tx=(h[0]-b.x)*3;tz=(h[1]-b.z)*3}}
 move(b,tx,tz,L.v*1.1,dt,10);b.z=g*Math.max(.45,b.z*g)}
function swing(pl){const s=S;if(!pl||pl.done||pl.leave||s.ph=='end'||s.ph=='set')return;if(!pl.c&&s.t>=pl.T-(pl.g<0?L.cue:.3)){decide(pl);if(s.net)sendCue(pl.who,pl.T-s.t,pl.P,pl.v,pl.c.kind)}
 if(s.t>=pl.T){pl.done=true;if((dist(pl.who,pl.P)<REACH||pl.serve)&&!s.netted&&(pl.serve||s.last==(pl.g<0?0:1))){Object.assign(s.sh,{x:pl.P.x,y:pl.P.y,z:pl.P.z});
  if(pl.g<0){launch(1,pl.c,pl.v,s.os.indexOf(pl.who));if(s.q&&tm=='self')s.q=null,paint();planMate()}else{launch(0,pl.c,pl.v,1);planOpp()}}}}
function tick(dt){const s=S,p=s.p,sh=s.sh;s.t+=dt;s.n++;if(s.net)netTick(dt);if(s.drill?.k=='tut'){tutTick();if(mode!='play')return}
 if(s.ph=='set'){const k=1-Math.exp(-7*dt);for(const[b,x,z]of s.set){b.x+=(x-b.x)*k;b.z+=(z-b.z)*k;b.vx=b.vz=0}
  if(s.t>s.phT){if(s.server==p){s.ph='mine';say('サーブを打つ',ct=='flick'?'下へフリックでショート、ほかの向きは全部ロング':'前の段でショート、ほかの段は全部ロング')}
   else if(s.drill)drillFeed();else if(s.net)s.ph='their';
   else{s.ph='their';servePlan(s.server,s.srv==0?1:-1);if(!s.dbl)say('')}}}
 else if(s.ph!='mine'){move(p,inp.x,inp.z,PV,dt,15/L.ts);p.x=clamp(p.x,-3.8,3.8);p.z=clamp(p.z,.45,7.8)}
 if(s.ph=='rally'&&s.R.shots.length==1&&s.t-s.tHit<dt*1.5&&s.dbl)say('');
 if(s.ph!='set'){for(const b of s.os)if(!s.net||ownB(b))ai(b,-1,s.plan,dt);if(s.m&&(!s.net||ownB(s.m)))ai(s.m,1,s.mp,dt)}
 swing(s.plan);swing(s.mp);const o=s.o;
 // シャトル
 if(s.ph=='mine'||(s.ph=='set'&&s.server==p)){Object.assign(sh,{x:p.x+(hand=='l'?-.12:.12),y:1.12,z:p.z-.62,vx:0,vy:0,vz:0});if(s.ph=='mine'&&s.q){const c=serveShot(sh,s.q.row==2?2:0,s.q.col,-1,s.side),v=jitter(c.v,.3);launch(0,c,clears(sh,v)?v:c.v);note(NAME[c.kind],.9);s.ms=.6;s.q=null;paint();planOpp()}}
 else if(s.drill&&(s.ph=='their'||s.ph=='set'))drillBall(sh);
 else if(s.ph=='their'||s.ph=='set'){const b=s.server,g=s.srv==0?1:-1;Object.assign(sh,{x:b.x+g*.35,y:1.12,z:b.z-g*.45,vx:0,vy:0,vz:0})}
 else if(sh.y>0){const z0=sh.z,y0=sh.y,T=s.pts?s.pts[s.pts.length-1].t*.75:1;
  // オンライン: 相手の返球は通信の往復分だけ遅れて届くので、自分の打った球をその分ゆっくり見せて行き過ぎを防ぐ
  step(sh,s.net&&!ownS(lastTo())?dt*clamp(T/(T+(LINK.seen.get(srcOf(lastTo()))?.rtt||140)/1000*L.ts),.45,1):dt);
  if(z0*sh.z<=0&&z0!=0&&Math.abs(sh.x)<3.05&&(sh.y+y0)/2<NET-.02&&!s.netted){s.netted=true;sh.z=z0>0?.04:-.04;sh.vz*=-.06;sh.vx*=.1;sh.vy=Math.min(0,sh.vy*.1)}
  if(sh.y<=0&&s.net&&!ownS(lastTo())&&s.ph!='end'){sh.y=.03;sh.vx=sh.vy=sh.vz=0;s.hold=s.hold||.01}
  else if(sh.y<=0){sh.y=.03;sh.vx=sh.vy=sh.vz=0;const h=s.last,own=(h==0)==(sh.z>0),R=s.R;
   if(s.ph!='end'){R.fall={x:sh.x,z:sh.z};const c=s.netted||own?'net':R.shots.length==1&&isIn(sh.x,sh.z)&&badServe(sh,R.srv,s.side)?'serve':isIn(sh.x,sh.z)?'in':'out',w=c=='in'?h:1-h;if(s.net)netResult(w,c);rule(w,c)}
   sh.y=-1}}
 drillDone();
 let can=false;
 // 自分のヒット: 届く範囲で一番良い打点になったら打つ。パートナーの球は、打たれた後に指示した時だけ割り込む
 if(s.ph=='rally'&&s.last==1&&!s.netted&&sh.z>.08){const R=s.R.shots[s.R.shots.length-1],turn=R.mine||(!s.net&&s.R.shots.length>1&&s.q&&s.q.t>s.tHit),now=val(sh.x,sh.y,sh.z,p.x,p.z);can=now>0&&R.mine;
  if(now||s.net&&s.q&&tm=='auto'&&R.mine)if(s.net&&s.q&&tm=='auto')netCue();
  if(now){R.near=true;if(s.q&&turn){if(tm=='self')meHit();else{const at=ideal();if(at==null||at-s.t<.03||at-s.t>.25)meHit()}}}}
 if(tm=='self'&&s.ph=='rally'){if(s.q&&s.last==1&&s.t-s.q.t>L.lead*L.ts)whiff();const R=s.R.shots[s.R.shots.length-1];if(s.last==1&&L.easy&&!s.netted&&R.mine){if(s.n%2==0){const at=ideal(),u=at==null?-1:(at-s.t)/L.ts;s.rg=u>=-.03&&u<.7?Math.max(0,u):-1}}else s.rg=-1}
 if(s.call&&s.t>s.call.t&&s.ph=='rally'){if(s.last==1)note(s.call.x,.6);s.call=null}
 if(s.nt&&s.t>s.nt&&s.ph!='end'){s.nt=0;say('')}
 if(can!==canShown)$('pad').classList.toggle('can',canShown=can);
 s.ms*=Math.exp(-7*dt);
 // 視線: シャトルを目で追う
 {const inc=s.last==1&&s.ph=='rally',a=s.ph=='rally'?(inc?1:.72):.38,ex=o.x*(1-a)+sh.x*a,ey=1.35*(1-a)+Math.max(.3,sh.y)*a,ez=Math.min(p.z-.4,o.z*(1-a)+sh.z*a),dx=ex-p.x,dz=ez-p.z;
  const y=clamp(-Math.atan2(dx,-dz),-.85,.85),e0=Math.atan2(ey-1.62,hyp(dx,dz)),past=inc&&sh.z>p.z-.1&&sh.y>1.9,q=past?.12:clamp(e0-Math.max(0,Math.min(.2,e0*.5)),-.55,.88),k=1-Math.exp(-(past?7:inc?18:10)*dt);s.yw+=((past?clamp(y,-.15,.15):y)-s.yw)*k;s.pt+=(q-s.pt)*k}
 if(s.n%2==0)s.R.snaps.push(snap());
 if(s.ph=='end'&&s.t>s.phT){if(over())finish();else startRally()}}
// 体ごとの姿勢。体の正面を+zとした向きで返す
function poseOf(b,g,pl){let w=0,k=0,n=[0,.25,1],r=[-.4,1.9,.4];const f=-g;if(pl&&pl.who==b&&!pl.leave){const u=S.t-pl.T,A=pl.c?AMP[pl.c.kind]:.6,cue=g<0?L.cue:.3;r=[f*(pl.P.x-pl.dx),pl.P.y,f*(pl.P.z-pl.dz)];w=u<0?clamp(1+(u+.22)/.35,0,1):clamp(1-(u-.22)/.3,0,1);
  k=u<-.2?-.55*A*clamp(1+(u+.2)/.3,0,1):u<0?.55*A*(u/.2):clamp(u/.12,0,1)*.4*A*w;if(pl.n){const m=clamp((u+cue)/.09,0,1),q=[f*pl.n[0],pl.n[1],f*pl.n[2]];n=n.map((a,i)=>a*(1-m)+q[i]*m)}}
 return{x:f*b.x,z:f*b.z,r,n,w,k}}
function snap(){const s=S,a=s.sh;return{t:s.t,px:s.p.x,pz:s.p.z,vx:s.p.vx,vz:s.p.vz,yw:s.yw,pt:s.pt,op:s.os.map(b=>poseOf(b,-1,s.plan)),ai:s.os.indexOf(s.o),mt:s.m?poseOf(s.m,1,s.mp):null,s:[a.x,a.y,a.z],v:[a.vx,a.vy,a.vz],ms:s.ms,rg:s.rg}}
// 進行
// 視界の外に出たシャトルの方向を画面端に出す
// フリック操作では9マスの代わりに、狙っている場所を相手コートに出す
const ZONE=['左奥','奥','右奥','左','中央','右','左前','前','右前'];
function aimDraw(){const s=S,el=$('aimn');
 if(ct!='flick'||mode!='play'||!s||!s.q||s.ph=='end'||s.ph=='set'){aim.visible=false;el.hidden=true;return}
 let from=null;
 if(s.ph=='mine')from={x:s.sh.x,y:s.sh.y,z:s.sh.z};
 else if(s.ph=='rally'&&s.last==1&&s.pts){const it=intercept(s.pts,s.p,1,PV,.2);if(it)from={x:it.x,y:it.y,z:it.z}}
 if(!from)from={x:s.p.x,y:1.3,z:s.p.z};
 const c=s.ph=='mine'?serveShot(from,s.q.row==2?2:0,s.q.col,-1,s.side):choose(from,s.q.row,s.q.col,-1);
 aim.position.set(c.tx,.02,c.tz);aim.visible=true;
 // 遠いほど小さく見えるので、距離に応じて少しだけ大きくする
 const d=hyp(c.tx-cam.position.x,c.tz-cam.position.z);
 aim.scale.setScalar(clamp(.55+d*.13,.8,1.7)*(canShown?1+.06*Math.sin(s.t*8):1));
 aim.userData.cone.position.y=.5+(canShown?.07*Math.sin(s.t*7):0);
 AIMM.opacity=canShown?.95:.6;
 const t=ZONE[s.q.i]+'へ '+(NAME[c.kind]||'');
 if(el.textContent!=t)el.textContent=t;
 el.hidden=false}
const ev=V(0,0,0);function edge(){const s=S,el=$('edge'),w=innerWidth,h=innerHeight;let on=false;if(s.ph=='rally'&&!s.netted){ev.set(s.sh.x,s.sh.y,s.sh.z).applyMatrix4(cam.matrixWorldInverse);const bx=ev.x,by=ev.y,bk=ev.z>-.05;ev.applyMatrix4(cam.projectionMatrix);
  if(bk||Math.abs(ev.x)>1||Math.abs(ev.y)>1){on=true;const m=Math.max(Math.abs(bx),Math.abs(by),.01),back=s.sh.z>s.p.z-.35&&s.last==1;el.textContent=back?(bx<-.7?'左うしろ':bx>.7?'右うしろ':'うしろ'):Math.abs(bx)>Math.abs(by)?(bx<0?'← 左':'右 →'):by>0?'↑ 上':'↓ 下';
   el.style.left=clamp(w/2+bx/m*w/2,58,w-58)+'px';el.style.top=(back?h*.5:clamp(h*.36-by/m*h*.3,92,h*.56))+'px'}}el.hidden=!on}
let acc=0,prev=0,canShown=false;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-prev)/1000||0);prev=now;if(window.__stop)return;
 if(mode=='play'){acc+=dt*L.ts;while(acc>=DT&&mode=='play'){tick(DT);acc-=DT}if(mode=='play'){draw(snap());edge();aimDraw()}}
 else if(mode=='home'){const t=now/1000,q=Math.sin(t*.9)*.5+.5;draw({px:-.5,pz:2.5,yw:.03,pt:-.2,rg:-1,op:[{x:.1,z:-1.9,r:[-.35,2.05,.3],n:[-.25,.15,1],w:1,k:-.45*q}],ai:0,mt:null,s:[-.25,2.45,-1.2],v:[0,-1.2,.2],ms:0})}
 else if(mode=='rev')revFrame(dt)}
// 試合中だけ拡大を止める。振り返りの画面では、文字を拡大して読めるようにしておく
const vp=document.querySelector('meta[name=viewport]'),VP=vp.content;
const zoomLock=on=>{const c=on?VP+',maximum-scale=1,user-scalable=no':VP;if(vp.content!==c)vp.content=c};
// 入力欄で拡大やスクロールがずれたまま残らないよう、入力が終わったら等倍に戻す
document.addEventListener('focusout',e=>{if(e.target.matches?.('#oid,#onm'))setTimeout(()=>{if(document.activeElement?.matches?.('#oid,#onm'))return;zoomLock(true);scrollTo(0,0);setTimeout(()=>zoomLock(mode=='play'||mode=='pause'),400)},60)});
for(const t of['touchstart','touchmove'])$('play').addEventListener(t,e=>{if(mode=='play'&&e.cancelable&&!e.target.closest('#hud button'))e.preventDefault()},{passive:false});
for(const t of['gesturestart','gesturechange','dblclick'])document.addEventListener(t,e=>{if(mode!='rev')e.preventDefault()},{passive:false});
function show(m){mode=m;zoomLock(m=='play'||m=='pause');if(S?.net)put({pz:m=='pause'?1:null});if(m!='play'){mark.visible=false;aim.visible=false;$('aimn').hidden=true}if(m=='home'&&S?.back){md=S.back.md;tm=S.back.tm;drill=store.get('dr','corner');if(!DR[drill])drill='corner';S.back=null}if(m=='home'&&S?.net){S.net=false;netLeave()}stickOff();keys={};$('play').hidden=m=='rev';$('rev').hidden=m!='rev';$('home').hidden=m!='home';$('pause').hidden=m!='pause';$('edge').hidden=true;$('hud').hidden=$('ctl').hidden=m=='home';if(m=='home')say('');size($(m=='rev'?'rv':'view'))}
function start(){if(md=='o')return;dbl=md=='d'||(md=='p'&&!!DR[drill].d);try{actx=actx||new(window.AudioContext||webkitAudioContext)();actx.resume()}catch{}inp.x=inp.z=0;newMatch(md=='p'?{lv:lvi,pt:goal,srv:1,drill}:null);show('play')}
function finish(){show('rev');openReview()}
const seg=(id,a,cur,f)=>{const d=()=>{$(id).innerHTML=a.map(([v,t])=>`<button aria-pressed="${v==cur}">${t}</button>`).join('');[...$(id).children].forEach((b,i)=>b.onclick=()=>{cur=a[i][0];f(cur);d()})};d()};
const setMd=v=>{if(md=='o'&&v!='o')netLeave();store.set('md',md=v);dbl=v=='d';mdUi()};
const mdUi=()=>{$('tutm').hidden=true;$('onl').hidden=md!='o';$('bstart').hidden=md=='o';$('drl').hidden=md!='p';$('ptr').hidden=md=='p';$('bstart').textContent=md=='p'?`${DN}本始める`:'試合を始める'};
seg('md',[['s','シングルス'],['d','ダブルス'],['o','オンライン'],['p','練習']],md,setMd);
const drH=()=>$('drh').textContent=DR[drill].h;seg('dr',Object.entries(DR).map(([k,d])=>[k,d.t]),drill,v=>{store.set('dr',drill=v);drH()});drH();seg('lv',LV.map((_,i)=>[i,i+1]),lvi,v=>store.set('lv5',lvi=v));seg('pt',[[5,'5点'],[11,'11点'],[21,'21点']],goal,v=>store.set('pt',goal=v));
$('pad').innerHTML=['左奥','奥','右奥','左','強打','右','左前','前','右前'].map(t=>`<button>${t}</button>`).join('');
[...$('pad').children].forEach((b,i)=>{b.onpointerdown=e=>{e.preventDefault();press(i)};b.onclick=e=>{if(e.detail==0)press(i)}});
// 移動スティック。倒しきった先では中心が指についてくるので、戻した瞬間に反対へ動ける
let stickOff=()=>{};
{const z=$('zone'),st=$('stick'),kn=$('knob'),RAD=30;let id=null,cx,cy;
 const place=()=>{st.style.left=cx-62+'px';st.style.right='auto';st.style.bottom=innerHeight-cy-62+'px'};
 const mv=e=>{if(e.pointerId!==id)return;let dx=e.clientX-cx,dy=e.clientY-cy;
  const down=dy>0?clamp((innerHeight-14-cy)*.6,8,RAD):RAD; // 画面の下端に近いほど、少しの動きで下がれる
  let x=dx/RAD,y=dy/down;const l=hyp(x,y);if(l>1){x/=l;y/=l;cx=e.clientX-x*RAD;cy=e.clientY-y*down;place()}
  inp.x=x;inp.z=y;kn.style.transform=`translate(${x*44}px,${y*44}px)`};
 stickOff=()=>{id=null;inp.x=inp.z=0;kn.style.transform='';st.style.left=st.style.bottom=st.style.right=''};
 z.onpointerdown=e=>{e.preventDefault();if(id!==null)return;id=e.pointerId;try{z.setPointerCapture(id)}catch{}cx=e.clientX;cy=e.clientY;place();mv(e)};z.onpointermove=mv;
 z.onpointerup=z.onpointercancel=z.onlostpointercapture=e=>{if(e.pointerId===id)stickOff()}}
seg('tm',[['auto','自動で打つ'],['self','タイミングも自分で']],tm,v=>{store.set('tm2',tm=v);howto()});
const howto=()=>$('hw').textContent=tm=='self'?'はじいた瞬間に振る。レベル1と2は、輪がシャトルに重なった時が振りどき':'早めに入れておけば、届いた時に自動で打つ';howto();
const setCt=v=>{store.set('ct',ct=v);$('ctl').classList.toggle('fl',v=='flick');$('flick').hidden=v!='flick'};
const setHand=v=>{store.set('hand',hand=v);document.body.classList.toggle('lh',v=='l');$('hl').textContent=v=='l'?'右':'左';$('hr').textContent=v=='l'?'左':'右'};
seg('hd',[['r','右利き'],['l','左利き']],hand,setHand);setHand(hand);
$('btut').onclick=tutStart;tutUi();
seg('ct',[['flick','フリックで打つ'],['pad','9マスを押す']],ct,setCt);setCt(ct);
// はじいた向き→9マス。真上・真下は左右15度まで。少しでも斜めなら角(クロス)を狙う
const flickTo=(dx,dy)=>{const v=Math.atan2(Math.abs(dx),Math.abs(dy))/D2R,c=v<15?0:Math.sign(dx),r=v>68?0:Math.sign(dy);return(r+1)*3+c+1};
{const f=$('flick');let id=null,x,y,done; // 28px動いた時点で確定。離すのを待たない
 f.onpointerdown=e=>{e.preventDefault();id=e.pointerId;f.setPointerCapture(id);x=e.clientX;y=e.clientY;done=false};
 f.onpointermove=e=>{if(e.pointerId!==id||done)return;const dx=e.clientX-x,dy=e.clientY-y;if(hyp(dx,dy)<28)return;done=true;press(flickTo(dx,dy))};
 f.onpointerup=e=>{if(e.pointerId!==id)return;id=null;if(!done)press(4)};f.onpointercancel=()=>id=null}
const kmap='uiojklm,.';const kv=()=>{inp.x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);inp.z=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)};
// 日本語入力中でも効くよう、文字ではなくキーの位置で読む
const kc=e=>/^Key[A-Z]$/.test(e.code)?e.code[3].toLowerCase():e.key.toLowerCase();
addEventListener('keydown',e=>{if(mode!='play')return;const k=kc(e);if(k=='escape')return show('pause');const i=kmap.indexOf(k);if(i>=0&&k.length==1&&!e.repeat)press(i);if(/^(arrow|[wasd]$)/.test(k)){e.preventDefault();keys[k]=1;kv()}});
addEventListener('blur',()=>{keys={};kv()});
addEventListener('keyup',e=>{const k=kc(e);if(keys[k]){keys[k]=0;kv()}});
addEventListener('contextmenu',e=>{if(mode=='play')e.preventDefault()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode=='play')show('pause')});
addEventListener('resize',()=>size($(mode=='rev'?'rv':'view')));
const sl=()=>$('bsnd').textContent=snd?'音 ON':'音 OFF';sl();$('bsnd').onclick=()=>{store.set('snd',snd=!snd);sl()};
$('bstart').onclick=start;$('bpause').onclick=()=>show('pause');$('bres').onclick=()=>show('play');$('bquit').onclick=()=>show('home');
$('bend').onclick=()=>{if(S.drill?.k=='tut')return show('home');if(S.net)put({q:LINK.gm,...(LINK.host?{run:null}:{})});return S.rallies.length?finish():S.net?netBack():show('home')};
