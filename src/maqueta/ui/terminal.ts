// La terminal: el editor vive dentro del cristal del monitor de la maqueta.
import { EditorView, basicSetup } from "codemirror";
import { keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import type { Mission } from "../../game/types";
import { stageOf } from "../../game/stage";
import { snd } from "../audio/sound";
import { persist, save } from "../game/progress";
import { execute, type Verdict } from "../game/execute";
import { el, esc, rich, wait } from "./ui";

const amber = HighlightStyle.define([
  { tag: t.keyword, color: "#fff0c2" }, { tag: [t.number, t.bool, t.null], color: "#9bd8ff" }, { tag: [t.string, t.special(t.string)], color: "#b6eba0" },
  { tag: t.comment, color: "#b9773a" }, { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#ffd98f" },
  { tag: t.operator, color: "#ff9d55" }, { tag: [t.variableName, t.propertyName], color: "#ffbe3d" }, { tag: t.punctuation, color: "#e3a052" },
]);

export interface Rect { x: number; y: number; w: number; h: number }
export interface Terminal {
  /** Dónde está el cristal del monitor en pantalla, en cada fotograma. */
  place(r: Rect): void;
  /** El veredicto al aprobar, o null si se levanta. */
  done: Promise<Verdict | null>;
  destroy(): void;
  /** Pruebas y demostración: contesta la predicción si la hay, escribe la solución y ejecuta. */
  solve(fast: boolean): Promise<void>;
}

export function openTerminal(m: Mission, onRun: (v: Verdict) => void): Terminal {
  const doc = stageOf(m.id).pickup?.doc;
  const scr = el("cristal", `
    <p class="tarea">${rich(m.task)}</p>
    <div class="editor"></div>
    <div class="mandos"><button class="run">Ejecutar</button><button class="hint">Pista</button><button class="quit">Levantarse</button></div>
    <div class="salida" role="log"><p class="tenue">Escribe el código y pulsa Ejecutar, o Ctrl + Enter.</p></div>`);
  const papers = el("papeles", `
    ${doc ? `<section class="factura"><h2>${esc(doc.title)}</h2><p>${esc(doc.body).replace(/\n/g, "<br>")}</p></section>` : ""}
    <section class="manual"><h2>${esc(m.lesson.title)}</h2><p>${rich(m.lesson.body)}</p><pre>${esc(m.lesson.example)}</pre></section>`);
  const out = scr.querySelector<HTMLDivElement>(".salida")!, runBtn = scr.querySelector<HTMLButtonElement>(".run")!;
  let resolve!: (v: Verdict | null) => void, busy = false;
  const done = new Promise<Verdict | null>((r) => (resolve = r));
  const run = async () => {
    if (busy) return; busy = true; runBtn.disabled = true; snd.tecla();
    save.attempts[m.id] = (save.attempts[m.id] ?? 0) + 1; persist();
    const v = await execute(m, view.state.doc.toString());
    out.innerHTML = v.logs.map((l) => `<p class="log">${esc(l)}</p>`).join("") + `<p class="${v.pass ? "ok" : "mal"}">${rich(v.feedback)}</p>`;
    onRun(v); if (v.pass) { snd.bien(); await wait(1300); resolve(v); return; }
    snd.mal(); scr.classList.remove("falla"); void scr.offsetWidth; scr.classList.add("falla");
    busy = false; runBtn.disabled = false; view.focus();
  };
  const view = new EditorView({
    doc: save.drafts[m.id] ?? m.starter + "\n", parent: scr.querySelector(".editor")!,
    extensions: [
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { void run(); return true; } }, { key: "Ctrl-Enter", run: () => { void run(); return true; } }])),
      basicSetup, keymap.of([indentWithTab]), javascript(), syntaxHighlighting(amber), EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Editor de código" }),
      EditorView.updateListener.of((u) => { if (u.docChanged) { snd.tecla(); save.drafts[m.id] = u.state.doc.toString(); persist(); } }),
    ],
  });
  view.dispatch({ selection: { anchor: view.state.doc.length } });
  runBtn.onclick = () => void run();
  scr.querySelector<HTMLButtonElement>(".hint")!.onclick = () => { const n = Math.min((save.hintsUsed[m.id] ?? 0) + 1, m.hints.length); save.hintsUsed[m.id] = n; persist(); out.innerHTML = `<p class="pista">${rich(m.hints[n - 1]).replace(/\n/g, "<br>")}</p>`; view.focus(); };
  scr.querySelector<HTMLButtonElement>(".quit")!.onclick = () => resolve(null);
  const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) resolve(null); };
  window.addEventListener("keydown", key);
  requestAnimationFrame(() => { scr.classList.add("on"); papers.classList.add("on"); view.focus(); });
  return {
    done,
    place(r) { Object.assign(scr.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }); papers.style.left = `${r.x + r.w * 1.17}px`; },
    async solve(fast) { const code = m.hints[m.hints.length - 1]; view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: fast ? code : "" } }); if (!fast) for (const ch of code) { view.dispatch(view.state.replaceSelection(ch)); await wait(30); } await wait(fast ? 100 : 400); void run(); },
    destroy() { window.removeEventListener("keydown", key); scr.classList.remove("on"); papers.classList.remove("on"); setTimeout(() => { view.destroy(); scr.remove(); papers.remove(); }, 350); },
  };
}
