// Manos. Cada dedo es un trazo gordo de punta redonda con contorno; así se leen siempre como dedos.
import { clip, closed, cold, fill, hot, K, outline, PAPER, skin, stroke, type Ctx, type P, type XY } from "../ink";

export type Sleeve = "nora" | "pat" | "halston" | "fenton" | "ibarra" | "grady" | "hombre";
const SKIN: Partial<Record<Sleeve, string>> = {};
const tone = (w: Sleeve) => SKIN[w] ?? (w === "pat" ? skin(0.42) : PAPER);
const cloth = (w: Sleeve) => (w === "nora" ? cold(0.95) : w === "pat" ? hot() : w === "halston" ? cold(0.95) : w === "fenton" ? cold(0.85) : w === "ibarra" ? PAPER : w === "grady" ? "" : K);
const nails = (w: Sleeve) => w === "nora" || w === "pat";

function path(pts: XY[]) { const p = new Path2D(); p.moveTo(...pts[0]); if (pts.length === 2) p.lineTo(...pts[1]); else { for (let i = 1; i < pts.length - 1; i++) { const e: XY = i === pts.length - 2 ? pts[i + 1] : [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]; p.quadraticCurveTo(...pts[i], ...e); } } return p; }
interface Finger { p: XY[]; w: number; nail?: boolean; crease?: number[] }
/** Un dedo: del nudillo a la yema. */
function finger(c: Ctx, f: Finger, col: string, who: Sleeve, merge = false) {
  const q = path(f.p); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = K; c.lineWidth = f.w + 11; if (!merge) c.stroke(q); c.save(); c.translate(1.5, 2.5); if (!merge) c.stroke(q); c.restore(); c.strokeStyle = col; c.lineWidth = f.w; c.stroke(q);
  const n = f.p.length, [x1, y1] = f.p[n - 1], [x0, y0] = f.p[n - 2], a = Math.atan2(y1 - y0, x1 - x0);
  if (f.nail) { c.save(); c.translate(x1, y1); c.rotate(a); const r = f.w * 0.3, s: P[] = [[-r * 1.1, -r * 0.95], [r * 0.8, -r], [f.w * 0.5, 0], [r * 0.8, r], [-r * 1.1, r * 0.95]]; fill(c, nails(who) ? hot() : PAPER, s); outline(c, s, 3.4); c.restore(); }
  for (const t of f.crease ?? []) { const i = Math.min(n - 2, Math.floor(t * (n - 1))), u = t * (n - 1) - i, x = f.p[i][0] + (f.p[i + 1][0] - f.p[i][0]) * u, y = f.p[i][1] + (f.p[i + 1][1] - f.p[i][1]) * u, b = Math.atan2(f.p[i + 1][1] - f.p[i][1], f.p[i + 1][0] - f.p[i][0]) + Math.PI / 2, r = f.w * 0.34; stroke(c, K, 3.2, [[x - Math.cos(b) * r, y - Math.sin(b) * r], [x + 2, y + 1], [x + Math.cos(b) * r, y + Math.sin(b) * r]], "ambos", t * 9); }
}
/** Manga desde la muñeca (x, y) hacia el ángulo a. */
function sleeve(c: Ctx, x: number, y: number, a: number, w: number, who: Sleeve, len = 360) {
  c.save(); c.translate(x, y); c.rotate(a);
  const col = cloth(who);
  if (!col) { const s: P[] = [[-10, -w * 0.36, 1], [len, -w * 0.5, 1], [len, w * 0.5, 1], [-10, w * 0.36, 1]]; fill(c, tone(who), s); outline(c, s, 7); fill(c, K, [[10, w * 0.1, 1], [len, w * 0.16, 1], [len, w * 0.5, 1], [0, w * 0.34, 1]]); c.restore(); return; }
  const arm: P[] = [[34, -w * 0.56, 1], [len, -w * 0.86, 1], [len, w * 0.9, 1], [34, w * 0.6, 1]]; fill(c, col, arm); outline(c, arm, 8);
  clip(c, closed(arm), () => { if (col !== K) fill(c, K, [[34, w * 0.14, 1], [120, w * 0.2], [len, w * 0.36, 1], [len, w, 1], [34, w, 1]]); else stroke(c, cold(), 6, [[50, -w * 0.4], [len * 0.5, -w * 0.5], [len, -w * 0.62]], "firme"); stroke(c, col === K ? cold() : K, 5, [[70, -w * 0.2], [110, -w * 0.05], [170, -w * 0.1]], "ambos"); });
  const k: P[] = [[-4, -w * 0.48, 1], [40, -w * 0.58, 1], [42, w * 0.62, 1], [-4, w * 0.52, 1]], cuff = who === "nora" ? cold(0.95) : who === "pat" ? cold(0.6) : PAPER; fill(c, cuff, k); outline(c, k, 7); if (who === "nora" || who === "pat") for (let i = -2; i < 3; i++) stroke(c, K, 3.4, [[2, i * w * 0.2], [38, i * w * 0.22]], "firme", i); else if (who !== "ibarra") { c.fillStyle = K; c.beginPath(); c.arc(20, w * 0.3, 5, 0, 7); c.fill(); }
  c.restore();
}

