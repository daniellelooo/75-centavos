// La partida. Es la misma del juego actual (misma clave), salvo en las pruebas (?m=m12, ?auto=1),
// que juegan con una partida en memoria y no tocan la del jugador.
import { MISSIONS } from "../../game/missions";
import { freshSave, save as real, writeSave, type SaveData } from "../../game/state";

const Q = new URLSearchParams(location.search);
export const AUTO = Q.get("auto") === "1";
/** Una escena suelta: ?otro=1…4 (la del final de cada acto), redada o sobre; ?llaves=2, 3 o 5; ?cebo=1. */
export const OTRO = Q.get("otro"), LLAVES = Q.get("llaves"), CEBO = Q.get("cebo"), RECIBO = Q.get("recibo");
const from = Q.get("m") ?? (CEBO ? "m10" : RECIBO ? "m30" : LLAVES ? ({ 2: "m10", 3: "m15", 5: "m25" }[LLAVES] ?? "m10") : OTRO ? ({ redada: "m26", sobre: "m30" }[OTRO] ?? MISSIONS.find((m) => m.act === +OTRO + 1)?.id ?? "m1") : null);
export const TEST = AUTO || !!from;
/** Directo a la terminal, para ver esa pantalla. */
export const DIRECT = Q.get("en") === "codigo";
export const save: SaveData = TEST ? freshSave() : real;
if (from) {
  const i = Math.max(0, MISSIONS.findIndex((m) => m.id === from));
  Object.assign(save, { done: i, introSeen: true, actIntro: Q.get("intro") === "1" ? MISSIONS[i].act - 1 : MISSIONS[i].act });
}
// para probar lo que cambia con lo que se decide: &dec={"llaves":{"2":{"fugas":["ruth: byte"],"salvos":3,"sospecha":0,"corte":false}}}
if (TEST && Q.get("dec")) try { save.decisiones = JSON.parse(Q.get("dec")!) as SaveData["decisiones"]; } catch { /* mal escrito: sin decisiones */ }
export const persist = () => { if (!TEST) writeSave(save); };
/** ¿Ya pasó esta escena? (interludios, deducción, rastreo, redada, sobre). */
export const vista = (id: string) => !!save.vistas?.includes(id);
export const anota = (id: string) => { if (!vista(id)) (save.vistas ??= []).push(id); persist(); };
/** Acto terminado cuyo cierre se quedó a medias al recargar; 0 si no hay ninguno. */
export const porCerrar = () => { const a = save.done ? MISSIONS[save.done - 1].act : 0; return a && MISSIONS[save.done]?.act !== a && save.cierres !== undefined && save.cierres < a ? a : 0; };

/** La taza roja desportillada: una lista de historias común a todos los juegos. */
const TAZAS = "eternal.tazas.v1", ESTA = "75-centavos"; let enPrueba = false;
const tazas = (): string[] => { try { const l = JSON.parse(localStorage.getItem(TAZAS) ?? "[]"); return Array.isArray(l) ? l : []; } catch { return []; } };
export const hayTaza = () => (TEST ? enPrueba : tazas().includes(ESTA));
export const guardaTaza = () => { if (TEST) { enPrueba = true; return; } try { if (!hayTaza()) localStorage.setItem(TAZAS, JSON.stringify([...tazas(), ESTA])); } catch { /* sin almacenamiento */ } };
