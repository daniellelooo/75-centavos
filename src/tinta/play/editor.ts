// El editor del teletipo: CodeMirror de verdad (deshacer, pegar, tildes, autocompletado) escrito sobre el papel continuo.
import { acceptCompletion } from "@codemirror/autocomplete";
import { indentWithTab, insertNewlineAndIndent } from "@codemirror/commands";
import { sql, SQLDialect, SQLite } from "@codemirror/lang-sql";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, placeholder, type DecorationSet } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";

// cinta bicolor: lo que entiende la máquina en color, lo demás en negro
const ribbon = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.definitionKeyword], color: "var(--calida-texto)", fontWeight: "700" }, { tag: [t.string, t.special(t.string)], color: "var(--fria-texto)", fontWeight: "700" }, { tag: [t.number, t.bool, t.null], color: "var(--fria-texto)", fontWeight: "700" },
  { tag: t.comment, color: "#6d5f52" }, { tag: [t.name, t.operator, t.punctuation, t.typeName], color: "var(--negro)" },
]);
// las funciones de resumen también son palabras de la máquina
const dialect = SQLDialect.define({ ...SQLite.spec, keywords: `${SQLite.spec.keywords ?? ""} sum avg min max count` });
const mark = StateEffect.define<number | null>();
const wrong = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(d, tr) { for (const e of tr.effects) if (e.is(mark)) return e.value && e.value <= tr.state.doc.lines ? Decoration.set([Decoration.line({ class: "cm-mal" }).range(tr.state.doc.line(e.value).from)]) : Decoration.none; return tr.docChanged ? Decoration.none : d; },
  provide: (f) => EditorView.decorations.from(f),
});
export interface Editor { view: EditorView; code(): string; set(t: string): void; insert(t: string): void; error(line: number | null): void }

export function makeEditor(parent: HTMLElement, doc: string, schema: Record<string, string[]>, on: { run(): void; change(t: string): void; key(): void }, label = "Papel del teletipo: escribe aquí la consulta"): Editor {
  const view = new EditorView({
    parent, doc,
    extensions: [
      // Entrar siempre baja de línea: las sugerencias se aceptan con Tab, para que no se coman el salto
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (on.run(), true) }, { key: "Ctrl-Enter", run: () => (on.run(), true) }, { key: "Tab", run: acceptCompletion }, { key: "Enter", run: insertNewlineAndIndent }, { key: "Escape", run: (v) => { v.contentDOM.blur(); return true; } }])),
      basicSetup, keymap.of([indentWithTab]), sql({ dialect, schema, upperCaseKeywords: true }), syntaxHighlighting(ribbon), wrong, EditorView.lineWrapping, placeholder("Escribe aquí…"),
      EditorView.contentAttributes.of({ "aria-label": label, autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
      EditorView.updateListener.of((u) => { if (u.docChanged) { on.change(u.state.doc.toString()); on.key(); } }),
    ],
  });
  view.dispatch({ selection: { anchor: view.state.doc.length } });
  return {
    view, code: () => view.state.doc.toString(),
    set: (x) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: x }, selection: { anchor: x.length } }),
    insert(x) {
      // las palabras entran con su espacio; las parejas de comillas o paréntesis dejan el cursor dentro
      const s = view.state.selection.main, before = view.state.sliceDoc(Math.max(0, s.from - 1), s.from), pair = x === "' '" || x === "( )", word = /^[A-Z]/.test(x), txt = pair ? x.replace(" ", "") : (word && before && !/[\s(]/.test(before) ? " " : "") + x + (word ? " " : x === "," ? " " : "");
      view.dispatch({ changes: { from: s.from, to: s.to, insert: txt }, selection: { anchor: s.from + (pair ? 1 : txt.length) }, scrollIntoView: true }); view.focus();
    },
    error: (line) => view.dispatch({ effects: mark.of(line) }),
  };
}
