// Objetos del caso, dibujados para que se reconozcan de un vistazo. Cada uno con su origen en la base o el centro.
import { A, at, B, blob, clip, closed, cold, dry, fill, glow, grade, hot, ink, K, legible, line, outline, PAPER, poly, scrawl, shape, slab, stroke, type Ctx, type P, type XY } from "../ink";
import { word } from "../letters";

const tt = (c: Ctx, t: string, x: number, y: number, size: number, col = K, align: CanvasTextAlign = "center") => { if (!legible(c, size)) return scrawl(c, t, align === "center" ? x - t.length * size * 0.3 : align === "right" ? x - t.length * size * 0.6 : x, y, size, col); c.font = `700 ${size}px "Courier Prime"`; c.fillStyle = col; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillText(t, x, y); c.textAlign = "left"; };

/** La taza roja desportillada. Origen en el centro de la base. Unos 190 de alto. */
export function cup(c: Ctx, chipRight = true, steam = -1) {
  c.save(); if (!chipRight) c.scale(-1, 1);
  const handle: P[] = [[64, -146], [112, -150], [132, -112], [118, -66], [66, -48]];
  stroke(c, K, 34, handle, "firme"); stroke(c, hot(), 20, handle, "firme");
  const body: P[] = [[-82, -184, 1], [-78, -90], [-66, -22], [-44, -4, 1], [44, -4, 1], [66, -22], [78, -90], [82, -184, 1]];
  shape(c, hot(), body, 9);
  clip(c, closed(body), () => {
    fill(c, K, [[-90, -190, 1], [-46, -180], [-42, -90], [-30, 0, 1], [-90, 0, 1]]); dry(c, PAPER, 20, [[44, -168], [46, -100], [38, -40]], 3, 4);
    // alas blancas de la aerolínea
    for (const s of [-1, 1]) fill(c, PAPER, [[14 + 4 * s, -102, 1], [14 + 52 * s, -124, 1], [14 + 44 * s, -104], [14 + 30 * s, -92], [14 + 4 * s, -88, 1]]); fill(c, PAPER, blob(14, -96, 9, 9));
  });
  const rim: P[] = blob(0, -184, 84, 21, 14, 0.01); shape(c, hot(1, 0), rim, 7); fill(c, K, blob(0, -182, 70, 14)); fill(c, cold(0.5, 0.3), blob(-4, -179, 54, 8));
  // desportillado: falta un trozo del borde
  const chip: P[] = [[36, -204, 1], [44, -182], [56, -172, 1], [64, -184], [76, -194, 1], [66, -210, 1]]; fill(c, PAPER, chip); stroke(c, K, 5, [[38, -202], [44, -182, 1], [57, -171, 1], [64, -184, 1], [77, -195]], "firme");
  if (steam >= 0) for (let i = 0; i < 2; i++) { const s = Math.sin(steam * 0.0016 + i * 2) * 9; stroke(c, PAPER, 9, [[-18 + i * 34, -208], [-28 + i * 34 + s, -246], [-10 + i * 34 - s, -284], [-22 + i * 34 + s, -326]], "ambos", i); }
  c.restore();
}

