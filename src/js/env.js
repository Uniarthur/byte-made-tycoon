/* ================= ambiente de fora =================
   Grama com manchas e tufos, flores silvestres, pedras, bosques que balançam com o vento, cerca viva em volta
   do pátio, arbustos, canteiro do meio florido, lago com pata e patinhos, calçada do outro lado da rua com
   bancos, lixeiras, hidrante, ponto de ônibus e postes, gente passeando (uma com cachorro), sombra de nuvens,
   passarinhos, borboletas de dia e vaga-lumes à noite.
   O que é fixo é sorteado uma vez com hsh (sai sempre igual) em ENV; o que mexe usa o tempo real (ENV_T),
   então a vida lá fora continua mesmo com o jogo pausado.
   Profundidade: o que fica atrás da fábrica e ao norte da rua entra em envBehind(); o resto vai para a lista
   "front" do draw() com chave x+y, e o que fica do outro lado da rua ganha +100 para ficar na frente dos carros. */
let ENV=null,ENV_T=0;
const SIDE_Y0=ROAD0+5.12,SIDE_Y1=ROAD0+6.35,SIDE_Y=ROAD0+5.55;
const POND={x:24.8,y:22.1+SVC_W,rx:3.1,ry:2.15};
const pondK=a=>1+.1*Math.sin(3*a+1.3)+.06*Math.sin(5*a+.4);   // borda irregular do lago
function inPond(x,y,m=0){const dx=(x-POND.x)/(POND.rx+m),dy=(y-POND.y)/(POND.ry+m);return Math.hypot(dx,dy)<pondK(Math.atan2(dy,dx))}
function pondPoly(k,z=0){const o=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2,r=pondK(a)*k;o.push(P(POND.x+Math.cos(a)*POND.rx*r,POND.y+Math.sin(a)*POND.ry*r,z))}return o}
const LOTX=[Math.min(YARD_OUT-YARD_LEN-.8,AX.x0-1.2),Math.max(YARD_IN+.6,AX.x1+1.2)];// pátio, entradas e depósito
/* chão livre para enfeite (fora de pátio, ruas, recuo, depósito e lago) */
function envFree(x,y,pad=0){
  if(x>-1.6-pad&&x<UW+1.6+pad&&y>-1.4-pad&&y<UH+1.6+pad)return false;                    // pátio da fábrica
  if(x>GAP_IN[0]-3.2-pad&&x<GAP_OUT[1]+3.4+pad&&y>UH-.4-pad&&y<ROAD0+pad)return false;     // via de carga e alças
  if(y>ROAD0-.45-pad&&y<SIDE_Y1+pad)return false;                                          // rua e calçada
  if(x>LOTX[0]-pad&&x<LOTX[1]+pad&&y>ROAD0+4.9-pad&&y<AX.y1+1.1+pad)return false;          // recuo e depósito
  if(PADS.some(p=>x>p[0]-.3-pad&&x<p[1]+.3+pad&&y>SIDE_Y1-.1&&y<p[2]+.3+pad))return false;            // pracinhas dos bancos e do ponto
  return !inPond(x,y,.45+pad)}
const south=y=>y>=SIDE_Y0-.2;
/* chave de profundidade: x+y. Do outro lado da rua soma 100, para ficar depois dos carros (que usam chave fixa ~75);
   o depósito usa 100+UH+40 (depois de tudo que fica no pátio, ao norte dele), e o que fica à direita ou na frente dele vem depois dele */
const envKey=(x,y)=>!south(y)?x+y:100+((y>AX.y0-1.5&&x>AX.x1-.5)||(y>AX.y1-.5&&x>AX.x0-2.5)?Math.max(x+y,UH+40.5):x+y);

