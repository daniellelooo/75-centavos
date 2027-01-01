// Diez días: los errores típicos reciben el consejo que les toca, y las páginas dicen lo que la historia promete.
import { describe, expect, it } from "vitest";
import { CONTENT } from "../src/stories/diez-dias/content";
import { ARCHIVOS, plaga, portada, prensa } from "../src/dias/web/paginas";
import { comoNavegador } from "../src/game/sandbox-dom";
import { grade } from "../src/game/run-local";

const m = (id: string) => CONTENT.missions.find((x) => x.id === id)!;
const MAL: [string, string, string, RegExp][] = [
  ["dd1", "cambia sin mostrar", 'let t = document.querySelector("#titular");\nt.textContent = "Bienvenidos a Nébula";', /texto que tenía antes/],
  ["dd1", "muestra después", 'let t = document.querySelector("#titular");\nt.textContent = "Bienvenidos a Nébula";\nconsole.log(t.textContent);', /cuando ya lo habías cambiado/],
  ["dd1", "sin tilde", 'let t = document.querySelector("#titular");\nconsole.log(t.textContent);\nt.textContent = "Bienvenidos a Nebula";', /tilde/],
  ["dd1", "texto viejo a mano", 'let t = document.querySelector("#titular");\nconsole.log("Página de Prueba");\nt.textContent = "Bienvenidos a Nébula";', /escrita a mano/],
  ["dd2", "pisa las clases", 'let n = document.querySelector("#nota");\nn.className = "aviso";\nn.style.color = "red";', /las pisa todas/],
  ["dd2", "no quita el fantasma", 'let n = document.querySelector("#nota");\nn.classList.add("aviso");\nn.style.color = "red";', /clase fantasma/],
  ["dd2", "sin color", 'let n = document.querySelector("#nota");\nn.classList.remove("fantasma");\nn.classList.add("aviso");', /color de la letra/],
  ["dd3", "nombre a mano", 'let l = document.querySelector("#logo");\nconsole.log(l.getAttribute("src"));\nl.setAttribute("src", "imagenes/nebula.gif");\nl.setAttribute("alt", "Logo de Nébula");', /a mano/],
  ["dd3", "cambia el alt antes", 'let l = document.querySelector("#logo");\nconsole.log(l.getAttribute("src"));\nl.setAttribute("alt", "Logo de Nébula");\nl.setAttribute("src", "imagenes/" + l.getAttribute("alt"));', /antes de usarlo/],
  ["dd3", "sin prueba", 'let l = document.querySelector("#logo");\nl.setAttribute("src", "imagenes/" + l.getAttribute("alt"));\nl.setAttribute("alt", "Logo de Nébula");', /Falta la prueba/],
  ["dd4", "solo el primero", 'let o = document.querySelector(".ojo");\no.classList.add("abierto");\nconsole.log(o.getAttribute("alt"));', /querySelectorAll/],
  ["dd4", "letra por letra", 'document.querySelectorAll(".ojo").forEach((o) => {\n  o.classList.add("abierto");\n  console.log(o.getAttribute("alt"));\n});', /letra por letra/],
  ["dd4", "palabra a mano", 'document.querySelectorAll(".ojo").forEach((o) => o.classList.add("abierto"));\nconsole.log("SALADEJUNTAS");', /a mano/],
  ["dd5", "pega en vez de sumar", 'let c = document.querySelector("#contador");\ndocument.querySelector("#cebo").addEventListener("click", () => { c.textContent = c.textContent + 1; });', /pegar textos/],
  ["dd5", "suma sin esperar", 'let c = document.querySelector("#contador");\nc.textContent = Number(c.textContent) + 1;', /antes de que nadie/],
  ["dd5", "cuenta desde cero", 'let c = document.querySelector("#contador");\nlet n = 0;\ndocument.querySelector("#cebo").addEventListener("click", () => { n = n + 1; c.textContent = n; });', /ya está en la página/],
  ["dd6", "add en vez de toggle", 'let b = document.querySelector("#interruptor");\nb.addEventListener("click", () => { document.body.classList.add("noche"); b.textContent = "Prender la luz"; });', /toggle/],
  ["dd6", "textos al revés", 'let b = document.querySelector("#interruptor");\nb.addEventListener("click", () => { document.body.classList.toggle("noche"); if (document.body.classList.contains("noche")) { b.textContent = "Apagar la luz"; } else { b.textContent = "Prender la luz"; } });', /al revés/],
  ["dd7", "textContent del campo", 'let b = document.querySelector("#bloc");\nb.addEventListener("input", () => { document.querySelector("#espejo").textContent = b.textContent; });', /value/],
  ["dd7", "acumula", 'let b = document.querySelector("#bloc");\nlet e = document.querySelector("#espejo");\nb.addEventListener("input", () => { e.textContent = e.textContent + b.value; document.querySelector("#letras").textContent = b.value.length; });', /acumulando/],
  ["dd8", "cualquier tecla", 'document.addEventListener("keydown", () => { document.querySelector("#consola").classList.remove("dormida"); });', /pulsar la x/],
  ["dd8", "toggle con la m", 'let c = document.querySelector("#consola");\ndocument.addEventListener("keydown", (e) => { if (e.key === "m") { c.classList.toggle("dormida"); } });', /remove, no toggle/],
  ["dd8", "sin Escape", 'let c = document.querySelector("#consola");\ndocument.addEventListener("keydown", (e) => { if (e.key === "m") { c.classList.remove("dormida"); } });', /Escape no la cerró/],
  ["dd9", "un solo li", 'let entradas = document.querySelector("#registro").textContent.split(";");\nlet lista = document.querySelector("#visitas");\nlet li = document.createElement("li");\nfor (let t of entradas) { li.textContent = t; lista.append(li); }', /en cada vuelta/],
  ["dd9", "sin agregar", 'let entradas = document.querySelector("#registro").textContent.split(";");\nfor (let t of entradas) { let li = document.createElement("li"); li.textContent = t; }', /append/],
  ["dd9", "sin marcar", 'let entradas = document.querySelector("#registro").textContent.split(";");\nlet lista = document.querySelector("#visitas");\nfor (let t of entradas) { let li = document.createElement("li"); li.textContent = t; lista.append(li); }', /nadie quedó marcado/],
  ["dd10", "uno por uno", 'document.querySelectorAll(".cerrar").forEach((b) => b.addEventListener("click", () => b.parentElement.remove()));', /llegó después/],
  ["dd10", "borra la equis", 'document.querySelector("#pantalla").addEventListener("click", (e) => { if (e.target.classList.contains("cerrar")) { e.target.remove(); } });', /parentElement/],
  ["dd10", "sin preguntar", 'document.querySelector("#pantalla").addEventListener("click", (e) => { e.target.parentElement.remove(); });', /no la equis/],
  ["dd11", "sin frenar", 'let n = document.querySelector("#nombre");\ndocument.querySelector("#prensa").addEventListener("submit", () => { document.querySelector("#respuesta").textContent = n.value === "" ? "Falta el nombre" : "Gracias, " + n.value; });', /preventDefault/],
  ["dd11", "no mira el vacío", 'let n = document.querySelector("#nombre");\ndocument.querySelector("#prensa").addEventListener("submit", (e) => { e.preventDefault(); document.querySelector("#respuesta").textContent = "Gracias, " + n.value; });', /también da las gracias/],
  ["dd11", "escucha el botón", 'document.querySelector("#nombre").addEventListener("click", (e) => { e.preventDefault(); });', /no al botón/],
  ["dd12", "sin minúsculas", 'let b = document.querySelector("#busca");\nb.addEventListener("input", () => { document.querySelectorAll("#archivos li").forEach((l) => l.classList.toggle("oculto", !l.textContent.includes(b.value))); });', /toLowerCase/],
  ["dd12", "al revés", 'let b = document.querySelector("#busca");\nb.addEventListener("input", () => { let t = b.value.toLowerCase(); document.querySelectorAll("#archivos li").forEach((l) => l.classList.toggle("oculto", l.textContent.toLowerCase().includes(t))); });', /al revés/],
  ["dd12", "no devuelve", 'let b = document.querySelector("#busca");\nb.addEventListener("input", () => { let t = b.value.toLowerCase(); document.querySelectorAll("#archivos li").forEach((l) => { if (!l.textContent.toLowerCase().includes(t)) { l.classList.add("oculto"); } }); });', /./],
];
describe("Diez días: errores típicos", () => {
  for (const [id, que, codigo, pista] of MAL) it(`${id}: ${que}`, async () => {
    const r = await grade(m(id), codigo);
    expect(r.pass, "no debería aprobar").toBe(false);
    expect(r.feedback).toMatch(pista);
    expect(r.feedback.length).toBeLessThan(230);
  });
});

