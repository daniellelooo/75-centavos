// Dr. Fenton: calva redonda y brillante, dos nubes blancas a los lados, bigote de morsa, gafas redondas y pajarita.
import { clip, closed, cold, fill, hatch, hot, K, outline, PAPER, shape, skin, stroke, type Ctx, type P } from "../ink";
import { face, head, noseBulb, type FaceSpec, type Pose } from "./face";

const F: P[] = [[-134, -34], [-138, 28], [-122, 88], [-84, 134], [-30, 160], [30, 162], [84, 144], [120, 104], [134, 54], [128, 8], [134, -42], [124, -108], [74, -166], [-10, -184], [-94, -148]];
const SPEC: FaceSpec = {
  shape: F, near: [-16, 22, 24, 18], far: [80, 20, 18, 17], lashes: 0, iris: 0.8, bags: true,
  brow: { near: [[-56, -34], [-18, -44], [16, -30]], far: [[62, -32], [88, -46], [112, -32]], w: 20, color: PAPER, rough: true },
  nose: noseBulb(54, 64, 1.12, hot(0.34)), mouth: [44, 122, 24], lips: 0,
};
/** Nube de pelo blanco: bultos redondos de algodón con rizos dentro. */
const tuft = (c: Ctx, balls: [number, number, number][], s: number) => {
  for (const [x, y, r] of balls) { c.fillStyle = K; c.beginPath(); c.ellipse(x + 1.5, y + 2, r + 5.5, r + 5.5, 0, 0, 7); c.fill(); }
  for (const [x, y, r] of balls) { c.fillStyle = PAPER; c.beginPath(); c.ellipse(x, y, r + 0.5, r, 0, 0, 7); c.fill(); }
  balls.forEach(([x, y, r], i) => {
    const a = Math.atan2(y, x) + 0.5 * (i % 2 ? 1 : -1), q = r * 0.56;
    stroke(c, i % 3 === 1 ? cold(0.8) : K, i % 3 === 1 ? 7 : 4.5, [0, 1, 2, 3].map((t) => [x + Math.cos(a + t * 0.85) * q * (1 - t * 0.1), y + Math.sin(a + t * 0.85) * q * (1 - t * 0.1)] as P), "ambos", i + s);
  });
};

