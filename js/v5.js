'use strict';
// ===== 第5版：カードの おみせ・ビンボー神／エンジェル・とうし・きぎょうと チーム =====
// ---- カードの おみせ（4マスに 1つ） ----
const isShop=i=>G.set.shop&&i%4===3&&i!==W.quiet;
async function shop(p,i){if(!isShop(i))return;const pr=Math.max(2,Math.round(3*(G.eco==='boom'?1.4:G.eco==='bust'?.7:1)));if(p.coins<pr||p.cards.length>=3)return;
 const L=shuffle(Object.keys(CARDS)).slice(0,3);const v=await ask({h:'🛒 カードの おみせ',c:'var(--org)',cls:'choice',body:`<p style="font-size:19px">1まい 🪙${pr}（もてるのは 3まいまで）</p>`,btns:[...L.map(k=>({t:`${CARDS[k][0]} ${CARDS[k][1]}<br><small style="font-weight:500">${CARDS[k][2]}</small>`,v:k,c:'o'})),{t:'🙅 かわない',v:'',c:'w'}],...cpu(p,Math.random()<.5?L[0]:'')});
 if(!v)return;await coin(p,-pr,{keep:1});p.cards.push(v);note(`🛒 ${CARDS[v][1]}`);sfx.ok();hud()}

// ---- ビンボー神 と エンジェル（ランダムに とりつく） ----
const SP={b:['😈','ビンボーがみ','#5b4b8a'],a:['😇','エンジェル','#f59e0b']};
async function spiritRound(){const m=G.set.spirit;if(!m||m==='off'||G.players.length<1)return;
 for(const p of G.players)if(p.spirit&&--p.spirit.n<=0){const k=p.spirit.k;p.spirit=null;hud();await say(`${SP[k][0]} ${SP[k][1]}が ${esc(p.name)}から はなれた`,SP[k][2])}
 const kinds=m==='both'?['b','a']:[m];for(const k of kinds){if(G.players.some(p=>p.spirit?.k===k)||Math.random()>.3)continue;const free=G.players.filter(p=>!p.spirit&&!p.done);if(!free.length)continue;
  const q=k==='b'?(Math.random()<.6?[...free].sort((a,b)=>total(b)-total(a))[0]:pick(free)):(Math.random()<.6?[...free].sort((a,b)=>total(a)-total(b))[0]:pick(free));
  q.spirit={k,n:2+rnd(4)};hud();sfx[k==='b'?'lose':'fan']();FX.rain(40,SP[k][0]);await ask({h:`${SP[k][0]} ${SP[k][1]}が とりついた！`,c:SP[k][2],body:`<div class="big">${SP[k][0]}</div><p style="font-size:20px">${who(q)} に ${q.spirit.n}かい くらい とりつくよ</p><p>${k==='b'?'ほかの ひとと おなじ マスに とまると うつる かも…':'いいことが おこるよ！ おなじ マスに とまった ひとに うつる ことも'}</p>`,...(G.players.some(x=>loc(x))?{}:{auto:1})})}}
async function spiritAct(p){const s=p.spirit;if(!s)return;const k=s.k;await say(`${SP[k][0]} ${SP[k][1]}`,SP[k][2]);
 if(k==='b'){const r=rnd(4);if(r===0){await coin(p,-(1+rnd(3)),{keep:1})}else if(r===1&&p.cards.length){const c=p.cards.splice(rnd(p.cards.length),1)[0];await say(`🎴 ${CARDS[c][1]}を すてられた…`,SP.b[2])}else if(r===2){const l=Object.entries(G.land).filter(([,v])=>v.o===p.id&&v.lv>1);if(l.length){pick(l)[1].lv--;drawLand();await say('🏚️ たてものが ちいさく なった…',SP.b[2])}else await coin(p,-2,{keep:1})}else{p.slow=1;await say('🐌 つぎの サイコロは はんぶん',SP.b[2])}note('😈 ビンボーがみ')}
 else{const r=rnd(3);if(r===0)await coin(p,1+rnd(3));else if(r===1&&p.cards.length<3)await addCard(p);else{p.dbl=1;await say('✨ つぎの コイン 2ばい',SP.a[2])}note('😇 エンジェル')}hud()}
