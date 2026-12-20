'use strict';
// ===== 第2版の ついか =====
// ---- ほうげん（おもな いいかたの れい。地域や年代で ちがいます） ----
const HOGEN={japan:`ばってん|だけど
がばい|とても
なんしようと|なにしているの
あとぜき|あけたら しめて
めんそーれ|いらっしゃい
おやっとさあ|おつかれさま
てげ|とても
よだきい|めんどうだ
ぶち|とても
だんだん|ありがとう
ようけ|たくさん
じゃけえ|だから
でーれー|とても
まんでがん|ぜんぶ
ほうじゃけん|そうだから
まっこと|ほんとうに
えらい|つかれた
ごっつい|すごい
おおきに|ありがとう
あがら|わたしたち
ささって|しあさって
ほっこりする|つかれる
はんなり|じょうひんで あかるい
かなん|いやだ
つるつるいっぱい|ふちまで いっぱい
きのどくな|ありがとう
きときと|しんせんな
まわしする|じゅんびする
どえりゃあ|とても
だら|〜でしょう
じゃん|〜じゃないか
おっこちる|おちる
だっぺ|〜だろう
ごじゃっぺ|いいかげん
だいじ|だいじょうぶ
だんべ|〜だろう
かたす|かたづける
ずら|〜だろう
ずく|やるき
しょうしい|はずかしい
もっけだの|ありがとう
こわい|つかれた
いずい|しっくりこない
じぇじぇ|びっくりした
け|たべて
わ|わたし
なまら|とても`,
nagasaki:`ちかっぱ|とても
ばさろ|たくさん
よかよか|いいよ いいよ
ばってん|だけど
さるく|ぶらぶら あるく
なんばしよっと|なにしているの
みじょか|かわいい
すらごと|うそ
こがん|こんな
のさん|つらい
はがいか|くやしい
うったち|しゅっぱつ
こんね|おいで
とっとっと|とってあるの
ぐらぐらこく|はらが たつ
よか|いい
しゃっち|むりに
ほがす|あなを あける
ぬっか|あつい
きつか|つかれた
ありがとさん|ありがとう`};
for(const k in HOGEN)HOGEN[k]=HOGEN[k].split('\n').map(l=>l.split('|'));
async function hogen(p,i){if(!G.set.hogen||i===W.quiet||Math.random()>.5)return;const H=HOGEN[W.id],[w,m]=H[i];const ops=shuffle([m,...shuffle([...new Set(H.map(h=>h[1]).filter(x=>x!==m))]).slice(0,2)]);
 const v=await ask({h:'🗣️ ほうげん クイズ',c:'#0891b2',cls:'choice',body:`<p>${PREF[i].k}の ことば（${W.id==='japan'?'れい':'ながさきけんの ことばの れい'}）</p><p style="font-size:38px;font-weight:900;margin:4px">「${w}」</p><p>どういう いみかな？</p>`,btns:ops.map(o=>({t:o,v:o,c:'g'})),on:()=>SET.voice&&speak(w+'。どういう いみかな'),...cpu(p,Math.random()<cpuAcc(.6)?m:pick(ops))});
 if(v===m){p.st.hogen=(p.st.hogen||0)+1;sfx.ok();note(`ほうげん「${w}」せいかい`);await say('⭕ せいかい！ +1','#0891b2');await coin(p,1)}else{sfx.ng();note(`ほうげん「${w}」`);await ask({h:'こたえ',c:'#0891b2',body:`<p style="font-size:24px">「${w}」は <b>${m}</b></p><p>こえに だして いってみよう！</p>`,...cpu(p,1)})}}

