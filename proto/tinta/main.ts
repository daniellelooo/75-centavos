// "Tinta": la primera misión contada como una página de cómic que se arma sola.
import "@fontsource/vt323/latin-400.css";
import type { EditorView } from "codemirror";
import { EFFECT, execute, M1, PICKUP, type Line } from "../shared/core";
import { findMission } from "../../src/game/missions";
import { Press } from "./press";
import { AMBER, BLUE, DRY, canvas, clip, closed, fill, ink, K, line, PAPER, poly, rng, stroke, type Ctx, type P } from "./ink";
import { ruth, sam, samBack, type Mood, type Pose } from "./cast";
import { calendar, night, phone, printer, reel, RH, room, RW, SPOTS, type Spot } from "./room";
import { balloon, layout, text, word, wordWidth } from "./letters";
import { editor } from "./editor";
import * as snd from "./sound";

const q = new URLSearchParams(location.search);
const AUTO = q.get("auto") === "1";
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const VW = 1440, VH = 810;
const papel = document.getElementById("papel") as HTMLCanvasElement;
const capa = document.getElementById("capa") as HTMLDivElement;
const lectura = document.getElementById("lectura") as HTMLDivElement;
const press = new Press(papel);
const [plate, ctx] = canvas(1, 1);
let S = 1, OX = 0, OY = 0, D = 1;
function resize() {
  D = Math.min(2, Math.max(1.5, devicePixelRatio));
  plate.width = Math.round(innerWidth * D); plate.height = Math.round(innerHeight * D);
  S = Math.min(innerWidth / VW, innerHeight / VH); OX = (innerWidth - VW * S) / 2; OY = (innerHeight - VH * S) / 2;
  capa.style.setProperty("--s", String(S)); capa.style.left = `${OX}px`; capa.style.top = `${OY}px`;
}
addEventListener("resize", resize);
resize();

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const say = (t: string) => { lectura.textContent = t; };
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
let T = 0;

// ---------------------------------------------------------------- láminas ya dibujadas
const RS = 1.6;
const [lit, lc] = canvas(RW * RS, RH * RS); lc.scale(RS, RS); room(lc);
const dark = night(lit);
const [litSam, lsc] = canvas(1000 * RS, RH * RS); lsc.scale(RS, RS); room(lsc, true);
const once = (w: number, h: number, z: number, f: (c: Ctx) => void) => { const [cv, c] = canvas(w * z, h * z); c.scale(z, z); f(c); return cv; };
const back = once(600, 800, 1.6, (c) => samBack(c, ink(0, 0, 1)));

/** Un busto vivo: se redibuja cuando cambia el gesto, a saltos, como animación hecha a mano. */
class Bust {
  private cv: HTMLCanvasElement; private c: Ctx; private key = "";
  private next = 0; private blink = 0;
  constructor(private who: "ruth" | "sam", private z: number, private blue = false) { [this.cv, this.c] = canvas(680 * z, 800 * z); this.next = 1200 + Math.random() * 2500; }
  draw(c: Ctx, x: number, y: number, k: number, p: Pose, sway = 1) {
    if (T > this.next) { this.blink = T + 130; this.next = T + 2200 + Math.random() * 3200; }
    const st = Math.floor(T / 170);
    const pose = { ...p, blink: T < this.blink, tilt: (p.tilt ?? 0) + (CALM ? 0 : Math.round(Math.sin(st * 0.22) * 4) / 4 * 0.014 * sway), dy: (p.dy ?? 0) + (CALM ? 0 : Math.round(Math.sin(st * 0.3)) * 1.5 * sway) };
    const key = JSON.stringify(pose);
    if (key !== this.key) {
      this.key = key; const g = this.c;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(this.z, 0, 0, this.z, 40 * this.z, 20 * this.z);
      (this.who === "ruth" ? ruth : sam)(g, pose);
      if (this.blue) { const n = night(this.cv); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.drawImage(n, 0, 0); g.globalCompositeOperation = "source-over"; }
    }
    c.drawImage(this.cv, x - 40 * k, y - 20 * k, 680 * k, 800 * k);
  }
}

// ---------------------------------------------------------------- viñetas
interface Panel { pts: [number, number][]; draw: (c: Ctx, t: number) => void; over?: (c: Ctx, t: number) => void; born: number; from?: [number, number]; frame?: boolean }
let panels: Panel[] = [];
let under: ((c: Ctx) => void) | null = null, above: ((c: Ctx) => void) | null = null;
const cam = { x: 0, y: 0, z: 1 };
let flood = 0, floodTo = 0, floodAt: [number, number] = [VW / 2, VH / 2], shake = 0;
const box = (x: number, y: number, w: number, h: number, a = 0, b = 0, d = 0, e = 0): [number, number][] => [[x, y + a], [x + w, y + b], [x + w + d, y + h], [x + e, y + h]];
function add(p: Omit<Panel, "born">, sound = true) { const n = { ...p, born: T }; panels.push(n); if (sound) snd.sfx("papel"); return n; }

