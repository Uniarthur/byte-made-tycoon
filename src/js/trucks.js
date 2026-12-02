/* ---------- caminhões: entrega dos pedidos e fornecedor de matéria-prima ----------
   Só visual: o dinheiro e as peças já entram na hora. Os veículos não vão para o save. */
let TRUCKS=[],truckT=0;
/* pintura de cada empresa: modelo, cor da lataria, cor da cabine e o adesivo da lateral */
const LIVERY={
  'Fornecedor':{model:'delivery_van',body:'#2d4f7c',accent:'#f2c94c',ink:'#2d4f7c',name:'MinaSul Insumos',sub:'silício · cobre · plástico',mark:'M',big:1},
  'Loja Vitrine':{model:'delivery_van',body:'#e9e4da',accent:'#d6336c',ink:'#d6336c',name:'Loja Vitrine',mark:'V',big:1},
  'PixelHouse':{model:'van',body:'#7a5af5',ink:'#5b3fd6',name:'PixelHouse',mark:'P'},
  'Lan House Turbo':{model:'van',body:'#1f2433',ink:'#e8742c',panel:'#ffd23f',name:'Lan House Turbo',mark:'T'},
  'Startup Nuvem':{model:'van',body:'#dff1fb',ink:'#2b8ad8',name:'Startup Nuvem',mark:'N'},
  'GameZone':{model:'van',body:'#2fb67c',ink:'#16784f',name:'GameZone',mark:'G'},
  'Escola Aprender':{model:'van',body:'#f2c94c',ink:'#3a3f8f',name:'Escola Aprender',mark:'A'},
  'TechMania':{model:'delivery_van',body:'#e5484d',accent:'#ffffff',ink:'#c32d33',name:'TechMania',mark:'T',big:1},
  'Data Center Sul':{model:'delivery_van',body:'#3b414d',accent:'#9aa3ad',ink:'#1f8a70',name:'Data Center Sul',mark:'D',big:1},
  'Clã dos Gamers':{model:'van',body:'#2b2233',ink:'#8d6cd9',name:'Clã dos Gamers',mark:'C'},
  'Montadora Byte':{model:'delivery_van',body:'#f4f4f1',accent:'#26324a',ink:'#26324a',name:'Montadora Byte',mark:'B',big:1},
  'Fone Já':{model:'van',body:'#ff8a3d',ink:'#d45d12',name:'Fone Já',mark:'F'},
  'Cliente misterioso':{model:'van',body:'#1a1c20'}
};
const STREAM_LIV=['#8d6cd9','#e5484d','#2b8ad8','#2fb67c','#f2622a'];
function liveryOf(kind,client){
  if(kind==='supply')return{key:'Fornecedor',...LIVERY['Fornecedor']};
  const base=String(client||'').replace(/ VIP$/,'');
  if(LIVERY[base])return{key:base,...LIVERY[base]};
  const h=[...base].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7),col=STREAM_LIV[h%STREAM_LIV.length];
  return{key:base,model:'van',body:col,ink:col,name:base,sub:'ao vivo',mark:base[0]||'?'};
}
const LANE_IN=UH+2.65;
/* o veículo encosta no meio-fio com a traseira ao lado da expedição;
   a carga passa por uma esteira de roletes em L até a porta */
/* aberturas no canteiro: entrada (rua → via de carga) e saída (via → rua) */
const GAP_IN=[-5.4,-1.2],GAP_OUT=[UW-3.4,UW+.8];
/* curva suave em S entre duas faixas (pontos amostrados; o veículo segue um por um) */
function sCurve(x0,y0,x1,y1,n=10){const out=[];for(let i=1;i<=n;i++){const t=i/n,e=t*t*(3-2*t);out.push({x:x0+(x1-x0)*t,y:y0+(y1-y0)*e})}return out}
const REAR_X=2.6,CURB=UH+.95,vLen=v=>v.liv.model==='delivery_van'?3.2:2.35;
const RAMP=[{x:REAR_X-.15,y:CURB},{x:1.3,y:CURB},{x:1.3,y:UH-.5}];
function spawnTruck(kind,client,oid){
  if(!S||S.demo)return;
  const same=TRUCKS.find(v=>v.kind===kind&&v.client===client&&v.ph!=='out');
  if(same){same.n=Math.min(6,same.n+2);if(oid!=null)same.orders.push(oid);if(same.ph==='stop')same.wait=Math.max(same.wait,1.5);return}
  {const back=TRUCKS.filter(v=>v.ph==='in').reduce((m,v)=>Math.min(m,v.s??0),1e9);TRUCKS.push({kind,client,orders:oid!=null?[oid]:[],n:3,ph:'in',wait:0,x:-34,y:LANE_IN,rot:Math.PI/2,s:Math.min(0,back-4.5),sp:5,liv:liveryOf(kind,client)})}
}
/* cada veículo anda por uma rota fixa (rua → curva → via de carga → vaga) medida em metros (v.s).
   Ninguém passa do que está na frente: fica a uma distância segura atrás dele. */