function envBuild(){
  const E={blobs:[],tufts:[],flow:[],rocks:[],trees:[],bush:[],hedge:[],reeds:[],pads:[],stones:[],butter:[],fire:[]};
  const H=(a,b)=>hsh(a*1.37+.11,b*.91+.37);
  // manchas grandes de grama
  for(let x=-22;x<42;x+=2.3)for(let y=-20;y<38;y+=2.3){const f=H(x,y),g=H(y,x);E.blobs.push([x+f*1.9,y+g*1.9,.9+f*1.5,Math.floor(H(x+3,y-1)*5)])}
  // tufos de mato
  for(let x=-20;x<40;x+=.8)for(let y=-18;y<36;y+=.8){const f=H(x+.3,y+7.1);if(f>.55)continue;const px=x+H(x,y)*.65,py=y+H(y,x)*.65;if(envFree(px,py,.05))E.tufts.push([px,py,.75+f,H(px,py)<.3])}
  // flores silvestres em tufinhos (e borboletas por perto)
  for(let i=0;i<110;i++){const cx=-18+H(i,1)*56,cy=-16+H(i,2)*50;if(!envFree(cx,cy,.5))continue;const pal=Math.floor(H(i,3)*5),n=5+Math.floor(H(i,4)*9);
    for(let j=0;j<n;j++){const a=H(i,j+10)*6.283,r=Math.sqrt(H(j,i+20))*.85,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.8;if(envFree(x,y))E.flow.push([x,y,(pal+(H(i,j)<.2?2:0))%5])}
    if(E.butter.length<10&&H(i,9)<.4)E.butter.push({x:cx,y:cy,ph:H(i,11)*30,c:['#ffd84a','#ffffff','#ff9d5c','#7cc6ff','#d7a6ff'][Math.floor(H(i,12)*5)]})}
  // pedras soltas
  for(let i=0;i<40;i++){const x=-18+H(i,31)*56,y=-16+H(i,32)*50;if(envFree(x,y,.2))E.rocks.push([x,y,.08+H(i,33)*.15])}
  // bosques: mais denso longe da fábrica; nada na frente do depósito, do recuo ou colado na rua
  const G=[[-9,-6,6],[3,-8.5,5.5],[13,-8,6],[24,-5,6],[-10,3,4.5],[28,2,4],[-9,23,5.5],[-2,29,5],[31,28,5.5],[34,16,4],[-14,15,3.5],[19,31,5]];
  const near=(x,y,d)=>TREES.some(t=>Math.hypot(t[0]-x,t[1]-y)<d)||E.trees.some(t=>Math.hypot(t[0]-x,t[1]-y)<d);
  for(let x=-18;x<38;x+=1.7)for(let y=-16;y<34;y+=1.7){const px=x+H(x,y+50)*1.3,py=y+H(y+50,x)*1.3;
    let p=.03;for(const[gx,gy,gr]of G)p=Math.max(p,.6*Math.exp(-((px-gx)**2+(py-gy)**2)/(gr*gr)));
    if(H(px,py)>p||!envFree(px,py,1.05))continue;
    if(px>AX.x0-3.5&&px<AX.x1+3.5&&py>AX.y1&&py<AX.y1+8)continue;
    if(south(py)&&py<ROAD0+9&&px>-3&&px<21)continue;
    if(south(py)&&py<SIDE_Y1+3.2)continue;
    if(px>POND.x-POND.rx-1.5&&px<POND.x+POND.rx+1.5&&py>POND.y&&py<POND.y+POND.ry+4.5)continue;// não tapar o lago
    if(near(px,py,1.55))continue;E.trees.push([px,py,.82+H(px+1,py)*.5,H(py,px+2)<.5])}
  // arbustos espalhados, na beira da calçada e em volta do lago
  const bush=(x,y,k,s)=>{if(!near(x,y,.8)&&!E.bush.some(b=>Math.hypot(b[0]-x,b[1]-y)<.7))E.bush.push([x,y,k,s])};
  for(let i=0;i<80;i++){const x=-18+H(i,61)*56,y=-16+H(i,62)*50;if(envFree(x,y,.35))bush(x,y,.55+H(i,63)*.5,Math.floor(H(i,64)*3))}
  for(let x=-24;x<42;x+=1.9){if(x>LOTX[0]-1.4&&x<LOTX[1]+1.4)continue;if(H(x,77)<.3)continue;const y=SIDE_Y1+.5+H(x,78)*.25;if(envFree(x,y,.05))bush(x,y,.5+H(x,79)*.25,Math.floor(H(x,80)*3))}
  for(let i=0;i<12;i++){const a=i/12*6.283+H(i,90)*.3,r=1.32+H(i,91)*.12;const x=POND.x+Math.cos(a)*POND.rx*r*pondK(a),y=POND.y+Math.sin(a)*POND.ry*r*pondK(a);if(H(i,94)<.6&&envFree(x,y,-.3))bush(x,y,.45+H(i,95)*.3,Math.floor(H(i,96)*3))}
  // taboa na beira do lago, em moitas
  for(let i=0;i<6;i++){const a=H(i,97)*6.283,r=.97;for(let j=0;j<4+Math.floor(H(i,98)*3);j++){const b=a+(H(j,i+99)-.5)*.22,rr=r+(H(i,j+100)-.5)*.08;
    E.reeds.push([POND.x+Math.cos(b)*POND.rx*rr*pondK(b),POND.y+Math.sin(b)*POND.ry*rr*pondK(b),.5+H(j,i)*.4,H(i+j,3)])}}
  // vitórias-régias (algumas com flor)
  for(let i=0;i<10;i++){const a=H(i,110)*6.283,r=Math.sqrt(H(i,111))*.7;E.pads.push([POND.x+Math.cos(a)*POND.rx*r,POND.y+Math.sin(a)*POND.ry*r,.16+H(i,112)*.1,H(i,113)<.35,H(i,114)*6])}
  // trilha de pedras da calçada até o lago
  {const ax=POND.x-1.9,ay=SIDE_Y1+.15,bx=POND.x-1.3,by=POND.y-POND.ry*1.05;const ns=Math.max(4,Math.round(Math.hypot(bx-ax,by-ay)/.34));for(let i=0;i<ns;i++){const u=(i+.5)/ns;E.stones.push([ax+(bx-ax)*u+Math.sin(u*5)*.18,ay+(by-ay)*u,.17+H(i,120)*.05])}}
  // cerca viva em volta do pátio da fábrica (esquerda, fundo e direita)
  for(let y=-1.55;y<UH-.7;y+=.4)E.hedge.push([-1.95,y]);for(let x=-1.95;x<UW+2.1;x+=.4)E.hedge.push([x,-1.8]);for(let y=-1.55;y<UH-.7;y+=.4)E.hedge.push([UW+1.95,y]);
  // vaga-lumes: perto de arbustos e do lago
  for(let i=0;i<26;i++){const b=E.bush[Math.floor(H(i,130)*E.bush.length)];if(b)E.fire.push([b[0],b[1],H(i,131)*40])}
  for(let i=0;i<8;i++){const a=H(i,132)*6.283;E.fire.push([POND.x+Math.cos(a)*POND.rx*1.1,POND.y+Math.sin(a)*POND.ry*1.1,H(i,133)*40])}
  return E}

/* ---------- desenho de cada peça ---------- */
const BUSH=[['#3f6b3a','#4f8146','#6a9b55','#89b86b'],['#41663c','#53804a','#6f9a58','#93bd73'],['#3a5f45','#4b7a55','#63956a','#86b387']];
function bushAt(x,y,k,s){const[a,b]=P(x,y,0),c=BUSH[s%3],t=ENV_T/1000,w=Math.sin(t*1.3+x*.7)*.015;
  E(a+.08*k,b+.03,.5*k,.2*k,'rgba(20,30,15,.25)');
  for(const[dx,dy,r,i]of[[-.22,-.2,.26,0],[.22,-.2,.25,0],[0,-.34,.3,1],[-.12,-.42,.22,1],[.14,-.44,.2,2],[-.02,-.55,.17,2],[-.1,-.6,.07,3],[.1,-.5,.06,3]])C(a+(dx+w*(-dy))*k,b+dy*k,r*k,c[i]);
  if(s===1)for(const[dx,dy]of[[-.18,-.34],[.1,-.28],[.2,-.46],[-.05,-.5]])C(a+dx*k,b+dy*k,.035*k,'#ff8fb3')}// alguns com florzinha
