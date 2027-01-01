// Tiras de frecuencia: cada letra tiene una, y salen del bolsillo tanto como haya contado el código.
import * as THREE from "three";
import type { Carton } from "../papel/carton";
import { recorta } from "../papel/tijera";
import { caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import { Ficha, type Mov } from "./fichas";
const KU = 0.2;
export class Tiras {
  readonly g = new THREE.Group(); readonly t = new Map<string, { g: THREE.Group; f: Ficha; n: Ficha[]; v: number; x: number }>(); private geo: THREE.BufferGeometry; private mat: THREE.ShaderMaterial; readonly bandera: THREE.Group; readonly W: number; private largo: number;
  constructor(readonly c: Carton, readonly mv: Mov, readonly letras: string[], max: number, o: { w?: number } = {}) {
    this.W = Math.min(0.34, (o.w ?? 5.3) / letras.length); this.largo = max * KU + 0.9; const L = this.largo * 100, r = recorta([-11, -L, 11, 0], (x) => { caja(x, -11, -L, 22, L, T.nieve); for (let i = 0; i * KU * 100 < L; i++) { const y = -L + 44 + i * KU * 100; raya(x, `M-9 ${y}L${i % 5 ? 1 : 8} ${y}`, i % 5 ? T.cielo : T.tinta, 1.4); } caja(x, -11, -L, 22, 40, T.hielo); }, { k: 3, margen: 1, grosor: 0.016 }); this.geo = r.geo; this.mat = c.material(r.tex, { grano: 0.1 });
    letras.forEach((l, i) => { const g = new THREE.Group(), m = new THREE.Mesh(this.geo, this.mat); m.layers.enable(1); const f = new Ficha(c, l, "cifra").en(0, this.largo - 0.24, 0.022); f.g.scale.setScalar(Math.min(0.8, this.W / 0.34)); g.add(m, f.g); const x = (i - (letras.length - 1) / 2) * this.W; g.position.set(x, this.yDe(0), -0.03 - (i % 2) * 0.018); g.scale.x = Math.min(1, this.W / 0.25); this.g.add(g); this.t.set(l, { g, f, n: [], v: 0, x }); });
    const bo = c.malla(recorta([-284, 0, 284, 92], (x) => { caja(x, -284, 0, 568, 92, T.pino); sombra(x, new Path2D("M-284 0H284V92H-284Z"), "lapiz", T.noche, 0.8); raya(x, "M-276 8H276V84H-276Z", T.mostaza, 2); for (const s of [-270, 270]) disco(x, s, 14, 3.4, T.mostaza); }, { k: 2, margen: 1.6 }), { grano: 0.16 }); bo.position.set(0, 0, 0.05); this.g.add(bo);
    this.bandera = new THREE.Group(); const ba = c.malla(recorta([-3, -52, 44, 0], (x) => { caja(x, -2, -50, 4, 50, T.ocre); const d = "M2 -50L42 -40L2 -26Z"; plano(x, d, T.rojo); sombra(x, d, "lapiz", T.vino, 0.8); }, { k: 4, margen: 1.2 })); this.bandera.add(ba); this.bandera.visible = false; this.g.add(this.bandera);
  }
  private yDe(v: number): number { return v * KU - this.largo + 0.02; }
  async sube(l: string, v: number, d = 0.35): Promise<void> { const t = this.t.get(l); if (!t) return; const a = t.v; t.v = v; await this.mv.tween(d, (k) => { t.g.position.y = this.yDe(a + (v - a) * k); this.c.sucio = 2; }, (x) => 1 - (1 - x) ** 3); }
  pon(l: string, v: number): void { const t = this.t.get(l); if (t) { t.v = v; t.g.position.y = this.yDe(v); this.c.sucio = 2; } }
  cima(l: string): { x: number; y: number } | null { const t = this.t.get(l); return t ? { x: t.g.position.x, y: t.v * KU + 0.02 } : null; }
  async marca(l: string): Promise<void> { const p = this.cima(l); this.bandera.visible = !!p; if (!p) return; await this.mv.tween(0.45, (k) => { this.bandera.position.set(p.x, p.y + (1 - k) * 0.9, 0.03); this.c.sucio = 2; }, (t) => 1 - (1 - t) ** 3); this.t.get(l)!.f.pon(l, "claro"); }
  async ordena(orden: string[], d = 0.7): Promise<void> { const de = new Map([...this.t].map(([l, t]) => [l, t.g.position.x])), n = this.letras.length; await this.mv.tween(d, (k) => { orden.forEach((l, i) => { const t = this.t.get(l); if (!t) return; const x = (i - (n - 1) / 2) * this.W; t.g.position.x = de.get(l)! + (x - de.get(l)!) * k; t.g.position.z = -0.03 - (i % 2) * 0.018 + Math.sin(k * Math.PI) * 0.02 * (i % 3); }); this.c.sucio = 2; }); }
}
