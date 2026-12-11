/* ================= animações =================
   Anoitecer e amanhecer suaves com as luzes acendendo uma a uma, carros que freiam atrás dos caminhões,
   móvel caindo no lugar com poeira e a obra da área nova quando a oficina é expandida.
   Os efeitos (poeira, faísca, confete, faixa) usam as partículas do depósito (ANXFX, build.js). */

/* ---------- luz do dia ---------- */
const sm01=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
/* escuridão da noite (0 a .45) contínua: escurece das 17h36 às 20h12 e clareia das 5h às 7h */
function nightAt(h){if(h>=20.2||h<5)return .45;if(h>=17.6)return .45*sm01((h-17.6)/2.6);if(h<7)return .45*(1-sm01((h-5)/2));return 0}
/* tom alaranjado do pôr do sol e do nascer do sol */
function duskAt(h){return Math.max(0,1-Math.abs(h-18.3)/1.5,.8*(1-Math.abs(h-6.1)/1.1))}
/* cada luz acende num ponto diferente do anoitecer e pisca um instante ao ligar (0 apagada, 1 acesa) */
function lampOn(id,night,t){const thr=.04+hsh(id*1.31,7.7)*.17,k=(night-thr)/.035;if(k<=0)return 0;if(k>=1)return 1;return Math.sin((t||0)/45+id*5.1)>-.1?1:.12}
const hexRgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mixHex=(a,b,u)=>{const A=hexRgb(a),B=hexRgb(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*u).toString(16).padStart(2,'0')).join('')};
/* céu refletido nas janelas, misturando as cores entre os horários */
const SKY_K=[[0,'#16204a','#2b3a74'],[5,'#16204a','#2b3a74'],[6.1,'#f6b3a0','#ffe0b8'],[7.3,'#8fd3ff','#c9ecff'],[16.9,'#8fd3ff','#c9ecff'],[18.3,'#ff9a6b','#ffd29a'],[19.9,'#16204a','#2b3a74'],[24,'#16204a','#2b3a74']];
function skyAt(h){for(let i=1;i<SKY_K.length;i++)if(h<SKY_K[i][0]){const[a,a1,a2]=SKY_K[i-1],[b,b1,b2]=SKY_K[i],u=sm01((h-a)/(b-a));return[mixHex(a1,b1,u),mixHex(a2,b2,u)]}return[SKY_K[0][1],SKY_K[0][2]]}

/* ---------- carros da rua: andam sozinhos, mas freiam atrás de caminhão (com luz de freio) ---------- */
const CARS=[{y:ROAD0+2.55,dir:1,vmax:8.3,x:-30,v:8.3,n:0,wait:0,br:0},{y:ROAD0+4.25,dir:-1,vmax:9.5,x:UW+35,v:9.5,n:1,wait:3,br:0}];
/* distância livre até o caminhão mais próximo na frente, na mesma faixa */
function carGap(c){let best=99;const fr=c.x+c.dir*.95;
  for(const v of TRUCKS){const hl=vLen(v)/2,hw=.74,s=Math.abs(Math.sin(v.rot||0)),co=Math.abs(Math.cos(v.rot||0)),dx=s*hl+co*hw,dy=co*hl+s*hw;
    if(Math.abs(v.y-c.y)>dy+.45)continue;const g=c.dir>0?(v.x-dx)-fr:fr-(v.x+dx);if(g>-1.5&&g<best)best=g}
  return best}
function stepCars(dt){for(const c of CARS){if(c.wait>0){c.wait-=dt;continue}
  const g=carGap(c),tg=c.vmax*Math.max(0,Math.min(1,(g-.7)/5)),dv=tg-c.v;
  const v0=c.v;c.v=Math.max(0,c.v+Math.max(-18*dt,Math.min(5*dt,dv)));const brk=(v0-c.v)/Math.max(dt,1e-3)>1||(c.v<.3&&g<3);// freando: luz de freio acende
  c.br=brk?Math.min(1,c.br+dt*10):Math.max(0,c.br-dt*2.5);c.x+=c.dir*c.v*dt;
  if(c.dir>0?c.x>UW+33:c.x<-35){c.x=c.dir>0?-32:UW+37;c.n++;c.v=c.vmax;c.wait=.5+Math.random()*4}}}
