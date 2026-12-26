// Lo que hace que un cuerpo se mueva con peso: resortes, cinemática inversa de brazos y piernas,
// el ciclo del paso y los pies que se quedan clavados al suelo. Lo usa figure.ts.
import * as THREE from "three";

const PI2 = Math.PI * 2, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = THREE.MathUtils.clamp;
export const suave = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Resorte de segundo orden: f = rapidez en Hz; z = freno (menos de 1 se pasa un poco y vuelve). */
export class Resorte {
  v = 0;
  constructor(public y = 0) {}
  paso(x: number, dt: number, f: number, z: number) {
    const k1 = z / (Math.PI * f), k2 = 1 / (PI2 * f) ** 2, k = Math.max(k2, (dt * dt) / 2 + (dt * k1) / 2, dt * k1);
    this.y += dt * this.v; this.v += (dt * (x - this.y - k1 * this.v)) / k; return this.y;
  }
}
export class Resorte3 {
  readonly v = V();
  constructor(readonly y = V()) {}
  paso(x: THREE.Vector3, dt: number, f: number, z: number) {
    const k1 = z / (Math.PI * f), k2 = 1 / (PI2 * f) ** 2, k = Math.max(k2, (dt * dt) / 2 + (dt * k1) / 2, dt * k1), { y, v } = this;
    y.addScaledVector(v, dt); v.x += (dt * (x.x - y.x - k1 * v.x)) / k; v.y += (dt * (x.y - y.y - k1 * v.y)) / k; v.z += (dt * (x.z - y.z - k1 * v.z)) / k; return y;
  }
}

/** De una pose a otra en un solo trazo: arranca y llega suave, sin pasarse ni temblar, y si cambia el destino
 *  a mitad de camino sigue desde la velocidad que llevaba. n números a la vez. */
export class Trazo {
  readonly y: number[]; readonly v: number[]; readonly a: number[]; readonly fin: number[];
  private c: number[][] = []; private u = 1; private T = 1;
  constructor(n: number) { this.y = Array(n).fill(0); this.v = Array(n).fill(0); this.a = Array(n).fill(0); this.fin = Array(n).fill(1e9); }
  get listo() { return this.u >= this.T; }
  /** Cuánto falta para llegar, de 1 a 0. */
  get falta() { return clamp(1 - this.u / this.T, 0, 1); }
  fija(x: number[]) { x.forEach((q, i) => { this.y[i] = this.fin[i] = q; this.v[i] = this.a[i] = 0; }); this.u = this.T = 1; }
  va(x: number[], T: number) {
    this.T = T; this.u = 0; this.c = x.map((q, i) => { // quíntica: posición, velocidad y aceleración casan al salir; al llegar todo es cero
      const p = this.y[i], v = this.v[i] * T, a = this.a[i] * T * T, d = q - p; this.fin[i] = q;
      return [p, v, a / 2, 10 * d - 6 * v - 1.5 * a, -15 * d + 8 * v + 1.5 * a, 6 * d - 3 * v - 0.5 * a];
    });
  }
  paso(dt: number) {
    if (this.u >= this.T) return; this.u = Math.min(this.T, this.u + dt); const k = this.u / this.T, T = this.T;
    this.c.forEach((c, i) => {
      this.y[i] = c[0] + k * (c[1] + k * (c[2] + k * (c[3] + k * (c[4] + k * c[5]))));
      this.v[i] = (c[1] + k * (2 * c[2] + k * (3 * c[3] + k * (4 * c[4] + k * 5 * c[5])))) / T;
      this.a[i] = (2 * c[2] + k * (6 * c[3] + k * (12 * c[4] + k * 20 * c[5]))) / (T * T);
    });
  }
}
/** Campana suave: 0, sube a 1 a mitad y vuelve a 0. */
export const campana = (u: number) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2);

const D = V(), N = V(), K = V(), Y = V(), Z = V(), X = V(), M = new THREE.Matrix4();
/** Articulación de dos tramos. Pone en q el giro del primero, y devuelve cuánto dobla el segundo y el estirón.
 *  polo = hacia dónde apunta el codo o la rodilla; lado = 1 si el segundo tramo dobla contra el polo (codo), -1 si no (rodilla). */
