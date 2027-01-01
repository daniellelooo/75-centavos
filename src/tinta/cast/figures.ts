// El reparto de cuerpo entero. La cabeza es la misma del retrato, dibujada en pequeño con la línea más gorda; el cuerpo
// lleva la misma ropa y los mismos colores. Origen entre los pies, unas 620 unidades de alto, tres cuartos a la derecha.
import { at, clip, closed, cold, fill, hatch, hot, ink, K, outline, PAPER, pen, sample, skin, stroke, type Ctx, type P, type XY } from "../ink";
import { cup, umbrella } from "../props/things";
import { azafataHead, brandtHead, ruizHead } from "./extras";
import { fentonHead } from "./fenton";
import type { Mood, Pose } from "./face";
import { gradyHead } from "./grady";
import { halstonHead } from "./halston";
import { hombreHead } from "./hombre";
import { ibarraHead } from "./ibarra";
import { noraBack, noraHead } from "./nora";
import { patBack, patHead } from "./pat";

export type Figure = "nora" | "pat" | "fenton" | "halston" | "ibarra" | "grady" | "hombre" | "azafata" | "ruiz" | "brandt";
export interface FigureOpts { /** Filo de papel alrededor, para fondos negros. */ rim?: boolean; mood?: Mood; look?: XY; tilt?: number; /** Detalle propio, como en los retratos. */ alt?: string }

