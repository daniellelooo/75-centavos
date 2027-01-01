// Sugerencias del editor: solo lo que el juego ya enseñó, con una explicación corta.
import { snippetCompletion, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";

type E = { de: number; c: Completion };
const s = (de: number, tpl: string, label: string, detail: string, info: string, type = "function"): E => ({ de, c: snippetCompletion(tpl, { label, detail, info, type }) });
const p = (de: number, label: string, detail: string, info: string, type = "property"): E => ({ de, c: { label, detail, info, type } });
const SUELTAS: E[] = [
  s(1, "let ${nombre} = ${};", "let", "guardar", "Crea una variable.", "keyword"), s(1, "console.log(${});", "console.log", "mostrar", "Muestra algo en la salida."),
  s(1, "for (let i = 0; i < ${texto}.length; i++) {\n  ${}\n}", "for", "recorrer", "Da una vuelta por cada letra: texto[i].", "keyword"), s(1, "if (${}) {\n  ${}\n}", "if", "si...", "Hace algo solo si se cumple.", "keyword"), s(1, "if (${}) {\n  ${}\n} else {\n  ${}\n}", "if / else", "si... si no...", "Un camino o el otro.", "keyword"),
  p(1, "mensaje", "el mensaje de hoy", "Ya viene cargado.", "variable"), s(3, "function ${nombre}(${dato}) {\n  ${}\n}", "function", "crear función", "Un trabajo con nombre. Entrega el resultado con return.", "keyword"), s(3, "return ${};", "return", "entregar", "Termina la función y devuelve el resultado.", "keyword"), p(3, "ALFABETO", "de la A a la Z", "El texto con las 26 letras.", "variable"),
  s(6, "contar(${texto})", "contar", "tu contador", "Devuelve un objeto con cuántas veces sale cada letra."), s(6, "for (let ${letra} in ${cuenta}) {\n  ${}\n}", "for...in", "cada propiedad", "Da una vuelta por cada nombre del objeto.", "keyword"), s(7, "Object.keys(${cuenta})", "Object.keys", "los nombres", "Un array con los nombres de las propiedades."),
  s(10, "saltos(${clave})", "saltos", "clave a números", "Un array con el salto de cada letra de la clave."), s(10, "moverLetra(${letra}, ${salto})", "moverLetra", "avanza una letra", "La letra que queda salto puestos más adelante."), s(11, "descifrar(${texto}, ${s})", "descifrar", "César", "Retrocede cada letra s puestos."), s(12, "descifrarClave(${texto}, ${clave})", "descifrarClave", "clave de letras", "Descifra con una palabra."), p(12, "claves", "los pájaros", "El array de claves posibles.", "variable"),
];
const TRAS_PUNTO: E[] = [
  p(1, "length", "cuántos hay", "El largo de un texto o de un array."), s(1, "log(${});", "log", "mostrar", "Muestra algo en la salida."), s(2, "toUpperCase()", "toUpperCase", "a mayúsculas", "El mismo texto en mayúsculas.", "method"), s(2, 'includes("${}")', "includes", "¿está?", "true si lo contiene."), s(2, 'indexOf("${}")', "indexOf", "¿dónde?", "La posición donde empieza, o -1."),
  s(7, "sort((a, b) => ${b} - ${a})", "sort", "ordenar", "Ordena el array con una flecha."), s(7, "keys(${})", "keys", "los nombres", "Object.keys: los nombres de las propiedades."), s(8, 'split("${ }")', "split", "partir", "Parte el texto y da un array."), s(8, "reverse()", "reverse", "dar la vuelta", "El último pasa a ser el primero.", "method"), s(8, 'join("${ }")', "join", "pegar", "Une el array en un texto."), s(9, "push(${});", "push", "añadir", "Pone algo al final del array."),
];
export function sugerencias(mision: number) {
  return (c: CompletionContext): CompletionResult | null => {
    const pt = c.matchBefore(/\.\w*$/); if (pt) return { from: pt.from + 1, options: TRAS_PUNTO.filter((e) => e.de <= mision).map((e) => e.c), validFor: /^\w*$/ };
    const w = c.matchBefore(/[\w$]{2,}$/); if (!w || c.matchBefore(/["'`][\w ]*$/)) return null; return { from: w.from, options: SUELTAS.filter((e) => e.de <= mision).map((e) => e.c), validFor: /^[\w$]*$/ };
  };
}
