// Cámara lenta: el programa grabado tiene que hacer exactamente lo mismo que el que corrige la terminal.
import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { runSandboxed, runSandboxedAsync } from "../src/game/sandbox";
import { runDom } from "../src/game/sandbox-dom";
import { corto, grabarAqui, instrumentar } from "../src/shared/pasos-motor";
import { loadContent } from "../src/stories/registry";

const ultima = (h: string[]) => h[h.length - 1];
const hasta = (m: { momentos: { cajones: { nombre: string; valor: string }[] }[] }, n: string) => m.momentos.map((x) => x.cajones.find((c) => c.nombre === n)?.valor);

describe("75 Centavos: las soluciones imprimen lo mismo a cámara lenta", () => {
  for (const m of MISSIONS) it(m.id, async () => {
    const code = ultima(m.hints);
    for (const c of m.cases) {
      const e = { code, globals: c.globals(), capture: [] }, real = m.async ? await runSandboxedAsync(e) : runSandboxed(e);
      const g = await grabarAqui({ codigo: code, globals: c.globals(), async: m.async });
      expect(g.error).toBeUndefined(); expect(g.cortada).toBeUndefined(); expect(g.salida).toEqual(real.logs); expect(g.momentos.length).toBeGreaterThan(0);
      const n = code.split("\n").length; for (const x of g.momentos) { expect(x.linea).toBeGreaterThan(0); expect(x.linea).toBeLessThanOrEqual(n); expect(x.salida).toBeLessThanOrEqual(g.salida.length); }
      expect(g.momentos[g.momentos.length - 1].salida).toBe(g.salida.length);
    }
  });
});

describe("Diez días: las páginas quedan igual a cámara lenta", async () => {
  const { missions } = await loadContent["diez-dias"]();
  for (const m of missions) it(m.id, async () => {
    const code = ultima(m.hints);
    for (const c of m.cases) {
      const html = String(c.globals().__html), real = runDom({ code, html, probe: m.probe }), g = await grabarAqui({ codigo: code, html, accion: m.probe });
      expect(g.error).toBeUndefined(); expect(g.salida).toEqual(real.logs); expect(g.momentos.length).toBeGreaterThan(0);
    }
  });
});

