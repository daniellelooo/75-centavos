// Motor de tinta. Todo se dibuja en "planchas": un lienzo donde el rojo es la plancha negra, el verde la
// primera tinta de color y el azul la segunda. La prensa (press.ts) convierte eso en papel impreso.
export type Ctx = CanvasRenderingContext2D;
/** Punto [x, y] o [x, y, 1] si ahí la curva hace esquina. */
export type P = [number, number] | [number, number, number];
export type XY = [number, number];

/** Color de imprenta: cantidad de negro, primera tinta y segunda tinta (0 a 1). */
export const ink = (k: number, a = 0, b = 0, alpha = 1) =>
  `rgba(${Math.round(k * 255)},${Math.round(a * 255)},${Math.round(b * 255)},${alpha})`;
export const K = ink(1);
export const PAPER = ink(0);
/** Papel que la inundación de tinta no moja (marca que lee la prensa). */
export const DRY = "rgb(0,0,3)";
export const A = ink(0, 1);
export const B = ink(0, 0, 1);

/** Papel de cada tinta según el acto: cuál hace de color cálido (pelo de Nora, labios, taza) y cuál de piel. */
export type ThemeName = "uno" | "dos" | "tres" | "noche71" | "enero";
export const theme = { name: "uno" as ThemeName };
/** Actos con la tinta cálida clara (mostaza, coral): encima se escribe en negro. */
const pale = () => theme.name === "dos" || theme.name === "enero";
/** La tinta cálida del acto: teja en el primero, mostaza en el segundo, rojo en el tercero. */
export const hot = (v = 1, k = 0) => (theme.name === "uno" ? ink(k, 0.12 * v, v) : ink(k, v, 0));
/** La tinta fría (o la otra): mostaza en el primero, petróleo en el segundo, azul noche en el tercero. */
export const cold = (v = 1, k = 0) => (theme.name === "uno" ? ink(k, v, 0) : ink(k, 0, v));
/** Letra que se lee encima de cada tinta: sobre mostaza, negro; sobre las oscuras, papel. */
export const onHot = () => (pale() ? K : PAPER);
export const onCold = () => (theme.name === "uno" || theme.name === "enero" ? K : PAPER);
/** La tinta con más peso del acto, para letras sueltas sobre papel. */
export const strong = (v = 1, k = 0) => (theme.name === "dos" ? cold(v, k) : hot(v, k));
/** Trama de piel. */
export const skin = (v: number) => (theme.name === "uno" || theme.name === "dos" ? ink(0, v) : ink(0, v * 0.55, v * 0.12));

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

type Seg = [number, number, number, number, number, number, number, number];
/** Tramos de Bézier que pasan por los puntos (cerrados o no). */
function segs(pts: P[], loop: boolean): Seg[] {
  const n = pts.length, out: Seg[] = [], g = (i: number) => (loop ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (loop ? n : n - 1); i++) {
    const p1 = g(i), p2 = g(i + 1), p0 = g(i - 1), p3 = g(i + 2), t = 1 / 6;
    out.push([p1[0], p1[1],
      p1[0] + (p1[2] ? (p2[0] - p1[0]) * 0.33 : (p2[0] - p0[0]) * t), p1[1] + (p1[2] ? (p2[1] - p1[1]) * 0.33 : (p2[1] - p0[1]) * t),
      p2[0] - (p2[2] ? (p2[0] - p1[0]) * 0.33 : (p3[0] - p1[0]) * t), p2[1] - (p2[2] ? (p2[1] - p1[1]) * 0.33 : (p3[1] - p1[1]) * t),
      p2[0], p2[1]]);
  }
  return out;
}
/** Forma cerrada y suave que pasa por los puntos. */
export function closed(pts: P[]): Path2D {
  const p = new Path2D();
  p.moveTo(pts[0][0], pts[0][1]);
  for (const s of segs(pts, true)) p.bezierCurveTo(s[2], s[3], s[4], s[5], s[6], s[7]);
  p.closePath();
  return p;
}
function walk(ss: Seg[], step: number): XY[] {
  const out: XY[] = [];
  for (const s of ss) {
    const n = Math.max(2, Math.ceil((Math.hypot(s[2] - s[0], s[3] - s[1]) + Math.hypot(s[4] - s[2], s[5] - s[3]) + Math.hypot(s[6] - s[4], s[7] - s[5])) / step));
    for (let j = 0; j < n; j++) {
      const t = j / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      out.push([a * s[0] + b * s[2] + c * s[4] + d * s[6], a * s[1] + b * s[3] + c * s[5] + d * s[7]]);
    }
  }
  return out;
}
/** Puntos muestreados de una curva abierta. */
export function sample(pts: P[], step = 5): XY[] {
  const o = walk(segs(pts, false), step), l = pts[pts.length - 1];
  o.push([l[0], l[1]]);
  return o;
}

export const fill = (c: Ctx, color: string | CanvasGradient, pts: P[]) => { c.fillStyle = color; c.fill(closed(pts)); };

