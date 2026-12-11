{
const UW=18,UH=9,BASE_T=3,WALK=2.9,GOAL=50000;
/* ritmo do relógio: segundos reais por hora do jogo (escolhido nas Configurações) */
const PACES=[{n:'Tranquilo',h:6,d:'1 dia ≈ 2,4 min'},{n:'Normal',h:4.5,d:'1 dia ≈ 1,8 min'},{n:'Corrido',h:3,d:'1 dia ≈ 1,2 min'}];
const hourLen=()=>PACES[CFG.pace??0].h;
const CITIES=['São Paulo','Curitiba','Belo Horizonte','Recife','Porto Alegre','Manaus'];
const goalOf=()=>GOAL*2**(S.fr||0);
const ITEMS={
  sil:{n:'Silício',c:'#8fa3c0',cost:4},
  cobre:{n:'Cobre',c:'#e0894a',cost:3},
  plast:{n:'Plástico',c:'#e9e2d2',cost:2},
  alu:{n:'Alumínio',c:'#aab4bf',cost:3},
  wafer:{n:'Wafer',c:'#7b6cf0',price:14},
  pcb:{n:'Placa de circuito',c:'#2f9e5f',price:15},
  cooler:{n:'Cooler',c:'#3d9bd1',price:18},
  cpu:{n:'Processador',c:'#b8953a',price:45},
  ram:{n:'Memória RAM',c:'#1f6e45',price:55},
  gpu:{n:'Placa de vídeo',c:'#d6394a',price:230},
  pc:{n:'PC Gamer',c:'#ff6b4a',price:620},
  note:{n:'Notebook',c:'#4d7cc9',price:340},
  srv:{n:'Servidor',c:'#2c3e57',price:820}
};
const RAW=['sil','cobre','plast','alu'];
const RECIPES={
  wafer:{in:{sil:1},t:1,res:0},
  pcb:{in:{cobre:1,plast:1},t:1,res:0},
  cooler:{in:{alu:1,plast:1},t:1,res:0},
  cpu:{in:{wafer:1,cobre:1},t:1.4,res:300},
  ram:{in:{wafer:1,pcb:1},t:1.4,res:800},
  gpu:{in:{cpu:1,ram:1,cooler:1},t:2.2,res:2500},
  pc:{in:{gpu:1,cpu:1,ram:1},t:2.8,res:6000},
  note:{in:{cpu:1,ram:2,pcb:1},t:2.4,res:4000},/* caminho sem placa de vídeo */
  srv:{in:{cpu:2,ram:4,cooler:1},t:3.4,res:12000}/* topo: come muita memória */
};
const PRODS=Object.keys(RECIPES);
const QN=['Comum','Boa','Obra-prima'],QC=['#8d96a8','#3d9bd1','#f2a541'],QV=[1,1.5,2.5];
const LV=[{spd:1,sal:40,bat:2},{spd:1.3,sal:60,bat:3,cost:250},{spd:1.7,sal:85,bat:4,cost:600}];// bat: conjuntos levados por viagem
const LVN=['Estagiário','Montador','Especialista'];
const QROLL=[[.85,.14,.01],[.7,.26,.04],[.55,.35,.1]];
const TRAITS={
  rapido:{n:'Rápido',c:'#3d9bd1',d:'Monta 25% mais rápido.'},
  preg:{n:'Preguiçoso',c:'#8d96a8',d:'15% mais lento, mas cansa bem menos.'},
  perf:{n:'Perfeccionista',c:'#d99a2b',d:'Mais Obras-primas, 10% mais lento.'},
  desas:{n:'Desastrado',c:'#e5484d',d:'Às vezes estraga uma peça. Ganha $10 a menos.'},
  atleta:{n:'Atleta',c:'#2fb67c',d:'Anda 35% mais rápido.'},
  incans:{n:'Incansável',c:'#8d6cd9',d:'Cansa 40% mais devagar.'}
};
const MACH={cost:1500,pow:70,spd:1.6,bat:3,fix:50};
const BELTS=[
  {n:'Comum',c:'#8d96a8',spd:3,pow:15,jam:.012,slots:1,cost:300},
  {n:'Rápida',c:'#3d9bd1',spd:6,pow:30,jam:.007,slots:2,cost:900},
  {n:'Industrial Max',c:'#f2a541',spd:11,pow:55,jam:.003,slots:3,cost:2500,req:'indus'}];
const RAR=[{n:'Comum',c:'#8d96a8',p:.6},{n:'Raro',c:'#3d9bd1',p:.28},{n:'Épico',c:'#8d6cd9',p:.1},{n:'Lendário',c:'#f2a541',p:.02}];
const ACC={
  turbo:{n:'Motor turbo',sub:'Velocidade da esteira',lore:'Um motor mais forte: as peças chegam antes.',fmt:v=>`+${Math.round(v*100)}%`,fx:[.15,.3,.5,.8],d:v=>`+${Math.round(v*100)}% velocidade da esteira`},
  eco:{n:'Motor eco',sub:'Conta de luz da esteira',lore:'Gasta menos energia fazendo o mesmo trabalho.',fmt:v=>`-${Math.round(v*100)}%`,fx:[.2,.35,.5,.7],d:v=>`-${Math.round(v*100)}% na luz da esteira`},
  rol:{n:'Rolamento blindado',sub:'Chance de travar',lore:'Rolamentos selados que quase não emperram.',fmt:v=>`-${Math.round(v*100)}%`,fx:[.3,.5,.7,.9],d:v=>`-${Math.round(v*100)}% de travamentos`},
  sensor:{n:'Sensor de carga',sub:'Conjuntos por viagem',lore:'Enche mais a esteira em cada viagem do estoque.',fmt:v=>`+${v}`,fx:[1,1,2,3],d:v=>`+${v} conjunto${v>1?'s':''} por entrega`}};
const CRATE=250,SCRAP=[40,90,200,500];
const GLOBAL={
  cafe:{n:'Máquina de café',d:'+10% montagem e descanso mais rápido, por nível',cost:[400,900,2000]},
  tenis:{n:'Tênis confortáveis',d:'+25% velocidade andando por nível',cost:[250,600,1200]},
  solar:{n:'Painéis solares',d:'-20% na conta de luz por nível',cost:[800,1800,3500]},
  mkt:{n:'Marketing',d:'+12% no pagamento de novos pedidos por nível',cost:[500,1200,3000]}};
const TECH={
  esteira:{n:'Esteiras',d:'Libera as esteiras Comum e Rápida na aba Melhorias.',cost:600},
  indus:{n:'Esteira Industrial Max',d:'A esteira lendária: rapidíssima e com 3 acessórios.',cost:3000,req:'esteira'},
  qc:{n:'Controle de qualidade',d:'Testa cada peça antes de sair: 70% menos devoluções por defeito.',cost:1800},
  maq:{n:'Máquinas automáticas',d:'Montam sozinhas, sem salário nem cansaço. Gastam bastante luz. Só cabem no Galpão.',cost:5000,req:'esteira',zone:2}};
/* especializações: em cada nível dá para escolher só UM dos dois caminhos (vale para o resto do jogo) */
const SPECS=[
  {req:'cpu',cost:500,o:{maos:{n:'Mãos rápidas',d:'Todo mundo monta 15% mais rápido.'},olho:{n:'Olho clínico',d:'Bem mais peças Boas e Obras-primas.'}}},
  {req:'ram',cost:1500,o:{atac:{n:'Atacadista',d:'Matéria-prima 25% mais barata e a van chega 1 hora antes.'},vend:{n:'Vendedor nato',d:'Pedidos novos pagam 15% a mais.'}}},
  {req:'gpu',cost:4000,o:{fgpu:{n:'Foco em placas de vídeo',d:'Placa de vídeo monta 30% mais rápido e vale 20% a mais.'},fpc:{n:'Foco em computadores',d:'PC Gamer e Servidor montam 30% mais rápido e valem 20% a mais.'}}}];
const hasSpec=k=>!!(S&&S.specs&&S.specs.includes(k));
const focusOf=k=>(k==='gpu'&&hasSpec('fgpu'))||((k==='pc'||k==='srv')&&hasSpec('fpc'));
const priceOfIt=k=>ITEMS[k].price*(focusOf(k)?1.2:1);
/* cada área tem um teto de bancadas e libera uma coisa própria */
const DESK_CAP=[3,6,10],ZONE_PERK=['','libera contratos recorrentes','libera as máquinas automáticas'];
const DECOR={
  poster:{n:'Pôsteres gamer',cost:120,m:.03,d:'Inspiração na parede.'},
  tapete:{n:'Tapetes antifadiga',cost:250,m:.05,d:'Embaixo de cada bancada.'},
  rgb:{n:'Luzes RGB',cost:450,m:.06,d:'Brilham à noite.'},
  ar:{n:'Ar-condicionado',cost:900,m:.04,d:'Anula a onda de calor.'}};
const EVENTS={
  falta:{n:'Falta de silício',d:'Silício custa 2,5x',h:36,w:3},
  promo:{n:'Promoção de cobre',d:'Cobre pela metade',h:24,w:3},
  apagao:{n:'Queda de energia',d:'Esteiras e máquinas paradas',h:5,w:2},
  calor:{n:'Onda de calor',d:'Todo mundo cansa mais rápido',h:24,w:2},
  boom:{n:'Lançamento de jogo',d:'Placas de vídeo e PCs valem +60% no mercado',h:30,w:2},
  viral:{n:'Post viral',d:'Novos pedidos pagam +30%',h:24,w:2},
  streamer:{n:'Streamer famoso',d:'Um pedido urgente que paga o triplo',h:0,w:2},
  rival:{n:'Promoção da TechNova',d:'Pedidos novos pagam 15% menos',h:24,w:0}};
const ACH=[
  {id:'d1',n:'Primeira entrega',d:'Entregue um pedido.',r:{crate:1}},
  {id:'m1k',n:'Primeiro milhar',d:'Tenha $1.000 em caixa.',r:{money:200}},
  {id:'m10k',n:'Cinco dígitos',d:'Tenha $10.000 em caixa.',r:{crate:2}},
  {id:'team4',n:'Equipe de quatro',d:'Tenha 4 na equipe.',r:{crate:1}},
  {id:'gpu',n:'Primeira placa de vídeo',d:'Monte uma Placa de vídeo.',r:{crate:1}},
  {id:'pc',n:'Máquina dos sonhos',d:'Monte um PC Gamer.',r:{crate:2}},
  {id:'srv',n:'Data center',d:'Monte um Servidor.',r:{crate:2}},
  {id:'master',n:'Obra-prima!',d:'Monte uma peça Obra-prima.',r:{money:300}},
  {id:'nowalk',n:'Ninguém anda mais',d:'3 ou mais na equipe, todos com esteira.',r:{crate:2}},
  {id:'leg',n:'Sorte grande',d:'Tire um acessório Lendário.',r:{money:500}},
  {id:'contra',n:'Sem nota fiscal',d:'Entregue um pedido de contrabando.',r:{crate:1}},
  {id:'robot',n:'Revolução das máquinas',d:'Instale uma máquina automática.',r:{crate:1}},
  {id:'zone2',n:'Galpão próprio',d:'Expanda até o Galpão.',r:{crate:2}},
  {id:'decor',n:'Decorador',d:'Compre 4 decorações.',r:{crate:1}},
  {id:'day10',n:'Sobrevivente',d:'Chegue ao dia 10.',r:{money:1000}},
  {id:'goal',n:'Império',d:'Chegue a $50.000.',r:{crate:3}}];
const ZONES=[{x0:2.5,x1:7.5,cost:0,n:'Garagem'},{x0:7.5,x1:12.5,cost:1500,n:'Escritório'},{x0:12.5,x1:18,cost:4000,n:'Galpão'}];
const NAMES=['Ana','Beto','Caio','Duda','Enzo','Fê','Gabi','Hugo','Iara','Juca','Lia','Malu','Nico','Tati','Rafa','Bia'];
const SKINS=['#f1c8a0','#dba57a','#b57a52','#8a5636','#5e3b25','#f5d6b8'],HAIRS=['#2b1d16','#141414','#5a3420','#a8743c','#d9b170','#7a2f22','#8c8c8c'],SHIRTS=['#3f5f8a','#2f6f6a','#6b4f7a','#8a3c33','#4b5563','#355e3b','#c26a2e'];
const CLIENTS=['Loja Vitrine','PixelHouse','Lan House Turbo','Startup Nuvem','GameZone','Escola Aprender','TechMania','Data Center Sul','Clã dos Gamers','Montadora Byte','Fone Já'];
const STREAMERS=['GaméoTV','Lu Plays','Kaká Speedrun','NerdoMax','Bia Clutch'];
const $=id=>document.getElementById(id);
const cv=$('cv'),fig=$('app');let ctx=cv.getContext('2d');// let: as figuras dos painéis desenham numa tela escondida (art.js)
/* tamanhos de tela (iguais aos @media do styles.css):
   celular/tablet em pé = até 900px de largura; tela baixa = computador com até 640px de altura (barra vai para baixo) */
const isMob=()=>fig.clientWidth<=900,isShort=()=>!isMob()&&fig.clientHeight<=640;
let S,U=50,uid=1,floaters=[];
const fmt=n=>'$'+Math.round(n).toLocaleString('pt-BR');
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- estado ---------- */
function fresh(o={}){
  const diff=o.diff??1;
  S={diff,demo:!!o.demo,slot:null,money:DIFFS[diff].money,hour:8,day:1,rep:2.5,zone:0,workers:[],
     st:Object.fromEntries(Object.keys(ITEMS).map(k=>[k,0])),q:Object.fromEntries(PRODS.map(k=>[k,[0,0,0]])),
     auto:{sil:true,cobre:true,plast:true,alu:true},min:{sil:12,cobre:6,plast:6,alu:6},supply:[],restock2:1,un:new Set(['wafer','pcb','cooler']),offers:[],active:[],bail:false,over:false,won:false,speed:1,hacc:0,tab:'ped',sel:null,
     tech:new Set(),inv:[],up:{cafe:0,tenis:0,solar:0,mkt:0},drop:null,
     mk:Object.fromEntries(PRODS.map(k=>[k,1])),mh:Object.fromEntries(PRODS.map(k=>[k,[1]])),ev:[],evCool:6,heat:0,decor:new Set(),ach:new Set(),free:0,
     contracts:[],specs:[],goal:null,goalNext:3,rival:{rep:2.6,steal:0},fr:0,city:0,annex:false,anxRacks:0,
     stats:{del:0,contra:0,gpu:0,pc:0,srv:0,master:0,leg:0},tut:o.demo||CFG.tutDone?-1:0};
  Object.assign(S.st,{sil:10,cobre:4,plast:4,alu:2});S.furn=[];S.lv=1;S.setup=true;S.kit={shelf:1,copa:1,desk:1};
  newOffer();newOffer();S.ledg=[];ledgerOf(1);
}
function addWorker(slot,machine){
  const used=new Set(S.workers.map(w=>w.name));
  const n=S.workers.filter(w=>w.machine).length+1;
  const name=machine?`Robô ${String(n).padStart(2,'0')}`:pick(NAMES.filter(n=>!used.has(n)))||'Novato';
  const f=furnById(slot),s=f?deskSeat(f):{x:4,y:4};
  const w={id:uid++,name,slot,lvl:0,task:null,state:'idle',x:s.x,y:s.y,path:[],carry:null,hold:null,next:null,ct:0,wait:null,face:1,energy:100,
    trait:machine?null:pick(Object.keys(TRAITS)),machine:!!machine,broken:false,auto:true,
    skin:pick(SKINS),hair:pick(HAIRS),shirt:pick(SHIRTS),fem:FEM_NAMES.has(name),hs:null,vest:Math.random()<.3,pants:pick(['#2e3a52','#3b3f47','#5d5546','#2f3d33']),ph:Math.random()*6};
  w.hs=pick(w.fem?HAIR_F:HAIR_M);
  S.workers.push(w);return w;
}

/* ---------- itens com qualidade ---------- */
const isProd=k=>!!RECIPES[k];
function addIt(k,n,qi=0){S.st[k]+=n;if(isProd(k))S.q[k][qi]+=n}
const countQ=(k,minQ=0)=>isProd(k)?S.q[k].slice(minQ).reduce((a,b)=>a+b,0):S.st[k];
function takeIt(k,n,minQ=0){
  if(!isProd(k)){if(S.st[k]<n)return false;S.st[k]-=n;return true}
  if(countQ(k,minQ)<n)return false;
  let left=n;for(let i=minQ;i<3&&left;i++){const t=Math.min(left,S.q[k][i]);S.q[k][i]-=t;left-=t}
  S.st[k]-=n;return true;
}
const hasEv=t=>S.ev.some(e=>e.type===t);
const rawCost=k=>ITEMS[k].cost*(k==='sil'&&hasEv('falta')?2.5:k==='cobre'&&hasEv('promo')?.5:1)*(hasSpec('atac')?.75:1)*cityMod('raw');
const sellPrice=(k,qi=0)=>priceOfIt(k)*.8*S.mk[k]*QV[qi]*((k==='gpu'||k==='pc')&&hasEv('boom')?1.6:1);
const stockValue=k=>S.q[k].reduce((a,n,qi)=>a+n*sellPrice(k,qi),0);

/* ---------- pedidos ---------- */
function bestProds(){return PRODS.filter(k=>S.un.has(k)).sort((a,b)=>ITEMS[b].price-ITEMS[a].price)}
function newOffer(kind){
  const pool=[...S.un].flatMap(k=>RECIPES[k].res?[k,k]:[k]);
  let item=pick(pool),pr=priceOfIt(item);
  let qty=Math.max(2,Math.round(rnd(5,11)*Math.sqrt(15/pr)*(1+S.day*.07)));
  /* nos primeiros dias o pedido cabe na equipe que você tem */
  const team=Math.max(1,S.workers.length);if(S.day<=3&&!kind)qty=Math.min(qty,2+2*team);
  let dl=Math.round(qty*3*RECIPES[item].t+rnd(14,24));if(!kind)dl=Math.max(dl,Math.ceil(qty*2.2*RECIPES[item].t/team)+12);
  let pay=qty*pr*(1.35+S.rep*.08)*(1+.12*S.up.mkt)*(hasEv('viral')?1.3:1)*(hasSpec('vend')?1.15:1);
  const o={id:uid++,item,client:pick(CLIENTS),qty,dl,pay,exp:18,minQ:0};
  if(kind==='contra'){
    const top=bestProds().slice(0,2);o.item=item=pick(top);pr=ITEMS[item].price;
    o.qty=qty=Math.max(4,Math.round(rnd(9,16)*Math.sqrt(15/pr)*(1+S.day*.07)*1.6));
    o.dl=Math.round(qty*3*RECIPES[item].t*1.2+rnd(24,36));o.pay=qty*pr*4.5;o.exp=10;o.contra=true;o.client='Cliente misterioso';
  }else if(kind==='licit'){/* licitação: pedido grande, só aceita Boa ou melhor, prazo longo, paga muito e dá reputação */
    const top=bestProds().slice(0,2);o.item=item=pick(top);pr=priceOfIt(item);o.qty=qty=Math.max(4,Math.round(rnd(9,13)*Math.sqrt(15/pr)*(1+S.day*.06)));
    o.minQ=1;o.dl=Math.round(qty*3*RECIPES[item].t*1.3+rnd(30,40));o.pay=qty*pr*2.6*(hasSpec('vend')?1.15:1);o.exp=12;o.licit=true;o.client=pick(['Prefeitura','Governo do Estado','Universidade Federal','Rede de Hospitais','Banco Central']);
  }else if(kind==='streamer'){
    const top=bestProds()[0];o.item=item=top;pr=ITEMS[item].price;o.qty=qty=Math.max(2,Math.round(rnd(2,5)*Math.sqrt(15/pr)*2));
    o.dl=Math.round(qty*3*RECIPES[item].t*.7+8);o.pay=qty*pr*3;o.exp=9;o.streamer=true;o.client=pick(STREAMERS);
  }else if(S.rep>=3.5&&Math.random()<.2){o.vip=true;o.minQ=Math.random()<.6?1:2;o.pay*=o.minQ===1?1.8:3;o.qty=Math.max(2,Math.round(qty*.6));o.client+=' VIP'}
  else if(!kind&&S.zone>=1&&S.day>=3&&S.rep>=3&&Math.random()<.15&&(S.contracts||[]).length<3){o.contract=true;o.pay*=1.1;o.exp=20}// contratos: precisa do Escritório
  o.pay*=(1+.15*(S.fr||0))*cityMod('pay')*(DIFFS[S.diff??1].pay||1)*(hasEv('rival')&&!o.contra?.85:1)*(S.camp>0?1.1:1);o.dl=Math.max(6,Math.round(o.dl*cityMod('dl')*(DIFFS[S.diff??1].dl||1)));o.pay=Math.round(o.pay);S.offers.push(o);return o;
}
function accept(o){
  S.offers=S.offers.filter(x=>x!==o);S.active.push({...o,left:o.dl});
  if(o.contract){const c={id:uid++,client:o.client,item:o.item,qty:o.qty,dl:o.dl,pay:o.pay,minQ:o.minQ,next:S.day+3,streak:0,fails:0};S.contracts.push(c);S.active[S.active.length-1].cid=c.id;toast(`Contrato fechado com ${o.client}: o mesmo pedido volta a cada 3 dias, pagando mais a cada entrega seguida.`)}
  if(o.contra){S.heat=Math.min(1,S.heat+.15);toast('Pedido aceito. A polícia ficou um pouco mais desconfiada…');sfx('alert')}
  ui();
}
function deliver(id){
  const o=S.active.find(o=>o.id===id);if(!o)return;const q0=isProd(o.item)?[...S.q[o.item]]:null;if(!takeIt(o.item,o.qty,o.minQ||0))return;
  S.money+=o.pay;S.active=S.active.filter(x=>x!==o);book('rev',o.pay);book('del',1);
  if(q0&&!o.contra){const bad=defectsIn(q0.map((n,i)=>n-S.q[o.item][i]));if(bad)scheduleReturn(o,bad)}/* peça com defeito volta horas depois */
  {const c=o.cid&&S.contracts.find(c=>c.id===o.cid);if(c){c.streak++;c.fails=0}}
  S.workers.forEach(w=>{if(!w.machine&&Math.random()<.35)say(w,pick(['Entregue!','Mais um cliente feliz','Bora!','Foi!']))});S.stats.del++;S.cheer=2.5;spawnTruck('deliv',o.client);
  if(o.contra){S.heat=Math.min(1,S.heat+.2);S.stats.contra++;S.rep=Math.min(5,S.rep+.05)}else S.rep=Math.min(5,S.rep+(o.licit?.5:o.vip||o.streamer?.35:.2)*Math.max(.15,1-(S.rep/5)**2));/* perto de 5 estrelas cada entrega rende menos */
  goalTick('deliv');if(o.vip||o.streamer||o.licit)goalTick('vip');
  if((o.vip||o.contra||o.streamer||o.licit)&&Math.random()<.5){S.free++;toast('Bônus: uma caixa de acessórios grátis!')}
  floaters.push({x:1.3,y:7.9,txt:'+'+fmt(o.pay),col:'#2fb67c',life:1.4});sfx('coin');
  toast(`${o.client} recebeu ${o.qty} ${ITEMS[o.item].n} e pagou ${fmt(o.pay)}!`);ui();
}
function sellAll(k){const v=stockValue(k);if(!S.st[k])return;S.money+=v;book('sell',Math.round(v));S.st[k]=0;S.q[k]=[0,0,0];floaters.push({x:1.3,y:7.9,txt:'+'+fmt(v),col:'#2fb67c',life:1.2});sfx('coin');ui()}
/* ---------- fornecedor: a matéria-prima chega de van, umas horas depois do pedido ---------- */
const SUP_ETA=2,supEta=()=>Math.round(SUP_ETA*cityMod('eta'))-(hasSpec('atac')?1:0);
const pendingOf=k=>(S.supply||[]).reduce((a,o)=>a+(o.items[k]||0),0);
const pendingTotal=()=>RAW.reduce((a,k)=>a+pendingOf(k),0);
const freeRoom=()=>stockRoom()-pendingTotal();
const bulkPrice=(k,n)=>Math.round(rawCost(k)*n*(n>=30?.85:1));
function orderRaw(k,n,auto,urgent){
  n=Math.min(n,freeRoom()+(urgent?10:0));/* urgente: um pedido aceito precisa disso (pode passar um pouco da estante) */
  if(n<=0){if(!auto)toast('Não cabe mais nada: o estoque (com o que já está a caminho) vai lotar. Venda peças ou compre outra estante.',1);return false}
  const c=bulkPrice(k,n);if(S.money<c){if(!auto)toast(`Falta dinheiro: ${n} ${ITEMS[k].n} custam ${fmt(c)}.`,1);return false}
  S.money-=c;book('raw',c);S.stats.orders=(S.stats.orders||0)+1;
  let o=S.supply.find(o=>!o.sent&&o.eta>=supEta());if(!o){o={id:uid++,items:{},eta:supEta(),sent:false};S.supply.push(o)}
  o.items[k]=(o.items[k]||0)+n;
  if(!auto){toast(`Pedido feito: ${n} ${ITEMS[k].n}. A van chega em ${supEta()} hora${supEta()>1?'s':''}.`);sfx('click');ui()}
  return true;
}
function buy(k,n){return orderRaw(k,n)}
/* quanto de cada matéria-prima os pedidos aceitos ainda vão gastar (descontando o que já está pronto ou sendo montado) */
function rawDemand(){const{need}=autoNeeds(),dem={};for(const[k,n]of Object.entries(need))for(const[i,m]of Object.entries(RECIPES[k].in))if(!RECIPES[i])dem[i]=(dem[i]||0)+m*n;return dem}
/* Automático com a estante quase cheia: vende as peças Comuns que nenhum pedido aceito vai usar */
function autoSellSurplus(){if(S.demo||!S.workers.some(w=>w.auto)||stockRoom()>Math.max(6,capacity()*.08))return;
  const any={},high={},add=(k,n,mq)=>{if(n<=0||!RECIPES[k])return;(mq?high:any)[k]=((mq?high:any)[k]||0)+n;const short=Math.max(0,n-countQ(k,mq||0));for(const[i,m]of Object.entries(RECIPES[k].in))add(i,m*short,0)};
  for(const o of S.active)add(o.item,o.qty,o.minQ||0);
  let got=0,n=0;
  for(const k of PRODS.slice().sort((a,b)=>ITEMS[a].price-ITEMS[b].price)){const[q0,q1,q2]=S.q[k],hl=q1+q2-Math.min(q1+q2,high[k]||0),keep=Math.min(q0,Math.max(0,(any[k]||0)-hl))+2,s=q0-keep;
    if(s>0){S.q[k][0]-=s;S.st[k]-=s;got+=s*sellPrice(k,0);n+=s}if(stockRoom()>capacity()*.2)break}
  if(n){S.money+=got;book('sell',Math.round(got));floaters.push({x:1.3,y:7.9,txt:'+'+fmt(got),col:'#2fb67c',life:1.2});toast(`Estante quase cheia: vendemos ${n} peça${n>1?'s':''} Comum que nenhum pedido usa, por ${fmt(got)}.`)}}
function supplyHour(){
  autoSellSurplus();
  /* reposição automática: pede antes de acabar o que os pedidos aceitos vão gastar (ou o mínimo escolhido);
     o que nenhum pedido usa fica só no mínimo, para sobrar espaço para as peças prontas */
  {const dem=rawDemand();
    for(const k of[...RAW].sort((a,b)=>(dem[b]||0)-(dem[a]||0))){if(!S.auto[k])continue;const d=dem[k]||0,have=S.st[k]+pendingOf(k),want=Math.max(S.min[k]||6,d+4);if(have>=want)continue;
      let n=Math.ceil((want-have)/5)*5;if(d>0)n=Math.max(n,8);n=Math.min(n,freeRoom()+(d>0?10:-6));if(n>=3)orderRaw(k,n,true,d>0)}}
  for(const o of S.supply){if(o.sent)continue;o.eta--;if(o.eta<=0){o.sent=true;if(S.demo)deliverSupply([o.id]);else spawnTruck('supply',null,o.id)}}
}
function deliverSupply(ids){
  for(const id of ids){const o=S.supply.find(o=>o.id===id);if(!o)continue;S.supply=S.supply.filter(x=>x!==o);
    let tx=[];for(const[k,n]of Object.entries(o.items)){addIt(k,n);tx.push(`${n} ${ITEMS[k].n}`)}
    floaters.push({x:1.3,y:UH-1,txt:'+'+tx.join(', '),col:'#2f5f9e',life:1.4,small:1})}
  if(drawerOpen&&S.tab==='est')renderPane();
}
let lackT=0;function lackWarn(k){if(S.auto[k])return;if(pendingOf(k)>0)return;if(performance.now()-lackT>30000){lackT=performance.now();toast(`Acabou ${ITEMS[k].n}! A reposição automática dele está desligada: ligue na aba Estoque ou peça na mão.`);sfx('alert')}}
const resReady=k=>Object.keys(RECIPES[k].in).every(i=>!RECIPES[i]||S.un.has(i));/* só pesquisa o que já sabe montar as peças de dentro */
function research(k){const R=RECIPES[k];if(S.un.has(k)||S.money<R.res||!resReady(k))return;S.money-=R.res;S.un.add(k);toast(`Pesquisa pronta: agora dá para montar ${ITEMS[k].n}!`);sfx('pop');ui()}

/* ---------- funcionários, máquinas e esteiras ---------- */
const fxOf=(w,type)=>w.belt?w.belt.acc.reduce((s,a)=>s+(a&&a.type===type?ACC[type].fx[a.rar]:0),0):0;
const beltOK=w=>!!(w.belt&&!w.belt.jam&&!hasEv('apagao'));
const beltSpd=w=>BELTS[w.belt.tier].spd*(1+fxOf(w,'turbo'));
const morale=()=>Math.min(.4,[...S.decor].reduce((a,k)=>a+(DECOR[k]?DECOR[k].m:0),0)+S.furn.reduce((a,f)=>a+(FURN[f.t].m||0),0));
function craftSpd(w){
  if(w.machine)return MACH.spd;
  const tr={rapido:1.25,preg:.85,perf:.9}[w.trait]||1;
  return LV[w.lvl].spd*(1+.1*S.up.cafe)*tr*(w.energy<25?.8:1)*(hasSpec('maos')?1.15:1)*(S.extra>0?1.35:1);
}
const walkSpd=w=>WALK*LV[w.lvl].spd*(1+.25*S.up.tenis)*(w.trait==='atleta'?1.35:1);
const salary=w=>w.machine?0:LV[w.lvl].sal+(w.trait==='desas'?-10:0)+(w.raise||0);
const unitT=task=>BASE_T*RECIPES[task].t/(focusOf(task)?1.3:1);
const pathLen=P=>P.slice(1).reduce((a,p,i)=>a+Math.hypot(p.x-P[i].x,p.y-P[i].y),0);
function ptAt(P,d){for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b.x-a.x,b.y-a.y);if(d<=L){const k=L?d/L:0;return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k}}d-=L}return P[P.length-1]}
function tryPick(w,viaBelt){
  const R=RECIPES[w.task];let sets=(w.machine?MACH.bat:LV[w.lvl].bat)+(viaBelt?fxOf(w,'sensor'):0),lack=null;
  for(const[k,n]of Object.entries(R.in)){
    const miss=n*sets-S.st[k];
    const fit=Math.floor(S.st[k]/n);if(fit<sets){sets=fit;if(!fit&&!lack)lack=k}
  }
  if(sets<1){if(w.wait!==lack)say(w,`Cadê ${ITEMS[lack].n}?`);w.wait=lack;if(RAW.includes(lack))lackWarn(lack);return null}
  for(const[k,n]of Object.entries(R.in))takeIt(k,n*sets);
  w.wait=null;return{task:w.task,sets,made:0,qs:[],d:0};
}
function retPkg(p){if(!p)return;const R=RECIPES[p.task];for(const k in R.in)addIt(k,R.in[k]*(p.sets-p.made));p.qs.forEach(q=>addIt(p.task,1,q))}
function putOut(o){o.qs.forEach(q=>addIt(o.k,1,q))}
let fullT=0;function fullWarn(now){if(now||performance.now()-fullT>25000){fullT=performance.now();toast('Estoque cheio! Venda peças ou compre outra estante no modo Construir.');sfx('bad')}}
function refund(w){retPkg(w.hold);w.hold=null;retPkg(w.next);w.next=null;if(w.belt){w.belt.in.forEach(retPkg);w.belt.in=[]}if(w.carry){putOut(w.carry);w.carry=null}}
function setTask(w,task){
  if(w.task===(task||null))return;
  refund(w);w.task=task||null;w.ct=0;w.wait=null;
  if(['work','seat','idle'].includes(w.state)){if(!w.task)w.state='idle';else if(beltOK(w)||w.machine)w.state='seat';else{w.state='go';w.path=pathTo(w)}}
}
/* ---------- Automático: monta o que os pedidos aceitos precisam ----------
   Os pedidos vão em ordem de prazo. O que falta de cada um vira trabalho, incluindo as peças do meio
   (Processador pede Wafer). Só entra na conta o que dá para começar agora (as peças do meio já estão
   no estoque). Quem está no meio de um lote termina antes de trocar, e quem já está numa tarefa que
   ainda falta continua nela. Sem pedido para montar, adianta umas peças básicas e depois descansa. */
