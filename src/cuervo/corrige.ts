// Corre el código en el Worker y traduce el resultado a una frase que ayude.
import { TIMEOUT_ERROR, translateError } from "../game/errors";
import { runMission } from "../game/runner";
import type { RunOutput } from "../game/sandbox";
import { locateSyntax } from "../game/syntax";
import type { StoryMission } from "../stories/types";
import { RETOS, type Reto } from "./retos";

export interface Veredicto { bien: boolean; texto: string; logs: string[]; outs: RunOutput[]; linea?: number; error?: string; parado?: boolean }
const tarde = (): Veredicto => ({ bien: false, texto: `${TIMEOUT_ERROR.title}. ${TIMEOUT_ERROR.hint}`, logs: [], outs: [], parado: true });
function fallo(codigo: string, o: RunOutput[]): Veredicto | null {
  const e = o.find((x) => !x.ok)?.error, logs = o[0]?.logs ?? []; if (!e) return null;
  if (e.name === "WorkerError") return { bien: false, texto: "La máquina no pudo arrancar tu código, y no es culpa tuya: hay una versión nueva del juego. Recarga la página; tu partida y lo escrito se guardan.", logs, outs: o, parado: true };
  const t = translateError(e.name, e.message), donde = e.name === "SyntaxError" || !e.line ? locateSyntax(codigo) : null; return { bien: false, texto: `${t.title}. ${t.hint}`, logs, outs: o, linea: donde?.line ?? e.line, error: e.message, parado: e.name === "SyntaxError" };
}
/** Con el equipo muy ocupado, un código correcto también se pasa del tiempo. Antes de acusar a un bucle se corre uno vacío: si
 *  ese también tarda, el lento es el equipo y se vuelve a intentar. */
const LENTO = 600;
export async function corrige(m: StoryMission, codigo: string): Promise<Veredicto> {
  const st = { id: "codigo-cuervo", mission: m }, una = (c: string) => runMission(m.id, c, st); let r = await una(codigo); for (let i = 0; i < 3 && r.kind === "timeout"; i++) { const t = performance.now(), v = await una(""); if (/\b(for|while|do)\b/.test(codigo) && v.kind === "done" && performance.now() - t < LENTO) break; r = await una(codigo); }
  if (r.kind === "timeout") return tarde(); const f = fallo(codigo, r.outs); if (f) return f; const v = m.check(r.outs, m.cases); return { bien: v.pass, texto: v.feedback, logs: r.outs[0]?.logs ?? [], outs: r.outs };
}
let w: Worker | null = null;
/** Corre un código con los datos de un reto. */
export function corre(id: string, codigo: string, mas: Record<string, unknown> = {}): Promise<RunOutput | null> {
  return new Promise((ok) => { w ??= new Worker(new URL("./retos.worker.ts", import.meta.url), { type: "module" }); const k = w, fin = (o: RunOutput | null) => { clearTimeout(t); k.onmessage = k.onerror = null; ok(o); }; let t = window.setTimeout(() => { k.terminate(); w = null; fin(null); }, 6000); k.onmessage = (e: MessageEvent<RunOutput | "listo">) => { if (e.data === "listo") { clearTimeout(t); t = window.setTimeout(() => { k.terminate(); w = null; fin(null); }, 1500); return; } fin(e.data); }; k.onerror = () => { w = null; fin({ ok: false, logs: [], values: {}, calls: {}, error: { name: "WorkerError", message: "" } }); }; k.postMessage({ id, codigo, mas }); });
}
export async function corrigeReto(r: Reto, codigo: string): Promise<Veredicto> { const o = await corre(r.id, codigo); if (!o) return tarde(); const f = fallo(codigo, [o]); if (f) return f; const v = r.prueba(o); return { ...v, logs: o.logs, outs: [o] }; }
export { RETOS };
