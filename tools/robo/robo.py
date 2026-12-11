#!/usr/bin/env python3
"""Robô de teste do Byte-Made Tycoon.

Abre o index.html num Chromium sem janela, monta a oficina e joga sozinho alguns dias em velocidade máxima,
do jeito de um jogador razoável (tools/robo/robo.js). No fim mostra como foi cada partida e reclama se:
  - a página deu erro de JavaScript;
  - a trava de segurança dos caminhões precisou empurrar alguém (sinal de engarrafamento);
  - a oficina passou 12 horas com todo mundo parado, ou 36 horas sem entregar nada, ou entregou bem menos que o normal
    (sinais de que o jogo travou);
  - o robô faliu no Fácil ou no Normal.

Uso:
  pip install playwright && python -m playwright install chromium
  python3 tools/robo/robo.py                 # partidas padrão (as mesmas do CI)
  python3 tools/robo/robo.py --dias 25       # partidas mais longas, bom para balancear
  python3 tools/robo/robo.py --partidas '[{"auto":true,"diff":2,"days":30}]'
"""
import argparse, asyncio, json, pathlib, sys

RAIZ = pathlib.Path(__file__).resolve().parents[2]
TESTE = RAIZ / '.robo.html'
GANCHO = ('if(!window.__G)window.__G={get S(){return S},RECIPES,ZONES,TECH,canPlace,newFurn,relayout,setupCheck,step,stepTrucks,countQ,'
          'setTask,deliver,accept,research,buyTech,hire,freeSlot,stockRoom,get choice(){return CHC},answerChoice,bid,campCost,startCamp,get stuck(){return TSTUCK}};')
MONTA = """()=>{const G=__G;for(const t of['shelf','copa','desk']){let ok=false;for(let y=0;y<=9&&!ok;y+=.5)for(let x=0;x<=18&&!ok;x+=.5)if(G.canPlace(t,x,y).ok){G.newFurn(t,x,y);ok=true}}
  G.relayout();G.setupCheck();return!G.S.setup}"""
PADRAO = [{'auto': True, 'diff': 1, 'days': 10}, {'auto': False, 'diff': 1, 'days': 10}, {'auto': True, 'diff': 2, 'days': 8}]
NOMES = ['Fácil', 'Normal', 'Difícil']


def din(v):
    return '$' + f'{v:,}'.replace(',', '.')


async def partida(navegador, pol, politica):
    pg = await navegador.new_page(viewport={'width': 1280, 'height': 800})
    erros = []
    pg.on('pageerror', lambda e: erros.append(str(e)))
    await pg.add_init_script("localStorage.setItem('bytemade-cfg',JSON.stringify({tutDone:true,tips:false,daycard:false,pace:0}))")
    await pg.goto(TESTE.as_uri())
    await pg.wait_for_timeout(800)
    await pg.click('#homePlay')
    await pg.wait_for_timeout(300)
    await pg.click('[data-new="1"]')
    await pg.click(f'[data-diff="{pol.get("diff", 1)}"]')
    await pg.click('#startBtn')
    await pg.wait_for_timeout(500)
    if not await pg.evaluate(MONTA):
        erros.append('não conseguiu montar a oficina')
    r = await pg.evaluate(politica, pol)
    await pg.close()
    return r, erros


async def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--partidas', help='lista JSON de partidas: {"auto":bool,"diff":0-2,"days":N}')
    ap.add_argument('--dias', type=int, help='troca o número de dias das partidas padrão')
    a = ap.parse_args()
    pols = json.loads(a.partidas) if a.partidas else [dict(p) for p in PADRAO]
    if a.dias:
        for p in pols:
            p['days'] = a.dias
    html = (RAIZ / 'index.html').read_text(encoding='utf-8')
    if html.count('function loop(t){') != 1:
        sys.exit('robo.py: não achei "function loop(t){" no index.html (o gancho do robô entra ali)')
    TESTE.write_text(html.replace('function loop(t){', 'function loop(t){' + GANCHO), encoding='utf-8')
    politica = (pathlib.Path(__file__).parent / 'robo.js').read_text(encoding='utf-8')
    problemas = []
    from playwright.async_api import async_playwright
    try:
        async with async_playwright() as p:
            nav = await p.chromium.launch()
            for pol in pols:
                r, erros = await partida(nav, pol, politica)
                nome = f"{NOMES[pol.get('diff', 1)]}, {'Automático' if pol.get('auto') else 'manual'}, {pol.get('days', 10)} dias"
                meta = f"bateu a meta no dia {r['wonDay']}" if r['wonDay'] else 'não bateu a meta'
                res = ', '.join(f'{k} no dia {d}' for k, d in r['ev']['res']) or 'nenhuma'
                areas = ', '.join(f'área {z} no dia {d}' for z, d in r['ev']['zone']) or 'nenhuma'
                print(f"[{nome}] caixa {din(r['money'])} · {r['del']} entregas · {r['late']} prazos perdidos · {r['defs']} peças devolvidas · "
                      f"reputação {r['rep']} · a rival roubou {r['rival']} pedidos · {meta}")
                print(f"    pesquisas: {res} · expansões: {areas} · decisões respondidas {r['ev']['ch']} · lances {r['ev']['bids']} · "
                      f"maior tempo sem entregar {r['ev']['stallMax']}h · maior tempo com todo mundo parado {r['ev']['frozenMax']}h · impostos pagos {din(r['tax'])}")
                for e in erros:
                    problemas.append(f'{nome}: erro na página: {e}')
                if r['stuck']:
                    problemas.append(f"{nome}: a trava dos caminhões empurrou alguém {r['stuck']} vezes (engarrafamento)")
                if r['ev']['stallMax'] >= 36:
                    problemas.append(f"{nome}: ficou {r['ev']['stallMax']} horas sem entregar nada (o jogo travou?)")
                if r['del'] < 2 * pol.get('days', 10):
                    problemas.append(f"{nome}: só {r['del']} entregas em {pol.get('days', 10)} dias (normal é de 6 a 9 por dia)")
                if r['ev']['frozenMax'] >= 12:
                    problemas.append(f"{nome}: a oficina ficou {r['ev']['frozenMax']} horas com todo mundo parado (o jogo travou?)")
                if r['over'] and not r['won'] and pol.get('diff', 1) < 2:
                    problemas.append(f'{nome}: o robô faliu')
            await nav.close()
    finally:
        TESTE.unlink(missing_ok=True)
    if problemas:
        print('\nPROBLEMAS:\n- ' + '\n- '.join(problemas))
        sys.exit(1)
    print('\nTudo certo.')


if __name__ == '__main__':
    asyncio.run(main())
