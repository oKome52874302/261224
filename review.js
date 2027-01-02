// 試合後の振り返り。すべて記録したスナップショットと同じ物理計算から出す
let RV=null;
const f1=v=>v.toFixed(1),f2=v=>v.toFixed(2);
const area=(x,z)=>{const d=Math.abs(z),a=d<2.6?'前':d<4.6?'中央':'奥',s=x<-.85?'左':x>.85?'右':'';return s?s+(a=='中央'?'サイド':a):a=='中央'?'真ん中':'センター'+a};
const course=s=>{const dx=s.land.x-s.from.x;if(Math.abs(dx)<1)return'ストレート';return s.from.x*s.land.x<0&&Math.abs(dx)>1.7?'クロス':'センター寄り'};
const spots=['左奥','奥の中央','右奥','左サイド','真ん中','右サイド','左前','前の中央','右前'],lab=c=>spots[c.row*3+c.col+1]+'への'+NAME[c.kind];
function study(R,i){const s=R.shots[i],nx=R.shots[i+1],ts=LV[S.lvl].ts,o={s,nx};o.end=nx?nx.t:R.end;
 if(s.by==1){const pts=path(s.from,s.v),it=intercept(pts,s.p,1,PV,.2);o.yaw=Math.atan2(s.v.vx,s.v.vz)/D2R;o.pit=Math.atan2(s.v.vy,hyp(s.v.vx,s.v.vz))/D2R;o.home=hyp(s.p.x-s.h.x,s.p.z-s.h.z);
  o.out=!isIn(s.land.x,s.land.z)||(i==0&&badServe(s.land,R.srv,sideOf(R)));
  const clears=!(R.why=='相手がネット'&&!nx);o.net=!clears;
  if(it&&clears&&s.mine){const dx=it.x-s.p.x,dz=it.z-s.p.z,l=hyp(dx,dz);o.it=it;o.need=Math.max(0,l-.9);if(o.need>.35){let m=0;for(const q of R.snaps){if(q.t<s.t||q.t>o.end)continue;const u=(q.vx*dx+q.vz*dz)/l,d=((q.px-s.p.x)*dx+(q.pz-s.p.z)*dz)/l;if(q.t-s.t<.55&&d<-.15)o.wrong=true;if(o.re==null&&u>.7)o.re=(q.t-s.t)/ts}}}
  o.lost=!nx&&R.win==1&&s.mine}
 else if(s.cand){const e=appraise(R,i);o.e=e;o.a=e.a;o.b=e.best;o.good=e.tier==2}
 return o}
const sideOf=R=>R.sd;
// 振り返りの課題から、合う練習へ直接進む
// 振り返りの課題を、実際のコートで試せる形に置き換える
const REAL=[
 [/逆に動/,'相手が打つ瞬間に、足を止めて構える','ノックで、出球を見てから動き出す。当たったかではなく、打たれる前に動かなかった回数を数えます。'],
 [/陣形|戻りきる/,'打ったらすぐ、ホームへ1歩戻る','打った場所で球を見送らない。ラリー練習で、戻れた回数を相手に数えてもらいます。'],
 [/反応が遅い/,'構えの重心を、遅れている側へ少し寄せる','左右の振り回しで、遅い側を多めに出してもらいます。'],
 [/振るのが早い|振るのが遅い/,'打点を、体の少し前に固定する','素振りで、毎回同じ高さ・同じ位置で当てる感覚をそろえます。'],
 [/空振り/,'手を伸ばす前に、足で球の近くまで入る','ノックで、届くかどうかより入り方だけを見ます。'],
 [/アウトの球/,'奥のラインとの距離を、立ち位置で覚える','下がった時に、ラインを見ずに足で分かるまで繰り返します。'],
 [/自分のミス/,'止まって打てる所まで入ってから振る','苦しい時は無理をせず、高い球で時間を作る判断も練習のうちです。'],
 [/配球|打点で打たれ|備え|読まれ/,'同じ場所へ2回続けて打たない','ノックで、1球ごとに違うコースへ返します。']];
function xfer(T,Rs,mine){
 const top=T[0]&&T[0][1]||'',r=REAL.find(a=>a[0].test(top)),n=mine.length;
 const cells=[0,0,0,0,0,0,0,0,0];mine.forEach(o=>{const i=o.s.row*3+o.s.col+1;if(i>=0&&i<9)cells[i]++});
 const mx=Math.max.apply(null,cells),lose={};
 Rs.filter(R=>R.win==1).forEach(R=>{const k=R.why||'失点';lose[k]=(lose[k]||0)+1});
 const ls=Object.entries(lose).sort((a,b)=>b[1]-a[1]).slice(0,4);
 let h=r?`<p class="act">${r[1]}</p><p class="sub">${r[2]}</p>`
   :top?`<p class="act">「${top}」を、次の練習で1つだけ意識する</p>`
   :'<p class="act">大きな穴はありません。一つ上のレベルで試しましょう。</p>';
 if(n>2){const zero=cells.filter(c=>!c).length;
  h+='<h4>自分が打った球の、落ちた場所（相手コート）</h4><div class="xg">'+cells.map((c,i)=>`<i class="${c&&c==mx?'hi':''}"><b>${c}</b><span>${spots[i]}</span></i>`).join('')+'</div>'
   +`<p class="sub">${n}球。`+(zero>=5?`使えたのは${9-zero}か所だけです。空いている所へ1本混ぜるだけで、相手の足は止まりません。`:`一番多いのは${spots[cells.indexOf(mx)]}で${Math.round(mx/n*100)}%です。`)+'</p>'}
 if(ls.length)h+='<h4>失点の内訳</h4><ul class="xl">'+ls.map(a=>`<li><span>${a[0]}</span><b class="n">${a[1]}点</b></li>`).join('')+'</ul>';
 $('xf').innerHTML=h+'<p class="axn" style="margin-top:16px">ここに出るのは、ゲームの判定から選んだ一般的な基本です。部活の指導や、実際のコートでの感覚が優先です。</p>';
 $('xfer').hidden=false}
