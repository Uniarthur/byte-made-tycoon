
/* ---------- interface ---------- */
const dot=k=>`<span class="dot" style="background:${ITEMS[k].c}"></span>${ITEMS[k].n}`;
/* figura + texto (linha de cartão) e célula de peça com figura */
const artRow=(img,body,btn='',cls='')=>`<div class="rc ${cls}"><span class="thumb">${artImg(img)}</span><div>${body}</div>${btn}</div>`;
const itemCell=(k,extra='')=>`<div class="it"><span class="thumb sm" style="--c:${ITEMS[k].c}">${artImg('i:'+k)}</span><div><b>${ITEMS[k].n}</b>${extra}</div></div>`;
const chip=k=>`<span class="chip" style="background:${ITEMS[k].c}">${ITEMS[k].n}</span>`;
const rchip=r=>`<span class="chip" style="background:${RAR[r].c}">${RAR[r].n}</span>`;
const qchip=q=>`<span class="chip" style="background:${QC[q]}">${q===1?'Boa ou melhor':'Obra-prima'}</span>`;
const freeSlot=()=>{const f=furnOf('desk').find(d=>!S.workers.some(w=>w.slot===d.id));return f?f.id:-1};
const selW=()=>S.workers.find(w=>w.id===S.sel)||S.workers[0];
function spark(arr){const w=60,h=18,mn=.5,mx=1.75;const pts=arr.map((v,i)=>`${(i/(Math.max(1,arr.length-1)))*w},${h-(v-mn)/(mx-mn)*h}`).join(' ');
  const up=arr.length>1&&arr[arr.length-1]>=arr[arr.length-2];return`<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${up?'#2fb67c':'#e5484d'}" stroke-width="2" stroke-linejoin="round"/></svg>`}
const ICON={
  team:'<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17.5" cy="9" r="2.5"/><path d="M16 14.2c3 .2 5 2.6 5 5.8"/></svg>',
  est:'<svg viewBox="0 0 24 24"><path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/></svg>',
  mel:'<svg viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
  pes:'<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/></svg>',
  hire:'<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"/><path d="M3 20c0-3.6 3-6.5 7-6.5 1.5 0 2.8.4 3.9 1"/><path d="M18 14v6M15 17h6"/></svg>',
  mach:'<svg viewBox="0 0 24 24"><rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 8V4M9 13h.01M15 13h.01M9 16h6"/><circle cx="12" cy="3.5" r="1"/></svg>',
  build:'<svg viewBox="0 0 24 24"><path d="M14 6l4 4M4 20l9-9M13 4l7 7-3 3-7-7z"/></svg>',
  exp:'<svg viewBox="0 0 24 24"><path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6"/></svg>'};
