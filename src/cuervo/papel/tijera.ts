// La tijera. Cada pieza del libro se dibuja en un canvas cualquiera; aquí se le pone el canto blanco, se busca el
// contorno, se recorta con unas facetas mínimas (las de una tijera, no las de un láser) y se le da grueso de cartulina.
import * as THREE from "three";

export type Ctx = CanvasRenderingContext2D;
export type Caja = readonly [x0: number, y0: number, x1: number, y1: number];
/** Unidades de dibujo por unidad de mundo. En los dibujos, y crece hacia abajo y el suelo está en y = 0. */
export const U = 100;

export interface Recorte { tex: THREE.CanvasTexture; geo: THREE.BufferGeometry; lienzo: HTMLCanvasElement; caja: Caja; k: number }
export interface Corte {
  /** Píxeles por unidad de dibujo. */ k?: number;
  /** Ancho del canto blanco, en unidades de dibujo. */ margen?: number;
  /** Grueso de la cartulina, en unidades de mundo. */ grosor?: number;
  /** Cuánto se permite desviar la tijera. */ tol?: number;
  /** La pieza se pega por abajo (y = 0): ahí el corte es recto. */ pie?: boolean;
  /** Se queda solo con una mitad, para las piezas con doblez en x = 0. */ mitad?: "izq" | "der";
  /** Color del papel que asoma en el canto. */ papel?: string;
}

export const hoja = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

/** Marching squares con interpolación. Devuelve lazos cerrados: área positiva por fuera, negativa en los huecos. */
function contornos(a: Uint8ClampedArray, w: number, h: number): number[][] {
  const v = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : a[(y * w + x) * 4 + 3]!);
  const W = w + 2, sig = new Map<number, number>();
  const H = (x: number, y: number) => 2 * ((y + 1) * W + x + 1), V = (x: number, y: number) => H(x, y) + 1;
  for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) {
    const n = (v(x, y) > 127 ? 8 : 0) | (v(x + 1, y) > 127 ? 4 : 0) | (v(x + 1, y + 1) > 127 ? 2 : 0) | (v(x, y + 1) > 127 ? 1 : 0);
    if (n === 0 || n === 15) continue;
    const t = H(x, y), r = V(x + 1, y), b = H(x, y + 1), l = V(x, y);
    switch (n) {
      case 1: sig.set(l, b); break; case 2: sig.set(b, r); break; case 3: sig.set(l, r); break; case 4: sig.set(r, t); break;
      case 5: sig.set(l, b); sig.set(r, t); break; case 6: sig.set(b, t); break; case 7: sig.set(l, t); break; case 8: sig.set(t, l); break;
      case 9: sig.set(t, b); break; case 10: sig.set(t, l); sig.set(b, r); break; case 11: sig.set(t, r); break; case 12: sig.set(r, l); break;
      case 13: sig.set(r, b); break; case 14: sig.set(b, l); break;
    }
  }
  const punto = (e: number): [number, number] => {
    const q = e >> 1, x = (q % W) - 1, y = Math.floor(q / W) - 1, p = v(x, y), s = e & 1 ? v(x, y + 1) : v(x + 1, y), f = (127.5 - p) / (s - p || 1);
    return e & 1 ? [x + 0.5, y + 0.5 + f] : [x + 0.5 + f, y + 0.5];
  };
  const out: number[][] = [];
  while (sig.size) {
    const [ini] = sig.keys(); const lazo: number[] = []; let e = ini!;
    for (;;) { const s = sig.get(e); if (s === undefined) break; sig.delete(e); const [x, y] = punto(e); lazo.push(x, y); e = s; if (e === ini) break; }
    if (lazo.length >= 6) out.push(lazo);
  }
  return out;
}