function hedgeAt(x,y){const[a,b]=P(x,y,0),f=hsh(x,y);C(a,b-.26,.3,'#3f6b3a');C(a-.05,b-.36,.24,'#4f8146');C(a+.06,b-.44,.15,f<.5?'#6a9b55':'#629350');C(a-.08,b-.48,.06,'#89b86b')}
function treeEnv(x,y,k,flip){if(!flip)return tree(x,y,k);const[a,b]=P(x,y,0);ctx.save();ctx.translate(a,b);ctx.scale(-1,1);ctx.translate(-a,-b);tree(x,y,k);ctx.restore()}
function rockAt(x,y,r){const[a,b]=P(x,y,0);E(a+.04,b+.02,r*1.25,r*.55,'rgba(20,25,20,.22)');E(a,b-r*.18,r*1.1,r*.62,'#8f8e88');E(a-r*.25,b-r*.38,r*.55,r*.3,'#b3b2ab');if(r>.14)E(a+r*.3,b-r*.1,r*.35,r*.18,'#6f8f55')}
function benchAt(x,y){// banco de praça virado para o lado de cá (encosto ao norte)
  const W='#b07d4f',Wd='#8a5d36',Mt='#3a3f47';shadowQ(x-.65,y-.05,1.3,.45,.18);
  for(const dx of[-.55,.45])box(x+dx,y+.05,0,.08,.36,.28,Mt);
  box(x-.62,y,.28,1.24,.42,.05,W,'#c99a68');for(let i=1;i<4;i++)floorQ(x-.62,y+i*.105,1.24,.012,Wd,.33);
  for(const dx of[-.55,.45])box(x+dx,y-.04,.28,.06,.06,.45,Mt);box(x-.62,y-.06,.48,1.24,.05,.1,W,'#c99a68');box(x-.62,y-.06,.62,1.24,.05,.1,W,'#c99a68')}
function binAt(x,y){shadowQ(x-.16,y-.14,.34,.3,.18);box(x-.15,y-.14,0,.3,.28,.5,'#2f7d4f','#3b9661');box(x-.17,y-.16,.5,.34,.32,.05,'#245f3c','#2a6e46');faceY(x-.1,y+.141,.2,.2,.08,'#e8ecef')}
function hydrantAt(x,y){shadowQ(x-.12,y-.1,.24,.2,.2);box(x-.1,y-.1,0,.2,.2,.4,'#d9412b','#e8584a');box(x-.13,y-.13,.4,.26,.26,.06,'#b8341f','#d9412b');box(x-.05,y-.05,.46,.1,.1,.06,'#e8584a');faceY(x-.04,y+.101,.22,.08,.08,'#f2c230')}
function busStopAt(x,y){const G='#3a3f47';shadowQ(x-1.15,y-.15,2.3,.6,.18);
  for(const dx of[-1.05,1.0])box(x+dx,y-.05,0,.07,.07,1.45,G);
  box(x-.8,y-.05,.3,1.6,.3,.05,'#b07d4f','#c99a68');for(const dx of[-.7,.7])box(x+dx,y,0,.06,.06,.3,G);box(x-.8,y+.22,.35,1.6,.05,.35,'#b07d4f','#c99a68');
  poly([P(x-1.05,y+.36,.06),P(x+1.07,y+.36,.06),P(x+1.07,y+.36,1.35),P(x-1.05,y+.36,1.35)],'rgba(190,225,245,.38)');
  ctx.save();ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=.03;const[g1,g2]=P(x-.6,y+.36,1.15),[g3,g4]=P(x-.2,y+.36,.5);ctx.beginPath();ctx.moveTo(g1,g2);ctx.lineTo(g3,g4);ctx.stroke();ctx.restore();
  box(x-1.15,y-.2,1.45,2.32,.62,.07,'#f2622a','#ff8a5c');faceText('PONTO',x,y+.425,1.485,.14,'#ffffff','Y',900);
  box(x+1.25,y+.1,0,.06,.06,1.9,G);box(x+1.05,y+.1,1.55,.46,.04,.34,'#1f63c9','#2b74e0');faceText('ÔNIBUS',x+1.28,y+.141,1.72,.1,'#ffffff','Y',900)}

