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
  if(kind==='shuttle')return{key:'ByteMade',model:'delivery_van',body:'#f4f4f1',accent:'#f2622a',ink:'#f2622a',name:'Byte-Made',sub:'logística interna',mark:'B',big:1};
  const base=String(client||'').replace(/ VIP$/,'');
  if(LIVERY[base])return{key:base,...LIVERY[base]};
  const h=[...base].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7),col=STREAM_LIV[h%STREAM_LIV.length];
  return{key:base,model:'van',body:col,ink:col,name:base,sub:'ao vivo',mark:base[0]||'?'};
}
/* geometria da rua (de cima para baixo):
   via de carga UH+.25..2.45 (vaga encostada CURB e faixa de passagem THRU) · canteiro 2.45..2.85 ·
   rua: faixa dos caminhões 2.85..4.55 · carros 4.55..6.25 e 6.25..7.95 */
const CURB=UH+.9,THRU=UH+1.85,ROAD0=UH+2.85,LANE_IN=UH+3.7,LANE_B=ROAD0+4.25,BAYY=ROAD0+7.65;
/* doca do depósito (do outro lado da rua): o caminhão da casa para virado para a esquerda; a traseira fica à direita */
const ANX_DOOR=9.9,ANX_REAR=ANX_DOOR-1.3;
/* frente do depósito e o pátio na frente dele: o caminhão entra pela direita (YARD_IN), para na porta e sai pela esquerda (YARD_OUT) */
const ANX_Y0=UH+13.4,YARD_IN=18.0,YARD_OUT=3.0;let ANXPILE=0,shuttleT=30;
/* aberturas no canteiro: entrada (rua → via de carga) e saída (via → rua) */
const GAP_IN=[-11.4,-7.2],GAP_OUT=[UW+1.6,UW+5.6];
/* docas: x da traseira do veículo; a porta fica 1,3 à esquerda. A 1ª é a expedição. */
/* uma doca por área: a 1ª é a expedição (garagem); as outras abrem quando a área é expandida,
   centralizadas na frente dela (porta + caminhão ocupam ~4,7 de largura) */
const DOCKX=[2.6,ZONES[1]?(ZONES[1].x0+ZONES[1].x1)/2-.7:9.3,ZONES[2]?(ZONES[2].x0+ZONES[2].x1)/2-.7:14.55],dockDoor=i=>DOCKX[i]-1.3,nDocks=()=>Math.min(DOCKX.length,1+((S&&S.zone)||0));
/* curva suave em S entre duas faixas (pontos amostrados; o veículo segue um por um) */
function sCurve(x0,y0,x1,y1,n=10){const out=[];for(let i=1;i<=n;i++){const t=i/n,e=t*t*(3-2*t);out.push({x:x0+(x1-x0)*t,y:y0+(y1-y0)*e})}return out}
const vLen=v=>v.liv.model==='delivery_van'?3.2:2.35;
const RAMPS=DOCKX.map(r=>roundPath([{x:r-.15,y:CURB},{x:r-1.3,y:CURB},{x:r-1.3,y:UH-.5}],.6));
function spawnTruck(kind,client,oid){
  if(!S||S.demo)return;
  const same=TRUCKS.find(v=>v.kind===kind&&v.client===client&&v.ph!=='out');
  if(same){same.n=Math.min(6,same.n+2);if(oid!=null)same.orders.push(oid);if(same.ph==='stop')same.wait=Math.max(same.wait,1.5);return}
  {const back=TRUCKS.filter(v=>v.ph==='in').reduce((m,v)=>Math.min(m,v.s??0),1e9);TRUCKS.push({kind,client,orders:oid!=null?[oid]:[],n:3,ph:'in',wait:0,x:-34,y:LANE_IN,rot:Math.PI/2,s:Math.min(0,back-4.5),sp:5,dockI:-1,liv:liveryOf(kind,client)})}
}
/* rotas fixas medidas em metros (v.s). Quem ainda não tem doca espera na faixa de passagem, antes da 1ª doca. */
const WAIT_X=.5;let _pl=0;const PREFIX_L=()=>_pl||(_pl=pathLen(routeIn({dockI:-1,liv:{model:'van'}})));
function routeIn(v){const base=[{x:-34,y:LANE_IN},{x:GAP_IN[0]-.8,y:LANE_IN},...sCurve(GAP_IN[0]-.8,LANE_IN,GAP_IN[1]+.4,THRU),{x:WAIT_X,y:THRU}];
  if(v.dockI<0)return base;const cx=DOCKX[v.dockI]+vLen(v)/2;return[...base,{x:cx-2.7,y:THRU},...sCurve(cx-2.7,THRU,cx,CURB)]}
