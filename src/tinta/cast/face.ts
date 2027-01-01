// Las piezas de una cara: redonda, tres cuartos hacia la derecha, centrada en (0, 0) y de unos 150 de radio.
// Cada personaje elige medidas y pone su pelo; los gestos son comunes.
import { clip, closed, cold, fill, hot, ink, K, mix, outline, PAPER, skin, stroke, type Ctx, type P, type XY } from "../ink";

export type Mood = "normal" | "sonrie" | "risa" | "duda" | "sorpresa" | "decidida" | "triste" | "enfado" | "miedo" | "habla" | "cansada";
export type Light = "plena" | "lado" | "dura" | "abajo";
export interface Pose {
  mood?: Mood;
  /** Inclinación de la cabeza, en radianes. */
  tilt?: number;
  /** Giro fino: -1 más de perfil, 1 más de frente. */
  turn?: number;
  look?: XY;
  blink?: boolean;
  light?: Light;
  /** Desplazamiento de la cabeza sobre los hombros. */
  dx?: number; dy?: number;
  /** Detalle propio de cada personaje (corbata torcida, credencial del revés, sin caramelo...). */
  alt?: string;
}

/** Lo que hace cada gesto: cejas (dentro, medio, fuera), párpado, mejilla que sube y boca. */
interface Gesture { in: number; mid: number; out: number; open: number; low: number; mouth: string; skew?: number }
const G: Record<Mood, Gesture> = {
  normal: { in: 0, mid: -2, out: 0, open: 0.86, low: 0, mouth: "linea" },
  sonrie: { in: -2, mid: -7, out: 0, open: 0.74, low: 0.22, mouth: "sonrisa" },
  risa: { in: -4, mid: -14, out: -2, open: 0.3, low: 0.4, mouth: "risa" },
  duda: { in: -2, mid: -6, out: 2, open: 0.8, low: 0.06, mouth: "duda", skew: 13 },
  sorpresa: { in: -15, mid: -23, out: -13, open: 1.18, low: -0.06, mouth: "o" },
  decidida: { in: 11, mid: 1, out: -5, open: 0.72, low: 0.1, mouth: "firme" },
  triste: { in: -14, mid: -5, out: 7, open: 0.66, low: 0, mouth: "abajo" },
  enfado: { in: 15, mid: 2, out: -9, open: 0.7, low: 0.16, mouth: "dientes" },
  miedo: { in: -16, mid: -13, out: 1, open: 1.12, low: 0, mouth: "onda" },
  habla: { in: -3, mid: -8, out: -1, open: 0.88, low: 0, mouth: "abierta" },
  cansada: { in: -5, mid: -3, out: 5, open: 0.42, low: 0.04, mouth: "linea" },
};
export const gesture = (m: Mood = "normal") => G[m];

export interface FaceSpec {
  /** Contorno de la cara. */
  shape: P[];
  /** Ojo cercano y lejano: x, y, media anchura, media altura. */
  near: [number, number, number, number]; far: [number, number, number, number];
  lashes?: number; iris?: number; crease?: boolean; bags?: boolean; lidded?: number;
  brow: { near: [XY, XY, XY]; far: [XY, XY, XY]; w: number; color?: string; rough?: boolean };
  nose: (c: Ctx) => void;
  mouth: [number, number, number]; lips?: number;
  skinTone?: number;
}

