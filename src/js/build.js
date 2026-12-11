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
    S.money-=cost;if(S.kit&&S.kit[t]>0)S.kit[t]--;const f=newFurn(t,g.x,g.y,BUILD.rot);if(!cost)f.free=1;relayout();placeFx(f,true);
    {const c=fCenter(f);floaters.push({x:c.x,y:c.y,txt:cost?'-'+fmt(cost):'Grátis',col:cost?'#e5484d':'#2fb67c',life:1,small:1})}
    if(S.setup){setupCheck();if(!S.setup){BUILD.sel=null;ui();closeDrawer();return}if(!(S.kit[t]>0))BUILD.sel=nextKit()}
    sfx('pop');S.stats.built=(S.stats.built||0)+1;
    if(BUILD.sel&&S.money<priceOf(BUILD.sel))BUILD.sel=null;
    BUILD.pick=f.id;header();renderPane();refresh();
  }else{
    const f=furnById(BUILD.move);if(!f){buildReset();return}
    const r=canPlace(f.t,g.x,g.y,f.id,BUILD.rot);if(!r.ok){toast(r.why,1);sfx('bad');return}
    f.x=g.x;f.y=g.y;f.r=BUILD.rot;relayout();placeFx(f,false);BUILD.move=null;BUILD.pick=f.id;sfx('pop');renderPane();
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
  h+=`<h3>Móveis <small class="mor">estoque ${stockTotal()}/${capacity()} · ânimo +${Math.round(morale()*100)}%</small></h3><div class="shopg">`;
  h+=FURN_ORDER.map(k=>{const F=FURN[k],on=BUILD.sel===k,n=cnt(k),cap=k==='desk'?DESK_CAP[S.zone]:0,full=cap&&n>=cap;return`<div class="shop${on?' on':''}"><div class="pic">${artImg('f:'+k)}${cap?`<span class="cnt${full?' full':''}">${n}/${cap}</span>`:n?`<span class="cnt">×${n}</span>`:''}</div><b>${F.n}</b><small>${F.d}${full&&ZONES[S.zone+1]?` <em class="capm">Para mais bancadas, expanda para o ${ZONES[S.zone+1].n}.</em>`:''}</small><button class="btn sm${on||(S.setup&&S.kit[k]>0)?' main':''}" data-place="${k}" ${S.money<priceOf(k)||full?'disabled':''}>${full?'Limite da área':on?'Colocando…':priceOf(k)?fmt(priceOf(k)):'Grátis'}</button></div>`}).join('')+'</div>';
  {let x='';const nd=nDocks();
    x+=`<h3>Área externa</h3>`
     +artRow('x:dock',`<b>Docas de carga</b> <small class="cnt">${nd}/${DOCKX.length}</small><small class="d">${nd<DOCKX.length?`A próxima doca abre junto quando você expandir para ${ZONES[nd].n}.`:'Uma doca na frente de cada área: todas abertas.'}</small>`)
     +(S.annex?artRow('x:rack',`<b>Prateleiras do depósito</b> <small class="cnt">${S.anxRacks||0}/${ANX_RACKS}</small><small class="d">Cada uma guarda +${ANX_RACK_CAP} no depósito do outro lado da rua. A empilhadeira leva as caixas até elas.</small>`,(S.anxRacks||0)>=ANX_RACKS?'<small class="ok">Cheio</small>':`<button class="btn sm main" data-brack ${S.money<ANX_RACK_COST||ANXB?'disabled':''}>${fmt(ANX_RACK_COST)}</button>`)
       :artRow('x:annex',`<b>Depósito do outro lado da rua</b><small class="d">Galpão vazio com empilhadeira e pátio para o caminhão. Depois de pronto, compre prateleiras para guardar até +${ANNEX_CAP}.</small>`,`<button class="btn sm main" data-bannex ${S.money<ANNEX_COST?'disabled':''}>${fmt(ANNEX_COST)}</button>`));h+=x}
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
  else if('bannex' in d){if(S.annex||S.money<ANNEX_COST)return;S.money-=ANNEX_COST;S.annex=true;S.anxRacks=0;S.anxBox=[];ANXPILE=0;
    ANXB={t0:null};ANXFX.length=0;sfx('coin');closeDrawer();camGlide((AX.x0+AX.x1)/2,(AX.y0+AX.y1)/2+.4,isMob()?1.45:.95);ui()}
  else if('brack' in d){if(!S.annex||ANXB||S.money<ANX_RACK_COST||(S.anxRacks||0)>=ANX_RACKS)return;S.money-=ANX_RACK_COST;const i=S.anxRacks=(S.anxRacks||0)+1;
    ANXR[i-1]=null;sfx('pop');sfx('thud');toast(`Prateleira ${i} de ${ANX_RACKS} no depósito: +${ANX_RACK_CAP} de estoque.`);ui()}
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
  f.x=x;f.y=y;f.r=r;relayout();placeFx(f,false);sfx('pop');renderPane();
}

/* depósito do outro lado da rua: terreno à venda ou galpão de estoque com empilhadeira */
const AX={x0:2,x1:15.4,y0:ANX_Y0,y1:ANX_Y0+5};
/* empilhadeira: pega uma caixa por vez na porta do depósito e leva até uma prateleira */
const FORK={x:ANX_DOOR-.4,y:ANX_Y0+1.2,rot:Math.PI,lift:.05,want:.05,ph:'idle',path:null,ps:0,carry:false,wait:0,spin:0,lvl:.12};
/* caixas do depósito: só existe na prateleira a caixa que a empilhadeira guardou (S.anxBox = posições, na ordem em
   que foram guardadas). Cada caixa vale ANX_BOX peças; anxTarget() diz quantas deveriam estar lá agora, que é o
   estoque que passa do que cabe na oficina. O caminhão da casa traz só as que faltam; se sobrar, a empilhadeira devolve. */
