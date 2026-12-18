'use strict';
// ===== にほんちず パズル =====
const MAP={got:[],key:()=>'map.'+W.id,load(){this.got=load(this.key(),[])},save(){if(G?.set.mapKeep??true)store(this.key(),this.got)}};
const mapSvg=(target=-1,box=W.box)=>`<svg viewBox="${box}" role="img" aria-label="ちず"><rect x="${W.inset[0]}" y="${W.inset[1]}" width="${W.inset[2]}" height="${W.inset[3]}" rx="8" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>${PREF.map((p,i)=>{const on=MAP.got.includes(i);return`<path class="pf ${on?'on':''}" data-i="${i}" d="${p.p}" ${on?`style="fill:${REG[p.r].c}"`:''}/>`}).join('')}${PREF.map((p,i)=>MAP.got.includes(i)&&box===W.box&&p.bb[2]>26?`<text x="${p.bb[0]+p.bb[2]/2}" y="${p.bb[1]+p.bb[3]/2+2}" font-size="6" font-weight="800" text-anchor="middle" fill="#fff">${p.k}</text>`:'').join('')}</svg>`;
const regBox=r=>{const b=REG[r].m.filter(i=>!W.solo.includes(i)).map(i=>PREF[i].bb);let x=Math.min(...b.map(a=>a[0])),y=Math.min(...b.map(a=>a[1])),X=Math.max(...b.map(a=>a[0]+a[2])),Y=Math.max(...b.map(a=>a[1]+a[3]));return[x,y,X-x,Y-y]};
// ピースをはめる。かんせいした ちほうが あれば true
async function placePiece(i,auto){
 const p=PREF[i],ok4=W.solo.includes(i);let [x,y,w,h]=ok4?[...W.inset]:regBox(p.r);
 const pad=Math.max(w,h)*.06;x-=pad;y-=pad;w+=pad*2;h+=pad*2;const ph=Math.max(p.bb[3]+pad,h*.22);const H=h+ph; // したに ピースおきば
 const o=overlay(`<div class="dlg mapdlg" style="--c:${REG[p.r].c}"><h3>「${p.k}」の ピースを はめよう</h3>${mapSvg(i,`${x} ${y} ${w} ${H}`)}<div class="bt"><button class="btn w s hint">💡 ヒント</button><button class="btn s auto">じどうで はめる</button></div></div>`);
 const svg=$('svg',o),pc=document.createElementNS('http://www.w3.org/2000/svg','path');pc.setAttribute('d',p.p);pc.setAttribute('class','piece');pc.style.fill=REG[p.r].c;svg.append(pc);
 const cx=p.bb[0]+p.bb[2]/2,cy=p.bb[1]+p.bb[3]/2;let dx=x+w*.5-cx,dy=y+h+ph*.5-cy;const set=()=>pc.setAttribute('transform',`translate(${dx} ${dy})`);set();
 const tg=$(`.pf[data-i="${i}"]`,svg);const tol=Math.max(w,h)*.045;
 await new Promise(res=>{let g=null,miss=0,fin=0;
  const snap=()=>{if(fin)return;fin=1;res()};
  const pt=e=>{const m=svg.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)};
  const glide=async()=>{if(g==='a')return;g='a';const sx=dx,sy=dy;for(let k=1;k<=16;k++){dx=sx*(1-k/16);dy=sy*(1-k/16);set();await sleep(28)}snap()};
  if(auto){$('.bt',o).style.visibility='hidden';sleep(450).then(glide);return}
  $('.auto',o).onclick=glide;$('.hint',o).onclick=()=>tg.classList.add('hint');
  svg.onpointerdown=e=>{if(g)return;const q=pt(e);g={x:q.x-dx,y:q.y-dy};try{svg.setPointerCapture(e.pointerId)}catch{}};
  svg.onpointermove=e=>{if(!g||g==='a')return;const q=pt(e);dx=q.x-g.x;dy=q.y-g.y;set()};
  svg.onpointerup=svg.onpointercancel=()=>{if(!g||g==='a')return;g=null;if(Math.hypot(dx,dy)<tol){dx=dy=0;set();snap()}else{sfx.ng();if(++miss>=2)tg.classList.add('hint')}};
 });
 sfx.ok();MAP.got.push(i);MAP.save();tg.classList.add('on');tg.style.fill=REG[p.r].c;pc.remove();const b=svg.getBoundingClientRect();FX.burst(b.left+b.width*(cx-x)/w,b.top+b.height*(cy-y)/H,24);await sleep(650);o.remove();
 return REG[p.r].m.every(k=>MAP.got.includes(k))}
const showMap=()=>ask({h:`${W.name}の ちず　${MAP.got.length} / ${PREF.length}`,cls:'mapdlg',c:'var(--green)',body:mapSvg()+`<div class="info" style="margin-top:8px">${REG.map(r=>`<span style="background:${r.c};color:#fff">${r.n} ${r.m.filter(k=>MAP.got.includes(k)).length}/${r.m.length}</span>`).join('')}</div>`,btns:[{t:'とじる',v:0}]});
