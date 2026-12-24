// 配球の採点。1つの正解(対角)ではなく、5つの観点を場面に応じた重みで合わせる
const AX=[['move','相手を動かす'],['low','打点を下げさせる'],['ready','次の球への備え'],['safe','安全性'],['read','読まれにくさ']];
// 場面ごとの重み。守りでは立て直しと安全、攻めでは相手への負担を重く見る
const WT={攻め:[.28,.27,.15,.15,.15],互角:[.23,.2,.27,.15,.15],守り:[.1,.13,.42,.25,.1]};
// 実戦でのミスのしやすさの目安
const HARDN={net:.24,block:.16,drop:.13,smash:.12,drive:.14,push:.08,lob:.03,clear:.04};
const lim=v=>clamp(v,0,1), fast=(D,v)=>(Math.exp(.218*D)-1)/(.218*v);
// 相手の返球のうち、こちらが一番苦しい球への余裕(秒)。q=相手の打点, tight=相手も追い込まれている
function worstReply(q,tight,team){let w=9,at=null;const h=q.y,z=Math.abs(q.z),X=[-1,0,1].map(c=>c*CX);
 for(const x of X){const cross=Math.abs(x-q.x)>2.6;const o=[];
  if(h>1.95&&!tight)o.push([x,3.9,fast(hyp(x-q.x,3.9+z),62),'スマッシュ']);else if(h>1.35&&z<2.8&&!tight)o.push([x,4,fast(hyp(x-q.x,4+z),30),'プッシュ']);
  if(h<=1.95&&!(tight&&cross))o.push([x,3.8,fast(hyp(x-q.x,3.8+z),30)+.05,'ドライブ']);
  o.push([x,h>1.8?1.8:1.3,h>1.8?.95+z*.03:.7+z*.07,h>1.8?'ドロップ':'ヘアピン']);
  if(!(tight&&z>4.5))o.push([x,5.6,h>1.8?1.35:1.5,h>1.8?'クリア':'ロブ']);
  for(const[tx,tz,T,k]of o){const s=Math.max(...team.map(p=>T-.25-Math.max(0,hyp(p.x-tx,p.z-tz)-1.3)/p.v));if(s<w){w=s;at={x:tx,z:tz,k}}}}
 return{w,at}}
