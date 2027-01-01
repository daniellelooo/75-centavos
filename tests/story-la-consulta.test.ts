// Errores típicos en las misiones de La consulta: el corrector tiene que explicar qué falla.
import { describe, expect, it } from "vitest";
import { grade } from "../src/game/run-local";
import { runSql, type SqlTable } from "../src/game/sandbox-sql";
import { CONTENT } from "../src/stories/la-consulta/content";
import { boxes, habit, slip, typical } from "../src/tinta/play/tropiezos";
import { BILLETES, BILLETES_4, PASAJEROS, TODO } from "../src/stories/la-consulta/data";

const m = (id: string) => CONTENT.missions.find((x) => x.id === id)!;
const rows = async (id: string, code = m(id).sql!.solution) => {
  const o = await runSql({ code, setup: String(m(id).cases[0].globals().__setup), solution: m(id).sql!.solution, verify: m(id).sql!.verify });
  return (o.values.__result as { rows: unknown[][] }).rows;
};

describe("La consulta: lo que cuenta el guion sale de los datos", () => {
  it("lc2: el hombre del 18C pagó en efectivo, solo de ida y sin maletas", async () => {
    expect(await rows("lc2")).toEqual([["18C", "L. ASHTON", "EFECTIVO", "IDA", 0]]);
  });
  it("lc3: solo Ruiz y Ashton viajaban así", async () => {
    expect((await rows("lc3")).map((r) => r[1]).sort()).toEqual(["L. ASHTON", "M. RUIZ"]);
  });
  it("lc4: la última llamada es de Nora Salas", async () => {
    expect(await rows("lc4")).toEqual([["20:11", "N. SALAS"]]);
  });
  it("lc6: quince billetes, seiscientos dólares, cuarenta de media", async () => {
    expect(await rows("lc6")).toEqual([[15, 600, 40]]);
    expect(BILLETES.length).toBe(15);
  });
  it("lc7: la consulta de Grady dice una sola ciudad con quince", async () => {
    expect(await rows("lc7", m("lc7").starter)).toEqual([["RENO", 15]]);
  });
  it("lc8: las cuatro ciudades del mapa de rutas", async () => {
    expect((await rows("lc8")).map((r) => r[0]).sort()).toEqual(["BOISE", "PORTLAND", "RENO", "SACRAMENTO"]);
  });
  it("lc9 y lc10: en la torre estaba Lomax; faltan Grady, Halston y Ruiz", async () => {
    expect((await rows("lc9")).find((r) => r[1] === "TORRE")).toEqual(["LOMAX", "TORRE"]);
    expect((await rows("lc10")).map((r) => r[0]).sort()).toEqual(["GRADY", "HALSTON", "RUIZ"]);
  });
  it("lc12: Halston, trece veces, y nadie empata con él", async () => {
    const r = await rows("lc12");
    expect(r[0]).toEqual(["HALSTON", 13]);
    expect(new Set(r.map((x) => x[1])).size).toBe(r.length);
  });
  it("L. ASHTON es HALSTON con las letras cambiadas", () => {
    const k = (s: string) => [...s.replace(/[^A-Z]/g, "")].sort().join("");
    expect(k(String(PASAJEROS.find((p) => p[0] === "18C")![1]))).toBe(k("HALSTON"));
  });
  it("la consola libre tiene todas las tablas del caso", async () => {
    const o = await runSql({ code: "SELECT COUNT(*) AS n FROM billetes JOIN viajes ON billetes.parada = viajes.parada", setup: TODO, solution: "SELECT 1" });
    expect(o.ok).toBe(true);
    expect(BILLETES_4.every((b) => String(b[3]).startsWith(String(b[2])))).toBe(true);
  });
});

