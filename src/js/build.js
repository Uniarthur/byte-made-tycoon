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
const FORK={x:ANX_DOOR-.4,y:UH+10.6,ph:'idle',wp:[],carry:false,dir:0};
function stepFork(dt){
  const{x0,y0}=AX,F=FORK,door={x:ANX_DOOR,y:y0+.45},aisles=[y0+1.55,y0+3.15];
  if(!F.wp.length){
    if(F.ph==='toShelf'){F.carry=false;F.ph='back';F.wp=[{x:F.x,y:F.y},{x:ANX_DOOR,y:F.y},{x:ANX_DOOR,y:y0+1.0}]}
    else if(F.ph==='toPile'){if(ANXPILE>0){ANXPILE--;F.carry=true;const ay=aisles[Math.floor(Math.random()*2)],sx=x0+.7+[0,1,2,4,5][Math.floor(Math.random()*5)]*2.1+.9;F.ph='toShelf';F.wp=[{x:ANX_DOOR,y:ay},{x:sx,y:ay}]}else{F.ph='idle'}}
    else if(ANXPILE>0){F.ph='toPile';F.wp=[{x:ANX_DOOR,y:F.y},door]}
    else F.ph='idle';
  }
  let d=1.8*dt;while(d>0&&F.wp.length){const p=F.wp[0],dx=p.x-F.x,dy=p.y-F.y,L=Math.hypot(dx,dy);if(L>.01)F.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);if(L<=d){F.x=p.x;F.y=p.y;F.wp.shift();d-=L}else{F.x+=dx/L*d;F.y+=dy/L*d;d=0}}
}
/* operador da empilhadeira: igual aos funcionários, mas de capacete */
const FORK_OP={id:'fork-op',name:'Operador',fem:false,hs:'curto',skin:'#c98d68',hair:'#2b1d16',vest:true,helmet:true};
/* empilhadeira desenhada virada para +x e girada para a direção em que anda */
function drawFork(t){
  const F=FORK,r=F.dir,c={x:F.x,y:F.y},lift=F.carry?.22+.05*Math.sin(t/300):.04;
  const Y='#f2b705',Yt='#ffd23f',K='#24272c',G='#6b7280';
  const body=()=>{
    for(const[wx,wy]of[[-.42,-.34],[-.42,.26],[.22,-.34],[.22,.26]])box(c.x+wx,c.y+wy,0,.24,.08,.24,K);
    box(c.x-.5,c.y-.28,.1,.92,.56,.3,Y,Yt);// chassi
    box(c.x-.56,c.y-.28,.1,.2,.56,.5,'#d99a00','#f2b705');// contrapeso
    box(c.x-.3,c.y-.15,.4,.24,.3,.08,K);box(c.x-.36,c.y-.15,.4,.07,.3,.32,K);// banco
    box(c.x+.1,c.y-.1,.4,.08,.2,.22,K);// painel
  };
  const op=()=>{if(!(G3.ok&&G3.makeWorker))return;const A=g3Actor(FORK_OP);A.carry=false;G3.play(A,'Sit',1);
    const R0=ROT,p=R0?rotAbout(R0.c,R0.r,{x:c.x-.18,y:c.y}):{x:c.x-.18,y:c.y},d=R0?rotN(1,0):{x:1,y:0};turnTo(A,Math.atan2(d.x,d.y));ROT=null;g3Draw(A.o,p.x,p.y,.18,.85,1.0,A.rot);ROT=R0};
  const roof=()=>{for(const[px,py]of[[-.42,-.26],[-.42,.22],[.16,-.26],[.16,.22]])box(c.x+px,c.y+py,.4,.05,.05,.88,K);box(c.x-.45,c.y-.28,1.26,.66,.56,.05,'#2f3339')};
  const mast=()=>{for(const my of[-.22,.17])box(c.x+.42,c.y+my,.05,.07,.05,1.35,G);box(c.x+.44,c.y-.24,lift+.05,.06,.48,.22,'#3a3f47');
    for(const fy of[-.17,.11])box(c.x+.5,c.y+fy,lift,.42,.06,.04,'#9aa3ad');
    if(F.carry){box(c.x+.52,c.y-.2,lift+.04,.4,.4,.3,'#b89466','#c9a879');faceY(c.x+.62,c.y+.2,lift+.14,.2,.1,'#9a7a50')}};
  ROT={c,r};
  try{const front=r===0||r===1;/* virada para a câmera: frente por último */
    if(front){body();op();roof();mast()}else{mast();body();op();roof()}}finally{ROT=null}
}

