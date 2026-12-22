// El sótano: una tira de 2600 x 900 dibujada una sola vez, en dos versiones (con luz y de noche).
import { AMBER, BLUE, canvas, closed, fill, ink, K, line, PAPER, poly, rng, stroke, type Ctx } from "./ink";
import { word } from "./letters";
import { ruth, samStanding } from "./cast";
export const RW = 2600, RH = 900, FLOOR = 640;

const box = (c: Ctx, col: string, x: number, y: number, w: number, h: number, lw = 6, seed = 1) => {
  poly(c, col, [[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h]]);
  if (lw) { line(c, K, lw, x, y, x + w, y, seed); line(c, K, lw * 1.3, x + w, y - 2, x + w, y + h, seed + 1); line(c, K, lw * 1.2, x + w, y + h, x, y + h, seed + 2); line(c, K, lw * 0.8, x, y + h, x, y, seed + 3); }
};

export function calendar(c: Ctx, x: number, y: number, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.rotate(0.02);
  poly(c, K, [[14, 14], [140, 10], [146, 206], [18, 200]]);
  // la factura asoma por detrás, cogida con una pinza
  c.save(); c.translate(98, 118); c.rotate(0.16); poly(c, PAPER, [[0, 0], [58, 0], [58, 104], [0, 104]]); line(c, K, 4, 0, 104, 58, 104); line(c, K, 4, 58, 0, 58, 104); line(c, K, 3, 14, 84, 48, 84); line(c, K, 3, 26, 94, 48, 94); c.restore();
  box(c, PAPER, 0, 0, 128, 190, 5);
  poly(c, AMBER, [[3, 3], [125, 3], [125, 46], [3, 46]]);
  line(c, K, 5, 0, 46, 128, 46);
  word(c, "AGOSTO", 16, 14, { size: 19, weight: 0.17, color: K });
  for (let i = 0; i < 31; i++) {
    const cx = 10 + (i % 7) * 16, cy = 58 + Math.floor(i / 7) * 25;
    word(c, String(i + 1), cx, cy + 1, { size: 8.5, weight: 0.17, gap: 0.12, seed: i });
  }
  c.strokeStyle = AMBER; c.lineWidth = 5; c.beginPath(); c.ellipse(47, 163.5, 11.5, 11.5, 0.2, 0, 7); c.stroke();
  poly(c, K, [[46, -14], [82, -14], [86, 12], [42, 12]]); poly(c, PAPER, [[54, -6], [74, -6], [75, 0], [53, 0]]);
  c.restore();
}

