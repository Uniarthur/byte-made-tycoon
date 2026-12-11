
/* ---------- som e música ---------- */
const AU={ctx:null};
function audioInit(){
  if(AU.ctx){if(AU.ctx.state==='suspended')AU.ctx.resume().catch(()=>{});return}
  try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=new A();AU.ctx=c;
    AU.mus=c.createGain();AU.fx=c.createGain();AU.mus.connect(c.destination);AU.fx.connect(c.destination);
    AU.lp=c.createBiquadFilter();AU.lp.type='lowpass';AU.lp.frequency.value=1700;AU.lp.connect(AU.mus);
    const len=c.sampleRate*.5,buf=c.createBuffer(1,len,c.sampleRate),d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;AU.noise=buf;
    {const s=c.createBufferSource();s.buffer=buf;s.loop=true;const hp=c.createBiquadFilter(),lp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=400;lp.type='lowpass';lp.frequency.value=2600;
      AU.rain=c.createGain();AU.rain.gain.value=0;s.connect(hp);hp.connect(lp);lp.connect(AU.rain);AU.rain.connect(AU.fx);s.start()}/* chuva: ruído contínuo com volume pela intensidade */
    setVol();AU.t=c.currentTime+.15;AU.step=0;setInterval(sched,90);
  }catch(e){}
}
function setVol(){if(!AU.ctx)return;AU.mus.gain.value=CFG.music*.3;AU.fx.gain.value=CFG.sfx*.55}
function tone(f,dur,type='sine',vol=.3,when=0,slide=0,dest){
  const c=AU.ctx;if(!c)return;const t=c.currentTime+when,o=c.createOscillator(),g=c.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,t+dur);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(g);g.connect(dest||AU.fx);o.start(t);o.stop(t+dur+.05);
}
const SFX={
  coin:()=>{tone(988,.12,'square',.1);tone(1319,.28,'square',.1,.08)},
  click:()=>tone(620,.05,'triangle',.12),
  pop:()=>tone(440,.14,'sine',.22,0,1.9),
  bad:()=>tone(220,.3,'sawtooth',.1,0,.55),
  alert:()=>{tone(660,.16,'triangle',.18);tone(880,.22,'triangle',.18,.15)},
  crate:r=>{[523,659,784,1047,1319].slice(0,2+r).forEach((f,i)=>tone(f,.28,'triangle',.16,i*.09));if(r>=2)tone(r===3?2093:1568,.7,'sine',.12,.45)},
  ach:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.32,'square',.07,i*.08)),
  thud:()=>{tone(150,.16,'sine',.25,0,.5);nz(0,.08,700,.2)},
  expand:()=>{// obra da área nova (ZT em anim.js): fita saindo e piso em onda
    for(let i=0;i<8;i++)tone(1500-i*95,.03,'square',.03,.05+i*.055);for(let i=0;i<12;i++)tone(620+i*45,.035,'square',.035,.35+i*.075)},
  build:()=>{// mesmo roteiro do desenho da obra (BT em build.js)
    tone(700,.1,'sine',.22,0,.4);nz(.08,.2,1100,.25);                                         // placa afunda
    tone(320,.45,'sine',.07,.18,3.2);for(let i=0;i<6;i++)tone(1046+i*130,.09,'triangle',.05,.2+i*.065);// planta azul
    for(let i=0;i<10;i++)tone(620+i*45,.035,'square',.035,.62+i*.05);                         // piso em onda
    for(let i=0;i<9;i++){const w=1.1+i*.085;tone(95,.2,'sine',.4,w,.55);nz(w,.07,2600,.22);tone(1750+i%3*120,.07,'square',.04,w+.01)}// colunas
    for(let i=0;i<8;i++)tone(180,.28,'sawtooth',.035,1.82+i*.07,2.6);                         // paredes sobem
    for(let i=0;i<6;i++)tone(2400+i*160,.14,'sine',.05,2.15+i*.08);                           // janelas
    tone(140,.32,'sawtooth',.05,2.62,2.2);nz(2.62,.3,900,.15);                                // porta enrola
    for(let i=0;i<17;i++)tone(880+i*35,.035,'triangle',.045,2.92+i*.025);                     // letreiro
    nz(3.6,.55,380,.5,'lowpass');tone(70,.45,'sine',.45,3.6,.5);nz(3.62,.25,5000,.18,'highpass');// estouro
    [523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,'square',.07,3.66+i*.07))},
  siren:()=>{for(let i=0;i<3;i++){tone(620,.24,'sawtooth',.07,i*.5,1.5);tone(930,.24,'sawtooth',.07,i*.5+.25,.66)}}
};
/* ruído curto para batidas e poeira (vai para o volume dos efeitos, não da música) */
function nz(when,dur,f,vol,type='bandpass'){const c=AU.ctx;if(!c)return;const t=c.currentTime+when,s=c.createBufferSource(),g=c.createGain(),fl=c.createBiquadFilter();
  s.buffer=AU.noise;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(AU.fx);s.start(t);s.stop(t+dur+.05)}
