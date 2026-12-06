"""Piezas en pixel art de los momentos: el sello de goma, su tinta y la ficha de papel.

Uso: python3 tools/art/moments_art.py
  -> public/assets/stamp_tool.png   sello de goma (2 cuadros: en el aire y apretando)
  -> public/assets/stamp_ink.png    tinta del sello: fila 0 "A LA PRIMERA", fila 1 "COMPLETADO"
  -> public/assets/ficha.png        ficha de papel donde cae el sello
"""

import os

from PIL import Image

from portraits import INK, rgb, shift

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "assets")
PREV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "preview")

# Letras de 5x7 dibujadas a mano: solo las que hacen falta.
FONT = {
    "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    "C": ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
    "D": ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
    "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    "I": ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
    "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
    "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
    "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    " ": ["000", "000", "000", "000", "000", "000", "000"],
}


def hash01(x, y, k=0):
    h = (x * 374761393 + y * 668265263 + k * 1442695040) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFFFFFF) / 4294967296


def put(im, x, y, c, a=255):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), rgb(c) + (a,))


def ink_row(text, w, h, seed, red="#c8283c", dark="#9a1e30"):
    """Tinta de sello: doble marco y letras, con huecos donde la goma no cargó tinta."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pts = []
    for x in range(w):
        pts += [(x, 0), (x, h - 1), (x, 2), (x, h - 3)]
    for y in range(h):
        pts += [(0, y), (w - 1, y), (2, y), (w - 3, y)]
    tw = sum(len(FONT[ch][0]) + 2 for ch in text) - 2
    x0, y0 = (w - tw) // 2, (h - 7) // 2
    for ch in text:
        g = FONT[ch]
        for gy, row in enumerate(g):
            for gx, v in enumerate(row):
                if v == "1":               # letra gruesa, como la goma de un sello
                    pts.append((x0 + gx, y0 + gy))
                    pts.append((x0 + gx + 1, y0 + gy))
        x0 += len(g[0]) + 2
    for (x, y) in set(pts):
        r = hash01(x, y, seed)
        if r < 0.1:
            continue                      # sin tinta
        put(im, x, y, dark if r > 0.85 else red, 235 if r > 0.5 else 205)
    # alguna salpicadura fuera del marco
    for k in range(6):
        x = int(hash01(k, 1, seed) * w)
        y = int(hash01(k, 2, seed) * h)
        if im.getpixel((x, y))[3] == 0:
            put(im, x, y, red, 120)
    return im


def stamp_tool():
    """Sello de escritorio con goma roja del ancho de la tinta.
    Cuadro 0: en el aire. Cuadro 1: apretando (el mango baja dos píxeles)."""
    W, H = 104, 34
    sheet = Image.new("RGBA", (W * 2, H), (0, 0, 0, 0))
    cx = W // 2
    for f in range(2):
        im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sq = 2 if f else 0
        wood, wood_hi, wood_sh = "#a8703e", "#cc9058", "#6e4426"
        knob = [5, 7, 8, 9, 9, 9, 8, 7, 5]
        for i, half in enumerate(knob):
            y = 1 + i + sq
            for x in range(cx - half, cx + half):
                c = wood_hi if x < cx - 3 and i < 4 else wood_sh if x > cx + half - 4 else wood
                put(im, x, y, c)
        for y in range(10 + sq, 20):
            for x in range(cx - 4, cx + 4):
                put(im, x, y, wood_hi if x == cx - 4 else wood_sh if x >= cx + 2 else wood)
        for y in range(20, 29):
            for x in range(2, W - 2):
                c = wood_hi if y == 20 else wood_sh if x >= W - 5 or y >= 27 else wood
                if y in (23, 24) and x % 9 == 0:
                    c = wood_sh          # veta de la madera
                put(im, x, y, c)
        for y in (29, 30):
            for x in range(3, W - 3):
                put(im, x, y, "#c8283c" if y == 29 else "#8e1e2c")
        out = im.copy()
        for y in range(H):
            for x in range(W):
                if im.getpixel((x, y))[3]:
                    continue
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and im.getpixel((nx, ny))[3]:
                        put(out, x, y, INK)
                        break
        sheet.alpha_composite(out, (f * W, 0))
    return sheet


def ficha():
    """Ficha de cartulina con renglones, margen rojo, clip y la esquina doblada."""
    W, H = 136, 76
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    paper, paper_sh = "#f4ecd8", "#d8ccb0"
    for y in range(3, H - 1):
        for x in range(1, W - 2):
            if x > W - 12 and y > H - 12 and (x - (W - 12)) + (y - (H - 12)) > 10:
                continue                       # esquina doblada
            c = paper
            if x >= W - 4 or y >= H - 3:
                c = paper_sh
            elif hash01(x, y, 7) < 0.04:
                c = shift(paper, -0.04)
            put(im, x, y, c)
    for y in range(18, H - 4, 8):
        for x in range(4, W - 5):
            if im.getpixel((x, y))[3]:
                put(im, x, y, "#b8cce0")
    for y in range(4, H - 3):
        put(im, 14, y, "#e8a0a0")
    # doblez
    for a in range(11):
        for b in range(11):
            if a + b > 10:                 # lo que falta de la esquina se ve doblado encima
                c = "#bfb090" if a + b == 11 else "#e2d6b8"
                put(im, W - 12 + 10 - b, H - 12 + 10 - a, c)
    # clip
    for y in range(0, 14):
        for x in (8, 12):
            put(im, x, y, "#8a8c98")
    for x in range(8, 13):
        put(im, x, 0, "#8a8c98")
        put(im, x, 13, "#8a8c98")
    for y in range(3, 11):
        put(im, 10, y, "#b8bac6")
    # contorno
    out = im.copy()
    for y in range(H):
        for x in range(W):
            if im.getpixel((x, y))[3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and im.getpixel((nx, ny))[3]:
                    put(out, x, y, INK)
                    break
    return out


def build():
    os.makedirs(PREV, exist_ok=True)
    # la de COMPLETADO va sobre el panel oscuro: tinta más viva
    rows = [("A LA PRIMERA", 3, "#c8283c", "#9a1e30"), ("COMPLETADO", 5, "#f04a5e", "#c8283c")]
    iw, ih = 98, 17
    inks = Image.new("RGBA", (iw, ih * len(rows)), (0, 0, 0, 0))
    for i, (t, seed, red, dark) in enumerate(rows):
        inks.alpha_composite(ink_row(t, iw, ih, seed, red, dark), (0, i * ih))
    parts = {"stamp_ink": inks, "stamp_tool": stamp_tool(), "ficha": ficha()}
    for name, im in parts.items():
        im.save(os.path.join(OUT, name + ".png"))
        bg = Image.new("RGBA", im.size, (43, 58, 99, 255))
        bg.alpha_composite(im)
        bg.resize((im.width * 6, im.height * 6), Image.NEAREST).save(os.path.join(PREV, name + ".png"))
        print(name, im.size)


if __name__ == "__main__":
    build()
