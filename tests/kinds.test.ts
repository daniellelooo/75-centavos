import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { runSandboxedAsync } from "../src/game/sandbox";

describe("retos de arreglar y predecir", () => {
  for (const m of MISSIONS.filter((x) => x.kind)) {
    it(`${m.id}: el programa roto no aprueba`, async () => {
      const outs = await Promise.all(m.cases.map((c) => runSandboxedAsync({ code: m.starter, globals: c.globals(), capture: m.capture })));
      expect(m.check(outs, m.cases).pass).toBe(false);
    });
    if (m.predict)
      it(`${m.id}: la predicción correcta es lo que imprime`, async () => {
        const o = await runSandboxedAsync({ code: m.starter, globals: m.predict!.globals, capture: [] });
        expect(o.logs.join(", ")).toBe(m.predict!.options[m.predict!.answer]);
      });
  }
});
