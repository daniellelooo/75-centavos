import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { grabarAqui } from "../src/shared/pasos-motor";
import { diagnostico, diferencia } from "../src/shared/diagnostico";

/** Lo que diría JavaScript de verdad: primero si se puede leer; si se puede, se ejecuta. */
function error(codigo: string): { mensaje: string; linea?: number } | null {
  try { new Function(`"use strict";${codigo}`); } catch (e) { return { mensaje: `SyntaxError: ${(e as Error).message}` }; }
  const marcado = codigo.split("\n"), f = new Function("console", `"use strict";${codigo}`);
  try { f({ log() {} }); return null; } catch (e) { const m = `${(e as Error).name}: ${(e as Error).message}`, x = (e as Error).message.match(/^(\S+) is not defined|access '(\S+)'|console\.(\w+) is/); const k = x?.[1] ?? x?.[2] ?? x?.[3]; return { mensaje: m, linea: k ? marcado.findIndex((l) => l.includes(k)) + 1 : 1 }; }
}
const di = (codigo: string, pide = ["facturado"], valores: Record<string, unknown> = {}) => diagnostico({ codigo, error: error(codigo), pide, valores });
const L2 = "\nconsole.log(facturado);";

describe("tropiezos de la primera vez", () => {
  it.each([
    ["let facturado = 2387,50;" + L2, /punto, no con coma/, "let facturado = 2387.50;"],
    ["let facturado = 2,387.50;" + L2, /coma de miles/, "let facturado = 2387.50;"],
    ["let facturado = 2.387,50;" + L2, /separador de miles/, "let facturado = 2387.50;"],
    ["let facturado = $2387.50;" + L2, /signo `\$`/, "let facturado = 2387.50;"],
    ["let facturado = “2387.50”;" + L2, /comillas/, 'let facturado = "2387.50";'],
    ["Let facturado = 2387.50;" + L2, /minúsculas/, "let facturado = 2387.50;"],
    ["let = 2387.50;" + L2, /Falta el nombre/, "let facturado = 2387.50;"],
    ["let facturado == 2387.50;" + L2, /un solo `=`/, "let facturado = 2387.50;"],
    ["let facturado: 2387.50;" + L2, /no dos puntos/, "let facturado = 2387.50;"],
    ["let facturado = ;" + L2, /Falta el valor/, undefined],
    ["let total facturado = 2387.50;" + L2, /espacios/, "let facturado = 2387.50;"],
    ["let facturado 2387.50;" + L2, /falta un `=`/, "let facturado = 2387.50;"],
    ["let 2387.50 = facturado;" + L2, /al revés/, "let facturado = 2387.50;"],
    ['let "facturado" = 2387.50;' + L2, /sin comillas/, "let facturado = 2387.50;"],
    ["variable facturado = 2387.50" + L2, /no conoce la palabra `variable`/, "let facturado = 2387.50"],
    ["let facturado = 2387.50;\nconsole.log facturado;", /entre paréntesis/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nconsole log(facturado);", /va un punto/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nconsole.log(facturado;)", /fuera del paréntesis/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nconsole.log(Total del mes);", /entre comillas/, 'console.log("Total del mes");'],
    ['let facturado = 2387.50;\nconsole.log("Total" facturado);', /hace falta una coma/, 'console.log("Total", facturado);'],
    ["let facturado = 2387.50 console.log(facturado)", /dos instrucciones/, "let facturado = 2387.50;\nconsole.log(facturado)"],
    ["let facturado = 2387.50;\nlet facturado = 3;", /ya está creada/, "facturado = 3;"],
    ["facturado = 2387.50;" + L2, /empieza con `let`/, "let facturado = 2387.50;"],
    ["let facturado = 2387.50;\nconsole.log(Facturado);", /mayúsculas cuentan/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nconsole.log(facturdo);", /Se llama `facturado`/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nConsole.log(facturado);", /minúsculas/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nconsola.log(facturado);", /Se escribe `console`/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nconsole.Log(facturado);", /console\.log/, "console.log(facturado);"],
    ["let facturado = 2387.50;\nprint(facturado);", /se usa `console\.log`/, "console.log(facturado);"],
    ["console.log(facturado);\nlet facturado = 2387.50;", /de arriba abajo/, undefined],
  ])("%s", (codigo, dice, asi) => {
    const r = di(codigo); if (!dice) return expect(r).toBeNull();
    expect(r?.dice).toMatch(dice as RegExp); expect(r?.asi).toBe(asi);
  });
  it("en modo estricto, sin let se pide let", () => {
    const r = diagnostico({ codigo: "facturado = 2387.50;" + L2, error: { mensaje: "ReferenceError: facturado is not defined", linea: 1 }, pide: ["facturado"] }); expect(r?.dice).toMatch(/empieza con `let`/); expect(r?.asi).toBe("let facturado = 2387.50;");
    const p = diagnostico({ codigo: "letfacturado = 2387.50;" + L2, error: { mensaje: "ReferenceError: letfacturado is not defined", linea: 1 }, pide: ["facturado"] }); expect(p?.asi).toBe("let facturado = 2387.50;");
  });
  it("lo que se ejecuta pero no sale", () => {
    expect(di("// Escribe aquí\n")?.dice).toMatch(/Todavía no has escrito nada/); expect(di("2387.50")?.asi).toBe("let facturado = 2387.50;");
    expect(di('let facturado = "2387.50";' + L2, ["facturado"], { facturado: "2387.50" })?.asi).toBe("let facturado = 2387.50;");
    expect(di('let facturado = 2387.50;\nconsole.log("facturado");', ["facturado"], { facturado: 2387.5 })?.asi).toBe("console.log(facturado);");
    expect(di("let total = 2387.50;\nconsole.log(total);")?.dice).toMatch(/pide que se llame `facturado`/); expect(di("let Facturado = 2387.50;\nconsole.log(Facturado);")?.dice).toMatch(/mayúsculas cuentan/);
    expect(di("let facturado = 2378.50;" + L2, ["facturado"], { facturado: 2378.5 })).toBeNull();
  });
  it.each([
    ['let informe = "Cuenta: ${cuenta}";', /comillas invertidas/, "let informe = `Cuenta: ${cuenta}`;"], ["let informe = `Cuenta: {cuenta}`;", /Falta el `\$`/, "let informe = `Cuenta: ${cuenta}`;"], ["let informe = `Cuenta: $(cuenta)`;", /entre llaves/, "let informe = `Cuenta: ${cuenta}`;"],
    ["let noches = 0;\nfor (let dia = 1; dia <= 30; dia++) {\n  noches + 1;\n}", /no guarda el resultado/, "noches = noches + 1;"], ["let n = 0;\nfor (let d = 1; d <= 30; d++); {\n  n++;\n}", /punto y coma corta/, "for (let d = 1; d <= 30; d++) {"],
    ["let x = 1;\nif (x = 3) {\n  x++;\n}", /tres iguales/, "if (x === 3) {"],
  ])("plantillas, cuentas y condiciones: %s", (codigo, dice, asi) => { const r = diagnostico({ codigo, error: null, pide: [] }); expect(r?.dice).toMatch(dice); expect(r?.asi).toBe(asi); });
  it.each([
    ["let informe = 'Cuenta: ' cuenta;", /hace falta un `\+`/, "let informe = 'Cuenta: ' + cuenta;"], ["let informe = ´Cuenta´;", /tilde/, "let informe = `Cuenta`;"], ["let informe = Cuenta sin dueño: cuenta;", /entre comillas/, undefined],
    ["for (let d = 1, d <= 30, d++) {\n}", /punto y coma/, "for (let d = 1; d <= 30; d++) {"], ["for let d = 1; d <= 30; d++ {\n}", /entre paréntesis/, "for (let d = 1; d <= 30; d++) {"], ["let x = 1;\nif x > 3 {\n}", /condición del `if`/, "if (x > 3) {"], ["let f = (d) => d;\nif (f(1) = true) {\n}", /tres iguales/, "if (f(1) === true) {"],
  ])("escritura de bucles y textos: %s", (codigo, dice, asi) => { const r = diagnostico({ codigo, error: error(codigo), pide: [] }); expect(r?.dice).toMatch(dice); expect(r?.asi).toBe(asi); });
  it("compara textos casi iguales y ve bucles que no acaban", () => {
    expect(diferencia("Cuenta sin dueno: hunter", "Cuenta sin dueño: hunter")).toMatch(/`dueno` tiene que ser `dueño`/); expect(diferencia("Cuenta sin dueño:hunter", "Cuenta sin dueño: hunter")).toMatch(/Falta un espacio después de `dueño:`/); expect(diferencia("cuenta sin dueño", "Cuenta sin dueño")).toMatch(/`cuenta` tiene que ser `Cuenta`/); expect(diferencia("ALERTA", "normal")).toBeNull();
    const c = "let dia = 1;\nwhile (dia <= 30) {\n  n++;\n}"; expect(diagnostico({ codigo: c, error: { mensaje: "Tiempo agotado (1,5 s)" } })?.dice).toMatch(/nadie cambia `dia`/); expect(diagnostico({ codigo: c.replace("n++", "dia++"), error: { mensaje: "Tiempo agotado (1,5 s)" } })).toBeNull();
    const f = (codigo: string, x: string) => diagnostico({ codigo, error: { mensaje: `ReferenceError: ${x} is not defined`, linea: 1 }, existen: ["huboConexion"], funciones: ["huboConexion"] }); expect(f("for (dia = 1; dia <= 30; dia++) {\n}", "dia")?.asi).toBe("for (let dia = 1; dia <= 30; dia++) {"); expect(f("if (huboconexion(1)) {\n}", "huboconexion")?.asi).toBe("if (huboConexion(1)) {");
    expect(diagnostico({ codigo: "if (huboConexion) {\n}", error: null, funciones: ["huboConexion"] })?.dice).toMatch(/es una función/);
  });
  it("con las 30 soluciones no dice nada", async () => {
    for (const m of MISSIONS) {
      const codigo = m.hints[m.hints.length - 1], r = await grabarAqui({ codigo, globals: { ...m.cases[0].globals() }, async: true }); expect(r.error, m.id).toBeFalsy();
      const valores = Object.fromEntries(m.capture.map((c) => [c, 1])); const d = diagnostico({ codigo, error: null, pide: m.capture, valores, dado: m.starter }); expect(d, `${m.id}: ${d?.dice}`).toBeNull();
    }
  });
});