export function terminal(c: Ctx, x: number, y: number, k = 1, on = true) {
  c.save(); c.translate(x, y); c.scale(k, k);
  poly(c, K, [[-8, 128], [176, 120], [204, 150], [-4, 160]]);
  fill(c, PAPER, [[0, 0, 1], [140, -4, 1], [146, 116, 1], [4, 122, 1]]);
  fill(c, K, [[140, -4, 1], [186, 14, 1], [188, 98, 1], [146, 116, 1]]);
  line(c, K, 6, 0, 0, 140, -4); line(c, K, 6, 0, 0, 4, 122); line(c, K, 7, 4, 122, 146, 116);
  fill(c, K, [[12, 12, 1], [70, 9], [128, 9, 1], [133, 60], [131, 98, 1], [70, 102], [16, 103, 1], [11, 60]]);
  if (on) { for (let i = 0; i < 6; i++) line(c, AMBER, 5, 24, 26 + i * 12, 24 + [70, 44, 88, 30, 60, 20][i], 25 + i * 12, i); }
  fill(c, PAPER, [[-20, 146, 1], [160, 138, 1], [176, 164, 1], [-26, 172, 1]]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { c.fillStyle = K; c.fillRect(-10 + i * 13 + r * 2, 148 + r * 7 - i * 0.55, 9, 4.5); }
  line(c, K, 5, -20, 146, 160, 138); line(c, K, 7, -26, 172, 176, 164); line(c, K, 5, 160, 138, 176, 164); line(c, K, 5, -20, 146, -26, 172);
  c.restore();
}

export function printer(c: Ctx, x: number, y: number, k = 1, paper = 1) {
  c.save(); c.translate(x, y); c.scale(k, k);
  // papel continuo
  const h = 150 * paper;
  poly(c, PAPER, [[52, -h], [220, -h - 6], [224, 20], [50, 20]]);
  for (let i = 0; i < h; i += 13) { line(c, ink(0, 0.4), 6, 72, -i, 204, -i - 1, i); c.fillStyle = K; c.beginPath(); c.arc(60, -i, 2.4, 0, 7); c.arc(214, -i, 2.4, 0, 7); c.fill(); }
  for (let i = 10; i < h; i += 13) line(c, K, 3, 78, -i, 78 + 40 + ((i * 37) % 80), -i, i);
  line(c, K, 5, 52, -h, 50, 20); line(c, K, 5, 220, -h, 224, 20); line(c, K, 4, 52, -h, 220, -h - 6);
  fill(c, ink(0, 0, 0.45), [[0, 18, 1], [262, 10, 1], [286, 46, 1], [290, 110, 1], [6, 120, 1], [-6, 60, 1]]);
  fill(c, K, [[262, 10, 1], [330, 26, 1], [334, 92, 1], [290, 110, 1], [286, 46, 1]]);
  poly(c, K, [[28, 14], [246, 7], [252, 30], [24, 38]]);
  line(c, K, 7, 0, 18, 262, 10); line(c, K, 7, -6, 60, 6, 120); line(c, K, 8, 6, 120, 290, 110); line(c, K, 5, -6, 60, 286, 48); line(c, K, 6, 0, 18, -6, 60);
  for (let i = 0; i < 4; i++) { c.fillStyle = i === 1 ? AMBER : K; c.beginPath(); c.arc(196 + i * 20, 84 - i, 6, 0, 7); c.fill(); }
  for (let i = 0; i < 9; i++) line(c, K, 4, 24 + i * 12, 78, 22 + i * 12, 102, i);
  c.restore();
}

export function reel(c: Ctx, x: number, y: number, r: number, a = 0) {
  c.save(); c.translate(x, y);
  c.fillStyle = K; c.beginPath(); c.arc(3, 4, r * 1.09, 0, 7); c.fill();
  c.fillStyle = PAPER; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.strokeStyle = AMBER; c.lineWidth = r * 0.2; c.beginPath(); c.arc(0, 0, r * 0.8, 0, 7); c.stroke();
  c.strokeStyle = K; c.lineWidth = r * 0.05; c.beginPath(); c.arc(0, 0, r * 0.68, 0, 7); c.stroke();
  c.rotate(a);
  for (let i = 0; i < 3; i++) { c.rotate((Math.PI * 2) / 3); fill(c, K, [[r * 0.24, -r * 0.13], [r * 0.52, -r * 0.27], [r * 0.6, 0], [r * 0.52, r * 0.27], [r * 0.24, r * 0.13]]); }
  c.fillStyle = K; c.beginPath(); c.arc(0, 0, r * 0.13, 0, 7); c.fill();
  c.restore();
}

function vax(c: Ctx, x: number) {
  for (let i = 0; i < 3; i++) {
    const X = x + i * 172;
    fill(c, K, [[X + 156, 214, 1], [X + 196, 238, 1], [X + 196, 660, 1], [X + 156, 676, 1]]);
    box(c, ink(0, 0, 0.45), X, 210, 160, 462, 7, i);
    poly(c, K, [[X + 10, 222], [X + 150, 222], [X + 150, 440], [X + 10, 440]]);
    reel(c, X + 58, 282, 44, i); reel(c, X + 100, 382, 44, 1 + i);
    stroke(c, PAPER, 3, [[X + 24, 300], [X + 40, 350], [X + 62, 372]], "firme");
    poly(c, PAPER, [[X + 18, 456], [X + 142, 456], [X + 142, 482], [X + 18, 482]]);
    for (let j = 0; j < 8; j++) { c.fillStyle = j % 3 ? K : AMBER; c.fillRect(X + 24 + j * 14.4, 462, 9, 14); }
    for (let j = 0; j < 9; j++) line(c, K, 5, X + 22, 508 + j * 16, X + 138, 508 + j * 16, j);
  }
}

function wall(c: Ctx) {
  c.fillStyle = ink(0, 0.13); c.fillRect(0, 0, RW, FLOOR);
  const r = rng(4);
  // ladrillos sueltos, no todos: la mano los sugiere
  for (let i = 0; i < 90; i++) {
    const x = r() * RW, y = 60 + Math.floor(r() * 15) * 34;
    line(c, K, 3, x, y, x + 58, y, i); line(c, K, 3, x + 58, y, x + 58, y + 17, i); if (r() > 0.5) line(c, K, 2.5, x, y + 17, x + 62, y + 17, i);
  }
  // zócalo
  poly(c, K, [[0, FLOOR - 20], [RW, FLOOR - 24], [RW, FLOOR], [0, FLOOR]]);
  c.fillStyle = PAPER; c.fillRect(0, FLOOR, RW, RH - FLOOR);
  for (let i = -14; i <= 40; i++) line(c, K, 3.5, i * 92 + (i - 13) * 6, FLOOR, i * 92 + (i - 13) * 44, RH, i);
  for (const [y, w] of [[672, 3], [724, 4], [806, 5]]) line(c, K, w, 0, y, RW, y + 2, y);
  // tuberías
  for (const [y, w] of [[34, 24], [70, 12]]) { c.fillStyle = K; c.fillRect(0, y - w / 2 - 4, RW, w + 9); c.fillStyle = ink(0, 0, 0.6); c.fillRect(0, y - w / 2, RW, w * 0.45); for (let x = 200; x < RW; x += 430) { c.fillStyle = K; c.fillRect(x, y - w / 2 - 9, 26, w + 18); } }
}

function chalkboard(c: Ctx, x: number, y: number) {
  poly(c, K, [[x + 12, y + 14], [x + 412, y + 14], [x + 412, y + 262], [x + 12, y + 262]]);
  box(c, ink(0, 0.6, 0.2), x, y, 396, 244, 7);
  poly(c, K, [[x + 14, y + 14], [x + 382, y + 14], [x + 382, y + 228], [x + 14, y + 228]]);
  c.strokeStyle = PAPER; c.lineWidth = 3; c.save(); c.translate(x + 150, y + 122); c.rotate(-0.25);
  c.beginPath(); c.ellipse(0, 0, 112, 50, 0, 0, 7); c.stroke(); c.beginPath(); c.ellipse(-30, 0, 66, 28, 0, 0, 7); c.stroke();
  c.fillStyle = AMBER; c.beginPath(); c.arc(-64, 0, 13, 0, 7); c.fill(); c.restore();
  stroke(c, PAPER, 9, [[x + 250, y + 70], [x + 300, y + 46], [x + 356, y + 40]], "sale"); stroke(c, PAPER, 5, [[x + 254, y + 78], [x + 304, y + 62], [x + 350, y + 62]], "sale");
  const o = { size: 17, color: PAPER, weight: 0.12 };
  word(c, "T = 76", x + 276, y + 118, o); word(c, "9 : 2", x + 290, y + 150, o); line(c, PAPER, 3, x + 270, y + 184, x + 350, y + 182);
  poly(c, PAPER, [[x + 40, y + 236], [x + 74, y + 235], [x + 74, y + 242], [x + 40, y + 243]]);
}

function poster(c: Ctx, x: number, y: number) {
  c.save(); c.translate(x, y); c.rotate(-0.03);
  poly(c, K, [[10, 10], [162, 12], [166, 232], [12, 232]]);
  box(c, BLUE, 0, 0, 152, 220, 5);
  fill(c, PAPER, [[28, 132, 1], [70, 92], [140, 20, 1], [96, 106], [50, 152]]); fill(c, AMBER, [[22, 138], [34, 118], [54, 122], [56, 144], [38, 156]]);
  const r = rng(8); for (let i = 0; i < 16; i++) { c.fillStyle = PAPER; c.beginPath(); c.arc(10 + r() * 130, 10 + r() * 150, 1.5 + r() * 2, 0, 7); c.fill(); }
  poly(c, AMBER, [[4, 176], [148, 176], [148, 216], [4, 216]]); word(c, "HALLEY", 22, 186, { size: 20, weight: 0.17 });
  // esquina despegada: debajo solo hay humedad
  fill(c, K, [[118, 0, 1], [152, 0, 1], [152, 40, 1]]); fill(c, PAPER, [[118, 0, 1], [126, 30], [152, 40, 1]]); stroke(c, K, 4, [[118, 0], [126, 30], [152, 40]]);
  c.restore();
  stroke(c, ink(0, 0, 0.5), 30, [[x + 140, y - 60], [x + 156, y - 20], [x + 146, y + 8]]);
}

function stairs(c: Ctx) {
  // puerta abierta con la luz de la calle y la escalera que baja
  poly(c, K, [[40, 96], [318, 96], [318, 430], [40, 430]]);
  poly(c, AMBER, [[84, 116], [276, 116], [276, 420], [84, 420]]);
  poly(c, PAPER, [[112, 116], [276, 116], [276, 420], [150, 420]]);
  for (let i = 0; i < 7; i++) {
    const y = 414 + i * 36, w = i * 20;
    poly(c, PAPER, [[70 - w * 0.4, y], [292 + w, y], [298 + w, y + 14], [66 - w * 0.4, y + 14]]);
    poly(c, K, [[66 - w * 0.4, y + 13], [298 + w, y + 13], [302 + w, y + 38], [62 - w * 0.4, y + 38]]);
    poly(c, AMBER, [[110 - w * 0.2, y + 2], [180 + w * 0.3, y + 2], [184 + w * 0.3, y + 12], [108 - w * 0.2, y + 12]]);
  }
  stroke(c, K, 14, [[322, 330], [380, 470], [436, 640]], "firme"); stroke(c, BLUE, 4, [[318, 330], [376, 470], [430, 632]], "firme");
  for (let i = 0; i < 5; i++) line(c, K, 7, 336 + i * 24, 368 + i * 62, 336 + i * 24, 470 + i * 48, i);
}

function window_(c: Ctx, x: number) {
  box(c, PAPER, x, 116, 170, 92, 10);
  poly(c, BLUE, [[x + 8, 124], [x + 162, 124], [x + 162, 150], [x + 8, 164]]);
  line(c, K, 8, x + 58, 116, x + 58, 208); line(c, K, 8, x + 114, 116, x + 114, 208);
  // pies que pasan por la acera
  fill(c, K, [[x + 74, 120, 1], [x + 92, 120, 1], [x + 90, 182, 1], [x + 108, 194], [x + 106, 202, 1], [x + 70, 202, 1]]);
}

function filing(c: Ctx, x: number) {
  fill(c, K, [[x + 118, 372, 1], [x + 154, 390, 1], [x + 154, 660, 1], [x + 118, 676, 1]]);
  for (let i = 0; i < 3; i++) { box(c, ink(0, 0.3, 0.3), x, 370 + i * 100, 124, 100, 6, i); poly(c, PAPER, [[x + 36, 392 + i * 100], [x + 88, 392 + i * 100], [x + 88, 412 + i * 100], [x + 36, 412 + i * 100]]); line(c, K, 9, x + 42, 436 + i * 100, x + 82, 436 + i * 100, i); }
}

function phone(c: Ctx, x: number, y: number, k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k);
  fill(c, K, [[-4, 60, 1], [16, 26], [84, 26], [104, 60, 1], [100, 72, 1], [0, 72, 1]]);
  fill(c, K, [[-14, 22], [-6, 2], [50, -8], [106, 2], [114, 22], [94, 32, 1], [86, 16], [50, 10], [14, 16], [6, 32, 1]]);
  c.strokeStyle = AMBER; c.lineWidth = 5; c.beginPath(); c.arc(50, 47, 14, 0, 7); c.stroke();
  stroke(c, AMBER, 5, [[2, 8], [50, -2], [98, 8]]);
  c.restore();
}
export { phone };