function frame(t: number) {
  T = t;
  const c = ctx;
  c.setTransform(D, 0, 0, D, 0, 0);
  c.fillStyle = PAPER; c.fillRect(0, 0, innerWidth, innerHeight);
  const sh = shake > 0 && !CALM ? shake : 0; shake = Math.max(0, shake - 0.6);
  const jx = sh * Math.sin(t * 0.09), jy = sh * Math.cos(t * 0.11);
  c.setTransform(D * S * cam.z, 0, 0, D * S * cam.z, D * (OX + (jx - cam.x * cam.z) * S), D * (OY + (jy - cam.y * cam.z) * S));
  under?.(c);
  for (const p of panels) {
    const age = CALM ? 1 : (T - p.born) / 340, e = ease(age), f = p.from ?? [0, 60];
    c.save();
    c.translate(f[0] * (1 - e), f[1] * (1 - e));
    if (age < 1) { const [x, y] = [(p.pts[0][0] + p.pts[2][0]) / 2, (p.pts[0][1] + p.pts[2][1]) / 2]; c.translate(x, y); c.rotate((1 - e) * 0.05); c.scale(0.86 + 0.14 * e, 0.86 + 0.14 * e); c.translate(-x, -y); }
    const path = new Path2D(); p.pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath();
    c.save(); c.clip(path); c.fillStyle = PAPER; c.fill(path); p.draw(c, T - p.born); c.restore();
    if (p.frame !== false) p.pts.forEach((a, i) => { const b = p.pts[(i + 1) % 4]; line(c, K, [6, 7.5, 6.5, 5.5][i], a[0], a[1], b[0], b[1], i + a[0]); });
    c.restore();
  }
  for (const p of panels) if (p.over) { c.save(); p.over(c, T - p.born); c.restore(); }
  above?.(c);
  flood += (floodTo - flood) * (CALM ? 1 : 0.07); if (floodTo === 0 && flood < 3) flood = 0;
  press.print(plate, D, { boil: CALM ? 1 : Math.floor(t / 210) % 5 + 1, flood, floodAt: [OX + floodAt[0] * S, OY + floodAt[1] * S], mis: 1 });
  requestAnimationFrame(frame);
}

// globos y cartelas: se dibujan una vez y aparecen con un golpe
interface Sticker { cv: HTMLCanvasElement; born: number; ax: number; ay: number; r: [number, number, number, number] }
/** r: la zona de la página que ocupa, para no guardar una lámina entera por globo. */
function sticker(ax: number, ay: number, r: [number, number, number, number], f: (c: Ctx) => void): Sticker {
  return { cv: once(r[2], r[3], 2 * Math.min(1, Math.max(0.75, S)), (c) => { c.translate(-r[0], -r[1]); f(c); }), born: T, ax, ay, r };
}
function stick(c: Ctx, s: Sticker) {
  const k = CALM ? 1 : Math.min(1, (T - s.born) / 170), z = k < 1 ? 0.7 + 0.36 * k : 1;
  c.save(); c.translate(s.ax, s.ay); c.scale(z, z); c.drawImage(s.cv, s.r[0] - s.ax, s.r[1] - s.ay, s.r[2], s.r[3]); c.restore();
}
let dry = false;
const bubble = (t: string, x: number, y: number, max: number, tail: [number, number] | null, size = 19, code = false) => {
  say(t);
  const b = layout(t, max, { size, code }), w = b.w / 2 + size * 2.15 + 12, h = b.h / 2 + size * 1.5 + 12, [tx, ty] = tail ?? [x, y];
  const x0 = Math.min(x - w, tx - 10), y0 = Math.min(y - h, ty - 10);
  return sticker(tx, ty, [x0, y0, Math.max(x + w, tx + 10) - x0, Math.max(y + h, ty + 10) - y0], (c) => { balloon(c, t, x, y, max, tail, { size, code }, dry ? DRY : PAPER); });
};
function capBox(c: Ctx, t: string, x: number, y: number, max: number, size = 18, col = AMBER) {
  const o = { size }, b = layout(t, max, o), w = b.w + size * 1.8, h = b.h + size * 1.7;
  poly(c, K, [[x + 5, y + 6], [x + w + 6, y + 5], [x + w + 6, y + h + 6], [x + 6, y + h + 5]]);
  poly(c, col, [[x, y], [x + w, y - 2], [x + w + 1, y + h], [x - 1, y + h + 1]]);
  line(c, K, 4, x, y, x + w, y - 2); line(c, K, 4, x + w, y - 2, x + w + 1, y + h); line(c, K, 4, x + w + 1, y + h, x - 1, y + h + 1); line(c, K, 4, x - 1, y + h + 1, x, y);
  text(c, t, x + size * 0.9, y + size * 0.85, max, o, "l");
}
const caption = (t: string, x: number, y: number, max: number, size = 18, col = AMBER) => { say(t); const b = layout(t, max, { size }); return sticker(x, y, [x - 8, y - 10, b.w + size * 1.8 + 24, b.h + size * 1.7 + 26], (c) => capBox(c, t, x, y, max, size, col)); };
/** Onomatopeya: letras gordas con sombra corrida. */
function boom(c: Ctx, t: string, x: number, y: number, size: number, rot: number, col = AMBER, arc = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  for (const [w, dx, dy, k] of [[0.5, 7, 9, K], [0.46, 0, 0, K], [0.24, 0, 0, col]] as const) {
    let px = 0;
    [...t].forEach((ch, i) => { const z = size * (1 + 0.13 * Math.sin(i * 2.1 + 1)), yy = -Math.sin((i / Math.max(1, t.length - 1)) * Math.PI) * arc; word(c, ch, px + dx, yy + dy + (i % 2) * size * 0.08 - (z - size) / 2, { size: z, weight: w, color: k, seed: i, jitter: 2 }); px += wordWidth(ch, { size: z }) + size * 0.36; });
  }
  c.restore();
}

// ---------------------------------------------------------------- avanzar
let wake: (() => void) | null = null;
function advance() { snd.start(); const w = wake; if (w) { wake = null; w(); } }
function turn(auto: number) { return new Promise<void>((r) => { wake = r; if (AUTO) setTimeout(() => { if (wake === r) { wake = null; r(); } }, auto * 0.62); }); }
const mouse = { x: VW * 0.3, y: VH * 0.5, down: false };
window.addEventListener("pointermove", (e: PointerEvent) => { mouse.x = (e.clientX - OX) / S; mouse.y = (e.clientY - OY) / S; });
let onClick: (() => void) | null = null, onKey: ((e: KeyboardEvent) => void) | null = null;
window.addEventListener("pointerdown", (e: PointerEvent) => {
  if ((e.target as HTMLElement).closest("#capa .ui")) return;
  mouse.x = (e.clientX - OX) / S; mouse.y = (e.clientY - OY) / S;
  snd.start(); if (wake) advance(); else onClick?.();
});
window.addEventListener("keydown", (e: KeyboardEvent) => {
  if ((e.target as HTMLElement).closest?.("#capa .ui")) return;
  if (e.key === "m" || e.key === "M") { snd.toggle(); return; }
  if (wake && [" ", "Enter", "ArrowRight"].includes(e.key)) { e.preventDefault(); advance(); } else onKey?.(e);
});
const go = (c: Ctx, x: number, y: number) => { const d = CALM ? 0 : Math.round(Math.sin(T / 160)) * 3; c.save(); c.translate(x + d, y); fill(c, DRY, [[-20, 1], [10, -27], [42, 1], [10, 29]]); c.strokeStyle = K; c.lineWidth = 4; c.stroke(closed([[-20, 1], [10, -27], [42, 1], [10, 29]])); fill(c, K, [[-6, -17, 1], [28, 2], [-6, 19, 1], [2, 1]]); fill(c, AMBER, [[1, -8, 1], [18, 1], [1, 10, 1], [6, 1]]); c.restore(); };

