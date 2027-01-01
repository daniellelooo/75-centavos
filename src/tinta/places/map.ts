// El mapa de la pared, con las seis ciudades; el cajón abierto con su hueco; la torre de control.
import { at, blob, cold, fill, hatch, hot, ink, K, legible, line, onCold, outline, PAPER, poly, slab, stroke, strong, type Ctx, type P, type XY } from "../ink";
import { word } from "../letters";
import { rain } from "../props/things";
import { CITIES, coast } from "./room";

/** Mapa de la costa oeste clavado en la pared. Las ciudades, en CITIES (0..1). */
export function bigMap(c: Ctx, w: number, h: number) {
  c.fillStyle = K; c.fillRect(10, 13, w, h); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); coast(c, w, h, cold(0.95), PAPER);
  for (let i = 1; i < 9; i++) { c.fillStyle = ink(0.34); c.fillRect((w / 9) * i, 0, 1.6, h); c.fillRect(0, (h / 9) * i, w, 1.6); }
  // sierras a trazos
  for (let i = 0; i < 26; i++) { const u = i / 25, x = w * (0.31 + u * 0.22 + (i % 2 ? 0.03 : -0.012) + Math.sin(i * 2.1) * 0.012), y = h * (0.2 + u * 0.66); stroke(c, K, 4, [[x - 15, y + 13], [x, y - 11, 1], [x + 16, y + 13]], "ambos", i); stroke(c, K, 2.4, [[x + 2, y - 7], [x + 8, y + 9]], "sale", i); }
  for (let i = 0; i < 14; i++) { const x = w * (0.8 + Math.sin(i * 1.7) * 0.08), y = h * (0.3 + i * 0.045); stroke(c, K, 3.4, [[x - 12, y + 10], [x, y - 8, 1], [x + 12, y + 10]], "ambos", i + 40); }
  for (let i = 0; i < 9; i++) stroke(c, PAPER, 3, [[w * 0.03, h * (0.2 + i * 0.085)], [w * 0.07, h * (0.196 + i * 0.085)], [w * 0.11, h * (0.2 + i * 0.085)]], "ambos", i);
  at(c, w * 0.032, h * 0.66, 1, () => { c.rotate(-Math.PI / 2); word(c, "PACÍFICO", 0, 0, { size: h * 0.05, color: onCold(), weight: 0.16, gap: 0.5 }); }); at(c, w * 0.9, h * 0.87, 1, () => { fill(c, K, blob(0, 0, 38, 38)); fill(c, PAPER, blob(0, 0, 33, 33)); poly(c, strong(), [[0, -30], [8, 0], [-8, 0]]); poly(c, K, [[0, 30], [8, 0], [-8, 0]]); word(c, "N", -7, -58, { size: 19, color: K }); }); c.restore();
  outline(c, [[0, 0, 1], [w, -2, 1], [w, h, 1], [0, h + 2, 1]], 8);
  for (const [n, [x, y]] of Object.entries(CITIES)) { c.fillStyle = K; c.beginPath(); c.arc(x * w, y * h, 9, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(x * w, y * h, 4, 0, 7); c.fill(); void n; }
}
export const cityAt = (n: string, x: number, y: number, w: number, h: number): XY => [x + CITIES[n][0] * w, y + CITIES[n][1] * h];

/** El cajón abierto visto desde arriba: fichas de canto y, entre la 0041 y la 0043, nada. */
export function gapDrawer(c: Ctx, w: number, h: number, back = false) {
  c.fillStyle = K; c.fillRect(0, 0, w, h); const n = 7, sw = (w - 60) / n, four = sw * 0.26 >= 17, fs = four ? Math.min(26, sw * 0.26) : Math.min(24, sw * 0.44), lab = ["0039", "0040", "0041", "0042", "0043", "0044", "0045"];
  for (let i = 0; i < n; i++) { const x = 30 + i * sw, y = h * 0.3 + Math.sin(i * 2) * 4; if (i === 3 && !back) { hatch(c, hot(), [[x + 6, y + 20, 1], [x + sw - 6, y + 20, 1], [x + sw - 6, h - 20, 1], [x + 6, h - 20, 1]], -0.8, 20, 4, 2); continue; } const odd = i === 3; slab(c, odd ? hot() : PAPER, [[x + 4, y], [x + sw - 22, y], [x + sw - 6, y + 18], [x + sw - 6, h + 20], [x + 4, h + 20]], 5, i); c.font = `700 ${fs}px "Courier Prime"`; c.fillStyle = K; c.textAlign = "center"; if (legible(c, fs)) c.fillText(four ? lab[i] : lab[i].slice(2), x + sw / 2 - 2, y + 46); c.textAlign = "left"; for (let j = 0; j < 8; j++) { c.fillStyle = K; c.fillRect(x + 16 + ((j * 37 + i * 23) % Math.max(10, sw - 42)), y + 66 + j * 20, 6, 11); } }
  slab(c, cold(0.95), [[0, 0], [w, 0], [w, h * 0.17], [0, h * 0.17]], 6); stroke(c, K, 8, [[w * 0.4, h * 0.1], [w * 0.5, h * 0.12], [w * 0.6, h * 0.1]], "ambos");
}
/** La torre de control por dentro, de noche: ventanales inclinados, pista al fondo y el pupitre. 1200 x 700. */
export function tower(c: Ctx, t = 0) {
  c.fillStyle = K; c.fillRect(0, 0, 1200, 700); const q: P[] = [[90, 90, 1], [1110, 90, 1], [1010, 420, 1], [190, 420, 1]]; fill(c, cold(0.95), q); for (let i = 0; i < 7; i++) { const u = i / 6; fill(c, PAPER, blob(600 + (u - 0.5) * 90, 396 - u * 84, 7 - u * 4, 6 - u * 3)); fill(c, hot(), blob(600 - 40 - u * 190 + 190, 404 - u * 90, 6 - u * 3, 5 - u * 3)); } poly(c, K, [[190, 330], [420, 300], [560, 330], [1010, 318], [1000, 360], [200, 366]]);
  c.save(); const p = new Path2D(); q.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); c.clip(p); rain(c, 1200, 440, t, 50, PAPER, 0.3); c.restore(); for (const [a, b] of [[345, 395], [600, 600], [855, 805]]) line(c, K, 15, a, 84, b, 426); outline(c, q, 9); line(c, hot(), 5, 190, 430, 1010, 430);
  slab(c, hot(0.96), [[120, 470], [1080, 470], [1180, 700], [20, 700]], 8); for (let i = 0; i < 13; i++) { const x = 190 + i * 66; slab(c, i % 4 === 1 ? PAPER : K, [[x, 506 + (i % 2) * 6], [x + 36, 506 + (i % 2) * 6], [x + 38, 530 + (i % 2) * 6], [x - 2, 530 + (i % 2) * 6]], 3, i); c.fillStyle = K; c.beginPath(); c.arc(x + 14, 566, 9, 0, 7); c.fill(); } for (const x of [330, 860]) { fill(c, K, blob(x, 638, 62, 46)); fill(c, cold(), blob(x, 638, 50, 36)); stroke(c, PAPER, 4, [[x, 638], [x + 34, 614]], "sale"); c.strokeStyle = PAPER; c.lineWidth = 2; c.beginPath(); c.arc(x, 638, 26, 0, 7); c.stroke(); }
}
