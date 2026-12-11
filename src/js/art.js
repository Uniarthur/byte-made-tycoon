/* ================= figuras dos painéis =================
   Cada figura é desenhada uma vez com as mesmas funções do jogo (box, faceX, crate, drawFurnAt…) numa tela
   escondida, recortada no que tem desenho e guardada como imagem. Assim o painel mostra o móvel e a peça do
   jeito que aparecem no jogo. art(chave) devolve o endereço da imagem; artImg() já devolve a tag <img>. */
const ART=new Map();
function artMake(fn){
  const N=480,big=document.createElement('canvas');big.width=big.height=N;const g=big.getContext('2d',{willReadFrequently:true});
  const oc=ctx,oU=U,oR=ROT;ctx=g;U=64;ROT=null;
  try{ctx.setTransform(U,0,0,U,N/2,N*.62);fn(performance.now())}catch(e){console.warn('arte',e)}finally{ctx=oc;U=oU;ROT=oR}
  const d=g.getImageData(0,0,N,N).data;let x0=N,y0=N,x1=-1,y1=-1;
  for(let y=0;y<N;y++){const r=y*N*4;for(let x=0;x<N;x++)if(d[r+x*4+3]>6){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
  const O=200,out=document.createElement('canvas');out.width=out.height=O;
  if(x1>=0){const w=x1-x0+1,h=y1-y0+1,s=Math.min(O*.92/w,O*.92/h,2.2);out.getContext('2d').drawImage(big,x0,y0,w,h,(O-w*s)/2,(O-h*s)/2,w*s,h*s)}
  try{const u=out.toDataURL('image/png'),bin=atob(u.split(',')[1]),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([a],{type:'image/png'}))}catch(e){return''}}
function art(k){if(!ART.has(k)){const[t,n]=k.split(':'),f=ARTS[t];ART.set(k,f?artMake(tm=>f(n,tm)):'')}return ART.get(k)}
const artImg=(k,cls='')=>{const u=art(k);return u?`<img class="art ${cls}" src="${u}" alt="" draggable="false">`:''};
/* prepara tudo sem travar: uma figura por vez quando o navegador está folgado */
function artWarm(){const keys=[...Object.keys(ITEMS).map(k=>'i:'+k),...FURN_ORDER.map(k=>'f:'+k),'b:0','b:1','b:2','t:maq','x:annex','x:rack','x:dock','x:crate',
    ...Object.keys(GLOBAL).map(k=>'g:'+k),...Object.keys(DECOR).map(k=>'d:'+k)];
  const go=()=>{const k=keys.find(k=>!ART.has(k));if(!k)return;art(k);(window.requestIdleCallback||setTimeout)(go,{timeout:400})};go()}

/* ---------- ajudantes de desenho ---------- */
const shine=(x0,x1,cs)=>{const g=ctx.createLinearGradient(x0,0,x1,0);cs.forEach((c,i)=>g.addColorStop(i/(cs.length-1),c));return g};
function gshadow(x,y,r,a=.16){const[p,q]=P(x,y,0);E(p+.04,q+.03,r*1.2,r*.55,`rgba(40,30,20,${a})`)}
function onTop(x,y,z,fn){const[a,b]=P(x,y,z);ctx.save();ctx.transform(1,.5,-1,.5,a,b);fn();ctx.restore()}   // no plano do chão (u→x, v→y)
function onY(x,y,z,fn){const[a,b]=P(x,y,z);ctx.save();ctx.transform(1,.5,0,-1,a,b);fn();ctx.restore()}      // face da frente (u→x, v→cima)
function onX(x,y,z,fn){const[a,b]=P(x,y,z);ctx.save();ctx.transform(-1,.5,0,-1,a,b);fn();ctx.restore()}     // face da direita (u→y, v→cima)
/* cilindro em pé: lado com degradê metálico e tampa; devolve centro da tampa e raios na tela */
function cyl(x,y,z,r,h,side,top){const[a,b]=P(x,y,z),rx=r*Math.SQRT2,ry=rx/2;
  ctx.beginPath();ctx.moveTo(a-rx,b-h);ctx.lineTo(a-rx,b);ctx.ellipse(a,b,rx,ry,0,Math.PI,0,true);ctx.lineTo(a+rx,b-h);ctx.ellipse(a,b-h,rx,ry,0,0,Math.PI,false);ctx.closePath();
  ctx.fillStyle=typeof side==='string'?side:shine(a-rx,a+rx,side);ctx.fill();
  if(top){ctx.beginPath();ctx.ellipse(a,b-h,rx,ry,0,0,7);ctx.fillStyle=top;ctx.fill()}
  return[a,b-h,rx,ry]}
/* barra com laterais inclinadas (lingote) */
function ingot(x,y,z,w,d,h,i,c){const T=P,X1=x+w,Y1=y+d,Z=z+h;
  poly([T(X1,y,z),T(X1,Y1,z),T(X1-i,Y1-i,Z),T(X1-i,y+i,Z)],shade(c,.72));
  poly([T(x,Y1,z),T(X1,Y1,z),T(X1-i,Y1-i,Z),T(x+i,Y1-i,Z)],shade(c,.88));
  floorQ(x+i,y+i,w-2*i,d-2*i,shade(c,1.1),Z);floorQ(x+i+.05,y+i+.04,(w-2*i)*.5,.035,'rgba(255,255,255,.6)',Z+.001)}
function fanTop(x,y,z,r,blade,hub){onTop(x,y,z,()=>{C(0,0,r,'#12151c');ctx.fillStyle=blade;
  for(let i=0;i<9;i++){ctx.save();ctx.rotate(i*Math.PI*2/9+.3);ctx.beginPath();ctx.moveTo(r*.22,0);ctx.quadraticCurveTo(r*.6,-r*.28,r*.92,-r*.12);ctx.quadraticCurveTo(r*.62,r*.05,r*.22,r*.1);ctx.closePath();ctx.fill();ctx.restore()}
  C(0,0,r*.3,hub);C(0,0,r*.15,'#2b3142')})}

/* ---------- peças (matéria-prima e produtos) ---------- */
const ITEM_ART={
  sil(){gshadow(0,.1,.62);
    const chunk=(x,y,s)=>{const[a,b]=P(x,y,0),p=[[-.5,0],[-.42,-.5],[.05,-.78],[.5,-.42],[.46,0],[0,.16]].map(([u,v])=>[a+u*s,b+v*s]),m=[a+.04*s,b-.32*s];
      poly(p,'#6f809b');poly([p[1],p[2],p[3],m],'#c5d3e6');poly([p[3],p[4],p[5],m],'#56657e');poly([p[0],p[1],m,p[5]],'#8b9cb6')};
    chunk(.5,.42,.4);chunk(.22,.74,.3);chunk(.74,.0,.26);
    const[a,b,rx,ry]=cyl(-.18,-.12,0,.34,1.0,['#4e5c74','#e6eef9','#a3b4cc','#5d6c86']);
    ctx.beginPath();ctx.moveTo(a-rx,b);ctx.lineTo(a-rx*.18,b-.42);ctx.lineTo(a+rx*.18,b-.42);ctx.lineTo(a+rx,b);ctx.ellipse(a,b,rx,ry,0,0,Math.PI,false);ctx.closePath();
    ctx.fillStyle=shine(a-rx,a+rx,['#56647c','#eef4fc','#9fb0c8','#58667f']);ctx.fill();
    E(a,b-.42,rx*.18,ry*.18,'#d9e3f1');R(a-rx*.55,b-.3,.05,1.1,.02,'rgba(255,255,255,.45)')},
  cobre(){gshadow(0,0,.66);
    cyl(0,0,0,.5,.08,['#2e2117','#6b4a2e','#3e2c1d'],'#80593a');
    const[a,b,rx,ry]=cyl(0,0,.08,.38,.66,['#8a451a','#ffc08f','#e8904f','#94491b']);
    ctx.save();ctx.strokeStyle='rgba(110,48,12,.4)';ctx.lineWidth=.014;const[a0,b0]=P(0,0,.08);
    for(let k=1;k<14;k++){ctx.beginPath();ctx.ellipse(a0,b0-.66*k/14,rx,ry,0,.15,Math.PI-.15);ctx.stroke()}ctx.restore();
    const[c,d,rx2,ry2]=cyl(0,0,.74,.5,.08,['#2e2117','#6b4a2e','#3e2c1d'],'#80593a');E(c,d,rx2*.34,ry2*.34,'#2a1d13');E(c,d,rx2*.22,ry2*.22,'#5a3d25');
    ctx.save();ctx.strokeStyle='#e8904f';ctx.lineWidth=.045;ctx.lineCap='round';const[p,q]=P(.2,.36,.4),[s,t]=P(.55,.85,0);
    ctx.beginPath();ctx.moveTo(p,q);ctx.bezierCurveTo(p+.3,q+.1,s-.4,t-.35,s,t);ctx.stroke();ctx.strokeStyle='#ffd0a8';ctx.lineWidth=.014;ctx.stroke();ctx.restore()},
  plast(){gshadow(0,0,.72);
    box(-.55,-.55,0,1.1,1.1,.16,'#2f7fb8','#3d9bd1');floorQ(-.49,-.49,.98,.98,'#22628e',.161);
    const P2=[];for(let i=0;i<190;i++){const u=hsh(i,1.7)*.94-.47,v=hsh(i,2.9)*.94-.47,dd=Math.hypot(u,v);if(dd>.5)continue;P2.push([u,v,.17+Math.max(0,.36-dd*.72)+hsh(i,4.4)*.02,i])}
    P2.sort((m,n)=>(m[0]+m[1])-(n[0]+n[1])).forEach(([u,v,z,i])=>{const[a,b]=P(u,v,z),h=hsh(i,7.7),c=h<.06?'#ff9ec4':h<.12?'#8fd3ff':h<.17?'#ffd84a':'#f4efe2';
      C(a,b,.052,shade(c,.78));C(a-.008,b-.008,.044,c);C(a-.018,b-.02,.014,'#ffffffcc')})},
  alu(){gshadow(0,0,.75);const c='#b9c3ce';
    ingot(-.6,-.5,0,1.2,.46,.22,.06,c);ingot(-.6,.04,0,1.2,.46,.22,.06,c);
    ingot(-.48,-.42,.22,.42,.92,.2,.05,c);ingot(.06,-.42,.22,.42,.92,.2,.05,c);
    faceText('Al',-.27,.0,.42,.16,'#8b96a3','F',900);faceText('Al',.27,.0,.42,.16,'#8b96a3','F',900)},
  wafer(){gshadow(0,0,.7,.18);
    const[a,b,rx,ry]=cyl(0,0,.03,.64,.05,['#3d3388','#8f86ee','#5a4fc0']);
    ctx.save();ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,7);ctx.clip();
    const g=ctx.createLinearGradient(a-rx,b-ry,a+rx,b+ry);[['#7b6cf0',0],['#38c4df',.3],['#b983ff',.52],['#ff9ec4',.74],['#6a5ce6',1]].forEach(([c,s])=>g.addColorStop(s,c));ctx.fillStyle=g;ctx.fillRect(a-rx,b-ry,rx*2,ry*2);
    onTop(0,0,.08,()=>{ctx.strokeStyle='rgba(25,15,70,.32)';ctx.lineWidth=.012;for(let u=-.66;u<=.66;u+=.13){ctx.beginPath();ctx.moveTo(u,-.7);ctx.lineTo(u,.7);ctx.moveTo(-.7,u);ctx.lineTo(.7,u);ctx.stroke()}});
    const g2=ctx.createLinearGradient(a-rx,b-ry,a+rx*.3,b+ry);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.45,'rgba(255,255,255,.55)');g2.addColorStop(.6,'rgba(255,255,255,0)');ctx.fillStyle=g2;ctx.fillRect(a-rx,b-ry,rx*2,ry*2);ctx.restore();
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=.02;ctx.beginPath();ctx.ellipse(a,b,rx,ry,0,0,7);ctx.stroke()},
  pcb(){gshadow(0,0,.8);
    box(-.62,-.44,0,1.24,.88,.06,'#17663b','#2f9e5f');
    onTop(-.62,-.44,.061,()=>{ctx.strokeStyle='#e8c35a';ctx.lineWidth=.016;ctx.lineCap='round';ctx.lineJoin='round';
      for(const L of[[[.12,.1],[.3,.1],[.3,.24]],[[.75,.12],[.62,.12],[.62,.3],[.5,.3]],[[.1,.7],[.35,.7],[.45,.6],[.7,.6]],[[.9,.75],[1.1,.75]],[[.85,.2],[1.1,.2],[1.1,.4]],[[.5,.78],[.5,.62]]]){ctx.beginPath();L.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.stroke()}
      ctx.fillStyle='#e8c35a';for(const[u,v]of[[.12,.1],[.75,.12],[.1,.7],[1.1,.75],[1.1,.4],[.3,.24]]){ctx.beginPath();ctx.arc(u,v,.025,0,7);ctx.fill()}});
    box(-.36,-.26,.06,.36,.36,.07,'#1f2433','#2b3142');onTop(-.36,-.26,.131,()=>{ctx.fillStyle='#3a4256';ctx.fillRect(.05,.05,.12,.03)});
    for(let k=0;k<6;k++){floorQ(-.4+k*.065,.11,.03,.05,'#e8c35a',.061);floorQ(.01,-.23+k*.055,.05,.03,'#e8c35a',.061)}
    box(.14,-.32,.06,.22,.13,.05,'#1f2433','#2b3142');box(.14,-.12,.06,.22,.13,.05,'#1f2433','#2b3142');
    cyl(.42,.22,.06,.07,.18,['#1d4f99','#7fb0f0','#2a62b8'],'#c8d6ee');cyl(.24,.3,.06,.055,.14,['#1d4f99','#7fb0f0','#2a62b8'],'#c8d6ee');
    for(let u=-.5;u<.5;u+=.075)floorQ(u,.33,.045,.1,'#e8c35a',.061)},
  cooler(){gshadow(0,0,.74);
    box(-.42,-.42,0,.84,.84,.36,'#7f8a98','#b8c2cd');
    for(let u=-.38;u<.42;u+=.075){faceY(u,.42,.03,.032,.3,'#5d6774');faceX(.42,u,.03,.032,.3,'#4d5663')}
    box(-.45,-.45,.36,.9,.9,.13,'#1f2433','#2b3142');
    fanTop(0,0,.49,.38,'#3d9bd1','#9aa3b4');
    onTop(0,0,.49,()=>{ctx.strokeStyle='rgba(130,210,255,.9)';ctx.lineWidth=.03;ctx.beginPath();ctx.arc(0,0,.4,0,7);ctx.stroke()});
    for(const[u,v]of[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]])onTop(u,v,.49,()=>C(0,0,.035,'#9aa3b4'))},
  cpu(){gshadow(0,0,.7);
    box(-.52,-.52,0,1.04,1.04,.06,'#1c6b42','#2f8a55');
    onTop(-.52,-.52,.061,()=>{ctx.fillStyle='#e8c35a';ctx.beginPath();ctx.moveTo(.05,.05);ctx.lineTo(.2,.05);ctx.lineTo(.05,.2);ctx.closePath();ctx.fill();
      ctx.fillStyle='#d8dde4';for(let i=0;i<6;i++){ctx.fillRect(.16+i*.12,.9,.06,.035);ctx.fillRect(.9,.16+i*.12,.035,.06)}});
    box(-.34,-.34,.06,.68,.68,.1,'#9aa3ae','#dfe3e8');
    onTop(-.34,-.34,.161,()=>{const g=ctx.createLinearGradient(0,0,.68,.68);g.addColorStop(0,'rgba(255,255,255,.5)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.08)');ctx.fillStyle=g;ctx.fillRect(0,0,.68,.68)});
    faceText('BYTE',0,-.06,.161,.15,'#8a93a0','F',900);faceText('CORE i9',0,.12,.161,.09,'#9ba3ae','F',800)},
  ram(){gshadow(0,0,.78,.18);
    box(-.72,-.05,.02,1.44,.06,.42,'#17663b','#2f9e5f');
    for(let u=-.68;u<.66;u+=.055)faceY(u,.012,.02,.032,.07,'#e8c35a');faceY(-.09,.012,.02,.05,.07,'#17663b');
    box(-.7,-.09,.1,1.4,.14,.3,'#23262e','#30343d');
    faceY(-.7,.05,.3,1.4,.06,'#d6394a');faceText('DDR5',-.36,.051,.21,.11,'#eef0f5','Y',900);faceText('16 GB',.38,.051,.21,.09,'#9aa3b4','Y',800);
    for(let i=0;i<14;i++)floorQ(-.68+i*.098,-.07,.1,.1,`hsl(${(i*26+190)%360},90%,62%)`,.401)},
  gpu(){gshadow(0,0,.86);
    box(-.74,-.38,0,1.44,.76,.06,'#17663b','#2f9e5f');for(let u=-.3;u<.38;u+=.05)faceY(u,.381,0,.03,.05,'#e8c35a');
    box(-.78,-.42,.06,1.5,.84,.3,'#23262e','#2d3139');
    faceY(-.78,.42,.22,1.5,.05,'#d6394a');faceY(-.78,.42,.1,1.5,.025,'#3a3f4a');
    for(const cx of[-.38,.36])fanTop(cx,0,.36,.34,'#4a505c','#d6394a');
    box(.72,-.44,0,.05,.88,.48,'#aab2bd','#d5dae0');for(let k=0;k<4;k++)faceX(.771,-.32+k*.16,.12,.1,.24,'#7c8590');
    faceText('BYTE',-.05,.421,.17,.08,'#eef0f5','Y',900)},
  pc(){gshadow(0,0,.82);
    const x=-.34,y=-.58,w=.68,d=1.16,h=1.34;
    box(x,y,0,w,d,h,'#1b1e25','#262a33');
    onX(x+w+.002,y+.07,.09,()=>{const W=d-.14,H=h-.2;ctx.fillStyle='#0d1016';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#232833';ctx.fillRect(.08,.12,W*.6,H*.72);
      ctx.fillStyle='#d6394a';ctx.fillRect(.06,.38,W*.62,.1);ctx.fillStyle='#3a404c';ctx.fillRect(.06,.44,W*.62,.06);
      ctx.fillStyle='#3a404c';ctx.fillRect(.22,.72,.2,.2);ctx.strokeStyle='#38c4df';ctx.lineWidth=.03;ctx.beginPath();ctx.arc(.32,.82,.08,0,7);ctx.stroke();
      [.3,.65,1.0].forEach((v,i)=>{ctx.strokeStyle=`hsl(${300-i*60},95%,62%)`;ctx.lineWidth=.035;ctx.beginPath();ctx.arc(W-.17,v,.13,0,7);ctx.stroke();ctx.fillStyle='#1a1e27';ctx.beginPath();ctx.arc(W-.17,v,.1,0,7);ctx.fill()});
      const g=ctx.createLinearGradient(0,H,W,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.18)');g.addColorStop(.62,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)});
    faceY(x+.05,y+d,.1,w-.1,h-.2,'#20242c');for(let v=.16;v<h-.16;v+=.06)faceY(x+.08,y+d+.001,v,w-.16,.022,'#2b3039');
    onY(x,y+d+.002,0,()=>{const g=ctx.createLinearGradient(0,.15,0,h-.15);['#ff4fd8','#7b6cf0','#38c4df','#2fe08a'].forEach((c,i)=>g.addColorStop(i/3,c));ctx.fillStyle=g;ctx.fillRect(w/2-.025,.15,.05,h-.3)});
    {const[a,b]=P(x+w*.5,y+d,h-.06);C(a,b,.03,'#38c4df')}
    for(let k=0;k<5;k++)floorQ(x+.12,y+.2+k*.12,w-.24,.04,'#14171d',h+.001)},
  /* notebook meio aberto: base com teclado e a tela de pé, com o logo */
  note(){gshadow(0,.05,.9,.2);
    box(-.78,-.5,0,1.56,1.0,.07,'#9aa3b4','#cfd6e0');
    onTop(-.7,-.42,.071,()=>{ctx.fillStyle='#2b3039';for(let r=0;r<4;r++)for(let c=0;c<11;c++)ctx.fillRect(.04+c*.127,.04+r*.11,.1,.08);ctx.fillStyle='#b8c0cc';ctx.fillRect(.5,.5,.42,.26)});
    box(-.78,-.56,.07,1.56,.06,.98,'#3d4552','#5a6474');
    onY(-.74,-.5,.1,()=>{const W=1.48,H=.86,g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a4f8f');g.addColorStop(1,'#4d7cc9');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ffffff22';ctx.beginPath();ctx.moveTo(0,H);ctx.lineTo(W*.55,0);ctx.lineTo(W*.75,0);ctx.lineTo(W*.2,H);ctx.fill();
      ctx.fillStyle='#eef0f5';ctx.font='900 .16px Fredoka,sans-serif';ctx.textAlign='center';ctx.fillText('BYTE',W/2,H/2+.05)})},
  /* servidor de rack: gabinete alto com gavetas e luzinhas */
  srv(){gshadow(0,0,.8);
    const x=-.42,y=-.5,w=.84,d=1.0,h=1.5;
    box(x,y,0,w,d,h,'#1b2636','#2c3e57');
    for(let k=0;k<6;k++){const z=.1+k*.22;faceY(x+.05,y+d,z,w-.1,.17,'#22324a');faceY(x+.08,y+d+.001,z+.06,w*.55,.04,'#14202f');
      onY(x,y+d+.002,0,()=>{ctx.fillStyle=k%2?'#2fe08a':'#38c4df';ctx.beginPath();ctx.arc(w-.14,h-z-.085,.028,0,7);ctx.fill();ctx.fillStyle='#f2a541';ctx.beginPath();ctx.arc(w-.22,h-z-.085,.022,0,7);ctx.fill()})}
    for(let k=0;k<8;k++)floorQ(x+.1,y+.1+k*.1,w-.2,.035,'#111a27',h+.001);
    faceText('BYTE',x+w/2,y+d+.003,h-.02,.09,'#9fb3cc','Y',900)}
};
/* ---------- esteiras, melhorias, decoração, automação e área externa ---------- */
function beltArt(i){const T=BELTS[+i]||BELTS[0],gold=+i===2;gshadow(0,0,.95);
  for(const[x,y]of[[-.78,-.22],[.7,-.22],[-.78,.16],[.7,.16]])box(x,y,0,.07,.07,.32,'#3a3f47');
  box(-.84,-.27,.32,1.68,.54,.1,shade(T.c,gold?.85:.8),shade(T.c,gold?1.05:1));
  floorQ(-.8,-.22,1.6,.44,'#2b2f36',.421);for(let u=-.76;u<.8;u+=.13)floorQ(u,-.22,.045,.44,'#3f444c',.422);
  faceY(-.84,.27,.34,1.68,.06,shade(T.c,.7));if(+i>0)faceY(-.84,.27,.4,1.68,.02,'#ffffffaa');
  for(const u of[-.5,.15])crate(u,-.16,.43,.34,.3,.26,u*10+3);
  const[a,b]=P(.66,.27,.2);ctx.fillStyle=T.c;ctx.beginPath();ctx.moveTo(a+.1,b+.05);ctx.lineTo(a-.04,b-.06);ctx.lineTo(a-.04,b+.12);ctx.closePath();ctx.fill()}
const UP_ART={
  cafe(){gshadow(0,0,.6);box(-.38,-.3,0,.76,.6,.95,'#2b2f36','#3a3f47');faceY(-.3,.3,.42,.6,.36,'#1b1e23');
    floorQ(-.28,.0,.56,.28,'#1b1e23',.24);box(-.12,.05,.24,.24,.2,.18,'#f4f1ea','#ffffff');floorQ(-.08,.08,.16,.1,'#6b3f22',.421);
    faceY(-.3,.3,.82,.6,.08,'#e5484d');{const[a,b]=P(.2,.3,.68);C(a,b,.04,'#2fe08a')}
    for(let k=0;k<3;k++){ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=.025;const[a,b]=P(0,.15,.48+k*.02);ctx.beginPath();ctx.moveTo(a-.05+k*.05,b-.04);ctx.bezierCurveTo(a-.1+k*.05,b-.14,a+k*.05,b-.18,a-.04+k*.05,b-.3);ctx.stroke()}},
  tenis(){gshadow(0,0,.62);onY(-.6,0,0,()=>{
      ctx.fillStyle='#f4f1ea';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1.2,0);ctx.quadraticCurveTo(1.32,.02,1.3,.12);ctx.lineTo(0,.12);ctx.closePath();ctx.fill();
      ctx.fillStyle='#3d9bd1';ctx.beginPath();ctx.moveTo(.02,.12);ctx.lineTo(.02,.55);ctx.quadraticCurveTo(.05,.62,.2,.6);ctx.lineTo(.45,.55);ctx.quadraticCurveTo(.7,.4,1.0,.3);ctx.quadraticCurveTo(1.28,.24,1.28,.12);ctx.closePath();ctx.fill();
      ctx.fillStyle='#ff6b4a';ctx.beginPath();ctx.moveTo(.25,.12);ctx.quadraticCurveTo(.55,.38,.95,.2);ctx.lineTo(.9,.16);ctx.quadraticCurveTo(.55,.3,.32,.12);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#ffffff';ctx.lineWidth=.03;for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(.5+k*.1,.48-k*.05);ctx.lineTo(.6+k*.1,.53-k*.05);ctx.stroke()}
      ctx.fillStyle='#1f2433';ctx.fillRect(.05,.42,.12,.1)})},
  solar(){gshadow(0,0,.8);for(const[x,y]of[[-.5,-.3],[.45,-.3]])box(x,y,0,.06,.06,.3,'#7c8590');
    const p=[P(-.7,-.45,.3),P(.7,-.45,.3),P(.7,.45,.75),P(-.7,.45,.75)];poly(p,'#c9ced6');
    const q=(u,v)=>{const x=-.66+u*1.32,y=-.41+v*.82,z=.31+v*.43;return P(x,y,z)};poly([q(0,0),q(1,0),q(1,1),q(0,1)],'#1c3f7a');
    ctx.strokeStyle='#6f9be0';ctx.lineWidth=.014;for(let k=1;k<6;k++){ctx.beginPath();ctx.moveTo(...q(k/6,0));ctx.lineTo(...q(k/6,1));ctx.stroke()}for(let k=1;k<3;k++){ctx.beginPath();ctx.moveTo(...q(0,k/3));ctx.lineTo(...q(1,k/3));ctx.stroke()}
    poly([q(.05,.05),q(.4,.05),q(.25,.95),q(.08,.95)],'rgba(255,255,255,.18)');
    const[a,b]=P(-.2,-.2,1.35);C(a,b,.16,'#ffd23f');ctx.strokeStyle='#ffd23f';ctx.lineWidth=.04;for(let k=0;k<8;k++){const an=k*Math.PI/4;ctx.beginPath();ctx.moveTo(a+Math.cos(an)*.22,b+Math.sin(an)*.22);ctx.lineTo(a+Math.cos(an)*.32,b+Math.sin(an)*.32);ctx.stroke()}},
  mkt(){gshadow(0,0,.7);for(const x of[-.45,.4])box(x,-.05,0,.07,.07,.55,'#5c6370');
    box(-.62,-.08,.5,1.24,.1,.62,'#ff6b4a','#ff8a6a');faceY(-.56,.02,.56,1.12,.5,'#fff7ea');
    faceText('OFERTA',0,.021,.95,.13,'#ff6b4a','Y',900);faceText('-30%',0,.021,.72,.2,'#1f2433','Y',900);
    for(let k=0;k<3;k++){const[a,b]=P(.62+k*.06,.0,1.0+k*.1);C(a,b,.035,'#ffd23f')}},
  poster(){gshadow(0,0,.62);box(-.55,-.1,0,1.1,.1,1.1,'#d8cdb8','#e8dfcd');faceY(-.42,0,.18,.84,.8,'#1f2433');
    onY(-.38,.001,.22,()=>{const g=ctx.createLinearGradient(0,0,0,.72);g.addColorStop(0,'#7b6cf0');g.addColorStop(1,'#ff4fd8');ctx.fillStyle=g;ctx.fillRect(0,0,.76,.72);
      ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(.38,.42,.14,0,7);ctx.fill();ctx.fillStyle='#1f2433';ctx.fillRect(.08,.1,.6,.08);ctx.fillStyle='#38c4df';ctx.beginPath();ctx.moveTo(.05,.2);ctx.lineTo(.3,.34);ctx.lineTo(.12,.4);ctx.fill()})},
  tapete(){gshadow(0,0,.75,.12);box(-.7,-.45,0,1.4,.9,.04,'#3a3f47','#4a505c');
    onTop(-.7,-.45,.041,()=>{ctx.fillStyle='#ff6b4a';ctx.fillRect(.08,.08,1.24,.06);ctx.fillRect(.08,.76,1.24,.06);ctx.fillStyle='#5c6370';for(let u=.2;u<1.25;u+=.12)for(let v=.22;v<.72;v+=.12){ctx.beginPath();ctx.arc(u,v,.03,0,7);ctx.fill()}})},
  rgb(){gshadow(0,0,.7,.15);box(-.75,-.08,0,1.5,.16,.08,'#1f2433','#2b3142');
    for(let i=0;i<16;i++){const c=`hsl(${i*22},95%,60%)`,u=-.72+i*.09;floorQ(u,-.04,.07,.08,c,.081);const[a,b]=P(u+.035,0,.1);ctx.fillStyle=`hsla(${i*22},95%,60%,.25)`;ctx.beginPath();ctx.arc(a,b,.16,0,7);ctx.fill()}},
  ar(){gshadow(0,0,.7,.15);box(-.7,-.22,.3,1.4,.44,.42,'#e8ecf0','#f7f9fb');faceY(-.66,.22,.36,1.32,.06,'#c9d1d9');
    for(let k=0;k<4;k++)faceY(-.6,.221,.43+k*.05,1.2,.015,'#b7c0ca');{const[a,b]=P(.5,.22,.62);C(a,b,.03,'#2fe08a')}
    ctx.strokeStyle='#8fd3ff';ctx.lineWidth=.03;for(let k=0;k<3;k++){const[a,b]=P(-.4+k*.4,.4,.2);ctx.beginPath();ctx.moveTo(a,b);ctx.bezierCurveTo(a-.06,b+.08,a+.06,b+.14,a,b+.22);ctx.stroke()}
}
};
function robotArt(){gshadow(0,0,.7);box(-.6,-.4,0,1.2,.8,.5,'#5c6370','#8b929b');
  cyl(0,0,.5,.18,.12,['#c96a1e','#ffa255','#d9742a'],'#ffb06a');
  const seg=(x0,y0,z0,x1,y1,z1,w)=>{const[a,b]=P(x0,y0,z0),[c,d]=P(x1,y1,z1);ctx.strokeStyle='#f2622a';ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=w*.3;ctx.stroke()};
  seg(0,0,.62,-.1,.05,1.3,.16);seg(-.1,.05,1.3,.35,.25,1.15,.13);{const[a,b]=P(-.1,.05,1.3);C(a,b,.1,'#3a3f47');C(a,b,.05,'#9aa3b4')}
  {const[a,b]=P(.35,.25,1.15);C(a,b,.08,'#3a3f47');ctx.strokeStyle='#3a3f47';ctx.lineWidth=.05;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+.06,b+.22);ctx.moveTo(a,b);ctx.lineTo(a+.16,b+.14);ctx.stroke()}
  box(.25,.15,.5,.24,.2,.16,'#c8925a','#d9a670');{const[a,b]=P(-.45,.4,.3);C(a,b,.05,'#2fe08a')}}