function drawCarObj(c){if(c.wait>0)return;
  if(G3.ok&&G3.car.length){shadowQ(c.x-.9,c.y-.4,1.9,.8,.3);g3Draw(G3.car[c.n%G3.car.length],c.x,c.y,0,1.7,1.2,c.dir>0?Math.PI/2:-Math.PI/2)}
  else if(c.dir>0)drawCar2D(c.x-.85,c.y-.35);else return;
  if(c.br>.05)for(const s of[-.26,.26]){const[a,b]=P(c.x-c.dir*.93,c.y+s,.36);C(a,b,.14,`rgba(255,70,50,${.22*c.br})`);C(a,b,.065,`rgba(255,60,45,${.95*c.br})`)}}

/* ---------- móvel caindo no lugar ---------- */
const PLACEFX=new Map();
function placeFx(f,big){PLACEFX.set(f.id,{t0:performance.now(),big,land:false})}
function popWrap(f,t,fn){const p=PLACEFX.get(f.id);if(!p)return fn();
  const fall=p.big?.28:0,e=Math.max(0,(t-p.t0)/1000);if(e>=fall+.45){PLACEFX.delete(f.id);return fn()}
  const c=fCenter(f),[a,b]=P(c.x,c.y,0);let dy=0,sx=1,sy=1;
  if(e<fall){const u=e/fall,Z=fSize(f.t,fRot(f)),r=Math.min(1,Math.max(.35,(Z.w+Z.h)/3));dy=-2.2*(1-u*u);ctx.save();ctx.globalAlpha=.28*u;E(a,b,.75*r,.36*r,'#1f2433');ctx.restore()}
  else{if(!p.land){p.land=true;landDust(f,p.big)}const v=(e-fall)/.45,k=Math.sin(v*Math.PI*2.4)*Math.exp(-v*4)*(p.big?1:.6);sy=1-.2*k;sx=1+.12*k}
  ctx.save();ctx.translate(a,b+dy);ctx.scale(sx,sy);ctx.translate(-a,-b);fn();ctx.restore()}
function landDust(f,big){const Z=fSize(f.t,fRot(f)),x0=f.x,y0=f.y,cx=x0+Z.w/2,cy=y0+Z.h/2;
  const small=Z.w*Z.h<1.3;for(const[u,v]of small?[[.1,.9],[.9,.9],[.95,.15]]:[[0,0],[1,0],[0,1],[1,1],[.5,1.05],[1.05,.5]]){anxPuff(x0+Z.w*u,y0+Z.h*v,0,0);if(small)ANXFX[ANXFX.length-1].r*=.6}
  if(big){ANXFX.push({k:'ring',x:cx,y:cy,r0:.2,r1:1.4,life:0,max:.35});anxChips(cx,cy,3);SHAKE=Math.max(SHAKE,.05);sfx('thud')}}

/* ---------- obra da área nova (expandir a oficina) ----------
   fita zebrada sai da frente para o fundo → piso vira em onda → janelas acendem → a mureta da doca nova afunda,
   as balizas sobem e a vaga é pintada → festa com confete e faixa. */
let ZONEB=null;const ZT={tape:.05,floor:.35,wave:.9,dock:1.5,fin:2.35,end:3.4};
function zoneStart(z){const Z=ZONES[z];ZONEB={z,t0:null,f:{},e:-1,wait:0};camGlide((Z.x0+Z.x1)/2+.3,UH/2+.8,1.35)}
function zoneTick(t,dt){const B=ZONEB;if(!B)return;
  if(B.t0==null){B.wait+=dt;if(!CAMGO||(CAMGO.d!=null&&CAMGO.d<.8)||B.wait>.9){B.t0=t;sfx('expand')}}
  B.e=B.t0==null?-1:(t-B.t0)/1000;if(B.e>=0)zoneCues(B.e)}
