// El terminal: a la izquierda lo que se está arreglando, en vivo; a la derecha el editor de la época, la salida y la tarjeta de memoria.
import { acceptCompletion, autocompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { javascript, javascriptLanguage } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { Compartment, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, keymap, tooltips, type DecorationSet } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { basicSetup } from "codemirror";
import { relato } from "../../maqueta/ui/relato";
import { grabar, type Grabacion } from "../../shared/pasos";
import type { StoryMission } from "../../stories/types";
import { concentra, son } from "../audio";
import { corrige, corrigeReto, type Veredicto } from "../codigo/corrige";
import { sugerencias } from "../codigo/palabras";
import type { Reto } from "../codigo/retos";
import { AJUSTES, boton, h, limpio, rico, teclas } from "../ui/ui";
import type { Juego, Toma } from "./nucleo";

const COLORES = HighlightStyle.define([
  { tag: t.keyword, color: "#ffffff", fontWeight: "700" }, { tag: [t.string, t.special(t.string)], color: "#6af6ff" }, { tag: [t.number, t.bool, t.null], color: "#8dff8d" }, { tag: t.comment, color: "#b6bbd8" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#ffc46a" }, { tag: [t.variableName, t.propertyName], color: "#ffff6a" }, { tag: [t.operator, t.punctuation], color: "#e6e9ff" },
]);
const marca = StateEffect.define<{ linea: number | null; clase: string }>();
const marcas = StateField.define<DecorationSet>({ create: () => Decoration.none, update(d, tr) { for (const e of tr.effects) if (e.is(marca)) { const n = e.value.linea; return n == null || n < 1 || n > tr.state.doc.lines ? Decoration.none : Decoration.set([Decoration.line({ class: e.value.clase }).range(tr.state.doc.line(n).from)]); } return tr.docChanged ? Decoration.none : d; }, provide: (f) => EditorView.decorations.from(f) });
const SIMBOLOS: [string, string][] = [["( )", "()"], ["{ }", "{}"], ["[ ]", "[]"], ['" "', '""'], ["` `", "``"], ["${ }", "${}"], [".", "."], ["=", " = "], ["===", " === "], ["<=", " <= "], ["%", " % "], ["&&", " && "], ["||", " || "], ["=>", " => "], [";", ";"]];
const PAREJAS: Record<string, number> = { "()": 1, "{}": 1, "[]": 1, '""': 1, "``": 1, "${}": 1 };

export interface Encargo {
  m?: StoryMission; n?: number; reto?: Reto; /** hacia dónde mira la ventana en vivo */ toma: Toma; rotulo: string; datos: { t: string; x: string }[];
  /** lo que pasa en el cuarto con lo que dio el código; recibe los valores de verdad */ efecto: (v: Veredicto) => Promise<void>; /** ya se resolvió: se repite por gusto */ repaso?: boolean;
}

export class Taller {
  readonly el = h("div", "taller oculto"); private mira = h("div", "mira ven"); private rot = h("div", "rotulo"); private pest = h("div", "pest"); private lib = h("div", "libc"); private sal = h("div", "sal"); private arch = h("span", "arch"); readonly vista: EditorView; private idioma = new Compartment(); private bCorre!: HTMLButtonElement; private bPaso!: HTMLButtonElement; private e: Encargo | null = null; private hoja = "encargo"; private ocupado = false; private fin: ((si: boolean) => void) | null = null; private quita: (() => void) | null = null; private fallos = 0; private auto = 0; ultimo: Veredicto | null = null;
  constructor(readonly j: Juego) {
    const izq = h("div", "izq"), lb = h("div", "lib ven alta"), ide = h("div", "ide"), barra = h("div", "barra"), ed = h("div", "ed"), simb = h("div", "simb"), acc = h("div", "acc"); this.mira.append(this.rot); this.lib.tabIndex = 0; lb.append(this.pest, this.lib); izq.append(this.mira, lb);
    const b = (x: string, f: () => void, tt: string) => { const q = h("button", "", x); q.type = "button"; q.title = tt; q.addEventListener("click", () => { son("tic"); f(); }); return q; }; barra.append(this.arch, b("<b>R</b>einiciar", () => this.reinicia(), "Vuelve al código del principio"), b("<b>S</b>alir", () => this.cierra(false), "Esc"));
    for (const [v, x] of SIMBOLOS) { const q = h("button", "", limpio(v)); q.type = "button"; q.setAttribute("aria-label", `Escribir ${x.trim()}`); q.addEventListener("pointerdown", (e) => e.preventDefault()); q.addEventListener("click", () => this.mete(x)); simb.append(q); }
    this.bCorre = boton("Ejecutar", "oro", () => void this.corre()); this.bPaso = boton("Paso a paso", "", () => void this.pasoAPaso()); acc.append(this.bCorre, this.bPaso, h("small", "", `${/Mac/.test(navigator.platform) ? "⌘" : "Ctrl"} + Enter también ejecuta`));
    const corre = () => { void this.corre(); return true; };
    this.vista = new EditorView({ parent: ed, doc: "", extensions: [Prec.highest(keymap.of([{ key: "Mod-Enter", run: corre }, { key: "Ctrl-Enter", run: corre }, { key: "F8", run: () => { void this.pasoAPaso(); return true; } }, { key: "Tab", run: acceptCompletion }])), basicSetup, keymap.of([indentWithTab]), EditorView.lineWrapping, syntaxHighlighting(COLORES), marcas, autocompletion({ icons: false }), tooltips({ parent: document.body, position: "fixed" }), this.idioma.of(javascript()), EditorView.contentAttributes.of({ "aria-label": "Editor de código", spellcheck: "false", autocorrect: "off", autocapitalize: "off" }), EditorView.updateListener.of((u) => { if (!u.docChanged || !this.e) return; const c = u.state.doc.toString(); this.j.st.data.drafts[this.clave] = c; if (u.transactions.some((x) => x.isUserEvent("input") || x.isUserEvent("delete"))) son("tecla"); })] });
    ide.append(barra, ed, simb, acc, this.sal); this.el.append(izq, ide); j.ui.capa.append(this.el);
  }
  private get clave() { return this.e!.m?.id ?? `reto.${this.e!.reto!.id}`; }
  private get ej() { const e = this.e!; return e.m ? { title: e.m.title, task: e.m.task, leccion: e.m.lesson as { title: string; body: string; example: string } | undefined, starter: e.m.starter, pistas: e.m.hints, presta: e.m.borrowed } : { title: e.reto!.titulo, task: e.reto!.texto, leccion: e.reto!.leccion, starter: e.reto!.codigo, pistas: e.reto!.pistas, presta: [] as string[] }; }
  codigo() { return this.vista.state.doc.toString(); }
  pon(c: string) { this.vista.dispatch({ changes: { from: 0, to: this.vista.state.doc.length, insert: c }, selection: { anchor: c.length } }); }
  /** Abre el terminal y espera a que se resuelva (true) o se cierre (false). */
  abre(e: Encargo): Promise<boolean> {
    const j = this.j; this.e = e; this.fallos = 0; this.ultimo = null; const d = j.st.data.drafts[this.clave], ya = e.repaso && e.m ? e.m.hints[e.m.hints.length - 1] : ""; this.hoja = e.m && !(j.st.data.attempts[this.clave] ?? 0) ? "leccion" : "encargo"; this.rot.textContent = e.rotulo; this.arch.textContent = `${e.m ? e.m.id.toUpperCase().replace("MN", "RUTINA") : e.reto!.id.toUpperCase()}.JS`;
    this.vista.dispatch({ effects: this.idioma.reconfigure([javascript(), javascriptLanguage.data.of({ autocomplete: sugerencias(e.n ?? 12) })]) }); this.pon(d || ya || this.ej.starter); this.vacio(); this.pinta(); this.el.classList.remove("oculto"); this.el.style.setProperty("--letra", String(AJUSTES.letra)); this.listo(true);
    j.modo = "taller"; concentra(true); j.ui.verHud(false); j.tomaT = e.toma; j.zona = () => { const r = this.mira.getBoundingClientRect(); return { x: r.left + 4, y: r.top + 4, w: r.width - 8, h: r.height - 8 }; }; son("abre");
    this.quita = teclas((k) => { if (document.querySelector(".velo")) return false; if (k.key === "Escape") { if (document.querySelector(".cm-tooltip-autocomplete")) return false; if (!this.ocupado) this.cierra(false); return true; } if (k.key === "Enter" && (k.metaKey || k.ctrlKey) && !this.vista.hasFocus) { void this.corre(); return true; } return false; });
    setTimeout(() => { this.vista.requestMeasure(); this.vista.focus(); }, 60); return new Promise((ok) => { this.fin = ok; });
  }
  cierra(si: boolean) { concentra(false); clearInterval(this.auto); this.quita?.(); this.quita = null; this.el.classList.add("oculto"); this.j.zona = null; this.j.tomaT = null; this.j.modo = "escena"; this.j.guarda(); (document.activeElement as HTMLElement | null)?.blur(); son(si ? "cierra" : "atras"); const f = this.fin; this.fin = null; f?.(si); }
  private reinicia() { this.pon(this.ej.starter); this.vacio(); this.vista.focus(); }
  private listo(si: boolean) { this.ocupado = !si; this.bCorre.disabled = this.bPaso.disabled = !si; this.bCorre.textContent = si ? "Ejecutar" : "Ejecutando"; }
  private mete(x: string) { const v = this.vista, { from, to } = v.state.selection.main, par = PAREJAS[x], sel = v.state.sliceDoc(from, to), ins = par ? x.slice(0, -1) + sel + x.slice(-1) : x; son("tecla"); v.dispatch({ changes: { from, to, insert: ins }, selection: { anchor: from + ins.length - (par && !sel ? 1 : 0) }, userEvent: "input" }); v.focus(); }
  private senala(l: number | null, c = "cm-malo") { this.vista.dispatch({ effects: marca.of({ linea: l, clase: c }) }); if (l && l <= this.vista.state.doc.lines) this.vista.dispatch({ effects: EditorView.scrollIntoView(this.vista.state.doc.line(l).from, { y: "nearest", yMargin: 24 }) }); }
  // ---- hojas de la izquierda
  private pinta() {
    const e = this.e!, E = this.ej, H: [string, string, boolean][] = [["encargo", "Encargo", true], ["leccion", "Lección", !!E.leccion], ["datos", "Datos", e.datos.length > 0 || E.presta.length > 0], ["pistas", "Pistas", true]]; this.pest.replaceChildren(...H.filter((x) => x[2]).map(([id, n]) => { const b = h("button", id === "pistas" && this.fallos >= 2 && !(this.j.st.data.hintsUsed[this.clave] ?? 0) ? "nuevo" : "", n); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", String(this.hoja === id)); b.addEventListener("click", () => { son("cursor"); this.hoja = id; this.pinta(); }); return b; }));
    const L = this.lib; L.scrollTop = 0; if (this.hoja === "encargo") { L.innerHTML = `<h3>${limpio(E.title)}</h3><p>${rico(E.task)}</p>`; if (E.leccion) { const b = boton("Ver la lección", "", () => { this.hoja = "leccion"; this.pinta(); }); b.style.marginTop = "14px"; L.append(b); } }
    else if (this.hoja === "leccion") { const l = E.leccion!; L.innerHTML = `<h3>${limpio(l.title)}</h3><p>${rico(l.body)}</p><pre class="ej">${limpio(l.example)}</pre>`; const b = boton("Ir al encargo", "", () => { this.hoja = "encargo"; this.pinta(); this.vista.focus(); }); b.style.marginTop = "14px"; L.append(b); }
    else if (this.hoja === "datos") { L.innerHTML = e.datos.map((d) => `<div class="dato"><b>${limpio(d.t)}</b>${rico(d.x)}</div>`).join("") + (E.presta.length ? `<div class="dato"><b>Ya existe, puedes usarlo</b>${E.presta.map((p) => { const [a, ...r] = p.split(":"); return `<code>${limpio(a)}</code>${r.length ? `: ${limpio(r.join(":").trim())}` : ""}`; }).join("<br>")}</div>` : ""); }
    else { const u = Math.min(E.pistas.length, this.j.st.data.hintsUsed[this.clave] ?? 0); L.innerHTML = (u ? "" : "<p>Las pistas van de menos a más. La última es la solución completa.</p>") + E.pistas.slice(0, u).map((p, i) => `<div class="pista"><b>Pista ${i + 1}</b><br>${i === E.pistas.length - 1 || /\n/.test(p) ? `<pre class="ej">${limpio(p)}</pre>` : rico(p.includes("`") ? p : limpio2(p))}</div>`).join(""); if (u < E.pistas.length) L.append(boton(u === E.pistas.length - 1 ? "Ver la solución" : u ? "Otra pista" : "Ver una pista", "", () => { this.j.st.data.hintsUsed[this.clave] = u + 1; this.pinta(); this.lib.scrollTop = 9999; })); else if (E.pistas.length) L.append(boton("Ponerla en el editor", "", () => { const p = E.pistas[E.pistas.length - 1]; if (/\n/.test(p) || !this.e!.reto) this.pon(p); else this.ui("Copia esa línea en su sitio."); this.vista.focus(); })); }
  }
  private ui(x: string) { this.j.ui.aviso(x); }
  // ---- salida
  vacio() { clearInterval(this.auto); this.senala(null); this.sal.innerHTML = '<p class="vacio">Aquí sale lo que muestre tu código con console.log y qué le falta, si algo no cuadra.</p>'; }
  private resultado(v: Veredicto) { this.sal.replaceChildren(...v.logs.slice(0, 60).map((x) => { const d = h("div", "l"); d.textContent = x; return d; })); if (!v.logs.length) this.sal.append(h("div", "vacio", "(tu código no mostró nada)")); const m = h("div", `ver${v.bien ? " bien" : ""}`, `<b>${v.bien ? "Bien" : v.linea ? `Línea ${v.linea}` : "Todavía no"}</b>${rico(v.texto.includes("`") ? v.texto : limpio2(v.texto))}${v.asi ? `<br>Quedaría así: <code>${limpio(v.asi)}</code>` : ""}`); m.setAttribute("role", "status"); this.sal.append(m); this.sal.scrollTop = this.sal.scrollHeight; }
  async corre() {
    if (this.ocupado || !this.e) return; const e = this.e, d = this.j.st.data; this.vacio(); this.listo(false); son("corre"); d.attempts[this.clave] = (d.attempts[this.clave] ?? 0) + 1; const c = this.codigo(), v = await (e.m ? corrige(e.m, c) : corrigeReto(e.reto!, c)); this.ultimo = v; this.resultado(v); if (!v.bien) { this.fallos++; son("mal"); if (v.linea) this.senala(v.linea); }
    await e.efecto(v); this.j.guarda(); this.listo(true); if (v.bien) { const b = boton("Continuar", "oro", () => this.cierra(true)), f = h("div"); f.style.cssText = "margin-top:10px;display:flex;justify-content:flex-end"; f.append(b); this.sal.append(f); this.sal.scrollTop = this.sal.scrollHeight; b.focus({ preventScroll: true }); } else { if (this.fallos === 2) this.pinta(); this.vista.focus(); }
  }
  /** La tarjeta de memoria: quince bloques, uno por variable, y el programa línea por línea. */
  async pasoAPaso() {
    const e = this.e; if (!e || this.ocupado) return; son("tic"); this.bPaso.disabled = true; const cod = this.codigo(), g: Grabacion = await grabar(cod, e.m ? { mision: { id: e.m.id, historia: "medianoche" }, maximo: 500 } : { globals: { hoy: 1999 }, previo: e.reto!.id === "nacimientos" ? "function anioCompleto(a) { return a <= 49 ? 2000 + a : 1900 + a; }" : "", maximo: 400 }).catch(() => ({ momentos: [], salida: [], error: "No se pudo grabar." })); this.bPaso.disabled = false;
    if (!g.momentos.length) { this.resultado({ bien: false, texto: g.error ? `No hay pasos que enseñar: ${g.error}` : "Todavía no hay nada que recorrer. Escribe algo y vuelve a probar.", logs: g.salida, outs: [], linea: g.lineaError }); if (g.lineaError) this.senala(g.lineaError); return; }
    let i = 0; clearInterval(this.auto); this.auto = 0; const P = h("div", "pasos"), M = h("div", "mando"), D = h("div", "dice"), T = h("div", "tarjeta"), cu = h("span"), ls = cod.split("\n");
    const pinta = () => { const m = g.momentos[i]; this.senala(m.linea, "cm-paso"); cu.textContent = `Paso ${i + 1} de ${g.momentos.length}`; if (i === g.momentos.length - 1 && g.error) D.textContent = `Aquí se rompió: ${g.error}`; else D.innerHTML = relato(g, i, ls[m.linea - 1] ?? ""); const V = m.cajones.filter((c) => c.ambito !== "máquina").slice(-15); T.replaceChildren(...Array.from({ length: 15 }, (_, k) => { const c = V[k], b = h("div", c ? `hay${c.nuevo || c.cambio ? " cambio" : ""}` : ""); if (c) { const n = h("b"), u = h("u"); n.textContent = c.nombre; u.textContent = c.valor; b.title = `${c.nombre} = ${c.valor}`; b.append(n, u); } return b; })); };
    const va = (d: number) => { const n = Math.max(0, Math.min(g.momentos.length - 1, i + d)); if (n !== i) { i = n; son("cursor"); pinta(); } else if (this.auto) { clearInterval(this.auto); this.auto = 0; rep.textContent = "Reproducir"; } };
    const rep = boton("Reproducir", "", () => { if (this.auto) { clearInterval(this.auto); this.auto = 0; rep.textContent = "Reproducir"; } else { if (i === g.momentos.length - 1) i = -1; this.auto = window.setInterval(() => va(1), 750); rep.textContent = "Pausa"; va(1); } });
    const sig = boton("Siguiente", "", () => va(1)); M.append(boton("Atrás", "", () => va(-1)), sig, rep, boton("Terminar", "", () => { this.vacio(); this.vista.focus(); }), cu); P.append(M, D, T); this.sal.replaceChildren(P); pinta(); sig.focus({ preventScroll: true });
  }
}
/** Pone en letra de código lo que parece código dentro de una frase. */
const limpio2 = (x: string) => x.replace(/(\b[A-Za-z_]\w*\([^()]*\)(?:\.\w+\([^()]*\))*|\b(?:undefined|NaN|return|console\.log)\b|!==|===|<=)/g, "`$1`");
