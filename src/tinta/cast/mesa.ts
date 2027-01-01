// La planta nueve: los seis directivos detrás de la mesa. Traje negro para todos; lo que los distingue es la cabeza.
// El primero es el del puro, el que habla en los retratos.
import { at, clip, closed, cold, fill, hot, K, outline, PAPER, shape, skin, stroke, type Ctx, type P } from "../ink";
import { directivoHead } from "./extras";
import { face as cara, noseBulb, noseSmall, type FaceSpec, type Pose } from "./face";
import { face, rimmed, type Head } from "./figures";

const F: P[] = [[-128, -34], [-134, 28], [-126, 88], [-98, 134], [-46, 162], [24, 166], [82, 148], [120, 108], [133, 54], [126, 6], [129, -42], [116, -98], [62, -142], [-14, -152], [-92, -114]];
const F2 = (x: number, y: number, jowl = 0): P[] => F.map(([a, b]) => [a * x + (b > 60 ? Math.sign(a - 10) * jowl * 0.5 : 0), b * y + (b > 60 ? jowl : 0)]);
/** Sombra de la cara: todo el lado cercano, como en el resto del reparto. */
const side: P[] = [[-180, -60, 1], [-104, -58], [-90, -10], [-100, 46], [-88, 104], [-52, 190, 1], [-190, 190, 1]];
const ear = (c: Ctx, x = 0) => { const e: P[] = [[-120 - x, 0], [-144 - x, -10], [-162 - x, 16], [-156 - x, 52], [-134 - x, 64], [-116 - x, 44]]; shape(c, PAPER, e, 6); stroke(c, K, 4, [[-132 - x, 8], [-148 - x, 18], [-138 - x, 42]], "ambos"); };
const rims = (c: Ctx, sq: boolean) => { for (const [x, rx, ry] of [[-18, 38, 34], [82, 30, 32]] as const) { c.strokeStyle = K; c.lineWidth = sq ? 13 : 9; c.beginPath(); if (sq) c.roundRect(x - rx, 14 - ry, rx * 2, ry * 1.9, 12); else c.ellipse(x, 16, rx, ry, 0, 0, 7); c.stroke(); stroke(c, PAPER, 5, [[x - rx * 0.6, 4], [x - rx * 0.28, -10]], "ambos"); } stroke(c, K, 9, [[20, 8], [36, 1], [53, 8]], "firme"); stroke(c, K, 9, [[-56, 6], [-90, 0], [-126, 2]], "firme"); };

