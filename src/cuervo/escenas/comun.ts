// Lo que se repite de una página a otra: margen, lomo, libros, maderas, papel pintado, ventanas y nieve.
import { PAG } from "../papel/pliego";
import { azar, caja, disco, patron, plano, pulso, raya, sombra, T, texto, type Trama } from "../papel/tinta";
import { U, type Ctx } from "../papel/tijera";

export const AW = PAG.w * U, AD = (PAG.d * U) / 2;
/** El margen blanco de la página, el número y la sombra del lomo. Va al final del dibujo del suelo. */
export function margen(c: Ctx, n: number, o: { tinta?: string; papel?: string } = {}): void {
  const m = 15, p = o.papel ?? "#f6f9fc"; c.fillStyle = p; for (const [x, y, w, h] of [[-AW, -AD, AW * 2, m], [-AW, AD - m * 1.9, AW * 2, m * 2], [-AW, -AD, m, AD * 2], [AW - m, -AD, m, AD * 2]] as const) c.fillRect(x, y, w, h);
  const r = azar(n * 31); pulso(c, [-AW + m, -AD + m, AW - m, -AD + m, AW - m, AD - m * 1.9, -AW + m, AD - m * 1.9, -AW + m, -AD + m], p, 3.4, r);
  texto(c, String(n * 2), -AW + 34, AD - 8.5, 15, o.tinta ?? T.tinta, { f: "Cabin", peso: 600 }); texto(c, String(n * 2 + 1), AW - 34, AD - 8.5, 15, o.tinta ?? T.tinta, { f: "Cabin", peso: 600 });
  const g = c.createLinearGradient(-46, 0, 46, 0); g.addColorStop(0, "rgba(18,30,66,0)"); g.addColorStop(0.46, "rgba(18,30,66,.26)"); g.addColorStop(0.5, "rgba(18,30,66,.5)"); g.addColorStop(0.54, "rgba(18,30,66,.26)"); g.addColorStop(1, "rgba(18,30,66,0)"); c.fillStyle = g; c.fillRect(-46, -AD, 92, AD * 2);
}
export const trama = (c: Ctx, x: number, y: number, w: number, h: number, t: Trama, color: string, a = 1, giro = 0, e = 1) => { c.save(); c.globalAlpha = a; c.fillStyle = patron(c, t, color, giro, e); c.fillRect(x, y, w, h); c.restore(); };
/** La ranura por la que se desliza un muñeco. */
export const ranura = (c: Ctx, x0: number, x1: number, z: number) => { raya(c, `M${x0} ${z}L${x1} ${z}`, "rgba(12,20,46,.55)", 2.6); disco(c, x0, z, 2.6, "rgba(12,20,46,.55)"); disco(c, x1, z, 2.6, "rgba(12,20,46,.55)"); };
/** Parqué en espiga: columnas de tablillas inclinadas que se encuentran en punta. */
export function espiga(c: Ctx, x0: number, y0: number, x1: number, y1: number, col: string[], junta: string, s = 1): void {
  const r = azar(5), C = 46 * s, W = 15 * s, q = C * 0.72; c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip();
  for (let x = x0, i = 0; x < x1; x += C, i++) { const d = i % 2 ? q : -q; for (let y = y0 - Math.abs(q); y < y1 + Math.abs(q); y += W) { const p = `M${x} ${y}L${x + C} ${y + d}L${x + C} ${y + W + d}L${x} ${y + W}Z`; plano(c, p, col[Math.floor(r() * col.length)]!); sombra(c, p, "seco", junta, 0.5, undefined, i % 2 ? 36 : -36, 0.8); raya(c, p, junta, 1); } } c.restore();
}
/** Tablas a lo largo de x. */
export function tablas(c: Ctx, x0: number, y0: number, x1: number, y1: number, alto: number, col: string[], junta: string, s = 3): void {
  const r = azar(s); for (let y = y0, i = 0; y < y1; y += alto, i++) { let x = x0 - r() * 160; while (x < x1) { const w = 120 + r() * 170, a = Math.max(x, x0), b = Math.min(x + w, x1), h = Math.min(alto, y1 - y); if (b > a) { caja(c, a, y, b - a, h, col[Math.floor(r() * col.length)]!); trama(c, a, y, b - a, h, "seco", junta, 0.45); raya(c, `M${b} ${y}L${b} ${y + h}`, junta, 1.2); disco(c, a + 5, y + h / 2, 0.9, junta); disco(c, b - 5, y + h / 2, 0.9, junta); } x += w; } raya(c, `M${x0} ${y}L${x1} ${y}`, junta, 1.5); }
}
export const LOMOS = [T.rojo, T.azul, T.pino, T.mostaza, T.hielo, T.vino, T.musgo, T.tinta, T.nieve, T.cielo, T.caoba];
/** Una fila de libros apoyada en y, con alto máximo h. */
export function libros(c: Ctx, x: number, y: number, w: number, h: number, s: number, o: { col?: string[]; hueco?: number } = {}): void {
  const r = azar(s), col = o.col ?? LOMOS, fin = x + w; let ant = ""; while (x < fin - 6) {
    if (o.hueco && r() < o.hueco) { x += 8 + r() * 16; continue; } const g = Math.min(7 + r() * 10, fin - x), a = h * (0.68 + r() * 0.3); let k = col[Math.floor(r() * col.length)]!; if (k === ant) k = col[(col.indexOf(k) + 1) % col.length]!; ant = k; const cae = r() < 0.06 && fin - x > 26; c.save(); c.translate(x, y); if (cae) { c.translate(4, 0); c.rotate(0.16); }
    caja(c, 0, -a, g - 0.8, a, k); trama(c, 0, -a, g - 0.8, a, "lapiz", T.noche, 0.5); const cl = k === T.nieve || k === T.hielo || k === T.mostaza || k === T.cielo ? T.tinta : T.escarcha, t = r(); if (t < 0.6) { caja(c, 1, -a * 0.86, g - 2.8, 1.6, cl); caja(c, 1, -a * 0.8, g - 2.8, 1, cl); caja(c, 1, -a * 0.16, g - 2.8, 1.6, cl); } if (t > 0.35 && g > 9) caja(c, g * 0.28, -a * 0.68, g * 0.34, a * 0.34, cl); c.restore(); x += g + (cae ? 9 : 0);
  }
}
export function estanteria(c: Ctx, x: number, y: number, w: number, h: number, filas: number, s: number, o: { mad?: string; osc?: string; fondo?: string; col?: string[] } = {}): void {
  const mad = o.mad ?? T.madera, osc = o.osc ?? T.ciruela, b = 11, pie = 20, cab = 20; caja(c, x, y - h, w, h, mad); trama(c, x, y - h, w, h, "seco", osc, 0.9, 90, 1.2); const H = (h - pie - cab) / filas;
  for (let i = 0; i < filas; i++) { const yy = y - pie - i * H; caja(c, x + b, yy - H + 7, w - 2 * b, H - 7, o.fondo ?? "#2a1724"); libros(c, x + b + 2, yy, w - 2 * b - 4, H - 12, s * 17 + i * 5, { hueco: 0.05, col: o.col }); trama(c, x + b, yy - H + 7, w - 2 * b, 9, "lapiz", "#120812", 1); caja(c, x + b, yy, w - 2 * b, 7, mad); raya(c, `M${x + b} ${yy + 0.8}L${x + w - b} ${yy + 0.8}`, T.tabla, 1.6); }
  plano(c, `M${x - 7} ${y - h + 2}L${x + w + 7} ${y - h + 2}L${x + w + 3} ${y - h - 9}L${x - 3} ${y - h - 9}Z`, mad); raya(c, `M${x - 6} ${y - h + 2}L${x + w + 6} ${y - h + 2}`, osc, 2); raya(c, `M${x + b} ${y - h + cab - 4}L${x + w - b} ${y - h + cab - 4}`, osc, 1.6); caja(c, x - 3, y - 12, w + 6, 12, mad); raya(c, `M${x - 3} ${y - 12}L${x + w + 3} ${y - 12}`, osc, 1.8);
}
/** Papel pintado de medallones. */
export function pared(c: Ctx, x: number, y: number, w: number, h: number, base: string, dib: string, s = 46): void {
  caja(c, x, y, w, h, base); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); let f = 0; for (let yy = y - 10; yy < y + h + s; yy += s * 0.72, f++) for (let xx = x - s + (f % 2 ? s / 2 : 0); xx < x + w + s; xx += s) { c.save(); c.translate(xx, yy); plano(c, "M0 -15C6 -8 10 -6 10 0C10 6 5 8 0 14C-5 8 -10 6 -10 0C-10 -6 -6 -8 0 -15Z", dib); plano(c, "M0 -8C3 -4 5 -2 5 0C5 3 3 5 0 8C-3 5 -5 3 -5 0C-5 -2 -3 -4 0 -8Z", base); disco(c, 0, 0, 1.7, dib); disco(c, 0, 20, 1.5, dib); disco(c, 15, 4, 1.2, dib); disco(c, -15, 4, 1.2, dib); c.restore(); } c.restore();
  trama(c, x, y, w, h, "lapiz", T.noche, 0.2, 0, 1.6);
}
export function moldura(c: Ctx, x: number, y: number, w: number, h: number, color = T.escarcha, som = T.cielo): void { caja(c, x, y, w, h, color); raya(c, `M${x} ${y + h * 0.34}L${x + w} ${y + h * 0.34}M${x} ${y + h * 0.62}L${x + w} ${y + h * 0.62}`, som, 1.4); raya(c, `M${x} ${y + h}L${x + w} ${y + h}`, T.tinta, 1.4); }
export function copos(c: Ctx, x: number, y: number, w: number, h: number, n: number, s: number, max = 2.4): void { const r = azar(s); for (let i = 0; i < n; i++) disco(c, x + r() * w, y + r() * h, 0.8 + r() * max, T.nieve); }
export function arbol(c: Ctx, x: number, y: number, h: number, color: string, som: string, nieve = true): void {
  caja(c, x - h * 0.03, y - h * 0.16, h * 0.06, h * 0.16, T.ciruela); const n = 5; for (let i = 0; i < n; i++) { const a = y - h * 0.1 - (i * h * 0.8) / n, w = h * 0.3 * (1 - i / (n + 0.4)), t = a - h * 0.3, d = `M${x - w} ${a}C${x - w * 0.5} ${a + 4} ${x + w * 0.5} ${a + 4} ${x + w} ${a}C${x + w * 0.45} ${a - h * 0.08} ${x + w * 0.16} ${t + h * 0.06} ${x} ${t}C${x - w * 0.16} ${t + h * 0.06} ${x - w * 0.45} ${a - h * 0.08} ${x - w} ${a}Z`; plano(c, d, color); sombra(c, d, "lapiz", som, 0.8, `M${x - w - 4} ${t}L${x} ${t}L${x - w * 0.1} ${a + 8}L${x - w - 4} ${a + 8}Z`); if (nieve) plano(c, `M${x + w * 0.96} ${a}C${x + w * 0.4} ${a - h * 0.07} ${x + w * 0.14} ${t + h * 0.07} ${x} ${t}C${x - 1} ${t + h * 0.1} ${x + w * 0.2} ${a - h * 0.06} ${x + w * 0.5} ${a - 3}Z`, T.nieve); }
}
