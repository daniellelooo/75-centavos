// Mover una figura por el cuarto: por camino (clic y guion) o con las flechas.
import type { P2 } from "../game/contracts";
import type { Nav } from "../set/nav";
import type { Figure } from "./figure";

export class Walker {
  private path: P2[] = [];
  private arrive: (() => void) | null = null;
  private oidas = 0;
  /** Rapidez de ahora: arranca y frena, no salta de cero a todo. */
  private v = 0;
  private ult: P2 = [0, 0];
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
  stop() { if (this.path.length) this.v = 0; this.path = []; const a = this.arrive; this.arrive = null; a?.(); }
  update(dt: number) {
    const f = this.fig; let [dx, dz] = this.dir, tope = this.speed;
    if (dx || dz) { if (this.path.length) this.stop(); }
    else if (this.path.length) {
      let x = this.path[0][0] - f.position.x, z = this.path[0][1] - f.position.z, d = Math.hypot(x, z);
      if (d < Math.max(0.012, this.v * dt * 1.2)) {
        f.position.set(this.path[0][0], 0, this.path[0][1]); this.path.shift(); if (!this.path.length) { this.ult = [0, 0]; this.stop(); this.v = 0; return; }
        x = this.path[0][0] - f.position.x; z = this.path[0][1] - f.position.z; d = Math.hypot(x, z) || 1;
      }
      dx = x / d; dz = z / d;
      let queda = d; for (let i = 1; i < this.path.length; i++) queda += Math.hypot(this.path[i][0] - this.path[i - 1][0], this.path[i][1] - this.path[i - 1][1]);
      const gira = Math.atan2(Math.sin(Math.atan2(dx, dz) - f.root.rotation.y), Math.cos(Math.atan2(dx, dz) - f.root.rotation.y)); // en las esquinas afloja mientras gira
      tope = Math.max(this.speed * 0.16, Math.min(this.speed, Math.sqrt(2 * this.speed * 4.2 * queda)) * Math.max(0.3, Math.cos(Math.min(1.3, Math.abs(gira)))));
    }
    const pide = !!(dx || dz); if (pide) this.ult = [dx, dz]; else tope = 0;
    const cambio = tope - this.v; this.v += Math.sign(cambio) * Math.min(Math.abs(cambio), this.speed * (cambio > 0 ? 5 : 8) * dt); if (!pide && this.v < 0.05) this.v = 0;
    const moving = this.v > 0 && (pide || !!(this.ult[0] || this.ult[1]));
    if (moving) {
      [dx, dz] = this.ult; const s = this.v * dt, p = this.path.length ? ([f.position.x + dx * s, f.position.z + dz * s] as P2) : this.nav.step(f.position.x, f.position.z, dx * s, dz * s);
      f.position.x = p[0]; f.position.z = p[1]; if (pide) { f.heading = Math.atan2(dx, dz); f.lookAt = null; f.gesture = ""; }
      if (f.pisadas !== this.oidas) { this.oidas = f.pisadas; this.onStep(); }
    }
    f.walking += ((moving ? 1 : 0) - f.walking) * Math.min(1, dt * 14);
  }
}
