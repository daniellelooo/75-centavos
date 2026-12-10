import { describe, expect, it } from "vitest";
import { DEDUCTIONS } from "../src/game/deductions";
import { missionsOfAct } from "../src/game/missions";

describe("deducción: cada respuesta se apoya en una pista que el jugador tiene", () => {
  for (const [act, d] of Object.entries(DEDUCTIONS)) {
    it(`acto ${act}`, () => {
      const titles = missionsOfAct(Number(act)).map((m) => m.clue.title);
      for (const q of d.questions) {
        expect(titles, q.q).toContain(q.clue);
        expect(q.options[q.answer]).toBeTruthy();
      }
    });
  }
});
