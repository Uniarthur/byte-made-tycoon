#!/usr/bin/env python3
"""Monta o jogo a partir da pasta src/.

Uso:
  python3 build.py            gera index.html e models.js
  python3 build.py --single   também gera dist/Byte-Made-Tycoon.html (arquivo único para mandar aos amigos)
  python3 build.py --check    só confere se index.html e models.js estão atualizados (útil antes do commit)

Não edite index.html nem models.js na mão: eles são gerados por este script.
"""
import base64
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"

# A ordem importa: todos os arquivos formam um único bloco de código.
# core.js abre o bloco com "{" e menu.js fecha com "}".
JS_FILES = ["core.js", "layout.js", "ui.js", "people.js", "gl.js", "draw.js", "trucks.js", "build.js", "menu.js"]

# Modelos 3D embutidos em models.js (nome do arquivo em models/, sem .glb).
MODELS = ["delivery_van", "truck", "sedan", "suv", "taxi", "van",
          "tree_pine", "tree_oak", "tree_pine_tall"]


def build_index() -> str:
    template = (SRC / "template.html").read_text(encoding="utf-8")
    css = (SRC / "styles.css").read_text(encoding="utf-8")
    js = "".join((SRC / "js" / name).read_text(encoding="utf-8") for name in JS_FILES)
    for marker, content in (("/*STYLES*/", css), ("/*SCRIPT*/", js)):
        if template.count(marker) != 1:
            sys.exit(f"Erro: o marcador {marker} precisa aparecer uma vez em src/template.html")
    return template.replace("\n/*STYLES*/\n", "\n" + css).replace("/*SCRIPT*/\n", js)


def build_models() -> str:
    out = ["/* Modelos 3D CC0: Kenney (kenney.nl) e Quaternius (quaternius.com). Embutidos em base64. */",
           "window.BM_MODELS={"]
    for name in MODELS:
        data = (ROOT / "models" / f"{name}.glb").read_bytes()
        out.append(f'"{name}":"{base64.b64encode(data).decode()}",')
    out.append("};")
    return "\n".join(out) + "\n"


def main() -> None:
    index, models = build_index(), build_models()
    if "--check" in sys.argv:
        stale = [n for n, txt in (("index.html", index), ("models.js", models))
                 if not (ROOT / n).exists() or (ROOT / n).read_text(encoding="utf-8") != txt]
        if stale:
            sys.exit("Desatualizado: " + ", ".join(stale) + ". Rode: python3 build.py")
        print("Tudo atualizado.")
        return
    (ROOT / "index.html").write_text(index, encoding="utf-8")
    (ROOT / "models.js").write_text(models, encoding="utf-8")
    print("Gerado: index.html, models.js")
    if "--single" in sys.argv:
        cut = index.index("<script>\n{")
        single = index[:cut] + "<script>\n" + models + "</script>\n" + index[cut:]
        (ROOT / "dist").mkdir(exist_ok=True)
        (ROOT / "dist" / "Byte-Made-Tycoon.html").write_text(single, encoding="utf-8")
        print("Gerado: dist/Byte-Made-Tycoon.html")


if __name__ == "__main__":
    main()