function routeOut(v){return[{x:v.x,y:v.y},...sCurve(v.x,CURB,v.x+2.7,THRU),{x:GAP_OUT[0]-.6,y:THRU},...sCurve(GAP_OUT[0]-.6,THRU,GAP_OUT[1]+.8,LANE_IN),{x:UW+30,y:LANE_IN}]}
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const headAt=(R,s)=>{const p=ptAt(R,Math.max(0,s)),q=ptAt(R,Math.max(0,s)+.3);return Math.atan2(q.x-p.x,q.y-p.y)};
function placeOn(v,dt){
  const p=ptAt(v.route,Math.max(0,v.s)),q=ptAt(v.route,Math.max(0,v.s)+.35);v.spin=(v.spin||0)+Math.hypot(p.x-(v.x??p.x),p.y-(v.y??p.y))/.3;v.x=p.x;v.y=p.y;
  // volante: olha um pouco à frente na rota e vira as rodas da frente antes da curva; depois volta ao centro
  const st=Math.max(-.6,Math.min(.6,angD(headAt(v.route,v.s+1.3),headAt(v.route,v.s))*1.5));v.steer=(v.steer||0)+(st-(v.steer||0))*Math.min(1,dt*5);
  if(Math.hypot(q.x-p.x,q.y-p.y)>.01){const want=Math.atan2(q.x-p.x,q.y-p.y);let df=want-v.rot;while(df>Math.PI)df-=2*Math.PI;while(df<-Math.PI)df+=2*Math.PI;v.rot+=df*Math.min(1,dt*6)}
}
/* quanto o veículo ainda pode andar sem encostar em ninguém à frente dele (na mesma faixa) */
function roomAhead(v){let m=1e9;const sx=Math.sin(v.rot),sy=Math.cos(v.rot);
  for(const o of TRUCKS){if(o===v||o.gone||(o.s??0)<0&&o.ph==='in')continue;const dx=o.x-v.x,dy=o.y-v.y,f=dx*sx+dy*sy,lat=Math.abs(dx*sy-dy*sx);
    if(f>0&&lat<.75)m=Math.min(m,f-(vLen(o)+vLen(v))/2-.6)}return m}