/** Teletipo de frente en tres cuartos: cuerpo, teclado redondo, rodillo y papel que sube. Origen en la base, centro. 420 de ancho. */
export function teletype(c: Ctx, paper = 150, lines = 5) {
  // papel
  const p: XY[] = [[-118, -214 - paper], [120, -220 - paper], [126, -200], [-124, -196]]; slab(c, PAPER, p, 5, 3);
  for (let y = 14; y < paper; y += 20) { c.fillStyle = K; for (const x of [-108, 110]) { c.beginPath(); c.arc(x, -206 - y, 3, 0, 7); c.fill(); } }
  for (let i = 0; i < lines; i++) line(c, i ? K : hot(), 5, -86, -232 - i * 20, -86 + [120, 150, 96, 138, 70, 110][i % 6], -233 - i * 20, i);
  const body: P[] = [[-196, -196, 1], [-150, -226], [150, -230], [198, -200, 1], [214, -120, 1], [226, -40, 1], [232, 0, 1], [-232, 0, 1], [-226, -40, 1], [-212, -118, 1]];
  shape(c, cold(0.9), body, 9);
  clip(c, closed(body), () => { fill(c, K, [[-240, -230, 1], [-160, -220], [-140, -130], [-160, 0, 1], [-240, 0, 1]]); poly(c, K, [[-150, -214], [160, -218], [172, -186], [-160, -182]]); poly(c, cold(0.4), [[-130, -206], [140, -210], [146, -198], [-134, -194]]); poly(c, K, [[-214, -128], [214, -132], [218, -116], [-216, -112]]); dry(c, PAPER, 16, [[40, -168], [130, -170], [184, -160]], 3, 2); });
  for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const x = -168 + i * 32 + r * 9, y = -88 + r * 28; c.fillStyle = K; c.beginPath(); c.ellipse(x + 1, y + 3, 13.5, 11, 0, 0, 7); c.fill(); c.fillStyle = i === 10 && r === 1 ? hot() : PAPER; c.beginPath(); c.ellipse(x, y - 1, 11, 8.4, 0, 0, 7); c.fill(); }
  tt(c, "CONTINENTAL", 96, -148, 19, K);
}
export function lamp(c: Ctx, len = 120) {
  line(c, K, 6, 0, -len, 0, 0); const s: P[] = [[-20, -2, 1], [20, -2, 1], [34, 30], [104, 70, 1], [100, 82, 1], [-100, 82, 1], [-104, 70, 1], [-34, 30]];
  shape(c, hot(), s, 8); clip(c, closed(s), () => { fill(c, K, [[-110, 90, 1], [-40, 20], [-16, 0, 1], [-10, 90, 1]]); dry(c, PAPER, 12, [[40, 36], [70, 56], [92, 74]], 3, 2); }); fill(c, PAPER, blob(0, 86, 34, 13)); outline(c, blob(0, 86, 34, 13), 5);
}
export function reel(c: Ctx, r: number, a = 0) {
  c.fillStyle = K; c.beginPath(); c.arc(3, 4, r * 1.09, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.strokeStyle = hot(); c.lineWidth = r * 0.22; c.beginPath(); c.arc(0, 0, r * 0.79, 0, 7); c.stroke(); c.strokeStyle = K; c.lineWidth = r * 0.055; c.beginPath(); c.arc(0, 0, r * 0.66, 0, 7); c.stroke();
  c.save(); c.rotate(a); for (let i = 0; i < 3; i++) { c.rotate((Math.PI * 2) / 3); fill(c, K, [[r * 0.24, -r * 0.13], [r * 0.5, -r * 0.27], [r * 0.58, 0], [r * 0.5, r * 0.27], [r * 0.24, r * 0.13]]); } c.restore();
  c.fillStyle = K; c.beginPath(); c.arc(0, 0, r * 0.12, 0, 7); c.fill();
}
/** Armario de cinta. 200 x 520, origen arriba a la izquierda. */
export function cabinet(c: Ctx, t = 0, seed = 0) {
  poly(c, K, [[200, 6], [226, 26], [226, 506], [200, 520]]); slab(c, cold(0.95), [[0, 0], [200, 0], [200, 520], [0, 520]], 7, seed);
  poly(c, K, [[14, 16], [186, 16], [186, 262], [14, 262]]); for (const [x, y, k] of [[66, 82, 1], [134, 190, -1]] as const) at(c, x, y, 1, () => reel(c, 50, t * k + seed));
  stroke(c, PAPER, 3, [[24, 110], [44, 160], [88, 186]], "firme"); stroke(c, PAPER, 3, [[114, 92], [160, 120], [178, 168]], "firme");
  poly(c, PAPER, [[18, 282], [182, 282], [182, 314], [18, 314]]); for (let i = 0; i < 9; i++) { c.fillStyle = (Math.floor(t * 3 + i * 1.7 + seed * 5) % 4) ? K : hot(); c.fillRect(25 + i * 17.4, 290, 10, 16); }
  for (let i = 0; i < 9; i++) line(c, K, 5, 24, 346 + i * 18, 176, 346 + i * 18, i);
}
/** Caja de tarjetas con su etiqueta. w x h desde la esquina de arriba a la izquierda. */
export function cardBox(c: Ctx, w: number, h: number, label: string, seed = 0, open = false) {
  poly(c, K, [[w, -2], [w + w * 0.13, h * 0.12], [w + w * 0.13, h * 0.94], [w, h]]);
  if (open) { slab(c, PAPER, [[8, -h * 0.28], [w - 4, -h * 0.3], [w, 4], [0, 4]], 4, seed); for (let i = 1; i < 9; i++) line(c, K, 3, 8 + (i * w) / 9, -h * 0.27, 6 + (i * w) / 9, 2, i); }
  slab(c, seed % 3 === 1 ? PAPER : seed % 3 ? cold(0.5) : cold(0.95), [[0, 0], [w, -2], [w, h], [0, h]], 5, seed);
  slab(c, PAPER, [[w * 0.07, h * 0.24], [w * 0.93, h * 0.23], [w * 0.93, h * 0.66], [w * 0.07, h * 0.67]], 3, seed + 3);
  tt(c, label, w / 2, h * 0.24 + h * 0.31, Math.min(h * 0.27, (w * 0.8) / Math.max(3, label.length) / 0.6)); c.fillStyle = K; c.beginPath(); c.ellipse(w / 2, h * 0.83, w * 0.09, h * 0.055, 0, 0, 7); c.fill();
}
/** Corbata de clip sobre su bolsa de pruebas. Origen arriba, centro. 300 de alto. */
export function clipTie(c: Ctx) {
  slab(c, cold(0.9), [[-40, -12], [40, -14], [38, 4], [-38, 6]], 5); for (const s of [-1, 1]) { stroke(c, K, 7, [[30 * s, -6], [54 * s, -10], [58 * s, 6], [38 * s, 6]], "firme"); }
  const t: P[] = [[-26, 0, 1], [26, 0, 1], [34, 42, 1], [24, 56, 1], [50, 250, 1], [0, 290, 1], [-50, 250, 1], [-22, 56, 1], [-34, 42, 1]]; shape(c, K, t, 6); stroke(c, PAPER, 5, [[-20, 55], [0, 59], [22, 55]], "firme"); stroke(c, cold(), 7, [[18, 74], [30, 160], [36, 236]], "ambos"); dry(c, PAPER, 14, [[4, 90], [12, 180], [14, 246]], 3, 3);
  slab(c, PAPER, [[-16, 128], [18, 126], [18, 140], [-16, 142]], 3);
}
/** Paraguas cerrado, puesto de pie. Origen en la punta. 620 de alto. */
export function umbrella(c: Ctx, drip = false) {
  stroke(c, K, 12, [[0, 0], [0, -60]], "firme"); const b: P[] = [[-6, -44, 1], [-34, -230], [-40, -380], [-20, -430, 1], [22, -430, 1], [42, -380], [34, -230], [8, -44, 1]];
  shape(c, K, b, 7); clip(c, closed(b), () => { stroke(c, cold(), 7, [[10, -70], [24, -230], [26, -400]], "ambos"); stroke(c, cold(), 5, [[-10, -80], [-16, -240], [-14, -410]], "ambos", 2); }); stroke(c, hot(), 10, [[-36, -330], [0, -318], [40, -334]], "firme");
  line(c, K, 13, 0, -430, 0, -540); stroke(c, K, 27, [[0, -520], [0, -590], [22, -628], [58, -620], [66, -578]], "firme"); stroke(c, hot(), 13, [[0, -526], [0, -590], [22, -622], [56, -614], [62, -582]], "firme");
  if (drip) fill(c, cold(0.5), blob(8, 6, 62, 11));
}
export function briefcase(c: Ctx) {
  stroke(c, K, 15, [[-36, -152], [-34, -186], [34, -188], [38, -152]], "firme"); const b: P[] = [[-130, -148, 1], [130, -152, 1], [136, 0, 1], [-136, 0, 1]]; shape(c, K, b, 8); stroke(c, cold(), 6, [[-120, -98], [0, -102], [122, -100]], "firme"); stroke(c, cold(), 6, [[100, -142], [114, -80], [116, -12]], "ambos"); for (const x of [-70, 70]) slab(c, hot(), [[x - 13, -112], [x + 13, -112], [x + 13, -86], [x - 13, -86]], 4);
}
export function phone(c: Ctx, off = false) {
  const b: P[] = [[-100, 0, 1], [-92, -50], [-52, -92], [52, -94], [94, -50], [102, 0, 1]]; shape(c, hot(), b, 8); clip(c, closed(b), () => { fill(c, K, [[-110, 0, 1], [-96, -60], [-50, -100], [-40, -40], [-46, 0, 1]]); });
  shape(c, PAPER, blob(4, -42, 36, 32), 6); for (let i = 0; i < 9; i++) { const a = i * 0.62 - 1; c.fillStyle = K; c.beginPath(); c.arc(4 + Math.cos(a) * 24, -42 + Math.sin(a) * 21, 4.6, 0, 7); c.fill(); } fill(c, hot(), blob(4, -42, 10, 9));
  if (!off) { const r: P[] = [[-116, -96, 1], [-112, -124], [-60, -132], [60, -134], [112, -126], [118, -98, 1], [70, -92, 1], [64, -106], [-62, -104], [-70, -90, 1]]; shape(c, hot(), r, 8); }
}
/** Hoja impresa del teletipo. w x h desde arriba a la izquierda; bordes con agujeros. */
export function sheet(c: Ctx, w: number, h: number, lines: string[], size = 20, colors: Record<number, string> = {}) {
  c.save(); c.translate(7, 9); poly(c, K, [[0, 0], [w, -2], [w, h], [0, h]]); c.restore(); slab(c, PAPER, [[0, 0], [w, -2], [w, h], [0, h]], 5, 4);
  for (let y = 16; y < h - 6; y += 24) { c.fillStyle = K; for (const x of [13, w - 13]) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } } lines.forEach((l, i) => tt(c, l, 34, 24 + (i + 0.6) * size * 1.35, size, colors[i] ?? K, "left"));
}
/** Foto clavada en el tablero: marco blanco, alguien dentro. */
export function photo(c: Ctx, w: number, h: number, inside: () => void, label = "", back: string = cold(0.6)) {
  c.save(); c.translate(7, 9); c.fillStyle = K; c.fillRect(0, 0, w, h); c.restore(); slab(c, PAPER, [[0, 0], [w, -2], [w + 1, h], [-1, h]], 5, 7); const b = label ? 42 : 12; c.save(); c.beginPath(); c.rect(12, 12, w - 24, h - 12 - b); c.clip(); c.fillStyle = back; c.fillRect(0, 0, w, h); inside(); c.restore(); c.strokeStyle = K; c.lineWidth = 4; c.strokeRect(12, 12, w - 24, h - 12 - b); if (label) { const z = Math.min(19, ((w - 26) / label.length) * 1.24); word(c, label, 16, h - 34 + (19 - z) / 2, { size: z }); }
}
export function pin(c: Ctx, x: number, y: number, col = hot()) { c.fillStyle = K; c.beginPath(); c.arc(x + 4, y + 5, 11, 0, 7); c.fill(); c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 8.6, 0, 7); c.fill(); c.fillStyle = PAPER; c.beginPath(); c.arc(x - 3, y - 3, 2.8, 0, 7); c.fill(); }
/** Billete. 340 x 150 desde arriba a la izquierda. */
export function bill(c: Ctx, value: string, serial: string) {
  c.save(); c.translate(6, 7); c.fillStyle = K; c.fillRect(0, 0, 340, 150); c.restore(); slab(c, ink(0, 0.14, 0.2), [[0, 0], [340, -2], [340, 150], [0, 151]], 5, 5); c.strokeStyle = K; c.lineWidth = 3; c.strokeRect(14, 13, 312, 124); c.lineWidth = 1.6; c.strokeRect(20, 19, 300, 112);
  shape(c, PAPER, blob(170, 76, 48, 52), 5); fill(c, K, [[132, 124, 1], [146, 96], [170, 90], [194, 98], [208, 124, 1], [170, 130]]); fill(c, K, blob(170, 66, 20, 24)); fill(c, PAPER, [[162, 54], [180, 52], [186, 70], [174, 86], [162, 78]]);
  for (const [x, y] of [[48, 46], [292, 46], [48, 122], [292, 122]]) word(c, value, x - 20, y - 15, { size: 25, weight: 0.17 }); tt(c, serial, 262, 84, 15, hot()); tt(c, serial, 78, 84, 15, hot());
}
/** Cerradura con llave. */
export function lock(c: Ctx) { slab(c, cold(0.9), [[-70, -96], [70, -98], [72, 96], [-70, 98]], 7); shape(c, PAPER, blob(0, -14, 34, 34), 7); c.fillStyle = K; c.beginPath(); c.arc(0, -22, 12, 0, 7); c.fill(); poly(c, K, [[-6, -20], [6, -20], [11, 12], [-11, 12]]); for (const [x, y] of [[-54, -80], [54, -80], [-54, 80], [54, 80]]) { c.fillStyle = K; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); } }
/** Avión en el cielo, de tres cuartos, con la escalera de cola bajada. Origen en el centro. 760 de largo. */
export function plane(c: Ctx, stairs = true) {
  // alas lejanas, fuselaje, cola en T y tres motores
  fill(c, K, [[-40, -10, 1], [60, -16, 1], [250, -128, 1], [210, -132, 1]]);
  const f: P[] = [[-372, 8], [-350, -26], [-290, -46], [-160, -56], [120, -54], [260, -42], [352, -16], [384, 6, 1], [330, 20], [200, 40], [0, 50], [-220, 48], [-330, 36]];
  shape(c, PAPER, f, 8); clip(c, closed(f), () => { fill(c, K, [[-400, 22, 1], [-200, 24], [100, 22], [400, 4, 1], [400, 80, 1], [-400, 80, 1]]); c.fillStyle = hot(); c.fillRect(-400, -4, 800, 13); });
  for (let i = 0; i < 22; i++) { c.fillStyle = K; c.beginPath(); c.ellipse(-262 + i * 22, -20, 5, 7, 0, 0, 7); c.fill(); } fill(c, K, [[-352, -20, 1], [-328, -36, 1], [-310, -34, 1], [-318, -18, 1]]);
  const fin: P[] = [[236, -44, 1], [318, -176, 1], [372, -180, 1], [352, -18, 1]]; shape(c, hot(), fin, 8); fill(c, K, [[330, -100, 1], [352, -170, 1], [372, -180, 1], [352, -18, 1]]); shape(c, PAPER, [[270, -182, 1], [300, -196, 1], [446, -190, 1], [450, -178, 1], [360, -172, 1]], 7);
  shape(c, PAPER, [[196, -52], [214, -70], [300, -66], [314, -46], [290, -30], [206, -32]], 7); fill(c, K, blob(206, -50, 9, 17)); shape(c, cold(0.9), [[256, -62, 1], [300, -84], [346, -60, 1], [330, -46, 1]], 6);
  fill(c, K, [[-96, 24, 1], [40, 16, 1], [150, 150, 1], [104, 156, 1]]); stroke(c, cold(), 6, [[-40, 34], [50, 100], [110, 148]], "ambos");
  if (stairs) { const s: P[] = [[258, 26, 1], [310, 18, 1], [250, 126, 1], [204, 124, 1]]; shape(c, cold(0.9), s, 7); for (let i = 1; i < 7; i++) line(c, K, 5, 262 - i * 8.6, 26 + i * 14, 306 - i * 8.6, 20 + i * 15, i); fill(c, PAPER, [[272, 22, 1], [306, 16, 1], [330, 20, 1], [300, 30, 1]]); }
}
export const moon = (c: Ctx, x: number, y: number, r: number) => { c.fillStyle = glow(c, x, y, r * 2.4, [0, cold(0.1)], [0.42, cold(0.2)], [1, cold(1, 0)]); c.beginPath(); c.arc(x, y, r * 2.4, 0, 7); c.fill(); fill(c, PAPER, blob(x, y, r, r, 16, 0.01)); };
/** Lluvia: rayas inclinadas que corren con el tiempo. */
export function rain(c: Ctx, w: number, h: number, t: number, n = 46, col = PAPER, slant = 0.22) {
  for (let i = 0; i < n; i++) { const s = (i * 7919) % 1000, v = 0.5 + ((i * 37) % 50) / 90, L = 26 + ((i * 53) % 46), y = ((t * v * 0.9 + s * 2.3) % (h + 160)) - 80, x = ((s * 1.731 * w) / 1000 + i * 31) % (w + 120) - y * slant + 40; stroke(c, col, 2.2 + ((i * 13) % 10) / 6, [[x, y], [x - L * slant, y + L]], "ambos", i); }
}
export { A, B, grade };
