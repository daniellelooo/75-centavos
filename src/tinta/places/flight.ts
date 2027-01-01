// El vuelo 214: la cabina por dentro, la escalera de cola en el aire y el avión en la tormenta.
import { A, at, blob, clip, closed, cold, fill, glow, hatch, hot, K, line, outline, PAPER, poly, rng, shape, slab, stroke, type Ctx, type P, type XY } from "../ink";
import { plane, rain } from "../props/things";

/** Cabina vista desde el pasillo: filas de asientos en fuga, ventanillas ovaladas, luz baja. 1600 x 900. */
export function cabin(c: Ctx, o: { empty?: boolean; man?: () => void } = {}) {
  const V: XY = [560, 330], f = (x: number, y: number, d: number): XY => [V[0] + (x - V[0]) / (1 + d), V[1] + (y - V[1]) / (1 + d)];
  c.fillStyle = cold(0.95); c.fillRect(0, 0, 1600, 900); poly(c, K, [[-40, -40], [1640, -40], f(1640, -40, 5), f(-40, -40, 5)]); for (let i = 0; i < 6; i++) { const d = i * 0.62; slab(c, PAPER, [f(420, -30, d), f(700, -30, d), f(700, -30, d + 0.34), f(420, -30, d + 0.34)], 4, i); }
  // maletero
  poly(c, cold(0.4), [[1640, 20], f(1640, 20, 5), f(1640, 190, 5), [1640, 190]]); poly(c, cold(0.4), [[-40, 20], f(-40, 20, 5), f(-40, 190, 5), [-40, 190]]); for (const X of [-40, 1640]) for (let i = 0; i < 6; i++) line(c, K, 5, ...f(X, 20, i * 0.8), ...f(X, 190, i * 0.8), i); for (const X of [-40, 1640]) { line(c, K, 7, ...f(X, 190, 0), ...f(X, 190, 5)); line(c, K, 5, ...f(X, 20, 0), ...f(X, 20, 5)); }
  for (const X of [-40, 1640]) for (let i = 0; i < 7; i++) { const d = 0.12 + i * 0.52, [a, b] = [f(X, 300, d), f(X, 470, d + 0.24)], w = Math.abs(b[0] - a[0]) * 0.72, h = (470 - 300) / (1 + d) * 0.5; shape(c, PAPER, blob((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 10 / (1 + d), w * 0.62 + 5, h + 7, 12, 0.005), 5); fill(c, K, blob((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 10 / (1 + d), w * 0.46, h * 0.82, 12, 0.005)); }
  // fondo: cortina y puerta de la cabina
  slab(c, hot(), [f(300, 40, 5), f(820, 40, 5), f(820, 900, 5), f(300, 900, 5)], 5); for (let i = 1; i < 6; i++) line(c, K, 3, ...f(300 + i * 86, 40, 5), ...f(300 + i * 86, 900, 5), i);
  // suelo y asientos de lejos a cerca
  poly(c, K, [[-40, 940], [1640, 940], f(1640, 940, 5), f(-40, 940, 5)]); poly(c, hot(0.8), [f(420, 940, 0), f(700, 940, 0), f(700, 940, 5), f(420, 940, 5)]);
  for (let i = 5; i >= 0; i--) { const d = i * 0.66 - 0.1, k = 1 / (1 + d); for (const X of [-60, 180, 760, 1030, 1300]) { const [x, y] = f(X, 560, d), w = 236 * k, h = 420 * k; if (i === 0 && X > 700 && o.man) continue; seat(c, x, y, w, h, i + X); } if (i === 1) o.man?.(); }
}
export function seat(c: Ctx, x: number, y: number, w: number, h: number, s = 1) {
  const b: P[] = [[x + w * 0.04, y + h, 1], [x, y + h * 0.3], [x + w * 0.05, y + h * 0.05], [x + w * 0.24, y - h * 0.02], [x + w * 0.76, y - h * 0.02], [x + w * 0.95, y + h * 0.05], [x + w, y + h * 0.3], [x + w * 0.96, y + h, 1]];
  shape(c, hot(), b, Math.max(4, w * 0.035), s); clip(c, closed(b), () => { fill(c, K, [[x + w * 0.66, y - h * 0.1, 1], [x + w * 1.1, y - h * 0.1, 1], [x + w * 1.1, y + h, 1], [x + w * 0.78, y + h, 1]]); slab(c, PAPER, [[x + w * 0.24, y - 4], [x + w * 0.72, y - 4], [x + w * 0.7, y + h * 0.15], [x + w * 0.26, y + h * 0.16]], Math.max(3, w * 0.018), s); line(c, K, Math.max(3, w * 0.018), x + w * 0.08, y + h * 0.5, x + w * 0.9, y + h * 0.5, s); });
}
/** El avión cruzando la tormenta. 1440 x 810. */
/** Un cúmulo: panza plana y lomo de borlas, con la sombra a brochazos. */
function cumulus(c: Ctx, x: number, y: number, k: number, col: string, flash: number, seed: number) {
  // borlas de tamaños distintos sobre una panza plana; el contorno sale de pintarlas antes un poco más grandes
  const r = rng(seed * 31 + 7), n = 8, puffs: [number, number, number][] = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, dome = Math.sin(u * Math.PI); puffs.push([x + (u - 0.5) * 560 * k, y - dome * (74 + r() * 46) * k, (38 + dome * (30 + r() * 34)) * k]); } const order = [...puffs].sort((a, b) => a[1] - b[1]), base: P[] = [[x - 300 * k, y + 6 * k], [x - 250 * k, y - 34 * k], [x + 250 * k, y - 34 * k], [x + 304 * k, y + 8 * k], [x + 120 * k, y + 30 * k], [x - 140 * k, y + 28 * k]];
  const blobs = (g: number, q: string) => { c.fillStyle = q; for (const [a, b, d] of order) { c.beginPath(); c.arc(a, b, d + g, 0, 7); c.fill(); } const s = new Path2D(); base.forEach(([a, b], i) => { const X = x + (a - x) * (1 + g / 300), Y = b + (b > y ? g : -g); if (i) s.lineTo(X, Y); else s.moveTo(X, Y); }); s.closePath(); c.fill(s); };
  blobs(7, flash > 0.5 ? PAPER : PAPER); blobs(4.5, K); blobs(0, col); c.lineCap = "round"; order.forEach(([a, b, d], i) => { if (i % 2) return; c.strokeStyle = K; c.lineWidth = 5 * k; c.beginPath(); c.arc(a, b, d * 0.72, 0.15, 1.5); c.stroke(); });
  for (let i = 0; i < 4; i++) stroke(c, K, (17 - i * 3.4) * k, [[x - (270 - i * 34) * k, y + (12 - i * 19) * k], [x + (i * 20 - 20) * k, y + (22 - i * 20) * k], [x + (262 - i * 52) * k, y + (10 - i * 19) * k]], "ambos", seed + i);
}
export function storm(c: Ctx, t = 0, stairs = true, flash = 0) {
  c.fillStyle = K; c.fillRect(0, 0, 1440, 810); for (const [y, k, v, col, seed] of [[150, 0.8, 0.02, cold(1, 0.3), 2], [330, 1.05, 0.035, cold(0.9, 0.12), 5], [640, 1.5, 0.06, cold(1, 0.25), 8], [800, 1.7, 0.1, cold(0.8), 11]] as const) { const r = rng(seed), W = 560 * k; for (let i = -1; i < 4; i++) cumulus(c, ((i * W * 1.02 + r() * 120 - t * v) % (W * 5) + W * 5) % (W * 5) - W, y + r() * 50, k, col, flash, seed + i); }
  if (flash > 0) { stroke(c, PAPER, 14 * flash, [[1120, -10], [1080, 120, 1], [1140, 140, 1], [1060, 300, 1], [1110, 312, 1], [1020, 470]], "sale"); }
  at(c, 690, 380 + Math.sin(t * 0.0011) * 6, 1.25, () => plane(c, stairs), -0.06); rain(c, 1440, 810, t, 70, PAPER, 0.36);
}
/** La escalera de cola abierta: peldaños hacia la noche. Vista desde dentro. 1000 x 800. `man` va en el último peldaño. */
export function tailStairs(c: Ctx, t = 0, man?: () => void) {
  c.fillStyle = K; c.fillRect(0, 0, 1000, 800); const o: P[] = [[250, 190, 1], [750, 180, 1], [900, 720, 1], [100, 730, 1]]; fill(c, cold(0.95), o); clip(c, closed(o), () => { c.fillStyle = glow(c, 500, 420, 380, [0, cold(0.1)], [0.55, cold(0.55)], [1, cold(1, 0)]); c.fillRect(0, 0, 1000, 800); const r = rng(3); for (let i = 0; i < 4; i++) { const y = 330 + i * 96 + Math.sin(t * 0.0006 + i) * 8; fill(c, i % 2 ? cold(1, 0.25) : cold(0.8), [[0, y + 60, 1], [140, y + r() * 30], [330, y - 30], [520, y + 10], [700, y - 26], [880, y + 10], [1000, y + 60, 1]]); } rain(c, 1000, 800, t * 1.3, 40, PAPER, 0.8); });
  outline(c, o, 9, PAPER); for (let i = 0; i < 9; i++) { const u = i / 9, y = 330 + Math.pow(u, 1.5) * 470, w = 90 + Math.pow(u, 1.3) * 330; slab(c, i % 2 ? PAPER : hot(), [[500 - w, y], [500 + w, y], [500 + w * 1.05, y + 14 + u * 26], [500 - w * 1.05, y + 14 + u * 26]], 5, i); } man?.();
  for (const s of [-1, 1]) { stroke(c, K, 26, [[500 + s * 110, 330], [500 + s * 250, 500], [500 + s * 470, 810]], "firme"); stroke(c, A, 9, [[500 + s * 110, 326], [500 + s * 250, 496], [500 + s * 470, 806]], "firme"); } poly(c, hot(), [[240, 120], [760, 110], [770, 168], [232, 178]]); c.strokeStyle = K; c.lineWidth = 6; c.stroke(new Path2D("M240 120L760 110L770 168L232 178Z")); c.fillStyle = PAPER; c.font = '700 34px "Courier Prime"'; c.textAlign = "center"; c.fillText("SALIDA", 500, 158); c.textAlign = "left"; void hatch;
}
