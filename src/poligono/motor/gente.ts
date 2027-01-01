// La gente: cuerpos de pocos polígonos con huesos rígidos, cabeza grande y redonda y la cara pintada.
import * as THREE from "three";
import { UTILES, type Util } from "./utileria";
import { G, LINTERNA, NIEBLA, SALTO, angulo, azar, color, entre, type V3 } from "./base";
import { pincel, type Pincel } from "./pintura";
import { Caretas, type Gesto, type Rasgos } from "./caras";

type K = string | V3;
/** Una pieza que va pegada a un hueso. */
export class Pieza {
  P: number[] = []; N: number[] = []; U: number[] = []; C: number[] = []; I: number[] = [];
  private v(p: V3, n: V3, u: number, v: number, c: V3) { this.P.push(...p); this.N.push(...n); this.U.push(u, v); this.C.push(...c); return this.P.length / 3 - 1; }
  /** Anillos [y, rx, rz, corre x, corre z] de abajo hacia arriba. uv = recorte de la ropa. El frente queda en la mitad. */
  torno(aros: number[][], n: number, k: K | K[], o: { uv?: [number, number, number, number]; tapas?: boolean; arco?: [number, number]; en?: V3; onda?: (t: number, j: number) => number; plano?: boolean } = {}) {
    const b = this.P.length / 3, uv = o.uv ?? [0.02, 0.02, 0.03, 0.03], [a0, a1] = o.arco ?? [-Math.PI, Math.PI], [X, Y, Z] = o.en ?? [0, 0, 0], y0 = aros[0][0], H = aros[aros.length - 1][0] - y0 || 1, ks = Array.isArray(k) && typeof k[0] !== "number" ? (k as K[]) : null;
    aros.forEach((r, j) => { const p = aros[Math.max(0, j - 1)], q = aros[Math.min(aros.length - 1, j + 1)], dy = q[0] - p[0], dr = q[1] - p[1], h = Math.hypot(dy, dr) || 1, c = color(ks ? ks[Math.min(j, ks.length - 1)] : (k as K)); for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n, w = o.onda?.(t, j) ?? 1, s = Math.sin(t), q2 = Math.cos(t); this.v([X + s * r[1] * w + (r[3] ?? 0), Y + r[0], Z + q2 * (r[2] ?? r[1]) * w + (r[4] ?? 0)], [(s * dy) / h, -dr / h, (q2 * dy) / h], uv[0] + ((uv[2] - uv[0]) * i) / n, uv[1] + ((uv[3] - uv[1]) * (r[0] - y0)) / H, c); } });
    for (let j = 0; j + 1 < aros.length; j++) for (let i = 0; i < n; i++) { const p = b + j * (n + 1) + i, q = p + n + 1; this.I.push(p, p + 1, q + 1, p, q + 1, q); }
    if (o.tapas !== false) for (const [j, s] of [[aros.length - 1, 1], [0, -1]] as const) { const r = aros[j]; if (r[1] < 0.006) continue; const c = color(ks ? ks[Math.min(j, ks.length - 1)] : (k as K)), cx: V3 = [X + (r[3] ?? 0), Y + r[0], Z + (r[4] ?? 0)], m = this.v(cx, [0, s, 0], uv[0], uv[1], c), f = this.P.length / 3; for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n, w = o.onda?.(t, j) ?? 1; this.v([cx[0] + Math.sin(t) * r[1] * w, cx[1], cx[2] + Math.cos(t) * (r[2] ?? r[1]) * w], [0, s, 0], uv[0], uv[1], c); } for (let i = 0; i < n; i++) if (s > 0) this.I.push(m, f + i, f + i + 1); else this.I.push(m, f + i + 1, f + i); }
    return this;
  }
  bola(x: number, y: number, z: number, rx: number, ry: number, rz: number, k: K, n = 7, m = 5, arco?: [number, number], uv?: [number, number, number, number]) { const a: number[][] = []; for (let j = 0; j <= m; j++) { const t = (j / m - 0.5) * Math.PI, c = Math.max(0.001, Math.cos(t)); a.push([Math.sin(t) * ry, c * rx, c * rz]); } const i0 = this.N.length; this.torno(a, n, k, { en: [x, y, z], tapas: false, arco, uv }); for (let i = i0; i < this.N.length; i += 3) { const p = (i / 3) * 3; const nx = (this.P[p] - x) / (rx * rx), ny = (this.P[p + 1] - y) / (ry * ry), nz = (this.P[p + 2] - z) / (rz * rz), l = Math.hypot(nx, ny, nz) || 1; this.N[i] = nx / l; this.N[i + 1] = ny / l; this.N[i + 2] = nz / l; } return this; }
  caja(x: number, y: number, z: number, w: number, h: number, d: number, k: K, uv: [number, number, number, number] = [0.02, 0.02, 0.03, 0.03], rx = 0, ry = 0, rz = 0) {
    const M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)), c = color(k), t = new THREE.Vector3(), A = w / 2, B = h / 2, D = d / 2;
    for (const [q, n] of [[[[-A, -B, D], [A, -B, D], [A, B, D], [-A, B, D]], [0, 0, 1]], [[[A, -B, -D], [-A, -B, -D], [-A, B, -D], [A, B, -D]], [0, 0, -1]], [[[A, -B, D], [A, -B, -D], [A, B, -D], [A, B, D]], [1, 0, 0]], [[[-A, -B, -D], [-A, -B, D], [-A, B, D], [-A, B, -D]], [-1, 0, 0]], [[[-A, B, D], [A, B, D], [A, B, -D], [-A, B, -D]], [0, 1, 0]], [[[-A, -B, -D], [A, -B, -D], [A, -B, D], [-A, -B, D]], [0, -1, 0]]] as [V3[], V3][]) { const f = this.P.length / 3; q.forEach((p, i) => { t.set(...p).applyMatrix4(M); const a: V3 = [t.x, t.y, t.z]; t.set(...n).transformDirection(M); this.v(a, [t.x, t.y, t.z], [uv[0], uv[2], uv[2], uv[0]][i], [uv[1], uv[1], uv[3], uv[3]][i], c); }); this.I.push(f, f + 1, f + 2, f, f + 2, f + 3); }
    return this;
  }
  /** Cuatro puntos en el orden en que se ven. */
  cuadro(a: V3, b: V3, c: V3, d: V3, k: K) { const A = new THREE.Vector3(...a), u = new THREE.Vector3(...c).sub(A), w = new THREE.Vector3(...d).sub(new THREE.Vector3(...b)), n = u.cross(w).normalize(), N: V3 = [n.x, n.y, n.z], q = color(k), f = this.P.length / 3; for (const p of [a, b, c, d]) this.v(p, N, 0.025, 0.025, q); this.I.push(f, f + 1, f + 2, f, f + 2, f + 3); return this; }
  /** Un palito redondo de un punto a otro. */
  tubo(a: V3, b: V3, r: number, n: number, k: K) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), e = B.clone().sub(A).normalize(), x = new THREE.Vector3(Math.abs(e.y) > 0.9 ? 1 : 0, Math.abs(e.y) > 0.9 ? 0 : 1, 0).cross(e).normalize(), y = e.clone().cross(x), q = color(k), f = this.P.length / 3; for (const c of [A, B]) for (let i = 0; i <= n; i++) { const t = (i / n) * 6.28319, m = x.clone().multiplyScalar(Math.cos(t)).addScaledVector(y, Math.sin(t)); this.v([c.x + m.x * r, c.y + m.y * r, c.z + m.z * r], [m.x, m.y, m.z], 0.025, 0.025, q); } for (let i = 0; i < n; i++) this.I.push(f + i, f + i + 1, f + n + 2 + i, f + i, f + n + 2 + i, f + n + 1 + i); for (const [c, s, g] of [[A, -1, f], [B, 1, f + n + 1]] as const) { const m = this.v([c.x, c.y, c.z], [e.x * s, e.y * s, e.z * s], 0.025, 0.025, q); for (let i = 0; i < n; i++) if (s > 0) this.I.push(m, g + i, g + i + 1); else this.I.push(m, g + i + 1, g + i); } return this; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(this.U, 2)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(this.C, 3)); g.setIndex(this.I); return g; }
}

