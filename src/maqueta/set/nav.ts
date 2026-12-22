// Por dónde se puede andar: rejilla con los muebles y búsqueda de camino para el clic.
import { ROOM, type Box2 } from "./basement";
const C = 0.2, NX = Math.round((ROOM.x1 - ROOM.x0) / C), NZ = Math.round((ROOM.z1 - ROOM.z0) / C), R = 0.27;
export type P2 = [number, number];

export class Nav {
  /** Figuras que estorban el paso con las flechas. */
  others: () => P2[] = () => [];
  private bad = new Uint8Array(NX * NZ);
  private firma = "";
  constructor(private solid: Box2[]) { this.refresh(); }
  /** Rehace la rejilla si algún mueble ha cambiado de sitio (el gato se muda entre misiones). */
  private refresh() {
    const f = this.solid.join(";"); if (f === this.firma) return; this.firma = f; this.bad.fill(0);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const [x, z] = this.pos(i, j); if (this.blocked(x, z)) this.bad[j * NX + i] = 1; }
  }
  private pos = (i: number, j: number): P2 => [ROOM.x0 + (i + 0.5) * C, ROOM.z0 + (j + 0.5) * C];
  blocked(x: number, z: number): boolean {
    if (x < ROOM.x0 + R + 0.05 || x > ROOM.x1 - R || z < ROOM.z0 + R + 0.08 || z > ROOM.z1 - R) return true;
    return this.solid.some(([a, b, c, d]) => { const dx = x - Math.max(a, Math.min(x, c)), dz = z - Math.max(b, Math.min(z, d)); return dx * dx + dz * dz < R * R; });
  }
  /** Paso con deslizamiento por los bordes. */
  step(x: number, z: number, dx: number, dz: number): P2 {
    for (const [a, b] of this.others()) { const d = Math.hypot(x - a, z - b), e = Math.hypot(x + dx - a, z + dz - b); if (e < 0.5 && e < d) return [x, z]; }
    if (!this.blocked(x + dx, z + dz)) return [x + dx, z + dz];
    if (!this.blocked(x + dx, z)) return [x + dx, z];
    if (!this.blocked(x, z + dz)) return [x, z + dz];
    return [x, z];
  }
  private free(x: number, z: number): [number, number] {
    const i0 = Math.floor((x - ROOM.x0) / C), j0 = Math.floor((z - ROOM.z0) / C); let best: [number, number] = [i0, j0], bd = 1e9;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (!this.bad[j * NX + i]) { const d = (i - i0) ** 2 + (j - j0) ** 2; if (d < bd) { bd = d; best = [i, j]; } }
    return best;
  }
  path(from: P2, to: P2): P2[] {
    this.refresh();
    const [si, sj] = this.free(...from), [ti, tj] = this.free(...to), start = sj * NX + si, goal = tj * NX + ti;
    const g = new Float32Array(NX * NZ).fill(1e9), prev = new Int32Array(NX * NZ).fill(-1), open = new Set([start]); g[start] = 0;
    const h = (n: number) => Math.hypot((n % NX) - ti, Math.floor(n / NX) - tj);
    while (open.size) {
      let cur = -1, cf = 1e9; for (const n of open) { const f = g[n] + h(n); if (f < cf) { cf = f; cur = n; } }
      if (cur === goal) break; open.delete(cur);
      const i = cur % NX, j = Math.floor(cur / NX);
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const a = i + di, b = j + dj; if ((!di && !dj) || a < 0 || b < 0 || a >= NX || b >= NZ) continue;
        const n = b * NX + a; if (this.bad[n] || (di && dj && (this.bad[j * NX + a] || this.bad[b * NX + i]))) continue;
        const d = g[cur] + Math.hypot(di, dj); if (d < g[n]) { g[n] = d; prev[n] = cur; open.add(n); }
      }
    }
    const cells: P2[] = []; for (let n = goal; n !== -1; n = prev[n]) cells.unshift(this.pos(n % NX, Math.floor(n / NX)));
    if (!this.blocked(...to)) cells[cells.length - 1] = to;
    // estirar el hilo: quitar puntos intermedios con vista directa
    const out: P2[] = []; let k = 0;
    while (k < cells.length - 1) { let m = cells.length - 1; while (m > k + 1 && !this.clear(cells[k], cells[m])) m--; out.push(cells[m]); k = m; }
    return out;
  }
  private clear(a: P2, b: P2): boolean {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.08);
    for (let i = 1; i < n; i++) if (this.blocked(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n)) return false;
    return true;
  }
}
