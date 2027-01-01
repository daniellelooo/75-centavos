// El editor de guiones: escribir, correr, ver lo que se imprimió y repasarlo paso a paso.
import { acceptCompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Compartment, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, tooltips, type DecorationSet } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { grabar, type Grabacion } from "../../shared/pasos";
import type { StoryMission } from "../../stories/types";
import { boton, h, suena } from "./escritorio";
import { sugerencias } from "./palabras";

const COLORES = HighlightStyle.define([
  { tag: t.keyword, color: "#6a22b8", fontWeight: "700" }, { tag: [t.string, t.special(t.string)], color: "#b3261e" }, { tag: [t.number, t.bool, t.null], color: "#0b5bd3" },
  { tag: t.comment, color: "#2f7a3a", fontStyle: "italic" }, { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#0b6b64" }, { tag: [t.variableName, t.propertyName], color: "#2a1550" }, { tag: [t.operator, t.punctuation], color: "#5b3fa0" },
]);
const marca = StateEffect.define<{ linea: number | null; clase: string }>();
const marcas = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(d, tr) { for (const e of tr.effects) if (e.is(marca)) { const n = e.value.linea; return n == null || n < 1 || n > tr.state.doc.lines ? Decoration.none : Decoration.set([Decoration.line({ class: e.value.clase }).range(tr.state.doc.line(n).from)]); } return tr.docChanged ? Decoration.none : d; },
  provide: (f) => EditorView.decorations.from(f),
});
const SIMBOLOS: [string, string][] = [["( )", "()"], ["{ }", "{}"], ['" "', '""'], ["#", "#"], [".", "."], ["=", " = "], ["=>", " => "], [";", ";"], ["===", " === "], ["!", "!"], ["+", " + "]];
const PAREJAS = new Set(["()", "{}", '""']);

