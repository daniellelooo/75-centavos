import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { runSandboxedAsync } from "../src/game/sandbox";

describe("retos de arreglar y predecir", () => {
  for (const m of MISSIONS.filter((x) => x.kind)) {
    it(`${m.id}: el programa roto no aprueba`, async () => {
      const outs = await Promise.all(m.cases.map((c) => runSandboxedAsync({ code: m.starter, globals: c.globals(), capture: m.capture, probe: m.probe })));
      expect(m.check(outs, m.cases).pass).toBe(false);
    });
    if (m.predict)
      it(`${m.id}: la predicción correcta es lo que imprime`, async () => {
        const o = await runSandboxedAsync({ code: m.starter, globals: m.predict!.globals, capture: [] });
        expect(o.logs.join(", ")).toBe(m.predict!.options[m.predict!.answer]);
      });
  }
});

describe("m1: variable vacía", () => {
  it("si facturado se declara sin valor, lo dice claro", async () => {
    const m = MISSIONS.find((x) => x.id === "m1")!;
    const o = await runSandboxedAsync({ code: "let facturado;\nconsole.log(facturado);", globals: {}, capture: m.capture });
    const r = m.check([o], m.cases);
    expect(r.pass).toBe(false);
    expect(r.feedback).toContain("vacía");
  });
});

describe("retos de encontrar la línea rara", () => {
  for (const m of MISSIONS.filter((x) => x.kind === "spot")) {
    it(`${m.id}: la respuesta existe y las líneas no se repiten`, () => {
      expect(m.spot).toBeTruthy();
      expect(m.spot!.lines[m.spot!.answer]).toBeTruthy();
      expect(new Set(m.spot!.lines).size).toBe(m.spot!.lines.length);
    });
  }
});
