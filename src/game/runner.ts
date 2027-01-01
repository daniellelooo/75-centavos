import type { RunOutput } from "./sandbox";
import { findMission } from "./missions";
import type { Exercise } from "./types";

/** Se cuenta desde que el código empieza a correr, no desde que se pide. */
const TIMEOUT_MS = 2000;
/** El código asíncrono espera temporizadores y promesas: necesita más margen. */
const ASYNC_TIMEOUT_MS = 6000;
/** Bajar y arrancar el ejecutor tarda con internet lento o un equipo ocupado, y eso no es culpa del código del jugador. */
const ARRANQUE_MS = 30_000;

export type RunResult = { kind: "done"; outs: RunOutput[] } | { kind: "timeout" };

/** Ejecuta el código del jugador contra todos los casos de la misión.
 *  Las misiones de otras historias llevan su id de historia para que el Worker las encuentre. */
export function runMission(missionId: string, code: string, story?: { id: string; mission: Exercise }): Promise<RunResult> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL("./runner.worker.ts", import.meta.url), { type: "module" });
    const limite = (story?.mission ?? findMission(missionId))?.async || story?.mission.sandbox === "sql" ? ASYNC_TIMEOUT_MS : TIMEOUT_MS;
    const fin = (r: RunResult) => {
      clearTimeout(reloj);
      worker.terminate();
      resolve(r);
    };
    const noArranca = () => fin({ kind: "done", outs: [{ ok: false, logs: [], values: {}, calls: {}, error: { name: "WorkerError", message: "El ejecutor falló" } }] });
    let reloj = setTimeout(noArranca, ARRANQUE_MS);
    worker.onmessage = (ev: MessageEvent<RunOutput[] | "listo">) => {
      if (ev.data !== "listo") return fin({ kind: "done", outs: ev.data });
      clearTimeout(reloj);
      reloj = setTimeout(() => fin({ kind: "timeout" }), limite);
    };
    worker.onerror = noArranca;
    worker.postMessage({ missionId, code, storyId: story?.id });
  });
}
