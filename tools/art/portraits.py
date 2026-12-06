"""Retratos grandes de los diálogos: busto de 48x56 px por personaje.

Cada personaje se describe con unos pocos rasgos (piel, pelo, peinado, gafas, barba,
ropa) y el dibujo se arma por capas: pelo de atrás, ropa, cuello, cabeza, cara, pelo
de delante y accesorios. La luz viene de arriba a la izquierda.

Por personaje: 6 expresiones x 4 cuadros (base, boca a medias, boca abierta, parpadeo).

Uso: python3 tools/art/portraits.py
  -> public/assets/portraits_hd.png  (fila = personaje en el orden de CHAR,
                                       columna = expresión * 4 + cuadro)
  -> tools/art/preview/portraits_hd.png
"""

import colorsys
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "assets")
PREV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "preview")

W, H = 48, 56
CX = 24
INK = "#1c1830"
MOODS = ["normal", "alegre", "sorpresa", "serio", "preocupado", "risa"]
FRAMES = ["base", "hablaA", "hablaB", "parpadeo"]

ORDER = [
    "sam", "ruth", "kessler", "margarita", "gus", "rochy",
    "lena", "kraus", "wes", "nora", "fenton", "pat",
    "iris", "penrose", "hale", "camilo", "beatriz", "wilson",
]


# ------------------------------------------------------------------ color

def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def hexc(c):
    return "#%02x%02x%02x" % tuple(max(0, min(255, int(round(v)))) for v in c)


def shift(h, dl=0.0, ds=0.0, dh=0.0):
    r, g, b = (v / 255 for v in rgb(h))
    hh, l, s = colorsys.rgb_to_hls(r, g, b)
    hh = (hh + dh) % 1.0
    l = max(0, min(1, l + dl))
    s = max(0, min(1, s + ds))
    return hexc(tuple(v * 255 for v in colorsys.hls_to_rgb(hh, l, s)))


def ramp(base):
    """Luz, base, sombra y sombra profunda. Las sombras tiran hacia el morado."""
    return {
        "hi": shift(base, 0.10, -0.02),
        "base": base,
        "sh": shift(base, -0.12, 0.02, -0.025),
        "deep": shift(base, -0.24, 0.0, -0.05),
    }


# ------------------------------------------------------------------ personajes

# Rasgos de cada personaje (coinciden con su muñeco del mundo).
# hair: estilo de peinado. cloth: tipo de ropa. Los colores son la base de cada rampa.
CAST = {
    "sam": dict(skin="#f6d0a8", hair="bowl", hc="#3e3a66", eyes="#5c402c", glasses="round", gc="#1c1830",
                cloth="vest", c1="#8a6446", c2="#f4ecd8", tie="#8e2a2a", brow="#2e2a4c"),
    "ruth": dict(skin="#f8d8bc", hair="braids", hc="#d8562e", eyes="#3a6a5a", glasses="round", gc="#e0a020",
                 cloth="pinafore", c1="#2f7a74", c2="#f4ecd8", female=True, freckles=True, tiec="#fed018"),
    "kessler": dict(skin="#f0c2a2", hair="bald", hc="#c8c8d0", eyes="#4a5a7a", mustache="#a6a6b0",
                    cloth="shirt", c1="#f4f4ec", tie="#c83a3a", jaw="square", age=True),
    "margarita": dict(skin="#f6d0a8", hair="long", hc="#d6d6de", eyes="#6a4a8a", cloth="cardigan",
                      c1="#8a5cb0", c2="#f4ecd8", female=True, age=True, earrings="#fed018"),
    "gus": dict(skin="#e6b088", hair="short", hc="#a39886", eyes="#4a5a3a", beard="#a39886",
                cloth="flannel", c1="#b8392f", c2="#3a2430", jaw="square", age=True),
    "rochy": dict(skin="#f2c79a", hair="messy", hc="#6b4a30", eyes="#4a3020", glasses="square", gc="#3e3a5c",
                  cloth="tee", c1="#4f7a46", logo="#fed018", chubby=True, stubble=True),
    "lena": dict(skin="#f6d0a8", hair="twintails", hc="#5a3a24", eyes="#3a5a4a", tiec="#2f9a8e",
                 cloth="sailor", c1="#b8392f", c2="#f4f0e8", female=True),
    "kraus": dict(skin="#f6d0a8", hair="slick", hc="#d8b878", eyes="#2a2a3a", glasses="sun", gc="#1c1830",
                  cloth="suit", c1="#2a2a36", c2="#f4ecd8", tie="#2b4fa0", jaw="square", goatee="#b89858"),
    "wes": dict(skin="#f6d0a8", hair="swept", hc="#2fb3a8", eyes="#3a2a5a", cloth="shirt", c1="#6a3d9a",
                buttons="#fed018"),
    "nora": dict(skin="#f6d0a8", hair="straight", hc="#b0643a", eyes="#5a3a1e", cloth="dress", c1="#c9962e",
                 c2="#f4ecd8", female=True, earrings="#f4ecd8"),
    "fenton": dict(skin="#f6d0a8", hair="bald", hc="#c4c4cc", eyes="#3a4a6a", mustache="#c4c4cc",
                   cloth="tweed", c1="#7a5a40", c2="#e8e0d0", tie="#45454f", age=True, glasses="half", gc="#8a6446"),
    "pat": dict(skin="#fbe0c4", hair="straight", hc="#2e2a3a", eyes="#2a2a3a", cloth="dress", c1="#6a7a3a",
                c2="#d35600", female=True, lips="#b4504a"),
    "iris": dict(skin="#f6d0a8", hair="bun", hc="#5a3a24", eyes="#3a5a3a", tiec="#2f5a3c",
                 cloth="uniform", c1="#b4a078", c2="#8a7a54", female=True),
    "penrose": dict(skin="#f6d0a8", hair="messy", hc="#b8a07a", eyes="#4a5a7a", cloth="vest", c1="#5a6a3a",
                    c2="#e8e0d0", tie="#6e4c2c"),
    "hale": dict(skin="#f0c2a2", hair="crew", hc="#6a6a76", eyes="#2a3a5a", cloth="navy", c1="#34447a",
                 c2="#f4ecd8", jaw="square", age=True, brow="#4a4a56"),
    "camilo": dict(skin="#d9a273", hair="messy", hc="#231c26", eyes="#2a1c14", cloth="sweater", c1="#7a2a3a",
                   c2="#f4ecd8"),
    "beatriz": dict(skin="#f6d0a8", hair="volume", hc="#5a3a2c", eyes="#4a2e1e", cloth="blazer", c1="#7a2a3a",
                    c2="#f4ecd8", female=True, lips="#a8323e", earrings="#fed018", age=True),
    "wilson": dict(skin="#c98e64", hair="temples", hc="#2e2830", eyes="#2a1c14", glasses="square", gc="#6e4c2c",
                   mustache="#2e2830", cloth="shortsleeve", c1="#bcd8ec", tie="#8e2a2a", jaw="square", age=True),
}


