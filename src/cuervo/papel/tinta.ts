// Las tintas del libro: una paleta de invierno de pocos colores y cuatro tramas de litografía (lápiz graso, puntos,
// rayas y pincel seco). Las maderas salen de sobreimprimir rojo y azul: por eso tiran a ciruela y no a marrón.
import { hoja, type Ctx } from "./tijera";

export const T = {
  noche: "#0f1930", tinta: "#1a2c52", azul: "#2f5a86", cielo: "#6f9fc2", hielo: "#b7d2e4", escarcha: "#dbe8f1", nieve: "#f6f9fc",
  gris: "#8795a8", pizarra: "#4a5b76", rojo: "#c62e2b", vino: "#7a1f2b", pino: "#1b4a40", musgo: "#4b7c65", salvia: "#9dbfab",
  mostaza: "#dca22b", ocre: "#a9721d", ciruela: "#4a2a38", madera: "#744548", tabla: "#a06f66", piel: "#f4cdb6", rubor: "#e2907f", caoba: "#6b2b24", jengibre: "#c0602c", oliva: "#6d6f4b",
};

export const azar = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export type Trama = "lapiz" | "puntos" | "rayas" | "seco";
const B = 160, baldosas = new Map<string, HTMLCanvasElement>();
function baldosa(tipo: Trama, color: string): HTMLCanvasElement {
  const id = tipo + color, ya = baldosas.get(id); if (ya) return ya;
  const e = 2, t = hoja(B * e, B * e), c = t.getContext("2d")!, r = azar(tipo.length * 991 + 7); c.scale(e, e); c.strokeStyle = c.fillStyle = color; c.lineCap = "round";
  const nueve = (f: (x: number, y: number) => void, x: number, y: number) => { for (const dx of [0, -B, B]) for (const dy of [0, -B, B]) if (x + dx > -40 && x + dx < B + 40 && y + dy > -40 && y + dy < B + 40) f(x + dx, y + dy); };
  if (tipo === "lapiz") for (let i = 0; i < 900; i++) { const L = 5 + r() * 16, an = -0.95 + (r() - 0.5) * 0.34, a = 0.1 + r() * 0.34, w = 0.5 + r() * 1.1; nueve((x, y) => { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); c.stroke(); }, r() * B, r() * B); }
  if (tipo === "puntos") for (let i = 0; i < 1500; i++) { const a = 0.25 + r() * 0.6, w = 0.35 + r() * 0.75; nueve((x, y) => { c.globalAlpha = a; c.beginPath(); c.arc(x, y, w, 0, 7); c.fill(); }, r() * B, r() * B); }
  if (tipo === "rayas") for (let y = 1; y < B; y += 4) { for (let x = 0; x < B; x += 8) { c.globalAlpha = 0.55 + r() * 0.4; c.lineWidth = 0.7 + r() * 0.9; c.beginPath(); c.moveTo(x, y + r() * 0.5); c.lineTo(x + 8, y + r() * 0.5); c.stroke(); } }
  if (tipo === "seco") for (let i = 0; i < 420; i++) { const L = 24 + r() * 60, a = 0.08 + r() * 0.3, w = 0.4 + r() * 1.5; nueve((x, y) => { c.globalAlpha = a; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + L, y + (r() - 0.5) * 2); c.stroke(); }, r() * B, r() * B); }
  baldosas.set(id, t); return t;
}
export function patron(c: Ctx, tipo: Trama, color: string, giro = 0, esc = 1): CanvasPattern { const p = c.createPattern(baldosa(tipo, color), "repeat")!; p.setTransform(new DOMMatrix().rotate(giro).scale(0.5 * esc)); return p; }

export const camino = (d: string) => new Path2D(d);
/** Tinta plana. */
export const plano = (c: Ctx, d: string | Path2D, color: string) => { c.fillStyle = color; c.fill(typeof d === "string" ? camino(d) : d); };
/** Trama sobre una zona, sin salirse de la forma. `zona` limita dónde cae la sombra. */
export function sombra(c: Ctx, d: string | Path2D, tipo: Trama, color: string, alfa = 1, zona?: string | Path2D, giro = 0, esc = 1): void {
  c.save(); c.clip(typeof d === "string" ? camino(d) : d); if (zona) c.clip(typeof zona === "string" ? camino(zona) : zona); c.globalAlpha = alfa; c.fillStyle = patron(c, tipo, color, giro, esc); c.fillRect(-3000, -3000, 6000, 6000); c.restore();
}
export const raya = (c: Ctx, d: string | Path2D, color: string, w = 1.6) => { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.stroke(typeof d === "string" ? camino(d) : d); };
/** Un trazo con pulso: se engorda y adelgaza, para que no parezca de regla. */
export function pulso(c: Ctx, pts: number[], color: string, w = 1.6, r = azar(pts.length * 13 + 5)): void {
  c.strokeStyle = color; c.lineCap = "round"; for (let i = 0; i + 3 < pts.length; i += 2) { const n = Math.max(1, Math.round(Math.hypot(pts[i + 2]! - pts[i]!, pts[i + 3]! - pts[i + 1]!) / 7)); for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, m = (t: number, o: number) => pts[i + o]! + (pts[i + 2 + o]! - pts[i + o]!) * t; c.lineWidth = w * (0.72 + r() * 0.5); c.beginPath(); c.moveTo(m(a, 0), m(a, 1)); c.lineTo(m(b, 0), m(b, 1)); c.stroke(); } }
}
export const disco = (c: Ctx, x: number, y: number, r: number, color: string, ry = r, giro = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, r, ry, giro, 0, 7); c.fill(); };
export const caja = (c: Ctx, x: number, y: number, w: number, h: number, color: string, r = 0) => { c.fillStyle = color; c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
export const hueco = (c: Ctx, f: () => void) => { c.save(); c.globalCompositeOperation = "destination-out"; f(); c.restore(); };
export function texto(c: Ctx, t: string, x: number, y: number, px: number, color: string, o: { f?: string; al?: CanvasTextAlign; peso?: number; esp?: number; giro?: number } = {}): void {
  c.save(); c.translate(x, y); if (o.giro) c.rotate(o.giro); c.font = `${o.peso ?? 700} ${px}px ${o.f ?? "Cabin"}`; c.textAlign = o.al ?? "center"; c.textBaseline = "alphabetic"; if (o.esp) c.letterSpacing = `${o.esp}px`; c.fillStyle = color; c.fillText(t, 0, 0); c.restore();
}
