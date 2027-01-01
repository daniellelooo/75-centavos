// El juego: los doce trabajos de Lena, uno detrás de otro, con sus visitas por encima del tabique y lo que pasa después.
import type * as THREE from "three";
import { CONTENT } from "../stories/diez-dias/content";
import type { Line } from "../game/types";
import type { StoryMission } from "../stories/types";
import type { StoryState } from "../story/state";
import { agacha, suenaTema } from "./audio";
import { corrige } from "./corrige";
import { DIAS, EJEMPLOS } from "./guion";
import type { Gesto, Quien } from "./gente/reparto";
import { Ancla } from "./mundo/ancla";
import type { Sitio } from "./mundo/camara";
import { HOJA, PANTALLA } from "./mundo/cubiculo";
import { Oficina, SITIOS, sitioPC, type Hora } from "./mundo/escena";
import { Publico } from "./mundo/publico";
import { Apps } from "./pc/apps";
import { ALTO, ANCHO, boton, h, suena, type Ventana } from "./pc/escritorio";
import { PC, type Pagina } from "./pc/pc";
import { REMATES, PRELUDIOS } from "./remates";
import { Hoja, HOJA_H, HOJA_W } from "./ui/hoja";
import { PINTA, Tablero, TABLERO_H, TABLERO_W, type Acertijo } from "./ui/tablero";
import { espera, UI } from "./ui/ui";
import { Marco } from "./web/marco";

const QUIENES: Quien[] = ["wes", "kraus", "dot", "grant"];
const esQuien = (q: string): q is Quien => (QUIENES as string[]).includes(q);
const PELO = ["#19b3a6", "#ff8a3c", "#e0529c"];
export type Donde = "pc" | "silla" | "charla" | "corcho" | "atras" | "portada";

export class Juego {
  readonly o: Oficina;
  readonly pc = new PC();
  readonly ui = new UI();
  readonly hoja = new Hoja();
  readonly tab = new Tablero();
  readonly apps: Apps;
  readonly publico: Publico;
  donde: Donde = "silla";
  n = 0;
  private exacto = false;
  private diaPuesto = "";
  private anclas: [Ancla, Ancla, Ancla];
  private alArreglar: (() => void) | null = null;
  private ejemplo?: { v: Ventana; m: Marco };
  /** Nadie interrumpe: hay una escena en marcha. */
  escena = false;
  constructor(canvas: HTMLCanvasElement, readonly st: StoryState) {
    this.o = new Oficina(canvas); this.publico = new Publico(this.o.L); this.apps = new Apps(this.pc); document.body.append(this.pc.esc.el, this.hoja.el, this.tab.el);
    this.anclas = [new Ancla(this.pc.esc.el, this.o.vidrio, ANCHO, ALTO, PANTALLA.w, PANTALLA.h), new Ancla(this.hoja.el, this.o.hoja, HOJA_W, HOJA_H, HOJA.w, HOJA.h), new Ancla(this.tab.el, this.o.corcho, TABLERO_W, TABLERO_H, 0.92, 0.6)];
    this.o.antes = (dt, t) => { const { cam, W, H } = this.o; for (const [i, a] of this.anclas.entries()) { if (i === 2 && this.tab.el.hidden) continue; a.toca(cam.cam, W, H, i === 2 ? this.donde === "corcho" && !cam.viajando : this.exacto); } this.publico.toca(dt, t); this.cada(dt, t); };
    this.pc.editor.alCorrer = () => void this.corre(); this.pc.editor.alCambiar = (c) => { const m = this.mision; if (m && this.trabajando) { this.st.data.drafts[m.id] = c; this.guardaPronto(); } }; this.hoja.alPista = (k) => { const m = this.mision; this.st.data.hintsUsed[m.id] = Math.max(k, this.st.data.hintsUsed[m.id] ?? 0); this.st.write(); }; this.hoja.alEjemplo = () => this.verEjemplo();
    addEventListener("resize", () => { if (this.donde === "pc") this.o.cam.actual = { ...sitioPC(this.o.aspecto) }; }); this.lejos(true);
  }
  /** Se engancha desde fuera para los objetos de la mesa. */
  cada: (dt: number, t: number) => void = () => {};
  get mision(): StoryMission { return CONTENT.missions[this.n]; }
  trabajando = false;
  private gt = 0;
  private guardaPronto() { clearTimeout(this.gt); this.gt = window.setTimeout(() => this.st.write(), 700); }
  extra(): Record<string, string> { return (this.st.data.extra ??= {}); }

