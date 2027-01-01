// El hilo de la historia: pasos con nombre, en orden. El paso en curso se guarda, así que se puede cerrar y seguir.
import { sound } from "./sound";
import type { Place } from "./sound/effects";
import { clearLayer, params, skip } from "./stage";
import { auto, beats, own, save, story } from "./game";
import { A1 } from "./scenes/acto1";
import { A2 } from "./scenes/acto2";
import { A3 } from "./scenes/acto3";
import { EP } from "./scenes/epilogo";
import { prologo } from "./scenes/prologo";
import { verdad } from "./scenes/verdad";

export interface Step { id: string; act: number; label: string; run: () => Promise<unknown>; /** se puede volver a leer desde la libreta */ comic?: boolean }
const s = (act: number, id: string, label: string, run: () => Promise<unknown>, comic = false): Step => ({ id, act, label, run, comic });
export const STEPS: Step[] = [
  s(0, "prologo", "1971", prologo, true),
  s(1, "a1-abre", "El cuarto sin ventana", A1.abre, true), s(1, "a1-busca", "La caja", A1.busca), s(1, "lc1-antes", "Seis semanas", A1.antes1, true), s(1, "lc1", "Consulta 1", A1.lc1), s(1, "lc1-senala", "El 18C", A1.senala),
  s(1, "lc2-antes", "Dos de azúcar", A1.antes2, true), s(1, "lc2", "Consulta 2", A1.lc2), s(1, "lc2-careo", "Careo con Grady", A1.careo2),
  s(1, "lc3-antes", "Alguien más así", A1.antes3, true), s(1, "lc3-predice", "Con los dedos", A1.predice3), s(1, "lc3", "Consulta 3", A1.lc3), s(1, "lc3-despues", "Ya hay tablero", A1.despues3, true),
  s(1, "lc4-antes", "La última llamada", A1.antes4, true), s(1, "lc4", "Consulta 4", A1.lc4), s(1, "lc4-despues", "N. Salas", A1.confiesa, true), s(1, "a1-tablero", "Tres pruebas", A1.tablero), s(1, "a1-cierra", "Uno de los nuestros", A1.cierra, true),
  s(2, "a2-abre", "Llueve", A2.abre, true), s(2, "lc5-antes", "Nada personal", A2.antes5, true), s(2, "lc5", "Consulta 5", A2.lc5), s(2, "lc5-despues", "El nudo", A2.despues5, true), s(2, "lc6-antes", "Tres preguntas en una", A2.antes6, true), s(2, "lc6", "Consulta 6", A2.lc6), s(2, "lc6-careo", "Careo con Brandt", A2.careo6),
  s(2, "lc7-antes", "Caso resuelto", A2.antes7, true), s(2, "lc7", "Consulta 7", A2.lc7), s(2, "lc7-despues", "Una costumbre", A2.despues7, true), s(2, "lc8-predice", "Los montones", A2.predice8), s(2, "lc8", "Consulta 8", A2.lc8), s(2, "a2-mapa", "Las chinchetas", A2.mapa), s(2, "a2-cartel", "El dibujo", A2.cartel), s(2, "a2-vuela", "Sigue volando", A2.vuela, true),
  s(2, "a2-noche", "Esa misma noche", A2.noche, true), s(2, "a2-busca", "A oscuras", A2.busca), s(2, "a2-llaves", "Cuatro llaves", A2.llaves, true), s(2, "a2-tablero", "Coartadas", A2.tablero), s(2, "a2-cierra", "Queda Grady", A2.cierra, true),
  s(3, "a3-abre", "Dos semanas", A3.abre, true), s(3, "lc9-antes", "La pareja", A3.antes9, true), s(3, "lc9", "Consulta 9", A3.lc9), s(3, "lc9-despues", "La torre", A3.despues9, true), s(3, "lc10-predice", "Quién se queda solo", A3.predice10), s(3, "lc10", "Consulta 10", A3.lc10), s(3, "lc10-despues", "Quedan dos", A3.despues10, true),
  s(3, "lc11-antes", "Ha vuelto", A3.antes11, true), s(3, "lc11-luz", "A contraluz", A3.contraluz), s(3, "lc11-repara", "Agosto hasta octubre", A3.repara, true), s(3, "lc11", "Consulta 11", A3.lc11), s(3, "lc11-despues", "Mañana", A3.antesTaza, true), s(3, "a3-sospecha", "A quién señalas", A3.sospecha), s(3, "a3-taza", "La taza", A3.taza, true), s(3, "a3-tablero", "Solo a él", A3.tablero),
  s(3, "lc12-antes", "Planta nueve", A3.antes12, true), s(3, "lc12", "Consulta 12", A3.lc12), s(3, "lc12-letras", "El nombre", A3.letras), s(3, "a3-trece", "Trece de quince", A3.trece, true), s(3, "a3-pruebas", "Las pruebas", A3.pruebas), s(3, "a3-anagrama", "L. Ashton", A3.anagrama), s(3, "a3-confiesa", "Siéntese", A3.confiesa, true),
  s(4, "ep-ventana", "Una ventana", EP.ventana, true), s(4, "ep-nombre", "Las vocales", EP.nombre, true), s(4, "ep-carta", "La carta", EP.carta, true), s(4, "ep-noche", "¿Y tú quién eres?", EP.noche, true), s(4, "ep-tu", "La última consulta", EP.tu), s(4, "ep-verdad", "Lo que pasó de verdad", verdad, true),
];
/** Qué se oye de fondo en cada escena. Donde no dice nada, la sala de la máquina. */
const PLACES: Record<string, Place> = { prologo: "avion", "a2-abre": "lluvia", "lc5-antes": "lluvia", "a2-vuela": "avion", "a2-noche": "lluvia", "a2-busca": "lluvia", "a2-llaves": "lluvia", "a2-tablero": "lluvia", "a2-cierra": "lluvia", "lc12-antes": "lluvia", "a3-confiesa": "lluvia", "ep-ventana": "calle", "ep-nombre": "calle", "ep-carta": "calle", "ep-verdad": "calle" };
export const indexOf = (id: string) => STEPS.findIndex((x) => x.id === id);
/** Cuenta la historia desde un paso. Con `go` se sigue la partida guardada: se entra en la página que se dejó a medias. Devuelve si se llegó al final. */
export async function tell(from: string, go = false): Promise<boolean> {
  story.data.introSeen = true; let seen = go && own.step === from ? own.beat : 0;
  for (let i = Math.max(0, indexOf(from)); i < STEPS.length; i++) {
    const st = STEPS[i]; own.step = st.id; beats(seen); seen = 0; own.top = Math.max(own.top, i); auto.step = st.id; if (st.act === 4) { story.data.done = Math.max(story.data.done, 12); story.data.finished = true; } save(); skip.on = false; sound.place(PLACES[st.id] ?? "sala"); await st.run(); skip.on = false; clearLayer();
    if (params.get("hasta") === st.id) { auto.done = true; return false; }
  }
  own.step = "fin"; save(); return true;
}
/** Vuelve a leer una escena suelta, sin mover la partida. */
export async function reread(id: string) { beats(0, false); skip.on = false; sound.place(PLACES[id] ?? "sala"); await STEPS[indexOf(id)].run(); skip.on = false; clearLayer(); }