// ---- しゃかいか イベント（特別支援学校中学部 社会 の6つの内容・1/2段階） ----
const STR=['社会参加ときまり','公共施設と制度','地域の安全','産業と生活','我が国の地理や歴史','外国の様子'],SIC=['🤝','🏛️','🚒','🏭','🗾','🌏'];
const EDU=`0|1|こうえんで あそんだ あと どうする？|ごみを もちかえる|そのまま かえる|すなに うめる|みんなが きもちよく つかえるように きまりを まもろう
0|1|みちを わたるときは？|しんごうが あおで わたる|あかで はしって わたる|くるまの まえを とおる|こうつうの きまりは いのちを まもる
0|1|おみせで ならんで いるときは？|じゅんばんを まつ|まえに わりこむ|おおごえで よぶ|じゅんばんを まもると みんな きもちよい
0|2|クラスで いけんが わかれたら？|はなしあって きめる|こえの おおきい ひとが きめる|なにも しない|いろいろな いけんを きいて きめよう
0|2|まちの きまりを はなしあって きめるのは？|ぎかい|コンビニ|えきの かいさつ|すんでいる ひとの くらしを よくする きまり
1|1|ほんを かりられる ところは？|としょかん|ゆうびんきょく|ぎんこう|としょかんは だれでも つかえる こうきょう しせつ
1|1|てがみを だす ところは？|ゆうびんきょく・ポスト|びょういん|こうばん|てがみや にもつを とどけて くれる
1|1|でんしゃに のるとき つかうのは？|きっぷや ICカード|ポイントカード|としょかんカード|こうきょうの のりものの つかいかたを しろう
1|2|こうきょう しせつを つくる おかねは？|ぜいきん|くじの あたり|おみせの うりあげ|みんなが おさめる ぜいきんで つくられる
1|2|すんでいる ところの てつづきを する ところは？|しやくしょ・やくば|たいいくかん|スーパー|くらしに ひつような てつづきを する ところ
2|1|かじを みつけたら でんわは？|119|110|117|119は しょうぼう・きゅうきゅう
2|1|じけんや じこの でんわは？|110|119|177|110は けいさつ
2|1|まちで こまったとき たすけて くれる ところは？|こうばん|ゲームセンター|ちゅうしゃじょう|おまわりさんが まちを まもって いる
2|2|じしんの とき まず することは？|あたまを まもる|そとへ はしる|エレベーターに のる|つくえの したなどで あたまを まもろう
2|2|ひなんじょに なる ことが おおい ところは？|がっこうの たいいくかん|かわの そば|がけの した|ハザードマップで ひなん ばしょを たしかめよう
3|1|やさいを そだてる しごとは？|のうか|ぎょし|だいく|みぢかな せいさんの しごと
3|1|おみせで ものの ねだんが かいて あるのは？|ねふだ|レシート|ポスター|かいものの まえに ねだんを たしかめよう
3|1|さかなを とる しごとは？|りょうし|パンや|ゆうびんや|うみの ちかくで さかんな しごと
3|2|こうじょうで ものを つくる さんぎょうは？|こうぎょう|のうぎょう|ぎょぎょう|くるまや ふねも こうじょうで つくる
3|2|とおくの さんちから ものを はこぶのは？|トラックや ふね|じてんしゃだけ|てがみ|ものは いろいろな のりもので はこばれる
4|1|ちずで うえは どの ほうがく？|きた|みなみ|ひがし|ちずは ふつう うえが きた
4|1|ちずで みぎは どの ほうがく？|ひがし|にし|きた|きたを うえに すると みぎが ひがし
4|2|にほんで いちばん たかい やまは？|ふじさん|さくらじま|あそさん|たかさは 3776メートル
4|2|むかしの くらしが わかる ところは？|はくぶつかん|コンビニ|ゲームセンター|ふるい どうぐから むかしの くらしを しろう
4|2|にほんの しゅとは？|とうきょう|おおさか|ながさき|こっかいが ある まち
5|1|「こんにちは」を えいごで？|ハロー|ボンジュール|ニーハオ|せかいには いろいろな ことばが ある
5|1|「ありがとう」を ちゅうごくごで？|シエシエ|サンキュー|メルシー|ちゅうごくは にほんの ちかくの くに
5|2|カレーが よく たべられる くには？|インド|カナダ|ノルウェー|くにに よって たべものや くらしが ちがう
5|2|ながさきと むかしから つながりが ある くには？|オランダや ちゅうごく|ブラジル|エジプト|ひらどや でじまで ぼうえきを した`.split('\n').map(l=>{const a=l.split('|');return{s:+a[0],st:+a[1],q:a[2],a:a[3],w:[a[4],a[5]],m:a[6]}});
const ACT=[[2,'🏃 ひなん くんれん','みんなで つくえの したに かくれる まねを しよう。「おさない・かけない・しゃべらない・もどらない」'],[0,'🙇 あいさつ たいかい','となりの ひとに 「こんにちは」「ありがとう」と いってみよう'],[3,'🛒 おかいもの ごっこ','100えんで かえる ものを ひとつ かんがえて はっぴょうしよう'],[5,'🌏 せかいの あいさつ','「ハロー」「ニーハオ」「アンニョンハセヨ」を みんなで いってみよう'],[1,'🏛️ まちの しせつ','まちに ある こうきょう しせつを ひとつ いってみよう（としょかん・こうみんかん など）']];
async function edu(p,i){const s=G.set;if(!s.edu||i===W.quiet||Math.random()*100>=s.edu)return;
 if(Math.random()<.22){const[a,t,m]=pick(ACT);await ask({h:`${t}`,c:'#0f766e',body:`<span class="tag" style="--c:#0f766e">${SIC[a]} ${STR[a]}</span><p style="font-size:22px">${m}</p><p>できたら みんな +1</p>`,btns:[{t:'できた！',v:1,c:'g'}],...cpu(p,1,1800)});note(t);for(const q of G.players)await coin(q,1);return}
 const L=EDU.filter(e=>s.stage==='both'||String(e.st)===s.stage),e=pick(L),ops=shuffle([e.a,...e.w]);
 const v=await ask({h:'📘 しゃかいか チャレンジ',c:'#0f766e',cls:'choice',body:`<span class="tag" style="--c:#0f766e">${SIC[e.s]} ${STR[e.s]}・${e.st}だんかい</span><p style="font-size:23px;font-weight:800">${e.q}</p>`,btns:ops.map(o=>({t:o,v:o,c:'g'})),on:()=>SET.voice&&speak(e.q),...cpu(p,Math.random()<cpuAcc(.7)?e.a:pick(ops))});
 const ok=v===e.a;if(ok){p.st.edu=(p.st.edu||0)+1;sfx.ok()}else sfx.ng();note(`しゃかいか「${e.q}」${ok?'⭕':''}`);
 await ask({h:ok?'⭕ せいかい！ +2':'こたえ',c:'#0f766e',body:`<p style="font-size:22px"><b>${e.a}</b></p><p>${e.m}</p>`,...cpu(p,1)});if(ok)await coin(p,2)}

