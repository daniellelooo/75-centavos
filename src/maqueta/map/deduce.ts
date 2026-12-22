// La deducción: convencer a quien abre la línea con lo que dicen las pistas del corcho.
import type { MapCtx } from "./trace";
import type { World } from "../set/basement";

/** Devuelve los milisegundos de penalización para el rastreo. */
export async function runDeduction(_act: number, _w: World, _c: MapCtx): Promise<number> { return 0; }
