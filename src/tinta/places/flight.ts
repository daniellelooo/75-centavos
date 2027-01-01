// El vuelo 214: la cabina por dentro, la escalera de cola en el aire y el avión en la tormenta.
import { A, at, blob, clip, closed, cold, fill, glow, hatch, hot, ink, K, line, outline, PAPER, poly, rng, shape, slab, stroke, type Ctx, type P, type XY } from "../ink";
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
export function storm(c: Ctx, t = 0, stairs = true, flash = 0) {
  const r = rng(6); c.fillStyle = K; c.fillRect(0, 0, 1440, 810); for (const [y, h, v, col] of [[90, 120, 0.02, cold(1, 0.25)], [230, 150, 0.035, cold(0.95)], [520, 190, 0.06, cold(1, 0.2)], [690, 200, 0.1, cold(0.8)]] as const) { const p: P[] = [[-200, 900, 1]], off = (t * v) % 260; for (let i = 0; i < 9; i++) p.push([-180 + i * 260 - off, y + r() * 50], [-60 + i * 260 - off, y - h * 0.5 - r() * 40]); p.push([2300, 900, 1]); fill(c, col, p); stroke(c, flash > 0.5 ? PAPER : ink(1), 6, p.slice(1, -1), "firme", y); }
  hatch(c, K, [[0, 560, 1], [1440, 620, 1], [1440, 810, 1], [0, 810, 1]], -0.12, 22, 7, 4);
  if (flash > 0) { stroke(c, PAPER, 14 * flash, [[1120, -10], [1080, 120, 1], [1140, 140, 1], [1060, 300, 1], [1110, 312, 1], [1020, 470]], "sale"); }
  at(c, 690, 380 + Math.sin(t * 0.0011) * 6, 1.25, () => plane(c, stairs), -0.06); rain(c, 1440, 810, t, 70, PAPER, 0.36);
}
/** La escalera de cola abierta: peldaños hacia la noche. Vista desde dentro. 1000 x 800. `man` va en el último peldaño. */
export function tailStairs(c: Ctx, t = 0, man?: () => void) {
  c.fillStyle = K; c.fillRect(0, 0, 1000, 800); const o: P[] = [[250, 190, 1], [750, 180, 1], [900, 720, 1], [100, 730, 1]]; fill(c, cold(0.95), o); clip(c, closed(o), () => { c.fillStyle = glow(c, 500, 420, 380, [0, cold(0.1)], [0.55, cold(0.55)], [1, cold(1, 0)]); c.fillRect(0, 0, 1000, 800); const r = rng(3); for (let i = 0; i < 4; i++) { const y = 330 + i * 96 + Math.sin(t * 0.0006 + i) * 8; fill(c, i % 2 ? cold(1, 0.25) : cold(0.8), [[0, y + 60, 1], [140, y + r() * 30], [330, y - 30], [520, y + 10], [700, y - 26], [880, y + 10], [1000, y + 60, 1]]); } rain(c, 1000, 800, t * 1.3, 40, PAPER, 0.8); });
  outline(c, o, 9, PAPER); for (let i = 0; i < 9; i++) { const u = i / 9, y = 330 + Math.pow(u, 1.5) * 470, w = 90 + Math.pow(u, 1.3) * 330; slab(c, i % 2 ? PAPER : hot(), [[500 - w, y], [500 + w, y], [500 + w * 1.05, y + 14 + u * 26], [500 - w * 1.05, y + 14 + u * 26]], 5, i); } man?.();
  for (const s of [-1, 1]) { stroke(c, K, 26, [[500 + s * 110, 330], [500 + s * 250, 500], [500 + s * 470, 810]], "firme"); stroke(c, A, 9, [[500 + s * 110, 326], [500 + s * 250, 496], [500 + s * 470, 806]], "firme"); } poly(c, hot(), [[240, 120], [760, 110], [770, 168], [232, 178]]); c.strokeStyle = K; c.lineWidth = 6; c.stroke(new Path2D("M240 120L760 110L770 168L232 178Z")); c.fillStyle = PAPER; c.font = '700 34px "Courier Prime"'; c.textAlign = "center"; c.fillText("SALIDA", 500, 158); c.textAlign = "left"; void hatch;
}