const ANX_BOX=ANX_RACK_CAP/4;
function anxTarget(){const n=Math.min(ANX_RACKS,S.anxRacks||0);if(!S.annex||!n)return 0;return Math.min(n*4,Math.ceil(Math.max(0,stockTotal()-(capacity()-annexCap()))/ANX_BOX))}
function anxBoxes(){if(!S.anxBox){S.anxBox=[];for(let s=0,t=anxTarget();s<t;s++)S.anxBox.push(s)}return S.anxBox}// save antigo: já começa guardado
/* posição s: prateleira i (fileira r, coluna j), andar lv (0 embaixo) e lado ps */
function anxSlot(s){const i=Math.floor(s/4),lv=Math.floor(s%4/2),ps=s%2,r=Math.floor(i/5),SL=[0,1,2,4,5],sx=AX.x0+.7+SL[i%5]*2.1;
  return{i,r,lv,ps,z:[.17,.77][lv],cx:sx+[.12,.95][ps]+.36}}
const anxAisle=r=>r===0?[0,-1]:r===2?[1,1]:(Math.random()<.5?[0,1]:[1,-1]);// [corredor, lado] para chegar à fileira r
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
    case'idle':{if(ANXB||!S.annex)break;const B=anxBoxes(),n=Math.min(ANX_RACKS,S.anxRacks||0);
      if(ANXPILE>0&&B.length<n*4){F.job='put';F.ph='toPile';F.want=.05;forkGo([{x:ANX_DOOR,y:aisles[0]},doorP])}
      else if(B.length>anxTarget()+1){// estoque baixou: busca a última caixa guardada e leva até a porta
        const s=B[B.length-1],p=anxSlot(s),[row,side]=anxAisle(p.r);F.job='get';F.slot=s;F.lvl=p.z-.02;F.face=side;F.ph='toShelf';forkGo([{x:ANX_DOOR,y:aisles[row]},{x:p.cx,y:aisles[row]}])}
      break}
    case'toPile':// garfos no chão, encaixa no palete e levanta um pouco
      F.ph='pick';F.want=.02;F.wait=.4;break;
    case'pick':if(!liftOk)break;if(ANXPILE>0){ANXPILE--;F.carry=true}F.want=.22;F.ph='lifted';F.wait=.35;break;
    case'lifted':if(!liftOk)break;F.ph='backout';F.rev=true;forkGo([{x:ANX_DOOR,y:y0+2.6}]);break;
    case'backout':{// leva a caixa a uma posição vazia de uma prateleira comprada
      const B=new Set(anxBoxes()),n=Math.min(ANX_RACKS,S.anxRacks||0),free=[];for(let s=0;s<n*4;s++)if(!B.has(s))free.push(s);
      if(!free.length){F.carry=false;ANXPILE++;F.job=null;F.ph='back';forkGo([{x:ANX_DOOR,y:y0+2.6}]);break}
      const s=pick(free),p=anxSlot(s),[row,side]=anxAisle(p.r);F.slot=s;F.lvl=p.z-.02;F.face=side;F.ph='toShelf';forkGo([{x:ANX_DOOR,y:aisles[row]},{x:p.cx,y:aisles[row]}]);break}
    case'toShelf':{// vira devagar para a prateleira
      const goal=F.face<0?Math.PI:0;let d=goal-F.rot;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;F.rot+=d*Math.min(1,dt*3);F.spin+=Math.sign(d)*dt*2;
      if(Math.abs(d)<.03){F.rot=goal;F.want=F.job==='get'?F.lvl-.06:F.lvl+.1;F.ph='raise'}break}
    case'raise':if(!liftOk)break;if(F.job==='get'){F.ph='grab';F.want=F.lvl+.06;F.wait=.15}else{F.ph='place';F.want=F.lvl;F.wait=.3}break;
    case'grab':{if(!liftOk)break;const B=anxBoxes(),k=B.indexOf(F.slot);if(k>=0)B.splice(k,1);F.carry=true;F.ph='lower';F.want=.22;F.wait=.25;break}
    case'place':{if(!liftOk)break;F.carry=false;const B=anxBoxes();if(!B.includes(F.slot))B.push(F.slot);F.ph='lower';F.want=.05;F.wait=.25;break}
    case'lower':if(!liftOk)break;{const away={x:F.x+(F.x>ANX_DOOR?-.3:.3),y:F.y};
      if(F.job==='get'){F.ph='toDoor';forkGo([away,{x:ANX_DOOR,y:F.y},doorP])}else{F.ph='back';forkGo([away,{x:ANX_DOOR,y:F.y},{x:ANX_DOOR,y:y0+2.6}])}}break;
    case'toDoor':F.ph='drop';F.want=.02;F.wait=.3;break;
    case'drop':if(!liftOk)break;F.carry=false;anxPuff(ANX_DOOR,y0+.6,0,0);F.ph='back';F.rev=true;forkGo([{x:ANX_DOOR,y:y0+2.6}]);break;// a caixa volta para a oficina
    case'back':F.ph='idle';F.job=null;break;
  }
}
let FORK3=null;
function drawFork(t){
  const F=FORK;if(!(G3.ok&&G3.makeForklift))return;
  if(!FORK3)FORK3=G3.makeForklift(FORK_OP);
  FORK3.car.position.y=F.lift;FORK3.load.visible=F.carry;for(const w of FORK3.wheels)w.rotation.x=F.spin;
  if(FORK3.op){setMode(FORK3.op,'Sit',1);animatePerson(FORK3.op,FRAME_DT)}
  forkShadow(F);g3Draw(FORK3.o,F.x,F.y,0,1.3,1.7,F.rot);
}
/* sombra de contato da empilhadeira: acompanha o giro (mesmo eixo do modelo 3D: frente = (sen rot, cos rot)),
   borda suave em camadas, mancha escura embaixo de cada roda e sombra leve do garfo quando está carregando */