export function doblar(a: THREE.Vector3, b: THREE.Vector3, polo: THREE.Vector3, l1: number, l2: number, codo: boolean, estira: number, q: THREE.Quaternion): [dobla: number, estiron: number] {
  D.copy(b).sub(a); const lejos = Math.max(1e-4, D.length()); D.divideScalar(lejos);
  const s = clamp(lejos / ((l1 + l2) * 0.9985), 1, estira), A = l1 * s, B = l2 * s, d = clamp(lejos, Math.abs(A - B) + 0.02, (A + B) * 0.9985);
  N.copy(polo).addScaledVector(D, -polo.dot(D)); if (N.lengthSq() < 1e-9) N.set(0, 0, codo ? -1 : 1).addScaledVector(D, -N.dot(D)); N.normalize();
  const x = (A * A - B * B + d * d) / (2 * d), h = Math.sqrt(Math.max(0, A * A - x * x));
  K.copy(D).multiplyScalar(x).addScaledVector(N, h); // codo o rodilla, desde a
  Y.copy(K).multiplyScalar(-1 / A); X.crossVectors(D, N).multiplyScalar(codo ? 1 : -1); Z.crossVectors(X, Y); // el eje sale del plano del brazo: no se da la vuelta aunque el codo se cierre del todo
  q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  const cos = clamp((d * d - A * A - B * B) / (2 * A * B), -1, 1);
  return [Math.acos(cos) * (codo ? -1 : 1), s];
}

/** Manera de andar de cada quien: ritmo, balanceo de cadera, braceo, rebote y codo doblado. */
export interface Andar { ritmo: number; cadera: number; brazos: number; rebote: number; codo: number; tronco: number }
/** Dónde va un pie dentro del ciclo (0 a 1): z adelante, altura, y punta (positivo = talón arriba). */
export function pisada(f: number, apoyo: number, largo: number, alto: number): [z: number, y: number, punta: number] {
  f -= Math.floor(f);
  if (f < apoyo) { const u = f / apoyo; return [largo * (0.5 - u), 0, u < 0.18 ? -0.26 * (1 - u / 0.18) : 0.72 * suave(0.52, 1, u)]; }
  const u = (f - apoyo) / (1 - apoyo), k = (largo * (1 - apoyo)) / apoyo; // sale y llega con la velocidad del suelo
  const u2 = u * u, u3 = u2 * u, z = (2 * u3 - 3 * u2 + 1) * (-largo / 2) + (u3 - 2 * u2 + u) * -k * 0.5 + (-2 * u3 + 3 * u2) * (largo / 2) + (u3 - u2) * -k * 0.5;
  return [z, alto * Math.sin(Math.PI * u ** 0.8), 0.72 * (1 - suave(0.1, 0.55, u)) + 0.25 * Math.sin(Math.PI * Math.min(1, u * 2.4)) * (1 - u) - 0.26 * suave(0.6, 0.95, u)];
}
/** Ciclo según la velocidad (en alturas de figura por segundo): cuánto dura, cuánto apoya, cuánto corre. */
export function ciclo(v: number, ritmo: number) {
  const corre = suave(1.1, 2.5, v), dura = mix(0.68, 0.43, suave(0.4, 2.8, v)) / ritmo, apoyo = mix(0.6, 0.33, corre);
  return { corre, dura, apoyo, largo: Math.min(0.4, v * dura * apoyo) };
}

/** Un pie: clavado en el suelo del cuarto hasta que hace falta dar un paso. */
export class Pie {
  x = 0; z = 0; giro = 0; y = 0; punta = 0;
  private de = [0, 0, 0, 0, 0]; private a = [0, 0, 0]; private k = 1; private dura = 0.24;
  get aire() { return this.k < 1; }
  planta(x: number, z: number, giro: number) { this.x = x; this.z = z; this.giro = giro; this.y = this.punta = 0; this.k = 1; }
  da(x: number, z: number, giro: number, dura: number) { this.de = [this.x, this.z, this.giro, this.y, this.punta]; this.a = [x, z, this.giro + Math.atan2(Math.sin(giro - this.giro), Math.cos(giro - this.giro))]; this.k = 0; this.dura = dura; }
  paso(dt: number) {
    if (this.k >= 1) return; this.k = Math.min(1, this.k + dt / this.dura); const k = this.k, e = k * k * (3 - 2 * k), [x, z, g, y, p] = this.de, lejos = Math.hypot(this.a[0] - x, this.a[1] - z) + Math.abs(this.a[2] - g) * 0.08;
    this.x = mix(x, this.a[0], e); this.z = mix(z, this.a[1], e); this.giro = mix(g, this.a[2], e);
    this.y = y * (1 - e) + Math.sin(Math.PI * k) * Math.min(0.05, 0.014 + lejos * 0.22); this.punta = p * (1 - suave(0, 0.6, k)) + 0.34 * Math.sin(Math.PI * Math.min(1, k * 1.7)) * (1 - k);
  }
}
