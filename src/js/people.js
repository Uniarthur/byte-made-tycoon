
/* ---------- funcionários 3D low poly com uniforme ByteMade ----------
   Cada pessoa é montada com blocos (cabeça, tronco, braços, pernas) e animada por código.
   Poses: Idle, Walk, Run, Sit, Type, Clap, Carry (modificador). */
const FEM_NAMES=new Set(['Ana','Duda','Fê','Gabi','Iara','Lia','Malu','Tati','Bia']);
const HAIR_M=['curto','topete','barba','cacheado'],HAIR_F=['comprido','coque','rabo','chanel'];
function buildPeople(THREE){
  const UNI='#f2622a',UNI_D='#d24f1f',NAVY='#26324a',BOOT='#2b2f36';
  const MC=new Map();const mat=(c,extra)=>{const k=c+(extra||'');if(!MC.has(k))MC.set(k,new THREE.MeshStandardMaterial({color:c,roughness:.82,flatShading:true}));return MC.get(k)};
  const B=(w,h,d,m,x=0,y=0,z=0)=>{const me=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.frustumCulled=false;return me};
  const G=(parent,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g};
  const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
  const badge=new THREE.MeshStandardMaterial({roughness:.6,map:tex(64,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle=UNI;g.font='900 50px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('B',w/2,h/2+3)})});
  const back=new THREE.MeshStandardMaterial({roughness:.8,transparent:true,map:tex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.font='900 40px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('BYTE-MADE',w/2,h/2+2)})});
  function hair(head,style,hc,fem){
    const H=mat(hc),add=(...a)=>head.add(B(...a));
    const cap=(h=.09)=>{add(.43,h,.41,H,0,.44,0);add(.43,.22,.07,H,0,.32,-.19)};
    switch(style){
      case'curto':cap();add(.06,.12,.3,H,-.21,.33,-.03);add(.06,.12,.3,H,.21,.33,-.03);break;
      case'topete':cap();add(.34,.11,.16,H,0,.52,.1);add(.3,.06,.12,H,0,.5,-.04);add(.06,.12,.3,H,-.21,.33,-.03);add(.06,.12,.3,H,.21,.33,-.03);break;
      case'barba':add(.42,.05,.4,H,0,.43,0);add(.42,.16,.07,H,0,.33,-.19);
        add(.42,.17,.12,H,0,.07,.16);add(.07,.24,.3,H,-.2,.16,.03);add(.07,.24,.3,H,.2,.16,.03);add(.18,.04,.04,H,0,.15,.205);break;
      case'cacheado':for(const[x,y,z]of[[-.14,.47,.1],[.02,.5,.12],[.15,.47,.08],[-.15,.48,-.08],[.0,.52,-.02],[.15,.48,-.1],[-.08,.44,-.18],[.1,.44,-.18],[-.2,.36,.02],[.2,.36,.02]])add(.17,.15,.17,H,x,y,z);break;
      case'comprido':cap();add(.46,.52,.09,H,0,.18,-.2);add(.07,.42,.36,H,-.215,.24,-.02);add(.07,.42,.36,H,.215,.24,-.02);add(.38,.07,.07,H,0,.4,.19);break;
      case'coque':cap();add(.07,.14,.3,H,-.21,.34,-.03);add(.07,.14,.3,H,.21,.34,-.03);add(.2,.18,.18,H,0,.55,-.12);break;
      case'rabo':cap();add(.07,.14,.3,H,-.21,.34,-.03);add(.07,.14,.3,H,.21,.34,-.03);{const t=B(.12,.36,.11,H,0,.16,-.27);t.rotation.x=.25;head.add(t)}add(.14,.08,.08,H,0,.36,-.23);break;
      case'chanel':cap();add(.46,.3,.08,H,0,.27,-.2);add(.08,.3,.38,H,-.22,.27,0);add(.08,.3,.38,H,.22,.27,0);add(.4,.08,.07,H,0,.4,.19);break;
    }
  }
  function make(w){
    const civ=!!w.shirt,fem=w.fem,sk=mat(w.skin),skD=mat(shadeHex(w.skin,.86)),uni=mat(w.shirt||UNI),uniD=mat(civ?shadeHex(w.shirt,.8):UNI_D),navy=mat(civ?(w.pants||'#2f3a55'):NAVY),boot=mat(civ?(w.shoes||'#e8e6df'):BOOT);
    const legA=civ?mat(w.pants||'#2f3a55'):uni,legB=civ?mat(shadeHex(w.pants||'#2f3a55',.85)):uniD;// pedestre: camiseta, calça e tênis
    const root=new THREE.Group(),hips=G(root,0,.68,0),torso=G(hips),rig={root,hips,torso};
    const sw=fem?.4:.46,shx=fem?.255:.29;
    // tronco (macacão), cinto, gola, crachá e costas
    torso.add(B(sw,.5,.26,uni,0,.26,0));torso.add(B(sw+.01,.07,.27,navy,0,.04,0));torso.add(B(sw-.08,.06,.27,civ?uniD:navy,0,.5,0));
    torso.add(B(.02,.34,.005,uniD,0,.27,.131));
    if(!civ){const bd=new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),badge);bd.position.set(fem?.09:.11,.37,.132);torso.add(bd);
      const bk=new THREE.Mesh(new THREE.PlaneGeometry(.38,.095),back);bk.position.set(0,.36,-.132);bk.rotation.y=Math.PI;torso.add(bk)}
    if(w.vest){const v=mat('#c6e03a'),s=mat('#e8ecef');torso.add(B(sw+.03,.3,.285,v,0,.3,0));torso.add(B(sw+.035,.035,.29,s,0,.33,0));torso.add(B(sw+.035,.035,.29,s,0,.22,0))}
    // cabeça
    const neck=B(.13,.07,.13,sk,0,.53,0);torso.add(neck);
    const head=G(torso,0,.56,0);rig.head=head;
    head.add(B(.4,.4,.38,sk,0,.21,0));
    head.add(B(.04,.09,.08,skD,-.215,.2,0));head.add(B(.04,.09,.08,skD,.215,.2,0));
    head.add(B(.06,.07,.04,skD,0,.19,.2));
    const eye=mat('#1d1a18');head.add(B(.05,.06,.02,eye,-.085,.25,.195));head.add(B(.05,.06,.02,eye,.085,.25,.195));
    const brow=mat(w.hair);head.add(B(.09,.025,.02,brow,-.085,.31,.195));head.add(B(.09,.025,.02,brow,.085,.31,.195));
    head.add(B(.1,.02,.01,mat('#8a4a3c'),0,.11,.195));
    if(fem){head.add(B(.06,.035,.01,mat('#e89a8a'),-.13,.17,.192));head.add(B(.06,.035,.01,mat('#e89a8a'),.13,.17,.192))}
    hair(head,w.hs,w.hair,fem);
    if(w.helmet){// capacete de segurança amarelo com aba e faixa refletiva
      const Y=mat('#f2c230'),Yd=mat('#d9a514');head.add(B(.46,.17,.44,Y,0,.47,0));head.add(B(.38,.08,.36,Y,0,.58,0));head.add(B(.5,.03,.5,Yd,0,.39,.03));head.add(B(.08,.2,.46,Yd,0,.5,0));head.add(B(.47,.035,.45,mat('#e8ecef'),0,.43,0))}
    // braços
    const arm=(s)=>{const sh=G(torso,s*shx,.46,0);sh.add(B(.13,.27,.14,uni,0,-.12,0));const el=G(sh,0,-.25,0);el.add(B(.12,.2,.13,uni,0,-.09,0));el.add(B(.125,.045,.135,civ?uniD:navy,0,-.19,0));el.add(B(.1,.1,.11,sk,0,-.25,0));return{sh,el}};
    const L=arm(-1),Rr=arm(1);rig.shL=L.sh;rig.elL=L.el;rig.shR=Rr.sh;rig.elR=Rr.el;
    // pernas
    const leg=(s)=>{const th=G(hips,s*(fem?.1:.11),0,0);th.add(B(.15,.32,.17,legA,0,-.15,0));const kn=G(th,0,-.3,0);kn.add(B(.14,.28,.16,legB,0,-.13,0));kn.add(B(.15,.09,.24,boot,0,-.32,.035));return{th,kn}};
    const LL=leg(-1),RL=leg(1);rig.thL=LL.th;rig.knL=LL.kn;rig.thR=RL.th;rig.knR=RL.kn;
    // caixa para carregar
    const box=G(torso,0,.2,.32),kraft=mat('#b48c5a'),tape=mat('#d9c49a');box.add(B(.44,.3,.34,kraft));box.add(B(.08,.01,.35,tape,0,.155,0));box.visible=false;
    root.traverse(m=>{if(m.isMesh)m.frustumCulled=false});
    return{o:root,rig,box,mode:'Idle',prev:null,fade:1,t:Math.random()*10,cyc:Math.random(),ts:1,rot:0,ph:Math.random()*10};
  }
  return make;
}
function shadeHex(c,f){const n=parseInt(c.slice(1,7),16);const r=Math.min(255,Math.round((n>>16)*f)),g=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));return'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('')}
/* poses: retornam ângulos (radianos) e altura do quadril */
function poseOf(A,mode){
  const t=A.t,c=A.cyc*Math.PI*2,p={hipY:.68,lean:0,hx:0,hy:0,thL:0,knL:0,thR:0,knR:0,shLx:0,shLz:.06,elL:-.08,shRx:0,shRz:-.06,elR:-.08};
  const breathe=Math.sin(t*1.8)*.008;
  switch(mode){
    case'Idle':p.hipY+=breathe;p.hy=Math.sin(t*.45+A.ph)*.4;p.hx=Math.sin(t*.23)*.05;p.shLx=Math.sin(t*1.1)*.03;p.shRx=-p.shLx;break;
    case'Walk':{const s=Math.sin(c);p.thL=s*.55;p.thR=-s*.55;p.knL=Math.max(0,Math.sin(c+1.3))*.75;p.knR=Math.max(0,Math.sin(c+1.3+Math.PI))*.75;
      p.shLx=-s*.45;p.shRx=s*.45;p.elL=-.25;p.elR=-.25;p.hipY+=Math.abs(Math.cos(c))*.035;p.lean=.05;p.hy=Math.sin(c)*.05;break}
    case'Run':{const s=Math.sin(c);p.thL=s*.85;p.thR=-s*.85;p.knL=.3+Math.max(0,Math.sin(c+1.2))*1.1;p.knR=.3+Math.max(0,Math.sin(c+1.2+Math.PI))*1.1;
      p.shLx=-s*.8;p.shRx=s*.8;p.elL=-1.2;p.elR=-1.2;p.hipY+=Math.abs(Math.cos(c))*.07-.03;p.lean=.22;break}
    case'Sit':case'Type':{p.hipY=.52;p.thL=p.thR=-1.5;p.knL=p.knR=1.45;p.lean=.06;p.shLx=p.shRx=-.55;p.elL=p.elR=-.95;p.shLz=.12;p.shRz=-.12;p.hx=.1;
      if(mode==='Type'){p.elL+=Math.sin(t*14)*.06;p.elR+=Math.sin(t*12+1.7)*.06;p.hx=.16+Math.sin(t*.7)*.03;p.hy=Math.sin(t*.31+A.ph)*.15}
      else{p.shLx=p.shRx=-.25;p.elL=p.elR=-.5;p.hy=Math.sin(t*.4+A.ph)*.4;p.hx=0}
      p.hipY+=breathe;break}
    case'Clap':{const k=.18+Math.abs(Math.sin(t*9))*.2;p.shLx=p.shRx=-1.15;p.shLz=k;p.shRz=-k;p.elL=p.elR=-.45;p.hx=-.12;p.hipY+=Math.abs(Math.sin(t*4.5))*.03;break}
  }
  if(A.carry&&mode!=='Sit'&&mode!=='Type'){p.shLx=p.shRx=-1.0;p.shLz=-.05;p.shRz=.05;p.elL=p.elR=-.55;p.lean=Math.max(p.lean,.04)}
  return p;
}
function animatePerson(A,dt){
  A.t+=dt;
  if(A.mode==='Walk')A.cyc+=dt*A.ts/1.05;else if(A.mode==='Run')A.cyc+=dt*A.ts/1.7;
  A.fade=Math.min(1,A.fade+dt/.28);
  const cur=poseOf(A,A.mode);let p=cur;
  if(A.prev&&A.fade<1){const k=A.fade*A.fade*(3-2*A.fade);p={};for(const n in cur)p[n]=A.prev[n]+(cur[n]-A.prev[n])*k}
  A.last=p;const R=A.rig;
  R.hips.position.y=p.hipY;R.torso.rotation.x=p.lean;R.head.rotation.x=p.hx;R.head.rotation.y=p.hy;
  R.thL.rotation.x=p.thL;R.knL.rotation.x=p.knL;R.thR.rotation.x=p.thR;R.knR.rotation.x=p.knR;
  R.shL.rotation.x=p.shLx;R.shL.rotation.z=p.shLz;R.elL.rotation.x=p.elL;R.shR.rotation.x=p.shRx;R.shR.rotation.z=p.shRz;R.elR.rotation.x=p.elR;
  A.box.visible=!!A.carry;
}
function setMode(A,mode,ts=1){A.ts+=(ts-A.ts)*.2;if(A.mode===mode)return;A.prev=A.last||poseOf(A,A.mode);A.fade=0;A.mode=mode;A.ts=ts}
