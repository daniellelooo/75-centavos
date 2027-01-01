// Ventanal 95 (beta): ventanas que se arrastran, barra de tareas, avisos y menú. Mide 1024 x 768 por dentro;
// la cámara lo pega al cristal del monitor.
import { ICONOS, type Icono } from "./iconos";

export const ANCHO = 1024, ALTO = 768, BARRA = 46;
export const h = <K extends keyof HTMLElementTagNameMap>(tag: K, clase = "", html = ""): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); if (clase) e.className = clase; if (html) e.innerHTML = html; return e; };
export const boton = (texto: string, clase: string, fn: () => void, icono?: Icono): HTMLButtonElement => { const b = h("button", clase); b.type = "button"; if (icono) b.append(Object.assign(new Image(), { src: ICONOS[icono], alt: "" })); b.append(texto); b.addEventListener("click", fn); return b; };
/** Sonidos del PC; los conecta quien arranca el juego. */
export const suena = { fn: (_s: string) => {} };

export interface OpVentana { id: string; titulo: string; icono: Icono; x: number; y: number; w: number; h: number; fija?: boolean; clase?: string; alCerrar?: () => void }
export class Ventana {
  readonly el = h("section", "ven");
  readonly cuerpo = h("div", "ven-c");
  readonly tarea: HTMLButtonElement;
  private tit = h("span");
  constructor(private esc: Escritorio, readonly op: OpVentana) {
    const b = h("header", "ven-b"); b.append(Object.assign(new Image(), { src: ICONOS[op.icono], alt: "" }), this.tit); this.titulo(op.titulo); this.el.setAttribute("aria-label", op.titulo); if (op.clase) this.el.classList.add(op.clase);
    const mini = boton("", "ven-k mini", () => this.minimiza()); mini.setAttribute("aria-label", `Minimizar ${op.titulo}`); b.append(mini); if (!op.fija) { const x = boton("", "ven-k equis", () => this.cierra()); x.setAttribute("aria-label", `Cerrar ${op.titulo}`); b.append(x); }
    Object.assign(this.el.style, { left: `${op.x}px`, top: `${op.y}px`, width: `${op.w}px`, height: `${op.h}px` }); this.el.append(b, this.cuerpo);
    this.el.addEventListener("pointerdown", () => this.frente(), true);
    b.addEventListener("pointerdown", (e) => { if ((e.target as HTMLElement).closest("button")) return; e.preventDefault(); const k = esc.escala(), x0 = e.clientX / k - this.el.offsetLeft, y0 = e.clientY / k - this.el.offsetTop; b.setPointerCapture(e.pointerId); esc.el.classList.add("arrastra"); const mv = (m: PointerEvent) => { this.el.style.left = `${Math.max(-op.w + 90, Math.min(ANCHO - 90, m.clientX / k - x0))}px`; this.el.style.top = `${Math.max(0, Math.min(ALTO - BARRA - 34, m.clientY / k - y0))}px`; }, up = () => { b.removeEventListener("pointermove", mv); esc.el.classList.remove("arrastra"); }; b.addEventListener("pointermove", mv); b.addEventListener("pointerup", up, { once: true }); b.addEventListener("pointercancel", up, { once: true }); });
    b.addEventListener("dblclick", () => this.coloca(op.x, op.y, op.w, op.h));
    this.tarea = boton(op.titulo.split(" - ")[0], "tarea", () => (this.activa ? this.minimiza() : this.abre()), op.icono);
  }
  titulo(t: string) { this.tit.textContent = t; }
  coloca(x: number, y: number, w: number, hh: number) { Object.assign(this.el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${hh}px` }); }
  get abierta() { return this.el.isConnected && !this.el.hidden; }
  get activa() { return this.abierta && this.el.classList.contains("act"); }
  abre(): this { const nueva = !this.abierta; if (!this.el.isConnected) this.esc.zona.append(this.el); if (!this.tarea.isConnected) this.esc.tareas.append(this.tarea); this.el.hidden = false; if (nueva) { suena.fn("abre"); this.el.animate([{ transform: "scale(.9)", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 110, easing: "ease-out" }); } this.frente(); return this; }
  frente() { this.esc.enfoca(this); }
  minimiza() { this.el.hidden = true; suena.fn("cierra"); this.esc.enfoca(null); }
  cierra() { if (!this.el.isConnected) return; this.el.remove(); this.tarea.remove(); suena.fn("cierra"); this.esc.enfoca(null); this.op.alCerrar?.(); }
}

export class Escritorio {
  readonly el = h("div", "pc");
  readonly zona = h("div", "zona");
  readonly tareas = h("div", "tareas");
  readonly iconos = h("div", "iconos");
  private reloj = h("span", "hora", "9:10");
  private z = 10;
  private lista = new Set<Ventana>();
  readonly menu = h("div", "menu");
  readonly inicio: HTMLButtonElement;
  constructor() {
    const barra = h("footer", "barra"); this.inicio = boton("Nébula", "inicio", () => { this.menu.hidden = !this.menu.hidden; suena.fn("tic"); }, "nebula"); this.menu.hidden = true;
    barra.append(this.inicio, this.tareas, this.reloj); this.el.append(this.iconos, this.zona, this.menu, barra, h("div", "cristal"));
    this.el.addEventListener("pointerdown", (e) => { if (!(e.target as HTMLElement).closest(".menu,.inicio")) this.menu.hidden = true; });
  }
  /** Píxeles de pantalla por cada píxel del escritorio. */
  escala() { return this.el.getBoundingClientRect().width / ANCHO || 1; }
  hora(t: string) { this.reloj.textContent = t; }
  ventana(op: OpVentana): Ventana { const v = new Ventana(this, op); this.lista.add(v); return v; }
  enfoca(v: Ventana | null) {
    const act = v ?? [...this.lista].filter((x) => x.abierta).sort((a, b) => +b.el.style.zIndex - +a.el.style.zIndex)[0] ?? null;
    for (const x of this.lista) { const si = x === act; x.el.classList.toggle("act", si); x.tarea.classList.toggle("on", si); } if (act && v) act.el.style.zIndex = String(++this.z);
  }
  icono(texto: string, i: Icono, fn: () => void, punto = false) { const b = boton("", "ico", fn, i); b.append(h("span", "", texto)); if (punto) b.classList.add("nuevo"); this.iconos.append(b); return b; }
  entrada(texto: string, i: Icono, fn: () => void) { const b = boton(texto, "", () => { this.menu.hidden = true; fn(); }, i); this.menu.append(b); return b; }
  /** Cuadro de aviso de los de antes. Devuelve el botón elegido. */
  aviso(o: { titulo: string; texto: string; tipo?: "error" | "ojo" | "bien" | "duda"; botones?: string[]; x?: number; y?: number }): Promise<number> {
    return new Promise((ok) => {
      const d = h("div", "ven aviso act"), b = h("header", "ven-b", `<span>${o.titulo}</span>`), c = h("div", "av-c"), p = h("div", "av-b"); d.setAttribute("role", "alertdialog"); d.setAttribute("aria-label", o.titulo); c.append(h("i", `av-i ${o.tipo ?? "ojo"}`), h("p", "", o.texto)); let fin = false;
      const cierra = (i: number) => { if (fin) return; fin = true; d.remove(); suena.fn("tic"); ok(i); }; (o.botones ?? ["Aceptar"]).forEach((t, i) => { const k = boton(t, "b95", () => cierra(i)); p.append(k); });
      d.append(b, c, p); d.style.zIndex = String(++this.z + 1000); d.style.left = `${o.x ?? 300}px`; d.style.top = `${o.y ?? 250}px`; this.zona.append(d); suena.fn(o.tipo === "error" ? "mal" : o.tipo === "bien" ? "bien" : "aviso"); d.animate([{ transform: "translateY(14px) scale(.94)" }, { transform: "none" }], { duration: 150, easing: "cubic-bezier(.3,1.6,.5,1)" }); (p.firstElementChild as HTMLButtonElement).focus({ preventScroll: true });
    });
  }
  limpia() { for (const v of this.lista) { if (v.op.fija) { v.el.hidden = true; continue; } v.el.remove(); v.tarea.remove(); } this.zona.querySelectorAll(".aviso").forEach((n) => n.remove()); }
}