function forkShadow(F){const c=Math.cos(F.rot),s=Math.sin(F.rot),W=(lx,lz)=>P(F.x+lx*c+lz*s,F.y-lx*s+lz*c,0);
  const quad=(x0,x1,z0,z1,k,col)=>{const mx=(x0+x1)/2,mz=(z0+z1)/2,hx=(x1-x0)/2*k,hz=(z1-z0)/2*k;poly([W(mx-hx,mz-hz),W(mx+hx,mz-hz),W(mx+hx,mz+hz),W(mx-hx,mz+hz)],col)};
  for(const[k,a]of[[1.22,.05],[1.1,.07],[1,.12]])quad(-.38,.38,-.62,.56,k,`rgba(30,24,18,${a})`);
  quad(-.3,.3,.58,.72+(F.carry?.45:.3),1,`rgba(30,24,18,${F.carry?.1:.06})`);
  for(const[lx,lz,r]of[[-.36,.3,.17],[.36,.3,.17],[-.36,-.38,.14],[.36,-.38,.14]]){const[a,b]=W(lx,lz);E(a,b,r*.95,r*.5,'rgba(20,16,12,.32)')}}
/* operador da empilhadeira: igual aos funcionários, mas de capacete */
const FORK_OP={id:'fork-op',name:'Operador',fem:false,hs:'curto',skin:'#c98d68',hair:'#2b1d16',vest:true,helmet:true};

/* ================= depósito do outro lado da rua =================
   Espelho do galpão da oficina: paredes altas do lado da rua (com a porta da doca) e na esquerda,
   muretas azuis na frente e na direita, piso de placas, colunas de aço e janelas com o céu refletido.
   Antes da compra é um terreno demarcado com placa de VENDE-SE.
   A obra (ANXB) leva ~4,5 s de tempo real, em cenas curtas que se sobrepõem (BT = início de cada uma, em s):
   a placa afunda, a planta azul é traçada, o piso brota em onda, as colunas caem do céu, as paredes sobem,
   janelas/porta/letreiro aparecem e o prédio dá um pulo de mola com onda no chão e confete. */
const DW=2.1,DOOR_H=1.55;
const BT={sign:0,print:.18,floor:.62,cols:1.1,walls:1.82,front:2.3,trim:2.55,door:2.62,logo:2.8,boom:3.6,end:4.45};
let ANXB=null,ZK=1;const ANXFX=[],ANXR=[];
const clamp01=u=>Math.max(0,Math.min(1,u));
const easeBack=u=>{const c=2.2;u=clamp01(u);return 1+(c+1)*(u-1)**3+c*(u-1)**2};
const easeOut=u=>1-(1-clamp01(u))**3;
/* peças do prédio, com a hora em que cada uma entra */
const DEP=(()=>{const{x0,x1,y0,y1}=AX,D=ANX_DOOR,cols=[],bays=[],wins=[],tiles=[],front=[];
  [x0,x0+2.5,x0+5.1,D-.85,D+.65,x1-2.7,x1-.2].forEach(x=>cols.push({x,y:y0,w:.2,d:.14}));
  [y0+2.4,y1-.2].forEach(y=>cols.push({x:x0,y,w:.14,d:.2}));
  cols.forEach((c,i)=>c.ti=BT.cols+i*.085);
  [[y0+2.5,y1],[y0,y0+2.5]].forEach(([a,b])=>bays.push({p:'X',a,b}));
  [[x0,x0+2.6],[x0+2.6,x0+5.2],[x0+5.2,D-.75],[D-.75,D+.75,1],[D+.75,x1-2.6],[x1-2.6,x1]].forEach(([a,b,door])=>bays.push({p:'Y',a,b,door:!!door}));
  bays.forEach((b,i)=>b.ti=BT.walls+i*.07);
  const win=(p,c,bi)=>wins.push({p,c,ti:bays[bi].ti+.3});
  win('X',y0+3.75,0);win('X',y0+1.25,1);win('Y',x0+1.3,2);win('Y',x0+3.9,3);win('Y',(D+.75+x1-2.6)/2,6);win('Y',x1-1.3,7);
  const md=Math.hypot(x1-x0,y1-y0);
  for(let x=x0;x<x1-.01;x+=1.5)for(let y=y0;y<y1-.01;y+=1.5){const f=hsh(x,y);tiles.push({x,y,w:Math.min(1.5,x1-x),d:Math.min(1.5,y1-y),c:f<.33?'#a6a39b':f<.66?'#adaaa2':'#a3a098',ti:BT.floor+.5*Math.hypot(x+.75-D,y+.75-y0)/md})}
  [[x0-.22,x0+3.2],[x0+3.2,x0+6.6],[x0+6.6,x0+10],[x0+10,x1]].forEach(([a,b],i)=>front.push({p:'Y',a,b,ti:BT.front+i*.05}));
  [[y0,y0+2.5],[y0+2.5,y1+.22]].forEach(([a,b],i)=>front.push({p:'X',a,b,ti:BT.front+.2+i*.05}));
  return{cols,bays,wins,tiles,front}})();

