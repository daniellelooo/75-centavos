// Código Cuervo: Inglaterra, invierno de 1941. Iris, ganadora de un concurso de
// crucigramas, descifra en Hawthorn Hall los mensajes de la red Cuervo con una
// máquina de cálculo que solo entiende JavaScript. Personajes y lugares ficticios.
// Acto 1: textos letra a letra y el César. Acto 2: frecuencias con objetos.
// Acto 3: claves de varias letras y fuerza bruta con una palabra conocida (cuna).
import type { StoryContent, StoryMission } from "../types";
import type { CheckResult, TestCase } from "../../game/types";
import type { RunOutput } from "../../game/sandbox";
import { printed, probeErr, same, show } from "../../game/acts/util";

// ---------- Referencias para generar datos y corregir ----------

export const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** César hacia delante: cada letra avanza `s` puestos; lo demás se copia. */
export const cesar = (t: string, s: number) =>
  [...t].map((c) => {
    const p = ALFABETO.indexOf(c);
    return p < 0 ? c : ALFABETO[(((p + s) % 26) + 26) % 26];
  }).join("");

export const descesar = (t: string, s: number) => cesar(t, -s);

/** Clave de varias letras. `dir` 1 cifra, -1 descifra. Con `gastaEspacios`, la clave avanza también en los espacios (error típico). */
export const vig = (t: string, clave: string, dir: 1 | -1, gastaEspacios = false) => {
  let j = 0;
  let out = "";
  for (const c of t) {
    const p = ALFABETO.indexOf(c);
    if (p < 0) {
      out += c;
      if (gastaEspacios) j++;
      continue;
    }
    const k = ALFABETO.indexOf(clave[j % clave.length]);
    out += ALFABETO[(((p + dir * k) % 26) + 26) % 26];
    j++;
  }
  return out;
};

export const contarLetras = (t: string) => {
  const c: Record<string, number> = {};
  for (const ch of t) if (ch !== " ") c[ch] = (c[ch] || 0) + 1;
  return c;
};

const masAlta = (c: Record<string, number>) => Object.keys(c).reduce((a, b) => (c[b] > c[a] ? b : a));

// ---------- Ayudas de corrección ----------

const ok = (feedback: string): CheckResult => ({ pass: true, feedback });
const no = (feedback: string): CheckResult => ({ pass: false, feedback });

/** Recorre los casos: el primero que falle devuelve su mensaje. */
const porCaso = (
  outs: RunOutput[],
  cases: TestCase[],
  one: (o: RunOutput, g: Record<string, unknown>, i: number) => string | null,
  win: string,
): CheckResult => {
  for (let i = 0; i < outs.length; i++) {
    const o = outs[i];
    if (o.error) return no(`Error: ${o.error.message}`);
    const msg = one(o, cases[i].globals(), i);
    if (msg) return no(msg);
  }
  return ok(win);
};

/** Mensajes comunes cuando el probe llama a una función del jugador. */
const sinFuncion = (o: RunOutput, nombre: string, firma: string): string | null => {
  const p = o.values.__probe;
  if (p === "__nofn") return `No encuentro la función ${nombre}. Escríbela así: function ${nombre}(${firma}) { ... }`;
  const err = probeErr(o);
  if (err) return `Al llamar a ${nombre} hubo un error: ${err}`;
  if (Array.isArray(p) && p.every((x) => x === undefined))
    return `${nombre} no devuelve nada. Usa return para entregar el resultado; console.log solo lo enseña en pantalla.`;
  return null;
};

const START = "// Escribe tu código debajo de esta línea\n";

// ---------- Datos de los casos ----------

const C1 = [cesar("LA CHICA DEL CRUCIGRAMA YA ESTA EN LA CASA", 6), cesar("NIEBLA EN EL CANAL DEL NORTE", 6)];

const C2 = [
  "mar en calma, el convoy sale al alba",
  "niebla cerrada en el canal, ningun barco a la vista",
];

const C4 = [
  { plano: "EL CONVOY SALE DESPUES DEL PUDIN", salto: 5 },
  { plano: "LA NIEBLA CUBRE EL CANAL", salto: 12 },
];

const C5 = [cesar("EL COMANDANTE DUERME EN EL DESPACHO DEL ESTE", 7), cesar("TRES BARCOS SALEN DE NOCHE", 19)];

const C6 = [
  cesar("EL COMANDANTE DUERME EN EL DESPACHO DEL ESTE", 7),
  cesar("EL PUENTE DE MANDO ENVIA ESTE PARTE SIEMPRE", 12),
];

const C7: Record<string, number>[] = [
  { R: 5, E: 2, G: 6, B: 4, Q: 9, N: 3, V: 1, F: 7 },
  { M: 8, Y: 11, W: 3, Q: 5, Z: 1, I: 6 },
];

const C8 = ["JUEVES EL CRUZA CARLOTA REINA EL", "JUEVES EL CRUZA RITA SANTA EL"];

const C9 = ["TETERA", "LIMON"];

const C10 = [
  { plano: "CUARENTA BARCOS SALEN EL DOMINGO", clave: "GARZA" },
  { plano: "CAMBIO DE RUTA AL AMANECER", clave: "MIRLO" },
];
const C10_FIJO = { plano: "TE CON LIMON", clave: "LUZ" };

const C11 = [
  { plano: "EL TIEMPO EMPEORA NIEBLA VUELVAN A CASA", salto: 9, cuna: "TIEMPO" },
  { plano: "EL TIEMPO EMPEORA AL ANOCHECER", salto: 25, cuna: "TIEMPO" },
];

const C12 = [
  {
    plano: "EL CONVOY SALE EL DOMINGO LA CHICA NO SOSPECHA",
    clave: "CORMORAN",
    claves: ["ALCAUDON", "GARZA", "VENCEJO", "CORMORAN", "ABUBILLA", "TORDO"],
  },
  {
    plano: "LOS BARCOS ESPERAN AL CONVOY JUNTO A LAS ISLAS GEMELAS",
    clave: "VENCEJO",
    claves: ["GARZA", "ABUBILLA", "VENCEJO", "TORDO"],
  },
];
const C12_NINGUNA = ["PALOMA", "GORRION"];

// Funciones que la máquina presta ya hechas (las de misiones anteriores).
const moverLetraHecha = (letra: string, salto: number) => ALFABETO[(ALFABETO.indexOf(letra) + salto) % 26];
const saltosHecha = (clave: string) => [...clave].map((c) => ALFABETO.indexOf(c));
const contarHecha = (texto: string) => contarLetras(texto);
const descifrarHecha = (texto: string, salto: number) => descesar(texto, salto);
const descifrarClaveHecha = (texto: string, clave: string) => vig(texto, clave, -1);

// ---------- Misiones ----------

