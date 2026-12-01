/* ---------- modo Construir: comprar, mover e vender móveis ---------- */
const BUILD={on:false,sel:null,move:null,pick:null,hx:null,hy:null};
const FURN_ORDER=['desk','shelf','copa','planta','vending','sofa','aquario'];
function snapFoot(t,p){const F=FURN[t];return{x:Math.round((p.x-F.w*CELL/2)/CELL)*CELL,y:Math.round((p.y-F.h*CELL/2)/CELL)*CELL}}
function furnAt(x,y){for(let i=S.furn.length-1;i>=0;i--){const f=S.furn[i],F=FURN[f.t];if(x>=f.x&&x<=f.x+F.w*CELL&&y>=f.y&&y<=f.y+F.h*CELL)return f}return null}
function ghostType(){return BUILD.sel||(BUILD.move!=null?furnById(BUILD.move)?.t:null)}
function buildReset(){BUILD.sel=null;BUILD.move=null;BUILD.hx=null;BUILD.hy=null}
function exitBuild(){BUILD.on=false;buildReset();BUILD.pick=null}

function sellBlock(f){
  if(f.t==='shelf'&&furnOf('shelf').length<=1)return'A oficina precisa de pelo menos uma estante.';
  if(f.t==='shelf'&&stockTotal()>capacity()-SHELF_CAP)return'Venda ou use peças antes: o estoque não caberia nas outras estantes.';
  if(f.t==='copa'&&furnOf('copa').length<=1)return'A equipe precisa de pelo menos uma copa.';
  if(f.t==='desk'&&S.workers.some(w=>w.slot===f.id))return'Tem alguém trabalhando nessa bancada. Demita ou venda a máquina antes.';
  return null;
}
function buildClickIso(X,Y){
  const t=ghostType();
  if(t){const p=isoToWorld(X,Y,0);buildClick(p.x,p.y);return}
  for(const z of [1.4,.9,.5,0]){const p=isoToWorld(X,Y,z),f=furnAt(p.x,p.y);if(f){BUILD.pick=f.id;sfx('click');renderPane();return}}
  BUILD.pick=null;renderPane();
}
function buildClick(x,y){
  const t=ghostType();
  if(!t){const f=furnAt(x,y);BUILD.pick=f?f.id:null;renderPane();return}
  const g=snapFoot(t,{x,y});BUILD.hx=x;BUILD.hy=y;
  if(BUILD.sel){
    const F=FURN[t];if(S.money<F.cost){toast(`Falta dinheiro: ${F.n} custa ${fmt(F.cost)}.`);return}
    const r=canPlace(t,g.x,g.y);if(!r.ok){toast(r.why);sfx('bad');return}
    S.money-=F.cost;const f=newFurn(t,g.x,g.y);relayout();
    floaters.push({x:g.x+F.w*CELL/2,y:g.y+F.h*CELL/2,txt:'-'+fmt(F.cost),col:'#e5484d',life:1,small:1});
    sfx('pop');S.stats.built=(S.stats.built||0)+1;
    if(S.money<F.cost)BUILD.sel=null;
    BUILD.pick=f.id;header();renderPane();refresh();
  }else{
    const f=furnById(BUILD.move);if(!f){buildReset();return}
    const r=canPlace(f.t,g.x,g.y,f.id);if(!r.ok){toast(r.why);sfx('bad');return}
    f.x=g.x;f.y=g.y;relayout();BUILD.move=null;BUILD.pick=f.id;sfx('pop');renderPane();
  }
}
function sellFurn(id){
  const f=furnById(id);if(!f)return;const why=sellBlock(f);if(why){toast(why);sfx('bad');return}
  const back=Math.floor(FURN[f.t].cost/2);S.money+=back;S.furn=S.furn.filter(x=>x!==f);relayout();
  floaters.push({x:f.x+1,y:f.y+.5,txt:'+'+fmt(back),col:'#2fb67c',life:1,small:1});
  BUILD.pick=null;sfx('coin');ui();
}
function buildHTML(){
  const g=ghostType();if(g)return`<div class="tk bpick"><b>${BUILD.sel?'Colocando':'Movendo'}: ${FURN[g].n}</b><small class="m" style="color:inherit">Toque ou clique no chão. Verde = cabe.</small><div class="row"><button class="btn sm" data-bcancel>Cancelar</button></div></div>`;
  let h='<p class="m">Escolha um móvel e clique no chão para colocar. Clique num móvel já colocado para mover ou vender (devolve 50%). <b>Esc</b> ou botão direito cancela.</p>';
  const f=BUILD.pick!=null&&furnById(BUILD.pick);
  if(f){const F=FURN[f.t],why=sellBlock(f),w=f.t==='desk'&&S.workers.find(w=>w.slot===f.id);
    h+=`<div class="tk bpick"><b>${F.n}</b>${w?` <small>de ${esc(w.name)}</small>`:''}<div class="row"><button class="btn sm main" data-fmove="${f.id}">${BUILD.move===f.id?'Clique no novo lugar…':'Mover'}</button><button class="btn sm" data-fsell="${f.id}" ${why?`title="${why}"`:''}>Vender · +${fmt(Math.floor(F.cost/2))}</button></div>${why?`<small class="m">${why}</small>`:''}</div>`}
  const cnt=t=>furnOf(t).length;
  h+=`<h3>Móveis <small class="mor">estoque ${stockTotal()}/${capacity()} · ânimo +${Math.round(morale()*100)}%</small></h3>`;
  h+=FURN_ORDER.map(k=>{const F=FURN[k];return`<div class="rs bcat${BUILD.sel===k?' on':''}"><div><b>${F.n}</b> <small class="cnt">×${cnt(k)}</small><br><small>${F.d}</small></div><button class="btn sm${BUILD.sel===k?' main':''}" data-place="${k}" ${S.money<F.cost?'disabled':''}>${BUILD.sel===k?'Colocando…':fmt(F.cost)}</button></div>`}).join('');
  return h;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!S)return;const d=b.dataset;
  if(d.place){BUILD.move=null;BUILD.sel=BUILD.sel===d.place?null:d.place;sfx('click');renderPane()}
  else if(d.fmove){BUILD.sel=null;BUILD.move=BUILD.move===+d.fmove?null:+d.fmove;sfx('click');renderPane()}
  else if(d.fsell)sellFurn(+d.fsell);
  else if('bcancel' in d){buildReset();renderPane()}
});
cv.addEventListener('pointermove',e=>{if(!BUILD.on||!S)return;const r=cv.getBoundingClientRect(),q=toIso(e.clientX-r.left,e.clientY-r.top),p=isoToWorld(q.X,q.Y,0);BUILD.hx=p.x;BUILD.hy=p.y});
cv.addEventListener('contextmenu',e=>{if(!BUILD.on)return;e.preventDefault();if(ghostType()){buildReset();renderPane()}else{closeDrawer()}});
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!BUILD.on||$('menu').classList.contains('show'))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(ghostType()||BUILD.pick!=null){buildReset();BUILD.pick=null;renderPane()}else closeDrawer();
},true);