const TABN={team:'Equipe',est:'Estoque',mel:'Melhorias',pes:'Pesquisa',build:'Construir'};
let lastMoney=null;
function header(){
  const f=Math.round(S.rep*2)/2;$('sRep').textContent='★'.repeat(Math.floor(f))+(f%1?'½':'')+'☆'.repeat(5-Math.ceil(f));
  $('sRepN').textContent=`Meta ${fmt(goalOf())}${S.fr?' · '+CITIES[S.city||0]:''}${(S.diff??1)>=2&&!S.fr&&!S.won?` · até o dia ${HARD_LIMIT}`:''}`;
  $('sDay').textContent=`Dia ${S.day} · ${ZONES[S.zone].n}`;$('sTime').textContent=String(S.hour).padStart(2,'0')+':00';
  document.querySelectorAll('#speed button').forEach(b=>b.classList.toggle('on',+b.dataset.sp===S.speed));
  $('achBtn').textContent=`Conquistas ${S.ach.size}/${ACH.length}`;
  $('evbar').innerHTML=(S.setup&&!S.demo?`<span class="ev ev-setup"><b>Monte ${S.fr?'a filial':'a oficina'}</b><span class="evd"> coloque estante, copa e bancada. O relógio só anda depois disso.</span> <button class="btn xs main" data-tool="build">Construir</button></span>`:'')+S.ev.map(e=>`<span class="ev ev-${e.type}"><b>${EVENTS[e.type].n}</b><span class="evd"> ${EVENTS[e.type].d}</span> · ${e.left}h</span>`).join('');
  $('heat').innerHTML=S.heat>.01?`<div class="heat"><span>Suspeita da polícia</span><div class="hbar"><i style="width:${Math.round(S.heat*100)}%"></i></div><small>${S.heat>.25?'Alta: uma fiscalização agora daria multa pesada.':'Baixa, por enquanto.'}</small></div>`:'';
  renderToolbar();
}
function renderToolbar(){
  const cap=furnOf('desk').length,nz=ZONES[S.zone+1],tot=Object.values(S.st).reduce((a,b)=>a+b,0);
  const bad=S.workers.filter(w=>(w.belt&&w.belt.jam)||w.broken).length;
  const T=(id,ic,label,sub,badge)=>`<button class="tool${S.tab===id&&drawerOpen?' on':''}" data-tool="${id}" aria-label="${label}">${ICON[ic]}${label}${sub!=null?`<small>${sub}</small>`:''}${badge?`<em>${badge}</em>`:''}</button>`;
  $('toolbar').innerHTML=T('team','team','Equipe',`${S.workers.length}/${cap}`,bad||'')+T('est','est','Estoque',`${tot}/${capacity()}`,stockRoom()<=0?'!':'')+T('mel','mel','Melhorias',null,S.free||'')+T('pes','pes','Pesquisa')+T('build','build','Construir')
    +'<div class="tsep"></div>'
    +`<button class="tool act" id="hire" ${S.money<150||freeSlot()<0?'disabled':''}>${ICON.hire}Contratar<small>$150</small></button>`
    +(S.tech.has('maq')?`<button class="tool" id="machBtn" ${S.money<MACH.cost||freeSlot()<0?'disabled':''}>${ICON.mach}Máquina<small>${fmt(MACH.cost)}</small></button>`:'')
    +(nz?`<button class="tool" id="expand" title="${nz.n}: +${DESK_CAP[S.zone+1]-DESK_CAP[S.zone]} bancadas, ${ZONE_PERK[S.zone+1]}" ${S.money<nz.cost?'disabled':''}>${ICON.exp}Expandir<small>${fmt(nz.cost)}</small></button>`:'');
  tbEdges();
}
/* barra com mais botões do que cabe: esmaece a borda do lado onde ainda há botões escondidos */
function tbEdges(){
  const t=$('toolbar'),row=getComputedStyle(t).flexDirection==='row';
  const a=row?t.scrollLeft:t.scrollTop,v=row?t.clientWidth:t.clientHeight,all=row?t.scrollWidth:t.scrollHeight;
  const s=a>2?32:0,e=a+v<all-2?32:0;
  const g=s||e?`linear-gradient(${row?'to right':'to bottom'},transparent 0,#000 ${s}px,#000 calc(100% - ${e}px),transparent 100%)`:'';
  t.style.maskImage=t.style.webkitMaskImage=g;
}
$('toolbar').addEventListener('scroll',tbEdges,{passive:true});
let drawerOpen=false;
function openDrawer(tab){if(isMob())$('hudL').classList.add('min');S.tab=tab;BUILD.on=tab==='build';if(!BUILD.on){buildReset();BUILD.pick=null}drawerOpen=true;$('drawer').classList.add('open');renderPane();renderToolbar();refresh()}
function closeDrawer(){drawerOpen=false;exitBuild();$('drawer').classList.remove('mini');$('drawer').classList.remove('open');renderToolbar()}
function ui(){header();renderOrders();if(drawerOpen)renderPane();refresh()}
function hourly(){header();renderOrders();if(drawerOpen&&S.tab==='est')renderPane();refresh()}
function teamHTML(){
  const opts=w=>`<option value="auto" ${w.auto?'selected':''}>Automático (segue os pedidos)</option><option value="" ${!w.auto&&!w.task?'selected':''}>${w.machine?'Desligada':'Nada (folga)'}</option>`+[...S.un].map(k=>`<option value="${k}" ${!w.auto&&w.task===k?'selected':''}>${ITEMS[k].n} (${Object.keys(RECIPES[k].in).map(i=>ITEMS[i].n).join(' + ')})</option>`).join('');
  const html=S.workers.map(w=>{const nx=LV[w.lvl+1],T=TRAITS[w.trait];
    return`<div class="card${S.sel===w.id?' sel':''}${w.machine?' mach':''}" data-w="${w.id}">
    <div class="who">${w.machine?'<div class="av robo"><i></i></div>':`<div class="av" style="background:${w.skin}"><i style="background:${w.hair}"></i></div>`}
      <div><b>${esc(w.name)}</b><span class="lvl">${w.machine?`Máquina · luz ${fmt(MACH.pow)}/dia · ${MACH.bat} por vez`:`${LVN[w.lvl]} · ${fmt(salary(w))}/dia · ${LV[w.lvl].bat} por vez`}</span></div></div>
    ${T?`<span class="trait" style="--c:${T.c}" title="${T.d}">${T.n}<small>${T.d}</small></span>`:''}
    ${w.ask?`<div class="raise"><span>Pediu aumento de <b>${fmt(w.ask)}/dia</b></span><div class="row"><button class="btn sm go" data-raise="${w.id}:1">Dar aumento</button><button class="btn sm" data-raise="${w.id}:0">Recusar</button></div></div>`:''}
    <div class="status" data-st></div><div class="bar"><i data-bar></i></div>
    ${w.machine?'':'<div class="en"><span>Energia</span><div class="ebar"><i data-en></i></div></div>'}
    <label class="task">Tarefa<select data-task="${w.id}">${opts(w)}</select></label>
    <div class="beltline"><span data-belt></span><button class="btn sm" data-mel="${w.id}">Esteira</button><button class="btn sm fix" data-fix="${w.id}">Consertar</button></div>
    <div class="row">${w.machine?'':nx?`<button class="btn sm" data-train="${w.id}">Treinar · ${fmt(nx.cost)}</button>`:'<span class="lvl">Nível máximo</span>'}<button class="btn sm" data-fire="${w.id}">${w.machine?'Vender · +'+fmt(MACH.cost/2):'Demitir'}</button></div></div>`}).join('');
  const fs=freeSlot(),cap=furnOf('desk').length;
  return`<div class="teamtop"><small>${S.workers.length} de ${cap} bancadas ocupadas</small></div><div class="team">`+html+(fs>=0?`<button class="empty-slot" data-hireslot><span><b>Bancada vaga</b>Contratar alguém · $150</span></button>`:'')+'</div>';
}
function renderTeam(){if(drawerOpen&&S.tab==='team')renderPane()}
function renderSide(){renderOrders();if(drawerOpen)renderPane()}
/* pedidos numa lista só: em produção em cima (prontos primeiro), novos embaixo; cada seção recolhe */
function renderOrders(){
  const al=allot(),ready=S.active.filter(o=>(al.get(o.id)||0)>=o.qty).length,col=S.ocol||(S.ocol={});
  $('otabs').innerHTML=`<button data-ojump="act" title="Ir para Em produção">Em produção <em>${S.active.length}</em>${ready?`<em class="ok" title="${ready} pronto${ready>1?'s':''} para entregar">✓ ${ready}</em>`:''}</button><button data-ojump="new">Novos ${S.offers.length?`<em>${S.offers.length}</em>`:'0'}</button>`;
  const Rv=S.rival||{rep:0},ahead=Rv.rep>S.rep+.05;
  const rival=S.demo?'':`<div class="rival sm${ahead?' bad':''}" title="${ahead?'Eles estão na frente e roubam pedidos. Entregue no prazo!':'Você está na frente: os clientes preferem você.'}"><span><b>TechNova</b> ★${Rv.rep.toFixed(1)}</span><span class="vs">${ahead?'na frente':'atrás'}</span><span><b>Você</b> ★${S.rep.toFixed(1)}</span></div>`;
  const act=[...S.active].sort((a,b)=>{const ra=(al.get(a.id)||0)>=a.qty,rb=(al.get(b.id)||0)>=b.qty;return rb-ra||a.left-b.left});
  const ctr=(S.contracts||[]).map(c=>`<div class="ctr"><div>${chip(c.item)} <b>${esc(c.client)}</b><small>Contrato: ${c.qty} un a cada 3 dias · próximo no dia ${c.next} · sequência ${c.streak} (+${Math.min(50,c.streak*10)}%)</small></div><button class="btn sm" data-cancel="${c.id}">Cancelar</button></div>`).join('');
  const sec=(k,t,n,body)=>`<div class="osec${col[k]?' shut':''}" id="osec-${k}"><button class="osh" data-ocol="${k}"><span>${t}</span><em>${n}</em><i>${col[k]?'▸':'▾'}</i></button>${col[k]?'':body}</div>`;
  const camp=S.demo||S.setup?'':S.camp>0?`<div class="camp on"><span>Campanha no ar</span><b>${S.camp}h</b></div>`:`<button class="camp" data-camp title="24 horas com mais pedidos chegando e pagando 10% a mais"><span>Fazer campanha de marketing</span><b>${fmt(campCost())}</b></button>`;
  $('ordersBody').innerHTML=rival+camp+goalCard()
    +sec('act','Em produção',S.active.length,(act.length?act.map(activeCard).join(''):'<p class="empty">Nada em produção. Aceite um pedido abaixo.</p>')+ctr)
    +sec('new','Novos pedidos',S.offers.length,S.offers.length?S.offers.map(o=>offerCard(o,false)).join(''):'<p class="empty">Nenhum pedido agora. Novos chegam a cada 4 horas.</p>');
}
/* meta da vez (prêmio em dinheiro e, mais para frente, uma caixa de acessórios) */
function goalCard(){const g=S.goal;if(!g||S.demo)return'';const pc=Math.min(100,Math.round(g.p/g.n*100)),dias=g.end-S.day+1;
  return`<div class="goal"><div class="h"><span class="chip" style="background:#f2a541">Meta</span><b>${esc(g.d)}</b><span class="dl${dias<=1?' late':''}">${dias<=1?'último dia':dias+' dias'}</span></div>
    <div class="prog"><div class="hbar"><i style="width:${pc}%"></i></div><span><b>${g.p}</b>/${g.n}</span></div><small>Prêmio: <b>${fmt(g.money)}</b>${g.crate?' + caixa de acessórios':''}</small></div>`}
