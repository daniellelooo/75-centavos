// Continentes recortados en capas de madera: de los contornos del mapa sale un campo de alturas y de
// cada altura, una lámina con su canto. Como las maquetas de curvas de nivel.
import * as THREE from "three";
import type { LL } from "../game/finales";
import type { P2 } from "../game/contracts";

/** De longitud y latitud a la mesa (x a la derecha, z hacia quien mira). */
export const at = ([lon, lat]: LL): P2 => [(lon + 50) * 0.088, (48 - lat) * 0.118];

const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
const fbm = (x: number, y: number) => noise(x, y) * 0.55 + noise(x * 2.1, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3) * 0.15;

function signed(p: P2, polys: P2[][]): number {
  let d = 1e9, c = false;
  for (const q of polys) for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [ax, ay] = q[j], [bx, by] = q[i], ex = bx - ax, ey = by - ay, k = Math.max(0, Math.min(1, ((p[0] - ax) * ex + (p[1] - ay) * ey) / (ex * ex + ey * ey || 1)));
    const ux = p[0] - ax - ex * k, uy = p[1] - ay - ey * k, u = ux * ux + uy * uy; if (u < d) d = u;
    if (by > p[1] !== ay > p[1] && p[0] < (ex * (p[1] - by)) / ey + bx) c = !c;
  }
  d = Math.sqrt(d); return c ? d : -d;
}

export interface Layer { level: number; y0: number; y1: number; top: string; side: string }
export interface ReliefOptions {
  land: P2[][];
  holes?: P2[][];
  box: [x0: number, z0: number, x1: number, z1: number];
  cell: number;
  layers: Layer[];
  rough: number;
  /** Montañas: suma altura en un punto (en las mismas unidades que `level`). */
  extra?: (x: number, z: number) => number;
  /** Explanadas donde se apoya una central: [x, z, radio, altura]. */
  pads?: [number, number, number, number][];
  mat: THREE.Material;
}

export function relief(o: ReliefOptions): { mesh: THREE.Group; ground: (x: number, z: number) => number; field: (x: number, z: number) => number; quick: (x: number, z: number) => number } {
  const [x0, z0, x1, z1] = o.box, nx = Math.round((x1 - x0) / o.cell) + 1, nz = Math.round((z1 - z0) / o.cell) + 1;
  const field = (x: number, z: number) => {
    let d = signed([x, z], o.land); if (o.holes?.length) d = Math.min(d, -signed([x, z], o.holes));
    d += (fbm(x * 3.1 + 9, z * 3.1 + 4) - 0.5) * o.rough;
    if (d > 0) d += o.extra?.(x, z) ?? 0;
    for (const [px, pz, r, h] of o.pads ?? []) { const q = Math.min(1, Math.max(0, (r * 1.35 - Math.hypot(x - px, z - pz)) / (r * 0.35))); if (q > 0) d += (Math.max(0.03, Math.min(h, d)) - d) * q; }
    return Math.min(d, x - x0 - 0.02, x1 - x - 0.02, z - z0 - 0.02, z1 - z - 0.02);
  };
  const F = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) F[j * nx + i] = field(x0 + i * o.cell, z0 + j * o.cell);
  const mesh = new THREE.Group(), col = new THREE.Color();
  for (const L of o.layers) {
    const shapes = contours(F, nx, nz, L.level).map((s) => s.map((loop) => loop.map(([a, b]) => new THREE.Vector2(x0 + a * o.cell, -(z0 + b * o.cell)))));
    for (const [outer, ...inner] of shapes) {
      const s = new THREE.Shape(outer); s.holes.push(...inner.map((h) => new THREE.Path(h)));
      const g = new THREE.ExtrudeGeometry(s, { depth: L.y1 - L.y0 - 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1, bevelOffset: -0.008 });
      g.rotateX(-Math.PI / 2); g.translate(0, L.y0 + 0.006, 0);
      const p = g.getAttribute("position"), n = g.getAttribute("normal"), uv = g.getAttribute("uv") as THREE.BufferAttribute, c = new Float32Array(p.count * 3);
      const top = new THREE.Color(L.top), side = new THREE.Color(L.side);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i), up = n.getY(i) > 0.6; col.copy(up ? top : side);
        c.set([col.r, col.g, col.b], i * 3); uv.setXY(i, x * 0.33, up ? z * 0.33 : p.getY(i) * 2);
      }
      g.setAttribute("color", new THREE.BufferAttribute(c, 3));
      const m = new THREE.Mesh(g, o.mat); m.castShadow = m.receiveShadow = true; mesh.add(m);
    }
  }
  const ground = (x: number, z: number) => { const f = quick(x, z); let y = 0; for (const L of o.layers) if (f > L.level) y = L.y1; return y; };
  /** Lectura rápida: interpola la rejilla ya calculada. */
  const quick = (x: number, z: number) => { const a = Math.max(0, Math.min(nx - 1.001, (x - x0) / o.cell)), b = Math.max(0, Math.min(nz - 1.001, (z - z0) / o.cell)), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, q = j * nx + i; return (F[q] * (1 - u) + F[q + 1] * u) * (1 - v) + (F[q + nx] * (1 - u) + F[q + nx + 1] * u) * v; };
  return { mesh, ground, field, quick };
}

