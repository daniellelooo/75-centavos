// Las cuentas de la página de cifras, sin nada de pantalla.
import { MISIONES } from "../shared/conteo";
export interface Fila { juego: string; hito: string; n: number }
export interface Paso { hito: string; n: number; pierde: number }
export interface Embudo { pasos: Paso[]; empiezan: number; terminan: number; telefono: number; peor: number | null }

/** De las casillas sueltas a la escalera de un juego: empezaron, pasaron la 1, la 2… `peor` es el escalón donde se va más gente. */
export function embudo(filas: Fila[], juego: string): Embudo {
  const n = (h: string) => filas.filter((f) => f.juego === juego && f.hito === h).reduce((a, f) => a + Number(f.n), 0);
  const pasos = ["empieza", ...Array.from({ length: MISIONES[juego] ?? 0 }, (_, i) => `m${i + 1}`)].map((hito) => ({ hito, n: n(hito), pierde: 0 }));
  let peor: number | null = null;
  pasos.forEach((p, i) => { if (!i) return; p.pierde = Math.max(0, pasos[i - 1].n - p.n); if (p.pierde > 0 && (peor === null || p.pierde > pasos[peor].pierde)) peor = i; });
  return { pasos, empiezan: pasos[0].n, terminan: n("fin"), telefono: n("telefono"), peor };
}
/** Marcas redondas para el eje: de 0 al primer número limpio que cubre el máximo, en 2 a 5 tramos. */
export function marcas(max: number): number[] {
  if (max <= 4) return Array.from({ length: Math.max(1, max) + 1 }, (_, i) => i);
  const bruto = max / 4, diez = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map((k) => k * diez).find((p) => p >= bruto && Number.isInteger(p))!;
  return Array.from({ length: Math.ceil(max / paso) + 1 }, (_, i) => i * paso);
}
export const gente = (n: number): string => (n === 1 ? "1 persona" : `${n.toLocaleString("es-CO")} personas`);
export const parte = (n: number, de: number): string => (de ? `${Math.round((n / de) * 100)} %` : "");

/** Números inventados para ver la página antes de que haya gente. Siempre se muestran con el rótulo de ejemplo. */
export function ejemplo(): Fila[] {
  const baja = (juego: string, empieza: number, fuga: number[], telefono: number): Fila[] => { let n = empieza; const out: Fila[] = [{ juego, hito: "telefono", n: telefono }, { juego, hito: "empieza", n }]; for (let i = 0; i < MISIONES[juego]; i++) { n = Math.max(0, n - (fuga[i] ?? 0)); out.push({ juego, hito: `m${i + 1}`, n }); } out.push({ juego, hito: "fin", n }); return out; };
  return [...baja("75-centavos", 128, [19, 8, 27, 6, 9, 5, 4, 6, 3, 4, 5, 2, 3, 2, 2, 3, 1, 2, 1, 2, 2, 1, 0, 1, 1, 1, 0, 1, 0, 0], 212), ...baja("diez-dias", 34, [6, 3, 4, 2, 5, 1, 2, 1, 1, 0, 1, 0], 41), ...baja("la-consulta", 22, [7, 2, 3, 1, 1, 2, 0, 1, 0, 1, 0, 0], 18), ...baja("codigo-cuervo", 15, [3, 2, 1, 2, 1, 0, 1, 0, 1, 0, 0, 0], 9), ...baja("medianoche", 11, [2, 1, 2, 0, 1, 1, 0, 0, 1, 0, 0, 0], 7)];
}
