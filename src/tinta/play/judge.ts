// Ejecuta la consulta en el ejecutor común del juego y la corrige con la misión. Los fallos salen explicados en español.
import { runMission } from "../../game/runner";
import { translateSqlError, type SqlTable } from "../../game/sandbox-sql";
import type { StoryMission } from "../../stories/types";
import { tokens } from "./plan";
import { typical } from "./typical";

export interface Verdict { pass: boolean; table: SqlTable | null; note: string; /** Lo que dice quien mira. */ say?: string; error?: { title: string; hint: string; raw?: string; line?: number }; reload?: boolean }

/** Línea del texto donde está el trozo que SQLite no entendió. */
export function where(code: string, raw: string): number | undefined {
  const w = /near "([^"]*)"|no such (?:column|table|function): ([\w.]+)|ambiguous column name: (\S+)/.exec(raw), s = w?.[1] ?? w?.[2]?.split(".").pop() ?? w?.[3]; if (!s) return undefined;
  const k = tokens(code).filter((x) => x.u === s.toUpperCase() || x.t.startsWith(s)); return k.length === 1 ? code.slice(0, k[0].a).split("\n").length : undefined;
}
/** Consejos que dependen de lo que se ha escrito, para los tropiezos de siempre. */
export function closer(code: string, raw: string): string | null {
  const T = tokens(code), i = T.findIndex((x) => x.u === "FROM");
  if (/near "FROM"/i.test(raw) && T[i - 1]?.t === ",") return "Sobra la coma de antes del FROM: detrás de la última columna no va ninguna.";
  if (/near "\("/.test(raw) && /\b(count|sum|avg)\s+\(/i.test(code)) return "Junta el nombre de la función y su paréntesis: COUNT(*), no COUNT (*).";
  if (/near "BY"/i.test(raw)) return "BY va siempre detrás de GROUP o de ORDER.";
  if (/unrecognized token: "'/.test(raw) || /incomplete input/.test(raw)) return (code.match(/'/g)?.length ?? 0) % 2 ? "Hay una comilla sin cerrar: los textos llevan una delante y otra detrás." : null;
  const by = /\b(GROUP|ORDER)\s+(?!BY\b)(\w+)/i.exec(code); if (by && /syntax error/.test(raw)) return `Detrás de ${by[1].toUpperCase()} va siempre BY: ${by[1].toUpperCase()} BY ${by[2]}.`;
  const num = /unrecognized token: "(\w+)"/.exec(raw); if (num) return `«${num[1]}» es un texto: ponlo entre comillas simples, '${num[1]}'.`;
  const col = /no such column: (\w+)$/.exec(raw); if (col && new RegExp(`=\\s*${col[1]}\\b`, "i").test(code)) return `«${col[1]}» va detrás de un signo =, así que parece un texto. Entre comillas simples: '${col[1]}'.`;
  return null;
}
export async function judge(mission: StoryMission, code: string): Promise<Verdict> {
  const at = { id: "la-consulta", mission }; let r = await runMission(mission.id, code, at);
  // las tablas son diminutas: si se agota el tiempo fue el arranque del hilo, no la consulta
  for (let i = 0; i < 3 && r.kind === "timeout" && !/\brecursive\b/i.test(code); i++) r = await runMission(mission.id, code, at);
  if (r.kind === "timeout") return { pass: false, table: null, note: "", error: { title: "La máquina se ha quedado pensando", hint: "La consulta no termina. Hazla más corta y vuelve a probar." } };
  const bad = r.outs.find((o) => !o.ok)?.error, table = (r.outs[0]?.values.__result as SqlTable | null) ?? null;
  if (bad?.name === "WorkerError") return { pass: false, table: null, note: "", reload: true, error: { title: "El teletipo no arranca", hint: "No es culpa de tu consulta: hay una versión nueva del juego. Recarga la página; lo que has escrito se guarda." } };
  if (bad) { const e = translateSqlError(bad.message); return { pass: false, table: null, note: "", error: { title: /unrecognized token/.test(bad.message) ? "Hay un trozo que la máquina no sabe leer" : e.title, hint: closer(code, bad.message) ?? e.hint, raw: bad.message, line: where(code, bad.message) } }; }
  const c = mission.check(r.outs, mission.cases), hint = c.pass ? null : typical(mission.id, code, table), note = c.feedback.replace(/ \(con los datos de «[^»]*»\)/, "");
  return { pass: c.pass, table, note: hint ? note.replace(/(deberían ser \d+\.).*$/s, "$1").replace(/: sale \(.*$/s, ".") : note, say: hint ?? undefined };
}
