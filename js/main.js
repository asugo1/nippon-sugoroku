'use strict';
// ===== メニュー・せってい・ずかん =====
const SEGS=[
['world','マップ',[['japan','にっぽん 47けん'],['nagasaki','ながさきけん 21しちょう']]],
['mode','あそびかた',[['loop','しゅうゆう'],['goal','ゴールまで']],'しゅうゆう：きめた かいすうで おわり。ゴールまで：ぜんいん ゴールで おわり。'],
['rounds','かいすう（しゅうゆう）',[[3,'3'],[5,'5'],[10,'10'],[15,'15'],[20,'20']]],
['course','コース（にっぽん）',[['all','ぜんこく'],['west','にしにほん'],['east','ひがしにほん']]],
['battle','しょうぶ',[['solo','こじん'],['team','チームせん'],['coop','きょうりょく']],'きょうりょく：みんなの コインで もくひょうを めざす。'],
['coins','はじめの コイン',[[5,'5'],[10,'10'],[20,'20']]],
['eco','けいき',[['off','なし'],['boom','こうけいき'],['bust','ふけいき'],['change','かわる']],'こうけいき（好況）：もらえる コイン 2ばい。ふけいき（不況）：はんぶん、とちが やすい。'],
['gim','ごとうち しかけの でやすさ',[[0,'なし'],[25,'すくない'],[50,'ふつう'],[75,'おおい'],[100,'かならず']]],
['land','とちを かう',[[1,'あり'],[0,'なし']]],
['quiz','クイズ',[[1,'あり'],[0,'なし']]],
['cards','おたすけカード',[[1,'あり'],[0,'なし']]],
['last','おいかぜ（さいかいの ひとを おうえん）',[[1,'あり'],[0,'なし']]],
['kinds','■●▲ 3しゅるい ボーナス',[[1,'あり'],[0,'なし']]],
['mapKeep','ちずパズル',[[1,'つづきから ためる'],[0,'まいかい さいしょから']]],
['mg','ミニゲーム',[[1,'まいかい'],[3,'3かいに 1かい'],[0,'なし']]],
['mgMode','ミニゲームの えらびかた',[['random','ランダム'],['select','えらぶ']],'えらぶ：コインの すくない ひとが えらびます。'],
['snd','こうかおん',[[1,'あり'],[0,'なし']]],['voice','よみあげ',[[1,'じどう'],[0,'ボタンで']]]];
const PRE={full:{t:'ぜんぶいり',s:{land:1,quiz:1,cards:1,last:1,kinds:1,eco:'change',gim:50,mg:1}},easy:{t:'かんたん',s:{land:0,quiz:1,cards:0,last:0,kinds:0,eco:'off',gim:25,mg:3}},quick:{t:'みじかく',s:{land:1,quiz:0,cards:1,last:1,kinds:1,eco:'change',gim:25,mg:3,mode:'loop',rounds:3}}};
function setup(){const S=$('#setup');$('#menu').hidden=true;S.hidden=false;const keep=S.scrollTop;
 S.innerHTML=`<div class="wrap"><div class="top"><h1>あそぶ じゅんび</h1><button class="btn w s" id="back">🏠 もどる</button></div>
 <h2>なんにんで あそぶ？</h2><div class="seg" id="cnt">${[1,2,3,4].map(n=>`<button data-v="${n}" aria-pressed="${SET.count===n}">${n}にん</button>`).join('')}</div>
 <h2>プレイヤー</h2><div class="pgrid">${SET.players.slice(0,SET.count).map((p,i)=>`<div class="pcard" data-i="${i}" style="--c:${p.color}"><div class="prow"><div style="width:62px;height:62px;flex:none">${av(p)}</div><input type="text" id="nm${i}" maxlength="10" value="${esc(p.name)}" aria-label="なまえ"></div>
  <div class="vgrid">${Object.entries(VE).map(([k,v])=>`<button data-a="v" data-v="${k}" aria-label="${v[0]}" aria-pressed="${!p.img&&p.v===k}">${veh(k,p.color)}</button>`).join('')}<button data-a="img" aria-pressed="${!!p.img}">📷<br>しゃしん</button></div>
  <div class="cols">${COLS.map(c=>`<button data-a="color" data-v="${c}" aria-label="いろ" aria-pressed="${p.color===c}" style="background:${c}"></button>`).join('')}</div>
  <div class="seg" style="margin-top:10px"><button data-a="human" data-v="1" aria-pressed="${!!p.human}">🙂 ひと</button><button data-a="human" data-v="0" aria-pressed="${!p.human}">🤖 コンピュータ</button>${SET.battle==='team'?`<button data-a="team" data-v="0" aria-pressed="${p.team===0}">🔴 あか</button><button data-a="team" data-v="1" aria-pressed="${p.team===1}">🔵 あお</button>`:''}</div></div>`).join('')}</div>
 <h2>ルール</h2><div class="seg" id="pre" style="margin-bottom:10px">${Object.entries(PRE).map(([k,v])=>`<button data-v="${k}">⭐ ${v.t}</button>`).join('')}</div>
 <div class="sgrid">${SEGS.map(([k,t,o,h])=>`<div class="set"><b>${t}</b><div class="seg" data-k="${k}">${o.map(([v,l])=>`<button data-v="${v}" aria-pressed="${String(SET[k])===String(v)}">${l}</button>`).join('')}</div>${h?`<small>${h}</small>`:''}</div>`).join('')}</div>
 <h2>つかう ミニゲーム</h2><div class="glist" id="mgs">${MG.map(g=>`<button data-g="${g.id}" aria-pressed="${!SET.mgOff.includes(g.id)}"><i>${g.i}</i>${g.n}</button>`).join('')}</div></div>
 <div class="go"><button class="btn r" id="start">🎲 スタート！</button></div><input type="file" id="file" accept="image/*" hidden>`;S.scrollTop=keep;
 const re=()=>{saveSet();setup()};$('#back').onclick=()=>{S.hidden=true;menu()};
 $$('#cnt button').forEach(b=>b.onclick=()=>{SET.count=+b.dataset.v;sfx.tap();re()});$$('#pre button').forEach(b=>b.onclick=()=>{Object.assign(SET,PRE[b.dataset.v].s);sfx.ok();re()});
 $$('[data-k] button',S).forEach(b=>b.onclick=()=>{const k=b.parentNode.dataset.k,d=SEGS.find(x=>x[0]===k)[2].find(o=>String(o[0])===b.dataset.v)[0];SET[k]=d;sfx.tap();re()});
 $$('#mgs button').forEach(b=>b.onclick=()=>{const g=b.dataset.g;SET.mgOff=SET.mgOff.includes(g)?SET.mgOff.filter(x=>x!==g):[...SET.mgOff,g];sfx.tap();re()});
 $$('.pcard',S).forEach(c=>{const p=SET.players[c.dataset.i];$('input',c).oninput=e=>{p.name=e.target.value.trim()||`プレイヤー${+c.dataset.i+1}`;saveSet()};$$('[data-a]',c).forEach(b=>b.onclick=()=>{const{a,v}=b.dataset;if(a==='img'){const f=$('#file');f.value='';f.onchange=async()=>{try{p.img=await crop(f.files[0]);if(!store('set',SET))throw 0;re()}catch{p.img='';ask({h:'この がぞうは つかえませんでした',body:'<p>べつの しゃしん（JPG・PNG）を えらんでね</p>'}).then(re)}};f.click();return}if(a==='v'){p.v=v;p.img=''}else if(a==='color')p.color=v;else p[a]=+v;sfx.tap();re()})});
 $('#start').onclick=async()=>{const s=SET;sfx.ok();if(s.battle==='team'&&(s.count<2||new Set(s.players.slice(0,s.count).map(p=>p.team)).size<2))return ask({h:'チームを わけてね',body:'<p>あかと あおに 1にん いじょう ひつようです</p>'});const cs=s.players.slice(0,s.count).map(p=>p.color);if(new Set(cs).size<cs.length)return ask({h:'いろを かえてね',body:'<p>ひとりずつ ちがう いろに してください</p>'});S.hidden=true;newGame()}}