export class Editor {
  readonly el = h("div", "ven-c");
  readonly vista: EditorView;
  readonly correr: HTMLButtonElement;
  readonly lento: HTMLButtonElement;
  private idioma = new Compartment();
  private salida = h("div", "ed-o");
  private nota = h("span", "ed-x");
  private mision: { m: StoryMission; n: number; accion?: string } | null = null;
  private inicial = "";
  alCorrer: () => void = () => {};
  alCambiar: (c: string) => void = () => {};
  constructor() {
    const cab = h("div", "ed-h"), caja = h("div", "ed-c"), sim = h("div", "ed-s");
    this.correr = boton("Correr", "b95 corre", () => this.alCorrer()); this.correr.title = "Ctrl + Enter"; this.lento = boton("Paso a paso", "b95", () => void this.pasoAPaso()); const otra = boton("Empezar de cero", "b95", () => { suena.fn("tic"); this.pon(this.inicial); this.vacio(); });
    cab.append(this.correr, this.lento, otra, this.nota);
    for (const [ve, ins] of SIMBOLOS) { const b = boton(ve, "", () => this.inserta(ins)); b.setAttribute("aria-label", `Escribir ${ins.trim()}`); b.addEventListener("pointerdown", (e) => e.preventDefault()); sim.append(b); }
    const corre = () => { this.alCorrer(); return true; };
    this.vista = new EditorView({
      parent: caja, doc: "",
      extensions: [
        Prec.highest(keymap.of([{ key: "Mod-Enter", run: corre }, { key: "Ctrl-Enter", run: corre }, { key: "Tab", run: acceptCompletion }])), basicSetup, keymap.of([indentWithTab]), EditorView.lineWrapping, syntaxHighlighting(COLORES), marcas,
        tooltips({ parent: document.body, position: "fixed" }), this.idioma.of(javascript()), EditorView.contentAttributes.of({ "aria-label": "Editor de código. Ctrl + Enter lo corre.", spellcheck: "false" }),
        EditorView.updateListener.of((u) => { if (u.docChanged) { this.alCambiar(u.state.doc.toString()); if (u.transactions.some((x) => x.isUserEvent("input") || x.isUserEvent("delete"))) suena.fn("tecla"); } }),
      ],
    });
    this.el.append(cab, caja, sim, this.salida); this.vacio();
  }
  codigo() { return this.vista.state.doc.toString(); }
  pon(c: string) { this.vista.dispatch({ changes: { from: 0, to: this.vista.state.doc.length, insert: c }, selection: { anchor: c.length } }); }
  prepara(m: StoryMission, n: number, codigo: string, accion?: string) {
    this.mision = { m, n, accion }; this.inicial = m.starter; this.pon(codigo); this.vista.dispatch({ effects: this.idioma.reconfigure([javascript(), javascriptLanguage.data.of({ autocomplete: sugerencias(n) })]) }); this.vacio(); this.lento.disabled = false; this.ocupado(false);
  }
  enfoca() { this.vista.focus(); this.vista.requestMeasure(); }
  ocupado(si: boolean) { this.correr.disabled = si; this.correr.lastChild!.textContent = si ? "Corriendo" : "Correr"; }
  marca(linea: number | null, clase = "cm-errorLine") { this.vista.dispatch({ effects: marca.of({ linea, clase }) }); if (linea && linea <= this.vista.state.doc.lines) this.vista.dispatch({ effects: EditorView.scrollIntoView(this.vista.state.doc.line(linea).from, { y: "nearest", yMargin: 24 }) }); }
  private inserta(t2: string) { const v = this.vista, { from, to } = v.state.selection.main, par = PAREJAS.has(t2), sel = v.state.sliceDoc(from, to), ins = par ? t2[0] + sel + t2[1] : t2; suena.fn("tecla"); v.dispatch({ changes: { from, to, insert: ins }, selection: { anchor: from + ins.length - (par && !sel ? 1 : 0) }, userEvent: "input" }); v.focus(); }
  vacio() { this.salida.innerHTML = '<p class="vacio">Aquí sale lo que tu código muestre con console.log, y qué le falta si algo no cuadra.</p>'; }
  /** Enseña lo impreso y el veredicto. */
  resultado(logs: string[], msg?: { bien: boolean; texto: string }, error?: string) {
    const l = h("div", "ed-l"); if (!logs.length && !error) l.append(h("div", "nada", "(tu código no mostró nada)")); for (const x of logs.slice(0, 60)) l.append(Object.assign(h("div"), { textContent: x })); if (logs.length > 60) l.append(Object.assign(h("div", "nada"), { textContent: `y ${logs.length - 60} líneas más` })); if (error) l.append(Object.assign(h("div", "mal"), { textContent: error }));
    this.salida.replaceChildren(l); if (msg) { const m = h("div", `ed-m${msg.bien ? " bien" : ""}`); m.setAttribute("role", "status"); const p = h("span"); p.textContent = msg.texto; m.append(h("i", "", msg.bien ? "✓" : "!"), p); this.salida.append(m); } l.scrollTop = l.scrollHeight;
  }
  /** Repite el programa línea a línea enseñando qué guarda cada variable. */
  async pasoAPaso() {
    const M = this.mision; if (!M) return; suena.fn("tic"); this.lento.disabled = true; const cod = this.codigo(); const g: Grabacion = await grabar(cod, { mision: { id: M.m.id, historia: "diez-dias" }, accion: M.accion, maximo: 400 }).catch(() => ({ momentos: [], salida: [], error: "No se pudo grabar." })); this.lento.disabled = false;
    if (!g.momentos.length) { this.resultado(g.salida, { bien: false, texto: g.error ? `No hay pasos que enseñar: ${g.error}` : "Todavía no hay nada que correr. Escribe algo y vuelve a probar." }); if (g.lineaError) this.marca(g.lineaError); return; }
    let i = 0, auto = 0; const P = h("div", "pasos"), cab = h("div", "pa-h"), nota = h("div", "pa-n"), vars = h("div", "pa-v"), cuenta = h("span");
    const pinta = () => { const m = g.momentos[i]; this.marca(m.linea, "cm-paso"); cuenta.textContent = `Paso ${i + 1} de ${g.momentos.length}`; const ult = i === g.momentos.length - 1; nota.textContent = ult && g.error ? `Aquí se rompió: ${g.error}` : m.nota?.texto ?? (m.salida > (g.momentos[i - 1]?.salida ?? 0) ? `Muestra: ${g.salida[m.salida - 1] ?? ""}` : `Línea ${m.linea}`); vars.replaceChildren(...m.cajones.filter((c) => c.ambito !== "máquina").slice(-14).map((c) => { const b = h("b", c.nuevo || c.cambio ? "cambio" : ""), u = h("u"); u.textContent = c.nombre; b.append(u, c.valor); return b; })); if (!vars.childElementCount) vars.append(h("span", "", "Todavía no se ha guardado nada.")); };
    const va = (d: number) => { const n = Math.max(0, Math.min(g.momentos.length - 1, i + d)); if (n !== i) { i = n; suena.fn("tac"); pinta(); } else if (auto) { clearInterval(auto); auto = 0; rep.textContent = "Reproducir"; } };
    const rep = boton("Reproducir", "b95", () => { if (auto) { clearInterval(auto); auto = 0; rep.textContent = "Reproducir"; } else { if (i === g.momentos.length - 1) i = -1; auto = window.setInterval(() => va(1), 750); rep.textContent = "Pausa"; va(1); } });
    const fin = () => { clearInterval(auto); this.marca(null); this.vacio(); this.enfoca(); };
    cab.append(boton("Atrás", "b95", () => va(-1)), boton("Siguiente", "b95", () => va(1)), rep, cuenta, boton("Salir", "b95", fin)); P.append(cab, nota, vars); this.salida.replaceChildren(P); pinta(); (cab.children[1] as HTMLButtonElement).focus({ preventScroll: true });
  }
}