const zTileT=(Z,x,y)=>ZT.floor+ZT.wave*Math.max(0,x+.75-Z.x0)/(Z.x1-Z.x0)+hsh(x,y)*.06+y*.012;
const zWinT=(Z,x)=>ZT.floor+ZT.wave*(x-Z.x0)/(Z.x1-Z.x0)+.18;
const zTapeT=k=>ZT.tape+(UH-k*.5)/UH*.42;
const zDock=()=>ZONEB&&ZONEB.z<DOCKX.length?ZONEB.z:-1;
/* docas que aparecem abertas: a nova só abre na hora dela */
const nDocksVis=()=>zDock()>=0&&ZONEB.e<ZT.dock?nDocks()-1:nDocks();
function zoneCues(e){const B=ZONEB,Z=ZONES[B.z],cx=(Z.x0+Z.x1)/2,cy=UH/2,cue=(k,at,fn)=>{if(e>=at&&!B.f[k]){B.f[k]=1;fn()}};
  for(let k=0;k<UH*2;k++)cue('t'+k,zTapeT(k),()=>{anxChips(Z.x0,k*.5+.25,2);if(k%4===0)anxPuff(Z.x0,k*.5+.25,0,0)});
  if(e>ZT.floor&&e<ZT.floor+ZT.wave){const xw=Z.x0+(e-ZT.floor)/ZT.wave*(Z.x1-Z.x0);for(let i=0;i<3;i++)ANXFX.push({k:'glow',x:xw+rnd(-.25,.25),y:rnd(.2,UH-.2),z:.05,life:0,max:.45})}
  FWIN_X.filter(x=>x>Z.x0&&x<Z.x1).forEach(x=>cue('w'+x,zWinT(Z,x),()=>{anxStar(x,.08,1.6);sfx('pop')}));
  const di=zDock();
  if(di>=0){const d=dockDoor(di);
    cue('dock',ZT.dock,()=>{for(const dx of[-.35,0,.35])anxPuff(d+dx,UH+.2,0,1);anxChips(d,UH+.15,6);SHAKE=Math.max(SHAKE,.1);sfx('thud')});
    cue('boll',ZT.dock+.22,()=>{anxSparks(d-.5,UH+.1,.6,6);anxSparks(d+.5,UH+.1,.6,6);sfx('click')});
    cue('paint',ZT.dock+.45,()=>{anxStar(DOCKX[di]+1.6,UH+.9,.4);anxStar(DOCKX[di]+.3,UH+.5,.3)})}
  cue('fin',ZT.fin,()=>{ANXFX.push({k:'ring',x:cx,y:cy,r0:.4,r1:9,life:0,max:.7});ANXFX.push({k:'ring',x:cx,y:cy,r0:.2,r1:6,life:-.1,max:.55});
    for(let i=0;i<120;i++)anxConf(rnd(Z.x0+.3,Z.x1-.3),rnd(.3,UH-.3),rnd(2,3.2));for(const[x,y]of[[Z.x0,0],[Z.x1,0],[Z.x0,UH],[Z.x1,UH]])anxStar(x,y,WALL);
    ANXFX.push({k:'banner',x:cx,y:cy,z:WALL+1.2,life:0,max:2.1,str:Z.n.toUpperCase()+' ABERTO!'});SHAKE=Math.max(SHAKE,.18);sfx('ach')});
  if(e>=ZT.end)ZONEB=null}
/* chão da área: ladrilhos ainda bloqueados, os que estão virando (crescem com brilho) e a fita zebrada */
function zoneFloorFx(){const B=ZONEB;if(!B)return;const Z=ZONES[B.z],e=B.e;
  for(let gx=Math.floor(Z.x0/1.5)*1.5;gx<Z.x1-.01;gx+=1.5)for(let y=0;y<UH-.01;y+=1.5){const x=Math.max(gx,Z.x0),w=Math.min(gx+1.5,Z.x1)-x,d=Math.min(1.5,UH-y);if(w<=.01)continue;
    const u=(e-zTileT(Z,gx,y))/.24;if(u>=1)continue;
    floorQ(x,y,w,d,'#8f8b82');if(hsh(gx,y)<.4&&gx>=Z.x0)floorQ(x+.2,y+.3,Math.min(.9,w-.2),.6,'#878379');
    if(u>0){const s=easeBack(u),f=hsh(gx,y),ww=w*s,dd=d*s,xx=x+(w-ww)/2,yy=y+(d-dd)/2;floorQ(xx,yy,ww,dd,f<.33?'#a6a39b':f<.66?'#adaaa2':'#a3a098');
      ctx.save();ctx.globalAlpha=(1-u)*.75;floorQ(xx,yy,ww,dd,'#eef7ff');ctx.restore()}}
  for(let k=0;k<UH*2;k++)if(e<zTapeT(k))floorQ(Z.x0-.05,k*.5,.1,.5,k%2?'#e2b93b':'#2b2b2b')}
