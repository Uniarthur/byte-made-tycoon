# Como contribuir com o Byte-Made Tycoon

Valeu por ajudar! Este guia explica onde fica cada coisa e como mandar suas mudanças sem atrapalhar ninguém.

## Regra de ouro

**Edite só os arquivos dentro de `src/`.** O `index.html` e o `models.js` da raiz são gerados pelo `build.py`. Se você editar eles na mão, sua mudança some na próxima montagem.

## Como testar no seu computador

Você só precisa do Python 3 (já vem no Mac e no Linux; no Windows, baixe em python.org).

```bash
python3 build.py          # monta index.html e models.js a partir de src/
```

Depois abra o `index.html` no navegador (Chrome ou Edge). Precisa de internet para carregar a biblioteca de 3D.

Para gerar o arquivo único que dá para mandar pelo WhatsApp/Discord:

```bash
python3 build.py --single   # cria dist/Byte-Made-Tycoon.html
```

Para conferir se você esqueceu de rodar o build antes do commit:

```bash
python3 build.py --check
```

## Onde fica cada coisa

| Arquivo | O que tem lá |
|---|---|
| `src/template.html` | Estrutura da página: painéis, barra de ferramentas, menus e telas. |
| `src/styles.css` | Todo o visual da interface (cores, botões, painéis, celular). |
| `src/js/core.js` | **Regras do jogo.** Preços, receitas, traços dos funcionários, esteiras, acessórios, eventos, conquistas, áreas da oficina, pedidos, como os funcionários trabalham e as contas da meia-noite. |
| `src/js/biz.js` | **Negócio:** livro-caixa do dia e tela de Finanças, aluguel e impostos, defeitos e devoluções, decisões com duas saídas (`CHOICES`), lances nas licitações, promoção da rival, campanha de marketing, clima do dia, jeito de cada cidade (`CITYMOD`) e as estrelas da meta (`STAR_DAYS`). |
| `src/js/layout.js` | Móveis (`FURN`), grade do piso, caminhos dos funcionários (A*), traçado das esteiras e a checagem de onde um móvel cabe. |
| `src/js/ui.js` | Painéis e botões: pedidos, equipe, estoque, melhorias, pesquisa e o tutorial. |
| `src/js/people.js` | Funcionários 3D low poly: corpo, uniforme ByteMade, cabelos e as poses animadas (andar, correr, sentar, digitar, bater palmas, carregar caixa). |
| `src/js/gl.js` | Motor 3D (three.js) e modelos de caminhão, carros e árvores. |
| `src/js/draw.js` | Desenho da oficina em perspectiva: piso, paredes, mesas, estante, esteiras, câmera e zoom. |
| `src/js/trucks.js` | Veículos que encostam na doca: a van do fornecedor e o carro de cada loja que vem buscar o pedido. As pinturas ficam em `LIVERY`. |
| `src/js/build.js` | Modo Construir: catálogo, fantasma verde/vermelho, girar (R), mover e vender móveis, e o kit grátis do começo do jogo. |
| `src/js/art.js` | Figuras dos painéis: cada peça e móvel desenhado uma vez numa tela escondida e guardado como imagem (`ITEM_ART` para as peças). |
| `src/js/anim.js` | Animações: pôr do sol e luzes acendendo, carros que freiam, móveis caindo no lugar, obra da área nova e o clima na tela (chuva, nuvens, poças e guarda-chuvas). |
| `src/js/menu.js` | Som e música (que muda com a hora do dia e abafa na chuva), saves, tela inicial, configurações e a linha que inicia o jogo. |
| `models/` | Modelos 3D originais (`.glb`) e a licença deles. |

Os arquivos de `src/js/` são colados em sequência dentro de um único bloco de código (`core.js` abre com `{` e `menu.js` fecha com `}`). Por isso, uma função de um arquivo enxerga as dos outros.

### Mudanças comuns

