
/* ---------- desenho isométrico ---------- */
let DPR=1;
function size(){DPR=Math.min(2,devicePixelRatio||1);
  {const W=fig.clientWidth,H=fig.clientHeight,k=isMob()?1:Math.max(.8,Math.min(.9,W/1700,H/880))/* nunca menos de 80%: abaixo disso o texto fica ilegível */;document.documentElement.style.setProperty('--ui',k.toFixed(3))}
  cv.width=Math.round(fig.clientWidth*DPR);cv.height=Math.round(fig.clientHeight*DPR)}
const ro=new ResizeObserver(()=>{size();if(S)tbEdges()});ro.observe(fig);
const WALL=2.4;
let ROT=null;/* móvel girado sendo desenhado: {c:centro,r} */
const P=(x,y,z=0)=>{if(ROT){const q=rotAbout(ROT.c,ROT.r,{x,y});x=q.x;y=q.y}return[x-y,(x+y)/2-z]};
const rotN=(nx,ny)=>{const q=rotAbout({x:0,y:0},ROT.r,{x:nx,y:ny});return q};
function withRot(f,fn){const r=fRot(f);if(!r)return fn(f);const v=fVirt(f);ROT={c:fCenter(f),r};try{fn(v)}finally{ROT=null}}
const SH=new Map();
function shade(c,f){const k=c+f;if(SH.has(k))return SH.get(k);const n=parseInt(c.slice(1,7),16);const r=Math.min(255,Math.round((n>>16)*f)),g=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));const v=`rgb(${r},${g},${b})`;SH.set(k,v);return v}
function poly(pts,c){ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);ctx.closePath();ctx.fillStyle=c;ctx.fill()}
function floorQ(x,y,w,d,c,z=0){poly([P(x,y,z),P(x+w,y,z),P(x+w,y+d,z),P(x,y+d,z)],c)}
function faceY(x,y,z,w,h,c){if(ROT){const n=rotN(0,1);if(n.x<-.5||n.y<-.5)return}poly([P(x,y,z),P(x+w,y,z),P(x+w,y,z+h),P(x,y,z+h)],c)}
function faceX(x,y,z,d,h,c){if(ROT){const n=rotN(1,0);if(n.x<-.5||n.y<-.5)return}poly([P(x,y,z),P(x,y+d,z),P(x,y+d,z+h),P(x,y,z+h)],c)}
function box(x,y,z,w,d,h,c,top){
  if(ROT){const a=rotAbout(ROT.c,ROT.r,{x,y}),b=rotAbout(ROT.c,ROT.r,{x:x+w,y:y+d}),R0=ROT;ROT=null;box(Math.min(a.x,b.x),Math.min(a.y,b.y),z,Math.abs(b.x-a.x),Math.abs(b.y-a.y),h,c,top);ROT=R0;return}
  faceX(x+w,y,z,d,h,shade(c,.7));faceY(x,y+d,z,w,h,shade(c,.86));floorQ(x,y,w,d,top||c,z+h);
}
/* caixa de papelão da Byte-Made: três tons e contorno escuro, fita na tampa descendo pela lateral, etiqueta com
   faixa colorida e código de barras, selo laranja e setinhas de "este lado para cima". seed varia tom, fita e etiqueta. */
const CRATE_T=['#c8925a','#bd8650','#cf9d64','#c48b52'];
function crate(x,y,z,w,d,h,seed=0){
  const base=CRATE_T[Math.floor(hsh(seed,3.7)*4)%4],ink='#5e3b1c',tr=hsh(seed,9.1),tape=tr<.12?'#d9412b':tr<.2?'#ff6b4a':'#e6c88e',
    X1=x+w,Y1=y+d,Z1=z+h,big=w>=.5;
  faceX(X1,y,z,d,h,shade(base,.74));faceY(x,Y1,z,w,h,base);floorQ(x,y,w,d,shade(base,1.13),Z1);
  faceY(x,Y1,Z1-h*.06,w,h*.06,shade(base,.9));                                     // aba da tampa
  const tw=Math.min(.1,d*.26),ty=y+d/2-tw/2;
  floorQ(x,ty,w,tw,tape,Z1);floorQ(x,ty+tw*.12,w,tw*.22,'rgba(255,255,255,.35)',Z1);faceX(X1,ty,Z1-h*.42,tw,h*.42,tape);
  if(big){const lx=x+w*.08,lw=w*.36,lz=z+h*.2,lh=h*.52,ICs=Object.values(ITEMS);
    faceY(lx,Y1,lz,lw,lh,'#f6f2e8');faceY(lx,Y1,lz+lh*.74,lw,lh*.26,ICs[Math.floor(hsh(seed,5.3)*ICs.length)%ICs.length].c);
    for(let i=0,bx=lx+lw*.1;bx<lx+lw*.88;i++){const bw=lw*(hsh(seed+i,2.2)<.5?.03:.06);faceY(bx,Y1,lz+lh*.12,bw,lh*.48,'#2a2a2a');bx+=bw+lw*.035}
    const ss=Math.min(w*.17,h*.44),sx=x+w*.6;faceY(sx,Y1,z+h*.28,ss,ss,'#ff6b4a');faceText('B',sx+ss/2,Y1+.002,z+h*.28+ss/2,ss*.78,'#ffffff','Y',900);
    if(tr<.12)faceText('FRÁGIL',x+w*.5,y+d/2,Z1,Math.min(.07,tw*.62),'#ffffff','F',900);
    for(const k of[.3,.66]){const ay=y+d*k,az=z+h*.22;poly([P(X1,ay,az+h*.36),P(X1,ay-d*.08,az+h*.2),P(X1,ay+d*.08,az+h*.2)],ink);faceX(X1,ay-d*.025,az,d*.05,h*.22,ink)}}
  else{const ss=Math.min(w,h)*.32;faceY(x+w*.56,Y1,z+h*.28,ss,ss,'#ff6b4a')}
  ctx.save();ctx.strokeStyle=ink;ctx.lineWidth=.022;ctx.lineJoin='round';
  for(const q of[[P(x,y,Z1),P(X1,y,Z1),P(X1,Y1,Z1),P(x,Y1,Z1)],[P(x,Y1,z),P(X1,Y1,z),P(X1,Y1,Z1),P(x,Y1,Z1)],[P(X1,y,z),P(X1,Y1,z),P(X1,Y1,Z1),P(X1,y,Z1)]]){
    ctx.beginPath();q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.stroke()}
  ctx.restore();
}
/* palete de madeira (vai embaixo das caixas guardadas e da pilha) */
function pallet(x,y,z,w,d){const h=.06;box(x,y,z,w,d,h,'#a87a4b','#c3955f');
  for(let u=x+w*.16;u<x+w-.06;u+=w*.3)faceY(u,y+d+.001,z+.006,w*.12,h*.55,'#5e4026');for(const k of[.2,.62])faceX(x+w+.001,y+d*k,z+.006,d*.18,h*.55,'#5e4026')}
function shadowQ(x,y,w,d,a=.18){floorQ(x+.1,y+.12,w,d,`rgba(40,25,10,${a})`)}
function R(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect?ctx.roundRect(x,y,w,h,r):ctx.rect(x,y,w,h);ctx.fillStyle=c;ctx.fill()}
function C(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill()}
function E(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,7);ctx.fillStyle=c;ctx.fill()}
function txt(s,x,y,sz,c,al='center',w=700,stroke){ctx.save();const m=ctx.getTransform();ctx.setTransform(1,0,0,1,0,0);ctx.font=`${w} ${sz*U}px Fredoka,sans-serif`;ctx.textAlign=al;const px=x*m.a+m.e,py=y*m.d+m.f;if(stroke){ctx.lineWidth=sz*U*.22;ctx.strokeStyle=stroke;ctx.lineJoin='round';ctx.strokeText(s,px,py)}ctx.fillStyle=c;ctx.fillText(s,px,py);ctx.restore()}
function txtW(s,x,y,z,sz,c,stroke){const[a,b]=P(x,y,z);txt(s,a,b,sz,c,'center',700,stroke)}
function icon(k,x,y,s){
  const c=ITEMS[k].c;ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  switch(k){
  case'sil':R(-.2,-.16,.4,.32,.05,c);R(-.15,-.12,.12,.07,.02,'#ffffff77');break;
  case'cobre':C(0,0,.18,c);C(0,0,.09,'#b5612b');C(0,0,.05,c);break;
  case'plast':C(0,0,.18,c);C(-.05,-.05,.05,'#fff');break;
  case'alu':R(-.22,-.11,.44,.22,.03,c);R(-.2,-.09,.4,.06,.02,'#e3e8ee');break;
  case'wafer':C(0,0,.2,c);C(0,0,.15,'#a99df7');C(-.06,-.06,.05,'#ffffff99');break;
  case'pcb':R(-.22,-.15,.44,.3,.03,c);R(-.14,-.08,.12,.12,.01,'#1f2433');R(.04,-.07,.12,.03,.01,'#e0b54a');R(.04,.02,.12,.03,.01,'#e0b54a');break;
  case'cooler':R(-.2,-.2,.4,.4,.06,c);C(0,0,.15,'#2a2f3a');C(0,0,.05,'#9aa3b4');break;
  case'cpu':R(-.2,-.2,.4,.4,.03,'#e0b54a');R(-.15,-.15,.3,.3,.03,'#cfd3da');R(-.09,-.09,.18,.18,.02,'#e7e9ee');break;
  case'ram':R(-.26,-.1,.52,.2,.02,c);for(let i=0;i<4;i++)R(-.22+i*.115,-.07,.08,.1,.01,'#1f2433');R(-.24,.06,.48,.03,0,'#e0b54a');break;
  case'gpu':R(-.28,-.15,.56,.3,.04,'#1f2433');R(-.28,-.15,.56,.05,.02,c);C(-.13,.02,.1,'#3a404e');C(.13,.02,.1,'#3a404e');break;
  case'pc':R(-.17,-.26,.34,.52,.04,'#1f2433');R(-.12,-.2,.16,.4,.02,`hsl(${(performance.now()/15)%360},80%,60%)`);break;
  case'note':R(-.26,-.17,.52,.3,.03,'#cfd6e0');R(-.22,-.14,.44,.23,.02,c);R(-.3,.13,.6,.07,.02,'#9aa3b4');break;
  case'srv':R(-.2,-.27,.4,.54,.03,c);for(let i=0;i<4;i++){R(-.15,-.21+i*.12,.3,.08,.01,'#1b2636');C(.1,-.17+i*.12,.02,i%2?'#2fe08a':'#38c4df')}break;
  }
  ctx.restore();
}
function mug(x,y,s=1){R(x-.09*s,y-.1*s,.18*s,.2*s,.04*s,'#fff');ctx.strokeStyle='#fff';ctx.lineWidth=.03*s;ctx.beginPath();ctx.arc(x+.11*s,y,.05*s,-1.5,1.5);ctx.stroke();R(x-.07*s,y-.08*s,.14*s,.04*s,.01,'#6b3f22')}
function plantAt(x,y,k=1){const[a,b]=P(x,y,0);E(a+.1,b,.38*k,.16*k,'rgba(40,25,10,.2)');ctx.beginPath();ctx.moveTo(a-.24*k,b-.5*k);ctx.lineTo(a+.24*k,b-.5*k);ctx.lineTo(a+.18*k,b);ctx.lineTo(a-.18*k,b);ctx.closePath();ctx.fillStyle='#c0603d';ctx.fill();E(a,b-.5*k,.24*k,.08*k,'#a54e33');
  C(a,b-.82*k,.3*k,'#2f8a55');C(a-.22*k,b-.68*k,.22*k,'#3fa565');C(a+.22*k,b-.72*k,.23*k,'#37995c');C(a,b-1.05*k,.2*k,'#4bb873')}
function ring(x,y,c){const[a,b]=P(x,y,0);ctx.strokeStyle=c;ctx.lineWidth=.07;ctx.beginPath();ctx.ellipse(a,b,.55,.28,0,0,7);ctx.stroke()}
function sky(){return skyWx(skyAt(S.hour+S.hacc/hourLen()))}// cores misturadas entre os horários (anim.js)

