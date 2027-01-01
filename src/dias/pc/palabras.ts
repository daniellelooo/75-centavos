// Sugerencias del editor: solo lo que el manual ya enseñó, con una explicación corta.
import { snippetCompletion, type Completion, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";

type E = { de: number; c: Completion };
const s = (de: number, tpl: string, label: string, detail: string, info: string, type = "function"): E => ({ de, c: snippetCompletion(tpl, { label, detail, info, type }) });
const p = (de: number, label: string, detail: string, info: string, type = "property"): E => ({ de, c: { label, detail, info, type } });
const SUELTAS: E[] = [
  s(0, 'document.querySelector("${#nombre}")', "document.querySelector", "busca uno", "Encuentra la primera etiqueta que cumpla. Con # va el id; con punto, la clase."),
  s(0, "let ${nombre} = ${};", "let", "guardar", "Crea una variable para no repetir la búsqueda.", "keyword"),
  s(0, "console.log(${});", "console.log", "mostrar", "Escribe algo en la salida de abajo."),
  s(3, 'document.querySelectorAll("${.clase}")', "document.querySelectorAll", "busca todos", "Trae una lista con todas las etiquetas que cumplan."),
  p(5, "document.body", "la página entera", "La etiqueta que contiene todo lo que se ve.", "variable"),
  s(4, "Number(${})", "Number", "texto a número", "Convierte un texto como \"7\" en el número 7."),
  s(1, "if (${}) {\n  ${}\n}", "if", "si...", "Hace algo solo si la condición se cumple.", "keyword"),
  s(1, "if (${}) {\n  ${}\n} else {\n  ${}\n}", "if / else", "si... si no...", "Un camino o el otro.", "keyword"),
  s(8, "for (let ${cosa} of ${lista}) {\n  ${}\n}", "for...of", "uno por uno", "Recorre una lista.", "keyword"),
  s(8, 'document.createElement("${li}")', "document.createElement", "fabricar", "Crea una etiqueta nueva, todavía fuera de la página."),
];
const TRAS_PUNTO: E[] = [
  s(0, 'querySelector("${#nombre}")', "querySelector", "busca uno", "Encuentra la primera etiqueta que cumpla."),
  p(0, "textContent", "su texto", "El texto de dentro. Sirve para leerlo y para cambiarlo."), s(0, "log(${});", "log", "mostrar", "Escribe algo en la salida."),
  p(1, "classList", "sus clases", "La lista de clases: add, remove, toggle y contains."), s(1, 'add("${clase}")', "add", "poner clase", "Le pone una clase sin tocar las demás."), s(1, 'remove("${clase}")', "remove", "quitar clase", "Le quita una clase."),
  p(1, "style", "estilo suelto", "Para un detalle: style.color, style.fontSize."), p(1, "color", "color de letra", "De style: el color de la letra."),
  s(2, 'getAttribute("${src}")', "getAttribute", "leer atributo", "Lo que vale un atributo de la etiqueta."), s(2, 'setAttribute("${src}", ${})', "setAttribute", "cambiar atributo", "Cambia un atributo."),
  s(3, 'querySelectorAll("${.clase}")', "querySelectorAll", "busca todos", "Trae una lista con todas."), s(3, "forEach((${cosa}) => {\n  ${}\n});", "forEach", "con cada una", "Hace lo mismo con cada elemento de la lista."),
  s(4, 'addEventListener("${click}", () => {\n  ${}\n});', "addEventListener", "escuchar", "Guarda unas instrucciones para cuando pase algo."),
  p(5, "body", "la página entera", "document.body"), s(5, 'toggle("${clase}")', "toggle", "interruptor", "Pone la clase si no está y la quita si está."), s(5, 'contains("${clase}")', "contains", "¿la tiene?", "true si tiene esa clase."),
  p(6, "value", "lo escrito", "Lo que hay dentro de un campo."), p(6, "length", "cuántas letras", "El largo de un texto o de una lista."),
  p(7, "key", "qué tecla", "Del aviso del teclado: \"a\", \"Enter\", \"Escape\"."),
  s(8, 'createElement("${li}")', "createElement", "fabricar", "Crea una etiqueta nueva."), s(8, "append(${})", "append", "agregar dentro", "Mete una etiqueta al final de otra."), s(8, 'startsWith("${}")', "startsWith", "¿empieza por?", "true si el texto empieza así."),
  p(9, "target", "lo que tocaron", "Del aviso: la etiqueta exacta donde cayó el clic."), p(9, "parentElement", "la caja de fuera", "La etiqueta que envuelve a esta."), s(9, "remove()", "remove()", "borrarla", "Saca la etiqueta de la página.", "method"),
  s(10, "preventDefault()", "preventDefault", "frenar", "Evita lo que el navegador iba a hacer."),
  s(11, "toLowerCase()", "toLowerCase", "a minúsculas", "El mismo texto, en minúsculas."), s(11, "includes(${})", "includes", "¿lo contiene?", "true si el texto contiene al otro."),
];
export function sugerencias(mision: number) {
  return (c: CompletionContext): CompletionResult | null => {
    const pt = c.matchBefore(/\.\w*$/); if (pt) return { from: pt.from + 1, options: TRAS_PUNTO.filter((e) => e.de <= mision).map((e) => e.c), validFor: /^\w*$/ };
    const w = c.matchBefore(/[\w$]{2,}$/); if (!w || c.matchBefore(/["'`#.][\w-]*$/)) return null; return { from: w.from, options: SUELTAS.filter((e) => e.de <= mision).map((e) => e.c), validFor: /^[\w$]*$/ };
  };
}
