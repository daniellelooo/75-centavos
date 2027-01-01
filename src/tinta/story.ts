// El hilo de la historia: pasos con nombre, en orden. El paso en curso se guarda, así que se puede cerrar y seguir.
import { AUTO, clearLayer, params, skip } from "./stage";
import { auto, own, save, story } from "./game";
import { A1 } from "./scenes/acto1";
import { prologo } from "./scenes/prologo";

export interface Step { id: string; act: number; label: string; run: () => Promise<unknown>; /** se puede volver a leer desde la libreta */ comic?: boolean }
const s = (act: number, id: string, label: string, run: () => Promise<unknown>, comic = false): Step => ({ id, act, label, run, comic });
export const STEPS: Step[] = [
  s(0, "prologo", "1971", prologo, true),
  s(1, "a1-abre", "El cuarto sin ventana", A1.abre, true), s(1, "a1-busca", "La caja", A1.busca), s(1, "lc1-antes", "Seis semanas", A1.antes1, true), s(1, "lc1", "Consulta 1", A1.lc1), s(1, "lc1-senala", "El 18C", A1.senala),
  s(1, "lc2-antes", "Dos de azúcar", A1.antes2, true), s(1, "lc2", "Consulta 2", A1.lc2), s(1, "lc2-careo", "Careo con Grady", A1.careo2),
  s(1, "lc3-antes", "Alguien más así", A1.antes3, true), s(1, "lc3-predice", "Con los dedos", A1.predice3), s(1, "lc3", "Consulta 3", A1.lc3), s(1, "lc3-despues", "Ya hay tablero", A1.despues3, true),
  s(1, "lc4-antes", "La última llamada", A1.antes4, true), s(1, "lc4", "Consulta 4", A1.lc4), s(1, "lc4-despues", "N. Salas", A1.confiesa, true), s(1, "a1-tablero", "Tres pruebas", A1.tablero), s(1, "a1-cierra", "Uno de los nuestros", A1.cierra, true),
];
export const indexOf = (id: string) => STEPS.findIndex((x) => x.id === id);
/** Cuenta la historia desde un paso. */
export async function tell(from: string) {
  story.data.introSeen = true; for (let i = Math.max(0, indexOf(from)); i < STEPS.length; i++) { const st = STEPS[i]; own.step = st.id; auto.step = st.id; save(); skip.on = false; await st.run(); skip.on = false; clearLayer(); if (params.get("hasta") === st.id) break; }
  auto.done = true; void AUTO;
}