const TODR=[[/逆に動/,'read'],[/反応が遅い|戻りきる/,'corner'],[/陣形/,'front'],[/届く球を見送|空振り/,'smash']];
function todr(t){const b=$('todr'),k=t&&(TODR.find(a=>a[0].test(t))||[])[1];b.hidden=!k;if(k){b.textContent='「'+DR[k].t+'」を練習する';b.onclick=()=>{store.set('dr',drill=k);const m=md;md='p';start();md=m}}}
// 採点。すでに測っている値だけから出す。0〜1に直してから重みをかける
const GW={'返球':.26,'得点':.2,'読み':.16,'配球':.12,'一歩目':.1,'位置':.08,'ミス':.08};
const grate=(v,lo,hi)=>v==null?null:clamp((v-lo)/(hi-lo),0,1);
function grade(rows){
 const ok=rows.filter(a=>a[1]!=null);const box=$('grade');
 if(ok.length<2){box.hidden=true;return null}
 let s=0,w=0;for(const a of ok){s+=a[1]*GW[a[0]];w+=GW[a[0]]}
 const t=Math.round(Math.pow(clamp(s/w,0,1),1.35)*100);
 $('gv').innerHTML=t+'<small>点</small>';
 $('gt').textContent=t>=85?'文句なしの内容です。':t>=70?'かなり良い内容です。':t>=50?'悪くない内容です。':t>=30?'伸びしろの大きい内容です。':'まだこれからの内容です。';
 $('gb').innerHTML=ok.map(a=>`<div class="gr${a[1]<.45?' low':''}"><span>${a[0]}</span><i><u style="width:${Math.round(a[1]*100)}%"></u></i><em>${a[2]}</em></div>`).join('');
 $('gn').textContent=`レベル${S.lvl+1}で測った${ok.length}項目から出した、このゲームの中での目安です。勝ち負けと、拾えた球の数も入ります。レベルや点数の違う試合とは比べられません。`;
 box.hidden=false;return t}
// 良かったプレー／いまひとつだったプレー。1球ずつの判定から選び、理由を1行で添える
function plays(Rs,me,all,op){
 const G=[],B=[],nm=o=>`${S.drill?o.ri+1+'本目':o.ri+1+'ラリー目'}の${o.ji+1}球目　${o.s.by?'相手の'+NAME[o.s.kind]:'あなたの'+NAME[o.s.kind]}`;
 const push=(a,w,o,t)=>{if(o)a.push([w,o,t])};
 for(const o of me){const R=Rs[o.ri],win=!o.nx&&R.win==0;
  if(o.good){const p=plus(o.a);
   push(G,3+(win?2:0)+(o.a.score-70)/20,o,`${o.e.scene}の場面で${lab(o.a)}（${o.a.score}点）。${p.length?p.join('、')+'狙いでした。':'弱点の少ない配球でした。'}${win?'この球で得点。':''}`)}
  else if(o.e&&o.e.tier==0){const m=minus(o.a),lost=!o.nx&&R.win==1;
   push(B,2+(lost?2:0)+(o.b.score-o.a.score)/15,o,`${lab(o.a)}（${o.a.score}点）より、${lab(o.b)}（${o.b.score}点）の方が有効でした。${m.length?m[0]+'のが弱点です。':''}${lost?'この球の後に失点。':''}`)}}
 for(const o of op){const R=Rs[o.ri];
  if(o.nx&&o.need>1.2&&o.re!=null&&o.re<.35)
   push(G,2.5+o.need*.6,o,`${area(o.s.land.x,o.s.land.z)}へ${f1(o.need)}m動く必要がある球に、${f2(o.re)}秒で反応して返しました。`);
  if(o.wrong)push(B,2.4+(o.lost?1.5:0),o,`一歩目が逆方向でした。面の向きが決まる前に動き出しています。${o.lost?'この球を落として失点。':''}`);
  else if(o.lost&&o.s.whiff)push(B,3,o,o.s.whiff.er==null?'空振り。球に届かない位置で振っていました。':`${f2(Math.abs(o.s.whiff.er))}秒${o.s.whiff.er<0?'早く':'遅く'}振って空振りでした。`);
  else if(o.lost&&o.s.near&&!o.out)push(B,3.2,o,'届く位置にいたのに、打っていません。');
  else if(o.lost&&o.re==null&&o.need>.35)push(B,2.6,o,`届くには${f1(o.need)}mの移動が必要でしたが、その方向へ動き出せていません。`);
  if(o.out&&o.nx&&!o.nx.who)push(B,2,o,'見送ればアウトだった球を打っています。奥のラインとの距離を、立ち位置で覚えましょう。')}
 for(const R of Rs){const o=R.st[R.shots.length-1];
  if(R.win==1&&/(が)(アウト|ネット)$/.test(R.why||'')&&!/^(相手|パートナー)/.test(R.why)&&o.s.by==0)
   push(B,2.2,o,`${R.why}で失点。体から遠い打点や低い打点ほど、球はぶれます。`);
  if(R.win==0&&R.shots.length>=7)push(G,1.8+R.shots.length*.1,o,`${R.shots.length}球のラリーを競り勝ちました。`)}
 const pickTop=a=>{a.sort((x,y)=>y[0]-x[0]);const out=[],seen=new Set();
  for(const q of a){const k=q[1].ri+'-'+q[1].ji;if(seen.has(k))continue;seen.add(k);out.push(q);if(out.length==3)break}return out};
 const g=pickTop(G),b=pickTop(B),box=$('key');
 const sec=(t,a,c,em)=>`<h4>${t}</h4>`+(a.length?a.map(q=>`<button class="${c}"><b>${nm(q[1])}</b>${q[2]}</button>`).join(''):`<p>${em}</p>`);
 box.innerHTML=sec('良かったプレー',g,'g','今回は、はっきり良かったと言える球は見つかりませんでした。')
  +sec('いまひとつだったプレー',b,'b','大きく崩れた球はありませんでした。');
 const L=[...g,...b];
 [...box.querySelectorAll('button')].forEach((btn,i)=>btn.onclick=()=>{const o=L[i][1];pick(o.ri,o.ji);setTop(true);RV.t=RV.a;RV.play=true;$('rp').textContent='停止';$('rev').scrollTop=Math.max(0,$('rr').offsetTop-10)})}
