// Mover una figura por el cuarto: por camino (clic y guion) o con las flechas.
import type { P2 } from "../game/contracts";
import type { Nav } from "../set/nav";
import type { Figure } from "./figure";

export class Walker {
  private path: P2[] = [];
  private arrive: (() => void) | null = null;
  private stepT = 0;
  speed = 2.4;
  /** Dirección pedida con las flechas, ya en coordenadas del cuarto. */
  dir: P2 = [0, 0];
  constructor(readonly fig: Figure, public nav: Nav, private onStep: () => void) {}
  get moving() { return this.path.length > 0 || !!(this.dir[0] || this.dir[1]); }
  walk(to: P2, speed = 2.4): Promise<void> {
    this.stop(); this.speed = speed; const f = this.fig; f.sitting = f.typing = false; f.gesture = "";
    this.path = this.nav.path([f.position.x, f.position.z], to);
    return this.path.length ? new Promise((r) => (this.arrive = r)) : Promise.resolve();
  }
  stop() { this.path = []; const a = this.arrive; this.arrive = null; a?.(); }
  update(dt: number) {
    const f = this.fig; let [dx, dz] = this.dir;
    if (dx || dz) { if (this.path.length) this.stop(); }
    else if (this.path.length) {
      const [x, z] = this.path[0], ex = x - f.position.x, ez = z - f.position.z, d = Math.hypot(ex, ez);
      if (d < this.speed * dt * 1.2) { f.position.set(x, 0, z); this.path.shift(); if (!this.path.length) this.stop(); return; }
      dx = ex / d; dz = ez / d;
    }
    const moving = !!(dx || dz);
    if (moving) {
      const s = this.speed * dt, p = this.path.length ? ([f.position.x + dx * s, f.position.z + dz * s] as P2) : this.nav.step(f.position.x, f.position.z, dx * s, dz * s);
      f.position.x = p[0]; f.position.z = p[1]; f.heading = Math.atan2(dx, dz); f.lookAt = null; f.gesture = "";
      this.stepT += dt; if (this.stepT > 0.3) { this.stepT = 0; this.onStep(); }
    }
    f.walking += ((moving ? 1 : 0) - f.walking) * Math.min(1, dt * 14);
  }
}
