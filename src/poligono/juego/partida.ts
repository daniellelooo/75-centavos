// La partida: pasar de un cuarto a otro, dar una misión, predecir, leer papeles, guardar objetos y avanzar la noche.
import * as THREE from "three";
import { CONTENT } from "../../stories/medianoche/content";
import type { Line } from "../../game/types";
import { son, tema } from "../audio";
import { PREDICE, RETOS } from "../codigo/retos";
import type { Gesto } from "../motor/caras";
import { G, suave, type V3 } from "../motor/base";
import { OBJETOS } from "../mundo/objetos";
import { PISTAS } from "../historia/pistas";
import { AJUSTES, PRISA, boton, h, limpio, rico, teclas } from "../ui/ui";
import type { Veredicto } from "../codigo/corrige";
import { Juego, type Linea, type Toma } from "./nucleo";
import { Taller } from "./taller";

export interface Mision {
  toma: Toma; rotulo: string; /** lo que hay que haber visto antes y qué dice Genaro si falta */ pide: [string, string][]; datos: (j: Partida) => { t: string; x: string }[];
  antes?: (j: Partida) => Promise<unknown>; efecto: (j: Partida, v: Veredicto) => Promise<void>; /** lo que se dice al terminar, si no basta con el relato */ despues?: (j: Partida) => Promise<unknown>;
}
export interface RetoSala { toma: Toma; rotulo: string; datos: { t: string; x: string }[]; n: number; efecto: (j: Partida, v: Veredicto) => Promise<void> }
export interface Etapa { id: string; sala: string; en: [number, number, number]; corre: (j: Partida) => Promise<void>; /** lo que queda hecho cuando se acaba: sirve para partidas viejas y para saltar */ deja: { ban?: string[]; pis?: string[]; obj?: string[]; done?: number } }
export type Puerta = "metal" | "vidrio" | "asc";
export const MS = CONTENT.missions;
export const lineas = (ls: Line[]): Linea[] => ls.map((l) => [l.who === "sistema" ? "genaro" : l.who, l.text, (l.mood ?? "normal") as Gesto]);

