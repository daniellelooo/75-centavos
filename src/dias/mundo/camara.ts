// La cabeza de Lena: sitios desde los que mira, giro libre con el ratón y viajes entre uno y otro.
import * as THREE from "three";

export interface Sitio { /** ojo */ p: THREE.Vector3; yaw: number; pitch: number; fov: number; /** cuánto puede girar la cabeza: a los lados y arriba o abajo */ gira: number; alza: number }
const V = (v: [number, number, number]) => new THREE.Vector3(...v);
export function sitio(ojo: [number, number, number], mira: [number, number, number], fov = 46, gira = 0.5, alza = 0.22): Sitio {
  const p = V(ojo), d = V(mira).sub(p); return { p, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)), fov, gira, alza };
}
const suave = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export class Camara {
  readonly cam = new THREE.PerspectiveCamera(46, 1, 0.05, 60);
  actual: Sitio = sitio([0, 1.2, 1.3], [0, 1, -0.4]);
  private viaje: { a: Sitio; b: Sitio; t: number; d: number; arco: number; fin: () => void } | null = null;
  /** Dónde está el ratón, de -1 a 1. */
  raton = { x: 0, y: 0 };
  private mira = { x: 0, y: 0 };
  private golpe = 0;
  /** La cabeza sigue a este punto (quien habla, lo que suena). */
  atiende: THREE.Vector3 | null = null;
  private at = { x: 0, y: 0, k: 0 };
  quieta = matchMedia("(prefers-reduced-motion: reduce)").matches;
  get viajando() { return !!this.viaje; }

  va(b: Sitio, d = 1.2, arco = 0): Promise<void> {
    this.viaje?.fin(); let yaw = b.yaw; while (yaw - this.actual.yaw > Math.PI) yaw -= Math.PI * 2; while (yaw - this.actual.yaw < -Math.PI) yaw += Math.PI * 2;
    const a = { ...this.actual, p: this.actual.p.clone() }, to = { ...b, p: b.p.clone(), yaw };
    if (this.quieta || d <= 0) { this.actual = to; return Promise.resolve(); }
    return new Promise((fin) => { this.viaje = { a, b: to, t: 0, d, arco, fin: () => { this.viaje = null; fin(); } }; });
  }
  sacude(k = 1) { if (!this.quieta) this.golpe = Math.max(this.golpe, k); }
  toca(dt: number, t: number) {
    const v = this.viaje;
    if (v) {
      v.t = Math.min(1, v.t + dt / v.d); const k = suave(v.t), m = (x: number, y: number) => x + (y - x) * k, c = this.actual;
      c.p.lerpVectors(v.a.p, v.b.p, k); c.p.y += Math.sin(k * Math.PI) * v.arco; c.yaw = m(v.a.yaw, v.b.yaw); c.pitch = m(v.a.pitch, v.b.pitch); c.fov = m(v.a.fov, v.b.fov); c.gira = m(v.a.gira, v.b.gira); c.alza = m(v.a.alza, v.b.alza);
      if (v.t >= 1) { const f = v.fin; f(); }
    }
    const c = this.actual, e = 1 - Math.exp(-dt * 4.2), curva = (x: number) => Math.sign(x) * Math.max(0, Math.abs(x) - 0.12) ** 1.35 * 1.2;
    this.mira.x += (-curva(this.raton.x) * c.gira - this.mira.x) * e; this.mira.y += (-curva(this.raton.y) * c.alza - this.mira.y) * e;
    const a = this.atiende, f = 1 - Math.exp(-dt * 3); this.at.k += ((a && !v ? 1 : 0) - this.at.k) * f;
    if (a) { const d = a.clone().sub(c.p); this.at.x += (Math.atan2(-d.x, -d.z) - c.yaw - this.at.x) * f; this.at.y += (Math.atan2(d.y, Math.hypot(d.x, d.z)) - c.pitch - this.at.y) * f; }
    this.golpe *= Math.exp(-dt * 5); const g = this.golpe * 0.012, r = this.quieta ? 0 : 1;
    const k = this.at.k * 0.62;
    this.cam.position.copy(c.p); this.cam.position.y += Math.sin(t * 1.1) * 0.0022 * r * (c.gira > 0.05 ? 1 : 0);
    this.cam.rotation.set(c.pitch + this.mira.y * (1 - k * 0.6) + this.at.y * k + Math.sin(t * 47) * g, c.yaw + this.mira.x * (1 - k * 0.6) + this.at.x * k + Math.cos(t * 41) * g, 0, "YXZ");
    if (Math.abs(this.cam.fov - c.fov) > 0.01) { this.cam.fov = c.fov; this.cam.updateProjectionMatrix(); }
  }
  tam(w: number, h: number) { this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
}
