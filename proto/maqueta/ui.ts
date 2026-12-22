// Lo poco que se dibuja encima de la maqueta: tarjeta de diálogo, objetivo, etiqueta y terminal.
import { EditorView, basicSetup } from "codemirror";
import { keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { M1, PICKUP, execute, type Line, type Verdict } from "../shared/core";
import { TIMEOUT_ERROR } from "../../src/game/errors";
import { snd } from "./sound";

const root = document.querySelector<HTMLDivElement>("#ui")!;
export const el = (cls: string, html = "", tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; root.append(e); return e; };
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
const rich = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const NAMES: Record<string, string> = { ruth: "Ruth", sam: "Sam" };

const card = el("tarjeta"), goalEl = el("objetivo"), tag = el("etiqueta");
card.hidden = goalEl.hidden = tag.hidden = true;
goalEl.setAttribute("role", "status"); card.setAttribute("aria-live", "polite");

let advance: (() => void) | null = null;
export const isTalking = () => advance !== null;
export const pressAdvance = () => advance?.();

/** Una línea en la tarjeta. Con el primer toque se completa; con el segundo, sigue. */
export async function say(line: Line, auto: boolean): Promise<void> {
  const name = NAMES[line.who] ?? "";
  card.className = `tarjeta ${line.who}`;
  card.innerHTML = `${name ? `<b>${name}</b>` : ""}<p><span class="v"></span><span class="r"></span></p>${auto ? "" : "<kbd>Espacio</kbd>"}`;
  card.hidden = false;
  const v = card.querySelector(".v")!, r = card.querySelector(".r")!;
  let done = false, skip = false;
  const next = new Promise<void>((res) => { advance = () => (done ? res() : void (skip = true)); });
  for (let i = 0; i <= line.text.length && !skip; i += auto ? 3 : 1) {
    v.textContent = line.text.slice(0, i); r.textContent = line.text.slice(i);
    if (i % 3 === 0 && line.who !== "narrador") snd.voz(line.who);
    await wait(auto ? 16 : 19);
  }
  v.textContent = line.text; r.textContent = ""; done = true; card.classList.add("lista");
  await (auto ? wait(420 + line.text.length * 7) : next);
  advance = null; card.hidden = true;
}

export function goal(text: string | null): void {
  goalEl.hidden = !text; if (!text) return;
  goalEl.textContent = text; goalEl.classList.remove("entra"); void goalEl.offsetWidth; goalEl.classList.add("entra");
}
export function showTag(label: string | null, x = 0, y = 0): void {
  tag.hidden = !label; if (!label) return;
  if (tag.dataset.l !== label) { tag.dataset.l = label; tag.innerHTML = `<kbd>E</kbd>${esc(label)}`; }
  tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
}

const amber = HighlightStyle.define([
  { tag: t.keyword, color: "#fff0c2" }, { tag: [t.number, t.bool, t.null], color: "#9bd8ff" }, { tag: [t.string, t.special(t.string)], color: "#b6eba0" },
  { tag: t.comment, color: "#b9773a" }, { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#ffd98f" },
  { tag: t.operator, color: "#ff9d55" }, { tag: [t.variableName, t.propertyName], color: "#ffbe3d" }, { tag: t.punctuation, color: "#e3a052" },
]);

export interface Rect { x: number; y: number; w: number; h: number }
export interface Terminal { place(r: Rect): void; done: Promise<Verdict | null>; destroy(): void; type(code: string): Promise<void>; run(): Promise<void> }

/** La terminal, encajada en el cristal del monitor de la maqueta. */
export function openTerminal(onRun: (v: Verdict) => void): Terminal {
  const scr = el("cristal", `
    <p class="tarea">${rich(M1.task)}</p>
    <div class="editor"></div>
    <div class="mandos"><button class="run">Ejecutar</button><button class="hint">Pista</button><button class="quit">Levantarse</button></div>
    <div class="salida" role="log"><p class="tenue">Escribe el código y pulsa Ejecutar, o Ctrl + Enter.</p></div>`);
  const [, ...body] = PICKUP.doc!.body.split("\n");
  const papers = el("papeles", `
    <section class="factura"><h2>${esc(PICKUP.doc!.title)}</h2><p>${esc(PICKUP.doc!.body.split("\n")[0])}</p><strong>${esc(body.join(" ").replace(/\.{3,}/, ""))}</strong></section>
    <section class="manual"><h2>${esc(M1.lesson.title)}</h2>${M1.lesson.body.split(/(?<=\.) (?=Para |Ese |Los )/).map((p) => `<p>${rich(p)}</p>`).join("")}<pre>${esc(M1.lesson.example)}</pre></section>`);
  const out = scr.querySelector<HTMLDivElement>(".salida")!, runBtn = scr.querySelector<HTMLButtonElement>(".run")!;
  let resolve!: (v: Verdict | null) => void, busy = false, hint = 0;
  const done = new Promise<Verdict | null>((r) => (resolve = r));
  const run = async () => {
    if (busy) return; busy = true; runBtn.disabled = true; snd.tecla();
    out.innerHTML = `<p class="tenue">Ejecutando...</p>`;
    const code = view.state.doc.toString();
    let v = await execute(M1, code);
    // sin bucles no puede quedarse colgado: si se agotó el tiempo fue el arranque del ejecutor
    for (let i = 0; i < 3 && !v.pass && v.feedback.startsWith(TIMEOUT_ERROR.title) && !/\b(for|while|do)\b/.test(code); i++) v = await execute(M1, code);
    out.innerHTML = v.logs.map((l) => `<p class="log">${esc(l)}</p>`).join("") + `<p class="${v.pass ? "ok" : "mal"}">${rich(v.feedback)}</p>`;
    onRun(v); if (v.pass) { snd.bien(); await wait(1300); resolve(v); return; }
    snd.mal(); scr.classList.remove("falla"); void scr.offsetWidth; scr.classList.add("falla");
    busy = false; runBtn.disabled = false; view.focus();
  };
  const view = new EditorView({
    doc: M1.starter + "\n", parent: scr.querySelector(".editor")!,
    extensions: [
      Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { void run(); return true; } }, { key: "Ctrl-Enter", run: () => { void run(); return true; } }])),
      basicSetup, keymap.of([indentWithTab]), javascript(), syntaxHighlighting(amber), EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Editor de código" }),
      EditorView.updateListener.of((u) => { if (u.docChanged) snd.tecla(); }),
    ],
  });
  view.dispatch({ selection: { anchor: view.state.doc.length } });
  runBtn.onclick = () => void run();
  scr.querySelector<HTMLButtonElement>(".hint")!.onclick = () => { out.innerHTML = `<p class="pista">${rich(M1.hints[hint]).replace(/\n/g, "<br>")}</p>`; hint = Math.min(hint + 1, M1.hints.length - 1); view.focus(); };
  scr.querySelector<HTMLButtonElement>(".quit")!.onclick = () => resolve(null);
  const key = (e: KeyboardEvent) => { if (e.key === "Escape" && !busy) resolve(null); };
  window.addEventListener("keydown", key);
  void execute(M1, ""); // deja el ejecutor cargado antes de la primera prueba
  requestAnimationFrame(() => { scr.classList.add("on"); papers.classList.add("on"); view.focus(); });
  return {
    done, run,
    place(r) { Object.assign(scr.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` }); papers.style.left = `${r.x + r.w * 1.17}px`; },
    async type(code) { view.dispatch({ changes: { from: 0, to: view.state.doc.length } }); for (const ch of code) { view.dispatch(view.state.replaceSelection(ch)); await wait(ch === "\n" ? 130 : 34); } },
    destroy() { window.removeEventListener("keydown", key); scr.classList.remove("on"); papers.classList.remove("on"); setTimeout(() => { view.destroy(); scr.remove(); papers.remove(); }, 350); },
  };
}
