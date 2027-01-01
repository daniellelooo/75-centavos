// La hoja colgada al lado de la pantalla: el encargo en una nota amarilla, la página del manual de Moka y las pistas dobladas.
import type { StoryMission } from "../../stories/types";
import { boton, h, suena } from "../pc/escritorio";

export const HOJA_W = 420, HOJA_H = 720;
const mod = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
/** Marca como código lo que lo es: comillas, puntos con nombre, paréntesis. */
export const conCodigo = (s: string) => mod(s).replace(/("[^"]{1,60}"|#[a-z][\w-]*\b|\b[a-zA-Z]+(?:\.[a-zA-Z]+)+(?:\([^)]{0,40}\))?|\b(?:getAttribute|setAttribute|querySelectorAll|querySelector|forEach|addEventListener|createElement|toLowerCase|includes|startsWith|preventDefault|remove|append|Number|toggle|contains)\([^)]{0,40}\)|\.(?:value|length|textContent|style)\b|\b(?:textContent|forEach|querySelectorAll|getAttribute|setAttribute|parentElement|keydown|preventDefault)\b)/g, "<code>$1</code>");
export class Hoja {
  readonly el = h("aside", "hoja");
  private cuerpo = h("div", "ho-c");
  private pistas = h("div", "ho-p");
  alPista: (n: number) => void = () => {};
  alEjemplo: () => void = () => {};
  readonly cab = h("header", "ho-h", "<span>Tu trabajo</span>");
  constructor() { this.el.setAttribute("aria-label", "Encargo y manual"); this.el.append(this.cab, this.cuerpo, this.pistas); }
  pon(m: StoryMission, n: number, usadas: number, dia: string) {
    this.cuerpo.replaceChildren(); this.cuerpo.scrollTop = 0;
    const nota = h("div", "ho-n", `<b>${mod(m.title)}</b><p>${conCodigo(m.task)}</p>`), man = h("div", "ho-m", `<small>Manual de Moka, borrador. Hoja ${n + 1}</small><h2>${mod(m.lesson.title)}</h2><p>${conCodigo(m.lesson.body)}</p><pre>${mod(m.lesson.example)}</pre>`); nota.dataset.dia = dia;
    man.append(boton("Ver este ejemplo en acción", "ho-e", () => { suena.fn("tic"); this.alEjemplo(); })); this.cuerpo.append(nota, man); this.ponPistas(m, usadas);
  }
  private ponPistas(m: StoryMission, usadas: number) {
    this.pistas.replaceChildren(h("span", "", "Pistas")); m.hints.forEach((t, i) => { const ult = i === m.hints.length - 1, b = boton(i < usadas ? (ult ? "Solución" : `Pista ${i + 1}`) : ult ? "Solución" : `Pista ${i + 1}`, `ho-d${i < usadas ? " usada" : ""}`, () => { if (i > usadas) return; if (i === usadas) { this.alPista(i + 1); this.ponPistas(m, i + 1); } this.abre(t, ult, i); }); b.disabled = i > usadas; this.pistas.append(b); });
  }
  private abre(t: string, codigo: boolean, i: number) {
    this.el.querySelector(".ho-a")?.remove(); suena.fn("papel"); const d = h("div", "ho-a", `<b>${codigo ? "Una forma de resolverlo" : `Pista ${i + 1}`}</b>${codigo ? `<pre>${mod(t)}</pre><p>Léela, cierra el papel y escríbela con tus palabras: se aprende más que copiando.</p>` : `<p>${conCodigo(t)}</p>`}`); d.setAttribute("role", "dialog"); const b = boton("Doblar", "ho-k", () => { suena.fn("papel"); d.remove(); }); d.append(b); this.el.append(d); b.focus({ preventScroll: true });
  }
}