const VP = /* glsl */`attribute vec3 aCol; ${SALTO} uniform vec3 uAmb; uniform vec3 uLD[3]; uniform vec3 uLC[3]; uniform vec3 uRim; uniform float uCal; uniform vec3 uPro;
varying vec3 vC; varying vec2 vU; varying float vZ; varying vec3 vP; varying vec3 vN; varying vec3 vK;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec4 p = salta(projectionMatrix * viewMatrix * w); gl_Position = p; vec3 n = normalize(mat3(modelMatrix) * normal); vec3 m = n; m.y *= uEspejo; vec3 l = uAmb * (.82 + .18 * m.y);
for (int i = 0; i < 3; i++) { float q = max(0., dot(m, uLD[i]) * .66 + .34); l += uLC[i] * q * q * 1.08; }
l = mix(l, dot(l, vec3(.32, .56, .12)) * vec3(1.13, .985, .86), uCal); vec3 v = normalize(cameraPosition - w.xyz); float fr = max(0., dot(n, v)); l += uPro * (.4 + .6 * fr); float r = pow(1. - fr, 3.); l += uRim * r * (.5 + .5 * m.y); vC = aCol * l; vK = aCol; vU = uv; vZ = p.w; vP = w.xyz; vP.y *= uEspejo; vN = m; }`;
const FP = /* glsl */`uniform sampler2D tM; uniform float uLin; ${LINTERNA} ${NIEBLA} varying vec3 vC; varying vec2 vU; varying float vZ; varying vec3 vP; varying vec3 vN; varying vec3 vK;
void main(){ vec4 t = texture2D(tM, vU); vec3 c = t.rgb * (vC + vK * linterna(vP, normalize(vN)) * uLin); gl_FragColor = vec4(niebla(c / (1. + .34 * c * c), vZ), 1.); }`;
const SOMBRA = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uRes: G.uRes, uSalto: G.uSalto, uEspejo: G.uEspejo }, vertexShader: `attribute float aA; ${SALTO} varying float vA; void main(){ gl_Position = salta(projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.)); vA = aA; if (uEspejo < 0.) gl_Position = vec4(3.,3.,3.,1.); }`, fragmentShader: "varying float vA; void main(){ gl_FragColor = vec4(0., .01, .02, vA); }" });