// しゃしんを まるい アイコンよう に きりぬく（がぞうは この きかいの なかだけ）
const crop=f=>new Promise((r,j)=>{if(!f)return j();const u=URL.createObjectURL(f),i=new Image;i.onerror=j;i.onload=()=>{const c=document.createElement('canvas'),s=Math.min(i.width,i.height);c.width=c.height=180;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,180,180);x.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,180,180);URL.revokeObjectURL(u);r(c.toDataURL('image/jpeg',.82))};i.src=u});
function zukan(id='japan'){useWorld(id);MAP.load();const S=$('#zukan');$('#menu').hidden=true;S.hidden=false;S.innerHTML=`<div class="wrap"><div class="top"><h1>🗾 ずかん</h1><button class="btn w s" id="zb">🏠 もどる</button></div><div class="seg" style="margin:12px 0"><button data-w="japan" aria-pressed="${id==='japan'}">にっぽん</button><button data-w="nagasaki" aria-pressed="${id==='nagasaki'}">ながさきけん</button><button id="zm">🧩 ちず ${MAP.got.length}/${PREF.length}</button></div><div class="zgrid">${PREF.map((p,i)=>`<button data-i="${i}" style="--c:${CC[p.c]}"><img src="${W.img(i)}" alt="" loading="lazy">${p.k}</button>`).join('')}</div></div>`;
 $('#zb').onclick=()=>{S.hidden=true;menu()};$$('[data-w]',S).forEach(b=>b.onclick=()=>zukan(b.dataset.w));
 $('#zm').onclick=async()=>{await showMap();if(MAP.got.length&&await ask({h:'ちずを さいしょからに する？',body:'<p>あつめた ピースが なくなります</p>',btns:[{t:'このまま',v:0,c:'g'},{t:'さいしょから',v:1,c:'w'}]})){MAP.got=[];MAP.save();store('save',null);zukan(id)}};
 $$('[data-i]',S).forEach(b=>b.onclick=async()=>{const i=+b.dataset.i,g=PREF[i].g;await ask({c:CC[PREF[i].c],body:cardBody(i)+(g.t?`<p style="background:#fff1cf;border-radius:12px;padding:8px;text-align:left"><b>${g.i} ${g.t}</b><br>${g.m}</p>`:''),btns:[{t:'🗣️ よみあげ',v:0,c:'w'},{t:'とじる',v:1,c:'g'}],on:o=>$('.bt .btn',o).onclick=()=>readIt(i)})})}
