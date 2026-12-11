/* Política do robô de teste. Roda DENTRO da página (via page.evaluate), com o gancho window.__G que o robo.py injeta.
   Joga como um jogador razoável: aceita pedidos até ter um por funcionário, contrata, compra bancada e estante,
   expande, pesquisa, responde as decisões no cara-ou-coroa e dá lance de -10% nas licitações.
   opts: {days, auto, diff}. Devolve um resumo para o robo.py decidir se está tudo bem. */
(opts)=>{const G=__G,{RECIPES,ZONES}=G;let S=G.S;
const ev={acc:0,bids:0,ch:0,hires:0,desks:0,shelves:0,res:[],zone:[],stallMax:0,frozenMax:0,wonDay:null,firstDel:null};
function spot(t){for(let y=0;y<=9;y+=.5)for(let x=0;x<=18;x+=.5)if(G.canPlace(t,x,y).ok)return[x,y];return null}
/* modo manual: divide a equipe pelo que falta para os pedidos aceitos (as peças de dentro primeiro) */
function plan(){const need={},virt={};for(const k in RECIPES)virt[k]=G.countQ(k,0);
  const add=(k,n)=>{if(n<=0)return;const use=Math.min(virt[k],n);virt[k]-=use;const miss=n-use;if(miss<=0)return;need[k]=(need[k]||0)+miss;for(const[i,m]of Object.entries(RECIPES[k].in))if(RECIPES[i])add(i,m*miss)};
  for(const o of[...S.active].sort((a,b)=>a.left-b.left))add(o.item,o.qty);return need}
function assign(){S.workers.forEach(w=>w.auto=false);const need=plan(),ks=Object.keys(need),W=S.workers.filter(w=>!w.machine);
  if(!ks.length){for(const w of W)if(!w.task)G.setTask(w,'wafer');return}
  const depth=k=>Object.keys(RECIPES[k].in).some(i=>RECIPES[i])?1+Math.max(...Object.keys(RECIPES[k].in).filter(i=>RECIPES[i]).map(depth)):0;
  const order=ks.sort((a,b)=>depth(a)-depth(b)),tot=order.reduce((a,k)=>a+need[k]*RECIPES[k].t,0),want=[];
  for(const k of order)for(let i=0;i<Math.max(1,Math.round(W.length*need[k]*RECIPES[k].t/tot));i++)want.push(k);
  while(want.length<W.length)want.push(order[0]);want.length=W.length;
  const free=[...W],left=[];for(const k of want){const i=free.findIndex(w=>w.task===k);if(i>=0)free.splice(i,1);else left.push(k)}
  free.forEach((w,i)=>{if(left[i]&&w.task!==left[i])G.setTask(w,left[i])})}
let lastDel=0,still=0,frozen=0;
function hourAct(){S=G.S;
  if(G.choice){const i=Math.random()<.5?0:1;G.answerChoice(i);if(G.choice)G.answerChoice(1-i);ev.ch++}
  if(S.stats.del!==lastDel){lastDel=S.stats.del;still=0}else if(!S.won&&!S.over&&S.day>2){still++;ev.stallMax=Math.max(ev.stallMax,still)}
  /* parada de verdade: ninguém montando nem andando (esperando material, estoque cheio, tudo travado) */
  const busy=S.workers.some(w=>['work','go','back','shelf'].includes(w.state));if(busy||S.won||S.over||S.day<=2)frozen=0;else{frozen++;ev.frozenMax=Math.max(ev.frozenMax,frozen)}
  if(S.won&&ev.wonDay==null)ev.wonDay=S.day;if(!ev.firstDel&&S.stats.del)ev.firstDel=[S.day,S.hour];
  if(!opts.auto)for(const o of[...S.active])if(G.countQ(o.item,o.minQ||0)>=o.qty)G.deliver(o.id);
  for(const o of[...S.offers]){if(o.contra||(o.minQ>=2&&G.countQ(o.item,2)<o.qty))continue;/* Obra-prima só se já tiver */if(S.active.length<Math.max(2,S.workers.length)){if(o.licit){G.bid(o,.1);ev.bids++}else G.accept(o);ev.acc++}}
  if(!opts.auto)assign();
  const R=['cpu','ram','gpu','note','pc','srv'].find(k=>!S.un.has(k));if(R&&S.money>RECIPES[R].res*1.6+400){G.research(R);if(S.un.has(R))ev.res.push([R,S.day])}
  if(!S.tech.has('qc')&&S.un.has('ram')&&S.money>G.TECH.qc.cost*1.6+400){G.buyTech('qc');ev.res.push(['qc',S.day])}
  if(G.freeSlot()>=0&&S.money>500&&S.workers.length<10){G.hire();ev.hires++}
  else if(G.freeSlot()<0&&S.money>620&&S.workers.length<10){const p=spot('desk');if(p){S.money-=120;G.newFurn('desk',p[0],p[1]);G.relayout();ev.desks++}
    else{const nz=ZONES[S.zone+1];if(nz&&S.money>nz.cost*1.3){S.money-=nz.cost;S.zone++;G.relayout();ev.zone.push([S.zone,S.day])}}}
  if(G.stockRoom()<15&&S.money>900){const p=spot('shelf');if(p){S.money-=300;G.newFurn('shelf',p[0],p[1]);G.relayout();ev.shelves++}}
  if(!(S.camp>0)&&S.day>=4&&S.money>G.campCost()*5&&Math.random()<.05)G.startCamp()}
S.speed=1;let ft=performance.now(),lastHour=S.hour,guard=0;const days=opts.days||10;
while(S.day<=days&&!S.over&&guard<6e6){G.step(.05);G.stepTrucks(ft+=50);guard++;if(S.hour!==lastHour){lastHour=S.hour;hourAct()}S=G.S}
const L=(S.ledg||[]).filter(l=>l.end!=null);
return{day:S.day,money:Math.round(S.money),del:S.stats.del,late:L.reduce((a,l)=>a+l.late,0),defs:L.reduce((a,l)=>a+l.defs,0),tax:L.reduce((a,l)=>a+l.tax,0),
  over:S.over,won:S.won,wonDay:ev.wonDay,rep:+S.rep.toFixed(2),rival:S.rival?S.rival.steal:0,stuck:G.stuck,ev}}