function openReview(){$('again').disabled=false;$('again').textContent=S.drill?`もう${DN}本`:'もう一試合';$('toh').textContent='設定を変える';netRev();todr(null);const Rs=S.rallies;Rs.forEach((R,i)=>{R.st=R.shots.map((_,j)=>study(R,j));R.st.forEach((o,j)=>{o.ri=i;o.ji=j})});
 const all=Rs.flatMap(R=>R.st),mine=all.filter(o=>o.s.by==0&&!o.s.who),op=all.filter(o=>o.s.by==1&&!o.net),me=all.filter(o=>o.a),re=op.filter(o=>o.re!=null&&!o.wrong),avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const ar=avg(re.map(o=>o.re)),gd=me.filter(o=>o.good).length,far=op.filter(o=>o.home>1.3&&!/^s(long|short)/.test(o.s.kind)),lose=Rs.filter(R=>R.win==1);
 const w=S.score[0]>S.score[1];$('fs').textContent=S.drill?`${S.score[0]}/${Rs.length}`:S.score.join(' - ');
 const T=[];
 const wr=op.filter(o=>o.wrong);if(wr.length>1)T.push([wr.length*1.5,'逆に動いた球が多い',`<b>一歩目が逆だった球が${wr.length}球。</b>打たれる前に決め打ちせず、相手の面が決まるまで止まって待つと減ります。`]);
 if(far.length>=2)T.push(S.dbl?[far.length*.7,'陣形に入るのが遅い',`<b>陣形からずれていた球が${far.length}球</b>（${op.length}球中）。攻める時は前後、上げた後は左右。パートナーがいない方を埋めます。`]:[far.length,'戻りきる前に打たれている',`<b>ホームに戻れていない球が${far.length}球。</b>打ったらすぐ中央へ。間に合わない時は高い球で時間を作ります。`]);
 const by={};re.forEach(o=>{const k=area(o.s.land.x,o.s.land.z);(by[k]=by[k]||[]).push(o.re)});const slow=Object.entries(by).filter(e=>e[1].length>1).map(([k,a])=>[k,avg(a),a.length]).sort((a,b)=>b[1]-a[1])[0];
 if(slow&&slow[1]>ar+.03)T.push([1.8,`${slow[0]}への反応が遅い`,`<b>${slow[0]}への一歩目が平均${f2(slow[1])}秒</b>（全体は${f2(ar)}秒、${slow[2]}球）。構えの重心を少しそちらへ寄せてみましょう。`]);
 const easy=me.filter(o=>o.e.tier==0);if(easy.length>1){// おすすめとの差が一番大きい観点を課題にする
  const d=AX.map(([k,t],j)=>[k,easy.reduce((x,o)=>x+WT[o.e.scene][j]*Math.max(0,o.b.F[k]-o.a.F[k]),0)]).sort((x,y)=>y[1]-x[1])[0][0],n=easy.length,q=`<b>別の狙いが有効だった球が${n}球</b>（${me.length}球中）。`;
  T.push([n*.8,...({move:['相手を動かす配球が少ない',q+'相手がいない側だけでなく、前後にも揺さぶると足が止まります。'],low:['相手に高い打点で打たれている',q+'特に多いのは、相手に上から打たせた球です。速さより、沈む球か奥いっぱいの球を選びましょう。'],ready:['打った後の備えが間に合わない',q+'特に多いのは、自分が戻る前に次を打たれる球です。体勢が悪い時は、まっすぐか、高く奥へ返して時間を作ります。'],safe:['無理な狙いが多い',q+'打点が低い時や体から遠い時は、ラインから余裕のある所を狙います。'],read:['配球が読まれやすい',q+'同じ所が続いています。相手が戻り始めたら、もう一度同じ側へ打つのも有効です。']}[d])])}
 const tk=me.filter(o=>o.s.er!=null),ea=tk.filter(o=>o.s.er<-.07).length,la=tk.filter(o=>o.s.er>.07).length,wf=op.filter(o=>o.s.whiff);if(Math.max(ea,la)>1&&ea!=la)T.push([Math.max(ea,la)*1.1,ea>la?'振るのが早い':'振るのが遅い',ea>la?`<b>早く振った球が${ea}球</b>（遅い球は${la}球）。球を左へ引っかけやすくなります。もう一呼吸、球を引きつけてから振りましょう。`:`<b>遅れて振った球が${la}球</b>（早い球は${ea}球）。球が右へ流れて短くなります。先に落下点へ入り、待って打つ形を作りましょう。`]);
 if(wf.length>1)T.push([wf.length*1.6,'空振りが多い',`<b>空振りが${wf.length}球。</b>まず球の近くまで動き、体の少し前で打つことを優先しましょう。`]);
 const np=op.filter(o=>o.lost&&o.s.near&&!o.out&&!o.s.whiff);if(np.length)T.push([np.length*2,'届く球を見送っている',`<b>届く位置にいたのに打たなかった球が${np.length}球。</b>`+(tm=='self'?'枠が白く光っている間に振れば当たります。':'打つ方向は移動しながら早めに入れておきます。')]);
 const ot=op.filter(o=>o.out&&o.nx&&!o.nx.who);if(ot.length)T.push([ot.length*1.2,'アウトの球を拾っている',`<b>見送ればアウトだった球を${ot.length}球打っています。</b>奥のラインに自分が立つ位置を基準に判断しましょう。`]);
 const er=lose.filter(R=>/(が)(アウト|ネット)$/.test(R.why)&&!/^(相手|パートナー)/.test(R.why));if(er.length)T.push([er.length*1.3,'自分のミスでの失点',`<b>ネットとアウトでの失点が${er.length}点。</b>体から遠い打点や低い打点ほど球がぶれます。止まって打てる位置まで入りましょう。`]);

 // 返球：自分が取るはずだった球（アウトは除く）のうち、返せた割合
 const tgt=op.filter(o=>o.s.mine&&!o.out),gav=tgt.filter(o=>o.lost),back=tgt.length>=3?1-gav.length/tgt.length:null;
 // 読み：逆に動いた球に加え、動き出せなかった球も数える（立っているだけで満点にしない）
 const mv=op.filter(o=>o.need>.35),nog=mv.filter(o=>!o.wrong&&o.re==null),rd=mv.length>=3?1-(wr.length+nog.length)/mv.length:null;
 const tot=S.score[0]+S.score[1],pts=S.drill?(Rs.length?S.score[0]/Rs.length:null):(tot?S.score[0]/tot:null);
 // できていたこと
 const G=[],zn=new Set(mine.map(o=>o.s.row*3+o.s.col+1)),lg=Rs.reduce((x,R)=>Math.max(x,R.shots.length),0);
 if(tgt.length>=5&&back>=.8)G.push([2.6,`<b>取るはずの球を${tgt.length-gav.length}/${tgt.length}球返しています。</b>まず拾えているのが一番の土台です。`]);
 if(mv.length>=4&&!wr.length&&!nog.length)G.push([2.4,`<b>逆に動いた球は0。</b>動きが必要だった${mv.length}球とも、面を見てから正しい方へ動けています。`]);
 else if(mv.length>=6&&(wr.length+nog.length)/mv.length<.15)G.push([1.6,`<b>動けなかった球は${wr.length+nog.length}球だけ</b>（動きが必要だった${mv.length}球中）。`]);
 if(ar!=null&&ar<.4)G.push([2.2,`<b>一歩目が平均${f2(ar)}秒。</b>0.4秒を切るのが目安なので、反応は速いほうです。`]);
 if(me.length>=4&&gd/me.length>=.4)G.push([2,`<b>有効な配球が${gd}/${me.length}球。</b>狙いが効いています。`]);
 if(op.length>=4&&mine.length>=4&&!far.length)G.push([1.4,`<b>打たれた時、いつも${S.dbl?'陣形':'ホーム'}に入れていました。</b>`]);
 if(tk.length>=4&&(tk.length-ea-la)/tk.length>=.6)G.push([1.6,`<b>ぴったりのタイミングが${tk.length-ea-la}/${tk.length}球。</b>`]);
 if(lose.length>=2&&mine.length>=4&&!er.length)G.push([1.3,`<b>ネットとアウトでの失点は0。</b>無理な球を選んでいません。`]);
 if(mine.length>=6&&zn.size>=6)G.push([1.5,`<b>打ち分けた場所が${zn.size}か所。</b>コースが読まれにくい配球です。`]);
 if(lg>=6)G.push([1.2,`<b>最長${lg}球のラリー</b>を続けました。`]);
 if(wf.length==0&&mine.length>=5)G.push([1,`<b>空振りは0。</b>`]);
 if(S.drill){drillSave();const at=S.drill.k=='front'||S.drill.k=='back';for(let i=T.length;i--;)if(!at&&/動かす配球|高い打点で打たれ|備えが|無理な狙い|配球が読まれ/.test(T[i][1])||/陣形|戻りきる/.test(T[i][1]))T.splice(i,1);if(ar>.45)T.push([6,'',`<b>一歩目が平均${f2(ar)}秒。</b>0.4秒を切るのが目安です。当たるかどうかより、面が見えた瞬間に動き出すことを優先しましょう。`]);T.push(...drillTips(all))}
 G.sort((a,b)=>b[0]-a[0]);T.sort((a,b)=>b[0]-a[0]);$('fh').textContent=S.drill?DR[S.drill.k].t+'の練習。'+(S.drill.prev?`前回は${S.drill.prev.ok}/${S.drill.prev.n}`:'このレベルでは初めて'):(over()?(w?'勝ち。':'負け。'):'途中で終了。')+(T[0]?'課題は「'+T[0][1]+'」':'大きな穴はありません');
 if(!S.drill&&!S.net)todr(T.map(t=>t[1]).find(x=>TODR.some(a=>a[0].test(x))));
 {const b=$('lvup'),d=S.score[0]-S.score[1],up=S.drill?over()&&S.score[0]>=9:over()&&d>=S.goal*.6;b.hidden=!(up&&!S.net&&S.lvl<4);b.textContent=`レベル${S.lvl+2}に挑戦`;const L0=S;b.onclick=()=>{$('lv').children[L0.lvl+1].click();$('again').onclick()}}
 $('nums').innerHTML=[...(mine.length?[[`${mine.length}`,'自分が打った球']]:[]),[ar!=null?f2(ar)+'<small>秒</small>':'—','平均の一歩目（打たれてから）'],[me.length?`${gd}/${me.length}`:'—','有効な配球'],...(tk.length?[[`${tk.length-ea-la}/${tk.length}`,'ぴったりのタイミング']]:[]),S.drill?[me.length?f1(avg(me.map(o=>o.s.from.y)))+'<small>m</small>':'—','平均の打点の高さ']:[op.length?f1(avg(op.map(o=>o.home)))+'<small>m</small>':'—',S.dbl?'打たれた時の陣形とのずれ':'打たれた時のホームとのずれ']].map(a=>`<div><b class="n">${a[0]}</b><span>${a[1]}</span></div>`).join('');

 const PT=grade([['返球',grate(back,.45,1),tgt.length?`${tgt.length-gav.length}/${tgt.length}球`:''],
  ['読み',grate(rd,.4,1),mv.length?`逃し ${wr.length+nog.length}/${mv.length}球`:''],
  ['配球',me.length>=4?grate(me.reduce((x,o)=>x+(o.e.tier==2?1:o.e.tier==1?.5:0),0)/me.length,.2,.8):null,`有効 ${gd}/${me.length}球`],
  ['得点',grate(pts,.2,.8),S.drill?`${S.score[0]}/${Rs.length}本`:S.score.join('-')],
  ['一歩目',grate(ar,.50,.25),ar==null?'':f2(ar)+'秒'],
  ['位置',op.length>=3&&mine.length>=5?grate(avg(op.map(o=>o.home)),1.9,.7):null,op.length>=3?f1(avg(op.map(o=>o.home)))+'mずれ':''],
  ['ミス',mine.length>=5?clamp(1-(er.length+wf.length+ot.length)*2/mine.length,0,1):null,`${er.length+wf.length+ot.length}球`]]);
 recSave(op,me,re,gd,PT);
 $('gl').innerHTML=(G.length?G.slice(0,3).map(g=>g[1]):[tgt.length?`取るはずの球を返せたのは<b>${tgt.length-gav.length}/${tgt.length}球</b>。はっきり良かったと言える数字は、今回はまだ出ていません。まずはここを増やすところからです。`:'球数が少ないので、まだ何とも言えません。']).map(t=>`<li>${t}</li>`).join('');
 plays(Rs,me,all,op);
 xfer(T,Rs,mine);
 $('tl').innerHTML=(T.length?T.slice(0,3).map(t=>t[2]):[S.drill?'10本とも安定しています。一つ上のレベルで試してみましょう。':'一歩目も配球も安定しています。一つ上のレベルで試してみましょう。']).map(t=>`<li>${t}</li>`).join('');
 $('rl').innerHTML=Rs.map((R,i)=>`<button class="${R.win?'lose':''}">${S.drill?(R.win?'失敗':'成功'):R.win?'失点':'得点'}<br><span class="n" style="font-size:20px">${S.drill?i+1:R.score.join('-')}</span></button>`).join('');
 [...$('rl').children].forEach((b,i)=>b.onclick=()=>pick(i));
 $('rev').scrollTop=0;let k=Rs.map(R=>R.win).lastIndexOf(1);pick(k<0?Rs.length-1:k)}
