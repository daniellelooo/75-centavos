// La narración de la cámara lenta: lo que se lee debajo del programa en cada paso.
import { describe, expect, it } from "vitest";
import { MISSIONS } from "../src/game/missions";
import { trainingBefore } from "../src/game/training";
import { LLAMADAS } from "../src/maqueta/game/llamadas";
import { relato } from "../src/maqueta/ui/relato";
import { grabarAqui } from "../src/shared/pasos-motor";

const limpio = (s: string) => s.replace(/<\/?code>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
async function cuenta(codigo: string, globals: Record<string, unknown> = {}) {
  const g = await grabarAqui({ codigo, globals, async: /\bawait\b/.test(codigo) }), ls = codigo.split("\n");
  return { g, frases: g.momentos.map((m, i) => limpio(relato(g, i, ls[m.linea - 1] ?? ""))) };
}

describe("relato", () => {
  it("dice qué se decide con los valores puestos y cuándo se sale del bucle", async () => {
    const { frases } = await cuenta("let n = 0;\nfor (let i = 0; i < 2; i++) {\n  n += i;\n}\nconsole.log(n);");
    expect(frases).toEqual(["n guarda 0.", "i guarda 0. 0 < 2 es true: entra en el bucle.", "Hecho. Ninguna variable cambia.", "i pasa de 0 a 1. 1 < 2 es true: otra vuelta.", "n pasa de 0 a 1, que es 0 + 1.", "i pasa de 1 a 2. 2 < 2 es false: sale del bucle.", "Imprime 1."]);
  });
  it("cuenta también lo que cambia en los datos de la máquina", async () => {
    const { g, frases } = await cuenta("ahorros = ahorros + 20;\nconsole.log(ahorros);", { ahorros: 12 });
    expect(g.inicio).toEqual([{ nombre: "ahorros", valor: "12", ambito: "máquina" }]);
    expect(frases[0]).toBe("ahorros pasa de 12 a 32, que es 12 + 20.");
  });
  it("explica lo que recuerda una función y a qué apunta this", async () => {
    const a = await cuenta("function c() {\n  let n = 0;\n  return function () {\n    n++;\n    return n;\n  };\n}\nconst f = c();\nf();\nf();");
    expect(a.frases).toContain("Entra en la función. Recuerda n = 1 de la vez que se creó.");
    const b = await cuenta("class R {\n  constructor() {\n    this.s = [];\n  }\n  mete(x) {\n    this.s.push(x);\n  }\n}\nconst r = new R();\nr.mete(1);");
    expect(b.frases).toContain("Entra en R.mete() con x = 1. Aquí this es r.");
  });
  it("avisa cuando dos variables son la misma lista", async () => {
    const { frases } = await cuenta("let a = [1];\nlet b = a;\nb.push(2);");
    expect(frases[2]).toBe("a y b apuntan a lo mismo, así que cambian a la vez: [1, 2].");
  });
  it("todas las misiones y prácticas se pueden contar de principio a fin", async () => {
    for (const m of MISSIONS.flatMap((m) => [...(trainingBefore(m.id)?.exercises ?? []), m])) {
      const base = m.hints[m.hints.length - 1], globals = () => m.cases[0]?.globals() ?? {}, uno = await cuenta(base, globals());
      const llama = uno.g.momentos.some((q) => q.nota?.tipo === "entra" || q.nota?.tipo === "devuelve");
      const fin = !llama && LLAMADAS[m.id] ? await cuenta(`${base}\n${LLAMADAS[m.id]}`, globals()) : uno;
      expect(fin.g.error, m.id).toBeUndefined(); expect(fin.frases.length, m.id).toBeGreaterThan(0);
      for (const f of fin.frases) { expect(f.trim(), m.id).not.toBe(""); expect(f.length, `${m.id}: ${f}`).toBeLessThan(260); }
      // si solo se define algo, sin llamadas de muestra no habría nada que ver
      if (/^(async )?(function|class)\b/.test(base)) expect(fin.g.momentos.some((q) => q.nota?.tipo === "entra"), m.id).toBe(true);
    }
  });
});
