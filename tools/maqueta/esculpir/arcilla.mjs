// Arcilla: volúmenes definidos por distancia que se funden entre sí, y el molde que los pasa a malla.
import { MeshoptSimplifier } from "meshoptimizer";

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const paso = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const smax = (a, b, k) => -smin(-a, -b, k);
const norm = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Giro XYZ inverso para llevar un punto al sitio de la pieza. */
function local(c, r) {
  if (!r) return (x, y, z) => [x - c[0], y - c[1], z - c[2]];
  const [a, b, g] = r, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const m = [cb * cg, -cb * sg, sb, ca * sg + sa * cg * sb, ca * cg - sa * sg * sb, -sa * cb, sa * sg - ca * cg * sb, sa * cg + ca * sg * sb, ca * cb];
  return (x, y, z) => { x -= c[0]; y -= c[1]; z -= c[2]; return [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z]; };
}
/** Elipsoide. */
export function elip(c, r, rot) {
  const L = local(c, rot), [a, b, d] = r;
  return (x, y, z) => { const p = L(x, y, z), k0 = Math.hypot(p[0] / a, p[1] / b, p[2] / d), k1 = Math.hypot(p[0] / (a * a), p[1] / (b * b), p[2] / (d * d)); return k1 < 1e-9 ? -Math.min(a, b, d) : (k0 * (k0 - 1)) / k1; };
}
export function caja(c, s, r = 0.01, rot) {
  const L = local(c, rot), h = s.map((v) => v / 2 - r);
  return (x, y, z) => { const p = L(x, y, z), q = [Math.abs(p[0]) - h[0], Math.abs(p[1]) - h[1], Math.abs(p[2]) - h[2]]; return Math.hypot(Math.max(q[0], 0), Math.max(q[1], 0), Math.max(q[2], 0)) + Math.min(Math.max(...q), 0) - r; };
}
/** Tramo redondeado entre dos puntos, con un radio en cada punta. */
export function tramo(a, b, r1, r2 = r1) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = dot(d, d);
  return (x, y, z) => { const p = [x - a[0], y - a[1], z - a[2]], t = clamp(dot(p, d) / l, 0, 1); return Math.hypot(p[0] - d[0] * t, p[1] - d[1] * t, p[2] - d[2] * t) - lerp(r1, r2, t); };
}
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/** Cuerpo de secciones: [y, rx, rz, cz, n]. Se redondea arriba y abajo con el radio borde. */
export function secciones(S, borde = 0.012, cx = 0) {
  S = [...S].sort((a, b) => a[0] - b[0]); const lo = S[0][0], hi = S[S.length - 1][0];
  const at = (y, k, d) => { let i = 0; while (i < S.length - 2 && y > S[i + 1][0]) i++; const t = clamp((y - S[i][0]) / (S[i + 1][0] - S[i][0]), 0, 1), g = (j) => S[clamp(j, 0, S.length - 1)][k] ?? d; return cr(g(i - 1), g(i), g(i + 1), g(i + 2), t); };
  return (x, y, z) => {
    const yy = clamp(y, lo, hi), rx = at(yy, 1), rz = at(yy, 2), cz = at(yy, 3, 0), n = at(yy, 4, 2.2), X = Math.abs(x - cx) / rx, Z = Math.abs(z - cz) / rz;
    const k = (X ** n + Z ** n) ** (1 / n), m = Math.hypot(x - cx, z - cz), side = k < 1e-6 ? -Math.min(rx, rz) : m * (1 - 1 / k), cap = Math.max(lo - y, y - hi);
    return smax(side, cap, borde * 2);
  };
}
export const curva = (P, n) => { const o = []; for (let j = 0; j <= n; j++) { const f = (j / n) * (P.length - 1), i = Math.min(Math.floor(f), P.length - 2), t = f - i, g = (q) => P[clamp(q, 0, P.length - 1)]; o.push([0, 1, 2].map((k) => cr(g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k], t))); } return o; };
export const gradiente = (f, p, e = 0.002) => norm([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]);
const rampa = (w, t) => { const f = t * (w.length - 1), i = Math.min(Math.floor(f), w.length - 2); return cr(w[Math.max(0, i - 1)], w[i], w[i + 1], w[Math.min(w.length - 1, i + 2)], f - i); };
/** Mechón o cinta: recorre unos puntos con ancho y grosor variables, plano contra la superficie sobre.
 *  surcos: líneas de peine talladas a lo largo. */