function pick(i,j){const R=S.rallies[i];if(j==null){j=R.shots.length-1;}
 const o=R.st[j],s=o.s;RV={i,j,R,o,a:Math.max(R.snaps[0].t,s.t-.7),b:Math.min(o.end+.25,R.snaps[R.snaps.length-1].t),t:s.t,play:false};
 [...$('rl').children].forEach((b,q)=>b.setAttribute('aria-pressed',q==i));$('sn').textContent=`${j+1}/${R.shots.length}球目　${s.by?S.tag?.os[s.who]||'相手':s.who?S.tag?.m||'パートナー':'あなた'}の${NAME[s.kind]}`;$('pv').disabled=j==0;$('nx').disabled=j==R.shots.length-1;$('pv').style.opacity=j?1:.4;$('nx').style.opacity=j<R.shots.length-1?1:.4;$('rp').textContent='再生';
 $('map').innerHTML=mapSvg(o);$('say').innerHTML=text(o,R);
 // おすすめの球の軌道。打った直後までを、実際の球と並べて見せる
 GHP=null;GHT=s.t;
 if(s.by==0&&!s.who&&o.a&&o.b&&o.b!==o.a&&o.b.v){try{GHP=path(s.from,o.b.v)}catch(e){GHP=null}}
 $('rif').hidden=!GHP;
 if(GHP){const b=o.b,d=b.need==null?null:Math.round(b.need*10)/10;
  $('ifn').innerHTML=`金色が<b>${lab(b)}</b>（${b.score}点）。`
   +(!b.reach?'相手は間に合いません。':d>=2?`相手はここから${d}m動かないと届きません。`:d>=.8?`相手はここから${d}m動く必要があります。`:'相手はあまり動かずに取れますが、返しにくい球です。')
   +`<span class="note">打った直後までの予測です。この先どうなったかは分かりません。</span>`}
 setIf(RVIF);
 const gb=$('say').querySelector('[data-go]');
 if(gb)gb.onclick=()=>{const[a,c]=gb.dataset.go.split('-').map(Number);pick(a,c);setTop(true);RV.t=RV.a;RV.play=true;$('rp').textContent='停止'}}