/** Mano que sujeta algo por el borde, con el pulgar delante. `thing` se dibuja entre los dedos y el pulgar. Entra por abajo a la derecha. */
export function pinch(c: Ctx, who: Sleeve, thing: () => void) {
  const col = tone(who); sleeve(c, 176, 158, 0.72, 96, who);
  const palm: P[] = [[30, -54], [84, -62], [136, -20], [178, 50], [206, 124, 1], [140, 196, 1], [88, 158], [44, 96], [22, 30]]; fill(c, col, palm); outline(c, palm, 8);
  for (const f of [{ p: [[92, 62], [44, 66], [6, 54]], w: 34 }, { p: [[88, 28], [36, 26], [-8, 16]], w: 35 }, { p: [[86, -10], [34, -18], [-12, -24]], w: 35 }, { p: [[84, -40], [36, -56], [-8, -62]], w: 33 }] as Finger[]) finger(c, f, col, who);
  fill(c, col, [[70, -60], [120, -24], [160, 50], [150, 130], [96, 110], [66, 40]]);
  for (const y of [-34, 4, 42]) stroke(c, K, 4, [[64, y], [84, y + 4], [100, y + 12]], "sale", y);
  clip(c, closed(palm), () => fill(c, K, [[110, 110, 1], [150, 84], [190, 60, 1], [240, 140, 1], [140, 230, 1], [70, 160, 1]]));
  thing();
  finger(c, { p: [[132, 84], [92, 52], [40, 24], [-26, 10]], w: 44, nail: true, crease: [0.72] }, col, who);
  fill(c, col, [[100, 40], [140, 64], [150, 100], [116, 96], [90, 70]]); stroke(c, K, 5, [[150, 60], [132, 44], [108, 36]], "sale");
}
/** Dos manos sobre las teclas, vistas desde quien escribe. Origen: centro de las teclas. `t` mueve los dedos. */
export function typing(c: Ctx, who: Sleeve, t = 0) {
  const col = tone(who);
  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 128, 30); c.scale(s, 1);
    sleeve(c, 34, 168, 1.28, 96, who, 300);
    const palm: P[] = [[-46, 70], [-20, 34], [40, 30], [82, 62], [84, 120], [70, 176, 1], [0, 184, 1], [-34, 140]]; fill(c, col, palm); outline(c, palm, 8);
    const d = (i: number) => Math.max(0, Math.sin(t * 0.016 + i * 2.1 + s)) * 9;
    ([[[70, 78], [84, 20], [78, -26 + d(0)]], [[46, 62], [52, -6], [44, -54 + d(1)]], [[18, 58], [16, -14], [6, -60 + d(2)]], [[-10, 66], [-20, 6], [-34, -40 + d(3)]]] as XY[][]).forEach((p, i) => finger(c, { p, w: i === 0 ? 27 : 31, nail: true, crease: [0.5] }, col, who));
    fill(c, col, [[-34, 78], [0, 56], [50, 54], [76, 80], [60, 120], [-16, 124]]);
    for (const x of [0, 30, 58]) stroke(c, K, 4, [[x, 62], [x + 2, 78], [x + 1, 92]], "sale", x);
    finger(c, { p: [[-22, 132], [-66, 108], [-88, 66]], w: 33, nail: true }, col, who); fill(c, col, [[-34, 100], [0, 110], [4, 150], [-30, 142]]);
    clip(c, closed(palm), () => fill(c, K, [[-40, 150, 1], [10, 138], [90, 128, 1], [90, 200, 1], [-40, 200, 1]]));
    c.restore();
  }
}
/** Puño cerrado alrededor de un palo vertical que pasa por el origen. `thing` es el palo. Entra por la derecha. */
export function fist(c: Ctx, who: Sleeve, thing: () => void) {
  const col = tone(who); sleeve(c, 130, 74, 0.42, 104, who);
  const palm: P[] = [[10, -70], [70, -78], [126, -40], [156, 20, 1], [120, 112, 1], [60, 104], [10, 84]]; fill(c, col, palm); outline(c, palm, 8); clip(c, closed(palm), () => fill(c, K, [[60, 60, 1], [110, 30], [170, 0, 1], [150, 130, 1], [40, 120, 1]]));
  thing();
  const F: Finger[] = [-52, -16, 20, 54].map((y, i) => ({ p: [[64, y - 2], [14, y - 7], [-34, y + 2], [-26, y + 13]] as XY[], w: 35 - i * 1.6, crease: [0.42] }));
  for (const f of F) finger(c, f, col, who);
  fill(c, col, [[52, -66], [96, -56], [112, -10], [100, 44], [60, 66], [46, 20], [44, -30]]); for (const y of [-34, 2, 37]) stroke(c, K, 4, [[44, y], [62, y + 3], [80, y + 10]], "sale", y);
  finger(c, { p: [[86, -58], [48, -96], [-8, -96]], w: 35, nail: true, crease: [0.7] }, col, who); fill(c, col, [[66, -70], [100, -60], [104, -30], [74, -40]]);
}
/** Mano con el índice extendido hacia la izquierda. Origen en la yema. Entra por la derecha. */
export function point(c: Ctx, who: Sleeve) {
  const col = tone(who); sleeve(c, 306, 66, 0.2, 100, who);
  const palm: P[] = [[150, -30], [214, -44], [286, -22], [320, 14, 1], [306, 110, 1], [226, 116], [164, 92], [140, 30]]; fill(c, col, palm); outline(c, palm, 8); clip(c, closed(palm), () => fill(c, K, [[170, 90, 1], [240, 72], [330, 60, 1], [320, 130, 1], [160, 130, 1]]));
  for (const p of [[[190, 82], [130, 84], [126, 56], [160, 52]], [[196, 58], [124, 58], [118, 26], [158, 24]], [[200, 28], [128, 28], [124, 0], [160, 0]]] as XY[][]) finger(c, { p, w: 31 }, col, who);
  finger(c, { p: [[196, -8], [110, -12], [14, 0]], w: 33, nail: true, crease: [0.34, 0.66] }, col, who); fill(c, col, [[170, -24], [224, -34], [250, 20], [226, 76], [182, 70], [176, 20]]);
  finger(c, { p: [[236, 20], [190, 24], [148, 34]], w: 34, nail: true }, col, who); fill(c, col, [[214, 0], [256, 4], [258, 44], [222, 42]]);
}
/** Mano que coge la taza por el asa: la taza se dibuja en `thing`, con el asa a la derecha del origen (centro de la base). */
export function holdCup(c: Ctx, who: Sleeve, thing: () => void) {
  const col = tone(who); sleeve(c, 214, -18, 0.5, 100, who);
  const palm: P[] = [[104, -160], [158, -156], [206, -110], [236, -44, 1], [190, 26, 1], [136, -10], [102, -56]]; fill(c, col, palm); outline(c, palm, 8); clip(c, closed(palm), () => fill(c, K, [[130, -40, 1], [180, -50], [250, -60, 1], [220, 40, 1], [120, 20, 1]]));
  thing();
  for (const p of [[[150, -46], [104, -36], [98, -52]], [[156, -76], [100, -70], [88, -84]], [[154, -110], [102, -110], [84, -118]]] as XY[][]) finger(c, { p, w: 33, crease: [0.4] }, col, who);
  fill(c, col, [[132, -130], [178, -120], [200, -74], [176, -30], [146, -36], [136, -80]]); for (const y of [-94, -62]) stroke(c, K, 4, [[136, y], [152, y + 3], [168, y + 10]], "sale", y);
  finger(c, { p: [[164, -130], [130, -168], [88, -168]], w: 34, nail: true }, col, who); fill(c, col, [[142, -142], [182, -128], [180, -96], [150, -108]]);
}
/** Palma abierta que ofrece algo, hacia la izquierda. Origen en el centro de la palma. */
export function palm(c: Ctx, who: Sleeve, thing: () => void) {
  const col = tone(who); sleeve(c, 130, 46, 0.34, 100, who);
  const b: P[] = [[-50, -8], [10, -40], [90, -38], [150, 0, 1], [124, 96, 1], [50, 84], [-20, 58]]; fill(c, col, b); outline(c, b, 8);
  for (const p of [[[-10, 46], [-84, 62], [-140, 50]], [[-20, 30], [-104, 36], [-170, 18]], [[-20, 8], [-106, 6], [-172, -16]], [[0, -14], [-76, -26], [-136, -50]]] as XY[][]) finger(c, { p, w: 33, crease: [0.5] }, col, who);
  fill(c, col, [[-30, -6], [10, -32], [60, -30], [70, 50], [20, 62], [-18, 46]]); stroke(c, K, 4, [[20, -20], [0, 10], [16, 44]], "ambos"); finger(c, { p: [[60, -28], [20, -74], [-36, -96]], w: 34, nail: true }, col, who); fill(c, col, [[36, -44], [80, -30], [70, 0], [36, -10]]);
  clip(c, closed(b), () => fill(c, K, [[60, 60, 1], [110, 30], [170, 10, 1], [140, 120, 1], [40, 100, 1]])); thing();
}
