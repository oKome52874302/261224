// 座標: x=左右(自分から見て右が+), y=高さ, z=前後(自分側が+, ネットがz=0)。単位はm・秒
const G=9.8, K=G/(6.7*6.7), NET=1.55, HL=6.7, SSL=1.98, DT=1/120, D2R=Math.PI/180;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), hyp=Math.hypot, rnd=()=>Math.random()*2-1, gauss=()=>(rnd()+rnd()+rnd())/1.7;
const lv=(ts,pv,reach,lead,v,react,noise,cue,temp,leave,tw,easy)=>({ts,pv,reach,lead,v,react,noise,cue,temp,leave,tw,easy});
// 球の速さ, 自分の速さ, 届く距離, 早振り許容, 相手の速さ, 相手の反応, 相手のぶれ, 面が決まる早さ, 配球の甘さ, 見送り判断, ずれの影響, 補助
const LV=[
 lv(.56,8.5,1.9,.22,2.7,.44,1.35,.58,.65,.45,.5,true),
 lv(.66,7.6,1.8,.19,3.2,.34,1.05,.46,.46,.6,.7,true),
 lv(.8,6.4,1.65,.16,3.7,.26,.78,.35,.29,.78,.95,false),
 lv(.9,5.9,1.5,.13,4,.21,.6,.26,.2,.88,1.1,false),
 lv(1,5.4,1.4,.11,4.4,.16,.45,.18,.12,.94,1.2,false)];
// 自分の速さ(ゲーム内m/s)。スロー再生の分だけ上げ、体感で約5m/sにそろえる
let PV=4.7, HW=2.59, CX=2.2;const REACH=1.4, HMAX=2.65;
const NAME={clear:'クリア',lob:'ロブ',drop:'ドロップ',net:'ヘアピン',block:'ショートリターン',smash:'スマッシュ',drive:'ドライブ',push:'プッシュ',slong:'ロングサーブ',sshort:'ショートサーブ'};
const AMP={clear:1,lob:.9,drop:.5,net:.2,block:.25,smash:1.15,drive:.8,push:.6,slong:.8,sshort:.25};
const FIX={smash:62,drive:32,push:26};

function step(s,dt){const v=hyp(s.vx,s.vy,s.vz),k=K*v*dt;s.vx-=s.vx*k;s.vy-=s.vy*k+G*dt;s.vz-=s.vz*k;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt}
function fly(h,ang,sp,nd){let x=0,y=h,vx=sp*Math.cos(ang),vy=sp*Math.sin(ang),yn=-1,n=0;
 while(y>0&&x<22&&n++<900){const k=K*hyp(vx,vy)*DT;vx-=vx*k;vy-=vy*k+G*DT;x+=vx*DT;y+=vy*DT;if(yn<0&&x>=nd)yn=y}
 return{d:x,yn}}
// 狙い(tx,tz)に落ちる初速ベクトルを解く
function solve(p,tx,tz,kind){
 const D=hyp(tx-p.x,tz-p.z), nd=D*Math.abs(p.z)/Math.abs(tz-p.z);let a,sp;
 const bySpeed=ang=>{let lo=1,hi=95;for(let i=0;i<16;i++){const m=(lo+hi)/2;fly(p.y,ang,m,nd).d<D?lo=m:hi=m}return hi};
 let fixed=FIX[kind],ok=false;
 while(fixed&&fixed>12){let lo=-60*D2R,hi=25*D2R;for(let i=0;i<14;i++){const m=(lo+hi)/2;fly(p.y,m,fixed,nd).d<D?lo=m:hi=m}
  if(fly(p.y,hi,fixed,nd).yn>NET+.08){a=hi;sp=fixed;ok=true;break}fixed*=.88}
 if(!ok){const st={clear:40,lob:54,slong:50,drop:-8,sshort:4,net:30,block:12}[kind]??0;
  // 高く上げる球は、届かなければ角度を下げて試す。どれも届かなければ、ネットを越えて一番近くに落ちる球
  const as=[];if(st>=40)for(let d=st;d>=24;d-=4)as.push(d);for(let d=st;d<=84;d+=3)as.push(d);let be=1e9;
  for(const d of as){const g=d*D2R,q=bySpeed(g),f=fly(p.y,g,q,nd),er=Math.abs(f.d-D)+(f.yn>NET+.1?0:50);if(er<be){be=er;a=g;sp=q}if(er<.4)break}}
 const c=sp*Math.cos(a)/D;return{vx:(tx-p.x)*c,vy:sp*Math.sin(a),vz:(tz-p.z)*c}}
