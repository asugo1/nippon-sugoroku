'use strict';
let G=null; // いまの ゲーム
// ===== きほんの どうぐ =====
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SPD=window.TEST_SPEED||1; // テスト用の早送り
const sleep=ms=>new Promise(r=>setTimeout(r,ms/SPD));
const rnd=n=>Math.floor(Math.random()*n), pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const CC=['#6b2fbf','#15803d','#d9600a'], CN=['■ れきし','● ちり','▲ まつり・でんとう'];
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('nippon.'+k))??d}catch{return d}};
const store=(k,v)=>{try{v==null?localStorage.removeItem('nippon.'+k):localStorage.setItem('nippon.'+k,JSON.stringify(v));return true}catch{return false}};
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild};

// ===== せってい =====
const DEF={vName:'',vRate:1,vPitch:1,cpuLv:1,world:'japan',mode:'loop',endBy:'turn',minutes:30,goalEnd:'all',win:'total',mv:1,stepc:'down',bgm:1,hogen:1,edu:50,stage:'both',mgk:['normal','easy','real','cam'],rounds:5,course:'all',battle:'solo',coins:5,eco:'change',land:1,gim:50,quiz:1,cards:1,last:1,kinds:1,mg:1,mgMode:'random',mgOff:[],mapKeep:1,snd:1,voice:0,
 players:[{name:'プレイヤー1',human:1,v:'shinkansen',color:'#e8305a',team:0},{name:'プレイヤー2',human:1,v:'sl',color:'#1659c9',team:1},{name:'プレイヤー3',human:0,v:'plane',color:'#15803d',team:0},{name:'プレイヤー4',human:0,v:'ship',color:'#d9600a',team:1}],count:2};
let SET={...DEF,...load('set',{})};
// いまの マップ（にっぽん / ながさきけん）
let W,PREF,REG;
const useWorld=id=>{W=WORLDS[id]||WORLDS.japan;W.id=WORLDS[id]?id:'japan';PREF=W.PREF;REG=W.REG};useWorld(SET.world);
if(!Array.isArray(SET.mgk))SET.mgk=SET.mgk==='mix'||!SET.mgk?['normal','easy','real','cam']:[SET.mgk];
for(let i=SET.players.length;i<20;i++)SET.players.push({name:'プレイヤー'+(i+1),human:0,v:['shinkansen','sl','plane','ship','bus','balloon','heli','rocket','car'][i%9],color:'',team:i%2});
const saveSet=()=>store('set',SET);