/* ---------- chão (chamado no drawGround) ---------- */
function envView(v){const s=v.s;return{X0:(0-v.ox)/s-2,X1:(cv.width-v.ox)/s+2,Y0:(0-v.oy)/s-1,Y1:(cv.height-v.oy)/s+4}}
function envVis(B,x,y){const X=x-y,Y=(x+y)/2;return X>B.X0&&X<B.X1&&Y>B.Y0&&Y<B.Y1}
function envGround(v){
  if(!ENV)ENV=envBuild();const B=envView(v);
  const GC=['#5f814a','#668a50','#74965b','#80a264','#8cac6b'];
  ctx.save();ctx.globalAlpha=.5;for(const[x,y,r,c]of ENV.blobs){if(!envVis(B,x,y))continue;const[a,b]=P(x,y,0);E(a,b,r*1.2,r*.6,GC[c])}ctx.restore();
  for(const[x,y,r]of ENV.rocks)if(envVis(B,x,y))rockAt(x,y,r);
  // tufos num traço só (duas cores)
  for(const lite of[false,true]){ctx.beginPath();for(const[x,y,k,l]of ENV.tufts){if(l!==lite||!envVis(B,x,y))continue;const[a,b]=P(x,y,0),s=k*.85;
      ctx.moveTo(a-.03*s,b);ctx.lineTo(a-.11*s,b-.15*s);ctx.moveTo(a,b);ctx.lineTo(a+.01*s,b-.2*s);ctx.moveTo(a+.03*s,b);ctx.lineTo(a+.11*s,b-.14*s)}
    ctx.strokeStyle=lite?'#93b96f':'#557a40';ctx.lineWidth=.03;ctx.lineCap='round';ctx.stroke()}
  // flores: pétalas por cor e miolo, cada cor num traço só
  const FC=['#ffd84a','#ffffff','#ff8fb3','#b9a0ff','#ff6b5a'];
  for(let c=0;c<5;c++){ctx.beginPath();for(const[x,y,k]of ENV.flow){if(k!==c||!envVis(B,x,y))continue;const[a,b]=P(x,y,.05);ctx.moveTo(a+.06,b);ctx.arc(a,b,.06,0,6.283)}ctx.fillStyle=FC[c];ctx.fill()}
  ctx.beginPath();for(const[x,y,k]of ENV.flow){if(!envVis(B,x,y))continue;const[a,b]=P(x,y,.05);ctx.moveTo(a+.025,b);ctx.arc(a,b,.025,0,6.283)}ctx.fillStyle='#e8a317';ctx.fill();
}
/* calçada do outro lado da rua (antes do recuo, que passa por cima dela) */
function envSidewalk(){floorQ(-40,SIDE_Y0,UW+80,SIDE_Y1-SIDE_Y0,'#c2beb3');for(let x=-40;x<UW+40;x+=1.1)floorQ(x,SIDE_Y0,.025,SIDE_Y1-SIDE_Y0,'#aeaa9f');
  floorQ(-40,SIDE_Y1-.05,UW+80,.07,'#a5a196');floorQ(-40,SIDE_Y0,UW+80,.05,'#d9d5ca');
  for(const[x0,x1,y1]of PADS){const y0=SIDE_Y1-.06;floorQ(x0,y0,x1-x0,y1-y0,'#c2beb3');for(let x=x0+.55;x<x1-.2;x+=.55)floorQ(x,y0+.06,.02,y1-y0-.06,'#b3afa4');
    floorQ(x0,y1-.06,x1-x0,.07,'#a5a196');floorQ(x1-.06,y0,.07,y1-y0,'#a5a196')}}
/* canteiro do meio com flores em blocos de cor */
function envMedianFlowers(){const y0=ROAD0-.3,FC=['#ff6b5a','#ffd84a','#ff8fb3','#ffffff','#b9a0ff'];
  for(let x=GAP_IN[1]+1.6;x<GAP_OUT[0]-1.4;x+=.26){if(LAMPS.some(l=>Math.abs(l-x)<.25))continue;const c=FC[Math.floor((x-GAP_IN[1])/1.3)%5];
    for(const dy of[0,.16]){const[a,b]=P(x+dy*.4,y0+dy,.1);C(a,b-.04,.07,'#4f8146');C(a,b-.08,.045,c)}}}
