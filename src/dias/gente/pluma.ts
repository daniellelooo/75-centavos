// La pluma: formas cerradas con línea de grosor vivo (más gruesa por debajo y a la sombra), color plano y una sombra recortada.
export type P = [number, number] | [number, number, 1];
type Ctx = CanvasRenderingContext2D;
export const TINTA = "#2a1550";
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** Curva suave que pasa por los puntos; con un tercer valor en 1, ahí hay esquina. */
export function curva(A: P[], cerrada: boolean, n = 9): [number, number][] {
  const N = A.length, o: [number, number][] = [], g = (i: number) => A[cerrada ? (i + N) % N : Math.min(N - 1, Math.max(0, i))], fin = cerrada ? N : N - 1;
  for (let i = 0; i < fin; i++) {
    const b = g(i), c = g(i + 1), a = b[2] ? b : g(i - 1), d = c[2] ? c : g(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n; o.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)]); }
  }
  if (!cerrada) o.push([A[N - 1][0], A[N - 1][1]]);
  return o;
}
const onda = (s: number, k: number) => 0.5 + 0.28 * Math.sin(s * 0.021 + k) + 0.22 * Math.sin(s * 0.047 + k * 2.3);

export class Pluma {
  /** Grosor normal de la línea. */
  w = 13;
  tinta = TINTA;
  private k = 0;
  constructor(public c: Ctx) {}
  /** Vuelve a empezar: cada trazo sale igual en todos los fotogramas. */
  nueva() { this.k = 0; }
  via(L: [number, number][], cerrada = true) { const c = this.c; c.beginPath(); L.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); if (cerrada) c.closePath(); }
  private trazo(L: [number, number][], cerrada: boolean, w: number, col: string, punta: number) {
    const c = this.c, n = L.length, A: [number, number][] = [], B: [number, number][] = [], k = (this.k += 1.7); let s = 0, tot = 0;
    for (let i = 1; i < n; i++) tot += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
    for (let i = 0; i < n; i++) {
      const a = L[cerrada ? (i - 1 + n) % n : Math.max(0, i - 1)], b = L[cerrada ? (i + 1) % n : Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      if (i) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]);
      const t = tot ? s / tot : 0, peso = 0.72 + 0.34 * onda(s, k) + 0.3 * Math.abs(nx * 0.35 + ny * 0.94), ac = cerrada ? 1 : punta + (1 - punta) * Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 2.4), q = (w / 2) * peso * ac;
      A.push([L[i][0] + nx * q, L[i][1] + ny * q]); B.push([L[i][0] - nx * q, L[i][1] - ny * q]);
    }
    c.fillStyle = col;
    if (cerrada) { c.beginPath(); for (const Q of [A, B.slice().reverse()]) { Q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); } c.fill("evenodd"); }
    else { c.beginPath(); A.concat(B.reverse()).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); if (punta > 0.3) for (const p of [L[0], L[n - 1]]) { c.beginPath(); c.arc(p[0], p[1], (w / 2) * punta * 0.95, 0, 7); c.fill(); } }
  }
  /** Forma cerrada: color, lo que vaya dentro recortado (sombra, estampado) y línea. */
  forma(A: P[], color: string | null, o: { w?: number; dentro?: (c: Ctx) => void; abierta?: boolean; n?: number } = {}) {
    const L = curva(A, true, o.n), c = this.c; if (color) { c.fillStyle = color; this.via(L); c.fill(); }
    if (o.dentro) { c.save(); this.via(L); c.clip(); o.dentro(c); c.restore(); }
    if (o.w !== 0) this.trazo(L, true, o.w ?? this.w, this.tinta, 1);
  }
  linea(A: P[], w = this.w, color = this.tinta, punta = 0.25) { this.trazo(curva(A, false), false, w, color, punta); }
  /** Mancha sin línea. */
  mancha(A: P[], color: string) { const c = this.c; c.fillStyle = color; this.via(curva(A, true)); c.fill(); }
  ovalo(x: number, y: number, a: number, b: number, color: string | null, w = this.w, r = 0) { const A: P[] = []; for (let i = 0; i < 10; i++) { const t = (i / 10) * Math.PI * 2, u = Math.cos(t) * a, v = Math.sin(t) * b; A.push([x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]); } this.forma(A, color, { w }); }
  con(x: number, y: number, r: number, fn: () => void, sx = 1, sy = sx) { const c = this.c; c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); }
}
/** Sombra de dibujo animado: el mismo color, más morado. */
export function sombra(hex: string): string { const n = parseInt(hex.slice(1), 16), f = [0.74, 0.62, 0.86]; return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * f[i] + (i === 2 ? 14 : 4))).join()})`; }