function eye(c: Ctx, x: number, y: number, w: number, h: number, side: 1 | -1, o: Pose, s: FaceSpec) {
  const g = gesture(o.mood), lid = s.lidded ?? 1, open = o.blink ? 0.04 : g.open * lid, H = h * Math.max(0.05, open), low = h * (0.82 - g.low * 1.3) * (o.blink ? 0.3 : 1);
  const up: P[] = [[x - w * side, y + h * 0.2, 1], [x - w * 0.52 * side, y - H * 0.78], [x + w * 0.12 * side, y - H], [x + w * 0.74 * side, y - H * 0.62], [x + w * side, y + h * 0.02, 1]];
  const sh: P[] = [...up, [x + w * 0.55 * side, y + low * 0.72], [x - w * 0.25 * side, y + low]];
  if (!o.blink) {
    fill(c, PAPER, sh);
    clip(c, closed(sh), () => {
      const r = h * (s.iris ?? 0.74), lx = x + (o.look?.[0] ?? 0.1) * w * 0.42, ly = y - h * 0.17 + (o.look?.[1] ?? 0) * h * 0.34;
      c.fillStyle = K; c.beginPath(); c.ellipse(lx, ly, r * 0.94, r * 1.04, 0, 0, 7); c.fill();
      c.fillStyle = cold(1); c.beginPath(); c.ellipse(lx, ly + r * 0.5, r * 0.5, r * 0.3, 0, 0, 7); c.fill();
      c.fillStyle = PAPER; c.beginPath(); c.ellipse(lx - r * 0.3, ly - r * 0.36, r * 0.27, r * 0.3, 0, 0, 7); c.fill();
    });
  }
  // párpado de arriba: una media luna gorda que termina en pestaña
  const t = h * 0.3 + 3, lash = s.lashes ?? 0;
  const top: P[] = [[x - w * 1.05 * side, y + h * 0.26, 1], [x - w * 0.55 * side, y - H * 0.8 - t * 0.55], [x + w * 0.12 * side, y - H - t], [x + w * 0.8 * side, y - H * 0.66 - t * 0.7], [x + w * (1.06 + lash * 0.3) * side, y - h * (0.02 + lash * 0.3), 1], [x + w * 0.99 * side, y + h * 0.1, 1], [x + w * 0.72 * side, y - H * 0.56], [x + w * 0.1 * side, y - H * 0.92], [x - w * 0.5 * side, y - H * 0.68]];
  fill(c, K, top);
  if (o.blink && lash) stroke(c, K, 4, [[x + w * 0.5 * side, y + 2], [x + w * 0.8 * side, y + h * 0.3]], "sale");
  if (!o.blink) stroke(c, K, 3, [[x - w * 0.5 * side, y + low * 0.92 + 1], [x + w * 0.1 * side, y + low * 1.04 + 1.5], [x + w * 0.72 * side, y + low * 0.6 + 1]], "ambos");
  if (s.crease !== false && open < 1.1) stroke(c, K, 3, [[x - w * 0.6 * side, y - H - t - 5], [x + w * 0.1 * side, y - H - t - 10], [x + w * 0.85 * side, y - H * 0.7 - t - 4]], "ambos");
  if (s.bags || g.low > 0.3) stroke(c, K, 3, [[x - w * 0.55 * side, y + h * 1.12], [x + w * 0.1 * side, y + h * 1.34], [x + w * 0.7 * side, y + h * 1.06]], "ambos", 3);
}

function brow(c: Ctx, p: [XY, XY, XY], w: number, o: Pose, s: FaceSpec, near: boolean) {
  const g = gesture(o.mood), sk = near ? (g.skew ?? 0) * -1 : (g.skew ?? 0) * 0.3, [a, m, b] = p, col = s.brow.color ?? K;
  const [inn, out] = near ? [b, a] : [a, b], pts: P[] = [[out[0], out[1] + g.out + sk * 0.5], [m[0], m[1] + g.mid + sk], [inn[0], inn[1] + g.in + sk * 0.5]];
  if (s.brow.rough) {
    // ceja poblada: una sola mancha con el borde de arriba a mechones
    const d = near ? -1 : 1, q = (t: number): XY => (t < 0.5 ? [mix(pts[0][0], pts[1][0], t * 2), mix(pts[0][1], pts[1][1], t * 2)] : [mix(pts[1][0], pts[2][0], t * 2 - 1), mix(pts[1][1], pts[2][1], t * 2 - 1)]), e: P[] = [];
    for (let i = 0; i <= 5; i++) { const [x, y] = q(i / 5); e.push([x + 3 * d, y - w * (0.3 + 0.12 * (i % 2)), 1]); if (i < 5) { const [u, v] = q((i + 0.62) / 5); e.push([u + 7 * d, v - w * (0.72 + 0.16 * Math.sin(i * 2)), 1]); } }
    for (let i = 5; i >= 0; i--) { const [x, y] = q(i / 5); e.push([x, y + w * 0.34]); }
    fill(c, col, e); outline(c, e, 5, K, 2); return;
  }
  stroke(c, col, w, pts, near ? "entra" : "sale", 2);
}

