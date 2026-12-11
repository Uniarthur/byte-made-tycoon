/* ===================== negócio: caixa do dia, contas, devoluções, decisões, rival, campanha, filiais e recordes ===================== */

/* ---------- livro-caixa: quanto entrou e saiu em cada dia (card da meia-noite e tela de Finanças) ---------- */
function ledgerOf(day){if(!S.ledg)S.ledg=[];let L=S.ledg.find(l=>l.day===day);
  if(!L){L={day,start:Math.round(S.money),rev:0,sell:0,bonus:0,raw:0,sal:0,rent:0,pow:0,tax:0,ret:0,inv:0,other:0,del:0,late:0,defs:0};
    S.ledg.push(L);S.ledg.sort((a,b)=>a.day-b.day);while(S.ledg.length>30)S.ledg.shift()}
  return L}
function book(k,v,day){if(!S||S.demo||!v)return;const L=ledgerOf(day??S.day);L[k]=(L[k]||0)+v}
const inOf=L=>L.rev+L.sell+L.bonus,outOf=L=>L.raw+L.sal+L.rent+L.pow+L.tax+L.ret+L.inv;

/* ---------- contas que crescem junto com a empresa ---------- */
const RENT=[80,200,420];
const rentOf=()=>RENT[S.zone]+(S.annex?180:0);
/* imposto sobre o que entrou no dia (menos devoluções): 6% até $1.500, 14% até $5.000 e 22% do que passar disso */
function taxOf(L){const g=Math.max(0,L.rev+L.sell-L.ret);return Math.round((Math.min(g,1500)*.06+Math.max(0,Math.min(g,5000)-1500)*.14+Math.max(0,g-5000)*.22)*cityMod('tax'))}

/* ---------- defeitos e devoluções: peça Comum às vezes volta; Controle de qualidade corta isso ---------- */
const DEFECT=[.06,.02,0];
function defectsIn(taken){const m=(S.tech.has('qc')?.3:1)*(DIFFS[S.diff??1].def||1);let n=0;taken.forEach((c,qi)=>{for(let i=0;i<c;i++)if(Math.random()<DEFECT[qi]*m)n++});return n}
function scheduleReturn(o,n){(S.rets||(S.rets=[])).push({client:o.client,item:o.item,n,refund:Math.round(o.pay/o.qty*n),h:Math.round(rnd(5,14))})}
function returnsHour(){if(!S.rets||!S.rets.length)return;
  for(const r of S.rets){if(--r.h>0)continue;S.money-=r.refund;book('ret',r.refund);book('defs',r.n);S.rep=Math.max(0,S.rep-Math.min(.3,.07*r.n));
    floaters.push({x:1.3,y:7.9,txt:'-'+fmt(r.refund),col:'#e5484d',life:1.4});
    toast(`${r.client} devolveu ${r.n} ${ITEMS[r.item].n} com defeito: reembolso de ${fmt(r.refund)} e a reputação caiu.${S.tech.has('qc')?'':' A pesquisa Controle de qualidade evita isso.'}`);sfx('bad')}
  S.rets=S.rets.filter(r=>r.h>0)}

/* ---------- decisões: um card com duas saídas, que pausa o jogo até você escolher ---------- */
let CHC=null;
function openChoice(c){if(!c||S.demo||CHC||S.over)return false;CHC=c;c.prev=S.speed||1;S.speed=0;
  $('chK').textContent=c.k||'Decisão';$('chT').textContent=c.t;$('chP').textContent=c.p;
  $('chB').innerHTML=c.o.map((o,i)=>`<button class="btn${i===0?' main':''}" data-ch="${i}"${o.ok&&!o.ok()?' disabled':''}>${esc(o.l)}</button>`).join('');
  $('ch').classList.add('show');sfx('alert');header();return true}