/* cartão compacto de pedido aceito: barra de progresso, prazo e Entregar */
function activeCard(o){
  const have=haveOf(o),pc=Math.min(100,Math.round(have/o.qty*100)),ok=have>=o.qty;
  const tag=o.cid?'<span class="chip" style="background:#1f8a70">Contrato</span>':o.licit?'<span class="chip" style="background:#c98a12">Licitação</span>':o.contra?'<span class="chip" style="background:#2b2233">Contrabando</span>':o.streamer?'<span class="chip" style="background:#8d6cd9">Streamer</span>':'';
  return`<div class="tk act${ok?' ready':''}${o.contra?' dark':''}"><div class="h">${tag}${chip(o.item)}${o.minQ?qchip(o.minQ):''}<span class="cl">${esc(o.client)}</span><span class="dl ${o.left<8?'late':''}">${o.left}h</span></div>
    <div class="prog"><div class="hbar"><i style="width:${pc}%"></i></div><span><b data-have="${o.id}">${have}</b>/${o.qty}</span></div>
    <div class="row2"><span class="pay">${fmt(o.pay)}</span><button class="btn sm go" data-dlv="${o.id}">${ok?'Entregar':'Produzindo…'}</button></div></div>`;
}
const ACC_ICON={
  turbo:'<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
  eco:'<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>',
  rol:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="5.5" r="1.3"/><circle cx="18.5" cy="12" r="1.3"/><circle cx="12" cy="18.5" r="1.3"/><circle cx="5.5" cy="12" r="1.3"/></svg>',
  sensor:'<svg viewBox="0 0 24 24"><path d="M4 18a11 11 0 0 1 16 0"/><path d="M7 15a7 7 0 0 1 10 0"/><circle cx="12" cy="17" r="1.6"/><path d="M12 4v4"/></svg>'};
const accTip=a=>{const A=ACC[a.type];return`<span class="tip"><b>${A.n}</b><em style="color:${RAR[a.rar].c}">${RAR[a.rar].n}</em>${A.lore}<br><strong>${A.sub}: ${A.fmt(A.fx[a.rar])}</strong></span>`};
/* ícone do acessório com moldura da raridade; dica ao passar o mouse */
function accTile(a,attrs=''){if(!a)return`<button class="acct empty" ${attrs}><span>+</span><span class="tip">Encaixe vazio. Clique para escolher um acessório guardado.</span></button>`;
  return`<button class="acct" style="--c:${RAR[a.rar].c}" ${attrs} aria-label="${ACC[a.type].n} ${RAR[a.rar].n}">${ACC_ICON[a.type]}<i>${'★'.repeat(a.rar+1)}</i>${accTip(a)}</button>`}
/* cartão: ícone, nome, raridade e os valores de todas as raridades (o atual em destaque) */
function accCard(a,btns=''){const A=ACC[a.type];
  return`<div class="accc" style="--c:${RAR[a.rar].c}">${accTile(a,'tabindex="-1"')}<div class="txt"><b>${A.n}</b> <span class="rr">${RAR[a.rar].n}</span><small>${A.sub}: ${A.fx.map((v,i)=>`<span class="${i===a.rar?'cur':''}" style="${i===a.rar?`color:${RAR[i].c}`:''}">${A.fmt(v)}</span>`).join(' · ')}</small></div>${btns?`<div class="bt">${btns}</div>`:''}</div>`}