const AUTO_BUF=6;
const busyW=w=>!!(w.hold||w.next||w.carry||(w.belt&&w.belt.in.length));
function autoNeeds(){
  const virt={};for(const k of PRODS)virt[k]=countQ(k,0);
  const fut=p=>{if(p&&virt[p.task]!=null)virt[p.task]+=p.qs.length+Math.max(0,p.sets-p.made)};
  for(const w of S.workers){fut(w.hold);fut(w.next);if(w.carry)virt[w.carry.k]+=w.carry.qs.length;
    if(w.belt){w.belt.in.forEach(fut);w.belt.out.forEach(o=>virt[o.k]+=o.qs.length)}}
  const all={...virt},need={},order=[];
  const addNeed=(k,n)=>{if(n<=0)return;if(!need[k]){need[k]=0;order.push(k)}need[k]+=n;
    for(const[i,m]of Object.entries(RECIPES[k].in))if(RECIPES[i])use(i,m*n)};
  const use=(k,n)=>{const u=Math.min(Math.max(0,virt[k]),n);virt[k]-=u;addNeed(k,n-u)};
  for(const o of[...S.active].sort((a,b)=>a.left-b.left)){
    if(o.minQ){const hq=Math.min(o.qty,countQ(o.item,o.minQ));virt[o.item]-=Math.min(Math.max(0,virt[o.item]),hq);addNeed(o.item,o.qty-hq)}
    else use(o.item,o.qty)}
  return{need,order,all};
}
function autoPlan(){
  if(!S||S.setup||S.demo)return;
  const A=S.workers.filter(w=>w.auto&&!w.broken);if(!A.length)return;
  const{need,order,all}=autoNeeds();
  const startable=k=>Object.entries(RECIPES[k].in).every(([i,m])=>!RECIPES[i]||S.st[i]>=m);
  const jobs=order.filter(k=>S.un.has(k)&&startable(k));
  // divide as pessoas pelo trabalho que falta (unidades x tempo de cada uma); no máximo uma pessoa por unidade
  const cnt={};jobs.forEach(k=>cnt[k]=0);let n=A.length;
  for(const k of jobs){if(!n)break;cnt[k]=1;n--}// uma pessoa por trabalho, do pedido que vence primeiro
  for(;n>0;n--){let best=null,bv=0;
    for(const k of jobs){if(cnt[k]>=need[k])continue;const v=need[k]*RECIPES[k].t/(cnt[k]+1);if(v>bv){bv=v;best=k}}
    if(!best)break;cnt[best]++}
  // quem está no meio de um lote não troca; depois, quem já está na tarefa certa fica nela
  const free=[];
  for(const w of A)if(busyW(w)&&w.task){if(cnt[w.task])cnt[w.task]--}
  for(const w of A){if(busyW(w)&&w.task)continue;if(w.task&&cnt[w.task]>0)cnt[w.task]--;else free.push(w)}
  const open=jobs.flatMap(k=>Array(cnt[k]).fill(k));
  const base=PRODS.filter(k=>S.un.has(k)&&Object.entries(RECIPES[k].in).every(([i,m])=>!RECIPES[i]&&S.st[i]-m>=(S.min[i]||6)));
  const room=stockRoom()>Math.max(12,capacity()*.25);// sem adiantar peça quando a estante está quase cheia
  for(const w of free){
    const k=open.shift();if(k){setTask(w,k);continue}
    // sem pedido para montar: adianta peças básicas até AUTO_BUF de cada, depois descansa
    if(w.task&&room&&base.includes(w.task)&&all[w.task]<AUTO_BUF)continue;
    const b=room&&base.filter(k=>all[k]<AUTO_BUF).sort((a,c)=>all[a]-all[c])[0];
    if(b){setTask(w,b);all[b]+=2}else setTask(w,null);
  }
}
/* quanto do estoque é de cada pedido: o que vence primeiro pega primeiro, como na entrega de verdade
   (entre as peças na qualidade pedida, as mais simples saem antes) */
