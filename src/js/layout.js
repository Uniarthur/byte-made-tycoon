
/* ---------- layout da oficina: móveis, grade e caminhos ----------
   O piso é uma grade de células de 0,5 x 0,5. Cada móvel ocupa um retângulo de células.
   Pessoas andam em 8 direções (A* + atalho em linha reta); esteiras andam só em linhas retas. */
const CELL=.5,GW=Math.round(UW/CELL),GH=Math.round(UH/CELL);
const FURN={
  desk:{n:'Bancada',w:4,h:4,cost:120,d:'Lugar para um funcionário ou uma máquina.'},
  shelf:{n:'Estante',w:4,h:2,cost:300,d:'Guarda até 60 peças. O estoque soma todas as estantes.'},
  copa:{n:'Copa',w:2,h:2,cost:250,d:'Cafeteira onde a equipe descansa. Mais copas, menos fila.'},
  planta:{n:'Planta',w:2,h:2,cost:60,m:.015,d:'+1,5% de ânimo cada.'},
  vending:{n:'Máquina de lanches',w:2,h:2,cost:200,m:.03,d:'+3% de ânimo.'},
  sofa:{n:'Sofá',w:2,h:2,cost:400,m:.03,d:'+3% de ânimo e descanso 40% mais rápido.'},
  aquario:{n:'Aquário',w:4,h:2,cost:900,m:.06,d:'+6% de ânimo.'}
};
const SHELF_CAP=60,DOOR={x0:0,x1:2.5,y0:8,y1:UH};
const furnOf=t=>S.furn.filter(f=>f.t===t);
const furnById=id=>S.furn.find(f=>f.id===id);
const hasFurn=t=>S.furn.some(f=>f.t===t);
/* rotação: r=0..3 (90° cada). Os desenhos e pontos são feitos na posição "deitada" (r=0)
   e depois girados em volta do centro do móvel. */
const fRot=f=>f.r||0;
function fSize(t,r){const F=FURN[t];return r&1?{w:F.h*CELL,h:F.w*CELL}:{w:F.w*CELL,h:F.h*CELL}}
function fCenter(f){const s=fSize(f.t,fRot(f));return{x:f.x+s.w/2,y:f.y+s.h/2}}
function fVirt(f){const F=FURN[f.t],c=fCenter(f);return{...f,x:c.x-F.w*CELL/2,y:c.y-F.h*CELL/2}}
function rotAbout(c,r,p){const dx=p.x-c.x,dy=p.y-c.y;return r===1?{x:c.x-dy,y:c.y+dx}:r===2?{x:c.x-dx,y:c.y-dy}:r===3?{x:c.x+dy,y:c.y-dx}:{x:p.x,y:p.y}}
const fPt=(f,fn)=>{const r=fRot(f);return r?rotAbout(fCenter(f),r,fn(fVirt(f))):fn(f)};
const deskSeat0=f=>({x:f.x+1,y:f.y+1.4}),deskCenter0=f=>({x:f.x+1,y:f.y+.45});
const deskSeat=f=>fPt(f,deskSeat0);
const deskCenter=f=>fPt(f,deskCenter0);
const shelfAccess=f=>fPt(f,v=>({x:v.x+1.25,y:v.y+1.25}));
const shelfPort=f=>fPt(f,v=>({x:v.x+.25,y:v.y+1.25}));
const copaAccess=f=>fPt(f,v=>({x:v.x+.5,y:v.y+1.25}));
const deskOf=w=>{const f=furnById(w.slot);return f?deskCenter(f):{x:4,y:3}};
function seat(w){const f=furnById(w.slot);return f?deskSeat(f):{x:w.x,y:w.y}}
const near=(list,acc,p)=>list.reduce((b,f)=>{const a=acc(f),d=Math.hypot(a.x-p.x,a.y-p.y);return!b||d<b.d?{f,d}:b},null)?.f;
const shelfFor=p=>near(furnOf('shelf'),shelfAccess,p);
const shelfPt=w=>{const f=shelfFor(w);return f?shelfAccess(f):{x:1.75,y:1.25}};
/* depósito do outro lado da rua: o prédio vem vazio; cada prateleira comprada guarda mais um pouco */
const ANX_RACKS=15,ANX_RACK_CAP=12,ANX_RACK_COST=100,ANNEX_CAP=ANX_RACKS*ANX_RACK_CAP,ANNEX_COST=6000;
const annexCap=()=>S.annex?Math.min(ANX_RACKS,S.anxRacks||0)*ANX_RACK_CAP:0;
const capacity=()=>Math.max(1,furnOf('shelf').length)*SHELF_CAP+annexCap();
const stockTotal=()=>Object.values(S.st).reduce((a,b)=>a+b,0);
const stockRoom=()=>capacity()-stockTotal();
function newFurn(t,x,y,r=0){const f={id:uid++,t,x,y,r};S.furn.push(f);S.lv=(S.lv||0)+1;return f}
function defaultLayout(){S.furn=[];S.lv=1;newFurn('shelf',.5,0);newFurn('copa',.5,5);const d=newFurn('desk',3,2.5);newFurn('desk',5.5,2.5);return d}