function accLine(a){return`${rchip(a.rar)} <b>${ACC[a.type].n}</b><br><small>${ACC[a.type].d(ACC[a.type].fx[a.rar])}</small>`}
function offerCard(o,active){
  const tag=o.contract||o.cid?'<span class="chip" style="background:#1f8a70">Contrato</span>':o.licit?'<span class="chip" style="background:#c98a12">Licitação</span>':o.contra?'<span class="chip" style="background:#2b2233">Contrabando</span>':o.streamer?'<span class="chip" style="background:#8d6cd9">Streamer</span>':'';
  const meta=active?`Tem <b data-have="${o.id}">${haveOf(o)}</b> de <b>${o.qty}</b>${o.minQ?' na qualidade pedida':' no estoque'} · <span class="${o.left<8?'late':''}">faltam ${o.left}h</span> · paga <b>${fmt(o.pay)}</b>`
    :`<b>${o.qty} un</b> · prazo <b>${o.dl}h</b> · paga <b>${fmt(o.pay)}</b> · some em ${o.exp}h`;
  const bids=o.licit&&!active?`<div class="bids">${[0,.1,.2].map(d=>`<button class="btn ${d?'':'go'}" data-bid="${o.id}" data-d="${d}"><b>${fmt(o.pay*(1-d))}</b><small>${d?'-'+d*100+'% · ':''}${Math.round(bidChance(d)*100)}% de chance</small></button>`).join('')}</div><button class="btn sm ghost" data-rej="${o.id}">Não participar</button>`:'';
  const btns=bids||(active?`<button class="btn go" data-dlv="${o.id}">Entregar</button>`:`<div class="row"><button class="btn ${o.contra?'shady':'go'}" data-acc="${o.id}">${o.contra?'Topar o risco':'Aceitar'}</button><button class="btn" data-rej="${o.id}">Recusar</button></div>`);
  return`<div class="tk${o.contra?' dark':''}${o.streamer?' star':''}"><div class="h">${tag}${chip(o.item)}${o.minQ?qchip(o.minQ):''}${esc(o.client)}</div>${o.contract&&!active?'<p class="m">Contrato recorrente: o mesmo pedido volta a cada 3 dias e paga até +50% com entregas seguidas.</p>':''}${o.licit&&!active?'<p class="m">Licitação: pedido grande que só aceita peças Boa ou melhor. Prazo longo, paga muito e dá bastante reputação. A TechNova também dá lance: quanto mais barato o seu, maior a chance de ganhar.</p>':''}${o.contra&&!active?'<p class="m">Caixas sem nota, entrega pelos fundos. Paga muito bem, mas aumenta a suspeita da polícia.</p>':''}<p class="m">${meta}</p>${btns}</div>`;
}
function renderPane(){
  let h='';$('drTitle').textContent=TABN[S.tab]||'';
  if(S.tab==='team'){h=teamHTML()}
  else if(S.tab==='build'){h=buildHTML()}
  else if(S.tab==='est'){
    {const u=stockTotal(),c=capacity(),pc=Math.min(100,Math.round(u/c*100));h+=`<div class="cap"><span>Ocupação do estoque <b>${u}/${c}</b> · ${furnOf('shelf').length} estante${furnOf('shelf').length>1?'s':''}</span><div class="hbar"><i style="width:${pc}%;background:${pc>=100?'#e5484d':pc>80?'#f2a541':'#2fb67c'}"></i></div>${pc>=90?'<small>Quase cheio: compre outra estante no modo Construir.</small>':''}</div>`}
    h+='<h3>Peças prontas</h3><p class="m">Preço de mercado muda toda hora. Venda quando a linha estiver verde.</p><table class="st">'+PRODS.filter(k=>S.un.has(k)).map(k=>{const q=S.q[k],mk=S.mk[k];
      return`<tr><td>${itemCell(k,`<span class="qs">${q.map((n,i)=>`<i style="background:${QC[i]}" title="${QN[i]}">${n}</i>`).join('')}</span>`)}</td><td class="mk">${fmt(sellPrice(k))}${spark(S.mh[k])}<small class="${mk>=1?'up':'dn'}">${mk>=1?'+':''}${Math.round((mk-1)*100)}%</small></td><td class="a"><button class="btn sm" data-sell="${k}">Vender <span data-val="${k}">${fmt(stockValue(k))}</span></button></td></tr>`}).join('')+'</table>';
    h+='<p class="m qleg">Qualidade: '+QN.map((n,i)=>`<span><i style="background:${QC[i]}"></i>${n}${i?` (x${QV[i]})`:''}</span>`).join(' ')+'</p>';
    h+=`<h3 style="margin-top:14px">Matéria-prima</h3><p class="m">O fornecedor repõe sozinho quando o estoque fica abaixo do mínimo de cada uma. A van chega em ${SUP_ETA} horas. Espaço livre: <b>${Math.max(0,freeRoom())}</b>.</p><table class="st raw">`+RAW.map(k=>{const pend=pendingOf(k);return`<tr><td>${itemCell(k,`${pend?`<small class="way">+${pend} a caminho</small>`:''}<label class="tg"><input type="checkbox" data-auto="${k}" ${S.auto[k]?'checked':''}>repor abaixo de</label> <span class="stp"><button class="btn xs" data-min="${k}:-5">−</button><b>${S.min[k]||10}</b><button class="btn xs" data-min="${k}:5">+</button></span>`)}</td><td class="n" data-cnt="${k}">${S.st[k]}</td><td class="a"><button class="btn sm" data-order="${k}:10" title="Pedir agora, sem esperar o mínimo">+10 · ${fmt(bulkPrice(k,10))}</button><button class="btn sm" data-order="${k}:30" title="Pedido grande: 15% mais barato">+30 · ${fmt(bulkPrice(k,30))}</button></td></tr>`}).join('')+'</table><p class="m">Os botões +10 e +30 pedem na hora, sem esperar o mínimo. Pedindo 30 sai 15% mais barato.</p>';
    const ways=S.supply||[];if(ways.length)h+='<div class="ways">'+ways.map(o=>`<div><b>${o.sent?'Descarregando':`Chega em ${o.eta}h`}</b> · ${Object.entries(o.items).map(([k,n])=>`${n} ${ITEMS[k].n}`).join(', ')}</div>`).join('')+'</div>';
  }else if(S.tab==='mel'){
    const w=selW();
    h+='<h3>Esteiras</h3>';
    if(!S.tech.has('esteira'))h+=`<div class="tk feat"><span class="thumb lg">${artImg('b:0')}</span><div><p class="m" style="margin-top:0">Esteiras levam as peças do estoque até a mesa: o funcionário para de andar e só monta.</p><button class="btn main" data-tech="esteira">Pesquisar Esteiras · ${fmt(TECH.esteira.cost)}</button></div></div>`;
    else if(!w)h+=`<p class="m">${S.setup?'Primeiro monte a oficina no Construir (estante, copa e bancada). Quando o primeiro funcionário chegar, a esteira dele aparece aqui.':'Ninguém na equipe ainda. Contrate alguém para instalar uma esteira na mesa.'}</p>`;
    else{
      h+=`<div class="pickw">${S.workers.map(x=>`<button class="opt${x===w?' on':''}" data-pickw="${x.id}">${esc(x.name)}${x.belt?` <i style="background:${BELTS[x.belt.tier].c}"></i>`:''}</button>`).join('')}</div>`;
      h+='<div class="tiers">'+BELTS.map((T,i)=>{const has=w.belt&&w.belt.tier===i,below=w.belt&&w.belt.tier>i,lock=T.req&&!S.tech.has(T.req),cost=T.cost-(w.belt?BELTS[w.belt.tier].cost:0);
        return`<div class="tier${has?' on':''}" style="--c:${T.c}"><div class="tpic">${artImg('b:'+i)}</div><b>${T.n}</b><small>${T.spd} m/s · ${T.slots} acessório${T.slots>1?'s':''}<br>luz ${fmt(T.pow)}/dia · trava ${(T.jam*100).toLocaleString('pt-BR')}%</small>${has?'<span class="inst">Instalada</span>':below?'<span class="inst">—</span>':lock?'<span class="inst">Pesquisar antes</span>':`<button class="btn sm main" data-belt="${w.id}" data-tier="${i}" data-cost="${cost}">${w.belt?'Trocar':'Instalar'} · ${fmt(cost)}</button>`}</div>`}).join('')+'</div>';
      if(w.belt){
        const B=w.belt;
        h+=`<p class="m">Mesa de <b>${esc(w.name)}</b>: luz ${fmt(powerOf(w))}/dia${B.jam?' · <span class="late">travada</span>':''}</p>`;
        const pk=S.pickSlot&&S.pickSlot.w===w.id?S.pickSlot.i:-1;
        h+=`<div class="slots"><span>Encaixes</span>${B.acc.map((a,i)=>accTile(a,`data-aslot="${w.id}:${i}" class="${pk===i?'pick':''}"`)).join('')}<small>${B.acc.some(Boolean)?'Clique num acessório para tirar.':''}</small></div>`;
        if(pk>=0)h+=`<div class="picker"><b>Escolha para o encaixe ${pk+1}</b>${S.inv.length?`<div class="grid">${S.inv.map(x=>accTile(x,`data-aput="${x.id}"`)).join('')}</div>`:'<p class="empty">Nenhum acessório guardado. Abra uma caixa abaixo.</p>'}<button class="btn sm" data-apick="0">Cancelar</button></div>`;
      }else h+=`<p class="m">${esc(w.name)} ainda anda até o estoque. Instale uma esteira na mesa.</p>`;
    }
    h+=`<h3 style="margin-top:16px">Caixa de acessórios</h3><div class="tk crate feat"><span class="thumb lg">${artImg('x:crate')}</span><div><p class="m" style="margin-top:0">Um acessório aleatório para as esteiras. Chances: ${RAR.map(r=>`<span style="color:${r.c};font-weight:800">${r.n} ${Math.round(r.p*100)}%</span>`).join(' · ')}</p><button class="btn main" data-crate>${S.free?`Abrir grátis (${S.free})`:`Abrir caixa · ${fmt(CRATE)}`}</button></div>
      ${S.drop&&S.inv.includes(S.drop)?`<div class="drop" style="--c:${RAR[S.drop.rar].c}"><small>Você ganhou</small>${accCard(S.drop)}</div>`:''}</div>`;
    {const tw=selW(),canPut=tw&&tw.belt&&tw.belt.acc.some(x=>!x);
    h+=`<h3>Acessórios guardados (${S.inv.length})</h3>`+(S.inv.length?S.inv.map(a=>accCard(a,`<button class="btn sm main" data-ainst="${a.id}" ${canPut?'':'disabled'} title="${canPut?`Instalar na esteira de ${esc(tw.name)}`:'Escolha acima alguém com esteira e encaixe livre'}">Instalar${canPut?` em ${esc(tw.name)}`:''}</button><button class="btn sm" data-scrap="${a.id}">Desmontar · +${fmt(SCRAP[a.rar])}</button>`)).join(''):'<p class="empty">Nenhum guardado. Os que estão nas esteiras não aparecem aqui.</p>')}
    h+='<h3 style="margin-top:16px">Oficina</h3>'+Object.entries(GLOBAL).map(([k,G])=>{const l=S.up[k],mx=l>=G.cost.length;return artRow('g:'+k,`<b>${G.n}</b> <span class="pips">${G.cost.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</span><small class="d">${G.d}</small>`,mx?'<span class="badge">Máximo</span>':`<button class="btn sm main" data-up="${k}">${fmt(G.cost[l])}</button>`,l?'got':'')}).join('');
    h+=`<h3 style="margin-top:16px">Decoração <small class="mor">ânimo +${Math.round(morale()*100)}%</small></h3><p class="m">Equipe animada cansa menos.</p><div class="shopg">`+Object.entries(DECOR).map(([k,D])=>{const has=S.decor.has(k);return`<div class="shop${has?' got':''}"><div class="pic">${artImg('d:'+k)}<span class="cnt mor">+${Math.round(D.m*100)}%</span></div><b>${D.n}</b><small>${D.d}</small>${has?'<span class="badge">✓ Na oficina</span>':`<button class="btn sm main" data-decor="${k}">${fmt(D.cost)}</button>`}</div>`}).join('')+'</div>';
  }else{
    h+='<h3>O que sua equipe sabe montar</h3><p class="m">Cada peça nasce de outras. Pesquise para a equipe aprender a montar a próxima.</p>'+Object.entries(RECIPES).map(([k,R])=>{const ok=S.un.has(k),ins=Object.keys(R.in);
      return`<div class="rcp${ok?'':' lock'}"><div class="flow">${ins.map(j=>`<span class="in" title="${ITEMS[j].n}">${artImg('i:'+j)}${R.in[j]>1?`<b class="nx">${R.in[j]}×</b>`:''}<em>${ITEMS[j].n}</em></span>`).join('<i class="op">+</i>')}<i class="op ar">→</i><span class="out">${artImg('i:'+k)}${ok?'':'<i class="lk">🔒</i>'}</span></div>
        <div class="info"><div><b>${ITEMS[k].n}</b><small>Vende por ${fmt(ITEMS[k].price)} · ${R.t>1?`montagem ×${String(R.t).replace('.',',')}`:'montagem rápida'}</small></div>${ok?'<span class="badge">✓ Sabe montar</span>':resReady(k)?`<button class="btn sm main" data-res="${k}">Pesquisar · ${fmt(R.res)}</button>`:`<span class="badge off" title="Antes, aprenda a montar as peças que vão dentro">Antes: ${Object.keys(R.in).filter(i=>RECIPES[i]&&!S.un.has(i)).map(i=>ITEMS[i].n).join(', ')}</span>`}</div></div>`}).join('');
    h+='<h3 style="margin-top:14px">Especializações</h3><p class="m">Em cada nível, escolha <b>um</b> dos dois caminhos. O outro fica fechado neste jogo.</p>'+SPECS.map((T,i)=>{const chosen=Object.keys(T.o).find(hasSpec),open=S.un.has(T.req);
      return`<div class="spec${open?'':' lock'}"><div class="sh"><b>Nível ${i+1}</b><small>${open?(chosen?'Escolhido':`Custa ${fmt(T.cost)}`):`Antes: pesquisar ${ITEMS[T.req].n}`}</small></div><div class="so">${Object.entries(T.o).map(([k,O])=>`<div class="sopt${chosen===k?' on':chosen?' off':''}"><b>${O.n}</b><small>${O.d}</small>${chosen===k?'<span class="badge">✓ Escolhido</span>':chosen||!open?'':`<button class="btn sm main" data-spec="${k}" ${S.money<T.cost?'disabled':''}>Escolher</button>`}</div>`).join('<i class="or">ou</i>')}</div></div>`}).join('');
    h+='<h3 style="margin-top:14px">Automação</h3>'+Object.entries(TECH).map(([k,T])=>{const ok=S.tech.has(k),need=T.req&&!S.tech.has(T.req),zn=T.zone&&S.zone<T.zone;return artRow('t:'+k,`<b>${T.n}</b><small class="d">${T.d}</small>`,ok?'<span class="badge">✓ Pronto</span>':need?'<span class="soon">Antes: Esteiras</span>':zn?`<span class="soon">Antes: ${ZONES[T.zone].n}</span>`:`<button class="btn sm main" data-tech="${k}">${fmt(T.cost)}</button>`,ok?'got':need||zn?'lock':'')}).join('');
  }
  $('pane').innerHTML=h;
  $('drawer').classList.toggle('mini',S.tab==='build'&&!!ghostType());
  $('drawer').dataset.tab=S.tab||'';/* o CSS usa para deixar o Construir mais baixo no celular */
}
function refresh(){
  $('sMoney').textContent=fmt(S.money);$('sMoney').style.color=S.money<100?'#ff7b6e':'';
  if(S.dayStart==null)S.dayStart=S.money;const dd=Math.round(S.money-S.dayStart),sd=$('sDelta');sd.textContent=`${dd>=0?'+':'−'}${fmt(Math.abs(dd))} hoje`;sd.className=dd>=0?'up':'dn';
  for(const w of S.workers){const c=document.querySelector(`.card[data-w="${w.id}"]`);if(!c)continue;
    const[t,warn]=statusOf(w),st=c.querySelector('[data-st]');st.textContent=t;st.classList.toggle('warn',warn);
    c.querySelector('[data-bar]').style.width=(w.state==='work'?prog(w)*100:0)+'%';
    const en=c.querySelector('[data-en]');if(en){en.style.width=w.energy+'%';en.style.background=w.energy<25?'#e5484d':w.energy<50?'#f2a541':'#2fb67c'}
    c.querySelector('[data-belt]').innerHTML=w.belt?`Esteira <b style="color:${BELTS[w.belt.tier].c}">${BELTS[w.belt.tier].n}</b> ${w.belt.acc.map(a=>`<i class="sl" style="background:${a?RAR[a.rar].c:'transparent'}"></i>`).join('')}`:'Sem esteira';
    const fx=c.querySelector('.fix'),need=(w.belt&&w.belt.jam)||w.broken;fx.style.display=need?'':'none';fx.textContent=w.broken?`Consertar · ${fmt(MACH.fix)}`:'Consertar · $20';
    const tb=c.querySelector('[data-train]');if(tb)tb.disabled=S.money<LV[w.lvl+1].cost}
  const al=S.active.length?allot():new Map(),hv=o=>al.get(o.id)||0;
  document.querySelectorAll('[data-dlv]').forEach(b=>{const o=S.active.find(o=>o.id===+b.dataset.dlv),ok=o&&hv(o)>=o.qty;b.disabled=!ok;const t=ok?'Entregar':'Produzindo…';if(b.textContent!==t)b.textContent=t;const c=b.closest('.tk');if(c&&o){c.classList.toggle('ready',!!ok);const i=c.querySelector('.hbar i');if(i)i.style.width=Math.min(100,Math.round(hv(o)/o.qty*100))+'%'}});
  document.querySelectorAll('[data-have]').forEach(b=>{const o=S.active.find(o=>o.id===+b.dataset.have);if(o)b.textContent=hv(o)});
  document.querySelectorAll('[data-cnt]').forEach(b=>b.textContent=S.st[b.dataset.cnt]);
  document.querySelectorAll('[data-val]').forEach(b=>b.textContent=fmt(stockValue(b.dataset.val)));
  document.querySelectorAll('[data-res]').forEach(b=>b.disabled=S.money<RECIPES[b.dataset.res].res);
  document.querySelectorAll('[data-tech]').forEach(b=>b.disabled=S.money<TECH[b.dataset.tech].cost);
  document.querySelectorAll('[data-tier]').forEach(b=>b.disabled=S.money<+b.dataset.cost);
  document.querySelectorAll('[data-up]').forEach(b=>b.disabled=S.money<GLOBAL[b.dataset.up].cost[S.up[b.dataset.up]]);
  document.querySelectorAll('[data-decor]').forEach(b=>b.disabled=S.money<DECOR[b.dataset.decor].cost);
  document.querySelectorAll('[data-crate]').forEach(b=>b.disabled=!S.free&&S.money<CRATE);
  document.querySelectorAll('[data-order]').forEach(b=>{const[k,n]=b.dataset.order.split(':');b.disabled=S.money<bulkPrice(k,+n)||freeRoom()<=0});
  document.querySelectorAll('[data-sell]').forEach(b=>b.disabled=!S.st[b.dataset.sell]);
  const hb=$('hire');if(hb)hb.disabled=S.money<150||freeSlot()<0;const mb=$('machBtn');if(mb)mb.disabled=S.money<MACH.cost||freeSlot()<0;
  const nz=ZONES[S.zone+1],eb=$('expand');if(nz&&eb)eb.disabled=S.money<nz.cost;
  checkAch();tutTick();
}
function hire(slot){
  if(S.setup){toast('Primeiro monte a oficina: estante, copa e bancada.',1);openDrawer('build');return}
  if(S.money<150)return;const s=slot??freeSlot();if(s<0){const nz=ZONES[S.zone+1];toast(furnOf('desk').length>=DESK_CAP[S.zone]&&nz?`Todas as bancadas estão ocupadas e o ${ZONES[S.zone].n} não comporta mais. Expanda para o ${nz.n}.`:'Todas as bancadas estão ocupadas. Compre outra no modo Construir.',1);return}
  S.money-=150;const w=addWorker(s);S.sel=w.id;toast(`${w.name} entrou na equipe! Traço: ${TRAITS[w.trait].n}. Começa no Automático, montando o que os pedidos precisam.`);sfx('pop');S.tab='team';drawerOpen=true;$('drawer').classList.add('open');ui();setTimeout(()=>document.querySelector(`.card[data-w="${w.id}"]`)?.scrollIntoView({block:'nearest',behavior:'smooth'}),50);
}
const W=id=>S.workers.find(w=>w.id===+id);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!S)return;const d=b.dataset;
  if(d.sp!==undefined){if(!S.over){S.speed=+d.sp;header();sfx('click')}}
  else if(b.id==='hire'||'hireslot' in d)hire();
  else if(b.id==='machBtn')installMachine();
  else if(b.id==='expand'){const nz=ZONES[S.zone+1];if(nz&&S.money>=nz.cost){S.money-=nz.cost;S.zone++;relayout();zoneStart(S.zone);closeDrawer();toast(`Bem-vindo ao ${nz.n}! Cabem mais ${DESK_CAP[S.zone]-DESK_CAP[S.zone-1]} bancadas, ${ZONE_PERK[S.zone]} e tem uma doca de carga nova na frente.`);sfx('click');ui()}}
  else if(d.tool){if(drawerOpen&&S.tab===d.tool)closeDrawer();else openDrawer(d.tool);sfx('click')}
  else if(b.id==='drClose')closeDrawer();
  else if(d.ocol){const c=S.ocol||(S.ocol={});c[d.ocol]=!c[d.ocol];renderOrders();refresh()}
  else if(d.ojump){const c=S.ocol||(S.ocol={});c[d.ojump]=false;renderOrders();refresh();$('osec-'+d.ojump)?.scrollIntoView({block:'start',behavior:'smooth'})}
  else if(b.id==='ordToggle'){$('hudL').classList.toggle('min');if(isMob()&&drawerOpen&&!$('hudL').classList.contains('min'))closeDrawer()}
  else if(d.acc){const o=S.offers.find(o=>o.id===+d.acc);if(o)accept(o)}
  else if(d.rej){S.offers=S.offers.filter(o=>o.id!==+d.rej);ui()}
  else if(d.dlv)deliver(+d.dlv);
  else if(d.sell)sellAll(d.sell);
  else if(d.order){const[k,n]=d.order.split(':');orderRaw(k,+n)}
  else if(d.min){const[k,dv]=d.min.split(':');S.min[k]=Math.max(5,Math.min(40,(S.min[k]||10)+ +dv));renderPane()}
  else if(d.res)research(d.res);
  else if(d.tech)buyTech(d.tech);
  else if(d.spec)pickSpec(d.spec);
  else if(d.tier!==undefined)buyBelt(W(d.belt),+d.tier);
  else if(d.mel){S.sel=+d.mel;openDrawer('mel')}
  else if(d.pickw){S.sel=+d.pickw;ui()}
  else if(d.fix)fix(W(d.fix));
  else if('crate' in d)openCrate();
  else if(d.aslot){const[wid,i]=d.aslot.split(':').map(Number),w=W(wid);if(w&&w.belt){if(w.belt.acc[i]){equip(w,i,null);toast('Acessório guardado.')}else{S.pickSlot={w:wid,i};sfx('click');renderPane()}}}
  else if(d.aput){const P=S.pickSlot;const w=P&&W(P.w);S.pickSlot=null;if(w)equip(w,P.i,+d.aput)}
  else if(d.apick!==undefined){S.pickSlot=null;renderPane()}
  else if(d.ainst){const w=selW();if(w&&w.belt){const i=w.belt.acc.findIndex(x=>!x);if(i>=0){equip(w,i,+d.ainst);toast(`Instalado na esteira de ${w.name}.`)}}}
  else if(d.scrap)scrap(+d.scrap);
  else if(d.up)upgrade(d.up);
  else if(d.decor)buyDecor(d.decor);
  else if(d.train){const w=W(d.train),nx=w&&LV[w.lvl+1];if(nx&&S.money>=nx.cost){S.money-=nx.cost;w.lvl++;toast(`${w.name} agora é ${LVN[w.lvl]}: mais rápido e leva mais peças por vez!`);sfx('pop');ui()}}
  else if(d.fire&&b.dataset.arm!=='1'){/* primeiro toque só arma: evita demitir sem querer */
    const txt=b.textContent;b.dataset.arm='1';b.classList.add('danger');b.textContent='Confirmar?';sfx('click');
    setTimeout(()=>{if(b.isConnected&&b.dataset.arm==='1'){b.dataset.arm='';b.classList.remove('danger');b.textContent=txt}},3000)}
  else if(d.fire){const w=W(d.fire);if(w){if(w.machine)S.money+=MACH.cost/2;quitWorker(w);toast(`${w.name} saiu da oficina. Os acessórios foram guardados.`);ui()}}
  else if(b.id==='ovB2'){$('ov').classList.remove('show');openFranchise();S.speed=1;ui();openDrawer('build');save()}
  else if(d.cancel){const c=S.contracts.find(c=>c.id===+d.cancel);if(c){S.contracts=S.contracts.filter(x=>x!==c);toast(`Contrato com ${c.client} cancelado. Os pedidos já aceitos continuam.`);renderOrders()}}
  else if(d.raise){const[id,y]=d.raise.split(':');answerRaise(W(id),y==='1');ui()}
  else if(b.id==='ovB'){$('ov').classList.remove('show');if(S.over){newSlot=S.slot||1;newDiff=S.diff??1;startGame()}else{S.speed=1;ui()}}
});
document.addEventListener('change',e=>{
  const t=e.target;if(!S)return;
  if(t.dataset.task){const w=W(t.dataset.task);if(w){if(t.value==='auto'){w.auto=true;autoPlan()}else{w.auto=false;setTask(w,t.value)}S.sel=w.id;document.querySelectorAll('.card').forEach(c=>c.classList.toggle('sel',+c.dataset.w===w.id));refresh();sfx('click')}}
  if(t.dataset.slot){const[wid,i]=t.dataset.slot.split(':');equip(W(wid),+i,+t.value||null)}
  if(t.dataset.auto){S.auto[t.dataset.auto]=t.checked}
});
document.addEventListener('keydown',e=>{if($('menu').classList.contains('show'))return;if(e.key===' '&&!['SELECT','INPUT','BUTTON'].includes(e.target.tagName)){e.preventDefault();if(!S.over){S.speed=S.speed?0:1;header()}}});
function deskAt(x,y){return furnOf('desk').find(f=>{const Z=fSize('desk',fRot(f));return x>f.x-.1&&x<f.x+Z.w+.1&&y>f.y-.3&&y<f.y+Z.h+.1})}
function clickWorld(x,y){
  if(BUILD.on){buildClick(x,y);return}
  const d=deskAt(x,y);
  if(!d){const z=ZONES.findIndex(z=>x>=z.x0&&x<z.x1&&y>0&&y<UH);if(z>S.zone)toast(`Área bloqueada: expanda para ${ZONES[z].n} por ${fmt(ZONES[z].cost)}.`,1);return}
  const w=S.workers.find(w=>w.slot===d.id);
  if(w){S.sel=w.id;openDrawer('team');setTimeout(()=>document.querySelector(`.card[data-w="${w.id}"]`)?.scrollIntoView({block:'nearest',behavior:'smooth'}),60)}
  else hire(d.id);
}