# ------------------------------------------------------------------ lienzo

class Pic:
    def __init__(self):
        self.im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def px(self, x, y, c):
        if 0 <= x < W and 0 <= y < H and c:
            self.im.putpixel((int(x), int(y)), rgb(c) + (255,))

    def get(self, x, y):
        if 0 <= x < W and 0 <= y < H:
            return self.im.getpixel((x, y))
        return (0, 0, 0, 0)

    def rect(self, x0, y0, x1, y1, c):
        self.d.rectangle([x0, y0, x1, y1], fill=rgb(c) + (255,))

    def ell(self, x0, y0, x1, y1, c):
        self.d.ellipse([x0, y0, x1, y1], fill=rgb(c) + (255,))

    def poly(self, pts, c):
        self.d.polygon(pts, fill=rgb(c) + (255,))

    def line(self, pts, c, w=1):
        self.d.line(pts, fill=rgb(c) + (255,), width=w)


def mask_of(draw):
    """Dibuja una forma en una máscara aparte y devuelve el conjunto de píxeles."""
    m = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(m)
    draw(d)
    return {(x, y) for y in range(H) for x in range(W) if m.getpixel((x, y))}


def fill_shaded(p, pts, r, light_left=True, rim=2, top_hi=True):
    """Rellena un conjunto de píxeles con su rampa: borde derecho en sombra, luz arriba a la izquierda."""
    for (x, y) in pts:
        c = r["base"]
        right_edge = all((x + k, y) in pts for k in range(1, rim + 1))
        if not right_edge:
            c = r["sh"]
        if (x + 1, y) not in pts:
            c = r["deep"]
        elif light_left and (x - 1, y) not in pts and (x, y - 1) in pts:
            c = r["hi"]
        if top_hi and (x, y - 1) not in pts and (x - 1, y) in pts and (x + 1, y) in pts:
            c = r["hi"]
        p.px(x, y, c)


# ------------------------------------------------------------------ cabeza

def head_mask(ch):
    chubby = ch.get("chubby")
    sq = ch.get("jaw") == "square"
    x0, x1 = (10, 38) if chubby else (12, 36)

    def draw(d):
        d.ellipse([x0, 8, x1, 36 if not chubby else 37], fill=255)
        if sq:
            d.rectangle([x0 + 1, 22, x1 - 1, 32], fill=255)
            d.rectangle([x0 + 3, 33, x1 - 3, 36], fill=255)
        if chubby:
            d.ellipse([x0 + 1, 22, x1 - 1, 40], fill=255)

    return mask_of(draw)


def draw_head(p, ch, skin):
    m = head_mask(ch)
    fill_shaded(p, m, skin, rim=3)
    # orejas (las tapa el pelo largo)
    for side in (() if ch["hair"] in ("curly", "long", "straight", "bob", "volume") else (-1, 1)):
        ex = CX + side * (13 if not ch.get("chubby") else 15)
        for dy in range(4):
            for dx in range(2):
                x = ex + side * dx
                p.px(x, 23 + dy, skin["sh"] if side > 0 or dx == 1 else skin["base"])
        p.px(ex + side, 24, skin["deep"])
    # sombra bajo la barbilla y del cuello
    bottom = max(y for _, y in m)
    for x in range(CX - 4, CX + 5):
        p.px(x, bottom + 1, skin["deep"])
    # papada
    if ch.get("chubby"):
        p.line([(CX - 6, 36), (CX + 6, 36)], skin["sh"])
        p.line([(CX - 4, 37), (CX + 4, 37)], skin["base"])
    if ch.get("stubble"):
        for (x, y) in m:
            if y >= 32 and (x * 5 + y * 11) % 13 == 0 and abs(x - CX) < 10:
                p.px(x, y, skin["sh"])
    if ch.get("age"):
        # arrugas suaves junto a los ojos y en la frente
        p.px(13, 25, skin["sh"]); p.px(35, 25, skin["sh"])
        p.line([(19, 15), (22, 15)], skin["sh"]); p.line([(26, 15), (29, 15)], skin["sh"])
    # mejilla iluminada y nariz
    p.px(15, 29, skin["hi"]); p.px(16, 29, skin["hi"])
    p.px(CX + 1, 26, skin["sh"]); p.px(CX + 1, 27, skin["sh"]); p.px(CX, 28, skin["sh"])
    p.px(CX + 1, 28, skin["deep"]); p.px(CX - 1, 27, skin["hi"])
    return m


# ------------------------------------------------------------------ cara

EYE_L, EYE_R, EYE_Y = 18, 30, 23


def eye(p, cx, mood, frame, ch, skin, side):
    iris = ramp(ch["eyes"])
    closed = frame == "parpadeo" or mood == "risa"
    if closed:
        if mood in ("risa", "alegre") or mood == "risa":
            # arco feliz ^
            p.px(cx - 2, EYE_Y + 1, INK); p.px(cx - 1, EYE_Y, INK); p.px(cx, EYE_Y, INK)
            p.px(cx + 1, EYE_Y, INK); p.px(cx + 2, EYE_Y + 1, INK)
        else:
            p.line([(cx - 2, EYE_Y + 1), (cx + 2, EYE_Y + 1)], INK)
            p.px(cx - 2 * side, EYE_Y + 2, skin["sh"])
        return
    tall = 4 if mood == "sorpresa" else 3
    top = EYE_Y - (1 if mood == "sorpresa" else 0)
    # blanco del ojo
    p.rect(cx - 2, top, cx + 2, top + tall - 1, "#fffbe8")
    # iris y pupila
    look = 0
    if mood == "preocupado":
        look = -1
    ix = cx - 1 + look
    p.rect(ix, top, ix + 1, top + tall - 1, iris["base"])
    p.px(ix, top + tall - 1, iris["hi"])
    if mood == "sorpresa":
        p.px(ix + 1, top + 1, INK); p.px(ix, top + 1, iris["sh"])
    else:
        p.px(ix + 1, top + 1, INK); p.px(ix, top + 1, INK)
    p.px(ix, top, "#ffffff") if mood != "serio" else None
    # párpado de arriba (línea de tinta) y pestañas
    p.line([(cx - 3, top - 1), (cx + 2, top - 1)], INK)
    if ch.get("female"):
        p.px(cx - 3 if side < 0 else cx + 3, top - 1, INK)
        p.px(cx - 3 if side < 0 else cx + 3, top - 2, INK)
    if mood == "serio":
        # párpado medio cerrado
        p.line([(cx - 2, top), (cx + 2, top)], skin["deep"])
    if mood == "alegre":
        # mejilla que empuja el ojo hacia arriba
        p.line([(cx - 2, top + tall - 1), (cx + 2, top + tall - 1)], skin["base"])
        p.px(cx - 2, top + tall - 2, skin["base"]); p.px(cx + 2, top + tall - 2, skin["base"])
    # sombra bajo el ojo
    p.px(cx - 2, top + tall, skin["sh"]) if mood != "alegre" else None