/** Curvas de nivel cerradas de una rejilla, agrupadas en [contorno, ...agujeros]. */
function contours(F: Float32Array, nx: number, nz: number, L: number): P2[][][] {
  const next = new Map<number, number>(), pt = new Map<number, P2>();
  const H = (i: number, j: number) => (j * nx + i) * 2, Vv = (i: number, j: number) => (j * nx + i) * 2 + 1;
  const v = (i: number, j: number) => F[j * nx + i] - L;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = v(i, j);
    if (i < nx - 1) { const b = v(i + 1, j); if (a > 0 !== b > 0) pt.set(H(i, j), [i + a / (a - b), j]); }
    if (j < nz - 1) { const b = v(i, j + 1); if (a > 0 !== b > 0) pt.set(Vv(i, j), [i, j + a / (a - b)]); }
  }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const s = [v(i, j) > 0, v(i + 1, j) > 0, v(i + 1, j + 1) > 0, v(i, j + 1) > 0], e = [H(i, j), Vv(i + 1, j), H(i, j + 1), Vv(i, j)];
    // al recorrer la celda, cada salida de tierra se une con la entrada anterior
    const outs: number[] = [], ins: number[] = [];
    for (let k = 0; k < 4; k++) { const p = s[k], q = s[(k + 1) % 4]; if (p && !q) outs.push(k); if (!p && q) ins.push(k); }
    for (const a of outs) { let b = (a + 3) % 4; while (!ins.includes(b)) b = (b + 3) % 4; next.set(e[a], e[b]); }
  }
  const loops: P2[][] = [];
  while (next.size) {
    const start = next.keys().next().value as number, loop: P2[] = []; let c: number | undefined = start;
    while (c !== undefined && next.has(c)) { loop.push(pt.get(c)!); const n: number = next.get(c)!; next.delete(c); c = n; }
    if (loop.length > 7) loops.push(smooth(loop));
  }
  const area = (l: P2[]) => l.reduce((s, [x, y], i) => { const [a, b] = l[(i + 1) % l.length]; return s + x * b - a * y; }, 0) / 2;
  const big = loops.map((l) => ({ l, a: area(l) })).filter((q) => Math.abs(q.a) > 5);
  const sign = Math.sign(big.reduce((m, q) => (Math.abs(q.a) > Math.abs(m) ? q.a : m), 0));
  const outer = big.filter((q) => Math.sign(q.a) === sign).sort((p, q) => Math.abs(p.a) - Math.abs(q.a)).map((q) => [q.l]);
  for (const h of big.filter((q) => Math.sign(q.a) !== sign)) outer.find(([o]) => within(h.l[0], o))?.push(h.l);
  return outer;
}
const smooth = (l: P2[]): P2[] => l.map((p, i) => { const a = l[(i + l.length - 1) % l.length], b = l[(i + 1) % l.length]; return [(a[0] + p[0] * 2 + b[0]) / 4, (a[1] + p[1] * 2 + b[1]) / 4]; });
function within(p: P2, q: P2[]): boolean {
  let c = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
  return c;
}
