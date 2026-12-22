// Lo común a los tres prototipos: la primera misión real y el corrector real del juego.
// Aquí no hay nada visual. Cada prototipo decide cómo se ve y cómo se juega.
import { findMission } from "../../src/game/missions";
import { STAGE } from "../../src/game/stage";
import { runMission } from "../../src/game/runner";
import { translateError, TIMEOUT_ERROR } from "../../src/game/errors";
import type { Mission } from "../../src/game/types";

export type { Line, Mission } from "../../src/game/types";

export const M1: Mission = findMission("m1")!;
export const PICKUP = STAGE.m1.pickup!;
export const EFFECT = STAGE.m1.effect!;

export interface Verdict {
  pass: boolean;
  /** Lo que imprimió el programa. */
  logs: string[];
  /** Mensaje para el jugador, en español. */
  feedback: string;
  /** Línea del error, si se conoce. */
  line?: number;
}

/** Ejecuta el código en el Worker aislado del juego y lo corrige con la misión. */
export async function execute(mission: Mission, code: string): Promise<Verdict> {
  const res = await runMission(mission.id, code);
  if (res.kind === "timeout") return { pass: false, logs: [], feedback: `${TIMEOUT_ERROR.title}. ${TIMEOUT_ERROR.hint}` };
  const logs = res.outs[0]?.logs ?? [];
  const crashed = res.outs.find((o) => !o.ok)?.error;
  if (crashed) {
    const fe = translateError(crashed.name, crashed.message);
    return { pass: false, logs, feedback: `${fe.title}. ${fe.hint}`, line: crashed.line };
  }
  return { ...mission.check(res.outs, mission.cases), logs };
}
