// Muñecos de papel articulados. Cada parte es un recorte con su remache; los ojos son dos agujeros en la cara por los que
// asoma una tira que se desliza, los párpados bajan por detrás y la boca se cambia de pieza, como en los juguetes de papel.
import * as THREE from "three";
import type { Carton } from "./carton";
import type { Pie, Pliego } from "./pliego";
import { caja as rect, disco, hueco, plano, raya, sombra, T } from "./tinta";
import { recorta, U, type Caja, type Ctx, type Recorte } from "./tijera";

export type Animo = "normal" | "alegre" | "risa" | "serio" | "preocupado" | "sorpresa";
export interface Parte { de?: string; en?: [number, number]; z: number; caja: Caja; pinta: (c: Ctx) => void; k?: number; m?: number; rem?: [number, number][]; oculta?: boolean; /** Se mantiene derecha aunque el brazo gire. */ nivel?: boolean; /** Lleva letras: no se refleja cuando el muñeco mira al otro lado. */ lee?: boolean }
export interface Cara { en: string; x: number; y: number; sep: number; rx: number; ry: number; pup: number; parpado: string; reposo?: number; boca: [x: number, y: number, esc: number]; ceja: { y: number; w: number; h: number; color: string; z?: number; pobladas?: boolean }; z: number }
export type Pose = Record<string, number>;
export interface Ficha { id: string; nombre: string; alto: number; partes: Record<string, Parte>; cara: Cara; poses: Record<string, Pose>; giro?: 1 | -1 }

/** Los agujeros de los ojos: se llaman al final de pintar la cara. */
export const cuencas = (c: Ctx, k: Pick<Cara, "x" | "y" | "sep" | "rx" | "ry">) => hueco(c, () => { for (const s of [-1, 1]) disco(c, k.x + (s * k.sep) / 2, k.y, k.rx, "#000", k.ry); });

