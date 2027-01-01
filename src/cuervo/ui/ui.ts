// Lo que va encima del libro: la tira donde se lee, las opciones, los avisos y los papeles sueltos. Todo es papel
// recortado con el canto blanco, como lo de debajo.
import { habla, suena } from "../audio";
import { GENTE, SENAS, type Quien } from "../gente";
import { azar } from "../papel/tinta";

export function h<K extends keyof HTMLElementTagNameMap>(t: K, c = "", html = ""): HTMLElementTagNameMap[K] { const e = document.createElement(t); if (c) e.className = c; if (html) e.innerHTML = html; return e; }
const esc = (t: string) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
/** Texto con `código` y **fuerte**. */
export const formato = (t: string) => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
/** Un título en letras recortadas, cada una con su torcedura. */
export function letras(t: string, px = 96, k = "var(--tinta)"): HTMLElement { const s = h("span", "letras"); s.setAttribute("aria-label", t); s.style.setProperty("--px", `${px}px`); s.style.setProperty("--k", k); const r = azar(t.length * 7 + 1); for (const l of t) { const i = h("i"); i.textContent = l; i.setAttribute("aria-hidden", "true"); i.style.setProperty("--r", `${((r() - 0.5) * 7).toFixed(1)}deg`); i.style.setProperty("--y", `${((r() - 0.5) * 8).toFixed(1)}px`); s.append(i); } return s; }
let semilla = 3;
/** Fondo de papel cortado a tijera: los bordes nunca salen rectos del todo. */
export function papel<E extends HTMLElement>(el: E, cls = ""): E {
  const f = h("i", `fd ${cls}`), d = h("i"), s = semilla++ * 7; f.append(d); el.prepend(f); f.setAttribute("aria-hidden", "true");
  const corta = () => { const w = el.offsetWidth, a = el.offsetHeight; if (!w || !a) return; const r = azar(s), p: string[] = [], lado = (x0: number, y0: number, x1: number, y1: number) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 110)), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; for (let i = 0; i < n; i++) { const t = i ? (i + (r() - 0.5) * 0.5) / n : 0, j = r() * (i ? 2.1 : 1.2); p.push(`${(x0 + (x1 - x0) * t + nx * j).toFixed(1)}px ${(y0 + (y1 - y0) * t + ny * j).toFixed(1)}px`); } }; lado(0, 0, w, 0); lado(w, 0, w, a); lado(w, a, 0, a); lado(0, a, 0, 0); d.style.clipPath = `polygon(${p.join(",")})`; };
  new ResizeObserver(corta).observe(el); return el;
}
export function boton(t: string, c: string, f: () => void): HTMLButtonElement { const b = h("button", `bt ${c}`), s = h("span"); b.type = "button"; s.textContent = t; b.append(s); papel(b); b.addEventListener("click", () => { suena("toque"); f(); }); return b; }
export const VELOCIDAD = { lenta: 30, normal: 50, rapida: 92, todo: 9999 } as const;
export interface Papel { el: HTMLElement; cierra(): void }

