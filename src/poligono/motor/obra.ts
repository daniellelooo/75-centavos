// El constructor de cuartos: junta cajas, muros y torneados en una sola malla y calcula la luz de cada vértice por grupos.
import * as THREE from "three";
import { G, LINTERNA, NIEBLA, SALTO, color, type V3 } from "./base";
import { capa, pila } from "./pintura";

export interface Op {
  /** textura */ t?: string; /** color */ c?: string | V3; /** color de abajo, para degradar */ c2?: string | V3; /** metros que mide una repetición */ e?: number;
  /** la textura ocupa la cara entera */ lleno?: boolean; /** metros por división */ seg?: number; /** grupo con el que se enciende */ g?: number; /** cuánto enciende */ f?: number;
  /** cuánto refleja el piso */ b?: number; /** si tapa la luz */ s?: boolean; /** corrimiento de la textura */ o?: [number, number]; /** recorte de la textura */ uv?: [number, number, number, number];
  /** caras que se dibujan */ caras?: string; por?: Partial<Record<"x" | "X" | "y" | "Y" | "z" | "Z", Op>>; /** giro de la textura en cuartos de vuelta */ gira?: number;
}
export interface Luz { g: number; p: V3; i: number; r: number; /** cono: dirección y coseno */ d?: V3; c?: number; /** sin sombra */ libre?: boolean; /** no alumbra a la gente */ fija?: boolean }
interface Cubo { P: number[]; N: number[]; U: number[]; C: number[]; D: number[]; I: number[]; piv: V3 }
const cubo = (piv: V3 = [0, 0, 0]): Cubo => ({ P: [], N: [], U: [], C: [], D: [], I: [], piv });