function answerChoice(i){if(!CHC)return;const c=CHC,o=c.o[i];if(!o||(o.ok&&!o.ok()))return;CHC=null;$('ch').classList.remove('show');S.speed=c.prev;o.f();ui()}
const humans=()=>S.workers.filter(w=>!w.machine);
const CHOICES={
  lote(){if(S.day<2||freeRoom()<15)return null;const k=pick(RAW),n=Math.min(30,Math.floor(freeRoom()/5)*5),c=Math.round(n*rawCost(k)*.45);
    return{k:'Fornecedor',t:'Lote barato',p:`Um fornecedor de beira de estrada oferece ${n} de ${ITEMS[k].n} por ${fmt(c)}, menos da metade do preço. Mas não dá garantia nenhuma.`,
      o:[{l:`Comprar por ${fmt(c)}`,ok:()=>S.money>=c,f(){S.money-=c;book('raw',c);const bad=Math.random()<.4?Math.round(n*rnd(.3,.6)):0;addIt(k,n-bad);
          toast(bad?`Parte do lote veio estragada: só ${n-bad} de ${ITEMS[k].n} prestaram.`:`Deu sorte: ${n} de ${ITEMS[k].n} perfeitos no estoque.`)}},
        {l:'Recusar',f(){}}]}},
  influ(){if(S.day<4)return null;const k=bestProds().find(k=>countQ(k,1)>0);if(!k)return null;const who=pick(STREAMERS);
    return{k:'Divulgação',t:`${who} quer um ${ITEMS[k].n} de graça`,p:`Em troca, mostra sua oficina para milhares de seguidores. Você manda 1 ${ITEMS[k].n} Boa ou melhor (valeria ${fmt(sellPrice(k,1))} no mercado).`,
      o:[{l:'Mandar a peça',ok:()=>countQ(k,1)>0,f(){takeIt(k,1,1);S.rep=Math.min(5,S.rep+.3);newOffer();newOffer();toast('O vídeo bombou: a reputação subiu e chegaram pedidos novos!');sfx('ach')}},
        {l:'Recusar',f(){}}]}},
  invest(){if(S.day<5||S.invest)return null;const v=Math.round(Math.max(3000,S.money*.5)/500)*500;
    return{k:'Investidora',t:'Proposta de investimento',p:`Uma investidora oferece ${fmt(v)} agora. Em troca, fica com 12% de tudo que entrar nos próximos 7 dias.`,
      o:[{l:`Aceitar ${fmt(v)}`,f(){S.money+=v;S.invest={until:S.day+7,cut:.12};toast(`Entraram ${fmt(v)}. Até o dia ${S.day+7}, 12% do que entrar vai para a investidora.`);sfx('coin')}},
        {l:'Recusar',f(){S.invest={until:S.day+6,cut:0}}}]}},
  desconto(){const o=pick(S.active.filter(o=>!o.contra&&!o.cid&&!o.licit&&!o.streamer&&o.left>5&&!o.disc));if(!o)return null;
    return{k:'Cliente',t:`${o.client} pede desconto`,p:`Diz que achou mais barato na TechNova e quer 15% de desconto no pedido de ${o.qty} ${ITEMS[o.item].n} (${fmt(o.pay)}). Se você recusar, pode cancelar.`,
      o:[{l:`Dar desconto (${fmt(o.pay*.85)})`,f(){o.pay=Math.round(o.pay*.85);o.disc=1}},
        {l:'Recusar',f(){o.disc=1;if(Math.random()<.45){S.active=S.active.filter(x=>x!==o);toast(`${o.client} cancelou o pedido.`);sfx('bad')}else toast(`${o.client} pensou melhor e manteve o pedido.`)}}]}},
  poach(){const R=S.rival||{rep:0};if(R.rep<S.rep-.3)return null;const w=humans().filter(w=>w.lvl>=1&&!w.ask).sort((a,b)=>b.lvl-a.lvl)[0];if(!w)return null;
    const r=Math.max(10,Math.round(salary(w)*.25/5)*5);
    return{k:'TechNova',t:`A TechNova quer contratar ${w.name}`,p:`Ofereceram mais dinheiro para ${w.name} (${LVN[w.lvl]}, ${TRAITS[w.trait]?TRAITS[w.trait].n:''}). Para ficar, quer ${fmt(r)} a mais por dia.`,
      o:[{l:`Cobrir (+${fmt(r)}/dia)`,f(){w.raise=(w.raise||0)+r;w.glad=3;say(w,'Fico com vocês!',true)}},
        {l:'Deixar ir',f(){toast(`${w.name} foi trabalhar na TechNova.`);quitWorker(w);if(S.rival)S.rival.rep=Math.min(5,S.rival.rep+.1)}}]}},
  goteira(){if(!isRain()||S.zone<1)return null;const raw=RAW.reduce((a,k)=>a+S.st[k],0);if(raw<15)return null;const c=Math.round((120+S.zone*90)/10)*10;
    return{k:'Chuva',t:'Goteira em cima da estante',p:`A chuva achou um buraco no telhado bem em cima da matéria-prima. Consertar agora custa ${fmt(c)}. Se esperar, pode estragar parte do estoque.`,
      o:[{l:`Consertar (${fmt(c)})`,ok:()=>S.money>=c,f(){S.money-=c}},
        {l:'Arriscar',f(){if(Math.random()<.55){let lost=0;for(const k of RAW){const n=Math.floor(S.st[k]*.25);S.st[k]-=n;lost+=n}toast(`A goteira estragou ${lost} de matéria-prima.`);sfx('bad')}else toast('A chuva parou antes de estragar alguma coisa.')}}]}},
  /* contextuais (não entram no sorteio) */
  extra(o){const hs=humans();if(!hs.length)return null;const c=Math.round(hs.length*45/5)*5;
    return{k:'Prazo apertado',t:`Pedido de ${o.client} em risco`,p:`Faltam ${o.left} horas e só ${haveOf(o)} de ${o.qty} ${ITEMS[o.item].n} estão prontos. Hora extra: a equipe trabalha 35% mais rápido pelas próximas 8 horas, por ${fmt(c)}, mas cansa mais.`,
      o:[{l:`Pagar hora extra (${fmt(c)})`,ok:()=>S.money>=c,f(){S.money-=c;book('sal',c);S.extra=8;toast('Hora extra! A equipe acelerou.')}},
        {l:'Seguir normal',f(){}}]}},
  rivcon(c){return{k:'TechNova',t:`A TechNova quer seu cliente`,p:`Ofereceram para ${c.client} o mesmo contrato mais barato. Para manter, você teria que cobrar 12% menos por entrega (hoje ${fmt(c.pay)}).`,
      o:[{l:`Cobrir (${fmt(c.pay*.88)})`,f(){c.pay=Math.round(c.pay*.88)}},
        {l:'Deixar ir',f(){S.contracts=S.contracts.filter(x=>x!==c);toast(`${c.client} fechou com a TechNova.`);sfx('bad')}}]}}};