/* parede do fundo: sombra de área bloqueada some aos poucos; janela só acende quando a onda chega, com um brilho */
function zoneWallShade(){if(!ZONEB)return;const Z=ZONES[ZONEB.z],a=.25*(1-clamp01((ZONEB.e-.45)/.7));if(a>0)faceY(Z.x0,0,0,Z.x1-Z.x0,WALL,`rgba(60,55,50,${a.toFixed(3)})`)}
const zWinLit=x=>{if(!ZONEB)return true;const Z=ZONES[ZONEB.z];return!(x>Z.x0&&x<Z.x1)||ZONEB.e>=zWinT(Z,x)};
function zWinGlint(x){if(!ZONEB)return;const Z=ZONES[ZONEB.z];if(!(x>Z.x0&&x<Z.x1))return;const g=(ZONEB.e-zWinT(Z,x))/.45;if(g<=0||g>=1)return;
  const Q=(u,z)=>P(u,0,z),a=x-.84,w=1.68,z=1.21,h=.73;ctx.save();ctx.beginPath();[Q(a,z),Q(a+w,z),Q(a+w,z+h),Q(a,z+h)].forEach(([p,q],i)=>i?ctx.lineTo(p,q):ctx.moveTo(p,q));ctx.closePath();ctx.clip();
  const gx=a-.6+(w+1.2)*g;ctx.globalAlpha=.8;poly([Q(gx,z-.2),Q(gx+.22,z-.2),Q(gx+.22,z+h+.2),Q(gx,z+h+.2)],'#ffffff');poly([Q(gx+.32,z-.2),Q(gx+.4,z-.2),Q(gx+.4,z+h+.2),Q(gx+.32,z+h+.2)],'#ffffff');ctx.restore()}
/* altura das balizas da doca nova (0 a 1, com um passinho a mais) e a mureta que afunda no vão */
const zBollard=i=>i===zDock()?Math.max(0,easeBack((ZONEB.e-ZT.dock-.2)/.3)):1;
function zoneDockWall(){const di=zDock();if(di<0)return;const u=(ZONEB.e-ZT.dock)/.4;if(u<0||u>=1)return;const d=dockDoor(di),h=.55*(1-u*u);
  box(d-.45,UH,0,.9,.22,h,'#4f6d8a','#3a3f47');for(let x=d-.35;x<d+.45;x+=.2)faceY(x,UH+.22,0,.04,h,'#45627e')}
/* pintura da vaga nova aparecendo */
const zDockPaint=i=>i===zDock()?clamp01((ZONEB.e-ZT.dock-.3)/.45):1;

/* ===================== clima: céu fechado, sombra de nuvem, chuva, poças e guarda-chuvas ===================== */
let wxR=0,wxC=0,wxWet=0;
const fr=v=>{const s=Math.sin(v)*43758.5453;return s-Math.floor(s)};
/* chão molhado: durante a chuva e secando por 3 horas depois */
function wetAt(h){const w=S&&S.wx;if(!w||w.t!=='chuva'||h<w.a)return 0;return h<w.b?Math.min(1,(h-w.a)/.6):Math.max(0,1-(h-w.b)/3)}
function wxTick(dt){if(!S||S.demo){wxR=wxC=wxWet=0;return}const h=S.hour+S.hacc/hourLen(),k=Math.min(1,dt*1.5);
  wxR+=(rainAt(h)-wxR)*k;wxC+=(cloudAt(h)-wxC)*k;wxWet+=(wetAt(h)-wxWet)*k}
const skyWx=s=>wxC>.01?s.map(c=>mixHex(c,'#7d8696',wxC*.6)):s;
const PUDDLES=[[-11,ROAD0+3.2,.8],[-5.5,ROAD0+1.3,1],[3.5,ROAD0+3.5,.8],[10.5,ROAD0+1.8,1.1],[18.5,ROAD0+4.0,.9],[26,ROAD0+2.5,1],[33,ROAD0+1.4,.9],
  [6.5,(CURB+THRU)/2,.75],[13.8,THRU+.3,.8],[-2,SIDE_Y+.3,.6],[22.5,SIDE_Y-.15,.7],[29,SIDE_Y+.25,.55]];
