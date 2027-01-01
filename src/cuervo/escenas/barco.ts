// Vapores de 1941 vistos de lado, con la línea de flotación en y = 0 y la proa a la derecha.
import { caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import type { Ctx } from "../papel/tijera";

export interface Barco { casco: string; linea: string; chimenea: string; banda: string; alto?: number; grua?: boolean }
export const CARLOTA: Barco = { casco: T.tinta, linea: T.rojo, chimenea: T.mostaza, banda: T.noche }, RITA: Barco = { casco: "#23604f", linea: T.rojo, chimenea: T.rojo, banda: T.nieve, grua: true };
/** Mide unas 100 unidades de largo. `roto` le abre el agujero de la proa, con su armario. */
export function barco(c: Ctx, b: Barco, o: { roto?: boolean; humo?: boolean } = {}): void {
  if (o.humo) for (const [x, y, r] of [[-15, -52, 5], [-25, -60, 7.5], [-39, -66, 10], [-56, -69, 11]] as const) { disco(c, x, y, r, T.escarcha, r * 0.8); sombra(c, `M${x - r} ${y}A${r} ${r * 0.8} 0 1 0 ${x + r} ${y}A${r} ${r * 0.8} 0 1 0 ${x - r} ${y}Z`, "lapiz", T.cielo, 0.6); }
  raya(c, "M-32 -14L-32 -47M28 -14L28 -45", T.madera, 2); raya(c, "M-32 -44L-48 -16M-32 -44L-14 -24M28 -42L12 -24M28 -42L44 -15", T.pizarra, 0.9); if (b.grua) raya(c, "M28 -18L40 -36M-32 -18L-44 -34", T.ocre, 2.2);
  caja(c, -16, -25, 32, 13, T.nieve); caja(c, -12, -34, 21, 10, T.nieve); caja(c, 2, -41, 9, 8, T.escarcha); for (let x = -12; x < 14; x += 6) disco(c, x, -18, 1.4, T.noche); for (let x = -8; x < 8; x += 5) caja(c, x, -31, 3, 3.4, T.azul); raya(c, "M-17 -25L17 -25", T.cielo, 1.2);
  plano(c, "M-12 -33L-10 -50L-1 -50L-2 -33Z", b.chimenea); caja(c, -10.6, -45, 9.6, 4, b.banda); plano(c, "M-10 -50L-1 -50L-1.4 -47L-10.3 -47Z", T.noche);
  const d = "M-50 -13C-40 -12 30 -12 40 -14L54 -20C51 -10 47 2 43 9L-43 9C-48 4 -50 -4 -50 -13Z"; plano(c, d, b.casco); sombra(c, d, "seco", T.noche, 0.8); c.save(); c.clip(new Path2D(d)); caja(c, -60, 1.5, 130, 10, b.linea); raya(c, "M-60 1L60 1", T.nieve, 1.2); raya(c, "M-50 -10C-40 -9 30 -9 42 -11.4", T.hielo, 1.1); c.restore(); disco(c, 41, -9, 1.5, T.nieve);
  if (o.roto) { plano(c, "M22 -7L29 -11L33 -6L39 -7L36 -1L39 4L31 3L27 7L25 1L20 0Z", T.noche); caja(c, 25, -7, 9, 11, T.tabla); raya(c, "M29.5 -7L29.5 4M26.6 -2L28 -2M31 -2L32.4 -2", T.ciruela, 1); }
}
/** La misma nave en miniatura, a una tinta: para verla de lejos. */
export function lejano(c: Ctx, k: string, n: number): void { const h = [0, 3, -2][n % 3]!; plano(c, "M-24 -6L22 -7L29 -10L24 3L-21 3Z", k); caja(c, -8, -12, 15, 7, k); caja(c, -4, -16, 8, 5, k); plano(c, `M-5 -14L-4 ${-25 - h}L1 ${-25 - h}L1 -14Z`, k); raya(c, `M-16 -6L-16 ${-22 + h}M14 -6L14 ${-21 - h}`, k, 1.4); if (n % 3 === 1) raya(c, "M-16 -18L-9 -8M14 -18L8 -8", k, 0.9); }