/* ---------- câmera ---------- */
const CAM={z:1,x:0,y:0};
function camDefault(){const n=isMob();CAM.z=n?1.9:1;CAM.x=n?-4.2:0;CAM.y=n?-1:0}
function view(){
  // área livre da oficina = tela menos os painéis de cada lado
  const cw=cv.width,ch=cv.height,wide=!isMob(),short=isShort();
  if(S&&S.demo){/* fora do jogo (tela inicial e demais telas do menu): a oficina ocupa o espaço livre medido na tela
       (computador: começa por baixo do vidro do painel; celular: entre o título e os botões). As outras telas do menu reaproveitam o
       último enquadramento da tela inicial, para a câmera não pular atrás do cartão. */
    if(isHome()){const H=fig.clientHeight;
      if(wide){const r=document.querySelector('.menu.home .mcard').getBoundingClientRect();HOME.m=[r.right*.6,24,30,30]}/* a oficina entra um pouco por baixo do vidro embaçado */
      else{const a=document.querySelector('#m-main .mtop').getBoundingClientRect(),b=document.querySelector('#m-main .mbtns').getBoundingClientRect();HOME.m=[12,12,a.bottom+4,Math.max(0,H-b.top+4)]}}
    const m=HOME.m||[24,24,24,24];return fitView(cw,ch,m[0]*DPR,m[1]*DPR,m[2]*DPR,m[3]*DPR);
  }
  const k=wide?(parseFloat(document.documentElement.style.getPropertyValue('--ui'))||1):1;/* painéis encolhem junto com a interface */
  const L=(wide?($('hudL').classList.contains('min')?0:fig.clientWidth>1100?356:316):0)*k*DPR,Rr=(wide&&!short?96:0)*k*DPR,T=(wide?84*k:86)*DPR,B=(wide?(short?96:16)*k:180)*DPR;
  return fitView(cw,ch,L,Rr,T,B);
}
/* encaixa a oficina na área livre (margens L, R, T, B em pixels do canvas) */
function fitView(cw,ch,L,Rr,T,B){
  const aw=Math.max(100,cw-L-Rr),ah=Math.max(100,ch-T-B);
  const fit=Math.min(aw/25.5,ah/16.5),s=fit*CAM.z;
  const cx=4.6+CAM.x,cy=5.7+CAM.y;
  return{s,ox:L+aw/2-cx*s,oy:T+ah/2-cy*s};
}
/* passeio da câmera na tela inicial: a = garagem, b = galpão; t0 zera quando a tela inicial abre */
const HOME={a:P(4,4.6),b:P(14.6,4.6),T:80,t0:null,m:null};/* m = margens da última tela inicial */
/* tela inicial aberta sobre a oficina de demonstração */
const isHome=()=>S&&S.demo&&$('menu').classList.contains('show')&&$('menu').classList.contains('home');
function toIso(px,py){const v=view();return{X:(px*DPR-v.ox)/v.s,Y:(py*DPR-v.oy)/v.s}}
const isoToWorld=(X,Y,z=0)=>({x:(X+2*(Y+z))/2,y:(2*(Y+z)-X)/2});
/* câmera desliza até deixar o ponto (x,y) no meio da área livre da tela; arrastar cancela */
let CAMGO=null,SHAKE=0;
function camGlide(x,y,z){CAMGO={x,y,z:z||CAM.z,t:0}}
function freeMid(){const r=fig.getBoundingClientRect();let L=0,Rr=r.width,T=0,B=r.height;
  const hl=document.querySelector('.hud.tl'),tb=$('toolbar'),hb=hl&&hl.getBoundingClientRect(),bb=tb&&tb.getBoundingClientRect();
  if(isMob()){if(hb)T=hb.bottom-r.top;if(bb)B=bb.top-r.top}else{if(hb)L=hb.right-r.left;if(bb)Rr=bb.left-r.left}
  return[(L+Rr)/2,(T+B)/2]}
function camGlideStep(dt){const G=CAMGO;G.t+=dt;const k=1-Math.exp(-dt*3.2);CAM.z+=(G.z-CAM.z)*k;
  const[mx,my]=freeMid(),c=toIso(mx,my),[tx,ty]=P(G.x,G.y,0),dx=tx-c.X,dy=ty-c.Y;G.d=Math.hypot(dx,dy);CAM.x+=dx*k;CAM.y+=dy*k;clampCam();
  if((Math.hypot(dx,dy)<.03&&Math.abs(G.z-CAM.z)<.01)||G.t>4||pd)CAMGO=null}
function clampCam(){CAM.z=Math.max(.7,Math.min(3,CAM.z));CAM.x=Math.max(-18.8,Math.min(14,CAM.x));CAM.y=Math.max(-8,Math.min(15.4,CAM.y))}
function zoomAt(f,px,py){const a=toIso(px,py);CAM.z*=f;clampCam();const b=toIso(px,py);CAM.x+=a.X-b.X;CAM.y+=a.Y-b.Y;clampCam()}
let pd=null;
cv.addEventListener('pointerdown',e=>{pd={x:e.clientX,y:e.clientY,cx:CAM.x,cy:CAM.y,moved:false,id:e.pointerId};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!pd||pd.id!==e.pointerId)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;if(!pd.moved&&Math.hypot(dx,dy)>6){pd.moved=true;cv.classList.add('drag')}
  if(pd.moved){const s=view().s/DPR;CAM.x=pd.cx-dx/s;CAM.y=pd.cy-dy/s;clampCam()}});
cv.addEventListener('pointerup',e=>{if(!pd)return;cv.classList.remove('drag');const r=cv.getBoundingClientRect();
  if(!pd.moved&&S){const q=toIso(e.clientX-r.left,e.clientY-r.top);clickIso(q.X,q.Y)}pd=null});