async function spiritMove(p){const o=G.players.find(q=>q!==p&&q.spirit&&q.pos===p.pos);if(!o||p.spirit||Math.random()<.4)return;p.spirit=o.spirit;o.spirit=null;hud();const k=p.spirit.k;sfx[k==='b'?'lose':'ok']();await say(`${SP[k][0]} ${esc(p.name)}に うつった！`,SP[k][2]);note(`${SP[k][0]} がうつった`)}

// ---- とうし（しゅうゆう：とちを そだてる。さいだい 5） ----
const LVI=['','🏠','🏨','🏰','🏙️','🗼'],invCost=(i,l)=>Math.max(2,Math.round((l.paid??basePrice(i))*l.lv*(G.eco==='boom'?1.3:G.eco==='bust'?.7:1)));
const canInv=p=>G.set.invest&&G.set.mode==='loop'&&G.set.land&&Object.entries(G.land).some(([i,l])=>l.o===p.id&&l.lv<5&&invCost(+i,l)<=p.coins);
async function invest(p){const L=Object.entries(G.land).filter(([i,l])=>l.o===p.id&&l.lv<5).map(([i,l])=>({i:+i,l,c:invCost(+i,l)})).filter(o=>o.c<=p.coins);if(!L.length)return;
 const v=await ask({h:'🏗️ どこに とうし する？',c:'var(--green)',cls:'choice',body:'<p>たてものが おおきく なると りょうきんと しゅうにゅうが ふえるよ</p>',btns:[...L.map(o=>({t:`<img src="${W.img(o.i)}" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:8px;vertical-align:middle;margin-right:6px">${PREF[o.i].k} ${LVI[o.l.lv]}➡${LVI[o.l.lv+1]}　🪙${o.c}`,v:o.i,c:'g'})),{t:'🙅 やめる',v:-1,c:'w'}],...cpu(p,pick(L).i)});
 if(v<0)return;const o=L.find(x=>x.i===v);await coin(p,-o.c,{keep:1});o.l.lv++;o.l.paid=(o.l.paid??basePrice(v))+Math.round(o.c/2);drawLand();sfx.fan();note(`🏗️ ${PREF[v].k}に とうし`);await say(`🏗️ ${PREF[v].k}が ${LVI[o.l.lv]} に！`,'var(--green)')}

