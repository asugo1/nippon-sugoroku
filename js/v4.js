'use strict';
// ===== 第4版：ひこうき・とち・カード20しゅ・アイコン =====
// ---- くうこう（ちほうの おもな ばしょ どうし を ひこうきで いどう） ----
const HUBS={japan:[46,42,31,18,11,13,2,4],nagasaki:[0,1,9,20]}; // ほっかいどう みやぎ とうきょう おおさか ひろしま かがわ ふくおか おきなわ ／ つしま いき おおむら ごとう
const hubs=()=>HUBS[W.id].filter(i=>{const[a,z]=span(G.set);return i>=a&&i<=z});
const flyFee=(a,b)=>{const d=Math.abs(a-b);return Math.max(2,Math.round((2+d/(W.id==='japan'?8:4))*(G.eco==='boom'?1.5:G.eco==='bust'?.7:1)))};
async function flyOffer(p){if(!G.set.fly||G.set.mode==='goal'&&p.done)return false;const H=hubs();if(!H.includes(p.pos))return false;
 const opts=H.filter(i=>i!==p.pos).map(i=>({i,f:p.freeFly?0:flyFee(p.pos,i)})).filter(o=>o.f<=p.coins);if(!opts.length)return false;
 const v=await ask({h:'✈️ くうこう だ！',c:'#0369a1',cls:'choice',body:`<p style="font-size:19px">コインを はらって ひこうきで とべるよ${p.freeFly?'（むりょうけん あり！）':''}</p>`,btns:[{t:'🎲 サイコロで すすむ',v:-1,c:'w'},...opts.map(o=>({t:`<img src="${W.img(o.i)}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px;vertical-align:middle;margin-right:8px">✈️ ${PREF[o.i].k}へ　🪙${o.f}`,v:o.i,c:'b'}))],...cpu(p,Math.random()<.35?pick(opts).i:-1)});
 if(v<0)return false;const f=p.freeFly?0:flyFee(p.pos,v);p.freeFly=0;if(f)await coin(p,-f,{keep:1});note(`✈️ ${PREF[p.pos].k}→${PREF[v].k}`);await flyTo(p,v);return true}
async function flyTo(p,to){const t=$('#tok'+p.id),keep=t.innerHTML;t.innerHTML=av({...p,img:'',v:'plane'});sfx.fan();overview();await sleep(400);t.style.transition='left 1.4s ease-in-out,top 1.4s ease-in-out';t.style.zIndex=9;t.classList.add('now');p.pos=to;passed(p,to);drawTok();await sleep(1500);t.style.transition='';t.style.zIndex='';t.classList.remove('now');t.innerHTML=keep;focus(to);await say(`✈️ ${PREF[to].k}に とうちゃく！`,'#0369a1')}

// ---- とちの ねだん（けいき・けいざいりょく） ----
const POW={japan:{32:8,19:7,29:7,31:6,37:5,18:5,33:5,47:5,3:5,30:4,34:4,12:4,23:4,43:4,40:3,39:3,36:3,35:3,13:3,21:3,28:3,24:3,10:1,11:1,16:1},nagasaki:{15:6,6:5,11:4,10:4,13:3,12:3,4:3,3:3}};
const basePrice=i=>{const s=G.set.landPrice||'eco';return s==='power'||s==='both'?(POW[W.id][PREF[i].n]??2):PREF[i].pr};
function landPrice(i){const s=G.set.landPrice||'eco',b=basePrice(i);return Math.max(1,s==='eco'||s==='both'?Math.round(b*(G.eco==='boom'?1.5:G.eco==='bust'?.6:1)):b)}
const tollOf=i=>{const l=G.land[i];return ecoG(Math.ceil((l.paid??basePrice(i))/2)+l.lv-1)*(mono(i)?2:1)};
async function buyout(p,i,o){if(!G.set.buyout||G.set.battle==='coop'||same(p,o))return;const l=G.land[i],cost=Math.ceil((l.paid??basePrice(i))*1.5);if(p.coins<cost)return;
 const b=await ask({h:`${PREF[i].k}を かいとる？`,c:'var(--green)',body:`<div class="big">🤝</div><p style="font-size:20px">${who(o)} が かった ねだんの 1.5ばい <b>🪙${cost}</b> で かいとれます</p><p>コインは ${who(o)} に わたります</p>`,btns:[{t:'🙅 かいとらない',v:0,c:'w'},{t:`🤝 かいとる −${cost}`,v:1,c:'g'}],...cpu(p,p.coins>=cost+3&&Math.random()<.5?1:0)});
 if(!b)return;await coin(p,-cost,{keep:1});await coin(o,cost);l.o=p.id;l.paid=cost;drawLand();hud();note(`${PREF[i].k}を かいとった`);sfx.fan();await say(`🤝 ${PREF[i].k}は ${esc(p.name)}の とちに！`,p.color)}
async function landIncome(){const r=G.set.income|0;if(!r||!G.set.land)return;const got=G.players.map(p=>[p,Object.entries(G.land).filter(([,l])=>l.o===p.id).reduce((a,[i,l])=>a+Math.max(1,Math.round((l.paid??basePrice(+i))*r/10))*l.lv,0)]).filter(x=>x[1]);if(!got.length)return;
 await say('🏠 とちから しゅうにゅう！','var(--green)');for(const[p,n]of got)await coin(p,n,{eco:1})}