const OSC = "#1c1a33", LEN = "#c5433c";
const BOCAS: Record<string, [Caja, (c: Ctx) => void]> = {
  normal: [[-9, -4, 9, 5], (c) => raya(c, "M-7.5 -1C-3.5 2.6 3.5 2.6 7.5 -1.4", OSC, 2.5)],
  alegre: [[-12, -6, 12, 11], (c) => { const d = "M-10.5 -3.5C-4 -1.4 4 -1.4 10.5 -4C10.5 4 5.5 9 0 9C-5.5 9 -10 4 -10.5 -3.5Z"; plano(c, d, OSC); c.save(); c.clip(new Path2D(d)); rect(c, -12, -6, 24, 6.2, "#f8fbfd"); disco(c, 0, 10, 6.5, LEN, 4.6); c.restore(); }],
  risa: [[-14, -8, 14, 15], (c) => { const d = "M-12.5 -5C-5 -2.5 5 -2.5 12.5 -5.5C13 6 7 13 0 13C-7 13 -12.5 6 -12.5 -5Z"; plano(c, d, OSC); c.save(); c.clip(new Path2D(d)); rect(c, -14, -8, 28, 7.4, "#f8fbfd"); disco(c, 0, 14, 8.5, LEN, 6.5); c.restore(); }],
  serio: [[-8, -3, 8, 4], (c) => raya(c, "M-6.5 .6C-2 -.4 2 -.4 6.5 .2", OSC, 2.5)],
  preocupado: [[-9, -5, 9, 5], (c) => raya(c, "M-7 2.4C-4 -2 2.5 -2.4 7 1.6", OSC, 2.5)],
  sorpresa: [[-7, -8, 7, 8], (c) => { disco(c, 0, 0, 4.8, OSC, 6.2); disco(c, 0, 3.6, 3, LEN, 1.9); }],
  a: [[-10, -7, 10, 9], (c) => { disco(c, 0, 0.5, 7.6, OSC, 6.4); c.save(); c.beginPath(); c.ellipse(0, 0.5, 7.6, 6.4, 0, 0, 7); c.clip(); rect(c, -9, -7, 18, 3.6, "#f8fbfd"); disco(c, 0, 6.5, 5, LEN, 3); c.restore(); }],
  e: [[-11, -5, 11, 6], (c) => { const d = "M-8.6 -2.4C-3 -3.6 3 -3.6 8.6 -2.6C8.4 2 4.5 4.6 0 4.6C-4.5 4.6 -8.4 2 -8.6 -2.4Z"; plano(c, d, OSC); c.save(); c.clip(new Path2D(d)); rect(c, -9, -5, 18, 3.4, "#f8fbfd"); c.restore(); }],
  o: [[-6, -7, 6, 7], (c) => disco(c, 0, 0, 4.2, OSC, 5)],
  m: [[-8, -3, 8, 3], (c) => raya(c, "M-5.5 .2C-2 1.2 2 1.2 5.5 0", OSC, 2.5)],
};
interface Gesto { sup: number; inf: number; ang: number; cy: number; ca: number; boca: string; pup?: number }
const ANIMOS: Record<Animo, Gesto> = {
  normal: { sup: 0, inf: 0, ang: 0, cy: 0, ca: 0, boca: "normal" }, alegre: { sup: 0.02, inf: 0.3, ang: 0, cy: 2, ca: -3, boca: "alegre" }, risa: { sup: 0.34, inf: 0.5, ang: 0, cy: 3.4, ca: -5, boca: "risa" },
  serio: { sup: 0.2, inf: 0.06, ang: 9, cy: -2.4, ca: 12, boca: "serio" }, preocupado: { sup: 0.06, inf: 0.04, ang: -11, cy: 2, ca: -17, boca: "preocupado" }, sorpresa: { sup: -0.3, inf: 0, ang: 0, cy: 6.4, ca: -4, boca: "sorpresa", pup: 0.84 },
};
const cache = new WeakMap<Carton, { bocas: Map<string, Recorte>; remache: Recorte }>(), piezas = new Map<string, Recorte>();
/** Cada pieza se recorta una sola vez aunque haya dos copias del muñeco (una por página). */
const pieza = (id: string, b: Caja, f: (c: Ctx) => void, o: Parameters<typeof recorta>[2]): Recorte => { let r = piezas.get(id); if (!r) { r = recorta(b, f, o); piezas.set(id, r); } return r; };
function comunes(c: Carton) {
  let k = cache.get(c); if (!k) {
    const bocas = new Map(Object.entries(BOCAS).map(([n, [b, f]]) => [n, recorta(b, f, { k: 7, margen: 0, grosor: 0.007, tol: 0.14 })] as const)), remache = recorta([-3, -3, 3, 3], (x) => { disco(x, 0, 0, 2.7, "#9a6a1c"); disco(x, -0.2, -0.3, 2.3, "#dba437"); disco(x, -0.8, -1, 1, "#fbe6a6"); }, { k: 10, margen: 0, grosor: 0.016, tol: 0.1 });
    for (const r of [...bocas.values(), remache]) r.tex.userData.comun = true; cache.set(c, (k = { bocas, remache }));
  } return k;
}
const deg = Math.PI / 180, mez = (a: number, b: number, k: number) => a + (b - a) * k;