// ===== おと =====
let AC;
const ac=()=>{try{AC??=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch{}return AC};
addEventListener('pointerdown',ac,{passive:true});
const tone=(f,t=0,d=.12,ty='triangle',v=.16)=>{if(!SET.snd||!AC||AC.state!=='running')return;const o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(AC.destination);o.start(n);o.stop(n+d)};
const seq=(a,s=.09,ty,v)=>a.forEach((f,i)=>f&&tone(f,i*s,s*1.8,ty,v));
const sfx={tap:()=>tone(660,0,.06),hop:()=>tone(520,0,.07,'square',.06),tick:()=>tone(900,0,.04,'square',.05),coin:()=>seq([988,1319],.08,'square',.08),lose:()=>seq([330,247,196],.12,'sawtooth',.07),ok:()=>seq([659,880,1175],.09),ng:()=>seq([220,185],.14,'square',.07),roll:()=>{for(let i=0;i<8;i++)tone(300+rnd(500),i*.07,.05,'square',.05)},fan:()=>seq([523,523,523,659,784,0,659,784,1047],.12,'square',.09),drum:()=>{for(let i=0;i<14;i++)tone(110+i*3,i*.07,.07,'triangle',.22)},boom:()=>seq([120,80,60],.07,'sawtooth',.14)};
let VJ;
const speak=t=>{try{const s=window.speechSynthesis;if(!s)return false;s.cancel();const u=new SpeechSynthesisUtterance(t.replace(/\|/g,' '));u.lang='ja-JP';u.rate=.95*(+SET.vRate||1);u.pitch=+SET.vPitch||1;const vs=s.getVoices();const vv=vs.find(v=>v.name===SET.vName)||vs.find(v=>v.lang.startsWith('ja'));if(vv)u.voice=vv;s.speak(u);return true}catch{return false}};
const hush=()=>{try{speechSynthesis.cancel()}catch{}};

// ===== のりもの（オリジナルの絵） =====
const wh=(x,y,r=6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#333"/><circle cx="${x}" cy="${y}" r="${r*.42}" fill="#ddd"/>`;
const VE={
shinkansen:['しんかんせん',c=>`<path d="M4 46V27q0-5 5-5h44q16 1 28 13 6 5 7 11z" fill="#fff" stroke="#333" stroke-width="2.5"/><path d="M4 37h79l5 9H4z" fill="${c}"/><path d="M60 25q10 2 17 9H60z" fill="#2b4a6f"/>${[12,24,36,48].map(x=>`<rect x="${x}" y="26" width="8" height="7" rx="2" fill="#2b4a6f"/>`).join('')}${wh(18,48,5)}${wh(34,48,5)}${wh(62,48,5)}`],
sl:['SL',c=>`<circle cx="72" cy="8" r="5" fill="#e6e9ef"/><circle cx="62" cy="5" r="4" fill="#e6e9ef"/><rect x="8" y="14" width="26" height="30" rx="3" fill="${c}" stroke="#333" stroke-width="2.5"/><rect x="13" y="19" width="15" height="11" rx="2" fill="#cfeaff"/><rect x="32" y="22" width="46" height="22" rx="9" fill="#333"/><rect x="64" y="10" width="9" height="14" fill="#333"/><rect x="46" y="22" width="5" height="22" fill="${c}"/><rect x="4" y="11" width="33" height="5" rx="2" fill="#333"/><path d="M78 40l10 9H76z" fill="${c}"/>${wh(20,47,8)}${wh(44,48,7)}${wh(63,48,7)}`],
plane:['ひこうき',c=>`<path d="M6 12h10l12 15h34q20 1 24 9-6 8-24 8H24Q12 43 6 12z" fill="#fff" stroke="#333" stroke-width="2.5"/><path d="M6 12h10l12 15H11z" fill="${c}"/><path d="M38 36h20L42 54H32z" fill="${c}" stroke="#333" stroke-width="2"/>${[34,43,52,61].map(x=>`<circle cx="${x}" cy="32" r="2.6" fill="#2b4a6f"/>`).join('')}<path d="M70 29q8 1 11 5H70z" fill="#2b4a6f"/>`],
ship:['ふね',c=>`<rect x="46" y="4" width="11" height="14" fill="${c}" stroke="#333" stroke-width="2"/><rect x="24" y="16" width="44" height="16" rx="3" fill="#fff" stroke="#333" stroke-width="2.5"/>${[30,41,52].map(x=>`<circle cx="${x+3}" cy="24" r="3.4" fill="#2b4a6f"/>`).join('')}<path d="M6 32h80l-12 19H18z" fill="${c}" stroke="#333" stroke-width="2.5"/><path d="M2 52q8-6 16 0t16 0 16 0 16 0 16 0 8-3 8-3v8H2z" fill="#4db5f5"/>`],
bus:['バス',c=>`<rect x="6" y="10" width="78" height="36" rx="8" fill="${c}" stroke="#333" stroke-width="2.5"/><rect x="11" y="16" width="52" height="13" rx="3" fill="#cfeaff"/><path d="M28 16v13M45 16v13" stroke="${c}" stroke-width="3"/><path d="M67 16h14v17H67z" fill="#cfeaff"/><rect x="6" y="33" width="60" height="4" fill="#fff"/>${wh(24,47,8)}${wh(66,47,8)}`],
balloon:['ききゅう',c=>`<path d="M45 2c16 0 24 10 24 20S56 41 52 44H38C34 41 21 32 21 22S29 2 45 2z" fill="${c}" stroke="#333" stroke-width="2.5"/><path d="M45 2c7 0 10 10 10 20s-4 19-6 22h-8c-2-3-6-12-6-22S38 2 45 2z" fill="#fff" opacity=".85"/><path d="M39 44v5M51 44v5" stroke="#333" stroke-width="2"/><rect x="37" y="48" width="16" height="9" rx="2" fill="#a9702f" stroke="#333" stroke-width="2"/>`],
heli:['ヘリ',c=>`<path d="M16 8h62" stroke="#333" stroke-width="4" stroke-linecap="round"/><path d="M47 8v9" stroke="#333" stroke-width="4"/><path d="M36 17h24q22 2 24 16 0 11-16 11H44q-10 0-14-12L8 27v-9h6l2 5 16 2z" fill="${c}" stroke="#333" stroke-width="2.5"/><path d="M60 21q17 2 19 12H60z" fill="#cfeaff"/><path d="M38 52h42M48 44v8M68 44v8" stroke="#333" stroke-width="3" stroke-linecap="round"/>`],
rocket:['ロケット',c=>`<path d="M4 29l14-7v14z" fill="#ffb300"/><path d="M24 14L12 6q0 12 10 16zM24 44l-12 8q0-12 10-16z" fill="${c}" stroke="#333" stroke-width="2"/><path d="M18 18h40q18 0 28 11-10 11-28 11H18z" fill="#fff" stroke="#333" stroke-width="2.5"/><path d="M64 19q14 2 22 10-8 8-22 10z" fill="${c}"/><circle cx="46" cy="29" r="6.5" fill="#4db5f5" stroke="#333" stroke-width="2.5"/>`],
car:['くるま',c=>`<path d="M22 28L32 13h26l14 15z" fill="#cfeaff" stroke="#333" stroke-width="2.5"/><path d="M46 13v15" stroke="#333" stroke-width="2.5"/><path d="M6 32q0-5 6-5h62q12 2 12 12v7H6z" fill="${c}" stroke="#333" stroke-width="2.5"/><circle cx="82" cy="36" r="3" fill="#ffe27a"/>${wh(24,46,8)}${wh(66,46,8)}`]};
const COLS=['#e8305a','#1659c9','#15803d','#d9600a','#6b2fbf','#0891b2','#c026a3','#8a5a2b','#ca8a04','#0f766e','#be123c','#4338ca','#65a30d','#ea580c','#7e22ce','#0369a1','#db2777','#475569','#a16207','#059669'];
SET.players.forEach((p,i)=>{if(!p.color)p.color=COLS[i%20]});
const veh=(id,c)=>`<svg viewBox="0 0 90 58" aria-hidden="true">${(VE[id]||VE.car)[1](c)}</svg>`;
const av=p=>`<span class="av" style="--c:${p.color}">${p.img?`<img src="${p.img}" alt="">`:veh(p.v,p.color)}</span>`;

// ===== まど =====
const overlay=(inner,cls='')=>{const o=el(`<div class="ov ${cls}"></div>`);o.append(typeof inner==='string'?el(inner):inner);$('#layer').append(o);return o};
// ask: ボタンのあるまど。auto があれば コンピュータが えらぶ
function ask({h='',body='',btns=[{t:'OK',v:1}],c,cls='',ov='',auto,on,wait=1300,remote,dflt}){
 return new Promise(res=>{const o=overlay(`<div class="dlg ${cls}" role="dialog" style="${c?`--c:${c}`:''}">${h?`<h3>${h}</h3>`:''}${body}<div class="bt">${btns.map((b,i)=>`<button class="btn ${b.c||''}" data-i="${i}" ${b.off?'disabled':''}>${typeof btnIcon==='function'?btnIcon(b.t):b.t}</button>`).join('')}</div></div>`,ov);
  const done=v=>{hush();o.remove();res(v)};
  if(remote){$$('.bt .btn',o).forEach(b=>b.disabled=true);$('.dlg',o).insertAdjacentHTML('beforeend',`<p>📡 ${esc(remote.name)} が えらんでいます…</p>`);NET.req(remote,{t:'ask',o:{h,body,c,cls,btns:btns.map(({t,c,off})=>({t:String(t),c,off}))}}).then(i=>done(i!=null&&btns[i]?btns[i].v:dflt!==undefined?dflt:btns[0].v))}
  else if(auto!==undefined){$$('.bt .btn',o).forEach(b=>b.style.pointerEvents='none');setTimeout(()=>done(auto),wait/SPD)}
  else $$('.bt .btn',o).forEach(b=>b.onclick=()=>{sfx.tap();done(btns[b.dataset.i].v)});
  on?.(o,done)})}
const say=async(t,c='var(--red)')=>{const b=$('#banner');b.innerHTML=`<div style="--c:${c}">${t}</div>`;await sleep(1300);b.innerHTML=''};

// ===== かみふぶき・はなび =====
const FX=(()=>{const cv=$('#fx'),x=cv.getContext('2d');let ps=[],run=0;
 const loop=()=>{x.clearRect(0,0,cv.width,cv.height);ps=ps.filter(p=>p.l-->0);for(const p of ps){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.985;p.r+=p.w;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.globalAlpha=Math.min(1,p.l/25);if(p.e){x.font=p.s+'px sans-serif';x.fillText(p.e,-p.s/2,p.s/2)}else{x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6)}x.restore()}if(ps.length)requestAnimationFrame(loop);else{run=0;x.clearRect(0,0,cv.width,cv.height)}};
 const go=()=>{if(!run){run=1;cv.width=innerWidth;cv.height=innerHeight;requestAnimationFrame(loop)}};
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 const col=()=>pick(['#ff4d6d','#ffd60a','#4cc9f0','#80ed99','#c77dff','#ff9f1c']);
 return{rain(n=90,e){if(calm())return;for(let i=0;i<n;i++)ps.push({x:rnd(innerWidth),y:-rnd(400),vx:Math.random()*2-1,vy:2+Math.random()*3,g:.03,w:.1*Math.random(),r:rnd(6),s:e?34:10+rnd(8),c:col(),l:150+rnd(80),e:e&&pick([].concat(e))});go()},
 burst(X=innerWidth/2,Y=innerHeight/3,n=50,e){if(calm())return;const c=col();for(let i=0;i<n;i++){const a=i/n*6.283,v=3+Math.random()*6;ps.push({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:.07,w:0,r:0,s:e?32:8,c,l:55+rnd(30),e})}go()}}})();
async function fireworks(n=7){for(let i=0;i<n;i++){sfx.boom();FX.burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.12+Math.random()*.4));await sleep(330)}}

// ===== サイコロ =====
const PIP=[0,[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const dieH=n=>`<div class="die ${n===1?'one':''}">${[...Array(9)].map((_,i)=>`<i class="${PIP[n].includes(i)?'':'x'}"></i>`).join('')}</div>`;
async function rollDice(k=1,t='サイコロ',force){const o=overlay(`<div class="dlg" style="--c:var(--red)"><h3>${t}</h3><div class="dice"></div><p class="big" style="font-size:40px;font-weight:900;min-height:50px"></p></div>`),d=$('.dice',o);let r;sfx.roll();
 for(let i=0;i<9;i++){r=[...Array(k)].map(()=>1+rnd(6));d.innerHTML=r.map(dieH).join('');$$('.die',d).forEach(x=>x.classList.add('spin'));await sleep(75)}
 if(force)r=[force];d.innerHTML=r.map(dieH).join('');const s=r.reduce((a,b)=>a+b);$('.big',o).textContent=s+'！';sfx.ok();await sleep(900);o.remove();return s}