export function fentonBody(c: Ctx, o: Pose) {
  const top: P[] = [[-70, 188, 1], [-136, 210], [-218, 242], [-262, 312], [-280, 450, 1], [280, 450, 1], [264, 316], [216, 248], [136, 212], [74, 188, 1]];
  shape(c, cold(0.85), top, 8);
  hatch(c, K, top, 0.9, 19, 2.6, 3); hatch(c, K, top, -0.9, 38, 2.2, 5);
  clip(c, closed(top), () => {
    fill(c, K, [[-300, 290, 1], [-232, 296], [-198, 360], [-190, 460, 1], [-300, 460, 1]]);
    // chaleco y camisa
    fill(c, hot(0.95), [[-84, 190, 1], [-60, 330], [-30, 460, 1], [40, 460, 1], [66, 330], [88, 190, 1]]);
    fill(c, PAPER, [[-62, 190, 1], [-30, 290], [2, 352, 1], [34, 290], [66, 190, 1]]);
    stroke(c, K, 7, [[-62, 196], [-30, 290], [2, 352, 1], [34, 290], [66, 196]], "firme");
    for (const y of [376, 410, 444]) { c.fillStyle = K; c.beginPath(); c.arc(4, y, 6, 0, 7); c.fill(); }
    fill(c, K, [[-84, 200, 1], [-100, 300], [-76, 400], [-64, 460, 1], [-120, 460, 1], [-134, 340], [-150, 240]]);
  });
  // solapas
  for (const [p, s] of [[[[-76, 190, 1], [-130, 222], [-158, 290, 1], [-118, 302, 1], [-130, 330, 1], [-44, 456, 1], [-62, 320]], 1], [[[80, 190, 1], [132, 222], [160, 288, 1], [120, 302, 1], [132, 330, 1], [50, 456, 1], [68, 320]], 2]] as [P[], number][]) { shape(c, cold(0.85), p, 7, s); hatch(c, K, p, 0.9, 19, 2.6, 3); }
  fill(c, PAPER, [[-52, 130, 1], [-56, 190], [0, 226], [60, 190], [58, 130, 1]]); fill(c, K, [[-56, 126, 1], [62, 126, 1], [52, 166], [10, 182], [-14, 214], [-56, 200, 1]]);
  for (const [p, s] of [[[[-58, 172, 1], [-88, 204], [-64, 244, 1], [0, 226, 1], [-30, 200]], 1], [[[60, 172, 1], [92, 204], [68, 244, 1], [0, 226, 1], [32, 200]], 2]] as [P[], number][]) shape(c, PAPER, p, 6, s);
  const r = o.alt === "pajarita" ? 0.32 : -0.06; c.save(); c.translate(2, 232); c.rotate(r);
  for (const s of [-1, 1]) { const w: P[] = [[8 * s, -12, 1], [40 * s, -28], [70 * s, -30, 1], [64 * s, 0], [72 * s, 30, 1], [40 * s, 26], [8 * s, 12, 1]]; shape(c, hot(), w, 7, s + 2); clip(c, closed(w), () => { c.fillStyle = PAPER; for (const [x, y] of [[28, -12], [50, -16], [40, 4], [58, 8], [28, 14]]) { c.beginPath(); c.arc(x * s, y, 4.6, 0, 7); c.fill(); } }); }
  shape(c, hot(), [[-13, -13], [13, -13], [14, 13], [-13, 13]], 6); c.restore();
}
export function fentonHead(c: Ctx, o: Pose) {
  tuft(c, [[140, -62, 24], [164, -34, 25], [150, -4, 24], [170, 22, 22], [146, 38, 18]], 2);
  face(c, SPEC, o, (c) => clip(c, closed(F), () => {
    fill(c, K, [[-170, -60, 1], [-112, -58], [-92, -10], [-94, 50], [-76, 110], [-46, 180, 1], [-170, 180, 1]]);
    if (o.light === "dura") fill(c, K, [[-170, -190, 1], [20, -190, 1], [10, -70], [34, 20], [22, 66], [44, 92, 1], [26, 124], [34, 176, 1], [-170, 176, 1]]);
    // brillo y arrugas de la calva
    stroke(c, skin(0.35), 30, [[-60, -130], [0, -156], [70, -140]], "ambos"); stroke(c, K, 3.4, [[-34, -74], [14, -82], [62, -76]], "ambos"); stroke(c, K, 3, [[-16, -92], [22, -98], [58, -94]], "ambos");
    fill(c, hot(0.26), [[84, 72], [106, 58], [128, 60], [116, 86], [94, 92]]); fill(c, hot(0.26), [[-70, 76], [-36, 66], [-8, 80], [-24, 100], [-56, 102]]);
  }));
  // oreja
  const ear: P[] = [[-116, 2], [-140, -6], [-156, 20], [-148, 54], [-126, 64], [-112, 44]]; shape(c, PAPER, ear, 6); stroke(c, K, 4, [[-126, 12], [-142, 20], [-132, 42]], "ambos");
  tuft(c, [[-132, -84, 28], [-172, -74, 32], [-204, -40, 31], [-166, -34, 30], [-210, 6, 30], [-176, 14, 26], [-196, 46, 26], [-164, 58, 22]], 4);
  // gafas redondas
  const t = (o.turn ?? 0) * 9; c.save(); c.translate(t, 0);
  for (const [x, rx, ry] of [[-18, 40, 40], [82, 31, 38]] as const) { c.strokeStyle = K; c.lineWidth = 8; c.beginPath(); c.ellipse(x, 22, rx, ry, 0, 0, 7); c.stroke(); stroke(c, PAPER, 5, [[x - rx * 0.62, 6], [x - rx * 0.3, -6]], "ambos"); }
  stroke(c, K, 7, [[22, 16], [36, 8], [52, 16]], "firme"); stroke(c, K, 7, [[-58, 16], [-90, 8], [-122, 8]], "firme"); c.restore();
  // bigote de morsa
  const m: P[] = [[48, 84, 1], [72, 78], [100, 88], [124, 112], [104, 126], [76, 122], [48, 108, 1], [16, 126], [-20, 130], [-44, 114], [-14, 90], [18, 78]];
  shape(c, PAPER, m, 7); clip(c, closed(m), () => { for (let i = 0; i < 7; i++) stroke(c, i % 3 ? K : cold(0.7), 4, [[40 - i * 3, 86], [18 - i * 8, 96 + i], [-4 - i * 9, 122]], "ambos", i); for (let i = 0; i < 4; i++) stroke(c, K, 4, [[56 + i * 4, 86], [76 + i * 6, 98], [88 + i * 9, 120]], "ambos", i); });
  void outline;
}
export function fenton(c: Ctx, o: Pose = {}) { fentonBody(c, o); head(c, o, () => fentonHead(c, o)); }