// ---------------------------------------------------------------- portada
async function cover() {
  const s = new Bust("sam", 1.9), r = new Bust("ruth", 1.9, true);
  const title = once(VW, VH, 2, (c) => {
    const o = (sz: number, col: string, w = 0.25) => ({ size: sz, weight: w, color: col, jitter: 0.6, seed: 3 });
    for (const [dx, dy, col] of [[9, 11, AMBER], [0, 0, PAPER]] as const) { word(c, "75", 78 + dx, 96 + dy, { ...o(292, col, 0.235), gap: 0.24 }); word(c, "CENTAVOS", 82 + dx * 0.7, 452 + dy * 0.7, { ...o(112, col, 0.22), gap: 0.24 }); }
    word(c, "BERKELEY, 1986", 86, 624, { size: 27, color: AMBER, weight: 0.14 });
  });
  const skyline = once(VW, VH, 1.5, (c) => {
    c.fillStyle = K; c.fillRect(0, 0, VW, VH);
    // disco ámbar: la moneda, y también la luz de la pantalla
    const pts: P[] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283; pts.push([1010 + Math.cos(a) * (372 + 5 * Math.sin(i * 3)), 392 + Math.sin(a) * (372 + 5 * Math.cos(i * 2))]); }
    fill(c, AMBER, pts);
    clip(c, closed(pts), () => { for (let i = 0; i < 30; i++) line(c, K, 2 + i * 0.75, 600, 770 - i * 21 + i * i * 0.18, 1420, 770 - i * 21 + i * i * 0.18, i); });
  });
  under = (c) => {
    const px = CALM ? 0 : (mouse.x / VW - 0.5), py = CALM ? 0 : (mouse.y / VH - 0.5), e = ease(T / 900);
    c.fillStyle = K; c.fillRect(-2000, -2000, 6000, 6000);
    c.drawImage(skyline, -px * 14, -py * 10, VW, VH);
    r.draw(c, 960 - px * 26 + (1 - e) * 120, 14 - py * 14, 1.04, { mood: "seco", tilt: 0.04, look: -0.6 });
    s.draw(c, 672 - px * 52 - (1 - e) * 160, 70 - py * 26, 1.02, { mood: "decidido", tilt: 0.05, dx: 8, dy: 6, look: px * 1.4 });
    c.drawImage(title, -px * 20, -py * 10, VW, VH);
    if (Math.floor(T / 600) % 4 !== 3) { c.save(); c.translate(86, 712); word(c, "HAZ CLIC PARA ABRIR LA PRIMERA PÁGINA", 0, 0, { size: 19, color: PAPER, weight: 0.13 }); c.restore(); }
  };
  say("75 Centavos. Berkeley, 1986. Haz clic o pulsa Intro para empezar.");
  await turn(2300);
  snd.sfx("papel");
  // la portada se levanta como una hoja
  const old = under, t0 = T;
  if (!CALM) { under = (c) => { const k = ease((T - t0) / 480); c.save(); c.translate(-k * 1700, k * 60); c.rotate(-k * 0.08); old!(c); c.restore(); }; await sleep(360); }
  under = null;
}

