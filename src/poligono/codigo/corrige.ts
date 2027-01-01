// Corre lo que escribió el jugador en el Worker y devuelve una frase que ayude, los valores de verdad y la línea del tropiezo.
import { TIMEOUT_ERROR, translateError } from "../../game/errors";
import { runMission } from "../../game/runner";
import type { RunOutput } from "../../game/sandbox";
import { locateSyntax } from "../../game/syntax";
import { diagnostico } from "../../shared/diagnostico";
import type { StoryMission } from "../../stories/types";
import type { Reto } from "./retos";

export interface Veredicto { bien: boolean; texto: string; logs: string[]; outs: RunOutput[]; linea?: number; asi?: string; error?: string }
const NUEVA = "El terminal no pudo arrancar tu código, y no es culpa tuya: hay una versión nueva del juego. Recarga la página; tu partida y lo que has escrito se guardan.";
type Corrida = { kind: "done"; outs: RunOutput[] } | { kind: "timeout" };

function lee(r: Corrida, codigo: string, pide: string[], dado: string, g: Record<string, unknown>, juzga: (o: RunOutput[]) => { bien: boolean; texto: string }): Veredicto {
  const pista = (error: { mensaje: string; linea?: number } | null, valores?: Record<string, unknown>, dicho?: string) => { try { return diagnostico({ codigo, error, pide, valores, dado, existen: Object.keys(g), funciones: Object.keys(g).filter((k) => typeof g[k] === "function"), dicho }); } catch { return null; } };
  if (r.kind === "timeout") { const d = pista({ mensaje: "Tiempo agotado" }); return { bien: false, texto: d?.dice ?? `${TIMEOUT_ERROR.title}. ${TIMEOUT_ERROR.hint}`, asi: d?.asi, linea: d?.linea, logs: [], outs: [], error: "no termina" }; }
  const o = r.outs, logs = o[0]?.logs ?? [], e = o.find((x) => !x.ok)?.error;
  if (e?.name === "WorkerError") return { bien: false, texto: NUEVA, logs, outs: o, error: "sin arrancar" };
  if (e) { const donde = e.name === "SyntaxError" || !e.line ? locateSyntax(codigo) : null, linea = donde?.line ?? e.line, d = pista({ mensaje: `${e.name}: ${e.message}`, linea }), t = translateError(e.name, e.message); return { bien: false, texto: d?.dice ?? `${t.title}. ${t.hint}`, asi: d?.asi, linea: d?.linea ?? linea, logs, outs: o, error: e.message }; }
  const v = juzga(o); if (v.bien) return { bien: true, texto: v.texto, logs, outs: o }; const d = pista(null, o[0]?.values, v.texto); return { bien: false, texto: d?.dice ?? v.texto, asi: d?.asi, linea: d?.linea, logs, outs: o };
}
export async function corrige(m: StoryMission, codigo: string): Promise<Veredicto> {
  const st = { id: "medianoche", mission: m }; let r = await runMission(m.id, codigo, st); for (let i = 0; i < 3 && r.kind === "timeout" && !/\b(for|while|do)\b/.test(codigo); i++) r = await runMission(m.id, codigo, st);
  return lee(r, codigo, m.capture, [m.starter, ...m.borrowed].join("\n"), m.cases[0].globals(), (o) => { const v = m.check(o, m.cases); return { bien: v.pass, texto: v.feedback }; });
}
/** Los retos de arreglar viven fuera de las doce misiones y corren en su propio hilo. */
function correReto(id: string, codigo: string, sonda = false): Promise<Corrida> {
  return new Promise((ok) => { const w = new Worker(new URL("./retos.worker.ts", import.meta.url), { type: "module" }); let reloj = setTimeout(() => fin({ kind: "timeout" }), 12000); const fin = (r: Corrida) => { clearTimeout(reloj); w.terminate(); ok(r); }; w.onmessage = (e: MessageEvent<RunOutput | "listo">) => { if (e.data === "listo") { clearTimeout(reloj); reloj = setTimeout(() => fin({ kind: "timeout" }), 1600); w.postMessage({ id, codigo, sonda }); } else fin({ kind: "done", outs: [e.data] }); }; w.onerror = () => fin({ kind: "done", outs: [{ ok: false, logs: [], values: {}, calls: {}, error: { name: "WorkerError", message: "" } }] }); });
}
export async function corrigeReto(r: Reto, codigo: string): Promise<Veredicto> { return lee(await correReto(r.id, codigo), codigo, r.capture ?? [], r.codigo, r.globals(), (o) => r.prueba(o[0])); }
/** Corre la función del jugador con más datos y devuelve lo que contestó. */
export async function sonda(id: string, codigo: string): Promise<unknown[] | null> { const r = await correReto(id, codigo, true); const v = r.kind === "done" ? r.outs[0]?.values?.__probe : null; return Array.isArray(v) ? v : null; }