/* ---------- tutorial ---------- */
/* cada passo aponta para onde clicar:
   to = seletores em ordem de preferência (usa o primeiro que estiver visível na tela)
   at = um ponto da oficina (no desenho), quando o alvo não é um botão */
const TUT=[
  {t:w=>`Este é ${w}. Ele trabalha no Automático: quando você aceita um pedido, ele busca a matéria-prima no estoque e monta as peças na mesa. Cada pessoa tem um traço de personalidade e uma barra de energia.`,ok:1,
    at:()=>{const w=S.workers[0];if(!w)return null;const h=headOf(w);return worldBox(h.x,h.y,h.z*.55,1.7,2.3)}},
  {t:()=>'A matéria-prima chega sozinha: quando o estoque fica abaixo do mínimo, o fornecedor manda uma van. Na aba Estoque você muda o mínimo de cada uma.',to:['[data-tool="est"]'],ok:1},
  {t:()=>'Clientes mandam pedidos. No painel da esquerda, em Novos pedidos, clique em Aceitar em um deles.',to:['[data-acc]','[data-ojump="new"]','#ordToggle'],orders:1,c:()=>S.active.length>0},
  {t:()=>'O pedido aceito sobe para Em produção e a equipe começa a montar. Quando a barra enche, ele é entregue sozinho e o dinheiro entra no caixa.',to:['#ordersBody .tk.act','[data-ojump="act"]','#ordToggle'],orders:1,c:()=>S.stats.del>0,skip:1},
  {t:()=>'Contrate mais alguém: compre outra bancada no Construir e clique nela (ou no botão Contratar).',
    to:()=>freeSlot()>=0?['#hire','[data-hireslot]']:['[data-place="desk"]','[data-tool="build"]'],c:()=>S.workers.length>=2},
  {t:()=>'Quem entra começa no Automático: monta sozinho o que os pedidos aceitos precisam, até as peças do meio. No card dá para fixar uma tarefa, se você preferir.',to:['.drawer.open .card:last-of-type select','[data-tool="team"]'],ok:1},
  {t:()=>'Cansados, eles vão tomar café na copa. Decoração e a Máquina de café ajudam.',ok:1,
    at:()=>{const f=furnOf('copa')[0];if(!f)return null;const c=fCenter(f);return worldBox(c.x,c.y,.5,1.9,1.9)}},
  {t:()=>'Na Pesquisa você libera peças melhores, esteiras e máquinas. Fique de olho em eventos e pedidos misteriosos… Bom jogo!',to:['[data-tool="pes"]'],ok:1,end:1}];