const habs=()=>S.day*24+S.hour;
function choiceHour(){if(S.demo||CHC||S.over||S.setup)return;
  /* hora extra: um pedido que vai atrasar */
  const late=habs()>=(S.xtNext||0)&&S.active.find(o=>!o.xt&&o.left<=9&&o.left>=3&&haveOf(o)>=o.qty*.25&&haveOf(o)<o.qty*.6);/* só quando a hora extra ainda salva o prazo */
  if(late){late.xt=1;if(openChoice(CHOICES.extra(late))){S.xtNext=habs()+14;return}}
  if(S.day<2||habs()<(S.chNext||0)||Math.random()>.05)return;
  const ks=['lote','influ','invest','desconto','poach','goteira'].sort(()=>Math.random()-.5);
  for(const k of ks){const c=CHOICES[k]();if(c){openChoice(c);S.chNext=habs()+Math.round(rnd(26,40));return}}}

/* ---------- rival: lances nas licitações, promoções e briga por clientes ---------- */
function bidChance(d){const R=S.rival||{rep:2.6};return Math.max(.05,Math.min(.95,.5+(S.rep-R.rep)*.3+d*2.2))}
function bid(o,d){if(!S.offers.includes(o))return;const R=S.rival||(S.rival={rep:2.6,steal:0});
  if(Math.random()<bidChance(d)){o.pay=Math.round(o.pay*(1-d));accept(o);toast(`Você venceu a licitação de ${o.client} com um lance de ${fmt(o.pay)}!`);sfx('ach')}
  else{S.offers=S.offers.filter(x=>x!==o);R.steal++;toast(`A TechNova venceu a licitação de ${o.client}${d<.2?'. Um lance mais baixo teria mais chance.':'.'}`);sfx('bad');ui()}}
