// La tarjeta perforada: 80 columnas, 12 filas, el código de agujeros de verdad (perforadora 029).
// Los agujeros de cada tarjeta son los de su fila, así que dos tarjetas iguales se ven iguales.
import { fill, hot, ink, K, legible, once, PAPER, poly, rng, stroke, type Ctx, type P } from "../ink";

/** Filas perforadas de cada signo: 12, 11, 0, 1..9. */
const PUNCH: Record<string, number[]> = { "&": [12], "-": [11], "/": [0, 1], ".": [12, 3, 8], ",": [0, 3, 8], "$": [11, 3, 8], "*": [11, 4, 8], "(": [12, 5, 8], ")": [11, 5, 8], "'": [5, 8], "=": [6, 8], "\"": [7, 8], ":": [2, 8], "#": [3, 8], "@": [4, 8], "%": [0, 4, 8], "?": [0, 7, 8], "<": [12, 4, 8], ">": [0, 6, 8], "+": [12, 6, 8], "_": [0, 5, 8], ";": [11, 6, 8], "!": [11, 2, 8] };
export function punches(ch: string): number[] {
  const c = ch.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  if (/[0-9]/.test(c)) return [+c];
  if (c >= "A" && c <= "I") return [12, c.charCodeAt(0) - 64];
  if (c >= "J" && c <= "R") return [11, c.charCodeAt(0) - 73];
  if (c >= "S" && c <= "Z") return [0, c.charCodeAt(0) - 81];
  return PUNCH[c] ?? [];
}
const ROWS = [12, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
export const CARD_W = 520, CARD_H = 228;
export interface CardLook { /** Solo los agujeros: lo que dice ya lo lleva la pestaña. */ plain?: boolean; cols?: number; tint?: "papel" | "calida" | "fria"; taped?: number; hide?: boolean; serial?: string }

const perCard = (widths: number[], cols?: number) => cols ?? Math.max(34, widths.reduce((a, b) => a + b, 0) + 2);
/** Sitio de un campo en la tarjeta: [izquierda, derecha]. */
export function fieldSpan(widths: number[], i: number): [number, number] { const dx = (CARD_W - 34) / perCard(widths), a = widths.slice(0, i).reduce((p, q) => p + q, 0); return [18 + (a - 0.4) * dx, 18 + (a + widths[i] - 0.7) * dx]; }
/** Dibuja una tarjeta con sus campos: cada campo ocupa columnas fijas, como en un juego de tarjetas de verdad. */
export function card(c: Ctx, fields: string[], widths: number[], o: CardLook = {}) {
  const W = CARD_W, H = CARD_H, n = perCard(widths, o.cols), x0 = 18, x1 = W - 16, dx = (x1 - x0) / n, fs = Math.min(23, dx * 1.72), mute = o.plain || !legible(c, fs), y0 = mute ? 30 : 42, dy = (H - y0 - 14) / 12;
  const edge: P[] = [[24, 0, 1], [W - 7, 0, 1], [W, 7, 1], [W, H - 7, 1], [W - 7, H, 1], [7, H, 1], [0, H - 7, 1], [0, 26, 1]];
  c.save(); c.translate(5, 7); fill(c, K, edge); c.restore();
  fill(c, o.tint === "calida" ? hot(0.34) : o.tint === "fria" ? ink(0, 0, 0.3) : PAPER, edge);
  c.strokeStyle = K; c.lineWidth = 4; c.lineJoin = "round"; c.stroke(new Path2D(`M24 0H${W - 7}L${W} 7V${H - 7}L${W - 7} ${H}H7L0 ${H - 7}V26Z`));
  // filas de números impresas, casi invisibles
  const ds = Math.min(9.6, dy * 0.66), step = n > 48 ? 3 : 2, nums = !mute && legible(c, ds); c.fillStyle = ink(0, 0.36, 0.14); c.font = `${ds}px "Courier Prime"`; c.textAlign = "center"; c.textBaseline = "middle";
  for (let r = 2; r < 12; r++) for (let i = 0; i < n; i += step) if (nums) c.fillText(String(ROWS[r]), x0 + (i + 0.5) * dx, y0 + (r + 0.5) * dy); else c.fillRect(x0 + (i + 0.5) * dx - 1.1, y0 + (r + 0.5) * dy - 3, 2.2, 6);
  // campos: línea de separación y texto impreso arriba
  let col = 0; c.textAlign = "left"; c.textBaseline = "alphabetic";
  fields.forEach((f, i) => {
    const X = x0 + col * dx;
    if (i) { c.fillStyle = K; c.fillRect(X - dx * 0.5, 10, 1.6, H - 20); }
    c.fillStyle = K; c.font = `700 ${fs}px "Courier Prime"`;
    [...f.toUpperCase()].slice(0, widths[i]).forEach((ch, j) => {
      const cx = X + (j + 0.5) * dx; c.textAlign = "center"; if (!mute) c.fillText(ch, cx, 28);
      if (!o.hide) for (const p of punches(ch)) { const r = ROWS.indexOf(p); c.fillRect(cx - dx * 0.3, y0 + r * dy + dy * 0.16, dx * 0.6, dy * 0.72); }
    });
    col += widths[i];
  });
  if (o.taped !== undefined) tape(c, x0 + (o.taped + 0.5) * dx, y0 + 4 * dy, dy * 9);
  if (o.serial && legible(c, 13)) { c.fillStyle = K; c.font = `700 13px "Courier Prime"`; c.textAlign = "right"; c.fillText(o.serial, W - 12, H - 7); }
  c.textAlign = "left";
}
/** Tira de celo que tapa un agujero. */
function tape(c: Ctx, x: number, y: number, h: number) {
  c.save(); c.translate(x, y); c.rotate(0.06); const r = rng(4), p: [number, number][] = [[-17, -h / 2], [17, -h / 2 + 2], [17, h / 2], [-17, h / 2 - 2]];
  poly(c, ink(0, 0.42, 0.12), p); for (let i = -2; i < 3; i++) stroke(c, PAPER, 2.4, [[-15 + r() * 4, i * h * 0.17], [15 - r() * 4, i * h * 0.17 - 5]], "ambos", i);
  c.strokeStyle = K; c.lineWidth = 3; c.stroke(new Path2D(`M-17 ${-h / 2}L17 ${-h / 2 + 2}V${h / 2}L-17 ${h / 2 - 2}Z`)); c.restore();
}
const cache = new Map<string, HTMLCanvasElement>();
/** Lámina de tarjeta ya dibujada, a z píxeles por unidad (se guarda por contenido). */
export function cardSheet(fields: string[], widths: number[], o: CardLook, z: number, key: string) {
  const id = `${key}|${z}|${fields.join("~")}|${widths.join(",")}|${o.tint ?? ""}${o.taped ?? ""}${o.hide ?? ""}${o.serial ?? ""}${o.plain ? "p" : ""}`;
  let s = cache.get(id);
  if (!s) { if (cache.size > 120) cache.clear(); s = once(CARD_W + 12, CARD_H + 14, z, (c) => { c.translate(3, 3); card(c, fields, widths, o); }); cache.set(id, s); }
  return s;
}
/** Anchura de cada campo para un juego de filas. */
export const fieldWidths = (columns: string[], rows: unknown[][]) => columns.map((_, i) => Math.max(2, ...rows.map((r) => String(r[i] ?? "").length)) + 1);