// ---- できごとの きろく ----
let NOTE=[];const note=t=>NOTE.push(t);
const visKey=()=>'vis.'+W.id,VIS={get:()=>load(visKey(),[]),add(i){const v=this.get();if(!v.includes(i)){v.push(i);store(visKey(),v)}}};
function passed(p,i){(p.path??=[]).push(i);VIS.add(i)}

// ---- BGM（その ばで つくる おんがく） ----
const BGM=(()=>{let t=null,k=0;const S=[0,2,4,7,9,12,14,16],mel=[0,2,4,2,5,4,2,1,0,2,4,5,7,5,4,2,3,4,5,4,2,1,2,0,4,5,7,5,4,2,1,0],bas=[0,0,3,3,4,4,0,0];
 const f=n=>261.6*2**(S[n%8]/12+Math.floor(n/8));
 return{on(){if(t||!SET.bgm)return;const sp=()=>G?.eco==='boom'?190:G?.eco==='bust'?260:220;const tick=()=>{if(!SET.bgm||!AC||AC.state!=='running'){t=setTimeout(tick,500);return}const n=mel[k%mel.length];if(k%2===0)tone(f(n),0,.22,'triangle',.045);if(k%4===0)tone(f(bas[(k/4|0)%8])/2,0,.4,'sine',.06);k++;t=setTimeout(tick,sp())};tick()},off(){clearTimeout(t);t=null}}})();