  // ---------------------------------------------------------------- cámara
  private lejos(si: boolean) { for (const e of [this.pc.esc.el, this.hoja.el]) { e.classList.toggle("lejos", si); e.inert = si; } document.body.classList.toggle("en-pc", !si); this.o.ritmo = si ? 60 : 24; if (si) (document.activeElement as HTMLElement | null)?.blur?.(); }
  async va(d: Donde, seg = 1.15): Promise<void> {
    if (this.donde === d && !this.o.cam.viajando) return; const antes = this.donde; this.donde = d; this.exacto = false; this.o.ritmo = 60; this.lejos(true); this.o.cam.atiende = null; const s: Sitio = d === "pc" ? sitioPC(this.o.aspecto) : SITIOS[d];
    await this.o.cam.va(s, seg, antes === "pc" || d === "pc" ? 0.03 : 0); if (this.donde === "pc" && d === "pc") { this.exacto = true; this.lejos(false); agacha(true); this.pc.esc.enfoca(null); this.pc.nav.el.getClientRects(); if (this.trabajando) { this.pc.ed.frente(); this.pc.editor.enfoca(); } }
  }
  hora(t: [number, number]) { this.pc.esc.hora(`${t[0]}:${String(t[1]).padStart(2, "0")}`); this.o.cub.pintaReloj(t[0], t[1]); }
  async luz(hora: Hora, t: [number, number], seg = 1.8) { this.hora(t); this.o.aire(hora !== "apagon"); await this.o.ambiente(hora, seg); }