cv.addEventListener('pointercancel',()=>{pd=null;cv.classList.remove('drag')});
cv.addEventListener('wheel',e=>{e.preventDefault();const r=cv.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
document.addEventListener('click',e=>{const b=e.target.closest('[data-zoom]');if(!b)return;const z=+b.dataset.zoom;if(!z)camDefault();else zoomAt(z>0?1.25:.8,fig.clientWidth/2,fig.clientHeight/2)});
function clickIso(X,Y){
  if(BUILD.on){buildClickIso(X,Y);return}
  if(HOVER!=null){const w=S.workers.find(w=>w.id===HOVER);if(w){S.sel=w.id;openDrawer('team');setTimeout(()=>document.querySelector(`.card[data-w="${w.id}"]`)?.scrollIntoView({block:'nearest',behavior:'smooth'}),60);return}}
  for(const z of [.9,.5,0,1.3]){const p=isoToWorld(X,Y,z);if(!BUILD.on&&deskAt(p.x,p.y))return clickWorld(p.x,p.y)}
  const p=isoToWorld(X,Y,0);clickWorld(p.x,p.y);
}

/* ---------- cenário ---------- */
const TREES=[[-3,1.5,1.1],[-3.4,5,1.3],[-2.8,8.4,1],[-5.5,3,1],[-5.2,7,1.1],[UW+2.6,1.5,1.2],[UW+3.2,5,1],[UW+2.5,8.2,1.3],[UW+5,3,1],[3,-3,1.1],[7.5,-3.4,1.3],[12,-3,1],[16,-3.3,1.2],[-1.5,-3,1],[UW+1.5,-3,1.1],[5,-5.5,1],[13.5,-5.6,1],[-4,-4,1.2]];
/* ---------- oficina ---------- */
function faceText(str,x,y,z,sz,color,plane,weight=800){
  if(ROT&&plane!=='F'){const n=plane==='Y'?rotN(0,1):rotN(1,0);if(n.x<-.5||n.y<-.5)return;plane=n.y>.5?'Y':'X'}
  const[X0,Y0]=P(x,y,z);const k=plane==='Y'?[1,.5,0,1]:plane==='X'?[1,-.5,0,1]:[1,.5,-1,.5];
  ctx.save();ctx.translate(X0,Y0);ctx.transform(k[0],k[1],k[2],k[3],0,0);ctx.scale(1/U,1/U);
  ctx.font=`${weight} ${sz*U}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(str,0,0);ctx.restore();
}
const hsh=(a,b)=>{const h=Math.sin(a*12.9898+b*78.233)*43758.5453;return h-Math.floor(h)};
function tree(x,y,k=1){if(G3.ok&&G3.trees.length){const i=Math.floor(hsh(x,y)*G3.trees.length);const T=G3.trees[i];const[a,b]=P(x,y,0);E(a+.4*k,b+.05,1.0*k,.4*k,'rgba(20,30,15,.28)');ctx.save();ctx.translate(a,b);ctx.transform(1,0,Math.sin(ENV_T/1400+x*.9+y*.4)*.03,1,0,0);ctx.scale(k,k);ctx.translate(-a,-b);g3Cached('tree'+i,T,x,y,1.8,2.6,hsh(y,x)*6);ctx.restore();return}const[a,b]=P(x,y,0);E(a+.45*k,b+.05,1.05*k,.42*k,'rgba(20,30,15,.28)');R(a-.08*k,b-1*k,.16*k,1*k,.04,'#5b4330');
  if(hsh(x,y)<.45){[[0,-.9,.95],[0,-1.5,.75],[0,-2.05,.5]].forEach(([dx,dy,r])=>{ctx.beginPath();ctx.moveTo(a-r*k,b+dy*k+.25*k);ctx.lineTo(a+r*k,b+dy*k+.25*k);ctx.lineTo(a,b+(dy-.85)*k);ctx.closePath();ctx.fillStyle='#2e4f37';ctx.fill();ctx.beginPath();ctx.moveTo(a,b+(dy-.85)*k);ctx.lineTo(a+r*k,b+dy*k+.25*k);ctx.lineTo(a+.15*k,b+dy*k+.25*k);ctx.closePath();ctx.fillStyle='#253f2c';ctx.fill()})}
  else{C(a,b-1.45*k,.72*k,'#3c5e3f');C(a-.32*k,b-1.2*k,.5*k,'#466b47');C(a+.36*k,b-1.3*k,.5*k,'#35553a');C(a-.12*k,b-1.82*k,.45*k,'#527a50');C(a+.25*k,b-1.65*k,.3*k,'#5e8559')}}
function drawGround(t,v){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#6b8a57';ctx.fillRect(0,0,cv.width,cv.height);ctx.restore();
  envGround(v);
  // pátio de asfalto e calçada
  floorQ(-1.6,-1.4,UW+3.2,UH+3,'#9c9a94');
  for(let x=-1.6;x<UW+1.6;x+=1.6)floorQ(x,-1.4,.03,UH+3,'#8d8b85');for(let y=-1.4;y<UH+1.6;y+=1.6)floorQ(-1.6,y,UW+3.2,.03,'#8d8b85');
  // via de carga: faixa de encostar (docas) + faixa de passagem; só existe entre a entrada e a saída
  {const xs=GAP_IN[1]+.4,xe=GAP_OUT[0]-.6,ym=(CURB+THRU)/2;floorQ(xs,SVC_Y0,xe-xs,SVC_Y1-SVC_Y0,'#3f4247');for(let x=xs+1.2;x<xe-1.2;x+=1.2)floorQ(x,ym-.025,.6,.05,'#e8e6df99')}
  const dockMark=(i,own)=>{const x0=DOCKX[i]-.2,w=3.6,y0=CURB-.72,h=1.44,c=own?'#e2b93b':'#e8e6df55';
    if(own)floorQ(x0,y0,w,h,'#4b4e54');[[x0,y0,w,.06],[x0,y0+h-.06,w,.06],[x0,y0,.06,h],[x0+w-.06,y0,.06,h]].forEach(r=>floorQ(...r,c));
    faceText(own?(i?`DOCA ${i+1}`:'CARGA E DESCARGA'):'EXPANDA PARA ABRIR',x0+w/2,CURB,0,.2,own?'#e2b93bcc':'#e8e6df66','F',900)};
  for(let i=0;i<DOCKX.length;i++){const own=i<nDocksVis(),q=own?zDockPaint(i):1;if(q<1){ctx.save();ctx.globalAlpha=1-q;dockMark(i,false);ctx.globalAlpha=q;dockMark(i,true);ctx.restore()}else dockMark(i,own)}
  for(const x of [-4.5,1.2,(DOCKX[0]+DOCKX[1])/2+1.5,(DOCKX[1]+DOCKX[2])/2+1.5]){const[a,b]=P(x,THRU,0);ctx.fillStyle='#e8e6df99';ctx.beginPath();ctx.moveTo(a+.32,b+.16);ctx.lineTo(a-.12,b-.06);ctx.lineTo(a-.02,b+.14);ctx.closePath();ctx.fill();floorQ(x-.9,THRU-.04,.75,.08,'#e8e6df99')}
  // rua com três faixas de 1,7: caminhões, depois carros (um sentido em cada)
  floorQ(-40,ROAD0,UW+80,5.1,'#3f4247');floorQ(-40,ROAD0,UW+80,.06,'#c9c5ba');floorQ(-40,ROAD0+5.04,UW+80,.08,'#c9c5ba');
  for(let x=-40;x<UW+40;x+=1.6)floorQ(x,ROAD0+1.67,.8,.06,'#e8e6dfcc');
  floorQ(-40,ROAD0+3.33,UW+80,.05,'#d8c35a');floorQ(-40,ROAD0+3.45,UW+80,.05,'#d8c35a');
  for(let i=0;i<80;i++){const x=-6+hsh(i,3)*30,y=ROAD0+.1+hsh(i,7)*4.85;floorQ(x,y,.5,.05,'#36393d')}
  envSidewalk();
  envYard();// pátio do depósito com entrada e saída (env.js)
  // vaga pintada no chão (no passo do chão, para o caminhão ficar por cima dela)
  if(S&&S.annex){const bx=ANX_REAR-3.4;floorQ(bx-.2,BAYY-.55,3.8,1.1,'#4b4e54');[[bx-.2,BAYY-.55,3.8,.06],[bx-.2,BAYY+.49,3.8,.06],[bx-.2,BAYY-.55,.06,1.1],[bx+3.54,BAYY-.55,.06,1.1]].forEach(r=>floorQ(...r,'#e2b93b'));faceText('DOCA DO DEPÓSITO',bx+1.7,BAYY,0,.18,'#e2b93bcc','F',900)}
  drawMedian();envMedianFlowers();envPond(v);envClouds();
}
/* alça curva ligando a rua à via de carga (entrada e saída) + canteiro recortado acompanhando a curva */
const svcMid=()=>(SVC_Y0+SVC_Y1)/2;/* meio da via de carga (encostar + passagem) */
function slipPath(k){return k==='in'?[{x:SLIP_IN[0]-1.6,y:LANE_IN},{x:SLIP_IN[0],y:LANE_IN},...sCurve(SLIP_IN[0],LANE_IN,SLIP_IN[1],svcMid(),26),{x:SLIP_IN[1]+.8,y:svcMid()}]
  :[{x:SLIP_OUT[0]-.8,y:svcMid()},{x:SLIP_OUT[0],y:svcMid()},...sCurve(SLIP_OUT[0],svcMid(),SLIP_OUT[1],LANE_IN,26),{x:SLIP_OUT[1]+1.6,y:LANE_IN}]}
function slipEdges(C,hw,hw2=hw,rev=false){const n=C.length,W=i=>{const t=rev?1-i/(n-1):i/(n-1),e=t*t*(3-2*t);return hw+(hw2-hw)*e},nv=C.map((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;return{x:-(b.y-a.y)/l,y:(b.x-a.x)/l}});
  return[C.map((p,i)=>({x:p.x+nv[i].x*W(i),y:p.y+nv[i].y*W(i)})),C.map((p,i)=>({x:p.x-nv[i].x*W(i),y:p.y-nv[i].y*W(i)}))]}
function crossX(E,y){for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i];if((y-a.y)*(y-b.y)<=0&&a.y!==b.y)return a.x+(b.x-a.x)*(y-a.y)/(b.y-a.y)}return NaN}
let MEDIAN=null;
function drawMedian(){
  const y0=ROAD0-.4,y1=ROAD0,ys=[0,.25,.5,.75,1].map(t=>y0+(y1-y0)*t);
  const cuts={};
  for(const k of['in','out']){const C=slipPath(k),[A,B]=slipEdges(C,.75,(SVC_Y1-SVC_Y0)/2,k==='out');
    // asfalto da alça
    poly([...A.map(p=>P(p.x,p.y)),...[...B].reverse().map(p=>P(p.x,p.y))],'#3f4247');/* um polígono só: sem emendas */
    // faixas laterais brancas
    // faixa branca só fora da rua (não risca a pista principal)
    ctx.strokeStyle='#e8e6dfaa';ctx.lineWidth=.04;for(const E2 of[A,B]){ctx.beginPath();let on=false;E2.forEach(p=>{const[a,b]=P(p.x,p.y);if(p.y>ROAD0+.02){on=false;return}on?ctx.lineTo(a,b):ctx.moveTo(a,b);on=true});ctx.stroke()}
    // seta pintada no meio da curva
    {const m=C[Math.floor(C.length/2)],q=C[Math.floor(C.length/2)+2],ang=Math.atan2(q.y-m.y,q.x-m.x),[a,b]=P(m.x,m.y),[c,d]=P(m.x+Math.cos(ang)*.5,m.y+Math.sin(ang)*.5);
      ctx.strokeStyle='#e8e6dfcc';ctx.lineWidth=.07;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();const[e,f]=P(m.x+Math.cos(ang+2.6)*.2+Math.cos(ang)*.5,m.y+Math.sin(ang+2.6)*.2+Math.sin(ang)*.5),[g,h]=P(m.x+Math.cos(ang-2.6)*.2+Math.cos(ang)*.5,m.y+Math.sin(ang-2.6)*.2+Math.sin(ang)*.5);ctx.beginPath();ctx.moveTo(e,f);ctx.lineTo(c,d);ctx.lineTo(g,h);ctx.stroke()}
    const xm=y=>[crossX(A,y),crossX(B,y)];cuts[k]={L:y=>Math.min(...xm(y)),R:y=>Math.max(...xm(y))}}
  // canteiro em três pedaços; as pontas seguem a curva da alça
  const pieces=[[cuts.in.R,cuts.out.L]];
  for(const[L,Rf]of pieces){
    const lp=ys.map(y=>({x:L(y),y})),rp=ys.map(y=>({x:Rf(y),y})).reverse();
    // frente (+y) e ponta direita recortada (as duas viradas para a câmera)
    poly([P(lp[4].x,y1,0),P(rp[0].x,y1,0),P(rp[0].x,y1,.1),P(lp[4].x,y1,.1)],'#b9b5aa');
    for(let i=1;i<rp.length;i++)poly([P(rp[i-1].x,rp[i-1].y,0),P(rp[i].x,rp[i].y,0),P(rp[i].x,rp[i].y,.1),P(rp[i-1].x,rp[i-1].y,.1)],'#a8a498');
    poly([...lp,...rp].map(p=>P(p.x,p.y,.1)),'#7d9a62');
    const ym=ROAD0-.2,a0=L(ym)+.35,a1=Rf(ym)-.45;for(let x=Math.ceil(a0);x<a1;x+=1.1)if(hsh(x,4)<.55){const[a,b]=P(x+.2,ym,.1);E(a,b-.08,.2,.12,'#5d7d4a')}
  }
}
/* carro desenhado à mão (só quando o 3D não carrega); os carros da rua estão em anim.js */
function drawCar2D(cx,y){shadowQ(cx,y,1.7,.75,.3);
  box(cx,y,.15,1.7,.72,.32,'#7a1f24','#8f262c');box(cx+.35,y+.06,.47,.95,.6,.3,'#7a1f24','#5f171b');faceY(cx+.4,y+.66,.5,.85,.24,'#8fb6c9');faceX(cx+1.3,y+.1,.5,.52,.24,'#8fb6c9');
  [[cx+.35],[cx+1.35]].forEach(([wx])=>{const[a,b]=P(wx,y+.72,.15);E(a,b,.15,.16,'#141518');E(a,b,.07,.08,'#8d939b')});
  faceX(cx+1.7,y+.08,.25,.12,.08,'#fff3c4');faceX(cx+1.7,y+.52,.25,.12,.08,'#fff3c4')}
function drawTruck2D(X,Y){
  const x=X-1.4,y=Y-.47;shadowQ(x,y,3.0,1.0,.32);
  box(x+.1,y+.12,.22,2.85,.72,.14,'#24272c');
  box(x,y,.36,1.95,.95,1.28,'#e9ecef','#f4f6f7');
  for(let u=.12;u<1.95;u+=.17)faceY(x+u,y+.95,.38,.035,1.24,'#d3d8dd');
  faceY(x,y+.95,1.58,1.95,.06,'#c7ccd2');
  faceY(x+.12,y+.95,.72,1.7,.42,'#ff6b4a');faceY(x+.12,y+.95,.72,1.7,.05,'#c94a2e');
  faceText('BYTE-MADE',x+.97,y+.95,.95,.27,'#fff','Y',900);faceText('HARDWARE & CIA',x+.97,y+.95,.6,.11,'#55606d','Y',800);
  const cx=x+1.98;
  box(cx,y+.04,.36,.88,.87,.55,'#1f2b3f','#2a3a55');
  box(cx,y+.08,.91,.6,.79,.44,'#1f2b3f','#2a3a55');
  faceX(cx+.6,y+.13,.95,.69,.34,'#86b4cc');faceX(cx+.6,y+.13,1.17,.69,.06,'#b9dbea');
  faceY(cx+.08,y+.87,.96,.44,.3,'#86b4cc');
  faceY(cx+.02,y+.91,.42,.86,.07,'#ff6b4a');
  faceX(cx+.88,y+.2,.44,.47,.3,'#14171c');for(let k=0;k<4;k++)faceX(cx+.88,y+.22,.48+k*.07,.43,.02,'#4a515c');
  faceX(cx+.88,y+.07,.6,.11,.1,'#fff3c4');faceX(cx+.88,y+.69,.6,.11,.1,'#fff3c4');
  box(cx+.86,y+.02,.3,.1,.9,.13,'#3a3f47');
  box(cx+.5,y+.9,1.05,.05,.1,.2,'#14171c');
  for(const wx of [x+.32,x+.62,cx+.58]){const[a,b]=P(wx,y+.95,.22);E(a,b,.2,.22,'#141518');E(a,b,.1,.11,'#9aa0a8');E(a,b,.04,.04,'#55595f')}
}
const LAMPS=[-14.5,-4.5,1.5,6.5,11.5,16.5,26.5];
function drawLamp(x,y,on){const[a,b]=P(x,y,0);R(a-.06,b-2.6,.12,2.6,.03,'#4a4f57');R(a-.06,b-2.64,.55,.09,.03,'#4a4f57');R(a+.32,b-2.62,.26,.1,.03,'#2e3238');E(a+.45,b-2.5,.12,.04,on?'#fff3c4':'#c9c5ba')}
function drawFloor(t){
  const open=ZONES[S.zone].x1;
  floorQ(0,0,UW,UH,'#a9a69e');
  for(let x=0;x<open;x+=1.5)for(let y=0;y<UH;y+=1.5){const f=hsh(x,y);floorQ(x,y,1.5,1.5,f<.33?'#a6a39b':f<.66?'#adaaa2':'#a3a098')}
  for(let x=0;x<=open;x+=1.5)floorQ(x-.015,0,.03,UH,'#94918a');for(let y=0;y<=UH;y+=1.5)floorQ(0,y-.015,open,.03,'#94918a');
  for(let i=0;i<60;i++){const x=hsh(i,1)*open,y=hsh(i,2)*UH;floorQ(x,y,.4+hsh(i,4)*.5,.12,'rgba(80,75,65,.08)')}
  // faixas de segurança
  const Y='#e2b93b';
  furnOf('shelf').forEach(F0=>withRot(F0,f=>{for(let x=f.x+.05;x<f.x+1.9;x+=.28)floorQ(x,f.y+1.02,.14,.2,x*10%5<2.5?'#2b2b2b':Y)}));
  if(S.decor.has('tapete')){furnOf('desk').forEach(f=>withRot(f,v=>{const s=deskCenter0(v);floorQ(s.x-.5,s.y+.62,1,.75,'#2f3136');for(let i=0;i<5;i++)for(let j=0;j<4;j++)floorQ(s.x-.42+i*.2,s.y+.7+j*.17,.06,.06,'#3e4147')}))}
  for(let z=S.zone+1;z<ZONES.length;z++){const Z=ZONES[z];floorQ(Z.x0,0,Z.x1-Z.x0,UH,'#8f8b82');
    for(let x=Z.x0;x<Z.x1;x+=1.5)for(let y=0;y<UH;y+=1.5)if(hsh(x,y)<.4)floorQ(x+.2,y+.3,.9,.6,'#878379');
    for(let y=0;y<UH;y+=.5)floorQ(Z.x0-.05,y,.1,.5,Math.floor(y*2)%2?'#e2b93b':'#2b2b2b')}
  {const hh=S.hour+S.hacc/hourLen(),ray=sm01((hh-6.8)/1.2)*(1-sm01((hh-16.8)/1.4));if(ray>.01)[3.5,6,8.9,11.4,14.2,16.7].forEach(x=>{if(x<open)poly([P(x-.8,.05),P(x+.8,.05),P(x+1.3,2.4),P(x-.3,2.4)],hasEv('calor')?`rgba(255,170,90,${(.16*ray).toFixed(3)})`:`rgba(255,246,210,${(.13*ray).toFixed(3)})`)})}
  floorQ(.4,UH-.75,1.85,.65,'#3d4148');for(let x=.45;x<2.2;x+=.3)floorQ(x,UH-.72,.15,.08,Y);
  faceText('EXPEDIÇÃO',1.32,UH-.38,0,.2,'#e2b93b','F',900);
  furnOf('copa').forEach(F0=>withRot(F0,f=>faceText('PAUSA',f.x+.5,f.y+1.35,0,.13,'#5a564e','F',900)));
  zoneFloorFx();
}
const FWIN_X=[3.5,6.0,8.9,11.4,14.2,16.7],FWIN_Y=[2.6,6.4];
/* ---------- capricho no galpão da oficina (mesmo estilo do depósito, sem mudar o tamanho) ---------- */
/* letreiro em cima da parede do fundo: placa azul-escura com faixa laranja, ícone de chip e o nome; acende de noite */
const FSIGN={a0:1.1,a1:6.3,y:-.22,z:WALL+.14,h:.5};
function factorySign(off,night){const{a0,a1,y,z,h}=FSIGN,yf=y+.1,zc=z+h/2,lit=night>0&&!off;
  for(const x of[a0+.55,a1-.6])box(x,y+.02,WALL,.07,.06,.14,'#3a3f47','#4a4f57');
  box(a0,y,z,a1-a0,.1,h,'#26324d','#3a4a6c');faceY(a0,yf,z,a1-a0,.05,'#ff6b4a');faceY(a0,yf,z+h-.035,a1-a0,.035,'#3a4a6c');
  faceY(a0+.16,yf+.002,zc-.12,.24,.24,'#ff6b4a');faceY(a0+.22,yf+.003,zc-.06,.12,.12,'#ffd0c2');
  for(const dz of[-.08,0,.08]){faceY(a0+.09,yf+.002,zc+dz-.015,.07,.03,'#ffb199');faceY(a0+.4,yf+.002,zc+dz-.015,.07,.03,'#ffb199')}
  faceText('OFICINA BYTE-MADE',(a0+.55+a1)/2,yf+.004,zc+.01,.29,lit?'#fff8e6':'#ffffff','Y',900)}
/* luminária em cada coluna (acende de noite), extintor, primeiros socorros, saída de emergência, quadro de avisos e quadro de luz */
function wallDetails(t,off){const nt=nightAt(S.hour+S.hacc/hourLen()),lit=id=>!off&&lampOn(id,nt,ENV_T)>.5;
  factorySign(off,lit(400)?1:0);
  const lamp=(pl,u)=>{const on=lit(pl==='Y'?300+u:330+u);if(pl==='Y'){box(u-.1,.14,1.96,.2,.13,.09,'#2b2f36','#3a3f47');poly([P(u-.08,.27,1.96),P(u+.08,.27,1.96),P(u+.12,.31,1.9),P(u-.12,.31,1.9)],on?'#fff3c4':'#9aa0a8')}
    else{box(.14,u-.1,1.96,.13,.2,.09,'#2b2f36','#3a3f47');poly([P(.27,u-.08,1.96),P(.27,u+.08,1.96),P(.31,u+.12,1.9),P(.31,u-.12,1.9)],on?'#fff3c4':'#9aa0a8')}};
  for(let x=3;x<UW;x+=3)lamp('Y',x);for(let y=3;y<UH;y+=3)lamp('X',y);
  // saída de emergência na parede da esquerda, perto do fundo
  faceX(0,.22,0,1.12,1.64,'#3a3f47');faceX(.001,.28,0,1.0,1.56,'#8a98a4');faceX(.002,.3,.02,.47,1.5,'#93a1ad');faceX(.002,.8,.02,.46,1.5,'#93a1ad');
  faceX(.004,.36,.78,.86,.07,'#d5dae0');faceX(.005,.38,.8,.82,.03,'#eef1f4');
  box(0,.43,1.72,.12,.7,.24,'#1c8a4c','#27a35d');faceText('SAÍDA',.121,.82,1.84,.13,'#ffffff','X',900);
  {const[a,b]=P(.121,.53,1.84);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(a-.06,b-.03);ctx.lineTo(a+.04,b-.08);ctx.lineTo(a+.04,b+.02);ctx.closePath();ctx.fill()}
  // quadro de avisos (cortiça com bilhetes)
  box(0,3.58,.95,.06,.84,.62,'#8a5d36','#a87445');faceX(.061,3.62,.99,.76,.54,'#c99a68');
  [[3.7,1.25,'#ffd84a'],[3.98,1.3,'#ffffff'],[4.2,1.18,'#ff9ec4'],[3.76,1.05,'#8fd3ff'],[4.08,1.04,'#b9f0c8']].forEach(([y,z,c],i)=>{faceX(.062,y,z,.2,.2,c);faceX(.063,y+.02,z+.12,.16,.015,'#9aa3b4');faceX(.063,y+.02,z+.08,.12,.015,'#9aa3b4');const[a,b]=P(.063,y+.1,z+.19);C(a,b,.022,['#e5484d','#2b74e0','#2fb67c'][i%3])});
  // quadro de luz com eletroduto subindo
  box(0,4.6,.62,.1,.66,.92,'#9aa3ad','#b8c0c9');faceX(.101,4.64,.66,.58,.84,'#aab3bc');faceX(.102,4.66,1.18,.54,.012,'#8d96a0');
  onX(.103,4.78,.82,()=>{ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(.15,.3);ctx.lineTo(.3,0);ctx.lineTo(0,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#1f2433';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(.17,.24);ctx.lineTo(.12,.13);ctx.lineTo(.18,.13);ctx.lineTo(.13,.04);ctx.stroke()});
  for(const y of[4.76,4.96])faceX(.03,y,1.54,.06,WALL-.2-1.54,'#8d96a0');
  // extintor na coluna do meio e caixa de primeiros socorros
  box(5.9,.14,.9,.2,.04,.26,'#c8291c','#d9412b');faceText('EXT',6.0,.181,1.03,.08,'#ffffff','Y',900);
  box(5.95,.14,.4,.1,.12,.05,'#3a3f47');cyl(6.0,.3,.33,.085,.46,['#8e1c14','#ff6b5a','#c8291c'],'#3a3f47');box(5.97,.27,.79,.06,.06,.08,'#1f2433');
  {const[a,b]=P(6.0,.3,.76),[c,d]=P(6.09,.36,.5);ctx.strokeStyle='#1f2433';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(a+.14,b+.06,c,d);ctx.stroke()}
  box(11.82,.14,.9,.36,.09,.28,'#eef0f2','#ffffff');faceY(11.97,.231,.97,.06,.14,'#e5484d');faceY(11.93,.231,1.01,.14,.06,'#e5484d');
}
/* do lado de fora, à direita do galpão: condensadoras do ar, caçamba e pallets */
function factoryYard(front){
  const ac=(x,y)=>{shadowQ(x-.04,y-.04,.72,.9,.2);box(x,y,0,.62,.82,.56,'#d5d9dd','#eef0f2');for(let v=y+.08;v<y+.78;v+=.07)faceX(x+.621,v,.08,.035,.4,'#b9bfc6');fanTop(x+.31,y+.41,.561,.27,'#5c6370','#9aa3b4');box(x-.28,y+.18,.3,.28,.06,.06,'#b87333','#d08a48');box(x-.28,y+.3,.22,.28,.06,.06,'#9aa3ad','#b8c0c9')};
  for(const y of[1.0,2.25])front.push({k:18.9+y,f:()=>ac(18.5,y)});
  front.push({k:18.9+4.2,f:()=>{const x=18.45,y=3.7;shadowQ(x,y,.95,1.05,.22);box(x,y,0,.95,1.05,.7,'#2f7d4f','#3b9661');box(x-.03,y-.03,.7,1.01,1.11,.06,'#245f3c','#2a6e46');
    faceX(x+.951,y+.2,.25,.65,.2,'#e2b93b');faceText('RECICLA',x+.952,y+.52,.36,.1,'#1f2433','X',900)}});
  front.push({k:18.9+6.1,f:()=>{const x=18.5,y=5.6;pallet(x,y,0,.9,.9);crate(x+.05,y+.05,.14,.4,.38,.32,3);crate(x+.47,y+.05,.14,.4,.38,.32,8);crate(x+.05,y+.46,.14,.4,.38,.32,5);crate(x+.2,y+.2,.46,.4,.38,.3,12)}})}
function factoryGlow(night,glow){if(hasEv('apagao'))return;const L=id=>lampOn(id,night,ENV_T);
  for(let x=3;x<UW;x+=3){const k=L(300+x);if(k)glow(x,.3,1.75,1.15,`rgba(255,214,150,${night*.8*k})`)}for(let y=3;y<UH;y+=3){const k=L(330+y);if(k)glow(.3,y,1.75,1.15,`rgba(255,214,150,${night*.8*k})`)}
  const{a0,a1,y,z,h}=FSIGN,ks=L(400);if(ks)glow((a0+a1)/2,y+.1,z+h/2,2.4,`rgba(255,236,210,${night*.5*ks})`);glow(.12,.78,1.84,.6,`rgba(80,255,150,${night*.9})`)}
function wallPanels(plane,len,from=0){
  for(let u=from;u<len;u+=.22){const c=Math.floor(u/.22)%2?'#c4c9ce':'#ced3d7';if(plane==='Y')faceY(u,0,.42,.22,WALL-.6,c);else faceX(0,u,.42,.22,WALL-.6,c)}
}
function drawWalls(t){
  const[s1,s2]=sky(),off=hasEv('apagao'),open=ZONES[S.zone].x1;
  box(-.25,-.25,0,.25,UH+.25,WALL,'#4f6d8a','#3a3f47');box(-.25,-.25,0,UW+.5,.25,WALL,'#4f6d8a','#3a3f47');
  faceX(0,0,0,UH,WALL,'#ced3d7');faceY(0,0,0,UW,WALL,'#ced3d7');
  wallPanels('X',UH);wallPanels('Y',UW);
  faceX(0,0,0,UH,.42,'#8e8b85');faceY(0,0,0,UW,.42,'#8e8b85');faceX(0,0,.4,UH,.04,'#76736d');faceY(0,0,.4,UW,.04,'#76736d');
  faceX(0,0,WALL-.18,UH,.18,'#3d4b5c');faceY(0,0,WALL-.18,UW,.18,'#3d4b5c');
  for(let z=S.zone+1;z<ZONES.length;z++){const Z=ZONES[z];faceY(Z.x0,0,0,Z.x1-Z.x0,WALL,'rgba(60,55,50,.25)')}zoneWallShade();
  FWIN_X.forEach(x=>{const lit=x<open&&zWinLit(x);faceY(x-.9,0,1.15,1.8,.85,'#2f3a46');poly([P(x-.84,0,1.21),P(x+.84,0,1.21),P(x+.84,0,1.94),P(x-.84,0,1.94)],lit?s2:'#7c858f');poly([P(x-.84,0,1.6),P(x+.84,0,1.6),P(x+.84,0,1.94),P(x-.84,0,1.94)],lit?s1:'#727b85');for(let k=-.84;k<=.84;k+=.42)faceY(x+k-.02,0,1.21,.04,.73,'#2f3a46');faceY(x-.84,0,1.56,1.68,.035,'#2f3a46');zWinGlint(x)});
  [2.6,6.4].forEach(y=>{faceX(0,y-.85,1.15,1.7,.85,'#2f3a46');faceX(0,y-.79,1.21,1.58,.73,s2);for(let k=-.79;k<=.79;k+=.395)faceX(0,y+k-.02,1.21,.04,.73,'#2f3a46')});
  FWIN_X.forEach(x=>{faceY(x-.98,0,1.1,1.96,.05,'#e3e6e9');floorQ(x-.98,0,1.96,.07,'#f4f5f6',1.15)});FWIN_Y.forEach(y=>{faceX(0,y-.93,1.1,1.86,.05,'#d5d9dd');floorQ(0,y-.93,.07,1.86,'#f4f5f6',1.15)});// peitoril
  for(let x=3;x<UW;x+=3)box(x-.1,0,0,.2,.14,WALL-.18,'#4b5b6d','#3d4b5c');
  for(let y=3;y<UH;y+=3)box(0,y-.1,0,.14,.2,WALL-.18,'#4b5b6d','#3d4b5c');
  {const[a,b]=P(4.75,0,1.0);E(a,b,.26,.28,'#2f3a46');E(a,b,.21,.23,'#f4f4f0');ctx.strokeStyle='#1f2433';ctx.lineWidth=.03;const hh=(S.hour+S.hacc/hourLen())%12,mm=S.hacc/hourLen();ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+Math.sin(hh/12*6.283)*.11,b-Math.cos(hh/12*6.283)*.12);ctx.moveTo(a,b);ctx.lineTo(a+Math.sin(mm*6.283)*.16,b-Math.cos(mm*6.283)*.17);ctx.stroke()}
  faceY(7.05,0,.6,.6,.45,'#e2b93b');faceText('EPI',7.35,.01,.88,.16,'#1f2433','Y',900);faceText('OBRIGATÓRIO',7.35,.01,.72,.07,'#1f2433','Y',900);
  if(S.decor.has('poster')){faceY(9.85,0,.75,.7,.95,'#1f2433');faceY(9.9,0,.8,.6,.85,'#8d6cd9');const[a,b]=P(10.2,0,1.3);C(a,b,.16,'#ff6b4a');faceY(12.6,0,.75,.7,.95,'#1f2433');faceY(12.65,0,.8,.6,.85,'#2a9d8f');faceY(12.75,0,1.05,.4,.3,'#ffd23f')}
  if(S.decor.has('ar'))box(7.8,0,1.75,.75,.28,.36,'#e8eaec','#f4f5f6');
  if(S.decor.has('rgb')){for(let x=.1;x<UW-.1;x+=.3)faceY(x,0,WALL-.24,.24,.05,off?'#555':`hsl(${(x*25+t/12)%360},90%,60%)`);for(let y=.1;y<UH-.1;y+=.3)faceX(0,y,WALL-.24,.24,.05,off?'#555':`hsl(${(y*25+t/12+180)%360},90%,60%)`)}
  wallDetails(t,off);
}
function drawFrontWalls(){
  const front=(x,w)=>{box(x,UH,0,w,.22,.55,'#4f6d8a','#3a3f47');for(let u=x+.1;u<x+w;u+=.2)faceY(u,UH+.22,0,.04,.55,'#45627e')};
  {let x=2.35;for(let i=1;i<nDocksVis();i++){const d=dockDoor(i),hb=zBollard(i);front(x,d-.45-x);x=d+.45;if(hb>0)[[d-.5,UH+.1],[d+.5,UH+.1]].forEach(([bx,by])=>{box(bx-.07,by-.07,0,.14,.14,.6*hb,'#e2b93b');if(hb>.7)faceY(bx-.07,by+.07,.35*hb,.14,.08,'#1f2433')})}front(x,UW-x)}front(-.25,.6);zoneDockWall();
  box(UW,0,0,.22,UH+.22,.55,'#4f6d8a','#3a3f47');for(let u=.1;u<UH;u+=.2)faceX(UW+.22,u,0,.04,.55,'#45627e');
  [[.42,UH+.1],[2.22,UH+.1]].forEach(([x,y])=>{box(x-.07,y-.07,0,.14,.14,.6,'#e2b93b');faceY(x-.07,y+.07,.35,.14,.08,'#1f2433')});
}
function shelfBoxes(){const out=[];for(const k of Object.keys(ITEMS)){const n=Math.ceil((S.st[k]||0)*15/SHELF_CAP);for(let j=0;j<n;j++)out.push(k)}return out}
function drawShelf(f,boxes){
  const X=f.x,Y0=f.y;shadowQ(X+.05,Y0+.08,1.95,.8,.22);
  const up='#2f5f9e',bm='#e8742c';
  [.05,.97,1.88].forEach(x=>{box(X+x,Y0+.08,0,.07,.07,2.15,up);box(X+x,Y0+.78,0,.07,.07,2.15,up)});
  [.15,.85,1.55].forEach(z=>{box(X+.05,Y0+.08,z,1.9,.08,.08,bm);box(X+.05,Y0+.77,z,1.9,.08,.08,bm);floorQ(X+.12,Y0+.16,1.76,.62,'rgba(120,125,130,.55)',z+.08)});
  boxes.forEach((k,i)=>{const l=Math.floor(i/5),col=i%5,x=X+.13+col*.36,z=.23+l*.7;box(x,Y0+.25,z,.3,.48,.34,'#b89466','#c9a879');faceY(x+.02,Y0+.73,z+.24,.26,.04,'#9a7a50');const[a,b]=P(x+.15,Y0+.73,z+.15);icon(k,a,b,.48)});
  {const[a,b]=P(X+1,Y0+.1,2.4);R(a-.68,b-.2,1.36,.3,.04,'#e2b93b');txt('ESTOQUE',a,b+.03,.18,'#1f2433','center',800)}
}
function drawVending(f){const off=hasEv('apagao'),x=f.x+.25,y=f.y+.27;shadowQ(x,y,.55,.5);box(x,y,0,.5,.45,1.45,'#2b2f36','#3a3f47');faceX(x+.5,y+.05,.55,.35,.75,off?'#2a2e35':'#5fb3d9');for(let k=0;k<3;k++)faceX(x+.5,y+.08,.62+k*.22,.29,.12,off?'#30343b':'#e9f6fb');faceX(x+.5,y+.05,.2,.35,.2,'#14171c');}
function drawCopa(f,t){
  const off=hasEv('apagao'),x=f.x+.1,y=f.y+.15;shadowQ(x,y,.85,.7);box(x,y,0,.8,.62,.78,'#9aa1a8','#c4cad0');faceY(x+.04,y+.62,.08,.72,.62,'#8a9198');
  box(x+.08,y+.05,.78,.32,.28,.42,'#1b1e23');{const[a,b]=P(x+.24,y+.33,1.0);C(a,b,.04,off?'#555':'#e5484d')}
  {const[a,b]=P(x+.6,y+.3,.78);mug(a,b-.1,.85)}
}
function drawSofa(f){const x=f.x+.12,y=f.y+.2;shadowQ(x,y,.8,.6);box(x,y,0,.75,.55,.32,'#4a5160');box(x,y,.32,.75,.15,.32,'#3b414d');box(x,y,.32,.12,.55,.18,'#3b414d');box(x+.63,y,.32,.12,.55,.18,'#3b414d')}
function drawDeskAt(s,w,t){
  const{x,y}=s,busy=w&&w.state==='work'&&w.hold,m=w&&w.machine;
  const top=m?'#8b929b':'#d3d6d9',frame=m?'#5c6370':'#5e6670';
  shadowQ(x-1.05,y-.38,2.1,.72,.2);
  [[x-1.0,y-.34],[x+.9,y-.34],[x-1.0,y+.24],[x+.9,y+.24]].forEach(([a,b])=>box(a,b,0,.08,.08,.64,frame));
  box(x-1.0,y-.34,.12,1.98,.62,.04,shade(frame,.9));
  if(!m)box(x+.35,y-.3,.16,.5,.55,.46,'#6b7380','#7c8491');
  box(x-1.05,y-.38,.64,2.1,.72,.07,'#3d434c',top);
  box(x-.07,y-.28,.71,.14,.1,.2,'#1b1e23');
  box(x-.6,y-.33,.88,1.2,.07,.68,'#16181c');
  const dead=(hasEv('apagao')&&m)||(w&&w.broken),scr=dead?'#2a1616':busy?'#3fbfb3':w?'#33475c':'#262b33';
  faceY(x-.55,y-.26,.93,1.1,.58,scr);
  if(busy){const p=prog(w);faceY(x-.05,y-.26,1.2,.5,.07,'#ffffff44');faceY(x-.05,y-.26,1.2,.5*p,.07,'#e9fffb');for(let k=0;k<3;k++)faceY(x-.05,y-.26,1.38+k*.08,.3+((t/300+k)%3)*.05,.03,'#ffffff55');const[a,b]=P(x-.3,y-.26,1.22);icon(w.hold.task,a,b,.75);
    {const[c,d]=P(x+.55,y+.12,.72);E(c,d+.05,.22,.08,'rgba(0,0,0,.18)');icon(w.hold.task,c,d-.02,.5);const sp=(t/90+x*7)%14;if(sp<2.2&&!m){for(let k=0;k<4;k++){const an=k*1.7+sp,r=.08+sp*.07;C(c+Math.cos(an)*r,d-.12-Math.abs(Math.sin(an))*r,.018,'#ffd76a')}}}}
  else if(w&&w.task&&!dead){const[a,b]=P(x,y-.26,1.22);icon(w.task,a,b,.65)}
  if(m)return;
  floorQ(x-.4,y-.04,.8,.22,'#2b2f36',.71);for(let i=0;i<6;i++)floorQ(x-.36+i*.125,y,.09,.12,'#4a505a',.72);
  box(x+.62,y-.1,.71,.16,.16,.18,'#eef0f2');
  box(x-.92,y-.25,.71,.2,.18,.04,'#22262d');const[a,b]=P(x-.83,y-.16,.75),[c,d]=P(x-.83,y-.16,1.3);ctx.strokeStyle='#22262d';ctx.lineWidth=.045;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.lineTo(c+.25,d+.08);ctx.stroke();ctx.beginPath();ctx.moveTo(c+.15,d+.02);ctx.lineTo(c+.38,d+.12);ctx.lineTo(c+.3,d+.22);ctx.closePath();ctx.fillStyle='#22262d';ctx.fill();
}
/* pessoas */
const hsN=w=>typeof w.hs==='number'?w.hs:({cacheado:4,comprido:1,chanel:1,coque:2,rabo:2}[w.hs]??0);
function hairBack(a,hy,w,long){
  ctx.fillStyle=w.hair;
  if(hsN(w)===1||long){R(a-.17,hy-.04,.34,.34,.08,w.hair)}
  if(hsN(w)===4){for(let k=0;k<7;k++){const an=Math.PI*(1+k/6);C(a+Math.cos(an)*.15,hy+Math.sin(an)*.15,.075,w.hair)}}
}
function head(a,hy,w,front,fx){
  const sk=w.skin;
  if(front)hairBack(a,hy,w);
  R(a-.035,hy+.1,.07,.1,.02,shade(sk,.88));
  E(a,hy,.135,.16,sk);E(a+.12*(front?1:-1)*0,hy,.02,.04,sk);
  if(front){E(a-.135,hy+.01,.025,.04,shade(sk,.9));E(a+.135,hy+.01,.025,.04,shade(sk,.9));
    C(a-.05+fx,hy-.01,.018,'#1d1a18');C(a+.05+fx,hy-.01,.018,'#1d1a18');
    ctx.fillStyle=shade(w.hair,1);ctx.fillRect(a-.08+fx,hy-.055,.06,.014);ctx.fillRect(a+.02+fx,hy-.055,.06,.014);
    E(a+fx*1.2,hy+.035,.018,.025,shade(sk,.85));ctx.fillStyle='#8a4a3c';ctx.fillRect(a-.035+fx,hy+.085,.07,.014);}
  ctx.fillStyle=w.hair;
  switch(hsN(w)){
    case 0:ctx.beginPath();ctx.ellipse(a,hy-.06,.145,.12,0,Math.PI,0);ctx.fill();if(!front)E(a,hy+.02,.14,.13,w.hair);break;
    case 1:ctx.beginPath();ctx.ellipse(a,hy-.05,.15,.13,0,Math.PI,0);ctx.fill();R(a-.155,hy-.06,.05,front?.22:.32,.03,w.hair);R(a+.105,hy-.06,.05,front?.22:.32,.03,w.hair);if(!front)R(a-.15,hy-.06,.3,.34,.08,w.hair);break;
    case 2:ctx.beginPath();ctx.ellipse(a,hy-.06,.145,.12,0,Math.PI,0);ctx.fill();C(a,hy-.2,.075,w.hair);if(!front)E(a,hy+.01,.14,.13,w.hair);break;
    case 3:E(a,hy-.08,.15,.1,'#c94a2e');ctx.fillStyle='#c94a2e';ctx.fillRect(a-.15,hy-.08,.3,.05);if(front)E(a+fx*1.5,hy-.04,.17,.04,'#a83c24');else{E(a,hy+.02,.13,.11,w.hair);E(a,hy-.12,.04,.02,'#a83c24')}break;
    case 4:for(let k=0;k<8;k++){const an=Math.PI*(1.05+k/8.5);C(a+Math.cos(an)*.13,hy-.03+Math.sin(an)*.13,.07,w.hair)}if(!front)E(a,hy+.02,.15,.14,w.hair);break;
  }
}
function torso(a,top,bot,w,front){
  const sh=w.shirt,wT=.23,wB=.19;
  ctx.beginPath();ctx.moveTo(a-wT,top+.04);ctx.quadraticCurveTo(a-wT,top,a-wT+.06,top);ctx.lineTo(a+wT-.06,top);ctx.quadraticCurveTo(a+wT,top,a+wT,top+.04);ctx.lineTo(a+wB,bot);ctx.lineTo(a-wB,bot);ctx.closePath();ctx.fillStyle=sh;ctx.fill();
  ctx.beginPath();ctx.moveTo(a+.05,top);ctx.lineTo(a+wT-.06,top);ctx.quadraticCurveTo(a+wT,top,a+wT,top+.04);ctx.lineTo(a+wB,bot);ctx.lineTo(a+.04,bot);ctx.closePath();ctx.fillStyle=shade(sh,.82);ctx.fill();
  if(front){ctx.beginPath();ctx.moveTo(a-.06,top);ctx.lineTo(a,top+.08);ctx.lineTo(a+.06,top);ctx.closePath();ctx.fillStyle=shade(w.skin,.9);ctx.fill()}
  if(w.vest){ctx.fillStyle='#c6e03a';ctx.beginPath();ctx.moveTo(a-wT+.02,top+.03);ctx.lineTo(a-.07,top+.02);ctx.lineTo(a-.07,bot);ctx.lineTo(a-wB,bot);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(a+wT-.02,top+.03);ctx.lineTo(a+.07,top+.02);ctx.lineTo(a+.07,bot);ctx.lineTo(a+wB,bot);ctx.closePath();ctx.fill();
    if(!front)ctx.fillRect(a-.07,top+.02,.14,bot-top-.02);ctx.fillStyle='#e8ecef';ctx.fillRect(a-wT+.02,top+(bot-top)*.45,wT*2-.04,.03);ctx.fillRect(a-wB,top+(bot-top)*.75,wB*2,.03)}
  ctx.fillStyle=shade(w.pants,.8);ctx.fillRect(a-wB,bot-.035,wB*2,.035);
}
function human(a,b,w,t,mode,dir){
  const H=1.0,front=dir.front,fx=dir.sx*.035,walking=mode==='walk',ph=t/1000*7*LV[w.lvl].spd+w.ph,sw=walking?Math.sin(ph):0;
  E(a,b,.32,.12,'rgba(25,20,15,.3)');
  const hip=b-.82,sho=b-1.3,hy=b-1.52;
  const leg=(dx,dl,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(a+dx-.075,hip);ctx.lineTo(a+dx+.075,hip);ctx.lineTo(a+dx+.065+dl*.3,b-.08+(dl<0?dl*.4:0));ctx.lineTo(a+dx-.065+dl*.3,b-.08+(dl<0?dl*.4:0));ctx.closePath();ctx.fill();R(a+dx-.08+dl*.3,b-.1+(dl<0?dl*.4:0),.17,.09,.03,'#1b1b1d')};
  leg(-.09,sw*.12,w.pants);leg(.09,-sw*.12,shade(w.pants,.85));
  const arm=(sx,sw2,hold)=>{const ax=a+sx*.24,hx=ax+(hold?-sx*.1:sw2*.08),hyy=hold?sho+.32:sho+.5;ctx.strokeStyle=shade(w.shirt,sx>0?.8:.95);ctx.lineWidth=.1;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ax,sho+.06);ctx.lineTo(hx,hyy);ctx.stroke();C(hx,hyy+.02,.045,w.skin)};
  const it=w.carry?w.carry.k:w.hold?Object.keys(RECIPES[w.hold.task].in)[0]:null,brk=w.state==='break';
  if(!front){arm(-1,-sw,!!it);arm(1,sw,!!it)}
  torso(a,sho,hip,w,front);
  if(front){if(!it)arm(-1,-sw,false);if(!it&&!brk)arm(1,sw,false)}
  head(a,hy,w,front,fx);
  if(!front&&(hsN(w)===1))R(a-.15,hy-.06,.3,.34,.08,w.hair);
  if(brk){arm(-1,0,false);const hx=a+.26,hyy=sho+.25;ctx.strokeStyle=shade(w.shirt,.8);ctx.lineWidth=.1;ctx.beginPath();ctx.moveTo(a+.24,sho+.06);ctx.lineTo(hx,hyy);ctx.stroke();mug(hx+.05,hyy-.02,.8);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=.02;for(let k=0;k<2;k++){const o=((t/900+k*.5)%1);ctx.beginPath();ctx.moveTo(hx+k*.05,hyy-.15-o*.25);ctx.quadraticCurveTo(hx+.06+k*.05,hyy-.22-o*.25,hx+k*.05,hyy-.3-o*.25);ctx.stroke()}}
  else if(it){R(a-.22,sho+.12,.44,.36,.04,'#b89466');R(a-.22,sho+.12,.44,.07,.03,'#9a7a50');icon(it,a,sho+.32,.5);if(front){C(a-.22,sho+.34,.045,w.skin);C(a+.22,sho+.34,.045,w.skin)}}
  if(w.state==='shelf'&&w.wait){R(a+.15,b-2.25,.7,.55,.15,'#fff');ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(a+.25,b-1.75);ctx.lineTo(a+.15,b-1.6);ctx.lineTo(a+.42,b-1.72);ctx.fill();icon(w.wait,a+.5,b-1.98,.7);txt('?',a+.76,b-2.12,.22,'#e5484d')}
}
function humanSit(a,b,w,t){
  const bob=w.state==='work'?Math.sin(t/140+w.ph)*.012:0,arm=w.state==='work'?Math.sin(t/90+w.ph)*.03:0;
  const sho=b-.62+bob,hip=b-.08,hy=b-.84+bob;
  R(a-.32,sho+.03+arm,.11,.27,.05,shade(w.shirt,.95));R(a+.21,sho+.03-arm,.11,.27,.05,shade(w.shirt,.78));
  torso(a,sho,hip,w,false);head(a,hy,w,false,0);
}
function drawSeat(w,t){
  const d=furnById(w.slot);if(d&&fRot(d)){withRot(d,v=>drawSeatAt(w,t,deskCenter0(v)));return}
  drawSeatAt(w,t,deskOf(w));
}
function drawSeatAt(w,t,s){
  const x=s.x,y=s.y+.95;
  if(w.machine){
    const busy=w.state==='work'&&!w.broken&&beltOK(w);shadowQ(x-.45,y-.3,.9,.7,.25);box(x-.42,y-.3,0,.84,.6,.35,'#3d434c','#4f5660');box(x-.25,y-.15,.35,.5,.3,.12,'#e8742c');
    const[a,b]=P(x,y,.47),an=busy?Math.sin(t/120)*.35:0;ctx.save();ctx.translate(a,b);ctx.rotate(an*.4);
    ctx.lineCap='round';ctx.strokeStyle='#c85d1e';ctx.lineWidth=.2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-.7);ctx.lineTo(.22+an*.2,-.92);ctx.stroke();ctx.strokeStyle='#e8742c';ctx.lineWidth=.15;ctx.stroke();
    C(0,0,.13,'#2b2f36');C(0,-.7,.1,'#2b2f36');R(.14+an*.2,-1.05,.24,.15,.03,'#2b2f36');R(.2+an*.2,-.92,.04,.1,.01,'#9aa0a8');R(.3+an*.2,-.92,.04,.1,.01,'#9aa0a8');ctx.restore();
    faceText('R-'+w.name.slice(-2),x,y+.3,.2,.12,'#e8742c','Y',900);
    const[c,d]=P(x+.3,y+.3,.25);C(c,d,.05,w.broken?(Math.floor(t/250)%2?'#e5484d':'#3a2020'):busy?'#2fb67c':'#f2a541');
    if(w.broken&&Math.floor(t/300)%2){C(a,b-1.45,.2,'#e5484d');txt('!',a,b-1.35,.28,'#fff')}
    if(S.sel===w.id)ring(x,y+.1,'#ff6b4a');return;
  }
  const seated=['work','idle','seat'].includes(w.state)||(w.state==='back'&&!w.path.length);
  if(G3.ok)return drawSeat3(w,t,x,y,seated);
  const[ca,cb]=P(x,y+.05,.05);ctx.strokeStyle='#1b1e23';ctx.lineWidth=.04;for(let k=0;k<5;k++){const an=k*1.257;ctx.beginPath();ctx.moveTo(ca,cb);ctx.lineTo(ca+Math.cos(an)*.28,cb+Math.sin(an)*.14);ctx.stroke()}
  box(x-.03,y-.03,.05,.06,.06,.32,'#3a3f47');
  box(x-.26,y-.22,.37,.52,.46,.08,'#22262d','#2f343c');
  if(seated){const[a,b]=P(x,y,.45);humanSit(a,b,w,t);if(w.state==='idle'&&!w.task)txt('z',a+.3,b-1.1-((t/900)%1)*.3,.26,'#1f243399')}
  box(x-.24,y+.2,.45,.48,.08,.4,'#22262d','#2f343c');
  if(seated){const[a,b]=P(x,y,.45);bars(w,a,b-1.1,t)}
  if(S.sel===w.id&&seated)ring(x,y+.1,'#ff6b4a');
}
function drawWalker(w,t){if(G3.ok)return drawWalker3(w,t);
  const[a,b]=P(w.x,w.y,0);let dx=0,dy=1;if(w.path.length){dx=w.path[0].x-w.x;dy=w.path[0].y-w.y}else if(w.state==='shelf'){dx=0;dy=-1}else if(w.state==='break'){dx=0;dy=-1}
  const sx=dx-dy,sy=(dx+dy)/2;human(a,b,w,t,w.path.length?'walk':'stand',{front:sy>=0,sx:Math.sign(sx)});bars(w,a,b-1.85,t);if(S.sel===w.id)ring(w.x,w.y,'#ff6b4a')}
/* corpo de esteira que acompanha um caminho com curvas: laterais, trilhos e ripas */
function drawBeltBody(Pp,hw,h,side,top,rail,accent,phase,slat){
  const n=Pp.length;if(n<2)return;
  const nv=[];for(let i=0;i<n;i++){const a=Pp[Math.max(0,i-1)],b=Pp[Math.min(n-1,i+1)];let dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;nv.push({x:-dy/l,y:dx/l})}
  const Lp=Pp.map((p,i)=>({x:p.x+nv[i].x*hw,y:p.y+nv[i].y*hw})),Rp=Pp.map((p,i)=>({x:p.x-nv[i].x*hw,y:p.y-nv[i].y*hw}));
  // sombra
  for(let i=1;i<n;i++)poly([P(Lp[i-1].x+.08,Lp[i-1].y+.1),P(Lp[i].x+.08,Lp[i].y+.1),P(Rp[i].x+.08,Rp[i].y+.1),P(Rp[i-1].x+.08,Rp[i-1].y+.1)],'rgba(40,25,10,.16)');
  // laterais visíveis, de trás para frente
  const faces=[];
  for(let i=1;i<n;i++){const sx=(nv[i-1].x+nv[i].x)/2,sy=(nv[i-1].y+nv[i].y)/2;
    if(sx+sy>.01)faces.push({k:Lp[i-1].x+Lp[i-1].y+Lp[i].x+Lp[i].y,e:[Lp[i-1],Lp[i]],c:shade(side,sx>sy?.7:.86)});
    if(-sx-sy>.01)faces.push({k:Rp[i-1].x+Rp[i-1].y+Rp[i].x+Rp[i].y,e:[Rp[i-1],Rp[i]],c:shade(side,-sx>-sy?.7:.86)})}
  faces.sort((a,b)=>a.k-b.k).forEach(f=>{const[a,b]=f.e;poly([P(a.x,a.y,0),P(b.x,b.y,0),P(b.x,b.y,h),P(a.x,a.y,h)],f.c);if(accent)poly([P(a.x,a.y,h-.12),P(b.x,b.y,h-.12),P(b.x,b.y,h-.07),P(a.x,a.y,h-.07)],accent)});
  // tampo
  for(let i=1;i<n;i++)poly([P(Lp[i-1].x,Lp[i-1].y,h),P(Lp[i].x,Lp[i].y,h),P(Rp[i].x,Rp[i].y,h),P(Rp[i-1].x,Rp[i-1].y,h)],top);
  // trilhos laterais
  if(rail){ctx.strokeStyle=rail;ctx.lineWidth=.045;ctx.lineJoin='round';for(const E2 of[Lp,Rp]){ctx.beginPath();E2.forEach((p,i)=>{const[a,b]=P(p.x,p.y,h+.01);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.stroke()}}
  // ripas (andam junto com a esteira)
  const L=pathLen(Pp),st=slat||.3;ctx.strokeStyle=shade(top,1.5);ctx.lineWidth=.035;
  for(let d=(phase||0)%st;d<L;d+=st){let acc=d,i=1;for(;i<n;i++){const l=Math.hypot(Pp[i].x-Pp[i-1].x,Pp[i].y-Pp[i-1].y);if(acc<=l)break;acc-=l}if(i>=n)break;
    const a=Pp[i-1],b=Pp[i],l=Math.hypot(b.x-a.x,b.y-a.y)||1,q={x:a.x+(b.x-a.x)*acc/l,y:a.y+(b.y-a.y)*acc/l},nx=-(b.y-a.y)/l,ny=(b.x-a.x)/l;
    const[x1,y1]=P(q.x+nx*hw*.85,q.y+ny*hw*.85,h+.005),[x2,y2]=P(q.x-nx*hw*.85,q.y-ny*hw*.85,h+.005);ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
}
/* pedaço inicial de um caminho, até o comprimento len */
function slicePath(Pp,len){const out=[Pp[0]];for(let i=1;i<Pp.length;i++){const a=Pp[i-1],b=Pp[i],l=Math.hypot(b.x-a.x,b.y-a.y);if(len<=l){const k=l?len/l:0;out.push({x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});return out}len-=l;out.push(b)}return out}
/* ponta da esteira enquanto ela estica: rolo + faíscas */
function growTip(Pp,hw,h,t){const e=Pp[Pp.length-1];box(e.x-hw*.7,e.y-hw*.7,0,hw*1.4,hw*1.4,h+.06,'#e8742c','#f2a541');for(let k=0;k<3;k++){const a=t/90+k*2.1,[x,y]=P(e.x+Math.cos(a)*.25,e.y+Math.sin(a)*.25,h+.1+((t/200+k)%1)*.25);C(x,y,.035,'#ffd23f')}}
function drawBelts(t){
  const list=S.workers.filter(w=>w.belt).sort((a,b)=>a.belt.tier-b.belt.tier);
  for(const w of list){const Full=beltPath(w),B=w.belt,T=BELTS[B.tier];
    if(B.grow==null)B.grow=1;const growing=B.grow<1;if(growing){B.grow=Math.min(1,B.grow+FRAME_DT/.75);if(B.grow>=1)sfx('click')}
    const Pp=growing?slicePath(Full,pathLen(Full)*(1-Math.pow(1-B.grow,3))):Full;
    drawBeltBody(Pp,.26,.2,'#7a8088','#24272c','#9aa0a8',T.c,B.ph||0,.3);
    if(growing){growTip(Pp,.26,.2,t);continue}
    if(B.tier===2&&!hasEv('apagao')){const L=pathLen(Pp);for(let d=0;d<L;d+=1.2){const q=ptAt(Pp,d);const[a,b]=P(q.x,q.y,.3);C(a,b,.04,`rgba(242,165,65,${.5+.4*Math.sin(t/200+d)})`)}}
  }
  for(const w of list){const Pp=beltPath(w),B=w.belt,L=pathLen(Pp),e=Pp[Pp.length-1],T=BELTS[B.tier];if(B.grow<1)continue;
    for(const p of B.in){const q=ptAt(Pp,p.d);box(q.x-.17,q.y-.17,.21,.34,.34,.26,'#b89466','#c9a879');const[a,b]=P(q.x,q.y+.17,.34);icon(Object.keys(RECIPES[p.task].in)[0],a,b,.42)}
    for(const p of B.out){const q=ptAt(Pp,L-p.d);box(q.x-.17,q.y-.17,.21,.34,.34,.26,'#c9a879','#d8b98a');const[a,b]=P(q.x,q.y+.17,.34);icon(p.k,a,b,.48)}
    box(e.x-.25,e.y-.25,0,.5,.5,.55,'#3d434c','#4f5660');faceY(e.x-.25,e.y+.25,.38,.5,.08,T.c);
    B.acc.forEach((a,i)=>{const[c,d]=P(e.x-.15+i*.15,e.y+.25,.22);C(c,d,.05,a?RAR[a.rar].c:'#ffffff33')});
    if(B.jam&&Math.floor(t/300)%2){const[a,b]=P(e.x,e.y,1.2);C(a,b,.2,'#e5484d');txt('!',a,b+.1,.28,'#fff')}
  }
}

function drawAquarium(f,t){const ax=f.x+.3,ay=f.y+.22;shadowQ(ax,ay,1.4,.6);box(ax,ay,0,1.4,.55,.5,'#6e4a30');
  ctx.globalAlpha=.75;box(ax,ay,.5,1.4,.55,.7,'#7fd3e6');ctx.globalAlpha=1;floorQ(ax,ay,1.4,.55,'#e7d29a',.52);
  for(let f=0;f<3;f++){const fx=ax+.2+((t/1500+f*.37)%1)*1,[a,b]=P(fx,ay+.55,.75+f*.13);E(a,b,.09,.055,['#ff6b4a','#ffd23f','#8d6cd9'][f])}
  const[a,b]=P(ax+.3,ay+.55,.7+((t/700)%1)*.4);C(a,b,.03,'#ffffffaa')}
function bars(w,a,hy,t){
  if(w.energy<25&&w.state!=='break'){ctx.fillStyle='#7fc8f8';ctx.beginPath();const dx=a+.28,dy=hy+((t/700)%1)*.15;ctx.moveTo(dx,dy-.1);ctx.quadraticCurveTo(dx+.07,dy,dx,dy+.05);ctx.quadraticCurveTo(dx-.07,dy,dx,dy-.1);ctx.fill()}
  if(w.state==='break'||w.energy<40){R(a-.25,hy-.1,.5,.08,.03,'#00000066');R(a-.25,hy-.1,.5*w.energy/100,.08,.03,w.energy<25?'#e5484d':w.energy<50?'#f2a541':'#2fb67c')}
}
function drawLockedLabels(){if(ZONEB)return;
  const z=S.zone+1;if(z>=ZONES.length)return;const Z=ZONES[z],cx=(Z.x0+Z.x1)/2,[a,b]=P(cx,4.5,0);
  R(a-1.9,b-.82,3.8,1.72,.28,'#ffffffe6');txt(Z.n,a,b-.22,.4,'#1f2433');txt('Expandir · '+fmt(Z.cost),a,b+.2,.26,'#6b6f7b','center',600);
  txt(`+${DESK_CAP[z]-DESK_CAP[z-1]} bancadas · ${ZONE_PERK[z].replace('libera ','')}`,a,b+.56,.22,'#f2622a','center',800);
}
function draw(t){
  const v=view();U=v.s;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(v.s,0,0,v.s,v.ox,v.oy);
  zoneTick(t,FRAME_DT||.016);// obra da área nova (anim.js)
  wxTick(FRAME_DT||.016);drawGround(t,v);wxGround(t);/* clima (anim.js) */
  ENV_T=t;envBehind();
  drawFloor(t);if(BUILD.on)drawBuildGrid();drawWalls(t);drawBelts(t);
  // objetos internos ordenados por profundidade
  const L=[];const occ=new Map(S.workers.map(w=>[w.slot,w]));
  const bx=shelfBoxes();
  S.furn.forEach(f=>{if(BUILD.on&&BUILD.move===f.id)return;const c=fCenter(f),k=c.x+c.y;
    if(f.t==='shelf'){const i=furnOf('shelf').indexOf(f);L.push({k:k+.4,f:()=>popWrap(f,t,()=>withRot(f,v=>drawShelf(v,bx.slice(i*15,i*15+15))))})}
    else if(f.t==='desk'){const s=deskCenter(f),st=deskSeat(f),w=occ.get(f.id);
      L.push({k:s.x+s.y,f:()=>popWrap(f,t,()=>withRot(f,v=>drawDeskAt(deskCenter0(v),w,t)))});
      if(w)L.push({k:st.x+st.y,f:()=>drawSeat(w,t)});
      else if(!BUILD.on)L.push({k:Math.max(k,st.x+st.y)+.1,f:()=>{const[a,b]=P(c.x,c.y,1.25);R(a-.8,b-.24,1.6,.4,.14,'#ffffffe6');txt('+ Contratar',a,b+.06,.26,'#c85d1e','center',800)}})}
    else L.push({k:f.t==='aquario'?k+.3:k,f:()=>popWrap(f,t,()=>withRot(f,v=>drawFurnAt(v,t,true)))});
  });
  L.push({k:1.2+UH-.8,f:drawDockPile});
  L.push({k:2.15+8.2,f:()=>plantAt(2.15,8.2,1)});
  if(S.active.some(o=>o.contra))L.push({k:9.3+.5,f:()=>{box(1.85,7.6,0,.5,.45,.42,'#3a2f28');txtW('?',2.1,8.05,.5,.3,'#ffd23f')}});
  S.workers.forEach(w=>{if(w.machine)return;const seated=['work','idle','seat'].includes(w.state)||(w.state==='back'&&!w.path.length);if(!seated)L.push({k:w.x+w.y+.05,f:()=>drawWalker(w,t)})});
  L.sort((a,b)=>a.k-b.k).forEach(o=>o.f());
  if(BUILD.on)drawBuild(t);
  drawLockedLabels();
  drawFrontWalls();
  // frente: caminhão, postes, árvores da frente, carro
  const off=hasEv('apagao'),h=S.hour+S.hacc/hourLen();let night=nightAt(h);if(off)night=Math.max(night,.3);
  const front=[];stepTrucks(t);TRUCKS.forEach(v=>{front.push({k:vKey(v),f:()=>drawVehicle(v,t)});/* no pátio do depósito: depois dos carros (ver envKey) */if(v.ph==='stop')front.push({k:dockDoor(Math.max(0,v.dockI))+UH,f:()=>drawRamp(v)});if(v.ph==='astop')front.push({k:100+ANX_DOOR+BAYY+1.5,f:()=>drawRamp(v)})});for(const x of LAMPS)front.push({k:x+ROAD0-.2+laneK(ROAD0-.2),f:()=>drawLamp(x,ROAD0-.2,lampOn(x,night,t)>.5)});
  envFront(front,night);factoryYard(front);
  stepCars(FRAME_DT||.016);CARS.forEach(c=>front.push({k:c.y+60,f:()=>drawCarObj(c)}));if(S)front.push({k:100+UH+40,f:()=>drawAnnex(t)});/* depósito: do outro lado da rua, depois dos carros (ver envKey) */
  front.sort((a,b)=>a.k-b.k).forEach(o=>o.f());envSky(night);
  // luz
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  if(hasEv('calor')&&!S.decor.has('ar')){ctx.fillStyle='rgba(255,120,40,.07)';ctx.fillRect(0,0,cv.width,cv.height)}
  {const dk=duskAt(h);if(dk>.01){ctx.fillStyle=`rgba(255,132,60,${(.11*dk).toFixed(3)})`;ctx.fillRect(0,0,cv.width,cv.height)}}// pôr do sol
  if(night){ctx.fillStyle=`rgba(18,22,58,${night})`;ctx.fillRect(0,0,cv.width,cv.height)}
  wxOverlay(t);
  ctx.restore();
  const lit=Math.max(night,wxC*.32);
  if(lit>.02){ctx.globalCompositeOperation='lighter';
    const glow=(x,y,z,r,c)=>{const[a,b]=P(x,y,z);const g=ctx.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(a-r,b-r,r*2,r*2)};
    for(const x of LAMPS){const k=lampOn(x,night,t);if(k)glow(x+.45,ROAD0-.2,2.5,2.4,`rgba(255,220,140,${night*.75*k})`)}envGlow(night,glow);factoryGlow(night,glow);
    if(!off){S.workers.forEach(w=>{if(w.machine)return;const s=deskOf(w);glow(s.x-.6,s.y-.1,1.2,1.7,`rgba(255,200,120,${lit*.75})`)});
      if(S.decor.has('rgb'))glow(9,0,2.2,6,`hsla(${(t/12)%360},90%,60%,${night*.35})`)}
    ctx.globalCompositeOperation='source-over'}
  if(!BUILD.on)drawTalk();
  floaters=floaters.filter(f=>f.life>0);
  for(const f of floaters){ctx.globalAlpha=Math.min(1,f.life*1.6);const[a,b]=P(f.x,f.y,1.2+(1-f.life)*.9);txt(f.txt,a,b,f.small?.26:.42,f.col,'center',700,'#fff');f.life-=.011}
  ctx.globalAlpha=1;
}
let last=performance.now(),rt=0,FRAME_DT=.016;
function loop(t){
  const dt=Math.min(.1,(t-last)/1000);last=t;
  if(S&&S.demo){/* câmera fora do jogo: atravessa a fábrica devagar, da garagem ao galpão e volta (80 s a volta inteira) */
    const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(HOME.t0==null)HOME.t0=t;
    const z=(t-HOME.t0)/1000,u=rm?.55:(1-Math.cos(z*2*Math.PI/HOME.T))/2,[ax,ay]=HOME.a,[bx,by]=HOME.b;
    CAM.x=ax+(bx-ax)*u-4.6;CAM.y=ay+(by-ay)*u-5.7;CAM.z=(isMob()?2:1.45)+(rm?0:Math.sin(z/9)*.03)}
  /* simulação: avança o jogo (e a fábrica de vitrine) em passos de no máximo 0,05 s */
  if(!S.over&&S.speed){let left=dt*S.speed;while(left>0){const d=Math.min(.05,left);step(d);left-=d;if(S.over)break}}
  FRAME_DT=dt;if(CAMGO&&S&&!S.demo)camGlideStep(dt);
  if(G3.ok){G3.actors.forEach((a,id)=>{if(!S.workers.some(w=>w.id===id)){G3.actors.delete(id);return}const walking=a.mode==='Walk'||a.mode==='Run';animatePerson(a,walking&&!S.speed?0:dt)});if(S.cheer>0)S.cheer-=dt*(S.speed||1)}
  let shx=0,shy=0;if(SHAKE>.002){shx=(Math.random()-.5)*SHAKE;shy=(Math.random()-.5)*SHAKE*.7;SHAKE*=Math.exp(-dt*10)}else SHAKE=0;
  CAM.x+=shx;CAM.y+=shy;draw(t);CAM.x-=shx;CAM.y-=shy;rt+=dt;if(rt>.2){rt=0;refresh()}
  tutSpot();
  requestAnimationFrame(loop);
}

const angDiff=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
function turnTo(A,target){A.rot+=angDiff(A.rot,target)*Math.min(1,FRAME_DT*9)}
function drawWalker3(w,t){
  const A=g3Actor(w);let dx=0,dy=1;if(w.path.length){dx=w.path[0].x-w.x;dy=w.path[0].y-w.y}else if(w.state==='shelf'){dx=0;dy=-1}else if(w.state==='break'){dx=0;dy=-1}
  if(Math.hypot(dx,dy)>.01)turnTo(A,Math.atan2(dx,dy));
  const v=w.path.length?walkSpd(w)*(S.speed||0):0,cheer=S.cheer>0&&!w.path.length;
  const it=w.carry?w.carry.k:w.hold?Object.keys(RECIPES[w.hold.task].in)[0]:null;
  A.carry=!!it&&w.state!=='break';
  if(v>3.1)G3.play(A,'Run',v);else if(v>0)G3.play(A,'Walk',v);else G3.play(A,cheer?'Clap':'Idle',1);
  const[a,b]=P(w.x,w.y,0);E(a,b,.3,.13,'rgba(25,20,15,.3)');
  g3Draw(A.o,w.x,w.y,0,1.0,1.2,A.rot);
  if(w.state==='break'){const[c,e]=P(w.x+.12,w.y+.12,1.0);mug(c,e,.8);ctx.strokeStyle='#ffffffaa';ctx.lineWidth=.02;for(let k=0;k<2;k++){const o=((t/900+k*.5)%1);ctx.beginPath();ctx.moveTo(c+k*.05,e-.15-o*.25);ctx.quadraticCurveTo(c+.06+k*.05,e-.22-o*.25,c+k*.05,e-.3-o*.25);ctx.stroke()}}
  else if(it){const[c,e]=P(w.x,w.y,2.0);R(c-.24,e-.22,.48,.42,.12,'#ffffffe6');icon(it,c,e-.01,.55)}
  if(w.state==='shelf'&&w.wait){R(a+.15,b-2.25,.7,.55,.15,'#fff');ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(a+.25,b-1.75);ctx.lineTo(a+.15,b-1.6);ctx.lineTo(a+.42,b-1.72);ctx.fill();icon(w.wait,a+.5,b-1.98,.7);txt('?',a+.76,b-2.12,.22,'#e5484d')}
  bars(w,a,b-1.9,t);if(S.sel===w.id)ring(w.x,w.y,'#ff6b4a');
}
function drawSeat3(w,t,x,y,seated){
  const[ca,cb]=P(x,y+.05,.05);ctx.strokeStyle='#1b1e23';ctx.lineWidth=.04;for(let k=0;k<5;k++){const an=k*1.257;ctx.beginPath();ctx.moveTo(ca,cb);ctx.lineTo(ca+Math.cos(an)*.28,cb+Math.sin(an)*.14);ctx.stroke()}
  box(x-.03,y-.03,.05,.06,.06,.32,'#3a3f47');box(x-.26,y-.22,.37,.52,.46,.08,'#22262d','#2f343c');
  const back=()=>box(x-.24,y+.2,.45,.48,.08,.3,'#22262d','#2f343c');
  const bn=ROT?rotN(0,1):{x:0,y:1},backFirst=bn.x+bn.y<0;if(backFirst)back();
  if(seated){const A=g3Actor(w);A.carry=false;const R0=ROT,p=R0?rotAbout(R0.c,R0.r,{x,y:y+.08}):{x,y:y+.08};turnTo(A,Math.PI-(R0?R0.r:0)*Math.PI/2);G3.play(A,w.state==='work'?'Type':'Sit',1);ROT=null;g3Draw(A.o,p.x,p.y,0,1.0,1.2,A.rot);ROT=R0}
  if(!backFirst)back();
  if(seated){const[a,b]=P(x,y,.45);if(w.state==='idle'&&!w.task)txt('z',a+.3,b-1.2-((t/900)%1)*.3,.26,'#ffffffcc');bars(w,a,b-1.3,t)}
  if(S.sel===w.id&&seated)ring(x,y+.1,'#ff6b4a');
}
let SEATZ=0;

/* ---------- balões de fala e nome ao passar o mouse ---------- */
let HOVER=null;
function headOf(w){const seated=['work','idle','seat'].includes(w.state)||(w.state==='back'&&!w.path.length);const p=w.machine||seated?seat(w):w;return{x:p.x,y:p.y,z:w.machine?1.5:seated?1.55:1.95}}
function bubble(a,b,lines,bg,fg){
  const sz=.3,wd=Math.max(...lines.map(l=>l.length))*sz*.5+.4,ht=lines.length*sz*1.2+.2;
  ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(a-.1,b-.02);ctx.lineTo(a,b+.16);ctx.lineTo(a+.12,b-.02);ctx.fill();
  R(a-wd/2,b-ht,wd,ht,.14,bg);lines.forEach((l,i)=>txt(l,a,b-ht+.09+sz*(i+.95)*1.2,i?sz*.8:sz,i?fg+'bb':fg,'center',i?700:800));
}
function drawTalk(){
  const dt=FRAME_DT*(S.speed?1:0);
  for(const w of S.workers){const hv=HOVER===w.id;
    if(w.say){w.say.life-=dt;if(w.say.life<=0)w.say=null}
    if(!hv&&!w.say&&!w.ask)continue;const h=headOf(w),[a,b]=P(h.x,h.y,h.z);
    if(hv){const T=TRAITS[w.trait];bubble(a,b-.05,[w.name,w.machine?'Máquina':(T?T.n:'')+` · ${LVN[w.lvl]}`],'#1f2433f0','#ffffff')}
    else if(w.say){ctx.globalAlpha=Math.min(1,w.say.life*2);bubble(a,b-.05,[w.say.t],'#fffdf7f2','#1f2433');ctx.globalAlpha=1}
    else if(w.ask){const[c,d]=P(h.x,h.y,h.z+.2);C(c,d-.1,.17,'#f2c94c');txt('$',c,d-.03,.22,'#1f2433','center',900)}
  }
}
cv.addEventListener('pointermove',e=>{if(!S||BUILD.on){HOVER=null;return}const r=cv.getBoundingClientRect(),q=toIso(e.clientX-r.left,e.clientY-r.top);let best=null,bd=.55;
  for(const w of S.workers){const h=headOf(w),[a,b]=P(h.x,h.y,h.z*.6),d=Math.hypot(a-q.X,(b-q.Y)*.8);if(d<bd){bd=d;best=w.id}}HOVER=best;cv.style.cursor=best!=null?'pointer':''});
cv.addEventListener('pointerleave',()=>{HOVER=null});
