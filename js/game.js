'use strict';
// ===== すごろく ほんたい =====
const ECO={normal:['ふつう','⛅','#1659c9'],boom:['こうけいき（好況）','📈','#e8305a'],bust:['ふけいき（不況）','📉','#45506a']};
const CARDS={dice2:['🎲','サイコロ 2こ','2こ ふって たした かず すすむ'],pick:['🎯','すきな め','1〜6の すきな かずだけ すすむ'],shield:['🛡️','コインの まもり','つぎに へる コインを ふせぐ'],exp:['🚄','とっきゅうけん','サイコロに 3 たして すすむ'],half:['🏷️','とち はんがく','つぎに かう とちが はんがく']};
const ecoG=n=>G.eco==='boom'?n*2:G.eco==='bust'?Math.ceil(n/2):n;
const same=(a,b)=>a.id===b.id||(G.set.battle==='team'&&a.team===b.team);
const price=i=>Math.max(1,G.eco==='boom'?PREF[i].pr+1:G.eco==='bust'?Math.ceil(PREF[i].pr/2):PREF[i].pr);
const mono=(i)=>{const o=G.land[i];if(!o)return false;const m=REG[PREF[i].r].m.filter(k=>k!==W.quiet);return m.length>1&&m.every(k=>G.land[k]&&same(G.players[G.land[k].o],G.players[o.o]))};
const toll=i=>ecoG(Math.ceil(PREF[i].pr/2)+G.land[i].lv-1)*(mono(i)?2:1);
const landVal=p=>Object.entries(G.land).reduce((a,[i,l])=>l.o===p.id?a+PREF[i].pr+2*(l.lv-1):a,0);
const total=p=>p.coins+landVal(p);
const span=s=>W.id!=='japan'||s.course==='all'?[0,PREF.length-1]:s.course==='west'?[0,23]:[24,46];

