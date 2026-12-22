// Motor de tinta. Todo se dibuja en "planchas": un lienzo donde el rojo es la plancha negra,
// el verde la ámbar y el azul la azul. La prensa (press.ts) convierte eso en papel impreso.
export type Ctx = CanvasRenderingContext2D;
/** Punto [x, y] o [x, y, 1] si ahí la curva hace esquina. */
export type P = [number, number] | [number, number, number];

/** Color de imprenta: cantidad de negro, ámbar y azul (0 a 1). */
export const ink = (k: number, a = 0, b = 0, alpha = 1) =>
  `rgba(${Math.round(k * 255)},${Math.round(a * 255)},${Math.round(b * 255)},${alpha})`;
export const K = ink(1);
export const PAPER = ink(0);
/** Papel que la inundación de tinta no moja (marca que lee la prensa). */
export const DRY = "rgb(0,0,3)";
export const AMBER = ink(0, 1);
export const BLUE = ink(0, 0, 1);

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function curveTo(p: Path2D, pts: P[], from: number, to: number, get: (i: number) => P) {
  for (let i = from; i < to; i++) {
    const p1 = get(i), p2 = get(i + 1);
    const p0 = p1[2] || i === from && !pts.length ? p1 : get(i - 1);
    const p3 = p2[2] ? p2 : get(i + 2);
    const t = 1 / 6;
    const c1x = p1[0] + (p1[2] ? (p2[0] - p1[0]) * 0.33 : (p2[0] - p0[0]) * t);
    const c1y = p1[1] + (p1[2] ? (p2[1] - p1[1]) * 0.33 : (p2[1] - p0[1]) * t);
    const c2x = p2[0] - (p2[2] ? (p2[0] - p1[0]) * 0.33 : (p3[0] - p1[0]) * t);
    const c2y = p2[1] - (p2[2] ? (p2[1] - p1[1]) * 0.33 : (p3[1] - p1[1]) * t);
    p.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
  }
}

/** Forma cerrada y suave que pasa por los puntos. */
export function closed(pts: P[]): Path2D {
  const n = pts.length;
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  curveTo(p, pts, 0, n, (i) => pts[((i % n) + n) % n]);
  p.closePath();
  return p;
}

export function fill(c: Ctx, color: string, pts: P[]) {
  c.fillStyle = color;
  c.fill(closed(pts));
}

/** Puntos muestreados de una curva abierta. */
export function sample(pts: P[], step = 5): [number, number][] {
  const out: [number, number][] = [];
  const g = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = g(i), b = g(i + 1);
    const p0 = a[2] ? a : g(i - 1), p3 = b[2] ? b : g(i + 2);
    const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * a[k] + (b[k] - p0[k]) * t + (2 * p0[k] - 5 * a[k] + 4 * b[k] - p3[k]) * t2 + (3 * a[k] - p0[k] - 3 * b[k] + p3[k]) * t3)) as [number, number]);
    }
  }
  const l = pts[pts.length - 1];
  out.push([l[0], l[1]]);
  return out;
}

export type Press = "ambos" | "entra" | "sale" | "firme";
/** Pincelada: línea que engorda y adelgaza como un pincel de verdad. */
export function stroke(c: Ctx, color: string, w: number, pts: P[], press: Press = "ambos", seed = 1) {
  const s = sample(pts, 4);
  const n = s.length;
  if (n < 2) return;
  const L: [number, number][] = [], R: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const t = i / (n - 1);
    let pr = 1;
    if (press === "ambos") pr = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.96 + 0.02))), 0.6);
    else if (press === "sale") pr = Math.pow(1 - t, 0.6) * 0.95 + 0.05;
    else if (press === "entra") pr = Math.pow(t, 0.6) * 0.95 + 0.05;
    else pr = 0.9 + 0.1 * Math.sin(t * 9 + seed);
    const wob = 1 + 0.1 * Math.sin(i * 0.7 + seed * 3.1) + 0.07 * Math.sin(i * 0.23 + seed);
    const h = (w * pr * wob) / 2;
    L.push([s[i][0] + nx * h, s[i][1] + ny * h]);
    R.push([s[i][0] - nx * h, s[i][1] - ny * h]);
  }
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(L[0][0], L[0][1]);
  for (const p of L) c.lineTo(p[0], p[1]);
  for (const p of R.reverse()) c.lineTo(p[0], p[1]);
  c.closePath();
  c.fill();
}

/** Pluma: grupo de trazos que van afinándose para pasar de la sombra a la luz. */
export function feather(c: Ctx, color: string, a: P[], len: [number, number], n: number, w: number, seed = 1) {
  const r = rng(seed);
  const s = sample(a, 2);
  for (let i = 0; i < n; i++) {
    const p = s[Math.floor((i / Math.max(1, n - 1)) * (s.length - 1))];
    const k = 0.55 + r() * 0.6;
    stroke(c, color, w, [p, [p[0] + len[0] * k * 0.5, p[1] + len[1] * k * 0.5 + 2], [p[0] + len[0] * k, p[1] + len[1] * k]], "sale", i + seed);
  }
}

export function clip(c: Ctx, path: Path2D, f: () => void) {
  c.save();
  c.clip(path);
  f();
  c.restore();
}

export function poly(c: Ctx, color: string, pts: [number, number][]) {
  c.fillStyle = color;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}

/** Línea recta a pulso. */
export function line(c: Ctx, color: string, w: number, x0: number, y0: number, x1: number, y1: number, seed = 1) {
  const d = Math.hypot(x1 - x0, y1 - y0);
  const j = Math.min(2.2, d * 0.004);
  const mx = (x0 + x1) / 2 + Math.sin(seed * 7.3) * j, my = (y0 + y1) / 2 + Math.cos(seed * 5.1) * j;
  stroke(c, color, w, [[x0, y0], [mx, my], [x1, y1]], "firme", seed);
}

export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w);
  cv.height = Math.ceil(h);
  return [cv, cv.getContext("2d")!];
}