/* ---------- partículas ---------- */
function anxPuff(x,y,z,big){const n=big?3:1;for(let i=0;i<n;i++)ANXFX.push({k:'dust',x:x+rnd(-.3,.3),y:y+rnd(-.25,.25),z:z+rnd(0,.2),vx:rnd(-.6,.6),vy:rnd(-.4,.4),vz:rnd(.3,.9),r:rnd(.22,.42)*(big?1.4:1),life:0,max:rnd(.5,.85)*(big?1.25:1)})}
function anxSparks(x,y,z,n){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(1.6,3.6);ANXFX.push({k:'spark',x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:rnd(1.8,3.8),life:0,max:rnd(.35,.6)})}}
function anxChips(x,y,n){for(let i=0;i<n;i++){const a=rnd(0,6.28),s=rnd(.8,1.8);ANXFX.push({k:'chip',x,y,z:.05,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:rnd(1.5,2.6),rot:rnd(0,6),life:0,max:rnd(.5,.8)})}}
function anxStar(x,y,z){ANXFX.push({k:'star',x,y,z,vx:rnd(-.8,.8),vy:rnd(-.5,.5),vz:rnd(1.6,2.4),life:0,max:.8,rot:rnd(0,6)})}
const CONF=['#ff6b4a','#ffd23f','#2fb67c','#4aa8ff','#8d6cd9','#ff8fc8'];
function anxConf(x,y,z){const a=rnd(0,6.28),s=rnd(.5,2.6);ANXFX.push({k:'conf',x,y,z,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vz:rnd(2.5,5.5),rot:rnd(0,6),vr:rnd(-9,9),fl:rnd(0,6),c:pick(CONF),life:0,max:rnd(1.4,2.1)})}
function drawAnxFX(dt){
  for(const p of ANXFX){p.life+=dt;if(p.life<0)continue;if(p.vx!=null){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}
    if(p.k==='spark'||p.k==='chip'){p.vz-=9*dt;if(p.z<0){p.z=0;p.vz*=-.35;p.vx*=.6;p.vy*=.6}}
    else if(p.k==='dust'){p.vx*=.96;p.vy*=.96;p.vz*=.9}
    else if(p.k==='conf'){const dr=Math.exp(-dt*2.2);p.vx*=dr;p.vy*=dr;p.vz=p.vz*dr-3.2*dt;p.rot+=p.vr*dt;p.fl+=dt*11;if(p.z<0){p.z=0;p.vz=0;p.vx=0;p.vy=0}}
    else if(p.k==='star')p.vz-=3*dt;
    else if(p.k==='banner')p.z+=.35*dt}
  for(let i=ANXFX.length-1;i>=0;i--)if(ANXFX[i].life>=ANXFX[i].max)ANXFX.splice(i,1);
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  for(const p of ANXFX){if(p.life<0)continue;const u=p.life/p.max,[a,b]=P(p.x,p.y,p.z||0);ctx.globalAlpha=1;
    if(p.k==='dust'){const r=p.r*(.6+u*1.1);ctx.globalAlpha=Math.min(1,(1-u)*1.6);
      for(const[dx,dy,s]of[[-.55,.12,.8],[.5,.15,.75],[0,-.18,1]]){ctx.beginPath();ctx.arc(a+dx*r,b+dy*r,r*s,0,7);ctx.fillStyle='#ece2cf';ctx.fill();ctx.lineWidth=.035;ctx.strokeStyle='#a8916c';ctx.stroke()}
      for(const[dx,dy,s]of[[-.25,-.3,.35],[.3,-.25,.25]]){ctx.beginPath();ctx.arc(a+dx*r,b+dy*r,r*s,0,7);ctx.fillStyle='#fffaf0';ctx.fill()}}
    else if(p.k==='spark'){const[a2,b2]=P(p.x-p.vx*.07,p.y-p.vy*.07,p.z-p.vz*.07);ctx.globalAlpha=1-u*.6;
      ctx.strokeStyle='#ff9d2e';ctx.lineWidth=.15;ctx.beginPath();ctx.moveTo(a2,b2);ctx.lineTo(a,b);ctx.stroke();
      ctx.strokeStyle='#fff6b8';ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(a2,b2);ctx.lineTo(a,b);ctx.stroke()}
    else if(p.k==='chip'){ctx.save();ctx.globalAlpha=1-u*u;ctx.translate(a,b);ctx.rotate(p.rot+u*8);ctx.fillStyle='#6b6f76';ctx.fillRect(-.06,-.04,.12,.08);ctx.restore()}
    else if(p.k==='star'){const s=.18*(1-u*.4);ctx.save();ctx.globalAlpha=1-u;ctx.translate(a,b);ctx.rotate(p.rot+u*4);ctx.beginPath();
      for(let j=0;j<10;j++){const rr=j%2?s*.45:s,an=j*Math.PI/5-Math.PI/2;ctx.lineTo(Math.cos(an)*rr,Math.sin(an)*rr)}
      ctx.closePath();ctx.fillStyle='#ffd84a';ctx.fill();ctx.lineWidth=.03;ctx.strokeStyle='#c98a12';ctx.stroke();ctx.restore()}
    else if(p.k==='ring'){const r=p.r0+(p.r1-p.r0)*easeOut(u);ctx.globalAlpha=(1-u)*.9;ctx.beginPath();ctx.ellipse(a,b,r,r*.5,0,0,7);
      ctx.lineWidth=.16*(1-u)+.02;ctx.strokeStyle='#ffffff';ctx.stroke()}
    else if(p.k==='glow'){ctx.globalAlpha=1-u;C(a,b,.09*(1-u)+.02,'#bfe6ff')}
    else if(p.k==='conf'){ctx.save();ctx.globalAlpha=u>.8?(1-u)*5:1;ctx.translate(a,b);ctx.rotate(p.rot);ctx.scale(1,Math.abs(Math.cos(p.fl))*.85+.15);ctx.fillStyle=p.c;ctx.fillRect(-.11,-.065,.22,.13);ctx.restore()}
    else if(p.k==='banner'){const s=easeBack(p.life/.3),al=u>.75?(1-u)*4:1,str=p.str||'DEPÓSITO PRONTO!';ctx.globalAlpha=al;
      txt(str,a+.07,b+.1,.8*s,'#1f2433','center',900);txt(str,a,b,.8*s,'#ffd23f','center',900,'#1f2433')}}
  ctx.restore();
}

