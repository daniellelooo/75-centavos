// El editor que vive dentro del tubo: colores de fósforo, línea del error y marca de lo que se ha cambiado.
import { acceptCompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Prec, StateEffect, StateField, type EditorState } from "@codemirror/state";
import { Decoration, EditorView, keymap, tooltips, type DecorationSet } from "@codemirror/view";
import { highlightCode, tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { MISSIONS } from "../../game/missions";
import type { Mission } from "../../game/types";
import { vocabFor } from "../../game/vocab";

const amber = HighlightStyle.define([
  { tag: t.keyword, color: "#fff0c2" }, { tag: [t.number, t.bool, t.null], color: "#9bd8ff" }, { tag: [t.string, t.special(t.string)], color: "#b6eba0" },
  { tag: t.comment, color: "#d2964f" }, { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#ffd98f" },
  { tag: t.operator, color: "#ff9d55" }, { tag: [t.variableName, t.propertyName], color: "#ffbe3d" }, { tag: t.punctuation, color: "#e8ae66" },
]);

/** El mismo código coloreado, renglón a renglón, para enseñarlo fuera del editor. */
export function pinta(code: string): string[] {
  const out = [""], e = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
  highlightCode(code, javascriptLanguage.parser.parse(code), amber, (s, cls) => { out[out.length - 1] += cls ? `<span class="${cls}">${e(s)}</span>` : e(s); }, () => void out.push(""));
  return out;
}

const markError = StateEffect.define<number | null>();
const errorLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(deco, tr) {
    for (const e of tr.effects) if (e.is(markError)) {
      if (e.value == null || e.value < 1 || e.value > tr.state.doc.lines) return Decoration.none;
      return Decoration.set([Decoration.line({ class: "cm-errorLine" }).range(tr.state.doc.line(e.value).from)]);
    }
    return tr.docChanged ? Decoration.none : deco;
  },
  provide: (f) => EditorView.decorations.from(f),
});

/** En un programa que ya venía escrito, las líneas que no estaban en el original llevan una marca al margen. */
function changes(original: string) {
  const known = new Set(original.split("\n").map((l) => l.trim()));
  const mark = (s: EditorState): DecorationSet => {
    const out = [];
    for (let i = 1; i <= s.doc.lines; i++) { const l = s.doc.line(i); if (l.text.trim() && !known.has(l.text.trim())) out.push(Decoration.line({ class: "cm-cambio" }).range(l.from)); }
    return Decoration.set(out);
  };
  return StateField.define<DecorationSet>({ create: mark, update: (d, tr) => (tr.docChanged ? mark(tr.state) : d), provide: (f) => EditorView.decorations.from(f) });
}

export interface Editor {
  view: EditorView;
  code(): string;
  set(code: string): void;
  error(line: number | null): void;
  /** Escribe en el cursor; en los pares, deja el cursor dentro. */
  insert(text: string): void;
}

export function makeEditor(parent: HTMLElement, m: Mission, doc: string, on: { run(): void; change(code: string): void }): Editor {
  const run = () => { on.run(); return true; };
  const view = new EditorView({
    doc, parent,
    extensions: [
      Prec.highest(keymap.of([{ key: "Mod-Enter", run }, { key: "Ctrl-Enter", run }, { key: "Tab", run: acceptCompletion }, { key: "Ctrl-'", run: (v) => { v.dispatch(v.state.replaceSelection("`")); return true; } }])),
      basicSetup, keymap.of([indentWithTab]), EditorView.lineWrapping, syntaxHighlighting(amber), errorLine,
      ...(m.kind === "fix" || m.kind === "predict" ? [changes(m.starter)] : []),
      // el cristal recorta lo que se sale: el menú de sugerencias va por fuera
      tooltips({ parent: document.body, position: "fixed" }),
      javascript(), javascriptLanguage.data.of({ autocomplete: vocabFor(MISSIONS.indexOf(m)) }),
      EditorView.contentAttributes.of({ "aria-label": "Editor de código", "aria-describedby": "ayuda-editor", spellcheck: "false" }),
      EditorView.updateListener.of((u) => { if (u.docChanged) on.change(u.state.doc.toString()); }),
    ],
  });
  view.dispatch({ selection: { anchor: view.state.doc.length } });
  return {
    view,
    code: () => view.state.doc.toString(),
    set: (code) => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code }, selection: { anchor: code.length } }),
    error(line) {
      view.dispatch({ effects: markError.of(line) });
      if (line && line <= view.state.doc.lines) view.dispatch({ effects: EditorView.scrollIntoView(view.state.doc.line(line).from, { y: "nearest", yMargin: 20 }) });
    },
    insert(text) {
      const { from, to } = view.state.selection.main, back = ["${}", "{}", "[]", "()"].includes(text) ? 1 : 0, ins = text === "=>" ? " => " : text;
      view.dispatch({ changes: { from, to, insert: ins }, selection: { anchor: from + ins.length - back } }); view.focus();
    },
  };
}