const XT_ART={
  annex(){gshadow(0,0,1.1,.18);const x=-.9,y=-.6,w=1.8,d=1.2,h=.75;
    box(x,y,0,w,d,h,'#e8ecf0','#f4f6f8');for(let u=x+.06;u<x+w;u+=.12)faceY(u,y+d+.001,0,.025,h,'#d2d8de');for(let v=y+.06;v<y+d;v+=.12)faceX(x+w+.001,v,0,.025,h,'#c4cbd2');
    poly([P(x,y,h),P(x+w,y,h),P(x+w,y+d/2,h+.38),P(x,y+d/2,h+.38)],'#5a6270');poly([P(x,y+d/2,h+.38),P(x+w,y+d/2,h+.38),P(x+w,y+d,h),P(x,y+d,h)],'#3a3f4a');
    poly([P(x+w,y,h),P(x+w,y+d,h),P(x+w,y+d/2,h+.38)],'#cfd5db');
    faceY(x+.62,y+d+.002,0,.56,.55,'#4a505c');for(let v=.05;v<.55;v+=.07)faceY(x+.62,y+d+.003,v,.56,.015,'#3a3f47');
    faceY(x+.15,y+d+.002,.55,1.5,.16,'#1f2433');faceText('DEPÓSITO',x+.9,y+d+.004,.63,.1,'#ffffff','Y',900);
    for(const u of[x+.52,x+1.24])box(u,y+d,0,.06,.06,.42,'#e2b93b')},
  rack(){gshadow(0,0,.8);const up='#2f5f9e',bm='#e8742c';
    for(const x of[-.7,.62])for(const y of[-.28,.18])box(x,y,0,.07,.07,1.2,up);
    for(const z of[.1,.55,1.0]){box(-.7,-.28,z,1.39,.07,.06,bm);box(-.7,.18,z,1.39,.07,.06,bm);floorQ(-.64,-.22,1.28,.42,'rgba(120,125,130,.55)',z+.06)}
    crate(-.6,-.2,.16,.42,.36,.3,2);crate(-.12,-.2,.16,.42,.36,.3,5);crate(-.4,-.2,.61,.42,.36,.3,9)},
  dock(){gshadow(0,0,.8,.15);box(-.75,-.1,0,1.5,.2,.9,'#4f6d8a','#3a3f47');faceY(-.5,.1,0,1.0,.75,'#6c7684');
    for(let v=.06;v<.75;v+=.08)faceY(-.5,.101,v,1.0,.02,'#58616c');for(const u of[-.62,.55])box(u,.12,0,.08,.08,.7,'#e2b93b');
    onY(-.5,.102,.0,()=>{for(let u=0;u<1;u+=.16){ctx.fillStyle='#e2b93b';ctx.beginPath();ctx.moveTo(u,0);ctx.lineTo(u+.08,0);ctx.lineTo(u+.16,.08);ctx.lineTo(u+.08,.08);ctx.fill()}})},
  crate(){gshadow(0,0,.62);crate(-.45,-.4,0,.9,.8,.7,11);const[a,b]=P(0,0,1.25);C(a,b,.27,'#8d6cd9');C(a,b,.21,'#a98bf0');ctx.font='900 .3px Nunito,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText('?',a,b+.02);
    for(const[dx,dy,c]of[[-.42,-.15,'#ffd23f'],[.45,-.3,'#38c4df'],[.3,.12,'#ff9ec4']]){C(a+dx,b+dy,.035,c)}}
};
const ARTS={
  i:k=>ITEM_ART[k]&&ITEM_ART[k](),
  f:(k,t)=>{if(k==='shelf')return drawShelf({t:k,x:0,y:0,r:0,id:-1},['wafer','pcb','cpu','sil','cobre','ram','plast','alu','cooler']);drawFurnAt({t:k,x:0,y:0,r:0,id:-1},t,true)},
  b:i=>beltArt(i),
  g:k=>UP_ART[k]&&UP_ART[k](),
  d:k=>UP_ART[k]&&UP_ART[k](),
  t:k=>k==='maq'?robotArt():k==='indus'?beltArt(2):beltArt(0),
  x:k=>XT_ART[k]&&XT_ART[k]()
};
/* prepara as figuras depois que as fontes carregam (o texto das peças usa a fonte do jogo) */
(document.fonts&&document.fonts.ready||Promise.resolve()).then(()=>setTimeout(function w(){if(!S)return setTimeout(w,1000);artWarm()},1200));
