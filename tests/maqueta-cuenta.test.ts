import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { cuenta } from "../src/maqueta/game/cuenta";

const base = { done: 30, attempts: Object.fromEntries(MISSIONS.map((m, i) => [m.id, i < 20 ? 1 : 3])), hintsUsed: { m1: 2, m25: 1 }, trace: { 1: { hops: 4, total: 4, left: 9, errors: 0 }, 2: { hops: 2, total: 5, left: 0, errors: 3 } } };
const de = (c: ReturnType<typeof cuenta>, k: string) => [...c.filas, ...c.elegido].find(([a]) => a === k)?.[1];

describe("recibo", () => {
  it("suma tiempo, intentos, pistas y rastreos", () => {
    const c = cuenta({ ...base, decisiones: { respuestas: { mote: 1 }, cebo: ["Satélite KESTREL-4"], frase: "Vete a casa." } }, "3 h 12 min");
    expect(de(c, "Tiempo")).toBe("3 h 12 min"); expect(de(c, "Programas")).toBe("50 ejecutados"); expect(de(c, "A la primera")).toBe("19 de 30"); expect(de(c, "Pistas")).toBe("3"); expect(de(c, "Rastreos")).toBe("1 de 2 completos");
    expect(de(c, "Kessler te llama")).toBe("contador"); expect(de(c, "Mordió")).toBe("Satélite KESTREL-4"); expect(de(c, "Última línea")).toBe("«Vete a casa.»"); expect(c.rango).toBe("Desarrollador JavaScript junior");
  });
  it("una partida vieja, sin decisiones, no enseña huecos", () => { const c = cuenta({ done: 30, attempts: {}, hintsUsed: {} }, "menos de 1 min"); expect(c.elegido).toEqual([]); expect(de(c, "Pistas")).toBe("ninguna"); expect(de(c, "Programas")).toBe("30 ejecutados"); expect(c.filas.every(([, b]) => b.length > 0)).toBe(true); });
});
