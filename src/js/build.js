/* ---------- modo Construir: comprar, mover e vender móveis ---------- */
const BUILD={on:false,sel:null,move:null,pick:null,hx:null,hy:null,rot:0};
const FURN_ORDER=['desk','shelf','copa','planta','vending','sofa','aquario'];
function snapFoot(t,p,r=BUILD.rot){const Z=fSize(t,r);return{x:Math.round((p.x-Z.w/2)/CELL)*CELL,y:Math.round((p.y-Z.h/2)/CELL)*CELL}}
function furnAt(x,y){for(let i=S.furn.length-1;i>=0;i--){const f=S.furn[i],Z=fSize(f.t,fRot(f));if(x>=f.x&&x<=f.x+Z.w&&y>=f.y&&y<=f.y+Z.h)return f}return null}
function ghostType(){return BUILD.sel||(BUILD.move!=null?furnById(BUILD.move)?.t:null)}
function buildReset(){BUILD.sel=null;BUILD.move=null;BUILD.hx=null;BUILD.hy=null;BUILD.rot=0}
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
    const F=FURN[t],cost=priceOf(t);if(S.money<cost){toast(`Falta dinheiro: ${F.n} custa ${fmt(cost)}.`,1);return}
    const r=canPlace(t,g.x,g.y,undefined,BUILD.rot);if(!r.ok){toast(r.why,1);sfx('bad');return}
    S.money-=cost;if(S.kit&&S.kit[t]>0)S.kit[t]--;const f=newFurn(t,g.x,g.y,BUILD.rot);if(!cost)f.free=1;relayout();
    {const c=fCenter(f);floaters.push({x:c.x,y:c.y,txt:cost?'-'+fmt(cost):'Grátis',col:cost?'#e5484d':'#2fb67c',life:1,small:1})}
    if(S.setup){setupCheck();if(!S.setup){BUILD.sel=null;ui();closeDrawer();return}if(!(S.kit[t]>0))BUILD.sel=nextKit()}
    sfx('pop');S.stats.built=(S.stats.built||0)+1;
    if(BUILD.sel&&S.money<priceOf(BUILD.sel))BUILD.sel=null;
    BUILD.pick=f.id;header();renderPane();refresh();
  }else{
    const f=furnById(BUILD.move);if(!f){buildReset();return}
    const r=canPlace(f.t,g.x,g.y,f.id,BUILD.rot);if(!r.ok){toast(r.why,1);sfx('bad');return}
    f.x=g.x;f.y=g.y;f.r=BUILD.rot;relayout();BUILD.move=null;BUILD.pick=f.id;sfx('pop');renderPane();
  }
}
function sellFurn(id){
  const f=furnById(id);if(!f)return;const why=sellBlock(f);if(why){toast(why,1);sfx('bad');return}
  const back=f.free?0:Math.floor(FURN[f.t].cost/2);S.money+=back;S.furn=S.furn.filter(x=>x!==f);relayout();
  floaters.push({x:f.x+1,y:f.y+.5,txt:'+'+fmt(back),col:'#2fb67c',life:1,small:1});
  BUILD.pick=null;sfx('coin');ui();
}
function buildHTML(){
  const g=ghostType();const setup=S.setup?`<div class="tk setup"><b>Monte sua oficina</b><small class="m" style="color:inherit">Coloque onde quiser: o primeiro de cada é grátis. Quando estiver tudo no lugar, o primeiro funcionário chega.</small><ul>${KIT_NEED.map(t=>`<li class="${hasFurn(t)?'ok':''}">${hasFurn(t)?'✓':'○'} ${FURN[t].n}</li>`).join('')}</ul></div>`:'';
  if(g)return setup+`<div class="tk bpick"><b>${BUILD.sel?'Colocando':'Movendo'}: ${FURN[g].n}</b><small class="m" style="color:inherit">Toque ou clique no chão. Verde = cabe.</small><div class="row"><button class="btn sm main" data-brot>Girar (R)</button><button class="btn sm" data-bcancel>Cancelar</button></div></div>`;
  let h=setup+'<p class="m">Escolha um móvel e toque no chão para colocar. Toque num móvel já colocado para mover ou vender (devolve 50%).<span class="kb"> <b>Esc</b> ou botão direito cancela.</span></p>';
  const f=BUILD.pick!=null&&furnById(BUILD.pick);
  if(f){const F=FURN[f.t],why=sellBlock(f),w=f.t==='desk'&&S.workers.find(w=>w.slot===f.id);
    h+=`<div class="tk bpick"><b>${F.n}</b>${w?` <small>de ${esc(w.name)}</small>`:''}<div class="row"><button class="btn sm main" data-fmove="${f.id}">${BUILD.move===f.id?'Clique no novo lugar…':'Mover'}</button><button class="btn sm" data-frot="${f.id}">Girar</button><button class="btn sm" data-fsell="${f.id}" ${why?`title="${why}"`:''}>Vender · +${fmt(Math.floor(F.cost/2))}</button></div>${why?`<small class="m">${why}</small>`:''}</div>`}
  const cnt=t=>furnOf(t).length;
  {const nd=nDocks();
    h+=`<h3>Área externa</h3>`
     +`<div class="rs"><div><b>Docas de carga</b> <small class="cnt">${nd}/${DOCKX.length}</small><br><small>${nd<DOCKX.length?`A próxima doca abre junto quando você expandir para ${ZONES[nd].n}.`:'Uma doca na frente de cada área: todas abertas.'}</small></div></div>`
     +`<div class="rs"><div><b>Depósito do outro lado da rua</b><br><small>Galpão de estoque com empilhadeira: +${ANNEX_CAP} de espaço no estoque.</small></div>${S.annex?'<small class="ok">Comprado</small>':`<button class="btn sm" data-bannex ${S.money<ANNEX_COST?'disabled':''}>${fmt(ANNEX_COST)}</button>`}</div>`}
  h+=`<h3>Móveis <small class="mor">estoque ${stockTotal()}/${capacity()} · ânimo +${Math.round(morale()*100)}%</small></h3>`;
  h+=FURN_ORDER.map(k=>{const F=FURN[k];return`<div class="rs bcat${BUILD.sel===k?' on':''}"><div><b>${F.n}</b> <small class="cnt">×${cnt(k)}</small><br><small>${F.d}</small></div><button class="btn sm${BUILD.sel===k||(S.setup&&S.kit[k]>0)?' main':''}" data-place="${k}" ${S.money<priceOf(k)?'disabled':''}>${BUILD.sel===k?'Colocando…':priceOf(k)?fmt(priceOf(k)):'Grátis'}</button></div>`}).join('');
  return h;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!S)return;const d=b.dataset;
  if(d.place){BUILD.move=null;BUILD.rot=0;BUILD.sel=BUILD.sel===d.place?null:d.place;sfx('click');renderPane()}
  else if('brot' in d){rotateGhost()}
  else if(d.frot){rotateFurn(+d.frot)}
  else if(d.fmove){BUILD.sel=null;BUILD.move=BUILD.move===+d.fmove?null:+d.fmove;BUILD.rot=BUILD.move!=null?fRot(furnById(BUILD.move)):0;sfx('click');renderPane()}
  else if(d.fsell)sellFurn(+d.fsell);
  else if('bcancel' in d){buildReset();renderPane()}
  else if('bannex' in d){if(S.annex||S.money<ANNEX_COST)return;S.money-=ANNEX_COST;S.annex=true;sfx('ach');toast(`Depósito comprado: +${ANNEX_CAP} de estoque. Ele fica do outro lado da rua (role a tela para baixo).`);ui()}
});
cv.addEventListener('pointermove',e=>{if(!BUILD.on||!S)return;const r=cv.getBoundingClientRect(),q=toIso(e.clientX-r.left,e.clientY-r.top),p=isoToWorld(q.X,q.Y,0);BUILD.hx=p.x;BUILD.hy=p.y});
cv.addEventListener('contextmenu',e=>{if(!BUILD.on)return;e.preventDefault();if(ghostType()){buildReset();renderPane()}else{closeDrawer()}});
window.addEventListener('keydown',e=>{
  if((e.key==='r'||e.key==='R')&&BUILD.on&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)){if(ghostType())rotateGhost();else if(BUILD.pick!=null)rotateFurn(BUILD.pick);return}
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
function drawFurnAt(f,t,virt){
  if(!virt&&fRot(f))return withRot(f,v=>drawFurnAt(v,t,true));
  if(f.t==='desk')drawDeskAt(deskCenter0(f),null,t);else if(f.t==='shelf')drawShelf(f,[]);else if(f.t==='copa')drawCopa(f,t);
  else if(f.t==='vending')drawVending(f);else if(f.t==='sofa')drawSofa(f);else if(f.t==='aquario')drawAquarium(f,t);else if(f.t==='planta')plantAt(f.x+.5,f.y+.55,.9);
}
function drawBuild(t){
  const pk=BUILD.pick!=null&&BUILD.move!==BUILD.pick&&furnById(BUILD.pick);
  if(pk){const Z=fSize(pk.t,fRot(pk));ctx.setLineDash([.15,.1]);footQ(pk.x,pk.y,Z.w,Z.h,'rgba(242,98,42,.12)','#f2622a');ctx.setLineDash([])}
  const ty=ghostType();if(!ty||BUILD.hx==null)return;
  const Z=fSize(ty,BUILD.rot),g=snapFoot(ty,{x:BUILD.hx,y:BUILD.hy});
  const r=canPlace(ty,g.x,g.y,BUILD.move??undefined,BUILD.rot),ok=r.ok&&(BUILD.move!=null||S.money>=priceOf(ty));
  footQ(g.x,g.y,Z.w,Z.h,ok?'rgba(47,182,124,.3)':'rgba(229,72,77,.3)',ok?'#2fb67c':'#e5484d');
  ctx.globalAlpha=.6;drawFurnAt({t:ty,x:g.x,y:g.y,r:BUILD.rot,id:-1},t);ctx.globalAlpha=1;
  if(!ok){const[a,b]=P(g.x+Z.w/2,g.y+Z.h/2,2.2),m=r.ok?'Falta dinheiro':r.why;const tw=m.length*.105;R(a-tw/2-.12,b-.2,tw+.24,.32,.1,'#1f2433e6');txt(m,a,b+.04,.2,'#fff','center',700)}
}

function priceOf(t){return S.kit&&S.kit[t]>0?0:FURN[t].cost}
function nextKit(){return KIT_NEED.find(t=>!hasFurn(t))||null}
function rotateGhost(){BUILD.rot=(BUILD.rot+1)%4;sfx('click')}
function rotateFurn(id){
  const f=furnById(id);if(!f)return;const c=fCenter(f),r=(fRot(f)+1)%4,Z=fSize(f.t,r);
  const x=Math.round((c.x-Z.w/2)/CELL)*CELL,y=Math.round((c.y-Z.h/2)/CELL)*CELL,ok=canPlace(f.t,x,y,f.id,r);
  if(!ok.ok){toast('Não dá para girar aqui: '+ok.why.toLowerCase(),1);sfx('bad');return}
  f.x=x;f.y=y;f.r=r;relayout();sfx('pop');renderPane();
}

/* depósito do outro lado da rua: terreno à venda ou galpão de estoque com empilhadeira */
const AX={x0:2,x1:15.4,y0:UH+10.6,y1:UH+15.6};
/* empilhadeira: pega uma caixa por vez na porta do depósito e leva até uma prateleira */
const FORK={x:ANX_DOOR-.4,y:UH+11.8,rot:Math.PI,lift:.05,want:.05,ph:'idle',path:null,ps:0,carry:false,wait:0,spin:0,lvl:.12};
/* rota suave (quinas arredondadas) entre pontos */
function forkGo(pts){FORK.path=roundPath([{x:FORK.x,y:FORK.y},...pts],.55);FORK.pl=pathLen(FORK.path);FORK.ps=0}
function stepFork(dt){
  const{x0,y0}=AX,F=FORK,aisles=[y0+1.8,y0+3.4],doorP={x:ANX_DOOR,y:y0+1.45};
  // garfos: sobem/descem suavemente até a altura pedida
  F.lift+=(F.want-F.lift)*Math.min(1,dt*2.2);const liftOk=Math.abs(F.want-F.lift)<.02;
  if(F.path){const sp=1.5*dt;F.ps=Math.min(F.pl,F.ps+sp);const p=ptAt(F.path,F.ps),q=ptAt(F.path,Math.min(F.pl,F.ps+.25));
    const mv=Math.hypot(p.x-F.x,p.y-F.y);F.spin+=mv/.17*(F.rev?-1:1);F.x=p.x;F.y=p.y;
    if(Math.hypot(q.x-p.x,q.y-p.y)>.01){let want=Math.atan2(q.x-p.x,q.y-p.y);if(F.rev)want+=Math.PI;let d=want-F.rot;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;F.rot+=d*Math.min(1,dt*6)}
    if(F.ps>=F.pl-.001){F.path=null;F.rev=false}return}
  if(F.wait>0){F.wait-=dt;return}
  switch(F.ph){
    case'idle':if(ANXPILE>0){F.ph='toPile';F.want=.05;forkGo([{x:ANX_DOOR,y:aisles[0]},doorP])}break;
    case'toPile':// garfos no chão, encaixa no palete e levanta um pouco
      F.ph='pick';F.want=.02;F.wait=.4;break;
    case'pick':if(!liftOk)break;if(ANXPILE>0){ANXPILE--;F.carry=true}F.want=.22;F.ph='lifted';F.wait=.35;break;
    case'lifted':if(!liftOk)break;F.ph='backout';F.rev=true;forkGo([{x:ANX_DOOR,y:y0+2.6}]);break;
    case'backout':{const row=Math.floor(Math.random()*2),ay=aisles[row],side=Math.random()<.5?-1:1,slot=[0,1,2,4,5][Math.floor(Math.random()*5)],sx=x0+.7+slot*2.1+.92;
      F.lvl=Math.random()<.5?.15:.75;F.face=side;F.ph='toShelf';forkGo([{x:ANX_DOOR,y:ay},{x:sx,y:ay}]);break}
    case'toShelf':{// vira devagar para a prateleira
      const goal=F.face<0?Math.PI:0;let d=goal-F.rot;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;F.rot+=d*Math.min(1,dt*3);F.spin+=Math.sign(d)*dt*2;
      if(Math.abs(d)<.03){F.rot=goal;F.want=F.lvl+.1;F.ph='raise'}break}
    case'raise':if(!liftOk)break;F.ph='place';F.want=F.lvl;F.wait=.3;break;
    case'place':if(!liftOk)break;F.carry=false;F.ph='lower';F.want=.05;F.wait=.25;break;
    case'lower':if(!liftOk)break;F.ph='back';forkGo([{x:F.x+(F.x>ANX_DOOR?-.3:.3),y:F.y},{x:ANX_DOOR,y:F.y},{x:ANX_DOOR,y:y0+2.6}]);break;
    case'back':F.ph='idle';break;
  }
}
let FORK3=null;
function drawFork(t){
  const F=FORK;if(!(G3.ok&&G3.makeForklift))return;
  if(!FORK3)FORK3=G3.makeForklift(FORK_OP);
  FORK3.car.position.y=F.lift;FORK3.load.visible=F.carry;for(const w of FORK3.wheels)w.rotation.x=F.spin;
  if(FORK3.op){setMode(FORK3.op,'Sit',1);animatePerson(FORK3.op,FRAME_DT)}
  shadowQ(F.x-.45,F.y-.5,.9,1,.25);g3Draw(FORK3.o,F.x,F.y,0,1.3,1.7,F.rot);
}
/* operador da empilhadeira: igual aos funcionários, mas de capacete */
const FORK_OP={id:'fork-op',name:'Operador',fem:false,hs:'curto',skin:'#c98d68',hair:'#2b1d16',vest:true,helmet:true};

function drawAnnex(t){
  const{x0,x1,y0,y1}=AX;
  floorQ(x0-1,y0-.9,x1-x0+2,y1-y0+1.8,'#9c9a94');for(let x=x0-1;x<x1+1;x+=1.6)floorQ(x,y0-.9,.03,y1-y0+1.8,'#8d8b85');
  if(!S.annex){
    for(let x=x0;x<=x1;x+=1.4){box(x-.04,y0-.04,0,.08,.08,.7,'#7a828d')}floorQ(x0,y0,x1-x0,.04,'#7a828d');
    const[a,b]=P((x0+x1)/2,y0+.2,1.3);R(a-1.5,b-.42,3,.62,.12,'#fffdf7');txt('À VENDA',a,b-.14,.24,'#c85d1e','center',900);txt(`Depósito · ${fmt(ANNEX_COST)} no Construir`,a,b+.1,.15,'#1f2433','center',700);
    return}
  floorQ(x0,y0,x1-x0,y1-y0,'#b9b7b0');for(let x=x0+2;x<x1;x+=2)floorQ(x,y0,.03,y1-y0,'#a9a7a0');
  // paredes do fundo baixas (cortadas), para não esconder a rua
  // parede da frente com a porta da doca
  for(const[a,b]of[[x0,ANX_DOOR-.5],[ANX_DOOR+.5,x1]]){box(a,y0-.2,0,b-a,.2,.9,'#5d7a96','#3a3f47');for(let u=a+.1;u<b;u+=.25)faceY(u,y0,0,.05,.9,'#54708c')}
  floorQ(ANX_DOOR-.5,y0-.2,1,.2,'#e2b93b');
  box(x0-.2,y0-.2,0,.2,y1-y0+.2,.9,'#5d7a96','#3a3f47');
  faceText('DEPÓSITO BYTE-MADE',(x0+ANX_DOOR-.5)/2,y0,.55,.3,'#ffffffdd','Y',900);
  // prateleiras finas (como a estante da oficina); caixas conforme o estoque guardado aqui
  const over=Math.max(0,stockTotal()-(capacity()-ANNEX_CAP)),fill=Math.min(1,over/ANNEX_CAP),rows=[y0+.7,y0+2.3,y0+3.9],per=6,slots=rows.length*(per-1)*4;let shown=Math.round(fill*slots),k=0;
  let forkDone=false;const dt0=Math.min(.1,FRAME_DT)*(S.speed?Math.min(2,S.speed):0);stepFork(dt0);
  for(const ry of rows){if(!forkDone&&FORK.y<ry+.3){drawFork(t);forkDone=true}for(let i=0;i<per;i++){if(i===3)continue;/* corredor da porta */const sx=x0+.7+i*2.1;
    for(const dx of[0,1.78])for(const dy of[0,.52])box(sx+dx,ry+dy,0,.07,.07,1.35,'#2f5f9e');
    for(const z of[.12,.72])box(sx,ry,z+.0,1.85,.6,.05,'#e8742c');
    for(const z of[.17,.77])for(const bx of[.12,.95])if(k++<shown){box(sx+bx,ry+.1,z,.72,.42,.38,'#b89466','#c9a879')}}}
  // caixas que o caminhão deixou na porta, esperando a empilhadeira
  for(let i=0;i<Math.min(ANXPILE,6);i++)box(ANX_DOOR+.15+(i%2)*.38,y0+.25+Math.floor(i/2)*0,.0+Math.floor(i/2)*.3,.34,.34,.28,'#b89466','#c9a879');
  if(!forkDone)drawFork(t);
}