async function freeMini(){useWorld(SET.world);const g=await pickMini('ミニゲームを えらぼう',MG);const ps=SET.players.slice(0,SET.count).map((p,i)=>({...p,id:i}));const r=await playMini(g,ps);if(r){sfx.fan();FX.rain(60);await ask({h:`${g.i} けっか`,c:'var(--org)',body:`<div class="rank">${r.map(x=>`<div style="--c:${x.p.color}"><b style="font-size:24px">${['🥇','🥈','🥉','4'][x.r-1]}</b>${av(x.p)}<span>${esc(x.p.name)}</span></div>`).join('')}</div>`})}}
const howto=()=>ask({h:'📖 あそびかた',c:'var(--blue)',body:`<div style="text-align:left;font-weight:500">${['<b>1</b>　サイコロを ふって すすむ','<b>2</b>　🔵コインを もらう　🔴コインを かえす　🟡まえへ すすむ','<b>3</b>　とまった ばしょの クイズに こたえる（せいかいで +1）','<b>4</b>　ちずに ピースを はめる。ちほうが かんせいすると +3','<b>5</b>　ごとうち しかけが おこることも！','<b>6</b>　とちを かうと、ほかの ひとが とまったとき コインが もらえる','<b>7</b>　ぜんいんが おわったら ミニゲーム','<b>おわり</b>　コインと とちを あわせて、いちばん おおい ひとの かち！'].map(t=>`<p>${t}</p>`).join('')}</div>`});
const about=()=>ask({h:'この アプリに ついて',c:'var(--ink)',body:`<div style="text-align:left;font-weight:500;font-size:16px"><p>なまえ・しゃしん・きろくは、この きかいの なかだけに ほぞんします。</p><p>にほんちず：<a href="https://www.npmjs.com/package/@svg-maps/japan" target="_blank" rel="noopener">@svg-maps/japan</a>（MapSVG、<a href="https://creativecommons.org/licenses/by/4.0/deed.ja" target="_blank" rel="noopener">CC BY 4.0</a>）を かこう。</p><p>ながさきけんの ちず：<a href="https://github.com/biskwikman/jpn-atlas" target="_blank" rel="noopener">jpn-atlas</a>（国土地理院「地球地図日本」もとデータ）を かこう。</p><p>ちいさな しまは はぶき、おきなわ・つしま・いきは べつの わくに かいています。</p></div>`});
function menu(){$('#menu').hidden=false;const sv=load('save',null);$('#menuBtns').innerHTML=`<button class="btn r" id="m1">🎲 すごろくを はじめる</button>${sv?'<button class="btn o wide" id="m2">▶ つづきから</button>':''}<button class="btn p" id="m3">🎮 ミニゲーム</button><button class="btn g" id="m4">🗾 ずかん</button><button class="btn" id="m5">📖 あそびかた</button><button class="btn w" id="m6">ⓘ アプリに ついて</button>`;
 $('#m1').onclick=()=>{sfx.tap();setup()};if(sv)$('#m2').onclick=()=>resume(sv);$('#m3').onclick=freeMini;$('#m4').onclick=()=>zukan(SET.world);$('#m5').onclick=howto;$('#m6').onclick=about}
menu();
