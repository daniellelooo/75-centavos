// Rastreo jugable del final de cada acto. Mientras el intruso está en línea, cada central
// telefónica pide un dato antes de pasar la llamada: el jugador lee un programa corto y elige
// lo que imprime. Hay un reloj; cada error cuesta segundos. Si el reloj llega a cero, el
// intruso cuelga y el resto del camino se completa tarde, con los registros de la telefónica.

import type { Line } from "./types";

export interface TraceQuestion {
  /** Quién pide el dato y para qué (una línea). */
  ask: string;
  code: string;
  /** Lo que imprime; varias líneas se escriben separadas por coma. */
  options: string[];
  answer: number;
}

export interface TraceAct {
  /** Diálogo justo antes de que empiece a correr el reloj. */
  intro: Line[];
  /** Una pregunta por salto, en orden. */
  questions: TraceQuestion[];
  /** Línea que se dice si el intruso cuelga antes de terminar. */
  cut: Line[];
}

/** Segundos de línea abierta: 15 por salto y 15 de margen. */
export const traceSeconds = (t: TraceAct) => 15 + 15 * t.questions.length;
/** Lo que cuesta un error. */
export const PENALTY_MS = 10000;

export const TRACES: Record<number, TraceAct> = {
  1: {
    intro: [
      { who: "ruth", text: "La telefónica puede seguir la llamada, pero cada central pide un dato antes de pasárnosla.", mood: "serio" },
      { who: "ruth", text: "Te los mandan como programas. Lee qué imprimen y contesta rápido. Si se cansa y cuelga, lo perdemos esta noche." },
    ],
    questions: [
      { ask: "TYMNET pide el puerto de entrada.", code: "let puerto = 12;\npuerto = puerto + 3;\nconsole.log(puerto);", options: ["12", "15", "123"], answer: 1 },
      { ask: "La costa este quiere el nombre del nodo.", code: "let nodo = \"W\" + 4 + 2;\nconsole.log(nodo);", options: ["W6", "W42", "6"], answer: 1 },
      { ask: "El operador pregunta por dónde cruza.", code: "let hora = 2;\nif (hora < 6) {\n  console.log(\"satélite\");\n} else {\n  console.log(\"cable\");\n}", options: ["satélite", "cable", "satélite, cable"], answer: 0 },
      { ask: "Último salto: ¿cuántos relés atraviesa?", code: "let reles = 0;\nfor (let i = 1; i <= 4; i++) {\n  reles = reles + 2;\n}\nconsole.log(reles);", options: ["4", "8", "10"], answer: 1 },
    ],
    cut: [
      { who: "sistema", text: "LÍNEA CORTADA POR EL USUARIO REMOTO" },
      { who: "ruth", text: "Colgó. La telefónica tardará días en reconstruir el resto con sus registros.", mood: "preocupado" },
    ],
  },
  2: {
    intro: [{ who: "ruth", text: "Está leyendo los documentos falsos. Las centrales vuelven a pedir datos. Rápido, Sam." }],
    questions: [
      { ask: "TYMNET pide cuántas cuentas hay abiertas.", code: "let cuentas = [\"hunter\", \"sventek\"];\ncuentas.push(\"guest\");\nconsole.log(cuentas.length);", options: ["2", "3", "guest"], answer: 1 },
      { ask: "La costa este quiere el segundo nodo.", code: "let nodos = [\"MIT\", \"Anniston\", \"Bremen\"];\nconsole.log(nodos[1]);", options: ["MIT", "Anniston", "Bremen"], answer: 1 },
      { ask: "El satélite cobra por minuto.", code: "function costo(min) {\n  return min * 2;\n}\nconsole.log(costo(35));", options: ["35", "70", "min * 2"], answer: 1 },
      { ask: "La red alemana prueba la línea.", code: "function saludo(nombre) {\n  return \"hola \" + nombre;\n}\nsaludo(\"hunter\");\nconsole.log(\"listo\");", options: ["hola hunter", "listo", "hola hunter, listo"], answer: 1 },
      { ask: "Bremen pide la clave del enlace.", code: "let clave = \"\" || \"SDINET\";\nconsole.log(clave);", options: ["\"\"", "SDINET", "true"], answer: 1 },
      { ask: "Último salto: el puerto más reciente.", code: "let lista = [];\nlista.push(4);\nlista.push(7);\nconsole.log(lista[lista.length - 1]);", options: ["4", "7", "2"], answer: 1 },
    ],
    cut: [
      { who: "sistema", text: "LÍNEA CORTADA POR EL USUARIO REMOTO" },
      { who: "ruth", text: "Se fue antes de tiempo. La telefónica alemana tendrá que completar el resto a mano.", mood: "preocupado" },
    ],
  },
  3: {
    intro: [{ who: "ruth", text: "Esta vez lo seguimos hasta el final. Cada central, un dato. No te equivoques." }],
    questions: [
      { ask: "TYMNET pide la duración de la sesión.", code: "let sesion = { cuenta: \"hunter\", min: 70 };\nconsole.log(sesion.min);", options: ["hunter", "70", "min"], answer: 1 },
      { ask: "La costa este cuenta las horas de madrugada.", code: "let horas = [2, 14, 3, 23];\nlet noche = horas.filter((h) => h < 6);\nconsole.log(noche.length);", options: ["2", "4", "3"], answer: 0 },
      { ask: "El satélite pide el tercer canal.", code: "let ids = [1, 2, 3];\nlet canales = ids.map((n) => n * 10);\nconsole.log(canales[2]);", options: ["3", "20", "30"], answer: 2 },
      { ask: "La red alemana suma los minutos.", code: "let total = 0;\nfor (const m of [10, 20, 5]) {\n  total += m;\n}\nconsole.log(total);", options: ["35", "10205", "3"], answer: 0 },
      { ask: "Bremen pide la segunda cuenta.", code: "let s = [{ c: \"hunter\" }, { c: \"ruth\" }];\nconsole.log(s[1].c);", options: ["hunter", "ruth", "c"], answer: 1 },
      { ask: "Último salto: ¿a qué ciudad va?", code: "let c = [\"Bremen\", \"Hannover\"];\nlet otra = c.filter((x) => x !== \"Bremen\");\nconsole.log(otra[0]);", options: ["Bremen", "Hannover", "undefined"], answer: 1 },
    ],
    cut: [
      { who: "sistema", text: "LÍNEA CORTADA POR EL USUARIO REMOTO" },
      { who: "ruth", text: "Colgó. Por suerte los alemanes ya estaban escuchando: el resto llega mañana por télex.", mood: "preocupado" },
    ],
  },
  4: {
    intro: [{ who: "ruth", text: "Intenta entrar otra vez. Las centrales piden sus datos. Vamos a ver de dónde sale el dinero." }],
    questions: [
      { ask: "TYMNET pregunta qué variable ve.", code: "let x = \"fuera\";\n{\n  let x = \"dentro\";\n}\nconsole.log(x);", options: ["fuera", "dentro", "error"], answer: 0 },
      { ask: "La costa este cuenta intentos.", code: "function contador() {\n  let n = 0;\n  return () => ++n;\n}\nconst c = contador();\nc();\nc();\nconsole.log(c());", options: ["1", "2", "3"], answer: 2 },
      { ask: "El satélite revisa la lista de pagos.", code: "const pagos = [\"Berlin\", \"Hannover\"];\nconsole.log(pagos.includes(\"Bremen\"));", options: ["true", "false", "Bremen"], answer: 1 },
      { ask: "La red alemana calcula la tarifa.", code: "function por(k) {\n  return (v) => v * k;\n}\nconst triple = por(3);\nconsole.log(triple(5));", options: ["8", "15", "35"], answer: 1 },
      { ask: "Hannover pregunta qué total usa.", code: "let total = 10;\nfunction sumar() {\n  let total = 1;\n  return total + 1;\n}\nconsole.log(sumar());", options: ["2", "11", "12"], answer: 0 },
      { ask: "Último salto: el código de la cuenta.", code: "function crear() {\n  let secreto = \"BE-44\";\n  return () => secreto;\n}\nconsole.log(crear()());", options: ["BE-44", "undefined", "secreto"], answer: 0 },
    ],
    cut: [
      { who: "sistema", text: "LÍNEA CORTADA POR EL USUARIO REMOTO" },
      { who: "ruth", text: "Se cortó. El banco tendrá que soltar el resto, y los bancos tardan.", mood: "preocupado" },
    ],
  },
  5: {
    intro: [{ who: "kessler", text: "La policía alemana está lista. Mantenlo en línea, Sam. Cada central pide su dato.", mood: "serio" }],
    questions: [
      { ask: "TYMNET pide quién coordina.", code: "class Agente {\n  constructor(nombre) {\n    this.nombre = nombre;\n  }\n}\nconst a = new Agente(\"BKA\");\nconsole.log(a.nombre);", options: ["Agente", "BKA", "nombre"], answer: 1 },
      { ask: "La costa este revisa la línea.", code: "class Linea {\n  constructor() { this.abierta = true; }\n  cortar() { this.abierta = false; }\n}\nconst l = new Linea();\nl.cortar();\nconsole.log(l.abierta);", options: ["true", "false", "undefined"], answer: 1 },
      { ask: "El satélite pide la siguiente ciudad.", code: "const cola = [\"Bremen\", \"Hannover\", \"Berlin\"];\ncola.shift();\nconsole.log(cola[0]);", options: ["Bremen", "Hannover", "Berlin"], answer: 1 },
      { ask: "La red alemana prueba la orden.", code: "class Policia {\n  hablar() { return \"alto\"; }\n}\nclass BKA extends Policia {}\nconsole.log(new BKA().hablar());", options: ["alto", "undefined", "error"], answer: 0 },
      { ask: "Bremen pide el país del equipo.", code: "class Base {\n  constructor(p) { this.pais = p; }\n}\nclass Alemana extends Base {\n  constructor() { super(\"DE\"); }\n}\nconsole.log(new Alemana().pais);", options: ["DE", "Base", "undefined"], answer: 0 },
      { ask: "Último salto: los minutos de la redada.", code: "class Reloj {\n  constructor() { this.t = 0; }\n  tic() { this.t += 5; return this; }\n}\nconsole.log(new Reloj().tic().tic().t);", options: ["5", "10", "0"], answer: 1 },
    ],
    cut: [
      { who: "sistema", text: "LÍNEA CORTADA POR EL USUARIO REMOTO" },
      { who: "kessler", text: "Colgó antes de tiempo. Menos mal que la policía ya tenía la dirección.", mood: "serio" },
    ],
  },
  6: {
    intro: [{ who: "ruth", text: "Última vez. Las puertas responden todas a la vez: hay que leer en qué orden." }],
    questions: [
      { ask: "TYMNET responde en orden.", code: "console.log(\"A\");\nsetTimeout(() => console.log(\"B\"), 0);\nconsole.log(\"C\");", options: ["A, B, C", "A, C, B", "C, A, B"], answer: 1 },
      { ask: "La costa este manda una promesa.", code: "Promise.resolve(7)\n  .then((n) => console.log(n * 2));", options: ["7", "14", "Promise"], answer: 1 },
      { ask: "El satélite pregunta por la puerta.", code: "async function puerta() {\n  return \"cerrada\";\n}\npuerta().then((e) => console.log(e));", options: ["cerrada", "Promise", "undefined"], answer: 0 },
      { ask: "Último salto: la puerta de Alemania.", code: "async function abrir() {\n  try {\n    throw new Error(\"sin clave\");\n  } catch (e) {\n    console.log(e.message);\n  }\n}\nabrir();", options: ["sin clave", "Error", "nada"], answer: 0 },
    ],
    cut: [
      { who: "sistema", text: "TIEMPO AGOTADO" },
      { who: "ruth", text: "Se nos pasó el tiempo, pero las puertas ya no responden. Las cerramos a mano.", mood: "preocupado" },
    ],
  },
};
