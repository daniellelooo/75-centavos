// Piezas que comparten los muñecos: manos, mangas, zapatos y mejillas.
import { disco, patron, plano, raya, sombra, T } from "../papel/tinta";
import type { Ctx } from "../papel/tijera";

/** Mano de manopla con el pulgar hacia la derecha. Nace en (0,0) y cuelga. */
export function mano(c: Ctx, x: number, y: number, piel: string, o: { cerrada?: boolean; esc?: number; guante?: string } = {}): void {
  c.save(); c.translate(x, y); c.scale(o.esc ?? 1, o.esc ?? 1); const k = o.guante ?? piel, d = o.cerrada ? "M-6.5 -2C-9 3 -8 11 -2 12C4 13 8.5 10 8 3L6.5 -3Z" : "M-6 -3C-8.6 3 -7.6 12 -4.4 15C-1.4 16.6 4.6 15.4 6.2 10.6C7.4 6.6 7 1 6 -3Z";
  plano(c, "M3.6 -1C8.6 -.6 12.4 3.4 11.6 8.4C9.6 10.4 6.4 8.4 4.6 5.4Z", k); plano(c, d, k); sombra(c, d, "lapiz", o.guante ? T.noche : T.rubor, 0.5, "M-9 -4L0 -4L-3 18L-9 18Z"); raya(c, o.cerrada ? "M-3.4 11.4C-3.6 9 -3.4 7.4 -2.6 6M1.4 12C1.2 9.6 1.4 8 2 6.6" : "M-2.6 15.4C-3 12.6 -2.8 10.6 -2.4 8.6M1.6 15.2C1.4 12.4 1.6 10.4 2 8.6", o.guante ? T.noche : "#b9735f", 1); c.restore();
}
/** Manga que cae desde el hombro o el codo. */
export function manga(c: Ctx, L: number, a: number, b: number, color: string, som: string, o: { puno?: string; rayas?: string } = {}): void {
  const d = `M${-a} -3C${-a} ${-a - 2} ${a} ${-a - 2} ${a} -3L${b} ${L}C${b} ${L + b * 0.7} ${-b} ${L + b * 0.7} ${-b} ${L}Z`; plano(c, d, color); if (o.rayas) { c.save(); c.clip(new Path2D(d)); for (let x = -a; x < a; x += 4) raya(c, `M${x} -14L${x} ${L + 10}`, o.rayas, 0.9); c.restore(); }
  sombra(c, d, "lapiz", som, 0.85, `M${-a - 2} -20L${-a * 0.1} -20L${-b * 0.35} ${L + 12}L${-a - 2} ${L + 12}Z`); if (o.puno) { const p = `M${-b - 1.4} ${L - 5}L${b + 1.4} ${L - 5}L${b + 1.2} ${L + 2.4}C${b * 0.4} ${L + 4} ${-b * 0.4} ${L + 4} ${-b - 1.2} ${L + 2.4}Z`; plano(c, p, o.puno); }
}
export function mejilla(c: Ctx, x: number, y: number, r: number, color: string = T.rojo, a = 0.55): void { c.save(); c.globalAlpha = a; c.fillStyle = patron(c, "puntos", color, 20, 0.9); c.beginPath(); c.ellipse(x, y, r, r * 0.86, 0, 0, 7); c.fill(); c.globalAlpha = a * 0.34; disco(c, x, y, r * 0.8, color, r * 0.66); c.restore(); }
export function zapato(c: Ctx, x: number, color: string, som: string, L = 22, h = 11): void { const d = `M${x - 7} ${-h}C${x - 9} ${-h * 0.4} ${x - 9} 0 ${x - 7} 0L${x + L - 7} 0C${x + L - 4} ${-h * 0.5} ${x + L - 11} ${-h * 0.72} ${x + 5} ${-h}Z`; plano(c, d, color); sombra(c, d, "lapiz", som, 0.8, `M${x - 12} ${-h - 2}L${x + 2} ${-h - 2}L${x} 2L${x - 12} 2Z`); raya(c, `M${x - 7} -1.6L${x + L - 7} -1.6`, som, 1.8); }