export class Ui {
  readonly raiz = h("div"); velocidad: keyof typeof VELOCIDAD = "normal"; prisa = 1; private tira = h("div", "tira"); private pest = h("b", "pest"); private txt = h("p"); private sig = h("i", "sig", "Espacio"); private lista = h("div", "ops"); private avisos = h("div", "avisos"); private eti = h("div", "eti"); readonly tapas = h("div", "pestanas"); private oyente: (() => void) | null = null; /** Qué hace Espacio cuando nadie habla. */ libre: (() => void) | null = null; private pila: Papel[] = []; hablando = false;
  constructor(readonly lienzo: HTMLCanvasElement) {
    this.raiz.id = "ui"; this.txt.setAttribute("aria-live", "polite"); papel(this.tira); const pi = h("span", "pest-c"); pi.append(this.pest); papel(pi); this.tira.append(pi, this.txt, this.sig); papel(this.eti); this.eti.append(h("span")); this.raiz.append(this.tapas, this.avisos, this.lista, this.tira, this.eti); document.body.append(this.raiz);
    this.tira.addEventListener("click", () => this.avanza()); lienzo.addEventListener("click", () => this.avanza());
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { const p = this.pila.at(-1); if (p && !p.el.dataset.fijo) { e.preventDefault(); p.cierra(); } return; } const q = e.target as HTMLElement; if (e.repeat || e.ctrlKey || e.metaKey || q.closest("input, textarea, .cm-editor, button, select, .modal")) return;
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); this.avanza(); } else if (/^[1-4]$/.test(e.key)) (this.lista.children[Number(e.key) - 1] as HTMLButtonElement | undefined)?.click();
    });
  }
  avanza(): void { if (this.oyente) this.oyente(); else if (!this.pila.length) this.libre?.(); }
  get abierto(): boolean { return this.pila.length > 0; }
  /** Suelta el botón que se acaba de tocar, para que Espacio vuelva a pasar el diálogo y no a pulsarlo otra vez. */
  suelta(): void { const a = document.activeElement as HTMLElement | null; if (a?.closest("#ui") && !a.closest(".modal, .cuad")) a.blur(); }
  /** Escribe una línea letra a letra y espera a que se pase. */
  async linea(q: Quien | null, t: string, o: { letra?(l: string): void; fin?(): void; queda?: boolean } = {}): Promise<void> {
    const T = this.tira; T.className = `tira ve${q ? "" : " narra"}`; this.hablando = true; this.suelta(); if (q) { const s = SENAS[q]; this.pest.textContent = GENTE[q].nombre; (this.pest.parentElement as HTMLElement).style.setProperty("--c", s.color); this.pest.style.color = s.tinta; } this.sig.classList.remove("ve"); const vis = h("span"), res = h("span", "res"); this.txt.replaceChildren(vis, res); let i = 0, n = 0; vis.textContent = ""; res.textContent = t; const cps = VELOCIDAD[this.velocidad] * this.prisa;
    await new Promise<void>((ok) => { let espera = 0, ant = performance.now(), sal = false; const fin = () => { sal = true; vis.textContent = t; res.textContent = ""; o.fin?.(); ok(); }; this.oyente = fin; if (cps > 900) { fin(); return; } const paso = (a: number) => { if (sal) return; let dt = Math.min(0.1, (a - ant) / 1000); ant = a; while (dt > 0 && i < t.length) { if (espera > dt) { espera -= dt; break; } dt -= espera; const l = t[i]!; i++; espera = 1 / cps + (/[.?!…]/.test(l) && t[i] === " " ? 0.24 : l === "," || l === ":" || l === ";" ? 0.1 : 0) / this.prisa; if (/[a-záéíóúñ]/i.test(l) && n++ % 3 === 0) { o.letra?.(l); if (q) habla(q, l); } } vis.textContent = t.slice(0, i); res.textContent = t.slice(i); if (i >= t.length) fin(); else requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
    this.sig.classList.add("ve"); if (!o.queda) await new Promise<void>((ok) => { this.oyente = () => { suena("toque"); ok(); }; }); this.oyente = null; this.hablando = false;
  }
  calla(): void { this.tira.classList.remove("ve"); }
  /** Tiras de papel con opciones. Devuelve el número de la elegida. */
  elige(ops: string[]): Promise<number> { return new Promise((ok) => { this.lista.replaceChildren(...ops.map((t, i) => { const b = boton(t, "op", () => { this.lista.replaceChildren(); this.lista.classList.remove("ve"); ok(i); }); b.prepend(h("b", "", String(i + 1))); return b; })); this.lista.classList.add("ve"); }); }
  aviso(t: string, c = ""): void { const a = papel(h("div", `aviso ${c}`)), s = h("span"); s.textContent = t; a.append(s); a.setAttribute("role", "status"); this.avisos.append(a); setTimeout(() => a.classList.add("va"), 3600 / this.prisa); setTimeout(() => a.remove(), 4100 / this.prisa); }
  nombra(t: string | null, x = 0, y = 0): void { const e = this.eti; e.classList.toggle("ve", !!t); if (!t) return; e.lastElementChild!.textContent = t; e.style.transform = `translate(${Math.min(innerWidth - e.offsetWidth - 12, Math.max(10, x - e.offsetWidth / 2))}px, ${Math.max(8, y - 54)}px)`; }
  /** Una pestaña en la esquina de la página. */
  esquina(t: string, f: () => void): HTMLButtonElement { const b = boton(t, "esquina rojo", f); this.raiz.append(b); return b; }
  /** Papel suelto en medio de la pantalla. */
  abre(cls: string, o: { fijo?: boolean; alCerrar?(): void; titulo?: string } = {}): Papel {
    const v = h("div", "velo modal"), el = papel(h("div", `hojita ${cls}`)); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); if (o.titulo) { const t = h("h2"); t.textContent = o.titulo; el.append(t); el.setAttribute("aria-label", o.titulo); } const ant = document.activeElement as HTMLElement | null, P: Papel = { el, cierra: () => { const i = this.pila.indexOf(P); if (i < 0) return; this.pila.splice(i, 1); v.classList.remove("ve"); suena("baja"); setTimeout(() => v.remove(), 220); o.alCerrar?.(); if (this.oyente || this.libre) this.suelta(); else ant?.focus?.({ preventScroll: true }); } };
    if (o.fijo) el.dataset.fijo = "1"; else { const x = boton("Cerrar", "cerrar", () => P.cierra()); el.append(x); v.addEventListener("pointerdown", (e) => { if (e.target === v) P.cierra(); }); } v.append(el); this.raiz.append(v); this.pila.push(P); requestAnimationFrame(() => v.classList.add("ve")); suena("solapa"); return P;
  }
  rotulo(arriba: string, t: string, abajo: string): void { const r = h("div", "rotulo"); r.append(papel(h("span", "r1")), letras(t, 92), papel(h("span", "r2"))); (r.children[0] as HTMLElement).append(arriba); (r.children[2] as HTMLElement).append(abajo); this.raiz.append(r); const l = r.children[1] as HTMLElement, cabe = innerWidth - 64; if (l.offsetWidth > cabe) l.style.setProperty("--px", `${Math.floor((92 * cabe) / l.offsetWidth)}px`); requestAnimationFrame(() => r.classList.add("ve")); setTimeout(() => r.classList.remove("ve"), 3400 / this.prisa); setTimeout(() => r.remove(), 4000 / this.prisa); }
}