/* lago: margem, água em camadas, brilho, ondinhas, vitórias-régias, píer, taboa e patos */
function envPond(v){
  const B=envView(v);if(!envVis(B,POND.x,POND.y)&&!envVis(B,POND.x+POND.rx,POND.y+POND.ry)&&!envVis(B,POND.x-POND.rx,POND.y-POND.ry))return;
  const t=ENV_T/1000;
  poly(pondPoly(1.16),'#c8b88a');poly(pondPoly(1.07),'#8d9b68');poly(pondPoly(1.0),'#57b0d6');poly(pondPoly(.74),'#4aa0c8');poly(pondPoly(.45),'#3f90ba');
  for(const[x,y,r]of ENV.stones){const[a,b]=P(x,y,0);E(a+.03,b+.02,r*1.2,r*.55,'rgba(20,25,20,.2)');E(a,b-.02,r*1.15,r*.55,'#bdbab0');E(a-.04,b-.05,r*.6,r*.25,'#d6d3c9')}
  ctx.save();ctx.strokeStyle='#ffffff';ctx.lineCap='round';
  for(let i=0;i<9;i++){const a=hsh(i,140)*6.283,r=Math.sqrt(hsh(i,141))*.8,x=POND.x+Math.cos(a)*POND.rx*r,y=POND.y+Math.sin(a)*POND.ry*r,al=.15+.35*Math.max(0,Math.sin(t*1.7+i*2.1));
    const[p,q]=P(x,y,0);ctx.globalAlpha=al;ctx.lineWidth=.04;ctx.beginPath();ctx.moveTo(p-.16,q);ctx.lineTo(p+.16,q);ctx.stroke()}
  for(let i=0;i<3;i++){const per=3.2,u=((t+i*1.1)%per)/per,cyc=Math.floor((t+i*1.1)/per),a=hsh(cyc,i)*6.283,r=Math.sqrt(hsh(i,cyc))*.6,x=POND.x+Math.cos(a)*POND.rx*r,y=POND.y+Math.sin(a)*POND.ry*r,[p,q]=P(x,y,0);
    ctx.globalAlpha=.45*(1-u);ctx.lineWidth=.03;ctx.beginPath();ctx.ellipse(p,q,.15+u*.6,(.15+u*.6)*.5,0,0,6.283);ctx.stroke()}
  ctx.restore();
  for(const[x,y,r,fl,rot]of ENV.pads){const[a,b]=P(x,y,.01);ctx.save();ctx.translate(a,b);ctx.scale(1,.5);ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r,rot,rot+5.7);ctx.closePath();ctx.fillStyle='#4f9a4a';ctx.fill();
    ctx.beginPath();ctx.arc(-r*.25,-r*.25,r*.45,0,6.283);ctx.fillStyle='rgba(255,255,255,.12)';ctx.fill();ctx.restore();
    if(fl){C(a,b-.05,.07,'#ff9ec4');C(a,b-.07,.035,'#ffd84a')}}
  // píer de madeira entrando no lago
  {const x0=POND.x-POND.rx*1.12,y0=POND.y+.35;for(const dx of[.15,1.45])for(const dy of[0,.48])box(x0+dx,y0+dy,-.05,.07,.07,.2,'#6e4a2c');
    box(x0,y0,.15,1.62,.55,.05,'#b08355','#c99a68');for(let k=.2;k<1.62;k+=.2)floorQ(x0+k,y0,.015,.55,'#8a5d36',.2)}
  // pata e patinhos nadando em roda, com rastro em V
  for(let i=0;i<4;i++){const th=t*.16-i*.2,x=POND.x+Math.cos(th)*POND.rx*.52,y=POND.y+Math.sin(th)*POND.ry*.5,dx=-Math.sin(th)*POND.rx,dy=Math.cos(th)*POND.ry;
    const hx=dx-dy,hy=(dx+dy)/2,ang=Math.atan2(hy,hx),k=i?.55:1,bob=Math.sin(t*3+i)*.012,[a,b]=P(x,y,bob);
    if(!i){ctx.save();ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=.025;ctx.translate(a,b);ctx.rotate(ang);ctx.beginPath();ctx.moveTo(-.15,-.03);ctx.lineTo(-.65,-.2);ctx.moveTo(-.15,.03);ctx.lineTo(-.65,.2);ctx.stroke();ctx.restore()}
    ctx.save();ctx.translate(a,b);E(0,.02,.24*k,.08*k,'rgba(255,255,255,.22)');ctx.rotate(ang);
    const body=i?'#ffd84a':'#fbfaf5',wing=i?'#f2c230':'#e6e1d4';E(0,-.04*k,.22*k,.11*k,body);E(-.04*k,-.07*k,.12*k,.06*k,wing);
    ctx.beginPath();ctx.moveTo(-.2*k,-.06*k);ctx.lineTo(-.3*k,-.12*k);ctx.lineTo(-.18*k,-.02*k);ctx.fillStyle=body;ctx.fill();
    C(.15*k,-.16*k,.08*k,body);E(.24*k,-.15*k,.06*k,.025*k,'#ff9d2e');C(.17*k,-.18*k,.014*k,'#1d1a18');ctx.restore()}
  // taboa balançando
  ctx.save();ctx.lineCap='round';for(const[x,y,h,s]of ENV.reeds){const sw=Math.sin(t*1.6+s*6)*.05*h,[a,b]=P(x,y,0),[c,d]=P(x+sw,y,h);
    ctx.strokeStyle='#5f8a3e';ctx.lineWidth=.03;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(a,b-(b-d)*.6,c,d);ctx.stroke();
    ctx.strokeStyle='#7aa34f';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo(a+.08,b-.2,a+.14+sw*.5,b-.32);ctx.stroke();
    E(c,d+.06,.035,.09,'#7a4a2a')}ctx.restore();
}
/* sombra de nuvens passando por cima de tudo que é chão */
function envClouds(){const s=ENV_T/1000*.32;ctx.save();ctx.fillStyle='rgba(28,44,74,.075)';ctx.beginPath();
  for(const[ph,y0,k]of[[0,-5,1],[23,9,1.3],[47,25,.9]]){const x=((s+ph)%72)-24;
    for(const[dx,dy,r]of[[0,0,2.2],[1.8,.4,1.7],[-1.7,.5,1.5],[.6,-.9,1.4],[-.6,1.0,1.3]]){const[a,b]=P(x+dx*k,y0+dy*k,0),rx=r*k*1.25;ctx.moveTo(a+rx,b);ctx.ellipse(a,b,rx,r*k*.62,0,0,6.283)}}
  ctx.fill();ctx.restore()}

/* ---------- objetos com altura ---------- */
const LAMPS_S=[-13.5,-8.2,24.4,33];
/* banco e ponto de ônibus ficam fora da calçada, numa pracinha de cimento na grama; só o hidrante fica na beira da calçada */
const SPOTS=[{k:'bench',x:-5.4},{k:'hydrant',x:-10.6},{k:'bench',x:20.4},{k:'stop',x:29.6}];
const PADS=SPOTS.filter(s=>s.k!=='hydrant').map(s=>s.k==='bench'?[s.x-.9,s.x+1.5,SIDE_Y1+.95]:[s.x-1.35,s.x+2.0,SIDE_Y1+1.05]);
function envBehind(){if(!ENV)return;const L=[];
  for(const[x,y,k]of TREES)if((y<0||x<0)&&y<ROAD0-1)L.push({k:x+y,f:()=>tree(x,y,k)});
  for(const[x,y,k,fl]of ENV.trees)if((y<0||x<0)&&y<ROAD0-1)L.push({k:x+y,f:()=>treeEnv(x,y,k,fl)});
  for(const[x,y,k,s]of ENV.bush)if((y<0||x<0)&&y<ROAD0-1)L.push({k:x+y,f:()=>bushAt(x,y,k,s)});
  for(const[x,y]of ENV.hedge)if(y<0||x<0)L.push({k:x+y,f:()=>hedgeAt(x,y)});
  L.sort((a,b)=>a.k-b.k).forEach(o=>o.f())}
function envFront(front,night){if(!ENV)return;const isF=(x,y)=>!((y<0||x<0)&&y<ROAD0-1);
  for(const[x,y,k]of TREES)if(isF(x,y))front.push({k:envKey(x,y),f:()=>tree(x,y,k)});
  for(const[x,y,k,fl]of ENV.trees)if(isF(x,y))front.push({k:envKey(x,y),f:()=>treeEnv(x,y,k,fl)});
  for(const[x,y,k,s]of ENV.bush)if(isF(x,y))front.push({k:envKey(x,y),f:()=>bushAt(x,y,k,s)});
  for(const[x,y]of ENV.hedge)if(!(y<0||x<0))front.push({k:x+y,f:()=>hedgeAt(x,y)});
  for(const{k,x}of SPOTS){
    if(k==='bench'){const yb=SIDE_Y1+.22,yl=SIDE_Y1+.45;front.push({k:envKey(x,yb+.2),f:()=>benchAt(x,yb)});front.push({k:envKey(x+1.1,yl),f:()=>binAt(x+1.1,yl)})}
    else if(k==='stop'){const ys=SIDE_Y1+.32,yl=SIDE_Y1+.4;front.push({k:envKey(x,ys),f:()=>busStopAt(x,ys)});front.push({k:envKey(x+1.65,yl),f:()=>binAt(x+1.65,yl)})}
    else{const yh=SIDE_Y1-.13;front.push({k:envKey(x,yh),f:()=>hydrantAt(x,yh)})}}
  for(const x of LAMPS_S)front.push({k:envKey(x,SIDE_Y1-.15),f:()=>drawLamp(x,SIDE_Y1-.15,lampOn(x+50,night,ENV_T)>.5)});
  yardFront(front,night);
  npcFront(front)}