/** Cuánto engorda la línea fina. Una cabeza de busto dibujada en pequeño (las figuras de pie) pide trazo más gordo para leerse igual. */
export const pen = { k: 1 };
const nib = (w: number) => (w > 13 ? w : w * pen.k);
export type Press = "ambos" | "entra" | "sale" | "firme";
/** Pincelada: línea que engorda y adelgaza como un pincel de verdad. */
export function stroke(c: Ctx, color: string, w: number, pts: P[], press: Press = "ambos", seed = 1) {
  const s = sample(pts, 4), n = s.length; w = nib(w);
  if (n < 2) return;
  const R: XY[] = [];
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, t = i / (n - 1);
    let pr = 1;
    if (press === "ambos") pr = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.96 + 0.02))), 0.6);
    else if (press === "sale") pr = Math.pow(1 - t, 0.6) * 0.95 + 0.05;
    else if (press === "entra") pr = Math.pow(t, 0.6) * 0.95 + 0.05;
    else pr = 0.9 + 0.1 * Math.sin(t * 9 + seed);
    const h = (w * pr * (1 + 0.1 * Math.sin(i * 0.7 + seed * 3.1) + 0.07 * Math.sin(i * 0.23 + seed))) / 2;
    c.lineTo(s[i][0] + nx * h, s[i][1] + ny * h);
    R.push([s[i][0] - nx * h, s[i][1] - ny * h]);
  }
  for (let i = n - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath();
  c.fill();
}

/** Contorno entintado de una forma: engorda del lado de la sombra (abajo a la derecha) y adelgaza en la luz. */
export function outline(c: Ctx, pts: P[], w: number, color = K, seed = 1, light: XY = [-0.55, -0.83], thin = 0.42) {
  const s = walk(segs(pts, true), 4), n = s.length, O: XY[] = [], I: XY[] = []; w = nib(w);
  let area = 0;
  for (let i = 0; i < n; i++) { const p = s[i], q = s[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
  const sg = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i++) {
    const a = s[(i - 1 + n) % n], b = s[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (sg * (b[1] - a[1])) / d, ny = (-sg * (b[0] - a[0])) / d;
    const sh = Math.max(0, -(nx * light[0] + ny * light[1]));
    const h = w * (thin + (1 - thin) * Math.pow(sh, 0.8)) * (1 + 0.1 * Math.sin(i * 0.31 + seed * 2.3) + 0.05 * Math.sin(i * 0.9 + seed));
    O.push([s[i][0] + nx * h * 0.72, s[i][1] + ny * h * 0.72]);
    I.push([s[i][0] - nx * h * 0.28, s[i][1] - ny * h * 0.28]);
  }
  c.fillStyle = color;
  c.beginPath();
  O.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
  for (let i = n - 1; i >= 0; i--) (i === n - 1 ? c.moveTo(I[i][0], I[i][1]) : c.lineTo(I[i][0], I[i][1]));
  c.closePath();
  c.fill();
}
/** Forma con color y contorno de pincel, de una vez. */
export function shape(c: Ctx, color: string | CanvasGradient, pts: P[], w = 7, seed = 1) { fill(c, color, pts); outline(c, pts, w, K, seed); }

/** Pluma: grupo de trazos que van afinándose para pasar de la sombra a la luz. */
export function feather(c: Ctx, color: string, a: P[], len: XY, n: number, w: number, seed = 1) {
  const r = rng(seed), s = sample(a, 2);
  for (let i = 0; i < n; i++) {
    const p = s[Math.floor((i / Math.max(1, n - 1)) * (s.length - 1))], k = 0.55 + r() * 0.6;
    stroke(c, color, w, [p, [p[0] + len[0] * k * 0.5, p[1] + len[1] * k * 0.5 + 2], [p[0] + len[0] * k, p[1] + len[1] * k]], "sale", i + seed);
  }
}
/** Pincel seco: una banda de rayas finas que se abre, para brillos de pelo, metal o humo. */
export function dry(c: Ctx, color: string, w: number, pts: P[], n = 7, seed = 1) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const o = ((i + 0.5) / n - 0.5) * w, a = r() * 0.16, b = 1 - r() * 0.22, s = sample(pts, 6), cut = s.slice(Math.floor(a * s.length), Math.max(3, Math.ceil(b * s.length)));
    stroke(c, color, (w / n) * (0.55 + r() * 0.75), cut.map(([x, y], j) => { const p = cut[Math.min(cut.length - 1, j + 1)], q = cut[Math.max(0, j - 1)], d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [x - ((p[1] - q[1]) / d) * o, y + ((p[0] - q[0]) / d) * o] as P; }), "ambos", i + seed);
  }
}
/** Rayado a mano dentro de una forma. */
export function hatch(c: Ctx, color: string, pts: P[], ang: number, gap: number, w: number, seed = 1) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.hypot(Math.max(...xs) - cx, Math.max(...ys) - cy) + gap, r = rng(seed), dx = Math.cos(ang), dy = Math.sin(ang);
  clip(c, closed(pts), () => {
    for (let o = -R; o < R; o += gap * (0.8 + r() * 0.4)) stroke(c, color, w, [[cx - dy * o - dx * R, cy + dx * o - dy * R], [cx - dy * o + (r() - 0.5) * 4, cy + dx * o + (r() - 0.5) * 4], [cx - dy * o + dx * R, cy + dx * o + dy * R]], "firme", o);
  });
}

