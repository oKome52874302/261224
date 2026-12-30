// 練習モード。決まった場面の球を10本受けて、1本ごとに成否を残す
// p=自分 m=味方 o=相手 の立ち位置, P()=相手の打点, s=出てくる球[行,列](行 0=奥 1=強打 2=前)
const pickOf=a=>a[Math.random()*a.length|0], LR=[-1,1], ALL=[-1,0,1], DN=10;
const DR={
 corner:{t:'四隅',h:'奥と手前の四隅にランダムで来ます。打ったら中央へ戻る',p:[0,3.4],o:[[0,-5]],P:()=>[rnd()*.8,2.35,-4.8],s:()=>[pickOf([0,2]),pickOf(LR)]},
 read:{t:'読み分け',h:'同じ構えからクリア、スマッシュ、ドロップのどれか。面と振りの大きさで見分ける',p:[0,3.4],o:[[0,-5]],P:()=>[rnd()*1.5,2.4,-5.2],s:()=>[pickOf([0,1,2]),pickOf(ALL)]},
 smash:{t:'レシーブ',h:'スマッシュだけが来ます。振りより先に、体を球の正面へ運ぶ',p:[0,3.7],o:[[0,-4.4]],P:()=>[rnd()*1.6,2.45,-4.3],s:()=>[1,pickOf(ALL)]},
 front:{t:'前衛',h:'ダブルスの前衛。抜けてくる低い球を、ネットより高いうちに止める',d:1,p:[0,2.4],m:[0,5.1],o:[[-1.4,-4],[1.4,-4]],P:()=>[pickOf(LR)*1.3+rnd()*.3,1.05+Math.random()*.4,-3.7],s:()=>[pickOf([1,1,2]),pickOf(ALL)]},
 back:{t:'後衛',h:'ダブルスの後衛。奥へ上がる球に追いつき、上げ返さず攻める',d:1,p:[0,4.7],m:[0,2.2],o:[[-1.2,-2.6],[1.2,-2.6]],P:()=>[pickOf(LR)*1.1+rnd()*.3,.7,-2.2],s:()=>[0,pickOf(ALL)]}};
// 同じコースが続かないよう、10本分を先に決めて混ぜる
function drillDeck(d){const a=[];for(let i=0;i<DN;i++){let q,n=0;do q=d.s();while(n++<6&&a.length&&a[a.length-1].join()==q.join());a.push(q)}return a}
function drillRally(){const s=S,D=s.drill,d=DR[D.k],i=s.rallies.length,sh=D.deck[i],P=d.P(),at={x:P[0],y:P[1],z:P[2],t:0};
 Object.assign(s,{ph:'set',phT:s.t+(i?.75:1.3)*L.ts+.2,q:null,plan:null,mp:null,pts:null,last:null,call:null,live:false,netted:false,cd:0,nt:0,rg:-1,hold:0,side:1,srv:1,att:[true,false]});
 // 打点に一番近い相手が打つ
 let b=0;d.o.forEach((o,j)=>{if(Math.abs(o[0]-at.x)<Math.abs(d.o[b][0]-at.x))b=j});s.server=s.o=s.os[b];s.recv=s.p;
 s.feed={P:at,b:s.os[b],c:choose(at,sh[0],sh[1],1),dx:at.x+.42,dz:at.z-.28};
 s.set=[[s.p,...d.p],...s.os.map((o,j)=>j==b?[o,s.feed.dx,s.feed.dz]:[o,...d.o[j]])];if(s.m)s.set.push([s.m,...d.m]);
 s.R={srv:1,sd:1,t0:s.t,snaps:[],shots:[]};hud();say(`${i+1}本目`,i?'':d.h)}
// 相手が打つまでの待ち。球は高い所から打点へ落ちてくる
function drillFeed(){const s=S,f=s.feed;s.ph='their';say('','');s.plan={serve:true,who:f.b,g:-1,T:s.t+(.75+Math.random()*.6)*L.ts+.15,P:f.P,dx:f.dx,dz:f.dz,go:1e9,fix:f.c}}
function drillBall(sh){const s=S,f=s.feed,u=s.ph=='their'?Math.max(0,s.plan.T-s.t):1.1;Object.assign(sh,{x:f.P.x,y:Math.min(6.2,f.P.y+u*5.6),z:f.P.z,vx:0,vy:-5.6,vz:0})}
// 自分の球がネットを越えて入りそうなら、落ちるのを待たずに成功
function drillDone(){const s=S;if(!s.drill||s.ph!='rally'||s.last!=0||s.netted||s.sh.z>-1)return;const e=s.pts[s.pts.length-1];if(isIn(e.x,e.z)){s.R.fall={x:e.x,z:e.z};award(0,'返球成功')}}
const drillWhy=(h,c)=>h==0?({net:'返球がネット',out:'返球がアウト'}[c]||'返球成功'):c=='in'?'返せなかった':'出球のミス';
// 結果
function drillSave(){const D=S.drill,k='hist-'+D.k,a=(store.get(k,[])||[]).filter(x=>x&&x.lv===S.lvl),ok=S.score[0],n=S.rallies.length;D.prev=a[a.length-1];D.best=a.reduce((m,x)=>Math.max(m,x.ok/x.n),0);if(n>=DN&&!D.saved){D.saved=true;const all=(store.get(k,[])||[]).slice(-60);all.push({lv:S.lvl,ok,n,t:Date.now()});store.set(k,all)}}
function drillTips(all){const D=S.drill,T=[],g={};for(const R of S.rallies){const f=R.st[0],k=area(f.s.land.x,f.s.land.z)+'への'+NAME[f.s.kind];(g[k]=g[k]||[0,0])[1]++;if(!R.win)g[k][0]++}
 const w=Object.entries(g).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]||b[1][1]-a[1][1])[0];if(w&&w[1][0]<w[1][1])T.push([9,'',`<b>${w[0]}が${w[1][1]}本中${w[1][0]}本。</b>一番返せていない球です。`]);
 const me=all.filter(o=>o.a);if(D.k=='front'){const lo=me.filter(o=>o.s.from.y<1.4);if(lo.length>1)T.push([8,'',`<b>ネットより低い打点が${lo.length}本。</b>前衛は球が落ちる前に触るほど攻めになります。一歩前で構えてみましょう。`])}
 if(D.k=='back'){const up=me.filter(o=>o.s.row==0),hi=me.filter(o=>o.s.from.y>1.95);if(up.length>1)T.push([8,'',`<b>奥へ上げ返した球が${up.length}本。</b>後衛は強打かドロップで攻めを続けます。`]);if(me.length&&hi.length<me.length*.6)T.push([7,'',`<b>高い打点で打てたのは${me.length}本中${hi.length}本。</b>上がった瞬間に下がり始めると、上から打てます。`])}
 if(D.k=='smash'){const f=S.rallies.filter(R=>R.win&&R.st[0].re==null).length;if(f>1)T.push([8,'',`<b>動き出せないまま決められた球が${f}本。</b>打たれる前に足を止めず、面が見えたら小さく一歩出します。`])}
 return T}