describe("lo que se ve", () => {
  it("un bucle deja ver cada vuelta y la condición que lo termina", async () => {
    const g = await grabarAqui({ codigo: "let t = 0;\nfor (let i = 1; i <= 3; i++) {\n  t += i;\n}\nconsole.log(t);" });
    expect(hasta(g, "t").filter((v, i, a) => v !== a[i - 1])).toEqual(["0", "1", "3", "6"]);
    expect(g.momentos.filter((m) => m.nota).map((m) => m.nota!.tipo)).toEqual(["si", "si", "si", "no"]);
    expect(g.momentos[0].cajones[0]).toEqual({ nombre: "t", valor: "0", ambito: "programa", nuevo: true });
    expect(g.momentos.at(-1)!.salida).toBe(1);
  });
  it("una función: entra con sus datos, devuelve y sus cajones desaparecen", async () => {
    const g = await grabarAqui({ codigo: "function doble(n) {\n  let r = n * 2;\n  return r;\n}\nlet x = doble(4);" });
    const notas = g.momentos.map((m) => [m.linea, m.nota?.tipo, m.nota?.texto]);
    expect(notas).toEqual([[1, undefined, undefined], [1, "entra", "doble()"], [2, undefined, undefined], [3, "devuelve", "8"], [5, undefined, undefined]]);
    expect(g.momentos[3].cajones.map((c) => c.nombre)).toEqual(["doble", "n", "r"]);
    expect(g.momentos[4].cajones.map((c) => `${c.nombre}=${c.valor}`)).toEqual(["doble=función", "x=8"]);
  });
  it("una flecha en filter se ve dato a dato", async () => {
    const g = await grabarAqui({ codigo: "const a = [1, 8, 3].filter((n) => n < 5);" });
    expect(g.momentos.slice(0, 3).map((m) => [m.cajones.find((c) => c.nombre === "n")?.valor, m.nota?.texto])).toEqual([["1", "true"], ["8", "false"], ["3", "true"]]);
    expect(g.momentos[3].cajones).toEqual([{ nombre: "a", valor: "[1, 3]", ambito: "programa", nuevo: true }]);
  });
  it("this se ve dentro de los métodos, también con super", async () => {
    const g = await grabarAqui({ codigo: "class A {\n  constructor(n) { this.n = n; }\n}\nclass B extends A {\n  constructor(n) { super(n); this.m = 2; }\n}\nconst b = new B(1);" });
    expect(hasta(g, "this").filter(Boolean)).toContain("B { n: 1, m: 2 }"); expect(hasta(g, "b").at(-1)).toBe("B { n: 1, m: 2 }"); expect(g.error).toBeUndefined();
  });
  it("lo que llega tarde se ve tarde", async () => {
    const g = await grabarAqui({ codigo: "setTimeout(() => console.log(\"b\"), 20);\nconsole.log(\"a\");\nawait new Promise((r) => setTimeout(r, 40));\nconsole.log(\"c\");", async: true });
    expect(g.salida).toEqual(["a", "b", "c"]); expect(g.momentos.map((m) => m.linea)).toEqual([1, 2, 3, 3, 1, 3, 4]); expect(g.momentos.some((m) => m.nota?.tipo === "espera")).toBe(true);
  });
  it("un bucle sin fin se corta y se puede ver", async () => {
    for (const codigo of ["let i = 0;\nwhile (true) {\n  i++;\n}", "while (true);", "for (;;) {}", "let i = 0;\ntry { while (true) i++; } catch (e) { i = 0; }"]) {
      const g = await grabarAqui({ codigo, maximo: 50 }); expect(g.cortada).toBe(true); expect(g.momentos.length).toBe(50);
    }
  });
  it("un error dice su línea y conserva lo anterior", async () => {
    const g = await grabarAqui({ codigo: "let a = 1;\nconsole.log(a);\nconsole.log(b);" });
    expect(g.lineaError).toBe(3); expect(g.salida).toEqual(["1"]); expect(g.momentos.map((m) => m.linea)).toEqual([1, 2]); expect(g.error).toBeTruthy();
    expect((await grabarAqui({ codigo: "let a = ;" })).error).toBeTruthy();
  });
  it("el código previo no se enseña, pero sus variables sí, y las líneas no se corren", async () => {
    const g = await grabarAqui({ codigo: "let b = a + 1;\nfalta();", previo: "let a = 4;\nconst f = (x) => x;" });
    expect(g.momentos.map((m) => m.linea)).toEqual([1]); expect(hasta(g, "a")).toEqual(["4"]); expect(g.lineaError).toBe(2);
  });
  it("los datos prestados se ven si el programa los usa", async () => {
    const g = await grabarAqui({ codigo: "let n = horas.length;", globals: { horas: [3, 14], otra: 1, f: () => 1 } });
    expect(g.momentos[0].cajones.map((c) => [c.nombre, c.ambito])).toEqual([["horas", "máquina"], ["n", "programa"]]);
  });
  it("en una página, los oyentes que despierta una persona también se graban", async () => {
    const g = await grabarAqui({ codigo: "let b = document.querySelector(\"#b\");\nb.addEventListener(\"click\", () => {\n  b.textContent = \"ya\";\n});", html: "<button id=\"b\">no</button>", accion: "__click(\"#b\")" });
    expect(g.momentos.map((m) => m.linea)).toEqual([1, 2, 2, 3]); expect(hasta(g, "b")[0]).toBe("<button id=\"b\">");
  });
  it("sin llaves, con switch, etiquetas, generadores y desestructuración", async () => {
    const codigo = "const { a, ...z } = { a: 1, b: 2 };\nfor (const [k, v] of Object.entries(z)) if (v > 1) console.log(k); else console.log(v)\nlet s = 0\ndo s++\nwhile (s < 2)\nswitch (s) { case 2: s = 9; break; default: s = 0 }\nfuera: for (const x of [1, 2]) { for (const y of [1]) { continue fuera } }\nfunction* g() { yield 1; yield 2 }\nconsole.log([...g()].length, a, s)\nconst o = { get q() { return 5 }, m() { return this.q } }\nconsole.log(o.m())";
    const g = await grabarAqui({ codigo }); expect(g.error).toBeUndefined(); expect(g.salida).toEqual(runSandboxed({ code: codigo, globals: {}, capture: [] }).logs); expect(g.salida).toEqual(["b", "2 1 9", "5"]);
  });
  it("no añade líneas", () => { const c = "let a = 1;\nif (a) a = 2;\n\nfunction f() { return a; }"; expect(instrumentar(c).split("\n").length).toBe(4); });
  it("los valores largos se acortan sin perder el final", () => {
    expect(corto("hola")).toBe("\"hola\""); expect(corto([1, 2, 3])).toBe("[1, 2, 3]"); expect(corto(Array.from({ length: 40 }, (_, i) => i))).toMatch(/^\[0, 1, .*… 39\]$/);
    expect(corto({ cuenta: "hunter", hora: 3 })).toBe("{ cuenta: \"hunter\", hora: 3 }"); expect(corto(Promise.resolve(1))).toBe("promesa"); expect(corto("x".repeat(90)).length).toBeLessThan(50);
  });
});