  // ---------------------------------------------------------------- hablar
  /** Conversación por encima del tabique. */
  async habla(ls: Line[], pos: Partial<Record<Quien, number>>, g: Record<string, Gesto> = {}, clave = "", opciones: { sinVerse?: boolean; quedan?: boolean } = {}): Promise<void> {
    agacha(true); const G = this.o.gente, dentro = () => QUIENES.filter((q) => G[q].visible);
    for (const [i, l] of ls.entries()) {
      const q = l.who, p = esQuien(q) && !opciones.sinVerse ? G[q] : undefined;
      if (p && esQuien(q)) {
        const x = pos[q] ?? 0; if (!p.visible) { for (const r of dentro()) if (Math.abs(G[r].x - x) < 0.5) { suena.fn("baja"); void G[r].baja(); } p.q.animo = (l.mood ?? "normal") as typeof p.q.animo; suena.fn("asoma"); await p.asoma(x); }
        p.animo((l.mood ?? "normal") as Parameters<typeof p.animo>[0]); p.gesto(g[`${clave}${i}`] ?? ""); p.atiende = 0; for (const r of dentro()) if (r !== q) { G[r].atiende = Math.sign(p.x - G[r].x); G[r].gesto(""); } this.o.cam.atiende = this.donde === "charla" || this.donde === "silla" ? this.encuadra(p.cara(), dentro().map((r) => (r === q ? x : G[r].x))) : null;
      }
      await this.ui.dice(q, l.text, p);
    }
    this.ui.calla(); this.o.cam.atiende = null; for (const r of dentro()) { G[r].atiende = 0; G[r].gesto(""); } if (!opciones.quedan) await this.seVan(); agacha(this.donde === "pc");
  }
  /** Mira a quien habla sin dejar a nadie cortado por el borde. */
  private encuadra(c: THREE.Vector3, xs: number[]): THREE.Vector3 { const a = Math.min(...xs), b = Math.max(...xs); c.x = b - a < 0.1 ? c.x * 0.75 : (a + b) / 2 + (c.x - (a + b) / 2) * 0.22; c.y = Math.min(c.y, 1.56); return c; }
  async seVan(rapido = false) { await Promise.all(QUIENES.filter((q) => this.o.gente[q].visible).map(async (q, i) => { await espera(i * 0.09); suena.fn("baja"); await this.o.gente[q].baja(rapido); })); }
  /** El encargo o el cierre de la misión de hoy. */
  async charla(que: "briefing" | "debrief", o: { quedan?: boolean; sitio?: Donde } = {}) { const D = DIAS[this.n]; await this.va(o.sitio ?? "charla"); await this.habla(this.mision[que], D.pos, D.g, que === "briefing" ? "b" : "d", o); }
  /** El corcho, con su acertijo. */
  async deduce(a: Acertijo): Promise<number> { const k = this.tab.juega(a, this.ui); this.tab.el.style.opacity = "0"; document.body.classList.add("en-corcho"); await this.va("corcho", 1.3); this.tab.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); this.tab.el.style.opacity = "1"; suena.fn("papel"); const f = await k; this.tab.quita(); document.body.classList.remove("en-corcho"); return f; }

  // ---------------------------------------------------------------- días
  /** Prepara el día: cartel, luz, reloj y página. */
  async amanece(n: number, sinCartel = false) {
    const D = DIAS[n], clave = D.cuando; this.n = n; const nuevo = this.diaPuesto !== clave;
    if (nuevo && !sinCartel) { await this.ui.dia(D.faltan, D.cuando + (D.parte ? `<br><small>${D.parte}</small>` : ""), D.color); }
    if (nuevo) { this.diaPuesto = clave; for (const q of QUIENES) this.o.gente[q].fuera(); this.o.gente.wes.q.pelo = PINTA.pelo = PELO[n < 4 ? 0 : n < 8 ? 1 : 2]; this.o.gente.wes.sucio = true; this.donde = "silla"; this.exacto = false; this.lejos(true); this.o.cam.actual = { ...SITIOS.silla, p: SITIOS.silla.p.clone() }; this.hora(D.reloj); this.o.aire(true); void this.o.ambiente(D.hora, 0); }
    suenaTema(D.tema ?? (D.hora === "noche" ? "noche" : "oficina")); this.apps.reparte(n); await this.pagina(n); if (nuevo && !sinCartel) { void this.ui.quitaDia(); await espera(0.5); if (n && !PRELUDIOS[this.mision.id]) { suena.fn("pop"); await this.o.gente.wes.pasa(-1.5, 1.5, 1.5); } }
  }
  paginaDe(n: number): Pagina { const m = CONTENT.missions[n]; return { url: DIAS[n].url, html: String(m.cases[0].globals().__html) }; }
  private async pagina(n: number) { this.pc.esc.limpia(); const m = CONTENT.missions[n]; this.pc.mision(m, n, this.st.data.drafts[m.id] ?? m.starter, m.probe); this.pc.nav.abre(); this.hoja.pon(m, n, this.st.data.hintsUsed[m.id] ?? 0, DIAS[n].cuando); await this.pc.pon(this.paginaDe(n)); }

  /** Un día entero: encargo, trabajo y remate. */
  async dia(n: number, repaso = false) {
    const d = this.st.data, m = CONTENT.missions[n], x = this.extra(), pend = !repaso && x.pend === m.id; this.escena = true; await this.amanece(n);
    if (!pend) {
      if (!d.briefed || repaso) { await PRELUDIOS[m.id]?.(this); const A = CONTENT.acts.find((a) => a.n === m.act)!; if (A.opening.length && d.actIntro < m.act && !repaso) { await this.va("charla"); await this.habla(A.opening, DIAS[n].pos, {}, "", { quedan: true }); } if (!repaso) d.actIntro = Math.max(d.actIntro, m.act); if (!PRELUDIOS[m.id]) await this.charla("briefing"); if (!repaso) { d.briefed = true; this.st.write(); } }
      else if (m.id === "dd8") await PRELUDIOS.dd8!(this, true); else if (m.id === "dd12") await PRELUDIOS.dd12!(this, true);
      await this.trabaja(); if (!repaso) { d.done = Math.max(d.done, n + 1); d.briefed = false; x.pend = m.id; this.st.write(); }
    } else { await this.va("pc"); await this.pc.pon({ ...this.paginaDe(n), codigo: this.codigo(n) }); }
    this.escena = true; await REMATES[m.id](this); if (!repaso) { x.pend = ""; this.st.write(); } this.pc.pide(null);
  }
  codigo(n: number) { const m = CONTENT.missions[n]; return this.st.data.drafts[m.id] ?? m.hints[m.hints.length - 1]; }
  /** La página de hoy con el código que ya funciona. */
  async viva() { await this.pc.pon({ ...this.paginaDe(this.n), codigo: this.codigo(this.n) }); }
  /** Delante del PC hasta que el código pase la prueba. */
  private async trabaja() { this.trabajando = true; this.escena = false; await this.va("pc"); await new Promise<void>((ok) => { this.alArreglar = ok; }); this.alArreglar = null; this.trabajando = false; }
  private corriendo = false;
  private async corre() {
    if (this.corriendo || !this.trabajando) return; this.corriendo = true; const E = this.pc.editor, m = this.mision, cod = E.codigo(); E.ocupado(true); E.marca(null); suena.fn("tic"); this.pc.cierraFuente(); this.st.data.drafts[m.id] = cod; this.st.data.attempts[m.id] = (this.st.data.attempts[m.id] ?? 0) + 1;
    const v = await corrige(m, cod), P = this.paginaDe(this.n); let logs = v.logs; if (v.parado) await this.pc.pon(P); else { const r = await this.pc.pon({ ...P, codigo: cod }); if (r.logs.length) logs = r.logs; }
    E.resultado(logs, { bien: v.bien, texto: v.texto }, v.error); if (v.linea) E.marca(v.linea); suena.fn(v.bien ? "bien" : "mal"); this.st.write(); E.ocupado(false); this.corriendo = false; if (v.bien) { await espera(0.9); this.alArreglar?.(); }
  }
  /** El ejemplo del manual, en una ventana aparte donde se puede tocar. */
  verEjemplo() {
    const m = this.mision, x = EJEMPLOS[m.id]; if (!x) return; if (!this.ejemplo) { const mk = new Marco(), v = this.pc.esc.ventana({ id: "ej", titulo: "Ejemplo del manual", icono: "libreta", x: 180, y: 96, w: 640, h: 560 }); mk.el.style.cssText = "flex:1;width:100%;border:0"; this.ejemplo = { v, m: mk }; }
    const { v, m: mk } = this.ejemplo, sal = h("div", "nav-e"), caja = h("div", "nav-p"), cod = h("pre", "fuente"), fila = h("div", "ed-h"); cod.textContent = m.lesson.example; cod.style.cssText = "flex:none;margin:5px 0;max-height:230px"; caja.style.display = "flex"; caja.append(mk.el); v.cuerpo.replaceChildren(h("p", "ej-h", x.haz), caja, cod, fila, sal); const html = `<html><head><style>body{background:#fff;font:20px "Times New Roman",serif;margin:16px}button,input{font:18px Arial,sans-serif}</style></head><body>${x.html}</body></html>`;
    const pon = async (corre: boolean) => { sal.textContent = ""; await mk.carga(html); if (!corre) return; if (x.pre) await mk.corre(x.pre); const r = await mk.corre(m.lesson.example); sal.textContent = r.error ? r.error.m : r.logs.length ? `Muestra: ${r.logs.join("  |  ")}` : "Corriendo. Pruébalo."; }; fila.append(boton("Correr el ejemplo", "b95 corre", () => { suena.fn("tic"); void pon(true); }), boton("Dejarlo como estaba", "b95", () => { suena.fn("tic"); void pon(false); })); v.abre(); void pon(false);
  }
}
