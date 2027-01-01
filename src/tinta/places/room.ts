// El cuarto sin ventana: 2400 x 900. Puerta, máquina, teletipo bajo la lámpara, la ventana de papel de Pat,
// el cartel de rutas y las cajas hasta el techo. Una sola luz: la lámpara.
import { at, blob, clip, closed, cold, dry, fill, grade, hatch, hot, ink, K, line, outline, PAPER, poly, rng, shape, skin, slab, stroke, type Ctx, type P, type XY } from "../ink";
import { word } from "../letters";
import { cabinet, cardBox, cup, lamp, phone, teletype } from "../props/things";

export const ROOM = { w: 2400, h: 900, floor: 660 };
const F = ROOM.floor;

/** La ventana que dibujó Pat: papel, celo, un sol y unas cortinas a lápiz. */
export function paperWindow(c: Ctx, real = false, t = 0) {
  if (real) {
    slab(c, K, [[-14, -14], [254, -14], [254, 214], [-14, 214]], 6); c.save(); c.beginPath(); c.rect(0, 0, 240, 200); c.clip(); c.fillStyle = cold(0.34); c.fillRect(0, 0, 240, 200); fill(c, PAPER, blob(176, 52, 26, 26)); for (const [x, y, k] of [[40 + (t * 0.004) % 60, 46, 1], [120, 80, 0.7]]) fill(c, PAPER, [[x - 34 * k, y + 8], [x - 20 * k, y - 8 * k], [x, y - 14 * k], [x + 22 * k, y - 6 * k], [x + 40 * k, y + 8]]);
    poly(c, K, [[0, 136], [240, 130], [240, 200], [0, 200]]); for (let i = 0; i < 4; i++) { const x = 14 + i * 60; fill(c, i % 2 ? hot() : PAPER, [[x, 176, 1], [x + 4, 160], [x + 14, 158], [x + 20, 146], [x + 38, 146], [x + 46, 160], [x + 52, 176, 1]]); for (const d of [12, 40]) { c.fillStyle = K; c.beginPath(); c.arc(x + d, 177, 6, 0, 7); c.fill(); } }
    c.restore(); slab(c, "rgba(0,0,0,0)", [[0, 0], [240, 0], [240, 200], [0, 200]], 8); line(c, K, 9, 120, 0, 120, 200); line(c, K, 7, 0, 98, 240, 98); slab(c, PAPER, [[-24, 210], [264, 208], [264, 228], [-24, 230]], 6); return;
  }
  c.save(); c.translate(6, 8); poly(c, K, [[0, 0], [240, 6], [236, 206], [-4, 200]]); c.restore(); slab(c, PAPER, [[0, 0], [240, 4], [238, 204], [-3, 200]], 5, 2);
  const g = ink(0.95); slab(c, PAPER, [[30, 26], [208, 28], [206, 172], [28, 170]], 4, 9); line(c, g, 4, 119, 28, 117, 170, 2); line(c, g, 4, 29, 98, 207, 100, 3);
  c.strokeStyle = hot(); c.lineWidth = 6; c.beginPath(); c.arc(164, 62, 15, 0, 7); c.stroke(); for (let i = 0; i < 9; i++) { const a = i * 0.7; stroke(c, hot(), 4, [[164 + Math.cos(a) * 21, 62 + Math.sin(a) * 21], [164 + Math.cos(a) * 31, 62 + Math.sin(a) * 31]], "firme", i); }
  stroke(c, hot(), 5, [[32, 148], [64, 124], [100, 140], [116, 150]], "firme"); stroke(c, hot(), 5, [[120, 150], [150, 128], [180, 120], [204, 138]], "firme"); stroke(c, g, 4, [[52, 64], [60, 56], [68, 64], [76, 56], [84, 64]], "firme");
  for (const s of [0, 1]) { const x = s ? 196 : 40, d = s ? -1 : 1; stroke(c, g, 4, [[x, 30], [x + 20 * d, 60], [x + 6 * d, 100], [x + 2 * d, 168]], "firme", s); stroke(c, g, 3, [[x + 8 * d, 32], [x + 12 * d, 70], [x + 2 * d, 110]], "firme", s + 2); }
  for (const [x, y, r] of [[4, 4, -0.7], [236, 8, 0.7], [0, 196, 0.7], [236, 200, -0.7]] as const) { c.save(); c.translate(x, y); c.rotate(r); poly(c, skin(0.6), [[-22, -8], [22, -8], [22, 8], [-22, 8]]); c.strokeStyle = K; c.lineWidth = 2.4; c.strokeRect(-22, -8, 44, 16); c.restore(); }
}
/** El mapa de la costa con las rutas de la aerolínea. Coordenadas 0..1 de cada ciudad, compartidas con el mapa de chinchetas. */
export const CITIES: Record<string, XY> = { PORTLAND: [0.26, 0.15], BOISE: [0.72, 0.25], RENO: [0.46, 0.5], SACRAMENTO: [0.27, 0.59], "SAN JOSÉ": [0.21, 0.69], FRESNO: [0.41, 0.77], DENVER: [0.95, 0.5] };
export const ROUTE = ["PORTLAND", "BOISE", "RENO", "SACRAMENTO", "PORTLAND"];
export function coast(c: Ctx, w: number, h: number, sea: string, land: string) {
  c.fillStyle = sea; c.fillRect(0, 0, w, h);
  const p: P[] = [[0.16, -0.05, 1], [0.15, 0.1], [0.12, 0.24], [0.1, 0.36], [0.13, 0.5], [0.16, 0.6], [0.15, 0.7], [0.22, 0.8], [0.3, 0.88], [0.44, 0.97], [0.5, 1.05, 1], [1.05, 1.05, 1], [1.05, -0.05, 1]].map(([x, y, q]) => [x * w, y * h, q] as P);
  fill(c, land, p); outline(c, p, 7); const L = (a: XY, b: XY) => line(c, ink(0.5, 0.1, 0.1), 3, a[0] * w, a[1] * h, b[0] * w, b[1] * h); L([0.12, 0.34], [0.62, 0.34]); L([0.62, 0.02], [0.62, 0.34]); L([0.4, 0.34], [0.4, 0.52]); L([0.4, 0.52], [0.66, 0.9]); L([0.62, 0.34], [0.9, 0.34]); L([0.84, 0.34], [0.84, 0.7]);
  for (let i = 0; i < 5; i++) stroke(c, PAPER, 3.4, [[w * 0.02, h * (0.14 + i * 0.19)], [w * 0.045, h * (0.13 + i * 0.19)], [w * 0.07, h * (0.14 + i * 0.19)], [w * 0.09, h * (0.13 + i * 0.19)]], "ambos", i);
}
export function routes(c: Ctx, w: number, h: number, col: string, lw: number, part = 1) {
  const pts = ROUTE.map((n) => [CITIES[n][0] * w, CITIES[n][1] * h] as XY), total = pts.length - 1, k = part * total;
  for (let i = 0; i < total; i++) { if (k <= i) break; const u = Math.min(1, k - i), [a, b] = [pts[i], pts[i + 1]], mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.14, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.14, q: P[] = []; for (let j = 0; j <= 8; j++) { const t = (j / 8) * u, v = 1 - t; q.push([v * v * a[0] + 2 * v * t * mx + t * t * b[0], v * v * a[1] + 2 * v * t * my + t * t * b[1]]); } stroke(c, K, lw + 6, q, "firme", i); stroke(c, col, lw, q, "firme", i); }
}
export function poster(c: Ctx, w = 190, h = 270) {
  c.save(); c.translate(6, 8); c.fillStyle = K; c.fillRect(0, 0, w, h); c.restore(); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); const mh = h - 66; coast(c, w, mh, cold(0.9), PAPER); routes(c, w, mh, hot(), w * 0.034); for (const n of ROUTE) { c.fillStyle = K; c.beginPath(); c.arc(CITIES[n][0] * w, CITIES[n][1] * mh, w * 0.034, 0, 7); c.fill(); }
  c.fillStyle = hot(); c.fillRect(0, mh, w, 66); line(c, K, 5, 0, mh, w, mh); const z = w * 0.085; word(c, "AEROLÍNEAS", w * 0.1, mh + 12, { size: z, color: PAPER, weight: 0.15 }); word(c, "PACÍFICO", w * 0.1, mh + 36, { size: z * 1.22, color: PAPER, weight: 0.17 }); c.restore(); slab(c, "rgba(0,0,0,0)", [[0, 0], [w, 0], [w, h], [0, h]], 6);
}
export const LABELS = ["BILLETES", "TURNOS", "PASAJEROS", "LLAMADAS", "RUTAS", "VIAJES", "AVIONES", "HANGAR", "NOTAS", "TORRE", "MALETAS", "PILOTOS"];
function shelves(c: Ctx, x: number) {
  poly(c, K, [[x - 20, 70], [x + 640, 60], [x + 640, F + 20], [x - 20, F + 14]]); const r = rng(9); let n = 0;
  for (let row = 0; row < 5; row++) { const y = 92 + row * 112; let X = x; for (let i = 0; i < 4; i++) { const w = 132 + Math.floor(r() * 16), h = 84 + Math.floor(r() * 8); c.save(); c.translate(X, y + 96 - h); cardBox(c, w, h, row === 0 && i === 2 ? "MALETAS" : LABELS[n % LABELS.length], n + row, false); c.restore(); n += row === 2 && i === 1 ? 2 : 1; X += w + 20; } slab(c, cold(0.9), [[x - 20, y + 96], [x + 640, y + 94], [x + 640, y + 108], [x - 20, y + 110]], 5, row); }
  for (const X of [x - 26, x + 628]) slab(c, cold(0.9), [[X, 56], [X + 18, 56], [X + 18, F + 18], [X, F + 18]], 6);
  // escalera de mano
  for (const d of [0, 74]) { stroke(c, K, 17, [[x + 400 + d, F + 90], [x + 350 + d * 0.8, 120]], "firme"); stroke(c, hot(), 7, [[x + 400 + d, F + 90], [x + 350 + d * 0.8, 120]], "firme"); } for (let i = 0; i < 9; i++) { const u = i / 9, X = x + 396 - u * 48; stroke(c, K, 13, [[X, F + 50 - u * 540], [X + 74 - u * 14, F + 50 - u * 540]], "firme", i); stroke(c, hot(), 5, [[X, F + 50 - u * 540], [X + 74 - u * 14, F + 50 - u * 540]], "firme", i); }
}
export function desk(c: Ctx, x: number, w: number, y = 560) { slab(c, hot(0.95), [[x, y], [x + w, y - 2], [x + w + 26, y + 30], [x - 26, y + 32]], 7); slab(c, K, [[x - 20, y + 32], [x + w + 20, y + 30], [x + w + 8, y + 62], [x - 8, y + 62]], 5); for (const X of [x + 12, x + w - 40]) slab(c, K, [[X, y + 60], [X + 28, y + 60], [X + 22, F + 120], [X + 6, F + 120]], 4); }

