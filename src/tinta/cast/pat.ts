// Pat: cara ancha y redonda, nube de rizos negros con un lápiz clavado, gafas de gata con cadena, cuello enorme.
import { at, clip, closed, cold, fill, hot, ink, K, outline, PAPER, shape, skin, stroke, type Ctx, type P } from "../ink";
import { face, head, noseSmall, type FaceSpec, type Pose } from "./face";

const F: P[] = [[-132, -34], [-136, 28], [-122, 88], [-84, 134], [-30, 160], [30, 162], [84, 144], [122, 104], [136, 52], [130, 4], [134, -40], [120, -98], [64, -144], [-14, -154], [-96, -114]];
const SPEC: FaceSpec = {
  shape: F, near: [-16, 18, 29, 21], far: [80, 16, 22, 20], lashes: 0.8, iris: 0.86, lidded: 0.92, skinTone: 0.42,
  brow: { near: [[-62, -36], [-22, -50], [20, -36]], far: [[60, -38], [88, -52], [116, -34]], w: 12 },
  nose: noseSmall(58, 62, 1.25), mouth: [42, 108, 38], lips: 1.15,
};
/** Nube de rizos: un contorno de bultos. */
function cloud(cx: number, cy: number, rx: number, ry: number, n: number, k: number, seed: number, a0 = 0, a1 = 6.283): P[] {
  const o: P[] = [];
  for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a + (a1 - a0) / n / 2, q = 1 + 0.05 * Math.sin(i * 2.9 + seed); o.push([cx + Math.cos(a) * rx * q * (1 - k), cy + Math.sin(a) * ry * q * (1 - k), 1], [cx + Math.cos(b) * rx * q * (1 + k), cy + Math.sin(b) * ry * q * (1 + k)]); }
  return o;
}
const curl = (c: Ctx, x: number, y: number, r: number, a: number, col: string, w: number) => stroke(c, col, w, [0, 0.9, 1.8, 2.7, 3.5].map((t, i) => [x + Math.cos(a + t) * r * (1 - i * 0.12), y + Math.sin(a + t) * r * (1 - i * 0.12)] as P), "ambos", x + y);