function drawAnnex(t){
  const{x0,x1,y0,y1}=AX;
  floorQ(x0-1,y0-.9,x1-x0+2,y1-y0+1.8,'#9c9a94');for(let x=x0-1;x<x1+1;x+=1.6)floorQ(x,y0-.9,.03,y1-y0+1.8,'#8d8b85');
  if(!S.annex){
    for(let x=x0;x<=x1;x+=1.4){box(x-.04,y0-.04,0,.08,.08,.7,'#7a828d')}floorQ(x0,y0,x1-x0,.04,'#7a828d');
    const[a,b]=P((x0+x1)/2,y0+.2,1.3);R(a-1.5,b-.42,3,.62,.12,'#fffdf7');txt('À VENDA',a,b-.14,.24,'#c85d1e','center',900);txt(`Depósito · ${fmt(ANNEX_COST)} no Construir`,a,b+.1,.15,'#1f2433','center',700);
    return}
  floorQ(x0,y0,x1-x0,y1-y0,'#b9b7b0');for(let x=x0+2;x<x1;x+=2)floorQ(x,y0,.03,y1-y0,'#a9a7a0');
  // paredes do fundo baixas (cortadas), para não esconder a rua
  // doca do depósito na calçada, de frente para a rua
  {const bx=ANX_REAR-3.4;floorQ(bx-.2,BAYY-.55,3.8,1.1,'#4b4e54');[[bx-.2,BAYY-.55,3.8,.06],[bx-.2,BAYY+.49,3.8,.06],[bx-.2,BAYY-.55,.06,1.1],[bx+3.54,BAYY-.55,.06,1.1]].forEach(r=>floorQ(...r,'#e2b93b'));faceText('DOCA DO DEPÓSITO',bx+1.7,BAYY,0,.18,'#e2b93bcc','F',900)}
  // parede da frente com a porta da doca
  for(const[a,b]of[[x0,ANX_DOOR-.5],[ANX_DOOR+.5,x1]]){box(a,y0-.2,0,b-a,.2,.9,'#5d7a96','#3a3f47');for(let u=a+.1;u<b;u+=.25)faceY(u,y0,0,.05,.9,'#54708c')}
  floorQ(ANX_DOOR-.5,y0-.2,1,.2,'#e2b93b');
  box(x0-.2,y0-.2,0,.2,y1-y0+.2,.9,'#5d7a96','#3a3f47');
  faceText('DEPÓSITO BYTE-MADE',(x0+ANX_DOOR-.5)/2,y0,.55,.3,'#ffffffdd','Y',900);
  // prateleiras finas (como a estante da oficina); caixas conforme o estoque guardado aqui
  const over=Math.max(0,stockTotal()-(capacity()-ANNEX_CAP)),fill=Math.min(1,over/ANNEX_CAP),rows=[y0+.7,y0+2.3,y0+3.9],per=6,slots=rows.length*(per-1)*4;let shown=Math.round(fill*slots),k=0;
  for(const ry of rows){for(let i=0;i<per;i++){if(i===3)continue;/* corredor da porta */const sx=x0+.7+i*2.1;
    for(const dx of[0,1.78])for(const dy of[0,.52])box(sx+dx,ry+dy,0,.07,.07,1.35,'#2f5f9e');
    for(const z of[.12,.72])box(sx,ry,z+.0,1.85,.6,.05,'#e8742c');
    for(const z of[.17,.77])for(const bx of[.12,.95])if(k++<shown){box(sx+bx,ry+.1,z,.72,.42,.38,'#b89466','#c9a879')}}}
  // caixas que o caminhão deixou na porta, esperando a empilhadeira
  for(let i=0;i<Math.min(ANXPILE,6);i++)box(ANX_DOOR+.15+(i%2)*.38,y0+.25+Math.floor(i/2)*0,.0+Math.floor(i/2)*.3,.34,.34,.28,'#b89466','#c9a879');
  stepFork(Math.min(.1,FRAME_DT)*(S.speed?Math.min(2,S.speed):0));drawFork(t);
}