// 失点の起点。自分の球のうち、おすすめとの差が大きく、終盤に近いものを選ぶ
function blame(R){
 const my=R.st.filter(o=>o.s.by==0&&!o.s.who&&o.a),lastI=R.shots.length-1;
 let best=null;
 for(const o of my){const gap=o.b.score-o.a.score;if(gap<8)continue;
  const nx=o.nx,hard=nx&&nx.by==1&&/^(smash|drive|push)$/.test(nx.kind);
  const sc=gap*(.6+.4*(lastI?o.ji/lastI:1))+(hard?10:0);
  if(!best||sc>best.sc)best={o,sc,gap,hard}}
 return best}
function blameHtml(R){
 const L=R.st[R.shots.length-1],tag=S.drill?'失敗':'失点';
 const mineErr=/(が)(アウト|ネット)$/.test(R.why||'')&&!/^(相手|パートナー)/.test(R.why);
 const my=R.st.filter(o=>o.s.by==0&&!o.s.who&&o.a),b=blame(R);
 let h='',go='';
 if(mineErr)h+=`直接の原因は、最後の${R.shots.length}球目のミスです。`;
 if(b&&!(mineErr&&b.o.ji==R.shots.length-1)){const a=b.o.a,m=minus(a);
  h+=`${mineErr?'ただ、その前の':'きっかけは'}<b>${b.o.ji+1}球目の${lab(a)}</b>${mineErr?'も効いています':'です'}。${lab(b.o.b)}なら${b.o.b.score}点のところ、この球は${a.score}点。${m.length?m[0]+'のが弱点でした。':''}${b.hard?'この後、相手に強い球を打たれています。':''}`;
  go=`<button data-go="${b.o.ri}-${b.o.ji}">その球を見る</button>`}
 else if(!my.length)h+='あなたが打ち返す前に終わったラリーです。';
 else if(!mineErr)h+='配球に、はっきり悪いものは見つかりません。';
 if(!mineErr&&L&&L.s.by==1){const x=[];
  if(L.home>1.3)x.push(`打たれた瞬間、${S.dbl?'陣形':'ホーム'}から${f1(L.home)}m離れていました`);
  if(L.wrong)x.push('一歩目が逆方向でした');
  else if(L.re==null&&L.need>.35)x.push('その方向へ動き出せていません');
  else if(L.re>.45)x.push(`一歩目が${f2(L.re)}秒と遅れました`);
  if(x.length)h+=x.join('。')+'。'}
 return `<p class="bl"><b>この${tag}の起点：</b>${h||'はっきりした原因は見つかりません。相手の球が良かった場面です。'}${go}</p>`}
