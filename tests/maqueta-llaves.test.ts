import { describe, expect, it } from "vitest";
import { Cinta, LIMITE, type Suceso } from "../src/maqueta/llaves/cinta";
import { registros, RONDAS, type Ronda } from "../src/maqueta/llaves/datos";

const azar = () => { let s = 11; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; };
/** Pasa la cinta entera agitando según diga `mano`. */
const pasa = (r: Ronda, mano: (c: Cinta) => number) => { const c = new Cinta(registros(r), 1.5, azar()), s: Suceso[] = []; for (let i = 0; i < 20000 && !c.fin && !c.corte; i++) s.push(...c.avanza(r.vel / 60, mano(c))); return { c, s }; };

/** Ejecuta el código de la nota sobre cada dato, como lo leería el jugador. */
const nota: Record<number, (code: string, d: Ronda["datos"][number]) => boolean> = {
  2: (code, d) => new Function("cuenta", `return (${code});`)(d.cuenta),
  3: (code, d) => new Function("nodos", `return (${code});`)([d]).length === 1,
  5: (code, d) => new Function("d", `class Aviso { constructor(d) { Object.assign(this, d); } ${code} } return new Aviso(d).peligroso();`)(d),
};

describe("las llaves", () => {
  for (const [acto, r] of Object.entries(RONDAS)) {
    it(`acto ${acto}: la nota dice lo mismo que la regla`, () => {
      for (const d of r.datos) expect(nota[+acto](r.nota.codigo.join("\n"), d), JSON.stringify(d)).toBe(r.regla(d));
      const n = r.datos.filter(r.regla).length; expect(n).toBeGreaterThanOrEqual(4); expect(r.datos.length - n).toBeGreaterThanOrEqual(4);
    });
    it(`acto ${acto}: agitando solo lo que toca no se lleva nada ni sospecha`, () => {
      const { c } = pasa(r, (x) => (x.toca() ? 1 : 0)); expect(c.fin).toBe(true); expect(c.fugas).toEqual([]); expect(c.sospecha).toBe(0); expect(c.salvos).toBe(r.datos.filter(r.regla).length);
    });
    it(`acto ${acto}: sin agitar se lo lleva todo, y agitando siempre cuelga`, () => {
      expect(pasa(r, () => 0).c.fugas.length).toBe(r.datos.filter(r.regla).length);
      const { c, s } = pasa(r, () => 1); expect(c.corte).toBe(true); expect(c.sospecha).toBe(LIMITE); expect(s[s.length - 1].tipo).toBe("corte");
    });
    it(`acto ${acto}: dura entre 20 y 40 segundos y siempre hay algo que decir`, () => {
      const c = new Cinta(registros(r)); let t = 0; while (!c.fin && t < 90) { c.avanza(r.vel / 60, 0); t += 1 / 60; } expect(t).toBeGreaterThan(20); expect(t).toBeLessThan(40);
      for (const x of [{ fugas: [], corte: false }, { fugas: [registros(r).find((q) => q.tramo)!.texto], corte: false }, { fugas: [], corte: true }]) expect(r.fin({ ...x, salvos: 1, sospecha: 1 }).length).toBeGreaterThan(0);
    });
  }
});
