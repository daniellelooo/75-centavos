"""Muñecos del mundo: 24x32 px por cuadro, hechos con los mismos rasgos que los retratos.

Los rasgos (piel, peinado, gafas, barba, ropa y colores) salen de CAST en portraits.py,
así el muñeco y su retrato son la misma persona. Aquí solo se añade lo que el busto no
muestra: pantalón o falda y zapatos.

Hoja: por personaje 4 filas (abajo, izquierda, arriba, derecha) x 4 cuadros
(quieto, paso A, quieto, paso B). La derecha es el espejo de la izquierda.

Uso: python3 tools/art/sprites.py
  -> public/assets/characters.png   (hoja del mundo)
  -> public/assets/portraits.png    (cabecitas de 16x20 para credencial, retos y landing)
  -> tools/art/preview/
"""

import os

from PIL import Image

from portraits import CAST, INK, ORDER, ramp, rgb, shift

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "public", "assets")
PREV = os.path.join(os.path.dirname(os.path.abspath(__file__)), "preview")

W, H = 24, 32

# Lo que va de la cintura para abajo: (tipo, color). Vestido = falda del color del vestido.
LEGS = {
    "sam": ("pants", "#2e3450"), "ruth": ("pants", "#3a3a50"), "kessler": ("pants", "#5c5c66"),
    "margarita": ("skirt", "#5a4a6e"), "gus": ("pants", "#3d5a8a"), "rochy": ("pants", "#3a4a6e"),
    "lena": ("skirt", "#3d5a8a"), "kraus": ("pants", "#2a2a36"), "wes": ("pants", "#2e2a3a"),
    "nora": ("skirt", None), "fenton": ("pants", "#5a4632"), "pat": ("skirt", None),
    "iris": ("pants", "#8a7a54"), "penrose": ("pants", "#6e5a3a"), "hale": ("pants", "#2a3460"),
    "camilo": ("pants", "#3d5a8a"), "beatriz": ("skirt", "#3a2430"), "wilson": ("pants", "#4a4a5c"),
}
SHOES = {"camilo": "#e8e0d0", "wes": "#e8e0d0", "nora": "#7a3a2a", "pat": "#2a1e1a"}

# Peinados vistos de frente. fringe: hasta qué fila baja el pelo sobre la frente en cada
# columna de la cabeza (x 6..17), contando desde su borde de arriba (y 3).
# sides: (última fila, ancho hacia fuera) de lo que cae a los lados de la cara.
# top: filas por encima de la cabeza como (y, x0, x1).
HAIR = {
    "messy": dict(top=[(2, 7, 16), (1, 8, 8), (1, 11, 12), (1, 15, 15)], fringe="654545454456", sides=(9, 1)),
    "curly": dict(top=[(2, 5, 18), (1, 6, 17), (0, 8, 10), (0, 13, 15)], fringe="665455554566", sides=(16, 2)),
    "bald": dict(top=[], fringe="000000000000", sides=None),
    "short": dict(top=[(2, 8, 15)], fringe="543333333345", sides=(8, 1)),
    "long": dict(top=[(2, 7, 16), (1, 9, 14)], fringe="776543345677", sides=(21, 2)),
    "ponytail": dict(top=[(2, 7, 16)], fringe="665444444456", sides=(9, 1)),
    "slick": dict(top=[(2, 8, 15), (1, 9, 13)], fringe="432222222234", sides=(8, 1)),
    "spiky": dict(top=[(2, 7, 16), (1, 7, 8), (0, 7, 7), (1, 10, 11), (0, 10, 11),
                       (1, 13, 14), (0, 14, 14), (1, 16, 17), (0, 17, 17)],
                  fringe="543434343345", sides=(8, 1)),
    "bob": dict(top=[(2, 7, 16), (1, 9, 14)], fringe="655555555556", sides=(14, 2)),
    "straight": dict(top=[(2, 7, 16), (1, 9, 14)], fringe="766555555667", sides=(22, 2)),
    "bun": dict(top=[(2, 8, 15)], fringe="543333333345", sides=(9, 1)),
    "crew": dict(top=[], fringe="322222222223", sides=(7, 0)),
    "volume": dict(top=[(2, 5, 18), (1, 6, 17), (0, 8, 15)], fringe="765444444567", sides=(15, 3)),
    "temples": dict(top=[(2, 8, 15)], fringe="543333333345", sides=(9, 1)),
}
LONG = {"long", "straight", "curly", "volume", "bob"}