/* os veículos andam na mesma velocidade do jogo (antes paravam em 2x e a van atrasava em 4x); passos de no máximo 0,1 s */
function stepTrucks(t){
  let left=Math.min(.1,(t-(truckT||t))/1000)*(S&&S.speed?S.speed:0);truckT=t;
  do{const d=Math.min(.1,left);stepTrucksDt(d);left-=d}while(left>1e-6);
}
function stepTrucksDt(dt){
  // cada doca livre recebe o próximo da fila (ordem de chegada); vai para a doca livre mais perto
  const busy=new Set(TRUCKS.filter(v=>v.dockI>=0&&v.ph!=='out').map(v=>v.dockI));
  for(const v of TRUCKS){if(v.ph!=='in'||v.dockI>=0)continue;let fi=-1;for(let i=0;i<nDocks();i++)if(!busy.has(i)){fi=i;break}if(fi<0)break;
    v.dockI=fi;busy.add(fi);v.route=null}
  for(const v of TRUCKS){if(!v.route){v.route=routeIn(v);v.rl=pathLen(v.route)}}
  for(const v of TRUCKS){
    if(v.ph==='in'){
      let max=v.rl;if(v.s>=0){max=Math.min(max,v.s+roomAhead(v))}
      // fila pela rota em comum (rua → curva → via): ninguém encosta no da frente, nem na curva
      if(v.s<PREFIX_L()+.1)for(const o of TRUCKS){if(o===v||o.ph!=='in'||o.s<=v.s||o.s>PREFIX_L()+3)continue;max=Math.min(max,o.s-(vLen(o)+vLen(v))/2-.7)}
      const gap=max-v.s,sp=v.sp*Math.max(0,Math.min(1,gap/2.5));
      v.s=Math.min(Math.max(v.s,max),v.s+Math.max(gap>.05?.6:0,sp)*dt);placeOn(v,dt);
      if(v.dockI>=0&&v.s>=v.rl-.01){v.ph='stop';v.wait=2.4+v.n*.7;v.ct=0}
    }else if(v.ph==='stop'){v.wait-=dt;v.ct=(v.ct||0)+dt;v.rot+=(Math.PI/2-v.rot)*Math.min(1,dt*4);
      v.steer=(v.steer||0)*(1-Math.min(1,dt*4));
      if(v.wait<=0){if(v.orders&&v.orders.length){deliverSupply(v.orders);v.orders=[]}v.ph='out';v.route=routeOut(v);v.rl=pathLen(v.route);v.s=0}}
    else if(v.ph==='out'||v.ph==='cross'||v.ph==='aout'){const room=v.s>.3?roomAhead(v):1e9,gap=Math.min(room,v.rl-v.s),sp=v.sp*Math.max(0,Math.min(1,gap/2.5));v.s+=Math.max(gap>.05?.4:0,sp)*dt;placeOn(v,dt);
      if(v.s>=v.rl-.01){
        if(v.ph==='out'&&v.kind==='shuttle'){// dá a volta e vem pela faixa de baixo até o depósito
          const cx=ANX_REAR-vLen(v)/2;v.ph='cross';v.x=UW+30;v.y=LANE_B;v.rot=-Math.PI/2;v.route=[{x:UW+30,y:LANE_B},{x:YARD_IN,y:LANE_B},...sCurve(YARD_IN,LANE_B,YARD_IN-3,BAYY,16),{x:cx,y:BAYY}];v.rl=pathLen(v.route);v.s=0}
        else if(v.ph==='cross'){v.ph='astop';v.ct=0;v.wait=2.4+v.n*.7;v.got=0}
        else v.gone=true}}
    else if(v.ph==='astop'){v.wait-=dt;v.ct+=dt;v.rot+=(-Math.PI/2-v.rot)*Math.min(1,dt*4);v.steer=(v.steer||0)*(1-Math.min(1,dt*4));
      let got=0;for(let k=0;k<v.n;k++)if(crateU(v,k)>=1)got++;if(got>v.got){ANXPILE+=got-v.got;v.got=got}
      if(v.wait<=0){v.ph='aout';v.route=[{x:v.x,y:v.y},{x:YARD_OUT,y:BAYY},...sCurve(YARD_OUT,BAYY,YARD_OUT-3,LANE_B,16),{x:-34,y:LANE_B}];v.rl=pathLen(v.route);v.s=0}}
  }
  TRUCKS=TRUCKS.filter(v=>!v.gone);
  // caminhão da casa: leva para o depósito só as caixas que faltam lá (estoque acima do que cabe na oficina)
  if(S&&S.annex&&(S.anxRacks||0)>0&&!S.demo&&!S.setup&&!ANXB){shuttleT+=dt;
    if(shuttleT>10&&!TRUCKS.some(v=>v.kind==='shuttle')){const need=anxTarget()-anxBoxes().length-ANXPILE-(FORK.carry&&FORK.job!=='get'?1:0);
      if(need>0){shuttleT=0;spawnTruck('shuttle','Byte-Made');const v=TRUCKS[TRUCKS.length-1];if(v&&v.kind==='shuttle')v.n=Math.min(6,need)}}}
}
/* posição da k-ésima caixa na esteira (0 = traseira do caminhão, 1 = dentro da porta) */
function crateU(v,k){return Math.min(1,Math.max(0,(v.ct-.85)*.8-k*.5))}
const ARAMP=roundPath([{x:ANX_REAR+.15,y:BAYY},{x:ANX_DOOR,y:BAYY},{x:ANX_DOOR,y:ANX_Y0+.35}],.6);
function drawRamp(v){
  if(v.ct<=.2)return;const an=v.ph==='astop',RAMP_R=an?ARAMP:RAMPS[Math.max(0,v.dockI)];
  const g=Math.max(0,Math.min(1,(v.ct-.2)/.55,v.wait/.45)),Rp=g<1?slicePath(RAMP_R,pathLen(RAMP_R)*(1-Math.pow(1-g,3))):RAMP_R;
  drawBeltBody(Rp,.25,.15,'#5c6370','#7a828d','#3f444c',null,0,.16);if(g<1){growTip(Rp,.25,.15,performance.now());return}
  const sup=v.kind==='supply'||an,L=pathLen(RAMP_R);
  for(let k=0;k<v.n;k++){const u=crateU(v,k);if(u<=0||u>=1)continue;const q=ptAt(RAMP_R,(sup?u:1-u)*L);crate(q.x-.17,q.y-.17,.15,.34,.34,.28,k+(an?50:20))}
}
function drawVehicle(v,t){
  const sup=v.kind==='supply',big=v.liv.model==='delivery_van',along=Math.abs(Math.sin(v.rot))>.7,len=vLen(v),stop=v.ph==='stop';
  if(along)shadowQ(v.x-len/2,v.y-.5,len,1,.28);else shadowQ(v.x-.5,v.y-len/2,1,len,.28);
  if(G3.ok&&G3.livery){const obj=G3.livery(v.liv),W=obj.userData.wheels;
    if(W&&window.THREE_Q){const Q=THREE_Q;for(const n of W.front)n.quaternion.copy(Q.y(v.steer||0)).multiply(n.userData.q0).multiply(Q.x(v.spin||0));for(const n of W.back)n.quaternion.copy(n.userData.q0).multiply(Q.x(v.spin||0))}
    g3Draw(obj,v.x,v.y,0,big?2.5:2.1,big?2.0:1.7,v.rot)}
  else drawTruck2D(v.x,v.y);
  if(!stop&&v.ph!=='astop')return;
  {const[px,py]=P(v.x,v.y,big?2.1:1.8);const m=sup?'Matéria-prima':v.kind==='shuttle'?(v.ph==='astop'?'Guardando no depósito':'Levando para o depósito'):v.client==='Cliente misterioso'?'Carga discreta':v.client;
    const tw=m.length*.085+.5;R(px-tw/2,py-.17,tw,.26,.13,'#1f2433e0');C(px-tw/2+.15,py-.04,.06,sup?'#f2c94c':'#2fb67c');txt(m,px+.08,py+.02,.15,'#fff','center',800)}
}
/* pilha na expedição: cresce quando o fornecedor descarrega, diminui quando a loja carrega */
function drawDockPile(){
  const v=TRUCKS.find(v=>v.ph==='stop'&&v.dockI===0);if(!v)return;
  const sup=v.kind==='supply';let n=0;for(let k=0;k<v.n;k++){const u=crateU(v,k);n+=sup?(u>=1?1:0):(u<=0?1:0)}
  for(let i=0;i<n;i++){const col=i%2,row=Math.floor(i/2);crate(.45+col*.38,UH-1.0,row*.3,.34,.34,.28,70+i)}
}