function sfx(n,a){if(!AU.ctx||CFG.sfx<=0||!inGame)return;try{SFX[n](a)}catch(e){}}
const CH=[[48,60,64,67,71],[45,57,60,64,67],[50,62,65,69,72],[43,55,59,62,65]];
const PENT=[72,74,76,79,81,84];
const mtof=m=>440*2**((m-69)/12);
function hit(type,t,vol){
  const c=AU.ctx,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=AU.noise;
  f.type=type==='hat'?'highpass':'bandpass';f.frequency.value=type==='hat'?7000:1800;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+(type==='hat'?.05:.16));
  s.connect(f);f.connect(g);g.connect(AU.lp);s.start(t);s.stop(t+.2);
}
function voice(m,t,dur,type,vol){
  const c=AU.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=mtof(m);o.detune.value=rnd(-8,8);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(AU.lp);o.start(t);o.stop(t+dur+.05);
}
/* a música acompanha o dia: manhã mais animada, tarde normal, noite calma (sem caixa, filtro fechado, melodia grave); chuva abafa */
function mood(){if(!inGame||!S||S.demo)return{bpm:74,lp:1700,dr:1,hat:1,mel:.32,oct:0,pad:'triangle'};
  const h=S.hour+S.hacc/hourLen(),n=nightAt(h)/.45,m=Math.max(0,1-Math.abs(h-9)/3),r=typeof wxR==='number'?wxR:0;
  return{bpm:74+8*m-12*n,lp:(1700+600*m-850*n)*(1-.35*r),dr:1-.75*n-.3*r,hat:1-.6*n,mel:.32+.12*m-.12*n,oct:n>.5?-12:m>.5?12:0,pad:n>.5?'sine':'triangle'}}