// ------------------------------------------------------------------ herramientas
export type Head = (c: Ctx, o: Pose) => void;
/** La cabeza del retrato a escala de figura. */
export function face(c: Ctx, f: Head, x: number, y: number, k: number, o: FigureOpts, mood: Mood = "normal", tilt = 0) {
  const p = pen.k; c.save(); c.translate(x, y + 120 * k); c.rotate(o.tilt ?? tilt); c.scale(k, k); c.translate(0, -120); pen.k = 1.75;
  f(c, { mood: o.mood ?? mood, look: o.look, alt: o.alt }); pen.k = p; c.restore();
}
const S = (c: Ctx, col: string, pts: P[], w = 5.6, seed = 1) => { fill(c, col, pts); outline(c, pts, w, K, seed, [-0.5, -0.8], 0.6); };
const dot = (c: Ctx, col: string, x: number, y: number, r: number) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** Un tubo con grosor propio en cada punto: mangas, perneras, piernas. Da los dos bordes y el contorno cerrado. */
function tube(p: XY[], w: number[], cap = true) {
  const s = sample(p, 12), n = s.length, d = [0]; for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const q = [0]; for (let i = 1; i < p.length; i++) q.push(q[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = q[q.length - 1], L: XY[] = [], R: XY[] = [];
  for (let i = 0; i < n; i++) {
    const t = (d[i] / d[n - 1]) * T; let j = 0; while (j < p.length - 2 && t > q[j + 1]) j++; const u = Math.min(1, (t - q[j]) / (q[j + 1] - q[j] || 1)), h = (w[j] + (w[j + 1] - w[j]) * u) / 2;
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([s[i][0] + nx * h, s[i][1] + ny * h]); R.push([s[i][0] - nx * h, s[i][1] - ny * h]);
  }
  const g = s[0], e = s[1], m = Math.hypot(e[0] - g[0], e[1] - g[1]) || 1, top: P[] = cap ? [[g[0] - ((e[0] - g[0]) / m) * w[0] * 0.42, g[1] - ((e[1] - g[1]) / m) * w[0] * 0.42]] : [];
  const out: P[] = [...top, ...L.slice(0, -1).map((v) => [v[0], v[1]] as P), [L[n - 1][0], L[n - 1][1], 1], [R[n - 1][0], R[n - 1][1], 1], ...R.slice(0, -1).reverse().map((v) => [v[0], v[1]] as P)];
  return { out, L, R };
}
interface Limb { /** Lado en sombra: izquierda o derecha según avanza el brazo. */ dark?: "L" | "R"; shade?: number; cuff?: string; fold?: boolean; w?: number; /** Cerrar también el hombro. */ open?: boolean; dark2?: "L" | "R" }
/** Manga o pernera: color, sombra de un lado, pliegues en el codo y puño. */
function limb(c: Ctx, col: string, p: XY[], w: number[], o: Limb = {}) {
  const { out, L, R } = tube(p, w), side = o.dark === "R" ? R : L, other = o.dark === "R" ? L : R, k = o.shade ?? 0.34; fill(c, col, out);
  clip(c, closed(out), () => {
    if (k) { const a: P[] = side.map(([x, y]) => [x, y]), b: P[] = side.map(([x, y], i) => { const q = k * (0.7 + 0.45 * Math.sin((i / side.length) * 3.1)); return [x + (other[i][0] - x) * q, y + (other[i][1] - y) * q] as P; }); fill(c, K, [...a, ...b.reverse()]); }
    if (o.fold !== false && p.length > 2) { const [ex, ey] = p[1], a = Math.atan2(p[2][1] - p[0][1], p[2][0] - p[0][0]); for (const [r, d, l] of [[0.2, -6, 11], [-0.35, 7, 9]] as const) stroke(c, K, 3.4, [[ex + Math.cos(a) * d - 3, ey + Math.sin(a) * d - l * 0.3], [ex + Math.cos(a + r) * (d + l * 0.5), ey + Math.sin(a + r) * (d + l * 0.5)], [ex + Math.cos(a + r) * (d + l), ey + Math.sin(a + r) * (d + l)]], "sale"); }
    if (o.cuff) { const n = L.length, m = n - 2; fill(c, o.cuff, [[L[n - 1][0], L[n - 1][1], 1], [R[n - 1][0], R[n - 1][1], 1], [(R[m][0] + R[n - 1][0]) / 2, (R[m][1] + R[n - 1][1]) / 2, 1], [(L[m][0] + L[n - 1][0]) / 2, (L[m][1] + L[n - 1][1]) / 2, 1]]); stroke(c, K, 3.6, [[(R[m][0] + R[n - 1][0]) / 2, (R[m][1] + R[n - 1][1]) / 2], [(L[m][0] + L[n - 1][0]) / 2, (L[m][1] + L[n - 1][1]) / 2]], "firme"); }
  });
  if (o.open === false) { outline(c, out, o.w ?? 5.4, K, out.length, [-0.5, -0.8], 0.6); return; }
  const n = L.length, near = p[0][0] < 0, line = (q: XY[], from: number) => stroke(c, K, o.w ?? 5.2, q.slice(from), from ? "entra" : "firme", near ? 2 : 3), skip = Math.max(1, Math.round(n * 0.2)); line(near ? L : R, 0); line(near ? R : L, skip); stroke(c, K, o.w ?? 5.2, [L[n - 1], R[n - 1]], "firme");
}
/** Brazo muy doblado: el antebrazo se dibuja encima del brazo, con el codo redondo. */
const bent = (c: Ctx, col: string, a: XY, e: XY, h: XY, w: [number, number, number], o: Limb = {}) => { limb(c, col, [a, e], [w[0], w[1]], { ...o, cuff: undefined }); const r = w[1] / 2; c.fillStyle = K; c.beginPath(); c.arc(e[0], e[1], r + 2.6, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(e[0], e[1], r - 2.4, 0, 7); c.fill(); limb(c, col, [e, h], [w[1], w[2]], { ...o, open: false, dark: o.dark2 ?? o.dark }); };
type Grip = "suelta" | "cadera" | "puño" | "dedo" | "abierta" | "solapa";
/** Manos de cinco dedos. En su sistema los dedos apuntan hacia abajo. */
function hand(c: Ctx, x: number, y: number, a: number, g: Grip, tone = 0, k = 1, flip = false) {
  at(c, x, y, k, () => {
    const col = (p: P[], w = 4.6) => { fill(c, PAPER, p); if (tone) fill(c, skin(tone), p); outline(c, p, w, K, p.length, [-0.5, -0.8], 0.62); }, l = (p: P[], w = 2.9) => stroke(c, K, w, p, "ambos", p.length);
    if (g === "suelta") { col([[-9, -12], [9, -12], [13, 4], [12, 17], [8, 30], [1, 34], [-7, 31], [-12, 18], [-12, 2]]); col([[9, -6], [17, 3], [18, 16], [13, 20], [9, 12]], 3.8); l([[-4, 14], [-4, 23], [-2, 31]]); l([[3, 15], [4, 24], [4, 31]]); }
    else if (g === "cadera") { col([[-10, -10], [10, -10], [13, 6], [12, 22], [7, 31], [-1, 33], [-8, 29], [-12, 16]]); l([[-5, 12], [-4, 22], [-2, 30]]); l([[2, 12], [3, 22], [4, 30]]); l([[8, 10], [9, 18], [9, 25]]); }
    else if (g === "puño") { col([[-12, -11], [8, -13], [15, -3], [16, 10], [9, 19], [-7, 19], [-15, 9]]); for (const q of [-6, 1, 8]) l([[q, 4], [q + 1, 11], [q, 18]]); col([[-13, -6], [-2, -4], [7, 1], [5, 8], [-6, 7], [-14, 3]], 3.6); }
    else if (g === "dedo") { col([[-4, 8], [6, 8], [7, 34], [3, 42], [-3, 41], [-5, 32]], 4.2); col([[-12, -11], [8, -12], [15, -2], [15, 11], [7, 18], [-8, 17], [-14, 8]]); l([[8, 4], [9, 11], [8, 17]]); col([[-13, -6], [-3, -3], [5, 3], [3, 9], [-7, 7], [-14, 3]], 3.6); }
    else if (g === "abierta") { col([[-10, -11], [9, -11], [13, 2], [22, 15], [20, 21], [13, 18], [12, 32], [6, 38], [2, 33], [-1, 40], [-6, 39], [-7, 31], [-13, 33], [-15, 26], [-13, 8]]); l([[-5, 16], [-5, 24], [-6, 31]]); l([[3, 16], [3, 24], [2, 31]]); }
    else { col([[-12, -10], [6, -13], [15, -5], [16, 8], [8, 15], [-6, 16], [-14, 7]]); l([[-9, 0], [0, -3], [12, -2]]); l([[-10, 6], [0, 3], [13, 5]]); }
  }, a, flip);
}
const shoe = (c: Ctx, x: number, col = K, k = 1, dir = 1) => at(c, x, 0, k, () => { S(c, col, [[-19, -16], [-8, -23], [8, -20], [22, -13], [37, -9], [44, -1], [43, 4, 1], [-20, 4, 1]], 4.6, 2); if (col === K) stroke(c, PAPER, 3, [[10, -12], [22, -9], [33, -4]], "ambos"); else { stroke(c, K, 3, [[-4, -20], [6, -13], [18, -11]], "ambos"); } stroke(c, K, 5, [[-20, 3], [10, 4], [43, 3]], "firme"); }, 0, dir < 0);
const pump = (c: Ctx, x: number, col: string, dir = 1) => at(c, x, 0, 1, () => { S(c, col, [[-15, -19, 1], [-4, -14], [10, -12], [24, -11], [35, -4], [35, 2, 1], [6, 2], [-4, -4], [-9, 3, 1], [-15, 3, 1]], 4.2, 3); }, 0, dir < 0);
/** Pierna desnuda o con media. */
const leg = (c: Ctx, tone: number, p: XY[], w: number[]) => { const { out, L, R } = tube(p, w, false); fill(c, PAPER, out); if (tone) fill(c, skin(tone), out); clip(c, closed(out), () => fill(c, K, [...L.map(([x, y]) => [x, y] as P), ...L.map(([x, y], i) => [x + (R[i][0] - x) * 0.26, y + (R[i][1] - y) * 0.26] as P).reverse()])); outline(c, out, 4.8, K, 3, [-0.5, -0.8], 0.6); };
/** Pantalón recto o de campana: dos perneras con su raya. */
function pants(c: Ctx, col: string, hip: number, waist: number, foot: number, hem = 4, o: { line?: string; shade?: boolean } = {}) {
  const near: P[] = [[-hip, waist], [6, waist], [4, waist + 74], [-hip * 0.16, -130], [-hip * 0.16 + hem * 0.5, -14, 1], [-foot, -12, 1], [-hip - 2, -130], [-hip - 4, waist + 60]], far: P[] = [[-6, waist], [hip, waist], [hip + 4, waist + 60], [hip + 2, -130], [foot, -10, 1], [hip * 0.24 - hem * 0.2, -12, 1], [hip * 0.24, -130], [0, waist + 74]];
  for (const [p, s] of [[far, 2], [near, 1]] as [P[], number][]) {
    fill(c, col, p);
    if (o.shade) clip(c, closed(p), () => fill(c, K, s === 1 ? [[-hip - 20, waist, 1], [-hip + 14, waist, 1], [-hip + 18, -130], [-foot + 16, -8, 1], [-foot - 20, -8, 1], [-hip - 20, -130]] : [[-10, waist, 1], [14, waist + 20, 1], [hip * 0.24 + 14, -130], [hip * 0.24 + 12, -8, 1], [-10, -8, 1]]));
    outline(c, p, 5.4, K, s, [-0.5, -0.8], 0.6);
  }
  const l = o.line ?? cold(), m = -(hip + foot) * 0.29; stroke(c, l, 3.6, [[m + 2, waist + 40], [m, -140], [m - (foot - hip) * 0.4, -24]], "ambos", 2); stroke(c, l, 3.6, [[-m * 1.06, waist + 40], [-m * 1.14, -140], [-m * 1.2 + (foot - hip) * 0.4, -24]], "ambos", 3);
}
/** Camisa blanca con su sombra y dos puntas de cuello. */
const shirt = (c: Ctx, top: number, w: number, deep: number) => { fill(c, PAPER, [[-w, top, 1], [w, top, 1], [2, top + deep, 1]]); };
const tips = (c: Ctx, y: number, k = 1, col = PAPER) => { for (const [p, s] of [[[[-24, -13, 1], [-39, 3], [-41, 25, 1], [-16, 18], [1, 8, 1], [-12, -2]], 1], [[[25, -13, 1], [40, 3], [44, 24, 1], [20, 18], [1, 8, 1], [14, -2]], 2]] as [P[], number][]) S(c, col, p.map(([a, b, q]) => [a * k, y + b * k, q] as P), 4.4, s); };
const neck = (c: Ctx, y0: number, y1: number, w: number, tone = 0.2) => { const p: P[] = [[-w, y0, 1], [-w - 1, y1 - 8], [0, y1 + 8], [w + 2, y1 - 8], [w + 1, y0, 1]]; fill(c, PAPER, p); fill(c, skin(tone), p); fill(c, K, [[-w - 1, y0, 1], [w + 2, y0, 1], [w - 3, y0 + 16], [4, y0 + 24], [-7, y1 + 6], [-w - 1, y1, 1]]); };

// ----------------------------------------------------------------------- reparto
type Draw = (c: Ctx, o: FigureOpts) => void;
const DRAW: Record<Figure, Draw> = {
  nora(c, o) {
    face(c, noraBack, 2, -542, 0.37, { tilt: 0 });
    shoe(c, -40, hot(), 1, -1); shoe(c, 46, hot()); pants(c, K, 47, -318, 82, 6);
    // brazo de allá, con la carpeta contra el costado
    const b: P[] = [[-26, -470], [-62, -456], [-76, -430], [-64, -366], [-55, -300, 1], [55, -300, 1], [60, -366], [72, -430], [62, -456], [26, -470]];
    fill(c, cold(0.95), b); clip(c, closed(b), () => { fill(c, K, [[-96, -470, 1], [-56, -446], [-42, -380], [-40, -296, 1], [-96, -296, 1]]); fill(c, K, [[-30, -474, 1], [34, -474, 1], [26, -452], [0, -442], [-26, -432], [-40, -400], [-60, -440]]); stroke(c, K, 4, [[46, -392], [30, -372], [22, -344]], "ambos"); stroke(c, K, 3.6, [[-18, -330], [2, -322], [26, -326]], "ambos"); for (let i = 0; i < 9; i++) stroke(c, K, 2.8, [[-30 + i * 10, -310], [-30 + i * 10, -302]], "firme", i); stroke(c, K, 3.4, [[-56, -312], [0, -310], [58, -313]], "firme"); }); outline(c, b, 5.6, K, 1, [-0.5, -0.8], 0.6);
    at(c, 27, -414, 0.37, () => { const q: P[] = [[-46, -32, 1], [46, -32, 1], [46, 34, 1], [-46, 34, 1]]; S(c, PAPER, q, 11); fill(c, hot(), [[-36, -22, 1], [-6, -22, 1], [-6, 18, 1], [-36, 18, 1]]); for (const y of [-12, 4, 20]) stroke(c, K, 7, [[6, y], [34, y]], "firme", y); }, 0.07);
    at(c, 68, -330, 0.92, () => { const f: P[] = [[-36, -62, 1], [20, -66, 1], [34, -52, 1], [38, 42, 1], [-34, 46, 1]]; S(c, PAPER, [[-28, -70, 1], [26, -72, 1], [32, 30, 1], [-26, 34, 1]], 4); S(c, ink(0, 0.42, 0.12), f, 5); stroke(c, K, 3.4, [[-30, -44], [0, -46], [34, -44]], "firme"); S(c, PAPER, [[-18, -28, 1], [18, -30, 1], [19, -10, 1], [-17, -8, 1]], 3.4); stroke(c, hot(), 4, [[-10, -19], [10, -20]], "firme"); }, 0.13);
    hand(c, 74, -296, 1.9, "puño", 0, 0.92); limb(c, cold(0.95), [[58, -434], [99, -374], [91, -304]], [33, 29, 24], { dark: "L", shade: 0.3, cuff: cold(0.95) });
    hand(c, -94, -302, 0.12, "suelta", 0, 0.96, true); limb(c, cold(0.95), [[-60, -438], [-88, -374], [-93, -308]], [33, 28, 23], { cuff: cold(0.95) });
    const n: P[] = [[-23, -496, 1], [-27, -474], [-24, -460], [0, -454], [25, -460], [28, -474], [25, -496, 1]]; S(c, cold(0.95), n, 5); clip(c, closed(n), () => { fill(c, K, [[-30, -500, 1], [32, -500, 1], [24, -486], [6, -478], [-6, -450, 1], [-34, -450, 1]]); for (let i = 0; i < 4; i++) stroke(c, K, 2.6, [[8 + i * 5, -476 - i], [8 + i * 5, -460]], "firme", i); });
    face(c, noraHead, 2, -542, 0.37, o, "sonrie");
  },
  pat(c, o) {
    face(c, patBack, 2, -536, 0.37, { tilt: 0 });
    leg(c, 0.42, [[-22, -170], [-23, -90], [-21, -14]], [34, 26, 17]); leg(c, 0.42, [[22, -170], [25, -90], [28, -14]], [34, 26, 17]); pump(c, -22, K, -1); pump(c, 28, K);
    const sk: P[] = [[-50, -318], [50, -318], [60, -240], [44, -132, 1], [-42, -132, 1], [-58, -240]]; S(c, K, sk); stroke(c, cold(), 3.8, [[30, -290], [42, -230], [32, -146]], "ambos"); stroke(c, cold(), 3, [[-12, -286], [-10, -220], [-10, -146]], "ambos", 2);
    const arms: [XY[], number][] = [[[[-62, -430], [-110, -374], [-62, -326]], 1], [[[62, -430], [112, -374], [64, -326]], -1]];
    const b: P[] = [[-28, -464], [-66, -450], [-80, -424], [-66, -368], [-60, -292, 1], [60, -292, 1], [66, -368], [78, -424], [66, -450], [28, -464]];
    fill(c, hot(), b); clip(c, closed(b), () => {
      fill(c, cold(0.9), [[-30, -470, 1], [-20, -400], [-8, -286, 1], [14, -286, 1], [26, -400], [34, -470, 1]]); for (let r = 0; r < 9; r++) for (let i = -2; i < 3; i++) { const x = 2 + i * 17 + (r % 2) * 8.5, y = -440 + r * 17; if (Math.abs(x - 3) < 27 - (y + 440) * 0.1) fill(c, r % 2 ? K : PAPER, [[x, y - 7.5, 1], [x + 6, y, 1], [x, y + 7.5, 1], [x - 6, y, 1]]); }
      stroke(c, K, 4.6, [[-32, -466], [-21, -400], [-9, -286]], "firme"); stroke(c, K, 4.6, [[36, -466], [27, -400], [15, -286]], "firme"); fill(c, K, [[-100, -460, 1], [-60, -440], [-46, -370], [-44, -288, 1], [-100, -288, 1]]); fill(c, K, [[-34, -470, 1], [-40, -420], [-26, -370], [-18, -400]]);
      for (const y of [-378, -344, -310]) dot(c, K, 23 - (y + 378) * 0.1, y, 3.4); for (const x of [-42, 46]) { stroke(c, K, 3.8, [[x - 13, -326], [x, -324], [x + 13, -326]], "firme"); stroke(c, K, 3, [[x - 12, -326], [x - 11, -306], [x + 10, -306], [x + 12, -326]], "firme"); }
    }); outline(c, b, 5.6, K, 1, [-0.5, -0.8], 0.6);
    for (const [p, s] of arms) { hand(c, s * -48, -320, s * -1.16, "cadera", 0.42, 0.88, s < 0); limb(c, hot(), p, [34, 29, 25], { dark: s > 0 ? "L" : "R", cuff: hot(), shade: s > 0 ? 0.36 : 0.2 }); }
    neck(c, -496, -458, 20, 0.42); tips(c, -466, 1);
    face(c, patHead, 2, -536, 0.37, o, "sonrie");
    for (const q of [[[-45, -527], [-62, -492], [-55, -455], [-36, -426], [-8, -414]], [[50, -527], [64, -496], [57, -458], [37, -426], [6, -413]]] as P[][]) { stroke(c, K, 4, q, "firme"); stroke(c, PAPER, 1.5, q, "firme"); }
  },
  fenton(c, o) {
    shoe(c, -36, hot(), 1, -1); shoe(c, 36, hot()); pants(c, K, 50, -220, 56, 2);
    const b: P[] = [[-30, -362], [-72, -346], [-98, -290], [-104, -224], [-80, -168, 1], [84, -168, 1], [106, -224], [98, -290], [72, -346], [32, -362]], tweed = cold(0.85);
    hand(c, 100, -386, 3.05, "dedo", 0, 1); bent(c, tweed, [76, -320], [132, -286], [110, -372], [40, 36, 28], { dark: "L", dark2: "R", shade: 0.26, cuff: PAPER });
    fill(c, tweed, b); hatch(c, K, b, 0.9, 13, 2, 3); hatch(c, K, b, -0.9, 20, 1.8, 5);
    clip(c, closed(b), () => {
      fill(c, hot(), [[-34, -366, 1], [-44, -270], [-30, -164, 1], [34, -164, 1], [48, -270], [38, -366, 1]]); fill(c, PAPER, [[-25, -366, 1], [-12, -320], [2, -290, 1], [16, -320], [29, -366, 1]]); stroke(c, K, 4.4, [[-26, -364], [-12, -320], [2, -290, 1], [16, -320], [30, -364]], "firme"); stroke(c, K, 3.4, [[2, -288], [4, -230], [2, -166]], "firme"); for (const y of [-264, -232, -200]) dot(c, K, 11, y, 3.6);
      fill(c, K, [[-120, -360, 1], [-84, -330], [-74, -250], [-66, -160, 1], [-120, -160, 1]]); stroke(c, cold(), 3.2, [[-28, -238], [2, -226], [34, -240]], "ambos");
    }); stroke(c, K, 5, [[-36, -360], [-46, -270], [-32, -170]], "firme"); stroke(c, K, 5, [[40, -360], [50, -270], [36, -170]], "firme"); outline(c, b, 5.6, K, 1, [-0.5, -0.8], 0.6);
    hand(c, -40, -298, -1.9, "solapa", 0, 1); bent(c, tweed, [-78, -316], [-126, -244], [-56, -288], [42, 38, 29], { cuff: PAPER, shade: 0.34 });
    neck(c, -384, -358, 19); tips(c, -362, 0.86);
    at(c, 2, -346, 0.4, () => { for (const s of [-1, 1]) { const w: P[] = [[8 * s, -12, 1], [40 * s, -28], [70 * s, -30, 1], [64 * s, 0], [72 * s, 30, 1], [40 * s, 26], [8 * s, 12, 1]]; S(c, hot(), w, 11, s + 2); for (const [x, y] of [[28, -10], [50, -12], [44, 10]]) dot(c, PAPER, x * s, y, 5.4); } S(c, hot(), [[-13, -13], [13, -13], [14, 13], [-13, 13]], 10); }, -0.06);
    face(c, fentonHead, 2, -428, 0.385, o, "sonrie");
  },
  halston(c, o) {
    at(c, 122, 4, 0.56, () => umbrella(c, false), 0.03); shoe(c, -38, K, 1.04, -1); shoe(c, 42, K, 1.04); const suit = cold(0.95); pants(c, suit, 48, -322, 60, 4, { line: K, shade: true });
    const b: P[] = [[-30, -474], [-72, -458], [-90, -430], [-72, -372], [-68, -268, 1], [-4, -262, 1], [70, -268, 1], [74, -372], [88, -430], [74, -458], [30, -474]];
    hand(c, 116, -318, 0.5, "puño", 0, 0.98); limb(c, suit, [[74, -432], [108, -376], [112, -322]], [38, 32, 27], { dark: "L", shade: 0.3, cuff: PAPER });
    fill(c, suit, b); clip(c, closed(b), () => { shirt(c, -478, 27, 130); fill(c, K, [[-110, -470, 1], [-68, -446], [-54, -370], [-50, -262, 1], [-110, -262, 1]]); stroke(c, K, 4.4, [[4, -350], [8, -306], [14, -262]], "firme"); dot(c, K, 14, -336, 4); dot(c, K, 17, -300, 4); stroke(c, K, 3.8, [[36, -312], [50, -316], [62, -314]], "firme"); stroke(c, K, 4, [[66, -392], [54, -366], [50, -338]], "ambos"); }); outline(c, b, 5.6, K, 1, [-0.5, -0.8], 0.6);
    fill(c, K, [[-46, -296, 1], [-44, -270, 1], [-24, -268, 1]]); limb(c, suit, [[-74, -432], [-110, -366], [-72, -302]], [38, 33, 28], { shade: 0.4 }); stroke(c, K, 5, [[-84, -296], [-68, -290], [-54, -300]], "firme");
    const tie: P[] = [[-7, -464, 1], [10, -464, 1], [12, -452, 1], [19, -388, 1], [3, -370, 1], [-15, -388, 1], [-8, -452, 1]]; S(c, hot(), tie, 4.6); clip(c, closed(tie), () => { for (let i = 0; i < 6; i++) { stroke(c, K, 4, [[-20, -434 + i * 13], [2, -444 + i * 13], [24, -454 + i * 13]], "firme", i); stroke(c, PAPER, 1.8, [[-20, -429 + i * 13], [2, -439 + i * 13], [24, -449 + i * 13]], "firme", i); } });
    for (const [p, s] of [[[[-33, -472, 1], [-58, -458], [-76, -424, 1], [-55, -421, 1], [-62, -408, 1], [-3, -338, 1], [-20, -404]], 1], [[[36, -472, 1], [60, -458], [80, -424, 1], [58, -421, 1], [66, -408, 1], [8, -338, 1], [25, -404]], 2]] as [P[], number][]) S(c, suit, p, 5, s);
    at(c, 52, -434, 0.44, () => { for (const s of [-1, 1]) S(c, PAPER, [[6 * s, -3, 1], [42 * s, -12, 1], [34 * s, 2], [24 * s, 8], [6 * s, 8, 1]], 8, s + 2); dot(c, hot(), 0, 1, 9); }, -0.1);
    neck(c, -500, -468, 21); tips(c, -474, 0.94); face(c, halstonHead, 2, -550, 0.37, o);
  },
  ibarra(c, o) {
    leg(c, 1, [[-20, -170], [-22, -90], [-20, -20]], [30, 25, 20]); leg(c, 1, [[20, -170], [23, -90], [26, -20]], [30, 25, 20]);
    for (const [x, d] of [[-22, -1], [26, 1]]) at(c, x, 0, 1, () => { const q: P[] = [[-15, -74, 1], [14, -74, 1], [13, -30], [22, -16], [38, -9], [42, 3, 1], [-17, 3, 1]]; S(c, K, q, 4.6); stroke(c, PAPER, 3, [[8, -62], [7, -34], [17, -14]], "ambos"); }, 0, d < 0);
    const coat: P[] = [[-28, -470], [-68, -454], [-84, -428], [-62, -352], [-76, -250], [-88, -132, 1], [90, -132, 1], [78, -250], [62, -352], [82, -428], [68, -454], [28, -470]];
    fill(c, PAPER, coat); clip(c, closed(coat), () => {
      fill(c, skin(0.3), [[-110, -470, 1], [-10, -470, 1], [2, -352], [10, -128, 1], [-110, -128, 1]]); fill(c, K, [[-110, -470, 1], [-64, -440], [-44, -352], [-54, -240], [-62, -128, 1], [-110, -128, 1]]); fill(c, K, [[4, -330, 1], [-4, -230], [-10, -128, 1], [10, -128, 1], [12, -230]]);
      stroke(c, K, 4, [[34, -326], [48, -230], [56, -140]], "entra"); stroke(c, K, 3.6, [[-24, -324], [-30, -240], [-36, -140]], "entra", 2); for (const [x, y] of [[-17, -402], [22, -404], [-15, -374], [21, -376], [-14, -306], [22, -308], [-16, -268], [24, -270]]) { dot(c, K, x, y, 5.2); dot(c, hot(), x - 0.4, y - 0.4, 3.1); }
    }); outline(c, coat, 5.6, K, 1, [-0.5, -0.8], 0.6);
    for (const s of [-1, 1]) { S(c, PAPER, [[s * 40, -318, 1], [s * 64, -310, 1], [s * 72, -262, 1], [s * 58, -262, 1]], 4, s + 2); }
    S(c, hot(), [[-63, -358], [0, -350], [63, -358], [64, -338], [0, -330], [-64, -338]], 4.6); S(c, PAPER, [[-4, -358, 1], [18, -358, 1], [18, -326, 1], [-4, -326, 1]], 4); S(c, hot(), [[14, -338, 1], [30, -340, 1], [36, -286, 1], [20, -284, 1]], 4);
    limb(c, PAPER, [[-68, -430], [-104, -364], [-68, -294]], [37, 33, 29], { shade: 0.46, cuff: PAPER }); limb(c, PAPER, [[66, -430], [104, -364], [70, -294]], [37, 33, 29], { dark: "R", shade: 0.14, cuff: PAPER });
    for (const s of [-1, 1]) S(c, PAPER, [[s * 42, -464, 1], [s * 76, -450, 1], [s * 80, -438, 1], [s * 44, -450, 1]], 4, s + 3);
    fill(c, K, [[-25, -500, 1], [-28, -466], [2, -426, 1], [30, -466], [27, -500, 1]]); for (const [p, s] of [[[[-25, -490, 1], [-46, -492], [-55, -468], [-62, -432, 1], [-34, -418, 1], [-2, -424, 1], [-20, -452]], 1], [[[28, -490, 1], [48, -492], [58, -468], [66, -432, 1], [38, -418, 1], [6, -424, 1], [25, -452]], 2]] as [P[], number][]) { S(c, PAPER, p, 5, s); if (s === 1) clip(c, closed(p), () => fill(c, K, [[-28, -494, 1], [-38, -464], [-24, -436], [-2, -420, 1], [-36, -414, 1], [-44, -440], [-42, -494, 1]])); }
    face(c, ibarraHead, 2, -540, 0.37, o);
  },
  grady(c, o) {
    shoe(c, -42, K, 1.08, -1); shoe(c, 44, K, 1.08); pants(c, K, 62, -296, 68, 2);
    const b: P[] = [[-34, -466], [-82, -448], [-102, -410], [-96, -340], [-90, -272, 1], [90, -272, 1], [98, -340], [100, -410], [82, -448], [34, -466]];
    fill(c, PAPER, b); clip(c, closed(b), () => { for (let i = -6; i < 7; i++) stroke(c, ink(0, 0.3, 0.1), 2.4, [[i * 16, -470], [i * 16 + 1, -360], [i * 16, -268]], "firme", i); fill(c, skin(0.34), [[-120, -470, 1], [-40, -460], [-24, -370], [-30, -268, 1], [-120, -268, 1]]); fill(c, K, [[-120, -460, 1], [-82, -430], [-70, -350], [-66, -268, 1], [-120, -268, 1]]); });
    fill(c, K, [[-92, -284, 1], [0, -276], [92, -284, 1], [92, -268, 1], [0, -262], [-92, -268, 1]]); S(c, cold(), [[-9, -286, 1], [13, -286, 1], [13, -264, 1], [-9, -264, 1]], 4); outline(c, b, 5.6, K, 1, [-0.5, -0.8], 0.6);
    // llavero
    stroke(c, PAPER, 4, [[62, -276], [66, -256], [60, -242]], "firme"); c.strokeStyle = PAPER; c.lineWidth = 3.4; c.beginPath(); c.arc(58, -232, 10, 0, 7); c.stroke(); for (const [a, col] of [[0.5, cold()], [1.35, PAPER], [2.2, hot()]] as const) { const X = 58 + Math.cos(a) * 10, Y = -232 + Math.sin(a) * 10; stroke(c, col, 6, [[X, Y], [58 + Math.cos(a) * 30, -232 + Math.sin(a) * 30]], "firme"); dot(c, col, X, Y, 5); }
    const tie: P[] = [[-6, -454, 1], [9, -454, 1], [7, -442, 1], [13, -350, 1], [2, -336, 1], [-9, -350, 1], [-4, -442, 1]]; S(c, K, tie, 4); clip(c, closed(tie), () => { for (let i = 0; i < 6; i++) stroke(c, cold(), 3, [[-16, -424 + i * 17], [0, -431 + i * 17], [16, -438 + i * 17]], "firme", i); });
    at(c, 52, -408, 0.38, () => { for (const [x, h, col] of [[-26, 66, hot()], [-8, 78, K], [10, 60, cold()], [27, 72, hot()]] as const) S(c, col, [[x - 6, -h, 1], [x + 6, -h, 1], [x + 6, 4, 1], [x - 6, 4, 1]], 8, x); S(c, PAPER, [[-44, -32, 1], [44, -32, 1], [42, 46, 1], [0, 58, 1], [-42, 46, 1]], 10); stroke(c, hot(), 11, [[-24, 14], [24, 14]], "firme"); });
    // brazos cruzados sobre la barriga, con la manga corta encima
    const bare = (p: XY[], dark: "L" | "R") => { const { out, L, R } = tube(p, [32, 30, 24]), d = dark === "L" ? L : R, e = dark === "L" ? R : L; fill(c, PAPER, out); fill(c, skin(0.24), out); clip(c, closed(out), () => fill(c, K, [...d.map(([x, y]) => [x, y] as P), ...d.map(([x, y], i) => [x + (e[i][0] - x) * 0.26, y + (e[i][1] - y) * 0.26] as P).reverse()])); outline(c, out, 5, K, 2, [-0.5, -0.8], 0.6); for (let i = 3; i < L.length - 1; i++) { const q = (L[i][0] + R[i][0]) / 2, r = (L[i][1] + R[i][1]) / 2; stroke(c, K, 2.2, [[q - 2, r - 4], [q + 1, r + 1]], "ambos", i); } };
    bare([[88, -412], [112, -338], [-30, -336]], "R"); bare([[-88, -412], [-114, -338], [44, -362]], "L"); hand(c, 54, -364, -1.32, "cadera", 0.24, 1.02, true);
    for (const s of [-1, 1]) { const q: P[] = [[s * 74, -450], [s * 98, -438], [s * 112, -402], [s * 116, -374, 1], [s * 80, -368, 1], [s * 76, -410]]; fill(c, PAPER, q); if (s < 0) { fill(c, skin(0.34), q); clip(c, closed(q), () => fill(c, K, [[-130, -450, 1], [-104, -420], [-100, -366, 1], [-130, -366, 1]])); } outline(c, q, 5.2, K, s + 2, [-0.5, -0.8], 0.6); }
    neck(c, -496, -460, 25, 0.3); tips(c, -466, 1.04); face(c, gradyHead, 2, -540, 0.38, o, "duda");
  },
  hombre(c, o) {
    shoe(c, -36, K, 1.04, -1); shoe(c, 40, K, 1.04); pants(c, K, 46, -322, 54, 3);
    at(c, 104, -236, 1, () => { stroke(c, K, 6, [[-16, -36], [-14, -50], [14, -50], [16, -36]], "firme"); const q: P[] = [[-54, -38, 1], [54, -40, 1], [57, 32, 1], [-57, 34, 1]]; S(c, K, q, 5); stroke(c, cold(), 3.6, [[-50, -16], [0, -18], [52, -17]], "firme"); stroke(c, cold(), 3.2, [[44, -36], [48, 0], [48, 26]], "ambos"); for (const x of [-30, 30]) S(c, hot(), [[x - 6, -24, 1], [x + 6, -24, 1], [x + 6, -11, 1], [x - 6, -11, 1]], 3); });
    hand(c, 104, -290, 0.05, "puño", 0, 0.96); limb(c, K, [[70, -432], [98, -374], [103, -298]], [37, 31, 26], { shade: 0, cuff: PAPER, fold: false }); stroke(c, cold(), 3.4, [[84, -430], [110, -376], [113, -312]], "ambos");
    const b: P[] = [[-30, -474], [-70, -458], [-86, -430], [-70, -372], [-66, -264, 1], [68, -264, 1], [72, -372], [84, -430], [72, -458], [30, -474]]; S(c, K, b); clip(c, closed(b), () => { shirt(c, -478, 23, 118); fill(c, ink(0, 0.3), [[-24, -478, 1], [-6, -478, 1], [0, -364, 1]]); stroke(c, cold(), 3.4, [[4, -350], [6, -306], [10, -264]], "firme"); stroke(c, cold(), 3, [[34, -310], [48, -313], [60, -311]], "firme"); dot(c, cold(), 15, -334, 3); dot(c, cold(), 17, -300, 3); });
    limb(c, K, [[-70, -432], [-106, -366], [-68, -300]], [37, 32, 27], { shade: 0, fold: false }); stroke(c, cold(), 3.2, [[-60, -424], [-88, -366], [-62, -318]], "ambos", 2); stroke(c, cold(), 3, [[-78, -294], [-64, -290], [-52, -298]], "ambos");
    fill(c, K, [[-5, -464, 1], [9, -464, 1], [7, -452, 1], [12, -392, 1], [3, -378, 1], [-6, -392, 1], [-3, -452, 1]]); stroke(c, PAPER, 2.8, [[-3, -418], [10, -418]], "firme");
    for (const s of [-1, 1]) { const q: P[] = [[s * 30 + 2, -472, 1], [s * 54 + 2, -458], [s * 66 + 2, -430, 1], [s * 48 + 2, -427, 1], [s * 54 + 2, -415, 1], [s * 5 + 2, -350, 1]]; fill(c, K, q); stroke(c, cold(), 3, q.slice(1) as P[], "ambos", s + 3); }
    neck(c, -500, -468, 20, 0.3); tips(c, -474, 0.9); face(c, hombreHead, 2, -548, 0.37, o);
  },
  azafata(c, o) {
    face(c, noraBack, 2, -536, 0.365, { tilt: 0 });
    for (const [x, d] of [[-22, -1], [26, 1]] as const) { leg(c, 0.3, [[x, -240], [x + d * 2, -150], [x + d * 2, -90]], [34, 27, 24]); at(c, x + d * 2, 0, 1, () => { const q: P[] = [[-16, -124, 1], [14, -124, 1], [12, -50], [14, -24], [32, -10], [37, 3, 1], [4, 3, 1], [-2, -5], [-8, 4, 1], [-16, 4, 1]]; fill(c, PAPER, q); clip(c, closed(q), () => fill(c, K, [[-20, -124, 1], [-7, -124, 1], [-7, -40], [-4, 6, 1], [-20, 6, 1]])); outline(c, q, 4.8, K, 2, [-0.5, -0.8], 0.6); stroke(c, K, 2.8, [[-14, -112], [0, -110], [13, -112]], "firme"); }, 0, d < 0); }
    const dress: P[] = [[-26, -462], [-60, -448], [-74, -424], [-52, -352], [-62, -290], [-86, -196, 1], [88, -196, 1], [64, -290], [52, -352], [72, -424], [60, -448], [26, -462]];
    fill(c, hot(), dress); clip(c, closed(dress), () => { fill(c, K, [[-110, -460, 1], [-56, -438], [-36, -352], [-46, -280], [-58, -192, 1], [-110, -192, 1]]); stroke(c, K, 4, [[3, -424], [5, -352], [6, -196]], "firme"); stroke(c, K, 3.8, [[34, -330], [46, -260], [54, -204]], "entra"); stroke(c, K, 3.4, [[-22, -328], [-28, -260], [-32, -204]], "entra", 2); for (const y of [-388, -362, -312, -284]) { dot(c, K, 16, y, 5); dot(c, PAPER, 16, y, 3.2); } }); outline(c, dress, 5.6, K, 1, [-0.5, -0.8], 0.6);
    S(c, K, [[-52, -350], [0, -342], [53, -350], [54, -332], [0, -324], [-53, -332]], 4); S(c, cold(), [[-7, -349, 1], [13, -349, 1], [13, -325, 1], [-7, -325, 1]], 4);
    hand(c, -86, -300, 0.1, "suelta", 0, 0.94, true); limb(c, hot(), [[-58, -430], [-82, -368], [-85, -306]], [32, 27, 22], { cuff: PAPER });
    at(c, 118, -392, 0.28, () => cup(c)); at(c, 112, -384, 1, () => { S(c, PAPER, [[-56, -7], [0, -12], [56, -7], [58, 0], [40, 7], [-40, 7], [-58, 0]], 4.6); stroke(c, K, 2.8, [[-50, -2], [0, 2], [50, -2]], "ambos"); });
    hand(c, 108, -362, 3.14, "abierta", 0, 0.9); bent(c, hot(), [58, -428], [82, -334], [106, -354], [32, 29, 23], { dark: "L", shade: 0.24, cuff: PAPER });
    neck(c, -492, -456, 19, 0.3); S(c, cold(), [[-32, -470, 1], [-22, -452], [1, -446], [26, -452], [36, -470, 1], [29, -478, 1], [14, -463], [0, -460], [-16, -463], [-28, -478, 1]], 4.6); S(c, cold(), [[8, -450], [28, -441], [40, -416, 1], [20, -419], [12, -428]], 4.6, 2); S(c, cold(), [[4, -449], [12, -432], [9, -403, 1], [-3, -420], [-4, -442]], 4.6, 3);
    face(c, azafataHead, 2, -536, 0.365, o, "sonrie");
  },
  ruiz(c, o) {
    for (const [x, d] of [[-34, -1], [38, 1]] as const) at(c, x, 0, 1, () => { const q: P[] = [[-19, -52, 1], [18, -52, 1], [17, -28], [30, -18], [46, -11], [50, 4, 1], [-20, 4, 1]]; S(c, K, q, 4.8); stroke(c, PAPER, 3, [[14, -18], [28, -12], [40, -5]], "ambos"); stroke(c, PAPER, 2.4, [[2, -40], [14, -34]], "firme"); stroke(c, PAPER, 2.4, [[2, -32], [16, -26]], "firme"); }, 0, d < 0);
    const denim = cold(); at(c, 0, -30, 1, () => pants(c, denim, 56, -286, 62, 4, { line: K, shade: true }));
    hand(c, 106, -298, 0.1, "puño", 0, 1); limb(c, PAPER, [[72, -424], [104, -366], [106, -306]], [39, 33, 27], { shade: 0, fold: false });
    const b: P[] = [[-32, -462], [-74, -446], [-92, -418], [-78, -360], [-70, -290, 1], [70, -290, 1], [80, -360], [90, -418], [76, -446], [32, -462]]; fill(c, PAPER, b); const rayas = (p: P[], f: (i: number) => P[]) => clip(c, closed(p), () => { for (let i = 0; i < 12; i++) stroke(c, hot(), 7, f(i), "firme", i); });
    rayas(b, (i) => [[-100, -458 + i * 16], [0, -452 + i * 16], [100, -458 + i * 16]]); clip(c, closed(b), () => fill(c, K, [[-110, -460, 1], [-74, -430], [-60, -360], [-56, -286, 1], [-110, -286, 1]])); outline(c, b, 5.6, K, 1, [-0.5, -0.8], 0.6);
    for (const s of [-1, 1]) S(c, denim, [[s * 30 - 8, -458, 1], [s * 30 + 8, -460, 1], [s * 38 + 8, -378, 1], [s * 38 - 8, -378, 1]], 4.6, s + 2);
    const bib: P[] = [[-47, -392, 1], [49, -392, 1], [60, -318], [64, -276, 1], [-62, -276, 1], [-58, -318]]; fill(c, denim, bib); clip(c, closed(bib), () => fill(c, K, [[-70, -396, 1], [-38, -396, 1], [-44, -330], [-44, -272, 1], [-70, -272, 1]])); outline(c, bib, 5.2, K, 2, [-0.5, -0.8], 0.6); for (const s of [-1, 1]) { dot(c, K, s * 38 + 1, -382, 7); dot(c, PAPER, s * 38 + 1, -382, 4); }
    S(c, PAPER, [[-20, -368, 1], [24, -368, 1], [23, -330, 1], [-19, -330, 1]], 4.2); stroke(c, hot(), 5, [[-10, -350], [2, -354], [14, -349]], "ambos");
    at(c, 110, -288, 1, () => { const q: P[] = [[-7, -16, 1], [7, -16, 1], [8, 92, 1], [20, 104], [22, 124, 1], [10, 132, 1], [9, 116, 1], [-7, 116, 1], [-8, 132, 1], [-20, 124, 1], [-18, 104], [-8, 92, 1]]; S(c, PAPER, q, 5); stroke(c, K, 3, [[2, 0], [3, 80]], "ambos"); }, -0.12);
    hand(c, 106, -298, 0.1, "puño", 0, 1);
    { const arm = (p: XY[], dark: "L" | "R") => { const { out, L, R } = tube(p, [39, 33, 27]); fill(c, PAPER, out); clip(c, closed(out), () => { for (let i = 0; i < L.length; i++) stroke(c, hot(), 7, [[L[i][0], L[i][1]], [R[i][0], R[i][1]]], "firme", i); const d = dark === "L" ? L : R, e = dark === "L" ? R : L; fill(c, K, [...d.map(([x, y]) => [x, y] as P), ...d.map(([x, y], i) => [x + (e[i][0] - x) * 0.3, y + (e[i][1] - y) * 0.3] as P).reverse()]); }); outline(c, out, 5.4, K, 2, [-0.5, -0.8], 0.6); };
      arm([[72, -424], [104, -366], [106, -306]], "L"); arm([[-74, -424], [-110, -362], [-66, -306]], "L"); stroke(c, K, 5, [[-78, -300], [-62, -294], [-46, -304]], "firme"); }
    neck(c, -490, -456, 21, 0.3); S(c, PAPER, [[-26, -466, 1], [-18, -452], [2, -446], [22, -452], [30, -466, 1], [24, -474, 1], [2, -458], [-20, -474, 1]], 4); face(c, ruizHead, 2, -540, 0.37, o);
  },
  brandt(c, o) {
    shoe(c, -42, K, 1.06, -1); shoe(c, 46, K, 1.06); pants(c, K, 52, -322, 62, 4); for (const s of [-1, 1]) { limb(c, K, [[s * 78, -434], [s * 112, -370], [s * 58, -312]], [40, 35, 30], { shade: 0, fold: false }); stroke(c, cold(), 3.4, [[s * 88, -424], [s * 120, -368], [s * 84, -326]], "ambos", s + 2); stroke(c, cold(), 3.6, [[s * 84, -318], [s * 72, -338]], "firme"); stroke(c, cold(), 3.6, [[s * 76, -312], [s * 64, -331]], "firme"); }
    const b: P[] = [[-32, -474], [-78, -458], [-96, -428], [-80, -370], [-72, -262, 1], [74, -262, 1], [82, -370], [94, -428], [80, -458], [32, -474]]; S(c, K, b); clip(c, closed(b), () => { shirt(c, -478, 24, 124); stroke(c, cold(), 3.4, [[4, -352], [6, -306], [10, -262]], "firme"); for (const y of [-388, -350, -312]) { dot(c, cold(), 27, y, 5); dot(c, cold(), -16, y, 5); } stroke(c, cold(), 3, [[-62, -376], [-58, -320], [-58, -268]], "ambos"); stroke(c, cold(), 3, [[66, -376], [62, -320], [62, -268]], "ambos", 2); });
    S(c, hot(), [[-6, -464, 1], [10, -464, 1], [9, -452, 1], [14, -386, 1], [3, -370, 1], [-8, -386, 1], [-4, -452, 1]], 4.2);
    for (const s of [-1, 1]) { const q: P[] = [[s * 30 + 2, -472, 1], [s * 56 + 2, -458], [s * 68 + 2, -428, 1], [s * 50 + 2, -425, 1], [s * 56 + 2, -412, 1], [s * 5 + 2, -346, 1]]; fill(c, K, q); stroke(c, cold(), 3, q.slice(1) as P[], "ambos", s + 3); at(c, s * 76, -452, 0.42, () => { S(c, cold(), [[-44, -14, 1], [44, -14, 1], [48, 20, 1], [-46, 22, 1]], 9, s + 2); for (let i = 0; i < 4; i++) stroke(c, K, 8, [[-30 + i * 20, -12], [-29 + i * 20, 20]], "firme", i); }, s * 0.34); }
    neck(c, -500, -468, 22, 0.2); tips(c, -474, 0.94); face(c, brandtHead, 2, -548, 0.375, o);
  },
};

const memo = new Map<string, HTMLCanvasElement>();
/** Recorta un dibujo con un filo de papel, para que se lea sobre negro. (ox, oy) es su origen dentro de la caja de w por h. */
export function rimmed(c: Ctx, key: string, w: number, h: number, ox: number, oy: number, draw: (c: Ctx) => void, r = 5) {
  const m = c.getTransform(), z = Math.min(3, Math.max(0.2, Math.hypot(m.a, m.b))), id = `${key}|${z.toFixed(2)}`; let cv = memo.get(id);
  if (!cv) {
    const layer = () => { const v = document.createElement("canvas"); v.width = Math.ceil(w * z); v.height = Math.ceil(h * z); const k = v.getContext("2d")!; k.scale(z, z); return [v, k] as const; }, [body, b] = layer(), [edge, e] = layer(); b.translate(ox, oy); draw(b);
    for (let i = 0; i < 20; i++) e.drawImage(body, Math.cos(i * 0.3142) * r, Math.sin(i * 0.3142) * r, w, h); e.globalCompositeOperation = "source-in"; e.fillStyle = PAPER; e.fillRect(0, 0, w, h); e.globalCompositeOperation = "source-over"; e.drawImage(body, 0, 0, w, h); cv = edge; if (memo.size > 16) memo.clear(); memo.set(id, cv);
  }
  c.drawImage(cv, -ox, -oy, w, h);
}
/** Dibuja a alguien de cuerpo entero. Con `rim`, recortado con un filo de papel. */
export function figure(c: Ctx, who: Figure, o: FigureOpts = {}) {
  if (!o.rim) DRAW[who](c, o); else rimmed(c, `${who}|${o.mood ?? ""}|${o.look ?? ""}|${o.tilt ?? ""}|${o.alt ?? ""}`, 440, 720, 210, 690, (k) => DRAW[who](k, o));
}