export function cinta(P, ancho, grueso, sobre, { n = 14, surcos = 0, hondo = 0.0022 } = {}) {
  if (!Array.isArray(ancho)) ancho = [ancho, ancho]; if (!Array.isArray(grueso)) grueso = [grueso, grueso];
  const C = curva(P, n), W = C.map((_, i) => Math.max(0.0012, rampa(ancho, i / n))), H = C.map((_, i) => Math.max(0.0012, rampa(grueso, i / n)));
  const N = C.map((c, i) => { const T = norm([0, 1, 2].map((k) => C[Math.min(n, i + 1)][k] - C[Math.max(0, i - 1)][k])); let g = sobre ? gradiente(sobre, c) : Math.abs(T[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]; const d = dot(g, T); return norm([g[0] - T[0] * d, g[1] - T[1] * d, g[2] - T[2] * d]); });
  const lo = [0, 1, 2].map((k) => Math.min(...C.map((c) => c[k]))), hi = [0, 1, 2].map((k) => Math.max(...C.map((c) => c[k]))), ce = lo.map((v, k) => (v + hi[k]) / 2), R = Math.max(...C.map((c, i) => Math.hypot(c[0] - ce[0], c[1] - ce[1], c[2] - ce[2]) + Math.max(W[i], H[i])));
  return (x, y, z) => {
    const far = Math.hypot(x - ce[0], y - ce[1], z - ce[2]) - R; if (far > 0.05) return far;
    let bd = 1e9, bi = 0, bt = 0;
    for (let i = 0; i < n; i++) { const a = C[i], b = C[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz + 1e-12), 0, 1), d = (px - dx * t) ** 2 + (py - dy * t) ** 2 + (pz - dz * t) ** 2; if (d < bd) { bd = d; bi = i; bt = t; } }
    const a = C[bi], b = C[bi + 1], q = [x - lerp(a[0], b[0], bt), y - lerp(a[1], b[1], bt), z - lerp(a[2], b[2], bt)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    const nn = norm([0, 1, 2].map((k) => lerp(N[bi][k], N[bi + 1][k], bt))), B = cross(T, nn), w = lerp(W[bi], W[bi + 1], bt), h = lerp(H[bi], H[bi + 1], bt), u = dot(q, B), v = dot(q, nn), s = dot(q, T);
    const k0 = Math.hypot(u / w, v / h, s / h), k1 = Math.hypot(u / (w * w), v / (h * h), s / (h * h)); let d = k1 < 1e-9 ? -Math.min(w, h) : (k0 * (k0 - 1)) / k1;
    if (surcos && v > 0) d += hondo * (0.5 + 0.5 * Math.cos((u / w) * Math.PI * surcos)) * paso(0, 0.6, v / h) * paso(0.004, 0.02, w);
    return d;
  };
}
/** Aro de gafas: e = 2 redondo, más alto más cuadrado. */
export function aro(c, w, h, e, r, fondo) {
  const P = []; for (let i = 0; i <= 32; i++) { const a = (i / 32) * Math.PI * 2, k = 2 / e, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** k * w; P.push([c[0] + x, c[1] + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** k * h, c[2] - fondo(c[0] + x)]); }
  return cinta(P, r, r, null, { n: 40 });
}
/** Lleva un punto hasta la superficie: por delante, por detrás o por encima. */
export function pegar(f, [x, y, z], lado, alza = 0) {
  const k = lado === "arriba" ? 1 : 2, s = lado === "atras" ? -1 : 1, p = [x, y, z]; p[k] = lado === "arriba" ? 1.2 : s * 0.6;
  for (let i = 0; i < 80; i++) { const d = f(...p) - alza; if (Math.abs(d) < 1e-4) break; p[k] -= s * d * 0.7; } return p;
}

/** Una pieza de un solo cuerpo: suma y resta volúmenes; cada uno puede traer su color. */
export class Pieza {
  constructor(nombre, o) { Object.assign(this, { nombre, paso: 0.005, tris: 1500, tipo: 0, brillo: 0.6, color: "#ffffff", hueso: () => [[0, 1]], ops: [] }, o); this.f = (x, y, z) => this.mide(this.ops, x, y, z)[0]; }
  mas(f, k = 0.01, color = null) { this.ops.push({ f, k, color, s: 1 }); return this; }
  menos(f, k = 0.01, color = null) { this.ops.push({ f, k, color, s: -1 }); return this; }
  solo(f, k = 0.01) { this.ops.push({ f, k, color: null, s: 0 }); return this; }
  relieve(g) { this.rel = g; return this; }
  mide(ops, x, y, z) {
    let d = 1e3, c = null, m = 1e3;
    for (const o of ops) { const v = o.f(x, y, z); if (o.s > 0) { if (v < m) { m = v; c = o.color; } d = smin(d, v, o.k); } else if (o.s < 0) { if (o.color && -v > d - 0.002) c = o.color; d = smax(d, -v, o.k); } else d = smax(d, v, o.k); }
    if (this.rel) d += this.rel(x, y, z); return [d, c];
  }
}
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255].map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); };

