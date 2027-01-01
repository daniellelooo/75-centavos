// Corre el código en el Worker del juego y traduce el resultado a una frase que ayude.
import { TIMEOUT_ERROR, translateError } from "../game/errors";
import { runMission } from "../game/runner";
import { locateSyntax } from "../game/syntax";
import type { StoryMission } from "../stories/types";

export interface Veredicto { bien: boolean; texto: string; logs: string[]; linea?: number; error?: string; /** no se puede correr en la página: no termina o no arranca */ parado?: boolean }
export async function corrige(m: StoryMission, codigo: string): Promise<Veredicto> {
  const st = { id: "diez-dias", mission: m }; let r = await runMission(m.id, codigo, st);
  for (let i = 0; i < 3 && r.kind === "timeout" && !/\b(for|while|do)\b/.test(codigo); i++) r = await runMission(m.id, codigo, st);
  if (r.kind === "timeout") return { bien: false, texto: `${TIMEOUT_ERROR.title}. ${TIMEOUT_ERROR.hint}`, logs: [], parado: true };
  const o = r.outs, logs = o[0]?.logs ?? [], e = o.find((x) => !x.ok)?.error;
  if (e?.name === "WorkerError") return { bien: false, texto: "El PC no pudo arrancar tu código, y no es culpa tuya: hay una versión nueva del juego. Recarga la página; tu partida y lo que has escrito se guardan.", logs, parado: true };
  if (e) {
    const nulo = /(?:properties|property) of null|null is not an object/.test(e.message), t = translateError(e.name, e.message), donde = e.name === "SyntaxError" || !e.line ? locateSyntax(codigo) : null;
    return { bien: false, texto: nulo ? "Buscaste algo que no está en la página, y document.querySelector devolvió null. Revisa el nombre con la lupa: con # si es un id, con punto si es una clase." : `${t.title}. ${t.hint}`, logs, linea: donde?.line ?? e.line, error: e.message, parado: e.name === "SyntaxError" };
  }
  const v = m.check(o, m.cases); return { bien: v.pass, texto: v.feedback, logs };
}
