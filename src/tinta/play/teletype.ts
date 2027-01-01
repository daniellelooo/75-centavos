// El teletipo grande donde se escribe: papel continuo con bandas, rodillo, cuerpo y los sitios de las teclas.
import { at, blob, clip, closed, cold, dry, fill, hot, ink, K, line, onCold, onHot, outline, PAPER, poly, rng, slab, stroke, theme, type Ctx, type P, type XY } from "../ink";
import { word } from "../letters";
import { settings } from "../settings";

export const PANEL: XY[] = [[472, 28], [1414, 24], [1416, 784], [468, 786]];
/** Papel: izquierda, derecha y sitio del texto. */
export const SHEET = { x0: 548, x1: 1336, tx: 606, tw: 672, edit: 62, editH: 214, out: 292, outH: 304 };
const tt = (c: Ctx, t: string, x: number, y: number, size: number, col = K, align: CanvasTextAlign = "left") => { c.font = `700 ${size}px "Courier Prime"`; c.fillStyle = col; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillText(t, x, y); c.textAlign = "left"; };

export function machine(c: Ctx, head: string) {
  const p = new Path2D(); PANEL.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath();
  clip(c, p, () => {
    c.fillStyle = hot(); c.fillRect(440, 0, 1010, 810); fill(c, K, [[1180, 0, 1], [1440, 0, 1], [1440, 810, 1], [1290, 810, 1]]); poly(c, K, [[440, 560], [1440, 548], [1440, 810], [440, 810]]);
    for (let i = 0; i < 5; i++) { const y = 96 + i * 92; c.fillStyle = PAPER; c.beginPath(); c.arc(508, y, 3.4, 0, 7); c.fill(); }
  });
  outline(c, PANEL.map(([x, y]) => [x, y, 1] as P), 7, K, 4, [-0.55, -0.83], 0.72);
  // papel que sube y se sale de la viñeta
  const { x0, x1 } = SHEET; poly(c, K, [[x0 + 12, -20], [x1 + 14, -20], [x1 + 16, 626], [x0 + 10, 626]]); poly(c, PAPER, [[x0, -20], [x1, -20], [x1 + 2, 626], [x0 - 2, 626]]);
  const band = theme.name === "uno" ? ink(0, 0.13) : theme.name === "dos" || theme.name === "enero" ? ink(0, 0, 0.11) : ink(0, 0.02, 0.1); c.fillStyle = band; for (let y = 64; y < 610; y += 54) c.fillRect(x0 + 40, y, x1 - x0 - 80, 27);
  for (const x of [x0 + 30, x1 - 32]) { c.fillStyle = ink(0.95); for (let y = -6; y < 620; y += 9) c.fillRect(x, y, 2.4, 4.4); } c.fillStyle = K; for (let y = 8; y < 612; y += 25) for (const x of [x0 + 19, x1 - 19]) { c.beginPath(); c.arc(x, y, 5.4, 0, 7); c.fill(); }
  line(c, K, 5, x0, -20, x0 - 2, 626, 3); line(c, K, 6, x1, -20, x1 + 2, 626, 5); tt(c, head, SHEET.tx, 44, 16); for (let x = SHEET.tx; x < SHEET.tx + SHEET.tw; x += 15) { c.fillStyle = K; c.fillRect(x, 283, 8, 2.4); }
  // rodillo
  poly(c, K, [[500, 606], [1392, 604], [1392, 652], [500, 654]]); stroke(c, cold(), 7, [[540, 617], [900, 614], [1350, 616]], "firme"); stroke(c, PAPER, 3, [[700, 626], [900, 624], [1100, 625]], "ambos"); for (const x of [508, 1384]) { const k = blob(x, 629, 25, 30); fill(c, hot(), k); outline(c, k, 7); for (let i = -2; i < 3; i++) line(c, K, 3.4, x - 15, 629 + i * 9, x + 15, 628 + i * 9, i); }
  // cuerpo
  const b: P[] = [[486, 648, 1], [1404, 645, 1], [1440, 830, 1], [450, 830, 1]]; clip(c, p, () => { fill(c, cold(0.95), b); outline(c, b, 9); clip(c, closed(b), () => { fill(c, K, [[440, 640, 1], [512, 640, 1], [494, 810, 1], [440, 810, 1]]); dry(c, PAPER, 18, [[980, 660], [1160, 657], [1380, 664]], 4, 3); }); line(c, K, 5, 510, 719, 1412, 716); });
  const r = rng(7); for (let i = 0; i < 3; i++) { const q = blob(1322 + i * 26, 661, 7, 7); fill(c, r() > 0.4 ? hot() : PAPER, q); outline(c, q, 4); } word(c, "CONTINENTAL", 532, 653, { size: 13, weight: 0.2, color: onCold() }); void slab; void at;
}
/** En ventanas más altas que la página, el papel continuo sigue subiendo hasta el borde. */
export function rise(c: Ctx) {
  const { x0, x1 } = SHEET; c.fillStyle = K; c.fillRect(x1, -400, 14, 402); c.fillStyle = PAPER; c.fillRect(x0, -400, x1 - x0, 402); c.fillStyle = K; for (const x of [x0 - 2.6, x1 - 3]) c.fillRect(x, -400, 5.6, 404);
  for (let y = -17; y > -400; y -= 25) for (const x of [x0 + 19, x1 - 19]) { c.beginPath(); c.arc(x, y, 5.4, 0, 7); c.fill(); } c.fillStyle = ink(0.95); for (const x of [x0 + 30, x1 - 32]) for (let y = -6; y > -400; y -= 9) c.fillRect(x, y, 2.4, 4.4);
}
/** Carro que imprime: va y viene sobre el rodillo mientras sale la respuesta. */
export function carriage(c: Ctx, u: number, y: number) { const x = SHEET.tx + u * SHEET.tw; poly(c, K, [[x - 24, 592], [x + 24, 592], [x + 30, 612], [x - 30, 612]]); poly(c, hot(), [[x - 16, 596], [x + 16, 596], [x + 19, 606], [x - 19, 606]]); void y; }
/** Ficha de cartulina con pestañas: lección, tablas y pistas. */
export const CARD = { x: 30, y: 502, w: 418, h: 280 }, MEMO = { x: 30, y: 290, w: 418, h: 168 };
/** Reparte la columna: el encargo ocupa lo que dice y la ficha se queda con el resto. */
export interface Column { h: number; y: number; ch: number }
export function column(task: string): Column {
  const per = Math.floor((MEMO.w - 36) / (10.21 * settings.size)); let n = 1, x = 0; for (const w of task.replace(/[`*]/g, "").split(" ")) { if (x && x + w.length > per) { n++; x = 0; } x += w.length + 1; }
  const h = Math.round(Math.min(192 + (settings.size - 1) * 230, 54 + n * 21.7 * settings.size)), y = MEMO.y + h + 44; return { h, y, ch: CARD.y + CARD.h - y };
}
export function memo(c: Ctx, n: string, title = "ENCARGO", h = MEMO.h) {
  const { x, y, w } = MEMO; c.save(); c.translate(7, 8); poly(c, K, [[x, y], [x + w, y - 3], [x + w - 2, y + h], [x + 2, y + h + 2]]); c.restore(); slab(c, PAPER, [[x, y], [x + w, y - 3], [x + w - 2, y + h], [x + 2, y + h + 2]], 5, 2);
  poly(c, hot(), [[x + 3, y + 3], [x + w - 4, y], [x + w - 4, y + 29], [x + 3, y + 31]]); line(c, K, 4, x, y + 31, x + w, y + 29); word(c, title, x + 16, y + 8, { size: 16, color: onHot(), weight: 0.18 }); word(c, n, x + w - 62, y + 8, { size: 16, color: onHot(), weight: 0.18 });
  c.lineCap = "round"; for (const [q, col] of [[9, K], [3.4, PAPER]] as const) { c.strokeStyle = col; c.lineWidth = q; c.stroke(new Path2D(`M${x + 196} ${y + 22}V${y - 20}Q${x + 196} ${y - 32} ${x + 207} ${y - 32}Q${x + 218} ${y - 32} ${x + 218} ${y - 20}V${y + 14}`)); }
}
export function indexCard(c: Ctx, y = CARD.y, h = CARD.h) { const { x, w } = CARD; c.save(); c.translate(7, 8); poly(c, K, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); c.restore(); slab(c, PAPER, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 5, 6); }