// ---- うごいた かずの ひょうじ ----
const stepShow=v=>{let e=$('#step');if(!e){e=el('<div id="step" aria-live="polite"></div>');$('#game').append(e)}e.textContent=v===''?'':v;e.hidden=v==='';e.classList.remove('pp');void e.offsetWidth;e.classList.add('pp')};

// ---- かちの きめかた ----
const WINS={total:['コイン＋とち','🪙',p=>total(p)],coin:['コイン','🪙',p=>p.coins],map:['ちずの ピース','🧩',p=>p.st.piece],quiz:['クイズ せいかい','❓',p=>p.st.quiz+(p.st.hogen||0)+(p.st.edu||0)],mini:['ミニゲーム 1い','🎮',p=>p.st.mini],visit:['いった ばしょ','👣',p=>new Set(p.path||[]).size],goal:['ゴールの じゅんばん','🏁',p=>p.done?(10-p.done)*1000+total(p):total(p)]};
function score(p,w=G.set.win){if(w!=='overall')return WINS[w][2](p);const P=G.players;return['total','map','quiz','mini','visit'].reduce((a,k)=>a+P.length-P.filter(q=>WINS[k][2](q)>WINS[k][2](p)).length,0)}
const scoreLabel=(p,w=G.set.win)=>w==='overall'?`${score(p)}ポイント`:w==='goal'?(p.done?`${p.done}ばんめ ゴール`:'🪙'+total(p)):`${WINS[w][1]}${score(p)}`;

// ---- ふりかえり ----
function review(){const P=G.players,L=G.log||[],R=[...new Set(L.map(e=>e.r))];
 const o=overlay(`<div class="dlg rv" style="--c:var(--blue);width:min(820px,100%)"><h3>📒 すごろくの ふりかえり</h3><div class="seg rvt" style="justify-content:center"><button data-t="t" aria-pressed="true">できごと</button><button data-t="p" aria-pressed="false">とおった ばしょ</button></div><div class="rvb" style="text-align:left;margin-top:10px"></div><div class="bt"><button class="btn g">とじる</button></div></div>`);
 const show=t=>{$$('.rvt button',o).forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$('.rvb',o).innerHTML=t==='t'?R.map(r=>`<h4 style="margin:12px 0 4px;color:var(--blue)">${r}かいめ</h4>`+L.filter(e=>e.r===r).map(e=>{const p=P[e.p];return e.i<0?`<div class="rvi"><b>🎮</b><span>${e.n.join('、')}</span></div>`:`<div class="rvi" style="--c:${p.color}"><img src="${W.img(e.i)}" alt=""><span><b style="color:${p.color}">${esc(p.name)}</b> → <b>${PREF[e.i].k}</b>（${PREF[e.i].s}）<br><small>${e.n.map(esc).join('・')||'　'}</small></span><b class="${e.d<0?'m':''}">${e.d>0?'+':''}${e.d||''}</b></div>`}).join('')).join(''):P.map(p=>{const v=[...new Set(p.path||[])];return`<h4 style="margin:12px 0 4px;color:${p.color}">${esc(p.name)}　${v.length}かしょ</h4><div class="rvp">${v.map(i=>`<span><img src="${W.img(i)}" alt="">${PREF[i].k}</span>`).join('')}</div>`}).join('')};
 $$('.rvt button',o).forEach(b=>b.onclick=()=>show(b.dataset.t));$('.bt .btn',o).onclick=()=>o.remove();show('t')}

// ---- オフライン ----
if('serviceWorker'in navigator&&/github\.io$|^localhost$/.test(location.hostname))try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch{}