# ------------------------------------------------------------------ lienzo

class Pic:
    def __init__(self):
        self.im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        self.p = self.im.load()

    def px(self, x, y, c):
        if 0 <= x < W and 0 <= y < H and c:
            self.p[int(x), int(y)] = rgb(c) + (255,)

    def solid(self, x, y):
        return 0 <= x < W and 0 <= y < H and self.p[x, y][3] > 0


def span(rows):
    """{y: [(x0, x1), ...]} o [(y, x0, x1)] -> conjunto de píxeles."""
    pts = set()
    items = rows.items() if isinstance(rows, dict) else ((y, [(a, b)]) for y, a, b in rows)
    for y, spans in items:
        for a, b in spans:
            pts |= {(x, y) for x in range(a, b + 1)}
    return pts


def shade(p, pts, base, light_left=True):
    """Rampa de 4 tonos: luz arriba a la izquierda, sombra en el borde derecho y abajo."""
    r = ramp(base)
    for (x, y) in pts:
        c = r["base"]
        if (x + 1, y) not in pts:
            c = r["deep"] if light_left else r["sh"]
        elif (x + 2, y) not in pts and light_left:
            c = r["sh"]
        elif (x - 1, y) not in pts and light_left:
            c = r["hi"]
        if (x, y - 1) not in pts and (x - 1, y) in pts and (x + 1, y) in pts:
            c = r["hi"]
        if (x, y + 1) not in pts and c == r["base"]:
            c = r["sh"]
        p.px(x, y, c)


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


def move(pts, dx=0, dy=0):
    return {(x + dx, y + dy) for x, y in pts}


# ------------------------------------------------------------------ cuerpo

def head_pts(view, ch):
    rows = {3: [(8, 15)], 4: [(7, 16)], 13: [(7, 16)], 14: [(8, 15)]}
    for y in range(5, 13):
        rows[y] = [(6, 17)]
    if ch.get("chubby") or ch.get("jaw") == "square":
        rows[13], rows[14] = [(6, 17)], [(7, 16)]
    if view == "side":
        rows[13] = [(6, 16)]
        rows[14] = [(7, 15)]
    return span(rows)


def torso_pts(view, ch):
    chubby = ch.get("chubby")
    if view == "side":
        rows = {16: [(9, 15)]}
        for y in range(17, 24):
            rows[y] = [(8, 15)]
        if chubby:
            for y in range(18, 24):
                rows[y] = [(6, 16)] if 19 <= y <= 22 else [(7, 16)]
        return span(rows)
    rows = {16: [(8, 15)]}
    for y in range(17, 24):
        rows[y] = [(7, 16)]
    if chubby:
        rows[16] = [(7, 16)]
        for y in range(17, 24):
            rows[y] = [(5, 18)] if 19 <= y <= 22 else [(6, 17)]
    return span(rows)