function path(p,v){const s={...p,...v},o=[];let t=0,n=0;while(s.y>0&&n<700){if(n%2==0)o.push({t,x:s.x,y:s.y,z:s.z});step(s,DT);t+=DT;n++}o.push({t,x:s.x,y:0,z:s.z});return o}
// 行 0=奥 1=中 2=前 / 列 -1..1 / side: 飛ばす先のzの符号
const CROSS={clear:.35,lob:.45,smash:.45,push:1.5,drive:1.3,drop:.3,block:.35,net:.35};
function choose(p,row,col,side){const h=p.y,dz=Math.abs(p.z);let kind,d;
 if(row==0){kind=h>1.9?'clear':'lob';d=6.05}
 else if(row==1){if(h>1.4&&dz<2.6){kind='push';d=5.2}else if(h>1.95){kind='smash';d=4.7}else{kind='drive';d=5.3}}
 else{kind=h>1.8&&dz>2.2?'drop':dz<2.8?'net':'block';d=kind=='net'?1.05:1.6}
 // クロスはサイドラインぎりぎり・浅めに落として角度をつける。まっすぐに近いほど元の狙いに戻る
 const k=col?clamp((Math.abs(col*CX-p.x)-1.2)/1.8,0,1):0;d-=k*(CROSS[kind]||0);
 const tx=col*(CX+k*(HW-.16-CX)),tz=side*d;return{kind,row,col,tx,tz,v:solve(p,tx,tz,kind)}}
// 守る側が間に合うか。slack=余裕(秒), need=動く距離, h=触れる高さ
function reachInfo(pts,q,side,vmax,react){let slack=-9,need=0,h=0,first=null;
 for(const a of pts){if(a.z*side<.1||a.y>HMAX||a.y<.15)continue;const d=Math.max(0,hyp(a.x-q.x,a.z-q.z)-1.1),s=a.t-react-d/vmax;
  if(s>slack){slack=s;need=d}if(!first&&s>=0)first={h:a.y*(1.15-.09*Math.abs(a.z)),d}}
 if(first){h=first.h}return{slack,h,need:first?first.d:need,ok:!!first}}
// defs: 守る人たち。一番楽に返せる人を基準に採点する
function rate(p,sh,defs,side,vmax,react,self){const pts=path(p,sh.v),T=pts[pts.length-1].t,rec=Math.max(0,hyp(self.x,Math.abs(self.z)-3.3)-.6)/4;
 const risk={smash:.05,net:.12,drop:.08,block:.1,drive:.12,push:.02}[sh.kind]||0;let r=null;
 for(const d of defs){const q=reachInfo(pts,d,side,vmax,react);q.score=-q.slack*.8-q.h*.42-risk+Math.min(T,rec)*(defs.length>1?.15:.45)+(q.ok?0:.6);if(!r||q.score<r.score)r=q}return r}
function options(p,def,side,vmax,react,self){const o=[];for(let r=0;r<3;r++)for(let c=-1;c<2;c++){const s=choose(p,r,c,side);s.r=rate(p,s,def,side,vmax,react,self);o.push(s)}return o.sort((a,b)=>b.r.score-a.r.score)}
function jitter(v,n){const y=gauss()*.045*n,e=1+gauss()*.05*n,u=gauss()*.03*n*hyp(v.vx,v.vz),c=Math.cos(y),s=Math.sin(y);return{vx:(v.vx*c-v.vz*s)*e,vz:(v.vx*s+v.vz*c)*e,vy:v.vy*e+u*.6}}
// 迎えに行く点。高く取れて遠すぎない点を選ぶ
function intercept(pts,q,side,vmax,react,t0=0){let best=null,bs=-1e9;for(const a of pts){if(a.t<t0||a.z*side<.15||a.y>2.5||a.y<.2)continue;const d=Math.max(0,hyp(a.x-q.x,a.z-q.z)-.9),s=a.t-t0-react-d/vmax,sc=s>=0?10+Math.min(a.y,2.3)*1.2-d*.35-a.t*.25:s;if(sc>bs){bs=sc;best=a}}return best&&{...best,ok:bs>5}}
// ネット(z=0)を通る高さ。余裕がなければfalse
function clears(p,v){let q=null;for(const a of path(p,v)){if(q&&q.z*a.z<=0){const k=q.z/(q.z-a.z||1);return q.y+(a.y-q.y)*k>NET+.03};q=a}return false}
// ネットに張りついた低い球は、上げられる分だけ手前で拾う
const off=(y,z)=>Math.sign(z)*Math.max(Math.abs(z),.12+Math.max(0,NET-y)*.32);
const isIn=(x,z)=>Math.abs(x)<=HW+.03&&Math.abs(z)<=HL+.03;