/** La boca. d: media anchura del lado cercano; el lejano es más corto. */
function mouth(c: Ctx, x: number, y: number, d: number, o: Pose, lips: number) {
  const f = d * 0.72, kind = gesture(o.mood).mouth, lip = hot(1), T = 5.5;
  const both = (mid: P[], up: number, dn: number) => {
    // labios con color: el de arriba en eme, el de abajo lleno
    if (!lips) return;
    const a = mid[0], z = mid[mid.length - 1], m = mid[Math.floor(mid.length / 2)];
    fill(c, lip, [[a[0], a[1], 1], [mix(a[0], m[0], 0.55), m[1] - up * 0.9], [m[0], m[1] - up * 0.55], [mix(m[0], z[0], 0.5), m[1] - up * 0.85], [z[0], z[1], 1], [mix(m[0], z[0], 0.5), m[1] + dn * 0.9], [m[0], m[1] + dn], [mix(a[0], m[0], 0.5), m[1] + dn * 0.85]]);
  };
  const L = lips * d * 0.28;
  if (kind === "linea" || kind === "firme") {
    const s = kind === "firme" ? 3 : -2, pts: P[] = [[x - d, y + 1], [x - d * 0.35, y - s * 0.4], [x + f * 0.1, y + 2], [x + f, y - 1 + (kind === "firme" ? 2 : -3)]];
    both(pts, L, L * 1.25); stroke(c, K, T, pts, "ambos"); stroke(c, K, 4, [[x - d - 3, y - 4], [x - d, y + 2], [x - d + 3, y + 5]], "ambos");
    if (!lips) stroke(c, K, 3.4, [[x - d * 0.4, y + 15], [x, y + 18], [x + f * 0.45, y + 15]], "ambos");
  } else if (kind === "sonrisa") {
    const pts: P[] = [[x - d * 1.12, y - 9], [x - d * 0.5, y + 3], [x + f * 0.1, y + 5], [x + f * 0.7, y], [x + f * 1.1, y - 10]];
    both(pts, L * 0.8, L * 1.3); stroke(c, K, T + 0.5, pts, "ambos"); stroke(c, K, 4.5, [[x - d * 1.2, y - 18], [x - d * 1.2, y - 8], [x - d * 1.02, y - 2]], "ambos"); stroke(c, K, 3.5, [[x + f * 1.14, y - 17], [x + f * 1.2, y - 9], [x + f * 1.06, y - 4]], "ambos");
    if (!lips) stroke(c, K, 3.4, [[x - d * 0.3, y + 19], [x, y + 21], [x + f * 0.4, y + 18]], "ambos");
  } else if (kind === "risa" || kind === "abierta" || kind === "dientes" || kind === "onda") {
    const w = kind === "risa" ? 1.12 : kind === "abierta" ? 0.78 : 0.95, h = kind === "risa" ? 30 : kind === "abierta" ? 21 : 17, r = kind === "risa" ? -12 : kind === "dientes" ? 4 : -2;
    const sh: P[] = kind === "onda" ? [[x - d * w, y, 1], [x - d * 0.4, y - 8], [x, y - 4], [x + f * 0.5, y - 9], [x + f * w, y + 1, 1], [x + f * 0.5, y + h * 0.7], [x, y + h * 0.5], [x - d * 0.5, y + h * 0.8]]
      : [[x - d * w, y + r, 1], [x - d * 0.4, y - 3], [x + f * 0.2, y - 4], [x + f * w, y + r - 1, 1], [x + f * 0.68, y + h * 0.66], [x, y + h], [x - d * 0.66, y + h * 0.7]];
    if (lips) { c.save(); c.translate(x, y + h * 0.35); c.scale(1.17, 1.3); c.translate(-x, -y - h * 0.35); fill(c, lip, sh); c.restore(); }
    fill(c, K, sh);
    clip(c, closed(sh), () => {
      const tb = kind === "dientes" || kind === "onda" ? h * 0.95 : h * 0.36;
      fill(c, PAPER, [[x - d * w * 1.1, y + r - 8, 1], [x + f * w * 1.1, y + r - 8, 1], [x + f * w, y + tb * 0.5 + r * 0.3], [x, y + tb], [x - d * w, y + tb * 0.5 + r * 0.3]]);
      if (kind === "dientes" || kind === "onda") { stroke(c, K, 3.4, [[x - d, y + 5], [x, y + 6], [x + f, y + 4]], "firme"); for (let i = -1; i < 2; i++) stroke(c, K, 2.6, [[x + i * d * 0.46, y - 4], [x + i * d * 0.46 + 1, y + h]], "ambos", i); }
      else fill(c, hot(1), [[x - d * 0.5, y + h * 0.9], [x - d * 0.1, y + h * 0.58], [x + f * 0.5, y + h * 0.8], [x + f * 0.2, y + h * 1.3]]);
    });
    outline(c, sh, 4.5); if (kind === "risa") { stroke(c, K, 4.5, [[x - d * 1.3, y - 20], [x - d * 1.27, y - 8], [x - d * 1.12, y - 1]], "ambos"); stroke(c, K, 3.5, [[x + f * 1.25, y - 20], [x + f * 1.28, y - 11], [x + f * 1.14, y - 4]], "ambos"); }
  } else if (kind === "o") {
    const sh: P[] = [[x - d * 0.34, y + 5], [x - d * 0.1, y - 9], [x + f * 0.24, y - 8], [x + f * 0.42, y + 6], [x + f * 0.2, y + 21], [x - d * 0.14, y + 21]];
    if (lips) { c.save(); c.translate(x, y + 6); c.scale(1.5, 1.34); c.translate(-x, -y - 6); fill(c, lip, sh); c.restore(); }
    fill(c, K, sh); clip(c, closed(sh), () => fill(c, hot(1), [[x - d * 0.3, y + 18], [x, y + 12], [x + f * 0.3, y + 17], [x, y + 26]]));
  } else if (kind === "duda") {
    const pts: P[] = [[x - d * 0.9, y + 6], [x - d * 0.4, y - 1], [x, y + 2], [x + f * 0.5, y - 4], [x + f * 0.98, y - 9]];
    both(pts, L * 0.9, L * 1.1); stroke(c, K, T, pts, "ambos"); stroke(c, K, 3.6, [[x + f * 1.05, y - 15], [x + f * 1.12, y - 8], [x + f, y - 3]], "ambos");
  } else {
    const pts: P[] = [[x - d, y + 9], [x - d * 0.4, y], [x + f * 0.1, y - 2], [x + f * 0.9, y + 8]];
    both(pts, L * 0.9, L * 1.1); stroke(c, K, T, pts, "ambos"); stroke(c, K, 3.6, [[x - d * 1.08, y + 5], [x - d * 1.02, y + 12], [x - d * 0.9, y + 15]], "ambos");
  }
}