function text(o,R){const s=o.s,c=course(s),p=[];const last=!o.nx?`<p><b>${S.drill?'結果':'このラリーの結果'}：</b>${S.drill?(R.win?'失敗':'成功'):R.win?'失点':'得点'}${S.drill&&!R.win?'':`（${R.why}）`}</p>`+(R.win==1?blameHtml(R):''):'';
 if(s.by==1){const y=Math.round(Math.abs(o.yaw)),t=Math.round(o.pit),dir=y<7?'ほぼ正面':`あなたから見て${o.yaw>0?'右':'左'}へ${y}°`;
  const why={clear:`面が上へ${t}°開き、振りも大きいので奥へ伸びる球です。`,lob:`下から面を上へ${t}°向けて大きく振っているので、奥へ上がる球です。`,smash:`高い打点から面が${t<0?'下へ'+-t+'°':'ほぼ水平'}、振りも速いので強打です。`,drop:`面は${t<0?'下へ'+-t+'°':'上へ'+t+'°'}で強打に似ていますが、振りが小さいのでドロップです。`,net:`ネット際で振りがほとんどないので、手前に落とす球です。`,block:'後ろの低い打点で振りが小さいので、手前に短く返す球です。',drive:`体の横の打点で面が${Math.abs(t)<8?'ほぼ水平':'上へ'+t+'°'}なので、低く速い球です。`,push:'ネット近くの高い打点なので、押し込んでくる球です。',slong:`面が上へ${t}°、振りも大きいのでロングです。`,sshort:'振りが小さいのでショートです。'}[s.kind];
  p.push(`<h3>ラケットの角度から、${c}の${NAME[s.kind]}でした</h3><p>面の左右は<b>${dir}</b>、打点の高さは<b>${f1(s.from.y)}m</b>。${why}落下点は${area(s.land.x,s.land.z)}です。</p>`);
  if(o.net)p.push('<p>この球はネットを越えませんでした。</p>');
  else{let m='';if(S.dbl&&R.st[0]!=o){const h=s.h;p.push(`<p><b>陣形：</b>${s.att?'攻めの流れなので前後の形':'守りの場面なので左右の形'}。パートナーが${area(s.m.x,s.m.z)}にいたので、あなたは<b>${h.f}</b>が理想です。${o.home>1.3?`実際は${area(s.p.x,s.p.z)}で、<b>${f1(o.home)}m</b>ずれていました。`:'良い位置にいました。'}</p>`)}
   if(!s.mine)m+='パートナーが取る球でした。'+(o.nx&&!o.nx.who?'あなたが割り込んで打っています。':'この間に、次の陣形へ動きます。');
   else if(!S.dbl&&o.home>1.3&&R.st[0]!=o)m+=`打たれた瞬間、ホームから<b>${f1(o.home)}m</b>ずれた${area(s.p.x,s.p.z)}にいました。`;
   if(!s.mine){}else if(o.need<=.35)m+='その場からほぼ手が届く球でした。';else if(o.need!=null){m+=`届くには<b>${f1(o.need)}m</b>の移動が必要でした。`;if(o.wrong)m+='<b>一歩目が逆方向</b>でした。面の向きが決まるまで待てば取り戻せます。';else if(o.re==null)m+='その方向へは動き出せていません。';else if(o.re<.05)m+='打たれる前から正しい方向へ動けていました。';else m+=`一歩目は<b>${f2(o.re)}秒後</b>${o.re<.3?'で、速い反応です。':o.re<.45?'です。面が見えた時点で動ければ、もう少し縮まります。':'で、出遅れています。'}`}
   if(o.out&&s.mine)m+=o.nx?'<b>見送ればアウト</b>の球でした。':'見送って正解です。';else if(o.lost&&s.whiff)m+=s.whiff.er==null?'<b>空振り</b>。球に届かない位置で振っていました。':`<b>${f2(Math.abs(s.whiff.er))}秒${s.whiff.er<0?'早く':'遅く'}振って空振り</b>でした。`;else if(o.lost&&s.near)m+='<b>届く範囲には入っていた</b>ので、'+(tm=='self'?'振っていれば返せました。':'打つ方向を先に入れておけば返せました。');
   p.push(`<p><b>あなたの動き：</b>${m}</p>`)}}
 else if(s.who&&R.st[0]!=o)p.push(`<h3>パートナーの${lab(s)}</h3><p>${{lob:1,clear:1}[s.kind]?'高く上げた球なので、次は<b>左右</b>に並んで守ります。':'攻めの球なので、<b>前後</b>の形で次の甘い球を狙います。'}パートナーは${area(s.m.x,s.m.z)}、あなたは${area(s.p.x,s.p.z)}にいました。</p>`);
 else if(!o.a)p.push(`<h3>${NAME[s.kind]}でラリー開始</h3><p>${area(s.land.x,s.land.z)}へのサーブ。${s.kind=='slong'?'相手を下げられますが、浅いと強打されます。':'強打されにくい代わりに、次の球は前に来やすくなります。'}</p>`);
 else{const{a,best,atk,safe,scene,tier}=o.e,pl=plus(a),mi=minus(a),ls=c=>plus(c).join('、')||'観点の偏りが少ない';
  p.push(`<h3>${tier==2?'有効な配球でした':tier==1?'悪くない配球です':`${lab(best)}の方が有効でした`}</h3><p>${{攻め:'打点が高く、攻められる場面',互角:'互角の場面',守り:'体勢が苦しく、立て直したい場面'}[scene]}です。相手は<b>${s.os.map(q=>area(q.x,q.z)).join('と')}</b>にいました。あなたの${lab(a)}は<b>${a.score}点</b>。${pl.length?'良い点は、'+pl.join('、')+'こと。':''}${mi.length?'弱点は、'+mi.join('、')+'こと。':''}</p>`);
  p.push(bars(a,best===a?null:best)+(best===a?'':`<p class="axn">赤い線は、${lab(best)}（${best.score}点）の場合</p>`));
  if(tier<2){const L=[[best,'一番のおすすめ']];if(atk!==best&&atk.score>=a.score-3)L.push([atk,'攻めるなら']);if(safe!==best&&safe!==atk&&safe.score>=a.score-3)L.push([safe,'立て直すなら']);p.push(L.map(([c,t])=>`<p><b>${t}：</b>${lab(c)}（${c.score}点）。${ls(c)}。</p>`).join(''))}
  if(s.er!=null)p.push(`<p><b>振るタイミング：</b>${Math.abs(s.er)<=.07?'ぴったりでした。':s.er<0?`${f2(-s.er)}秒早く、狙いより左・長めにずれやすい打ち方でした。`:`${f2(s.er)}秒遅く、狙いより右・短めにずれやすい打ち方でした。`}</p>`);
  const m=[];if(s.from.y<1)m.push(`打点が${f1(s.from.y)}mと低く、強打は選べない場面でした。もう少し早く入れば選択肢が増えます。`);else if(s.from.y>1.95)m.push(`打点${f1(s.from.y)}mは十分高く、強打もドロップも選べました。`);
  if(!o.nx&&R.win==1&&(/(が)(アウト|ネット)$/.test(R.why)&&!/^(相手|パートナー)/.test(R.why)))m.push(s.bad>.75?'体から遠いか、動きながらの打点で球がぶれました。':'狙いからわずかに外れました。');
  if(m.length)p.push(`<p><b>打点：</b>${m.join('')}</p>`)}
 return p.join('')+last}
