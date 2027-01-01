// Una doble página. Todo lo que se levanta cuelga de una bisagra y su sitio se calcula con el ángulo que forman las
// dos hojas (180° abiertas, 0° cerradas), con la geometría de los libros desplegables de verdad: pliegues en V,
// capas paralelas, mesas a caballo del lomo y solapas que tira una lengüeta.
import * as THREE from "three";
import type { Carton } from "./carton";
import { DENSO, hoja, recorta, textura, U, type Caja, type Corte, type Ctx, type Recorte } from "./tijera";

export const PAG = { w: 5.2, d: 6.6 };
export type Lado = "izq" | "der";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rad = Math.PI / 180, _z = V();
const fija = (o: THREE.Object3D) => { o.matrixAutoUpdate = false; return o; };
/** Al cerrarse, las capas de una misma pieza se aplastan unas contra otras: nada asoma por detrás de la hoja. */
let aplasta = 1;
const pon = (o: THREE.Object3D, p: THREE.Vector3, x: THREE.Vector3, y: THREE.Vector3) => { _z.crossVectors(x, y).multiplyScalar(aplasta); o.matrix.makeBasis(x, y, _z).setPosition(p); o.matrixWorldNeedsUpdate = true; };
export const suave = (t: number) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

export interface Uve { izq: THREE.Group; der: THREE.Group }
/** Algo que está de pie en una página y se tumba al cerrar. `alza` lo pliega aparte (1 de pie, 0 acostado). */
export interface Pie { g: THREE.Group; x: number; z: number; y: number; atras: number; desde: number; alza: number; madre?: THREE.Group; alto: number; th0?: number; zc?: number }