/** Cara completa sin pelo. El pelo va antes (detrás) y después (delante). `shade` añade la sombra propia. */
export function face(c: Ctx, s: FaceSpec, o: Pose, shade?: (c: Ctx) => void) {
  const light = o.light ?? "lado", t = (o.turn ?? 0) * 9;
  fill(c, s.skinTone ? skin(s.skinTone) : PAPER, s.shape);
  clip(c, closed(s.shape), () => {
    const sk = s.skinTone ?? 0;
    // papada y mejilla en trama
    fill(c, skin(sk + 0.2), [[-150, 60, 1], [-96, 70], [-70, 104], [-20, 128], [40, 134], [90, 112], [130, 70, 1], [140, 180, 1], [-150, 180, 1]]);
    if (light === "abajo") {
      fill(c, skin(sk + 0.35), [[-150, -160, 1], [150, -160, 1], [140, -60], [60, -30], [-40, -34], [-150, -10, 1]]);
      fill(c, K, [[-160, -170, 1], [160, -170, 1], [140, -96], [70, -66], [-30, -72], [-110, -20], [-122, 60], [-108, 110, 1], [-170, 120, 1]]);
    }
  });
  shade?.(c);
  c.save(); c.translate(t, 0);
  const [nx, ny, nw, nh] = s.near, [fx, fy, fw, fh] = s.far;
  eye(c, nx, ny, nw, nh, -1, o, s); eye(c, fx, fy, fw, fh, 1, o, s);
  brow(c, s.brow.near, s.brow.w, o, s, true); brow(c, s.brow.far, s.brow.w * 0.86, o, s, false);
  c.save(); c.translate(t * 0.5, 0); s.nose(c); c.restore();
  const [mx, my, md] = s.mouth; mouth(c, mx + t * 0.2, my, md, o, s.lips ?? 0);
  c.restore();
  outline(c, s.shape, 7.5, K, 1, [-0.3, -0.95], 0.5);
}

/** Coloca la cabeza sobre los hombros con su inclinación. El pivote es la nuca. */
export function head(c: Ctx, o: Pose, f: () => void) {
  c.save(); c.translate((o.dx ?? 0), 120 + (o.dy ?? 0)); c.rotate(o.tilt ?? 0); c.translate(0, -120); f(); c.restore();
}
/** Nariz pequeña y redonda. */
export const noseSmall = (x: number, y: number, k = 1) => (c: Ctx) => {
  stroke(c, K, 4.6 * k, [[x - 4, y - 20 * k], [x + 8 * k, y - 4], [x + 5 * k, y + 4], [x - 4 * k, y + 5]], "entra");
  stroke(c, K, 4 * k, [[x - 17 * k, y + 2], [x - 12 * k, y + 7], [x - 7 * k, y + 5]], "ambos");
};
/** Nariz de bola. */
export const noseBulb = (x: number, y: number, k = 1, color = PAPER) => (c: Ctx) => {
  const b: P[] = [[x - 20 * k, y + 2], [x - 12 * k, y - 15 * k], [x + 6 * k, y - 20 * k], [x + 22 * k, y - 6 * k], [x + 19 * k, y + 13 * k], [x + 2 * k, y + 18 * k], [x - 15 * k, y + 13 * k]];
  fill(c, color, b);
  stroke(c, K, 5.5, [[x - 2 * k, y - 34 * k], [x + 10 * k, y - 18 * k], [x + 23 * k, y - 4 * k], [x + 18 * k, y + 13 * k], [x + 2 * k, y + 18 * k], [x - 8 * k, y + 14 * k]], "ambos");
  stroke(c, K, 4.5, [[x - 19 * k, y + 1], [x - 22 * k, y + 9 * k], [x - 13 * k, y + 14 * k]], "ambos");
};
export const inkTone = (k: number, a: number, b: number) => ink(k, a, b);