export function room(c: Ctx, o: { t?: number; window?: boolean; people?: (c: Ctx) => void; chair?: boolean } = {}) {
  const t = o.t ?? 0;
  c.fillStyle = skin(0.3); c.fillRect(0, 0, 2400, F); poly(c, PAPER, [[1290, 150], [1430, 150], [1960, F], [760, F]]);
  hatch(c, K, [[0, 0, 1], [2400, 0, 1], [2400, 110, 1], [0, 110, 1]], 0.05, 15, 5, 3);
  c.fillStyle = K; c.fillRect(0, 0, 2400, 44); for (const [y, w, col] of [[74, 26, cold(0.9)], [112, 13, hot()]] as const) { c.fillStyle = K; c.fillRect(0, y - w / 2 - 5, 2400, w + 11); c.fillStyle = col; c.fillRect(0, y - w / 2, 2400, w * 0.5); for (let x = 260; x < 2400; x += 470) { c.fillStyle = K; c.fillRect(x, y - w / 2 - 10, 28, w + 20); } }
  // suelo de baldosas en fuga
  c.fillStyle = PAPER; c.fillRect(0, F, 2400, 240); for (let i = -8; i <= 34; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) { const f = (x: number, y: number): XY => [1260 + (x - 13) * (78 + y * 62), F + [0, 30, 78, 148, 250][y]]; poly(c, i < 5 || i > 20 ? K : skin(0.62), [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)]); }
  poly(c, K, [[0, F - 22], [2400, F - 24], [2400, F + 2], [0, F + 2]]);
  // puerta entreabierta: la única luz de fuera
  poly(c, K, [[70, 150], [330, 150], [330, F], [70, F]]); poly(c, cold(0.9), [[92, 172], [308, 172], [308, F], [92, F]]); poly(c, PAPER, [[226, 172], [308, 172], [308, F], [226, F]]); slab(c, hot(), [[92, 172], [226, 196], [226, F + 26], [92, F]], 7); slab(c, K, [[112, 222], [204, 236], [204, 330], [112, 324]], 4); word(c, "PROCESO", 118, 246, { size: 15, color: PAPER }); word(c, "DE DATOS", 118, 278, { size: 15, color: PAPER }); c.fillStyle = PAPER; c.beginPath(); c.arc(208, 452, 9, 0, 7); c.fill(); poly(c, PAPER, [[226, F], [308, F], [440, 900], [250, 900]]);
  // la máquina: armarios, consola y el cartel de Grady
  for (let i = 0; i < 3; i++) at(c, 400 + i * 206, 138, 1, () => cabinet(c, t * 0.0012, i)); slab(c, K, [[396, 656], [1040, 656], [1050, 690], [392, 690]], 4);
  c.save(); c.translate(676, 548); c.rotate(-0.05); slab(c, PAPER, [[0, 0], [136, -2], [136, 66], [0, 68]], 4); word(c, "NO TOCAR", 12, 12, { size: 17, weight: 0.17 }); word(c, "GRADY", 36, 40, { size: 14, color: hot() }); c.restore();
  // ventana de papel, cartel, estantes
  at(c, 1052, 150, 0.9, () => paperWindow(c, o.window, t)); at(c, 1530, 172, 0.92, () => poster(c)); shelves(c, 1740);
  o.people?.(c);
  // mesa del teletipo
  desk(c, 1070, 556); at(c, 1350, 566, 0.74, () => teletype(c, 120, 5)); at(c, 1566, 566, 0.5, () => cup(c)); at(c, 1132, 566, 0.56, () => phone(c));
  // silla
  if (o.chair !== false) at(c, 1346, 0, 1, () => { shape(c, K, [[-64, 592, 1], [-56, 506], [0, 494], [56, 506], [64, 592, 1], [50, 660], [-50, 660]], 6); stroke(c, cold(), 6, [[-40, 586], [-34, 524], [0, 512], [40, 520]], "ambos"); stroke(c, K, 15, [[0, 660], [0, 750]], "firme"); for (const d of [-60, 0, 60]) stroke(c, K, 12, [[0, 746], [d, 780]], "firme"); });
  // mesa de pruebas: la caja con la corbata
  slab(c, cold(0.9), [[1650, 590], [1724, 588], [1736, 612], [1640, 614]], 5); for (const X of [1652, 1708]) slab(c, K, [[X, 612], [X + 14, 612], [X + 12, F + 60], [X + 2, F + 60]], 3); slab(c, PAPER, [[1646, 540], [1728, 538], [1730, 592], [1644, 593]], 5); word(c, "PRUEBAS", 1653, 558, { size: 12, weight: 0.17 }); stroke(c, K, 15, [[1670, 540], [1664, 518], [1680, 508], [1698, 540]], "firme");
  at(c, 1360, 92, 0.92, () => lamp(c, 90)); void clip; void closed; void dry; void grade; void outline;
}
