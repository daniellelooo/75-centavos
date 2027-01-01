// Lo que vuela: chispas, lluvia, papeles y voladores. Puntos cuadrados, como los de una consola de la época.
import * as THREE from "three";
import { G, SALTO, color, hex, type V3 } from "./base";

interface Mota { p: THREE.Vector3; v: THREE.Vector3; c: V3; t: number; d: number; s: number; g: number; r: number; /** titila antes de apagarse */ b?: boolean }
/** Con «reducir movimiento» las chispas se apagan sin titilar. */
export const TITILA = { si: true };
/** Puntos sueltos con vida, peso y roce. */
export class Motas extends THREE.Points {
  private L: Mota[] = []; private gp: THREE.BufferAttribute; private gc: THREE.BufferAttribute; private gs: THREE.BufferAttribute;
  constructor(readonly tope = 900, suma = true) {
    const g = new THREE.BufferGeometry(), a = (n: number) => new THREE.BufferAttribute(new Float32Array(tope * n), n).setUsage(THREE.DynamicDrawUsage) as THREE.BufferAttribute, P = a(3), C = a(3), S = a(1); g.setAttribute("position", P); g.setAttribute("aCol", C); g.setAttribute("aT", S);
    super(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uRes: G.uRes, uSalto: G.uSalto, uEspejo: G.uEspejo }, vertexShader: `attribute vec3 aCol; attribute float aT; ${SALTO} varying vec3 vC; void main(){ vec4 p = salta(projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.)); gl_Position = p; gl_PointSize = aT <= 0. ? 0. : max(1., aT * uRes.y * projectionMatrix[1][1] * .5 / p.w); vC = aCol; }`, fragmentShader: "varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.); }" }));
    this.gp = P; this.gc = C; this.gs = S; this.frustumCulled = false; this.renderOrder = 8; g.setDrawRange(0, 0);
  }
  echa(p: V3 | THREE.Vector3, v: V3, c: string | V3, d = 1, s = 0.02, g = 0, r = 0, b = false) { if (this.L.length >= this.tope) this.L.shift(); this.L.push({ p: Array.isArray(p) ? new THREE.Vector3(...p) : p.clone(), v: new THREE.Vector3(...v), c: color(c), t: 0, d, s, g, r, b }); }
  /** Un volador que estalla en bola: rayos parejos, cada uno con su cola, y un corazón de otro color. */
  estalla(p: V3, c: string[], n = 70, f = 5, d = 1.7, s = 0.16) {
    const bola = (m: number, q0: number, k: string, colas: number) => { const gira = Math.random() * 6.28, H = hex(k); for (let i = 0; i < m; i++) { const y = 1 - (2 * (i + 0.5)) / m, r = Math.sqrt(1 - y * y), a = i * 2.39996 + gira, q = q0 * (0.95 + Math.random() * 0.1), vida = d * (0.86 + Math.random() * 0.26); for (let j = 0; j < colas; j++) { const e = q * (1 - j * 0.085), l = 1.15 - j * 0.2; this.echa(p, [r * Math.cos(a) * e, y * e, r * Math.sin(a) * e], [H[0] * l, H[1] * l, H[2] * l], vida * (1 - j * 0.06), s * (1 - j * 0.09), 1.5, 1.1, j === 0); } } };
    bola(Math.round(n * 0.46), f, c[0], 5); bola(Math.round(n * 0.2), f * 0.52, c[c.length - 1], 3); this.echa(p, [0, 0, 0], [1.6, 1.5, 1.4], 0.16, s * 7);
  }
  get hay() { return this.L.length; }
  toca(dt: number) {
    for (const m of this.L) { m.t += dt; const k = Math.exp(-m.r * dt); m.v.multiplyScalar(k); m.v.y -= m.g * dt; m.p.addScaledVector(m.v, dt); } this.L = this.L.filter((m) => m.t < m.d);
    const P = this.gp.array as Float32Array, C = this.gc.array as Float32Array, S = this.gs.array as Float32Array; this.L.forEach((m, i) => { let q = 1 - m.t / m.d; if (m.b && q < 0.42 && TITILA.si) q *= (i * 7 + Math.floor(m.t * 18)) % 3 ? 1.5 : 0.25; P[i * 3] = m.p.x; P[i * 3 + 1] = m.p.y; P[i * 3 + 2] = m.p.z; C[i * 3] = m.c[0] * q; C[i * 3 + 1] = m.c[1] * q; C[i * 3 + 2] = m.c[2] * q; S[i] = m.s; }); this.geometry.setDrawRange(0, this.L.length); this.gp.needsUpdate = this.gc.needsUpdate = this.gs.needsUpdate = true;
  }
}

