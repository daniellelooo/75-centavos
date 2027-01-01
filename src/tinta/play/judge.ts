// Ejecuta la consulta en el ejecutor común del juego y la corrige con la misión. Los fallos salen explicados en español.
import { runMission } from "../../game/runner";
import { translateSqlError, type SqlTable } from "../../game/sandbox-sql";
import type { StoryMission } from "../../stories/types";
import { tokens } from "./plan";
import { boxes, habit, slip, typical } from "./tropiezos";

export interface Verdict { pass: boolean; table: SqlTable | null; note: string; /** Lo que dice quien mira. */ say?: string; /** Ha valido, pero conviene saberlo. */ tip?: string; error?: { title: string; hint: string; raw?: string; line?: number }; reload?: boolean }

/** El título de un error, con su punto si no acaba ya en interrogación. */
export const full = (t: string) => (/[?!]$/.test(t) ? t : `${t}.`);
/** En qué renglón cae una letra del texto. */
export const line = (code: string, at: number) => code.slice(0, at).split("\n").length;
/** Línea del texto donde está el trozo que SQLite no entendió. */
export function where(code: string, raw: string): number | undefined {
  const w = /near "([^"]*)"|no such (?:column|table|function): ([\w.]+)|ambiguous column name: (\S+)/.exec(raw), s = w?.[1] ?? w?.[2]?.split(".").pop() ?? w?.[3]; if (!s) return undefined;
  const k = tokens(code).filter((x) => x.u === s.toUpperCase() || x.t.startsWith(s)); return k.length === 1 ? code.slice(0, k[0].a).split("\n").length : undefined;
}
export async function judge(mission: StoryMission, code: string): Promise<Verdict> {
  const at = { id: "la-consulta", mission }; let r = await runMission(mission.id, code, at);
  // las tablas son diminutas: si se agota el tiempo fue el arranque del hilo, no la consulta
  for (let i = 0; i < 3 && r.kind === "timeout" && !/\brecursive\b/i.test(code); i++) r = await runMission(mission.id, code, at);
  if (r.kind === "timeout") return { pass: false, table: null, note: "", error: { title: "La máquina se ha quedado pensando", hint: "La consulta no termina. Hazla más corta y vuelve a probar." } };
  const bad = r.outs.find((o) => !o.ok)?.error, table = (r.outs[0]?.values.__result as SqlTable | null) ?? null;
  if (bad?.name === "WorkerError") return { pass: false, table: null, note: "", reload: true, error: { title: "El teletipo no arranca", hint: "No es culpa de tu consulta: hay una versión nueva del juego. Recarga la página; lo que has escrito se guarda." } };
  const B = boxes(mission.borrowed), sol = mission.sql?.solution ?? "";
  if (bad) { const e = translateSqlError(bad.message), s = slip(code, bad.message, B, sol); return { pass: false, table: null, note: "", error: { title: s?.title ?? (/unrecognized token/.test(bad.message) ? "Hay un trozo que la máquina no sabe leer" : e.title), hint: s?.hint ?? e.hint, raw: bad.message, line: s?.at !== undefined ? line(code, s.at) : where(code, bad.message) } }; }
  const c = mission.check(r.outs, mission.cases), turned = /en otro orden: deberían ir así: (.*)\.$/.exec(c.feedback)?.[1].split(", "), hint = c.pass ? null : turned ? `Son esas, pero cambiadas de sitio. Primero *${turned[0]}* y luego *${turned.slice(1).join(", ")}*.` : /se llama «[^»]*\([^»]*» y debería/.test(c.feedback) ? "La cuenta está bien, pero sale *sin nombre*. Se lo pone AS." : typical(mission.id, code, table, B, sol), note = c.feedback.replace(/ \(con los datos de «[^»]*»\)/, "").replace("en otro orden: deberían ir así: ", "en otro orden. Van así: ");
  return { pass: c.pass, table, note: hint ? note.replace(/(deberían ser \d+\.).*$/s, "$1").replace(/: sale \(.*$/s, ".").replace(/ Si es un cálculo .*$/s, "") : note, say: hint ?? undefined, tip: c.pass ? habit(code, B) : undefined };
}
