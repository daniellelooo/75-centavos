// Rotulado a mano: cada letra es un esqueleto que se repasa con el pincel.
// Formato: ancho | trazo ; trazo — puntos x,y con "!" donde hay esquina. y=0 arriba, y=1 línea base.
import { closed, K, rng, stroke, type Ctx, type P } from "./ink";
const G: Record<string, string> = {
  A: ".66|0,1 .33,0;.33,0 .66,1;.12,.66 .55,.64", B: ".56|.04,0 .03,1;.03,.02 .4,.06 .46,.24 .3,.45! .1,.48;.3,.46! .54,.6 .5,.9 .25,1 .03,1",
  C: ".58|.56,.14 .36,0 .1,.2 .04,.56 .16,.92 .38,1 .57,.86", D: ".62|.04,0 .04,1;.03,.01 .42,.08 .6,.45 .46,.88 .04,1",
  E: ".48|.04,0 .03,1;.03,.01 .46,0;.03,.48 .38,.46;.03,1 .47,.98", F: ".46|.04,0 .03,1;.03,.01 .46,0;.03,.48 .36,.46",
  G: ".64|.57,.14 .36,0 .1,.2 .04,.56 .16,.92 .4,1 .6,.84! .6,.56! .38,.57", H: ".6|.04,0 .04,1;.56,0 .57,1;.04,.5 .56,.48", I: ".16|.08,0 .08,1",
  J: ".46|.4,0 .4,.72 .28,.98 .1,.96 .02,.78", K: ".56|.04,0 .04,1;.52,0 .05,.54;.2,.42 .55,1", L: ".46|.04,0 .03,1! .45,.98",
  M: ".78|.02,1 .1,0! .38,.7! .66,0! .76,1", N: ".64|.04,1 .05,0! .58,1! .6,0", O: ".68|.36,0 .1,.16 .04,.55 .18,.94 .38,1 .6,.8 .64,.42 .54,.1 .34,0",
  P: ".54|.04,0 .03,1;.03,.02 .4,.04 .52,.26 .38,.5 .05,.55", Q: ".7|.36,0 .1,.16 .04,.55 .18,.94 .38,1 .6,.8 .64,.42 .54,.1 .34,0;.4,.72 .7,1.08",
  R: ".58|.04,0 .03,1;.03,.02 .4,.04 .5,.24 .36,.47 .05,.52;.24,.5 .57,1", S: ".52|.48,.12 .3,0 .08,.1 .08,.32 .28,.48 .48,.64 .46,.9 .24,1 .02,.88",
  T: ".56|0,.02 .56,0;.28,.01 .27,1", U: ".62|.04,0 .05,.7 .2,.98 .42,.97 .56,.7 .57,0", V: ".62|.01,0 .31,1! .61,0", W: ".86|.01,0 .22,1! .43,.3! .64,1! .85,0",
  X: ".58|.02,0 .57,1;.55,0 .01,1", Y: ".56|.01,0 .28,.5;.56,0 .22,1", Z: ".54|.03,.01 .52,0! .02,1! .54,.98",
  "0": ".56|.28,0 .08,.2 .05,.55 .16,.94 .32,1 .48,.8 .52,.42 .42,.08 .26,0", "1": ".28|.02,.2 .18,0! .17,1", "2": ".52|.05,.2 .22,0 .46,.12 .44,.4 .04,1! .52,.98",
  "3": ".5|.05,.1 .28,0 .45,.14 .4,.38 .2,.47! .46,.6 .46,.88 .24,1 .02,.88", "4": ".54|.38,1 .4,0! .02,.7! .54,.68", "5": ".5|.46,0 .1,.02! .07,.42! .32,.38 .49,.62 .4,.94 .18,1 .02,.88",
  "6": ".52|.42,.03 .16,.28 .04,.7 .2,1 .44,.92 .47,.66 .28,.5 .08,.66", "7": ".5|.02,.02 .49,0! .18,1", "8": ".52|.26,.47 .08,.3 .12,.06 .3,0 .44,.12 .42,.32 .1,.62 .06,.86 .24,1 .44,.92 .46,.68 .26,.47",
  "9": ".52|.44,.34 .28,.5 .08,.38 .08,.1 .26,0 .44,.12 .46,.4 .3,1", ".": ".14|.06,.93 .08,1", ",": ".16|.1,.9 .09,1.04 .02,1.16", ":": ".14|.07,.36 .08,.43;.07,.88 .08,.95",
  "!": ".16|.09,0 .07,.7;.07,.93 .08,1", "¡": ".16|.08,.0 .08,.07;.08,.3 .08,1", "?": ".46|.03,.18 .2,0 .42,.1 .4,.34 .2,.52 .2,.7;.2,.93 .21,1", "¿": ".46|.24,0 .25,.07;.25,.3 .24,.5 .05,.68 .04,.9 .24,1 .43,.84",
  "-": ".34|.02,.52 .32,.5", "=": ".46|.03,.36 .44,.35;.03,.64 .44,.63", "$": ".52|.48,.18 .3,.06 .08,.14 .08,.34 .28,.48 .48,.62 .46,.86 .24,.95 .02,.84;.28,-.1 .26,1.1",
  "¢": ".58|.56,.2 .36,.08 .1,.26 .04,.56 .16,.86 .38,.94 .57,.8;.4,-.12 .28,1.12",
  "(": ".26|.22,-.05 .04,.4 .22,1.08", ")": ".26|.04,-.05 .22,.4 .04,1.08", '"': ".26|.06,0 .05,.22;.2,0 .19,.22", "«": ".44|.2,.3 .04,.54! .2,.78;.4,.3 .24,.54! .4,.78", "»": ".44|.04,.3 .2,.54! .04,.78;.24,.3 .4,.54! .24,.78", "·": ".2|.09,.5 .1,.56",
};
const BASE: Record<string, [string, string]> = { Á: ["A", "'"], É: ["E", "'"], Í: ["I", "'"], Ó: ["O", "'"], Ú: ["U", "'"], Ñ: ["N", "~"], Ü: ["U", ":"] };
const parsed = new Map<string, { w: number; s: P[][] }>();
function glyph(ch: string) {
  let g = parsed.get(ch);
  if (g) return g;
  if (ch === " ") return { w: 0.22, s: [] };
  const [w, d] = (G[ch] ?? G["-"]).split("|");
  g = { w: +w, s: d.split(";").map((t) => t.split(" ").map((q) => { const e = q.endsWith("!"); const [x, y] = q.replace("!", "").split(",").map(Number); return (e ? [x, y, 1] : [x, y]) as P; })) };
  parsed.set(ch, g);
  return g;
}
export interface Lettering { size: number; weight?: number; color?: string; gap?: number; seed?: number; jitter?: number; /** Reconocer trozos de código y dejarlos en letra de máquina. */ code?: boolean }
const CODE = /(console\.log(?:\([^)]*\))?|\blet \w+(?: =)?|\bfacturado\b|\bundefined\b)/;
/** Una palabra o un trozo de código (el código conserva sus minúsculas). */
interface Piece { t: string; code: boolean; w: number }
const mono = (s: number) => `${s * 1.55}px VT323, monospace`;
let ruler: Ctx | null = null;
export function wordWidth(t: string, o: Lettering, code = false): number {
  if (code) {
    ruler ??= document.createElement("canvas").getContext("2d")!;
    ruler.font = mono(o.size);
    return ruler.measureText(t).width;
  }
  let w = 0;
  for (const ch of t.toUpperCase()) w += (glyph(BASE[ch]?.[0] ?? ch).w + (o.gap ?? 0.17)) * o.size;
  return w - (o.gap ?? 0.17) * o.size;
}
export function word(c: Ctx, t: string, x: number, y: number, o: Lettering, code = false): number {
  if (code) {
    c.font = mono(o.size); c.fillStyle = o.color ?? K; c.textBaseline = "alphabetic";
    c.fillText(t, x, y + o.size * 1.0);
    return wordWidth(t, o, true);
  }
  const r = rng((o.seed ?? 1) * 977 + t.length * 31 + Math.round(x));
  const w = o.size * (o.weight ?? 0.13), j = o.jitter ?? 1;
  const x0 = x;
  for (const ch of t.toUpperCase()) {
    const [b, acc] = BASE[ch] ?? [ch, ""];
    const g = glyph(b);
    const dy = (r() - 0.5) * 0.05 * o.size * j, rot = (r() - 0.5) * 0.05 * j, k = 1 + (r() - 0.5) * 0.06 * j;
    c.save(); c.translate(x, y + dy); c.rotate(rot); c.scale(k, k);
    const z = o.size;
    g.s.forEach((s, i) => stroke(c, o.color ?? K, w, s.map((p) => [p[0] * z, p[1] * z, p[2]] as P), "firme", i + x));
    if (acc === "'") stroke(c, o.color ?? K, w, [[(g.w / 2 + 0.12) * z, -0.28 * z], [(g.w / 2 - 0.03) * z, -0.1 * z]], "sale");
    if (acc === "~") stroke(c, o.color ?? K, w * 0.9, [[0.1 * z, -0.12 * z], [0.24 * z, -0.24 * z], [0.38 * z, -0.12 * z], [0.52 * z, -0.24 * z]], "firme");
    c.restore();
    x += (g.w + (o.gap ?? 0.17)) * o.size;
  }
  return x - x0 - (o.gap ?? 0.17) * o.size;
}
function pieces(text: string, o: Lettering): Piece[] {
  return (o.code ? text.split(CODE) : [text]).flatMap((s, i): Piece[] => i % 2
    ? [{ t: s, code: true, w: wordWidth(s, o, true) }]
    : s.split(" ").filter(Boolean).map((t) => ({ t, code: false, w: wordWidth(t, o) })));
}
/** Reparte el texto en líneas de ancho máximo, equilibradas. */
export function layout(text: string, max: number, o: Lettering) {
  const sp = o.size * 0.56, all = pieces(text, o);
  const go = (m: number) => {
    const L: Piece[][] = [[]]; let w = 0;
    for (const p of all) {
      const glue = p.t.length < 2 && /[.,:;)]/.test(p.t) ? sp * 0.2 : sp;
      if (w && w + glue + p.w > m) { L.push([]); w = 0; }
      L[L.length - 1].push(p); w += (w ? glue : 0) + p.w;
    }
    return L;
  };
  const n = go(max).length; let m = max;
  while (m > 60 && go(m - 8).length === n && Math.max(...all.map((p) => p.w)) < m - 8) m -= 8;
  const lines = go(m).map((l) => ({ l, w: l.reduce((a, p) => a + p.w, 0) + l.slice(1).reduce((a, p) => a + (p.t.length < 2 && /[.,:;)]/.test(p.t) ? sp * 0.2 : sp), 0) }));
  const lh = o.size * 1.52;
  return { lines, w: Math.max(...lines.map((l) => l.w)), h: lines.length * lh - o.size * 0.5, lh, sp };
}
export function text(c: Ctx, t: string, cx: number, y: number, max: number, o: Lettering, align: "c" | "l" = "c") {
  const b = layout(t, max, o);
  b.lines.forEach((ln, i) => {
    let x = align === "c" ? cx - ln.w / 2 : cx;
    for (const p of ln.l) {
      if (p !== ln.l[0]) x += p.t.length < 2 && /[.,:;)]/.test(p.t) ? b.sp * 0.2 : b.sp;
      word(c, p.t, x, y + i * b.lh, { ...o, seed: (o.seed ?? 1) + i }, p.code);
      x += p.w;
    }
  });
  return b;
}
/** Globo de diálogo con rabillo hacia (tx, ty). Devuelve su caja. */
export function balloon(c: Ctx, t: string, cx: number, cy: number, max: number, tail: [number, number] | null, o: Lettering, fillColor = "#000") {
  const b = layout(t, max, o);
  const rx = b.w / 2 + o.size * 1.95, ry = b.h / 2 + o.size * 1.25;
  const pts: P[] = [];
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2, q = 0.62;
    const s = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), q);
    const w = 1 + 0.014 * Math.sin(i * 2.3 + b.w);
    pts.push([cx + s(Math.cos(a)) * rx * w, cy + s(Math.sin(a)) * ry * w]);
  }
  const body = closed(pts);
  let tp: Path2D | null = null;
  if (tail) {
    const an = Math.atan2(tail[1] - cy, tail[0] - cx), wd = o.size * 0.95;
    const ex = cx + Math.cos(an) * rx * 0.55, ey = cy + Math.sin(an) * ry * 0.55, nx = -Math.sin(an) * wd, ny = Math.cos(an) * wd;
    const mx = (ex + tail[0]) / 2 + nx * 0.7, my = (ey + tail[1]) / 2 + ny * 0.7;
    tp = closed([[ex + nx, ey + ny, 1], [mx + nx * 0.5, my + ny * 0.5], [tail[0], tail[1], 1], [mx - nx * 0.45, my - ny * 0.45], [ex - nx, ey - ny, 1]]);
  }
  c.strokeStyle = K; c.lineWidth = 7; c.lineJoin = "round";
  if (tp) c.stroke(tp);
  c.save(); c.translate(1.5, 2.5); c.stroke(body); c.restore();
  c.lineWidth = 4.5; c.stroke(body);
  c.fillStyle = fillColor;
  c.fill(body); if (tp) c.fill(tp);
  text(c, t, cx, cy - b.h / 2, max, o);
  return { x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2 };
}
