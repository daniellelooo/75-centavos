"""Iconos de los grupos de conceptos (tarjetas de "concepto nuevo" y álbum).

16x16 px cada uno, en el orden de GROUPS en src/game/concept-groups.ts.
Uso: python3 tools/art/concept_icons.py -> public/assets/concept_icons.png
"""

import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "assets")
PREV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "preview")

PAL = {
    "k": "#1c1830", "w": "#fffbe8", "c": "#f4ecd8", "C": "#c9b48c",
    "y": "#fed018", "Y": "#d39a10", "o": "#f08a3a", "O": "#b8562a",
    "r": "#e8344e", "R": "#9a2238", "g": "#79b894", "G": "#3f7a5c",
    "b": "#6aa8e0", "B": "#3d5a8a", "t": "#2fb3a8", "T": "#1e7a72",
    "p": "#9a6ac0", "P": "#5c3a80", "s": "#c4c4cc", "S": "#7a7a86",
    "n": "#a0683a", "N": "#6e4630",
}

ICONS = {
    # una caja con etiqueta: guardar un valor
    "variables": [
        "................",
        "....kkkkkkkk....",
        "....kyyyyyyk....",
        "....kkkkkkkk....",
        "...kkkkkkkkkk...",
        "..knnnnnnnnnnk..",
        "..knNNNNNNNNnk..",
        "..knnnnccnnnnk..",
        "..knnnckkcnnnk..",
        "..knnnnccnnnnk..",
        "..knnnnnnnnnnk..",
        "..knnnnnnnnnnk..",
        "..kNNNNNNNNNNk..",
        "...kkkkkkkkkk...",
        "................",
        "................",
    ],
    # comillas y letras
    "textos": [
        "................",
        ".kk.kk..........",
        ".kykyk..........",
        ".kykyk..........",
        "..k.k...........",
        "................",
        "....kkkk..kkkk..",
        "...kwwwwk.kwwk..",
        "...kwkkwk.kwk...",
        "...kwwwwk.kwk...",
        "...kwkkwk.kwk.k.",
        "...kwkkwk.kwwwk.",
        "...kkkkkk.kkkkk.",
        "..........kk.kk.",
        "..........kykyk.",
        "...........k.k..",
    ],
    # un camino que se divide en dos
    "decisiones": [
        "................",
        "..kk........kk..",
        ".kgk........krk.",
        "kgggk......krrrk",
        ".kgk........krk.",
        ".kgk........krk.",
        "..kgk......krk..",
        "...kgk....krk...",
        "....kgk..krk....",
        ".....kgkkrk.....",
        "......kwwk......",
        "......kwwk......",
        "......kwwk......",
        "......kwwk......",
        "......kwwk......",
        "......kkkk......",
    ],
    # flecha en círculo
    "bucles": [
        "................",
        ".....kkkkkk.....",
        "...kkttttttkk...",
        "..kttkkkkkkttk..",
        ".kttk......kttk.",
        ".ktk........ktk.",
        "kttk........kttk",
        "ktk..........ktk",
        "ktk..........ktk",
        "kttk.....k..kttk",
        ".ktk....ktk.ktk.",
        ".kttk..kttk.kk..",
        "..kttkkttttk....",
        "...kkttttttk....",
        ".....kkkkkk.....",
        "................",
    ],
    # una fila de casillas numeradas
    "arrays": [
        "................",
        "................",
        "................",
        "kkkkkkkkkkkkkkkk",
        "kbbbkbbbkbbbkbbk",
        "kbwbkbwbkbwbkbwk",
        "kbbbkbbbkbbbkbbk",
        "kBBBkBBBkBBBkBBk",
        "kkkkkkkkkkkkkkkk",
        "................",
        ".k...k...k...k..",
        "kwk.kwk.kwk.kwk.",
        ".k...k...k...k..",
        "................",
        "................",
        "................",
    ],
    # un engranaje: una máquina que recibe y devuelve
    "funciones": [
        "................",
        "......kkkk......",
        "..kk..kssk..kk..",
        ".kssk.kssk.kssk.",
        "..ksskkkkkkssk..",
        "...kssssssssk...",
        "kkkkssskksssskkk",
        "kssssskyykssssk.",
        "kssssskyyksssssk",
        "kkkksssskkssskkk",
        "...kssssssssk...",
        "..ksskkkkkkssk..",
        ".kssk.kssk.kssk.",
        "..kk..kssk..kk..",
        "......kkkk......",
        "................",
    ],
    # llaves de objeto
    "objetos": [
        "................",
        "....kkk..kkk....",
        "...kpppk.kpppk..",
        "...kpkk...kkpk..",
        "...kpk.....kpk..",
        "...kpk.....kpk..",
        "..kpk.......kpk.",
        ".kpk..kk.kk..kpk",
        "..kpk.kykyk.kpk.",
        "...kpk.k.k.kpk..",
        "...kpk.....kpk..",
        "...kpkk...kkpk..",
        "...kpppk.kpppk..",
        "....kkk...kkk...",
        "................",
        "................",
    ],
    # un embudo que filtra
    "metodos": [
        "................",
        "kkkkkkkkkkkkkkkk",
        "kogoroyogorogoyk",
        "kooooooooooooook",
        ".kOoooooooooooOk",
        "..kOooooooooOk..",
        "...kOooooooOk...",
        "....kOoooooOk...",
        ".....kOoooOk....",
        "......kookk.....",
        "......kook......",
        "......kook......",
        "......kkkk......",
        ".......kk.......",
        "......kgk.......",
        ".......k........",
    ],
    # una mochila que recuerda lo de afuera
    "closures": [
        "................",
        ".....kkkkkk.....",
        "....kk....kk....",
        "...kkkkkkkkkk...",
        "..kggggggggggk..",
        "..kgGGGGGGGGgk..",
        "..kgGkkkkkkGgk..",
        "..kgGkyyyykGgk..",
        "..kgGkkkkkkGgk..",
        "..kggggggggggk..",
        "..kgGggggggGgk..",
        "..kgGggggggGgk..",
        "..kggggggggggk..",
        "..kGGGGGGGGGGk..",
        "...kkkkkkkkkk...",
        "................",
    ],
    # un plano: el molde de los objetos
    "clases": [
        "................",
        ".kkkkkkkkkkkkkk.",
        ".kbbbbbbbbbbbbk.",
        ".kbwwwwwbbbbbbk.",
        ".kbwbbbwbbwwwbk.",
        ".kbwbbbwbbbbbbk.",
        ".kbwwwwwbbwwbbk.",
        ".kbbbbbbbbbbbbk.",
        ".kbwwbwwbwwbwwk.",
        ".kbbbbbbbbbbbbk.",
        ".kbwwwwwwwwwbbk.",
        ".kbwbbbbbbbwbbk.",
        ".kbwwwwwwwwwbbk.",
        ".kBBBBBBBBBBBBk.",
        ".kkkkkkkkkkkkkk.",
        "................",
    ],
    # reloj de arena: esperar
    "async": [
        "................",
        "...kkkkkkkkkk...",
        "...kNNNNNNNNk...",
        "....kcccccck....",
        "....kcyyyyck....",
        ".....kcyyck.....",
        "......kyyk......",
        ".......kk.......",
        "......kcck......",
        ".....kccyck.....",
        "....kccyyyck....",
        "....kcyyyyyk....",
        "...kNNNNNNNNk...",
        "...kkkkkkkkkk...",
        "................",
        "................",
    ],
    # escudo que atrapa el error
    "errores": [
        "................",
        "..kkkkkkkkkkkk..",
        "..krrrrrrrrrrk..",
        "..krRrrrrrrRrk..",
        "..krrrrwwrrrrk..",
        "..krrrrwwrrrrk..",
        "..krrrrwwrrrrk..",
        "..krrrrwwrrrrk..",
        "...krrrrrrrrk...",
        "...krrrwwrrrk...",
        "....krrrrrrk....",
        ".....kRrrRk.....",
        "......kRRk......",
        ".......kk.......",
        "................",
        "................",
    ],
    # calendario
    "fechas": [
        "................",
        "...kk......kk...",
        ".kkkskkkkkkskkk.",
        ".krrkrrrrrrkrrk.",
        ".krrrrrrrrrrrrk.",
        ".kkkkkkkkkkkkkk.",
        ".kwwwwwwwwwwwwk.",
        ".kwkwwkwwkwwkwk.",
        ".kwwwwwwwwwwwwk.",
        ".kwkwwkwwkwrkwk.",
        ".kwwwwwwwwrrrwk.",
        ".kwkwwkwwkwrkwk.",
        ".kwwwwwwwwwwwwk.",
        ".kCCCCCCCCCCCCk.",
        ".kkkkkkkkkkkkkk.",
        "................",
    ],
    # ventana de navegador con lupa
    "pagina": [
        "................",
        "kkkkkkkkkkkkkk..",
        "krkykgkssssssk..",
        "kkkkkkkkkkkkkk..",
        "kwwwwwwwwwwwwk..",
        "kwbbbbbwwwwwwk..",
        "kwwwwwwwwwwwwk..",
        "kwsssswkkkkwwk..",
        "kwwwwwkbbbbkwk..",
        "kwssswkbwbbbkk..",
        "kwwwwwkbbbbbk...",
        "kkkkkkkkbbbbk...",
        "........kkkkkk..",
        "............kkk.",
        ".............kkk",
        "..............k.",
    ],
    # puntero haciendo clic
    "eventos": [
        "................",
        "..y...k.........",
        "...y..kk........",
        "......kwk.......",
        "y.....kwwk......",
        ".y....kwwwk.....",
        "......kwwwwk....",
        "......kwwwwwk...",
        "......kwwwwwwk..",
        "......kwwwkkkk..",
        "......kwkkwk....",
        "......kk.kwk....",
        ".........kwwk...",
        "..........kwk...",
        "..........kk....",
        "................",
    ],
    # bloque con un más: crear elementos
    "crear": [
        "................",
        ".kkkkkkk........",
        ".kbbbbbk........",
        ".kbwwwbk........",
        ".kbbbbbk........",
        ".kkkkkkk........",
        "................",
        ".kkkkkkk..kkk...",
        ".kgggggk..kyk...",
        ".kgwwwgk.kkykk..",
        ".kgggggk.kyyyk..",
        ".kkkkkkk.kkykk..",
        "...........kyk...",
        "...........kkk..",
        "................",
        "................",
    ],
    # tabla con lupa
    "consultas": [
        "................",
        "kkkkkkkkkkkk....",
        "kyyyyyyyyyyk....",
        "kkkkkkkkkkkk....",
        "kwwwkwwwwwwk....",
        "kkkkkkkkkkkk....",
        "kwwwkwkkkkwk....",
        "kkkkkkkbbbbkk...",
        "kwwwkwkbwbbbk...",
        "kkkkkkkbbbbbk...",
        "kwwwkwkbbbbbk...",
        "kkkkkkkkkbbkkk..",
        "........kkkkkkk.",
        "............kkkk",
        ".............kkk",
        "................",
    ],
    # sumatoria
    "agregados": [
        "................",
        "..kkkkkkkkkkkk..",
        "..kttttttttttk..",
        "..kkktkkkkkkkk..",
        "....kttk........",
        ".....kttk.......",
        "......kttk......",
        ".......kttk.....",
        "......kttk......",
        ".....kttk.......",
        "....kttk........",
        "..kkktkkkkkkkk..",
        "..kttttttttttk..",
        "..kkkkkkkkkkkk..",
        "................",
        "................",
    ],
    # dos tablas unidas
    "join": [
        "................",
        "kkkkkkk.........",
        "kpppppk.........",
        "kkkkkkk.........",
        "kwwwwwk.........",
        "kwwwwwkkkk......",
        "kwwwwwkyyk......",
        "kkkkkkkkyk......",
        "........ykkkkkkk",
        "........kkgggggk",
        ".........kkkkkkk",
        ".........kwwwwwk",
        ".........kwwwwwk",
        ".........kwwwwwk",
        ".........kkkkkkk",
        "................",
    ],
    # llave: romper una clave
    "algoritmos": [
        "................",
        "...kkkkk........",
        "..kyyyyyk.......",
        ".kyykkkyyk......",
        ".kyk...kyk......",
        ".kyk...kyk......",
        ".kyykkkyyk......",
        "..kyyyyyykk.....",
        "...kkkkkyyykk...",
        "........kkyyykk.",
        "..........kkyyyk",
        "..........kykkyk",
        ".........kykkyyk",
        ".........kk.kkk.",
        "................",
        "................",
    ],
}

ORDER = [
    "variables", "textos", "decisiones", "bucles", "arrays", "funciones", "objetos", "metodos",
    "closures", "clases", "async", "errores", "fechas", "pagina", "eventos", "crear",
    "consultas", "agregados", "join", "algoritmos",
]


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def build():
    sheet = Image.new("RGBA", (16 * len(ORDER), 16), (0, 0, 0, 0))
    for i, key in enumerate(ORDER):
        rows = ICONS[key]
        assert len(rows) == 16, key
        for y, row in enumerate(rows):
            row = row.ljust(16, ".")[:16]
            for x, c in enumerate(row):
                if c != ".":
                    sheet.putpixel((i * 16 + x, y), rgb(PAL[c]))
    sheet.save(os.path.join(OUT, "concept_icons.png"))
    prev = Image.new("RGBA", sheet.size, (43, 58, 99, 255))
    prev.alpha_composite(sheet)
    prev.resize((prev.width * 6, prev.height * 6), Image.NEAREST).save(os.path.join(PREV, "concept_icons.png"))


if __name__ == "__main__":
    build()