// ---------------------------------------------------------------- página del encargo
function doorLight(c: Ctx) { const p = new Path2D(); p.moveTo(84, 110); p.lineTo(280, 110); p.lineTo(330, 640); p.lineTo(760, 900); p.lineTo(-40, 900); p.lineTo(40, 640); p.closePath(); c.clip(p); }
async function briefing() {
  const [b1, b2, b3] = M1.briefing;
  const rA = new Bust("ruth", 1.5), rB = new Bust("ruth", 2.2), sA = new Bust("sam", 2);
  const st: Sticker[] = [];
  above = (c) => { for (const s of st) stick(c, s); if (wake) go(c, 1384, 768); };
  // 1: el sótano y Sam en la puerta
  add({ pts: box(26, 24, 916, 336, 0, 0, -22), from: [-80, 0], draw: (c, t) => {
    const k = 0.62, pan = CALM ? 0 : Math.min(60, t * 0.006);
    c.save(); c.translate(26, 24); c.translate(-20 - pan, -60);
    c.save(); c.scale(k, k); c.drawImage(dark, 0, 0, RW, RH); c.save(); doorLight(c); c.drawImage(litSam, 0, 0, 1000, RH); c.restore();
    c.save(); const lp = closed([[1236, 170], [1420, 180], [1530, 320, 1], [1760, 540], [1700, 760], [1300, 790], [1080, 640], [1110, 400]]); c.clip(lp); c.drawImage(lit, 0, 0, RW, RH); c.restore(); c.restore();
    c.restore();
    // silueta de tubería y sombra en primer plano
    poly(c, K, [[26, 24], [960, 24], [960, 34], [26, 44]]);
  } });
  st.push(caption("Berkeley, agosto de 1986.", 560, 48, 400, 19));
  await sleep(AUTO ? 700 : 850);
  // 2: Ruth
  add({ pts: box(958, 24, 456, 440, 0, 0, 0, -28), from: [90, 0], draw: (c) => {
    c.fillStyle = BLUE; c.fillRect(900, 0, 540, 480);
    fill(c, K, [[1210, 24, 1], [1420, 24, 1], [1420, 480, 1], [1300, 480, 1], [1270, 300]]);
    fill(c, AMBER, [[900, 24, 1], [1040, 24, 1], [970, 480, 1], [900, 480, 1]]);
    rA.draw(c, 990, 128, 0.78, { mood: "sonrie", tilt: -0.05, dx: -4 });
  } });
  await sleep(260);
  st.push(bubble(b1.text, 1186, 100, 390, [1120, 196]));
  await turn(2100);
  // 3: las cintas que cobran cada segundo
  add({ pts: box(26, 376, 560, 410, 0, 0, 34, 0), from: [0, 90], draw: (c, t) => {
    c.fillStyle = BLUE; c.fillRect(0, 360, 640, 460);
    fill(c, K, [[0, 360, 1], [640, 360, 1], [640, 470, 1], [0, 560, 1]]);
    const a = CALM ? 0.4 : Math.floor(t / 90) * 0.13;
    reel(c, 170, 690, 150, a); reel(c, 470, 742, 122, a * 1.2);
    stroke(c, K, 13, [[20, 830], [40, 620], [170, 534], [330, 610], [470, 616], [600, 700]], "firme"); stroke(c, AMBER, 5, [[20, 826], [42, 622], [170, 538], [330, 614], [470, 620], [600, 704]], "firme");
  } });
  await sleep(260);
  st.push(bubble(b2.text, 300, 462, 470, null));
  await turn(2300);
  // 4: los ojos de Sam; 5: Ruth se acerca y rompe el marco
  add({ pts: box(604, 376, 330, 150, 0, 0, -4, 12), from: [0, 90], draw: (c) => { c.fillStyle = AMBER; c.fillRect(560, 360, 420, 240); sA.draw(c, 460, 110, 1.06, { mood: "duda", tilt: 0, look: 1.2 }, 0.4); } });
  await sleep(330);
  add({ pts: box(620, 542, 794, 244, 0, -62, 0, 21), from: [100, 60], draw: (c) => {
    c.fillStyle = K; c.fillRect(560, 440, 900, 400);
    fill(c, BLUE, [[1010, 470, 1], [1430, 470, 1], [1430, 800, 1], [1130, 800, 1]]);
    rB.draw(c, 960, 372, 0.98, { mood: "seco", tilt: 0.03, look: -0.8 });
  } });
  await sleep(260);
  st.push(bubble(b3.text, 836, 662, 330, [1068, 690]));
  await turn(2700);
}

// ---------------------------------------------------------------- buscar en el sótano
function paperBill(c: Ctx) {
  poly(c, K, [[12, 14], [402, 8], [412, 512], [20, 520]]); poly(c, PAPER, [[0, 0], [390, -4], [398, 500], [6, 506]]);
  line(c, K, 5, 0, 0, 390, -4); line(c, K, 7, 390, -4, 398, 500); line(c, K, 7, 398, 500, 6, 506); line(c, K, 5, 6, 506, 0, 0);
  const [head, total] = PICKUP.doc!.body.split("\n");
  poly(c, BLUE, [[22, 24], [368, 21], [369, 92], [23, 95]]);
  text(c, PICKUP.doc!.title, 196, 36, 330, { size: 21, color: PAPER, weight: 0.15 });
  text(c, head, 30, 122, 330, { size: 19 }, "l");
  const r = rng(5); for (let i = 0; i < 9; i++) { line(c, K, 4, 32, 200 + i * 20, 32 + 90 + r() * 110, 200 + i * 20, i); line(c, K, 4, 318 - r() * 20, 200 + i * 20, 362, 199 + i * 20, i); }
  line(c, K, 5, 28, 392, 366, 389); poly(c, AMBER, [[24, 404], [372, 401], [373, 470], [25, 473]]);
  word(c, total.split(" ")[0], 34, 424, { size: 27, weight: 0.17 }); word(c, "$2387.50", 196, 420, { size: 33, weight: 0.18 });
}
const bill = once(430, 540, 2, (c) => { c.translate(8, 12); paperBill(c); });
/** El pulgar de Sam sobre el papel, con puño de camisa y manga. Origen en la yema. */
function hand(c: Ctx) {
  const sleeve: P[] = [[96, 196, 1], [190, 118, 1], [330, 250], [440, 420, 1], [250, 460, 1], [150, 320]];
  fill(c, ink(0, 0.55, 0.42), sleeve); c.lineJoin = "round"; c.strokeStyle = K; c.lineWidth = 7; c.stroke(closed(sleeve));
  fill(c, K, [[96, 196, 1], [128, 214], [200, 330], [290, 460, 1], [250, 460, 1], [150, 320]]);
  const cuff: P[] = [[78, 176, 1], [170, 96, 1], [200, 128, 1], [106, 212, 1]];
  const palm: P[] = [[-20, -4], [-6, -24], [18, -24], [42, 2], [66, 26], [112, 40], [150, 74], [168, 104, 1], [96, 172, 1], [58, 146], [32, 104], [14, 56], [-10, 26]];
  fill(c, PAPER, palm); c.lineWidth = 6; c.stroke(closed(palm));
  // media mano en sombra
  fill(c, K, [[-10, 28, 1], [10, 34], [34, 66], [62, 98], [104, 118], [128, 142, 1], [96, 172, 1], [58, 146], [32, 104], [14, 56]]);
  // uña y pliegues
  c.lineWidth = 3.5; c.stroke(closed([[-13, -8], [-2, -19], [13, -15], [15, -2], [0, 4]]));
  stroke(c, K, 4, [[34, 14], [42, 22], [42, 34]]); stroke(c, K, 5, [[92, 44], [84, 62], [88, 80]]);
  fill(c, PAPER, cuff); c.lineWidth = 6; c.stroke(closed(cuff));
}