const BIEN: [string, string, string][] = [
  ["dd1", "una sola línea por paso y comillas simples", "const t = document.querySelector('h1');\nconsole.log(t.textContent);\nt.textContent = 'Bienvenidos a Nébula';"],
  ["dd4", "for...of y plantilla", 'let p = "";\nfor (const o of document.querySelectorAll(".ojo")) { o.classList.add("abierto"); p = `${p}${o.alt ?? o.getAttribute("alt")}`; }\nconsole.log(p);'],
  ["dd5", "función con nombre y ++", 'const c = document.querySelector("#contador");\nfunction suma() { let n = Number(c.textContent); n++; c.textContent = n; }\ndocument.querySelector("#cebo").addEventListener("click", suma);'],
  ["dd6", "el toggle devuelve si quedó puesta", 'const b = document.querySelector("#interruptor");\nb.addEventListener("click", () => { const n = document.body.classList.toggle("noche"); b.textContent = n ? "Prender la luz" : "Apagar la luz"; });'],
  ["dd9", "forEach", 'const lista = document.querySelector("#visitas");\ndocument.querySelector("#registro").textContent.split(";").forEach((t) => { const li = document.createElement("li"); li.textContent = t; if (t.startsWith("23")) li.classList.add("raro"); lista.append(li); });'],
  ["dd10", "closest", 'document.querySelector("#pantalla").addEventListener("click", (e) => { if (e.target.matches(".cerrar")) e.target.closest(".anuncio").remove(); });'],
  ["dd12", "if y else", 'const b = document.querySelector("#busca");\nb.addEventListener("input", () => { for (const l of document.querySelectorAll("li")) { if (l.textContent.toLowerCase().includes(b.value.toLowerCase())) { l.classList.remove("oculto"); } else { l.classList.add("oculto"); } } });'],
];
describe("Diez días: otras maneras de hacerlo bien", () => {
  for (const [id, que, codigo] of BIEN) it(`${id}: ${que}`, async () => { const r = await grade(m(id), codigo); expect(r.pass, r.feedback).toBe(true); });
});