function ruthDesk(c: Ctx) {
  const x = 1180;
  // Ruth detrás de la mesa
  c.save(); c.translate(x + 26, 216); c.scale(0.44, 0.44); ruth(c, { mood: "seco", tilt: -0.03 }); c.restore();
  // mesa
  poly(c, K, [[x - 6, 520], [x + 470, 512], [x + 500, 700], [x + 10, 700]]);
  fill(c, ink(0, 0.75, 0.25), [[x - 30, 494, 1], [x + 484, 484, 1], [x + 508, 516, 1], [x - 44, 528, 1]]);
  line(c, K, 7, x - 30, 494, x + 484, 484); line(c, K, 9, x - 44, 528, x + 508, 516); line(c, K, 6, x + 484, 484, x + 508, 516); line(c, K, 6, x - 30, 494, x - 44, 528);
  poly(c, ink(0, 0.75, 0.25), [[x + 14, 540], [x + 130, 538], [x + 134, 690], [x + 24, 690]]); line(c, K, 6, x + 16, 590, x + 131, 588); line(c, K, 6, x + 20, 640, x + 132, 638);
  for (const y of [562, 612, 662]) line(c, K, 8, x + 60, y, x + 92, y);
  terminal(c, x + 306, 360, 0.86);
  phone(c, x - 6, 446, 0.8);
  // flexo
  stroke(c, K, 10, [[x + 262, 492], [x + 250, 420], [x + 282, 356]], "firme"); fill(c, K, [[x + 222, 494], [x + 262, 484], [x + 300, 494], [x + 262, 502]]);
  fill(c, AMBER, [[x + 262, 350, 1], [x + 284, 330], [x + 312, 336], [x + 330, 372, 1], [x + 250, 392, 1]]); c.strokeStyle = K; c.lineWidth = 6; c.stroke(closed([[x + 262, 350, 1], [x + 284, 330], [x + 312, 336], [x + 330, 372, 1], [x + 250, 392, 1]]));
  // papeles
  for (let i = 0; i < 4; i++) { poly(c, PAPER, [[x + 100, 490 - i * 6], [x + 176, 486 - i * 6], [x + 184, 496 - i * 6], [x + 100, 500 - i * 6]]); line(c, K, 3.5, x + 100, 500 - i * 6, x + 184, 496 - i * 6, i); }
}