async function search() {
  const k = VH / RH, span = RW * k - VW;
  let cx = 0, lx = 260, ly = 420, key = -1, tx = 300, ty = 440, focus: Spot | null = null, busy = false;
  let inset: { panels: number; st: Sticker[] } | null = null;
  const label = new Map(SPOTS.map((s) => [s.id, once(300, 46, 2, (c) => { const w = wordWidth(s.name, { size: 18 }); poly(c, PAPER, [[150 - w / 2 - 14, 3], [150 + w / 2 + 14, 1], [150 + w / 2 + 12, 42], [150 - w / 2 - 12, 43]]); word(c, s.name, 150 - w / 2, 12, { size: 18 }); })]));
  const start = T, z0 = 0.62;
  panels = []; 
  under = (c) => {
    // la cámara entra en la primera viñeta
    const e = CALM ? 1 : ease((T - start) / 800);
    if (key < 0 && !AUTO && !busy) { tx = mouse.x + cx; ty = mouse.y; }
    const goal = busy ? cx : key >= 0 || AUTO ? Math.max(0, Math.min(span, tx - VW / 2)) : Math.max(0, Math.min(span, ((mouse.x - 120) / (VW - 240)) * span));
    cx += (goal - cx) * (CALM ? 1 : 0.055);
    lx += (tx - lx) * 0.16; ly += (ty - ly) * 0.16;
    c.save();
    if (e < 1) { const z = (z0 / k) + (1 - z0 / k) * e; c.beginPath(); c.rect(26 * (1 - e), 24 * (1 - e), 916 + (VW - 916) * e, 336 + (VH - 336) * e); c.clip(); c.translate(6 * (1 - e), -36 * (1 - e)); c.scale(z, z); }
    c.save(); c.translate(-cx, 0); c.scale(k, k);
    c.drawImage(dark, 0, 0, RW, RH);
    const w = (cx: number, cy: number, r: number, n = 15) => { const p: P[] = []; const s = CALM ? 0 : Math.floor(T / 140); for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, q = r * (1 + 0.055 * Math.sin(i * 2.4 + s * 1.3)); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.94]); } return p; };
    const spot = w(lx / k, ly / k, 190);
    // borde negro de la luz, más gordo por un lado
    c.save(); c.translate(7, 9); c.strokeStyle = K; c.lineWidth = 12; c.stroke(closed(spot)); c.restore();
    const m = new Path2D(); m.addPath(closed(spot));
    m.addPath(closed([[1250, 180], [1420, 200], [1520, 330, 1], [1560, 500], [1480, 540], [1180, 540], [1110, 480], [1150, 300]]));
    const door = new Path2D("M84 110 L280 110 L330 640 L700 900 L-40 900 L40 640 Z"); m.addPath(door);
    c.save(); c.clip(m, "nonzero"); c.drawImage(lit, 0, 0, RW, RH); c.restore();
    c.restore();
    // primer plano: Sam de espaldas y una tubería, más rápidos que el fondo
    c.save(); c.translate(-cx * 0.16, 0);
    c.drawImage(back, 90 + (lx - cx) * 0.05, 462 + (CALM ? 0 : Math.round(Math.sin(T / 420)) * 2), 330, 440); c.restore();
    c.save(); c.translate(1330 - cx * 1.7, 0); c.fillStyle = K; c.fillRect(0, -20, 48, 900); c.fillStyle = BLUE; c.fillRect(8, -20, 6, 900); c.fillStyle = K; c.fillRect(-10, 150, 68, 34); c.restore();
    c.restore();
    if (e < 1) return;
    if (!busy) {
      const wx = lx / k, wy = ly / k;
      focus = SPOTS.filter((s) => Math.hypot(s.x - wx, s.y - wy) < s.r + 40).sort((a, b) => Math.hypot(a.x - wx, a.y - wy) / a.r - Math.hypot(b.x - wx, b.y - wy) / b.r)[0] ?? null;
      if (focus) c.drawImage(label.get(focus.id)!, lx - cx - 150, Math.min(ly + 172, 740), 300, 46);
      papel.style.cursor = focus ? "pointer" : "default";
    }
  };
  let goalSt: Sticker | null = null;
  above = (c) => { if (goalSt) stick(c, goalSt); if (inset) for (const s of inset.st) stick(c, s); if (wake) go(c, 1384, 768); };
  await sleep(CALM ? 0 : 850);
  goalSt = caption(PICKUP.search!.goal, 34, 30, 620, 20);
  if (AUTO) { tx = 1000 * k; ty = 300; }

  const face = { ruth: new Bust("ruth", 1.5), sam: new Bust("sam", 1.5) };
  const crops: Record<string, [number, number, number]> = { printer: [1890, 500, 1.35], "ruth-terminal": [1560, 440, 1.6], tapes: [2240, 360, 1.05], chalk: [1056, 240, 1.35], poster: [716, 270, 1.5], ruth: [1360, 380, 1.5] };
  const look = async (s: Spot) => {
    busy = true; wake = null; snd.sfx("clic");
    const lines: Line[] = s.id === "calendar" ? PICKUP.lines : s.id === "ruth" ? PICKUP.search!.ask : PICKUP.search!.misses[s.id];
    inset = { panels: 0, st: [] };
    const found = s.id === "calendar";
    if (found) {
      add({ pts: box(70, 84, 560, 640, 0, 14, -30, 10), from: [-120, 20], draw: (c, t) => {
        c.fillStyle = K; c.fillRect(40, 60, 640, 700); fill(c, ink(0, 0.13), [[40, 60, 1], [680, 60, 1], [560, 760, 1], [40, 760, 1]]);
        c.save(); c.translate(120, 128); c.scale(2.7, 2.7); calendar(c, 0, 0); c.restore();
        const u = ease((t - 500) / 900); c.drawImage(bill, 330 - 10 * u, 480 - 150 * u, 300, 377);
        c.save(); c.translate(568 - 10 * u, 610 - 150 * u); hand(c); c.restore();
      } });
      snd.sfx("papel");
      inset.st.push(caption(lines[0].text, 92, 646, 470, 19)); await turn(2300);
      add({ pts: box(648, 98, 720, 612, 0, -18, 0, -30), from: [120, 20], draw: (c) => {
        c.fillStyle = BLUE; c.fillRect(600, 60, 800, 700); fill(c, K, [[600, 60, 1], [900, 60, 1], [820, 760, 1], [600, 760, 1]]);
        c.save(); c.translate(1010, 236); c.rotate(0.06); c.drawImage(bill, 0, 0, 350, 440); c.restore();
        c.save(); c.translate(1296, 402); c.scale(1.15, 1.15); hand(c); c.restore();
        face.sam.draw(c, 610, 186, 0.8, { mood: "sonrie", tilt: 0.07, dx: 8, dy: 6, look: 1 });
      } });
      await sleep(260); inset.st.push(bubble(lines[1].text, 1010, 160, 520, [892, 266], 21)); snd.sfx("acierto"); await turn(2600);
      return true;
    }
    const L = lines[0], who = L.who === "ruth" ? "ruth" : "sam", [wx, wy, z] = crops[s.id];
    const right = s.x * k - cx < VW / 2, ox = right ? 560 : 60;
    if (s.id !== "ruth") add({ pts: box(ox, 176, 300, 460, 0, 12, -26, 0), from: [0, 120], draw: (c) => { c.save(); c.translate(ox + 140 - wx * z, 406 - wy * z); c.scale(z, z); c.drawImage(lit, 0, 0, RW, RH); c.restore(); } });
    await sleep(120);
    add({ pts: box(ox + 316, 188, 500, 444, 0, -14, 0, -26), from: [90, 60], draw: (c) => {
      c.fillStyle = who === "ruth" ? BLUE : AMBER; c.fillRect(ox + 260, 150, 600, 520);
      fill(c, K, [[ox + 560, 150, 1], [ox + 860, 150, 1], [ox + 860, 680, 1], [ox + 640, 680, 1]]);
      face[who].draw(c, ox + 370, 268, 0.74, { mood: (L.mood === "alegre" ? "sonrie" : "duda") as Mood, tilt: who === "ruth" ? -0.05 : 0.06, dx: who === "ruth" ? -4 : 8 });
    } });
    await sleep(200); inset.st.push(bubble(L.text, ox + 566, 226, 380, [ox + (who === "ruth" ? 540 : 590), 326])); await turn(1900);
    panels = []; inset = null; busy = false; snd.sfx("papel");
    return false;
  };

  return new Promise<void>((done) => {
    const pick = async () => { if (busy || !focus) return; if (await look(focus)) { onClick = onKey = null; papel.style.cursor = ""; done(); } };
    onClick = () => { if (key >= 0) { key = -1; tx = mouse.x + cx; ty = mouse.y; const wx = tx / k, wy = ty / k; focus = SPOTS.find((s) => Math.hypot(s.x - wx, s.y - wy) < s.r + 20) ?? null; } void pick(); };
    onKey = (e) => {
      const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
      if (d && !busy) { e.preventDefault(); key = key < 0 ? (d > 0 ? 0 : SPOTS.length - 1) : (key + d + SPOTS.length) % SPOTS.length; tx = SPOTS[key].x * k; ty = SPOTS[key].y * k; say(SPOTS[key].name); }
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); void pick(); }
    };
    addEventListener("pointermove", () => { if (!busy) key = -1; });
    if (AUTO) void (async () => { await sleep(300); tx = 1890 * k; ty = 520 * k; await sleep(1000); await pick(); await sleep(200); tx = 1776 * k; ty = 240 * k; await sleep(700); await pick(); })();
  });
}

