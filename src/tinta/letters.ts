// Rotulado a mano: cada letra es un esqueleto que se repasa con el pincel. Es la voz de las personas;
// la de la máquina es la letra de teletipo (Courier Prime).
// Formato: ancho | trazo ; trazo — puntos x,y con "!" donde hay esquina. y=0 arriba, y=1 línea base.
import { closed, K, outline, PAPER, rng, stroke, type Ctx, type P, type XY } from "./ink";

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
  "'": ".14|.07,0 .05,.22", ";": ".16|.08,.38 .09,.45;.1,.9 .09,1.04 .02,1.16", "/": ".46|.42,-.05 .03,1.08", "+": ".46|.23,.28 .23,.76;.03,.52 .43,.51",
  "%": ".66|.56,0 .1,1;.16,.04 .04,.16 .14,.3 .26,.18 .16,.04;.5,.68 .4,.82 .5,.98 .62,.84 .5,.68", "<": ".44|.4,.22 .04,.52! .4,.82", ">": ".44|.04,.22 .4,.52! .04,.82",
  _: ".5|0,1.1 .5,1.1", "*": ".36|.18,.1 .18,.5;.02,.2 .34,.4;.34,.2 .02,.4", "#": ".6|.2,.08 .12,.94;.46,.06 .38,.92;.04,.36 .58,.33;.02,.68 .55,.65",
  "&": ".66|.6,1 .16,.36 .14,.1 .3,0 .42,.12 .36,.34 .08,.6 .04,.84 .2,1 .42,.9 .58,.6", "º": ".24|.12,0 .03,.1 .12,.22 .21,.1 .12,0", "ª": ".24|.12,0 .03,.1 .12,.22 .21,.1 .12,0;.02,.34 .22,.34",
  "—": ".6|.02,.52 .58,.5", "[": ".22|.18,-.04 .04,-.04! .04,1.08! .18,1.08", "]": ".22|.04,-.04 .18,-.04! .18,1.08! .04,1.08",
};
const BASE: Record<string, [string, string]> = { Á: ["A", "'"], É: ["E", "'"], Í: ["I", "'"], Ó: ["O", "'"], Ú: ["U", "'"], Ñ: ["N", "~"], Ü: ["U", ":"] };
const parsed = new Map<string, { w: number; s: P[][] }>();
function glyph(ch: string) {
  let g = parsed.get(ch);
  if (g) return g;
  if (ch === " ") return { w: 0.22, s: [] };
  if (!G[ch] && import.meta.env.DEV) console.warn(`Falta la letra "${ch}" en el rotulado`);
  const [w, d] = (G[ch] ?? G["-"]).split("|");
  g = { w: +w, s: d.split(";").map((t) => t.split(" ").map((q) => { const e = q.endsWith("!"); const [x, y] = q.replace("!", "").split(",").map(Number); return (e ? [x, y, 1] : [x, y]) as P; })) };
  parsed.set(ch, g);
  return g;
}
export interface Lettering { size: number; weight?: number; color?: string; gap?: number; seed?: number; jitter?: number; slant?: number }
/** Una palabra: normal, con fuerza (*así*) o dicha por la máquina (`así`). */
interface Piece { t: string; kind: "" | "*" | "`"; w: number; tight?: boolean }
const mono = (s: number) => `700 ${s * 1.5}px "Courier Prime", Courier, monospace`;
let ruler: Ctx | null = null;
/** Parejas que dejan un hueco si no se arriman. */
const KERN: Record<string, number> = { LT: -0.2, LV: -0.2, LY: -0.2, TA: -0.13, AT: -0.13, VA: -0.13, AV: -0.13, YA: -0.13, AY: -0.13, FA: -0.1, PA: -0.1, TO: -0.05, LO: -0.04, RT: -0.05, "L'": -0.1, "T.": -0.1, "A'": -0.05 };
const kern = (a: string | undefined, b: string) => (a ? KERN[(BASE[a]?.[0] ?? a) + (BASE[b]?.[0] ?? b)] ?? 0 : 0);
/** Los puntos suspensivos son tres puntos juntos. */
const chars = (t: string) => [...t.toUpperCase().replace(/…/g, "...")];
export function wordWidth(t: string, o: Lettering, kind: Piece["kind"] = ""): number {
  if (kind === "`") { ruler ??= document.createElement("canvas").getContext("2d")!; ruler.font = mono(o.size); return ruler.measureText(t).width; }
  const gap = o.gap ?? 0.17;
  let w = 0, prev: string | undefined;
  for (const ch of chars(t)) { w += (glyph(BASE[ch]?.[0] ?? ch).w + gap + kern(prev, ch)) * o.size; prev = ch; }
  return (w - gap * o.size) * (kind === "*" ? 1.06 : 1);
}
/** Para `tools/tinta/letra.mjs`: avisa de cada palabra rotulada y su tamaño. */
export const spy: { on?: (t: string, size: number, c: Ctx) => void } = {};
export function word(c: Ctx, t: string, x: number, y: number, o: Lettering, kind: Piece["kind"] = ""): number {
  if (kind !== "`") spy.on?.(t, o.size, c);
  if (kind === "`") {
    c.font = mono(o.size); c.fillStyle = o.color ?? K; c.textBaseline = "alphabetic";
    c.fillText(t, x, y + o.size);
    return wordWidth(t, o, kind);
  }
  const z = o.size * (kind === "*" ? 1.06 : 1), gap = o.gap ?? 0.17, r = rng((o.seed ?? 1) * 977 + t.length * 31 + Math.round(x));
  const w = z * (o.weight ?? 0.13) * (kind === "*" ? 1.55 : 1), j = o.jitter ?? 1, col = o.color ?? K, x0 = x;
  let prev: string | undefined;
  for (const ch of chars(t)) {
    const [b, acc] = BASE[ch] ?? [ch, ""], g = glyph(b); x += kern(prev, ch) * z; prev = ch;
    const dy = (r() - 0.5) * 0.05 * z * j, rot = (r() - 0.5) * 0.05 * j, k = 1 + (r() - 0.5) * 0.06 * j;
    c.save(); c.translate(x, y + dy - (kind === "*" ? o.size * 0.03 : 0)); c.rotate(rot); if (o.slant) c.transform(1, 0, -o.slant, 1, o.slant * z, 0); c.scale(k, k);
    g.s.forEach((s, i) => stroke(c, col, w, s.map((p) => [p[0] * z, p[1] * z, p[2]] as P), "firme", i + x));
    if (acc === "'") stroke(c, col, w, [[(g.w / 2 + 0.12) * z, -0.28 * z], [(g.w / 2 - 0.03) * z, -0.1 * z]], "sale");
    if (acc === "~") stroke(c, col, w * 0.9, [[0.1 * z, -0.12 * z], [0.24 * z, -0.24 * z], [0.38 * z, -0.12 * z], [0.52 * z, -0.24 * z]], "firme");
    if (acc === ":") for (const q of [0.2, 0.42]) stroke(c, col, w * 1.1, [[q * z, -0.2 * z], [(q + 0.02) * z, -0.13 * z]], "firme");
    c.restore();
    x += (g.w + gap) * z;
  }
  return x - x0 - gap * z;
}
function pieces(text: string, o: Lettering): Piece[] {
  let open = true; // hay un espacio antes de lo que viene
  return text.split(/(\*[^*]+\*|`[^`]+`)/).flatMap((s): Piece[] => {
    if (!s) return []; const k = s[0] === "*" || s[0] === "`" ? (s[0] as "*" | "`") : "", raw = k ? s.slice(1, -1) : s, first = !open && !/^\s/.test(raw); open = !k && /\s$/.test(raw);
    return raw.split(" ").filter(Boolean).map((t, i) => ({ t, kind: k, w: wordWidth(t, o, k), tight: i === 0 && first }));
  });
}
/** Lo pegado en el original (un punto tras una palabra fuerte, un «¿» delante) sigue pegado y no salta de línea. */
const glue = (p: Piece, sp: number) => (p.tight ? sp * 0.18 : sp);
/** Reparte el texto en líneas de ancho máximo, equilibradas. */
export function layout(text: string, max: number, o: Lettering) {
  const sp = o.size * 0.56, all = pieces(text, o);
  const go = (m: number) => {
    const L: Piece[][] = [[]]; let w = 0;
    for (const [i, p] of all.entries()) {
      const g = glue(p, sp); let tail = 0; for (let j = i + 1; all[j]?.tight; j++) tail += glue(all[j], sp) + all[j].w;
      if (w && !p.tight && w + g + p.w + tail > m) { L.push([]); w = 0; }
      L[L.length - 1].push(p); w += (w ? g : 0) + p.w;
    }
    return L;
  };
  const n = go(max).length, widest = Math.max(1, ...all.map((p) => p.w));
  let m = max;
  while (m > 60 && go(m - 8).length === n && widest < m - 8) m -= 8;
  const lines = go(m).map((l) => ({ l, w: l.reduce((a, p) => a + p.w, 0) + l.slice(1).reduce((a, p) => a + glue(p, sp), 0) }));
  const lh = o.size * 1.52;
  return { lines, w: Math.max(...lines.map((l) => l.w)), h: lines.length * lh - o.size * 0.5, lh, sp };
}
export type Block = ReturnType<typeof layout>;
export function text(c: Ctx, t: string, cx: number, y: number, max: number, o: Lettering, align: "c" | "l" = "c", shown = 1e9): Block {
  const b = layout(t, max, o); let n = 0;
  b.lines.forEach((ln, i) => {
    let x = align === "c" ? cx - ln.w / 2 : cx;
    ln.l.forEach((p, j) => { if (j) x += glue(p, b.sp); if (n++ < shown) word(c, p.t, x, y + i * b.lh, { ...o, seed: (o.seed ?? 1) + i }, p.kind); x += p.w; });
  });
  return b;
}

export type Voice = "habla" | "grito" | "susurro" | "radio";
/** Media anchura y media altura del globo de un texto. */
export function balloonSize(b: Block, size: number, voice: Voice = "habla"): XY { const k = voice === "grito" ? 1.5 : voice === "radio" ? 1.15 : 1; return [b.w / 2 + size * 1.95 * k, b.h / 2 + size * 1.25 * k]; }
/** Globo de diálogo con rabillo hacia (tx, ty). */
export function balloon(c: Ctx, t: string, cx: number, cy: number, max: number, tail: XY | null, o: Lettering, fillColor = PAPER, voice: Voice = "habla", shown?: number) {
  const b = layout(t, max, o), [rx, ry] = balloonSize(b, o.size, voice), pts: P[] = [];
  const s = (v: number, q: number) => Math.sign(v) * Math.pow(Math.abs(v), q);
  if (voice === "grito" || voice === "radio") {
    const n = Math.round((rx + ry) / (voice === "grito" ? 15 : 11)) * 2, r = rng(Math.round(b.w));
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = i % 2 ? (voice === "grito" ? 0.84 - r() * 0.06 : 0.95) : 1 + (voice === "grito" ? r() * 0.12 : 0.03); pts.push([cx + s(Math.cos(a), 0.7) * rx * q, cy + s(Math.sin(a), 0.7) * ry * q, 1]); }
  } else for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2, w = 1 + 0.014 * Math.sin(i * 2.3 + b.w); pts.push([cx + s(Math.cos(a), 0.62) * rx * w, cy + s(Math.sin(a), 0.62) * ry * w]); }
  const body = closed(pts);
  let tp: Path2D | null = null;
  if (tail) {
    const an = Math.atan2(tail[1] - cy, tail[0] - cx), wd = o.size * 0.95, ex = cx + Math.cos(an) * rx * 0.55, ey = cy + Math.sin(an) * ry * 0.55, nx = -Math.sin(an) * wd, ny = Math.cos(an) * wd;
    const mx = (ex + tail[0]) / 2 + nx * 0.7, my = (ey + tail[1]) / 2 + ny * 0.7;
    tp = voice === "radio"
      ? closed([[ex + nx, ey + ny, 1], [mx + nx * 1.1, my + ny * 1.1, 1], [mx - nx * 0.1, my - ny * 0.1, 1], [tail[0], tail[1], 1], [mx - nx * 1.5, my - ny * 1.5, 1], [mx - nx * 0.5, my - ny * 0.5, 1], [ex - nx, ey - ny, 1]])
      : closed([[ex + nx, ey + ny, 1], [mx + nx * 0.5, my + ny * 0.5], [tail[0], tail[1], 1], [mx - nx * 0.45, my - ny * 0.45], [ex - nx, ey - ny, 1]]);
  }
  c.strokeStyle = K; c.lineWidth = 7; c.lineJoin = "round"; c.lineCap = "round";
  if (voice === "susurro") c.setLineDash([2, 13]);
  if (tp) c.stroke(tp);
  c.save(); c.translate(1.5, 2.5); c.stroke(body); c.restore();
  c.lineWidth = 4.5; c.stroke(body);
  c.setLineDash([]);
  c.fillStyle = fillColor;
  c.fill(body); if (tp) c.fill(tp);
  text(c, t, cx, cy - b.h / 2, max, o, "c", shown);
}
/** Cartela de narrador o rótulo de lugar: caja recta con sombra corrida. */
export function captionSize(b: Block, size: number): XY { return [b.w + size * 1.8, b.h + size * 1.7]; }
export function caption(c: Ctx, t: string, x: number, y: number, max: number, o: Lettering, color: string) {
  const b = layout(t, max, o), [w, h] = captionSize(b, o.size), q: P[] = [[x, y, 1], [x + w, y - 2, 1], [x + w + 1, y + h, 1], [x - 1, y + h + 1, 1]];
  c.save(); c.translate(6, 7); c.fillStyle = K; c.fill(closed(q)); c.restore();
  c.fillStyle = color; c.fill(closed(q)); outline(c, q, 5, K, 2, [-0.5, -0.8], 0.75);
  text(c, t, x + o.size * 0.9, y + o.size * 0.85, max, o, "l");
}
/** Onomatopeya: letras gordas con sombra corrida. */
export function boom(c: Ctx, t: string, x: number, y: number, size: number, rot: number, col: string, arc = 0, shade = K) {
  c.save(); c.translate(x, y); c.rotate(rot);
  for (const [w, dx, dy, k] of [[0.5, 7, 9, shade], [0.46, 0, 0, K], [0.24, 0, 0, col]] as const) {
    let px = 0;
    [...t].forEach((ch, i) => { const z = size * (1 + 0.13 * Math.sin(i * 2.1 + 1)), yy = -Math.sin((i / Math.max(1, t.length - 1)) * Math.PI) * arc; word(c, ch, px + dx, yy + dy + (i % 2) * size * 0.08 - (z - size) / 2, { size: z, weight: w, color: k, seed: i, jitter: 2 }); px += wordWidth(ch, { size: z }) + size * 0.36; });
  }
  c.restore();
}