export type Hueso = "cad" | "tor" | "cab" | "bI" | "bD" | "aI" | "aD" | "mI" | "mD" | "pI" | "pD" | "rI" | "rD" | "tI" | "tD";
export type Pose = Partial<Record<Hueso, V3>> & { y?: number };
const SIM = (b: V3, a: V3, m: V3 = [0, 0, 0]): Pose => ({ bI: b, aI: a, mI: m, bD: [b[0], -b[1], -b[2]], aD: [a[0], -a[1], -a[2]], mD: [m[0], -m[1], -m[2]] });
export const POSES: Record<string, Pose> = {
  quieto: SIM([0.04, 0, 0.17], [-0.24, 0, 0]), atras: { ...SIM([0.52, 0, 0.26], [-0.5, 0.5, 0.6]), tor: [-0.04, 0, 0] }, cintura: SIM([0.34, -0.5, 0.72], [-0.5, 0, -1.35]),
  explica: { ...SIM([-0.42, 0, 0.3], [-1.05, 0, -0.1]), tor: [0.03, 0, 0] }, explicaI: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), bI: [-0.62, 0, 0.22], aI: [-1.1, 0, 0], tor: [0.02, 0.1, 0] }, explicaD: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), bD: [-0.62, 0, -0.22], aD: [-1.1, 0, 0], tor: [0.02, -0.1, 0] },
  senala: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), bD: [-1.36, 0, -0.12], aD: [-0.16, 0, 0], tor: [0, 0.14, 0] }, arriba: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), bD: [-2.45, 0, -0.3], aD: [-0.25, 0, 0], cab: [-0.22, 0, 0] },
  saluda: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), bD: [-0.5, 0, -1.5], aD: [-0.2, 0, -1.25] }, encoge: { ...SIM([-0.1, 0, 0.5], [-0.95, 0, 0.75]), cab: [0, 0, 0.1] }, celebra: { ...SIM([-2.5, 0, 0.42], [-0.35, 0, 0]), cab: [-0.14, 0, 0] },
  carga: { ...SIM([-0.55, 0, 0.1], [-1.05, 0, -0.3]) }, teclea: { ...SIM([-0.66, 0, 0.12], [-0.86, 0, -0.16]), cab: [0.12, 0, 0] }, agacha: { tor: [0.55, 0, 0], cab: [-0.25, 0, 0], ...SIM([-0.7, 0, 0.1], [-0.5, 0, 0]), pI: [-0.5, 0, 0], pD: [-0.5, 0, 0], rI: [0.9, 0, 0], rD: [0.9, 0, 0], tI: [-0.4, 0, 0], tD: [-0.4, 0, 0], y: -0.06 },
  sentado: { ...SIM([-0.42, 0, 0.14], [-0.85, 0, -0.1]), pI: [-1.5, 0, 0.1], pD: [-1.5, 0, -0.1], rI: [1.45, 0, 0], rD: [1.45, 0, 0], y: -0.5 }, duerme: { ...SIM([-0.3, 0, 0.14], [-0.95, 0, -0.35]), pI: [-1.5, 0, 0.1], pD: [-1.5, 0, -0.1], rI: [1.45, 0, 0], rD: [1.45, 0, 0], tor: [0.16, 0, 0], cab: [0.34, 0, 0.16], y: -0.5 },
  apoya: { ...SIM([-0.9, 0, 0.3], [-0.35, 0, 0]), tor: [0.22, 0, 0], cab: [-0.16, 0, 0] }, oye: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), tor: [0.1, 0.16, 0.08], cab: [0.02, -0.3, 0.16] },
  bajito: { ...SIM([0.04, 0, 0.17], [-0.24, 0, 0]), bD: [-0.34, 0, -0.5], aD: [-0.3, 0, -0.5], tor: [0.1, 0.1, -0.1], cab: [0.18, 0.2, -0.05] }, sueno: { ...SIM([-0.9, 0, -0.1], [-1.75, 0, -0.5]), cab: [0.05, 0, 0.42], tor: [0, 0, 0.06] }, palo1: { bI: [-0.95, 0, 0.1], bD: [-0.5, 0, 0.35], aI: [-0.75, 0, -0.4], aD: [-0.9, 0, 0.3], tor: [0.12, 0.3, 0], cab: [0, -0.1, 0] }, palo2: { bI: [-0.55, 0, -0.3], bD: [-0.95, 0, -0.05], aI: [-0.95, 0, -0.3], aD: [-0.75, 0, 0.4], tor: [0.12, -0.3, 0], cab: [0, 0.1, 0] }, panza: { ...SIM([-0.62, 0, 0.42], [-0.75, 0, -0.85]), tor: [-0.16, 0, 0], cab: [-0.06, 0, 0] }, abraza: { ...SIM([-1.25, 0, 0.3], [-0.45, 0, -0.5]), tor: [0.06, 0, 0] },
};

