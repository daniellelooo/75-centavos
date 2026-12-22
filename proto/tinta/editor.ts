// El editor real (CodeMirror) metido en la pantalla dibujada.
import { EditorView, basicSetup } from "codemirror";
import { keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
const tinta = HighlightStyle.define([
  { tag: t.keyword, color: "#f3e8cf" }, { tag: [t.number, t.bool, t.null], color: "#9fc6e6" }, { tag: [t.string, t.special(t.string)], color: "#9fc6e6" },
  { tag: t.comment, color: "#b98a4a" }, { tag: [t.function(t.variableName), t.function(t.propertyName), t.variableName, t.propertyName], color: "#ffb13d" }, { tag: [t.operator, t.punctuation], color: "#f3e8cf" },
]);
export function editor(parent: HTMLElement, doc: string, run: () => void, key: () => void) {
  const v = new EditorView({
    parent, doc,
    extensions: [
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => (run(), true) }])),
      basicSetup, keymap.of([indentWithTab]), javascript(), syntaxHighlighting(tinta),
      EditorView.contentAttributes.of({ "aria-label": "Editor de código" }),
      EditorView.updateListener.of((u) => { if (u.docChanged) key(); }),
      EditorView.theme({
        "&": { height: "100%", backgroundColor: "transparent", color: "#ffb13d", fontSize: "inherit" }, "&.cm-focused": { outline: "none" },
        ".cm-scroller": { fontFamily: "VT323, monospace", lineHeight: "1.25" }, ".cm-gutters": { backgroundColor: "transparent", color: "#b98a4a", border: "none" },
        ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "rgba(255,177,61,.10)" }, ".cm-cursor": { borderLeft: "0.55em solid #ffb13d" },
        "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#3c6690 !important" }, ".cm-foldGutter": { display: "none" },
        ".cm-tooltip": { backgroundColor: "#14100f", color: "#f3e8cf", border: "2px solid #ffb13d" }, ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "#ffb13d", color: "#14100f" },
      }, { dark: true }),
    ],
  });
  v.dispatch({ selection: { anchor: v.state.doc.length } });
  return v;
}