export class Muneco {
  readonly g = new THREE.Group(); readonly nudos: Record<string, THREE.Group> = {}; readonly mallas: Record<string, THREE.Mesh> = {}; pie: Pie | null = null; pl: Pliego | null = null;
  private giro: THREE.Group; private tira!: THREE.Mesh; private sup: THREE.Mesh[] = []; private inf: THREE.Mesh[] = []; private cejas: THREE.Mesh[] = []; private bocas = new Map<string, THREE.Mesh>();
  private ang: Pose = {}; private meta: Pose = {}; private vel = 9; private gesto: Gesto = { ...ANIMOS.normal }; animo: Animo = "normal"; private mx = 0; private my = 0; private mira = { x: 0, y: 0 }; private cierre = 0; private prox = 1 + Math.random() * 4; private tp = 0; private hablaT = 0; private cab = 0; private cabM = 0; dir: 1 | -1; private dirA: number; private fase = Math.random() * 9; private bal = 0;
  private clavo = ""; quieto = false; private letreros: string[];
  constructor(readonly c: Carton, readonly f: Ficha) {
    this.letreros = Object.keys(f.partes).filter((n) => f.partes[n]!.lee); this.giro = new THREE.Group(); this.g.add(this.giro); this.nudos.raiz = this.giro; this.dir = 1; this.dirA = 1; const { remache } = comunes(c), clavo = c.material(remache.tex, { grano: 0 });
    // Primero los padres, aunque en la ficha estén escritos después.
    const orden: [string, Parte][] = [], quedan = Object.entries(f.partes); while (quedan.length) { const i = quedan.findIndex(([, p]) => !p.de || orden.some(([n]) => n === p.de)); if (i < 0) throw new Error(`${f.id}: parte sin padre`); orden.push(...quedan.splice(i, 1)); }
    for (const [n, p] of orden) {
      const g = new THREE.Group(), e = p.en ?? [0, 0]; g.position.set(e[0] / U, -e[1] / U, 0); (this.nudos[p.de ?? "raiz"] ?? this.giro).add(g); this.nudos[n] = g; const m = c.malla(pieza(`${f.id}.${n}`, p.caja, p.pinta, { k: p.k ?? 4.4, margen: p.m ?? 1.7, grosor: 0.014, tol: 0.22 })); m.userData.comun = true; m.position.z = p.z; m.visible = !p.oculta; g.add(m); this.mallas[n] = m; this.ang[n] = 0;
      for (const [x, y] of p.rem ?? []) { const q = new THREE.Mesh(remache.geo, clavo); q.userData.comun = true; q.position.set(x / U, -y / U, p.z + 0.012); g.add(q); }
    }
    this.ojos(); this.posa("reposo", 0); for (const n in this.meta) this.ang[n] = this.meta[n]!; this.aplica(0);
  }
  private ojos(): void {
    let n = 0; const k = this.f.cara, h = this.nudos[k.en]!, W = k.sep / 2 + k.rx, mk = (b: Caja, f: (c: Ctx) => void, z: number, g = 0.006, m = 0) => { const q = this.c.malla(pieza(`${this.f.id}.ojo${n++}`, b, f, { k: 7, margen: m, grosor: g, tol: 0.14 })); q.userData.comun = true; q.position.z = z; h.add(q); return q; };
    this.tira = mk([-W - 4, -k.ry - 4, W + 4, k.ry + 4], (c) => { rect(c, -W - 4, -k.ry - 4, 2 * W + 8, 2 * k.ry + 8, "#f4f8fb"); for (const s of [-1, 1]) { disco(c, (s * k.sep) / 2, 0, k.pup, "#171a33", k.pup * 1.12); disco(c, (s * k.sep) / 2 - k.pup * 0.34, -k.pup * 0.42, k.pup * 0.3, "#f4f8fb"); } }, k.z - 0.02);
    for (const s of [-1, 1]) {
      const w = k.rx + 2.6, H = 2 * k.ry + 5; const a = mk([-w, -H, w, 1], (c) => { rect(c, -w, -H, 2 * w, H, k.parpado); raya(c, `M${-w} 0L${w} 0`, OSC, 2); }, k.z - 0.0125); a.userData.s = s; this.sup.push(a);
      const b = mk([-w, -1, w, H], (c) => { plano(c, `M${-w} 2C${-w * 0.4} -1.4 ${w * 0.4} -1.4 ${w} 2L${w} ${H}L${-w} ${H}Z`, k.parpado); raya(c, `M${-w} 2C${-w * 0.4} -1.4 ${w * 0.4} -1.4 ${w} 2`, "#a86b5c", 1.2); }, k.z - 0.0135); b.userData.s = s; this.inf.push(b);
      const e = k.ceja, j = mk([-e.w, -e.h - 3, e.w, e.h + 2], (c) => { if (e.pobladas) { const d = `M${-e.w} ${e.h * 0.5}C${-e.w * 0.9} ${-e.h} ${-e.w * 0.3} ${-e.h * 1.5} ${e.w * 0.1} ${-e.h * 1.1}C${e.w * 0.6} ${-e.h * 1.2} ${e.w} ${-e.h * 0.3} ${e.w} ${e.h * 0.4}C${e.w * 0.5} ${-e.h * 0.1} ${-e.w * 0.4} ${-e.h * 0.1} ${-e.w} ${e.h * 0.5}Z`; plano(c, d, e.color); sombra(c, d, "lapiz", T.gris, 0.6); } else raya(c, `M${-e.w + 1.6} ${e.h * 0.4}C${-e.w * 0.3} ${-e.h} ${e.w * 0.4} ${-e.h} ${e.w - 1.6} ${e.h * 0.3}`, e.color, 3); }, e.z ?? k.z + 0.02, 0.008); j.userData.s = s; this.cejas.push(j);
    }
    const { bocas } = comunes(this.c); for (const [n, r] of bocas) { const m = new THREE.Mesh(r.geo, this.c.material(r.tex, { grano: 0 })); m.userData.comun = true; m.layers.enable(1); m.scale.setScalar(k.boca[2]); m.position.set(k.boca[0] / U, -k.boca[1] / U, k.z + 0.011); m.visible = n === "normal"; h.add(m); this.bocas.set(n, m); }
    this.clavo = "normal";
  }
  /** Lo pone de pie en un pliego. */
  entra(pl: Pliego, x: number, z: number, o: { dir?: 1 | -1; alza?: number } = {}): this { this.sal(); this.pl = pl; this.pie = pl.pie(x, z, this.g, { atras: true, alto: this.f.alto / U }); this.pie.alza = o.alza ?? 1; if (o.dir) { this.dir = o.dir; this.dirA = o.dir; } pl.coloca(this.pie); this.baja = pl.vive((dt, t) => this.paso(dt, t)); return this; }
  private baja: (() => void) | null = null;
  /** Lo despega de la página. */
  sal(): void { this.baja?.(); this.baja = null; if (this.pie) this.pl?.pies.delete(this.pie); this.pie?.g.removeFromParent(); this.g.removeFromParent(); this.pie = null; this.pl = null; }
  posa(n: string, d = 0.34): void { const p = this.f.poses[n] ?? this.f.poses.reposo!; this.meta = { ...this.f.poses.reposo, ...p }; this.vel = d <= 0 ? 999 : 2.6 / d; }
  /** Ánimo de la cara. */
  siente(a: Animo): void { this.animo = a; if (this.hablaT <= 0) this.boca(ANIMOS[a].boca); }
  private boca(n: string): void { if (n === this.clavo) return; this.bocas.get(this.clavo)!.visible = false; (this.bocas.get(n) ?? this.bocas.get("normal")!).visible = true; this.clavo = this.bocas.has(n) ? n : "normal"; }
  /** Una sílaba: abre la boca según la vocal. */
  silaba(l: string): void { const b = /[aá]/i.test(l) ? (this.animo === "risa" ? "risa" : "a") : /[eéií]/i.test(l) ? (this.animo === "alegre" ? "alegre" : "e") : /[oóuú]/i.test(l) ? "o" : "m"; this.boca(b); this.hablaT = 0.16; if (Math.random() < 0.3) this.cabM = (Math.random() - 0.4) * 3.4; }
  calla(): void { this.hablaT = 0; this.boca(ANIMOS[this.animo].boca); this.cabM = 0; }
  /** Mira a un punto relativo: -1..1 en cada eje. Se da la vuelta con la cara a la derecha del papel. */
  ojea(x: number, y = 0): void { this.mx = Math.max(-1, Math.min(1, x)) * this.dir; this.my = Math.max(-1, Math.min(1, y)); }
  gira(d: 1 | -1): void { this.dir = d; }
  /** Se desliza por la ranura. */
  ve(libro: { tween(d: number, f: (k: number) => void): Promise<void> }, x: number, z = this.pie!.z, d?: number): Promise<void> {
    const p = this.pie!, x0 = p.x, z0 = p.z, L = Math.hypot(x - x0, z - z0); if (L < 0.01) return Promise.resolve(); if (Math.abs(x - x0) > 0.2) this.gira(x > x0 ? 1 : -1);
    return libro.tween(d ?? 0.35 + L * 0.42, (k) => { p.x = mez(x0, x, k); p.z = mez(z0, z, k); this.bal = Math.sin(k * L * 7.2) * 2.4 * Math.min(1, 4 * k * (1 - k) * 2); this.pl!.coloca(p); });
  }
  alza(libro: { tween(d: number, f: (k: number) => void, e?: (t: number) => number): Promise<void> }, si: boolean, d = 0.55): Promise<void> { const p = this.pie!, a = p.alza, b = si ? 1 : 0; return libro.tween(d, (k) => { p.alza = mez(a, b, k); this.pl!.coloca(p); }, si ? (t) => 1 - (1 - t) ** 3 * Math.cos(t * 5) : undefined); }
  paso(dt: number, t: number): void { if (!this.quieto) this.aplica(dt, t); }
  private aplica(dt: number, t = 0): void {
    const k = this.f.cara, e = 1 - Math.exp(-dt * this.vel), a = ANIMOS[this.animo], g = this.gesto, q = dt === 0 ? 1 : 1 - Math.exp(-dt * 16);
    for (const n in this.meta) this.ang[n] = mez(this.ang[n] ?? 0, this.meta[n]!, dt === 0 ? 1 : e); for (const n in this.ang) { const s = this.nudos[n]; if (!s || n === "raiz") continue; let r = this.ang[n]!; if (this.f.partes[n]!.nivel) for (let p = this.f.partes[n]!.de; p; p = this.f.partes[p]?.de) r -= this.ang[p] ?? 0; s.rotation.z = r * deg; }
    this.cab = mez(this.cab, this.cabM, 1 - Math.exp(-dt * 7)); const resp = Math.sin(t * 1.15 + this.fase); const h = this.nudos[k.en]!; h.rotation.z += (this.cab + resp * 0.5) * deg; this.bal = mez(this.bal, 0, 1 - Math.exp(-dt * 6)); this.giro.rotation.z = this.bal * deg;
    this.dirA = mez(this.dirA, this.dir, 1 - Math.exp(-dt * 13)); if (Math.abs(this.dirA - this.dir) < 0.01) this.dirA = this.dir; const s = Math.abs(this.dirA) < 0.05 ? 0.05 * (Math.sign(this.dirA) || 1) : this.dirA; this.giro.scale.x = s * (this.f.giro ?? 1); for (const n of this.letreros) this.mallas[n]!.scale.x = Math.sign(this.giro.scale.x);
    for (const c of ["sup", "inf", "ang", "cy", "ca"] as const) g[c] = mez(g[c], a[c], q);
    this.prox -= dt; if (this.prox < 0) { this.tp = 0.17; this.prox = 2.6 + Math.random() * 4.4; } this.tp = Math.max(0, this.tp - dt); this.cierre = this.tp > 0 ? Math.sin((this.tp / 0.17) * Math.PI) : 0;
    this.mira.x = mez(this.mira.x, this.mx, q); this.mira.y = mez(this.mira.y, this.my, q); this.tira.position.x = (k.x + this.mira.x * (k.rx - k.pup * 0.62)) / U; this.tira.position.y = -(k.y + this.mira.y * (k.ry - k.pup) * 0.9) / U; this.tira.scale.y = a.pup ?? 1;
    const ab = Math.max(0, (k.reposo ?? 0.16) + g.sup); for (const m of this.sup) { const x = m.userData.s as number, c = mez(ab, 1, this.cierre); m.position.x = (k.x + (x * k.sep) / 2) / U; m.position.y = -(k.y - k.ry - 1 + c * (1.42 * k.ry + 1)) / U; m.rotation.z = x * g.ang * deg * (1 - this.cierre); }
    for (const m of this.inf) { const x = m.userData.s as number; m.position.x = (k.x + (x * k.sep) / 2) / U; m.position.y = -(k.y + k.ry + 1.4 - Math.max(g.inf * 2 * k.ry, this.cierre * (0.58 * k.ry + 2.4))) / U; }
    for (const m of this.cejas) { const x = m.userData.s as number; m.position.x = (k.x + (x * k.sep) / 2) / U; m.position.y = -(k.ceja.y - g.cy) / U; m.rotation.z = x * g.ca * deg; if (k.ceja.pobladas) m.scale.x = -x; }
    if (this.hablaT > 0) { this.hablaT -= dt; if (this.hablaT <= 0) this.boca(this.clavo === "m" ? "m" : "m"); } this.c.sucio = Math.max(this.c.sucio, 1);
  }
  punto(alto = 0.86): THREE.Vector3 { this.g.updateWorldMatrix(true, false); return new THREE.Vector3(0, (this.f.alto / U) * alto, 0.1).applyMatrix4(this.g.matrixWorld); }
}