const VM = /* glsl */`
attribute vec4 aDat; attribute vec3 aCol; attribute vec4 aL0; attribute vec4 aL1; uniform vec3 uLuz[8]; ${SALTO}
varying vec3 vC; varying vec2 vU; varying vec3 vA; varying vec4 vD; varying vec3 vP; varying vec3 vN;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.); vec4 p = salta(projectionMatrix * viewMatrix * w);
  if (uEspejo < 0. && aDat.w > 0.) p = vec4(3., 3., 3., 1.);
  gl_Position = p; vU = uv; vA = vec3(uv * p.w, p.w);
  vec3 l = aL0.x * uLuz[0] + aL0.y * uLuz[1] + aL0.z * uLuz[2] + aL0.w * uLuz[3] + aL1.x * uLuz[4] + aL1.y * uLuz[5] + aL1.z * uLuz[6] + aL1.w * uLuz[7];
  l += uLuz[int(aDat.y)] * aDat.z; vC = aCol * l; vP = w.xyz; vP.y *= uEspejo; vN = mat3(modelMatrix) * normal; vN.y *= uEspejo; vD = vec4(aDat.x, aDat.w, p.w, 0.);
}`;
const FM = /* glsl */`
uniform sampler2DArray uTex; uniform float uAfin; uniform sampler2D uReflejo; uniform float uHayR; ${LINTERNA} ${NIEBLA}
varying vec3 vC; varying vec2 vU; varying vec3 vA; varying vec4 vD; varying vec3 vP; varying vec3 vN;
void main() {
  vec2 q = mix(vU, vA.xy / vA.z, uAfin); vec4 t = texture(uTex, vec3(q, floor(vD.x + .5))); if (t.a < .5) discard;
  vec3 n = normalize(vN), c = t.rgb * (vC + linterna(vP, n));
  if (vD.y > 0. && uHayR > 0.) { vec3 r = texelFetch(uReflejo, ivec2(gl_FragCoord.xy), 0).rgb; float f = pow(1. - abs(dot(normalize(cameraPosition - vP), n)), 2.); float k = vD.y * mix(.3, 1., f) * (.55 + .45 * t.g); c = c * (1. - k * .45) + r * k; }
  gl_FragColor = vec4(niebla(hombro(c), vD.z), 1.);
}`;
const comunes = { uRes: G.uRes, uSalto: G.uSalto, uEspejo: G.uEspejo, uLuz: G.uLuz, uNiebla: G.uNiebla, uNieblaD: G.uNieblaD, uLintP: G.uLintP, uLintD: G.uLintD, uLintC: G.uLintC, uT: G.uT, uAfin: G.uAfin };
export const matMundo = new THREE.ShaderMaterial({ uniforms: { ...comunes, uTex: pila, uReflejo: G.uReflejo, uHayR: G.uHayR }, vertexShader: VM, fragmentShader: FM });
/** Suma luz: haces, resplandores en el piso, bombillos. */
const matSuma = new THREE.ShaderMaterial({ uniforms: comunes, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: `attribute vec4 aDat; attribute vec3 aCol; uniform vec3 uLuz[8]; ${SALTO} varying vec3 vC; varying float vZ; void main(){ vec4 p = salta(projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.)); gl_Position = p; vC = aCol * uLuz[int(aDat.y)] * aDat.z; vZ = p.w; }`, fragmentShader: `uniform vec3 uNieblaD; varying vec3 vC; varying float vZ; void main(){ gl_FragColor = vec4(vC * (1. - clamp((vZ - uNieblaD.x) / (uNieblaD.y - uNieblaD.x), 0., 1.) * uNieblaD.z * .7), 1.); }` });
const matHalo = new THREE.ShaderMaterial({ uniforms: comunes, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 aDat; attribute vec3 aCol; attribute vec3 aEsq; uniform vec3 uLuz[8]; ${SALTO} varying vec3 vC; varying vec2 vE; void main(){ vec4 m = viewMatrix * modelMatrix * vec4(position,1.); float z = -m.z; m.xyz += normalize(-m.xyz) * min(aEsq.z * .9, z * .3); m.xy += aEsq.xy * aEsq.z; gl_Position = projectionMatrix * m; vC = aCol * uLuz[int(aDat.y)] * aDat.z; vE = aEsq.xy; }`, fragmentShader: `varying vec3 vC; varying vec2 vE; void main(){ float r = length(vE); if (r > 1.) discard; float a = (1. - r) * (1. - r); gl_FragColor = vec4(vC * (a * .75 + smoothstep(.22, .0, r) * .5), 1.); }` });
const matVidrio = new THREE.ShaderMaterial({ uniforms: { ...comunes, uTex: pila }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: VM, fragmentShader: `uniform sampler2DArray uTex; ${NIEBLA} varying vec3 vC; varying vec2 vU; varying vec4 vD; void main(){ vec4 t = texture(uTex, vec3(vU, floor(vD.x + .5))); gl_FragColor = vec4(niebla(t.rgb * vC, vD.z), vD.y); }` });

export interface Hecho { raiz: THREE.Group; partes: Record<string, THREE.Mesh>; cajas: Float32Array; nCajas: number; /** lo mismo sin los muros: estorba a la cámara */ muebles: Float32Array; nMuebles: number; choques: [number, number, number, number][]; vertices: number }
const corta = (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, B: Float32Array, n: number) => {
  for (let i = 0; i < n; i++) {
    const k = i * 6; let a = 0.002, b = 0.985;
    for (let e = 0; e < 3; e++) { const o = e === 0 ? ox : e === 1 ? oy : oz, d = e === 0 ? dx : e === 1 ? dy : dz, lo = B[k + e], hi = B[k + e + 3]; if (Math.abs(d) < 1e-7) { if (o < lo || o > hi) { a = 2; break; } continue; } let t0 = (lo - o) / d, t1 = (hi - o) / d; if (t0 > t1) { const t = t0; t0 = t1; t1 = t; } if (t0 > a) a = t0; if (t1 < b) b = t1; if (a > b) break; }
    if (a <= b) return true;
  }
  return false;
};
export const tapado = (o: V3, p: V3, h: { cajas: Float32Array; nCajas: number }) => corta(o[0], o[1], o[2], p[0] - o[0], p[1] - o[1], p[2] - o[2], h.cajas, h.nCajas);

/** Entre dos puntos no se atraviesa ningún mueble. Los muros no cuentan: por detrás no se ven. */
export const despejado = (o: V3, p: V3, h: { muebles: Float32Array; nMuebles: number }) => !corta(o[0], o[1], o[2], p[0] - o[0], p[1] - o[1], p[2] - o[2], h.muebles, h.nMuebles);

export class Obra {
  private cubos = new Map<string, Cubo>([["", cubo()]]); private cual = ""; private M = new THREE.Matrix4(); private pila: THREE.Matrix4[] = [];
  private v = new THREE.Vector3(); private nn = new THREE.Vector3(); private cajas: number[] = []; private sueltas: number[] = []; readonly choques: [number, number, number, number][] = [];
  private suma = cubo(); private halos: { p: V3; r: number; c: V3; g: number; f: number }[] = []; private vid = cubo(); readonly luces: Luz[] = [];

  /** Dibuja con otra posición y giro. */
  con(x: number, y: number, z: number, ry: number, fn: () => void, s = 1, rx = 0, rz = 0) { this.pila.push(this.M.clone()); this.M.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")), new THREE.Vector3(s, s, s))); fn(); this.M = this.pila.pop()!; }
  /** Lo que se dibuje aquí queda en una malla aparte que se puede mover. */
  parte(n: string, piv: V3, fn: () => void) { const p = this.pt(piv), antes = this.cual; this.cubos.set(n, cubo(p)); this.cual = n; fn(); this.cual = antes; }
  pt(p: V3): V3 { this.v.set(...p).applyMatrix4(this.M); return [this.v.x, this.v.y, this.v.z]; }
  private vert(C: Cubo, p: V3, n: V3, u: number, v: number, c: V3, d: [number, number, number, number]) { this.v.set(...p).applyMatrix4(this.M); this.nn.set(...n).transformDirection(this.M); C.P.push(this.v.x, this.v.y, this.v.z); C.N.push(this.nn.x, this.nn.y, this.nn.z); C.U.push(u, v); C.C.push(...c); C.D.push(...d); return C.P.length / 3 - 1; }
  private dat(o: Op): [number, number, number, number] { return [capa(o.t ?? "liso"), o.g ?? 0, o.f ?? 0, o.b ?? 0]; }

  /** Cara de cuatro puntas: abajo izquierda, abajo derecha, arriba derecha, arriba izquierda. */
  quad(a: V3, b: V3, c: V3, d: V3, o: Op = {}, C = this.cubos.get(this.cual)!) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const L = Math.hypot(ux, uy, uz), H = Math.hypot(vx, vy, vz), seg = o.seg ?? 0.5, I = Math.max(1, Math.round(L / seg)), J = Math.max(1, Math.round(H / seg)), col = color(o.c), c2 = o.c2 === undefined ? col : color(o.c2), dt = this.dat(o), e = o.e ?? 2, [ox, oy] = o.o ?? [0, 0], base = C.P.length / 3, R = o.uv ?? [0, 0, 1, 1];
    for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) {
      const s = i / I, t = j / J, p: V3 = [0, 1, 2].map((k) => (a[k] * (1 - s) + b[k] * s) * (1 - t) + (d[k] * (1 - s) + c[k] * s) * t) as V3;
      let u: number, v: number;
      if (o.lleno || o.uv) { u = R[0] + (R[2] - R[0]) * s; v = R[1] + (R[3] - R[1]) * t; for (let g = 0; g < (o.gira ?? 0); g++) [u, v] = [v, 1 - u]; }
      else if (Math.abs(ny) > 0.7) { u = p[0] / e + ox; v = -p[2] / e + oy; } else if (Math.abs(nx) > 0.7) { u = (nx > 0 ? -p[2] : p[2]) / e + ox; v = p[1] / e + oy; } else { u = (nz > 0 ? p[0] : -p[0]) / e + ox; v = p[1] / e + oy; }
      this.vert(C, p, [nx, ny, nz], u, v, [0, 1, 2].map((k) => c2[k] + (col[k] - c2[k]) * t) as V3, dt);
    }
    const W = I + 1; for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const p = base + j * W + i; if ((i + j) % 2) C.I.push(p, p + 1, p + W, p + 1, p + W + 1, p + W); else C.I.push(p, p + 1, p + W + 1, p, p + W + 1, p + W); }
  }
  /** Caja parada en y, centrada en x y z. */
  caja(x: number, y: number, z: number, w: number, h: number, d: number, o: Op = {}) {
    const x0 = x - w / 2, x1 = x + w / 2, y1 = y + h, z0 = z - d / 2, z1 = z + d / 2, f = o.caras ?? (y < 0.011 && !this.pila.length ? "xXYzZ" : "xXyYzZ"), q = (k: "x" | "X" | "y" | "Y" | "z" | "Z") => ({ ...o, ...(o.por?.[k] ?? {}) });
    if (f.includes("Z")) this.quad([x0, y, z1], [x1, y, z1], [x1, y1, z1], [x0, y1, z1], q("Z")); if (f.includes("z")) this.quad([x1, y, z0], [x0, y, z0], [x0, y1, z0], [x1, y1, z0], q("z"));
    if (f.includes("X")) this.quad([x1, y, z1], [x1, y, z0], [x1, y1, z0], [x1, y1, z1], q("X")); if (f.includes("x")) this.quad([x0, y, z0], [x0, y, z1], [x0, y1, z1], [x0, y1, z0], q("x"));
    if (f.includes("Y")) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], { ...q("Y"), c2: o.por?.Y?.c2 ?? q("Y").c }); if (f.includes("y")) this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { ...q("y"), c: q("y").c2 ?? q("y").c });
    if (o.s !== false && Math.max(w, h, d) > 0.28 && w * h + h * d + w * d > 0.05) this.tapa(x0, y, z0, x1, y1, z1);
  }
  /** Caja invisible que solo hace sombra. */
  tapa(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, muro = false) { let a: V3 = [9e9, 9e9, 9e9], b: V3 = [-9e9, -9e9, -9e9]; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const p = this.pt([x, y, z]); a = a.map((v, i) => Math.min(v, p[i])) as V3; b = b.map((v, i) => Math.max(v, p[i])) as V3; } this.cajas.push(...a, ...b); if (!muro) this.sueltas.push(...a, ...b); }
  /** Donde la gente no puede pisar. */
  choca(x: number, z: number, w: number, d: number) { const c = ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([i, j]) => this.pt([x + (i * w) / 2, 0, z + (j * d) / 2])); this.choques.push([Math.min(...c.map((p) => p[0])), Math.min(...c.map((p) => p[2])), Math.max(...c.map((p) => p[0])), Math.max(...c.map((p) => p[2]))]); }
  /** Muro visto desde adentro, de izquierda a derecha, con huecos [desde, hasta, abajo, arriba]. */
  muro(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, o: Op = {}, huecos: [number, number, number, number][] = []) {
    const L = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / L, dz = (z1 - z0) / L, S = [...new Set([0, L, ...huecos.flatMap((h) => [h[0], h[1]])])].sort((a, b) => a - b), Y = [...new Set([y0, y1, ...huecos.flatMap((h) => [h[2], h[3]])])].filter((v) => v >= y0 && v <= y1).sort((a, b) => a - b);
    for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j + 1 < Y.length; j++) {
      const ms = (S[i] + S[i + 1]) / 2, my = (Y[j] + Y[j + 1]) / 2; if (huecos.some((h) => ms > h[0] && ms < h[1] && my > h[2] && my < h[3])) continue;
      const a = S[i], b = S[i + 1], p = (s: number, y: number): V3 => [x0 + dx * s, y, z0 + dz * s]; this.quad(p(a, Y[j]), p(b, Y[j]), p(b, Y[j + 1]), p(a, Y[j + 1]), o);
      const ex = dz * 0.16, ez = -dx * 0.16, [A, B] = [p(a, Y[j]), p(b, Y[j + 1])]; if (o.s !== false) this.tapa(Math.min(A[0], B[0], A[0] + ex, B[0] + ex), Y[j], Math.min(A[2], B[2], A[2] + ez, B[2] + ez), Math.max(A[0], B[0], A[0] + ex, B[0] + ex), Y[j + 1], Math.max(A[2], B[2], A[2] + ez, B[2] + ez), true);
    }
  }
  piso(x0: number, z0: number, x1: number, z1: number, o: Op = {}, y = 0) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { seg: 0.4, ...o }); }
  cielo(x0: number, z0: number, x1: number, z1: number, y: number, o: Op = {}) { this.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], { seg: 0.7, ...o }); }
  /** Torneado: anillos [alto, radio] o [alto, radio x, radio z, corre x, corre z]. */
  torno(x: number, y: number, z: number, aros: number[][], n: number, o: Op & { tapas?: boolean; vueltas?: number; cols?: (string | V3)[]; arco?: [number, number] } = {}) {
    const C = this.cubos.get(this.cual)!, dt = this.dat(o), base = C.P.length / 3, [a0, a1] = o.arco ?? [0, Math.PI * 2], alto = aros[aros.length - 1][0] - aros[0][0] || 1;
    aros.forEach((r, j) => { const a = aros[Math.max(0, j - 1)], b = aros[Math.min(aros.length - 1, j + 1)], dy = b[0] - a[0], dr = b[1] - a[1], col = color(o.cols?.[j] ?? o.c); for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n, s = Math.sin(t), c = Math.cos(t), rx = r[1], rz = r[2] ?? r[1], h = Math.hypot(dy, dr) || 1; this.vert(C, [x + s * rx + (r[3] ?? 0), y + r[0], z + c * rz + (r[4] ?? 0)], [(s * dy) / h, -dr / h, (c * dy) / h], (i / n) * (o.vueltas ?? 1), (r[0] - aros[0][0]) / alto, col, dt); } });
    for (let j = 0; j + 1 < aros.length; j++) for (let i = 0; i < n; i++) { const p = base + j * (n + 1) + i, q = p + n + 1; C.I.push(p, p + 1, q + 1, p, q + 1, q); }
    if (o.tapas !== false) for (const [j, s] of [[aros.length - 1, 1], [0, -1]] as const) { const r = aros[j]; if (r[1] < 0.004) continue; const col = color(o.cols?.[j] ?? o.c), m = this.vert(C, [x + (r[3] ?? 0), y + r[0], z + (r[4] ?? 0)], [0, s, 0], 0.5, 0.5, col, dt), k = C.P.length / 3; for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; this.vert(C, [x + Math.sin(t) * r[1] + (r[3] ?? 0), y + r[0], z + Math.cos(t) * (r[2] ?? r[1]) + (r[4] ?? 0)], [0, s, 0], 0.5 + Math.sin(t) * 0.5, 0.5 + Math.cos(t) * 0.5, col, dt); } for (let i = 0; i < n; i++) if (s > 0) C.I.push(m, k + i, k + i + 1); else C.I.push(m, k + i + 1, k + i); }
    const R = Math.max(...aros.map((r) => r[1])); if (o.s !== false && R > 0.12) { const q = R * 0.78; this.tapa(x - q, y + aros[0][0], z - q, x + q, y + aros[aros.length - 1][0], z + q); }
  }
  tubo(a: V3, b: V3, r: number, n = 6, o: Op = {}) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); this.pila.push(this.M.clone());
    this.M.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...a), q, new THREE.Vector3(1, 1, 1))); const k = Math.max(1, Math.round(L / (o.seg ?? 0.6))); this.torno(0, 0, 0, Array.from({ length: k + 1 }, (_, i) => [(L * i) / k, r]), n, { s: false, ...o }); this.M = this.pila.pop()!;
  }
  tri(a: V3, b: V3, c: V3, o: Op = {}) { const C = this.cubos.get(this.cual)!, u = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(), n: V3 = [u.x, u.y, u.z], dt = this.dat(o), col = color(o.c), k = this.vert(C, a, n, 0, 0, col, dt); this.vert(C, b, n, 1, 0, col, dt); this.vert(C, c, n, 0.5, 1, col, dt); C.I.push(k, k + 1, k + 2); }

  luz(g: number, p: V3, i: number, r: number, mas: Partial<Luz> = {}) { this.luces.push({ g, p: this.pt(p), i, r, ...mas }); }
  halo(p: V3, r: number, c: string | V3, g: number, f = 1) { this.halos.push({ p: this.pt(p), r, c: color(c), g, f }); }
  /** Haz de luz: de un borde de arriba a uno de abajo que se apaga. */
  haz(a: V3, b: V3, c: V3, d: V3, col: string | V3, g: number, f = 0.3) { const C = this.suma, k = color(col), base = C.P.length / 3, N = 4; for (let j = 0; j <= N; j++) for (const s of [0, 1]) { const t = j / N, p = [0, 1, 2].map((e) => (s ? b[e] : a[e]) * (1 - t) + (s ? c[e] : d[e]) * t) as V3, q = (1 - t) ** 1.5; this.vert(C, p, [0, 1, 0], 0, 0, [k[0] * q, k[1] * q, k[2] * q], [0, g, f, 0]); } for (let j = 0; j < N; j++) { const p = base + j * 2; C.I.push(p, p + 1, p + 3, p, p + 3, p + 2); } }
  cono(p: V3, r0: number, r1: number, h: number, col: string | V3, g: number, f = 0.2, n = 10) { for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, q = (t: number, r: number, y: number): V3 => [p[0] + Math.sin(t) * r, y, p[2] + Math.cos(t) * r]; this.haz(q(a, r0, p[1]), q(b, r0, p[1]), q(b, r1, p[1] - h), q(a, r1, p[1] - h), col, g, f); } }
  vidrio(a: V3, b: V3, c: V3, d: V3, o: Op, alfa = 0.25) { this.quad(a, b, c, d, { ...o, b: alfa }, this.vid); }

  private geo(C: Cubo) {
    const g = new THREE.BufferGeometry(), n = C.P.length / 3, P = new Float32Array(C.P); for (let i = 0; i < n; i++) { P[i * 3] -= C.piv[0]; P[i * 3 + 1] -= C.piv[1]; P[i * 3 + 2] -= C.piv[2]; }
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(C.N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(C.U, 2)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(C.C, 3)); g.setAttribute("aDat", new THREE.Float32BufferAttribute(C.D, 4));
    g.setAttribute("aL0", new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute("aL1", new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setIndex(C.I); return g;
  }
  /** Arma las mallas y hornea la luz por pedazos, para no frenar lo que se esté viendo. */
  *termina(presupuesto = 7): Generator<void, Hecho> {
    const raiz = new THREE.Group(), partes: Record<string, THREE.Mesh> = {}, B = new Float32Array(this.cajas), nb = B.length / 6; let vertices = 0, t0 = performance.now();
    const ANG = Array.from({ length: 7 }, (_, i) => (i / 7) * 6.2832), luces = this.luces;
    const hornea = function* (C: Cubo, g: THREE.BufferGeometry): Generator<void> {
      const L = [g.getAttribute("aL0").array as Float32Array, g.getAttribute("aL1").array as Float32Array], n = C.P.length / 3;
      for (let i = 0; i < n; i++) {
        if ((i & 63) === 0 && performance.now() - t0 > presupuesto) { yield; t0 = performance.now(); }
        const nx = C.N[i * 3], ny = C.N[i * 3 + 1], nz = C.N[i * 3 + 2], x = C.P[i * 3] + nx * 0.03, y = C.P[i * 3 + 1] + ny * 0.03, z = C.P[i * 3 + 2] + nz * 0.03;
        // rincones: siete rayos cortos alrededor de la normal
        let ab = 0; const ax = Math.abs(ny) > 0.9 ? 1 : 0, ay = ax ? 0 : 1, ux = ny * 0 - nz * ay, uy = nz * ax - nx * 0, uz = nx * ay - ny * ax, ul = Math.hypot(ux, uy, uz) || 1, tx = ux / ul, ty = uy / ul, tz = uz / ul, sx = ny * tz - nz * ty, sy = nz * tx - nx * tz, sz = nx * ty - ny * tx;
        for (const a of ANG) { const c = Math.cos(a) * 0.72, s = Math.sin(a) * 0.72, q = 0.62; if (corta(x, y, z, (nx * 0.55 + tx * c + sx * s) * q, (ny * 0.55 + ty * c + sy * s) * q, (nz * 0.55 + tz * c + sz * s) * q, B, nb)) ab++; }
        if (y < 0.5 && Math.abs(ny) < 0.5) ab += (0.5 - y) * 3.4; if (corta(x, y, z, nx * 0.35, ny * 0.35, nz * 0.35, B, nb)) ab += 2.5; const ao = 1 - Math.min(0.72, ab * 0.085);
        for (const l of luces) {
          const dx = l.p[0] - x, dy = l.p[1] - y, dz = l.p[2] - z, d = Math.hypot(dx, dy, dz); if (d > l.r) continue; const k = 1 - (d / l.r) ** 2; let v = l.i * k * k;
          if (l.libre && l.r > 50) v = l.i; else { const q = (nx * dx + ny * dy + nz * dz) / (d || 1); v *= Math.max(0, q * 0.72 + 0.28); if (l.d) { const c = -(dx * l.d[0] + dy * l.d[1] + dz * l.d[2]) / (d || 1); v *= Math.max(0, Math.min(1, (c - (l.c ?? 0.7)) / 0.16)); } if (v > 0.004 && !l.libre && corta(x, y, z, dx, dy, dz, B, nb)) v *= 0.06; }
          L[l.g >> 2][i * 4 + (l.g & 3)] += v * ao;
        }
      }
      vertices += n;
    };
    for (const [n, C] of this.cubos) { if (!C.I.length) continue; const g = this.geo(C); yield* hornea(C, g); const m = new THREE.Mesh(g, matMundo); m.position.set(...C.piv); m.frustumCulled = n !== ""; m.name = n; raiz.add(m); if (n) partes[n] = m; }
    if (this.vid.I.length) { const g = this.geo(this.vid); yield* hornea(this.vid, g); const m = new THREE.Mesh(g, matVidrio); m.renderOrder = 4; m.name = "vidrio"; raiz.add(m); partes.vidrio = m; }
    if (this.suma.I.length) { const m = new THREE.Mesh(this.geo(this.suma), matSuma); m.renderOrder = 6; m.frustumCulled = false; raiz.add(m); partes.haces = m; }
    if (this.halos.length) {
      const P: number[] = [], E: number[] = [], K: number[] = [], D: number[] = [], I: number[] = []; for (const h of this.halos) { const b = P.length / 3; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...h.p); E.push(x, y, h.r); K.push(...h.c); D.push(0, h.g, h.f, 0); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aEsq", new THREE.Float32BufferAttribute(E, 3)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(K, 3)); g.setAttribute("aDat", new THREE.Float32BufferAttribute(D, 4)); g.setIndex(I);
      const m = new THREE.Mesh(g, matHalo); m.renderOrder = 7; m.frustumCulled = false; raiz.add(m); partes.halos = m;
    }
    return { raiz, partes, cajas: B, nCajas: nb, muebles: new Float32Array(this.sueltas), nMuebles: this.sueltas.length / 6, choques: this.choques, vertices };
  }
}

/** Cuadro con imagen propia (pantallas, letreros que cambian). Se enciende con uI. */
export function cuadro(t: THREE.Texture, w: number, h: number, i = 1) {
  const m = new THREE.ShaderMaterial({ uniforms: { uRes: G.uRes, uSalto: G.uSalto, uEspejo: G.uEspejo, uNiebla: G.uNiebla, uNieblaD: G.uNieblaD, tI: { value: t }, uI: { value: new THREE.Vector3(i, i, i) } }, vertexShader: `${SALTO} varying vec2 vU; varying float vZ; void main(){ vec4 p = salta(projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.)); gl_Position = p; vU = uv; vZ = p.w; }`, fragmentShader: `uniform sampler2D tI; uniform vec3 uI; ${NIEBLA} varying vec2 vU; varying float vZ; void main(){ vec4 t = texture2D(tI, vU); if (t.a < .5) discard; gl_FragColor = vec4(niebla(t.rgb * uI, vZ), 1.); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); return Object.assign(q, { brillo: (v: number) => (m.uniforms.uI.value as THREE.Vector3).setScalar(v) });
}