export class Pliego {
  readonly g = new THREE.Group(); readonly hojas: Record<Lado, THREE.Group>; readonly vivos = new Set<(dt: number, t: number) => void>(); readonly pies = new Set<Pie>();
  /** Lo que se puede tocar con la mano. */ readonly toques: { o: THREE.Object3D; f: Toque }[] = [];
  /** La pared del fondo: nada de lo que hay delante puede atravesarla al cerrarse. */ muro: { z: number; al: number } | null = null;
  private mecs: ((th: number, s: number, c: number) => void)[] = []; th = Math.PI;
  constructor(readonly c: Carton, suelo: (c: Ctx) => void, k = 2) {
    this.g.matrixAutoUpdate = false; k *= DENSO.k; const mk = (l: Lado) => {
      const b = hoja(PAG.w * U * k, PAG.d * U * k), x = b.getContext("2d")!; x.fillStyle = "#f4f8fb"; x.fillRect(0, 0, b.width, b.height); x.scale(k, k); x.translate(l === "izq" ? PAG.w * U : 0, (PAG.d * U) / 2); x.lineCap = x.lineJoin = "round"; suelo(x);
      const geo = new THREE.PlaneGeometry(PAG.w, PAG.d); geo.translate(l === "izq" ? -PAG.w / 2 : PAG.w / 2, 0, 0.006); const m = new THREE.Mesh(geo, c.material(textura(b), { grano: 0.3 })); m.userData.suelo = true;
      const g = fija(new THREE.Group()) as THREE.Group; g.add(m); this.g.add(g); return g;
    };
    this.hojas = { izq: mk("izq"), der: mk("der") };
  }
  /** Coloca cada pieza según el ángulo entre las páginas. */
  abre(th: number): void {
    this.th = th; aplasta = Math.max(0.03, Math.min(1, (th - 0.04) / 0.9)); const s = Math.sin(th / 2), c = Math.cos(th / 2), r = V(s, c, 0), l = V(-s, c, 0), at = V(0, 0, -1), o = V();
    pon(this.hojas.der, o, r, at); pon(this.hojas.izq, o, l.clone().negate(), at); for (const m of this.mecs) m(th, s, c); for (const p of this.pies) this.coloca(p); aplasta = 1; this.c.sucio = 2;
  }
  private uveEje(al: number, c: number): THREE.Vector3 { const d = Math.atan2(Math.sin(al) * c, Math.cos(al)), t = d + (Math.cos(al) > 0 ? 1 : -1) * (Math.PI / 2); return V(0, Math.sin(t), Math.cos(t)); }
  /** Inclinación de la pared del fondo para un ángulo del libro. */
  private sube(th: number): number { const m = this.muro; if (!m) return suave((th / Math.PI - 0.3) / 0.7) * (Math.PI / 2); const a = m.al * rad, d = Math.atan2(Math.sin(a) * Math.cos(th / 2), Math.cos(a)); return Math.cos(a) > 0 ? Math.PI / 2 - d : d - Math.PI / 2; }
  /** Ángulo de una solapa: si cae hacia el mismo lado que la pared, van a la par; si cae al revés, espera a que la pared haya subido lo bastante para no cruzarse. */
  private angulo(p: Pie): number {
    if (p.madre || !this.muro) return suave((this.th / Math.PI - p.desde) / (1 - p.desde)) * (Math.PI / 2); if (p.atras === (this.muro.al < 90 ? 1 : -1)) return this.sube(this.th);
    if (p.th0 === undefined || p.zc !== p.z) { p.zc = p.z; const D = p.z - this.muro.z; let tc = 0; for (let i = 1; i <= 30; i++) { const w = (i / 30) * (Math.PI / 2); tc = Math.max(tc, Math.atan2(p.alto * Math.sin(w), D - p.alto * Math.cos(w))); } let a = 0, b = Math.PI; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (this.sube(m) < tc + 0.03) a = m; else b = m; } p.th0 = Math.min(b, Math.PI * 0.95); }
    return suave((this.th - p.th0) / (Math.PI - p.th0)) * (Math.PI / 2);
  }
  /** Pliegue en V a caballo del lomo. alfa < 90 abre hacia el lector y se tumba hacia atrás; > 90, al revés. */
  uve(z: number, alfa: number, izq?: Recorte, der?: Recorte): Uve {
    const a = alfa * rad, G = { izq: fija(new THREE.Group()) as THREE.Group, der: fija(new THREE.Group()) as THREE.Group }, o = V(0, 0, z);
    if (izq) G.izq.add(this.c.malla(izq)); if (der) G.der.add(this.c.malla(der)); this.g.add(G.izq, G.der);
    this.mecs.push((_t, s, c) => { const e = this.uveEje(a, c), k = Math.cos(a), q = Math.sin(a); pon(G.der, o, V(q * s, q * c, k), e); pon(G.izq, o, V(q * s, -q * c, -k), e); });
    return G;
  }
  /** Las dos mitades de un mismo dibujo, con el doblez en x = 0. */
  dobla(z: number, alfa: number, caja: Caja, pinta: (c: Ctx) => void, o: Corte = {}): Uve { return this.uve(z, alfa, recorta([caja[0], caja[1], 0, caja[3]], pinta, { pie: true, ...o, mitad: "izq" }), recorta([0, caja[1], caja[2], caja[3]], pinta, { pie: true, ...o, mitad: "der" })); }
  /** Capa paralela a una mitad de V: se levanta al mismo paso que ella. */
  capa(x: number, z: number, alfa: number, r?: Recorte): THREE.Group {
    const a = alfa * rad, g = fija(new THREE.Group()) as THREE.Group, d = x < 0; if (r) g.add(this.c.malla(r)); this.g.add(g);
    this.mecs.push((_t, s, c) => { const e = this.uveEje(a, c), k = Math.cos(a), q = Math.sin(a); pon(g, V(x * s, Math.abs(x) * c, z), d ? V(q * s, -q * c, -k) : V(q * s, q * c, k), e); });
    return g;
  }
  /** Mesa a caballo del lomo: dos tapas paralelas a las hojas y dos costados paralelos a la bisectriz. */
  mesa(z0: number, z1: number, a: number, h: number, tapa: (c: Ctx) => void, lado?: (c: Ctx) => void, o: Corte & { frente?: (c: Ctx) => void } = {}): Uve {
    const f = (z1 - z0) * U, G = { izq: fija(new THREE.Group()) as THREE.Group, der: fija(new THREE.Group()) as THREE.Group }, p = V(0, h, z1), at = V(0, 0, -1), up = V(0, 1, 0), aU = a * U;
    G.der.add(this.c.malla(recorta([0, -f, aU, 0], tapa, { margen: 0.6, ...o, mitad: "der" }))); G.izq.add(this.c.malla(recorta([-aU, -f, 0, 0], tapa, { margen: 0.6, ...o, mitad: "izq" }))); this.g.add(G.izq, G.der);
    const W: THREE.Group[] = []; if (lado) for (let i = 0; i < 2; i++) { const g = fija(new THREE.Group()) as THREE.Group; g.add(this.c.malla(recorta([0, -h * U, f, 0], lado, { margen: 0.6, ...o }))); this.g.add(g); W.push(g); }
    // El frente cuelga del borde de la tapa y se mete debajo al cerrar.
    const F: THREE.Group[] = []; if (o.frente) for (const l of ["izq", "der"] as const) { const g = fija(new THREE.Group()) as THREE.Group, q = new THREE.Group(), x = this.c.malla(recorta(l === "izq" ? [-aU, -h * U, 0, 0] : [0, -h * U, aU, 0], o.frente, { margen: 0.6, ...o, pie: true, mitad: l })); q.position.y = -h; q.add(x); g.add(q); G[l].add(g); F.push(g); }
    this.mecs.push((t, s, c) => { if (F.length) { const w = suave((t / Math.PI - 0.35) / 0.65) * (Math.PI / 2); for (const g of F) pon(g, V(), V(1, 0, 0), V(0, -Math.cos(w), Math.sin(w))); } pon(G.der, p, V(s, c, 0), at); pon(G.izq, p, V(s, -c, 0), at); if (W[0]) { pon(W[0], V(a * s, a * c, z1), at, up); pon(W[1]!, V(-a * s, a * c, z0), V(0, 0, 1), up); } });
    return G;
  }
  /** Solapa de pie en la página (o sobre una tapa, si se da madre). */
  pie(x: number, z: number, r?: Recorte | THREE.Object3D, o: { atras?: boolean; desde?: number; madre?: THREE.Group; y?: number; alto?: number } = {}): Pie {
    const g = fija(new THREE.Group()) as THREE.Group; if (r) g.add(r instanceof THREE.Object3D ? r : this.c.malla(r));
    const p: Pie = { g, x, z, y: o.y ?? 0, atras: (o.atras ?? z > -0.4) ? 1 : -1, desde: o.desde ?? (o.madre ? 0.8 : 0.3), alza: 1, madre: o.madre, alto: o.alto ?? (r && !(r instanceof THREE.Object3D) ? -r.caja[1] / U : 1.6) }; this.pies.add(p); this.coloca(p); return p;
  }
  coloca(p: Pie): void {
    const w = this.angulo(p) * p.alza, m = p.madre ?? (p.x < 0 ? this.hojas.izq : this.hojas.der); if (p.g.parent !== m) m.add(p.g);
    pon(p.g, V(p.x, p.madre ? p.z : -p.z, p.y + 0.01), V(1, 0, 0), V(0, Math.cos(w) * p.atras, Math.sin(w))); this.c.sucio = 2;
  }
  /** Mueble de tres caras en una sola página. Se inclina al mismo paso y hacia el mismo lado que la pared del fondo. */
  mueble(x: number, z: number, w: number, h: number, f: number, d: { frente: (c: Ctx) => void; tapa?: (c: Ctx) => void; lado?: (c: Ctx) => void; k?: number; cajaF?: Caja }): { frente: THREE.Group; tapa: THREE.Group } {
    const k = d.k ?? 2, W = w * U, H = h * U, F = f * U, mk = (r?: THREE.Object3D) => { const g = fija(new THREE.Group()) as THREE.Group; if (r) g.add(r); this.hojas[x < 0 ? "izq" : "der"].add(g); return g; }, P = mk(this.c.malla(recorta(d.cajaF ?? [-W / 2, -H, W / 2, 0], d.frente, { k, pie: true, margen: 0.8 }))), tapa = mk(d.tapa ? this.c.malla(recorta([-W / 2, -F, W / 2, 0], d.tapa, { k, margen: 0.8 })) : undefined), lados = [0, 1].map(() => mk(d.lado ? this.c.malla(recorta([0, -H, F, 0], d.lado, { k, margen: 0.8 })) : undefined));
    this.mecs.push((th) => { const a = this.sube(th), q = this.muro && this.muro.al > 90 ? -1 : 1, c = Math.cos(a) * q, s = Math.sin(a); pon(P, V(x, -z, 0.01), V(1, 0, 0), V(0, c, s)); pon(tapa, V(x, -z + h * c, h * s + 0.01), V(1, 0, 0), V(0, 1, 0)); pon(lados[0]!, V(x + w / 2, -z, 0.01), V(0, 1, 0), V(0, c, s)); pon(lados[1]!, V(x - w / 2, -z + f, 0.01), V(0, -1, 0), V(0, c, s)); });
    return { frente: P, tapa };
  }
  vive(f: (dt: number, t: number) => void): () => void { this.vivos.add(f); return () => this.vivos.delete(f); }
  /** Hace que un grupo responda a la mano. */
  toca(o: THREE.Object3D, f: Toque): void { this.toques.push({ o, f }); }
  suelta(): void { const v = new Set<THREE.Object3D>(); this.g.traverse((o) => { if (v.has(o)) return; v.add(o); const m = o as THREE.Mesh; if (m.isMesh && !m.userData.comun && !m.userData.fija) { m.geometry.dispose(); const k = m.material as THREE.ShaderMaterial, t = k.uniforms?.uMapa?.value as THREE.Texture | undefined; if (t && !t.userData.comun) t.dispose(); k.dispose(); } }); this.g.removeFromParent(); this.vivos.clear(); }
}
export interface Toque { nombre: string; /** Se arrastra: recibe el aviso del puntero al bajar. */ coge?(e: PointerEvent): void; clic(p: THREE.Vector3): void; /** Cuánto se levanta al pasar la mano. */ sobre?(si: boolean): void; activo?(): boolean }