// ----- ばんめん -----
const cell=i=>{const b=PREF[i].b;return[b[0]*1700,b[1]*1203]};
function buildBoard(){const b=$('#board');b.innerHTML='';b.style.backgroundImage=W.board?`url(${W.board})`:'none';
 if(W.draw){b.style.backgroundColor='#2aa5ee';const pts=PREF.map((_,i)=>cell(i));
  b.innerHTML=`<svg viewBox="0 0 1700 1203" style="position:absolute;inset:0;width:100%;height:100%">${W.board?'':`<g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round">${[...Array(46)].map((_,i)=>`<path d="M${(i*397)%1660} ${(i*211)%1180}q12-14 24 0t24 0"/>`).join('')}</g><g transform="translate(-150 -240) scale(4.45)" stroke-linejoin="round">${PREF.slice(2).map(p=>`<path d="${p.p}" fill="#7fd14b" stroke="#f6e7a8" stroke-width="3"/>`).join('')}${PREF.slice(2).map(p=>`<path d="${p.p}" fill="#7fd14b" stroke="#5fae33" stroke-width=".5"/>`).join('')}</g><g transform="translate(250 0) scale(3.2)">${PREF.slice(0,2).map(p=>`<path d="${p.p}" fill="#7fd14b" stroke="#f6e7a8" stroke-width="2"/>`).join('')}</g>`}
  <polyline points="${pts.map(p=>p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="16" stroke-linejoin="round"/><polyline points="${pts.map(p=>p.join()).join(' ')}" fill="none" stroke="#e8305a" stroke-width="8" stroke-dasharray="18 12"/>
  ${pts.slice(1).map((p,i)=>{const q=pts[i],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;return Math.hypot(p[0]-q[0],p[1]-q[1])>260?`<g transform="translate(${x} ${y}) rotate(${Math.atan2(p[1]-q[1],p[0]-q[0])*57.3})"><circle r="22" fill="#e8305a" stroke="#ffc81e" stroke-width="5"/><path d="M-9-5H1v-8l13 13L1 13V5H-9z" fill="#fff"/></g>`:''}).join('')}</svg>
  <div style="position:absolute;left:40px;top:40px;background:#fff;border-radius:24px;padding:10px 26px;font-size:44px;font-weight:900;color:var(--red);line-height:1.2">ながさきけん<br><span style="color:var(--blue);font-size:34px">まちめぐり すごろく</span></div>`;
  PREF.forEach((p,i)=>{const[x,y]=cell(i),c=CC[p.c];b.append(el(`<div style="position:absolute;left:${x-61}px;top:${y-66}px;width:122px;height:132px;background:#fffdf5;border:6px solid ${i===0||i===PREF.length-1?'var(--red)':c};border-radius:16px;text-align:center;overflow:hidden;line-height:1.05;box-shadow:0 4px 6px rgba(0,0,0,.3)"><span style="position:absolute;left:0;top:0;background:${c};color:#fff;font-size:13px;padding:2px 6px;border-radius:0 0 10px 0">${p.n}</span><div style="font-size:${p.y.length>9?8:p.y.length>7?9:11}px;padding-top:3px;padding-left:18px;white-space:nowrap">${p.y}</div><div style="font-size:${p.k.length>4?19:24}px;font-weight:900;white-space:nowrap">${p.k}</div><img src="${W.img(i)}" alt="" style="width:100%;height:${p.e||p.x?42:62}px;object-fit:cover">${p.e?`<div style="background:${p.e>0?'var(--blue)':'#d11a1a'};color:#fff;font-size:14px;padding:3px">コイン${p.e>0?'+':'−'}${Math.abs(p.e)}</div>`:p.x?`<div style="background:#b8890b;color:#fff;font-size:14px;padding:3px">とっきゅう+${p.x}</div>`:''}<div style="position:absolute;left:0;right:0;bottom:0;background:${c};color:#fff;font-size:12px;padding:4px 0;white-space:nowrap">${p.s}</div></div>`))});
  [[0,'スタート'],[PREF.length-1,'ゴール']].forEach(([i,t])=>{const[x,y]=cell(i);b.append(el(`<div style="position:absolute;left:${x-50}px;top:${y-92}px;width:100px;text-align:center;background:var(--red);color:#fff;border:3px solid #fff;border-radius:14px;font-size:16px">${t}</div>`))})}
 G.players.forEach(p=>b.append(el(`<div class="tok" id="tok${p.id}">${av(p)}</div>`)));drawTok();drawLand()}
function drawTok(){const g={};G.players.forEach(p=>(g[p.pos]??=[]).push(p));for(const k in g){let[x,y]=cell(k);y+=14;g[k].forEach((p,i)=>{const n=g[k].length,t=$('#tok'+p.id),r=n>1?(n>6?50:36):0,a=i/n*6.283-1.57;t.style.left=x+Math.cos(a)*r+'px';t.style.top=y+Math.sin(a)*r+'px'})}}
function drawLand(){$$('.own').forEach(e=>e.remove());for(const i in G.land){const[x,y]=cell(i),l=G.land[i];$('#board').append(el(`<div class="own" style="left:${x+50}px;top:${y-56}px;background:${G.players[l.o].color}">${['','🏠','🏨','🏰'][l.lv]}</div>`))}}
const cam={x:850,y:600,s:.5,all:0};
function applyCam(){const v=$('#view'),w=v.clientWidth,h=v.clientHeight,s=cam.s,B=$('#board');const cl=(c,sz,vw)=>sz*s<=vw?sz/2:Math.max(vw/2/s-60/s,Math.min(sz-vw/2/s+60/s,c));cam.x=cl(cam.x,1700,w);cam.y=cl(cam.y,1203,h);B.style.transform=`translate(${w/2-cam.x*s}px,${h/2-cam.y*s}px) scale(${s})`}
const fitS=()=>Math.min($('#view').clientWidth/1700,($('#view').clientHeight-150)/1203);
function focus(i){cam.all=0;const w=innerWidth,h=innerHeight;cam.s=Math.max(fitS(),Math.min(1.35,Math.max(.78,Math.min(w,h)/560)));[cam.x,cam.y]=cell(i);cam.y+=40/cam.s;applyCam()}
const overview=()=>{cam.all=1;cam.s=fitS();cam.x=850;cam.y=601;applyCam()};
{const v=$('#view');let g=null;v.onpointerdown=e=>{g={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y};$('#board').classList.add('drag');try{v.setPointerCapture(e.pointerId)}catch{}};v.onpointermove=e=>{if(g){cam.x=g.cx-(e.clientX-g.x)/cam.s;cam.y=g.cy-(e.clientY-g.y)/cam.s;applyCam()}};v.onpointerup=v.onpointercancel=()=>{g=null;$('#board').classList.remove('drag')};addEventListener('resize',()=>{if(G&&!$('#game').hidden)cam.all?overview():applyCam()})}

// ----- ひょうじ -----
function hud(){const cur=G.players[G.turn];$('#hud').classList.toggle('many',G.players.length>6);$('#hud').innerHTML=G.players.map(p=>`<div class="chip ${p===cur?'now':''}" data-p="${p.id}" style="--c:${p.color}">${av(p)}<div class="t"><div class="n">${G.set.battle==='team'?['🔴','🔵'][p.team]:''}${esc(p.name)}</div><div class="c">🪙${p.coins}</div><div class="st">${p.shield?'🛡️':''}${p.dbl?'✨':''}${p.dice2?'🎲':''}${p.cards.length?'🎴'+p.cards.length:''}${Object.values(G.land).filter(l=>l.o===p.id).length?' 🏠'+Object.values(G.land).filter(l=>l.o===p.id).length:''}${p.done?' 🏁':''}</div></div></div>`).join('');
 const s=G.set;$('#bar').innerHTML=`<div class="info"><span>${s.endBy==='turn'?`${Math.min(G.round,s.rounds)} / ${s.rounds} かい`:`${G.round}かいめ`}${s.endBy==='time'?`　⏰のこり ${Math.max(0,Math.ceil(s.minutes-(G.used||0)/60000))}ふん`:''}</span>${s.eco!=='off'?`<span style="color:${ECO[G.eco][2]}">${ECO[G.eco][1]} ${ECO[G.eco][0]}</span>`:''}${s.battle==='coop'?`<span>もくひょう 🪙${G.players.reduce((a,p)=>a+total(p),0)} / ${G.target}</span>`:''}</div><div id="acts"></div><div class="info"><button class="btn w s" id="bAll">${cam.all?'🔎 ちかく':'🗺️ ぜんたい'}</button><button class="btn w s" id="bMap">🧩 ちず</button><button class="btn w s" id="bSet">⚙️</button></div>`;
 $('#bAll').onclick=()=>{cam.all?focus(G.players[Math.min(G.turn,G.players.length-1)].pos):overview();$('#bAll').textContent=cam.all?'🔎 ちかく':'🗺️ ぜんたい'};$('#bMap').onclick=showMap;$('#bSet').onclick=pause}
async function pause(){const v=await ask({h:'ひとやすみ',c:'var(--ink)',btns:[{t:'つづける',v:0,c:'g'},{t:SET.snd?'🔊 おとを けす':'🔇 おとを だす',v:1,c:'w'},{t:SET.voice?'🗣️ よみあげを とめる':'🗣️ よみあげる',v:2,c:'w'},{t:SET.bgm?'🎵 BGMを とめる':'🎵 BGMを ながす',v:4,c:'w'},{t:'📒 ここまでの ふりかえり',v:5,c:'w'},{t:'🏠 メニューへ（つづきから あそべるよ）',v:3,c:'r'}]});if(v===1){SET.snd=SET.snd?0:1;saveSet()}if(v===2){SET.voice=SET.voice?0:1;saveSet()}if(v===3)location.reload();if(v===4){SET.bgm=SET.bgm?0:(SET.bgmLast||1);if(G.set.bgm)SET.bgmLast=G.set.bgm;G.set.bgm=SET.bgm;saveSet();SET.bgm?BGM.on():BGM.off()}if(v===5)review()}
async function coin(p,n,{eco=0,keep=0}={}){if(n>0){if(eco)n=ecoG(n);if(eco&&p.dbl){p.dbl=0;n*=2}}else if(n<0){if(p.shield&&!keep){p.shield=0;hud();await say('🛡️ まもった！','var(--green)');return 0}n=-Math.min(p.coins,-n)}
 p.coins+=n;hud();const c=$(`.chip[data-p="${p.id}"]`);if(n){c?.append(el(`<div class="pop ${n<0?'m':''}">${n>0?'+':'−'}${Math.abs(n)}</div>`));n>0?sfx.coin():sfx.lose()}await sleep(n?650:150);return n}
async function addCard(p,k=pick(Object.keys(CARDS))){if(p.cards.length>=3){await say('カードは 3まいまで。コイン +1');return coin(p,1)}p.cards.push(k);hud();await ask({h:'おたすけカード！',c:'var(--org)',body:`<div class="big">${CARDS[k][0]}</div><h3>${CARDS[k][1]}</h3><p>${CARDS[k][2]}</p>`,...cpu(p,1)})}
const loc=p=>p.human&&!isNet(p);
const cpu=(p,v,w)=>isNet(p)?{remote:p,dflt:v}:p.human?{}:{auto:v,wait:w||1300};
const who=p=>`<span style="color:${p.color}">${esc(p.name)}</span>`;

// ----- すすむ -----
async function walk(p,n){const[a,z]=span(G.set),t=$('#tok'+p.id);t.classList.add('now');const d=Math.sign(n);focus(p.pos);
 const N=Math.abs(n),sc=G.set.stepc;if(sc!=='off')stepShow(sc==='down'?N:0);
 for(let k=0;k<N;k++){if(p.pos===z&&d>0){if(G.set.mode==='goal')break;p.lap++;p.pos=a;passed(p,a);sfx.fan();await say(`✈️ ${PREF[z].k}から ${PREF[a].k}へ！`,'var(--blue)');drawTok();focus(p.pos);await sleep(350);await say('1しゅう ボーナス！ +3');await coin(p,3);continue}
  p.pos=Math.max(a,p.pos+d);t.classList.remove('hop');void t.offsetWidth;t.classList.add('hop');drawTok();focus(p.pos);sfx.hop();passed(p,p.pos);if(sc!=='off')stepShow(sc==='down'?N-k-1:k+1);await sleep(290/(G.set.mv||1))}
 if(sc!=='off'){await sleep(350);stepShow('')}
 t.classList.remove('now','hop');
 if(G.set.mode==='goal'&&p.pos===z&&!p.done){p.done=++G.goal;const b=[3,2,1,1][p.done-1];sfx.fan();FX.rain(120);await say(`🏁 ${p.done}ばんめに ゴール！ +${b}`);await coin(p,b)}}
async function turn(p){hud();focus(p.pos);if(p.done){return}
 await say(`${esc(p.name)} の ばん`,p.color);
 if(G.set.last&&G.round>1&&!p.dice2&&G.players.length>1&&G.players.every(q=>q===p||total(q)>total(p))&&Math.random()<.4){p.dice2=1;hud();await say('🍃 おいかぜ！ サイコロ 2こ','var(--green)')}
 let add=0,force=0,go=1;
 while(go){go=0;hud();
  if(p.human){let r;do{if(isNet(p)){r=await NET.req(p,{t:'turn',cards:!!(G.set.cards&&p.cards.length)})||'roll'}else{const A=$('#acts');A.innerHTML=`<button class="btn r" id="roll">🎲 サイコロを ふる</button>${G.set.cards&&p.cards.length?'<button class="btn o" id="card">🎴 カード</button>':''}`;r=await new Promise(q=>{$('#roll').onclick=()=>q('roll');if($('#card'))$('#card').onclick=()=>q('card')});A.innerHTML=''}
    if(r==='card'){const k=await ask({h:'どの カードを つかう？',c:'var(--org)',cls:'choice',...(isNet(p)?{remote:p,dflt:-1}:{}),btns:[...p.cards.map((k,i)=>({t:`${CARDS[k][0]} ${CARDS[k][1]}<br><small style="font-weight:500">${CARDS[k][2]}</small>`,v:i,c:'o'})),{t:'やめる',v:-1,c:'w'}]});if(k>=0){const c=p.cards.splice(k,1)[0];const u=await useCard(p,c);if(u.add)add+=u.add;if(u.force)force=u.force}hud()}}while(r==='card')}
  else{if(p.cards.length&&Math.random()<.4){const c=p.cards.pop(),u=await useCard(p,c);await say(`🎴 ${CARDS[c][1]}`,p.color);if(u.add)add+=u.add;if(u.force)force=u.force}await sleep(300)}
  const k=p.dice2?2:1;p.dice2=0;const n=await rollDice(k,`${esc(p.name)}`,force)+add;add=force=0;hud();await walk(p,n);if(p.done){await landOn(p,1);break}await landOn(p);if(p.again){p.again=0;if(!p.done){await say('🎲 もういちど！','var(--org)');go=1}}}}
async function useCard(p,c){sfx.ok();if(c==='dice2')p.dice2=1;if(c==='shield')p.shield=1;if(c==='half')p.half=1;if(c==='exp')return{add:3};if(c==='pick'){const n=await ask({h:'いくつ すすむ？',btns:[1,2,3,4,5,6].map(v=>({t:v,v,c:'o'})),...cpu(p,1+rnd(6))});return{force:n}}return{}}

// ----- とまった マス -----
const cardBody=i=>{const p=PREF[i];return`<div class="kc" style="--c:${CC[p.c]}"><img src="${W.img(i)}" alt="${p.s}"><div><span class="tag">${CN[p.c]}</span><div style="color:${CC[p.c]};margin-top:4px">${p.n}　${p.y}</div><div class="k">${p.k}</div><div class="s">${p.s}</div></div></div><p style="text-align:left;font-size:19px">${p.d.replace('|','<br>')}</p>`};
const readIt=i=>speak(`${PREF[i].y}。${PREF[i].d}`);
async function landOn(p,fin){const i=p.pos,P=PREF[i],s=G.set,c0=p.coins;NOTE=[];try{await landOn2(p,fin)}finally{(G.log??=[]).push({r:G.round,p:p.id,i,d:p.coins-c0,n:NOTE})}}
async function landOn2(p,fin){const i=p.pos,P=PREF[i],s=G.set;
 if(i===W.quiet){await ask({ov:'quiet',c:'#59636f',body:cardBody(i)+'<p>しずかに よんで、へいわに ついて かんがえて みよう。</p>',btns:[{t:'よみました',v:1,c:'w'}],on:()=>SET.voice&&readIt(i),...cpu(p,1,2500)});if(P.e){p.coins+=P.e;hud();await sleep(500)}await piece(p,i);return kinds(p,i)}
 const e=P.e;await ask({c:CC[P.c],body:cardBody(i)+(e?`<p style="background:${e>0?'var(--blue)':'#d11a1a'};color:#fff;border-radius:12px;font-weight:900;padding:4px;text-align:center">${e>0?'🔵 コインを もらう +'+ecoG(e):'🔴 コインを かえす −'+-e}</p>`:P.x&&!fin?`<p style="background:#9a6f00;color:#fff;border-radius:12px;font-weight:900;padding:4px;text-align:center">🟡 とっきゅう！ あとで ${P.x}マス すすむ</p>`:''),btns:[{t:'🗣️ よみあげ',v:0,c:'w'},{t:'つぎへ ▶',v:1,c:'g'}],on:o=>{const b=$('.bt .btn',o);if(p.human)b.onclick=()=>readIt(i);if(SET.voice)readIt(i)},...cpu(p,1,1700)});
 if(e)await coin(p,e,{eco:1});
 if(s.quiz)await quiz(p,i);
 await hogen(p,i);await edu(p,i);
 await piece(p,i);await kinds(p,i);
 let mv=0;if(P.g.f!=='none'&&Math.random()*100<s.gim)mv=await gimmick(p,P.g)||0;
 if(s.land)await land(p,i);
 if(!fin){if(P.x){await say(`🟡 とっきゅう！ ${P.x}マス`,'#9a6f00');mv+=P.x}if(mv)await walk(p,mv)}}
async function quiz(p,i){const P=PREF[i],c=G.seen[i]||0;G.seen[i]=c+1;let q,ops,a;if(c%2===0){q=P.q[0];ops=shuffle([1,2,3]).map(k=>({k,t:P.q[k]}));a=1}else{q=`${P.k}は どの ちほう？`;ops=shuffle([P.r,...shuffle(REG.map((_,k)=>k).filter(k=>k!==P.r)).slice(0,2)]).map(k=>({k,t:REG[k].n}));a=P.r}
 const v=await ask({h:'❓ クイズ',c:'var(--pur)',cls:'choice',body:`<p style="font-size:22px;font-weight:800">${q}</p>`,btns:ops.map(o=>({t:o.t,v:o.k,c:'p'})),on:()=>SET.voice&&speak(q),...cpu(p,Math.random()<cpuAcc(.7)?a:ops.find(o=>o.k!==a).k,1500)});
 note(`クイズ ${v===a?'⭕':'✖'}`);if(v===a){p.st.quiz++;sfx.ok();await say('⭕ せいかい！ +1','var(--green)');await coin(p,1)}else{sfx.ng();await ask({h:'おしい！',c:'var(--pur)',body:`<p style="font-size:22px">こたえは <b>${ops.find(o=>o.k===a).t}</b></p>`,btns:[{t:'おぼえた！',v:1,c:'g'}],...cpu(p,1)})}}
async function piece(p,i){if(MAP.got.includes(i)){if(i!==W.quiet){await say('🧩 ピースは あるよ。 +1','var(--blue)');await coin(p,1)}return}
 const done=await placePiece(i,!loc(p));p.st.piece++;G.map=MAP.got;if(done){note(REG[PREF[i].r].n+' かんせい');sfx.fan();FX.rain(90);await ask({h:`${REG[PREF[i].r].n} かんせい！`,c:REG[PREF[i].r].c,body:`<div class="big">🎉</div><p>${who(p)} に コイン +3</p>`,...cpu(p,1)});await coin(p,3)}
 if(MAP.got.length===PREF.length){fireworks(9);await ask({h:'ちずが ぜんぶ かんせい！',c:'var(--red)',body:`<div class="big">🏆</div><p>みんなに コイン +3！</p>`});for(const q of G.players)await coin(q,3)}}
async function kinds(p,i){if(!G.set.kinds)return;p.kinds[PREF[i].c]=1;if(Object.keys(p.kinds).length===3){p.kinds={};sfx.ok();await say('■●▲ 3しゅるい そろった！ +2','var(--pur)');await coin(p,2)}}
async function land(p,i){const l=G.land[i],c='var(--green)';
 if(!l){let pr=price(i);if(p.half)pr=Math.ceil(pr/2);if(p.coins<pr)return;const b=await ask({h:`${PREF[i].k}の とちを かう？`,c,body:`<div class="big">🏠</div><p style="font-size:21px">ねだん <b>🪙${pr}</b>　（もっている 🪙${p.coins}）</p><p>ほかの ひとが とまると コインを もらえるよ</p>`,btns:[{t:'かわない',v:0,c:'w'},{t:`かう −${pr}`,v:1,c:'g'}],...cpu(p,p.coins>=pr+1?1:0)});if(b){p.half=0;await coin(p,-pr,{keep:1});G.land[i]={o:p.id,lv:1};drawLand();hud();note('とちを かった');if(mono(i)){sfx.fan();await say('👑 ちほうを どくせん！ りょうきん 2ばい')}}return}
 const o=G.players[l.o];if(same(p,o)){if(l.lv<3&&p.coins>=2){const b=await ask({h:`${PREF[i].k}の たてものを おおきく する？`,c,body:`<div class="big">${['','🏠','🏨','🏰'][l.lv]} ➡ ${['','🏠','🏨','🏰'][l.lv+1]}</div><p>🪙2 で りょうきんも アップ</p>`,btns:[{t:'しない',v:0,c:'w'},{t:'する −2',v:1,c:'g'}],...cpu(p,p.coins>3?1:0)});if(b){await coin(p,-2,{keep:1});l.lv++;drawLand();sfx.ok()}}return}
 const t=toll(i),coop=G.set.battle==='coop';await ask({h:`${who(o)} の とちだ！`,c,body:`<div class="big">${['','🏠','🏨','🏰'][l.lv]}</div><p style="font-size:20px">${coop?`なかまが きてくれた！ ${who(o)} に +${t}`:`りょうきん 🪙${t} を はらおう`}</p>`,...cpu(p,1)});if(coop)return coin(o,t);note(`${o.name}の とち`);const n=await coin(p,-t);if(n)await coin(o,-n)}

// ----- ごとうち しかけ（データは data.js の g） -----
async function gimmick(p,g){const others=G.players.filter(q=>q!==p),C='var(--org)',c=x=>cpu(p,x),s=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
 if(g.f==='last'&&!others.length)g={...g,f:'coin',a:[2]};if(g.f==='pal'&&!others.length)g={...g,f:'coin',a:[2]};
 const opt=g.f==='opt',shop=g.f==='shop',cost=opt||shop?g.a[0]:0;if(cost>p.coins)return 0;
 note(g.i+' '+g.t);sfx.ok();FX.burst(innerWidth/2,innerHeight/3,18,g.i);if(SET.voice)speak(g.t+'。'+g.m);
 const tx={all:`みんなに コイン ${s(ecoG(g.a[0]))}`,coin:`コイン ${s(ecoG(g.a[0]||0))}`,fwd:'すすむ かずは おたのしみ！',tower:'1・2→+1　3・4→+2　5・6→+3',duel:`かったら コイン +${ecoG(g.a[1]||0)}、まけても +1`,last:'コイン +'+ecoG(g.a[0]||0)}[g.f]||'';
 const yes=await ask({h:`${g.i} ${g.t}`,c:C,body:`<div class="big">${g.i}</div><p style="font-size:20px">${g.m}</p>${tx?`<p><b>${tx}</b></p>`:''}`,btns:opt||shop?[{t:'やめておく',v:0,c:'w'},{t:cost?`やる −${cost}`:'いく！',v:1,c:'o'}]:[{t:'やってみる！',v:1,c:'o'}],...c(opt||shop?rnd(2):1)});if(!yes)return 0;
 switch(g.f){
 case'all':if(/はなび/.test(g.t))await fireworks(8);else FX.rain(40,g.i);for(const q of G.players)await coin(q,g.a[0],{eco:1});break;
 case'rassera':await rassera(p,g);break;
 case'coin':await coin(p,g.a[0],{eco:1});break;
 case'rou':{const o=overlay(`<div class="dlg" style="--c:${C}"><h3>${g.i} ルーレット</h3><div class="rl">${g.a.map(v=>`<div>${s(v)}</div>`).join('')}</div><div class="bt"><button class="btn r">ストップ！</button></div></div>`),D=$$('.rl div',o);let stop=0,k=0;$('.btn',o).onclick=()=>stop=1;if(!loc(p)){$('.btn',o).style.visibility='hidden';setTimeout(()=>stop=1,900/SPD)}while(!stop){D.forEach((d,j)=>d.classList.toggle('on',j===k%D.length));k++;sfx.tick();await sleep(80)}const ex=2+rnd(D.length*2);for(let j=0;j<ex;j++){D.forEach((d,m)=>d.classList.toggle('on',m===k%D.length));k++;sfx.tick();await sleep(120+j*45)}const v=g.a[(k-1)%D.length];await sleep(700);o.remove();if(v)await coin(p,v,{eco:1});else await say('なにも なかった…','var(--ink)');break}
 case'pick3':{const v=shuffle(g.a);const o=overlay(`<div class="dlg" style="--c:${C}"><h3>どれに する？</h3><div class="boxes">${v.map((_,i)=>`<button aria-label="${i+1}ばん">${g.i}</button>`).join('')}</div></div>`),B=$$('.boxes button',o);const k=loc(p)?await new Promise(r=>B.forEach((b,i)=>b.onclick=()=>r(i))):(await sleep(900),rnd(3));B.forEach((b,i)=>{b.onclick=null;b.textContent=s(v[i])||'0'});B[k].classList.add('op');sfx.ok();await sleep(1200);o.remove();if(v[k])await coin(p,v[k],{eco:1});else await say('ざんねん！','var(--ink)');break}
 case'duel':{const n=await rollDice(1,`${g.a[0]}いじょうで かち！`);const w=n>=g.a[0];await say(w?'🎉 だいせいこう！':'がんばったね！',w?'var(--red)':'var(--blue)');await coin(p,w?g.a[1]:1,{eco:w});break}
 case'tower':{const n=await rollDice(1,g.t);await coin(p,Math.ceil(n/2),{eco:1});break}
 case'shop':{await coin(p,-g.a[0],{keep:1});const n=await rollDice(1,g.t);await coin(p,n,{eco:1});break}
 case'opt':if(g.a[0])await coin(p,-g.a[0],{keep:1});return g.a[1];
 case'fwd':{const v=pick(g.a);await say(`${g.i} ${v}マス すすむ！`,C);return v}
 case'again':p.again=1;break;
 case'shield':p.shield=1;hud();await say('🛡️ まもりを もらった！','var(--green)');break;
 case'dbl':p.dbl=1;hud();await say('✨ つぎの コインが 2ばい！','#9a6f00');break;
 case'dice2':p.dice2=1;hud();await say('🎲 つぎは サイコロ 2こ！','var(--blue)');break;
 case'card':if(G.set.cards)await addCard(p);else await coin(p,2,{eco:1});break;
 case'pal':{const q=loc(p)?G.players[await ask({h:'だれと もらう？',c:C,btns:others.map(o=>({t:esc(o.name),v:o.id,c:'o'}))})]:pick(others);await coin(p,g.a[0],{eco:1});await coin(q,g.a[0],{eco:1});break}
 case'last':{const q=[...G.players].sort((a,b)=>a.coins-b.coins)[0];await say(`${esc(q.name)} に プレゼント！`,q.color);await coin(q,g.a[0],{eco:1});break}
 case'wish':{const v=await ask({h:'ねがいごとは？',c:C,cls:'choice',btns:[{t:'🪙 コイン +2',v:0,c:'o'},{t:'🎲 つぎは サイコロ 2こ',v:1,c:'o'},{t:'🛡️ コインの まもり',v:2,c:'o'}],...c(rnd(3))});if(v===0)await coin(p,2,{eco:1});if(v===1)p.dice2=1;if(v===2)p.shield=1;hud()}}
 return 0}
async function rassera(p,g){let n=0;const o=overlay(`<div class="dlg" style="--c:var(--red)"><h3>みんなで がめんを たたこう！</h3><div class="big">${g.i}</div><div style="height:26px;border-radius:13px;background:#ddd;overflow:hidden"><div class="m" style="height:100%;width:0;background:var(--red)"></div></div></div>`);const up=()=>{$('.m',o).style.width=Math.min(100,n*4)+'%'};o.onpointerdown=e=>{n++;up();sfx.drum&&tone(140,0,.1,'triangle',.25);FX.burst(e.clientX,e.clientY,6,g.i)};const t0=performance.now();while(n<25&&performance.now()-t0<9000/SPD){if(!G.players.some(q=>q.human)||!loc(p))n+=2;up();await sleep(160)}o.remove();sfx.fan();FX.rain(50,g.i);await say(`${g.t}`,'var(--red)');for(const q of G.players)await coin(q,g.a[0],{eco:1})}

// ----- けいき・ミニゲーム -----
async function ecoNews(){const s=G.set;if(s.eco!=='change'||G.ecoR===G.round)return;G.ecoR=G.round;const n=G.round===1?'normal':pick(['normal','boom','boom','bust','bust'].filter(k=>k!==G.eco));if(n===G.eco)return;G.eco=n;hud();const E=ECO[n];n==='boom'?sfx.fan():sfx.lose();await ask({h:'📰 けいき ニュース',cls:'news',body:`<div class="big">${E[1]}</div><h3 style="--c:${E[2]}">${E[0]}に なりました</h3><p style="font-size:19px">${{normal:'もらえる コインも とちの ねだんも いつもどおりです。',boom:'マスや しかけで もらえる コインが 2ばい！ とちの ねだんと りょうきんも あがります。',bust:'もらえる コインが はんぶんに。でも とちを やすく かう チャンスです。'}[n]}</p>`})}
async function miniTime(){const s=G.set;if(!s.mg||G.round%s.mg)return;const on=MG.filter(g=>!s.mgOff.includes(g.id)&&[].concat(s.mgk).includes(g.lv));if(!on.length)return;sfx.fan();await say('🎮 ミニゲーム！','var(--org)');let g;
 const rest=on.filter(x=>!G.mgDone.includes(x.id)),src=rest.length?rest:on;
 if(s.mgMode==='select'){const ch=[...G.players].filter(p=>p.human).sort((a,b)=>total(a)-total(b))[0]||G.players[0];g=ch.human?await pickMini(`${who(ch)} が えらんでね`,on):pick(on)}
 else{const o=overlay(`<div class="dlg" style="--c:var(--org)"><h3>どの ゲームかな？</h3><div class="big"></div><h3 class="nm" style="min-height:44px"></h3></div>`);g=pick(src);for(let i=0;i<14;i++){const t=i===13?g:pick(on);$('.big',o).textContent=t.i;$('.nm',o).textContent=t.n;sfx.tick();await sleep(60+i*14)}sfx.ok();await sleep(800);o.remove()}
 G.mgDone.push(g.id);if(G.mgDone.length>=on.length)G.mgDone=[];
 const solo=G.players.length===1,ps=solo?[...G.players,{id:99,name:'おてほん',color:'#667',v:'car',human:0}]:G.players;const r=NET.host?await netMini(g):await playMini(g,ps);if(!r)return;
 let pz=r.map(x=>x.r===1?3:x.r===2?2:1),msg='';if(r.length>1&&r.every(x=>x.s===0))pz=r.map(()=>1);if(s.battle==='team'&&!solo){const av=[0,1].map(t=>{const m=r.filter(x=>x.p.team===t);return m.length?m.reduce((a,x)=>a+x.r,0)/m.length:99});const w=av[0]===av[1]?-1:av[0]<av[1]?0:1;pz=r.map(x=>w<0?2:x.p.team===w?3:1);msg=w<0?'ひきわけ！':`${['🔴 あか','🔵 あお'][w]}チームの かち！`}
 r.forEach(x=>{if(x.r===1&&x.p.id!==99)x.p.st.mini++});(G.log??=[]).push({r:G.round,i:-1,n:[`${g.n}：${r.filter(x=>x.r===1).map(x=>x.p.name).join('・')} 1い`],d:0});sfx.fan();FX.rain(60);
 await ask({h:`${g.i} けっか`,c:'var(--org)',body:`${msg?`<p style="font-size:23px;font-weight:900">${msg}</p>`:''}<div class="rank">${r.map((x,i)=>`<div style="--c:${x.p.color}"><b style="font-size:24px">${(['🥇','🥈','🥉'][x.r-1]||x.r)}</b>${av(x.p)}<span>${esc(x.p.name)}</span><span class="pz sc">${x.p.id===99?'':'🪙+'+ecoG(pz[i])}</span></div>`).join('')}</div>`,...(G.players.some(p=>p.human)?{}:{auto:1})});
 for(let i=0;i<r.length;i++)if(r[i].p.id!==99)await coin(r[i].p,pz[i],{eco:1})}
const pickMini=(h,list)=>ask({h,c:'var(--org)',body:`<div class="glist">${list.map(g=>`<button data-g="${g.id}"><i>${g.i}</i>${g.n}</button>`).join('')}</div>`,btns:[{t:'🎲 おまかせ',v:'?',c:'o'}],on:(o,done)=>$$('[data-g]',o).forEach(b=>b.onclick=()=>{sfx.tap();done(b.dataset.g)})}).then(v=>v==='?'?pick(list):MG.find(g=>g.id===v));

// ----- はじめから おわりまで -----
function newGame(){useWorld(SET.world);const s=JSON.parse(JSON.stringify(SET)),a=span(s)[0];MAP.load();G={world:W.id,set:s,used:0,log:[],players:s.players.slice(0,s.count).map((p,i)=>({...p,id:i,pos:a,path:[a],coins:s.coins,cards:[],kinds:{},lap:0,done:0,st:{quiz:0,mini:0,piece:0,hogen:0,edu:0}})),land:{},seen:{},round:1,turn:0,goal:0,eco:['boom','bust'].includes(s.eco)?s.eco:'normal',mgDone:[],start:1};if(!s.mapKeep||MAP.got.length>=PREF.length)MAP.got=[];
 {const[z0,z1]=span(s),r=s.mode==='loop'?s.rounds:Math.ceil((z1-z0)/3.9);G.target=Math.round(s.count*(s.coins+r*(3+(s.mg?2/s.mg:0))*({boom:1.6,bust:.7}[s.eco]||1)))}if(NET.host)NET.guests.forEach(q=>{if(!NET.conns[q.cid])return;const used=G.players.map(p=>p.color);G.players.push({name:q.name,v:q.v,img:q.img,color:COLS.find(c=>!used.includes(c)),team:G.players.length%2,human:1,net:q.cid,id:G.players.length,pos:a,path:[a],coins:s.coins,cards:[],kinds:{},lap:0,done:0,st:{quiz:0,mini:0,piece:0,hogen:0,edu:0}})});
 if(s.cards)G.players.forEach(p=>p.cards.push(pick(Object.keys(CARDS))));return play()}
async function resume(g){G=g;G.players.forEach(p=>{if(p.net){p.net=0;p.human=0}});useWorld(G.world);MAP.load();if(!G.set.mapKeep)MAP.got=G.map||[];return play()}
async function play(){$('#menu').hidden=$('#setup').hidden=true;$('#game').hidden=false;buildBoard();overview();hud();if(NET.host)NET.startMsg();
 const s=G.set,lim=()=>s.endBy==='time'?G.used>=s.minutes*60000:s.endBy==='turn'&&G.round>s.rounds,need=()=>s.goalEnd==='all'?G.players.length:Math.min(+s.goalEnd,G.players.length),gd=()=>s.mode==='goal'&&G.goal>=need();
 const fin=()=>lim()||gd()||(s.mode==='goal'&&G.players.every(p=>p.done));G.players.forEach(p=>VIS.add(p.pos));BGM.on();let t0=Date.now();const tick=()=>{G.used+=Date.now()-t0;t0=Date.now()};
 if(G.start){G.start=0;sfx.fan();await say(s.endBy==='time'?`${s.minutes}ぷんで しゅうりょう！`:s.mode==='loop'?`${s.rounds}かい しゅうゆう スタート！`:'ゴールを めざそう！');if(G.set.battle==='coop')await say(`みんなで 🪙${G.target} を めざそう！`,'var(--green)')}
 while(!fin()){await ecoNews();while(G.turn<G.players.length&&!gd()){store('save',G);await turn(G.players[G.turn]);G.turn++;tick()}if(gd())break;
  store('save',G);overview();hud();await miniTime();G.round++;G.turn=0;tick();if(s.endBy==='turn'&&G.round===s.rounds&&s.rounds>1)await say('🔔 さいごの 1かい！');if(s.endBy==='time'&&!lim()&&G.used>=s.minutes*60000-180000)await say('⏰ もうすぐ じかん！')}
 BGM.off();
 store('save',null);await finale();NET.all({t:'end'})}

// ----- けっか はっぴょう -----
async function finale(){const P=G.players,s=G.set,rk=p=>1+P.filter(q=>score(q)>score(p)).length;const o=el(`<section class="fin"><h3>けっか はっぴょう</h3><div class="bx"></div></section>`);$('#layer').append(o);const B=$('.bx',o);sfx.drum();await sleep(900);
 if(s.battle==='team'||s.battle==='coop'){const T=s.battle==='coop'?[['みんなの コイン','#f59e0b',P.reduce((a,p)=>a+total(p),0)],['もくひょう','#94a3b8',G.target]]:[0,1].map(t=>{const m=P.filter(p=>p.team===t);return[['🔴 あかチーム','🔵 あおチーム'][t],['#e8305a','#2f7bff'][t],m.length?Math.round(m.reduce((a,p)=>a+total(p),0)/m.length*10)/10:0]});const mx=Math.max(...T.map(t=>t[2]),1);B.innerHTML=`<div style="max-width:620px;margin:20px auto;display:grid;gap:18px;text-align:left">${T.map((t,i)=>`<div><b style="font-size:24px">${t[0]}</b><div style="background:#ffffff30;border-radius:16px;overflow:hidden"><div class="gb" style="width:0;height:58px;background:${t[1]};transition:width 2s cubic-bezier(.3,0,.2,1);font-size:30px;font-weight:900;padding:5px 12px;white-space:nowrap">🪙${t[2]}</div></div></div>`).join('')}</div><h3 class="ms" style="min-height:60px"></h3><p>${s.battle==='team'?'1にん あたりの コインと とちで くらべます':''}</p>`;await sleep(400);sfx.drum();$$('.gb',B).forEach((g,i)=>g.style.width=T[i][2]/mx*100+'%');await sleep(2200);$('.ms',B).textContent=s.battle==='coop'?(T[0][2]>=T[1][2]?'🎉 もくひょう たっせい！':'あと すこし！ また ちょうせんしよう'):T[0][2]===T[1][2]?'ひきわけ！':(T[0][2]>T[1][2]?T[0][0]:T[1][0])+'の かち！';sfx.fan();FX.rain(120);await new Promise(r=>{B.append(el('<button class="btn o" style="margin-top:12px">こじんの はっぴょうへ ▶</button>'));$('.btn',B).onclick=r;if(!P.some(p=>p.human))r()})}
 const ord0=[...P].sort((a,b)=>score(a)-score(b)),lay=[...ord0].reverse().slice(0,5),pos=lay.length>2?[lay[1],lay[0],...lay.slice(2)]:lay,ord=ord0.filter(p=>lay.includes(p));
 B.innerHTML=`<p style="font-size:18px">かちの きめかた：${s.win==='overall'?'そうごう（コイン＋とち・ピース・クイズ・ミニゲーム・いった ばしょ の じゅんいポイント）':WINS[s.win][0]}</p><h3 class="ms" style="min-height:56px"></h3><div class="pod">${pos.map(p=>`<div data-p="${p.id}" style="--c:${p.color}"><div class="who">${av(p)}</div><div class="nm"></div><div class="bl"></div></div>`).join('')}</div><div class="more"></div>`;
 for(const p of ord){const r=rk(p),c=$(`[data-p="${p.id}"]`,B);$('.ms',B).textContent=`${r}い は…`;sfx.drum();await sleep(r===1?2000:1200);$('.bl',c).style.height=([0,62,46,33,22,16,12][r]||12)+'%';const tt=score(p),lbl=scoreLabel(p);sfx.roll();await sleep(500);$('.who',c).classList.add('in');if(r===1)$('.who',c).classList.add('first');$('.nm',c).textContent=p.name;for(let k=0;k<=12;k++){$('.bl',c).innerHTML=`${['','👑','🥈','🥉'][r]||r+'い'}<small>${k<12&&s.win!=='goal'?Math.round(tt*k/12):lbl}</small>`;sfx.tick();await sleep(45)}if(r===1){$('.ms',B).textContent=`🏆 ${p.name} ゆうしょう！`;sfx.fan();FX.rain(160)}else sfx.ok();await sleep(900)}
 const aw=(k,t)=>{const m=Math.max(...P.map(k));return m>0?P.filter(p=>k(p)===m).map(p=>[p,t]):[]},A=[...aw(p=>p.st.quiz,'❓ クイズおう'),...aw(p=>p.st.mini,'🎮 ミニゲームおう'),...aw(landVal,'🏠 とちもち'),...aw(p=>p.st.piece,'🧩 ちずはかせ')];
 $('.more',B).innerHTML=`<div class="bd">${[...ord0].reverse().map(p=>`<div style="--c:${p.color}"><b>${rk(p)}い ${esc(p.name)}　${scoreLabel(p)}</b><br>🪙コイン ${p.coins}${s.land?`　🏠とち ${landVal(p)}`:''}　🧩${p.st.piece}　❓${WINS.quiz[2](p)}　🎮${p.st.mini}　👣${WINS.visit[2](p)}${A.filter(a=>a[0]===p).length?'<br>'+A.filter(a=>a[0]===p).map(a=>a[1]).join('　'):''}</div>`).join('')}</div><div class="bt" style="max-width:620px;margin:12px auto"><button class="btn g" id="fAgain">もういちど あそぶ</button><button class="btn o" id="fRev">📒 ふりかえり</button><button class="btn p" id="fMap">🧩 ちずを みる</button><button class="btn w" id="fMenu">🏠 メニュー</button></div>`;
 $('#fMap').onclick=showMap;$('#fRev').onclick=review;$('#fMenu').onclick=()=>location.reload();$('#fAgain').onclick=()=>{o.remove();newGame()};window.TEST_DONE=1;fireworks(8)}