/* ---------- gente passeando na calçada (uma com cachorro) ---------- */
const NPCS=[
  {look:{fem:true,hs:'rabo',skin:'#c98d68',hair:'#2b1d16',shirt:'#4aa8ff',pants:'#2f3a55',shoes:'#f4f4f1'},mode:'Walk',sp:1.05,dog:['#c98a3e','#f4e2c0']},
  {look:{fem:false,hs:'curto',skin:'#8d5a3b',hair:'#1d1a18',shirt:'#ff6b4a',pants:'#3a3f47',shoes:'#ffffff'},mode:'Run',sp:2.6},
  {look:{fem:false,hs:'barba',skin:'#e6b48f',hair:'#6b4423',shirt:'#2fb67c',pants:'#c9b48a',shoes:'#5e3b1c'},mode:'Walk',sp:.9},
  {look:{fem:true,hs:'coque',skin:'#f0c8a0',hair:'#a0522d',shirt:'#d7a6ff',pants:'#26324a',shoes:'#ff6b4a'},mode:'Walk',sp:1.0}];
NPCS.forEach((n,i)=>{n.x=-18+i*15;n.dir=i%2?-1:1;n.wait=0});
/* só desenha (renderiza em 3D) quem está na tela: cada boneco custa uma renderização */
function onScr(x,y,m=1.6){const T=ctx.getTransform(),[X,Y]=P(x,y,0),sx=T.a*X+T.e,sy=T.d*Y+T.f;return sx>-T.a*m&&sx<cv.width+T.a*m&&sy>-T.d*.6&&sy<cv.height+T.d*2.6}
/* caminhão do depósito perto de uma das entradas do pátio: quem está na calçada espera antes da faixa */
const drvBusy=b=>typeof TRUCKS!=='undefined'&&TRUCKS.some(v=>v.kind==='shuttle'&&(v.ph==='cross'||v.ph==='aout')&&v.y>LANE_B-.3&&Math.abs(v.x-(b[0]+b[1])/2)<4.6);
function npcFront(front){if(!(G3.ok&&G3.makeWorker&&G3.makeDog))return;const dt=Math.min(.1,FRAME_DT||.016);
  for(const n of NPCS){
    if(n.wait>0){n.wait-=dt;if(n.wait<=0){n.dir=Math.random()<.5?1:-1;n.x=n.dir>0?-28:46}continue}
    const Yd=yardGeo(),nx=n.x+n.dir*n.sp*dt,inB=(x,b)=>x>b[0]-.3&&x<b[1]+.3,hold=[Yd.out.band,Yd.in.band].some(b=>!inB(n.x,b)&&inB(nx,b)&&drvBusy(b));
    if(!hold)n.x=nx;if(n.x>47||n.x<-29){n.wait=3+Math.random()*9;continue}
    if(!n.A){n.A=G3.makeWorker({...n.look,id:'npc'+n.look.hs});if(n.dog)n.D=G3.makeDog(...n.dog)}
    /* mão de cada sentido: quem vai para a direita anda junto do meio-fio, quem volta anda do lado dos bancos; quem corre usa o meio para ultrapassar */
    const y=SIDE_Y+(n.mode==='Run'?-.05:n.dir>0?-.25:.15),x=n.x,rot=n.dir>0?Math.PI/2:-Math.PI/2,A=n.A;
    if(hold)G3.play(A,'Idle',1);else G3.play(A,n.mode,n.sp*(n.mode==='Run'?1.1:1.6));animatePerson(A,dt);A.rot=rot;
    if(onScr(x,y))front.push({k:envKey(x,y),f:()=>{const[a,b]=P(x,y,0);E(a,b,.3,.13,'rgba(25,20,15,.3)');g3Draw(A.o,x,y,0,1.0,1.2,rot);umbrella(n,x,y)}});
    if(n.D){const D=n.D,dx=x+n.dir*.95,dy=y+.07;if(!hold)D.ph+=dt*n.sp*11;/* parado: as pernas voltam para o lugar */const lg=D.lg=(D.lg==null?1:D.lg)+((hold?0:1)-(D.lg==null?1:D.lg))*Math.min(1,dt*8);D.legs.forEach((g,i)=>g.rotation.x=Math.sin(D.ph+(i===0||i===3?0:Math.PI))*.65*lg);
      D.tail.rotation.y=Math.sin(ENV_T/85)*.6;D.body.position.y=Math.abs(Math.sin(D.ph))*.02*lg;D.head.rotation.x=Math.sin(D.ph*.5)*.08;
      const kD=envKey(dx,dy);if(onScr(dx,dy))front.push({k:kD,f:()=>{const[a,b]=P(dx,dy,0);E(a,b,.26,.1,'rgba(25,20,15,.28)');g3Draw(D.o,dx,dy,0,.7,.6,rot)}});
      front.push({k:Math.max(kD,envKey(x,y))+.01,f:()=>{const[a,b]=P(x+n.dir*.18,y+.14,.62),[c,d]=P(dx-n.dir*.02,dy,.4);ctx.save();ctx.strokeStyle='#d9412b';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(a,b);ctx.quadraticCurveTo((a+c)/2,Math.max(b,d)+.12,c,d);ctx.stroke();ctx.restore()}})}}}