- **Balancear o jogo** (preços, salários, tempos, metas): constantes no topo de `src/js/core.js`, como `ITEMS`, `RECIPES`, `LV`, `BELTS`, `GLOBAL`, `DECOR`, `EVENTS` e `GOAL`.
- **Novo produto:** adicione em `ITEMS` e `RECIPES` (`core.js`), desenhe o ícone pequeno na função `icon()` (`draw.js`) e a figura do painel em `ITEM_ART` (`art.js`).
- **Nova decisão:** adicione uma função em `CHOICES` (`biz.js`) que devolve o card (título, texto e as duas saídas) ou `null` quando não faz sentido agora, e o nome dela na lista do sorteio em `choiceHour()`.
- **Novo evento aleatório:** adicione em `EVENTS` e trate o efeito onde ele é usado (procure por `hasEv(`).
- **Nova conquista:** adicione em `ACH` e a condição na função `checkAch()` (`core.js`).
- **Novo corte de cabelo:** adicione o nome em `HAIR_M` ou `HAIR_F` e monte os blocos dele na função `hair()` (`people.js`).
- **Mudar o uniforme:** cores `UNI`, `UNI_D` e `NAVY` no começo de `buildPeople()` (`people.js`).
- **Novo móvel:** adicione em `FURN` (`layout.js`), em `FURN_ORDER` (`build.js`) e crie a função de desenho dele em `draw.js` (veja `drawSofa`).
- **Pintura de uma loja nova:** adicione o nome em `CLIENTS` (`core.js`) e a pintura em `LIVERY` (`trucks.js`): modelo, cor da lataria, cor da cabine e o adesivo.
- **Contratos, rival e filiais:** final de `core.js` (`midnightExtras`, `rivalHour`, `openFranchise`, `CITIES`) e `biz.js` (lances, promoção, `CITYMOD`).
- **Balancear contas e dificuldade:** `RENT`, `taxOf()` e `DEFECT` (`biz.js`) e o que cada dificuldade muda em `DIFFS` (`menu.js`). Depois rode o robô (abaixo) com `--dias 25` para ver em que dia ele bate a meta.
- **Textos da interface:** a maioria está em `ui.js` e `template.html`.

## Fluxo de trabalho (branches e Pull Requests)

1. Atualize sua cópia: `git checkout main && git pull`.
2. Crie uma branch com um nome que diga o que você vai fazer: `git checkout -b som-de-caixa`.
3. Faça as mudanças em `src/`, rode `python3 build.py` e teste no navegador.
4. Faça o commit **junto com** o `index.html` e o `models.js` gerados:
   ```bash
   git add -A
   git commit -m "Adiciona som ao abrir caixa"
   git push -u origin som-de-caixa
   ```
5. No GitHub, abra um **Pull Request** para a `main` e explique o que mudou (um print ajuda muito).
6. Alguém revisa e faz o merge. Ninguém faz push direto na `main`.

### Deu conflito no `index.html` ou no `models.js`?

Rode este comando uma vez no seu clone (vale para sempre nesse clone):

```bash
git config merge.ours.driver true
```

A partir daí, quando você juntar branches (`git merge` ou `git pull`), o git não marca mais conflito nesses dois arquivos: ele mantém a sua versão. Depois de juntar, resolva os conflitos que sobrarem em `src/`, rode `python3 build.py` e faça o commit dos arquivos gerados. Se esquecer de rodar o build, o check do PR avisa.

Sem esse comando (ou no botão de resolver conflitos do site do GitHub), os conflitos nesses dois arquivos continuam aparecendo. Não tente resolver na mão: aceite qualquer um dos lados, resolva `src/`, rode `python3 build.py` e faça o commit.

## Licenças

Os modelos 3D são de [Kenney](https://kenney.nl) e [Quaternius](https://quaternius.com), em domínio público (CC0); veja `models/NOTICE.txt`. O three.js é carregado de uma CDN e usa a licença MIT.

## Checagem automática

Todo PR roda `.github/workflows/check.yml`, com duas partes:

1. **Checar build:** confere se o `index.html` e o `models.js` foram gerados pelo `build.py` e se o JavaScript não tem erro de sintaxe. Se der vermelho, rode `python3 build.py`, faça commit dos arquivos gerados e envie de novo.
2. **Robô joga alguns dias:** o robô de `tools/robo/` abre o jogo num navegador sem janela e joga sozinho três partidas curtas (Normal no Automático, Normal no manual e Difícil). Fica vermelho se a página der erro, se a oficina passar 12 horas com todo mundo parado ou 36 horas sem entregar nada, se entregar bem menos que o normal, se os caminhões engarrafarem ou se o robô falir no Fácil ou no Normal.

Para rodar o robô na sua máquina:

```bash
pip install playwright
python -m playwright install chromium
python3 tools/robo/robo.py              # as mesmas partidas do CI
python3 tools/robo/robo.py --dias 25    # partidas longas, para ver em que dia bate a meta
```