export function patBack(c: Ctx) {
  const b = cloud(-8, -34, 222, 216, 19, 0.055, 2);
  fill(c, K, b); outline(c, b, 7, K);
  clip(c, closed(b), () => {
    for (const [x, y, r, a] of [[-180, -90, 26, 2.6], [-150, -160, 28, 3], [-90, -206, 28, 3.3], [-14, -224, 30, 3.5], [66, -212, 28, 3.9], [132, -170, 26, 4.2], [-204, -14, 24, 2.3], [-196, 62, 24, 2], [-160, 118, 22, 1.8], [184, -104, 24, 4.6], [-120, -110, 20, 3], [-44, -168, 22, 3.3], [40, -170, 20, 3.8]] as const) curl(c, x, y, r, a, cold(), 7);
    for (const [x, y, r, a] of [[-164, -128, 18, 2.9], [-110, -184, 18, 3.2], [-44, -214, 18, 3.4], [30, -218, 18, 3.7]] as const) curl(c, x, y, r, a, PAPER, 4.5);
  });
}
export function patBody(c: Ctx, o: Pose) {
  const top: P[] = [[-70, 190, 1], [-130, 210], [-214, 244], [-258, 312], [-276, 450, 1], [276, 450, 1], [262, 318], [214, 250], [134, 212], [74, 190, 1]];
  shape(c, hot(), top, 8);
  clip(c, closed(top), () => {
    // chaqueta de punto con botones y canesú a rombos
    fill(c, cold(0.9), [[-96, 190, 1], [-60, 320], [0, 450, 1], [60, 320], [104, 190, 1]]);
    for (let r = 0; r < 7; r++) for (let i = -3; i < 4; i++) { const x = i * 44 + (r % 2) * 22, y = 236 + r * 34; if (Math.abs(x) < 104 - (y - 190) * 0.38) fill(c, r % 2 ? K : PAPER, [[x, y - 16, 1], [x + 13, y, 1], [x, y + 16, 1], [x - 13, y, 1]]); }
    stroke(c, K, 8, [[-98, 196], [-62, 322], [0, 452]], "firme"); stroke(c, K, 8, [[106, 196], [62, 322], [2, 452]], "firme");
    fill(c, K, [[-290, 300, 1], [-226, 306], [-196, 360], [-190, 460, 1], [-290, 460, 1]]);
    fill(c, K, [[-110, 190, 1], [-128, 260], [-96, 340], [-60, 400], [-50, 460, 1], [-120, 460, 1], [-150, 360], [-170, 280], [-150, 210, 1]]);
    for (let i = 0; i < 7; i++) stroke(c, K, 4, [[120 + i * 20, 232 + i * 8], [132 + i * 19, 330], [126 + i * 19, 450]], "ambos", i);
  });
  // cuello y collar de la camisa
  fill(c, skin(0.42), [[-54, 120, 1], [-58, 196], [0, 260], [62, 196], [60, 120, 1]]); fill(c, K, [[-58, 120, 1], [64, 120, 1], [50, 168], [0, 186], [-20, 230], [-60, 210, 1]]);
  for (const [p, s] of [[[[-60, 176, 1], [-108, 212], [-132, 272, 1], [-66, 262], [-2, 246, 1], [-34, 214]], 1], [[[64, 176, 1], [110, 212], [138, 268, 1], [70, 264], [-2, 246, 1], [36, 214]], 2]] as [P[], number][]) shape(c, PAPER, p, 7, s);
  if (o.alt !== "sincadena") for (const q of [[[-124, 26], [-168, 120], [-150, 220], [-96, 300], [-20, 336]], [[130, 24], [166, 110], [150, 214], [96, 300], [10, 338]]] as P[][]) { stroke(c, K, 7, q, "firme"); for (let i = 1; i < 14; i++) { const t = i / 14, j = Math.min(3, Math.floor(t * 4)), u = t * 4 - j, a = q[j], b = q[j + 1]; c.fillStyle = PAPER; c.beginPath(); c.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 2.6, 0, 7); c.fill(); } }
}
export function patHead(c: Ctx, o: Pose) {
  face(c, SPEC, o, (c) => clip(c, closed(F), () => {
    fill(c, K, [[-160, -170, 1], [150, -170, 1], [140, -70], [90, -92], [40, -84], [-10, -94], [-60, -70], [-92, -20], [-96, 50], [-78, 110], [-50, 180, 1], [-170, 180, 1]]);
    if (o.light === "dura") fill(c, K, [[-150, -170, 1], [30, -170, 1], [26, -60], [34, 20], [22, 66], [44, 92, 1], [26, 124], [34, 176, 1], [-170, 176, 1]]);
    fill(c, PAPER, [[88, 58], [108, 46], [124, 52], [112, 68]]);
  }));
  c.fillStyle = K; c.beginPath(); c.arc(84, 88, 4.2, 0, 7); c.fill();
  // rizos de la frente
  const fr = cloud(-4, -118, 142, 62, 11, 0.11, 5); fill(c, K, fr);
  for (const [x, y, r, a] of [[-104, -96, 20, 2.6], [-56, -122, 20, 3], [2, -130, 20, 3.4], [58, -124, 20, 3.8], [104, -98, 18, 4.3]] as const) curl(c, x, y, r, a, cold(), 6);
  // gafas de gata
  const t = (o.turn ?? 0) * 9;
  c.save(); c.translate(t, 0);
  for (const [g, s] of [[[[-66, 10], [-84, -26, 1], [-44, -16], [14, -10], [24, 14], [6, 46], [-32, 52], [-58, 36]], 1], [[[54, 10], [60, -12], [98, -18], [140, -30, 1], [124, 10], [112, 38], [84, 48], [60, 36]], 2]] as [P[], number][]) { const p = closed(g); c.lineJoin = "round"; c.strokeStyle = K; c.lineWidth = 13; c.stroke(p); c.strokeStyle = hot(); c.lineWidth = 5.5; c.stroke(p); void s; clip(c, p, () => { c.fillStyle = PAPER; c.globalAlpha = 0.9; c.beginPath(); const x = g[0][0]; c.moveTo(x + 8, -30); c.lineTo(x + 20, -30); c.lineTo(x - 4, 60); c.lineTo(x - 16, 60); c.fill(); c.globalAlpha = 1; }); }
  stroke(c, K, 11, [[22, 6], [38, 0], [56, 6]], "firme"); stroke(c, K, 11, [[-70, -14], [-100, -16], [-130, -4]], "firme");
  c.restore();
  // pendientes y lápiz
  for (const [x, y] of [[-132, 84], [138, 76]]) { c.fillStyle = K; c.beginPath(); c.arc(x, y, 21, 0, 7); c.fill(); c.fillStyle = hot(); c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(x - 5, y - 5, 4, 0, 7); c.fill(); }
  at(c, 92, -196, 1, () => { const b: P[] = [[-64, -9, 1], [64, -9, 1], [64, 9, 1], [-64, 9, 1]]; shape(c, ink(0, 1), b, 6); fill(c, K, [[64, -9, 1], [90, 0, 1], [64, 9, 1]]); fill(c, PAPER, [[64, -6, 1], [78, 0, 1], [64, 6, 1]]); fill(c, ink(0, 0.3, 1), [[-64, -7, 1], [-46, -7, 1], [-46, 7, 1], [-64, 7, 1]]); stroke(c, K, 4, [[-46, -8], [-46, 8]], "firme"); }, -0.62);
}
export function pat(c: Ctx, o: Pose = {}) { head(c, { ...o, tilt: (o.tilt ?? 0) * 0.5 }, () => patBack(c)); patBody(c, o); head(c, o, () => patHead(c, o)); }