const MISSIONS: StoryMission[] = [
  // ===================== ACTO 1: LETRAS =====================
  {
    id: "cc1",
    act: 1,
    giver: "hale",
    title: "Contar letras",
    concept: "length y texto[i]",
    briefing: [
      { who: "hale", text: "Este ha llegado esta noche, a las once y siete. Antes de nada, necesito saber cuántas letras tiene. Los espacios no cuentan.", mood: "serio" },
      { who: "iris", text: "¿Y la máquina sabe contar letras?", mood: "sorpresa" },
      { who: "penrose", text: "Sabe hacer lo que usted le diga, en el orden en que se lo diga. Es peor que un sobrino.", mood: "alegre" },
    ],
    lesson: {
      title: "Un texto es una fila de letras",
      body: "Un texto se recorre como un array. `texto.length` dice cuántos caracteres tiene, y los espacios también cuentan. `texto[i]` es el carácter de la posición `i`, empezando en 0. Con un `for` puedes mirarlos uno a uno y decidir qué hacer con cada uno.",
      example:
        'let pedido = "TE CON LECHE";\nconsole.log(pedido.length); // 12\nconsole.log(pedido[0]); // T\nlet es = 0;\nfor (let i = 0; i < pedido.length; i++) {\n  if (pedido[i] === "E") {\n    es++;\n  }\n}\nconsole.log(es); // 3',
    },
    task: "`mensaje` ya está cargado: un texto en mayúsculas con palabras separadas por espacios. Cuenta en la variable `letras` cuántos caracteres de `mensaje` no son un espacio (`\" \"`). Muestra `letras` con `console.log`.",
    starter: "let letras = 0;\n// recorre mensaje aquí\n\nconsole.log(letras);\n",
    borrowed: ["mensaje"],
    cases: [
      { label: "el mensaje de las once", globals: () => ({ mensaje: C1[0] }) },
      { label: "el mensaje de medianoche", globals: () => ({ mensaje: C1[1] }) },
    ],
    capture: ["letras"],
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const m = g.mensaje as string;
        const want = m.replaceAll(" ", "").length;
        const v = o.values.letras;
        if (v === undefined) return "Falta la variable letras.";
        if (v === m.length) return `Contaste también los espacios: te salen ${v} y son ${want} letras. Suma solo cuando mensaje[i] !== " ".`;
        if (i === 1 && v === C1[0].replaceAll(" ", "").length) return "Con otro mensaje tu cuenta no cambió: escribiste el número a mano.";
        if (v !== want) return `Con ${cases[i].label} contaste ${show(v)} y son ${want} letras.`;
        if (!printed(o, String(want))) return "La cuenta está bien. Falta mostrarla con console.log(letras).";
        return null;
      }, "Treinta y cuatro letras. Hale lo apunta en su libreta como si fuera una orden."),
    hints: [
      "Recorre mensaje con un for, de 0 hasta mensaje.length. En cada vuelta, mensaje[i] es un carácter.",
      'Suma solo si no es un espacio: if (mensaje[i] !== " ") { letras++; }',
      'let letras = 0;\nfor (let i = 0; i < mensaje.length; i++) {\n  if (mensaje[i] !== " ") {\n    letras++;\n  }\n}\nconsole.log(letras);',
    ],
    debrief: [
      { who: "hale", text: "Treinta y cuatro. Un buen operador manda ochenta por minuto: estuvo en el aire veinticinco segundos.", mood: "serio" },
      { who: "iris", text: "Por eso no lo encuentran." },
      { who: "hale", text: "Por eso no lo encontramos. ¿Y qué dice?", mood: "serio" },
      { who: "penrose", text: "Eso todavía no lo sabemos. Guárdelo, Iris. Un día se lo leeremos." },
    ],
  },
  {
    id: "cc2",
    act: 1,
    giver: "penrose",
    title: "La palabra conocida",
    concept: "toUpperCase e indexOf",
    briefing: [
      { who: "penrose", text: "Este llegó sin cifrar: alguien se saltó un paso. Tilly lo copió en minúsculas porque iba comiendo." },
      { who: "penrose", text: "Para la máquina, la a y la A son letras distintas, y no hay manera de convencerla de lo contrario." },
      { who: "penrose", text: "Páselo a mayúsculas y dígame si dice CONVOY y en qué sitio.", mood: "alegre" },
    ],
    lesson: {
      title: "Mayúsculas y buscar dentro de un texto",
      body: "`texto.toUpperCase()` devuelve el mismo texto en mayúsculas; el original no cambia. `texto.includes(\"GATO\")` responde `true` o `false`: ¿aparece GATO dentro? `texto.indexOf(\"GATO\")` dice en qué posición empieza, contando desde 0, y da `-1` si no está. Ojo: para la máquina, \"gato\" y \"GATO\" son palabras distintas.",
      example:
        'let nota = "mas te con limon";\nlet grande = nota.toUpperCase();\nconsole.log(grande); // MAS TE CON LIMON\nconsole.log(grande.includes("LIMON")); // true\nconsole.log(grande.indexOf("TE")); // 4\nconsole.log(nota.indexOf("TE")); // -1',
    },
    task: "`mensaje` ya está cargado, en minúsculas. Crea `limpio` con `mensaje` en mayúsculas. Crea `hayConvoy` (`true` o `false`: ¿aparece \"CONVOY\" en `limpio`?) y `posicion` (dónde empieza \"CONVOY\" en `limpio`, o `-1` si no está). Muestra `posicion`.",
    starter: START,
    borrowed: ["mensaje"],
    cases: [
      { label: "el parte de la mañana", globals: () => ({ mensaje: C2[0] }) },
      { label: "el parte de la tarde", globals: () => ({ mensaje: C2[1] }) },
    ],
    capture: ["limpio", "hayConvoy", "posicion"],
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const m = g.mensaje as string;
        const up = m.toUpperCase();
        const { limpio, hayConvoy, posicion } = o.values;
        if (limpio === undefined) return "Falta la variable limpio.";
        if (limpio === m) return "limpio sigue en minúsculas. Créalo con mensaje.toUpperCase().";
        if (limpio !== up) return `limpio debería ser el mensaje en mayúsculas, "${up}", y es ${show(limpio)}.`;
        if (hayConvoy === undefined) return "Falta la variable hayConvoy.";
        if (hayConvoy !== up.includes("CONVOY"))
          return `Con ${cases[i].label}, hayConvoy vale ${show(hayConvoy)} y debería ser ${up.includes("CONVOY")}. Usa limpio.includes("CONVOY").`;
        if (posicion === undefined) return "Falta la variable posicion.";
        const want = up.indexOf("CONVOY");
        if (posicion === -1 && want !== -1) return "posicion vale -1: ¿buscaste en mensaje, que está en minúsculas? Busca en limpio.";
        if (posicion !== want) return `Con ${cases[i].label}, posicion vale ${show(posicion)} y CONVOY empieza en ${want}.`;
        if (!printed(o, String(want))) return "Todo bien. Falta mostrar posicion con console.log.";
        return null;
      }, "Ahí está: CONVOY. La palabra que el Cuervo no puede evitar escribir."),
    hints: [
      "Primero limpio = mensaje.toUpperCase(). Después busca siempre dentro de limpio, no de mensaje.",
      'limpio.includes("CONVOY") da true o false; limpio.indexOf("CONVOY") da la posición, o -1.',
      'let limpio = mensaje.toUpperCase();\nlet hayConvoy = limpio.includes("CONVOY");\nlet posicion = limpio.indexOf("CONVOY");\nconsole.log(posicion);',
    ],
    debrief: [
      { who: "penrose", text: "El convoy sale al alba. Bonita frase, si uno no va dentro.", mood: "serio" },
      { who: "iris", text: "¿Todos los mensajes dicen CONVOY?" },
      { who: "penrose", text: "Casi todos. A una palabra que uno sabe que va a estar la llamamos cuna. No se olvide de ella.", mood: "alegre" },
    ],
  },
  {
    id: "cc3",
    act: 1,
    giver: "penrose",
    title: "Mover una letra",
    concept: "indexOf y el resto %",
    briefing: [
      { who: "penrose", text: "Con la rueda, bien. Ahora imagine cuatrocientos mensajes por noche." },
      { who: "iris", text: "Se me caería la mano." },
      { who: "penrose", text: "Enséñele a la máquina a mover una letra. Una sola. Lo demás es repetir, y repetir se le da mejor que a nosotros.", mood: "alegre" },
      { who: "iris", text: "¿Y la Z? Si la corro tres puestos, se cae del alfabeto.", mood: "sorpresa" },
      { who: "penrose", text: "Vuelve a la A, como las horas del reloj. De eso se encarga el %." },
    ],
    lesson: {
      title: "El alfabeto como texto, y el resto %",
      body: "Usamos un alfabeto de 26 letras, de la A a la Z, sin Ñ y sin tildes: `ALFABETO = \"ABCDEFGHIJKLMNOPQRSTUVWXYZ\"`. `ALFABETO.indexOf(\"D\")` da 3, su posición, y `ALFABETO[3]` es \"D\". El operador `%` da el resto de una división: `27 % 26` es 1. Así, al pasar de la Z (posición 25) se vuelve a la A, como en un reloj.",
      example:
        'let hora = 22;\nconsole.log((hora + 5) % 24); // 3\nlet vocales = "AEIOU";\nconsole.log(vocales.indexOf("I")); // 2\nconsole.log(vocales[(4 + 1) % 5]); // A',
    },
    task: "`ALFABETO` ya está cargado (no lo vuelvas a declarar). Escribe la función `moverLetra(letra, salto)`, que devuelva con `return` la letra que queda `salto` puestos más adelante en el alfabeto, volviendo a la A después de la Z. Por ejemplo, `moverLetra(\"C\", 2)` es \"E\" y `moverLetra(\"Y\", 3)` es \"B\".",
    starter: START,
    borrowed: ["ALFABETO"],
    cases: [
      { label: "V con salto 7", globals: () => ({ ALFABETO, __letra: "V", __salto: 7 }) },
      { label: "K con salto 20", globals: () => ({ ALFABETO, __letra: "K", __salto: 20 }) },
    ],
    capture: [],
    probe: "typeof moverLetra !== 'function' ? '__nofn' : [moverLetra('C', 2), moverLetra('Y', 3), moverLetra(__letra, __salto)]",
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g) => {
        const fallo = sinFuncion(o, "moverLetra", "letra, salto");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const pruebas: [string, number][] = [["C", 2], ["Y", 3], [g.__letra as string, g.__salto as number]];
        for (let k = 0; k < pruebas.length; k++) {
          const [l, s] = pruebas[k];
          const want = moverLetraHecha(l, s);
          if (p[k] === want) continue;
          if (p[k] === undefined && ALFABETO.indexOf(l) + s > 25)
            return `moverLetra("${l}", ${s}) devolvió undefined: te saliste del alfabeto. Usa % 26 para volver a la A después de la Z.`;
          if (typeof p[k] === "number") return `moverLetra("${l}", ${s}) devolvió el número ${p[k]}. Devuelve la letra: ALFABETO[posicion].`;
          return `moverLetra("${l}", ${s}) devolvió ${show(p[k])} y debería devolver "${want}".`;
        }
        return null;
      }, "La Z ya no se cae del mundo: vuelve a la A, como debe ser."),
    hints: [
      "Busca la posición de la letra con ALFABETO.indexOf(letra), súmale salto y usa esa posición nueva en ALFABETO[...].",
      "La posición nueva es (ALFABETO.indexOf(letra) + salto) % 26. El % hace que 26 vuelva a ser 0, la A.",
      "function moverLetra(letra, salto) {\n  let posicion = ALFABETO.indexOf(letra);\n  let nueva = (posicion + salto) % 26;\n  return ALFABETO[nueva];\n}",
    ],
    debrief: [
      { who: "penrose", text: "Precioso. Una letra que sabe caminar.", mood: "alegre" },
      { who: "iris", text: "¿Y si camina hacia atrás?" },
      { who: "penrose", text: "Entonces, Iris, ya está leyendo." },
    ],
  },
  {
    id: "cc4",
    act: 1,
    giver: "hale",
    title: "Deshacer el César",
    concept: "Construir textos en una función",
    briefing: [
      { who: "hale", text: "Interceptado hace diez minutos. Es un César, y la escucha ya tiene el salto: cinco.", mood: "serio" },
      { who: "hale", text: "No quiero que me lea este mensaje. Quiero una función que lea este y el de mañana." },
      { who: "penrose", text: "Cada letra, hacia atrás. Los espacios se quedan quietos: no tienen adónde ir." },
    ],
    lesson: {
      title: "Construir un texto nuevo",
      body: "Para transformar un texto se empieza con uno vacío, `let nuevo = \"\"`, y en el bucle se le pega cada carácter con `nuevo += ...`. Para ir hacia atrás en el alfabeto se resta, pero restar puede dar negativo: `(posicion - salto + 26) % 26` lo arregla. Si `indexOf` da -1, el carácter no es una letra (un espacio, por ejemplo) y se pega tal cual.",
      example:
        'let palabra = "TE";\nlet eco = "";\nfor (let i = 0; i < palabra.length; i++) {\n  eco += palabra[i] + palabra[i];\n}\nconsole.log(eco); // TTEE\nconsole.log((1 - 3 + 26) % 26); // 24',
    },
    task: "`ALFABETO`, `mensaje` y `salto` ya están cargados. Escribe `descifrar(texto, salto)`: devuelve con `return` un texto nuevo donde cada letra de `texto` retrocede `salto` puestos (la A con salto 1 pasa a ser la Z). Los espacios se quedan como están. Por ejemplo, `descifrar(\"KROD\", 3)` es \"HOLA\". Al final, muestra `descifrar(mensaje, salto)`.",
    starter: START,
    borrowed: ["ALFABETO", "mensaje", "salto"],
    cases: C4.map((c, i) => ({
      label: i === 0 ? "el interceptado de las once" : "el interceptado de la una",
      globals: () => ({ ALFABETO, mensaje: cesar(c.plano, c.salto), salto: c.salto }),
    })),
    capture: [],
    probe: "typeof descifrar !== 'function' ? '__nofn' : [descifrar('KROD', 3), descifrar('ABC', 1), descifrar(mensaje, salto)]",
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const fallo = sinFuncion(o, "descifrar", "texto, salto");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const m = g.mensaje as string;
        const s = g.salto as number;
        const pruebas: [string, number][] = [["KROD", 3], ["ABC", 1], [m, s]];
        for (let k = 0; k < pruebas.length; k++) {
          const [t, sal] = pruebas[k];
          const want = descesar(t, sal);
          const v = p[k];
          if (v === want) continue;
          const llamada = `descifrar(${k === 2 ? "mensaje, salto" : `"${t}", ${sal}`})`;
          if (typeof v !== "string") return `${llamada} devolvió ${show(v)}. Debe devolver un texto.`;
          if (v.includes("undefined")) return `${llamada} devolvió "${v}": aparece undefined porque al restar te saliste del alfabeto. Usa (posicion - salto + 26) % 26.`;
          if (v === cesar(t, sal)) return `${llamada} movió las letras hacia delante. Para descifrar hay que restar el salto.`;
          if ((v.length === want.length || v.replaceAll(" ", "").length === want.replaceAll(" ", "").length) && [...want].some((c, x) => (c === " ") !== (v[x] === " ")))
            return `${llamada} devolvió "${v}": los espacios se perdieron o cambiaron. Si indexOf da -1, pega el carácter tal cual.`;
          return `${llamada} devolvió "${v}" y debería devolver "${want}".`;
        }
        if (!printed(o, descesar(m, s))) return `La función está bien. Falta mostrar el resultado con console.log(descifrar(mensaje, salto)).`;
        return null;
      }, "EL CONVOY SALE DESPUES DEL PUDIN. Nadie en la sala se ríe."),
    hints: [
      'Empieza con let resultado = "". Recorre texto; si ALFABETO.indexOf(texto[i]) es -1, pega el carácter tal cual.',
      "Si es una letra, su posición nueva es (posicion - salto + 26) % 26 y pegas ALFABETO[nueva]. Al final, return resultado.",
      'function descifrar(texto, salto) {\n  let resultado = "";\n  for (let i = 0; i < texto.length; i++) {\n    let posicion = ALFABETO.indexOf(texto[i]);\n    if (posicion === -1) {\n      resultado += texto[i];\n    } else {\n      resultado += ALFABETO[(posicion - salto + 26) % 26];\n    }\n  }\n  return resultado;\n}\nconsole.log(descifrar(mensaje, salto));',
    ],
    debrief: [
      { who: "penrose", text: "Eso lo dije yo.", mood: "sorpresa" },
      { who: "hale", text: "¿Qué dijo?", mood: "serio" },
      { who: "penrose", text: "«Después del pudin». Esta noche. En la biblioteca, con todos delante.", mood: "preocupado" },
    ],
  },

  // ===================== ACTO 2: FRECUENCIAS =====================
  {
    id: "cc5",
    act: 2,
    giver: "penrose",
    title: "Contar con un objeto",
    concept: "Objetos como contadores",
    briefing: [
      { who: "hale", text: "La escucha se ha quedado sin trucos. El Cuervo cambia de salto cada día y nadie sabe a cuál.", mood: "serio" },
      { who: "penrose", text: "Pero escribe en español, y el español tiene manías. La letra que más repite es la E." },
      { who: "iris", text: "Si en un mensaje se repite mucho una letra rara...", mood: "sorpresa" },
      { who: "penrose", text: "Será una E disfrazada. Primero cuéntelas todas. Mi tetera dice que es tedioso, y por una vez le doy la razón.", mood: "alegre" },
    ],
    lesson: {
      title: "Un objeto que lleva la cuenta",
      body: "Un objeto guarda datos con nombre entre llaves: `{ A: 2, B: 5 }`. El nombre puede venir de una variable: `cuenta[letra]` lee o crea la propiedad que se llame como lo que valga `letra`. Si aún no existe, vale `undefined`; por eso se escribe `(cuenta[letra] || 0) + 1`: si no había nada, se empieza desde 0.",
      example:
        'let votos = {};\nlet papeletas = ["TE", "CAFE", "TE"];\nfor (let i = 0; i < papeletas.length; i++) {\n  let p = papeletas[i];\n  votos[p] = (votos[p] || 0) + 1;\n}\nconsole.log(votos.TE); // 2\nconsole.log(votos["CAFE"]); // 1',
    },
    task: "`mensaje` ya está cargado. Crea el objeto `cuenta`, vacío al principio (`{}`), y recorre `mensaje`: por cada letra, suma 1 en `cuenta[letra]`. Los espacios no se cuentan. Muestra `cuenta`.",
    starter: "let cuenta = {};\n// recorre mensaje aquí\n\nconsole.log(cuenta);\n",
    borrowed: ["mensaje"],
    cases: [
      { label: "el mensaje del lunes", globals: () => ({ mensaje: C5[0] }) },
      { label: "el mensaje del martes", globals: () => ({ mensaje: C5[1] }) },
    ],
    capture: ["cuenta"],
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const want = contarLetras(g.mensaje as string);
        const v = o.values.cuenta as Record<string, unknown> | undefined;
        if (v === undefined) return "Falta el objeto cuenta.";
        if (typeof v !== "object" || v === null || Array.isArray(v)) return `cuenta debe ser un objeto, con llaves { }. Ahora vale ${show(v)}.`;
        if (" " in v) return "En cuenta aparece el espacio como si fuera una letra. Sáltalo con if (mensaje[i] !== \" \").";
        const nan = Object.keys(v).find((k) => typeof v[k] === "number" && Number.isNaN(v[k]));
        if (nan) return `cuenta.${nan} vale NaN: la primera vez, cuenta[letra] es undefined. Usa (cuenta[letra] || 0) + 1.`;
        if (Object.keys(v).length === 0) return "cuenta está vacío. Recorre mensaje y suma 1 en cuenta[letra] por cada letra.";
        for (const k of Object.keys(want)) {
          if (v[k] === undefined) return `Falta la letra ${k} en cuenta: aparece ${want[k]} veces en ${cases[i].label}.`;
          if (v[k] !== want[k]) return `Con ${cases[i].label}, cuenta.${k} vale ${show(v[k])} y la ${k} aparece ${want[k]} veces.`;
        }
        const sobra = Object.keys(v).find((k) => !(k in want));
        if (sobra) return `En cuenta sobra ${show(sobra)}: no aparece en el mensaje.`;
        return null;
      }, "Cada letra con su cuenta. Penrose ya está buscando la más alta con el dedo."),
    hints: [
      "Recorre mensaje con un for. Guarda cada carácter en una variable: let letra = mensaje[i];",
      'Si no es un espacio: cuenta[letra] = (cuenta[letra] || 0) + 1;',
      'let cuenta = {};\nfor (let i = 0; i < mensaje.length; i++) {\n  let letra = mensaje[i];\n  if (letra !== " ") {\n    cuenta[letra] = (cuenta[letra] || 0) + 1;\n  }\n}\nconsole.log(cuenta);',
    ],
    debrief: [
      { who: "penrose", text: "Mire qué alta esa L. Nadie usa tantas eles sin motivo.", mood: "alegre" },
      { who: "iris", text: "A ojo habría tardado una hora." },
      { who: "penrose", text: "Y se habría equivocado en la quinta. Yo también. Por eso la construí." },
    ],
  },
  {
    id: "cc6",
    act: 2,
    giver: "hale",
    title: "La letra reina",
    concept: "for...in",
    briefing: [
      { who: "hale", text: "Muy bonitas las tiras. No pienso mirar tiras cada mañana. Quiero una letra: la que más sale.", mood: "serio" },
      { who: "hale", text: "Una función. Le doy el mensaje y me devuelve la letra." },
      { who: "penrose", text: "Ya tiene hecha la función contar: úsela. Para eso se hacen las funciones, para no hacer dos veces lo mismo." },
    ],
    lesson: {
      title: "Recorrer un objeto con for...in",
      body: "`for (let clave in objeto)` da una vuelta por cada propiedad: en cada vuelta, `clave` es el nombre de la propiedad y `objeto[clave]` su valor. Para quedarte con la mayor, guarda la mejor hasta ahora y cámbiala cuando aparezca otra con más.",
      example:
        'let precios = { TE: 3, CAFE: 5, LECHE: 2 };\nlet caro = "";\nfor (let cosa in precios) {\n  if (caro === "" || precios[cosa] > precios[caro]) {\n    caro = cosa;\n  }\n}\nconsole.log(caro); // CAFE',
    },
    task: "Ya tienes `contar(texto)`: devuelve un objeto con cuántas veces sale cada letra de `texto`, sin espacios, como el de la misión anterior. Escribe `masFrecuente(texto)`, que use `contar` y devuelva con `return` la letra que más veces aparece.",
    starter: START,
    borrowed: ["contar(texto) devuelve { letra: veces, ... }"],
    cases: [
      { label: "el mensaje del miércoles", globals: () => ({ contar: contarHecha, __texto: C6[0] }) },
      { label: "el mensaje del jueves", globals: () => ({ contar: contarHecha, __texto: C6[1] }) },
    ],
    capture: [],
    probe: "typeof masFrecuente !== 'function' ? '__nofn' : [masFrecuente('ABBA CB'), masFrecuente(__texto)]",
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const fallo = sinFuncion(o, "masFrecuente", "texto");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const pruebas = ["ABBA CB", g.__texto as string];
        for (let k = 0; k < 2; k++) {
          const cuenta = contarLetras(pruebas[k]);
          const want = masAlta(cuenta);
          const v = p[k];
          const quien = k === 0 ? 'masFrecuente("ABBA CB")' : `Con ${cases[i].label}, masFrecuente`;
          if (v === want) continue;
          if (typeof v === "number") return `${quien} devolvió ${v}: eso es cuántas veces sale. Devuelve la letra, el nombre de la propiedad.`;
          if (v === " ") return `${quien} devolvió un espacio. Usa contar, que ya no cuenta los espacios.`;
          return `${quien} devolvió ${show(v)} y la más repetida es "${want}" (sale ${cuenta[want]} veces).`;
        }
        return null;
      }, "Una sola letra. Hale la mira como si fuera a confesar."),
    hints: [
      "Dentro de la función: let cuenta = contar(texto); y luego recorre cuenta con for (let letra in cuenta).",
      'Guarda la mejor en let mejor = ""; cámbiala si mejor === "" o si cuenta[letra] > cuenta[mejor]. Al final, return mejor.',
      'function masFrecuente(texto) {\n  let cuenta = contar(texto);\n  let mejor = "";\n  for (let letra in cuenta) {\n    if (mejor === "" || cuenta[letra] > cuenta[mejor]) {\n      mejor = letra;\n    }\n  }\n  return mejor;\n}',
    ],
    debrief: [
      { who: "hale", text: "L. ¿Y qué hago yo con una L?", mood: "sorpresa" },
      { who: "penrose", text: "Con una L, nada. Pero si esa L es una E... Iris, ¿cuántos puestos hay de la E a la L?" },
      { who: "iris", text: "Siete. Salto siete.", mood: "alegre" },
    ],
  },
  {
    id: "cc7",
    act: 2,
    giver: "penrose",
    title: "El salto de la E",
    concept: "Object.keys y sort",
    briefing: [
      { who: "penrose", text: "Hay días en que la E no gana. En un mensaje corto puede haber más aes, por pura mala suerte." },
      { who: "penrose", text: "Quiero la lista entera, de la que más sale a la que menos. Y el salto, si la primera es una E." },
      { who: "hale", text: "«Si». En la marina no trabajamos con «si».", mood: "serio" },
      { who: "penrose", text: "En la marina tampoco descifran, comandante.", mood: "alegre" },
    ],
    lesson: {
      title: "Ordenar con sort",
      body: "`Object.keys(objeto)` devuelve un array con los nombres de sus propiedades. `lista.sort(...)` ordena el array con una función corta, una flecha: `(a, b) => b - a` recibe dos elementos y devuelve un número. Si es negativo, `a` va antes; si es positivo, va antes `b`. Así, `(a, b) => b - a` ordena números de mayor a menor.",
      example:
        'let edades = { IRIS: 23, PENROSE: 41, HALE: 52 };\nlet nombres = Object.keys(edades);\nconsole.log(nombres.length); // 3\nnombres.sort((a, b) => edades[a] - edades[b]);\nconsole.log(nombres[0]); // IRIS',
    },
    task: "`cuenta` (un objeto con cuántas veces sale cada letra) y `ALFABETO` ya están cargados. Crea `ranking`: las letras de `cuenta` ordenadas de la que más sale a la que menos. Luego crea `salto`: los puestos que hay desde la E hasta `ranking[0]`, entre 0 y 25, con `(ALFABETO.indexOf(ranking[0]) - ALFABETO.indexOf(\"E\") + 26) % 26`. Muestra `salto`.",
    starter: START,
    borrowed: ["cuenta", "ALFABETO"],
    cases: [
      { label: "el mensaje del miércoles", globals: () => ({ cuenta: { ...C7[0] }, ALFABETO }) },
      { label: "el mensaje del sábado", globals: () => ({ cuenta: { ...C7[1] }, ALFABETO }) },
    ],
    capture: ["ranking", "salto"],
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const c = g.cuenta as Record<string, number>;
        const want = Object.keys(c).sort((a, b) => c[b] - c[a]);
        const wantSalto = (ALFABETO.indexOf(want[0]) - 4 + 26) % 26;
        const { ranking, salto } = o.values;
        if (ranking === undefined) return "Falta la variable ranking.";
        if (!Array.isArray(ranking)) return `ranking debe ser un array de letras. Ahora vale ${show(ranking)}. Empieza con Object.keys(cuenta).`;
        if (!same(ranking, want)) {
          if (same(ranking, Object.keys(c).sort())) return "ranking está en orden alfabético: sort sin flecha ordena por letras. Usa (a, b) => cuenta[b] - cuenta[a].";
          if (same(ranking, [...want].reverse())) return "ranking está al revés, de menos a más. Cambia el orden de la resta: cuenta[b] - cuenta[a].";
          return `Con ${cases[i].label}, ranking es ${show(ranking)} y debería ser ${show(want)}.`;
        }
        if (salto === undefined) return "El ranking está bien. Falta la variable salto.";
        if (typeof salto === "number" && salto < 0) return `salto vale ${salto}: salió negativo. Suma 26 antes de hacer % 26.`;
        if (salto !== wantSalto) return `Con ${cases[i].label}, salto vale ${show(salto)} y de la E a la ${want[0]} hay ${wantSalto} puestos.`;
        if (!printed(o, String(wantSalto))) return "Todo bien. Falta mostrar salto con console.log.";
        return null;
      }, "Salto 12. La E siempre acaba asomando por arriba."),
    hints: [
      "let ranking = Object.keys(cuenta); y después ranking.sort(...) con una flecha que compare cuenta[a] y cuenta[b].",
      "De mayor a menor: ranking.sort((a, b) => cuenta[b] - cuenta[a]); Luego el salto, con la fórmula del encargo.",
      'let ranking = Object.keys(cuenta);\nranking.sort((a, b) => cuenta[b] - cuenta[a]);\nlet salto = (ALFABETO.indexOf(ranking[0]) - ALFABETO.indexOf("E") + 26) % 26;\nconsole.log(salto);',
    ],
    debrief: [
      { who: "penrose", text: "Y si con la primera no sale nada con sentido, se prueba con la segunda. Paciencia de pescador." },
      { who: "hale", text: "Lo he probado con el mensaje de esta mañana. Funciona. No pienso decir nada más.", mood: "alegre" },
    ],
  },
  {
    id: "cc8",
    act: 2,
    giver: "hale",
    title: "Palabras al revés",
    concept: "split, reverse y join",
    briefing: [
      { who: "hale", text: "Con el salto doce sale esto: JUEVES EL CRUZA CARLOTA REINA EL. Mis oficiales creen que es poesía.", mood: "sorpresa", giro: "El Cuervo cambió de truco" },
      { who: "iris", text: "Está del revés. Hay que empezar por la última palabra." },
      { who: "penrose", text: "Una función que lo enderece. Como quien da la vuelta a un calcetín.", mood: "alegre" },
    ],
    lesson: {
      title: "Partir, dar la vuelta y pegar",
      body: "`texto.split(\" \")` parte un texto por los espacios y devuelve un array de palabras. `lista.reverse()` da la vuelta al array. `lista.join(\" \")` vuelve a pegar los elementos en un texto, con un espacio entre cada uno. Si partes con `split(\"\")`, en vez de palabras obtienes letras sueltas.",
      example:
        'let menu = "TE,BOLLOS,MERMELADA";\nlet platos = menu.split(",");\nconsole.log(platos.length); // 3\nconsole.log(platos.reverse().join(" y ")); // MERMELADA y BOLLOS y TE',
    },
    task: "`mensaje` ya está cargado. Escribe `enderezar(texto)`, que devuelva con `return` el texto con las palabras en orden inverso; las letras de cada palabra no cambian: `enderezar(\"ALBA AL SALE\")` es \"SALE AL ALBA\". Muestra `enderezar(mensaje)`.",
    starter: START,
    borrowed: ["mensaje"],
    cases: [
      { label: "el parte del puerto", globals: () => ({ mensaje: C8[0] }) },
      { label: "el parte del norte", globals: () => ({ mensaje: C8[1] }) },
    ],
    capture: [],
    probe: "typeof enderezar !== 'function' ? '__nofn' : [enderezar('ALBA AL SALE'), enderezar(mensaje)]",
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g) => {
        const fallo = sinFuncion(o, "enderezar", "texto");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const pruebas = ["ALBA AL SALE", g.mensaje as string];
        for (let k = 0; k < 2; k++) {
          const t = pruebas[k];
          const want = t.split(" ").reverse().join(" ");
          const v = p[k];
          const llamada = k === 0 ? 'enderezar("ALBA AL SALE")' : "enderezar(mensaje)";
          if (v === want) continue;
          if (v === [...t].reverse().join("")) return `${llamada} dio la vuelta a todas las letras. Parte por palabras con split(" "), no con split("").`;
          if (Array.isArray(v)) return `${llamada} devolvió un array. Pega las palabras en un texto con join(" ").`;
          if (v === t.split(" ").reverse().join("")) return `${llamada} devolvió las palabras pegadas. Usa join(" ") para dejar un espacio entre ellas.`;
          if (v === t.split(" ").reverse().join(",")) return `${llamada} devolvió las palabras separadas por comas. Usa join(" "), con un espacio dentro.`;
          return `${llamada} devolvió ${show(v)} y debería devolver "${want}".`;
        }
        if (!printed(o, pruebas[1].split(" ").reverse().join(" "))) return "La función está bien. Falta console.log(enderezar(mensaje)).";
        return null;
      }, "EL REINA CARLOTA CRUZA EL JUEVES. La poesía era un horario."),
    hints: [
      'Tres pasos encadenados: texto.split(" ") para tener las palabras, .reverse() para darles la vuelta y .join(" ") para pegarlas.',
      'return texto.split(" ").reverse().join(" "); y fuera de la función, console.log(enderezar(mensaje));',
      'function enderezar(texto) {\n  return texto.split(" ").reverse().join(" ");\n}\nconsole.log(enderezar(mensaje));',
    ],
    debrief: [
      { who: "hale", text: "El Reina Carlota cruza el jueves. Y hay otro igual: el Santa Rita cruza el jueves.", mood: "serio" },
      { who: "iris", text: "Sabe hasta los nombres." },
      { who: "hale", text: "Sabe más que el puerto.", mood: "preocupado" },
    ],
  },

  // ===================== ACTO 3: LA MÁQUINA =====================
  {
    id: "cc9",
    act: 3,
    giver: "penrose",
    title: "Una clave de letras",
    concept: "De letras a números con push",
    briefing: [
      { who: "penrose", text: "He probado los veintiséis saltos y me he tomado veintiséis tés. No es ninguno. Cada letra de este mensaje se mueve distinto.", mood: "sorpresa", giro: "La clave es una palabra" },
      { who: "penrose", text: "Ahora usa una palabra. Si la clave es LUZ, la primera letra se mueve 11, la segunda 20, la tercera 25, y vuelta a empezar." },
      { who: "iris", text: "Entonces lo primero es convertir la palabra en números." },
    ],
    lesson: {
      title: "Un array a partir de un texto",
      body: "Para convertir un texto en un array de números se empieza con un array vacío, `[]`, se recorre el texto y en cada vuelta se añade un número al final con `lista.push(numero)`. En la clave, el salto de cada letra es su posición en `ALFABETO`: la A es 0, la B es 1 y la Z es 25.",
      example:
        'let palabras = "TE CON LIMON".split(" ");\nlet largos = [];\nfor (let i = 0; i < palabras.length; i++) {\n  largos.push(palabras[i].length);\n}\nconsole.log(largos); // [2,3,5]',
    },
    task: "`ALFABETO` ya está cargado. Escribe `saltos(clave)`, que devuelva con `return` un array con la posición en `ALFABETO` de cada letra de `clave`. Por ejemplo, `saltos(\"LUZ\")` es `[11, 20, 25]`.",
    starter: START,
    borrowed: ["ALFABETO"],
    cases: [
      { label: "la clave TETERA", globals: () => ({ ALFABETO, __clave: C9[0] }) },
      { label: "la clave LIMON", globals: () => ({ ALFABETO, __clave: C9[1] }) },
    ],
    capture: [],
    probe: "typeof saltos !== 'function' ? '__nofn' : [saltos('LUZ'), saltos(__clave)]",
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g) => {
        const fallo = sinFuncion(o, "saltos", "clave");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        for (const [k, clave] of ["LUZ", g.__clave as string].entries()) {
          const want = saltosHecha(clave);
          const v = p[k];
          if (same(v, want)) continue;
          if (!Array.isArray(v)) return `saltos("${clave}") devolvió ${show(v)}. Debe devolver un array de números.`;
          if (same(v, [...clave])) return `saltos("${clave}") devolvió las letras. Añade su posición: ALFABETO.indexOf(clave[i]).`;
          if (same(v, want.map((n) => n + 1))) return `saltos("${clave}") da un puesto de más en cada letra: la A es 0, no 1.`;
          return `saltos("${clave}") devolvió ${show(v)} y debería devolver ${show(want)}.`;
        }
        return null;
      }, "La clave convertida en saltos. El Cuervo acaba de perder una pluma."),
    hints: [
      "Empieza con let lista = []; recorre clave y en cada vuelta haz lista.push(...).",
      "Lo que añades es ALFABETO.indexOf(clave[i]). Al final, return lista.",
      "function saltos(clave) {\n  let lista = [];\n  for (let i = 0; i < clave.length; i++) {\n    lista.push(ALFABETO.indexOf(clave[i]));\n  }\n  return lista;\n}",
    ],
    debrief: [
      { who: "penrose", text: "TETERA: 19, 4, 19, 4, 17, 0. Hasta los números tienen asa.", mood: "alegre" },
      { who: "hale", text: "¿Y cuál es la palabra del Cuervo?", mood: "serio" },
      { who: "penrose", text: "Eso, comandante, habrá que pedírselo a él.", mood: "preocupado" },
    ],
  },
  {
    id: "cc10",
    act: 3,
    giver: "hale",
    title: "La máquina de Penrose",
    concept: "Funciones que usan funciones",
    briefing: [
      { who: "hale", text: "Un mensaje con su clave: GARZA. No va a volver a pasar. Quiero leerlo antes de que se den cuenta.", mood: "serio" },
      { who: "penrose", text: "Le dejo dos piezas hechas: saltos(clave) y moverLetra(letra, salto). Solo hay que montarlas, como un reloj." },
      { who: "penrose", text: "Un detalle: los espacios no gastan clave. La clave solo avanza cuando hay una letra." },
    ],
    lesson: {
      title: "Montar funciones con otras",
      body: "Una función puede llamar a otras: así cada pieza hace una sola cosa. `moverLetra` solo avanza, pero avanzar `26 - salto` puestos es lo mismo que retroceder `salto`: das casi la vuelta entera. Para repetir la clave, el salto que toca a la letra número `j` es `lista[j % lista.length]`: al llegar al final, vuelve al principio.",
      example:
        'let turnos = ["IRIS", "PENROSE", "HALE"];\nconsole.log(turnos[3 % turnos.length]); // IRIS\nconsole.log(turnos[4 % turnos.length]); // PENROSE\nconsole.log((26 - 3) % 26); // 23',
    },
    task: "Ya tienes `saltos(clave)` y `moverLetra(letra, salto)`, que avanza una letra volviendo a la A tras la Z. Escribe `descifrarClave(texto, clave)`: cada letra de `texto` retrocede lo que diga la letra de la clave que le toca. La clave se repite y solo avanza con las letras; los espacios se copian tal cual. Devuelve el texto con `return` y muestra `descifrarClave(mensaje, clave)`.",
    starter: START,
    borrowed: ["saltos(clave)", "moverLetra(letra, salto)", "mensaje", "clave"],
    cases: C10.map((c, i) => ({
      label: i === 0 ? "el mensaje de las once" : "el mensaje de la semana pasada",
      globals: () => ({ saltos: saltosHecha, moverLetra: moverLetraHecha, ALFABETO, mensaje: vig(c.plano, c.clave, 1), clave: c.clave }),
    })),
    capture: [],
    probe: `typeof descifrarClave !== 'function' ? '__nofn' : [descifrarClave(${JSON.stringify(vig(C10_FIJO.plano, C10_FIJO.clave, 1))}, ${JSON.stringify(C10_FIJO.clave)}), descifrarClave(mensaje, clave)]`,
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g) => {
        const fallo = sinFuncion(o, "descifrarClave", "texto, clave");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const pruebas: [string, string, string][] = [
          [vig(C10_FIJO.plano, C10_FIJO.clave, 1), C10_FIJO.clave, `descifrarClave("${vig(C10_FIJO.plano, C10_FIJO.clave, 1)}", "${C10_FIJO.clave}")`],
          [g.mensaje as string, g.clave as string, "descifrarClave(mensaje, clave)"],
        ];
        for (let k = 0; k < 2; k++) {
          const [t, clave, llamada] = pruebas[k];
          const want = vig(t, clave, -1);
          const v = p[k];
          if (v === want) continue;
          if (typeof v !== "string") return `${llamada} devolvió ${show(v)}. Debe devolver un texto.`;
          if (v.includes("undefined")) return `${llamada} devolvió "${v}": aparece undefined. ¿Le pasas a moverLetra una letra y un número entre 0 y 26?`;
          if (v === vig(t, clave, 1)) return `${llamada} avanzó las letras en vez de retrocederlas. Usa moverLetra(letra, 26 - salto).`;
          if (v === vig(t, clave, -1, true)) return `${llamada} gasta clave en los espacios. Lleva un contador j aparte que solo sume 1 cuando hay una letra.`;
          if ((v.length === want.length || v.replaceAll(" ", "").length === want.replaceAll(" ", "").length) && [...want].some((c, x) => (c === " ") !== (v[x] === " ")))
            return `${llamada} devolvió "${v}": los espacios se perdieron o cambiaron. Cópialos tal cual.`;
          return `${llamada} devolvió "${v}" y debería devolver "${want}".`;
        }
        if (!printed(o, vig(g.mensaje as string, g.clave as string, -1))) return "La función está bien. Falta console.log(descifrarClave(mensaje, clave)).";
        return null;
      }, "CUARENTA BARCOS SALEN EL DOMINGO. En la sala de radio nadie dice nada."),
    hints: [
      'Dentro: let lista = saltos(clave); let resultado = ""; let j = 0;. La j cuenta solo las letras ya descifradas.',
      'En el bucle: si texto[i] es " ", pégalo. Si no: let s = lista[j % lista.length]; resultado += moverLetra(texto[i], 26 - s); j++;',
      'function descifrarClave(texto, clave) {\n  let lista = saltos(clave);\n  let resultado = "";\n  let j = 0;\n  for (let i = 0; i < texto.length; i++) {\n    if (texto[i] === " ") {\n      resultado += " ";\n    } else {\n      let s = lista[j % lista.length];\n      resultado += moverLetra(texto[i], 26 - s);\n      j++;\n    }\n  }\n  return resultado;\n}\nconsole.log(descifrarClave(mensaje, clave));',
    ],
    debrief: [
      { who: "hale", text: "Cuarenta barcos. El domingo. Esa cuenta la sabíamos seis personas.", mood: "preocupado" },
      { who: "iris", text: "Garza. ¿Dónde he escrito yo «garza»?", mood: "serio" },
    ],
  },
  {
    id: "cc11",
    act: 3,
    giver: "penrose",
    title: "Probar los veintiséis",
    concept: "Fuerza bruta con una cuna",
    briefing: [
      { who: "penrose", text: "Los partes del tiempo siguen con el César de siempre, pero cambian de salto cada hora. Solo hay veintiséis: la máquina los prueba todos antes de que se enfríe el té." },
      { who: "penrose", text: "Y todos dicen TIEMPO. Esa es la cuna: si al descifrar aparece, ese es el salto.", mood: "alegre" },
    ],
    lesson: {
      title: "Probar todas las opciones",
      body: "Cuando las posibilidades son pocas, se prueban todas con un bucle. Dentro se pregunta si la opción funciona y, si funciona, se devuelve con `return`: la función termina ahí mismo, sin acabar el bucle. Si el bucle termina sin encontrar nada, se devuelve un valor que signifique \"no hay\", como `-1`.",
      example:
        "function primerPar(numeros) {\n  for (let i = 0; i < numeros.length; i++) {\n    if (numeros[i] % 2 === 0) {\n      return numeros[i];\n    }\n  }\n  return -1;\n}\nconsole.log(primerPar([3, 7, 8, 10])); // 8\nconsole.log(primerPar([1, 5])); // -1",
    },
    task: "Ya tienes `descifrar(texto, salto)`, la del César. Escribe `romperCesar(texto, cuna)`: prueba los saltos del 0 al 25 y devuelve con `return` el primero con el que `descifrar(texto, salto)` incluye la palabra `cuna`. Si ninguno sirve, devuelve `-1`.",
    starter: START,
    borrowed: ["descifrar(texto, salto)"],
    cases: C11.map((c, i) => ({
      label: i === 0 ? "el parte de las nueve" : "el parte de las diez",
      globals: () => ({ descifrar: descifrarHecha, __texto: cesar(c.plano, c.salto), __cuna: c.cuna }),
    })),
    capture: [],
    probe: "typeof romperCesar !== 'function' ? '__nofn' : [romperCesar(__texto, __cuna), romperCesar('XYZ XYZ', 'TIEMPO')]",
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const fallo = sinFuncion(o, "romperCesar", "texto, cuna");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const want = C11[i].salto;
        const v = p[0];
        if (typeof v === "string") return `Con ${cases[i].label}, romperCesar devolvió un texto. Devuelve el salto, un número.`;
        if (v === -1 && want === 25) return `Con ${cases[i].label} devolvió -1 y el salto era 25. ¿Tu bucle llega hasta el 25? Usa s < 26.`;
        if (v === -1 && want === 0) return `Con ${cases[i].label} devolvió -1 y el salto era 0. Empieza a probar desde el 0.`;
        if (v !== want) return `Con ${cases[i].label}, romperCesar devolvió ${show(v)} y el salto bueno es ${want}.`;
        if (p[1] === undefined) return "Cuando ningún salto sirve, romperCesar debe devolver -1, después del bucle. Ahora no devuelve nada.";
        if (p[1] !== -1) return `romperCesar("XYZ XYZ", "TIEMPO") devolvió ${show(p[1])}. Ningún salto sirve ahí: debe devolver -1.`;
        return null;
      }, "Salto 9. El Cuervo tarda una hora en cambiarlo y la máquina, un suspiro."),
    hints: [
      "Un for con let s = 0; s < 26; s++. Dentro, descifra con descifrar(texto, s).",
      "Si descifrar(texto, s).includes(cuna), return s. Después del bucle, return -1.",
      "function romperCesar(texto, cuna) {\n  for (let s = 0; s < 26; s++) {\n    if (descifrar(texto, s).includes(cuna)) {\n      return s;\n    }\n  }\n  return -1;\n}",
    ],
    debrief: [
      { who: "iris", text: "Salto nueve. «El tiempo empeora. Niebla. Vuelvan a casa.»", mood: "alegre" },
      { who: "hale", text: "Los aviones se vuelven. Por esta noche, se acabó." },
    ],
  },
  {
    id: "cc12",
    act: 3,
    giver: "hale",
    title: "El mensaje del convoy",
    concept: "Probar claves hasta dar con la cuna",
    briefing: [
      { who: "hale", text: "Mensajes que llevamos meses sin poder leer. Y una pila de periódicos con manchas de paloma.", mood: "serio" },
      { who: "iris", text: "La primera columna de cada crucigrama es un pájaro. Uno de estos tiene que abrir este mensaje." },
      { who: "hale", text: "Pruébelos todos. El que haga aparecer CONVOY es el bueno." },
    ],
    lesson: {
      title: "Recorrer una lista de candidatos",
      body: "Es el mismo truco de los saltos, pero en vez de números se recorre un array de textos: en cada vuelta, `claves[i]` es una candidata. En cuanto una funciona, se devuelve el resultado que interesa. Si ninguna funciona, después del bucle se devuelve un texto vacío, `\"\"`.",
      example:
        'function buscarTe(armarios) {\n  for (let i = 0; i < armarios.length; i++) {\n    if (armarios[i].includes("TE")) {\n      return "Armario " + i + ": " + armarios[i];\n    }\n  }\n  return "";\n}\nconsole.log(buscarTe(["CAFE", "TE NEGRO"])); // Armario 1: TE NEGRO',
    },
    task: "Ya tienes `descifrarClave(texto, clave)`. `claves` es un array de nombres de pájaro y `mensaje` es uno de los mensajes viejos. Escribe `romper(texto, claves)`: prueba cada clave y devuelve con `return` el texto descifrado con la primera que haga aparecer \"CONVOY\". Si ninguna sirve, devuelve `\"\"`. Muestra `romper(mensaje, claves)`.",
    starter: START,
    borrowed: ["descifrarClave(texto, clave)", "claves", "mensaje"],
    cases: C12.map((c, i) => ({
      label: i === 0 ? "el mensaje del palomar" : "el segundo mensaje",
      globals: () => ({ descifrarClave: descifrarClaveHecha, claves: [...c.claves], mensaje: vig(c.plano, c.clave, 1) }),
    })),
    capture: [],
    probe: `typeof romper !== 'function' ? '__nofn' : [romper(mensaje, claves), romper(mensaje, ${JSON.stringify(C12_NINGUNA)})]`,
    check: (outs, cases) =>
      porCaso(outs, cases, (o, g, i) => {
        const fallo = sinFuncion(o, "romper", "texto, claves");
        if (fallo) return fallo;
        const p = o.values.__probe as unknown[];
        const c = C12[i];
        const v = p[0];
        if (v !== c.plano) {
          if (v === c.clave) return `romper devolvió la clave, ${c.clave}. Hale no necesita el pájaro: necesita el mensaje descifrado.`;
          if (v === "") return `Con ${cases[i].label}, romper devolvió "". ¿Pusiste el return "" dentro del bucle? Va después, cuando ya se probaron todas.`;
          if (typeof v === "string" && (g.claves as string[]).some((k) => v === descifrarClaveHecha(g.mensaje as string, k)))
            return `Con ${cases[i].label}, romper devolvió el mensaje descifrado con otra clave. Quédate con la que hace aparecer "CONVOY".`;
          return `Con ${cases[i].label}, romper devolvió ${show(v)} y debería devolver "${c.plano}".`;
        }
        if (p[1] === undefined) return 'Cuando ninguna clave sirve, romper debe devolver "", después del bucle. Ahora no devuelve nada.';
        if (p[1] !== "") return `Con las claves ${show(C12_NINGUNA)} ninguna sirve y romper devolvió ${show(p[1])}. Debe devolver "".`;
        if (!printed(o, c.plano)) return "La función está bien. Falta console.log(romper(mensaje, claves)).";
        return null;
      }, "LA CHICA NO SOSPECHA. La chica acaba de leerlo."),
    hints: [
      "Recorre claves con un for. En cada vuelta: let intento = descifrarClave(texto, claves[i]);",
      'Si intento.includes("CONVOY"), return intento. Después del bucle, return "".',
      'function romper(texto, claves) {\n  for (let i = 0; i < claves.length; i++) {\n    let intento = descifrarClave(texto, claves[i]);\n    if (intento.includes("CONVOY")) {\n      return intento;\n    }\n  }\n  return "";\n}\nconsole.log(romper(mensaje, claves));',
    ],
    debrief: [
      { who: "hale", text: "«La chica no sospecha.»", mood: "serio" },
      { who: "iris", text: "La chica está en un palomar, leyéndolo.", mood: "serio" },
    ],
  },
];

