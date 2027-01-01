// Un cuarto: su malla, sus luces que se prenden y se apagan por grupos, sus cámaras fijas y quién está adentro.
import * as THREE from "three";
import { G, entre, type V3 } from "../motor/base";
import { Obra, tapado, type Hecho } from "../motor/obra";
import type { Persona } from "../motor/gente";

export interface Camara { p: V3; a: V3; f: number; /** donde manda esta cámara */ z: [number, number, number, number]; id?: string }
export interface Nivel { c: THREE.Vector3; v: number; meta: number; vel: number; parp: number; ritmo?: (t: number) => number }
export interface DefCuarto {
  id: string; nombre: string; grupos: [V3, number][]; camaras: Camara[]; niebla: [V3, number, number, number]; reflejo?: boolean; limite: [number, number, number, number];
  arma(o: Obra): void; listo?(c: Cuarto): void; toca?(c: Cuarto, dt: number, t: number): void; rim?: V3; /** hacia dónde se ve más bonito en los primeros planos */ fondo?: [number, number];
}
const P = new THREE.Vector3();

export class Cuarto {
  readonly esc = new THREE.Scene(); readonly raiz = new THREE.Group(); readonly obra = new Obra(); h!: Hecho; readonly niv: Nivel[]; readonly gente: Persona[] = []; private cam = 0; hecho = false; readonly cosas: Record<string, THREE.Object3D> = {}; readonly datos: Record<string, unknown> = {};
  constructor(readonly d: DefCuarto) { this.niv = Array.from({ length: 8 }, (_, i) => { const g = d.grupos[i] ?? [[0, 0, 0], 0]; return { c: new THREE.Vector3(...g[0]), v: g[1], meta: g[1], vel: 4, parp: 0 }; }); this.esc.add(this.raiz); }
  *arma(pres = 7): Generator<void> { if (this.hecho) return; this.d.arma(this.obra); this.h = yield* this.obra.termina(pres); this.raiz.add(this.h.raiz); this.hecho = true; this.d.listo?.(this); }
  armaYa() { for (const _ of this.arma(1e9)) void _; return this; }
  parte(n: string) { return this.h.partes[n]; }
  pon(...o: THREE.Object3D[]) { for (const x of o) this.h.raiz.add(x); return this; }
  entra(...p: Persona[]) { for (const x of p) { if (!this.gente.includes(x)) this.gente.push(x); this.raiz.add(x.raiz); this.alumbra(x, 1); } return this; }
  sale(...p: Persona[]) { for (const x of p) { const i = this.gente.indexOf(x); if (i >= 0) this.gente.splice(i, 1); this.raiz.remove(x.raiz); } return this; }
  /** Lleva un grupo de luces a otro nivel. Con parpadeo arranca como un tubo viejo. */
  luz(i: number, meta: number, seg = 0.4, parp = 0) { const n = this.niv[i]; n.meta = meta; n.vel = seg <= 0 ? 1e6 : 1 / seg; if (seg <= 0) n.v = meta; n.parp = parp; }
  tinta(i: number, c: V3) { this.niv[i].c.set(...c); }
  nivel(i: number, t: number) { const n = this.niv[i]; let v = n.v * (n.ritmo?.(t) ?? 1); if (n.parp > 0) v *= Math.sin(n.parp * 47) * Math.sin(n.parp * 31 + 1) > 0.05 ? 1 : 0.12; return v; }
  toca(dt: number, t: number) { for (const n of this.niv) { if (n.v !== n.meta) { const d = n.meta - n.v, q = n.vel * dt; n.v = Math.abs(d) <= q ? n.meta : n.v + Math.sign(d) * q; } n.parp = Math.max(0, n.parp - dt); } this.d.toca?.(this, dt, t); }
  /** Deja este cuarto como el que se está viendo. */
  activa(t: number) { for (let i = 0; i < 8; i++) G.uLuz.value[i].copy(this.niv[i].c).multiplyScalar(this.nivel(i, t)); const [c, a, b, m] = this.d.niebla; G.uNiebla.value.set(...c); G.uNieblaD.value.set(a, b, m); }
  camara(x: number, z: number) { const K = this.d.camaras, c = K[this.cam], m = 0.22; if (c && x > c.z[0] - m && x < c.z[2] + m && z > c.z[1] - m && z < c.z[3] + m) return c; const i = K.findIndex((q) => x >= q.z[0] && x <= q.z[2] && z >= q.z[1] && z <= q.z[3]); if (i >= 0) this.cam = i; return K[this.cam]; }
  /** La luz que le cae a alguien: un fondo suave y las tres luces que más pesan donde está parado. */
  alumbra(p: Persona, dt: number) {
    const o = p.pos, y = o.y + p.alto * 0.62, am = new THREE.Vector3(), L: { k: number; d: THREE.Vector3; c: THREE.Vector3 }[] = [], t = G.uT.value;
    for (const l of this.obra.luces) {
      const c = this.niv[l.g], q = this.nivel(l.g, t); if (q < 0.002) continue; if (l.libre && l.r > 50) { am.addScaledVector(c.c, l.i * q * 1.5); continue; } if (l.fija) continue;
      const dx = l.p[0] - o.x, dy = l.p[1] - y, dz = l.p[2] - o.z, d = Math.hypot(dx, dy, dz); if (d > l.r) continue; let v = l.i * (1 - (d / l.r) ** 2) ** 2; if (l.d) v *= entre((-(dx * l.d[0] + dy * l.d[1] + dz * l.d[2]) / d - (l.c ?? 0.7)) / 0.16, 0, 1); if (v < 0.02) continue;
      if (!l.libre && tapado([o.x, y, o.z], [l.p[0], l.p[1], l.p[2]], this.h)) v *= 0.1; am.addScaledVector(c.c, v * q * 0.2); L.push({ k: v * q * (c.c.x + c.c.y + c.c.z), d: new THREE.Vector3(dx / d, dy / d, dz / d), c: c.c.clone().multiplyScalar(v * q * 1.05) });
    }
    L.sort((a, b) => b.k - a.k); while (L.length < 3) L.push({ k: 0, d: new THREE.Vector3(0, 1, 0), c: new THREE.Vector3() }); for (let i = 3; i < L.length; i++) am.addScaledVector(L[i].c, 0.45);
    p.luces(am, L.slice(0, 3).map((q) => q.d), L.slice(0, 3).map((q) => q.c), Math.min(1, dt * 7));
  }
  /** Se puede pisar: dentro del cuarto y fuera de los muebles. */
  libre(x: number, z: number, r = 0.24) { const [a, b, c, d] = this.d.limite; if (x < a + r || x > c - r || z < b + r || z > d - r) return false; for (const q of this.h.choques) { const dx = x - entre(x, q[0], q[2]), dz = z - entre(z, q[1], q[3]); if (dx * dx + dz * dz < r * r) return false; } return true; }
  /** Camino sin atravesar muebles: rejilla de 20 cm y después se quitan los puntos que sobran. */
  ruta(ax: number, az: number, bx: number, bz: number, r = 0.25): THREE.Vector3[] {
    const S = 0.2, [x0, z0, x1, z1] = this.d.limite, W = Math.ceil((x1 - x0) / S), H = Math.ceil((z1 - z0) / S), k = (i: number, j: number) => j * W + i, X = (i: number) => x0 + (i + 0.5) * S, Z = (j: number) => z0 + (j + 0.5) * S, lib = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) lib[k(i, j)] = this.libre(X(i), Z(j), r) ? 1 : 0;
    const cerca = (x: number, z: number) => { let m = -1, d = 9e9; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (lib[k(i, j)]) { const q = (X(i) - x) ** 2 + (Z(j) - z) ** 2; if (q < d) { d = q; m = k(i, j); } } return m; };
    const A = cerca(ax, az), B = cerca(bx, bz); if (A < 0 || B < 0) return []; const g = new Float32Array(W * H).fill(9e9), de = new Int32Array(W * H).fill(-1), ab: number[] = [A], f = new Float32Array(W * H).fill(9e9); g[A] = 0; f[A] = 0; const bi = B % W, bj = Math.floor(B / W);
    while (ab.length) { let m = 0; for (let i = 1; i < ab.length; i++) if (f[ab[i]] < f[ab[m]]) m = i; const c = ab.splice(m, 1)[0]; if (c === B) break; const ci = c % W, cj = Math.floor(c / W); for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const i = ci + di, j = cj + dj; if (i < 0 || j < 0 || i >= W || j >= H || !lib[k(i, j)]) continue; if (di && dj && (!lib[k(ci + di, cj)] || !lib[k(ci, cj + dj)])) continue; const q = g[c] + Math.hypot(di, dj); if (q < g[k(i, j)]) { g[k(i, j)] = q; f[k(i, j)] = q + Math.hypot(i - bi, j - bj); de[k(i, j)] = c; if (!ab.includes(k(i, j))) ab.push(k(i, j)); } } }
    if (A !== B && de[B] < 0) return []; const pts: [number, number][] = []; for (let c = B; c >= 0; c = de[c]) pts.unshift([X(c % W), Z(Math.floor(c / W))]); if (this.libre(bx, bz, r)) pts.push([bx, bz]);
    const recto = (a: [number, number], b: [number, number]) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); for (let i = 1; i < n; i++) if (!this.libre(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, r - 0.02)) return false; return true; };
    const out: THREE.Vector3[] = []; let a: [number, number] = [ax, az], i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !recto(a, pts[j])) j--; out.push(new THREE.Vector3(pts[j][0], 0, pts[j][1])); a = pts[j]; i = j + 1; } return out;
  }
  punto(v: V3) { return P.set(...v).clone(); }
}