/** Lluvia en rayas de un punto de ancho, dentro de una caja. */
export function lluvia(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, n = 420, c: V3 = [0.34, 0.46, 0.62], largo = 0.34, vel = 9) {
  const P: number[] = [], A: number[] = []; for (let i = 0; i < n; i++) { const x = x0 + Math.random() * (x1 - x0), z = z0 + Math.random() * (z1 - z0), f = Math.random(); P.push(x, 0, z, x, 0, z); A.push(f, 0, f, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aF", new THREE.Float32BufferAttribute(A, 2)); const uF = { value: 1 };
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: G.uT, uC: { value: new THREE.Vector3(...c) }, uY: { value: new THREE.Vector2(y0, y1) }, uV: { value: new THREE.Vector2(vel, largo) }, uF }, vertexShader: "attribute vec2 aF; uniform float uT; uniform vec2 uY, uV; varying float vA; void main(){ float h = uY.y - uY.x; float y = uY.y - mod(aF.x * h * 7.3 + uT * uV.x * (.8 + .4 * fract(aF.x * 31.)), h); vec3 p = position; p.y = y + aF.y * uV.y; p.x += aF.y * .03; vA = .35 + .65 * aF.y; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p, 1.); }", fragmentShader: "uniform vec3 uC; uniform float uF; varying float vA; void main(){ gl_FragColor = vec4(uC * vA * uF, 1.); }" })); m.frustumCulled = false; m.renderOrder = 5; return Object.assign(m, { fuerza: (v: number) => { uF.value = v; } });
}

interface Hoja { p: THREE.Vector3; v: THREE.Vector3; r: THREE.Euler; w: THREE.Vector3; t: number; d: number; s: number; quieta: boolean }
/** Papeles que salen volando y caen al piso: recibos, billetes, tarjetas. */
export class Papeles extends THREE.Group {
  private L: Hoja[] = []; private im: THREE.InstancedMesh; /** desde dónde se mira una cara: las hojas que pasen por delante no se dibujan */ ojo: V3 | null = null; private M = new THREE.Matrix4(); private Q = new THREE.Quaternion(); private E = new THREE.Vector3();
  constructor(tx: THREE.Texture, w: number, h: number, readonly tope = 120, readonly piso = 0.015) {
    super(); this.im = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tI: { value: tx }, uRes: G.uRes, uSalto: G.uSalto, uEspejo: G.uEspejo, uLuz: G.uLuz }, vertexShader: `${SALTO} uniform vec3 uLuz[8]; varying vec2 vU; varying vec3 vL; void main(){ vec4 p = salta(projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.)); gl_Position = p; vU = uv; vec3 n = normalize(mat3(instanceMatrix) * vec3(0., 0., 1.)); vL = (uLuz[0] * .55 + uLuz[1] * .5 + .25) * (.7 + .3 * abs(n.y)); }`, fragmentShader: "uniform sampler2D tI; varying vec2 vU; varying vec3 vL; void main(){ gl_FragColor = vec4(texture2D(tI, vU).rgb * vL, 1.); }" }), tope); this.im.count = 0; this.im.frustumCulled = false; this.add(this.im);
  }
  echa(p: V3, v: V3, d = 9, s = 1) { if (this.L.length >= this.tope) this.L.shift(); const z = () => Math.random() - 0.5; this.L.push({ p: new THREE.Vector3(...p), v: new THREE.Vector3(...v), r: new THREE.Euler(z() * 3, z() * 6, z() * 3), w: new THREE.Vector3(z() * 7, z() * 5, z() * 7), t: 0, d, s, quieta: false }); }
  limpia() { this.L = []; this.toca(0); }
  get hay() { return this.L.length; }
  toca(dt: number) {
    for (const o of this.L) { o.t += dt; if (o.quieta) continue; o.v.multiplyScalar(Math.exp(-1.5 * dt)); o.v.y -= 2.6 * dt; o.p.addScaledVector(o.v, dt); o.p.x += Math.sin(o.t * 5 + o.w.x) * dt * 0.25; o.r.x += o.w.x * dt; o.r.y += o.w.y * dt; o.r.z += o.w.z * dt; if (o.p.y < this.piso) { o.p.y = this.piso + Math.random() * 0.01; o.r.set(-Math.PI / 2, 0, o.r.z); o.quieta = true; } } this.L = this.L.filter((o) => o.t < o.d);
    const e = this.ojo; this.L.forEach((o, i) => { const f = e && Math.hypot(o.p.x - e[0], o.p.y - e[1], o.p.z - e[2]) < 1.6 ? 0 : Math.min(1, (o.d - o.t) * 2) * o.s; this.im.setMatrixAt(i, this.M.compose(o.p, this.Q.setFromEuler(o.r), this.E.set(f, f, f))); }); this.im.count = this.L.length; this.im.instanceMatrix.needsUpdate = true;
  }
}
