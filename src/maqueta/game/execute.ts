// Ejecuta el código del jugador en el Worker aislado del juego y lo corrige con la misión.
import { TIMEOUT_ERROR, translateError } from "../../game/errors";
import { runMission } from "../../game/runner";
import { locateSyntax } from "../../game/syntax";
import type { Mission } from "../../game/types";

export interface Verdict { pass: boolean; logs: string[]; feedback: string; line?: number }

export async function execute(mission: Mission, code: string): Promise<Verdict> {
  let res = await runMission(mission.id, code);
  // sin bucles ni esperas no puede quedarse colgado: si se agotó el tiempo fue el arranque del ejecutor
  for (let i = 0; i < 3 && res.kind === "timeout" && !/\b(for|while|do|await|setTimeout)\b/.test(code); i++) res = await runMission(mission.id, code);
  if (res.kind === "timeout") return { pass: false, logs: [], feedback: `${TIMEOUT_ERROR.title}. ${TIMEOUT_ERROR.hint}` };
  const logs = res.outs[0]?.logs ?? [], crashed = res.outs.find((o) => !o.ok)?.error;
  if (crashed?.name === "WorkerError") return { pass: false, logs, feedback: "La terminal no pudo arrancar. No es un fallo de tu código: recarga la página. Tu partida y lo que has escrito se guardan." };
  if (crashed) {
    const fe = translateError(crashed.name, crashed.message), at = crashed.name === "SyntaxError" || !crashed.line ? locateSyntax(code) : null;
    return { pass: false, logs, feedback: `${fe.title}. ${fe.hint}`, line: at?.line ?? crashed.line };
  }
  return { ...mission.check(res.outs, mission.cases), logs };
}
