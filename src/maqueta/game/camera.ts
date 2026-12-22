// La cámara: planos, cortes y movimientos. El foco y la apertura se los pasa al revelado.
import * as THREE from "three";
import type { Shot } from "./contracts";
import type { Post } from "../engine/post";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
type Full = Required<Shot>;
const copy = (s: Full): Full => ({ pos: s.pos.clone(), look: s.look.clone(), fov: s.fov, focus: s.focus.clone(), aperture: s.aperture });

export class Camera {
  readonly cam = new THREE.PerspectiveCamera(20, 1, 0.3, 90);
  readonly now: Full = { pos: V(15, 13, 26), look: V(-0.6, 0.4, -1), fov: 20, focus: V(0, 1, 0), aperture: 1 };
  private from: Full | null = null;
  private k = 1;
  private secs = 1;
  private done: (() => void) | null = null;
  shake = 0;
  constructor(private shot: () => Shot, private calm: boolean) {}

  /** Pasa a otro plano en `secs` segundos (0: corte seco). */
  cut(s: Shot | (() => Shot), secs: number): Promise<void> {
    this.shot = typeof s === "function" ? s : () => s;
    this.done?.(); this.done = null;
    if (secs <= 0 || this.calm) { this.from = null; this.k = 1; return Promise.resolve(); }
    this.from = copy(this.now); this.k = 0; this.secs = secs;
    return new Promise((r) => (this.done = r));
  }

  update(dt: number, post: Post) {
    const s = this.shot(), f = s.focus ?? s.look, ap = s.aperture ?? 1, n = this.now;
    if (this.from) {
      this.k = Math.min(1, this.k + dt / this.secs); const k = ease(this.k), a = this.from;
      n.pos.lerpVectors(a.pos, s.pos, k); n.look.lerpVectors(a.look, s.look, k); n.focus.lerpVectors(a.focus, f, k);
      n.fov = THREE.MathUtils.lerp(a.fov, s.fov, k); n.aperture = THREE.MathUtils.lerp(a.aperture, ap, k);
      if (this.k >= 1) { this.from = null; const d = this.done; this.done = null; d?.(); }
    } else { n.pos.copy(s.pos); n.look.copy(s.look); n.focus.copy(f); n.fov = s.fov; n.aperture = ap; }
    const c = this.cam; c.position.copy(n.pos);
    if (this.shake > 0.001 && !this.calm) { const q = this.shake * n.pos.distanceTo(n.look) * 0.004; c.position.x += (Math.random() - 0.5) * q; c.position.y += (Math.random() - 0.5) * q; this.shake *= Math.exp(-dt * 5); }
    c.lookAt(n.look); c.fov = n.fov; c.near = Math.max(0.05, n.pos.distanceTo(n.look) * 0.08); c.updateProjectionMatrix();
    const d = c.getWorldDirection(V(0, 0, 0));
    post.focus = Math.max(0.2, n.focus.clone().sub(n.pos).dot(d)); post.aperture = n.aperture;
  }
  /** Punto del mundo a píxeles de pantalla. */
  screen(v: THREE.Vector3): [number, number] { const q = v.clone().project(this.cam); return [(q.x * 0.5 + 0.5) * innerWidth, (0.5 - q.y * 0.5) * innerHeight]; }
}
