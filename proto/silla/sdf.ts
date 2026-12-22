// Mallas orgánicas: se describen como volúmenes que se funden entre sí y se convierten
// en malla con "surface nets". Se usa para la mano y la manga de Ruth.
import * as THREE from "three";
export type V = [number, number, number];
export const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export function capsule(p: V, a: V, b: V, ra: number, rb: number): number {
  const ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const h = Math.min(1, Math.max(0, (pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)));
  return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (ra + (rb - ra) * h);
}
export function mesh(f: (p: V) => number, min: V, max: V, step: number, color?: (p: V) => V): THREE.BufferGeometry {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / step) + 1);
  const [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz), id = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) D[id(x, y, z)] = f([min[0] + x * step, min[1] + y * step, min[2] + z * step]);
  const vi = new Int32Array(nx * ny * nz).fill(-1), pos: number[] = [], col: number[] = [], idx: number[] = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let cx = 0, cy = 0, cz = 0, c = 0;
    const g = (i: number) => D[id(x + (i & 1), y + ((i >> 1) & 1), z + (i >> 2))];
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) { if (i & b) continue; const d0 = g(i), d1 = g(i | b); if (d0 < 0 === d1 < 0) continue; const t = d0 / (d0 - d1); cx += (i & 1) + (b === 1 ? t : 0); cy += ((i >> 1) & 1) + (b === 2 ? t : 0); cz += (i >> 2) + (b === 4 ? t : 0); c++; }
    if (!c) continue;
    const p: V = [min[0] + (x + cx / c) * step, min[1] + (y + cy / c) * step, min[2] + (z + cz / c) * step];
    vi[id(x, y, z)] = pos.length / 3; pos.push(...p); if (color) col.push(...color(p));
  }
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = D[id(x, y, z)] < 0;
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
    if (s !== D[id(x + 1, y, z)] < 0) quad(vi[id(x, y - 1, z - 1)], vi[id(x, y, z - 1)], vi[id(x, y, z)], vi[id(x, y - 1, z)], !s);
    if (s !== D[id(x, y + 1, z)] < 0) quad(vi[id(x - 1, y, z - 1)], vi[id(x - 1, y, z)], vi[id(x, y, z)], vi[id(x, y, z - 1)], !s);
    if (s !== D[id(x, y, z + 1)] < 0) quad(vi[id(x - 1, y - 1, z)], vi[id(x, y - 1, z)], vi[id(x, y, z)], vi[id(x - 1, y, z)], !s);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  if (color) geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
