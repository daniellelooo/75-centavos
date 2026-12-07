import { describe, expect, it } from "vitest";
import { TRACES, traceSeconds } from "../src/game/trace";
import { runSandboxedAsync } from "../src/game/sandbox";

const norm = (s: string) => s.replace(/\s+/g, "");

describe("rastreo: la opción marcada es lo que imprime JavaScript", () => {
  for (const [act, t] of Object.entries(TRACES)) {
    it(`acto ${act} tiene tiempo razonable y tres opciones por pregunta`, () => {
      expect(traceSeconds(t)).toBeGreaterThanOrEqual(60);
      for (const q of t.questions) {
        expect(q.options).toHaveLength(3);
        expect(new Set(q.options).size).toBe(3);
        for (const line of q.code.split("\n")) expect(line.length, line).toBeLessThanOrEqual(46);
      }
    });
    t.questions.forEach((q, i) => {
      it(`acto ${act}, salto ${i + 1}`, async () => {
        const o = await runSandboxedAsync({ code: `${q.code}\nawait new Promise((r) => setTimeout(r, 20));`, globals: {}, capture: [] });
        expect(o.ok).toBe(true);
        expect(norm(o.logs.join(","))).toBe(norm(q.options[q.answer]));
      });
    });
  }
});