function allot(){
  const q={},m=new Map();
  for(const o of[...S.active].sort((a,b)=>a.left-b.left)){
    const a=q[o.item]||(q[o.item]=[...S.q[o.item]]);let need=o.qty,got=0;
    for(let i=o.minQ||0;i<3&&need;i++){const t=Math.min(need,a[i]);a[i]-=t;need-=t;got+=t}
    m.set(o.id,got)}
  return m;
}
const haveOf=o=>allot().get(o.id)||0;
/* pedido pronto é entregue sozinho */
function autoDeliver(){
  if(!S||S.demo||!S.active.length)return;
  const m=allot();for(const o of[...S.active].sort((a,b)=>a.left-b.left))if(m.get(o.id)>=o.qty)deliver(o.id);
}
function walk(w,dt){
  let d=walkSpd(w)*dt;
  while(d>0&&w.path.length){const p=w.path[0],dx=p.x-w.x,dy=p.y-w.y,L=Math.hypot(dx,dy);
    if(Math.abs(dx)>.01)w.face=dx>0?1:-1;
    if(L<=d){w.x=p.x;w.y=p.y;w.path.shift();d-=L}else{w.x+=dx/L*d;w.y+=dy/L*d;d=0}}
  return!w.path.length;
}
function request(w,dt){
  const B=w.belt;w.reqT=Math.max(0,(w.reqT||0)-dt);
  if(!beltOK(w)||!w.task||B.in.length||w.next||w.reqT>0||w.broken)return;
  const p=tryPick(w,true);if(p)B.in.push(p);else w.reqT=.3;
}
function stepBelt(w,dt){
  const B=w.belt;if(!B||!beltOK(w))return;
  const P=beltPath(w),L=pathLen(P),sp=beltSpd(w)*dt;B.ph=(B.ph||0)+sp;
  for(const p of B.in)p.d+=sp;
  while(B.in.length&&B.in[0].d>=L){const p=B.in.shift();
    if(!w.hold&&w.state==='seat'){w.hold=p;w.state='work';w.ct=0}else w.next=p;
    if(!S.demo&&Math.random()<BELTS[B.tier].jam*(1-Math.min(.95,fxOf(w,'rol')))){B.jam=true;sfx('bad');toast(`A esteira de ${w.name} travou! Clique em Consertar no card.`)}}
  for(const p of B.out)p.d=Math.min(p.d+sp,L);
  B.full=false;B.out=B.out.filter(p=>{if(p.d<L)return true;if(stockRoom()<p.qs.length){p.d=L;B.full=true;fullWarn();return true}putOut(p);{const sp=shelfPt(w);floaters.push({x:sp.x,y:sp.y-.6,txt:`+${p.qs.length} ${ITEMS[p.k].n}`,col:ITEMS[p.k].c,life:1,small:1})}return false});
}
function rollQ(w){
  if(w.machine)return Math.random()<.8?0:1;
  let[c,b,o]=QROLL[w.lvl];if(w.trait==='perf'){o+=.08;b+=.07;c-=.15}if(hasSpec('olho')){o+=.06;b+=.12;c-=.18}
  const r=Math.random();return r<o?2:r<o+b?1:0;
}
function goBreak(w,fromShelf){
  say(w,pick(['Preciso de um café','Pausa rápida!','Tô morto…','Café, por favor']));
  w.state='tobreak';w.path=pathCopa(w);
}
function drain(w,dt,k=1){
  if(w.machine)return;
  const r=1.05*k*(w.trait==='preg'||w.trait==='incans'?.6:1)*(1-morale())*(hasEv('calor')&&!S.decor.has('ar')?1.8:1)*(w.sad>0?1.3:1)*(w.glad>0?.8:1)*cityMod('tired')*(S.extra>0?1.3:1);
  w.energy=Math.max(0,w.energy-r*dt);
}
function finishUnit(w){
  const h=w.hold;h.made++;
  if(w.trait==='desas'&&Math.random()<.08){floaters.push({x:w.x,y:w.y-1,txt:'Ops!',col:'#e5484d',life:1,small:1});sfx('bad')}
  else{const q=rollQ(w);h.qs.push(q);goalTick('make',h.task,q);if(q===2){S.stats.master++;floaters.push({x:w.x,y:w.y-1,txt:'Obra-prima!',col:'#f2a541',life:1.2,small:1});sfx('pop');say(w,'Ficou perfeito!')}
    if(h.task==='gpu')S.stats.gpu++;if(h.task==='pc')S.stats.pc++;if(h.task==='srv')S.stats.srv=(S.stats.srv||0)+1}
  if(w.machine&&!S.demo&&Math.random()<.012){w.broken=true;sfx('bad');toast(`${w.name} quebrou! Clique em Consertar no card dele.`)}
}
function stepWorker(w,dt){
  stepBelt(w,dt);
  if(w.machine)return stepMachine(w,dt);
  switch(w.state){
    case'idle':w.energy=Math.min(100,w.energy+2*dt);if(w.task){if(beltOK(w))w.state='seat';else{w.state='go';w.path=pathTo(w)}}break;
    case'seat':
      if(!w.task){refund(w);w.state='idle';break}
      if(w.energy<20){goBreak(w);break}
      if(!beltOK(w)){refund(w);w.state='go';w.path=pathTo(w);break}
      if(w.next){w.hold=w.next;w.next=null;w.state='work';w.ct=0;break}
      request(w,dt);break;
    case'go':drain(w,dt);if(walk(w,dt))w.state='shelf';break;
    case'shelf':
      w.full=false;if(w.carry&&stockRoom()<w.carry.qs.length&&!S.active.some(o=>o.item===w.carry.k&&w.carry.qs.some(q=>q>=(o.minQ||0))&&haveOf(o)<o.qty)){w.full=true;fullWarn();say(w,'Estoque lotado!');break}
      if(w.carry){const c=w.carry;putOut(c);const sp=shelfPt(w);floaters.push({x:sp.x,y:sp.y-.6,txt:`+${c.qs.length} ${ITEMS[c.k].n}`,col:ITEMS[c.k].c,life:1,small:1});w.carry=null}
      if(w.energy<20&&!w.hold){goBreak(w,true);break}
      if(!w.task||beltOK(w)){w.state='back';w.path=pathBack(w);break}
      w.ct+=dt;if(w.ct<.25)break;w.ct=0;
      {const p=tryPick(w,false);if(p){w.hold=p;w.state='back';w.path=pathBack(w)}}
      break;
    case'back':drain(w,dt);if(walk(w,dt)){if(w.task&&w.hold){w.state='work';w.ct=0}else{refund(w);w.state=!w.task?'idle':beltOK(w)?'seat':'go';if(w.state==='go')w.path=pathTo(w)}}break;
    case'work':{
      drain(w,dt,.9);
      if(beltOK(w))request(w,dt);
      w.ct+=dt*craftSpd(w);
      if(w.ct>=unitT(w.hold.task)){w.ct=0;finishUnit(w);
        if(w.hold.made>=w.hold.sets){const out={k:w.hold.task,qs:w.hold.qs,d:0};w.hold=null;
          if(beltOK(w)){if(out.qs.length)w.belt.out.push(out);if(w.next&&w.energy>=20){w.hold=w.next;w.next=null}else w.state='seat'}
          else{w.carry=out.qs.length?out:null;w.state='go';w.path=pathTo(w)}}}
      break}
    case'tobreak':if(walk(w,dt)){w.state='break';w.face=1}break;
    case'break':
      w.energy=Math.min(100,w.energy+9*dt*(1+.25*S.up.cafe)*(hasFurn('sofa')?1.4:1));
      if(w.energy>=98){
        if(beltOK(w)||!w.task||w.next){w.state='back';w.path=pathBack(w)}
        else{w.state='go';w.path=pathTo(w)}}
      break;
  }
}
function stepMachine(w,dt){
  if(w.broken)return;
  switch(w.state){
    case'idle':case'go':case'back':case'shelf':w.state=w.task?'seat':'idle';break;
    case'seat':
      if(!w.task){refund(w);w.state='idle';break}
      if(w.next){w.hold=w.next;w.next=null;w.state='work';w.ct=0;break}
      request(w,dt);break;
    case'work':
      if(!beltOK(w))break;
      request(w,dt);w.ct+=dt*craftSpd(w);
      if(w.ct>=unitT(w.hold.task)){w.ct=0;finishUnit(w);
        if(w.hold.made>=w.hold.sets){w.belt.out.push({k:w.hold.task,qs:w.hold.qs,d:0});w.hold=null;
          if(w.next){w.hold=w.next;w.next=null}else w.state='seat'}}
      break;
  }
}
const prog=w=>w.hold?Math.min(1,(w.hold.made+w.ct/unitT(w.hold.task))/w.hold.sets):0;
function statusOf(w){
  if(w.machine){
    if(w.broken)return['Quebrada! Clique em Consertar.',true];
    if(hasEv('apagao'))return['Sem energia: queda de luz.',true];
    if(w.belt&&w.belt.jam)return['Esteira travada.',true];
    if(!w.task)return w.auto?['Automático: nenhum pedido para montar agora.',false]:['Desligada. Escolha uma tarefa.',true];
    if(w.belt&&w.belt.full)return['Estoque cheio: a esteira parou',true];
    if(w.state==='seat'&&w.wait)return[`Esperando ${ITEMS[w.wait].n} no estoque`,true];
    if(w.state==='work')return[`Montando ${ITEMS[w.hold.task].n} (${w.hold.made+1} de ${w.hold.sets})`,false];
    return['Esperando a esteira trazer as peças',false];
  }
  if(w.state==='tobreak')return['Indo tomar um café',false];
  if(w.state==='break')return['No intervalo do café',false];
  if(w.belt&&w.belt.jam)return['Esteira travada! Voltou a andar.',true];
  if(!w.task&&(w.state==='idle'||w.state==='seat'))return w.auto?['Automático: nenhum pedido para montar agora. Descansando.',false]:['Sem tarefa. Escolha o que montar.',true];
  if(w.state==='shelf'&&w.full)return['Estoque cheio! Esperando espaço',true];
  if((w.state==='shelf'||w.state==='seat')&&w.wait)return[`Esperando ${ITEMS[w.wait].n} no estoque`,true];
  if(w.state==='work')return[`Montando ${ITEMS[w.hold.task].n} (${w.hold.made+1} de ${w.hold.sets})`,false];
  if(w.state==='seat')return['Esperando a esteira trazer as peças',false];
  if(w.state==='go')return[w.carry?`Levando ${w.carry.qs.length} ${ITEMS[w.carry.k].n} ao estoque`:'Indo buscar peças',false];
  if(w.state==='back')return[w.hold?'Voltando com as peças':'Voltando para a mesa',false];
  return['No estoque',false];
}
function powerOf(w){const base=(w.belt?BELTS[w.belt.tier].pow*(1-Math.min(.9,fxOf(w,'eco'))):0)+(w.machine?MACH.pow:0);return base*(1-.2*S.up.solar)}

