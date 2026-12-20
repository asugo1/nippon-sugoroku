'use strict';
// ===== つうしん たいせん（PeerJS。ホストの きかいで ゲームを すすめ、ほかの きかいは じぶんの ばんを そうさ） =====
const NET={on:0,host:0,peer:null,conns:{},guests:[],me:null,k:0,wait:{},last:{},
 code:()=>String(1000+rnd(9000)),
 pid:c=>'nsgr-sugoroku-'+c,
 send(c,m){try{c.open&&c.send(JSON.stringify(m))}catch{}},
 all(m){Object.values(this.conns).forEach(c=>this.send(c,m))},
 // ---- ホスト ----
 hostStart(cb){return new Promise((res,rej)=>{const c=this.code();this.peer=new Peer(this.pid(c),{debug:0});this.peer.on('open',()=>{this.on=this.host=1;this.room=c;res(c)});this.peer.on('error',e=>rej(e));
  this.peer.on('connection',cn=>{cn.on('data',d=>{const m=JSON.parse(d);if(m.t==='join'){if(G||this.guests.length>=5||SET.count+this.guests.length>=20){this.send(cn,{t:'full'});return}this.conns[cn.peer]=cn;this.guests.push({cid:cn.peer,name:String(m.name).slice(0,10)||'なかま',v:VE[m.v]?m.v:'car',img:typeof m.img==='string'&&m.img.startsWith('data:image/jpeg')&&m.img.length<60000?m.img:''});this.send(cn,{t:'hi'});cb?.()}
   if(m.t==='ans'&&this.wait[m.k]){this.wait[m.k](m.v);delete this.wait[m.k]}});
   cn.on('close',()=>{delete this.conns[cn.peer];const g=this.guests.findIndex(x=>x.cid===cn.peer);if(!G&&g>=0)this.guests.splice(g,1);if(G)G.players.filter(p=>p.net===cn.peer).forEach(p=>{p.net=0;p.human=0;p.name+='🤖'});Object.keys(this.wait).forEach(k=>{if(this.wk[k]===cn.peer){this.wait[k](null);delete this.wait[k]}});cb?.()})})})},
 wk:{},
 req(p,m,ms=180000){const c=this.conns[p.net];if(!c)return Promise.resolve(null);const k=++this.k;m.k=k;this.wk[k]=p.net;this.send(c,m);return new Promise(r=>{this.wait[k]=r;setTimeout(()=>{if(this.wait[k]){delete this.wait[k];r(null)}},ms)})},
 // がめんを みんなに おくる
 t:0,view(){if(!this.on||!this.host||!G)return;clearTimeout(this.t);this.t=setTimeout(()=>{const v={t:'view',hud:$('#hud').innerHTML,ban:$('#banner').innerHTML,step:$('#step')?.hidden===false?$('#step').textContent:'',layer:$('#layer .mg')?'<div class="ov"><div class="dlg"><h3>🎮 ミニゲーム ちゅう</h3></div></div>':$('#layer').innerHTML.slice(0,400000),pos:G.players.map(p=>p.pos),land:G.land,cur:G.turn,info:$('#bar .info')?.innerHTML||''};for(const k in v)if(k!=='t'&&JSON.stringify(v[k])===this.last[k])delete v[k];else this.last[k]=JSON.stringify(v[k]);this.all(v)},120)},
 startMsg(){this.last={};Object.values(this.conns).forEach(c=>{const me=G.players.find(p=>p.net===c.peer);this.send(c,{t:'start',world:W.id,me:me?.id,set:G.set,players:G.players.map(({id,name,color,v,img,team})=>({id,name,color,v,img,team}))})});this.view()},
 // ---- ゲスト ----
 join(code,me){return new Promise((res,rej)=>{this.peer=new Peer({debug:0});this.peer.on('error',e=>rej(e));this.peer.on('open',()=>{const c=this.peer.connect(this.pid(code),{reliable:true});this.conns.h=c;const to=setTimeout(()=>rej(new Error('timeout')),25000);c.on('open',()=>this.send(c,{t:'join',...me}));c.on('data',d=>{const m=JSON.parse(d);if(m.t==='hi'){clearTimeout(to);this.on=1;res()}if(m.t==='full'){clearTimeout(to);rej(new Error('full'))}this.onMsg(m)});c.on('close',()=>{say('つうしんが きれました','#45506a');this.on=0})})})},
 async onMsg(m){const h=this.conns.h,ans=v=>this.send(h,{t:'ans',k:m.k,v});
  if(m.t==='start'){useWorld(m.world);this.me=m.me;G={guest:1,world:m.world,set:m.set,players:m.players.map(p=>({...p,pos:span(m.set)[0]})),land:{},turn:0};$('#menu').hidden=$('#setup').hidden=true;$$('.scr').forEach(s=>s.hidden=true);$('#layer').innerHTML='';$('#game').hidden=false;buildBoard();overview();$('#bar').innerHTML=`<div class="info gi"></div><div id="acts"></div><div class="info"><button class="btn w s" id="bAll">🗺️ ぜんたい</button><span>あなたは ${esc(m.players.find(p=>p.id===m.me)?.name||'')}</span></div>`;$('#bAll').onclick=()=>cam.all?focus(G.players[G.turn]?.pos??0):overview();let mr=$('#mirror');if(!mr){mr=el('<div id="mirror"></div>');document.body.append(mr)}if(SET.bgm)BGM.on()}
  if(m.t==='view'&&G?.guest){if(m.hud!==undefined)$('#hud').innerHTML=m.hud;if(m.ban!==undefined)$('#banner').innerHTML=m.ban;if(m.info!==undefined)$('.gi').innerHTML=m.info;if(m.step!==undefined)stepShow(m.step);if(m.land){G.land=m.land;drawLand()}if(m.cur!==undefined)G.turn=m.cur;if(m.pos){const mv=m.pos.some((v,i)=>G.players[i].pos!==v);m.pos.forEach((v,i)=>G.players[i].pos=v);drawTok();if(mv&&!cam.all)focus(m.pos[G.turn]??0)}if(m.layer!==undefined)$('#mirror').innerHTML=m.layer}
  if(m.t==='ask'){const v=await ask({...m.o,btns:m.o.btns.map((b,i)=>({...b,v:i}))});ans(v)}
  if(m.t==='turn'){sfx.fan();focus(G.players[this.me].pos);const A=$('#acts');A.innerHTML=`<button class="btn r" id="roll">🎲 サイコロを ふる</button>${m.cards?'<button class="btn o" id="card">🎴 カード</button>':''}`;const v=await new Promise(r=>{$('#roll').onclick=()=>r('roll');if($('#card'))$('#card').onclick=()=>r('card')});A.innerHTML='';ans(v)}
  if(m.t==='mini'){const g=MG.find(x=>x.id===m.id),me=G.players[this.me];const r=await playMini(g,[{...me,human:1},{id:99,name:'おてほん',color:'#667',v:'car',human:0}]);ans(r?r.find(x=>x.p.id===me.id).s:0)}
  if(m.t==='end'){BGM.off()}}};