const WAIT_X=-.6;
function routeIn(v){return[{x:-34,y:LANE_IN},{x:GAP_IN[0]-.8,y:LANE_IN},...sCurve(GAP_IN[0]-.8,LANE_IN,GAP_IN[1]+.4,CURB),{x:WAIT_X,y:CURB},{x:REAR_X+vLen(v)/2,y:CURB}]}
function routeOut(v){return[{x:v.x,y:v.y},{x:GAP_OUT[0]-.6,y:CURB},...sCurve(GAP_OUT[0]-.6,CURB,GAP_OUT[1]+.8,LANE_IN),{x:UW+30,y:LANE_IN}]}
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const headAt=(R,s)=>{const p=ptAt(R,Math.max(0,s)),q=ptAt(R,Math.max(0,s)+.3);return Math.atan2(q.x-p.x,q.y-p.y)};
function placeOn(v,dt){
  const p=ptAt(v.route,Math.max(0,v.s)),q=ptAt(v.route,Math.max(0,v.s)+.35);v.spin=(v.spin||0)+Math.hypot(p.x-(v.x??p.x),p.y-(v.y??p.y))/.3;v.x=p.x;v.y=p.y;
  // volante: olha um pouco à frente na rota e vira as rodas da frente antes da curva; depois volta ao centro
  const st=Math.max(-.6,Math.min(.6,angD(headAt(v.route,v.s+1.3),headAt(v.route,v.s))*1.5));v.steer=(v.steer||0)+(st-(v.steer||0))*Math.min(1,dt*5);
  if(Math.hypot(q.x-p.x,q.y-p.y)>.01){const want=Math.atan2(q.x-p.x,q.y-p.y);let df=want-v.rot;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;v.rot+=df*Math.min(1,dt*6)}
}
function stepTrucks(t){
  const dt=Math.min(.1,(t-(truckT||t))/1000)*(S&&S.speed?Math.min(2,S.speed):0);truckT=t;
  for(const v of TRUCKS){if(!v.route){v.route=routeIn(v);v.rl=pathLen(v.route);v.s=v.s??0}}
  // o primeiro que chegou (e ainda não descarregou) fica com a vaga
  if(!TRUCKS.some(v=>v.dock&&v.ph!=='out')){const nx=TRUCKS.find(v=>v.ph==='in');if(nx)nx.dock=true}
  // fila: do mais adiantado para o mais atrasado
  const line=TRUCKS.filter(v=>v.ph==='in'||v.ph==='stop').sort((a,b)=>(b.ph==='stop'?1e9:b.s)-(a.ph==='stop'?1e9:a.s));
  let ahead=null;
  for(const v of line){
    if(v.ph==='stop'){ahead=v;continue}
    const waitS=v.rl-(REAR_X+vLen(v)/2-WAIT_X);// ponto de espera na via, antes da vaga
    let max=v.dock?v.rl:waitS;
    if(ahead){const as=ahead.ph==='stop'?v.rl-(v.route[v.route.length-1].x-ahead.x):ahead.s;max=Math.min(max,as-(vLen(ahead)+vLen(v))/2-.7)}
    const gap=max-v.s,sp=v.sp*Math.max(0,Math.min(1,gap/2.5));
    v.s=Math.min(max,v.s+Math.max(gap>.05?.6:0,sp)*dt);placeOn(v,dt);
    if(v.dock&&v.s>=v.rl-.01){v.ph='stop';v.wait=2.4+v.n*.7;v.ct=0}
    ahead=v;
  }
  for(const v of TRUCKS){
    if(v.ph==='stop'){v.wait-=dt;v.ct=(v.ct||0)+dt;v.rot+=(Math.PI/2-v.rot)*Math.min(1,dt*4);
      v.steer=(v.steer||0)*(1-Math.min(1,dt*4));
      if(v.wait<=0){if(v.orders&&v.orders.length){deliverSupply(v.orders);v.orders=[]}v.ph='out';v.dock=false;v.route=routeOut(v);v.rl=pathLen(v.route);v.s=0}}
    else if(v.ph==='out'){v.s+=v.sp*dt;placeOn(v,dt);if(v.s>=v.rl)v.gone=true}
  }
  TRUCKS=TRUCKS.filter(v=>!v.gone);
}
/* posição da k-ésima caixa na esteira (0 = traseira do caminhão, 1 = dentro da porta) */
function crateU(v,k){return Math.min(1,Math.max(0,(v.ct-.85)*.8-k*.5))}
const RAMP_R=roundPath(RAMP,.7);
function drawRamp(v){
  if(v.ct<=.2)return;
  const g=Math.max(0,Math.min(1,(v.ct-.2)/.55,v.wait/.45)),Rp=g<1?slicePath(RAMP_R,pathLen(RAMP_R)*(1-Math.pow(1-g,3))):RAMP_R;
  drawBeltBody(Rp,.25,.15,'#5c6370','#7a828d','#3f444c',null,0,.16);if(g<1){growTip(Rp,.25,.15,performance.now());return}
  const sup=v.kind==='supply',L=pathLen(RAMP_R);
  for(let k=0;k<v.n;k++){const u=crateU(v,k);if(u<=0||u>=1)continue;const q=ptAt(RAMP_R,(sup?u:1-u)*L);box(q.x-.17,q.y-.17,.15,.34,.34,.28,'#b89466','#c9a879');faceY(q.x-.05,q.y+.17,.24,.1,.1,'#9a7a50')}
}
function drawVehicle(v,t){
  const sup=v.kind==='supply',big=v.liv.model==='delivery_van',along=Math.abs(Math.sin(v.rot))>.7,len=vLen(v),stop=v.ph==='stop';
  if(along)shadowQ(v.x-len/2,v.y-.5,len,1,.28);else shadowQ(v.x-.5,v.y-len/2,1,len,.28);
  if(G3.ok&&G3.livery){const obj=G3.livery(v.liv),W=obj.userData.wheels;
    if(W&&window.THREE_Q){const Q=THREE_Q;for(const n of W.front)n.quaternion.copy(Q.y(v.steer||0)).multiply(n.userData.q0).multiply(Q.x(v.spin||0));for(const n of W.back)n.quaternion.copy(n.userData.q0).multiply(Q.x(v.spin||0))}
    g3Draw(obj,v.x,v.y,0,big?2.5:2.1,big?2.0:1.7,v.rot)}
  else drawTruck2D(v.x,v.y);
  if(!stop)return;
  {const[px,py]=P(v.x,v.y,big?2.1:1.8);const m=sup?'Matéria-prima':v.client==='Cliente misterioso'?'Carga discreta':v.client;
    const tw=m.length*.085+.5;R(px-tw/2,py-.17,tw,.26,.13,'#1f2433e0');C(px-tw/2+.15,py-.04,.06,sup?'#f2c94c':'#2fb67c');txt(m,px+.08,py+.02,.15,'#fff','center',800)}
}
/* pilha na expedição: cresce quando o fornecedor descarrega, diminui quando a loja carrega */
function drawDockPile(){
  const v=TRUCKS.find(v=>v.ph==='stop');if(!v)return;
  const sup=v.kind==='supply';let n=0;for(let k=0;k<v.n;k++){const u=crateU(v,k);n+=sup?(u>=1?1:0):(u<=0?1:0)}
  for(let i=0;i<n;i++){const col=i%2,row=Math.floor(i/2);box(.45+col*.38,UH-1.0,row*.3,.34,.34,.28,'#b89466','#c9a879')}
}