/* ---------- melhorias ---------- */
function buyBelt(w,tier){
  const T=BELTS[tier],cur=w.belt?BELTS[w.belt.tier].cost:0,cost=T.cost-cur;
  if(T.req&&!S.tech.has(T.req)||!S.tech.has('esteira')||S.money<cost||(w.belt&&w.belt.tier>=tier))return;
  S.money-=cost;
  if(!w.belt)w.belt={tier,acc:Array(T.slots).fill(null),jam:false,in:[],out:[],ph:0};
  else{w.belt.tier=tier;while(w.belt.acc.length<T.slots)w.belt.acc.push(null)}
  toast(`Esteira ${T.n} ligada na mesa de ${w.name}!`);sfx('pop');ui();
}
function openCrate(){
  const free=S.free>0;if(!free&&S.money<CRATE)return;if(free)S.free--;else S.money-=CRATE;
  let r=Math.random(),rar=0,acc=0;for(let i=RAR.length-1;i>=0;i--){acc+=RAR[i].p;if(r<acc){rar=i;break}}
  const a={id:uid++,type:pick(Object.keys(ACC)),rar};S.inv.push(a);S.drop=a;if(rar===3)S.stats.leg++;
  sfx('crate',rar);toast(`Caixa aberta: ${ACC[a.type].n} ${RAR[rar].n.toUpperCase()}!`);ui();
}
function equip(w,i,id){
  const B=w.belt;if(!B)return;const cur=B.acc[i];if(cur)S.inv.push(cur);B.acc[i]=null;
  if(id){const a=S.inv.find(a=>a.id===id);if(a){S.inv=S.inv.filter(x=>x!==a);B.acc[i]=a}}
  sfx('click');ui();
}
function scrap(id){const a=S.inv.find(a=>a.id===id);if(!a)return;S.inv=S.inv.filter(x=>x!==a);S.money+=SCRAP[a.rar];if(S.drop===a)S.drop=null;sfx('coin');ui()}
function upgrade(k){const G=GLOBAL[k],l=S.up[k];if(l>=G.cost.length||S.money<G.cost[l])return;S.money-=G.cost[l];S.up[k]++;toast(`${G.n} nível ${S.up[k]}!`);sfx('pop');ui()}
function buyTech(k){const T=TECH[k];if(S.tech.has(k)||(T.req&&!S.tech.has(T.req))||S.money<T.cost)return;if(T.zone&&S.zone<T.zone){toast(`${T.n} só cabem no ${ZONES[T.zone].n}. Expanda a oficina primeiro.`,1);return}S.money-=T.cost;S.tech.add(k);toast(`Pesquisa pronta: ${T.n}!`);sfx('pop');ui()}
function buyDecor(k){const D=DECOR[k];if(S.decor.has(k)||S.money<D.cost)return;S.money-=D.cost;S.decor.add(k);toast(`${D.n} na oficina! A equipe ficou mais animada.`);sfx('pop');ui()}
function fix(w){
  if(w.machine&&w.broken){if(S.money<MACH.fix)return;S.money-=MACH.fix;w.broken=false}
  else if(w.belt&&w.belt.jam){if(S.money<20)return;S.money-=20;w.belt.jam=false}
  else return;
  toast(`${w.name} consertado.`);sfx('click');ui();
}
function installMachine(slot){
  if(!S.tech.has('maq')||S.money<MACH.cost)return;const s=slot??freeSlot();if(s<0){toast('Não há bancada livre. Compre uma no modo Construir.',1);return}
  S.money-=MACH.cost;const w=addWorker(s,true);w.belt={tier:0,acc:[null],jam:false,in:[],out:[],ph:0};S.sel=w.id;
  toast(`${w.name} instalado! Já vem com uma esteira Comum e no Automático.`);sfx('pop');ui();
}