export interface Medidas { pierna: number; torso: number; brazo: number; R: number; hombro: number; cadera: number; escala: number; joroba?: number; ancho?: [number, number, number] }
export interface Ficha { id: string; nombre: string; rasgos: Rasgos; m: Medidas; ropa: (p: Pincel) => void; viste: (h: Record<Hueso, Pieza>, f: Ficha) => void; voz: { f: number; v: number }; faldon?: boolean }
const ORDEN: Hueso[] = ["cad", "tor", "cab", "bI", "bD", "aI", "aD", "mI", "mD", "pI", "pD", "rI", "rD", "tI", "tD"];

export class Persona {
  readonly raiz = new THREE.Group(); readonly h = {} as Record<Hueso, THREE.Object3D>; readonly ficha: Ficha; readonly caretas: Caretas; private mc: THREE.ShaderMaterial; private mp: THREE.ShaderMaterial; readonly alto: number;
  gesto: Gesto = "normal"; hablando = false; pose = "quieto"; private extra: Pose | null = null; private act = {} as Record<Hueso, V3>; private yAct = 0; private parp = 0; private tParp = 2; private bocaT = 0; private boca = 0; private fase = 0; vel = 0; private mirar: THREE.Vector3 | null = null; private mir: [number, number] = [0, 0]; rumbo = 0; private rz = azar(91);
  ruta: THREE.Vector3[] = []; private alLlegar: (() => void) | null = null; paso = 1.35; alPisar: (() => void) | null = null; private piso = 0; quieta = false; readonly mano = { I: new THREE.Group(), D: new THREE.Group() }; sombra: THREE.Mesh; rapidez = 9; cabeceo = 0;
  constructor(f: Ficha) {
    this.ficha = f; this.caretas = new Caretas(f.rasgos); const m = f.m, ps = Object.fromEntries(ORDEN.map((k) => [k, new Pieza()])) as Record<Hueso, Pieza>; f.viste(ps, f);
    const e = document.createElement("canvas"); e.width = e.height = 128; const p = pincel(e, 3); p.f("#ffffff"); f.ropa(p); p.r(0, 120, 10, 8, "#ffffff"); const tx = new THREE.CanvasTexture(e); tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestMipmapLinearFilter; tx.colorSpace = THREE.NoColorSpace;
    const U = { uRes: G.uRes, uSalto: G.uSalto, uEspejo: G.uEspejo, uNiebla: G.uNiebla, uNieblaD: G.uNieblaD, uLintP: G.uLintP, uLintD: G.uLintD, uLintC: G.uLintC, uAmb: { value: new THREE.Vector3(0.5, 0.5, 0.5) }, uLD: { value: [0, 1, 2].map(() => new THREE.Vector3(0, 1, 0)) }, uLC: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uRim: { value: new THREE.Vector3(0.1, 0.16, 0.18) }, uLin: { value: 1 }, uCal: { value: 0.62 }, uPro: { value: new THREE.Vector3() } };
    this.mp = new THREE.ShaderMaterial({ uniforms: { ...U, tM: { value: tx } }, vertexShader: VP, fragmentShader: FP, side: THREE.DoubleSide }); this.mc = new THREE.ShaderMaterial({ uniforms: { ...U, tM: { value: this.caretas.da("normal", 0, 0) } }, vertexShader: VP, fragmentShader: FP });
    const hz = (k: Hueso, padre: THREE.Object3D, x: number, y: number, z: number) => { const o = new THREE.Group(); o.position.set(x, y, z); o.rotation.order = k === "cab" || k === "tor" ? "YXZ" : "ZXY"; padre.add(o); this.h[k] = o; const q = ps[k]; if (q.I.length) { const ms = new THREE.Mesh(q.geo(), this.mp); ms.frustumCulled = false; o.add(ms); } return o; };
    const cad = hz("cad", this.raiz, 0, m.pierna, 0), tor = hz("tor", cad, 0, 0, 0), cab = hz("cab", tor, 0, m.torso, m.joroba ?? 0);
    for (const s of ["I", "D"] as const) { const q = s === "I" ? 1 : -1, b = hz(`b${s}`, tor, q * m.hombro, m.torso - 0.07, (m.joroba ?? 0) * 0.5), a = hz(`a${s}`, b, 0, -m.brazo * 0.5, 0), mm = hz(`m${s}`, a, 0, -m.brazo * 0.47, 0); mm.add(this.mano[s]); const pi = hz(`p${s}`, cad, q * m.cadera, 0, 0), r = hz(`r${s}`, pi, 0, -m.pierna * 0.48, 0); hz(`t${s}`, r, 0, -m.pierna * 0.44, 0); }
    // la cara va aparte, en el frente de la cabeza
    const R = m.R, [ax, ay, az] = m.ancho ?? [1.06, 1, 0.98], fr = new Pieza(), a: number[][] = []; for (let j = 0; j <= 8; j++) { const t = (j / 8 - 0.5) * Math.PI, c = Math.max(0.001, Math.cos(t)), y = Math.sin(t), g = 1 + 0.045 * Math.exp(-(((y + 0.35) / 0.3) ** 2)); a.push([y * R * ay, c * R * ax * g, c * R * az * g]); }
    fr.torno(a, 8, "#ffffff", { en: [0, R * 0.9, 0], tapas: false, arco: [-Math.PI / 2, Math.PI / 2] }); for (let i = 0; i < fr.P.length / 3; i++) { fr.U[i * 2] = 0.5 + fr.P[i * 3] / (2 * R * ax * 1.03); fr.U[i * 2 + 1] = 0.5 + (fr.P[i * 3 + 1] - R * 0.9) / (2 * R * ay * 1.02); } const cara = new THREE.Mesh(fr.geo(), this.mc); cara.frustumCulled = false; cab.add(cara);
    this.raiz.scale.setScalar(m.escala); this.alto = (m.pierna + m.torso + R * 1.9) * m.escala; for (const k of ORDEN) this.act[k] = [0, 0, 0];
    const sg = new THREE.BufferGeometry(), sp: number[] = [0, 0, 0], sa = [0.62]; for (let i = 0; i <= 10; i++) { const t = (i / 10) * 6.2832; sp.push(Math.sin(t) * 0.3, 0, Math.cos(t) * 0.26); sa.push(0); } sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute("aA", new THREE.Float32BufferAttribute(sa, 1)); sg.setIndex(Array.from({ length: 10 }, (_, i) => [0, i + 1, i + 2]).flat()); this.sombra = new THREE.Mesh(sg, SOMBRA); this.sombra.position.y = 0.012; this.sombra.renderOrder = 2; this.raiz.add(this.sombra); this.fija();
  }
  get pos() { return this.raiz.position; }
  cabeza(v = new THREE.Vector3()) { return this.h.cab.localToWorld(v.set(0, this.ficha.m.R * 0.9, 0)); }
  pon(x: number, z: number, r = this.rumbo, y = 0) { this.raiz.position.set(x, y, z); this.rumbo = r; this.raiz.rotation.y = r; this.ruta = []; this.vel = 0; return this; }
  ponPose(p: string, g?: Gesto) { this.pose = p; if (g) this.gesto = g; return this; }
  /** Salta a la pose sin pasar por el medio. */
  fija() { const p: Pose = { ...(POSES[this.pose] ?? {}), ...(this.agarre ?? {}) }; for (const k of ORDEN) this.act[k] = [...(p[k] ?? [0, 0, 0])] as V3; this.yAct = p.y ?? 0; this.aplica(0); return this; }
  mira(v: THREE.Vector3 | null) { this.mirar = v; return this; }
  // ---- lo que lleva en las manos
  private util: { id: string; U: Util; g: THREE.Group } | null = null; private agarre: Pose | null = null;
  get trae() { return this.util?.id ?? ""; }
  get cosa() { return this.util?.g ?? null; }
  get muestra() { return !!this.util?.U.frente; }
  get enOreja() { return !!this.util?.U.cabeza; }
  /** Le pone algo en las manos y dobla los brazos para que lo agarre de verdad. null se lo quita. */
  toma(id: string | null, o: { en?: V3; giro?: number } = {}) {
    if (this.util) { this.util.g.traverse((x) => (x as THREE.Mesh).geometry?.dispose()); this.util.g.removeFromParent(); this.util = null; this.agarre = null; } if (!id) return this;
    const U = UTILES[id], p = new Pieza(), g = new THREE.Group(); U.arma(p, this.ficha.rasgos.piel); const m = new THREE.Mesh(p.geo(), this.mp); m.frustumCulled = false; g.add(m); this.h.tor.add(g); this.util = { id, U, g }; return this.sostiene(o.en ?? this.donde(id), o.giro ?? 0);
  }
  /** A la altura del pecho, siempre por debajo de la barbilla. */
  donde(id: string): V3 { const m = this.ficha.m, U = UTILES[id], [x, y, z] = U.corre ?? [0, 0, 0], h = U.cabeza; return h ? [h[0] * m.R, m.torso + h[1] * m.R, (m.joroba ?? 0) + h[2] * m.R] : [x, m.torso - m.R * 0.1 - 0.035 - U.alto + y, (m.joroba ?? 0) + (m.brazo * 0.97 + 0.045) * 0.66 + z]; }
  /** Mueve lo que lleva a otro punto del pecho, con las manos pegadas. */
  sostiene(en: V3, giro?: number) { const q = this.util; if (!q) return this; q.g.position.set(...en); q.g.rotation.set(q.U.inclina ?? 0, giro ?? q.g.rotation.y, 0); const a: Pose = {}; for (const s of ["I", "D"] as const) { const k = q.U[s]; if (!k) continue; const r = q.U.gira ? q.g.rotation.y : 0, [b, f] = this.dobla(s, [en[0] + k[0] * Math.cos(r) + k[2] * Math.sin(r), en[1] + k[1], en[2] - k[0] * Math.sin(r) + k[2] * Math.cos(r)]); a[`b${s}`] = b; a[`a${s}`] = f; a[`m${s}`] = [0, 0, 0]; } this.agarre = a; for (const k of Object.keys(a) as Hueso[]) this.act[k] = [...a[k]!] as V3; return this; }
  /** Hombro, codo y mano: dónde va el codo para que la palma llegue a ese punto. */
  private dobla(s: "I" | "D", T: V3): [V3, V3] {
    const m = this.ficha.m, q = s === "I" ? 1 : -1, A = m.brazo * 0.5, B = m.brazo * 0.47 + 0.045, d = new THREE.Vector3(T[0] - q * m.hombro, T[1] - m.torso + 0.07, T[2] - (m.joroba ?? 0) * 0.5), D = Math.min(d.length(), A + B - 0.002); d.normalize(); const polo = new THREE.Vector3(q * 0.8, -1, -0.2); polo.addScaledVector(d, -polo.dot(d)).normalize();
    const c = entre((A * A + D * D - B * B) / (2 * A * D), -1, 1), E = d.clone().multiplyScalar(A * c).addScaledVector(polo, A * Math.sqrt(1 - c * c)), f = d.clone().multiplyScalar(D).sub(E).normalize(), u = E.normalize(), bx = -Math.asin(entre(u.z, -1, 1)), bz = Math.atan2(u.x, -u.y); f.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(bx, 0, bz, "ZXY")).invert()); const cx = (f.y > 0 ? -1 : 1) * Math.max(1e-4, Math.hypot(f.x, f.y)); return [[bx, 0, bz], [Math.atan2(-f.z, cx), 0, Math.atan2(f.x / cx, -f.y / cx)]];
  }
  /** Camina por los puntos y avisa al llegar. */
  anda(ruta: THREE.Vector3[], paso = 1.35) { this.ruta = ruta.slice(); this.paso = paso; if (this.pose !== "quieto" && this.pose !== "carga") this.pose = "quieto"; return new Promise<void>((r) => { if (!ruta.length) return r(); this.alLlegar?.(); this.alLlegar = r; }); }
  para() { this.ruta = []; this.vel = 0; this.alLlegar?.(); this.alLlegar = null; }
  /** Luz propia: cuánto se le ve siempre la cara aunque el cuarto esté a oscuras. Sube en los primeros planos. */
  claro = 0.4; /** y cuánto se le ve como máximo: en los primeros planos la piel tiene el mismo tono en todos los cuartos */ tope = 1.25; private pro = new THREE.Vector3(); private baja = 1;
  luces(amb: THREE.Vector3, dir: THREE.Vector3[], col: THREE.Vector3[], k = 1) { const u = this.mp.uniforms, lum = (c: THREE.Vector3) => c.x * 0.32 + c.y * 0.56 + c.z * 0.12, r = this.raiz.rotation.y + this.mir[0], fx = Math.sin(r), fz = Math.cos(r), hay = lum(amb) * 0.82 + col.reduce((s, c, i) => s + lum(c) * Math.max(0, (dir[i].x * fx + dir[i].z * fz) * 0.66 + 0.34) ** 2 * 1.08, 0), falta = Math.max(0, this.claro - hay); this.baja += ((hay > this.tope ? this.tope / hay : 1) - this.baja) * k; amb = amb.clone().multiplyScalar(this.baja); col = col.map((c) => c.clone().multiplyScalar(this.baja)); (u.uAmb.value as THREE.Vector3).lerp(amb, k); (u.uPro.value as THREE.Vector3).lerp(this.pro.set(1.08, 0.94, 0.82).multiplyScalar(falta * 1.05), k); for (let i = 0; i < 3; i++) { (u.uLD.value as THREE.Vector3[])[i].lerp(dir[i], k).normalize(); (u.uLC.value as THREE.Vector3[])[i].lerp(col[i], k); } }
  set linterna(v: number) { this.mp.uniforms.uLin.value = v; }
  private aplica(t: number) {
    const f = this.fase, v = Math.min(1, this.vel / 1.2), c = this.act, an = Math.sin(f) * v, corre = entre((this.vel - 1.7) / 1.4, 0, 1), amp = 0.5 + corre * 0.3, res = this.quieta || this.vel > 0.05 ? 0 : Math.sin(Math.floor(t * 7) / 7 * 1.5 + this.ficha.voz.f) * 0.5 + 0.5;
    const pon = (k: Hueso, x = 0, y = 0, z = 0) => this.h[k].rotation.set(c[k][0] + x, c[k][1] + y, c[k][2] + z);
    pon("tor", (this.ficha.m.joroba ?? 0) * 1.9 + v * (0.05 + corre * 0.16), an * 0.09, 0); pon("cab", -(this.ficha.m.joroba ?? 0) * 1.7 + this.mir[1] + this.cabeceo - corre * 0.1, this.mir[0] - an * 0.06); pon("cad", 0, 0, an * 0.03); this.h.cad.position.y = this.ficha.m.pierna + this.yAct * this.ficha.m.pierna + Math.abs(Math.cos(f)) * v * (0.018 + corre * 0.022) - v * 0.012; this.h.tor.scale.y = 1 + res * 0.008;
    const bi = this.pose === "carga" || this.agarre?.bI ? 0.06 : 1, bd = this.pose === "carga" || this.agarre?.bD ? 0.06 : 1; pon("bI", an * amp * 0.72 * bi); pon("bD", -an * amp * 0.72 * bd); pon("aI", -corre * 0.9 * v * bi - Math.max(0, -an) * 0.25 * bi); pon("aD", -corre * 0.9 * v * bd - Math.max(0, an) * 0.25 * bd); pon("mI"); pon("mD");
    const falda = this.ficha.faldon ? 0.5 : 1; pon("pI", -an * amp * falda); pon("pD", an * amp * falda); const r1 = Math.max(0, Math.sin(f + 1.9)) * v * (0.75 + corre * 0.5) * falda, r2 = Math.max(0, Math.sin(f + 1.9 + Math.PI)) * v * (0.75 + corre * 0.5) * falda; pon("rI", r1); pon("rD", r2); pon("tI", r1 * 0.2); pon("tD", r2 * 0.2);
  }
  paso2(dt: number, t: number) {
    // caminar
    if (this.ruta.length) { const o = this.ruta[0], dx = o.x - this.pos.x, dz = o.z - this.pos.z, d = Math.hypot(dx, dz); if (d < 0.06) { this.ruta.shift(); if (!this.ruta.length) { this.vel = 0; const f = this.alLlegar; this.alLlegar = null; f?.(); } } else { const q = Math.min(d, this.paso * dt); this.pos.x += (dx / d) * q; this.pos.z += (dz / d) * q; this.vel += (this.paso - this.vel) * Math.min(1, dt * 10); this.rumbo = Math.atan2(dx, dz); } } else if (this.alLlegar) { const f = this.alLlegar; this.alLlegar = null; f(); }
    const g = angulo(this.rumbo - this.raiz.rotation.y); this.raiz.rotation.y += g * Math.min(1, dt * 11); if (this.vel > 0.05) { const a = this.fase; this.fase += (dt * (this.vel * 6.1)) / this.ficha.m.escala / (1 + Math.max(0, this.vel - 1.6) * 0.16); if (Math.floor(a / Math.PI) !== Math.floor(this.fase / Math.PI)) { this.piso++; this.alPisar?.(); } } else this.fase = 0;
    // mirar: la cabeza gira hasta donde da un cuello
    let my = 0, mx = 0; if (this.mirar) { const q = this.cabeza(), d = Math.hypot(this.mirar.x - q.x, this.mirar.z - q.z), a = angulo(Math.atan2(this.mirar.x - q.x, this.mirar.z - q.z) - this.raiz.rotation.y); if (Math.abs(a) < 1.75) { my = entre(a, -0.85, 0.85) * (this.util?.U.cabeza ? 0.2 : 0.8); mx = entre(-Math.atan2(this.mirar.y - q.y, d), -0.45, 0.4) * 0.7; } } this.mir[0] += (my - this.mir[0]) * Math.min(1, dt * 5); this.mir[1] += (mx - this.mir[1]) * Math.min(1, dt * 5);
    const p: Pose = { ...(POSES[this.pose] ?? {}), ...(this.extra ?? {}), ...(this.agarre ?? {}) }, k = Math.min(1, dt * this.rapidez); for (const q of ORDEN) { const d = p[q] ?? [0, 0, 0]; for (let i = 0; i < 3; i++) this.act[q][i] += (d[i] - this.act[q][i]) * k; } this.yAct += ((p.y ?? 0) - this.yAct) * k; this.aplica(t);
    // parpadeo y boca
    this.tParp -= dt; if (this.tParp < 0) { this.parp = this.parp ? 0 : 1; this.tParp = this.parp ? 0.13 : 2.2 + this.rz() * 3.2; } if (this.hablando) { this.bocaT -= dt; if (this.bocaT < 0) { this.bocaT = 0.075 + this.rz() * 0.05; this.boca = this.boca ? (this.rz() < 0.4 ? 0 : 3 - this.boca) : 1 + Math.floor(this.rz() * 2); } } else this.boca = 0;
    const tx = this.caretas.da(this.gesto, this.gesto === "dormido" || this.gesto === "risa" ? 0 : this.parp, this.boca); if (this.mc.uniforms.tM.value !== tx) this.mc.uniforms.tM.value = tx;
  }
  /** Ajuste suelto encima de la pose, por ejemplo un brazo que señala a otro lado. */
  ajusta(p: Pose | null) { this.extra = p; return this; }
}
