import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { REVUELTOS } from "../src/maqueta/game/revueltos";
import { grabarAqui } from "../src/shared/pasos-motor";

const corre = (id: string, lineas: string[]) => { const codigo = lineas.join("\n"); return grabarAqui({ codigo, globals: MISSIONS.find((m) => m.id === id)!.cases[0].globals(), async: /\bawait\b/.test(codigo) }); };

describe("ordenar: los programas a tiras", () => {
  for (const [id, r] of Object.entries(REVUELTOS)) {
    it(`${id}: en orden imprime lo que promete`, async () => {
      const g = await corre(id, r.lineas); expect(g.error).toBeUndefined(); expect(g.salida.length).toBe(1); expect(r.q).toContain("`" + g.salida[0] + "`");
    });
    it(`${id}: sale revuelto y no cuela sin ordenar`, async () => {
      expect([...r.mezcla].sort((a, b) => a - b)).toEqual(r.lineas.map((_, i) => i)); expect(r.mezcla.filter((x, i) => x === i).length).toBeLessThanOrEqual(1);
      const g = await corre(id, r.mezcla.map((i) => r.lineas[i])); expect(g.error !== undefined || g.salida.length !== 1).toBe(true);
    });
    it(`${id}: no es la solución de la misión`, () => {
      const m = MISSIONS.find((x) => x.id === id)!; expect(m.predict ?? m.spot).toBeUndefined(); const sol = m.hints[m.hints.length - 1]; expect(r.lineas.filter((l) => l.trim().length > 2 && sol.includes(l.trim())).length).toBeLessThanOrEqual(2);
    });
  }
});