/* ---------- eventos ---------- */
function startEvent(type){
  const E=EVENTS[type];
  if(type==='streamer'){const o=newOffer('streamer');toast(`${o.client} quer ${o.qty} ${ITEMS[o.item].n} pra ontem! Paga ${fmt(o.pay)}.`);sfx('alert');return}
  if(type==='calor'&&S.decor.has('ar')){toast('Onda de calor lá fora, mas o ar-condicionado segurou a equipe.');return}
  S.ev.push({type,left:E.h});toast(`Evento: ${E.n}! ${E.d}.`);sfx('alert');
  if(type==='apagao')S.workers.forEach(w=>{if(w.belt&&!w.machine&&w.state==='seat'){refund(w);w.state='go';w.path=pathTo(w)}});
}
function eventsHour(){
  S.ev.forEach(e=>e.left--);const end=S.ev.filter(e=>e.left<=0);S.ev=S.ev.filter(e=>e.left>0);
  end.forEach(e=>toast(`Acabou: ${EVENTS[e.type].n}.`));
  S.evCool--;
  if(S.evCool<=0&&Math.random()<.07){
    const opts=Object.entries(EVENTS).filter(([k,E])=>E.w>0&&!hasEv(k)&&!(k==='boom'&&!S.un.has('gpu'))&&!(k==='apagao'&&!S.workers.some(w=>w.belt)));
    const tot=opts.reduce((a,[,E])=>a+E.w,0);let r=Math.random()*tot;
    for(const[k,E]of opts){r-=E.w;if(r<=0){startEvent(k);break}}
    S.evCool=10;
  }
  if(S.day>=2&&Math.random()<.03&&!S.offers.some(o=>o.contra)&&!S.active.some(o=>o.contra)){
    const o=newOffer('contra');toast(`Um ${o.client.toLowerCase()} deixou um bilhete: ${o.qty} ${ITEMS[o.item].n}, sem perguntas, ${fmt(o.pay)}.`);sfx('alert');
  }
  if(S.heat>.08&&Math.random()<S.heat*.035)inspection();
}
function inspection(){
  const caught=S.heat>.25||S.active.some(o=>o.contra);
  sfx('siren');
  if(!caught){toast('Fiscalização surpresa! Desta vez não acharam nada.');S.heat*=.6;return}
  const fine=Math.max(300,Math.round(S.money*(.3+S.heat*.3)));
  S.money-=fine;S.rep=Math.max(0,S.rep-1);
  const conf=S.active.filter(o=>o.contra);S.active=S.active.filter(o=>!o.contra);S.heat=0;
  toast(`FISCALIZAÇÃO! Multa de ${fmt(fine)}${conf.length?' e o pedido de contrabando foi apreendido':''}. Reputação caiu.`);
  floaters.push({x:9,y:4.6,txt:'-'+fmt(fine),col:'#e5484d',life:1.6});
}
function marketHour(){
  for(const k of PRODS){const m=S.mk[k]+(1-S.mk[k])*.08+rnd(-.07,.07);S.mk[k]=Math.max(.55,Math.min(1.7,m));S.mh[k].push(S.mk[k]);if(S.mh[k].length>24)S.mh[k].shift()}
}