/* ---------- céu e bichinhos (por cima de tudo, antes do escuro da noite) ---------- */
let FLOCK=null,flockT=5;
function envSky(night){if(!ENV)return;const dt=Math.min(.1,FRAME_DT||.016),t=ENV_T/1000,day=night<.05;
  // borboletas perto das flores
  const bA=1-sm01(night/.12);if(bA>.01){ctx.save();ctx.globalAlpha=bA;for(const bf of ENV.butter){const x=bf.x+Math.sin(t*.6+bf.ph)*.8+Math.sin(t*1.3+bf.ph*2)*.2,y=bf.y+Math.cos(t*.45+bf.ph)*.6,z=.5+Math.sin(t*2.2+bf.ph)*.18,f=Math.abs(Math.sin(t*15+bf.ph)),[a,b]=P(x,y,z);
    ctx.fillStyle=bf.c;for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(a+s*.055*f,b-.01,.06*f+.012,.045,s*.4,0,6.283);ctx.fill()}ctx.fillStyle='#2b2f36';ctx.fillRect(a-.008,b-.04,.016,.07)}ctx.restore()}
  // bando de passarinhos atravessando de vez em quando (de noite eles já foram dormir)
  if(!FLOCK){flockT-=dt;if(flockT<=0&&day&&wxR<.2){/* na chuva os passarinhos ficam escondidos */const dir=Math.random()<.5?1:-1;FLOCK={x:dir>0?-30:48,y:-12+Math.random()*40,dir,vy:(Math.random()-.5)*.6,n:3+Math.floor(Math.random()*4),z:6.5+Math.random()*2,ph:Math.random()*9}}}
  else{const F=FLOCK;F.x+=F.dir*3.2*dt;F.y+=F.vy*dt;if(F.x>50||F.x<-32){FLOCK=null;flockT=14+Math.random()*22}
    else{ctx.save();ctx.lineCap='round';ctx.lineJoin='round';for(let i=0;i<F.n;i++){const row=Math.ceil(i/2),side=i%2?1:-1,bx=F.x-F.dir*row*.75,by=F.y+side*row*.6,bz=F.z+Math.sin(t*1.4+i)*.15;
      const[s1,s2]=P(bx,by,0);E(s1,s2,.13,.05,'rgba(20,25,30,.1)');const[a,b]=P(bx,by,bz),f=Math.sin(t*12+i*1.7+F.ph);
      ctx.strokeStyle='#2b2f36';ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(a-.24,b-.05-f*.13);ctx.quadraticCurveTo(a-.1,b-.1-f*.05,a,b);ctx.quadraticCurveTo(a+.1,b-.1-f*.05,a+.24,b-.05-f*.13);ctx.stroke()}ctx.restore()}}}
/* vaga-lumes e postes do outro lado da rua (só à noite, no modo de luz somada) */
function envGlow(night,glow){if(!ENV)return;const t=ENV_T/1000,k=night/.45;
  for(const x of LAMPS_S){const k=lampOn(x+50,night,ENV_T);if(k)glow(x+.45,SIDE_Y1-.15,2.5,2.4,`rgba(255,220,140,${night*.75*k})`)}
  for(const x of YARD_LAMPS){const k=lampOn(x+80,night,ENV_T);if(k)glow(x+.45,YARD_N-.2,2.5,2.4,`rgba(255,220,140,${night*.75*k})`)}
  for(const[x0,y0,ph]of ENV.fire){const x=x0+Math.sin(t*.21+ph)*.7,y=y0+Math.cos(t*.17+ph*1.3)*.5,z=.35+Math.sin(t*.9+ph)*.25,i=Math.max(0,Math.sin(t*1.3+ph*3))**2;
    if(i>.02)glow(x,y,z,.32,`rgba(214,255,120,${.85*i*k})`)}}

/* ================= pátio do depósito =================
   Entrada à direita (com cancela que levanta quando o caminhão chega) e saída à esquerda, as duas cortando a
   calçada com faixa de pedestre; guia com canteiro florido entre o pátio e a calçada; setas de mão única,
   placas de ENTRADA e SAÍDA e dois postes iluminando o pátio. O caminhão faz o mesmo caminho (trucks.js). */
const YARD_N=SIDE_Y1+.35,YARD_S=ANX_Y0-.3,YARD_LAMPS=[5.6,11.6],GATE_X=YARD_IN-YARD_LEN-.7;
let YARD=null,GATE_A=0;
function yardPath(k){return k==='in'?[{x:YARD_IN+.6,y:LANE_B},{x:YARD_IN,y:LANE_B},...sCurve(YARD_IN,LANE_B,YARD_IN-YARD_LEN,BAYY,26),{x:YARD_IN-YARD_LEN-1,y:BAYY}]
  :[{x:YARD_OUT+1,y:BAYY},{x:YARD_OUT,y:BAYY},...sCurve(YARD_OUT,BAYY,YARD_OUT-YARD_LEN,LANE_B,26),{x:YARD_OUT-YARD_LEN-.6,y:LANE_B}]}
function yardGeo(){if(YARD)return YARD;const G={};
  for(const k of['in','out']){const C=yardPath(k),[A,B]=k==='in'?slipEdges(C,1.2,.95):slipEdges(C,.95,1.2);
    const at=y=>[crossX(A,y),crossX(B,y)].filter(x=>!isNaN(x)),sw=[...at(SIDE_Y0),...at(SIDE_Y1)],cb=at(YARD_N);
    G[k]={poly:[...A,...B.slice().reverse()],band:[Math.min(...sw),Math.max(...sw)],curb:[Math.min(...cb),Math.max(...cb)]}}
  return YARD=G}
