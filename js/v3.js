'use strict';
// ===== 第3版の ついか =====
// ---- プレイヤー とうろく ----
const ROSTER={get:()=>load('roster',[]),set:a=>store('roster',a),
 save(p){const a=this.get().filter(x=>x.name!==p.name);a.push({name:p.name,v:p.v,color:p.color,img:p.img||'',human:p.human?1:0});a.sort((x,y)=>x.name.localeCompare(y.name,'ja'));return this.set(a)}};
async function rosterPage(){const S=$('#zukan');$('#menu').hidden=true;S.hidden=false;const a=ROSTER.get();
 S.innerHTML=`<div class="wrap"><div class="top"><h1>👤 プレイヤー とうろく</h1><button class="btn w s" id="rb">🏠 もどる</button></div><p style="font-weight:500">とうろくした ひとは「あそぶ じゅんび」で えらべます。あそぶ じゅんびの 💾 で とうろく・うわがき できます。</p><div class="pgrid">${a.map((p,i)=>`<div class="pcard prow" style="--c:${p.color}"><div style="width:56px;height:56px;flex:none">${av(p)}</div><b style="flex:1">${esc(p.name)}</b><button class="btn w s" data-d="${i}">けす</button></div>`).join('')||'<p>まだ いません</p>'}</div><h2>あたらしく とうろく</h2><div class="pcard"><input type="text" id="rn" maxlength="10" placeholder="なまえ" style="width:100%;font-size:20px;border:2px solid #c9d3e6;border-radius:10px;padding:8px"><div class="vgrid">${Object.entries(VE).map(([k,v])=>`<button data-v="${k}" aria-label="${v[0]}" aria-pressed="${k==='shinkansen'}">${veh(k,'#1659c9')}</button>`).join('')}</div><button class="btn g" id="ra" style="width:100%">とうろく する</button></div></div>`;
 let v='shinkansen';$$('.vgrid button',S).forEach(b=>b.onclick=()=>{v=b.dataset.v;$$('.vgrid button',S).forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#rb').onclick=()=>{S.hidden=true;menu()};$$('[data-d]',S).forEach(b=>b.onclick=async()=>{const p=a[b.dataset.d];if(await ask({h:`${esc(p.name)} を けす？`,btns:[{t:'やめる',v:0,c:'w'},{t:'けす',v:1,c:'r'}]})){ROSTER.set(a.filter(x=>x!==p));rosterPage()}});
 $('#ra').onclick=()=>{const n=$('#rn').value.trim();if(!n)return;ROSTER.save({name:n,v,color:COLS[ROSTER.get().length%COLS.length],human:1});sfx.ok();rosterPage()}}

// ---- せっていの かいせつ ----
const HELP={world:'あそぶ ちずを えらびます。「にっぽん」は 47とどうふけん、「ながさきけん」は 21しちょうを めぐります。',
mode:'しゅうゆう：ゴールに ついても スタートに もどって まわりつづけます（1しゅうで +3）。ゴールまで：さいごの マスで あがりです。',
endBy:'ゲームの おわりかたです。かいすう＝きめた かいすう、じかん＝きめた じかんが すぎた かいで おわり。せいげんなし は ゴールまで の ときだけ えらべます。',
rounds:'ぜんいんが 1かいずつ サイコロを ふると「1かい」です。',minutes:'じかんに なったら、その かいの さいごの ひとまで あそんで おわります。',
goalEnd:'ゴールまで の とき、なんにん ゴールしたら おわるかを きめます。',
win:'どうやって 1いを きめるかです。そうごう ゆうしょう は「コイン＋とち・ちずピース・クイズ・ミニゲーム・いった ばしょ」の それぞれの じゅんいを ポイントに して あわせます。',
mv:'コマが すすむ はやさです。',stepc:'コマが 1マス すすむ たびに、のこりの かず（カウントダウン）か すすんだ かず（カウントアップ）を おおきく だします。かぞえる れんしゅうに なります。',
course:'にっぽん の とき、にしにほん（ながさき〜しが）か ひがしにほん（ふくい〜ほっかいどう）だけを まわる みじかい コースに できます。',
battle:'こじん：ひとりずつ きそう。チームせん：あか と あおに わかれて 1にん あたりの とくてんで きそう。きょうりょく：ぜんいんの コインで もくひょうを めざす。',
coins:'はじめに もっている コインの かずです。',eco:'こうけいき（好況）は もらえる コインが 2ばい、ふけいき（不況）は はんぶん。かわる に すると 1かいごとに ニュースで かわります。',
gim:'とまった ばしょの「ごとうち しかけ」（ルーレット・はなび など）が おこる わりあいです。',land:'とちを かうと、ほかの ひとが とまった ときに りょうきんが もらえます。おなじ ちほうを ぜんぶ かうと 2ばい。',
quiz:'とまった ばしょの クイズです。せいかいで +1。',hogen:'とまった ばしょの ほうげんの いみを あてる クイズが ときどき でます。',
edu:'特別支援学校中学部 社会の 6つの 内容（社会参加ときまり・公共施設と制度・地域の安全・産業と生活・我が国の地理や歴史・外国の様子）の クイズや かつどうが でる わりあいです。',
stage:'1だんかい：みぢかな ちいき（しちょうそん）。2だんかい：とどうふけん。',cards:'サイコロ 2こ・すきな め・コインの まもり などの カードです。',
last:'いちばん コインの すくない ひとが、ときどき サイコロを 2こ ふれます。',kinds:'■れきし ●ちり ▲まつり の 3しゅるいに とまると +2。',
mapKeep:'ちずパズルの ピースを つぎの ゲームにも のこすか、まいかい さいしょから に するかです。',mg:'ミニゲームを する かいすうです。',
mgk:'つかう ミニゲームの しゅるいを えらびます（いくつでも）。やさしい：2たく・ゆっくり。リアル：からだや かみを つかう。カメラ：まえの カメラで からだを うごかす。',
mgMode:'ランダム：ルーレットで きまる。えらぶ：コインが いちばん すくない ひとが えらぶ。',cpuLv:'コンピュータの つよさです。クイズの せいかい しやすさと、ミニゲームの とくてんが かわります。',
snd:'ボタンなどの こうかおんです。',bgm:'ゲーム中の おんがくです。じぶんの きょく に すると、この きかいの なかの おんがく ファイルを ながせます（ほかの ひとには おくられません）。',
voice:'じどう：まどが でたら よみあげる。ボタンで：🗣️ を おしたら よみあげる。',vName:'よみあげる こえを えらびます。つかえる こえは きかいに よって ちがいます。',vRate:'よみあげる はやさです。',vPitch:'こえの たかさです。'};
const helpBtn=k=>HELP[k]?`<button class="hb" data-h="${k}" aria-label="せつめい">❓</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest('.hb');if(b){e.preventDefault();e.stopPropagation();const r=SEGS.find(x=>x[0]===b.dataset.h);ask({h:'❓ '+(r?r[1]:''),c:'var(--blue)',body:`<p style="text-align:left;font-size:19px">${HELP[b.dataset.h]}</p>`,btns:[{t:'🗣️ よみあげ',v:0,c:'w'},{t:'わかった',v:1,c:'g'}],on:o=>$('.bt .btn',o).onclick=()=>speak(HELP[b.dataset.h])})}},true);

// ---- じぶんの BGM（この きかいの なかに ほぞん） ----
const IDB={db:null,open(){return this.db??=new Promise((r,j)=>{try{const q=indexedDB.open('nippon-sugoroku',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}catch(e){j(e)}})},
 async put(k,v){const d=await this.open();return new Promise((r,j)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=r;t.onerror=()=>j(t.error)})},
 async get(k){const d=await this.open();return new Promise(r=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})}};
const MUSIC={a:null,async on(){try{const f=await IDB.get('bgm');if(!f)return false;if(!this.a){this.a=new Audio(URL.createObjectURL(f.blob));this.a.loop=true;this.a.volume=.35}await this.a.play();return true}catch{return false}},off(){try{this.a?.pause()}catch{}},reset(){this.off();this.a=null}};
{const g=BGM.on.bind(BGM),f=BGM.off.bind(BGM);BGM.on=async()=>{if(SET.bgm==='file'||G?.set?.bgm==='file'){if(await MUSIC.on())return}g()};BGM.off=()=>{MUSIC.off();f()}}
function pickMusic(){const i=el('<input type="file" accept="audio/*" hidden>');document.body.append(i);i.onchange=async()=>{const f=i.files[0];i.remove();if(!f)return;if(f.size>30e6)return ask({h:'ファイルが おおきすぎます',body:'<p>30MBまでの おんがくに してね</p>'});try{await IDB.put('bgm',{name:f.name,blob:f});MUSIC.reset();SET.bgm='file';saveSet();sfx.ok();setup()}catch{ask({h:'ほぞん できませんでした'})}};i.click()}

// ---- よみあげの こえ ----
const voices=()=>{try{return speechSynthesis.getVoices().filter(v=>/^ja/i.test(v.lang))}catch{return[]}};
try{speechSynthesis.onvoiceschanged=()=>{if(!$('#setup').hidden)setup()}}catch{}

// ---- コンピュータの つよさ ----
const cpuAcc=b=>Math.min(.97,b*[.65,1,1.35][G?.set?.cpuLv??SET.cpuLv??1]);
const cpuAdj=v=>{const f=[.6,1,1.45][G?.set?.cpuLv??SET.cpuLv??1];return v>=0?Math.round(v*f):Math.round(v/f)};

// ---- オフライン ----
async function offlineState(){try{if(!('caches'in self))return'no';const k=await caches.keys();const c=k.find(x=>x.startsWith('sugoroku-'));if(!c)return'none';const n=(await(await caches.open(c)).keys()).length;return n>=80?'ok':'part'}catch{return'no'}}
async function offlineSave(){if(!('serviceWorker'in navigator))return ask({h:'この ばしょでは できません',body:'<p>GitHubの ページ（https://asugo1.github.io/nippon-sugoroku/）で ひらいてね</p>'});const o=overlay('<div class="dlg"><h3>ほぞん しています…</h3><div class="big">⬇️</div></div>');try{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;for(let i=0;i<40&&await offlineState()!=='ok';i++)await sleep(500)}catch{}o.remove();const s=await offlineState();ask({h:s==='ok'?'✅ オフラインで あそべます':'ほぞん できませんでした',body:s==='ok'?'<p>インターネットが なくても、この きかいで ひらけば あそべます。（つうしん たいせんは つかえません）</p>':'<p>インターネットに つないで もういちど ためしてね</p>'});menu()}

// ---- カメラ ミニゲーム 5しゅ（まえの カメラ。えいぞうは どこにも おくりません） ----
const CAM={s:null,v:null,c:null,x:null,prev:null,
 async open(){if(this.s)return true;try{this.s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240}},audio:false});this.v=el('<video playsinline muted autoplay></video>');this.v.srcObject=this.s;await this.v.play();this.c=document.createElement('canvas');this.c.width=32;this.c.height=24;this.x=this.c.getContext('2d',{willReadFrequently:true});return true}catch{this.s=null;return false}},
 close(){this.s?.getTracks().forEach(t=>t.stop());this.s=null;this.prev=null},
 // うごきの おおきさ（よこ8×たて6 の ます ごと）
 motion(){const x=this.x;x.save();x.scale(-1,1);x.drawImage(this.v,-32,0,32,24);x.restore();const d=x.getImageData(0,0,32,24).data,g=new Float32Array(768);for(let i=0;i<768;i++)g[i]=(d[i*4]+d[i*4+1]+d[i*4+2])/3;const p=this.prev;this.prev=g;const m=new Float32Array(48);if(!p)return m;for(let i=0;i<768;i++){const c=((i/32|0)>>2)*8+((i%32)>>2);m[c]+=Math.abs(g[i]-p[i])/16}return m},
 view(){return`<div class="cv" style="position:relative;width:min(96vw,74vh);aspect-ratio:4/3;margin:auto;border-radius:18px;overflow:hidden;background:#000;touch-action:none"></div>`},
 mount(st){const c=$('.cv',st);this.v.style.cssText='width:100%;height:100%;object-fit:cover;transform:scaleX(-1)';c.append(this.v);return c}};
const sum=a=>a.reduce((x,y)=>x+y,0);
async function camEach(x,fn,cpu){if(!await CAM.open()){x.st.innerHTML='<div class="mid"><div class="big">📷</div><h2 style="color:var(--ink)">カメラが つかえません</h2><p>カメラの きょかを たしかめてね。GitHubの ページで ひらくと つかえます。</p></div>';await sleep(2500);return x.ps.map(()=>0)}
 try{return await each(x,async p=>{x.st.innerHTML=`<div class="mid" style="width:100%;max-width:none">${CAM.view()}<b class="tm" style="font-size:24px"></b></div>`;const c=CAM.mount(x.st);CAM.prev=null;return fn(p,c)},cpu)}finally{CAM.close()}}
MG.push(
{id:'c_pop',lv:'cam',n:'うごいて ふうせん わり',i:'🎈',h:'カメラの まえで てを うごかして、ふうせんを わろう！',run:x=>camEach(x,async(p,c)=>{let s=0,bs=[],nx=0;await rafLoop((dt,t)=>{if(t>nx&&t<20){nx=t+1;const cx=rnd(8),cy=rnd(5),e=el(`<div style="position:absolute;left:${cx*12.5}%;top:${cy*16.6}%;width:12.5%;height:16.6%;display:grid;place-items:center;font-size:min(9vw,6vh)">🎈</div>`);c.append(e);bs.push({e,i:cy*8+cx,u:t+4})}const m=CAM.motion();bs=bs.filter(b=>{if(m[b.i]>14){s++;sfx.coin();b.e.textContent='💥';setTimeout(()=>b.e.remove(),250);return false}if(t>b.u){b.e.remove();return false}return true});$('.tm',x.st).textContent=`のこり ${Math.max(0,Math.ceil(20-t))}　${s}こ`;if(t>20)return 1});bs.forEach(b=>b.e.remove());return{s,t:s+'こ'}},()=>cpuAdj(6+rnd(8)))},
{id:'c_stop',lv:'cam',n:'ストップ！ ゲーム',i:'🚦',h:'あおの ときは うごく。あかに なったら ぴたっと とまろう！',run:x=>camEach(x,async(p,c)=>{let s=0;const L=el('<div style="position:absolute;left:8px;top:8px;width:70px;height:70px;border-radius:50%;border:6px solid #fff"></div>');c.append(L);for(let k=0;k<5;k++){L.style.background='#17b544';$('.tm',x.st).textContent='うごいて！';await sleep(1800+rnd(1500));L.style.background='#d11';$('.tm',x.st).textContent='ストップ！';sfx.tick();await sleep(500);let mv=0;await rafLoop((dt,t)=>{mv=Math.max(mv,sum(CAM.motion()));if(t>2)return 1});const ok=mv<160;if(ok){s++;sfx.ok()}else sfx.ng();$('.tm',x.st).textContent=ok?'⭕ とまれた！':'うごいちゃった';await sleep(900)}return{s,t:s+'かい とまれた'}},()=>cpuAdj(2+rnd(3)))},
{id:'c_wave',lv:'cam',n:'てを ふって レース',i:'👋',h:'てを たくさん ふると のりものが すすむよ！ 10びょう しょうぶ',run:x=>camEach(x,async(p,c)=>{const v=el(`<div style="position:absolute;bottom:4px;left:0;width:22%">${veh(p.img?'car':p.v,p.color)}</div>`);c.append(v);let d=0;await rafLoop((dt,t)=>{d+=Math.min(400,sum(CAM.motion()))*dt*.06;v.style.left=Math.min(78,d)+'%';$('.tm',x.st).textContent=`のこり ${Math.max(0,Math.ceil(10-t))}`;if(t>10)return 1});sfx.fan();return{s:Math.round(d),t:Math.round(d)+'メートル'}},()=>cpuAdj(30+rnd(50)))},
{id:'c_side',lv:'cam',n:'みぎ？ ひだり？',i:'↔️',h:'やじるしの ほうで てを ふろう！',run:x=>camEach(x,async(p,c)=>{let s=0;const A=el('<div style="position:absolute;inset:0;display:grid;place-items:center;font-size:20vh;color:#fff;-webkit-text-stroke:4px #000"></div>');c.append(A);for(let k=0;k<8;k++){const r=rnd(2);A.textContent=r?'➡':'⬅';let hit=-1;await rafLoop((dt,t)=>{const m=CAM.motion();let l=0,R=0;m.forEach((v,i)=>i%8<4?l+=v:R+=v);if(Math.max(l,R)>90&&t>.3){hit=R>l?1:0;return 1}if(t>3)return 1});if(hit===r){s++;sfx.ok();A.textContent='⭕'}else{sfx.ng();A.textContent='✖'}await sleep(600)}return{s,t:s+' / 8'}},()=>cpuAdj(3+rnd(5)))},
{id:'c_pose',lv:'cam',n:'めいしょ ポーズ しゃしん',i:'📸',h:'しゃしんと おなじ ポーズを して とろう！ みんなで いちばんを きめるよ',async run(x){const P=x.ps,k=pick(pool()),shots={};if(!await CAM.open()){x.st.innerHTML='<div class="mid"><h2>カメラが つかえません</h2></div>';await sleep(2000);return P.map(()=>0)}
 try{for(const p of P){if(!p.human)continue;x.st.innerHTML=`<div class="mid" style="width:100%;max-width:none"><div style="display:flex;gap:8px;justify-content:center;align-items:center"><img src="${W.img(k)}" alt="" style="width:28vw;max-width:200px;border-radius:12px"><b style="font-size:22px;color:${p.color}">${esc(p.name)}<br>${PREF[k].s}の ポーズ！</b></div>${CAM.view()}<button class="btn r" style="font-size:24px;margin-top:8px">📸 5びょうで とる</button></div>`;const c=CAM.mount(x.st),b=$('.mid .btn',x.st);await new Promise(r=>b.onclick=r);b.disabled=true;for(let t=5;t>0;t--){b.textContent=t;sfx.tick();await sleep(1000)}sfx.ok();const cv=document.createElement('canvas');cv.width=240;cv.height=180;const g=cv.getContext('2d');g.translate(240,0);g.scale(-1,1);g.drawImage(CAM.v,0,0,240,180);shots[p.id]=cv.toDataURL('image/jpeg',.7);c.style.outline='10px solid #fff';await sleep(700)}}finally{CAM.close()}
 if(!P.some(p=>p.human))return P.map(()=>rnd(5));const ord=[];x.st.innerHTML=`<div class="mid"><h2 style="color:var(--ink)">にている じゅんに タッチ</h2><div class="rank">${P.filter(p=>shots[p.id]).map(p=>`<div data-p="${p.id}" style="--c:${p.color};cursor:pointer"><img src="${shots[p.id]}" alt="" style="width:110px;border-radius:10px"><span>${esc(p.name)}</span><b class="sc pz"></b></div>`).join('')}</div><div class="bt"><button class="btn w rs">やりなおし</button><button class="btn g ok">けってい</button></div></div>`;
 const dr=()=>$$('.rank div',x.st).forEach(d=>{const i=ord.indexOf(+d.dataset.p);$('.pz',d).textContent=i<0?'':(i+1)+'い'});$$('.rank div',x.st).forEach(d=>d.onclick=()=>{const id=+d.dataset.p;if(!ord.includes(id)){ord.push(id);sfx.tap();dr()}});$('.rs',x.st).onclick=()=>{ord.length=0;dr()};await new Promise(r=>$('.ok',x.st).onclick=r);return P.map(p=>{const i=ord.indexOf(p.id);return i<0?0:P.length-i})}});
LV.cam='カメラ';