function sched(){
  const c=AU.ctx;if(!c)return;
  if(AU.rain){const r=inGame&&S&&!S.demo&&typeof wxR==='number'?wxR:0;AU.rain.gain.setTargetAtTime(r*.22,c.currentTime,.4);
    if(r>.7&&CFG.sfx>0&&Math.random()<.0025){const w=rnd(.1,1.2);nz(w,2.4,90,.55,'lowpass');nz(w+.05,.5,700,.18);tone(48,1.8,'sine',.25,w,.7)}}/* trovão de vez em quando */
  if(CFG.music<=0){AU.t=c.currentTime+.1;return}
  const M=mood(),sp=60/M.bpm/4;AU.lp.frequency.setTargetAtTime(M.lp,c.currentTime,1.2);
  while(AU.t<c.currentTime+.35){
    const i=AU.step,s=i%16,bar=Math.floor(i/16)%8,ch=CH[Math.floor(bar/2)],t=AU.t+(s%2?sp*.18:0);
    if((s===0||s===10)&&M.dr>.15){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(.55*M.dr,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(AU.lp);o.start(t);o.stop(t+.32)}
    if((s===4||s===12)&&M.dr>.5)hit('snare',t,.12*M.dr);
    if(s%(M.hat>.6?2:4)===0)hit('hat',t,.04*M.hat);
    if(s===0&&bar%2===0){voice(ch[0],t,sp*30,'sine',.18);ch.slice(1).forEach((m,k)=>voice(m,t+k*.03,sp*30,M.pad,.045))}
    if(s%4===2&&Math.random()<M.mel)voice(pick(PENT)+M.oct,t,M.oct<0?.9:.5,'sine',.06);
    AU.t+=sp;AU.step++;
  }
}
document.addEventListener('pointerdown',audioInit);document.addEventListener('keydown',audioInit);

/* ---------- saves e menu ---------- */
const DIFFS=[{n:'Fácil',money:1000,bills:.7,pay:1.1,dl:1.15,riv:-.3,def:.6,d:'Mais dinheiro no começo, contas 30% menores, pedidos pagando mais e com mais prazo.'},{n:'Normal',money:600,bills:1,pay:1,dl:1,riv:0,def:1,d:'O jogo como foi pensado.'},{n:'Difícil',money:400,bills:1.3,pay:.85,dl:.85,riv:.35,def:1.5,d:'Pouco dinheiro, contas 30% maiores, pedidos pagando menos com prazo curto, rival mais forte e mais defeitos. A meta tem prazo: dia 40.'}];
let CFG={pace:0,auto:true,tips:true,daycard:true,speed:1,music:.6,sfx:.8,tutDone:false,rec:{}};
try{Object.assign(CFG,JSON.parse(localStorage.getItem('bytemade-cfg')||'{}'))}catch(e){}
const saveCfg=()=>{try{localStorage.setItem('bytemade-cfg',JSON.stringify(CFG))}catch(e){}};
const Store={db:null,id:null,mode:'local'};
Store.ready=(async()=>{try{const c=window.claude;if(!c||!c.use)return;
  const[db,user]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;Store.db=db;Store.id=id;Store.mode='cloud'}catch(e){}})();
const ref=n=>Store.db.collection('data/users/'+Store.id).doc('slot'+n);
const lsKey=n=>'bytemade-slot'+n;
async function readSlot(n){
  if(Store.mode==='cloud'){try{const s=await ref(n).get();return s.exists?s.data():null}catch(e){return null}}
  try{const v=localStorage.getItem(lsKey(n));return v?JSON.parse(v):null}catch(e){return null}
}
async function writeSlot(n,body){
  if(Store.mode==='cloud'){
    for(let k=0;k<2;k++){try{await ref(n).set(body);return true}catch(e){if(e&&e.code==='unavailable'&&!k){await new Promise(r=>setTimeout(r,600+Math.random()*600));continue}
      if(e&&e.code==='invalid_argument'){Store.mode='local';break}return false}}
  }
  try{localStorage.setItem(lsKey(n),JSON.stringify(body));return true}catch(e){return false}
}
async function delSlot(n){if(Store.mode==='cloud'){try{await ref(n).delete()}catch(e){}}try{localStorage.removeItem(lsKey(n))}catch(e){}}
function serialize(){return JSON.stringify({...S,un:[...S.un],tech:[...S.tech],decor:[...S.decor],ach:[...S.ach],drop:null,uid,v:7})}
function deserialize(j){
  const o=JSON.parse(j);uid=o.uid||5000;delete o.uid;
  o.un=new Set(o.un);o.tech=new Set(o.tech||[]);o.decor=new Set(o.decor||[]);o.ach=new Set(o.ach||[]);
  o.inv=o.inv||[];o.up=Object.assign({cafe:0,tenis:0,solar:0,mkt:0},o.up);
  if(!o.q){o.q=Object.fromEntries(PRODS.map(k=>[k,[o.st[k]||0,0,0]]))}
  o.mk=o.mk||Object.fromEntries(PRODS.map(k=>[k,1]));o.mh=o.mh||Object.fromEntries(PRODS.map(k=>[k,[1]]));
  for(const k of PRODS){if(o.st[k]==null)o.st[k]=0;if(!o.q[k])o.q[k]=[o.st[k],0,0];if(o.mk[k]==null)o.mk[k]=1;if(!o.mh[k])o.mh[k]=[1]}/* produtos que vieram depois do save */
  o.ev=o.ev||[];o.evCool=o.evCool??6;o.heat=o.heat||0;o.free=o.free||0;o.tut=o.tut??-1;
  o.stats=Object.assign({del:0,contra:0,gpu:0,pc:0,srv:0,master:0,leg:0},o.stats);
  const fixPkg=p=>{if(p&&!p.qs)p.qs=Array(p.made||0).fill(0);return p};
  for(const w of o.workers){w.energy=w.energy??100;if(w.fem==null)w.fem=FEM_NAMES.has(w.name);if(typeof w.hs!=='string')w.hs=pick(w.fem?HAIR_F:HAIR_M);if(w.vest==null)w.vest=false;if(w.trait===undefined)w.trait=w.machine?null:pick(Object.keys(TRAITS));w.next=w.next||null;
    fixPkg(w.hold);fixPkg(w.next);if(w.carry&&!w.carry.qs){w.carry={k:w.carry.k,qs:Array(w.carry.n||0).fill(0)}}
    if(w.belt){w.belt.route=null;w.belt.in.forEach(fixPkg);w.belt.out=w.belt.out.map(p=>p.qs?p:{k:p.k,qs:Array(p.n||0).fill(0),d:p.d})}}
  migrateLayout(o);
  if(!o.supply){o.supply=[];o.min={sil:10,cobre:10,plast:10,alu:10}}
  if(!o.restock2){o.restock2=1;o.auto={sil:true,cobre:true,plast:true,alu:true}}/* reposição automática virou padrão para todos */
  o.supply.forEach(s=>{if(s.sent){s.sent=false;s.eta=1}});o.min=o.min||{sil:10,cobre:10,plast:10,alu:10};
  if(o.docks>1){o.money+=[0,0,1800,5300][Math.min(3,o.docks)];}/* docas viraram parte da expansão: devolve o que foi pago */delete o.docks;o.annex=!!o.annex;if(o.annex&&o.anxRacks==null)o.anxRacks=ANX_RACKS;
  o.setup=!!o.setup;o.kit=o.kit||{};o.contracts=o.contracts||[];o.rival=o.rival||{rep:2.6,steal:0};o.fr=o.fr||0;o.city=o.city||0;
  o.drop=null;o.over=false;o.demo=false;o.speed=CFG.speed;o.diff=o.diff??1;return o;
}
let saveChain=Promise.resolve();
function save(){
  if(!S||S.demo||!S.slot)return saveChain;
  const n=S.slot,body={day:S.day,hour:S.hour,money:Math.round(S.money),rep:S.rep,diff:S.diff,workers:S.workers.length,ach:S.ach.size,savedAt:Date.now(),json:serialize()};
  $('saveInfo').textContent='Salvando…';
  saveChain=saveChain.then(()=>writeSlot(n,body)).then(ok=>{$('saveInfo').textContent=ok?'Salvo às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'Não deu para salvar'});
  return saveChain;
}
let inGame=false,prevSpeed=1;
/* ---------- fábrica de vitrine da tela inicial ----------
   Conta a história do jogo da esquerda para a direita, que é o caminho que a câmera faz:
   garagem (gente andando até a estante) → escritório (bancadas com esteira Rápida) → galpão (robôs com esteira Industrial).
   Só existe na tela inicial: S.demo liga a manutenção em demoUpkeep (material nunca acaba, estoque nunca lota, sempre de dia). */
const DEMO_LAYOUT=[
  ['shelf',.5,0],['copa',.5,5],['sofa',1.5,6.5],['planta',6.5,0],                    // garagem
  ['copa',7.5,0],['aquario',8.5,0],['shelf',10.5,0],['planta',12,8],                  // escritório
  ['shelf',13,0],['shelf',15.5,0],['vending',17,4.5],['planta',17,8]];                // galpão
const DEMO_DESKS=[ // [x,y,tarefa,quem] quem: 0 = pessoa sem esteira, 1 = pessoa com esteira Rápida, 2 = robô com Industrial
  [3,2.5,'wafer',0],[5.5,2.5,'pcb',0],[3,5.5,'cooler',0],[5.5,5.5,'cpu',0],
  [8,2,'ram',1],[10.5,2,'gpu',1],[8,5.5,'gpu',1],[10.5,5.5,'pc',1],
  [13,2,'wafer',2],[15.5,2,'pcb',2],[13,5.5,'cooler',2],[15.5,5.5,'cpu',2]];
function demoState(){G3.actors.clear();fig.classList.add('demo');/* #app.demo esconde os painéis do jogo (styles.css) */
  fresh({demo:true});S.setup=false;S.kit={};S.furn=[];S.lv=1;S.zone=ZONES.length-1;S.money=99999;
  S.un=new Set(PRODS);S.tech=new Set(Object.keys(TECH));S.decor=new Set(Object.keys(DECOR));
  const put=(t,x,y)=>canPlace(t,x,y).ok?newFurn(t,x,y):null;   // se algum ponto não couber, só pula
  for(const[t,x,y]of DEMO_LAYOUT)put(t,x,y);
  DEMO_DESKS.forEach(([x,y,task,who],i)=>{const d=put('desk',x,y);if(!d)return;
    const w=addWorker(d.id,who===2);w.task=task;w.auto=false;w.lvl=who===2?0:i%3;
    if(who)w.belt={tier:who,acc:Array(BELTS[who].slots).fill(null),jam:false,in:[],out:[],ph:Math.random()*4}});
  demoUpkeep();relayout();
}
/* manutenção da vitrine: chamada a cada ~1,5 s pelo step() enquanto S.demo */
function demoUpkeep(){
  for(const k of RAW)if(S.st[k]<30)addIt(k,40-S.st[k]);
  for(const k of['wafer','pcb','cooler','cpu','ram','gpu'])if(S.st[k]<8)addIt(k,12-S.st[k]);
  if(stockTotal()>capacity()*.8)for(const k of['pc','gpu','ram','cpu','cooler','pcb','wafer']){const over=S.st[k]-12;if(over>0)takeIt(k,over)}
  if(S.hour<9||S.hour>=16)S.hour=10;   // sempre de dia
}
function showM(name){
  $('menu').classList.add('show');document.querySelector('.mcard').classList.toggle('bare',name==='main');
  $('menu').classList.toggle('home',name==='main');/* tela inicial: oficina limpa ao fundo, sem os painéis do jogo */
  if(name==='main'&&!inGame){if(!$('menu').dataset.seen)HOME.t0=null;$('menu').dataset.seen=1;homeSave()}
  document.querySelectorAll('.mp').forEach(p=>p.hidden=p.id!=='m-'+name);
  if(name==='play')renderSlots();
  if(name==='settings')renderSettings();
  if(name==='ach')renderAch();
  const first=$('m-'+name).querySelector('button');first&&first.focus({preventScroll:true,focusVisible:false});/* foco pronto para o teclado, sem o contorno aparecer ao abrir */
}
function hideMenu(){$('menu').classList.remove('show')}
/* tela inicial: se já existe save, o botão principal vira "Continuar" (o save mais recente) e aparece "Novo jogo".
   Sem save, fica "Jogar" (abre a lista de saves). */
async function homeSave(){
  const btn=$('homePlay'),nw=$('homeNew'),sub=btn.querySelector('.sub'),lbl=btn.querySelector('.t');
  await Promise.race([Store.ready,new Promise(r=>setTimeout(r,4000))]);
  const data=await Promise.all([1,2,3].map(readSlot));
  if(!$('menu').classList.contains('home'))return;   // já saiu da tela inicial
  window._slots=data;let n=0;
  data.forEach((d,i)=>{if(d&&(!n||(d.savedAt||0)>(data[n-1].savedAt||0)))n=i+1});
  if(n){const d=data[n-1];delete btn.dataset.m;btn.dataset.cont=n;lbl.textContent='Continuar';sub.textContent=`Save ${n} · Dia ${d.day} · ${fmt(d.money)}`;sub.hidden=false;nw.hidden=false}
  else{delete btn.dataset.cont;btn.dataset.m='play';lbl.textContent='Jogar';sub.hidden=true;nw.hidden=true}
}
async function renderSlots(){
  const box=$('slotsList');box.innerHTML='<p class="mnote">Carregando saves…</p>';
  await Promise.race([Store.ready,new Promise(r=>setTimeout(r,10000))]);
  $('saveMode').textContent=Store.mode==='cloud'?'Os saves ficam na sua conta: dá para continuar em outro aparelho.':'Os saves ficam neste navegador.';
  const data=await Promise.all([1,2,3].map(readSlot));
  box.innerHTML='';
  data.forEach((d,i)=>{const n=i+1,el=document.createElement('div');el.className='slot';
    if(d){const f=Math.round((d.rep||0)*2)/2,dt=new Date(d.savedAt);
      el.innerHTML=`<div class="sinfo"><b>Save ${n}</b><span></span><small></small></div><div class="sbtns"><button class="mbtn pri sm" data-cont="${n}">Continuar</button><button class="mbtn sm ghost" data-del="${n}">Apagar</button></div>`;
      el.querySelector('span').textContent=`Dia ${d.day} · ${fmt(d.money)} · ${'★'.repeat(Math.floor(f))}${f%1?'½':''} · ${d.workers} na equipe`;
      el.querySelector('small').textContent=`${DIFFS[d.diff??1].n}${d.ach!=null?` · ${d.ach} conquistas`:''} · salvo em ${dt.toLocaleDateString('pt-BR')} às ${dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;
    }else el.innerHTML=`<div class="sinfo"><b>Save ${n}</b><span>Vazio</span></div><div class="sbtns"><button class="mbtn pri sm" data-new="${n}">Novo jogo</button></div>`;
    box.appendChild(el)});
  window._slots=data;
}
function renderSettings(){
  const tg=(k,t,d)=>`<label class="set"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-cfg="${k}" ${CFG[k]?'checked':''}></label>`;
  const sl=(k,t)=>`<label class="set"><span><b>${t}</b><small data-volv="${k}">${Math.round(CFG[k]*100)}%</small></span><input type="range" min="0" max="100" value="${Math.round(CFG[k]*100)}" data-vol="${k}"></label>`;
  $('setList').innerHTML=sl('music','Música')+sl('sfx','Efeitos sonoros')
    +tg('auto','Salvamento automático','Salva sozinho toda meia-noite do jogo.')+tg('tips','Notificações','Mensagens no canto da oficina. Avisos de algo que não deu certo aparecem sempre.')+tg('daycard','Resumo do dia','Card com o lucro do dia à meia-noite. A tela de Finanças abre clicando no caixa.')
    +`<div class="set"><span><b>Ritmo do relógio</b><small>${PACES[CFG.pace??0].d} no 1x. Pedidos, prazos e dias seguem o relógio.</small></span><span class="seg">${PACES.map((p,i)=>`<button class="${(CFG.pace??0)===i?'on':''}" data-cfgpace="${i}">${p.n}</button>`).join('')}</span></div>`
    +`<div class="set"><span><b>Velocidade ao entrar</b><small>Com que velocidade o jogo começa.</small></span><span class="seg">${[1,2,4].map(v=>`<button class="${CFG.speed===v?'on':''}" data-cfgspeed="${v}">${v}x</button>`).join('')}</span></div>`
    +`<div class="set"><span><b>Tutorial</b><small>${CFG.tutDone?'Já visto. Aparece de novo no próximo jogo novo se você reativar.':'Vai aparecer no próximo jogo novo.'}</small></span><button class="mbtn sm" data-tutreset ${CFG.tutDone?'':'disabled'}>Ver de novo</button></div>`;
}
function renderAch(){
  $('achList').innerHTML=ACH.map(A=>{const ok=S&&!S.demo&&S.ach.has(A.id);return`<div class="achi${ok?' ok':''}"><i></i><div><b>${A.n}</b><small>${A.d}</small></div><span>${A.r.crate?`${A.r.crate} caixa${A.r.crate>1?'s':''}`:fmt(A.r.money)}</span></div>`}).join('');
  $('achCount').textContent=inGame?`${S.ach.size} de ${ACH.length} neste save`:'Entre num save para ver o progresso';
}
let newSlot=1,newDiff=1;
function renderNew(){$('diffs').innerHTML=DIFFS.map((d,i)=>`<button class="diff${newDiff===i?' on':''}" data-diff="${i}"><b>${d.n}</b><small>${d.d}</small></button>`).join('');$('newTitle').textContent=`Novo jogo no Save ${newSlot}`}
function enterGame(){G3.actors.clear();fig.classList.remove('demo');camDefault();if(isMob())$('hudL').classList.add('min');inGame=true;hideMenu();floaters=[];$('ov').classList.remove('show');$('coach').dataset.step='';ui()}
function startGame(){fresh({diff:newDiff});S.slot=newSlot;S.speed=CFG.speed;enterGame();save();openDrawer('build')}
function continueGame(n){
  const d=window._slots&&window._slots[n-1];if(!d)return;
  try{S=deserialize(d.json)}catch(e){console.error(e);$('saveMode').textContent='Esse save está corrompido.';return}
  S.slot=n;enterGame();$('saveInfo').textContent='Save '+n+' carregado';if(S.setup)openDrawer('build');
}
function pause(){if(!inGame)return;prevSpeed=S.speed||1;S.speed=0;header();showM('pause')}
function resume(){hideMenu();if(inGame&&!S.over){S.speed=prevSpeed;header()}}
async function exitToMenu(){await save();inGame=false;demoState();ui();showM('main')}
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.m){if(d.m==='back')showM(inGame?'pause':'main');else showM(d.m)}
  else if(b.id==='menuBtn')pause();
  else if(b.id==='achBtn'){if(inGame){prevSpeed=S.speed||prevSpeed;S.speed=0;header()}showM('ach')}
  else if(d.new){newSlot=+d.new;newDiff=1;renderNew();showM('new')}
  else if(d.diff!==undefined){newDiff=+d.diff;renderNew()}
  else if(b.id==='startBtn')startGame();
  else if(d.cont)continueGame(+d.cont);
  else if(d.del){if(b.dataset.sure){await delSlot(+d.del);renderSlots()}else{b.dataset.sure=1;b.textContent='Tem certeza?';b.classList.add('warn')}}
  else if(b.id==='resumeBtn')resume();
  else if(b.id==='saveNow'){await save()}
  else if(b.id==='exitBtn')exitToMenu();
  else if(d.cfgpace){CFG.pace=+d.cfgpace;saveCfg();renderSettings()}
  else if(d.cfgspeed){CFG.speed=+d.cfgspeed;saveCfg();renderSettings()}
  else if('tutreset' in d){CFG.tutDone=false;saveCfg();renderSettings()}
});
document.addEventListener('change',e=>{const k=e.target.dataset.cfg;if(k){CFG[k]=e.target.checked;saveCfg()}});
document.addEventListener('input',e=>{const k=e.target.dataset.vol;if(k){CFG[k]=e.target.value/100;setVol();const s=document.querySelector(`[data-volv="${k}"]`);if(s)s.textContent=e.target.value+'%'}});
document.addEventListener('change',e=>{if(e.target.dataset.vol){saveCfg();if(e.target.dataset.vol==='sfx'&&AU.ctx)try{SFX.coin()}catch(x){}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&inGame){$('menu').classList.contains('show')?resume():pause()}});
window.addEventListener('pagehide',()=>{if(inGame)save()});

demoState();size();camDefault();ui();showM('main');requestAnimationFrame(loop);
}
