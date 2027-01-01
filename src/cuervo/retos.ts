// Ejercicios que no están en las doce misiones: predecir, arreglar, volver a usar lo ya escrito y el mensaje falso.
import type { RunOutput } from "../game/sandbox";
import { ALFABETO, vig } from "../stories/codigo-cuervo/content";
import type { Quien } from "./gente";

export interface Reto { id: string; de: Quien; titulo: string; texto: string; codigo: string; globals: () => Record<string, unknown>; probe?: string; capture?: string[]; prueba(o: RunOutput): { bien: boolean; texto: string }; pistas: string[]; hecho?: string[]; idea?: { titulo: string; cuerpo: string; ejemplo: string } }
export interface Predice { id: string; de: Quien; codigo: string; q: string; op: string[]; bien: number; si: string; no: string }
const mover = (l: string, s: number) => ALFABETO[(ALFABETO.indexOf(l) + s) % 26], saltos = (c: string) => [...c].map((x) => ALFABETO.indexOf(x)), nada = () => ({ bien: true, texto: "" });
export const FALSOS = ["EL CONVOY PASARA POR LA ROCA NEGRA AL AMANECER"] as const;
export const RETOS: Record<string, Reto> = {
  orden: {
    id: "orden", de: "hale", titulo: "Las tiras de Hale", texto: "El comandante ordenó las tiras él mismo y le salieron de la más corta a la más larga. Las quiere al revés: **de más a menos**. Cambia lo mínimo.",
    codigo: "let tiras = [4, 10, 2, 7];\ntiras.sort((a, b) => a - b);\nconsole.log(tiras);\n", globals: () => ({}), capture: ["tiras"],
    prueba: (o) => { const t = JSON.stringify(o.values.tiras); return t === "[10,7,4,2]" ? { bien: true, texto: "De más a menos. Bastaba con darle la vuelta a la resta." } : t === "[2,4,7,10]" ? { bien: false, texto: "Siguen de menos a más. En la resta a - b gana el pequeño. ¿Y si restas al revés?" } : { bien: false, texto: `Ahora salen así: ${t ?? "nada"}. Tienen que quedar 10, 7, 4, 2.` }; },
    pistas: ["Solo hay que tocar la resta de la segunda línea.", "let tiras = [4, 10, 2, 7];\ntiras.sort((a, b) => b - a);\nconsole.log(tiras);"],
  },
  maiz: {
    id: "maiz", de: "abney", titulo: "El maíz de la señora Abney", texto: "Esta función busca en qué caja está el maíz. Está en la 2, pero siempre contesta `-1`, que significa «no hay». Se rinde **en la primera caja**. Arréglala.",
    codigo: 'function buscar(cajas) {\n  for (let i = 0; i < cajas.length; i++) {\n    if (cajas[i] === "MAIZ") {\n      return i;\n    } else {\n      return -1;\n    }\n  }\n}\nconsole.log(buscar(["CLAVOS", "TRAPOS", "MAIZ"]));\n',
    globals: () => ({}), probe: 'typeof buscar !== "function" ? "__nofn" : [buscar(["CLAVOS", "TRAPOS", "MAIZ"]), buscar(["CLAVOS", "TRAPOS"]), buscar(["MAIZ"])]',
    prueba: (o) => { const p = o.values.__probe; if (p === "__nofn" || !Array.isArray(p)) return { bien: false, texto: "No encuentro la función buscar. Déjale su nombre." }; if (p[0] === -1) return { bien: false, texto: "Sigue rindiéndose en CLAVOS. Un return termina la función ahí mismo: el de -1 tiene que esperar a que se acaben las cajas." }; if (p[0] !== 2 || p[2] !== 0) return { bien: false, texto: `Con el maíz en la caja 2 contesta ${String(p[0])}.` }; if (p[1] !== -1) return { bien: false, texto: "Ya encuentra el maíz. Pero si no hay, tiene que contestar -1, después del bucle." }; return { bien: true, texto: "Caja 2. Ahora mira todas antes de rendirse." }; },
    pistas: ["El return -1 está dentro del bucle. Solo se puede decir «no hay» después de mirar la última caja.", 'function buscar(cajas) {\n  for (let i = 0; i < cajas.length; i++) {\n    if (cajas[i] === "MAIZ") {\n      return i;\n    }\n  }\n  return -1;\n}\nconsole.log(buscar(["CLAVOS", "TRAPOS", "MAIZ"]));'],
  },
  falso: {
    id: "falso", de: "iris", titulo: "Escribir como el Cuervo", texto: "Esta es **tu función de descifrar**. Ahora hace falta la contraria: `cifrar(texto, clave)`, que mueva cada letra **hacia adelante** lo que diga la clave. Cambia lo necesario y muestra `cifrar(mensaje, clave)`.",
    codigo: "", globals: () => ({ saltos, moverLetra: mover, ALFABETO, mensaje: FALSOS[0], clave: "PINZON" }), probe: 'typeof cifrar !== "function" ? "__nofn" : [cifrar("HOLA", "LUZ"), cifrar(mensaje, clave)]', hecho: ["saltos(clave)", "moverLetra(letra, salto)", "mensaje", "clave"],
    idea: { titulo: "Al derecho y al revés", cuerpo: "Para leer, cada letra retrocedía: `moverLetra(letra, 26 - s)`. Para escribir, avanza: `moverLetra(letra, s)`. Lo demás se queda igual: la clave se repite y los espacios no la gastan.", ejemplo: 'console.log(moverLetra("H", 11)); // S\nconsole.log(moverLetra("S", 26 - 11)); // H' },
    prueba: (o) => {
      const p = o.values.__probe; if (p === "__nofn" || !Array.isArray(p)) return { bien: false, texto: "No encuentro la función cifrar. Tiene que llamarse así: function cifrar(texto, clave) { ... }" }; const w = vig("HOLA", "LUZ", 1), w2 = vig(FALSOS[0], "PINZON", 1);
      if (p[0] === undefined) return { bien: false, texto: "cifrar no devuelve nada. Le falta el return del final." }; if (p[0] === vig("HOLA", "LUZ", -1)) return { bien: false, texto: "Todavía retrocede: está descifrando. Para escribir, la letra avanza s puestos, sin el 26 delante." };
      if (p[0] !== w || p[1] !== w2) return { bien: false, texto: `cifrar("HOLA", "LUZ") devolvió ${JSON.stringify(p[0])} y debería devolver "${w}".` }; if (!o.logs.some((l) => l.includes(w2))) return { bien: false, texto: "La función cifra bien. Falta mostrar cifrar(mensaje, clave) con console.log: eso es lo que se va a enviar." }; return { bien: true, texto: "Nadie lo distinguiría de un mensaje del Cuervo. Ni el Cuervo." };
    },
    pistas: ["Busca el lugar donde se mueve la letra: moverLetra(texto[i], 26 - s). El 26 - es lo que la hace retroceder.", "resultado += moverLetra(texto[i], s);", 'function cifrar(texto, clave) {\n  let lista = saltos(clave);\n  let resultado = "";\n  let j = 0;\n  for (let i = 0; i < texto.length; i++) {\n    if (texto[i] === " ") {\n      resultado += " ";\n    } else {\n      let s = lista[j % lista.length];\n      resultado += moverLetra(texto[i], s);\n      j++;\n    }\n  }\n  return resultado;\n}\nconsole.log(cifrar(mensaje, clave));'],
  },
  /** Vuelve a usar funciones del jugador con otros datos. */
  releer: { id: "releer", de: "iris", titulo: "", texto: "", codigo: "", globals: () => ({ ALFABETO, mensaje: "", salto: 0 }), probe: "Array.from({ length: 26 }, (_, s) => descifrar(__otro, s))", prueba: nada, pistas: [] },
  probar: { id: "probar", de: "iris", titulo: "", texto: "", codigo: "", globals: () => ({ ALFABETO, descifrarClave: (t: string, c: string) => vig(t, c, -1), claves: [], mensaje: "" }), probe: "[romper(__otro, __claves), romper(__otro, [...__claves, __nueva])]", prueba: nada, pistas: [] },
  suelto: { id: "suelto", de: "iris", titulo: "", texto: "", codigo: "", globals: () => ({}), prueba: nada, pistas: [] },
};
export const PREDICE: Record<string, Predice> = {
  donde: { id: "donde", de: "tilly", codigo: 'let nota = "TE SIN AZUCAR";\nconsole.log(nota.indexOf("SIN"));', q: "¿Qué va a contestar la máquina?", op: ["3", "4", "true"], bien: 0, si: "La T es la 0, la E la 1, el espacio la 2. SIN empieza en la 3.", no: "Se cuenta desde 0, y los espacios también ocupan lugar: T 0, E 1, espacio 2. SIN empieza en la 3." },
  cuenta: { id: "cuenta", de: "penrose", codigo: 'let cuenta = {};\ncuenta["E"] = (cuenta["E"] || 0) + 1;\ncuenta["E"] = (cuenta["E"] || 0) + 1;\nconsole.log(cuenta["E"]);', q: "¿Cuánto vale al final?", op: ["1", "2", "NaN"], bien: 1, si: "La primera vez no había nada y empezó en 0. La segunda ya había un 1.", no: "La primera línea la deja en 1, porque si no hay nada usa el 0. La segunda le suma otro: 2." },
  vuelta: { id: "vuelta", de: "penrose", codigo: 'let clave = "LUZ";\nconsole.log(clave[4 % 3]);', q: "La clave tiene tres letras. ¿Cuál le toca al número 4?", op: ["L", "U", "Z"], bien: 1, si: "4 entre 3 deja 1, y la posición 1 es la U. La clave da vueltas sola.", no: "Lo que queda al dividir 4 entre 3 es 1. En la posición 1 está la U: la L es la 0." },
};
