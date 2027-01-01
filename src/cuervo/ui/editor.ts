// El editor: escribir, marcar la línea que falla y repasar el programa paso a paso.
import { acceptCompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Compartment, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, tooltips, type DecorationSet } from "@codemirror/view";
import { highlightCode, tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { suena } from "../audio";
import { sugerencias } from "./palabras";
import { h } from "./ui";

const COLORES = HighlightStyle.define([
  { tag: t.keyword, color: "#a3242b", fontWeight: "700" }, { tag: [t.string, t.special(t.string)], color: "#17654a" }, { tag: [t.number, t.bool, t.null], color: "#1f5fae" }, { tag: t.comment, color: "#6b788c", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#855708", fontWeight: "600" }, { tag: [t.variableName, t.propertyName], color: "#14203f" }, { tag: [t.operator, t.punctuation], color: "#4a5b76" },
]);
/** Un trozo de código con los mismos colores del editor. */
export function colorea(cod: string): HTMLElement { const p = h("pre", "cod"); highlightCode(cod, javascriptLanguage.parser.parse(cod), COLORES, (x, c) => { if (c) { const s = h("span", c); s.textContent = x; p.append(s); } else p.append(x); }, () => p.append("\n")); return p; }
const marca = StateEffect.define<{ linea: number | null; clase: string }>();
const marcas = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(d, tr) { for (const e of tr.effects) if (e.is(marca)) { const n = e.value.linea; return n == null || n < 1 || n > tr.state.doc.lines ? Decoration.none : Decoration.set([Decoration.line({ class: e.value.clase }).range(tr.state.doc.line(n).from)]); } return tr.docChanged ? Decoration.none : d; },
  provide: (f) => EditorView.decorations.from(f),
});
const SIMBOLOS: [string, string][] = [["( )", "()"], ["{ }", "{}"], ["[ ]", "[]"], ['" "', '""'], [";", ";"], ["=", " = "], ["===", " === "], ["!==", " !== "], ["+=", " += "], ["%", " % "], ["=>", " => "], ["||", " || "]], PAREJAS = new Set(["()", "{}", "[]", '""']);
export class Editor {
  readonly el = h("div", "ed"); readonly vista: EditorView; private idioma = new Compartment(); alCorrer: () => void = () => {}; alCambiar: (c: string) => void = () => {};
  constructor() {
    const caja = h("div", "ed-c"), sim = h("div", "ed-s"); for (const [ve, ins] of SIMBOLOS) { const b = h("button"); b.type = "button"; b.textContent = ve; b.setAttribute("aria-label", `Escribir ${ins.trim()}`); b.addEventListener("pointerdown", (e) => e.preventDefault()); b.addEventListener("click", () => this.inserta(ins)); sim.append(b); } const corre = () => { this.alCorrer(); return true; };
    this.vista = new EditorView({ parent: caja, doc: "", extensions: [Prec.highest(keymap.of([{ key: "Mod-Enter", run: corre }, { key: "Ctrl-Enter", run: corre }, { key: "Tab", run: acceptCompletion }])), basicSetup, keymap.of([indentWithTab]), EditorView.lineWrapping, syntaxHighlighting(COLORES), marcas, tooltips({ parent: document.body, position: "fixed" }), this.idioma.of(javascript()), EditorView.contentAttributes.of({ "aria-label": "Editor de código. Ctrl y Enter lo prueban.", spellcheck: "false" }), EditorView.updateListener.of((u) => { if (u.docChanged) { this.alCambiar(u.state.doc.toString()); if (u.transactions.some((x) => x.isUserEvent("input") || x.isUserEvent("delete"))) suena("tecla"); } })] });
    this.el.append(caja, sim);
  }
  codigo(): string { return this.vista.state.doc.toString(); }
  pon(c: string): void { this.vista.dispatch({ changes: { from: 0, to: this.vista.state.doc.length, insert: c }, selection: { anchor: c.length } }); }
  prepara(n: number, c: string): void { this.pon(c); this.vista.dispatch({ effects: this.idioma.reconfigure([javascript(), javascriptLanguage.data.of({ autocomplete: sugerencias(n) })]) }); }
  enfoca(): void { this.vista.focus(); this.vista.requestMeasure(); }
  marca(linea: number | null, clase = "cm-falla"): void { this.vista.dispatch({ effects: marca.of({ linea, clase }) }); if (linea && linea <= this.vista.state.doc.lines) this.vista.dispatch({ effects: EditorView.scrollIntoView(this.vista.state.doc.line(linea).from, { y: "nearest", yMargin: 24 }) }); }
  private inserta(x: string): void { const v = this.vista, { from, to } = v.state.selection.main, par = PAREJAS.has(x), sel = v.state.sliceDoc(from, to), ins = par ? x[0] + sel + x[1] : x; suena("tecla"); v.dispatch({ changes: { from, to, insert: ins }, selection: { anchor: from + ins.length - (par && !sel ? 1 : 0) }, userEvent: "input" }); v.focus(); }
}