/** Douglas-Peucker sobre un lazo cerrado. */
function facetas(l: number[], tol: number): number[] {
  const n = l.length / 2; if (n < 8) return l;
  let lejos = 0, max = -1;
  for (let i = 1; i < n; i++) { const d = (l[i * 2]! - l[0]!) ** 2 + (l[i * 2 + 1]! - l[1]!) ** 2; if (d > max) { max = d; lejos = i; } }
  const vale = new Uint8Array(n + 1); vale[0] = vale[lejos] = vale[n] = 1;
  const X = (i: number) => l[(i % n) * 2]!, Y = (i: number) => l[(i % n) * 2 + 1]!, pila: [number, number][] = [[0, lejos], [lejos, n]];
  while (pila.length) {
    const [a, b] = pila.pop()!; if (b - a < 2) continue;
    const ax = X(a), ay = Y(a), dx = X(b) - ax, dy = Y(b) - ay, L = Math.hypot(dx, dy) || 1e-6; let m = -1, k = a;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((X(i) - ax) * dy - (Y(i) - ay) * dx) / L; if (d > m) { m = d; k = i; } }
    if (m > tol) { vale[k] = 1; pila.push([a, k], [k, b]); }
  }
  const o: number[] = []; for (let i = 0; i < n; i++) if (vale[i]) o.push(l[i * 2]!, l[i * 2 + 1]!);
  return o;
}
const area = (l: number[]) => { let s = 0; for (let i = 0, n = l.length; i < n; i += 2) s += l[i]! * l[(i + 3) % n]! - l[(i + 2) % n]! * l[i + 1]!; return s / 2; };
const dentro = (x: number, y: number, l: number[]) => { let d = false; for (let i = 0, n = l.length, j = n - 2; i < n; j = i, i += 2) { const yi = l[i + 1]!, yj = l[j + 1]!; if (yi > y !== yj > y && x < ((l[j]! - l[i]!) * (y - yi)) / (yj - yi) + l[i]!) d = !d; } return d; };

/** Lazos en coordenadas de mundo (y hacia arriba) a cartulina con frente, dorso y cantos. uv por función. */
export function cartulina(lazos: number[][], grosor: number, uv: (x: number, y: number) => [number, number]): THREE.BufferGeometry {
  const fuera = lazos.filter((l) => area(l) > 0), dentros = lazos.filter((l) => area(l) < 0);
  const P: number[] = [], N: number[] = [], T: number[] = [], I: number[] = [], g = grosor / 2;
  const pon = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => { P.push(x, y, z); N.push(nx, ny, nz); T.push(...uv(x, y)); return P.length / 3 - 1; };
  const vec = (l: number[]) => { const o: THREE.Vector2[] = []; for (let i = 0; i < l.length; i += 2) o.push(new THREE.Vector2(l[i]!, l[i + 1]!)); return o; };
  for (const f of fuera) {
    const h = dentros.filter((d) => dentro(d[0]!, d[1]!, f) && !fuera.some((o) => o !== f && area(o) < area(f) && dentro(d[0]!, d[1]!, o) && dentro(o[0]!, o[1]!, f)));
    const tri = THREE.ShapeUtils.triangulateShape(vec(f), h.map(vec)), todos = [f, ...h].flat(), m = todos.length / 2;
    const a = P.length / 3; for (let i = 0; i < m; i++) pon(todos[i * 2]!, todos[i * 2 + 1]!, g, 0, 0, 1);
    const b = P.length / 3; for (let i = 0; i < m; i++) pon(todos[i * 2]!, todos[i * 2 + 1]!, -g, 0, 0, -1);
    for (const [p, q, r] of tri as [number, number, number][]) {
      const s = (todos[q * 2]! - todos[p * 2]!) * (todos[r * 2 + 1]! - todos[p * 2 + 1]!) - (todos[r * 2]! - todos[p * 2]!) * (todos[q * 2 + 1]! - todos[p * 2 + 1]!) > 0;
      I.push(a + p, a + (s ? q : r), a + (s ? r : q), b + p, b + (s ? r : q), b + (s ? q : r));
    }
    for (const l of [f, ...h]) for (let i = 0, n = l.length; i < n; i += 2) {
      const x0 = l[i]!, y0 = l[i + 1]!, x1 = l[(i + 2) % n]!, y1 = l[(i + 3) % n]!, L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / L, ny = -(x1 - x0) / L;
      const p = pon(x0, y0, g, nx, ny, 0), q = pon(x1, y1, g, nx, ny, 0), r = pon(x1, y1, -g, nx, ny, 0), s = pon(x0, y0, -g, nx, ny, 0);
      I.push(p, s, q, q, s, r);
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); o.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); o.setAttribute("uv", new THREE.Float32BufferAttribute(T, 2)); o.setIndex(I);
  return o;
}