// ホストの ゲームから よぶ
const isNet=p=>NET.host&&!!p.net;
async function netMini(g){const rp=G.players.filter(isNet),lp=G.players.filter(p=>!isNet(p));
 if(g.lv==='real'||!rp.length)return playMini(g,G.players.length===1?[...G.players,{id:99,name:'おてほん',color:'#667',v:'car',human:0}]:G.players);
 const rem=Promise.all(rp.map(p=>NET.req(p,{t:'mini',id:g.id},300000).then(s=>({p,s:typeof s==='number'?s:-1e9}))));
 let loc=[];if(lp.length){const r=await playMini(g,lp.length===1?[...lp,{id:99,name:'おてほん',color:'#667',v:'car',human:0}]:lp);loc=r?r.filter(x=>x.p.id!==99).map(({p,s})=>({p,s})):lp.map(p=>({p,s:0}))}
 if(rp.length){const o=overlay(`<div class="dlg"><h3>なかまを まっています…</h3><div class="big">⏳</div></div>`);NET.view();var rs=await rem;o.remove()}else var rs=[];
 const all=[...loc,...rs];return all.map(x=>({...x,r:1+all.filter(y=>y.s>x.s).length})).sort((a,b)=>a.r-b.r)}
// ---- がめん ----
async function netMenu(){const v=await ask({h:'🔗 つうしんで あそぶ',c:'var(--blue)',body:'<p>おなじ ページを ひらいた きかい どうしで あそべます（さいだい 6だい）。インターネットに つながっている ひつようが あります。</p>',btns:[{t:'🏠 へやを つくる（ホスト）',v:1,c:'r'},{t:'🚪 へやに はいる',v:2,c:'g'},{t:'もどる',v:0,c:'w'}]});
 if(v===1){if(typeof Peer==='undefined')return ask({h:'つかえません',body:'<p>この ばしょでは つうしんが つかえません</p>'});try{const c=await NET.hostStart(()=>{if(!$('#setup').hidden)setup()});setup()}catch(e){ask({h:'へやを つくれませんでした',body:`<p>インターネットの せつぞくを たしかめてね（${esc(e.type||e.message||'')}）</p>`})}}
 if(v===2){const me=SET.players[0];const o=await new Promise(res=>{const d=overlay(`<div class="dlg" style="--c:var(--green)"><h3>へやに はいる</h3><p>ホストの がめんの ばんごう（4けた）</p><input id="jc" inputmode="numeric" maxlength="4" style="font-size:40px;width:6em;text-align:center;border:3px solid #c9d3e6;border-radius:14px"><p>なまえ</p><input id="jn" maxlength="10" value="${esc(me.name)}" style="font-size:22px;width:100%;border:3px solid #c9d3e6;border-radius:12px;padding:6px"><div class="vgrid">${Object.entries(VE).map(([k,x])=>`<button data-v="${k}" aria-label="${x[0]}" aria-pressed="${me.v===k}">${veh(k,me.color)}</button>`).join('')}</div><div class="bt"><button class="btn w" id="jx">やめる</button><button class="btn g" id="jo">はいる</button></div></div>`);let vv=me.v;$$('.vgrid button',d).forEach(b=>b.onclick=()=>{vv=b.dataset.v;$$('.vgrid button',d).forEach(x=>x.setAttribute('aria-pressed',x===b))});$('#jx',d).onclick=()=>{d.remove();res(null)};$('#jo',d).onclick=()=>{const o={code:$('#jc',d).value.trim(),name:$('#jn',d).value.trim(),v:vv,img:me.img||''};d.remove();res(o)}});
  if(!o)return;const w=overlay(`<div class="dlg"><h3>つないでいます…</h3><div class="big">📡</div></div>`);try{await NET.join(o.code,o);w.remove();SET.players[0].name=o.name;SET.players[0].v=o.v;saveSet();$('#menu').hidden=true;overlay(`<div class="dlg" style="--c:var(--green)"><h3>へやに はいりました！</h3><div class="big">🙌</div><p>ホストが スタートするまで まってね</p></div>`,'wt')}catch(e){w.remove();ask({h:'はいれませんでした',body:`<p>${e.message==='full'?'へやが いっぱいか、もう はじまっています':'ばんごうと インターネットを たしかめてね'}</p>`})}}}

if(typeof MutationObserver!=='undefined')new MutationObserver(()=>NET.host&&NET.view()).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['style','class']});
