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