describe("Diez días: las pistas están en las páginas", () => {
  it("la letra del espía: mayúsculas y sin comillas; la de moka, minúsculas y con comillas", () => {
    expect(portada({ ojos: "AB" })).toMatch(/<IMG CLASS=ojo SRC=ojo\.gif ALT=A /);
    expect(plaga()).toMatch(/<DIV CLASS=anuncio>/);
    expect(prensa()).toMatch(/<FORM ID=prensa ACTION=http:\/\/www\.coloso\.com/);
    expect(portada({ nota: "no somos diez.  -- moka" })).toMatch(/<p id="nota" class="letra-chica fantasma">no somos diez\. {2}-- moka/);
  });
  it("el navegador entiende las dos letras igual", () => {
    expect(comoNavegador("<IMG CLASS=ojo ALT=S WIDTH=1>")).toBe('<img class="ojo" alt="S" width="1">');
    expect(comoNavegador('<p id="a" class="b c">Hola <B>tú</B></p>')).toBe('<p id="a" class="b c">Hola <b>tú</b></p>');
    expect(comoNavegador("<FORM ACTION=http://www.coloso.com/recibe>")).toBe('<form action="http://www.coloso.com/recibe">');
  });
  it("buscar «Coloso» en la demo deja a la vista la tarjeta 7 y nada más", () => {
    expect(ARCHIVOS.filter((a) => a.toLowerCase().includes("coloso"))).toEqual(["Entrega para Coloso, 15 de mayo: la demo completa. Tarjeta 7"]);
  });
});
