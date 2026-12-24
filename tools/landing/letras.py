"""Contornos de Bungee para el letrero 3D de la portada -> src/landing/letras.json (formato de FontLoader).
Uso: python3 tools/landing/letras.py   (necesita fonttools)"""
import json
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
F = TTFont("node_modules/@fontsource/bungee/files/bungee-latin-400-normal.woff"); G = F.getGlyphSet(); C = F.getBestCmap()
class P(BasePen):
    def __init__(s): super().__init__(G); s.o = []
    def _moveTo(s, p): s.o += ["m", *p]
    def _lineTo(s, p): s.o += ["l", *p]
    def _qCurveToOne(s, c, p): s.o += ["q", *p, *c]
    def _curveToOne(s, a, b, p): s.o += ["b", *p, *a, *b]
g = {}
for ch in "ETERNALGAMES0123456789¢$ ":
    if ord(ch) not in C: continue
    p = P(); G[C[ord(ch)]].draw(p); g[ch] = {"ha": G[C[ord(ch)]].width, "o": " ".join(str(round(v)) if not isinstance(v, str) else v for v in p.o)}
g["?"] = {"ha": 300, "o": ""}
h = F["head"]
json.dump({"glyphs": g, "familyName": "Bungee", "resolution": h.unitsPerEm, "ascender": F["hhea"].ascent, "descender": F["hhea"].descent, "underlinePosition": 0, "underlineThickness": 0, "boundingBox": {"yMin": h.yMin, "yMax": h.yMax, "xMin": h.xMin, "xMax": h.xMax}}, open("src/landing/letras.json", "w"), ensure_ascii=False, separators=(",", ":"))
