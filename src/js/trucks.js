/* ---------- caminhões: entrega dos pedidos e fornecedor de matéria-prima ----------
   Só visual: o dinheiro e as peças já entram na hora. Os veículos não vão para o save. */
let TRUCKS=[],truckT=0;
const LANE_IN=UH+2.55,LANE_OUT=UH+2.05,DOCK={x:1.65,y:UH+.85};
function spawnTruck(kind,label){
  if(!S||S.demo&&kind!=='deliv')return;
  const same=TRUCKS.find(v=>v.kind===kind&&v.ph!=='out');
  if(same){same.n=Math.min(6,same.n+2);if(same.ph==='stop')same.wait=Math.max(same.wait,1.5);return}
  if(kind==='deliv')TRUCKS.push({kind,label,n:3,ph:'in',wait:0,i:0,x:-22,y:LANE_IN,rot:Math.PI/2,path:[{x:-1.5,y:LANE_IN},{x:DOCK.x,y:DOCK.y}],sp:5});
  else TRUCKS.push({kind,label,n:3,ph:'in',wait:0,i:0,x:UW+22,y:LANE_OUT,rot:-Math.PI/2,path:[{x:6.5,y:LANE_OUT}],sp:5});
}
function stepTrucks(t){
  const dt=Math.min(.1,(t-(truckT||t))/1000)*(S&&S.speed?Math.min(2,S.speed):0);truckT=t;
  for(const v of TRUCKS){
    if(v.ph==='stop'){v.wait-=dt;v.ct=(v.ct||0)+dt;const goal=v.kind==='deliv'?Math.PI/2:-Math.PI/2;v.rot+=(goal-v.rot)*Math.min(1,dt*4);
      if(v.wait<=0){v.ph='out';v.path=v.kind==='deliv'?[{x:4.5,y:LANE_IN},{x:UW+26,y:LANE_IN}]:[{x:-26,y:LANE_OUT}]}continue}
    let d=v.sp*dt*(v.path.length===1&&v.ph==='in'?Math.max(.35,Math.min(1,Math.hypot(v.path[0].x-v.x,v.path[0].y-v.y)/3)):1);
    while(d>0&&v.path.length){const p=v.path[0],dx=p.x-v.x,dy=p.y-v.y,L=Math.hypot(dx,dy);
      if(L>.01){const want=Math.atan2(dx,dy);let df=want-v.rot;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;v.rot+=df*Math.min(1,dt*5)}
      if(L<=d){v.x=p.x;v.y=p.y;v.path.shift();d-=L}else{v.x+=dx/L*d;v.y+=dy/L*d;d=0}}
    if(!v.path.length){if(v.ph==='in'){v.ph='stop';v.wait=1.2+v.n*.45;v.ct=0}else v.gone=true}
  }
  TRUCKS=TRUCKS.filter(v=>!v.gone);
}
function drawVehicle(v,t){
  const sup=v.kind==='supply';
  if(G3.ok&&G3.truck){const obj=sup?(G3.car.find(c=>c.userData.k==='van')||G3.car[G3.car.length-1]||G3.truck):G3.truck;shadowQ(v.x-1.4,v.y-.5,2.9,1,.3);g3Draw(obj,v.x,v.y,0,sup?2.1:2.5,sup?1.6:2.0,v.rot)}
  else drawTruck2D(v.x,v.y);
  if(v.ph==='stop'){
    const door={x:1.3,y:UH-.35},back=sup?{x:v.x+1.1,y:v.y-.2}:{x:v.x-1.25,y:v.y-.1},a=sup?back:door,b=sup?door:back;
    for(let k=0;k<v.n;k++){const u=(v.ct*1.1-k*.45);if(u<0||u>1)continue;const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u;box(x-.16,y-.16,.05,.32,.32,.28,'#b89466','#c9a879')}
    const[px,py]=P(v.x,v.y,2.3);const m=sup?'Matéria-prima':(v.label||'Entrega');R(px-m.length*.055-.14,py-.2,m.length*.11+.28,.32,.12,sup?'#26324ae6':'#f2622ae6');txt(m,px,py+.04,.19,'#fff','center',800);
  }
}