function mapSvg(o){const s=o.s,X=v=>v*100,l=(a,b,c,d)=>`<path d="M${X(a)} ${X(b)}L${X(c)} ${X(d)}"/>`,dot=(p,c,t,dy=0)=>`<circle cx="${X(p.x)}" cy="${X(p.z)}" r="24" fill="${c}" stroke="#2b1a07" stroke-width="5"/><text x="${clamp(X(p.x),-240,240)}" y="${X(p.z)+dy}" text-anchor="middle">${t}</text>`;
 const ar=(a,b,c,d)=>{const r=Math.atan2(b.z-a.z,b.x-a.x),bx=X(b.x),bz=X(b.z),h=q=>`L${bx-42*Math.cos(r+q)} ${bz-42*Math.sin(r+q)}M${bx} ${bz}`;return`<path d="M${X(a.x)} ${X(a.z)}L${bx} ${bz}" stroke="${c}" stroke-width="13" ${d?'stroke-dasharray="26 18"':''} fill="none"/><path d="M${bx} ${bz}${h(.5)}${h(-.5)}" stroke="${c}" stroke-width="13" fill="none"/>`};
 let g='';if(s.by==1){g+=ar(s.from,o.net?{x:s.from.x+(s.land.x-s.from.x)*.4,z:0}:s.land,'#c22a10');if(o.it&&o.need>.35)g+=ar(s.p,o.it,'#0d5257',1)+`<text x="${clamp(X(o.it.x),-200,200)}" y="${X(o.it.z)+(o.it.z>6?-50:78)}" text-anchor="middle">迎える点</text>`}
 else{if(o.a&&o.b!==o.a&&!o.good)g+=ar(s.from,{x:o.b.tx,z:o.b.tz},'#0d5257',1)+`<text x="${clamp(X(o.b.tx),-190,190)}" y="${X(o.b.tz)+(o.b.tz<-5.5?-40:75)}" text-anchor="middle">おすすめ</text>`;g+=ar(s.from,s.land,'#c22a10')}
 return`<svg viewBox="-360 -740 720 1480" role="img" aria-label="上から見たコート"><style>text{font:900 44px "Zen Kaku Gothic New",sans-serif;fill:#2b1a07;paint-order:stroke;stroke:#ecc48d;stroke-width:12px}</style><rect x="-360" y="-740" width="720" height="1480" rx="24" fill="#d9a566"/><g stroke="#fffdf5" stroke-width="6" fill="none"><rect x="-305" y="-670" width="610" height="1340"/><rect x="-259" y="-670" width="518" height="1340"/>${l(-3.05,-1.98,3.05,-1.98)}${l(-3.05,1.98,3.05,1.98)}${l(0,-1.98,0,-6.7)}${l(0,1.98,0,6.7)}</g><path d="M-315 0H315" stroke="#2b1a07" stroke-width="10"/>${s.os.map((q,i)=>dot(q,'#ff6a4d',escT(S.tag?.os[i]||'相手'),-42)).join('')}${s.m?dot(s.m,'#2f7fd6',escT(S.tag?.m||'味方'),76):''}${dot(s.p,'#fffdf5','あなた',76)}${g}</svg>`}
