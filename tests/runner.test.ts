// El reloj del jugador empieza cuando su código empieza a correr: bajar y arrancar el ejecutor no cuenta contra él.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runMission } from "../src/game/runner";
import { comprobar } from "../src/retos/check";
import { RETOS } from "../src/retos/data";

type Plan = { listo?: number; resultado?: number };
let plan: Plan = {}, cortados = 0;

class WorkerFalso {
  onmessage: ((e: { data: unknown }) => void) | null = null; onerror: (() => void) | null = null; private vivo = true;
  postMessage(): void {
    const di = (ms: number | undefined, data: unknown) => { if (ms !== undefined) setTimeout(() => this.vivo && this.onmessage?.({ data }), ms); };
    di(plan.listo, "listo"); di(plan.resultado, [{ ok: true, logs: ["hola"], values: {}, calls: {} }]);
  }
  terminate(): void { this.vivo = false; cortados++; }
}

beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal("Worker", WorkerFalso); plan = {}; cortados = 0; });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

/** Corre la misión y deja pasar el tiempo hasta que conteste. */
async function corre(ms: number) { const r = runMission("m1", "console.log('hola')"); await vi.advanceTimersByTimeAsync(ms); return Promise.race([r, Promise.resolve("sin respuesta" as const)]); }

describe("runMission", () => {
  it("no acusa de bucle a un código correcto cuando el ejecutor tarda en arrancar", async () => {
    plan = { listo: 6000, resultado: 6040 };
    expect(await corre(6100)).toMatchObject({ kind: "done", outs: [{ ok: true, logs: ["hola"] }] });
  });

  it("corta un código que no termina, contando desde que empezó a correr", async () => {
    plan = { listo: 4000 };
    expect(await corre(4900)).toBe("sin respuesta");
    vi.clearAllTimers(); cortados = 0; plan = { listo: 4000 };
    expect(await corre(7000)).toEqual({ kind: "timeout" });
    expect(cortados).toBe(1);
  });

  it("si el ejecutor no arranca nunca, la culpa no es del código", async () => {
    const r = await corre(60_000);
    expect(r).toMatchObject({ kind: "done", outs: [{ ok: false, error: { name: "WorkerError" } }] });
  });
});

describe("retos", () => {
  it("tampoco cuenta el arranque contra quien resuelve un reto", async () => {
    plan = { listo: 6000, resultado: 6040 };
    const r = comprobar(RETOS[0]!, "function f() { return 1; }"); await vi.advanceTimersByTimeAsync(6100);
    const v = await Promise.race([r, Promise.resolve("sin respuesta" as const)]);
    expect(JSON.stringify(v)).not.toMatch(/no terminó/);
    expect(v).not.toBe("sin respuesta");
  });
});
