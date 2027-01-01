import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import type { Line } from "../src/game/types";
import { FINALES } from "../src/maqueta/game/finales";
import { ecos, mote, PREGUNTAS, recuerdos } from "../src/maqueta/game/respuestas";

const lineas = (clave: string): Line[] => { const [q, cual] = clave.split("."); if (q.startsWith("final")) return cual === "epilogo" ? FINALES[+q.slice(5)].epilogue! : FINALES[+q.slice(5)].dialog; const m = MISSIONS.find((x) => x.id === q)!; return cual === "debrief" ? m.debrief : m.briefing; };
const texto = (l: Line[]) => l.map((x) => `${x.who}: ${x.text}`).join("\n");
/** Todo lo que se oye en la partida con esas respuestas. */
const partida = (r: Record<string, number>) => [...MISSIONS.flatMap((m) => [`${m.id}.briefing`, `${m.id}.debrief`]), ...[1, 2, 3, 4, 5, 6].map((a) => `final${a}.dialogo`), "final6.epilogo"].map((k) => [k, texto(ecos(k, lineas(k), r))] as const);

describe("respuestas de Sam", () => {
  it("son seis, de tres opciones, en sitios que existen", () => {
    expect(Object.keys(PREGUNTAS).length).toBe(6);
    for (const [k, q] of Object.entries(PREGUNTAS)) { expect(lineas(k).length).toBeGreaterThan(0); expect(q.opciones.length).toBe(3); for (const o of q.opciones) { expect(o.dice.who).toBe("sam"); expect(o.dice.text.length).toBeLessThanOrEqual(56); expect(o.replica.length).toBe(1); } }
  });
  it("cada una se nota después, y de forma distinta según la opción", () => {
    for (const q of Object.values(PREGUNTAS)) {
      if (q.id === "frase") continue; // esa se nota en la redada
      const base = partida({}).map(([, t]) => t).join("\n"), v = [0, 1, 2].map((i) => partida({ [q.id]: i }).map(([, t]) => t).join("\n"));
      expect(new Set(v).size).toBe(3); expect(v.filter((t) => t !== base).length).toBeGreaterThanOrEqual(q.id === "puesto" ? 2 : 3);
    }
  });
  it("Kessler usa el mote desde el acto 2 y el último día lo llama Sam", () => {
    for (const i of [0, 1, 2]) {
      const p = partida({ mote: i }), m = mote({ mote: i })!, dice = (k: string) => p.find(([x]) => x === k)![1].toLowerCase();
      expect(dice("m8.briefing")).toContain(`kessler: ${m}.`); expect(dice("final5.dialogo")).toContain(m); expect(dice("final6.dialogo")).toContain("kessler: sam."); expect(dice("final6.dialogo")).toContain("te ha llamado sam");
      for (const [k, t] of p) if (/^m[1-7]\./.test(k)) expect(t.toLowerCase().includes(`kessler: ${m}`)).toBe(false);
    }
  });
  it("sin respuestas, todo queda como estaba", () => { for (const [k, t] of partida({})) expect(t).toBe(texto(lineas(k))); expect(recuerdos("kessler", MISSIONS[9], {})).toEqual([]); });
});
