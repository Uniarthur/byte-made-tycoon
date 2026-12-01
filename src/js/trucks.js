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
const LANE_IN=UH+2.55,DOCK={x:1.65,y:UH+.85};
function spawnTruck(kind,client){
  if(!S||S.demo)return;
  const same=TRUCKS.find(v=>v.kind===kind&&v.client===client&&v.ph!=='out');
  if(same){same.n=Math.min(6,same.n+2);if(same.ph==='stop')same.wait=Math.max(same.wait,1.5);return}
  TRUCKS.push({kind,client,n:3,ph:'in',wait:0,x:-24-TRUCKS.length*4,y:LANE_IN,rot:Math.PI/2,path:[{x:-3,y:LANE_IN}],sp:5,liv:liveryOf(kind,client)});
}
function stepTrucks(t){
  const dt=Math.min(.1,(t-(truckT||t))/1000)*(S&&S.speed?Math.min(2,S.speed):0);truckT=t;
  // fila: só um carro por vez na doca; os outros esperam na rua, um atrás do outro
  let busy=TRUCKS.some(v=>v.dock),q=0;
  for(const v of TRUCKS){if(v.ph!=='in'||v.dock)continue;
    if(!busy){busy=v.dock=true;v.path=[{x:-1.2,y:LANE_IN},{x:DOCK.x,y:DOCK.y}];continue}
    v.path=[{x:-3.2-q*3.6,y:LANE_IN}];q++}
  for(const v of TRUCKS){
    if(v.ph==='stop'){v.wait-=dt;v.ct=(v.ct||0)+dt;v.rot+=(Math.PI/2-v.rot)*Math.min(1,dt*4);
      if(v.wait<=0){v.ph='out';v.dock=false;v.path=[{x:4.8,y:LANE_IN},{x:UW+26,y:LANE_IN}]}continue}
    const last=v.path.length===1;let d=v.sp*dt*(last&&v.ph==='in'?Math.max(.3,Math.min(1,Math.hypot(v.path[0].x-v.x,v.path[0].y-v.y)/3)):1);
    while(d>0&&v.path.length){const p=v.path[0],dx=p.x-v.x,dy=p.y-v.y,L=Math.hypot(dx,dy);
      if(L>.01){const want=Math.atan2(dx,dy);let df=want-v.rot;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;v.rot+=df*Math.min(1,dt*5)}
      if(L<=d){v.x=p.x;v.y=p.y;v.path.shift();d-=L}else{v.x+=dx/L*d;v.y+=dy/L*d;d=0}}
    if(!v.path.length){if(v.ph==='in'&&v.dock){v.ph='stop';v.wait=1.4+v.n*.45;v.ct=0}else if(v.ph==='out')v.gone=true}
  }
  TRUCKS=TRUCKS.filter(v=>!v.gone);
}
function drawVehicle(v,t){
  const sup=v.kind==='supply',big=v.liv.model==='delivery_van';
  if(G3.ok&&G3.livery){const obj=G3.livery(v.liv);shadowQ(v.x-1.4,v.y-.5,2.9,1,.3);g3Draw(obj,v.x,v.y,0,big?2.5:2.1,big?2.0:1.7,v.rot)}
  else drawTruck2D(v.x,v.y);
  if(v.ph==='stop'){
    const door={x:1.3,y:UH-.35},back={x:v.x-(big?1.35:1.05),y:v.y-.1},a=sup?back:door,b=sup?door:back;
    for(let k=0;k<v.n;k++){const u=(v.ct*1.1-k*.45);if(u<0||u>1)continue;const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;box(x-.16,y-.16,.05,.32,.32,.28,'#b89466','#c9a879')}
    const[px,py]=P(v.x,v.y,2.4);const m=sup?'Chegou matéria-prima':v.client==='Cliente misterioso'?'Carga discreta':'Coletando: '+v.client;R(px-m.length*.055-.14,py-.2,m.length*.11+.28,.32,.12,sup?'#26324ae6':'#f2622ae6');txt(m,px,py+.04,.19,'#fff','center',800);
  }
}