def arm_pts(view, ch, swing):
    """Mangas y manos. swing: -1, 0 o 1 (balanceo del paso)."""
    chubby = ch.get("chubby")
    if view == "side":
        # un solo brazo a la vista, que va hacia delante (izquierda) o hacia atrás
        top = span([(17, 11, 13), (18, 11, 13)])
        mid = span([(19, 11, 13), (20, 11, 13), (21, 11, 13)])
        hand = span([(22, 11, 12)])
        sx = -swing * 2
        mid = move(mid, sx // 2)
        hand = move(hand, sx)
        return top | mid, hand
    lx, rx = (4, 18) if chubby else (5, 17)
    sleeves, hands = set(), set()
    for x0, s in ((lx, swing), (rx, -swing)):
        sl = span([(y, x0, x0 + 1) for y in range(17, 22 + min(0, 2 * s))])
        sleeves |= sl
        hy = 22 + (2 * s if s < 0 else s)
        hands |= span([(hy, x0, x0 + 1)])
    return sleeves, hands


def legs_pts(view, ch, kind, step):
    """Devuelve (pierna o falda, piel de piernas, zapatos) según el paso (0, 1 o -1)."""
    skirt = kind == "skirt"
    if view == "side":
        if step == 0:
            leg = span([(y, 10, 13) for y in range(24, 30)])
            shoe = span([(30, 8, 13), (31, 8, 13)])
            back_leg, back_shoe = set(), set()
        else:
            leg = span([(24, 9, 12), (25, 9, 12), (26, 8, 11), (27, 8, 11), (28, 7, 10), (29, 7, 10)])
            shoe = span([(30, 5, 10), (31, 5, 10)])
            back_leg = span([(24, 11, 14), (25, 11, 14), (26, 12, 15), (27, 12, 15), (28, 13, 16)])
            back_shoe = span([(29, 13, 17), (30, 14, 17)])
            if step == -1:
                # el otro pie adelante: la pierna de atrás es ahora la que avanza
                leg, back_leg = span([(y, 11, 14) for y in range(24, 28)]) | span([(28, 12, 15), (29, 12, 15)]), \
                    span([(24, 9, 12), (25, 9, 12), (26, 8, 11), (27, 8, 11), (28, 7, 10)])
                shoe, back_shoe = span([(30, 10, 15), (31, 10, 15)]), span([(29, 5, 9), (30, 5, 9)])
        if skirt:
            sk = span([(24, 7, 15), (25, 7, 16), (26, 6, 16), (27, 6, 16)])
            leg = {(x, y) for x, y in leg if y >= 28}
            back_leg = {(x, y) for x, y in back_leg if y >= 28}
            return sk, leg, back_leg, shoe, back_shoe
        return set(), leg, back_leg, shoe, back_shoe

    lift_l, lift_r = (2, 0) if step == 1 else (0, 2) if step == -1 else (0, 0)
    if skirt:
        sk = span([(24, 7, 16), (25, 7, 16), (26, 6, 17), (27, 6, 17)])
        legs = span([(y, 9, 10) for y in range(28, 30 - lift_l)]) | span([(y, 13, 14) for y in range(28, 30 - lift_r)])
        shoes = span([(y, 8, 10) for y in (30 - lift_l, 31 - lift_l)]) | span([(y, 13, 15) for y in (30 - lift_r, 31 - lift_r)])
        return sk, legs, set(), shoes, set()
    legs = span([(y, 8, 11) for y in range(24, 30 - lift_l)]) | span([(y, 12, 15) for y in range(24, 30 - lift_r)])
    shoes = span([(y, 8, 11) for y in (30 - lift_l, 31 - lift_l)]) | span([(y, 12, 15) for y in (30 - lift_r, 31 - lift_r)])
    return set(), legs, set(), shoes, set()


# ------------------------------------------------------------------ pelo

def hair_pts(view, ch):
    """(pelo, color de las sienes) en la vista pedida. Pelo de delante de la cara."""
    st = ch["hair"]
    spec = HAIR[st]
    head = head_pts("down", ch)
    pts = set()
    for y, a, b in spec["top"]:
        pts |= {(x, y + 0) for x in range(a, b + 1)}
    for i, d in enumerate(spec["fringe"]):
        x = 6 + i
        pts |= {(x, y) for y in range(2, 3 + int(d)) if (x, y) in head or y == 2 and 7 <= x <= 16 and spec["top"]}
    if spec["sides"]:
        end, w = spec["sides"]
        for y in range(4, end + 1):
            inner = 1 if y < 12 else 0
            for x in range(6 - w, 6 + inner + (1 if st in LONG and y < 12 else 0)):
                pts.add((x, y))
            for x in range(18 - inner - (1 if st in LONG and y < 12 else 0), 18 + w):
                pts.add((x, y))
    if st == "bald":
        pts |= span([(y, 5, 6) for y in range(7, 12)]) | span([(y, 17, 18) for y in range(7, 12)])
    if st == "curly":
        # borde ondulado: las filas alternan hacia fuera
        for y in range(4, 17, 2):
            pts |= {(3, y), (20, y)}
        pts -= {(3, 16), (20, 16), (4, 16), (19, 16)}
    if st == "volume":
        pts |= {(2, y) for y in range(6, 14)} | {(21, y) for y in range(6, 14)}

    if view == "up":
        pts |= {p for p in head if p[1] <= (13 if st not in ("crew", "bald") else 12)}
        if st == "bald":
            pts = span([(y, 5, 18) for y in range(10, 13)])
            pts = {p for p in pts if p in head or p[0] in (5, 18) and p[1] <= 11}
        if st in LONG:
            end, w = spec["sides"]
            for y in range(12, end + 1):
                cut = max(0, (y - end + 3))     # las puntas se cierran
                pts |= span([(y, 6 - w + 1 + cut, 17 + w - 1 - cut)])
    if view == "side":
        side = set()
        fr = spec["fringe"]
        front_d = int(fr[1])
        for (x, y) in pts:
            if y <= 2:
                side.add((x, y))
        for (x, y) in head:
            if y < 3 + front_d and x <= 9 and st != "bald":
                side.add((x, y))
            elif x >= 10 and y < 3 + max(int(c) for c in fr) and st != "bald":
                side.add((x, y))
            elif x >= 14 and y <= 12 and st not in ("bald", "crew"):
                side.add((x, y))
        if st == "crew":
            side |= {(x, y) for x, y in head if x >= 13 and y <= 9}
        if st == "bald":
            side = span([(y, 12, 17) for y in range(7, 12)]) & head | span([(y, 18, 18) for y in range(7, 11)])
        if spec["sides"] and st in LONG:
            end, w = spec["sides"]
            side |= span([(y, 13, 17 + w - 1) for y in range(8, end + 1)])
            side |= span([(y, 18, 17 + w) for y in range(5, min(end, 16) + 1)])
        if st == "curly":
            side |= {(19 + (y % 2), y) for y in range(4, 16)}
        side |= {(18, y) for y in range(4, 12)} if st not in ("bald", "crew") else set()
        pts = side
    return pts


def hair_extras(view, ch):
    """Moño, cola de caballo: (píxeles de pelo, píxeles del coletero)."""
    st = ch["hair"]
    if st == "bun":
        if view == "side":
            return span([(0, 15, 17), (1, 14, 18), (2, 14, 18), (3, 15, 17)]), set()
        return span([(0, 10, 13), (1, 9, 14)]), span([(2, 10, 13)]) if view == "up" else set()
    if st == "ponytail":
        if view == "down":
            return span([(y, 19, 20) for y in range(5, 15)]) | {(18, 5)}, {(18, 4), (19, 4)}
        if view == "up":
            return span([(y, 11, 12) for y in range(6, 18)]) | span([(y, 10, 13) for y in range(9, 14)]), span([(6, 10, 13)])
        return span([(y, 19, 20) for y in range(5, 16)]) | {(21, y) for y in range(7, 13)}, {(18, 5), (18, 6)}
    return set(), set()


# ------------------------------------------------------------------ cara y accesorios

def face(p, view, ch, skin, mood="normal"):
    eye = ch.get("eyes", INK)
    dark = shift(skin, -0.28, 0.05)
    if view == "up":
        return
    if view == "down":
        for ex in (8, 14):
            p.px(ex, 9, INK)
            p.px(ex + 1, 9, INK)
            p.px(ex, 10, eye)
            p.px(ex + 1, 10, eye)
        p.px(9, 10, "#ffffff") if False else None
        if ch.get("female"):
            p.px(7, 8, INK)
            p.px(16, 8, INK)
        mouth_y = 13 if ch.get("mustache") or ch.get("beard") else 12
        mc = ch.get("lips") or dark
        if mood == "sorpresa":
            for x in (11, 12):
                p.px(x, mouth_y, INK)
                p.px(x, mouth_y + 1, "#b4504a")
        elif mood == "alegre":
            p.px(10, mouth_y, mc)
            p.px(13, mouth_y, mc)
            p.px(11, mouth_y + 1, mc)
            p.px(12, mouth_y + 1, mc)
        elif mood == "serio":
            for x in (10, 11, 12, 13):
                p.px(x, mouth_y, dark)
        else:
            p.px(11, mouth_y, mc)
            p.px(12, mouth_y, mc)
        if ch.get("female") or ch.get("freckles"):
            blush = shift(skin, -0.04, 0.25, -0.02)
            p.px(7, 11, blush)
            p.px(16, 11, blush)
        if ch.get("freckles"):
            p.px(8, 11, shift(skin, -0.18))
            p.px(15, 11, shift(skin, -0.18))
    else:
        p.px(7, 9, INK)
        p.px(8, 9, INK)
        p.px(7, 10, eye)
        p.px(8, 10, eye)
        if ch.get("female"):
            p.px(6, 8, INK)
        p.px(5, 10, skin)
        p.px(5, 11, shift(skin, -0.08))
        mc = ch.get("lips") or dark
        p.px(6, 13 if ch.get("mustache") or ch.get("beard") else 12, mc)
        p.px(7, 13 if ch.get("mustache") or ch.get("beard") else 12, mc)
        if ch.get("female") or ch.get("freckles"):
            p.px(8, 11, shift(skin, -0.04, 0.25, -0.02))


def ears(p, view, ch, skin, hair):
    sh = shift(skin, -0.12)
    if view == "down":
        for x in (5, 18):
            for y in (9, 10):
                if (x, y) not in hair:
                    p.px(x, y, sh if x == 18 else skin)
        if ch.get("earrings"):
            for x in (5, 18):
                if (x, 11) not in hair:
                    p.px(x, 11, ch["earrings"])
    elif view == "side":
        for x, y in ((12, 9), (13, 9), (12, 10), (13, 10)):
            if (x, y) not in hair:
                p.px(x, y, sh if x == 13 else skin)
        if ch.get("earrings") and (12, 11) not in hair:
            p.px(12, 11, ch["earrings"])


def glasses(p, view, ch):
    g = ch.get("glasses")
    if not g:
        return
    gc = ch.get("gc", INK)
    lens = "#cfeeff"
    if view == "down":
        for x0 in (7, 13):
            box = [(x, y) for x in range(x0, x0 + 4) for y in range(8, 12)]
            ring = [(x, y) for x, y in box if x in (x0, x0 + 3) or y in (8, 11)]
            if g == "round":
                ring = [q for q in ring if q not in ((x0, 8), (x0 + 3, 8), (x0, 11), (x0 + 3, 11))]
            if g == "half":
                ring = [(x, y) for x, y in ring if y == 11 or (y == 10 and x in (x0, x0 + 3))]
            for q in ring:
                p.px(*q, gc)
            if g == "sun":
                for x in (x0 + 1, x0 + 2):
                    for y in (9, 10):
                        p.px(x, y, "#22203a")
                p.px(x0 + 1, 9, "#5a5a88")
            elif g in ("round", "square"):
                # cristal claro arriba y el ojo debajo, para que no parezcan de sol
                p.px(x0 + 1, 9, lens)
                p.px(x0 + 2, 9, "#a8c8e0")
                p.px(x0 + 1 + (x0 == 13), 10, INK)
                p.px(x0 + 2 - (x0 == 13), 10, ch.get("eyes", INK))
        if g != "half":
            p.px(11, 9, gc)
            p.px(12, 9, gc)
        p.px(6, 9, gc)
        p.px(17, 9, gc)
    elif view == "side":
        box = [(x, y) for x in range(6, 10) for y in range(8, 12)]
        ring = [(x, y) for x, y in box if x in (6, 9) or y in (8, 11)]
        if g == "round":
            ring = [q for q in ring if q not in ((6, 8), (9, 8), (6, 11), (9, 11))]
        if g == "half":
            ring = [(x, y) for x, y in ring if y == 11 or (y == 10 and x in (6, 9))]
        for q in ring:
            p.px(*q, gc)
        if g == "sun":
            for x in (7, 8):
                for y in (9, 10):
                    p.px(x, y, "#22203a")
        elif g in ("round", "square"):
            p.px(7, 9, lens)
            p.px(8, 9, "#a8c8e0")
            p.px(7, 10, INK)
            p.px(8, 10, ch.get("eyes", INK))
        for x in (10, 11):
            p.px(x, 9, gc)


def facial_hair(p, view, ch, skin):
    if view == "up":
        return
    if view == "down":
        if ch.get("beard"):
            r = ramp(ch["beard"])
            pts = span([(11, 6, 7), (11, 16, 17), (12, 6, 8), (12, 15, 17), (13, 6, 17), (14, 7, 16), (15, 9, 14)])
            for (x, y) in pts:
                p.px(x, y, r["sh"] if x >= 15 or y == 15 else r["base"])
            p.px(11, 13, shift(skin, -0.28))
            p.px(12, 13, shift(skin, -0.28))
        if ch.get("mustache") or ch.get("beard"):
            c = ch.get("mustache") or ch["beard"]
            for x in range(9, 15):
                p.px(x, 12, c)
            p.px(9, 13, c) if not ch.get("beard") else None
            p.px(14, 13, c) if not ch.get("beard") else None
        if ch.get("stubble"):
            st = shift(skin, -0.1, -0.05)
            for x, y in [(7, 12), (9, 13), (14, 13), (16, 12), (10, 14), (13, 14), (8, 13), (15, 13)]:
                p.px(x, y, st)
    else:
        if ch.get("beard"):
            r = ramp(ch["beard"])
            for (x, y) in span([(11, 9, 12), (12, 8, 12), (13, 6, 12), (14, 7, 11), (15, 8, 10)]):
                p.px(x, y, r["sh"] if y == 15 else r["base"])
            p.px(6, 13, shift(skin, -0.28))
        if ch.get("mustache") or ch.get("beard"):
            c = ch.get("mustache") or ch["beard"]
            for x in range(5, 9):
                p.px(x, 12, c)
        if ch.get("stubble"):
            st = shift(skin, -0.1, -0.05)
            for x, y in [(7, 13), (9, 12), (10, 13), (8, 14)]:
                p.px(x, y, st)


def clothes(p, view, ch, skin, torso, dy):
    """Detalles de la ropa encima del torso ya sombreado."""
    kind = ch["cloth"]
    c1, c2 = ch.get("c1"), ch.get("c2", "#f4ecd8")
    tie = ch.get("tie")
    if view == "up":
        if kind == "navy":
            for x in (8, 9, 14, 15):
                p.px(x, 16 + dy, "#e0b030")
        return
    if view == "side":
        if kind in ("suit", "tweed", "blazer", "vest", "navy", "cardigan"):
            for y in range(16, 20):
                p.px(8 if y > 16 else 9, y + dy, c2)
        if tie:
            p.px(8, 17 + dy, tie)
            p.px(8, 18 + dy, tie)
        if kind in ("plaid", "flannel"):
            line = shift(c1, -0.18) if kind == "flannel" else c2
            for (x, y) in torso:
                if (y - dy) % 3 == 0 and (x + y) % 2 == 0:
                    p.px(x, y, line)
        if kind == "uniform":
            for x in range(8, 16):
                p.px(x, 22 + dy, ch.get("c2"))
        return
    # de frente
    cx0, cx1 = 10, 13
    if kind in ("plaid", "flannel"):
        line = c2 if kind == "plaid" else shift(c2, 0.0)
        for (x, y) in torso:
            if (y - dy) % 3 == 1 or x % 3 == 0:
                p.px(x, y, shift(line, -0.06) if (x + y) % 2 else line)
    if kind == "tweed":
        for (x, y) in torso:
            if (x * 7 + y * 3) % 5 == 0:
                p.px(x, y, shift(c1, 0.08))
    if kind in ("vest", "suit", "tweed", "blazer", "cardigan", "navy"):
        # cuello en V con la camisa o blusa
        v = span([(16, 10, 13), (17, 10, 13), (18, 11, 12), (19, 11, 12)])
        if kind == "cardigan":
            v = span([(y, 11, 12) for y in range(16, 24)]) | span([(16, 10, 13)])
        if kind == "navy":
            v = span([(16, 10, 13), (17, 11, 12)])
        for (x, y) in v:
            p.px(x, y + dy, c2 if x < 12 or kind == "cardigan" and y > 17 else shift(c2, -0.08))
    if kind in ("shirt", "shortsleeve", "dress", "sweater", "tee", "uniform"):
        col = {"tee": None, "dress": c2, "sweater": c2, "uniform": shift(c1, -0.15)}.get(kind, shift(c1, 0.06))
        if col:
            for x in (10, 13):
                p.px(x, 16 + dy, col)
            p.px(11, 16 + dy, skin)
            p.px(12, 16 + dy, skin)
    if tie:
        p.px(11, 16 + dy, tie)
        p.px(12, 16 + dy, tie)
        for y in range(17, 22):
            p.px(11, y + dy, tie)
            p.px(12, y + dy, shift(tie, -0.1))
        p.px(11, 22 + dy, shift(tie, -0.1))
    if ch.get("buttons"):
        for y in (18, 20, 22):
            p.px(12, y + dy, ch["buttons"])
    if kind == "navy":
        for y in (18, 20, 22):
            p.px(10, y + dy, "#e0b030")
            p.px(13, y + dy, "#e0b030")
        for x in (8, 9, 14, 15):
            p.px(x, 16 + dy, "#e0b030")
    if kind == "uniform":
        for x in (8, 9, 14, 15):
            p.px(x, 18 + dy, shift(c1, -0.1))
        for x in range(7, 17):
            p.px(x, 23 + dy, ch.get("c2"))
    if ch.get("logo"):
        for x, y in ((11, 19), (12, 19), (11, 20), (12, 20)):
            p.px(x, y + dy, ch["logo"])
    if kind in ("vest", "suit", "tweed", "blazer", "navy"):
        p.px(11 if kind != "navy" else 12, 22 + dy, shift(c1, -0.2))


# ------------------------------------------------------------------ armado

def frame(name, view, step, mood="normal"):
    """view: down, up o side (mirando a la izquierda). step: 0 quieto, 1 o -1 paso."""
    ch = CAST[name]
    skin = ch["skin"]
    kind, lc = LEGS[name]
    if ch["cloth"] == "dress":
        lc = ch["c1"]
    shoes = SHOES.get(name, "#2a1e1a")
    p = Pic()
    dy = 1 if step else 0          # el cuerpo baja un píxel al apoyar el pie
    swing = step

    hair = move(hair_pts(view, ch), 0, dy)
    ext, tie_pts = hair_extras(view, ch)
    ext, tie_pts = move(ext, 0, dy), move(tie_pts, 0, dy)
    hair_col = ch["hc"]

    # pelo largo por detrás del cuerpo (de espaldas cubre la espalda)
    if view != "up" and ch["hair"] in LONG:
        back = {q for q in hair if q[1] >= 12 + dy}
        shade(p, back, shift(hair_col, -0.06))
    if view == "down" and ext:
        shade(p, ext, shift(hair_col, -0.04))
        for q in tie_pts:
            p.px(*q, ch.get("tiec", "#c83a3a"))

    sk, legs, back_leg, shoe, back_shoe = legs_pts(view, ch, kind, step)
    leg_col = skin if kind == "skirt" else lc
    shade(p, back_leg, shift(leg_col, -0.1))
    shade(p, back_shoe, shift(shoes, -0.05))
    shade(p, legs, leg_col)
    if view != "side" and kind != "skirt":
        # raya entre las dos piernas
        for y in range(24, 30):
            if (11, y) in legs:
                p.px(11, y, ramp(leg_col)["deep"])
    shade(p, shoe, shoes)

    torso = move(torso_pts(view, ch), 0, dy)
    cloth_col = ch["c1"] if ch["cloth"] != "vest" else ch["c1"]
    shade(p, torso, cloth_col)
    if sk:
        shade(p, sk, lc)
    clothes(p, view, ch, skin, torso, dy)

    sleeves, hands = arm_pts(view, ch, swing)
    sleeves, hands = move(sleeves, 0, dy), move(hands, 0, dy)
    sleeve_col = {"vest": ch.get("c2"), "shortsleeve": ch["c1"], "tee": ch["c1"]}.get(ch["cloth"], ch["c1"])
    if ch["cloth"] in ("shortsleeve", "tee"):
        short = {q for q in sleeves if q[1] <= 18 + dy}
        bare = sleeves - short
        shade(p, short, sleeve_col)
        shade(p, bare, skin)
    else:
        shade(p, sleeves, sleeve_col)
    shade(p, hands, skin)

    # cuello y cabeza
    for x in range(10, 14) if view != "side" else range(10, 13):
        p.px(x, 15 + dy, shift(skin, -0.12))
    head = move(head_pts(view, ch), 0, dy)
    shade(p, head, skin)
    if view == "up":
        shade(p, {q for q in head if q[1] >= 13 + dy}, shift(skin, -0.06))

    ears(p, view, ch, skin, hair)
    if view in ("up", "side") and ext:
        shade(p, ext, hair_col)
        for q in tie_pts:
            p.px(*q, ch.get("tiec", "#c83a3a"))

    # pelo de delante (en la vista de frente, lo de abajo de los hombros ya está atrás)
    front = hair if view != "down" or ch["hair"] not in LONG else {q for q in hair if q[1] < 12 + dy or q[0] in range(3, 7) or q[0] in range(17, 22)}
    shade(p, front, hair_col)
    if view == "up" and ch["hair"] in LONG | {"messy", "short", "ponytail", "temples", "slick"}:
        # mechones: rayas verticales más oscuras en la nuca y la espalda
        deep = ramp(hair_col)["sh"]
        for (x, y) in front:
            if y >= 7 + dy and x % 3 == 1 and (x, y + 1) in front and (x - 1, y) in front and (x + 1, y) in front:
                p.px(x, y, deep)
    if ch["hair"] == "temples":
        for (x, y) in front:
            if view != "side" and (x <= 6 or x >= 17) and y >= 5 + dy:
                p.px(x, y, "#a4a4b0")
            if view == "side" and 12 <= x <= 13 and 6 + dy <= y <= 9 + dy:
                p.px(x, y, "#a4a4b0")
    if ch["hair"] in ("bald",) and view != "up":
        p.px(9, 4 + dy, shift(skin, 0.12))
        p.px(10, 4 + dy, shift(skin, 0.12))
    if ch["hair"] == "slick" and view != "up":
        p.px(9, 3 + dy, shift(hair_col, 0.15))
        p.px(10, 2 + dy, shift(hair_col, 0.15))

    face_img = Pic()
    face(face_img, view, ch, skin, mood)
    glasses(face_img, view, ch)
    facial_hair(face_img, view, ch, skin)
    p.im.alpha_composite(face_img.im, (0, dy))
    return outline(p.im)


VIEWS = [("down", False), ("side", False), ("up", False), ("side", True)]
STEPS = [0, 1, 0, -1]


def build():
    sheet = Image.new("RGBA", (W * 4, H * 4 * len(ORDER)), (0, 0, 0, 0))
    for c, name in enumerate(ORDER):
        for r, (view, flip) in enumerate(VIEWS):
            for s, step in enumerate(STEPS):
                im = frame(name, view, step)
                if flip:
                    im = im.transpose(Image.FLIP_LEFT_RIGHT)
                sheet.alpha_composite(im, (s * W, (c * 4 + r) * H))
    sheet.save(os.path.join(OUT, "characters.png"))
    bg = Image.new("RGBA", sheet.size, (43, 58, 99, 255))
    bg.alpha_composite(sheet)
    bg.resize((sheet.width * 4, sheet.height * 4), Image.NEAREST).save(os.path.join(PREV, "characters.png"))
    print("characters", sheet.size)


# Retrato chiquito (credencial, retos, landing): la cabeza del muñeco de frente.
SMALL_MOODS = ["normal", "sorpresa", "serio", "alegre"]


def build_small_portraits():
    sheet = Image.new("RGBA", (16 * len(SMALL_MOODS), 20 * len(ORDER)), (0, 0, 0, 0))
    for c, name in enumerate(ORDER):
        for m, mood in enumerate(SMALL_MOODS):
            sheet.alpha_composite(frame(name, "down", 0, mood).crop((4, 0, 20, 20)), (m * 16, c * 20))
    sheet.save(os.path.join(OUT, "portraits.png"))
    bg = Image.new("RGBA", sheet.size, (43, 58, 99, 255))
    bg.alpha_composite(sheet)
    bg.resize((sheet.width * 8, sheet.height * 8), Image.NEAREST).save(os.path.join(PREV, "portraits.png"))
    print("portraits", sheet.size)


if __name__ == "__main__":
    build()
    build_small_portraits()