describe("La consulta: errores típicos", () => {
  const bad = (name: string, id: string, code: string, re: RegExp) => it(`${id}: ${name}`, async () => {
    const r = await grade(m(id), code);
    expect(r.pass).toBe(false);
    expect(r.feedback).toMatch(re);
  });
  const good = (name: string, id: string, code: string) => it(`${id}: ${name}`, async () => {
    const r = await grade(m(id), code);
    expect(r.pass, r.feedback).toBe(true);
  });
  bad("columnas en otro orden", "lc1", "SELECT nombre, asiento FROM pasajeros;", /en otro orden: deberían ir así: asiento, nombre/);
  good("en minúsculas y sin punto y coma también vale", "lc1", "select asiento, nombre from pasajeros");
  bad("coma de más antes del FROM", "lc1", "SELECT asiento, nombre, FROM pasajeros;", /FROM/);
  bad("sin WHERE sobran filas", "lc2", "SELECT * FROM pasajeros;", /Sobran filas/);
  bad("el texto sin comillas no se entiende", "lc2", "SELECT * FROM pasajeros WHERE asiento = 18C;", /C|token/);
  bad("el asiento en minúscula no es el mismo texto", "lc2", "SELECT * FROM pasajeros WHERE asiento = '18c';", /No sale ninguna fila/);
  bad("con OR basta una condición y sobra gente", "lc3", "SELECT asiento, nombre FROM pasajeros WHERE pago = 'EFECTIVO' OR maletas = 0;", /Sobran filas/);
  bad("sin DESC sale la primera llamada", "lc4", "SELECT hora, quien FROM llamadas ORDER BY hora LIMIT 1;", /La fila 1 no cuadra/);
  bad("olvidar el LIMIT", "lc4", "SELECT hora, quien FROM llamadas ORDER BY hora DESC;", /deberían ser 1/);
  bad("sin DISTINCT se repiten ciudades", "lc5", "SELECT ciudad FROM billetes;", /devuelve 15 filas y deberían ser 6/);
  bad("sin AS la columna se llama COUNT(*)", "lc6", "SELECT COUNT(*), SUM(valor) AS total, AVG(valor) AS media FROM billetes;", /AS cuantos/);
  bad("la consulta de Grady solo da una fila", "lc7", m("lc7").starter, /devuelve 1 fila y deberían ser 6/);
  bad("un resumen no cabe en el WHERE", "lc8", "SELECT ciudad, COUNT(*) AS cuantos FROM billetes WHERE COUNT(*) >= 3 GROUP BY ciudad;", /misuse of aggregate/);
  good("HAVING también acepta el nombre puesto con AS", "lc8", "SELECT ciudad, COUNT(*) AS cuantos FROM billetes GROUP BY ciudad HAVING cuantos >= 3;");
  bad("sin decir la tabla, ficha es ambigua", "lc9", "SELECT nombre, lugar FROM turnos JOIN empleados ON ficha = ficha;", /ambiguous/);
  bad("JOIN normal pierde a quien no tiene pareja", "lc10", "SELECT empleados.nombre FROM empleados JOIN turnos ON empleados.ficha = turnos.ficha WHERE turnos.ficha IS NULL;", /No sale ninguna fila/);
  bad("= NULL nunca se cumple", "lc10", "SELECT empleados.nombre FROM empleados LEFT JOIN turnos ON empleados.ficha = turnos.ficha WHERE turnos.ficha = NULL;", /No sale ninguna fila/);
  bad("UPDATE sin WHERE las cambia todas", "lc11", "UPDATE billetes SET parada = 'RENO-27';", /no cuadra/);
  bad("sin GROUP BY solo sale una fila", "lc12", "SELECT viajes.empleado, COUNT(*) AS veces FROM billetes JOIN viajes ON billetes.parada = viajes.parada ORDER BY veces DESC;", /devuelve 1 fila/);
});