let RVTOP=false;
const setTop=v=>{RVTOP=v;$('rtop').setAttribute('aria-pressed',v)};
$('rtop').onclick=()=>setTop(!RVTOP);
// 「おすすめの球だったら」を、実際の球と並べて出す
let RVIF=false,GHP=null,GHT=0;
const setIf=v=>{RVIF=v&&!!GHP;$('rif').setAttribute('aria-pressed',RVIF);$('ifn').hidden=!RVIF};
$('rif').onclick=()=>setIf(!RVIF);
function revFrame(dt){const r=RV;if(!r)return;if(r.play){r.t+=dt*.5*LV[S.lvl].ts;if(r.t>=r.b){r.t=r.b;r.play=false;$('rp').textContent='再生'}}
 if(document.activeElement!==$('ss')||r.play)$('ss').value=(r.t-r.a)/(r.b-r.a)*1000;
 const q=r.R.snaps;let i=Math.round((r.t-q[0].t)/(DT*2));i=clamp(i,0,q.length-1);
 ghostShow(RVIF&&GHP?GHP:null,r.t-GHT);
 draw(q[i],r.o.s.by==1&&r.t>r.o.s.t-.12&&r.t<r.o.s.t+.12,RVTOP)}
$('rp').onclick=()=>{const r=RV;if(r.t>=r.b-.01)r.t=r.a;r.play=!r.play;$('rp').textContent=r.play?'停止':'再生'};
$('ri').onclick=()=>{RV.t=RV.o.s.t;RV.play=false;$('rp').textContent='再生'};
$('ss').oninput=e=>{RV.play=false;$('rp').textContent='再生';RV.t=RV.a+(RV.b-RV.a)*e.target.value/1000};
$('pv').onclick=()=>RV.j&&pick(RV.i,RV.j-1);$('nx').onclick=()=>RV.j<RV.R.shots.length-1&&pick(RV.i,RV.j+1);
$('again').onclick=()=>{if(S.net)return netRematch();if(S.drill){const m=md;md='p';drill=S.drill.k;start();md=m}else start()};$('toh').onclick=()=>S.net?netBack():show('home');
$('bstart').disabled=false;mdUi();show('home');requestAnimationFrame(frame);