function rivalMidnight(){const R=S.rival||(S.rival={rep:2.6,steal:0});if(S.demo||S.day<4)return;
  if(!hasEv('rival')&&R.rep>=S.rep-.2&&Math.random()<.2){startEvent('rival');toast('A TechNova entrou em promoção: os pedidos novos vão pagar menos por um dia.')}
  const cs=S.contracts||[];if(cs.length&&R.rep>S.rep&&Math.random()<.18&&!CHC)setTimeout(()=>openChoice(CHOICES.rivcon(pick(cs))),50)}

/* ---------- campanha de marketing: 24 horas com mais pedidos e pedidos pagando mais ---------- */
const campCost=()=>Math.max(300,Math.round((180+S.day*55)*(1+.5*(S.fr||0))/50)*50);
function startCamp(){if(S.camp>0)return;const c=campCost();if(S.money<c){toast(`A campanha custa ${fmt(c)}.`,1);return}
  S.money-=c;book('other',0);S.camp=24;for(let i=0;i<2;i++)newOffer();toast(`Campanha no ar por 24 horas: mais pedidos chegando, pagando 10% a mais.`);sfx('coin');ui()}
function campHour(){if(!(S.camp>0))return;S.camp--;if(S.hour%2===0&&S.offers.length<6)newOffer();if(!S.camp)toast('A campanha de marketing acabou.')}

/* ---------- filiais: cada cidade tem um jeito ---------- */
const CITYMOD=[{},
  {n:'Cidade fria',d:'Funcionários cansam 20% menos, mas a luz custa 30% mais.',tired:.8,pow:1.3},
  {n:'Terra do minério',d:'Matéria-prima 20% mais barata.',raw:.8},
  {n:'Porto movimentado',d:'Pedidos pagam 10% a mais, mas com prazos 15% menores.',pay:1.1,dl:.85},
  {n:'Casa da TechNova',d:'A rival nasceu aqui: começa com reputação bem mais alta.',riv:.5},
  {n:'Zona Franca',d:'Metade dos impostos, mas a van do fornecedor demora o dobro.',tax:.5,eta:2}];
const cityMod=k=>{const m=S&&CITYMOD[S.city||0];return m&&m[k]!=null?m[k]:k==='riv'?0:1};

/* ---------- meta com estrelas e recorde; no Difícil a meta tem prazo ---------- */
const STAR_DAYS=[[14,20,30],[18,26,38],[20,28,40]],HARD_LIMIT=40;
const daysUsed=()=>S.day-(S.frDay0||0);
function starsFor(d){const t=STAR_DAYS[S.diff??1];return d<=t[0]?3:d<=t[1]?2:1}
const starTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function recordWin(){const d=daysUsed(),key=`${S.diff??1}:${S.fr||0}`;CFG.rec=CFG.rec||{};const old=CFG.rec[key];
  const best=!old||d<old;if(best){CFG.rec[key]=d;saveCfg()}return{d,st:starsFor(d),best,old}}
