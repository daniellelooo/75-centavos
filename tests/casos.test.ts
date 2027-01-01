// El caso del día: cada programa falla por la línea que se acusa y queda bien al arreglarla.
import { describe, expect, it } from "vitest";
import { CASOS } from "../src/caso/casos";
import { declara, delDia, numero, semana } from "../src/caso/logica";
import { grabarAqui } from "../src/shared/pasos-motor";

const con = (codigo: string, n: number, linea: string) => codigo.split("\n").map((l, i) => (i === n - 1 ? linea : l)).join("\n");
const corre = async (codigo: string) => { const g = await grabarAqui({ codigo }); expect(g.error).toBeUndefined(); return g.salida.join("\n"); };

describe("los casos", () => {
  it("hay ocho por día de la semana", () => { for (let n = 1; n <= 7; n++) expect(CASOS.filter((c) => c.nivel === n)).toHaveLength(8); expect(new Set(CASOS.map((c) => c.titulo)).size).toBe(CASOS.length); });
  for (const c of CASOS) it(`${c.nivel}. ${c.titulo}`, async () => {
    const mal = await corre(c.codigo), bien = await corre(con(c.codigo, c.culpable, c.arreglo)); expect(mal).not.toBe(bien); expect(bien).not.toContain("undefined");
    for (const [n, l] of c.otras ?? []) { expect(n).not.toBe(c.culpable); expect(await corre(con(c.codigo, n, l))).toBe(bien); }
    const lineas = c.codigo.split("\n"); expect(lineas.length).toBeLessThanOrEqual(8); for (const l of lineas) expect(l.length).toBeLessThanOrEqual(58); expect(lineas[c.culpable - 1].trim()).not.toBe(c.arreglo.trim());
    const g = await grabarAqui({ codigo: c.codigo }); lineas.forEach((_, i) => { const d = declara(g, lineas, i + 1); expect(d.length).toBeGreaterThan(8); expect(d).not.toMatch(/undefined undefined|NaN NaN/); });
  });
});

describe("el calendario", () => {
  it("el lunes toca uno fácil y el domingo uno difícil, sin repetir en ocho semanas", () => {
    const d = new Date(2026, 11, 28), vistos = new Set<string>();
    for (let i = 0; i < 56; i++) { const f = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i), c = delDia(numero(f)); expect(c.nivel).toBe(((f.getDay() + 6) % 7) + 1); vistos.add(c.titulo); expect(numero(f)).toBe(i + 1); }
    expect(vistos.size).toBe(56); expect(semana(new Date(2027, 0, 3))).toBe("domingo");
  });
});