// El de las gafas redondas: pelo negro pegado con raya y bigotito.
const A: FaceSpec = { shape: F2(0.94, 1.06), near: [-18, 16, 22, 16], far: [80, 14, 17, 15], lashes: 0, iris: 0.86, lidded: 0.84, brow: { near: [[-60, -36], [-20, -46], [18, -34]], far: [[58, -36], [86, -48], [110, -34]], w: 11 }, nose: noseSmall(58, 64, 1.3), mouth: [42, 124, 28], lips: 0 };
const gafas: Head = (c, o) => {
  cara(c, A, o, (c) => clip(c, closed(A.shape), () => { fill(c, K, side); fill(c, skin(0.3), [[90, 76], [112, 60], [126, 66], [110, 100]]); })); ear(c, -8);
  const h: P[] = [[-112, 20, 1], [-136, -20], [-148, -90], [-112, -160], [-30, -192], [64, -184], [124, -138], [134, -70], [122, -14, 1], [108, -66], [70, -104], [0, -112], [-44, -128, 1], [-72, -92], [-98, -40]]; fill(c, K, h); for (const q of [[[-44, -128], [-20, -168], [40, -182]], [[-10, -118], [20, -152], [84, -160]], [[40, -112], [72, -134], [112, -118]]] as P[][]) stroke(c, cold(), 6, q, "ambos", q[0][0]); stroke(c, PAPER, 4.5, [[-46, -130], [-62, -158], [-54, -184]], "ambos");
  rims(c, false); fill(c, K, [[4, 100], [26, 90], [46, 94], [64, 90], [84, 100], [62, 103], [46, 102], [26, 104]]);
};
// El del pelo blanco: melena echada atrás y cejas como cepillos.
const B: FaceSpec = { shape: F2(1, 1.02), near: [-14, 12, 22, 15], far: [80, 10, 17, 14], lashes: 0, iris: 0.86, bags: true, lidded: 0.72, brow: { near: [[-62, -30], [-20, -44], [22, -22]], far: [[58, -24], [88, -46], [120, -30]], w: 24, color: PAPER, rough: true }, nose: noseBulb(56, 56, 1.34, hot(0.26)), mouth: [42, 122, 34], lips: 0 };
const blanco: Head = (c, o) => {
  cara(c, B, o, (c) => clip(c, closed(B.shape), () => { fill(c, K, side); fill(c, hot(0.2), [[82, 66], [104, 50], [132, 46, 1], [128, 82], [104, 90]]); stroke(c, K, 4, [[-8, -84], [32, -92], [76, -84]], "ambos"); stroke(c, K, 4, [[2, -66], [34, -72], [68, -66]], "ambos", 2); })); ear(c);
  const h: P[] = [[-112, 56, 1], [-160, 40], [-182, -20], [-172, -100], [-128, -168], [-50, -206], [50, -204], [122, -166], [150, -98], [138, -30, 1], [116, -84], [66, -124], [-10, -128], [-62, -104], [-94, -50]]; shape(c, PAPER, h, 8); clip(c, closed(h), () => { fill(c, K, [[-108, 60, 1], [-90, -40], [-58, -96], [-78, -104], [-120, -60], [-138, 30, 1]]); for (const q of [[[-70, -106], [-110, -140], [-160, -90]], [[-36, -120], [-56, -170], [-112, -176]], [[4, -128], [0, -176], [-44, -200]], [[44, -124], [60, -170], [40, -200]], [[82, -106], [110, -146], [100, -176]], [[112, -80], [138, -104], [140, -130]]] as P[][]) stroke(c, K, 5, q, "ambos", q[0][0]); stroke(c, cold(0.8), 11, [[-20, -140], [-24, -174], [-70, -192]], "ambos"); stroke(c, cold(0.8), 11, [[66, -130], [88, -160], [78, -188]], "ambos", 2); });
};
// El de la pipa.
const C: FaceSpec = { shape: F2(0.97, 1), near: [-16, 14, 24, 17], far: [78, 12, 18, 16], lashes: 0, iris: 0.86, lidded: 0.8, skinTone: 0.42, brow: { near: [[-62, -28], [-22, -42], [20, -28]], far: [[56, -30], [86, -44], [112, -28]], w: 15 }, nose: noseBulb(56, 56, 1.16, skin(0.5)), mouth: [42, 114, 30], lips: 0 };
const pipa: Head = (c, o) => {
  cara(c, C, o, (c) => clip(c, closed(C.shape), () => fill(c, K, side))); { const e: P[] = [[-116, 0], [-140, -10], [-158, 16], [-152, 52], [-130, 64], [-112, 44]]; fill(c, PAPER, e); fill(c, skin(0.42), e); outline(c, e, 6); stroke(c, K, 4, [[-128, 8], [-144, 18], [-134, 42]], "ambos"); }
  const h: P[] = [[-108, 14, 1], [-134, -30], [-142, -96], [-104, -156], [-24, -182], [60, -176], [116, -136], [132, -72], [124, -20, 1], [112, -76], [66, -106], [-16, -112], [-74, -84]]; fill(c, K, h); for (let i = 0; i < 9; i++) { const a = -2.9 + i * 0.3, x = -4 + Math.cos(a) * 112, y = -66 + Math.sin(a) * 92; stroke(c, cold(), 5, [[x - 8, y + 5], [x, y - 5], [x + 9, y + 3]], "ambos", i); } for (const [x, y] of [[-112, -34], [-120, -60], [118, -60]]) stroke(c, PAPER, 5, [[x - 5, y + 9], [x + 2, y - 9]], "ambos", x);
  stroke(c, K, 20, [[62, 118], [112, 132], [146, 128]], "firme"); stroke(c, hot(0.9), 9, [[66, 118], [112, 131], [142, 128]], "firme"); const q: P[] = [[132, 70, 1], [190, 66, 1], [186, 122], [170, 144], [146, 142], [134, 122]]; shape(c, hot(), q, 7); stroke(c, K, 7, [[134, 84], [160, 88], [188, 82]], "firme"); stroke(c, PAPER, 8, [[160, 50], [150, 20], [172, -8], [160, -44]], "ambos", 3);
};
// El calvo del bigote.
const D: FaceSpec = { shape: F2(1.08, 1.03, 12), near: [-16, 6, 21, 13], far: [82, 4, 17, 12], lashes: 0, iris: 0.86, bags: true, lidded: 0.8, brow: { near: [[-62, -20], [-22, -34], [22, -12]], far: [[60, -14], [92, -36], [122, -22]], w: 19 }, nose: noseBulb(58, 48, 1.3), mouth: [44, 128, 30], lips: 0 };
const calvo: Head = (c, o) => {
  cara(c, D, o, (c) => clip(c, closed(D.shape), () => { fill(c, K, side); stroke(c, skin(0.4), 30, [[-60, -106], [0, -128], [70, -114]], "ambos"); stroke(c, K, 4.4, [[6, -76], [44, -84], [84, -74]], "ambos"); stroke(c, K, 5, [[-30, 168], [34, 178], [92, 162]], "ambos"); })); ear(c, 8); fill(c, K, [[-118, -66, 1], [-148, -70], [-160, -26], [-142, -2, 1], [-126, -20]]); fill(c, K, [[128, -62, 1], [146, -48], [144, -8, 1], [132, -26]]);
  const m: P[] = [[-42, 126, 1], [-26, 96], [14, 78], [48, 88], [84, 76], [116, 94], [130, 122, 1], [98, 116], [70, 112], [48, 106, 1], [18, 116], [-14, 120]]; fill(c, K, m); stroke(c, cold(), 5, [[-12, 104], [14, 94], [36, 98]], "ambos"); stroke(c, cold(), 5, [[62, 96], [88, 92], [108, 104]], "ambos", 2);
};
// El pelirrojo de las gafas de pasta.
const E: FaceSpec = { shape: F2(0.98, 0.98), near: [-16, 14, 24, 18], far: [80, 12, 18, 17], lashes: 0, iris: 0.86, lidded: 0.9, brow: { near: [[-60, -42], [-20, -52], [18, -42]], far: [[58, -44], [86, -54], [112, -40]], w: 14, color: hot() }, nose: noseBulb(56, 60, 1), mouth: [42, 116, 32], lips: 0 };
const rojo: Head = (c, o) => {
  cara(c, E, o, (c) => clip(c, closed(E.shape), () => { fill(c, K, side); fill(c, hot(0.16), [[78, 70], [100, 54], [128, 52, 1], [124, 82], [98, 90]]); })); c.fillStyle = K; for (const [x, y] of [[4, 72], [18, 80], [-10, 82], [92, 70], [104, 77]]) { c.beginPath(); c.ellipse(x, y, 2.8, 2.4, 0, 0, 7); c.fill(); } ear(c);
  const h: P[] = [[-108, 40, 1], [-140, 6], [-156, -60], [-128, -134], [-62, -176], [24, -190], [96, -168], [138, -112], [134, -30, 1], [118, -70], [96, -102], [70, -86, 1], [40, -118], [-10, -112], [-40, -84, 1], [-70, -96], [-98, -40]]; shape(c, hot(), h, 8); clip(c, closed(h), () => { fill(c, K, [[-104, 44, 1], [-92, -30], [-66, -92], [-96, -84], [-128, -20], [-132, 30, 1]]); for (const q of [[[-40, -88], [-70, -130], [-126, -116]], [[-6, -114], [-20, -158], [-72, -168]], [[42, -118], [44, -160], [10, -184]], [[74, -90], [104, -130], [92, -162]]] as P[][]) stroke(c, K, 6, q, "ambos", q[0][0]); stroke(c, PAPER, 6, [[20, -172], [70, -164], [110, -134]], "ambos"); });
  rims(c, true);
};