export class Partida extends Juego {
  readonly taller: Taller = new Taller(this); misiones: Record<string, Mision> = {}; retos: Record<string, RetoSala> = {}; etapas: Etapa[] = []; private camD = new THREE.PerspectiveCamera(40, 1.6, 0.05, 20); temaYa = "";
  /** lo que se ve y se oye al cambiar de etapa */ alCambiar: () => void = () => {};
  get etapa() { return this.ex.etapa ?? "intro"; }
  /** La juega un programa, a toda velocidad. */ get rapido() { return PRISA.k > 3; }
  private cual(id: string) { return this.etapas.findIndex((x) => x.id === id); }
  /** La noche ya pasó por ahí. */ tras(id: string) { return this.cual(this.etapa) > this.cual(id); }
  /** La noche va exactamente ahí. */ va(id: string) { return this.etapa === id; }
  /** El cuarto donde sigue la noche, si no es este. */ get rumbo(): string | null { const e = this.etapas[this.cual(this.etapa)]; return !e || e.id === "libre" || e.id === "intro" || !this.sala || e.sala === this.sala.d.id ? null : e.sala; }
  get objetos(): string[] { return JSON.parse(this.ex.obj ?? "[]") as string[]; }
  tiene(o: string) { return this.objetos.includes(o); }
  async recibe(o: string, nota = true) { if (this.tiene(o)) return; this.ex.obj = JSON.stringify([...this.objetos, o]); this.guarda(); son("objeto"); if (nota) { this.ui.aviso(`Guardaste **${OBJETOS[o].n.toLowerCase()}** en Objetos.`, 3.6); await this.espera(0.5); } }
  suelta(o: string) { this.ex.obj = JSON.stringify(this.objetos.filter((x) => x !== o)); this.guarda(); }
  suena() { const t = this.lugar?.tema, n = typeof t === "function" ? t(this) : t; if (n !== undefined && n !== this.temaYa) { this.temaYa = n; tema(n || null); } }
  override ponSala(id: string, x?: number, z?: number, r?: number) { const c = super.ponSala(id, x, z, r); this.suena(); return c; }
  /** La puerta que se abre sobre negro mientras carga el cuarto siguiente. */
  async cruza(id: string, x: number, z: number, r: number, t: Puerta = "metal") {
    const antes = this.modo; this.modo = "escena"; this.ui.verHud(false); this.para(); this.prepara(id); son(t === "asc" ? "ascensor" : "picaporte"); await this.negro(1, 0.2);
    if (!AJUSTES.quieto) {
      const T = this.trae("transito"), de: Record<Puerta, string[]> = { metal: ["mMetal", "metal"], vidrio: ["mVidrio", "vidrio1"], asc: ["mAsc", "ascI", "ascD"] }; for (const [n, m] of Object.entries(T.h.partes)) m.visible = de[t].includes(n); const p = (n: string) => T.parte(n); for (const n of ["metal", "vidrio1"]) p(n).rotation.y = 0; p("ascI").position.x = -0.27; p("ascD").position.x = 0.27;
      this.camD.position.set(0, 1.25, 3.3); this.camD.lookAt(0, 1.12, 0); this.camD.fov = 40; this.camD.updateProjectionMatrix(); this.otra = { esc: T.esc, cam: this.camD, fondo: new THREE.Color(0, 0, 0), antes: () => T.activa(G.uT.value) };
      let prisa = false; const q = teclas((e) => { if (e.key === " " || e.key === "Enter") { prisa = true; return true; } return false; }), cl = () => { prisa = true; }; addEventListener("pointerdown", cl); await this.negro(0, 0.12); son(t === "asc" ? "corre" : t === "metal" ? "puerta" : "puerta2"); let k = 0; await this.tween(0.001, () => {}); while (k < 1) { await this.espera(0.016); k = Math.min(1, k + (prisa ? 0.09 : 0.0145) * Math.min(3, PRISA.k)); const a = suave(Math.min(1, k * 1.15)), b = Math.max(0, (k - 0.34) / 0.66); if (t === "asc") { p("ascI").position.x = -0.27 - a * 0.5; p("ascD").position.x = 0.27 + a * 0.5; } else p(t === "metal" ? "metal" : "vidrio1").rotation.y = -a * 1.75; this.camD.position.z = 3.3 - b * b * 3.1; }
      q(); removeEventListener("pointerdown", cl); await this.negro(1, 0.14); this.otra = null;
    }
    while (!this.listo(id)) await this.espera(0.02); this.ponSala(id, x, z, r); son("cierra"); this.modo = antes === "libre" ? "libre" : antes; this.guarda(); await this.espera(0.06); await this.negro(0, 0.28); if (this.modo === "libre") this.ui.verHud(true);
  }
  // ---- papeles y pistas
  override apunta(id: string) { const nueva = !this.pistas.includes(id); super.apunta(id); if (nueva) { son("apunta"); this.ui.libretaNueva(true); this.ui.aviso(`Apuntado en la libreta: **${PISTAS[id]?.t ?? id}**`, 3.4); } }
  async lee(html: string, clase = "banda", pista?: string, bot?: string) { await this.ui.doc(html, clase, bot); if (pista) this.apunta(pista); }
  /** Pensamiento de Camilo sin cortar la cámara. */
  piensa(t: string, g: Gesto = "normal") { return this.di([["camilo", t, g, { cam: "amplia" }]]); }
  genaro(...t: string[]) { return this.di(t.map((x): Linea => ["genaro", x, undefined, { cam: "igual" }])); }
  // ---- misiones
  async mision(id: string): Promise<boolean> {
    const i = MS.findIndex((m) => m.id === id), m = MS[i], M = this.misiones[id], d = this.st.data, hecha = d.done > i; if (d.done < i) { await this.genaro("Esta terminal todavía no tiene trabajo para usted."); return false; }
    if (hecha) { const k = await this.ui.opciones(["Volver a programarla", "Dejarla como está"], `**${m.title}** ya funciona.`); if (k) return false; this.limpia(M.toma); await this.taller.abre({ m, n: i + 1, toma: M.toma, rotulo: M.rotulo, datos: M.datos(this), efecto: (v) => M.efecto(this, v), repaso: true }); this.lugares[this.sala.d.id]?.estado?.(this, this.sala); return false; }
    const falta = M.pide.find(([p]) => !this.pistas.includes(p)); if (falta) { await this.genaro(falta[1]); return false; }
    if (!d.briefed) { this.apartaDe(m.briefing); await this.di(lineas(m.briefing), { deja: true }); d.briefed = true; this.guarda(); } await M.antes?.(this);
    this.limpia(M.toma); const ok = await this.taller.abre({ m, n: i + 1, toma: M.toma, rotulo: M.rotulo, datos: M.datos(this), efecto: (v) => M.efecto(this, v) }); if (!ok) { this.lugares[this.sala.d.id]?.estado?.(this, this.sala); return false; }
    if (d.done === i) { d.done = i + 1; d.briefed = false; d.concepts = [...new Set([...(d.concepts ?? []), m.concept])]; } this.guarda(); this.lugar?.estado?.(this, this.sala); this.corta(M.toma); await this.espera(0.35); this.apartaDe(m.debrief); await this.di(lineas(m.debrief), { deja: true }); await M.despues?.(this); this.puntosYa(); return true;
  }
  /** Hace sitio entre Camilo y quien le va a hablar al pie de la terminal. */
  private apartaDe(ls: { who: string }[]) { for (const l of ls) { const p = this.gente[l.who as "wilson"]; if (p && p !== this.yo && this.sala.gente.includes(p)) return this.aparta(p); } }
  async reto(id: string): Promise<boolean> { const R = this.retos[id], r = RETOS[id]; this.limpia(R.toma); const ok = await this.taller.abre({ reto: r, n: R.n, toma: R.toma, rotulo: R.rotulo, datos: R.datos, efecto: (v) => R.efecto(this, v), repaso: this.ya(`reto.${id}`) }); if (ok) this.marca(`reto.${id}`); this.puntosYa(); return ok; }
  /** Antes de programar: ¿qué crees que va a pasar? Después la máquina lo hace. */
  async predice(id: string, ve?: () => Promise<unknown>) {
    if (this.ya(`pre.${id}`)) return; const P = PREDICE[id], p = this.ui.panel("ven alta", undefined, true); p.el.style.width = "min(720px,100%)"; p.el.innerHTML = `<h2>Antes de tocarlo</h2><pre class="ej">${limpio(P.codigo)}</pre><p style="margin:12px 0 10px;font-size:20px">${rico(P.q)}</p>`; const O = h("div", "ops"); O.style.cssText = "position:static;transform:none;width:100%"; const k = await new Promise<number>((ok) => { const bs = P.op.map((t, i) => { const b = boton(`<b>${i + 1}</b> ${rico(t)}`, "", () => { q(); ok(i); }); O.append(b); return b; }); p.el.append(O); bs[0].focus({ preventScroll: true }); const q = teclas((e) => { const n = +e.key; if (n >= 1 && n <= bs.length) { bs[n - 1].click(); return true; } return false; }); });
    const bien = k === P.bien; for (const [i, b] of [...O.children].entries()) { (b as HTMLButtonElement).disabled = true; if (i === P.bien) { b.classList.add("oro"); (b as HTMLElement).style.opacity = "1"; } } son(bien ? "bien" : "mal"); const r = h("p", "", `${bien ? "" : "Casi. "}${rico(bien ? P.si : P.no)}`); r.style.cssText = "margin-top:14px;font-size:19px"; r.setAttribute("role", "status"); p.el.append(r); const f = h("div", "pie"); await new Promise<void>((ok) => { const b = boton("Seguir", "oro", () => ok()); f.append(b); p.el.append(f); b.focus({ preventScroll: true }); if (PRISA.k > 3) setTimeout(ok, 30); }); p.cierra(); if (bien) this.marca(`acierto.${id}`); this.marca(`pre.${id}`); await ve?.();
  }
  /** Muestra algo en un cuarto sin que nadie hable. */
  async mira(t: Toma, s = 1.1) { this.toma = t; await this.espera(s); }
  // ---- la noche
  async corre() { for (;;) { const i = this.etapas.findIndex((x) => x.id === this.etapa), e = this.etapas[i]; if (!e) return; await e.corre(this); const s = this.etapas[i + 1]; if (!s) return; this.ex.etapa = s.id; this.guarda(); this.alCambiar(); } }
  /** Deja todo como si la noche hubiera llegado hasta aquí. */
  salta(id: string) { const k = this.cual(id); if (k < 0) return; const d = this.st.data; d.introSeen = k > 0; for (const e of this.etapas.slice(0, k)) { for (const b of e.deja.ban ?? []) this.banderas.add(b); for (const p of e.deja.pis ?? []) if (!this.pistas.includes(p)) this.pistas.push(p); this.ex.obj = JSON.stringify([...new Set([...this.objetos, ...(e.deja.obj ?? [])])]); if (e.deja.done) d.done = Math.max(d.done, e.deja.done); } this.ex.etapa = id; if (id === "libre") d.finished = true; d.briefed = false; this.guarda(); }
  /** Una partida de la versión anterior solo trae cuántas misiones lleva. */
  alDia() { const d = this.st.data; if (this.ex.etapa || (!d.done && !d.finished)) return; const f = d.finished; this.salta(f ? "libre" : d.done >= 12 ? "final" : `mn${d.done + 1}`); d.finished = f; }
  /** Entra a la partida donde quedó. */
  entra() { const e = this.etapas.find((x) => x.id === this.etapa) ?? this.etapas[0]; this.ponSala(e.sala, ...e.en); this.ex.sala = e.sala; }
}
export const T = (p: V3, a: V3, f: number): Toma => ({ p, a, f });
