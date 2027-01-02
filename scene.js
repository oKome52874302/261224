// 体育館・コート・相手・シャトルの描画。draw(スナップショット)だけで1コマを再現する
const T3=THREE, V=(x,y,z)=>new T3.Vector3(x,y,z);
const ren=new T3.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));
const scn=new T3.Scene();scn.background=new T3.Color('#123c40');
const cam=new T3.PerspectiveCamera(70,1,.05,60);cam.rotation.order='YXZ';scn.add(cam);
scn.add(new T3.HemisphereLight('#fff8ea','#7a5a34',.85));{const d=new T3.DirectionalLight('#fff4dc',.6);d.position.set(4,9,5);scn.add(d)}
let cur=scn;
const mat=(c,o={})=>new T3.MeshLambertMaterial({color:c,...o}), add=(g,m,p=cur)=>{const x=new T3.Mesh(g,m);p.add(x);return x};
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.anisotropy=8;return t}
{ // 床: 1m=90px, 14m x 20m
 const S=90,W=14,L=20,f=add(new T3.PlaneGeometry(W,L),new T3.MeshBasicMaterial({map:tex(W*S,L*S,(g,w,h)=>{
  g.fillStyle='#cf9a5b';g.fillRect(0,0,w,h);
  for(let x=0;x<w;x+=16)for(let y=-(x*37%300);y<h;y+=300){const k=(x*7+y*13)%5;g.fillStyle=['#d6a364','#c99252','#d2a060','#c58d4e','#dbaa6c'][Math.abs(k)|0];g.fillRect(x,y,15,298)}
  const X=v=>w/2+v*S,Z=v=>h/2+v*S,l=(a,b,c,d)=>{g.beginPath();g.moveTo(X(a),Z(b));g.lineTo(X(c),Z(d));g.stroke()};g.strokeStyle='#fffdf5';g.lineWidth=5;
  for(const a of[3.03,2.57]){l(-a,-6.7,-a,6.7);l(a,-6.7,a,6.7)}
  for(const s of[-1,1]){l(-3.05,s*6.68,3.05,s*6.68);l(-3.05,s*5.92,3.05,s*5.92);l(-3.05,s*1.98,3.05,s*1.98);l(0,s*1.98,0,s*6.68)}
 })}));f.rotation.x=-Math.PI/2;
 const wall=tex(1024,256,(g,w,h)=>{g.fillStyle='#174a4e';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){const q=g.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#0f3a3e');q.addColorStop(.5,'#1c5559');q.addColorStop(1,'#0f3a3e');g.fillStyle=q;g.fillRect(x,40,32,h)}
  g.fillStyle='#0c2f32';g.fillRect(0,34,w,8);g.fillStyle='#8a5f33';g.fillRect(0,h-34,w,34);g.fillStyle='#a87642';g.fillRect(0,h-34,w,4)});
 const wm=new T3.MeshBasicMaterial({map:wall});
 const a=add(new T3.PlaneGeometry(14,6.5),wm);a.position.set(0,3.25,-10);
 const b=add(new T3.PlaneGeometry(20,6.5),wm);b.position.set(-7,3.25,0);b.rotation.y=Math.PI/2;
 const c=add(new T3.PlaneGeometry(20,6.5),wm);c.position.set(7,3.25,0);c.rotation.y=-Math.PI/2;
 const r=add(new T3.PlaneGeometry(14,20),new T3.MeshBasicMaterial({color:'#0e3033'}));r.position.y=6.5;r.rotation.x=Math.PI/2;
 for(const x of[-4.6,4.6])for(const z of[-7,-2,3]){const m=add(new T3.PlaneGeometry(.7,2.2),new T3.MeshBasicMaterial({color:'#dfeee2'}));m.position.set(x,6.45,z);m.rotation.x=Math.PI/2}
 for(let i=-1;i<2;i++){const m=add(new T3.BoxGeometry(14,.12,.18),mat('#0a2629'));m.position.set(0,6.2,i*5-1)}
 const nt=tex(1024,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(20,16,12,.62)';g.lineWidth=1.6;for(let x=0;x<=w;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(let y=0;y<=h;y+=8){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}});
 const n=add(new T3.PlaneGeometry(6.1,.76),new T3.MeshBasicMaterial({map:nt,transparent:true,side:2,depthWrite:false}));n.position.set(0,1.17,0);
 const tp=add(new T3.BoxGeometry(6.1,.075,.02),mat('#fffdf5'));tp.position.y=1.515;
 for(const x of[-3.07,3.07]){const p=add(new T3.CylinderGeometry(.025,.03,1.55,10),mat('#e9e4d6'));p.position.set(x,.775,0)}
}
const blob=r=>{const m=add(new T3.CircleGeometry(r,20),new T3.MeshBasicMaterial({color:'#3a2008',transparent:true,opacity:.42,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.012;return m};
function racket(col){const g=new T3.Group(),fr=mat(col),r=add(new T3.TorusGeometry(.13,.011,8,28),fr,g);r.scale.y=1.2;
 const s=add(new T3.CircleGeometry(.127,24),new T3.MeshBasicMaterial({map:tex(128,128,(c,w)=>{c.fillStyle='rgba(255,253,245,.5)';c.fillRect(0,0,w,w);c.strokeStyle='#fff';c.lineWidth=2;for(let i=0;i<w;i+=12){c.beginPath();c.moveTo(i,0);c.lineTo(i,w);c.moveTo(0,i);c.lineTo(w,i);c.stroke()}}),transparent:true,side:2,depthWrite:false}),g);s.scale.y=1.2;
 const h=add(new T3.CylinderGeometry(.007,.007,.26,8),fr,g);h.position.y=-.28;const k=add(new T3.CylinderGeometry(.017,.018,.17,10),mat('#20262a'),g);k.position.y=-.48;return g}
const UP=V(0,1,0),cyl=(r1,r2,c)=>{const m=add(new T3.CylinderGeometry(r1,r2,1,12),mat(c));return m};
const limb=(m,a,b)=>{const d=b.clone().sub(a),l=d.length()||.001;m.position.copy(a).addScaledVector(d,.5);m.scale.y=l;m.quaternion.setFromUnitVectors(UP,d.divideScalar(l))};
function person(rd,dk,hr){const O={},sk='#e8b48c';cur=O.g=new T3.Group();scn.add(cur);
 O.torso=cyl(.2,.155,rd);O.hip=cyl(.16,.175,dk);O.neck=cyl(.05,.055,sk);O.head=add(new T3.SphereGeometry(.115,20,16),mat(sk));O.head.scale.y=1.15;O.hair=add(new T3.SphereGeometry(.124,20,12,0,6.3,0,1.75),mat(hr));
 O.shL=add(new T3.SphereGeometry(.075,12,10),mat(rd));O.shR=add(new T3.SphereGeometry(.075,12,10),mat(rd));
 for(const s of['L','R']){O['sl'+s]=cyl(.05,.068,rd);O['ua'+s]=cyl(.036,.045,sk);O['fa'+s]=cyl(.027,.037,sk);O['ha'+s]=add(new T3.SphereGeometry(.042,10,8),mat(sk));O['st'+s]=cyl(.075,.09,dk);O['th'+s]=cyl(.055,.075,sk);O['cf'+s]=cyl(.04,.055,sk);O['sk'+s]=cyl(.042,.042,'#fffdf5');O['ft'+s]=add(new T3.BoxGeometry(.1,.075,.27),mat('#fffdf5'))}
 O.rk=racket('#ffe14d');O.rk.scale.setScalar(1.22);cur.add(O.rk);O.sd=blob(.36);cur=scn;return O}
const OP=[person('#f0563a','#20323c','#1d1512'),person('#f0563a','#20323c','#6b4526')],MT=person('#2f7fd6','#fffdf5','#1d1512');MT.g.rotation.y=Math.PI;
const mid=(a,b,bend)=>a.clone().add(b).multiplyScalar(.5).add(bend);
function pose(O,s){O.g.visible=!!s;if(!s)return;const x=s.x,z=s.z,ph=(x*1.7+z*1.3)*3.4,at=(a,b,c)=>V(x+a,b,z+c),cr=.07;
 const rel=V(s.r[0],s.r[1],s.r[2]),n=V(s.n[0],s.n[1],s.n[2]).normalize(),shR=at(-.2,1.4-cr,0),shL=at(.2,1.4-cr,0);
 const hc=V(-.32,1.42,.42).lerp(rel,s.w).add(V(x,0,z)).addScaledVector(n,s.k);
 const sd=hc.clone().sub(shR).normalize();sd.addScaledVector(n,-sd.dot(n));if(sd.lengthSq()<.02)sd.set(-.3,1,0).addScaledVector(n,-n.y);sd.normalize();
 const xa=sd.clone().cross(n);O.rk.matrixAutoUpdate=true;O.rk.quaternion.setFromRotationMatrix(new T3.Matrix4().makeBasis(xa,sd,n));O.rk.position.copy(hc);
 let hand=hc.clone().addScaledVector(sd,-.58);const dv=hand.clone().sub(shR);if(dv.length()>.62)dv.setLength(.62),hand=shR.clone().add(dv),O.rk.position.copy(hand).addScaledVector(sd,.58);
 const hL=at(.34,1.12+.45*s.w*(rel.y>1.7?1:.2),.36),eR=mid(shR,hand,V(-.1,-.06,-.08)),eL=mid(shL,hL,V(.1,-.08,0));
 limb(O.torso,at(0,.98-cr,0),at(0,1.45-cr,.02));limb(O.hip,at(0,.82-cr,0),at(0,1-cr,0));limb(O.neck,at(0,1.42-cr,.02),at(0,1.56-cr,.03));
 O.head.position.set(x,1.66-cr,z+.04);O.hair.position.set(x,1.675-cr,z+.02);O.hair.rotation.x=-.35;O.shL.position.copy(shL);O.shR.position.copy(shR);
 for(const[S,a,e,h]of[['R',shR,eR,hand],['L',shL,eL,hL]]){limb(O['ua'+S],e,a);limb(O['sl'+S],a.clone().lerp(e,.55),a);limb(O['fa'+S],h,e);O['ha'+S].position.copy(h)}
 for(const[S,q]of[['R',-1],['L',1]]){const sw=Math.sin(ph+(q>0?Math.PI:0)),f=at(q*.25,.05+Math.max(0,sw)*.07,sw*.17),hp=at(q*.09,.88-cr,0),kn=mid(hp,f,V(q*.03,.02,.12)),an=f.clone().add(V(0,.05,-.04));limb(O['th'+S],kn,hp);limb(O['st'+S],hp.clone().lerp(kn,.55),hp);limb(O['cf'+S],an,kn);limb(O['sk'+S],an,an.clone().lerp(kn,.3));O['ft'+S].position.copy(f).add(V(0,0,.05))}
 O.sd.position.set(x,.012,z)}
let SO;const SH=new T3.Group();
// 操作ガイドの床の印
const mark=new T3.Group();{const m=new T3.MeshBasicMaterial({color:'#ffe14d',transparent:true,opacity:.9,depthWrite:false}),r=add(new T3.RingGeometry(.34,.44,40),m,mark),d=add(new T3.CircleGeometry(.14,24),m,mark);r.rotation.x=d.rotation.x=-Math.PI/2}mark.visible=false;scn.add(mark);
// 自分が狙っている場所。相手コートの床に出す
const aim=new T3.Group(),AIMM=new T3.MeshBasicMaterial({color:'#ff6a4d',transparent:true,opacity:.8,depthWrite:false,depthTest:false});
{const r=add(new T3.RingGeometry(.3,.44,36),AIMM,aim);r.rotation.x=-Math.PI/2;
 // 床のリングだけだと、低い目線では遠くで潰れて見えない。真下を指す円錐を浮かせる
 const c=add(new T3.ConeGeometry(.18,.36,18),AIMM,aim);c.rotation.x=Math.PI;c.position.y=.5;
 aim.userData.cone=c;r.renderOrder=c.renderOrder=4}
aim.visible=false;scn.add(aim);
// 「おすすめの球だったら」の比較用。実際の球と並べて、金色の球で出す
const gho=new T3.Group(),GHC='#ffc531',ghm=o=>new T3.MeshBasicMaterial({color:GHC,transparent:true,opacity:o,depthWrite:false,depthTest:false});
{const b=add(new T3.SphereGeometry(.075,14,10),ghm(.95),gho);b.renderOrder=6;gho.userData.ball=b;
 gho.userData.trail=[...Array(11).keys()].map(i=>{const m=add(new T3.SphereGeometry(.052-.004*i,8,6),ghm(.5-.04*i),gho);m.renderOrder=6;return m});
 const r=add(new T3.RingGeometry(.26,.4,32),ghm(.75),gho);r.rotation.x=-Math.PI/2;r.renderOrder=6;gho.userData.ring=r}
gho.visible=false;scn.add(gho);
const gAt=(pts,t)=>{if(t<=0)return pts[0];for(let i=1;i<pts.length;i++)if(pts[i].t>=t){const a=pts[i-1],b=pts[i],f=(t-a.t)/Math.max(1e-6,b.t-a.t);return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f}}return pts[pts.length-1]};
let ghoSet=false;
function ghostShow(pts,t){if(!pts||!pts.length){gho.visible=false;return}
 ghoSet=true;gho.visible=true;const u=gho.userData,p=gAt(pts,t);
 u.ball.position.set(p.x,p.y,p.z);u.ball.visible=t>=0;
 u.ball.scale.setScalar(clamp(cam.position.distanceTo(u.ball.position)*.22,.9,2.4));
 u.trail.forEach((m,i)=>{const w=t-(i+1)*.03;m.visible=w>0;if(w>0){const q=gAt(pts,w);m.position.set(q.x,q.y,q.z);m.scale.copy(u.ball.scale)}});
 const e=pts[pts.length-1];u.ring.position.set(e.x,.02,e.z)}
scn.add(SH);{const c=add(new T3.ConeGeometry(.062,.13,14,1,true),new T3.MeshBasicMaterial({color:'#fff',side:2}),SH);c.rotation.x=Math.PI/2;c.position.z=-.06;const k=add(new T3.SphereGeometry(.03,12,8),new T3.MeshBasicMaterial({color:'#ffe9c2'}),SH);k.position.z=.03;const o=SO=add(new T3.ConeGeometry(.08,.17,14,1,true),new T3.MeshBasicMaterial({color:'#06191b',side:1}),SH);o.rotation.x=Math.PI/2;o.position.z=-.04}
const ssd=blob(.13), trail=[...Array(12).keys()].map(i=>add(new T3.SphereGeometry(.045-.003*i,8,6),new T3.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.5-.038*i,depthWrite:false})));
const RG=add(new T3.RingGeometry(.9,1,40),new T3.MeshBasicMaterial({color:'#ffe14d',transparent:true,opacity:.95,side:2,depthTest:false}));RG.visible=false;
const MR=racket('#ff6a4d');cam.add(MR);
const arrow=new T3.ArrowHelper(V(0,0,1),V(0,0,0),1.1,'#ff3d1f',.28,.2);arrow.visible=false;scn.add(arrow);
let BF=70;
// 名札。ラケットと球の邪魔をしないよう足元に置き、遠くても同じ大きさで見せる
const TAGS=['#ff6a4d','#ff6a4d','#5aa9f5'].map(c=>{const m=new T3.Sprite(new T3.SpriteMaterial({transparent:true,depthTest:false,depthWrite:false}));m.visible=false;m.renderOrder=5;m.userData={c,t:''};scn.add(m);return m});
function tag(i,t,b,g,s){const m=TAGS[i];m.visible=!!(t&&b);if(!m.visible)return;const x=g*b.x,z=g*b.z,d=Math.max(.5,hyp(x-s.px,z-s.pz-.1));if(d<1.1||z>s.pz-.3){m.visible=false;return}
 if(m.userData.t!==t){m.userData.t=t;let w=0;const f='900 44px "Zen Kaku Gothic New","Hiragino Sans",sans-serif',k=document.createElement('canvas').getContext('2d');k.font=f;w=Math.ceil(k.measureText(t).width)+44;m.material.map?.dispose();m.material.map=tex(w,68,(q,W,H)=>{q.fillStyle='rgba(10,36,39,.82)';q.beginPath();q.moveTo(16,0);q.arcTo(W,0,W,H,16);q.arcTo(W,H,0,H,16);q.arcTo(0,H,0,0,16);q.arcTo(0,0,W,0,16);q.fill();q.fillStyle=m.userData.c;q.fillRect(14,H-10,W-28,5);q.font=f;q.fillStyle='#fbf6ea';q.textAlign='center';q.textBaseline='middle';q.fillText(t,W/2,H/2-2)});m.material.map.minFilter=T3.LinearFilter;m.material.needsUpdate=true;m.userData.a=w/68}
 const h=d*Math.tan(cam.fov*Math.PI/360)*2*24/(ren.domElement.clientHeight||700);m.scale.set(h*m.userData.a,h,1);m.position.set(x,.02-h*.7,z)}
function size(el){const w=el.clientWidth||300,h=el.clientHeight||300,p=w/h<1;if(ren.domElement.parentNode!==el)el.appendChild(ren.domElement);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=BF=p?70:52;
 const off=el.id=='view'?h*(p?.13:.08):0;cam.setViewOffset(w,h,0,off,w,h);cam.updateProjectionMatrix()}
// s:{px,pz,yw,pt,ox,oz,r,n,w,k,s:[x,y,z],v:[..],ms}
function draw(s,ar,top){cam.position.set(s.px,1.62,s.pz+.1);cam.rotation.set(s.pt,s.yw,0);const fv=BF+clamp((s.pt-.12)/.6,0,1)*20;if(Math.abs(fv-cam.fov)>.05){cam.fov=fv;cam.updateProjectionMatrix()} // 見上げるほど視野を広げ、床と壁を残す
 pose(OP[0],s.op[0]);pose(OP[1],s.op[1]);pose(MT,s.mt);if(s.mt&&hyp(-s.mt.x-s.px,-s.mt.z-s.pz-.1)<.75)MT.g.visible=false;
 {const t=typeof mode!='undefined'&&mode!='home'&&S?.tag;tag(0,t&&t.os[0],s.op[0],1,s);tag(1,t&&t.os[1],s.op[1],1,s);tag(2,t&&t.m,s.mt,-1,s)}
 SH.position.set(...s.s);{const d=cam.position.distanceTo(SH.position);SH.scale.setScalar(clamp(d*.24,.8,2.3));SO.visible=d>1.8}SH.lookAt(s.s[0]+s.v[0],s.s[1]+s.v[1],s.s[2]+s.v[2]+1e-4);ssd.position.set(s.s[0],.014,s.s[2]);
 trail.forEach((m,i)=>{const d=(i+1)*.016;m.position.set(s.s[0]-s.v[0]*d,s.s[1]-s.v[1]*d,s.s[2]-s.v[2]*d);m.visible=hyp(...s.v)>5});
 RG.visible=s.rg>=0;if(RG.visible){RG.position.copy(SH.position);RG.quaternion.copy(cam.quaternion);RG.scale.setScalar(.1+s.rg*.9)}
 const q=s.ms;{const h=typeof hand!='undefined'&&hand=='l'?-1:1,w=clamp(cam.aspect*1.9,.8,1.25),sc=cam.aspect>.62?.78:1;MR.scale.set(sc*h,sc,sc);MR.position.set(h*(.3*w-q*.2),-.74+q*.5,-.86-q*.06);MR.rotation.set(-.5-q*.7,h*-.35,h*(-.35+q*.7))}
 arrow.visible=!!ar;if(ar){const n=V(...s.op[s.ai].n).normalize();arrow.position.copy(OP[s.ai].rk.position);arrow.setDirection(n)}
 // 振り返りの俯瞰。コート全体を上から見る
 MR.visible=!top;
 if(top){cam.position.set(0,10.2,7.4);cam.rotation.set(-.95,0,0);if(Math.abs(cam.fov-58)>.05){cam.fov=58;cam.updateProjectionMatrix()}}
 if(!ghoSet)gho.visible=false;ghoSet=false; // 振り返り以外では比較の球を消す
 ren.render(scn,cam)}