/* ---------- foco do tutorial: escurece a tela e aponta o alvo com uma seta ---------- */
function worldBox(x,y,z,w,h){
  const v=view(),[a,b]=P(x,y,z),c=cv.getBoundingClientRect(),s=v.s/DPR,cx=c.left+(a*v.s+v.ox)/DPR,cy=c.top+(b*v.s+v.oy)/DPR;
  return{left:cx-w*s/2,top:cy-h*s/2,width:w*s,height:h*s};
}
function onScreen(e){
  if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();
  if(r.width<2||r.height<2)return null;
  // parte visível: recorta pela tela e por cada painel com rolagem em volta do elemento
  let l=Math.max(0,r.left),t=Math.max(0,r.top),rr=Math.min(innerWidth,r.right),b=Math.min(innerHeight,r.bottom);
  for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const cs=getComputedStyle(p);
    if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){const q=p.getBoundingClientRect();l=Math.max(l,q.left);t=Math.max(t,q.top);rr=Math.min(rr,q.right);b=Math.min(b,q.bottom)}}
  return(rr-l)*(b-t)>=r.width*r.height*.6?r:null;
}
const TS={step:-1,scroll:false,pulsed:null,dkey:null};
const tutList=st=>(typeof st.to==='function'?st.to():st.to)||[];
function tutTarget(st){
  if(st.at){const r=st.at();return r?{r}:null}
  for(const sel of tutList(st))for(const e of document.querySelectorAll(sel)){const r=onScreen(e);if(r)return{e,r}}
  return null;
}
function tutSpot(){
  const dim=$('tutDim'),arr=$('tutArrow'),st=S&&TUT[S.tut];
  const off=!st||S.demo||S.tut<0||!inGame||$('coach').hidden||$('menu').classList.contains('show')||$('ov').classList.contains('show');
  if(off){dim.classList.remove('on');arr.classList.remove('on');if(TS.pulsed){TS.pulsed.classList.remove('pulse');TS.pulsed=null}TS.step=-1;return}
  if(TS.step!==S.tut){TS.step=S.tut;TS.scroll=true;
    // no celular a gaveta e os pedidos cobrem a oficina: recolhe os dois quando o alvo é algo desenhado nela;
    // e nos passos de pedidos, fecha a gaveta que cobriria o painel de pedidos
    if(st.at&&isMob()){if(drawerOpen)closeDrawer();$('hudL').classList.add('min')}
    if(st.orders&&isMob()&&drawerOpen)closeDrawer()}
  // alvo escondido na parte rolada do painel aberto: rola o painel até ele (uma vez por passo/aba)
  if(drawerOpen&&TS.dkey!==S.tut+S.tab){TS.dkey=S.tut+S.tab;for(const sel of tutList(st)){const e=document.querySelector(sel);if(!e)continue;if(e.closest('.drawer.open')&&!onScreen(e)){const pn=$('pane'),d=e.getBoundingClientRect().top-pn.getBoundingClientRect().top;pn.scrollTop+=d-pn.clientHeight/2+e.offsetHeight/2}break}}
  let tg=tutTarget(st);
  // botão fora da tela na barra rolável de baixo (celular): rola a barra até ele
  if(!tg){const tb=$('toolbar');for(const sel of tutList(st)){const e=tb.querySelector(sel);if(e){tb.scrollLeft+=e.getBoundingClientRect().left-tb.getBoundingClientRect().left-tb.clientWidth/2+e.offsetWidth/2;tg=tutTarget(st);break}}}
  if(tg&&tg.e&&TS.scroll){TS.scroll=false;tg.e.scrollIntoView({block:'nearest',inline:'nearest'});tg={e:tg.e,r:tg.e.getBoundingClientRect()}}
  // balão: no computador fica logo abaixo do relógio; no celular vai para o lado oposto ao alvo
  const co=$('coach').style;
  if(isMob()){const low=tg&&tg.r.top+tg.r.height/2>innerHeight/2;co.top=low?'70px':'auto';co.bottom=low?'auto':'178px'}
  else{co.top=Math.round(document.querySelector('.hud.tc').getBoundingClientRect().bottom+8)+'px';co.bottom='auto'}
  // se o balão ficou em cima do alvo, troca de lado (vai para baixo, ou para cima no celular)
  const hit=(a,b,p=0)=>a.left-p<b.right&&a.right+p>b.left&&a.top-p<b.bottom&&a.bottom+p>b.top;
  const tR=tg&&{left:tg.r.left,top:tg.r.top,right:tg.r.left+tg.r.width,bottom:tg.r.top+tg.r.height};
  if(tR&&hit($('coach').getBoundingClientRect(),tR,16)){
    if(isMob()&&co.bottom!=='auto'){co.top='70px';co.bottom='auto'}
    else{co.top='auto';co.bottom=(isMob()?178:isShort()?100:24)+'px'}}
  const pe=tg&&tg.e||null;if(TS.pulsed!==pe){if(TS.pulsed)TS.pulsed.classList.remove('pulse');if(pe)pe.classList.add('pulse');TS.pulsed=pe}
  const hole=(r,p,rad)=>{const x=Math.max(-p,r.left-p),y=Math.max(-p,r.top-p);return`<rect x="${x}" y="${y}" width="${Math.max(0,Math.min(innerWidth+p,r.right+p)-x)}" height="${Math.max(0,Math.min(innerHeight+p,r.bottom+p)-y)}" rx="${rad}" fill="#000"/>`};
  const R=tg&&{left:tg.r.left,top:tg.r.top,right:tg.r.left+tg.r.width,bottom:tg.r.top+tg.r.height};
  $('tutHoles').innerHTML=hole($('coach').getBoundingClientRect(),6,18)+(R?hole(R,8,14):'');
  const ring=$('tutRing');
  if(R){ring.setAttribute('x',R.left-8);ring.setAttribute('y',R.top-8);ring.setAttribute('width',R.right-R.left+16);ring.setAttribute('height',R.bottom-R.top+16);ring.style.display=''}else ring.style.display='none';
  dim.classList.add('on');
  if(!R){arr.classList.remove('on');return}
  // a seta fica do lado com mais espaço e aponta para o alvo
  const W=innerWidth,H=innerHeight,cx=(R.left+R.right)/2,cy=(R.top+R.bottom)/2,g=40;
  // escolhe o lado com mais espaço que não caia em cima do balão do tutorial
  const cr=$('coach').getBoundingClientRect();
  const opts=[['l',R.left,R.left-g,cy,0],['r',W-R.right,R.right+g,cy,180],['t',R.top,cx,R.top-g,90],['b',H-R.bottom,cx,R.bottom+g,-90]]
    .map(o=>{o[2]=Math.max(28,Math.min(W-28,o[2]));o[3]=Math.max(28,Math.min(H-28,o[3]));return o}).sort((a,b)=>b[1]-a[1]);
  const free=o=>!hit({left:o[2]-28,right:o[2]+28,top:o[3]-28,bottom:o[3]+28},cr,4);
  const[,,ax,ay,rot]=opts.find(free)||opts[0];
  arr.style.transform=`translate(${ax-28}px,${ay-28}px) rotate(${rot}deg)`;arr.classList.add('on');
}
function tutTick(){
  const box=$('coach');
  if(!S||S.demo||S.tut<0||!inGame||S.setup){box.hidden=true;return}
  const st=TUT[S.tut];if(!st){S.tut=-1;box.hidden=true;return}
  if(st.c&&st.c()){S.tut++;sfx('pop');return tutTick()}
  box.hidden=false;
  if(box.dataset.step!==String(S.tut)){box.dataset.step=S.tut;
    box.innerHTML=`<small>Tutorial · ${S.tut+1} de ${TUT.length}</small><p>${esc(st.t(S.workers[0]?S.workers[0].name:'seu funcionário'))}</p><div class="row">${st.ok?`<button class="btn sm main" data-tutok>${st.end?'Começar a jogar':'Entendi'}</button>`:''}${st.skip?'<button class="btn sm" data-tutok>Pular passo</button>':''}<button class="btn sm ghost" data-tutskip>Pular tutorial</button></div>`}
  if(st.orders&&$('hudL').classList.contains('min'))$('hudL').classList.remove('min');
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!S)return;
  if('tutok' in b.dataset){const st=TUT[S.tut];if(st&&st.end){S.tut=-1;CFG.tutDone=true;saveCfg()}else S.tut++;tutTick()}
  if('tutskip' in b.dataset){S.tut=-1;CFG.tutDone=true;saveCfg();tutTick()}
});

/* dica flutuante dos acessórios (fora da gaveta, para não ser cortada) */
{const tip=document.createElement('div');tip.id='acctip';document.body.appendChild(tip);
  const show=el=>{const t=el.querySelector('.tip');if(!t){tip.style.display='none';return}tip.innerHTML=t.innerHTML;tip.style.display='block';const r=el.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;
    let x=Math.max(8,Math.min(innerWidth-tw-8,r.left+r.width/2-tw/2)),y=r.top-th-8;if(y<8)y=r.bottom+8;tip.style.left=x+'px';tip.style.top=y+'px'};
  document.addEventListener('mouseover',e=>{const el=e.target.closest('.acct');if(el)show(el);else tip.style.display='none'});
  document.addEventListener('focusin',e=>{const el=e.target.closest('.acct');if(el)show(el)});
  document.addEventListener('click',()=>{tip.style.display='none'},true);}