function deadlineCheck(){if(S.demo||S.won||S.over||(S.diff??1)<2||S.fr)return;
  if(daysUsed()>HARD_LIMIT){S.over=true;sfx('bad');over('O prazo acabou!',`No Difícil a meta de ${fmt(goalOf())} tem que sair até o dia ${HARD_LIMIT}. Você chegou a ${fmt(S.money)}.`,'Recomeçar')}}

/* ---------- clima: sorteado a cada dia (a chuva tem hora para começar e acabar) ---------- */
function rollWeather(){const r=Math.random();S.wx=r<.58?{t:'sol'}:r<.82?{t:'nublado'}:{t:'chuva',a:Math.round(rnd(5,15))};if(S.wx.t==='chuva')S.wx.b=Math.min(24,S.wx.a+Math.round(rnd(4,9)))}
const rainAt=h=>{const w=S&&S.wx;if(!w||w.t!=='chuva')return 0;return Math.max(0,Math.min(1,(h-w.a)/.8,(w.b-h)/.8))};
const isRain=()=>rainAt(S.hour+.5)>.3;
const cloudAt=h=>{const w=S&&S.wx;return!w?0:w.t==='nublado'?.6:w.t==='chuva'?Math.max(.35,rainAt(h)):0};

/* ---------- ganchos do relógio ---------- */
function bizHour(){if(S.demo)return;returnsHour();campHour();if(S.extra>0)S.extra--;choiceHour()}
function bizMidnight(){if(S.demo)return;rollWeather();rivalMidnight();if(S.invest&&S.day>S.invest.until&&S.invest.cut)toast('O acordo com a investidora terminou.');deadlineCheck()}

/* ---------- fechamento do dia: contas da meia-noite e o card do dia ---------- */
function closeDay(){const L=ledgerOf(S.day-1),mult=DIFFS[S.diff??1].bills;
  const sal=S.workers.reduce((a,w)=>a+salary(w),0),pow=Math.round(S.workers.reduce((a,w)=>a+powerOf(w),0)*cityMod('pow'));
  L.sal+=Math.round(sal*mult);L.rent=Math.round(rentOf()*mult);L.pow=Math.round(pow*mult);L.tax=Math.round(taxOf(L)*mult);
  L.inv=S.invest&&S.invest.cut&&S.day-1<=S.invest.until?Math.round((L.rev+L.sell)*S.invest.cut):0;
  const bills=Math.round(sal*mult)+L.rent+L.pow+L.tax+L.inv;S.money-=bills;
  L.end=Math.round(S.money);L.other=L.end-L.start-(inOf(L)-outOf(L));
  return L}
function showDay(L){if(S.demo||CFG.daycard===false)return;const p=L.end-L.start,last=(S.ledg||[]).filter(l=>l.end!=null).slice(-7),mx=Math.max(1,...last.map(l=>Math.abs(l.end-l.start)));
  const bars=last.map(l=>{const v=l.end-l.start,h=Math.max(2,Math.round(Math.abs(v)/mx*26));return`<i class="${v<0?'neg':''}" style="height:${h}px" title="Dia ${l.day}: ${v<0?'-':'+'}${fmt(Math.abs(v))}"></i>`}).join('');
  $('daycard').innerHTML=`<div class="dh"><small>Dia ${L.day} fechado</small><b class="${p<0?'neg':'pos'}">${p<0?'-':'+'}${fmt(Math.abs(p))}</b></div><div class="spark">${bars}</div>
    <p>Entrou <b>${fmt(inOf(L))}</b> · contas <b>${fmt(L.sal+L.rent+L.pow+L.tax+L.inv)}</b>${L.raw?` · matéria-prima <b>${fmt(L.raw)}</b>`:''}${L.ret?` · devoluções <b class="neg">${fmt(L.ret)}</b>`:''}</p>
    <div class="row"><button class="btn sm" data-fin="1">Ver finanças</button><button class="btn sm ghost" data-dayx="1">Fechar</button></div>`;
  const d=$('daycard');d.classList.remove('show');void d.offsetWidth;d.classList.add('show');clearTimeout(showDay.t);showDay.t=setTimeout(()=>d.classList.remove('show'),11000)}

