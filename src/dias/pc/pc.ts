// El PC de Lena: el navegador con su lupa, el editor, el visor de código fuente y los programas sueltos.
import type { StoryMission } from "../../stories/types";
import { Marco, type Aviso } from "../web/marco";
import { cafetera, coloso, dot, kraus, noHay, wes } from "../web/paginas";
import { ALTO, ANCHO, BARRA, boton, Escritorio, h, suena, type Ventana } from "./escritorio";
import { Editor } from "./editor";
import "./pc.css";

export interface Pagina { url: string; html: string; /** código del jugador que ya corre en ella */ codigo?: string; /** para dibujar encima cuando cargue */ luego?: (m: Marco) => void }
const CASA = "http://www.nebula.com/";
const resalta = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!)
  .replace(/(&lt;!--[\s\S]*?--&gt;)|(&lt;\/?)([\w-]+)((?:(?!&gt;)[\s\S])*?)(&gt;)/g, (_t, com: string, a: string, n: string, r: string, c: string) => com ? `<i style="color:#2f7a3a">${com}</i>` : `${a}<b>${n}</b>${r.replace(/([\w-]+)(=)("[^"]*"|[^\s"&]+)/g, "<i>$1</i>$2<u>$3</u>")}${c}`);

export class PC {
  readonly esc = new Escritorio();
  readonly marco = new Marco();
  readonly editor = new Editor();
  readonly nav: Ventana;
  readonly ed: Ventana;
  private fuente: Ventana;
  private fuenteT = h("div", "fuente");
  private url = h("div", "nav-u");
  private estado = h("div", "nav-e");
  private tira = h("div", "nav-t");
  private bLupa: HTMLButtonElement;
  private lupa = false;
  private historia: string[] = [];
  /** La página de la misión (o la del día). */
  actual: Pagina = { url: `${CASA}portada.html`, html: "" };
  puesta: Pagina = this.actual;
  /** Páginas que cambian con la historia, por nombre de archivo. */
  especiales: Record<string, () => Pagina> = {};
  constructor() {
    const E = this.esc, H = ALTO - BARRA - 10;
    this.nav = E.ventana({ id: "nav", titulo: "Nébula 2.0 - Navegador", icono: "mundo", x: 8, y: 6, w: 474, h: H, fija: true }); this.ed = E.ventana({ id: "ed", titulo: "Guion - moka 0.4", icono: "guion", x: 488, y: 6, w: ANCHO - 496, h: H, fija: true });
    this.fuente = E.ventana({ id: "fuente", titulo: "Código fuente", icono: "libreta", x: 120, y: 60, w: 700, h: 560 }); this.fuente.cuerpo.append(this.fuenteT); this.fuenteT.tabIndex = 0;
    const b = h("div", "nav-h"); this.bLupa = boton("Lupa", "b95 lupa", () => this.ponLupa(!this.lupa), "lupa"); this.bLupa.title = "Pasa el ratón por la página para ver cómo se llama cada cosa"; this.bLupa.setAttribute("aria-pressed", "false");
    b.append(boton("Atrás", "b95", () => this.atras()), boton("Recargar", "b95", () => void this.recarga()), this.bLupa, boton("Código fuente", "b95", () => this.verFuente()));
    const d = h("div", "nav-h"); d.style.paddingTop = "0"; d.append(h("span", "", "Dirección"), this.url); const p = h("div", "nav-p"); p.append(this.marco.el); this.nav.cuerpo.append(b, d, this.tira, p, this.estado); this.ed.cuerpo.append(...this.editor.el.childNodes);
    this.marco.oye((a) => this.avisa(a));
    // el teclado llega a la página aunque el cursor esté fuera del marco
    window.addEventListener("keydown", (e) => { if (!this.escucha || e.metaKey || e.ctrlKey || (e.target as HTMLElement).closest?.(".cm-editor,input,textarea")) return; this.marco.manda("tecla", { key: e.key }); });
  }
  /** La página recibe las teclas del juego. */
  escucha = false;
  alAviso: (a: Aviso) => void = () => {};
  private avisa(a: Aviso) {
    if (a.t === "ir") void this.ve(String(a.a)); else if (a.t === "mira") this.estado.textContent = String(a.html).split(">")[0] + ">"; else if (a.t === "lupaclic") { this.ponLupa(false); } else if (a.t === "tac" || a.t === "escribe") suena.fn("tecla"); else if (a.t === "tic" || a.t === "clic") suena.fn("tic");
    else if (a.t === "envio") this.estado.textContent = a.frenado ? "Envío frenado: los datos no salieron de la página" : `Enviando ${String(a.datos)} a ${String(a.accion).replace("http://", "")}...`;
    this.alAviso(a);
  }
  ponLupa(si: boolean) { this.lupa = si; this.bLupa.classList.toggle("on", si); this.bLupa.setAttribute("aria-pressed", String(si)); this.marco.manda("lupa", { si }); this.estado.textContent = si ? "Lupa: pasa el ratón por la página" : "Listo"; suena.fn("tic"); }
  verFuente() { this.fuenteT.innerHTML = resalta(this.puesta.html); this.fuente.titulo(`Código fuente - ${this.puesta.url.split("/").pop()}`); this.fuente.abre(); this.fuenteT.scrollTop = 0; }
  cierraFuente() { this.fuente.cierra(); }
  /** Pone una página y corre en ella el código que traiga. */
  async pon(p: Pagina, fija = true): Promise<{ logs: string[]; error: { m: string; linea: number } | null }> {
    if (fija) { this.actual = p; this.historia = []; } this.puesta = p; this.url.textContent = p.url; this.estado.textContent = "Cargando"; const lup = this.lupa; await this.marco.carga(p.html); this.estado.textContent = lup ? "Lupa: pasa el ratón por la página" : "Listo"; if (lup) this.marco.manda("lupa", { si: true });
    const r = p.codigo ? await this.marco.corre(p.codigo) : { logs: [], error: null }; p.luego?.(this.marco); return r;
  }
  async recarga() { suena.fn("tic"); await this.pon(this.puesta, this.puesta === this.actual); this.alAviso({ t: "recarga", url: this.puesta.url }); }
  private de(href: string): Pagina {
    const n = href.split("/").pop() || "portada.html"; if (/coloso/.test(href)) return { url: "http://www.coloso.com/", html: coloso() };
    if (this.especiales[n]) return this.especiales[n](); if (this.actual.url.endsWith(n)) return this.actual;
    const f: Record<string, () => string> = { "kraus.html": kraus, "wes.html": wes, "dot.html": dot, "cafetera.html": () => cafetera() }; return { url: CASA + n, html: f[n]?.() ?? noHay(CASA + n) };
  }
  async ve(href: string, guarda = true) { if (guarda) this.historia.push(this.puesta.url); const p = this.de(href); await this.pon(p, false); if (p === this.actual) this.historia = []; this.alAviso({ t: "pagina", url: p.url }); }
  atras() { suena.fn("tic"); const u = this.historia.pop(); if (u) void this.ve(u, false); else if (this.puesta !== this.actual) void this.pon(this.actual); }
  /** Tira amarilla sobre la página: qué toca hacer ahora. */
  pide(texto: string | null, botonTexto?: string, fn?: () => void) { this.tira.replaceChildren(); this.tira.classList.toggle("si", !!texto); if (!texto) return; const p = h("p"); p.textContent = texto; this.tira.append(p); if (botonTexto && fn) this.tira.append(boton(botonTexto, "b95", fn)); }
  /** Deja probar la página hasta que se cumpla la condición (o se pulse Seguir). */
  async prueba(texto: string, cumple: (a: Aviso) => boolean, saltar = "Seguir"): Promise<boolean> {
    if (this.lupa) this.ponLupa(false); this.nav.frente(); return new Promise((ok) => { const antes = this.alAviso, fin = (v: boolean) => { this.alAviso = antes; this.pide(null); ok(v); }; this.pide(texto, saltar, () => fin(false)); this.alAviso = (a) => { antes(a); if (cumple(a)) setTimeout(() => fin(true), 60); }; });
  }
  mision(m: StoryMission, n: number, codigo: string, accion?: string) { this.editor.prepara(m, n, codigo, accion); this.nav.coloca(8, 6, 474, ALTO - BARRA - 10); this.ed.coloca(488, 6, ANCHO - 496, ALTO - BARRA - 10); this.nav.abre(); this.ed.abre(); }
}
export { ANCHO, ALTO };