// ---- きぎょう と スポーツチーム ----
const BIZT={co:['🏢','かいしゃ'],team:['⚽','スポーツチーム'],old:['🏭','じもとの かいしゃ']};
const autoName=(i,t)=>{const k=PREF[i].k.replace(/(都|道|府|県|市|町)$/,'');return t==='team'?k+pick(['ドルフィンズ','イーグルス','ファイターズ','スターズ','ウェーブス','サンダース']):k+pick(['しょうかい','こうぎょう','フーズ','でんき','りょこうしゃ','ラボ'])};
const OLD=i=>`${PREF[i].s}かんこう`; // もともと ある じもとの かいしゃ（なまえは かえられます）
const NAMES=()=>load('bizNames.'+W.id,{});
const bizCost=t=>Math.max(3,Math.round((t==='team'?6:5)*(G.eco==='boom'?1.3:G.eco==='bust'?.7:1)));
async function biz(p,i){if(!G.set.biz||i===W.quiet)return;G.biz??={};const b=G.biz[i],N=NAMES();
 if(b){if(b.o===p.id){if(b.lv<3&&p.coins>=bizCost(b.t)){const y=await ask({h:`${BIZT[b.t][0]} ${esc(b.name)}を おおきく する？`,c:'#7e22ce',body:`<p>🪙${bizCost(b.t)} で もうけが ふえるよ（いま レベル${b.lv}）</p>`,btns:[{t:'🙅 しない',v:0,c:'w'},{t:`📈 する −${bizCost(b.t)}`,v:1,c:'p'}],...cpu(p,p.coins>bizCost(b.t)+4?1:0)});if(y){await coin(p,-bizCost(b.t),{keep:1});b.lv++;drawBiz();sfx.ok()}}return}
  if(b.o!=null){const o=G.players[b.o];await say(`${BIZT[b.t][0]} ${esc(b.name)}に おきゃくさん！`,o.color);await coin(o,1);return}}
 const old=!b&&!!(N[i]?.old??true),t0=old?'old':null,cost=bizCost(old?'co':'team');if(p.coins<cost)return;
 if(old){G.biz[i]={t:'old',name:N[i]?.name||OLD(i),lv:1,o:null}}
 const opt=old?[{t:`🏭 「${esc(G.biz[i].name)}」の かぶを かう −${cost}`,v:'old',c:'p'}]:[{t:`🏢 かいしゃを つくる −${bizCost('co')}`,v:'co',c:'p'},{t:`⚽ スポーツチームを つくる −${bizCost('team')}`,v:'team',c:'p'}];
 const v=await ask({h:`${PREF[i].k}を げんきに しよう！`,c:'#7e22ce',cls:'choice',body:'<p>かいしゃや チームは けいきに よって まいかい コインを うみます。ふけいきでは へることも あるよ</p>',btns:[...opt.filter(o=>p.coins>=bizCost(o.v==='old'?'co':o.v)),{t:'🙅 いまは しない',v:'',c:'w'}],...cpu(p,Math.random()<.45?opt[0].v:'')});
 if(!v){if(old&&G.biz[i].o==null){}return}
 if(v==='old'){await coin(p,-cost,{keep:1});G.biz[i].o=p.id}
 else{let name=N[i]?.[v]||autoName(i,v);if(loc(p)){const n=await nameDlg(name,i,v);if(n)name=n}await coin(p,-bizCost(v),{keep:1});G.biz[i]={t:v,name,lv:1,o:p.id}}
 drawBiz();sfx.fan();FX.rain(40,BIZT[G.biz[i].t][0]);note(`${BIZT[G.biz[i].t][0]} ${G.biz[i].name}`);await say(`${BIZT[G.biz[i].t][0]} ${esc(G.biz[i].name)} スタート！`,'#7e22ce')}
const nameDlg=(n,I,T)=>new Promise(r=>{const o=overlay(`<div class="dlg" style="--c:#7e22ce"><h3>なまえを きめよう</h3><input id="bn" maxlength="14" value="${esc(n)}" style="width:100%;font-size:22px;border:3px solid #c9d3e6;border-radius:12px;padding:8px"><div class="bt"><button class="btn w" id="ba">🎲 おまかせ</button><button class="btn p" id="bo">👌 これで けってい</button></div></div>`);$('#ba',o).onclick=()=>$('#bn',o).value=autoName(I,T);$('#bo',o).onclick=()=>{const v=$('#bn',o).value.trim();o.remove();r(v)}});
async function bizRound(){if(!G.set.biz||!G.biz)return;const E=G.eco,res={};let ev=[];
 for(const[i,b]of Object.entries(G.biz)){if(b.o==null)continue;let n=b.lv*(b.t==='team'?1:2);if(E==='boom')n=Math.round(n*1.6+rnd(2));else if(E==='bust')n=rnd(3)===0?-b.lv:Math.floor(n/2);if(b.t==='team'&&Math.random()<.3){n+=2;ev.push(`⚽ ${b.name}が しあいに かった！`)}res[b.o]=(res[b.o]||0)+n}
 if(!Object.keys(res).length)return;await say(`${E==='boom'?'📈':E==='bust'?'📉':'🏢'} かいしゃと チームの けっさん`,'#7e22ce');for(const t of ev.slice(0,2))await say(esc(t),'#7e22ce');for(const id in res)await coin(G.players[id],res[id],{keep:res[id]>0})}
function drawBiz(){$$('.bz').forEach(e=>e.remove());const B=$('#board');if(!G?.set)return;for(const i in G.biz||{}){const b=G.biz[i];if(b.o==null)continue;const[x,y]=cell(i);B.append(el(`<div class="own bz" style="left:${x-50}px;top:${y-56}px;background:${G.players[b.o].color}">${BIZT[b.t][0]}</div>`))}
 if(G.set.shop)PREF.forEach((_,i)=>{if(isShop(i)){const[x,y]=cell(i);B.append(el(`<div class="own bz" style="left:${x+50}px;top:${y+40}px;background:#fff">🛒</div>`))}})}