/* ---------- tela de Finanças: gráfico dos últimos 14 dias e o detalhe de um dia ---------- */
let finDay=null;
function openFin(day){if(!S||S.demo)return;const today=ledgerOf(S.day),all=(S.ledg||[]).slice(-14);finDay=day??finDay??(all.filter(l=>l.end!=null).slice(-1)[0]||today).day;
  const vals=all.map(l=>(l.end??Math.round(S.money))-l.start),mx=Math.max(1,...vals.map(Math.abs));
  const bars=all.map((l,i)=>{const v=vals[i],h=Math.max(2,Math.round(Math.abs(v)/mx*70));
    return`<button class="fb${l.day===finDay?' on':''}${l.end==null?' now':''}" data-fday="${l.day}" title="Dia ${l.day}: ${v<0?'-':'+'}${fmt(Math.abs(v))}"><span class="up">${v>=0?`<i style="height:${h}px"></i>`:''}</span><span class="dn">${v<0?`<i style="height:${h}px"></i>`:''}</span><small>${l.day}</small></button>`}).join('');
  const L=all.find(l=>l.day===finDay)||today,open=L.end==null,net=(L.end??Math.round(S.money))-L.start;
  const row=(n,v,neg)=>v?`<div class="fr"><span>${n}</span><b class="${neg?'neg':'pos'}">${neg?'-':'+'}${fmt(Math.abs(v))}</b></div>`:'';
  $('finBody').innerHTML=`<div class="fchart">${bars}</div>
    <h4>Dia ${L.day}${open?' (até agora)':''} <b class="${net<0?'neg':'pos'}">${net<0?'-':'+'}${fmt(Math.abs(net))}</b></h4>
    <div class="fcols"><div><small>Entrou</small>${row('Pedidos entregues ('+L.del+')',L.rev)}${row('Vendas no mercado',L.sell)}${row('Metas e prêmios',L.bonus)}${inOf(L)?'':'<p class="empty">Nada ainda.</p>'}</div>
    <div><small>Saiu</small>${row('Matéria-prima',L.raw,1)}${row('Salários e hora extra',L.sal,1)}${row('Aluguel',L.rent,1)}${row('Luz',L.pow,1)}${row('Impostos',L.tax,1)}${row('Devoluções ('+L.defs+' peças)',L.ret,1)}${row('Parte da investidora',L.inv,1)}${open?'<p class="m">Salários, aluguel, luz e impostos são pagos à meia-noite.</p>':''}</div></div>
    ${L.other?`<div class="fr other"><span>Compras e outros (móveis, contratações, pesquisas, multas, empréstimos)</span><b class="${L.other<0?'neg':'pos'}">${L.other<0?'-':'+'}${fmt(Math.abs(L.other))}</b></div>`:''}
    ${L.late?`<p class="m late">${L.late} prazo${L.late>1?'s':''} perdido${L.late>1?'s':''} neste dia.</p>`:''}
    <p class="m">Aluguel hoje: ${fmt(rentOf()*DIFFS[S.diff??1].bills)}/dia · impostos: 6% do que entra até $1.500, 14% até $5.000 e 22% acima disso${cityMod('tax')<1?' (metade na Zona Franca)':''}.</p>`;
  $('fin').classList.add('show')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ch],[data-fin],[data-fday],[data-finx],[data-dayx],[data-bid],[data-camp]');if(!b)return;const d=b.dataset;
  if(d.ch!=null)answerChoice(+d.ch);
  else if(d.fin){$('daycard').classList.remove('show');openFin()}
  else if(d.fday)openFin(+d.fday);
  else if(d.finx)$('fin').classList.remove('show');
  else if(d.dayx)$('daycard').classList.remove('show');
  else if(d.bid){const o=S.offers.find(o=>o.id===+d.bid);if(o)bid(o,+d.d)}
  else if(d.camp!=null)startCamp()});