/* ---------- terreno à venda ---------- */
function drawLot(){const{x0,x1,y0,y1}=AX;
  floorQ(x0-1,y0-.9,x1-x0+2,y1-y0+1.8,'#b9a479');
  for(const[a,b,w,d]of[[x0+1,y0+1.6,2.2,1.1],[x0+6.5,y0+2.6,3,1.3],[x1-3,y0+.6,1.8,1],[x0+3.5,y1-1.2,2.5,.9]])floorQ(a,b,w,d,'#ab9669');
  for(const[a,b]of[[x0-.4,y0+3.6],[x0+2.8,y1+.3],[x1-1.4,y0+3.2],[x0+9.2,y1-.6],[x0+11.6,y0+1.4],[x1+.4,y1-.4]]){floorQ(a,b,.5,.32,'#7fae5a');floorQ(a+.12,b+.08,.25,.16,'#97c46c')}
  for(const[a,b,r]of[[x0+5.2,y0+3.8,.12],[x0+8.4,y0+1.2,.09],[x1-2.2,y1-1.6,.14]]){const[c,d]=P(a,b,0);E(c,d,r*1.4,r*.7,'#8d8577');E(c-.02,d-.03,r*1.1,r*.5,'#a49c8d')}
}
/* estacas de topografia nos cantos, com barbante */
function drawStakes(s){if(s<=.01)return;const{x0,x1,y0,y1}=AX,pts=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],h=.55*s;
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=.025;ctx.beginPath();pts.forEach(([x,y],i)=>{const[a,b]=P(x,y,h*.55);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath();ctx.stroke();ctx.restore();
  for(const[x,y]of pts){box(x-.04,y-.04,0,.08,.08,h,'#c9a26b','#dcb985');const[a,b]=P(x,y,h);poly([[a,b],[a+.32*s,b+.08*s],[a,b+.18*s]],'#ff6b4a')}}
/* placa de VENDE-SE: tábua com espessura em dois postes, faixa vermelha e plaquinha pendurada */
function drawSign(s){if(s<=.01)return;const bx=AX.x0+4.4,by=AX.y0+.9,w=3.6,L=bx-w/2,z0=.75*s,h=1.45*s,fy=by+.09;
  floorQ(L+.35,by+.25,w,.32,'rgba(40,25,10,.16)');
  for(const px of[L+.45,L+w-.57])box(px,by-.12,0,.12,.1,z0+h-.08,'#8a6340','#a07650');
  box(L,by,z0,w,.09,h,'#ddd5c4','#f4efe4');
  faceY(L,fy,z0,w,h,'#fbf8f1');faceY(L,fy,z0+h*.64,w,h*.36,'#d9412b');faceY(L,fy,z0,w,h*.06,'#d9412b');
  faceY(L,fy,z0+h*.06,.06,h*.58,'#d9412b');faceY(L+w-.06,fy,z0+h*.06,.06,h*.58,'#d9412b');
  faceText('VENDE-SE',bx,fy+.002,z0+h*.82,.4*s,'#ffffff','Y',900);
  faceText('DEPÓSITO',bx,fy+.002,z0+h*.45,.3*s,'#1f2433','Y',900);
  faceText(`${fmt(ANNEX_COST)} · no Construir`,bx,fy+.002,z0+h*.2,.2*s,'#6a6457','Y',900);
  // plaquinha amarela pendurada embaixo
  const rz=z0-.42*s;if(rz>0){ctx.save();ctx.strokeStyle='#5a564e';ctx.lineWidth=.025;for(const dx of[-.55,.55]){const[a,b]=P(bx+dx,fy,z0),[c,d]=P(bx+dx,fy,rz+.3*s);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}ctx.restore();
    box(bx-.8,by+.02,rz,1.6,.06,.3*s,'#e0b52c','#f0cc4e');faceText('OPORTUNIDADE!',bx,by+.081,rz+.15*s,.13*s,'#1f2433','Y',900)}
}

/* ---------- peças do prédio ---------- */
function depFace(p,u0,u1,z0,z1,c){if(z1<=z0)return;const{x0,y0}=AX;if(p==='Y')faceY(u0,y0,z0,u1-u0,z1-z0,c);else faceX(x0,u0,z0,u1-u0,z1-z0,c)}
function depBay(b,h){if(h<=.005)return;const{x0,y0}=AX,top=Math.min(h,(DW-.14)*ZK),zb=.35*ZK,w=b.b-b.a;
  const z0=b.door?DOOR_H*ZK:0;if(h<=z0)return;
  if(b.p==='Y')box(b.a,y0-.22,z0,w,.22,h-z0,'#4f6d8a','#3a3f47');else box(x0-.22,b.a,z0,.22,w,h-z0,'#4f6d8a','#3a3f47');
  depFace(b.p,b.a,b.b,z0,top,'#ced3d7');
  for(let u=b.a+.22;u<b.b-.01;u+=.44)depFace(b.p,u,Math.min(b.b,u+.22),Math.max(z0,zb),top,'#c4c9ce');
  if(!b.door){depFace(b.p,b.a,b.b,0,Math.min(h,zb),'#8e8b85');if(h>zb)depFace(b.p,b.a,b.b,zb-.02*ZK,zb+.02*ZK,'#76736d')}
  if(h<(DW-.14)*ZK)depFace(b.p,b.a,b.b,top-.05,top,'rgba(255,255,255,.75)');// borda clara enquanto sobe
}
function depCol(c,e){const fall=.3,u=(e-(c.ti-fall))/fall;if(u<0)return;const H=(DW-.14)*ZK;let z=0,hf=1;
  if(u<1)z=5.5*(1-u*u);else{const v=clamp01((e-c.ti)/.28);hf=1-.2*Math.sin(v*Math.PI*2)*(1-v)}
  box(c.x,c.y,z,c.w,c.d,H*hf,'#4b5b6d','#3d4b5c')}
function depColShadow(c,e){const fall=.3,u=(e-(c.ti-fall))/fall;if(u<0||u>=1)return;const[a,b]=P(c.x+c.w/2,c.y+c.d/2,0);E(a,b,.3*(.4+.6*u),.15*(.4+.6*u),`rgba(30,20,10,${.35*u})`)}
function depWin(wd,s,g){if(s<=.01)return;const[s1,s2]=sky(),{x0,y0}=AX,w=1.4*s,h=.62*s,z=1.17*ZK-h/2,a=wd.c-w/2;
  const Q=(u,z)=>wd.p==='Y'?P(u,y0,z):P(x0,u,z),quad=(u0,u1,z0,z1,c)=>poly([Q(u0,z0),Q(u1,z0),Q(u1,z1),Q(u0,z1)],c);
  quad(a-.06,a+w+.06,z-.06,z+h+.06,'#2f3a46');quad(a,a+w,z,z+h,s2);quad(a,a+w,z+h*.5,z+h,s1);
  for(let k=1;k<4;k++)quad(a+w*k/4-.02,a+w*k/4+.02,z,z+h,'#2f3a46');quad(a,a+w,z+h*.47,z+h*.53,'#2f3a46');
  if(g>0&&g<1){ctx.save();const pts=[Q(a,z),Q(a+w,z),Q(a+w,z+h),Q(a,z+h)];ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.clip();
    const gx=a-.6+(w+1.2)*g;ctx.globalAlpha=.8;quad(gx,gx+.22,z-.2,z+h+.2,'#ffffff');quad(gx+.32,gx+.4,z-.2,z+h+.2,'#ffffff');ctx.restore()}}
/* letreiro: placa azul-escura presa na frente das colunas, que abre da esquerda para a direita, e letras que caem uma a uma */
const LOGO='DEPÓSITO BYTE-MADE';
function depLogo(e){const by=AX.y0+.16,y=by+.07,a0=AX.x0+1,a1=ANX_DOOR-1.25,zb=1.5*ZK,hb=.42*ZK,zc=zb+hb/2,sz=.3,cx=(a0+a1)/2+.18;
  const wp=easeOut((e-BT.logo)/.2);if(wp<=0)return;
  box(a0,by,zb,(a1-a0)*wp,.07,hb,'#26324d','#3a4a6c');faceY(a0,y,zb,(a1-a0)*wp,.035*ZK,'#ff6b4a');
  if(wp>.15){faceY(a0+.14,y+.002,zc-.11,.22,.22,'#ff6b4a');for(const dz of[-.07,0,.07]){faceY(a0+.08,y+.002,zc+dz-.015,.06,.03,'#ffb199');faceY(a0+.36,y+.002,zc+dz-.015,.06,.03,'#ffb199')}}
  const lt=BT.logo+.12,full=e>=lt+LOGO.length*.025+.3;
  if(full)faceText(LOGO,cx,y+.004,zc,sz,'#ffffff','Y',900);
  else{ctx.save();ctx.font=`900 ${sz*U}px Nunito,sans-serif`;const W=ctx.measureText(LOGO).width/U,cw=[...LOGO].map(ch=>ctx.measureText(ch).width/U);ctx.restore();
    let acc=0;[...LOGO].forEach((ch,i)=>{const u=(e-(lt+i*.025))/.25;if(u>0&&ch!==' ')faceText(ch,cx-W/2+acc+cw[i]/2,y+.004,zc+(1-clamp01(u*1.6))*.55,sz*Math.max(.02,easeBack(u)),'#ffffff','Y',900);acc+=cw[i]})}
  const sh=(e-(BT.boom-.05))/.45;if(sh>0&&sh<1){ctx.save();const Q=(u,z)=>P(u,y,z),pts=[Q(a0,zb),Q(a1,zb),Q(a1,zb+hb),Q(a0,zb+hb)];ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.clip();
    const gx=a0-1+(a1-a0+2)*sh;ctx.globalAlpha=.55;poly([Q(gx,zb-.1),Q(gx+.35,zb-.1),Q(gx+.6,zb+hb+.1),Q(gx+.25,zb+hb+.1)],'#ffffff');ctx.restore()}}
/* porta da doca: batentes zebrados e porta de enrolar que sobe */
function depDoor(e,hb){const y=AX.y0,D=ANX_DOOR,zd=DOOR_H*ZK;if(hb<=.01)return;
  const op=easeOut((e-BT.door)/.35),zs=Math.min(hb,zd)*op,top=Math.min(hb,zd);
  if(top>zs){faceY(D-.6,y+.01,zs,1.2,top-zs,'#9aa3ad');for(let z=zs+.1;z<top;z+=.13)faceY(D-.6,y+.012,z,1.2,.025,'#7d8691')}
  if(hb>zd-.05)box(D-.62,y+.01,zd-.16*ZK,1.24,.16,.15*ZK,'#6c7480','#868f9a')}
function depJambs(e){if(e<BT.door)return;const y=AX.y0,zd=DOOR_H*ZK,g=easeBack((e-BT.door)/.25);
  for(const jx of[ANX_DOOR-.85,ANX_DOOR+.65])for(let z=0,i=0;z<zd*g-.02;z+=.2,i++)faceY(jx,y+.141,z,.2,Math.min(.2,zd*g-z),i%2?'#1f2433':'#e2b93b')}
/* muretas da frente e da direita */
function depFront(f,e){const u=(e-f.ti)/.28;if(u<=0)return;const{x1,y1}=AX,h=.55*easeBack(u);
  if(f.p==='Y'){box(f.a,y1,0,f.b-f.a,.22,h,'#4f6d8a','#3a3f47');for(let x=f.a+.1;x<f.b;x+=.2)faceY(x,y1+.22,0,.04,h,'#45627e')}
  else{box(x1,f.a,0,.22,f.b-f.a,h,'#4f6d8a','#3a3f47');for(let y=f.a+.1;y<f.b;y+=.2)faceX(x1+.22,y,0,.04,h,'#45627e')}}

/* ---------- momentos marcados da obra (cada um acontece uma vez) ---------- */
function anxCue(k,e,at,fn){if(e>=at&&!ANXB.f[k]){ANXB.f[k]=1;fn()}}
function anxCues(e){const{x0,x1,y0,y1}=AX,cx=(x0+x1)/2,cy=(y0+y1)/2;
  anxCue('sign',e,.1,()=>{const bx=x0+4.4,by=y0+.9;anxPuff(bx-1.3,by+.2,0,1);anxPuff(bx+1.3,by+.2,0,1);anxPuff(bx,by+.3,0,0);anxStar(bx,by,1.6)});
  DEP.cols.forEach((c,i)=>anxCue('c'+i,e,c.ti,()=>{const x=c.x+c.w/2,y=c.y+c.d/2;ANXFX.push({k:'ring',x,y,r0:.1,r1:1.1,life:0,max:.35});anxSparks(x,y,.05,8);anxPuff(x-.25,y+.25,0,0);anxPuff(x+.3,y+.15,0,0);anxChips(x,y,4);SHAKE=Math.max(SHAKE,.09)}));
  DEP.bays.forEach((b,i)=>anxCue('b'+i,e,b.ti+.3,()=>{const m=(b.a+b.b)/2;b.p==='Y'?anxPuff(m,y0+.35,0,0):anxPuff(x0+.35,m,0,0)}));
  DEP.wins.forEach((w,i)=>anxCue('w'+i,e,w.ti,()=>w.p==='Y'?anxStar(w.c+.5,y0+.05,1.5):anxStar(x0+.05,w.c+.5,1.5)));
  anxCue('door',e,BT.door,()=>anxSparks(ANX_DOOR,y0+.15,DOOR_H,10));
  anxCue('boom',e,BT.boom,()=>{ANXFX.push({k:'ring',x:cx,y:cy,r0:.5,r1:12,life:0,max:.75});ANXFX.push({k:'ring',x:cx,y:cy,r0:.2,r1:8,life:-.12,max:.6});
    for(let i=0;i<150;i++)anxConf(rnd(x0+.5,x1-.5),rnd(y0+.3,y1-.3),rnd(2.2,3.4));
    for(const[x,y]of[[x0,y0],[x1,y0],[x0,y1],[x1,y1]])anxStar(x,y,DW+.3);
    for(let x=x0;x<=x1;x+=1.3)anxPuff(x,y1+.25,0,1);for(let y=y0;y<=y1;y+=1.3)anxPuff(x1+.3,y,0,1);
    anxPuff(FORK.x,FORK.y,0,1);ANXFX.push({k:'banner',x:cx,y:cy,z:DW+1.3,life:0,max:2.2});SHAKE=Math.max(SHAKE,.24)});
  if(e>=BT.end){ANXB=null;toast(`Depósito pronto! Compre prateleiras no Construir: cada uma guarda +${ANX_RACK_CAP}.`);ui()}}

function drawAnnex(t){
  const{x0,x1,y0,y1}=AX,dt=Math.min(.1,FRAME_DT||.016);
  if(!S.annex){drawLot();drawStakes(1);drawSign(1);if(ANXFX.length)drawAnxFX(dt);return}
  // a obra começa quando a câmera chega (no máximo 1 s depois da compra)
  let e=99;
  if(ANXB){if(ANXB.t0==null){ANXB.wait=(ANXB.wait||0)+dt;if(!CAMGO||(CAMGO.d!=null&&CAMGO.d<.8)||ANXB.wait>1){ANXB.t0=t;ANXB.f={};sfx('build')}}
    e=ANXB.t0==null?-1:(t-ANXB.t0)/1000;if(e>=0)anxCues(e)}
  if(!ANXB)e=99;
  ZK=e<BT.boom-.15?1:e<BT.boom?1-.08*easeOut((e-(BT.boom-.15))/.15):1-.08*Math.cos((e-BT.boom)*11)*Math.exp(-(e-BT.boom)*3.2);
  // ---- chão: terreno, calçada, planta azul e piso em onda ----
  if(e<BT.floor+1)drawLot();
  const ap=clamp01((e-BT.floor)/.35);
  if(ap>0){ctx.save();ctx.globalAlpha=ap;floorQ(x0-1,y0-.9,x1-x0+2,y1-y0+1.8,'#9c9a94');for(let x=x0-1;x<x1+1;x+=1.6)floorQ(x,y0-.9,.03,y1-y0+1.8,'#8d8b85');ctx.restore()}
  if(e>=BT.print&&e<BT.floor+1.1){const a=e<BT.floor+.35?1:1-clamp01((e-BT.floor-.35)/.6),q=easeOut((e-BT.print)/.42),per=[[x0,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0]];
    ctx.save();ctx.globalAlpha=a;
    const gf=clamp01((e-BT.print-.18)/.3);floorQ(x0,y0,x1-x0,y1-y0,`rgba(56,140,255,${.24*gf})`);
    for(let x=x0+.75;x<x1;x+=.75)floorQ(x-.012,y0,.024,(y1-y0)*gf,'rgba(175,220,255,.55)');for(let y=y0+.75;y<y1;y+=.75)floorQ(x0,y-.012,(x1-x0)*gf,.024,'rgba(175,220,255,.55)');
    if(gf>.5){faceText('PLANTA · DEPÓSITO 13×5',(x0+x1)/2,(y0+y1)/2+.4,0,.32,`rgba(225,243,255,${(gf-.5)*2})`,'F',900);
      DEP.cols.forEach(c=>{const[a1,b1]=P(c.x-.08,c.y-.08,0);ctx.strokeStyle='#e8f6ff';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(a1,b1);const sq=[[c.x+c.w+.08,c.y-.08],[c.x+c.w+.08,c.y+c.d+.08],[c.x-.08,c.y+c.d+.08],[c.x-.08,c.y-.08]];for(const[xx,yy]of sq)ctx.lineTo(...P(xx,yy,0));ctx.stroke()})}
    // contorno traçado com a "caneta" brilhando na ponta
    const L=2*(x1-x0)+2*(y1-y0);let left=q*L,tip=per[0];const path=[per[0]];
    for(let i=1;i<per.length&&left>0;i++){const[ax,ay]=per[i-1],[bx,by]=per[i],sl=Math.hypot(bx-ax,by-ay),k=Math.min(1,left/sl);tip=[ax+(bx-ax)*k,ay+(by-ay)*k];path.push(tip);left-=sl}
    for(const[lw,c]of[[.22,'rgba(110,190,255,.45)'],[.07,'#e8f6ff']]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineCap='round';ctx.beginPath();path.forEach(([x,y],i)=>{const[a1,b1]=P(x,y,0);i?ctx.lineTo(a1,b1):ctx.moveTo(a1,b1)});ctx.stroke()}
    if(q<1){const[ta,tb]=P(tip[0],tip[1],0);C(ta,tb,.16,'rgba(190,230,255,.6)');C(ta,tb,.08,'#ffffff');ANXFX.push({k:'glow',x:tip[0]+rnd(-.1,.1),y:tip[1]+rnd(-.1,.1),z:.05,life:0,max:.35})}
    ctx.restore()}
  for(const tl of DEP.tiles){const u=(e-tl.ti)/.24;if(u<=0)continue;const s=easeBack(u),w=tl.w*s,d=tl.d*s,x=tl.x+(tl.w-w)/2,y=tl.y+(tl.d-d)/2;
    floorQ(x,y,w,d,tl.c);floorQ(x,y,w,.03,'#94918a');floorQ(x,y,.03,d,'#94918a');if(u<1){ctx.save();ctx.globalAlpha=(1-u)*.75;floorQ(x,y,w,d,'#eef7ff');ctx.restore()}}
  const fm=clamp01((e-(BT.floor+.55))/.3);
  if(fm>0){ctx.save();ctx.globalAlpha=fm;const Y='#e2b93b',D=ANX_DOOR;
    floorQ(D-.65,y0+.02,1.3,.62,'#3d4148');for(let x=D-.6;x<D+.6;x+=.3)floorQ(x,y0+.06,.15,.08,Y);faceText('DOCA',D,y0+.42,0,.17,Y,'F',900);
    for(const yy of[y0+1.42,y0+2.18,y0+3.02,y0+3.78]){floorQ(x0+.4,yy,ANX_DOOR-.95-x0-.4,.05,Y);floorQ(ANX_DOOR+.95,yy,x1-.4-ANX_DOOR-.95,.05,Y)}
    ctx.restore()}
  if(e<BT.floor+.2)drawStakes(e<BT.floor?1:1-clamp01((e-BT.floor)/.2));
  if(e<.36){const s=e<.08?1+.15*(e/.08):1.15*(1-easeOut((e-.08)/.28));drawSign(e<0?1:s)}
  DEP.cols.forEach(c=>depColShadow(c,e));
  // ---- paredes do fundo (lado da rua e esquerda), janelas, letreiro, porta e colunas ----
  const bh=b=>DW*ZK*easeBack((e-b.ti)/.34);
  for(const p of['X','Y'])DEP.bays.filter(b=>b.p===p).sort((m,n)=>m.a-n.a).forEach(b=>depBay(b,bh(b)));
  const wall=e>=DEP.bays[DEP.bays.length-1].ti+.34;
  if(wall||e>=BT.trim){const q=easeOut((e-BT.trim)/.32),zt=(DW-.14)*ZK;const LX=y1-y0,LY=x1-x0,tot=LX+LY;let r=q*tot;
    const lx=Math.min(LX,r);if(lx>0)faceX(x0,y1-lx,zt,lx,.14*ZK,'#3d4b5c');r-=LX;if(r>0)faceY(x0,y0,zt,Math.min(LY,r),.14*ZK,'#3d4b5c');
    if(q>0&&q<1){const tp=q*tot<=LX?P(x0,y1-q*tot,DW*ZK):P(x0+(q*tot-LX),y0,DW*ZK);C(tp[0],tp[1],.12,'#fff6b8');if(Math.random()<.5)ANXFX.push({k:'spark',x:q*tot<=LX?x0:x0+(q*tot-LX),y:q*tot<=LX?y1-q*tot:y0,z:DW,vx:rnd(-1,1),vy:rnd(-1,1),vz:rnd(.5,2),life:0,max:.3})}}
  DEP.wins.forEach(w=>{const u=(e-w.ti)/.22;if(u>0)depWin(w,easeBack(u),(e-w.ti-.12)/.45)});
  {const b=DEP.bays.find(b=>b.door);depDoor(e,bh(b))}
  if(e>=DEP.bays[4].ti+.3){box(ANX_DOOR-1.32,y0+.02,.32*ZK,.14,.1,.3*ZK,'#d9412b','#e8584a');faceY(ANX_DOOR-1.34,y0+.12,.68*ZK,.18,.12*ZK,'#2fb67c')}// extintor e placa verde
  DEP.cols.forEach(c=>depCol(c,e));depJambs(e);depLogo(e);
  // ---- dentro: prateleiras compradas e empilhadeira (só com o prédio pronto) ----
  const done=!ANXB,n=done?Math.min(ANX_RACKS,S.anxRacks||0):0,BX=new Set(done?anxBoxes():[]);
  const rows=[y0+.7,y0+2.3,y0+3.9],SL=[0,1,2,4,5];
  let forkDone=false;{let left=Math.min(.1,FRAME_DT)*(S.speed||0);do{const d=Math.min(.1,left);stepFork(d);left-=d}while(left>1e-6)}
  // pilha que o caminhão deixou na porta: fica atrás de tudo (encostada na parede), antes das fileiras e da empilhadeira
  if(done&&ANXPILE>0){pallet(ANX_DOOR+.08,y0+.2,0,.84,.46);for(let i=0;i<Math.min(ANXPILE,6);i++)crate(ANX_DOOR+.13+(i%2)*.38,y0+.25,.06+Math.floor(i/2)*.3,.34,.34,.28,100+i)}
  // cada prateleira de trás para a frente: postes do fundo, tábua de baixo, caixas de baixo, tábua de cima, caixas de cima, postes da frente
  rows.forEach((ry,r)=>{if(!forkDone&&FORK.y<ry+.3){if(done||e>=BT.boom)drawFork(t);forkDone=true}
    for(let j=0;j<5;j++){const i=r*5+j;if(i>=n)continue;const sx=x0+.7+SL[j]*2.1;
      if(ANXR[i]===null){ANXR[i]=t;anxPuff(sx+.9,ry+.3,0,false);anxPuff(sx+.9,ry+.3,.3,false);anxStar(sx+.9,ry+.3,1.3)}
      const g=ANXR[i]!=null?easeBack((t-ANXR[i])/1000/.45):1;if(g<=.01)continue;
      for(const dx of[0,1.78])box(sx+dx,ry,0,.07,.07,1.35*g,'#2f5f9e');
      for(let lv=0;lv<2;lv++){const zb=[.12,.72][lv]*g;box(sx,ry,zb,1.85,.6,.05,'#e8742c');
        for(let ps=0;ps<2;ps++)if(BX.has(i*4+lv*2+ps)){const bx=sx+[.12,.95][ps],zc=zb+.05;pallet(bx-.01,ry+.08,zc,.74,.46);crate(bx,ry+.1,zc+.06,.72,.42,.36,i*4+lv*2+ps+1)}}
      for(const dx of[0,1.78])box(sx+dx,ry+.52,0,.07,.07,1.35*g,'#2f5f9e')}});
  if(!forkDone&&(done||e>=BT.boom))drawFork(t);
  // ---- muretas da frente por cima de tudo ----
  DEP.front.filter(f=>f.p==='Y').forEach(f=>depFront(f,e));DEP.front.filter(f=>f.p==='X').forEach(f=>depFront(f,e));
  if(ANXFX.length)drawAnxFX(dt);
}