export function clip(c: Ctx, path: Path2D, f: () => void) { c.save(); c.clip(path); f(); c.restore(); }

export function poly(c: Ctx, color: string | CanvasGradient, pts: XY[]) {
  c.fillStyle = color;
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fill();
}
/** Línea recta a pulso. */
export function line(c: Ctx, color: string, w: number, x0: number, y0: number, x1: number, y1: number, seed = 1) {
  const d = Math.hypot(x1 - x0, y1 - y0), j = Math.min(2.2, d * 0.004);
  stroke(c, color, w, [[x0, y0], [(x0 + x1) / 2 + Math.sin(seed * 7.3) * j, (y0 + y1) / 2 + Math.cos(seed * 5.1) * j], [x1, y1]], "firme", seed);
}
/** Polígono recto con color y borde a pulso (muebles, cajas, papeles). */
export function slab(c: Ctx, color: string | CanvasGradient, pts: XY[], w = 5, seed = 1) {
  poly(c, color, pts);
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; line(c, K, w * (i % pts.length === 1 || i % pts.length === 2 ? 1.25 : 0.85), p[0], p[1], q[0], q[1], seed + i); });
}
/** Degradado de trama entre dos colores de imprenta. */
export function grade(c: Ctx, x0: number, y0: number, x1: number, y1: number, ...stops: [number, string][]) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
export function glow(c: Ctx, x: number, y: number, r: number, ...stops: [number, string][]) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
}
/** Círculo a pulso. */
export function blob(x: number, y: number, rx: number, ry = rx, n = 12, wob = 0.02, seed = 1): P[] {
  const o: P[] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, q = 1 + wob * Math.sin(i * 2.7 + seed); o.push([x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q]); }
  return o;
}
/** Rayos desde un punto: impacto, sorpresa, luz. */
export function rays(c: Ctx, color: string, x: number, y: number, r0: number, r1: number, n: number, seed = 1, w = 0.05) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const a = ((i + r() * 0.7) / n) * 6.283, s = r0 * (0.85 + r() * 0.5), q = w * (0.3 + r()); poly(c, color, [[x + Math.cos(a) * s, y + Math.sin(a) * s], [x + Math.cos(a - q) * r1, y + Math.sin(a - q) * r1], [x + Math.cos(a + q) * r1, y + Math.sin(a + q) * r1]]); }
}
/** Salpicadura de tinta. */
export function spatter(c: Ctx, color: string, x: number, y: number, r: number, n: number, seed = 1) {
  const q = rng(seed); c.fillStyle = color;
  for (let i = 0; i < n; i++) { const a = q() * 6.283, d = Math.pow(q(), 0.6) * r, z = (1 - d / r) * 5 * q() + 0.9; c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, z * (1 + q()), z, a, 0, 7); c.fill(); }
}

export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.ceil(w));
  cv.height = Math.max(1, Math.ceil(h));
  return [cv, cv.getContext("2d")!];
}
/** Píxeles de lámina por unidad de página. Lo pone el escenario al ajustarse a la ventana. */
export const unit = { z: 1.5 };
/** ¿Se leería una letra de este cuerpo aquí? Por debajo (14 píxeles en una ventana de 1280) se dibuja un garabato, como en los fondos de los tebeos. */
export const legible = (c: Ctx, size: number) => { const m = c.getTransform(); return (size * Math.hypot(m.a, m.b)) / unit.z >= 15.75; };
/** Letra de mentira: un trazo por palabra, del ancho que tendría. */
export const scrawl = (c: Ctx, t: string, x: number, y: number, size: number, col = K) => { c.save(); c.strokeStyle = col; c.lineWidth = size * 0.3; c.lineCap = "round"; let X = x; for (const w of t.split(" ")) { const W = w.length * size * 0.6; c.beginPath(); c.moveTo(X + size * 0.15, y - size * 0.28); for (let i = 1; i <= w.length; i++) c.lineTo(X + (W * i) / w.length - size * 0.15, y - size * (0.28 + (i % 2 ? 0.1 : -0.06))); c.stroke(); X += W + size * 0.6; } c.restore(); };
/** Lámina dibujada una vez, a z píxeles por unidad. */
export function once(w: number, h: number, z: number, f: (c: Ctx) => void): HTMLCanvasElement { const [cv, c] = canvas(w * z, h * z); c.scale(z, z); f(c); return cv; }
export const at = (c: Ctx, x: number, y: number, k: number, f: () => void, rot = 0, flip = false) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(flip ? -k : k, k); f(); c.restore(); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
