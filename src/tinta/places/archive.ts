// El archivo: un pasillo de cajones en fuga. 1600 x 900. Y los cajones de cerca.
import { blob, cold, fill, hatch, hot, K, line, PAPER, poly, skin, slab, stroke, type Ctx, type XY } from "../ink";

const VP: XY = [800, 380];
const far = (x: number, y: number, d: number): XY => [VP[0] + (x - VP[0]) / (1 + d), VP[1] + (y - VP[1]) / (1 + d)];
export function archive(c: Ctx, o: { missing?: boolean } = {}) {
  c.fillStyle = K; c.fillRect(0, 0, 1600, 900);
  poly(c, PAPER, [[0, 900], [1600, 900], far(1600, 900, 7), far(0, 900, 7)]); poly(c, skin(0.5), [far(0, 0, 7), far(1600, 0, 7), far(1600, 900, 7), far(0, 900, 7)]); slab(c, hot(), [[766, 346], [834, 346], [834, 440], [766, 440]], 4);
  for (const s of [0, 1]) for (let k = 7; k >= 0; k--) {
    const d0 = k * 0.62, d1 = (k + 1) * 0.62 - 0.05, X = s ? 1600 : 0; poly(c, k % 2 ? cold(0.95) : cold(0.7), [far(X, -90, d0), far(X, -90, d1), far(X, 900, d1), far(X, 900, d0)]);
    for (let r = 0; r < 8; r++) { const y0 = -76 + r * 122, y1 = y0 + 110, q: XY[] = [far(X, y0, d0 + 0.03), far(X, y0, d1 - 0.02), far(X, y1, d1 - 0.02), far(X, y1, d0 + 0.03)]; slab(c, r === 3 && k === 1 && s && o.missing ? K : (r * 3 + k * 5) % 7 === 0 ? PAPER : (r + k) % 4 === 0 ? hot() : k % 2 ? cold(0.95) : cold(0.62), q, 5 / (1 + d0 * 0.5), r + k); const a = far(X, y0 + 34, d0 + 0.2), b = far(X, y0 + 34, d1 - 0.18), e = far(X, y0 + 64, d1 - 0.18), g = far(X, y0 + 64, d0 + 0.2); poly(c, PAPER, [a, b, e, g]); line(c, K, 3, a[0], a[1], b[0], b[1]); line(c, K, 3, g[0], g[1], e[0], e[1]); const m = far(X, y0 + 84, (d0 + d1) / 2); c.fillStyle = K; c.beginPath(); c.ellipse(m[0], m[1], 10 / (1 + d0), 6 / (1 + d0), 0, 0, 7); c.fill(); }
  }
  for (let i = 0; i < 6; i++) { const d = i * 0.9; const [a, b] = [far(560, -60, d), far(1040, -60, d)]; slab(c, PAPER, [a, b, far(1040, -60, d + 0.3), far(560, -60, d + 0.3)], 4, i); }
  for (let i = 0; i < 7; i++) { const y = 900 - i * 10, a = far(0, y + 40, i * 1.1), b = far(1600, y + 40, i * 1.1); line(c, K, 3, a[0], a[1], b[0], b[1], i); } for (let i = 1; i < 8; i++) line(c, K, 3, i * 200, 900, ...far(i * 200, 900, 7), i);
}
/** Frente de cajones de cerca, con sus números. El hueco entre 0041 y 0043. 1200 x 620. */
export function drawers(c: Ctx, open = true) {
  c.fillStyle = K; c.fillRect(0, 0, 1200, 620); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { const x = 16 + i * 296, y = 14 + r * 202, hit = r === 1 && i === 1; slab(c, hit ? hot() : (r + i) % 2 ? cold(0.95) : cold(0.68), [[x, y], [x + 284, y - 1], [x + 284, y + 190], [x, y + 191]], 6, r * 4 + i); slab(c, PAPER, [[x + 50, y + 28], [x + 234, y + 27], [x + 234, y + 84], [x + 50, y + 85]], 4, i); c.fillStyle = K; c.font = '700 34px "Courier Prime"'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`L-0${400 + r * 40 + i * 10}`, x + 142, y + 60); stroke(c, K, 15, [[x + 92, y + 134], [x + 96, y + 156], [x + 188, y + 156], [x + 192, y + 134]], "firme", i); stroke(c, PAPER, 5, [[x + 98, y + 148], [x + 142, y + 152], [x + 184, y + 148]], "ambos", i); } void open; c.textAlign = "left";
}
/** Huellas mojadas: un zapato, otro que arrastra y un punto redondo. Avanzan hacia la derecha. */
export function footprints(c: Ctx, n = 5, col = cold(0.8)) {
  for (let i = 0; i < n; i++) { const x = i * 190; fill(c, col, [[x, 0], [x + 20, -19], [x + 62, -18], [x + 96, -6], [x + 90, 14], [x + 40, 18], [x + 8, 14]]); fill(c, col, [[x - 46, -14, 1], [x - 16, -16], [x - 12, 12], [x - 46, 12, 1]]); const X = x + 92, Y = 76; fill(c, col, [[X, Y], [X + 20, Y - 19], [X + 62, Y - 18], [X + 96, Y - 6], [X + 90, Y + 14], [X + 40, Y + 18], [X + 8, Y + 14]]); stroke(c, col, 24, [[X + 6, Y], [X - 50, Y + 2], [X - 118, Y + 7]], "entra", i); stroke(c, col, 8, [[X - 6, Y - 14], [X - 70, Y - 12], [X - 130, Y - 6]], "entra", i + 3); fill(c, col, blob(x + 60, 142, 15, 12)); } void hatch;
}
