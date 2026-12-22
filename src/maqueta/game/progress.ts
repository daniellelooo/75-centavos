// La partida. Es la misma del juego actual (misma clave), salvo en las pruebas (?m=m12, ?auto=1),
// que juegan con una partida en memoria y no tocan la del jugador.
import { MISSIONS } from "../../game/missions";
import { freshSave, save as real, writeSave, type SaveData } from "../../game/state";

const Q = new URLSearchParams(location.search);
export const AUTO = Q.get("auto") === "1";
const from = Q.get("m");
export const TEST = AUTO || !!from;
/** Directo a la terminal, para ver esa pantalla. */
export const DIRECT = Q.get("en") === "codigo";
export const save: SaveData = TEST ? freshSave() : real;
if (from) {
  const i = Math.max(0, MISSIONS.findIndex((m) => m.id === from));
  Object.assign(save, { done: i, introSeen: true, actIntro: Q.get("intro") === "1" ? MISSIONS[i].act - 1 : MISSIONS[i].act });
}
export const persist = () => { if (!TEST) writeSave(save); };