function polyPath(pts){ctx.beginPath();pts.forEach((p,i)=>{const[a,b]=P(p.x,p.y,0);i?ctx.lineTo(a,b):ctx.moveTo(a,b)});ctx.closePath()}
function yardArrow(x,y){const[a,b]=P(x,y,0);ctx.fillStyle='#e8e6df99';ctx.beginPath();ctx.moveTo(a-.32,b-.16);ctx.lineTo(a+.12,b+.06);ctx.lineTo(a+.02,b-.14);ctx.closePath();ctx.fill();floorQ(x+.15,y-.04,.75,.08,'#e8e6df99')}
/* chão do pátio (chamado no drawGround, depois da calçada) */
function envYard(){const Y=yardGeo(),AS='#3f4247';
  // entradas: asfalto só do meio-fio para dentro (não cobre a faixa amarela da rua)
  ctx.save();polyPath([{x:-40,y:ROAD0+4.92},{x:60,y:ROAD0+4.92},{x:60,y:ANX_Y0},{x:-40,y:ANX_Y0}]);ctx.clip();
  for(const k of['in','out']){polyPath(Y[k].poly);ctx.fillStyle=AS;ctx.fill()}ctx.restore();
  floorQ(YARD_OUT-1,YARD_N,YARD_IN-YARD_LEN+.8-(YARD_OUT-1),YARD_S-YARD_N,AS);
  if(S&&S.annex)floorQ(AX.x0-.3,YARD_S,AX.x1-AX.x0+.6,ANX_Y0-YARD_S+.05,'#b9b5aa');           // calçadinha na porta do galpão
  for(const k of['in','out']){const[b0,b1]=Y[k].band;
    for(let x=b0-1.1;x<b1+1.1;x+=.8)floorQ(x,ROAD0+5.06,.45,.06,'#e8e6dfcc');                  // guia rebaixada na boca
    ctx.save();polyPath(Y[k].poly);ctx.clip();for(let x=b0-1.6;x<b1+1.6;x+=.34)floorQ(x,SIDE_Y0+.09,.17,SIDE_Y1-SIDE_Y0-.18,'#e8e6df');ctx.restore()}// faixa de pedestre
  // guia entre o pátio e a calçada, com canteiro florido
  const c0=Y.out.curb[1],c1=Y.in.curb[0],FC=['#ff6b5a','#ffd84a','#ff8fb3','#ffffff','#b9a0ff'];
  floorQ(c0,SIDE_Y1,c1-c0,YARD_N-SIDE_Y1,'#5f814a');box(c0,YARD_N-.1,0,c1-c0,.1,.07,'#b9b5aa','#d6d2c6');
  for(let x=c0+.25;x<c1-.2;x+=.27){if(YARD_LAMPS.some(l=>Math.abs(l-x)<.3)||Math.abs(x-GATE_X)<.45)continue;const[a,b]=P(x,SIDE_Y1+.14,.08);C(a,b-.03,.06,'#4f8146');C(a,b-.07,.04,FC[Math.floor(x/1.1)%5])}
  // setas de mão única
  yardArrow(GATE_X-1.2,BAYY);yardArrow(YARD_OUT+1.3,BAYY)}
/* cancela: poste listrado, braço vermelho e branco que levanta; luz verde quando abre */
function gateAt(x,y,a){const L=2.15,ang=a*1.38,z0=.92;shadowQ(x-.12,y-.1,.24,.22,.2);
  box(x-.1,y-.1,0,.2,.2,1.0,'#e2b93b','#f2cf55');for(let z=.15;z<.9;z+=.3)box(x-.101,y-.101,z,.202,.202,.12,'#2b2f36','#3a3f47');
  box(x-.13,y-.13,1.0,.26,.26,.1,'#3a3f47','#4a4f57');
  const[la,lb]=P(x,y+.131,.86);C(la,lb,.045,a>.5?'#4cff7a':'#ff4a3a');
  ctx.save();ctx.lineWidth=.09;ctx.lineCap='butt';const n=8;
  for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,[p0,q0]=P(x,y+L*u0*Math.cos(ang),z0+L*u0*Math.sin(ang)),[p1,q1]=P(x,y+L*u1*Math.cos(ang),z0+L*u1*Math.sin(ang));
    ctx.strokeStyle=i%2?'#ffffff':'#e0362a';ctx.beginPath();ctx.moveTo(p0,q0);ctx.lineTo(p1,q1);ctx.stroke()}
  const[c,d]=P(x,y-.32*Math.cos(ang),z0-.32*Math.sin(ang)),[e,f]=P(x,y,z0);ctx.strokeStyle='#2b2f36';ctx.lineWidth=.13;ctx.beginPath();ctx.moveTo(c,d);ctx.lineTo(e,f);ctx.stroke();ctx.restore()}
function yardSign(x,y,txt,col){const G='#3a3f47';shadowQ(x-.1,y-.06,.2,.14,.18);box(x-.04,y-.04,0,.08,.08,1.55,G);
  box(x-.5,y-.03,1.2,1.0,.05,.4,col,col);faceText(txt,x,y+.021,1.4,.13,'#ffffff','Y',900)}
function yardFront(front,night){const Y=yardGeo(),dt=Math.min(.1,FRAME_DT||.016);
  const want=typeof TRUCKS!=='undefined'&&TRUCKS.some(v=>v.kind==='shuttle'&&v.ph==='cross'&&v.x>GATE_X-1.7&&v.x<GATE_X+9)?1:0;GATE_A+=(want-GATE_A)*Math.min(1,dt*(want?2.6:1.8));
  const gy=YARD_N-.14;front.push({k:100+GATE_X+gy,f:()=>gateAt(GATE_X,gy,GATE_A)});
  for(const x of YARD_LAMPS)front.push({k:100+x+YARD_N-.2,f:()=>drawLamp(x,YARD_N-.2,lampOn(x+80,night,ENV_T)>.5)});
  const yi=SIDE_Y1+.2,xi=Y.in.band[1]+.55,xo=Y.out.band[0]-.55;
  front.push({k:envKey(xi,yi),f:()=>yardSign(xi,yi,'ENTRADA','#1f63c9')});front.push({k:envKey(xo,yi),f:()=>yardSign(xo,yi,'SAÍDA','#1f63c9')})}