describe("La consulta: cada tropiezo recibe una respuesta que ayuda", () => {
  /** Lo que lee quien juega: el porqué si no ha llegado a correr, lo que dice quien mira si ha corrido, y la manía si ha valido. */
  const help = async (id: string, code: string) => {
    const x = m(id), B = boxes(x.borrowed), sol = x.sql!.solution, o = await runSql({ code, setup: String(x.cases[0].globals().__setup), solution: sol, verify: x.sql!.verify });
    if (!o.ok) { const s = slip(code, o.error!.message, B, sol); return s ? `${s.title}. ${s.hint}` : ""; }
    return typical(id, code, o.values.__result as SqlTable, B, sol) ?? habit(code, B) ?? "";
  };
  const says = (name: string, id: string, code: string, re: RegExp) => it(`${id}: ${name}`, async () => { expect(await help(id, code)).toMatch(re); });
  says("falta el FROM", "lc1", "SELECT asiento, nombre", /Falta el FROM.*FROM pasajeros/);
  says("falta el FROM y detrás viene el WHERE", "lc2", "SELECT *\nWHERE asiento = '18C'", /Falta el FROM/);
  says("punto y coma en medio", "lc2", "SELECT * FROM pasajeros;\nWHERE asiento = '18C'", /punto y coma.*solo al final/);
  says("comillas dobles: vale, y se avisa", "lc2", 'SELECT * FROM pasajeros WHERE asiento = "18C"', /comilla simple: `'18C'`/);
  says("comillas de un procesador de textos", "lc2", "SELECT * FROM pasajeros WHERE asiento = ‘18C’", /comilla de imprenta/);
  says("comilla sin cerrar", "lc2", "SELECT * FROM pasajeros WHERE asiento = '18C", /comilla sin cerrar/);
  says("minúscula donde va mayúscula", "lc2", "SELECT * FROM pasajeros WHERE asiento = '18c'", /pone \*18C\*/);
  says("palabra clave mal escrita", "lc1", "SELECT asiento, nombre FORM pasajeros", /Se escribe `FROM`/);
  says("tabla mal escrita", "lc1", "SELECT asiento, nombre FROM pasajero", /¿Querías decir `pasajeros`\?/);
  says("«y» en lugar de AND", "lc3", "SELECT asiento, nombre FROM pasajeros WHERE pago = 'EFECTIVO' y maletas = 0", /«y» se escribe `AND`/);
  says("LIMIT delante de ORDER BY", "lc4", "SELECT hora, quien FROM llamadas LIMIT 1 ORDER BY hora DESC", /`ORDER BY` va antes que `LIMIT`/);
  says("DESC delante de la columna", "lc4", "SELECT hora, quien FROM llamadas ORDER BY DESC hora LIMIT 1", /`ORDER BY hora DESC`/);
  says("la media, en español", "lc6", "SELECT COUNT(*) AS cuantos, SUM(valor) AS total, MEDIA(valor) AS media FROM billetes", /Se escribe `AVG`/);
  says("falta una coma entre cuentas", "lc6", "SELECT COUNT(*) AS cuantos SUM(valor) AS total, AVG(valor) AS media FROM billetes", /justo antes de `SUM`/);
  says("GROUP sin BY", "lc7", "SELECT ciudad, COUNT(*) AS cuantos FROM billetes GROUP ciudad", /`GROUP BY` y la columna/);
  says("WHERE para mirar montones", "lc8", "SELECT ciudad, COUNT(*) AS cuantos FROM billetes GROUP BY ciudad WHERE COUNT(*) >= 3", /se usa `HAVING`/);
  says("la columna está en la otra tabla", "lc9", "SELECT nombre, lugar FROM turnos", /Está en `empleados`.*`JOIN`/);
  says("JOIN sin ON", "lc9", "SELECT empleados.nombre, turnos.lugar FROM turnos JOIN empleados", /Sin ON/);
  says("= NULL", "lc10", "SELECT empleados.nombre FROM empleados LEFT JOIN turnos ON empleados.ficha = turnos.ficha WHERE turnos.ficha = NULL", /IS NULL/);
  says("UPDATE sin WHERE", "lc11", "UPDATE billetes SET parada = 'RENO-27'", /Cambiaste \*las quince\*/);
  says("UPDATE con FROM", "lc11", "UPDATE FROM billetes SET parada = 'RENO-27' WHERE serie = 'L-0418'", /`UPDATE billetes`/);
  says("texto con guion sin comillas", "lc11", "UPDATE billetes SET parada = RENO-27 WHERE serie = 'L-0418'", /`'RENO-27'`/);
  says("contar viajes en lugar de billetes", "lc12", "SELECT empleado, COUNT(*) AS veces FROM viajes GROUP BY empleado ORDER BY veces DESC", /engancharlos con los billetes/);
  it("las buenas no reciben ningún reproche", async () => { for (const x of CONTENT.missions) expect(await help(x.id, x.sql!.solution), x.id).toBe(""); });
});