/* desenho: grade, seleção e fantasma do móvel */
function drawBuildGrid(){
  const open=ZONES[S.zone].x1;ctx.strokeStyle='rgba(40,60,90,.14)';ctx.lineWidth=.02;ctx.beginPath();
  for(let x=0;x<=open+1e-6;x+=CELL){const[a,b]=P(x,0),[c,d]=P(x,UH);ctx.moveTo(a,b);ctx.lineTo(c,d)}
  for(let y=0;y<=UH+1e-6;y+=CELL){const[a,b]=P(0,y),[c,d]=P(open,y);ctx.moveTo(a,b);ctx.lineTo(c,d)}
  ctx.stroke();
  floorQ(DOOR.x0,DOOR.y0,DOOR.x1-DOOR.x0,DOOR.y1-DOOR.y0,'rgba(229,72,77,.12)');
}
function footQ(x,y,w,h,fill,stroke){const pts=[P(x,y),P(x+w,y),P(x+w,y+h),P(x,y+h)];ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.05;ctx.stroke()}}
function drawFurnAt(f,t){
  if(f.t==='desk')drawDeskAt(deskCenter(f),null,t);else if(f.t==='shelf')drawShelf(f,[]);else if(f.t==='copa')drawCopa(f,t);
  else if(f.t==='vending')drawVending(f);else if(f.t==='sofa')drawSofa(f);else if(f.t==='aquario')drawAquarium(f,t);else if(f.t==='planta')plantAt(f.x+.5,f.y+.55,.9);
}
function drawBuild(t){
  const pk=BUILD.pick!=null&&BUILD.move!==BUILD.pick&&furnById(BUILD.pick);
  if(pk){const F=FURN[pk.t];ctx.setLineDash([.15,.1]);footQ(pk.x,pk.y,F.w*CELL,F.h*CELL,'rgba(242,98,42,.12)','#f2622a');ctx.setLineDash([])}
  const ty=ghostType();if(!ty||BUILD.hx==null)return;
  const F=FURN[ty],g=snapFoot(ty,{x:BUILD.hx,y:BUILD.hy});
  const r=canPlace(ty,g.x,g.y,BUILD.move??undefined),ok=r.ok&&(BUILD.move!=null||S.money>=F.cost);
  footQ(g.x,g.y,F.w*CELL,F.h*CELL,ok?'rgba(47,182,124,.3)':'rgba(229,72,77,.3)',ok?'#2fb67c':'#e5484d');
  ctx.globalAlpha=.6;drawFurnAt({t:ty,x:g.x,y:g.y,id:-1},t);ctx.globalAlpha=1;
  if(!ok){const[a,b]=P(g.x+F.w*CELL/2,g.y+F.h*CELL/2,2.2),m=r.ok?'Falta dinheiro':r.why;const tw=m.length*.105;R(a-tw/2-.12,b-.2,tw+.24,.32,.1,'#1f2433e6');txt(m,a,b+.04,.2,'#fff','center',700)}
}