const TABLE: { f: Head; w: number; y: number; k: number; tie: () => string; mood: Pose["mood"]; line?: boolean }[] = [
  { f: directivoHead, w: 82, y: -172, k: 0.36, tie: () => cold(), mood: "duda", line: true }, { f: gafas, w: 68, y: -168, k: 0.345, tie: () => hot(), mood: "normal" }, { f: blanco, w: 76, y: -164, k: 0.35, tie: () => cold(), mood: "decidida" },
  { f: pipa, w: 70, y: -176, k: 0.345, tie: () => hot(), mood: "normal", line: true }, { f: calvo, w: 90, y: -160, k: 0.36, tie: () => cold(), mood: "enfado" }, { f: rojo, w: 68, y: -168, k: 0.345, tie: () => hot(), mood: "duda" },
];
/** Uno de los seis, sentado, con el origen en el borde de la mesa. `look`: -1 todos a la izquierda, 1 todos a la derecha, 0 cada uno hacia el centro. */
export function exec(c: Ctx, i: number, o: { look?: number } = {}) {
  const t = TABLE[i % 6], w = t.w, flip = o.look ? o.look < 0 : i % 6 > 2, top = t.y + 62;
  rimmed(c, `mesa${i % 6}|${flip}`, 300, 360, 150, 300, (c) => at(c, 0, 0, 1, () => {
    const b: P[] = [[-w - 24, 50, 1], [-w - 18, -40], [-w - 2, top + 26], [-w * 0.46, top + 2], [w * 0.46, top + 2], [w + 2, top + 26], [w + 18, -40], [w + 24, 50, 1]]; fill(c, K, b);
    clip(c, closed(b), () => { if (t.line) for (let q = -6; q < 7; q++) stroke(c, cold(0.9), 2, [[q * 17, top], [q * 18, 50]], "firme", q + 7); fill(c, PAPER, [[-24, top - 6, 1], [26, top - 6, 1], [3, 20, 1]]); });
    fill(c, t.tie(), [[-7, top + 6, 1], [10, top + 6, 1], [8, top + 18, 1], [12, 0, 1], [3, 14, 1], [-7, 0, 1], [-4, top + 18, 1]]); stroke(c, K, 3, [[-6, top + 17], [9, top + 17]], "firme");
    for (const s of [-1, 1]) { const q: P[] = [[s * 29 + 2, top - 2, 1], [s * 52 + 2, top + 12], [s * 62 + 2, top + 40, 1], [s * 45 + 2, top + 42, 1], [s * 51 + 2, top + 55, 1], [s * 5 + 2, 26, 1]]; fill(c, K, q); stroke(c, cold(), 3, q.slice(1), "ambos", s + 3); stroke(c, cold(), 3, [[s * (w - 6), top + 44], [s * (w - 2), -20], [s * w, 40]], "ambos", s + 5); }
    fill(c, PAPER, [[-21, top - 26, 1], [-22, top + 2], [2, top + 14], [24, top + 2], [23, top - 26, 1]]); fill(c, skin(0.34), [[-21, top - 26, 1], [-22, top + 2], [2, top + 14], [24, top + 2], [23, top - 26, 1]]); fill(c, K, [[-22, top - 28, 1], [24, top - 28, 1], [20, top - 10], [4, top - 2], [-7, top + 12], [-22, top + 4, 1]]);
    for (const [p, s] of [[[[-24, top - 8, 1], [-38, top + 8], [-40, top + 28, 1], [-16, top + 22], [2, top + 12, 1], [-12, top + 2]], 1], [[[26, top - 8, 1], [40, top + 8], [44, top + 27, 1], [20, top + 22], [2, top + 12, 1], [14, top + 2]], 2]] as [P[], number][]) { fill(c, PAPER, p); outline(c, p, 4.2, K, s, [-0.5, -0.8], 0.6); }
    if (i % 2 === 0) fill(c, PAPER, [[40, top + 62, 1], [48, top + 50, 1], [55, top + 58, 1], [63, top + 51, 1], [64, top + 66, 1], [41, top + 68, 1]]);
    face(c, t.f, 2, t.y, t.k, { mood: t.mood });
  }, 0, flip), 4);
}