function wxGround(t){if(wxWet<.02)return;
  for(const[x,y,s]of PUDDLES){if(!onScr(x,y))continue;const[a,b]=P(x,y,0),k=s*(.45+.55*wxWet);
    ctx.fillStyle=`rgba(140,162,196,${(.24*wxWet).toFixed(3)})`;ctx.beginPath();ctx.ellipse(a,b,.95*k,.42*k,0,0,7);ctx.fill();
    ctx.fillStyle=`rgba(232,240,255,${(.14*wxWet).toFixed(3)})`;ctx.beginPath();ctx.ellipse(a-.22*k,b-.09*k,.36*k,.09*k,0,0,7);ctx.fill();
    if(wxR>.15)for(let j=0;j<3;j++){const ph=(t/650+j/3+fr(x*3.1+y))%1,ox=(fr(x+j*7.7)-.5)*.9*k,oy=(fr(y+j*3.3)-.5)*.35*k;
      ctx.strokeStyle=`rgba(235,242,255,${(.55*(1-ph)*wxR).toFixed(3)})`;ctx.lineWidth=.022;ctx.beginPath();ctx.ellipse(a+ox,b+oy,.28*ph*k+.02,.12*ph*k+.01,0,0,7);ctx.stroke()}}}
/* guarda-chuva por cima de quem anda na calçada (a figura é 3D, o guarda-chuva é desenhado por cima) */
const UMB=['#e5484d','#3d9bd1','#f2a541','#2fb67c','#8d6cd9','#1f2433','#ff6b4a'];
function umbrella(n,x,y){if(wxR<.25)return;if(n.umb===undefined)n.umb=Math.random()<.8?pick(UMB):null;if(!n.umb)return;
  const[a,b]=P(x,y,2.0),[c,d]=P(x+.05,y+.05,1.1),o=Math.min(1,(wxR-.25)*3),rx=.82,ry=.5;ctx.save();ctx.globalAlpha=o;
  ctx.strokeStyle='#2a2f3a';ctx.lineWidth=.035;ctx.beginPath();ctx.moveTo(a,b-ry);ctx.lineTo(c,d);ctx.stroke();
  ctx.fillStyle=n.umb;ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,Math.PI,0);
  for(let i=4;i>=0;i--){const x0=a-rx+i*rx*.4;ctx.quadraticCurveTo(x0+rx*.2,b-.07,x0,b)}ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffffff38';ctx.beginPath();ctx.ellipse(a-.24,b-.28,.26,.11,-.35,0,7);ctx.fill();
  ctx.strokeStyle='#00000030';ctx.lineWidth=.022;for(const u of[-.4,0,.4]){ctx.beginPath();ctx.moveTo(a,b-ry);ctx.quadraticCurveTo(a+u*rx*.55,b-ry*.55,a+u*rx,b);ctx.stroke()}
  C(a,b-ry-.03,.035,'#2a2f3a');ctx.restore()}
/* por cima de tudo, em pixels da tela: céu fechado, sombra de nuvem e os pingos */
function wxOverlay(t){if(wxC<.01&&wxR<.01)return;const W=cv.width,H=cv.height;
  ctx.fillStyle=`rgba(56,66,86,${(.17*wxC+.08*wxR).toFixed(3)})`;ctx.fillRect(0,0,W,H);
  if(wxC>.05&&wxR<.6)for(let i=0;i<3;i++){const R=Math.max(W,H)*.42,x=((t*.018*(1+i*.3)+i*W*.53)%(W+2*R))-R,y=H*(.2+.32*i);
    const g=ctx.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,`rgba(30,38,56,${(.13*wxC*(1-wxR)).toFixed(3)})`);g.addColorStop(1,'rgba(30,38,56,0)');ctx.fillStyle=g;ctx.fillRect(x-R,y-R,2*R,2*R)}
  if(wxR>.01){const n=Math.round(380*wxR*Math.min(1.8,W*H/1.6e6));ctx.strokeStyle=`rgba(214,226,244,${(.55*wxR).toFixed(3)})`;ctx.lineWidth=Math.max(1,W/1500);
    /* sem chuva dentro da oficina (a câmera corta o telhado, mas lá dentro está seco) */
    const v=view(),pt=(x,y,z)=>{const[a,b]=P(x,y,z);return[v.ox+a*v.s,v.oy+b*v.s]};ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);
    [pt(0,UH,2.6),pt(0,0,2.6),pt(UW,0,2.6),pt(UW,UH,0),pt(0,UH,0)].forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.clip('evenodd');ctx.beginPath();
    for(let i=0;i<n;i++){const h1=fr(i*12.9898),h2=fr(i*78.233),h3=fr(i*39.425),L=H*(.02+.014*h3),y=(h2*H*1.25+t*H*(.85+.45*h3)/850)%(H*1.25)-H*.12,x=((h1*W*1.15+y*.2)%(W*1.15))-W*.05;
      ctx.moveTo(x,y);ctx.lineTo(x-L*.2,y+L)}ctx.stroke();ctx.restore()}}