// ---------------------------------------------------------------- la terminal
async function code() {
  panels = []; under = null; onClick = onKey = null; papel.style.cursor = "";
  const sF = new Bust("sam", 1.8), rF = new Bust("ruth", 1.8);
  let speaker: "sam" | "ruth" = "sam", mood: Mood = "seco", st: Sticker[] = [], won = 0;
  above = (c) => { for (const s of st) stick(c, s); if (wake) go(c, 1384, 768); };
  // izquierda: quien mira la pantalla
  add({ pts: box(26, 24, 376, 402, 0, 10, -14), from: [-90, 0], draw: (c) => {
    if (speaker === "sam") { c.fillStyle = K; c.fillRect(0, 0, 440, 460); fill(c, BLUE, [[0, 0, 1], [150, 0, 1], [60, 460, 1], [0, 460, 1]]); fill(c, AMBER, [[330, 180, 1], [440, 40, 1], [440, 460, 1], [300, 460, 1]]); sF.draw(c, 8, 26, 0.72, { mood, tilt: 0.07, dx: 8, dy: 6, look: 1 }); }
    else { c.fillStyle = AMBER; c.fillRect(0, 0, 440, 460); fill(c, K, [[250, 0, 1], [440, 0, 1], [440, 460, 1], [330, 460, 1]]); rF.draw(c, 0, 24, 0.74, { mood, tilt: -0.05, dx: -4, look: 1 }); }
  } });
  await sleep(CALM ? 0 : 130);
  add({ pts: box(26, 446, 358, 340, 0, -10, 0, 0), from: [-90, 60], draw: (c) => {
    c.fillStyle = ink(0, 0.75, 0.25); c.fillRect(0, 420, 420, 400); for (let i = 0; i < 9; i++) stroke(c, K, 3.5, [[20, 470 + i * 42], [200, 462 + i * 42], [400, 474 + i * 42]], "firme", i);
    c.save(); c.translate(66, 470); c.rotate(-0.05); c.drawImage(bill, 0, -150, 352, 442); c.restore();
  } });
  await sleep(CALM ? 0 : 130);
  // derecha: el monitor, que se come la página
  const crt = once(VW, VH, 2, (c) => {
    c.fillStyle = BLUE; c.fillRect(400, 0, 1040, 810);
    fill(c, K, [[400, 760, 1], [1440, 690, 1], [1440, 810, 1], [400, 810, 1]]);
    fill(c, K, [[1330, 24, 1], [1440, 80, 1], [1440, 780, 1], [1330, 770, 1]]);
    fill(c, PAPER, [[424, 36, 1], [900, 28], [1372, 36, 1], [1384, 400], [1374, 762, 1], [900, 772], [426, 764, 1], [416, 400]]);
    c.strokeStyle = K; c.lineWidth = 9; c.stroke(closed([[424, 36, 1], [900, 28], [1372, 36, 1], [1384, 400], [1374, 762, 1], [900, 772], [426, 764, 1], [416, 400]]));
    fill(c, K, [[452, 70, 1], [900, 54], [1344, 70, 1], [1358, 390], [1346, 712, 1], [900, 724], [454, 712, 1], [442, 390]]);
    fill(c, ink(0, 0.45), [[424, 724, 1], [900, 734], [1374, 724, 1], [1374, 762, 1], [900, 772], [426, 764, 1]]);
    stroke(c, K, 5, [[430, 724], [900, 734], [1370, 724]], "firme");
    c.fillStyle = AMBER; c.beginPath(); c.arc(1330, 746, 9, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 12; i++) line(c, K, 4, 470 + i * 13, 738, 470 + i * 13, 756, i);
    stroke(c, ink(0, 0, 1), 10, [[1326, 90], [1338, 240], [1338, 400]]); stroke(c, AMBER, 4, [[470, 690], [462, 540], [460, 400]]);
  });
  const mon = add({ pts: box(412, 24, 1002, 762, 0, 0, 0, -10), from: [120, 0], draw: (c) => { c.drawImage(crt, 0, 0, VW, VH); } });
  await sleep(CALM ? 0 : 340);
  void mon;

  const ui = document.createElement("div");
  ui.className = "ui crt";
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const rich = (s: string) => esc(s).replace(/`([^`]+)`/g, "<b>$1</b>");
  ui.innerHTML = `<p class="task">${rich(M1.task)}</p><div class="ed"></div><div class="row"><button class="run" type="button">Ejecutar</button><button class="aux hint" type="button">Pista</button><button class="aux less" type="button">Qué es una variable</button><span class="muted">Ctrl + Intro ejecuta</span></div><div class="con" role="log"><span class="muted">La pantalla espera tu programa.</span></div>`;
  capa.append(ui);
  const con = ui.querySelector(".con") as HTMLDivElement, runB = ui.querySelector(".run") as HTMLButtonElement;
  let ed: EditorView, hints = 0, running = false, win: () => void;
  const finished = new Promise<void>((r) => (win = r));
  const show = (h: string) => { con.innerHTML = h; con.scrollTop = 0; };
  const run = async () => {
    if (running || won) return; running = true; runB.disabled = true; st = []; snd.start(); snd.sfx("clic"); show(`<span class="muted">Ejecutando...</span>`);
    const v = await execute(M1, ed.state.doc.toString());
    const logs = v.logs.slice(0, 8).map((l) => `<div class="log">${esc(l)}</div>`).join("");
    if (!v.pass) {
      show(`${logs}<div class="bad">${v.line ? `Línea ${v.line}. ` : ""}${esc(v.feedback)}</div>`);
      speaker = "ruth"; mood = "duda"; shake = 9; snd.sfx("fallo");
      const long = v.feedback.length > 90;
      st = [bubble(v.feedback, 218, long ? 556 : 500, 300, [214, 372], 18, true)];
      running = false; runB.disabled = false; return;
    }
    won = T; show(`${logs}<div class="good">${esc(v.feedback)}</div>`); win();
  };
  ed = editor(ui.querySelector(".ed") as HTMLElement, M1.starter, () => void run(), () => { snd.sfx("tecla"); if (st.length) { st = []; } speaker = "sam"; mood = "decidido"; });
  runB.onclick = () => void run();
  (ui.querySelector(".hint") as HTMLButtonElement).onclick = () => { show(`<div class="log">Pista ${hints + 1} de ${M1.hints.length}</div><pre>${esc(M1.hints[hints])}</pre>`); hints = Math.min(M1.hints.length - 1, hints + 1); };
  (ui.querySelector(".less") as HTMLButtonElement).onclick = () => show(`<div class="log">${esc(M1.lesson.title)}</div><div>${rich(M1.lesson.body)}</div><pre>${esc(M1.lesson.example)}</pre>`);
  ed.focus();
  if (AUTO) void (async () => {
    const type = async (t: string) => { for (const ch of t) { ed.dispatch({ changes: { from: ed.state.doc.length, insert: ch } }); await sleep(12); } };
    await sleep(500); await type("let facturado;\nconsole.log(facturado);"); await sleep(250); await run(); await sleep(1700);
    ed.dispatch({ changes: { from: 0, to: ed.state.doc.length, insert: M1.starter } }); await type("let facturado = 2387.50;\nconsole.log(facturado);"); await sleep(250); await run();
  })();
  await finished;

  // --- acierto: la tinta se derrama y la impresora rompe la viñeta
  speaker = "sam"; mood = "sonrie"; floodAt = [900, 380]; floodTo = 1500; shake = 14; snd.sfx("acierto");
  await sleep(CALM ? 200 : 620);
  snd.sfx("impresora");
  ui.classList.add("off");
  const pr = once(360, 160, 3, (c) => { c.translate(16, 4); printer(c, 0, 20, 1, 0); });
  const slip = once(420, 700, 2, (c) => {
    poly(c, DRY, [[0, 0], [400, -2], [404, 700], [4, 700]]); line(c, K, 7, 0, 0, 4, 700); line(c, K, 7, 400, 0, 404, 700); line(c, K, 6, 0, 1, 400, 0);
    for (let i = 0; i < 24; i++) { c.fillStyle = K; for (const x of [16, 388]) { c.beginPath(); c.arc(x, 18 + i * 29, 5, 0, 7); c.fill(); } line(c, K, 2.5, 34, 32 + i * 29, 370, 31 + i * 29, i); }
    const [a, b] = EFFECT.print!.split(" "); poly(c, DRY, [[32, 74], [372, 73], [372, 238], [32, 238]]);
    c.fillStyle = K; c.font = "74px VT323, monospace"; c.fillText(a, 46, 130); c.font = "100px VT323, monospace"; c.fillText(b, 46, 214);
  });
  const t0 = T;
  const tr = once(VW, VH, 2, (c) => boom(c, "TRRRRAC", 520, 640, 118, -0.1, DRY, 30));
  const b0 = st; void b0;
  above = (c) => {
    const e = CALM ? 1 : ease((T - t0) / 420), u = CALM ? 1 : Math.min(1, Math.floor((T - t0 - 300) / 70) / 20), jig = u < 1 && u > 0 ? Math.sin(T * 0.09) * 4 : 0;
    c.save(); c.translate(730 + (1 - e) * 800 + jig, 0); c.rotate(-0.055);
    // astillas del marco roto
    if (e > 0.5) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.2, r = 420 + (i % 3) * 40; poly(c, K, [[340 + Math.cos(a) * r, 420 + Math.sin(a) * r * 0.7], [340 + Math.cos(a + 0.09) * (r - 90), 420 + Math.sin(a + 0.09) * (r - 90) * 0.7], [340 + Math.cos(a - 0.07) * (r - 60), 420 + Math.sin(a - 0.07) * (r - 60) * 0.7]]); }
    const h = Math.max(0, u) * 400; if (h > 1) c.drawImage(slip, 0, 0, slip.width, (slip.height * h) / 700, 122, 510 - h, 420, h);
    c.drawImage(pr, -2, 440, 800, 355);
    c.restore();
    if (T - t0 > 300) { const z = CALM ? 1 : 1 + 0.5 * Math.max(0, 1 - (T - t0 - 300) / 160); c.save(); c.translate(700, 660); c.scale(z, z); c.translate(-700, -660); c.drawImage(tr, -90 + jig, 0, VW, VH); c.restore(); }
    for (const s of st) stick(c, s); if (wake) go(c, 1384, 768);
  };
  await sleep(CALM ? 200 : 1500);
  dry = true; st = [bubble(M1.check([{ ok: true, logs: ["2387.5"], values: { facturado: 2387.5 }, calls: {} } as never], M1.cases).feedback, 236, 486, 330, [250, 404], 21)]; dry = false;
  await turn(2100);
  ui.remove(); st = [];
}

// ---------------------------------------------------------------- cierre
async function ending() {
  panels = []; floodTo = 0; const st: Sticker[] = [];
  const r = new Bust("ruth", 2), s = new Bust("sam", 1.8);
  let ring = false;
  const riing = once(VW, VH, 2, (c) => boom(c, "RIIING", 850, 84, 112, 0.05, AMBER, 26));
  above = (c) => { if (ring) { const j = CALM ? 0 : Math.sin(T * 0.08) * (Math.floor(T / 900) % 2 ? 0 : 4); c.drawImage(riing, j, 0, VW, VH); } for (const x of st) stick(c, x); if (wake) go(c, 1384, 768); };
  add({ pts: box(26, 24, 740, 762, 0, 0, -70, 0), from: [-100, 0], draw: (c) => {
    c.fillStyle = AMBER; c.fillRect(0, 0, 800, 810); c.save(); c.translate(-760, 100); c.scale(0.92, 0.92); c.globalAlpha = 1; c.drawImage(dark, 0, 0, RW, RH); c.restore();
    fill(c, K, [[430, 0, 1], [800, 0, 1], [800, 810, 1], [560, 810, 1]]); fill(c, AMBER, [[0, 0, 1], [180, 0, 1], [60, 810, 1], [0, 810, 1]]);
    r.draw(c, 80, 196, 0.98, { mood: "sonrie", tilt: -0.06, dx: -4 });
  } });
  await sleep(300); st.push(bubble(M1.debrief[0].text, 330, 116, 520, [300, 330], 23));
  await turn(2300);
  add({ pts: box(782, 24, 632, 452, 0, 0, 0, -42), from: [100, 0], draw: (c) => {
    c.fillStyle = BLUE; c.fillRect(700, 0, 740, 500); fill(c, K, [[700, 400, 1], [1440, 360, 1], [1440, 500, 1], [700, 500, 1]]);
    const on = Math.floor(T / 900) % 2 === 0, j = on && !CALM ? Math.sin(T * 0.1) * 0.035 : 0;
    fill(c, AMBER, [[830, 430], [960, 380], [1240, 376], [1390, 424], [1240, 462], [960, 466]]);
    c.save(); c.translate(1110, 330); c.rotate(j); c.scale(2.9, 2.9); c.translate(-50, -34); phone(c, 0, 0); c.restore();
  } });
  ring = true; snd.sfx("telefono"); const bell = setInterval(() => snd.sfx("telefono"), 1800);
  await sleep(500);
  add({ pts: box(734, 494, 680, 292, 0, 0, 0, -28), from: [60, 100], draw: (c) => {
    c.fillStyle = K; c.fillRect(680, 470, 760, 340); fill(c, AMBER, [[1130, 470, 1], [1440, 470, 1], [1440, 810, 1], [1210, 810, 1]]); fill(c, BLUE, [[680, 470, 1], [800, 470, 1], [740, 810, 1], [680, 810, 1]]);
    s.draw(c, 690, 330, 0.92, { mood: "decidido", tilt: 0.02, dx: 6, look: 1.3 }, 0.6);
  } });
  await sleep(350);
  st.push(caption(`Sigue en: ${findMission("m2")!.title}`, 1000, 714, 340, 22, PAPER));
  await turn(3500);
  clearInterval(bell); (window as unknown as { fin: boolean }).fin = true;
  if (!AUTO) location.href = location.pathname;
}

(window as unknown as { tinta: unknown }).tinta = { get espera() { return !!wake; }, get busca() { return !!onKey; } };
void Promise.all([document.fonts.load("20px VT323"), document.fonts.ready]).then(async () => {
  requestAnimationFrame(frame);
  await sleep(30);
  const at = q.get("en");
  if (!at) { await cover(); await briefing(); }
  if (!at || at === "sotano") await search();
  if (at !== "fin") await code();
  await ending();
});