export const CONTENT: StoryContent = {
  intro: [
    { who: "narrador", text: "Diciembre de 1941. Un coche negro deja a Iris delante de una casa enorme. Trae una maleta, demasiada bufanda y ninguna explicación." },
    { who: "iris", text: "Me dijeron que era por un crucigrama.", mood: "sorpresa" },
    { who: "hale", text: "Comandante Hale. Firme aquí. No contará lo que vea en esta casa. Tampoco lo escribirá. Ni a su madre.", mood: "serio" },
    { who: "iris", text: "¿Y si lo recorto?" },
    { who: "hale", text: "De recortar no dice nada. Firme.", mood: "serio" },
    { who: "penrose", text: "Profesor Penrose. Aquí leemos cartas que no son para nosotros. Las firma el Cuervo, y cada noche cuenta por radio por dónde pasan nuestros barcos.", mood: "alegre" },
  ],
  acts: [
    {
      n: 1,
      title: "Letras",
      date: "Diciembre de 1941",
      opening: [
        { who: "narrador", text: "Hawthorn Hall. Por fuera, una casa de campo. Por dentro, cien personas leyendo cartas que no son para ellas." },
        { who: "narrador", text: "Antes de romper un cifrado hay que aprender a mirar un texto letra por letra." },
      ],
    },
    {
      n: 2,
      title: "Frecuencias",
      date: "Enero de 1942",
      opening: [
        { who: "narrador", text: "Enero. El lago se ha helado y nadie le dice a nadie lo que piensa." },
        { who: "narrador", text: "El Cuervo cambia de salto cada día. Pero un idioma siempre deja huellas: hay letras que se repiten más que otras." },
      ],
    },
    {
      n: 3,
      title: "La máquina",
      date: "Febrero de 1942",
      opening: [
        { who: "narrador", text: "Febrero. Ningún salto abre ya los mensajes: cada letra se mueve distinto." },
        { who: "narrador", text: "En el puerto, cuarenta barcos esperan una orden. El comandante Hale ha dejado de dormir, y toda la casa lo nota." },
      ],
    },
  ],
  missions: MISSIONS,
  ending: [
    { who: "narrador", text: "Cuarenta barcos pasaron por el sur. En la Roca Negra los esperaron toda la noche, con mucho frío y muy buena puntería." },
    { who: "hale", text: "Cuarenta. Los he contado dos veces.", mood: "alegre" },
    { who: "iris", text: "Vine por un crucigrama. Me voy sabiendo escribirlos." },
    { who: "penrose", text: "Y leerlos, que es más difícil. ¿Té?", mood: "alegre" },
    { who: "iris", text: "Ya sé. Aquí ni se acepta ni se rechaza.", mood: "alegre" },
    { who: "narrador", text: "Iris firmó otro papel. Tampoco este decía nada de recortar." },
  ],
};
