# Byte-Made Tycoon

Um tycoon aconchegante de fábrica de hardware: comece numa garagem com um funcionário montando wafers e cresça até um império de placas de vídeo e PCs gamer.

## Como jogar

Abra o `index.html` num navegador, ou acesse a versão publicada pelo GitHub Pages.

- Dê uma tarefa para cada funcionário no card dele (barra da direita → Equipe).
- Aceite pedidos no painel da esquerda e clique em **Entregar** quando o estoque tiver a quantidade.
- Pesquise peças melhores, instale esteiras e acessórios, contrate máquinas e decore a oficina.
- Fique de olho nos eventos, na suspeita da polícia e nos pedidos misteriosos de contrabando.
- Salários, aluguel e luz vencem toda meia-noite. A meta é chegar a $50.000.

Atalhos: espaço pausa, Esc abre o menu, arraste para mover a câmera e use a rodinha para zoom.

Os saves ficam no próprio navegador de cada jogador.

## Para quem quer ajudar a desenvolver

O código fica na pasta `src/`, e o `index.html` é montado com `python3 build.py`. Leia o [CONTRIBUTING.md](CONTRIBUTING.md) para ver onde fica cada coisa e como mandar suas mudanças por branch e Pull Request.

Para gerar o arquivo único que dá para mandar aos amigos: `python3 build.py --single` (sai em `dist/Byte-Made-Tycoon.html`).

## Créditos

- Feito em parceria com Claude (código e arte)
- Funcionários 3D low poly feitos sob medida para o jogo.
- Modelos 3D de veículos e árvores: [Kenney](https://kenney.nl) e [Quaternius](https://quaternius.com), domínio público (CC0). Detalhes em `models/NOTICE.txt`.
- Motor 3D: [three.js](https://threejs.org) (licença MIT), carregado por CDN.