// ---- はじめての人向けの操作ガイド ----
// go=床の印まで動く  ball=[行,列]の球を返す  out=アウトの球を見送る
const TUT=[
 {go:[-1.7,2.4],t:'黄色い印まで動く',h:()=>keysUsed()?'WASDで動けます':(hand=='l'?'右':'左')+'下に指を置いて、動きたい方へ倒す'},
 {go:[1.7,5.6],t:'後ろの印まで下がる',h:()=>'下へ倒すと後ろに下がる'},
 {go:[0,3.4],t:'真ん中へ戻る',h:()=>'打った後はいつもここへ。ホームと呼ぶ場所'},
 {ball:[0,0],t:'奥へ返す',h:()=>'反対側の画面を、上へはじく。早めに入れておけば自動で打つ',ok:s=>s.row==0},
 {ball:[0,1],t:'角をねらって返す',h:()=>'斜めにはじくと、その方向の角へ飛ぶ',ok:s=>s.col!=0},
 {ball:[2,-1],t:'前の球を拾う',h:()=>'手前に落ちる球。前へ動きながら、好きな方向へはじく',ok:()=>true},
 {out:1,t:'見送る',h:()=>'次の球はコートの外に落ちる。はじかずに待つ'}];
DR.tut={t:'操作ガイド',h:'',p:[0,3.4],o:[[0,-5]]};
const keysUsed=()=>matchMedia('(pointer:fine)').matches&&!('ontouchstart'in window);
function tutStep(){const s=S,D=s.drill,q=s.rallies[s.rallies.length-1];
 if(q&&D.on!=null){const T=TUT[D.on],hit=q.shots.find(a=>!a.by),ok=T.out?!hit&&q.why!='返せなかった':!q.win&&hit&&T.ok(hit);if(ok)D.i++;else D.miss=(D.miss||0)+1;D.on=null}
 if(D.i>=TUT.length)return tutEnd();const T=TUT[D.i];
 Object.assign(s,{q:null,plan:null,mp:null,pts:null,last:null,call:null,live:false,netted:false,cd:0,nt:0,rg:-1,hold:0,side:1,srv:1});s.R={srv:1,sd:1,t0:s.t,snaps:[],shots:[]};paint();
 if(T.go){s.ph='move';s.sh.y=-1;s.server=s.o=s.os[0];s.recv=s.p}
 else{const o=s.os[0],at={x:rnd()*.4,y:2.35,z:-4.8,t:0},b=T.ball,c=b?choose(at,b[0],b[1],1):{...choose(at,0,0,1),v:solve(at,.7,7.75,'clear')};D.on=D.i;s.server=s.o=o;s.recv=s.p;s.feed={P:at,b:o,c,dx:at.x+.42,dz:at.z-.28};s.ph='set';s.phT=s.t+1.6*L.ts;s.set=[[s.p,0,3.4],[o,s.feed.dx,s.feed.dz]]}
 say(`${T.t}`,(D.miss&&!T.go?'もう一度。':'')+T.h())}
function tutTick(){const s=S,T=TUT[s.drill.i];mark.visible=s.ph=='move';if(s.ph!='move')return;mark.position.set(T.go[0],.02,T.go[1]);mark.scale.setScalar(1+.08*Math.sin(s.t*6));if(hyp(s.p.x-T.go[0],s.p.z-T.go[1])<.55){s.drill.i++;s.drill.miss=0;hitSnd(.3);tutStep()}}
function tutEnd(){mark.visible=false;store.set('tut',1);show('home');tutUi();ost('');$('tutm').hidden=false}
function tutStart(){const m=md;md='p';drill='tut';dbl=false;try{actx=actx||new(window.AudioContext||webkitAudioContext)();actx.resume()}catch{}const t=tm;tm='auto';S=null;inp.x=inp.z=0;newMatch({lv:0,pt:5,srv:1,drill:'tut'});S.back={md:m,tm:t};show('play')}
const tutUi=()=>{const n=!store.get('tut',0);$('btut').classList.toggle('new',n);document.body.classList.toggle('fr',n);$('btut').textContent=n?'初めての人は、1分の操作ガイドから':'操作ガイドをもう一度'};
