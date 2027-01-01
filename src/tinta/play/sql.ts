// Preguntas auxiliares a SQLite (no corrigen nada: sirven para saber qué tarjeta va a cada sitio).
import type { Table } from "./sql.worker";
export type { Table };

let worker: Worker | null = null, n = 0;
const waiting = new Map<number, (t: Table[] | null) => void>();
function wake() {
  if (worker) return worker;
  worker = new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (e: MessageEvent<{ id: number; out: Table[] }>) => { waiting.get(e.data.id)?.(e.data.out); waiting.delete(e.data.id); };
  worker.onerror = () => { for (const f of waiting.values()) f(null); waiting.clear(); worker?.terminate(); worker = null; };
  return worker;
}
/** Arranca el hilo por adelantado para que la primera consulta no espere. */
export const warm = () => { void ask("", ["SELECT 1"]); };
/** Lanza consultas sobre una base recién montada. null si se agota el tiempo o el hilo no arranca. */
export function ask(setup: string, sql: string[], ms = 5000): Promise<Table[] | null> {
  return new Promise((done) => {
    const id = ++n, t = setTimeout(() => { if (waiting.delete(id)) { worker?.terminate(); worker = null; done(null); } }, ms);
    waiting.set(id, (out) => { clearTimeout(t); done(out); });
    wake().postMessage({ id, setup, sql });
  });
}
