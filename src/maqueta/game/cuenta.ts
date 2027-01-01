// Lo que queda escrito en el recibo: la partida entera en diez líneas.
import { MISSIONS } from "../../game/missions";
import { rankOf } from "../../game/rank";
import type { SaveData } from "../../game/state";
import { mote } from "./respuestas";

export interface Cuenta { rango: string; filas: [string, string][]; /** Lo que eligió: solo lo que llegó a elegir. */ elegido: [string, string][] }
type Partida = Pick<SaveData, "done" | "attempts" | "hintsUsed" | "trace" | "decisiones">;
const suma = (r: Record<string, number>) => Object.values(r).reduce((a, n) => a + n, 0), plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function cuenta(s: Partida, tiempo: string): Cuenta {
  const d = s.decisiones, k = mote(d?.respuestas), pistas = suma(s.hintsUsed), t = Object.values(s.trace ?? {}), elegido: [string, string][] = [];
  const primera = MISSIONS.filter((m, i) => i < s.done && (s.attempts[m.id] ?? 1) === 1 && !s.hintsUsed[m.id]).length;
  if (k) elegido.push(["Kessler te llama", k]); if (d?.cebo?.length) elegido.push(["Mordió", d.cebo[0]]); if (d?.frase) elegido.push(["Última línea", `«${d.frase}»`]);
  return { rango: rankOf(s.done), elegido, filas: [
    ["Tiempo", tiempo], ["Programas", plural(Math.max(s.done, suma(s.attempts)), "ejecutado", "ejecutados")], ["A la primera", `${primera} de ${MISSIONS.length}`],
    ["Pistas", pistas ? `${pistas}` : "ninguna"], ...(t.length ? [["Rastreos", `${t.filter((x) => x.hops >= x.total).length} de ${t.length} completos`] as [string, string]] : []),
  ] };
}