// ---- おたすけカード 20しゅ ----
Object.assign(CARDS,{dice3:['🎲','サイコロ 3こ','3こ ふって たした かず すすむ'],back:['↩️','うしろへ すすむ','サイコロの かずだけ もどる'],high:['⬆️','おおきい め','サイコロが かならず 4・5・6'],again:['🔁','もういちど','すすんだ あと もういちど サイコロ'],
 warp:['🌀','ワープ','すきな ばしょへ ワープ（10マス さきまで）'],swap:['🔄','いれかえ','だれかと ばしょを こうかん'],steal:['🧲','コイン すいとり','だれかから コインを 2まい もらう'],gift:['🎁','みんなに プレゼント','みんなに コイン +1（じぶんにも）'],
 bank:['🐷','ちょきんばこ','すぐに コイン +3'],dbl:['✨','2ばい チケット','つぎに もらう コインが 2ばい'],tollfree:['🎫','とち むりょうけん','つぎの とちの りょうきんが 0'],freefly:['✈️','ひこうき むりょうけん','つぎの ひこうきが ただ'],
 hint:['💡','クイズ ヒント','つぎの クイズで まちがいを 1つ けす'],rest:['💤','おやすみ','だれか ひとりが 1かい やすみ'],piece:['🧩','ピース プレゼント','ちずの ピースを 1まい もらう']});
async function cardEx(p,c){const others=G.players.filter(q=>q!==p&&!q.done),tgt=async h=>others.length?G.players[await ask({h,c:'var(--org)',cls:'choice',btns:others.map(o=>({t:`${av(o).replace('class="av"','class="av" style="display:inline-grid;width:36px;height:36px;vertical-align:middle"')} ${esc(o.name)}`,v:o.id,c:'o'})),...cpu(p,pick(others).id)})]:null;
 switch(c){case'dice3':p.dice3=1;break;case'back':return{neg:1};case'high':return{force:4+rnd(3)};case'again':p.again=1;break;
 case'warp':{const[a,z]=span(G.set),L=[...Array(10)].map((_,k)=>p.pos+k+1).filter(i=>i<=z);if(!L.length)break;const v=await ask({h:'🌀 どこへ ワープ？',c:'var(--org)',cls:'choice',btns:L.map(i=>({t:`<img src="${W.img(i)}" alt="" style="width:40px;height:40px;object-fit:cover;border-radius:8px;vertical-align:middle;margin-right:8px">${PREF[i].k}`,v:i,c:'o'})),...cpu(p,pick(L))});return{warp:v}}
 case'swap':{const q=await tgt('だれと いれかえる？');if(q){[p.pos,q.pos]=[q.pos,p.pos];drawTok();await say(`🔄 ${esc(q.name)}と いれかえ！`,p.color);return{landHere:1}}break}
 case'steal':{const q=await tgt('だれから もらう？');if(q){const n=await coin(q,-2);await coin(p,-n)}break}
 case'gift':for(const q of G.players)await coin(q,1);break;case'bank':await coin(p,3);break;case'dbl':p.dbl=1;break;case'tollfree':p.tollFree=1;break;case'freefly':p.freeFly=1;break;case'hint':p.hint=1;break;
 case'rest':{const q=await tgt('だれを やすみに する？');if(q){q.skip=1;await say(`💤 ${esc(q.name)}は つぎ やすみ`,q.color)}break}
 case'piece':{const f=PREF.map((_,i)=>i).filter(i=>!MAP.got.includes(i)&&i!==W.quiet);if(f.length){const i=pick(f);await placePiece(i,!loc(p));p.st.piece++}break}}
 hud();return{}}

// ---- えらぶ ボタンに アイコン ----
const ICO=[[/^(かう|かいとる|する )/,'🏠'],[/かわない|しない|やめ|かいとらない/,'🙅'],[/つぎへ/,'▶️'],[/^OK$/,'👍'],[/とばす/,'⏭️'],[/つづける/,'▶️'],[/できた/,'🙌'],[/わかった|おぼえた/,'👌'],[/とじる/,'✖️'],[/やってみる|いく！/,'💪'],[/けす$/,'🗑️'],[/このまま/,'👍'],[/さいしょから/,'🔁']];
const btnIcon=t=>{t=String(t);if(/^\s*[\p{Extended_Pictographic}<]/u.test(t))return t;const m=ICO.find(([r])=>r.test(t.replace(/<[^>]+>/g,'')));return m?`<span class="bi">${m[1]}</span>${t}`:t};

// ---- せってい ----
SEGS.splice(SEGS.findIndex(x=>x[0]==='land')+1,0,['landPrice','とちの ねだん',[['eco','けいきで かわる'],['power','けいざいりょくで かわる'],['both','りょうほう'],['fixed','かわらない']]],['buyout','とちの かいとり',[[1,'あり'],[0,'なし']]],['income','とちからの しゅうにゅう（1かいごと）',[[0,'なし'],[1,'すこし'],[2,'ふつう'],[4,'おおい']]],['fly','ひこうきで いどう',[[1,'あり'],[0,'なし']]]);
Object.assign(HELP,{landPrice:'とちの ねだんの きめかたです。けいき：こうけいきで 1.5ばい、ふけいきで 0.6ばい。けいざいりょく：とうきょう・おおさか・あいち など けいざいの おおきい ばしょほど たかい。',buyout:'ほかの ひとの とちに とまったとき、その ひとが かった ねだんの 1.5ばいで かいとれます。コインは もちぬしに わたります。',income:'1かい おわるごとに、もっている とちから コインが はいります。たてものが おおきいほど おおく はいります。',fly:'ちほうの おもな ばしょ（にっぽん：ほっかいどう・みやぎ・とうきょう・おおさか・ひろしま・かがわ・ふくおか・おきなわ／ながさきけん：つしま・いき・おおむら・ごとう）に いると、コインを はらって ひこうきで とべます。',cards:'20しゅるいの おたすけカードが あります。もてるのは 3まいまで。'});
Object.assign(DEF,{landPrice:'eco',buyout:1,income:1,fly:1});for(const k of['landPrice','buyout','income','fly'])SET[k]??=DEF[k];