/** Pasa una pieza a malla: rejilla dispersa, vértices proyectados a la superficie y simplificado con sus normales. */
export function molde(p, box) {
  const h = p.paso, B = 10, lo = box[0], N = [0, 1, 2].map((k) => Math.ceil((box[1][k] - lo[k]) / h / B) * B + 1), [nx, ny, nz] = N, V = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  const R = (B * h * Math.sqrt(3)) / 2;
  for (let bk = 0; bk < nz - 1; bk += B) for (let bj = 0; bj < ny - 1; bj += B) for (let bi = 0; bi < nx - 1; bi += B) {
    const c = [lo[0] + (bi + B / 2) * h, lo[1] + (bj + B / 2) * h, lo[2] + (bk + B / 2) * h], ds = p.ops.map((o) => o.f(...c)), m = Math.min(...ds.filter((_, i) => p.ops[i].s > 0)), dc = p.mide(p.ops, ...c)[0], skip = Math.abs(dc) > R * 1.7 + 0.03;
    const act = skip ? null : p.ops.filter((o, i) => (o.s > 0 ? ds[i] < Math.max(m, 0) + R * 3 + o.k * 2 : true));
    for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = id(bi + i, bj + j, bk + k); if (skip) { if (!V[q]) V[q] = dc; } else V[q] = p.mide(act, lo[0] + (bi + i) * h, lo[1] + (bj + j) * h, lo[2] + (bk + k) * h)[0] || 1e-7; }
  }
  const pos = [], idx = [], cell = new Map(), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [V[id(i, j, k)], V[id(i + 1, j, k)], V[id(i, j + 1, k)], V[id(i + 1, j + 1, k)], V[id(i, j, k + 1)], V[id(i + 1, j, k + 1)], V[id(i, j + 1, k + 1)], V[id(i + 1, j + 1, k + 1)]]; let s = 0; for (const x of v) if (x < 0) s++; if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += lerp(a & 1, b & 1, t); y += lerp((a >> 1) & 1, (b >> 1) & 1, t); z += lerp(a >> 2, b >> 2, t); n++; }
    cell.set(id(i, j, k), pos.length / 3); pos.push(lo[0] + (i + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  }
  const st = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = id(i, j, k), a = V[q] < 0; for (let e = 0; e < 3; e++) { if (V[q + st[e]] < 0 === a) continue; const u = st[(e + 1) % 3], w = st[(e + 2) % 3], c = [cell.get(q), cell.get(q - u), cell.get(q - u - w), cell.get(q - w)]; if (c.some((x) => x === undefined)) continue; if (a) idx.push(c[0], c[1], c[2], c[0], c[2], c[3]); else idx.push(c[0], c[2], c[1], c[0], c[3], c[2]); } }
  const n = pos.length / 3; if (!n) throw new Error("pieza vacía: " + p.nombre);
  const nor = new Float32Array(n * 3), col = new Float32Array(n * 3), P = new Float32Array(pos), base = rgb(p.color);
  for (let i = 0; i < n; i++) {
    const q = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]; for (let it = 0; it < 2; it++) { const g = gradiente(p.f, q, h * 0.5), d = clamp(p.f(...q), -h * 0.6, h * 0.6); for (let k = 0; k < 3; k++) q[k] -= g[k] * d; }
    const g = gradiente(p.f, q, h * 0.8), c = p.mide(p.ops, ...q)[1], r = c ? rgb(c) : base; for (let k = 0; k < 3; k++) { P[i * 3 + k] = q[k]; nor[i * 3 + k] = g[k]; col[i * 3 + k] = r[k]; }
  }
  const at = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { at[i * 6 + k] = nor[i * 3 + k]; at[i * 6 + 3 + k] = col[i * 3 + k]; }
  const [out] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(idx), P, 3, at, 6, [0.5, 0.5, 0.5, 1.2, 1.2, 1.2], null, Math.min(idx.length, p.tris * 0.75 * 3), 0.2, []);
  const map = new Map(), r = { pos: [], nor: [], col: [], idx: [] };
  for (const i of out) { let q = map.get(i); if (q === undefined) { map.set(i, (q = map.size)); for (let k = 0; k < 3; k++) { r.pos.push(P[i * 3 + k]); r.nor.push(nor[i * 3 + k]); r.col.push(col[i * 3 + k]); } } r.idx.push(q); }
  return r;
}