/** El contorno de un canvas ya pintado, en coordenadas de dibujo. */
export function perfila(b: HTMLCanvasElement, x0: number, y0: number, k: number, mk: number, tol: number): number[][] {
  const e = mk / k, m = hoja(b.width * e, b.height * e), mc = m.getContext("2d", { willReadFrequently: true })!;
  mc.imageSmoothingQuality = "high"; mc.drawImage(b, 0, 0, b.width * e, b.height * e);
  return contornos(mc.getImageData(0, 0, m.width, m.height).data, m.width, m.height).map((l) => facetas(l, tol * mk)).filter((l) => l.length >= 6 && Math.abs(area(l)) > 2)
    .map((l) => l.map((v, i) => v / mk + (i & 1 ? y0 : x0)));
}

/** Puntos de cada dibujo respecto a los del juego: en la portada del sitio el libro se ve más chico. */
export const DENSO = { k: 1 };
export function recorta(caja: Caja, pinta: (c: Ctx) => void, o: Corte = {}): Recorte {
  const k = (o.k ?? 2) * DENSO.k, m = o.margen ?? 2, pad = m + 2, x0 = caja[0] - pad, y0 = caja[1] - pad, w = caja[2] + pad - x0, h = caja[3] + pad - y0;
  const a = hoja(w * k, h * k), c = a.getContext("2d")!; c.scale(k, k); c.translate(-x0, -y0); c.lineCap = c.lineJoin = "round";
  pinta(c);
  const b = hoja(w * k, h * k), d = b.getContext("2d")!;
  if (m > 0) { const n = m * k > 5 ? 28 : 18; for (let i = 0; i < n; i++) d.drawImage(a, Math.cos((i / n) * 6.2832) * m * k, Math.sin((i / n) * 6.2832) * m * k); d.globalCompositeOperation = "source-in"; d.fillStyle = o.papel ?? "#f7fafc"; d.fillRect(0, 0, b.width, b.height); d.globalCompositeOperation = "source-over"; }
  d.drawImage(a, 0, 0); a.width = a.height = 0;
  if (o.pie) d.clearRect(0, -y0 * k, b.width, b.height);
  if (o.mitad === "izq") d.clearRect(-x0 * k, 0, b.width, b.height); if (o.mitad === "der") d.clearRect(0, 0, -x0 * k, b.height);
  const lazos = perfila(b, x0, y0, k, Math.min(k, Math.max(0.55, Math.min(3, 420 / Math.max(w, h)))), o.tol ?? 0.3);
  d.globalCompositeOperation = "destination-over"; d.fillStyle = o.papel ?? "#f7fafc"; d.fillRect(0, 0, b.width, b.height);
  // De la y del dibujo a la del mundo: se invierte el sentido y con él el orden de cada lazo.
  const mundo = lazos.map((l) => { const s: number[] = []; for (let i = l.length - 2; i >= 0; i -= 2) s.push(l[i]! / U, -l[i + 1]! / U); return s; });
  const geo = cartulina(mundo, o.grosor ?? 0.022, (x, y) => [(x * U - x0) / w, 1 - (-y * U - y0) / h]);
  return { tex: textura(b), geo, lienzo: b, caja: [x0, y0, x0 + w, y0 + h], k };
}

export function textura(b: HTMLCanvasElement): THREE.CanvasTexture { const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
