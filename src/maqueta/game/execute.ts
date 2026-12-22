// Ejecuta el código del jugador en el Worker aislado del juego y lo corrige con la misión.
import { TIMEOUT_ERROR, translateError } from "../../game/errors";
import { runMission } from "../../game/runner";
import type { RunOutput } from "../../game/sandbox";
import { locateSyntax, type SyntaxSpot } from "../../game/syntax";
import type { Mission } from "../../game/types";

export interface Verdict {
  pass: boolean;
  /** Lo que imprimió el programa en el primer caso. */
  logs: string[];
  /** Mensaje para el jugador, en español. */
  feedback: string;
  /** Línea del error, si se conoce. */
  line?: number;
  /** Un resultado por caso de prueba. */
  outs: RunOutput[];
  /** El programa no llegó a terminar: qué pasó, explicado. `raw` es el mensaje de JavaScript. */
  error?: { title: string; hint: string; raw?: string; at?: SyntaxSpot | null };
  /** El ejecutor no arrancó (versión nueva publicada con la pestaña abierta): hay que recargar. */
  reload?: boolean;
}

export async function execute(mission: Mission, code: string): Promise<Verdict> {
  let res = await runMission(mission.id, code);
  // sin bucles ni esperas no puede quedarse colgado: si se agotó el tiempo fue el arranque del ejecutor
  for (let i = 0; i < 3 && res.kind === "timeout" && !/\b(for|while|do|await|setTimeout)\b/.test(code); i++) res = await runMission(mission.id, code);
  if (res.kind === "timeout") return { pass: false, logs: [], outs: [], feedback: `${TIMEOUT_ERROR.title}. ${TIMEOUT_ERROR.hint}`, error: TIMEOUT_ERROR };
  const outs = res.outs, logs = outs[0]?.logs ?? [], crashed = outs.find((o) => !o.ok)?.error;
  if (crashed?.name === "WorkerError") {
    const error = { title: "La terminal no pudo arrancar", hint: "No es un fallo de tu código. Hay una versión nueva del juego y esta pestaña es de la anterior. Recarga la página: tu partida y lo que has escrito se guardan." };
    return { pass: false, logs, outs, feedback: `${error.title}. ${error.hint}`, error, reload: true };
  }
  if (crashed) {
    const fe = translateError(crashed.name, crashed.message), at = crashed.name === "SyntaxError" || !crashed.line ? locateSyntax(code) : null;
    return { pass: false, logs, outs, feedback: `${fe.title}. ${fe.hint}`, line: at?.line ?? crashed.line, error: { title: fe.title, hint: fe.hint, raw: fe.raw, at } };
  }
  return { ...mission.check(outs, mission.cases), logs, outs };
}