export interface Spot { id: string; x: number; y: number; r: number; name: string }
export const SPOTS: Spot[] = [
  { id: "poster", x: 716, y: 270, r: 110, name: "el póster" }, { id: "chalk", x: 998, y: 240, r: 160, name: "la pizarra" },
  { id: "ruth", x: 1330, y: 370, r: 85, name: "Ruth" }, { id: "ruth-terminal", x: 1560, y: 430, r: 85, name: "la mesa de Ruth" },
  { id: "calendar", x: 1776, y: 240, r: 120, name: "el calendario" }, { id: "printer", x: 1890, y: 520, r: 130, name: "la impresora" }, { id: "tapes", x: 2290, y: 400, r: 230, name: "las cintas" },
];

/** Dibuja el sótano iluminado. */
export function room(c: Ctx, withSam = false) {
  wall(c);
  stairs(c); window_(c, 420); filing(c, 480); poster(c, 640, 160); chalkboard(c, 860, 116);
  // sombra grande de la mesa en la pared
  fill(c, K, [[1500, 640, 1], [1520, 330], [1580, 250], [1640, 290], [1676, 420], [1690, 640, 1]]);
  calendar(c, 1704, 132, 1.1);
  ruthDesk(c);
  // mesa de la impresora
  fill(c, K, [[2010, 640, 1], [2016, 440], [2050, 400], [2068, 640, 1]]);
  printer(c, 1756, 450, 0.86, 0.55);
  fill(c, ink(0, 0.75, 0.25), [[1724, 548, 1], [2056, 540, 1], [2074, 566, 1], [1714, 576, 1]]); line(c, K, 7, 1724, 548, 2056, 540); line(c, K, 10, 1714, 576, 2074, 566);
  for (const x of [1732, 2046]) line(c, K, 16, x, 572, x + 2, 706);
  poly(c, K, [[1760, 640], [2036, 634], [2036, 700], [1764, 700]]);
  vax(c, 2060);
  // sombras en el suelo
  for (const [a, b, y] of [[1190, 1730, 700], [1730, 2090, 704], [2060, 2600, 672], [480, 650, 672]]) fill(c, K, [[a, y - 6, 1], [b, y - 8, 1], [b + 60, y + 22], [b - 40, y + 40], [(a + b) / 2, y + 26], [a + 40, y + 34]]);
  if (withSam) { c.save(); c.translate(196, 560); c.scale(0.82, 0.82); samStanding(c); c.restore(); }
}

/** Versión nocturna: el azul lo cubre todo y se va el ámbar. */
export function night(src: HTMLCanvasElement) {
  const [cv, c] = canvas(src.width, src.height);
  c.drawImage(src, 0, 0);
  c.globalCompositeOperation = "multiply"; c.fillStyle = "rgb(255,0,255)"; c.fillRect(0, 0, cv.width, cv.height);
  c.globalCompositeOperation = "lighten"; c.fillStyle = "rgb(0,0,255)"; c.fillRect(0, 0, cv.width, cv.height);
  return cv;
}
