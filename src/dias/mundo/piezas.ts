// Piezas del decorado de dibujo: nada es recto del todo. Cada pieza lleva su número, y entre números distintos va la línea.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { rbox } from "../../maqueta/engine/build";
import { pintura } from "./dibujo";
export { plate, rbox, rcyl, tube, turned } from "../../maqueta/engine/build";

export type V3 = [number, number, number];
export interface Sitio { p?: V3; r?: V3; s?: V3 | number }
const aMatriz = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }: Sitio) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s));

/** Bloque de dibujo animado: más ancho abajo o arriba (cono), con panza, con caída. */
export function bloque(w: number, h: number, d: number, o: { cono?: number; conoZ?: number; panza?: number; r?: number; ladea?: number } = {}): THREE.BufferGeometry {
  const { cono = 0, conoZ = cono, panza = 0, r = Math.min(w, h, d) * 0.12, ladea = 0 } = o, g = rbox(w, h, d, r, 3), P = g.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) / (h / 2), k = 1 - y * y; P.setXYZ(i, P.getX(i) * (1 - y * cono) * (1 + panza * k) + y * ladea, P.getY(i), P.getZ(i) * (1 - y * conoZ) * (1 + panza * k)); }
  g.computeVertexNormals(); return g;
}
/** Plancha con muchos cortes, para que se pueda torcer. */
export const plancha = (w: number, h: number, sx = 8, sy = 8) => new THREE.PlaneGeometry(w, h, sx, sy);

let numero = 1;
const tuerce = (p: THREE.Vector3, k: number) => { const { x, y, z } = p; p.x += k * (Math.sin(y * 4.1 + z * 2.3) + 0.5 * Math.sin(y * 9.7 + x * 3)); p.y += k * 0.7 * (Math.sin(x * 3.3 + z * 1.9) + 0.4 * Math.sin(x * 8.1)); p.z += k * 0.6 * Math.sin(x * 2.9 + y * 3.7); };

export class Cajon {
  private m = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private pila: THREE.Matrix4[] = [new THREE.Matrix4()];
  private comun = 0;
  /** chueco: cuánto se tuerce todo. */
  constructor(private plana: THREE.Material, private chueco = 0.008) {}
  en(s: Sitio, fn: () => void) { this.pila.push(this.pila[this.pila.length - 1].clone().multiply(aMatriz(s))); fn(); this.pila.pop(); }
  /** Todo lo que se añada dentro es un solo objeto: sin línea entre sus partes. */
  junto(fn: () => void) { const a = this.comun; this.comun = ++numero; fn(); this.comun = a; }
  mas(g0: THREE.BufferGeometry, color: string, s: Sitio = {}, o: { m?: THREE.Material; brillo?: number; recto?: boolean } = {}): this {
    const g = g0.index ? g0.toNonIndexed() : g0.clone(); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(this.pila[this.pila.length - 1].clone().multiply(aMatriz(s)));
    const P = g.getAttribute("position") as THREE.BufferAttribute, n = P.count, v = new THREE.Vector3(); if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2));
    if (this.chueco && !o.recto) for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i); tuerce(v, this.chueco); P.setXYZ(i, v.x, v.y, v.z); }
    const c = pintura(color), C = new Float32Array(n * 3), D = new Float32Array(n * 2), id = this.comun || ++numero; for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); D[i * 2] = id % 2000 + 1; D[i * 2 + 1] = o.brillo ?? 0; }
    g.setAttribute("color", new THREE.BufferAttribute(C, 3)); g.setAttribute("dato", new THREE.BufferAttribute(D, 2));
    const q = o.m ?? this.plana, L = this.m.get(q); if (L) L.push(g); else this.m.set(q, [g]); return this;
  }
  hecho(sombra = true): THREE.Group {
    const o = new THREE.Group(); for (const [q, L] of this.m) { const x = new THREE.Mesh(mergeGeometries(L, false)!, q); x.castShadow = sombra && !(q as THREE.ShaderMaterial).uniforms.propia.value; x.receiveShadow = true; o.add(x); } return o;
  }
}
