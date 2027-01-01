// La máquina del profesor Penrose: un tablero de nogal que se levanta delante del libro. Aquí se montan las fichas, la
// rueda y las tiras, y aquí se ve lo que hace de verdad el código del jugador, acierte o no.
import * as THREE from "three";
import { suena } from "../audio";
import type { Carton } from "../papel/carton";
import type { Libro, Toma } from "../papel/libro";
import type { Toque } from "../papel/pliego";
import { hoja, recorta } from "../papel/tijera";
import { caja, disco, hueco, patron, raya, sombra, T, texto } from "../papel/tinta";
import { Ficha, Filas, type Estilo } from "./fichas";
import { Rueda } from "./rueda";
import { Tiras } from "./tiras";

const ALTO = 4.5, regla = hoja(8, 8).getContext("2d")!;
const rebote = (t: number) => 1 - (1 - t) ** 3 * Math.cos(t * 5), P2 = Math.PI / 2;
export interface Numero { g: THREE.Group; v: number | null; pon(v: unknown): void }
export class Maquina {
  readonly g = new THREE.Group(); readonly tab = new THREE.Group(); readonly sitio = new THREE.Group(); readonly toques: { o: THREE.Object3D; f: Toque }[] = []; arriba = 0; private man = new THREE.Group(); private rue: Rueda | null = null; private gira = 0;
  constructor(readonly c: Carton, readonly L: Libro) {
    this.g.position.set(0, -0.48, 4.02); this.g.add(this.tab); this.g.visible = false;
    const tabla = c.malla(recorta([-312, -452, 312, 0], (x) => {
      const d = "M-304 0L-304 -424C-304 -440 -292 -448 -276 -448L276 -448C292 -448 304 -440 304 -424L304 0Z"; x.fillStyle = "#7d4a48"; x.fill(new Path2D(d)); sombra(x, d, "seco", T.ciruela, 0.9, undefined, 0, 1.7); sombra(x, d, "seco", T.tabla, 0.55, undefined, 0, 1.2); raya(x, "M-294 -8L-294 -420C-294 -432 -286 -438 -274 -438L274 -438C286 -438 294 -432 294 -420L294 -8", T.ciruela, 2);
      caja(x, -284, -400, 568, 366, T.ciruela, 8); hueco(x, () => caja(x, -278, -394, 556, 354, "#000", 5)); caja(x, -126, -434, 252, 28, T.mostaza, 4); raya(x, "M-121 -429L121 -429L121 -411L-121 -411Z", T.ocre, 1.2); texto(x, "MÁQUINA PENROSE", 0, -413.6, 18, T.noche, { f: "Bowlby One", peso: 400, esp: 1.6 });
      for (const [a, b] of [[-290, -424], [290, -424], [-290, -18], [290, -18]] as const) { disco(x, a, b, 5.4, T.ocre); disco(x, a - 0.4, b - 0.6, 4.2, T.mostaza); disco(x, a - 1.4, b - 1.8, 1.4, "#fbe6a6"); } texto(x, "N.º 1 · HAWTHORN HALL", -262, -14, 13, "#d9b0a6", { al: "left", esp: 1.2 }); for (let i = 0; i < 9; i++) caja(x, 150 + i * 14, -24, 7, 12, T.ciruela, 2);
    }, { k: 3, margen: 2.4, grosor: 0.05 }), { grano: 0.1 }); tabla.position.z = 0.02;
    const fondo = c.malla(recorta([-288, -404, 288, -30], (x) => { caja(x, -288, -404, 576, 374, "#1c2d55"); x.save(); x.globalAlpha = 0.5; x.fillStyle = patron(x, "lapiz", "#101c3a", 0, 2); x.fillRect(-288, -404, 576, 374); x.restore(); for (let y = -380; y < -40; y += 23) raya(x, `M-280 ${y}L280 ${y}`, "rgba(183,210,228,.07)", 1); }, { k: 2, margen: 0 }), { grano: 0.1 }); fondo.position.z = -0.05; this.tab.add(tabla, fondo, this.sitio);
    const brazo = c.malla(recorta([-14, -14, 92, 20], (x) => { disco(x, 0, 0, 12, T.pizarra); caja(x, 0, -5, 72, 10, T.pizarra, 4); disco(x, 74, 2, 15, T.rojo); disco(x, 70, -2, 5, "#e88a7c"); disco(x, 0, 0, 5, T.mostaza); }, { k: 4, margen: 1.8 })); this.man.add(brazo); this.man.position.set(3.18, 1.5, 0.06); this.tab.add(this.man); this.L.s.add(this.g); this.L.extras.push({ g: this.g, toques: this.toques }); this.pone(0);
  }
  private pone(k: number): void { this.arriba = k; this.tab.rotation.x = P2 * 0.985 * (1 - k) - 0.15 * k; this.c.sucio = 2; }
  /** De la mesa a estar de pie, como una solapa más. */
  async alza(si: boolean, d = si ? 1.15 : 0.6): Promise<void> { if (this.arriba > 0.5 === si) return; const a = this.arriba, b = si ? 1 : 0; this.g.visible = true; suena(si ? "saca" : "baja"); await this.L.tween(d, (k) => this.pone(a + (b - a) * k), si ? rebote : undefined); if (!si) { this.g.visible = false; this.limpia(); } }
  /** La toma: la máquina llena lo que deja libre la hoja de código. */
  toma(panel = 0): Toma { const an = (innerWidth / innerHeight) * (1 - panel), D = Math.max(panel ? 12.6 : 13.2, 6.95 / (0.536 * an * 0.97)), e = 0.33; return { de: [0.1, 1.62 + D * Math.sin(e), 3.6 + D * Math.cos(e)], a: [0.1, 1.72, 3.6], fov: 30, panel }; }
  /** Da vueltas a la manivela mientras trabaja. */
  async trabaja<V>(p: Promise<V>): Promise<V> { let fin = false; this.gira++; this.L.tarea((dt) => { this.man.rotation.z -= dt * 7; this.c.sucio = Math.max(this.c.sucio, 1); return !fin; }); try { return await p; } finally { fin = true; this.gira--; } }
  /** No sabe qué hacer con eso. */
  async niega(): Promise<void> { suena("mal"); await this.L.tween(0.34, (k) => { this.tab.rotation.z = Math.sin(k * 19) * 0.012 * (1 - k); this.c.sucio = 2; }, (t) => t); this.tab.rotation.z = 0; }
  limpia(): void { this.toques.length = 0; for (const o of [...this.sitio.children]) { o.removeFromParent(); o.traverse((q) => { const m = q as THREE.Mesh; if (!m.isMesh || m.userData.comun) return; m.geometry.dispose(); const k = m.material as THREE.ShaderMaterial, t = k.uniforms?.uMapa?.value as THREE.Texture | undefined; if (t && !t.userData.comun) t.dispose(); k.dispose(); }); } this.c.sucio = 2; }
  private mete<O extends { g: THREE.Object3D }>(o: O, x: number, y: number, z = 0.03): O { o.g.position.set(x, y, z); this.sitio.add(o.g); return o; }
  filas(t: string, x: number, y: number, o: ConstructorParameters<typeof Filas>[3] = {}): Filas { return this.mete(new Filas(this.c, this.L, t, o), x, y); }
  ficha(l: string, e: Estilo, x: number, y: number, esc = 1): Ficha { const f = new Ficha(this.c, l, e); f.g.scale.setScalar(esc); this.sitio.add(f.g); f.en(x, y, 0.03); return f; }
  tiras(l: string[], max: number, x: number, y: number, esc = 1): Tiras { const t = this.mete(new Tiras(this.c, this.L, l, max), x, y); t.g.scale.set(esc, esc, 1); return t; }
  rueda(x: number, y: number, esc = 1, manual = false): Rueda { if (!this.rue) { this.rue = new Rueda(this.c, this.L); this.rue.g.traverse((o) => { o.userData.comun = true; }); } const r = this.rue; r.ang = 0; r.dentro.rotation.z = 0; r.manual = manual; r.alGirar = r.suelta = null; r.g.scale.set(esc, esc, 1); this.mete(r, x, y, 0.05); if (manual) this.toques.push({ o: r.g, f: r.toque }); return r; }
  /** Una etiqueta de papel con un texto. */
  etiqueta(t: string, x: number, y: number, o: { px?: number; fondo?: string; tinta?: string; z?: number; giro?: number; f?: string } = {}): THREE.Mesh {
    const px = o.px ?? 17, f = o.f ?? "Cabin"; regla.font = `700 ${px}px ${f}`; const w = regla.measureText(t).width / 2 + px * 0.55, h = px * 0.82, m = this.c.malla(recorta([-w - 3, -h - 3, w + 3, h + 3], (c) => { caja(c, -w, -h, 2 * w, 2 * h, o.fondo ?? T.nieve); texto(c, t, 0, px * 0.35, px, o.tinta ?? T.tinta, { f }); }, { k: 4, margen: 1.6, grosor: 0.016 }), { grano: 0.06 }); m.position.set(x, y, o.z ?? 0.05); m.rotation.z = o.giro ?? 0; this.sitio.add(m); return m;
  }
  /** Un número en fichas amarillas, con su nombre debajo. */
  numero(cifras: number, nombre: string, x: number, y: number, esc = 1.25): Numero {
    const g = new THREE.Group(), f = Array.from({ length: cifras }, (_, i) => { const q = new Ficha(this.c, " ", "hueco").en((i - (cifras - 1) / 2) * 0.3, 0, 0); g.add(q.g); return q; }); g.scale.setScalar(esc); g.position.set(x, y, 0.03); this.sitio.add(g); if (nombre) this.etiqueta(nombre, x, y - 0.44 * esc, { px: 16, fondo: T.hielo });
    const N: Numero = { g, v: null, pon: (v) => { const n = typeof v === "number" && Number.isFinite(v) ? Math.round(v) : null, t = (v === undefined || v === null || n === null ? "?" : String(n)).slice(-cifras).padStart(cifras, " "); N.v = n; f.forEach((q, i) => q.pon(t[i]!, t[i] === " " ? "hueco" : n === null ? "mal" : "clave")); this.c.sucio = 2; } }; return N;
  }
  /** Tarjeta con una palabra entera. */
  tarjeta(t: string, x: number, y: number, o: { px?: number; fondo?: string; tinta?: string } = {}): THREE.Group { const g = new THREE.Group(), m = this.etiqueta(t, 0, 0, { px: o.px ?? 30, fondo: o.fondo, tinta: o.tinta, z: 0 }); g.add(m); g.position.set(x, y, 0.05); this.sitio.add(g); return g; }
}
export { ALTO as ALTO_MAQUINA };