def brows(p, mood, ch):
    c = ch.get("brow") or ramp(ch["hc"])["deep"]
    if ch["hair"] in ("bald",) or ch.get("age") and ch["hc"] in ("#c8c8d0", "#c4c4cc", "#d6d6de", "#a39886"):
        c = ramp(ch["hc"])["sh"]
    by = 19 if mood != "sorpresa" else 17
    for cx, side in ((EYE_L, -1), (EYE_R, 1)):
        inner = cx - 2 * side * -1  # hacia el centro
        outer = cx + 3 * side
        inner = cx - 3 * side
        if mood in ("serio",):
            iy, oy = by + 2, by
        elif mood == "preocupado":
            iy, oy = by - 1, by + 1
        elif mood in ("alegre", "risa"):
            iy, oy = by, by
            p.px(cx, by - 1, c)
        else:
            iy, oy = by + (1 if mood != "sorpresa" else 0), by
        p.line([(inner, iy), (outer, oy)], c)
        p.line([(inner, iy + 1), (cx, (iy + oy) // 2 + 1)], c)


def mouth(p, mood, frame, ch, skin):
    my = 31 if not ch.get("chubby") else 32
    lip = ch.get("lips") or "#b4504a"
    dark, teeth, tongue = "#4a1c2a", "#fffbe8", "#d86a6a"
    open_ = {"base": 0, "hablaA": 1, "hablaB": 2, "parpadeo": 0}[frame]
    if mood == "risa":
        open_ = 2 + (1 if frame == "hablaB" else 0) - (1 if frame == "hablaA" else 0)
    if mood == "sorpresa" and open_ == 0:
        open_ = 2
    w = {"normal": 3, "alegre": 4, "sorpresa": 2, "serio": 3, "preocupado": 2, "risa": 5}[mood]
    if open_ == 0:
        if mood in ("normal",):
            p.line([(CX - w + 1, my), (CX + w - 1, my)], INK)
            p.px(CX - w, my - 1, INK); p.px(CX + w, my - 1, INK)
            p.px(CX, my + 1, skin["sh"])
        elif mood == "alegre":
            p.line([(CX - w, my - 1), (CX + w, my - 1)], INK)
            p.line([(CX - w + 1, my), (CX + w - 1, my)], teeth)
            p.line([(CX - w + 2, my + 1), (CX + w - 2, my + 1)], INK)
            p.px(CX - w - 1, my - 2, INK); p.px(CX + w + 1, my - 2, INK)
        elif mood == "serio":
            p.line([(CX - w, my), (CX + w, my)], INK)
            p.px(CX, my + 1, skin["sh"])
        elif mood == "preocupado":
            p.px(CX - 2, my + 1, INK); p.px(CX - 1, my, INK); p.px(CX, my, INK); p.px(CX + 1, my + 1, INK); p.px(CX + 2, my, INK)
        if ch.get("lips"):
            p.line([(CX - w + 1, my + 1), (CX + w - 1, my + 1)], lip)
        return
    hgt = open_ + (1 if mood in ("alegre", "risa", "sorpresa") else 0)
    if mood == "sorpresa":
        p.ell(CX - w, my - 1, CX + w, my - 1 + hgt + 1, INK)
        p.rect(CX - w + 1, my, CX + w - 1, my + hgt - 1, dark)
        return
    p.rect(CX - w, my - 1, CX + w, my + hgt, INK)
    p.rect(CX - w + 1, my, CX + w - 1, my + hgt - 1, dark)
    if mood in ("alegre", "risa", "normal"):
        p.line([(CX - w + 1, my), (CX + w - 1, my)], teeth)
    if hgt >= 2:
        p.line([(CX - w + 2, my + hgt - 1), (CX + w - 2, my + hgt - 1)], tongue)
    if mood in ("alegre", "risa"):
        p.px(CX - w - 1, my - 2, INK); p.px(CX + w + 1, my - 2, INK)


def blush(p, mood, ch):
    if mood in ("alegre", "risa") or ch.get("freckles"):
        for x0 in (13, 31):
            for dx in range(3):
                if mood in ("alegre", "risa"):
                    p.px(x0 + dx + (1 if x0 == 13 else 0), 28, "#f2a09a")
            if ch.get("freckles"):
                p.px(x0 + 1, 27, "#c9805a"); p.px(x0 + 3, 28, "#c9805a")


def sweat(p, mood):
    if mood == "preocupado":
        p.px(36, 14, "#bfe6ff"); p.px(36, 15, "#bfe6ff"); p.px(35, 16, "#bfe6ff"); p.px(36, 16, "#7ab8e0"); p.px(37, 16, "#bfe6ff")
        p.px(36, 17, "#7ab8e0")


def glasses(p, ch):
    g = ch.get("glasses")
    if not g:
        return
    c = ch["gc"]
    if g == "sun":
        for cx in (EYE_L, EYE_R):
            p.rect(cx - 4, EYE_Y - 2, cx + 3, EYE_Y + 2, INK)
            p.px(cx - 3, EYE_Y - 1, "#5a5a7a"); p.px(cx - 2, EYE_Y - 1, "#5a5a7a")
        p.line([(EYE_L + 3, EYE_Y - 1), (EYE_R - 4, EYE_Y - 1)], INK)
        p.line([(12, EYE_Y - 1), (EYE_L - 4, EYE_Y - 1)], INK); p.line([(EYE_R + 3, EYE_Y - 1), (36, EYE_Y - 1)], INK)
        return
    lens = "#cfeeff"
    for cx in (EYE_L, EYE_R):
        if g == "round":
            pts = mask_of(lambda d: d.ellipse([cx - 4, EYE_Y - 3, cx + 3, EYE_Y + 3], outline=255))
        elif g == "half":
            pts = mask_of(lambda d: d.rectangle([cx - 4, EYE_Y, cx + 3, EYE_Y + 3], outline=255))
        else:
            pts = mask_of(lambda d: d.rectangle([cx - 4, EYE_Y - 3, cx + 3, EYE_Y + 3], outline=255))
        for (x, y) in pts:
            p.px(x, y, c)
        # brillo del cristal
        p.px(cx + 2, EYE_Y - 2 if g != "half" else EYE_Y + 1, lens)
        p.px(cx + 1, EYE_Y - 2 if g != "half" else EYE_Y + 1, lens) if g != "half" else None
    by = EYE_Y - 1 if g != "half" else EYE_Y + 1
    p.line([(EYE_L + 4, by), (EYE_R - 5, by)], c)
    p.line([(12, by), (EYE_L - 5, by)], c); p.line([(EYE_R + 4, by), (36, by)], c)


def facial_hair(p, ch, mood, frame):
    if ch.get("mustache"):
        r = ramp(ch["mustache"])
        my = 29
        for x in range(CX - 5, CX + 6):
            p.px(x, my, r["base"]); p.px(x, my + 1, r["sh"] if abs(x - CX) > 2 else r["base"])
        p.px(CX - 6, my + 1, r["sh"]); p.px(CX + 6, my + 1, r["deep"])
        p.px(CX - 2, my, r["hi"]); p.px(CX - 3, my, r["hi"])
    if ch.get("goatee"):
        # barba candado: bigote unido a la barbilla alrededor de la boca
        r = ramp(ch["goatee"])
        for x in range(CX - 4, CX + 5):
            p.px(x, 29, r["base"])
        for y in range(29, 36):
            p.px(CX - 5, y, r["base"]); p.px(CX + 5, y, r["sh"])
        for y in range(33, 37):
            for x in range(CX - 4 + (y - 33) // 2, CX + 5 - (y - 33) // 2):
                p.px(x, y, r["sh"] if y == 36 or x > CX + 2 else r["base"])
        p.px(CX - 2, 29, r["hi"]); p.px(CX - 3, 29, r["hi"])
    if ch.get("beard"):
        r = ramp(ch["beard"])
        def draw(d):
            d.ellipse([12, 20, 36, 41], fill=255)
        m = mask_of(draw)
        open_ = {"base": 0, "hablaA": 1, "hablaB": 2, "parpadeo": 0}[frame]
        for (x, y) in m:
            if y >= 24 and abs(x - CX) <= 12:
                if 29 <= y <= 32 + open_ and abs(x - CX) <= 4:
                    continue  # la boca queda a la vista
                # patillas por los lados; en el centro la barba empieza en el bigote,
                # con el borde de arriba irregular para que no parezca un tapabocas
                if y < 29 and abs(x - CX) < 10 - (29 - y) // 2:
                    continue
                if y == 29 and abs(x - CX) > 5 and x % 2:
                    continue
                c = r["sh"] if (x * 5 + y * 11) % 7 == 0 else r["base"]
                if x > CX + 7:
                    c = r["sh"]
                if y > 38 or x > CX + 10:
                    c = r["deep"]
                p.px(x, y, c)
        # bigote encima de la boca
        for x in range(CX - 5, CX + 6):
            p.px(x, 29, r["base"]); p.px(x, 30, r["hi"] if x < CX - 1 else r["base"])


# ------------------------------------------------------------------ pelo

def hair_layers(ch):
    """Devuelve (máscara de atrás, máscara de delante) según el peinado."""
    st = ch["hair"]
    chubby = ch.get("chubby")
    x0, x1 = (10, 38) if chubby else (12, 36)

    def back(d):
        if st == "long":
            d.ellipse([7, 4, 41, 30], fill=255)
            d.rectangle([8, 16, 40, 44], fill=255)
        elif st == "curly":
            for cx, cy, r in [(12, 14, 7), (36, 14, 7), (10, 24, 6), (38, 24, 6), (11, 33, 5), (37, 33, 5), (24, 11, 9)]:
                d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        elif st == "straight":
            d.ellipse([9, 5, 39, 30], fill=255)
            d.rectangle([9, 16, 39, 44], fill=255)
        elif st == "bob":
            d.ellipse([8, 5, 40, 32], fill=255)
            d.rectangle([8, 18, 40, 35], fill=255)
        elif st == "volume":
            d.ellipse([5, 2, 43, 36], fill=255)
        elif st == "ponytail":
            d.ellipse([33, 10, 43, 22], fill=255)
            d.ellipse([35, 18, 44, 36], fill=255)
        elif st == "bun":
            d.ellipse([18, 1, 30, 11], fill=255)
        elif st == "twintails":
            d.ellipse([4, 11, 13, 40], fill=255)
            d.ellipse([35, 11, 44, 40], fill=255)

    def front(d):
        if st == "messy":
            d.ellipse([x0 - 1, 4, x1 + 1, 19], fill=255)
            d.rectangle([x0 - 1, 12, x0 + 1, 23], fill=255)
            d.rectangle([x1 - 1, 12, x1 + 1, 23], fill=255)
            # mechones que caen sobre la frente
            for x, y in [(16, 15), (20, 16), (25, 15), (29, 16), (33, 15), (13, 19), (35, 19)]:
                d.polygon([(x - 2, 13), (x + 2, 13), (x, y + 1)], fill=255)
            for x, y in [(14, 3), (22, 1), (30, 2), (36, 6)]:
                d.polygon([(x - 2, 8), (x + 3, 8), (x, y)], fill=255)
        elif st == "curly":
            for cx, cy, r in [(15, 10, 6), (24, 8, 7), (33, 10, 6), (12, 17, 4), (36, 17, 4), (20, 13, 4), (28, 13, 4)]:
                d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
        elif st == "bald":
            d.rectangle([x0, 18, x0 + 2, 27], fill=255)
            d.rectangle([x1 - 2, 18, x1, 27], fill=255)
            d.ellipse([x0 - 1, 17, x0 + 3, 24], fill=255)
            d.ellipse([x1 - 3, 17, x1 + 1, 24], fill=255)
        elif st == "short":
            d.ellipse([x0 - 1, 5, x1 + 1, 17], fill=255)
            d.rectangle([x0 - 1, 11, x0 + 1, 24], fill=255)
            d.rectangle([x1 - 1, 11, x1 + 1, 24], fill=255)
        elif st == "long":
            d.ellipse([x0 - 2, 4, x1 + 2, 17], fill=255)
            d.polygon([(x0 - 2, 11), (x0 + 5, 11), (x0, 30), (x0 - 2, 30)], fill=255)
            d.polygon([(x1 + 2, 11), (x1 - 5, 11), (x1, 30), (x1 + 2, 30)], fill=255)
        elif st == "ponytail":
            d.ellipse([x0 - 1, 5, x1 + 1, 21], fill=255)
            d.polygon([(x0 - 1, 13), (x0 + 5, 13), (x0 + 1, 26), (x0 - 1, 26)], fill=255)
            d.polygon([(x1 + 1, 13), (x1 - 4, 13), (x1, 22)], fill=255)
        elif st == "slick":
            d.ellipse([x0 - 1, 4, x1 + 1, 19], fill=255)
            d.rectangle([x0 - 1, 12, x0 + 1, 22], fill=255)
            d.rectangle([x1 - 1, 12, x1 + 1, 22], fill=255)
        elif st == "spiky":
            d.ellipse([x0 - 1, 6, x1 + 1, 20], fill=255)
            for x, y in [(12, 4), (18, 2), (25, 1), (32, 2), (38, 5), (40, 11)]:
                d.polygon([(x - 4, 12), (x + 4, 12), (x, y)], fill=255)
            for x in (16, 22, 28):
                d.polygon([(x - 3, 14), (x + 3, 14), (x + 1, 19)], fill=255)
        elif st == "bob":
            d.ellipse([x0 - 2, 4, x1 + 2, 20], fill=255)
            d.rectangle([x0 + 2, 10, x1 - 2, 17], fill=255)
            d.rectangle([x0 - 3, 12, x0 + 2, 33], fill=255)
            d.rectangle([x1 - 2, 12, x1 + 3, 33], fill=255)
        elif st == "straight":
            d.ellipse([x0 - 2, 4, x1 + 2, 18], fill=255)
            d.rectangle([x0 + 1, 10, x1 - 1, 18], fill=255)
            d.rectangle([x0 - 3, 12, x0 + 2, 44], fill=255)
            d.rectangle([x1 - 2, 12, x1 + 3, 44], fill=255)
        elif st == "bun":
            d.ellipse([x0 - 1, 5, x1 + 1, 20], fill=255)
            d.polygon([(x0 - 1, 13), (x0 + 4, 13), (x0 + 1, 24), (x0 - 1, 24)], fill=255)
            d.polygon([(x1 + 1, 13), (x1 - 4, 13), (x1 - 1, 24), (x1 + 1, 24)], fill=255)
        elif st == "crew":
            d.ellipse([x0, 6, x1, 18], fill=255)
            d.rectangle([x0, 12, x0 + 1, 22], fill=255)
            d.rectangle([x1 - 1, 12, x1, 22], fill=255)
        elif st == "volume":
            d.ellipse([x0 - 4, 2, x1 + 4, 19], fill=255)
            d.polygon([(x0 - 4, 10), (x0 + 6, 12), (x0 + 1, 32), (x0 - 4, 32)], fill=255)
            d.polygon([(x1 + 4, 10), (x1 - 6, 12), (x1 - 1, 32), (x1 + 4, 32)], fill=255)
        elif st == "bowl":
            # casco redondo con flequillo recto hasta las cejas (como el muñeco)
            d.ellipse([x0 - 2, 5, x1 + 2, 22], fill=255)
            d.rectangle([x0 - 1, 12, x1 + 1, 17], fill=255)
            for x in range(x0, x1, 4):
                d.polygon([(x, 17), (x + 3, 17), (x + 1, 19)], fill=255)
            d.rectangle([x0 - 2, 12, x0 + 1, 27], fill=255)
            d.rectangle([x1 - 1, 12, x1 + 2, 27], fill=255)
        elif st == "braids":
            # raya al medio y dos trenzas que caen por delante de los hombros
            d.ellipse([x0 - 1, 4, x1 + 1, 18], fill=255)
            d.polygon([(x0 - 1, 11), (x0 + 4, 11), (x0 + 1, 27), (x0 - 1, 27)], fill=255)
            d.polygon([(x1 + 1, 11), (x1 - 4, 11), (x1 - 1, 27), (x1 + 1, 27)], fill=255)
            for cx in (x0 - 1, x1 + 1):
                for cy in range(27, 47, 4):
                    d.ellipse([cx - 3, cy - 2, cx + 3, cy + 2], fill=255)
        elif st == "twintails":
            d.ellipse([x0 - 1, 4, x1 + 1, 20], fill=255)
            d.rectangle([x0 + 1, 10, x1 - 1, 16], fill=255)
            for x in range(x0 + 1, x1 - 1, 3):
                d.polygon([(x, 16), (x + 2, 16), (x + 1, 18)], fill=255)
            d.rectangle([x0 - 1, 12, x0 + 1, 26], fill=255)
            d.rectangle([x1 - 1, 12, x1 + 1, 26], fill=255)
        elif st == "swept":
            # mechón grande barrido hacia arriba, como el muñeco
            d.ellipse([x0 - 1, 6, x1 + 1, 20], fill=255)
            # puntas que suben y se curvan hacia la izquierda
            for bx, tip in [(x0 + 2, (x0 - 3, 3)), (x0 + 9, (x0 + 2, 0)), (x0 + 16, (x0 + 10, 0)), (x1 - 2, (x1 - 1, 2)), (x1, (x1 + 4, 8))]:
                d.polygon([(bx - 5, 11), (bx + 5, 11), tip], fill=255)
            d.polygon([(x0, 12), (x1, 12), (x1 - 4, 15), (x0 + 3, 19)], fill=255)
            d.rectangle([x0 - 1, 12, x0 + 1, 23], fill=255)
            d.rectangle([x1 - 1, 12, x1 + 1, 23], fill=255)
        elif st == "temples":
            d.ellipse([x0 - 1, 5, x1 + 1, 19], fill=255)
            d.rectangle([x0 - 1, 12, x0 + 2, 24], fill=255)
            d.rectangle([x1 - 2, 12, x1 + 1, 24], fill=255)

    return mask_of(back), mask_of(front)


def paint_hair(p, pts, ch, face=None):
    r = ramp(ch["hc"])
    st = ch["hair"]
    for (x, y) in pts:
        c = r["base"]
        if (x + 1, y) not in pts or (x + 2, y) not in pts:
            c = r["sh"]
        if (x, y + 1) not in pts:
            c = r["deep"]
        # mechones: líneas oscuras en diagonal
        if st in ("long", "straight", "volume", "bob") and y > 13 and (x + (1 if y % 6 < 3 else 0)) % 5 == 0 and (x, y - 1) in pts:
            c = r["sh"]
        if st in ("messy", "ponytail", "bun") and (x, y + 1) in pts and (x, y + 2) not in pts:
            c = r["sh"]
        if st == "curly" and (x * 3 + y * 2) % 9 in (0, 1):
            c = r["sh"]
        if st == "spiky" and (x, y + 2) not in pts:
            c = r["sh"]
        if st == "bowl" and y >= 12 and x % 4 == 1 and (x, y - 1) in pts and (x, y + 1) in pts:
            c = r["sh"]
        if st == "braids" and (x == CX and y < 13 or y > 27 and (y + (x % 2)) % 4 == 0):
            c = r["deep"] if y < 13 else r["sh"]
        if st == "twintails" and (x < 15 or x > 33) and (x + y) % 5 == 0:
            c = r["sh"]
        if st == "swept" and (x + y) % 6 == 0 and y < 12:
            c = r["sh"]
        # brillo: banda arriba a la izquierda
        if c == r["base"] and (x, y - 2) not in pts and (x, y - 1) in pts and x < CX + 4:
            c = r["hi"]
        if c == r["base"] and 8 <= y <= 9 and 16 <= x <= 21:
            c = r["hi"]
        if st == "slick" and y % 3 == 0 and 8 <= y <= 14:
            c = r["hi"] if x < CX else r["base"]
        if st == "temples" and 13 <= y <= 24 and (x < 15 or x > 33):
            c = "#a4a4b0" if (x + 1, y) in pts and (x - 1, y) in pts else "#7a7a86"
        p.px(x, y, c)
    if face is not None:
        # sombra del pelo sobre la frente
        skin = ramp(ch["skin"])
        for (x, y) in face:
            if (x, y - 1) in pts and (x, y) not in pts:
                p.px(x, y, skin["sh"])


def hair_accessory(p, ch):
    if ch.get("tiec"):
        r = ramp(ch["tiec"])
        if ch["hair"] == "ponytail":
            p.rect(35, 13, 38, 17, r["base"]); p.px(38, 13, r["sh"]); p.px(35, 13, r["hi"])
        elif ch["hair"] == "bun":
            p.rect(17, 9, 31, 10, r["base"]); p.line([(17, 10), (31, 10)], r["sh"])
        elif ch["hair"] == "twintails":
            for x0 in (11, 34):
                p.rect(x0, 12, x0 + 3, 15, r["base"]); p.px(x0, 12, r["hi"]); p.px(x0 + 3, 15, r["sh"])
        elif ch["hair"] == "braids":
            for cx in (11, 37):
                p.rect(cx - 2, 45, cx + 2, 46, r["base"]); p.line([(cx - 2, 46), (cx + 2, 46)], r["sh"])
    if ch.get("earrings") and ch["hair"] not in ("straight", "volume", "bob", "long"):
        p.px(11, 28, ch["earrings"]); p.px(37, 28, ch["earrings"])
    elif ch.get("earrings"):
        p.px(12, 29, ch["earrings"]); p.px(36, 29, ch["earrings"])


# ------------------------------------------------------------------ ropa

def torso_mask(ch):
    wide = 2 if ch.get("chubby") else 0

    def draw(d):
        d.ellipse([2 - wide, 40, 46 + wide, 70], fill=255)
        d.rectangle([4 - wide, 48, 44 + wide, 56], fill=255)

    return mask_of(draw)


def draw_body(p, ch, skin):
    m = torso_mask(ch)
    r1 = ramp(ch["c1"])
    c2 = ramp(ch.get("c2", "#f4ecd8"))
    cloth = ch["cloth"]
    fill_shaded(p, m, r1, rim=4)
    # cuello
    neck_w = 6 if not ch.get("chubby") else 8
    p.rect(CX - neck_w // 2 - 1, 34, CX + neck_w // 2, 42, skin["base"])
    p.rect(CX + neck_w // 2 - 1, 34, CX + neck_w // 2, 42, skin["sh"])
    p.line([(CX - neck_w // 2 - 1, 36), (CX + neck_w // 2, 36)], skin["sh"])
    # escote en V con la camisa / piel
    def vneck(inner, depth=8, w=5):
        for y in range(41, 41 + depth):
            half = max(0, w - (y - 41) * w // depth)
            for x in range(CX - half, CX + half + 1):
                p.px(x, y, inner)

    if cloth in ("shirt", "suit", "vest", "tweed", "shortsleeve", "blazer", "sweater", "cardigan", "navy"):
        shirt = ramp(ch["c1"] if cloth in ("shirt", "shortsleeve") else ch.get("c2", "#f4ecd8"))
        if cloth in ("suit", "vest", "tweed", "blazer", "cardigan", "navy"):
            # solapas o chaleco abierto: camisa en V
            vneck(shirt["base"], depth=12, w=6)
            for y in range(41, 53):
                half = max(0, 6 - (y - 41) * 6 // 12)
                p.px(CX - half - 1, y, r1["deep"]); p.px(CX + half + 1, y, r1["deep"])
        if cloth == "sweater":
            vneck(shirt["base"], depth=6, w=4)
            # cuello redondo del suéter
            for x in range(CX - 7, CX + 8):
                p.px(x, 41, r1["sh"])
        # cuello de camisa
        p.poly([(CX - 6, 40), (CX - 1, 40), (CX - 1, 45)], shirt["base"])
        p.poly([(CX + 6, 40), (CX + 1, 40), (CX + 1, 45)], shirt["sh"])
        p.line([(CX - 6, 40), (CX - 1, 45)], shirt["deep"])
        p.line([(CX + 6, 40), (CX + 1, 45)], shirt["deep"])
        if ch.get("tie"):
            t = ramp(ch["tie"])
            p.rect(CX - 1, 42, CX + 1, 43, t["base"])
            p.poly([(CX - 1, 44), (CX + 1, 44), (CX + 2, 53), (CX, 55), (CX - 2, 53)], t["base"])
            p.line([(CX + 1, 44), (CX + 2, 53)], t["sh"])
            p.px(CX - 1, 45, t["hi"])
        if ch.get("buttons"):
            for y in (45, 49, 53):
                p.px(CX, y, ch["buttons"])
            p.line([(CX + 1, 44), (CX + 1, 56)], r1["sh"])
        if cloth == "navy":
            # charreteras y botones dorados
            for x0 in (6, 34):
                p.rect(x0, 44, x0 + 7, 46, "#c9a24a"); p.line([(x0, 46), (x0 + 7, 46)], "#8a6a2a")
            for y in (49, 53):
                p.px(CX - 4, y, "#fed018"); p.px(CX + 4, y, "#fed018")
        if cloth == "shortsleeve":
            # bolsillo
            p.rect(30, 47, 35, 51, r1["sh"]); p.line([(30, 47), (35, 47)], r1["deep"])
            p.px(31, 46, "#3d5a8a"); p.px(31, 45, "#3d5a8a")
        if cloth == "tweed":
            for (x, y) in m:
                if (x * 3 + y * 5) % 11 == 0:
                    p.px(x, y, r1["sh"])
    elif cloth == "tee":
        for x in range(CX - 6, CX + 7):
            p.px(x, 41, r1["deep"])
        vneck(skin["base"], depth=3, w=5)
        if ch.get("logo"):
            lg = ramp(ch["logo"])
            p.rect(CX - 4, 48, CX + 3, 52, lg["base"])
            p.px(CX - 2, 50, r1["base"]); p.px(CX + 1, 50, r1["base"])
            p.line([(CX - 4, 52), (CX + 3, 52)], lg["sh"])
        # barriga
        p.line([(CX - 10, 55), (CX + 10, 55)], r1["sh"])
    elif cloth in ("plaid", "flannel"):
        c2r = ramp(ch.get("c2", "#ffffff"))
        for (x, y) in m:
            if cloth == "plaid":
                if x % 5 == 0 or y % 5 == 0:
                    p.px(x, y, c2r["base"] if (x + y) % 2 else r1["sh"])
            else:
                if y % 4 in (0, 1):
                    p.px(x, y, c2r["base"] if x < CX + 12 else c2r["sh"])
                elif x % 6 == 0:
                    p.px(x, y, r1["sh"])
        p.poly([(CX - 6, 40), (CX - 1, 40), (CX - 1, 46)], r1["hi"])
        p.poly([(CX + 6, 40), (CX + 1, 40), (CX + 1, 46)], r1["base"])
        vneck(skin["base"], depth=4, w=3)
        for y in (48, 52):
            p.px(CX, y, "#f4ecd8")
    elif cloth == "dress":
        vneck(skin["base"], depth=6, w=6)
        for x in range(CX - 8, CX + 9):
            p.px(x, 41, r1["deep"]) if abs(x - CX) > 6 else None
        if ch.get("c2") and ch["c1"] == "#6a7a3a":
            # cinturón
            pass
        else:
            p.line([(CX - 6, 47), (CX + 6, 47)], r1["hi"])
    elif cloth == "pinafore":
        # blusa crema con jumper de cuadros encima (tirantes y peto)
        c2r = ramp(ch["c2"])
        for (x, y) in m:
            p.px(x, y, c2r["sh"] if (x + 1, y) not in m or x > CX + 14 else c2r["base"])
        for (x, y) in m:
            bib = abs(x - CX) <= 8 and y >= 47
            strap = y < 47 and (abs(x - (CX - 8)) <= 1 or abs(x - (CX + 8)) <= 1)
            if bib or strap:
                p.px(x, y, r1["sh"] if (x // 2 + y // 2) % 2 else r1["base"])
        vneck(skin["base"], depth=3, w=4)
        for x in range(CX - 6, CX + 7):
            p.px(x, 41, c2r["deep"]) if abs(x - CX) > 4 else None
    elif cloth == "sailor":
        # blusa blanca con cuello de marinero rojo y moño
        c2r = ramp(ch["c2"])
        for (x, y) in m:
            p.px(x, y, c2r["sh"] if (x + 1, y) not in m or x > CX + 14 else c2r["base"])
        p.poly([(CX - 16, 44), (CX - 2, 40), (CX, 50)], r1["base"])
        p.poly([(CX + 16, 44), (CX + 2, 40), (CX, 50)], r1["sh"])
        p.line([(CX - 14, 45), (CX - 2, 42)], c2r["base"]); p.line([(CX + 14, 45), (CX + 2, 42)], c2r["base"])
        vneck(skin["base"], depth=6, w=4)
        p.poly([(CX - 4, 48), (CX, 50), (CX - 4, 52)], r1["base"]); p.poly([(CX + 4, 48), (CX, 50), (CX + 4, 52)], r1["sh"])
        p.rect(CX - 1, 49, CX + 1, 51, r1["deep"])
    elif cloth == "uniform":
        c2r = ramp(ch["c2"])
        p.poly([(CX - 7, 40), (CX - 1, 40), (CX - 1, 47)], c2r["base"])
        p.poly([(CX + 7, 40), (CX + 1, 40), (CX + 1, 47)], c2r["sh"])
        p.line([(CX, 41), (CX, 56)], r1["deep"])
        for y in (48, 52):
            p.px(CX - 2, y, "#c9a24a")
        p.rect(8, 47, 13, 51, r1["sh"]); p.rect(35, 47, 40, 51, r1["sh"])
        vneck(skin["base"], depth=3, w=3)
    if cloth == "cardigan":
        for y in (47, 51, 55):
            p.px(CX - 4, y, "#f4ecd8")
    if cloth == "blazer":
        p.rect(31, 48, 36, 49, r1["deep"])


# ------------------------------------------------------------------ contorno

def outline(im):
    out = im.copy()
    src, px = im.load(), out.load()
    ink = rgb(INK) + (255,)
    for y in range(H):
        for x in range(W):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and src[nx, ny][3]:
                    px[x, y] = ink
                    break
    return out


# ------------------------------------------------------------------ armado

def portrait(name, mood, frame):
    ch = CAST[name]
    skin = ramp(ch["skin"])
    p = Pic()
    back, front = hair_layers(ch)
    paint_hair(p, back, ch)
    draw_body(p, ch, skin)
    face = draw_head(p, ch, skin)
    blush(p, mood, ch)
    eye(p, EYE_L, mood, frame, ch, skin, -1)
    eye(p, EYE_R, mood, frame, ch, skin, 1)
    mouth(p, mood, frame, ch, skin)
    facial_hair(p, ch, mood, frame)
    if ch["hair"] == "bald":
        # calva brillante
        p.px(19, 10, skin["hi"]); p.px(20, 10, "#ffffff"); p.px(20, 9, skin["hi"]); p.px(21, 9, skin["hi"])
    paint_hair(p, front, ch, face)
    brows(p, mood, ch)
    glasses(p, ch)
    hair_accessory(p, ch)
    sweat(p, mood)
    return outline(p.im)



# ------------------------------------------------------------------ reacciones

# Manos de 9x10 px: s piel, S sombra, k tinta. Miran hacia la izquierda (mano derecha).
HANDS = {
    "thumb": [
        "...kk....",
        "..kssk...",
        "..kssk...",
        "kkksskkk.",
        "ksssssssk",
        "kSSSSSSsk",
        "kssssssSk",
        "kSSSSSSsk",
        "kssssssSk",
        ".kkkkkkk.",
    ],
    "fist": [
        ".kkkkkk..",
        "ksksksskk",
        "ksssssssk",
        "kSSSSSssk",
        "ksssssssk",
        "kSssssSsk",
        ".kSsssSk.",
        "..kssssk.",
        "..kssssk.",
        "..kkkkkk.",
    ],
    "peace": [
        ".kk..kk..",
        ".ksk.ksk.",
        ".ksk.ksk.",
        ".ksskssk.",
        ".kssssskk",
        "ksssssssk",
        "kSSSSSssk",
        "kssssssSk",
        ".kSssssk.",
        "..kkkkk..",
    ],
    "palm": [
        ".k.k.k...",
        "kskskskk.",
        "kskskskSk",
        "ksssssssk",
        "ksssssssk",
        "kSssssssk",
        "ksssssSk.",
        ".ksssssk.",
        ".kSsssk..",
        "..kkkk...",
    ],
}

PROPS = {
    # taza de tinto (Beatriz)
    "mug": (["..w.w....", ".w.w.....", "kkkkkkk..", "kccccckkk", "kcCCCck.k", "kcccccckk", "kcccccck.", "kCcccCck.", ".kkkkkk.."],
            {"w": "#f7f7f2", "c": "#f4ecd8", "C": "#c9b48c"}),
    # porción de pizza (Rochy)
    "pizza": (["kkkkkkkkk", "kbbbbbbbk", "kyyryyyk.", ".kyyyryk.", ".kryyyk..", "..kyyk...", "..kyk....", "...k....."],
              {"b": "#c98a4a", "y": "#fed018", "r": "#c83a3a"}),
    # micrófono de radioaficionado (Gus)
    "mic": ([".kkkk.", "kgGgGk", "kGgGgk", "kgGgGk", ".kkkk.", "..kk..", "..kk..", "..kk.."],
            {"g": "#8a8a96", "G": "#c4c4cc"}),
}

GESTURE = {
    "sam": ("palm", None, "glasses"), "ruth": ("fist", None, None), "kessler": ("thumb", None, None),
    "margarita": ("clap", None, None), "gus": ("fist", "mic", None), "rochy": ("fist", "pizza", None),
    "lena": ("peace", None, None), "kraus": ("thumb", None, "glasses"), "wes": ("fist", None, None),
    "nora": ("clap", None, None), "fenton": ("palm", None, "glasses"), "pat": ("thumb", None, None),
    "iris": ("salute", None, None), "penrose": ("palm", None, None), "hale": ("salute", None, None),
    "camilo": ("fist", None, None), "beatriz": ("thumb", "mug", None), "wilson": ("palm", None, "glasses"),
}
REACT_FRAMES = 6


def stamp(p, rows, x0, y0, pal, flip=False):
    for y, row in enumerate(rows):
        if flip:
            row = row[::-1]
        for x, c in enumerate(row):
            if c == ".":
                continue
            p.px(x0 + x, y0 + y, INK if c == "k" else pal[c])


def sleeve(p, ch, x0, y0, x1, y1, w=7):
    """Brazo (manga) desde abajo hasta la mano."""
    r = ramp(ch["c1"])
    for t in range(0, 41):
        x = x0 + (x1 - x0) * t / 40
        y = y0 + (y1 - y0) * t / 40
        for k in range(w):
            p.px(round(x + k - w // 2), round(y), r["base"] if k < w - 2 else r["sh"])
    for t in range(0, 41):
        x = x0 + (x1 - x0) * t / 40
        y = y0 + (y1 - y0) * t / 40
        p.px(round(x - w // 2 - 1), round(y), INK)
        p.px(round(x + w - w // 2), round(y), INK)


def reaction(name, f):
    """Cuadro f (0-5) de la reacción propia del personaje."""
    ch = CAST[name]
    kind, prop, extra = GESTURE[name]
    mood = "alegre" if f < 4 else "risa"
    im = portrait(name, mood, "base")
    p = Pic()
    p.im = im.copy()
    p.d = ImageDraw.Draw(p.im)
    sk = ramp(ch["skin"])
    hpal = {"s": sk["base"], "S": sk["sh"]}
    rise = [0, 10, 5, 0, -1, 0][f]  # la mano sube y rebota
    if f == 0:
        return im
    if kind == "clap":
        gap = [0, 8, 4, 0, 4, 0][f]
        y = 38 + rise // 2
        sleeve(p, ch, 12, 58, CX - 6 - gap, y + 9, 6)
        sleeve(p, ch, 36, 58, CX + 4 + gap, y + 9, 6)
        stamp(p, HANDS["palm"], CX - 9 - gap, y, hpal)
        stamp(p, HANDS["palm"], CX + 1 + gap, y, hpal, flip=True)
        if gap == 0:
            for dx, dy in ((-3, -3), (3, -4), (0, -6)):
                p.px(CX + dx, y + dy, "#fed018")
    elif kind == "salute":
        y = 12 + rise
        sleeve(p, ch, 42, 58, 39, y + 8, 7)
        stamp(p, HANDS["palm"], 33, y, hpal, flip=True)
    else:
        hx, hy = 34, 30 + rise
        sleeve(p, ch, 40, 58, hx + 4, hy + 9, 7)
        stamp(p, HANDS[kind], hx, hy, hpal)
        if prop:
            rows, pal = PROPS[prop]
            stamp(p, rows, hx - 1, hy - len(rows) + 2, pal)
    if extra == "glasses" and f >= 3 and ch.get("glasses"):
        # destello en los cristales
        for gx in (EYE_L, EYE_R):
            p.px(gx - 2, EYE_Y - 1, "#ffffff"); p.px(gx - 1, EYE_Y - 2, "#ffffff"); p.px(gx, EYE_Y - 3 + (f % 2), "#ffffff")
    if f >= 4:
        # chispas alrededor
        for (x, y) in ((6, 10), (42, 8), (4, 30)) if f == 4 else ((8, 6), (44, 14), (6, 24)):
            p.px(x, y, "#fed018"); p.px(x - 1, y, "#fff4c9"); p.px(x + 1, y, "#fff4c9"); p.px(x, y - 1, "#fff4c9"); p.px(x, y + 1, "#fff4c9")
    return outline(p.im)


def build_reactions():
    sheet = Image.new("RGBA", (W * REACT_FRAMES, H * len(ORDER)), (0, 0, 0, 0))
    for r, name in enumerate(ORDER):
        for f in range(REACT_FRAMES):
            sheet.alpha_composite(reaction(name, f), (f * W, r * H))
    sheet.save(os.path.join(OUT, "reactions.png"))
    prev = Image.new("RGBA", sheet.size, (43, 58, 99, 255))
    prev.alpha_composite(sheet)
    prev.resize((prev.width * 3, prev.height * 3), Image.NEAREST).save(os.path.join(PREV, "reactions.png"))


def build():
    sheet = Image.new("RGBA", (W * len(MOODS) * len(FRAMES), H * len(ORDER)), (0, 0, 0, 0))
    for r, name in enumerate(ORDER):
        for m, mood in enumerate(MOODS):
            for f, frame in enumerate(FRAMES):
                sheet.alpha_composite(portrait(name, mood, frame), ((m * len(FRAMES) + f) * W, r * H))
    sheet.save(os.path.join(OUT, "portraits_hd.png"))
    # vista previa: solo la base de cada expresión, x4, sobre el azul del diálogo
    cols = len(MOODS)
    prev = Image.new("RGBA", (W * cols, H * len(ORDER)), (43, 58, 99, 255))
    for r, name in enumerate(ORDER):
        for m, mood in enumerate(MOODS):
            prev.alpha_composite(portrait(name, mood, "base"), (m * W, r * H))
    prev.resize((prev.width * 4, prev.height * 4), Image.NEAREST).save(os.path.join(PREV, "portraits_hd.png"))
    return prev


if __name__ == "__main__":
    import sys
    prev = build()
    build_reactions()
    if len(sys.argv) > 1:
        names = sys.argv[1].split(",")
        rows = [ORDER.index(n) for n in names]
        im = Image.new("RGBA", (W * len(MOODS), H * len(rows)), (43, 58, 99, 255))
        for i, r in enumerate(rows):
            im.alpha_composite(prev.crop((0, r * H, W * len(MOODS), (r + 1) * H)), (0, i * H))
        im.resize((im.width * 4, im.height * 4), Image.NEAREST).save(os.path.join(PREV, "portraits_hd_pick.png"))