/* ---------- conquistas ---------- */
function checkAch(){
  if(!S||S.demo)return;
  const W=S.workers,t={d1:S.stats.del>0,m1k:S.money>=1000,m10k:S.money>=10000,team4:W.length>=4,gpu:S.stats.gpu>0,pc:S.stats.pc>0,srv:(S.stats.srv||0)>0,master:S.stats.master>0,
    nowalk:W.length>=3&&W.every(w=>w.belt),leg:S.stats.leg>0,contra:S.stats.contra>0,robot:W.some(w=>w.machine),zone2:S.zone>=2,decor:S.decor.size+S.furn.filter(f=>FURN[f.t].m).length>=4,day10:S.day>=10,goal:S.money>=GOAL||(S.fr||0)>0};
  for(const A of ACH)if(t[A.id]&&!S.ach.has(A.id)){S.ach.add(A.id);
    if(A.r.crate)S.free+=A.r.crate;if(A.r.money){S.money+=A.r.money;book('bonus',A.r.money)}
    sfx('ach');showAch(A);header();if(S.tab==='mel')renderPane()}
}
function showAch(A){
  const d=$('achpop');d.innerHTML=`<small>Conquista desbloqueada</small><b>${esc(A.n)}</b><span>${A.r.crate?`+${A.r.crate} caixa${A.r.crate>1?'s':''} grátis`:'+'+fmt(A.r.money)}</span>`;
  d.classList.remove('show');void d.offsetWidth;d.classList.add('show');
}