const bizVal=p=>Object.values(G.biz||{}).reduce((a,b)=>b.o===p.id?a+b.lv*3:a,0);

// ---- なまえの とうろく（せんせいよう） ----
async function bizNamePage(id='japan'){useWorld(id);const S=$('#zukan');$('#menu').hidden=true;S.hidden=false;const N=NAMES();
 S.innerHTML=`<div class="wrap"><div class="top"><h1>🏢 かいしゃ・チームの なまえ</h1><button class="btn w s" id="nb">🏠 もどる</button></div><div class="seg" style="margin:10px 0"><button data-w="japan" aria-pressed="${id==='japan'}">にっぽん</button><button data-w="nagasaki" aria-pressed="${id==='nagasaki'}">ながさきけん</button></div><p style="font-weight:500">からの ところは じどうで きまります。🏭じもとの かいしゃ を「なし」に すると、その ばしょでは あたらしく つくれます。</p>
 <div class="sgrid">${PREF.map((p,i)=>i===W.quiet?'':`<div class="set" data-i="${i}"><b>${p.k}</b><label>🏭 じもとの かいしゃ <input data-f="name" placeholder="${esc(OLD(i))}" value="${esc(N[i]?.name||'')}"></label><label><input type="checkbox" data-f="old" ${N[i]?.old===false?'':'checked'}> もともと ある</label><label>🏢 かいしゃ <input data-f="co" placeholder="じどう" value="${esc(N[i]?.co||'')}"></label><label>⚽ チーム <input data-f="team" placeholder="じどう" value="${esc(N[i]?.team||'')}"></label></div>`).join('')}</div></div>`;
 $('#nb').onclick=()=>{S.hidden=true;menu()};$$('[data-w]',S).forEach(b=>b.onclick=()=>bizNamePage(b.dataset.w));
 $$('[data-f]',S).forEach(e=>e.onchange=()=>{const i=e.closest('[data-i]').dataset.i,N=NAMES();N[i]??={};N[i][e.dataset.f]=e.type==='checkbox'?e.checked:e.value.trim().slice(0,14);store('bizNames.'+W.id,N)})}

// ---- せってい ----
SEGS.splice(SEGS.findIndex(x=>x[0]==='cards')+1,0,['shop','カードの おみせ',[[1,'あり'],[0,'なし']]],['spirit','ビンボーがみ・エンジェル',[['off','なし'],['b','ビンボーがみ だけ'],['a','エンジェル だけ'],['both','りょうほう']]]);
SEGS.splice(SEGS.findIndex(x=>x[0]==='fly')+1,0,['invest','とうし（しゅうゆう）',[[1,'あり'],[0,'なし']]],['biz','かいしゃ・スポーツチーム',[[1,'あり'],[0,'なし']]]);
Object.assign(HELP,{shop:'🛒 の マスに とまると、コインで おたすけカードを かえます（けいきで ねだんが かわります）。',spirit:'ときどき ランダムに とりつきます。😈 ビンボーがみ：コインが へる などの わるいこと。😇 エンジェル：いいこと。なんかい とりつくかも ランダム。おなじ マスに とまった ひとに うつる ことも あります。',invest:'しゅうゆう の とき、じぶんの ばんに「🏗️ とうし」で もっている とちに コインを いれて、たてものを 5だんかいまで そだてられます。りょうきんと しゅうにゅうが ふえます。',biz:'とまった ばしょで かいしゃや スポーツチームを つくったり、じもとの かいしゃの かぶを かったり できます。けいきで もうけが かわり、ふけいきでは へる ことも。おきゃくさんが くると +1。なまえは メニューの「🏢 なまえ」で きめられます。'});
Object.assign(DEF,{shop:1,spirit:'both',invest:1,biz:1});for(const k of['shop','spirit','invest','biz'])SET[k]??=DEF[k];