function appraise(R,i){const s=R.shots[i],lv=LV[S.lvl],os=s.os,db=os.length>1,ov=S.net?PV*.9:lv.v,re=S.net?.25:lv.react;
 const off0=hyp(s.p.x-s.h.x,s.p.z-s.h.z),scene=s.from.y<1.05||off0>2.2?'守り':s.from.y>1.85&&off0<1.6||s.from.y>1.4&&s.from.z<2.4?'攻め':'互角',W=WT[scene];
 const mine=R.shots.slice(0,i).filter(q=>q.by==0&&!q.who&&q.cand).slice(-2),bad=s.bad??.4;
 const out=(Array.isArray(s.cand)?s.cand:s.cand=[0,1,2].flatMap(r=>[-1,0,1].map(q=>choose(s.from,r,q,-1)))).map(c=>{const pts=path(s.from,c.v),T=pts[pts.length-1].t;
  // 相手それぞれが触れるまで。逆を突かれた分だけ出足が遅れる
  const rs=os.map(o=>{const d=hyp(c.tx-o.x,c.tz-o.z)||1,go=((o.vx||0)*(c.tx-o.x)+(o.vz||0)*(c.tz-o.z))/d,lag=clamp(-go/ov,-.4,1)*.22,bk=Math.abs(c.tz)-Math.abs(o.z)>1.8?.8:1,r=reachInfo(pts,o,-1,ov*bk,re+lag),it=intercept(pts,o,-1,ov*bk,re+lag); // 後ろへ下がる動きは遅くなる
   return{o,r,it,go,d,bk}});
  const b=rs.reduce((a,q)=>q.r.slack>a.r.slack?q:a),reach=b.r.ok&&b.it,F={};
  const gap=db&&Math.abs(rs[0].d-rs[1].d)<.7&&c.col==0;
  F.move=reach?lim(b.r.need/3*.55+(1-b.r.slack/1.1)*.45+(gap?.22:0)+(b.bk<1?.14:0)):1;
  F.low=reach?lim(1-(b.it.y*(1.2-.1*Math.abs(b.it.z))-.35)/1.75):1;
  // 打った後、相手が触るまでに自分がどこまで戻れるか
  const tc=reach?b.it.t:T,rec=(p,h,v)=>{const d=hyp(h.x-p.x,h.z-p.z)||1,k=Math.min(1,Math.max(0,tc-.12)*v/d);return{x:p.x+(h.x-p.x)*k,z:p.z+(h.z-p.z)*k,v}};
  const up=UPK[c.kind],hm=!db?{x:clamp(c.tx*.12,-.4,.4),z:c.row==2?3:3.5}:up?{x:s.m.x<0?1.4:-1.4,z:3.9}:s.m.z>3.7?{x:c.tx*.2,z:2.4}:{x:0,z:4.8},hm2=!db?null:up?{x:s.m.x<0?-1.4:1.4,z:3.9}:{x:c.tx*.2,z:s.m&&s.m.z>3.7?4.9:2.3};
  const team=[rec(s.p,hm,PV*.85)];if(db)team.push(rec(s.m,hm2,lv.v));
  const wr=reach?worstReply(b.it,b.r.slack<.12,team):null;F.ready=wr?lim((wr.w+.45)/.95):1;
  // 同じ打ち方を少しずつぶらして、入る割合を見る(ぶれは毎回同じ値を使う)
  let ok=0;const J=[[-1,-1],[-1,1],[1,-1],[1,1],[0,-1.3],[0,1.3],[-1.3,0],[1.3,0]];for(const[a,e]of J){const y=a*.045*bad*1.4,q=1+e*.05*bad*1.4,cs=Math.cos(y),sn=Math.sin(y),v={vx:(c.v.vx*cs-c.v.vz*sn)*q,vz:(c.v.vx*sn+c.v.vz*cs)*q,vy:c.v.vy*(1+e*.05*bad)},l=path(s.from,v).pop();if(isIn(l.x,l.z)&&clears(s.from,v))ok++}
  // 球種そのものの難しさ。体から遠い・低い打点ほど、前に落とす球は失敗しやすい
  F.safe=ok/J.length*(1-(HARDN[c.kind]||0)*(.7+bad));
  const same=mine.filter(q=>q.row==c.row&&q.col==c.col).length,row=mine.filter(q=>q.row==c.row).length,foot=b.go<-.8;
  F.read=lim(.55+(foot?.35:b.go>1.2?-.2:0)-(foot?0:same*.2)-row*.09+(c.kind=='drop'||c.kind=='smash'||c.kind=='clear'?.1:0));
  let score=0;AX.forEach(([k],j)=>score+=W[j]*F[k]);
  return{...c,F,score:Math.round(score*100),reach,need:b.r.need,ch:reach?b.it.y:0,foot,gap,same,wr,cross:Math.abs(c.tx-s.from.x)>2.6}}).sort((a,b)=>b.score-a.score);
 const a=out.find(c=>c.row==s.row&&c.col==s.col),best=out[0],g=best.score-a.score;
 // 目的の違う別案: いちばん攻める案と、いちばん立て直せる案
 const by=f=>out.filter(c=>c!==a).sort((p,q)=>f(q)-f(p))[0],atk=by(c=>c.F.move+c.F.low+c.F.read*.4+c.score/60),safe=by(c=>c.F.ready*1.3+c.F.safe+c.score/60);
 return{scene,all:out,a,best,atk,safe,tier:g<=5?2:g<=13?1:0}}
// 言葉にする
const plus=c=>{const t=[];if(!c.reach)t.push('相手が間に合わない');else{if(c.foot)t.push('相手の動きの逆を突ける');if(c.gap)t.push('2人の間で、どちらが取るか迷わせる');if(c.F.low>.62)t.push(`相手に${f1(c.ch)}mの低い打点で打たせる`);if(c.F.move>.6&&!c.gap)t.push(`相手を${f1(c.need)}m動かす`)}
 if(c.F.ready>.68)t.push(UPK[c.kind]?'滞空時間が長く、体勢を立て直せる':c.cross?'次の球に備えやすい':'まっすぐなので、次の球を待つ位置が近い');if(!t.length&&c.F.safe>.95)t.push('ミスになりにくい');return t.slice(0,2)};
const minus=c=>{const t=[];if(c.F.safe<.75)t.push('ネットかアウトになりやすい');if(c.reach&&c.F.ready<.38&&c.wr)t.push(`${area(c.wr.at.x,c.wr.at.z)}への${c.wr.at.k}に間に合いにくい`);if(c.reach&&c.F.low<.3)t.push('相手に高い打点で打たれる');if(c.same&&!c.foot)t.push('同じ所が続いて読まれやすい');if(c.reach&&c.F.move<.25)t.push('相手がほとんど動かずに取れる');return t.slice(0,2)};
const bars=(a,b)=>`<div class="ax">${AX.map(([k,t])=>`<span>${t}</span><i><u style="width:${Math.round(a.F[k]*100)}%"></u>${b?`<s style="left:${Math.round(b.F[k]*100)}%"></s>`:''}</i>`).join('')}</div>`;