/* ---------- tempo ---------- */
let autoT=0;
function step(dt){
  if(S.setup)return;
  if(S.demo){S.dk=(S.dk||0)+dt;if(S.dk>1.5){S.dk=0;demoUpkeep()}}
  S.workers.forEach(w=>stepWorker(w,dt));
  autoT+=dt;if(autoT>=.5){autoT=0;autoDeliver();autoPlan()}
  S.hacc+=dt;const H=hourLen();while(S.hacc>=H){S.hacc-=H;hourTick()}
}
function hourTick(){
  if(S.offers.length<1||(S.hour%4===0&&S.offers.filter(o=>!o.contra&&!o.streamer&&!o.licit).length<3))newOffer();
  if(!S.demo&&S.day>=6&&S.hour===10&&S.day>=(S.licitNext||6)&&S.un.has('cpu')){const o=newOffer('licit');S.licitNext=S.day+3;toast(`Licitação aberta: ${o.client} quer ${o.qty} ${ITEMS[o.item].n} Boa ou melhor e paga ${fmt(o.pay)}.`);sfx('alert')}
  S.offers.forEach(o=>o.exp--);S.offers=S.offers.filter(o=>o.exp>0);
  if(!S.demo)rivalHour();
  supplyHour();
  for(const o of S.active){o.left--;
    if(o.left===4){const h=haveOf(o);if(h<o.qty){toast(`Faltam 4 horas para o pedido de ${o.client} (${h} de ${o.qty} ${ITEMS[o.item].n}).`);sfx('alert')}}
    if(o.left<=0){o.fin=1;{const c=o.cid&&S.contracts.find(c=>c.id===o.cid);if(c){c.streak=0;c.fails++;if(c.fails>=2){S.contracts=S.contracts.filter(x=>x!==c);toast(`${c.client} cancelou o contrato depois de dois atrasos.`)}}}S.rep=Math.max(0,S.rep-(o.contra?.2:.5));S.missToday=true;book('late',1);toast(`Perdemos o prazo de ${o.client}. Reputação caiu.`);sfx('bad')}}
  S.active=S.active.filter(o=>!o.fin);
  if(!S.demo)eventsHour();marketHour();bizHour();
  S.hour++;if(S.hour>=24){S.hour=0;S.day++;midnight();if(CFG.auto&&!S.over)save()}
  if(!S.won&&S.money>=goalOf()){S.won=true;const nc=CITIES[(S.fr||0)+1],R=recordWin(),M=CITYMOD[(S.fr||0)+1];
    over(`Você virou um império! ${starTxt(R.st)}`,`Chegou a ${fmt(S.money)} em ${R.d} dias${R.best?(R.old?` (recorde novo! antes: ${R.old} dias)`:' (seu primeiro recorde)'):` (recorde: ${R.old} dias)`}. Três estrelas é chegar em até ${STAR_DAYS[S.diff??1][0]} dias.`+(nc?` Dá para abrir uma filial em ${nc} (${M.n}: ${M.d}): você começa uma oficina nova do zero, mas mantém as pesquisas, as receitas e os acessórios, e todo pedido paga +15% pela marca conhecida. A meta dobra.`:' Você já está em todas as cidades!'),'Continuar aqui',nc?`Abrir filial em ${nc}`:null)}
  hourly();
}
function midnight(){
  const L=closeDay();S.dayStart=S.money;S.heat=Math.max(0,S.heat-.04);
  midnightExtras();bizMidnight();
  if(S.demo||CFG.daycard===false)toast(`Meia-noite: salários ${fmt(L.sal)} + aluguel ${fmt(L.rent)}${L.pow?` + luz ${fmt(L.pow)}`:''}${L.tax?` + impostos ${fmt(L.tax)}`:''}.`);else showDay(L);
  if(S.money<0){if(!S.bail){S.bail=true;S.money+=1500;toast('O banco emprestou $1.500. Só acontece uma vez!')}
    else{S.over=true;sfx('bad');over('Faliu!',`A oficina fechou no dia ${S.day}. Dica: entregar pedidos paga bem mais que vender no mercado.`,'Recomeçar')}}
  ledgerOf(S.day).start=Math.round(S.money);
}
function over(t,p,b,b2){if(S.demo)return;$('ovT').textContent=t;$('ovP').textContent=p;$('ovB').textContent=b;$('ovB2').textContent=b2||'';$('ovB2').hidden=!b2;$('ov').classList.add('show');S.speed=0}
/* toast(m) = notificação (some se o jogador desligar Notificações);
   toast(m,1) = resposta a uma ação do jogador que não deu certo: aparece sempre.
   Mensagem igual à que já está na tela não duplica: a antiga sai e a nova entra no topo. */
