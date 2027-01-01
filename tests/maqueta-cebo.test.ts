import { describe, expect, it } from "vitest";
import { ANOCHE, buena, CARPETAS, cierre, floja, minutos, PIDE } from "../src/maqueta/cebo/datos";

const ternas: string[][] = []; for (let a = 0; a < CARPETAS.length; a++) for (let b = a + 1; b < CARPETAS.length; b++) for (let c = b + 1; c < CARPETAS.length; c++) ternas.push([a, b, c].map((i) => CARPETAS[i].titulo));

describe("el cebo", () => {
  it("solo tres buenas llegan a la hora que pide la telefónica", () => {
    for (const t of ternas) expect(minutos(t) >= PIDE).toBe(t.every((x) => buena(CARPETAS.find((c) => c.titulo === x)!)));
    expect(CARPETAS.filter(buena).length).toBeGreaterThanOrEqual(4);
  });
  it("cualquier elección tiene su cierre, con la cuenta en letras", () => {
    for (const t of ternas) { const l = cierre(t); expect(l.length).toBe(3); expect(l[0].text).toMatch(/^[A-ZÁÉÍÓÚ][a-záéíóú ]+ minutos\./); }
  });
  it("las malas explican por qué cuelga antes y las buenas no", () => {
    for (const c of CARPETAS) { expect(!!c.pega).toBe(!buena(c)); expect(!!c.subraya).toBe(!buena(c)); expect(c.falla.startsWith("En la página nueve")).toBe(true); expect(c.dicen.length).toBeGreaterThan(0); }
    expect(floja(CARPETAS.filter(buena).map((c) => c.titulo))).toBeNull(); expect(floja(undefined)).toBeNull();
  });
  it("lo de anoche deja claro qué le gusta: lo que abrió de verdad pasa de diez minutos", () => {
    expect(ANOCHE.filter(([, m]) => m > 9).map(([n]) => n.split("-")[0])).toEqual(["misil", "orbita", "radar"]); expect(ANOCHE.every(([, m]) => m > 9 || m < 2)).toBe(true);
  });
  it("los títulos caben en la etiqueta", () => { for (const c of CARPETAS) for (const p of c.titulo.split(" ")) expect(p.length).toBeLessThanOrEqual(16); });
});