/* grade de bloqueios (1 = parede, móvel ou área ainda bloqueada) */
let GC={lv:-1,z:-1,g:null};
function gridOf(ignoreId,extra){
  if(ignoreId==null&&!extra&&GC.lv===S.lv&&GC.z===S.zone)return GC.g;
  const g=new Uint8Array(GW*GH),open=ZONES[S.zone].x1;
  for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++)if((cx+.5)*CELL>open)g[cy*GW+cx]=1;
  const mark=f=>{const Z=fSize(f.t,fRot(f)),x0=Math.round(f.x/CELL),y0=Math.round(f.y/CELL),fw=Math.round(Z.w/CELL),fh=Math.round(Z.h/CELL);for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const cx=x0+i,cy=y0+j;if(cx>=0&&cy>=0&&cx<GW&&cy<GH)g[cy*GW+cx]=1}};
  for(const f of S.furn)if(f.id!==ignoreId)mark(f);
  if(extra)mark(extra);
  if(ignoreId==null&&!extra)GC={lv:S.lv,z:S.zone,g};
  return g;
}
const cellOf=p=>({cx:Math.max(0,Math.min(GW-1,Math.floor(p.x/CELL))),cy:Math.max(0,Math.min(GH-1,Math.floor(p.y/CELL)))});
const cellPt=(cx,cy)=>({x:(cx+.5)*CELL,y:(cy+.5)*CELL});
function nearestFree(g,cx,cy){
  if(!g[cy*GW+cx])return{cx,cy};
  for(let r=1;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=cx+dx,y=cy+dy;if(x>=0&&y>=0&&x<GW&&y<GH&&!g[y*GW+x])return{cx:x,cy:y}}
  return{cx,cy};
}
function astar(g,s,t,orth){
  const N=GW*GH,start=s.cy*GW+s.cx,goal=t.cy*GW+t.cx;if(start===goal)return[start];
  const gs=new Float32Array(N).fill(1e9),fs=new Float32Array(N).fill(1e9),came=new Int32Array(N).fill(-1),closed=new Uint8Array(N);
  const dirs=orth?[[1,0],[-1,0],[0,1],[0,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const h=i=>{const dx=Math.abs(i%GW-t.cx),dy=Math.abs((i/GW|0)-t.cy);return orth?dx+dy:Math.max(dx,dy)+.414*Math.min(dx,dy)};
  const open=[start];gs[start]=0;fs[start]=h(start);
  while(open.length){
    let bi=0;for(let k=1;k<open.length;k++)if(fs[open[k]]<fs[open[bi]])bi=k;const c=open[bi];open[bi]=open[open.length-1];open.pop();
    if(c===goal)break;if(closed[c])continue;closed[c]=1;const cx=c%GW,cy=c/GW|0;
    for(const[dx,dy]of dirs){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;
      if(g[n]&&n!==goal)continue;if(dx&&dy&&(g[cy*GW+nx]||g[ny*GW+cx]))continue;
      let cost=dx&&dy?1.414:1;
      if(orth&&came[c]>=0){const pc=came[c];if(cx-pc%GW!==dx||cy-(pc/GW|0)!==dy)cost+=.8}
      const ng=gs[c]+cost;if(ng<gs[n]){gs[n]=ng;came[n]=c;fs[n]=ng+h(n);open.push(n)}}
  }
  if(came[goal]<0)return null;
  const out=[];for(let c=goal;c!==-1;c=came[c])out.push(c);return out.reverse();
}
function clearLine(g,a,b){const L=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(L/.15);for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;
  for(const[ox,oy]of[[.14,.14],[-.14,.14],[.14,-.14],[-.14,-.14]]){const c=cellOf({x:x+ox,y:y+oy});if(g[c.cy*GW+c.cx])return false}}return true}
/* caminho de pessoa: do ponto "de" até o ponto "para" (pode começar ou terminar dentro de um móvel, como a cadeira) */
function route(from,to){
  const g=gridOf(),s0=cellOf(from),t0=cellOf(to),s=nearestFree(g,s0.cx,s0.cy),t=nearestFree(g,t0.cx,t0.cy);
  const cells=astar(g,s,t,false);
  if(!cells)return[{x:to.x,y:to.y}];
  let pts=cells.map(c=>cellPt(c%GW,c/GW|0));
  const sm=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clearLine(g,pts[i],pts[j]))j--;sm.push(pts[j]);i=j}
  pts=sm;if(s.cx===s0.cx&&s.cy===s0.cy)pts.shift();
  pts.push({x:to.x,y:to.y});return pts;
}
function pathTo(w){return route(w,shelfPt(w))}
function pathBack(w){return route(w,seat(w))}
function pathCopa(w){const f=near(furnOf('copa'),copaAccess,w);return route(w,f?copaAccess(f):seat(w))}
/* esteira: do canto da estante mais próxima até o lado da bancada, só com curvas de 90° */
function beltPath(w){
  const B=w.belt;if(B.route&&B.lv===S.lv&&B.z===S.zone)return B.route;
  const d=furnById(w.slot);if(!d)return B.route||[{x:0,y:0},{x:0,y:0}];
  const sh=shelfFor(deskSeat(d))||{x:.5,y:0};const a=shelfPort(sh);
  const g=gridOf();const out0=p=>p.x<0||p.y<0||p.x>UW||p.y>UH||g[cellOf(p).cy*GW+cellOf(p).cx];let e=fPt(d,v=>({x:v.x-.25,y:v.y+.75}));if(out0(e))e=fPt(d,v=>({x:v.x+2.25,y:v.y+.75}));
  const cells=astar(g,cellOf(a),nearestFree(g,cellOf(e).cx,cellOf(e).cy),true);
  let pts=cells?cells.map(c=>cellPt(c%GW,c/GW|0)):[a,e];
  const out=[pts[0]];for(let i=1;i<pts.length-1;i++){const p=out[out.length-1],q=pts[i],r=pts[i+1];if(!((p.x===q.x&&q.x===r.x)||(p.y===q.y&&q.y===r.y)))out.push(q)}out.push(pts[pts.length-1]);
  if(out.length<2)out.push({...out[0]});
  B.route=roundPath(out,.5);B.grow=0;B.lv=S.lv;B.z=S.zone;return out;
}
/* arredonda as quinas de um caminho reto: cada curva vira um arco (bezier quadrática) */
function roundPath(P,r){
  if(P.length<3)return P.map(p=>({x:p.x,y:p.y}));
  const out=[{x:P[0].x,y:P[0].y}];
  for(let i=1;i<P.length-1;i++){const a=P[i-1],c=P[i],b=P[i+1],l1=Math.hypot(c.x-a.x,c.y-a.y),l2=Math.hypot(b.x-c.x,b.y-c.y);
    const rr=Math.min(r,l1*(i===1?.9:.5),l2*(i===P.length-2?.9:.5));if(rr<.05||!l1||!l2){out.push({x:c.x,y:c.y});continue}
    const p1={x:c.x-(c.x-a.x)/l1*rr,y:c.y-(c.y-a.y)/l1*rr},p2={x:c.x+(b.x-c.x)/l2*rr,y:c.y+(b.y-c.y)/l2*rr};
    for(let k=0;k<=8;k++){const t=k/8,u=1-t;out.push({x:u*u*p1.x+2*u*t*c.x+t*t*p2.x,y:u*u*p1.y+2*u*t*c.y+t*t*p2.y})}}
  out.push({x:P[P.length-1].x,y:P[P.length-1].y});return out;
}
/* confere se um móvel cabe e se ninguém fica sem caminho */
function canPlace(t,x,y,ignoreId,r=0){
  const Z=fSize(t,r),w=Z.w,h=Z.h,open=ZONES[S.zone].x1;
  if(x<0||y<0||x+w>open+1e-6||y+h>UH+1e-6)return{ok:false,why:x+w>open?'Essa área ainda está bloqueada.':'Fora da oficina.'};
  if(x<DOOR.x1&&x+w>DOOR.x0&&y+h>DOOR.y0)return{ok:false,why:'Deixe a porta da expedição livre.'};
  for(let i=1;i<nDocks();i++){const d=dockDoor(i);if(x<d+.7&&x+w>d-.7&&y+h>UH-1.1)return{ok:false,why:`Deixe a porta da doca ${i+1} livre.`}}
  if(t==='desk'&&furnOf('desk').filter(f=>f.id!==ignoreId).length>=DESK_CAP[S.zone]){const nz=ZONES[S.zone+1];return{ok:false,why:nz?`${ZONES[S.zone].n} comporta ${DESK_CAP[S.zone]} bancadas. Expanda para o ${nz.n} para colocar mais.`:`Já tem o máximo de ${DESK_CAP[S.zone]} bancadas.`}}
  for(const f of S.furn){if(f.id===ignoreId)continue;const G=fSize(f.t,fRot(f));if(x<f.x+G.w-1e-6&&x+w>f.x+1e-6&&y<f.y+G.h-1e-6&&y+h>f.y+1e-6)return{ok:false,why:'Tem outro móvel aí.'}}
  const g=gridOf(ignoreId,{t,x,y,r,id:-1});
  const seen=new Uint8Array(GW*GH),st=cellOf({x:1.3,y:8.6}),q=[st.cy*GW+st.cx];seen[q[0]]=1;
  while(q.length){const c=q.pop(),cx=c%GW,cy=c/GW|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(!seen[n]&&!g[n]){seen[n]=1;q.push(n)}}}
  const reach=p=>{const c=cellOf(p);for(const[dx,dy]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const nx=c.cx+dx,ny=c.cy+dy;if(nx>=0&&ny>=0&&nx<GW&&ny<GH&&seen[ny*GW+nx])return true}return false};
  const all=[...S.furn.filter(f=>f.id!==ignoreId),{t,x,y,r}];
  for(const f of all){const p=f.t==='desk'?1:f.t==='shelf'?shelfAccess(f):f.t==='copa'?copaAccess(f):null;
    if(!p)continue;if(f.t==='desk'){const sides=[[1,2.25],[-.25,1.75],[2.25,1.75]].map(([a,b])=>fPt(f,v=>({x:v.x+a,y:v.y+b})));if(!sides.some(reach))return{ok:false,why:'Isso deixaria uma bancada sem acesso.'}}
    else if(!reach(p))return{ok:false,why:'Isso bloquearia o caminho até '+(f.t==='shelf'?'uma estante':'a copa')+'.'}}
  return{ok:true};
}
/* depois de mexer nos móveis: recalcula caminhos e põe quem estava sentado na cadeira nova */
function relayout(){
  S.lv=(S.lv||0)+1;GC.lv=-1;
  for(const w of S.workers){
    if(w.belt){w.belt.route=null;w.belt.in.forEach(retPkg);w.belt.in=[]}
    const seated=['work','idle','seat'].includes(w.state)||(w.state==='back'&&!w.path.length);
    if(seated){const p=seat(w);w.x=p.x;w.y=p.y}
    else if(w.state==='go')w.path=pathTo(w);
    else if(w.state==='back')w.path=pathBack(w);
    else if(w.state==='tobreak')w.path=pathCopa(w);
  }
}
/* saves antigos: troca as mesas fixas por móveis */
function migrateLayout(o){
  if(o.furn)return;
  const old=[];[[3.75,6.25],[8.85,11.35],[14.1,16.6]].forEach((xs,z)=>[3.05,6.25].forEach(y=>xs.forEach(x=>old.push({x,y,z}))));
  const sn=v=>Math.round(v*2)/2;o.furn=[];o.lv=1;
  const mk=(t,x,y)=>{const f={id:uid++,t,x,y};o.furn.push(f);return f};
  mk('shelf',.5,0);mk('copa',.5,5);
  const map={};old.forEach((s,i)=>{if(s.z<=(o.zone||0)){map[i]=mk('desk',sn(s.x-1),sn(s.y-.4)).id}});
  const used=new Set();for(const w of o.workers){let id=map[w.slot];if(id==null||used.has(id)){const free=o.furn.find(f=>f.t==='desk'&&!used.has(f.id));id=free?free.id:mk('desk',3,6).id}used.add(id);w.slot=id}
  const dec=o.decor instanceof Set?o.decor:new Set(o.decor||[]);
  if(dec.has('sofa')){mk('sofa',1.5,6.5);dec.delete('sofa')}
  if(dec.has('aquario')){mk('aquario',5.5,8);dec.delete('aquario')}
  if(dec.has('planta')){mk('planta',5.5,0);dec.delete('planta')}
  o.decor=dec;
}