function toast(m,err){if(S&&S.demo)return;if(!CFG.tips&&!err)return;
  for(const c of [...$('toasts').children])if(c.textContent===m)c.remove();
  const d=document.createElement('div');d.className='toast'+(err?' err':'');d.textContent=m;$('toasts').prepend(d);
  while($('toasts').children.length>3)$('toasts').lastChild.remove();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),400)},5000)}

/* ---------- contratos, rival, filial, aumentos ---------- */
function say(w,t,force){if(!w||w.machine)return;const now=performance.now();if(!force&&w.sayT&&now-w.sayT<9000)return;w.sayT=now;w.say={t,life:3.2}}
function rivalHour(){
  const R=S.rival||(S.rival={rep:2.6,steal:0});
  if(R.rep<=S.rep+.05)return;
  const pool=S.offers.filter(o=>!o.contra&&!o.streamer&&!o.contract);
  if(!pool.length||Math.random()>(R.rep-S.rep)*.12)return;
  const o=pick(pool);S.offers=S.offers.filter(x=>x!==o);R.steal++;
  toast(`A TechNova pegou o pedido de ${o.client}. Suba sua reputação para ganhar deles!`);
}
function midnightExtras(){
  goalMidnight();
  const R=S.rival||(S.rival={rep:2.6,steal:0});
  const target=Math.min(4.8,2.7+S.day*.085+(S.fr||0)*.3+cityMod('riv')+(DIFFS[S.diff??1].riv||0));R.rep=Math.max(1,Math.min(5,R.rep+(target-R.rep)*.25+rnd(-.12,.12)));
  for(const c of S.contracts||[]){if(S.day<c.next)continue;c.next=S.day+3;
    const pay=Math.round(c.pay*(1+Math.min(.5,.1*c.streak)));
    S.active.push({id:uid++,item:c.item,client:c.client,qty:c.qty,dl:c.dl,left:c.dl,pay,minQ:c.minQ,cid:c.id,exp:0});
    toast(`Contrato: ${c.client} pediu de novo ${c.qty} ${ITEMS[c.item].n} (${fmt(pay)}${c.streak?`, sequência ${c.streak}`:''}).`)}
  for(const w of S.workers){if(w.machine)continue;
    w.days=(w.days||0)+1;if(w.sad>0)w.sad--;if(w.glad>0)w.glad--;
    if(w.ask){w.askD=(w.askD||0)+1;if(w.askD>=2){answerRaise(w,false,true)}continue}
    if(w.days>=6&&Math.random()<.3){w.ask=Math.max(5,Math.round(salary(w)*.2/5)*5);w.askD=0;say(w,'Posso falar com você?',true);toast(`${w.name} quer um aumento de ${fmt(w.ask)}/dia. Responda no card dele, na Equipe.`);sfx('alert')}}
}
/* ---------- metas: uma por vez a partir do dia 3, com prêmio; a próxima chega no dia seguinte ---------- */
function newGoal(){const ks=[...S.un],T=[];
  T.push(()=>{const pool=ks.filter(k=>RECIPES[k].res),k=pick(pool.length?pool:ks),n=Math.max(4,Math.round(26/Math.sqrt(ITEMS[k].price/14)*(1+S.day*.04)/3));return{t:'make',k,n,d:`Monte ${n} ${ITEMS[k].n}`}});
  T.push(()=>{const n=3+Math.floor(S.day/5);return{t:'deliv',n,d:`Entregue ${n} pedidos`}});
  T.push(()=>{const n=Math.max(4,Math.round(5+S.day*.4));return{t:'qual',n,d:`Monte ${n} peças Boa ou melhor`}});
  if(S.rep>=3.5||S.day>=8)T.push(()=>({t:'vip',n:2,d:'Entregue 2 pedidos VIP, de streamer ou de licitação'}));
  T.push(()=>({t:'clean',n:2,d:'Passe 2 dias sem perder nenhum prazo'}));
  const g=pick(T)();g.p=0;g.end=S.day+2;g.money=Math.round((300+S.day*100)*(1+.15*(S.fr||0))/50)*50;g.crate=S.day>=7?1:0;S.goal=g;
  toast(`Nova meta: ${g.d}. Prêmio ${fmt(g.money)}${g.crate?' + caixa de acessórios':''}.`);sfx('alert')}
function goalTick(kind,k,qi){const g=S&&S.goal;if(!g||S.demo)return;
  if((g.t==='make'&&kind==='make'&&k===g.k)||(g.t==='qual'&&kind==='make'&&qi>=1)||(g.t==='deliv'&&kind==='deliv')||(g.t==='vip'&&kind==='vip')||(g.t==='clean'&&kind==='clean'))g.p++;
  if(g.p>=g.n){S.money+=g.money;book('bonus',g.money);S.free+=g.crate;S.goalN=(S.goalN||0)+1;S.goal=null;S.goalNext=S.day+1;
    floaters.push({x:1.3,y:7.9,txt:'Meta! +'+fmt(g.money),col:'#f2a541',life:1.6});toast(`Meta cumprida: ${g.d}! Ganhou ${fmt(g.money)}${g.crate?' e uma caixa de acessórios':''}.`);sfx('ach')}}
function goalMidnight(){if(S.demo)return;const g=S.goal;
  if(g&&g.t==='clean'){if(S.missToday)g.p=0;else goalTick('clean')}S.missToday=false;
  if(S.goal&&S.day>S.goal.end){toast(`A meta "${S.goal.d}" acabou sem ser cumprida. Amanhã chega outra.`);S.goal=null;S.goalNext=S.day+1}
  if(!S.goal&&S.day>=(S.goalNext||3))newGoal()}
/* especialização: escolhe um dos dois caminhos do nível (o outro fica fechado) */
function pickSpec(k){const T=SPECS.find(T=>T.o[k]);if(!T||!S.un.has(T.req)||Object.keys(T.o).some(hasSpec)||S.money<T.cost)return;
  S.money-=T.cost;(S.specs||(S.specs=[])).push(k);toast(`Especialização escolhida: ${T.o[k].n}!`);sfx('ach');ui()}
function answerRaise(w,yes,silent){
  if(!w||!w.ask)return;
  if(yes){w.raise=(w.raise||0)+w.ask;w.glad=4;w.energy=Math.min(100,w.energy+25);say(w,'Valeu, chefe!',true);toast(`${w.name} ficou feliz com o aumento e vai cansar menos por uns dias.`)}
  else{w.sad=3;say(w,silent?'Fui ignorado…':'Poxa…',true);
    if(Math.random()<.2){toast(`${w.name} ficou chateado${silent?' por ser ignorado':''} e pediu demissão.`);quitWorker(w);w.ask=0;return}
    toast(`${w.name} ficou chateado e vai render menos por uns dias.`)}
  w.ask=0;w.days=0;w.askD=0;
}
function quitWorker(w){refund(w);if(w.belt)w.belt.acc.forEach(a=>a&&S.inv.push(a));S.workers=S.workers.filter(x=>x!==w);if(S.sel===w.id)S.sel=S.workers[0]?.id??null}
function openFranchise(){
  const fr=(S.fr||0)+1,city=CITIES[fr];if(!city)return;
  const keep={tech:S.tech,un:S.un,specs:S.specs||[],inv:[...S.inv,...S.workers.flatMap(w=>w.belt?w.belt.acc.filter(Boolean):[])],ach:S.ach,stats:S.stats,diff:S.diff,slot:S.slot,day:S.day,free:S.free,rival:S.rival,mh:S.mh,mk:S.mk};
  const tut=CFG.tutDone;CFG.tutDone=true;fresh({diff:keep.diff});CFG.tutDone=tut;
  Object.assign(S,keep);S.rival={rep:Math.min(4.8,2.6+.3*fr+(CITYMOD[fr].riv||0)),steal:0};S.fr=fr;S.city=fr;S.frDay0=S.day;S.rep=3;S.money=DIFFS[S.diff??1].money+1500*fr;S.dayStart=S.money;S.tut=-1;
  TRUCKS=[];G3.actors.clear();
  S.ledg=[];ledgerOf(S.day);
  toast(`Bem-vindo à filial de ${city}! ${CITYMOD[fr].n}: ${CITYMOD[fr].d} Nova meta: ${fmt(goalOf())}.`);sfx('ach');
}

/* começo do jogo: o jogador monta a oficina antes do primeiro funcionário chegar */
const KIT_NEED=['shelf','copa','desk'];
function setupCheck(){
  if(!S.setup||!KIT_NEED.every(t=>hasFurn(t)))return;
  S.setup=false;const d=furnOf('desk')[0];const w=addWorker(d.id);
  w.task='wafer';w.trait='rapido';w.x=1.3;w.y=8.5;w.state='go';w.path=pathTo(w);S.sel=w.id;
  toast(`Oficina montada! ${w.name} chegou para trabalhar.`);sfx('ach');
}
