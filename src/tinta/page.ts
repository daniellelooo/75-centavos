// Una página de cómic: viñetas irregulares que entran una a una, con personajes vivos, globos que buscan sitio
// y cartelas. Se declara como datos (PanelDef) y se reproduce con play().
import { canvas, clip, cold, ease, hot, K, mix, outline, PAPER, poly, theme, type Ctx, type P, type XY } from "./ink";
import type { Mood, Pose } from "./cast/face";
import { drawPerson, type Who } from "./cast/people";
import { balloon, balloonSize, boom, caption, captionSize, layout, type Voice } from "./letters";
import { settings, wordMs } from "./settings";
import { AUTO, FAST, now, PACE, pause, redraw, say, skip, turn, view, VH, VW, type Scene } from "./stage";
import { sound } from "./sound";
import { log } from "./log";
import { auto } from "./game";

export type Speaker = Who | "narrador" | "maquina" | "voz";
export interface Line {
  who: Speaker; text: string; mood?: Mood; voice?: Voice;
  /** Sitio del globo dentro de la viñeta (0..1). Sin él, lo busca solo. */
  at?: XY;
  /** Punta del rabillo en la viñeta (0..1), para voces de fuera. null: sin rabillo. */
  tail?: XY | null;
  /** Cambios de pose de quien habla o de otros mientras dura la línea. */
  pose?: Partial<Record<Who, Partial<Pose>>>;
  max?: number; size?: number; sfx?: string;
}
export interface Actor { who: Who; x: number; y: number; k: number; flip?: boolean; pose?: Pose; rot?: number }
export interface PanelDef {
  /** Esquinas en la página. Si falta, la reparte `rows`. */
  q?: XY[];
  /** Fondo fijo, en píxeles de viñeta (w x h). */
  set?: (c: Ctx, w: number, h: number) => void;
  cast?: Actor[];
  /** Primer plano fijo, por delante de los personajes. */
  fore?: (c: Ctx, w: number, h: number) => void;
  /** Lo que se mueve (lluvia, humo, cintas). `t` en milisegundos desde que entra. */
  live?: (c: Ctx, w: number, h: number, t: number) => void;
  /** `live` va detrás de los personajes. */
  behind?: boolean;
  fps?: number;
  lines?: Line[];
  boom?: { t: string; x: number; y: number; size?: number; rot?: number; col?: string; arc?: number };
  from?: "izq" | "der" | "abajo" | "arriba" | "golpe" | "corte";
  /** Viñeta muda: milisegundos que se queda antes de seguir sola. */
  hold?: number;
  bare?: boolean; sfx?: string;
  /** Cámara lenta dentro de la viñeta: escala final. */
  push?: number;
}
interface Sticker { /** Lo que molesta: tapar una cara, pisar otro globo, salirse. */ bad?: number; draw: (c: Ctx, shown?: number) => void; box: [number, number, number, number]; words: number; born: number; done: boolean; /** Ya está pasado a la lámina de globos. */ laid?: boolean }
interface Panel { d: PanelDef; q: XY[]; x: number; y: number; w: number; h: number; back: HTMLCanvasElement | null; cv: HTMLCanvasElement; c: Ctx; born: number; drawn: number; stale: boolean; blink: number; blinkTo: number; moods: Partial<Record<Who, Partial<Pose>>>; stickers: Sticker[]; talk: Who | null; busts: XY[] }

const M = 26, G = 17;
/** Lo que dura el acercamiento de la cámara dentro de una viñeta, y el aire de la lámina de globos por los bordes. */
const PUSH = 7000, PAD = 60;
/** Arranca y frena despacio: la cámara no da tirones. */
const glide = (u: number) => { const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k); };
/** Reparte la página en filas de viñetas con las calles inclinadas. Cada fila: [alto, [anchos...]]. */
export function rows(...r: [number, number[]][]): XY[][] {
  const H = VH - M * 2 - G * (r.length - 1), W = VW - M * 2, sum = r.reduce((a, b) => a + b[0], 0), out: XY[][] = []; let y = M;
  r.forEach(([rh, ws], i) => {
    const h = (rh / sum) * H, ws0 = ws.reduce((a, b) => a + b, 0), inner = W - G * (ws.length - 1), s = (j: number) => (((i * 5 + j * 7 + r.length) % 3) - 1) * 9 + (((i + j) % 2) * 2 - 1) * 9, tT = i ? ((i % 2) * 2 - 1) * 7 : 0, tB = i < r.length - 1 ? (((i + 1) % 2) * 2 - 1) * 7 : 0; let x = M;
    ws.forEach((w, j) => { const pw = (w / ws0) * inner, L = j ? s(j) : 0, R = j < ws.length - 1 ? s(j + 1) : 0, yt = (X: number) => y + tT * ((X - VW / 2) / (VW / 2)), yb = (X: number) => y + h + tB * ((X - VW / 2) / (VW / 2)); out.push([[x + L, yt(x + L)], [x + pw + R, yt(x + pw + R)], [x + pw - R, yb(x + pw - R)], [x - L, yb(x - L)]]); x += pw + G; });
    y += h + G;
  });
  return out;
}
/** Viñeta recta. */
export const rect = (x: number, y: number, w: number, h: number): XY[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** Lo que ocupa la esquina doblada que invita a pasar página. */
const CORNER = 74;
const SIZE = 19;
export const textSize = (k = 1) => SIZE * k * settings.size;
/** Con letra grande, la mayor talla que cabe: de la elegida hacia la normal, que siempre vale. */
export function fitSize(k: number, ok: (size: number) => boolean): number { for (let q = settings.size; q > 1.001; q -= 0.04) if (ok(SIZE * k * q)) return SIZE * k * q; return SIZE * k; }
const LISTEN: Partial<Record<Who, Mood>> = {};

export class Page implements Scene {
  panels: Panel[] = [];
  edge: string;
  private over: Sticker[] = [];
  private arrow = 0;
  private cam = { x: 0, to: 0 };
  /** Los globos ya dichos, todos en una lámina: no hay que volver a rotularlos en cada cuadro. */
  private said: { cv: HTMLCanvasElement; c: Ctx; z: number } | null = null;
  private last = 0;
  /** `over`: se dibuja encima de otra escena, sin tapar lo de debajo. `still`: sale entera de una vez y no espera a nadie (láminas). */
  constructor(private defs: PanelDef[], private o: { bg?: string; layout?: XY[][]; wide?: number; over?: boolean; still?: boolean } = {}) {
    this.edge = o.bg ?? PAPER;
  }
  private build(i: number): Panel {
    const d = this.defs[i], q = d.q ?? this.o.layout![i], xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, z = view.z;
    const [cv, c] = canvas(w * z, h * z);
    const p: Panel = { d, q, x, y, w, h, back: null, cv, c, born: -1, drawn: -1e9, stale: true, blink: 1200 + Math.random() * 2600, blinkTo: 0, moods: {}, stickers: [], talk: null, busts: (d.cast ?? []).map((a) => [a.x, a.y]) };
    if (d.set) { const [b, bc] = canvas(w * z, h * z); bc.scale(z, z); d.set(bc, w, h); p.back = b; }
    return p;
  }
  private paint(p: Panel, t: number) {
    const { c, d, w, h } = p, z = view.z; c.setTransform(1, 0, 0, 1, 0, 0); if (p.back) c.drawImage(p.back, 0, 0); else { c.fillStyle = PAPER; c.fillRect(0, 0, p.cv.width, p.cv.height); }
    c.setTransform(z, 0, 0, z, 0, 0);
    const age = t - p.born; if (d.behind) d.live?.(c, w, h, age);
    for (const a of d.cast ?? []) { const m = p.moods[a.who], po: Pose = { ...a.pose, ...m, blink: p.blinkTo > t }; c.save(); c.translate(a.x, a.y); if (a.rot) c.rotate(a.rot); c.scale(a.flip ? -a.k : a.k, a.k); drawPerson(c, a.who, po); c.restore(); }
    d.fore?.(c, w, h); if (!d.behind) d.live?.(c, w, h, age); p.drawn = t; p.stale = false;
  }
  step(t: number): boolean {
    let dirty = false; const dt = Math.min(60, t - this.last || 16); this.last = t;
    for (const p of this.panels) {
      if (p.born < 0) continue;
      const age = t - p.born; if (age < 420 || (p.d.push && !settings.calm && age < PUSH)) dirty = true;
      if (p.d.cast?.length && !settings.calm) { if (p.blinkTo && t > p.blinkTo) { p.blinkTo = 0; p.stale = true; } else if (age > p.blink) { p.blink = age + 2200 + Math.random() * 3600; p.blinkTo = t + 130; p.stale = true; } }
      const ms = 1000 / (p.d.fps ?? 11); if (p.stale || (p.d.live && !settings.calm && t - p.drawn > ms)) { this.paint(p, t); dirty = true; }
    }
    for (const s of this.over) if (!s.done) { dirty = true; if (t - s.born > 260 + s.words * wordMs()) s.done = true; }
    if (this.arrow && lifting(t - this.arrow)) dirty = true;
    if (Math.abs(this.cam.to - this.cam.x) > 0.5) { this.cam.x += (this.cam.to - this.cam.x) * (settings.calm ? 1 : 1 - Math.exp(-dt / 270)); dirty = true; }
    return dirty;
  }
  draw(c: Ctx, t: number) {
    if (!this.o.over) { c.fillStyle = this.o.bg ?? PAPER; c.fillRect(-400, -400, VW + 800, VH + 800); }
    c.save(); c.translate(-this.cam.x, 0);
    for (const p of this.panels) {
      if (p.born < 0) continue; const calm = settings.calm || FAST, u = calm ? 1 : Math.min(1, (t - p.born) / 380), e = ease(u), from = p.d.from ?? "abajo"; c.save();
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2; if (from === "golpe") { const k = mix(1.22, 1, e); c.translate(cx, cy); c.rotate((1 - e) * 0.05); c.scale(k, k); c.translate(-cx, -cy); } else if (from !== "corte") c.translate((from === "izq" ? -46 : from === "der" ? 46 : 0) * (1 - e), (from === "abajo" ? 40 : from === "arriba" ? -40 : 0) * (1 - e));
      c.globalAlpha = Math.min(1, u * 2.4 + 0.1);
      const path = new Path2D(); p.q.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath(); if (this.o.over) { c.save(); c.translate(9, 11); c.fillStyle = K; c.fill(path); c.restore(); }
      clip(c, path, () => { const k = p.d.push && !calm ? mix(1, p.d.push, glide((t - p.born) / PUSH)) : 1; if (k !== 1) { c.translate(cx, cy); c.scale(k, k); c.translate(-cx, -cy); } c.drawImage(p.cv, p.x, p.y, p.w, p.h); });
      if (!p.d.bare) outline(c, p.q.map(([x, y]) => [x, y, 1] as P), 7, K, p.w, [-0.55, -0.83], 0.72);
      c.restore();
    }
    let open = false; for (const s of this.over) { if (!open && s.done) { this.lay(s); continue; } if (!open) { open = true; this.sheet(c); } const n = s.done || settings.speed === "ya" || FAST ? undefined : Math.floor((t - s.born - 60) / wordMs()), u = s.done || settings.calm || FAST ? 1 : Math.min(1, (t - s.born) / 190), k = u >= 1 ? 1 : 0.84 + 0.16 * ease(u) + Math.sin(u * Math.PI) * 0.03; c.save(); if (k !== 1) { const X = (s.box[0] + s.box[2]) / 2, Y = (s.box[1] + s.box[3]) / 2; c.translate(X, Y); c.scale(k, k); c.translate(-X, -Y); } s.draw(c, n); c.restore(); }
    if (!open) this.sheet(c); c.restore();
    if (this.arrow) corner(c, VW, VH, t - this.arrow);
  }
  /** Pasa a la lámina un globo que ya no se mueve. */
  private lay(s: Sticker) {
    if (this.said && this.said.z !== view.z) { this.said.cv.width = 1; this.said = null; for (const o of this.over) o.laid = false; for (const o of this.over) { if (o === s) break; this.lay(o); } } if (s.laid) return;
    if (!this.said) { const [cv, c] = canvas(((this.o.wide ?? VW) + PAD * 2) * view.z, (VH + PAD * 2) * view.z); c.setTransform(view.z, 0, 0, view.z, PAD * view.z, PAD * view.z); this.said = { cv, c, z: view.z }; } this.said.c.save(); s.draw(this.said.c); this.said.c.restore(); s.laid = true;
  }
  private sheet(c: Ctx) { if (this.said) c.drawImage(this.said.cv, -PAD, -PAD, (this.o.wide ?? VW) + PAD * 2, VH + PAD * 2); }
  leave() { for (const p of this.panels) { p.cv.width = 1; if (p.back) p.back.width = 1; } if (this.said) this.said.cv.width = 1; this.said = null; }
  /** Vuelve a pintar las viñetas vivas (cambio de tamaño de ventana). */
  rebuild() { this.panels = this.panels.map((p) => { const i = this.defs.indexOf(p.d), n = this.build(i); n.born = p.born; n.moods = p.moods; return n; }); redraw(); }

  /** Reproduce la página entera: entra cada viñeta y salen sus globos. */
  async play() {
    for (let i = 0; i < this.defs.length; i++) {
      if (skip.on) return; const d = this.defs[i], p = this.build(i); this.panels.push(p); this.paint(p, now()); p.born = now();
      if (this.o.wide) this.cam.to = Math.max(0, Math.min(this.o.wide - VW, p.x + p.w / 2 - VW / 2));
      sound.sfx(d.sfx ?? (d.boom ? "boom:" + d.boom.t : d.from === "golpe" ? "golpe" : "vineta")); const b = d.boom; if (b) { const w = b.size ?? 60; this.over.push({ draw: (c) => boom(c, b.t, p.x + b.x * p.w, p.y + b.y * p.h, w, b.rot ?? -0.08, b.col ?? hot(), b.arc ?? 0), box: [p.x + b.x * p.w, p.y + b.y * p.h, p.x + b.x * p.w + 200, p.y + b.y * p.h + w], words: 0, born: now(), done: false }); }
      const L = d.lines ?? []; if (this.o.still) { for (const l of L) await this.speak(p, l); continue; } if (!L.length) { await pause(d.hold ?? 900); continue; }
      await pause(i ? 170 : 120);
      for (const l of L) { if (skip.on) return; await this.speak(p, l, i === this.defs.length - 1 && l === L[L.length - 1]); }
      p.talk = null;
    }
    if (!this.o.still && !(this.defs[this.defs.length - 1].lines ?? []).length && !skip.on) { this.arrow = now(); auto.pages++; await turn(1000 * PACE); this.arrow = 0; }
  }
  /** Una línea: globo, gesto y espera. */
  async speak(p: Panel, l: Line, last = false) {
    for (const k of Object.keys(p.moods) as Who[]) if (!l.pose?.[k]) p.moods[k] = { ...p.moods[k], mood: LISTEN[k] ?? p.d.cast?.find((a) => a.who === k)?.pose?.mood ?? "normal" };
    if (isWho(l.who)) { p.moods[l.who] = { ...p.moods[l.who], mood: l.mood ?? "habla" }; p.talk = l.who; }
    for (const [k, v] of Object.entries(l.pose ?? {})) p.moods[k as Who] = { ...p.moods[k as Who], ...v };
    p.stale = true; const s = this.place(p, l); p.stickers.push(s); this.over.push(s); say(l.text); log(l.who, l.text); if (l.sfx) sound.sfx(l.sfx); else if (isWho(l.who)) sound.sfx(`voz:${l.who}:${l.text.split(" ").length}`); else if (l.who === "maquina") sound.sfx("tecleo"); redraw();
    if (this.o.still) { s.done = true; return; } const read = 500 + l.text.split(" ").length * 190; if (!AUTO) { await pause(260 + s.words * wordMs()); s.done = true; redraw(); }
    this.arrow = now(); if (last) auto.pages++; await turn(last ? Math.max(read, 1000 * PACE) : read); this.arrow = 0; redraw();
  }
  /** Con letra grande se prueba la talla elegida y, si tapa algo, una menor. */
  private place(p: Panel, l: Line): Sticker { let s = this.put(p, l, textSize(l.size ?? 1)); for (let q = settings.size - 0.07; s.bad && q > 0.94; q -= 0.07) s = this.put(p, l, SIZE * (l.size ?? 1) * Math.max(1, q)); return s; }
  private put(p: Panel, l: Line, size: number): Sticker {
    const sp = l.voice ?? "habla", o = { size, weight: 0.13, seed: l.text.length }, max = l.max ?? Math.min(330, Math.max(190, p.w * 0.62)), b = layout(l.text, max, o), words = l.text.split(" ").length;
    const actor = p.d.cast?.find((a) => a.who === l.who), born = now(), mine = p.stickers;
    const heads: [number, number, number, number][] = (p.d.cast ?? []).map((a) => [p.x + a.x, p.y + a.y - 10 * a.k, 168 * a.k, 205 * a.k]);
    if (l.who === "narrador" || l.who === "maquina") {
      const [w, h] = captionSize(b, size), at = l.at ?? [0, mine.length ? 1 : 0]; let x = Math.max(M - 6, Math.min((this.o.wide ?? VW) - M - w, p.x + at[0] * (p.w - w) + (at[0] < 0.5 ? -8 : 8))); const y = Math.max(M - 8, Math.min(VH - M - h, p.y + at[1] * (p.h - h) + (at[1] < 0.5 ? -7 : 7)));
      if (x + w > this.cam.to + VW - CORNER && y + h > VH - CORNER) x = this.cam.to + VW - CORNER - w;
      const col = l.who === "maquina" ? PAPER : capFill(), txt = l.who === "maquina" ? "`" + l.text + "`" : l.text;
      return { draw: (c, n) => { caption(c, cut(txt, n), x, y, max, { ...o, color: l.who === "maquina" ? K : capInk() }, col); }, box: [x, y, x + w, y + h], words: l.who === "maquina" ? words : 0, born, done: false, bad: w > p.w + 30 || h > p.h * 0.46 || heads.some(([hx, hy, hw, hh]) => Math.hypot(Math.max(0, x - hx, hx - x - w) / hw, Math.max(0, y - hy, hy - y - h) / hh) < 0.6) ? 1 : 0 };
    }
    let tail: XY | null = null, src: XY = [p.x + p.w / 2, p.y + p.h / 2];
    if (actor) { src = [p.x + actor.x + (actor.flip ? -44 : 44) * actor.k, p.y + actor.y + 96 * actor.k]; } else if (l.tail) { tail = [p.x + l.tail[0] * p.w, p.y + l.tail[1] * p.h]; src = tail; }
    const last = mine.length ? mine[mine.length - 1].box : null, W = this.o.wide ?? VW;
    let best: XY = [p.x + p.w / 2, p.y + 60], score = 1e12, bad = 0, fit = max, rx = 0, ry = 0;
    for (const m of l.max ? [l.max] : [max, max * 0.8, max * 0.64]) {
      const [RX, RY] = balloonSize(layout(l.text, m, o), size, sp);
      if (l.at) { if (!rx) { best = [p.x + l.at[0] * p.w, p.y + l.at[1] * p.h]; rx = RX; ry = RY; fit = m; bad = best[0] - rx < M - 14 || best[0] + rx > W - M + 14 || best[1] - ry < M - 16 || best[1] + ry > VH - M + 14 || heads.some(([hx, hy, hw, hh]) => Math.hypot(Math.max(0, Math.abs(best[0] - hx) - rx) / hw, Math.max(0, Math.abs(best[1] - hy) - ry) / hh) < 0.62) || this.over.some((v) => Math.min(best[0] + rx, v.box[2]) - Math.max(best[0] - rx, v.box[0]) > 0 && Math.min(best[1] + ry, v.box[3]) - Math.max(best[1] - ry, v.box[1]) > 0) ? 1 : 0; } continue; }
      for (let i = 0; i <= 14; i++) for (let j = 0; j <= 12; j++) {
        const x = mix(p.x + RX - 18, p.x + p.w - RX + 18, i / 14), y = mix(Math.max(p.y + RY - 16, M - 11 + RY), Math.min(p.y + p.h - RY + 12, VH - M + 9 - RY), j / 12); let s = 0; if (x - RX < M - 10 || x + RX > W - M + 10 || y - RY < M - 12 || y + RY > VH - M + 10) s += 4e4; if (x + RX * 0.86 > this.cam.to + VW - CORNER && y + RY * 0.86 > VH - CORNER) s += 5000;
        heads.forEach(([hx, hy, hw, hh]) => { const dx = Math.max(0, Math.abs(x - hx) - RX), dy = Math.max(0, Math.abs(y - hy) - RY), q = Math.hypot(dx / hw, dy / (y < hy ? hh * 0.74 : hh)); if (q < 1) s += (1 - q) * 9000 + 1200; });
        for (const q of this.over) { const [a0, b0, a1, b1] = q.box, ox = Math.min(x + RX, a1) - Math.max(x - RX, a0), oy = Math.min(y + RY, b1) - Math.max(y - RY, b0); if (ox > -6 && oy > -6) s += 6000 + Math.max(0, ox) * Math.max(0, oy) * 0.6; }
        // el rabillo no puede pasar por encima de otro globo
        if (actor || tail) for (let q = 1; q < 12; q++) { const X = mix(x, src[0], q / 12), Y = mix(y, src[1], q / 12); if (this.over.some((v) => X > v.box[0] - 6 && X < v.box[2] + 6 && Y > v.box[1] - 4 && Y < v.box[3] + 4)) { s += 3800; break; } }
        const ugly = s; s += (1 - m / max) * 260; if (last) { const ly = (last[1] + last[3]) / 2, lx = (last[0] + last[2]) / 2; if (y < ly - 12) s += 1500 + (ly - y) * 6; if (Math.abs(y - ly) < 40 && x < lx) s += 1400; }
        s += Math.hypot(x - src[0], (y - src[1]) * 0.8) * 0.9 + (y - p.y) * (last ? 0.25 : 1.1); if (s < score) { score = s; bad = ugly; best = [x, y]; rx = RX; ry = RY; fit = m; }
      }
    }
    const [x, y] = best;
    if (actor) {
      // el rabillo apunta a la boca y se para en el borde de la cara
      const fx = p.x + actor.x, fy = p.y + actor.y + 8 * actor.k, dx = src[0] - x, dy = src[1] - y, d = Math.hypot(dx, dy) || 1, edge = 1 / Math.hypot(dx / d / rx, dy / d / ry); let L = edge + 10;
      for (; L < d; L += 3) { const qx = (x + (dx / d) * L - fx) / (132 * actor.k), qy = (y + (dy / d) * L - fy) / (158 * actor.k); if (qx * qx + qy * qy < 1) break; } L = Math.max(edge + 16, Math.min(L, edge + 150)); tail = [x + (dx / d) * L, y + (dy / d) * L];
    }
    if (l.tail === null) tail = null; const box: Sticker["box"] = [x - rx, y - ry, x + rx, y + ry];
    return { draw: (c, n) => balloonN(c, l.text, n, x, y, fit, tail, o, sp), box, words, born, done: false, bad };
  }
}
/** Cartelas: mostaza con negro; en el tercer acto, rojo con papel. */
export const capFill = () => (theme.name === "uno" ? cold() : hot());
export const capInk = () => (theme.name === "tres" || theme.name === "noche71" ? PAPER : K);
const isWho = (w: Speaker): w is Who => w !== "narrador" && w !== "maquina" && w !== "voz";
const cut = (t: string, _n?: number) => t;
/** Globo a tamaño final con las n primeras palabras ya dichas. */
function balloonN(c: Ctx, t: string, n: number | undefined, x: number, y: number, max: number, tail: XY | null, o: { size: number; weight: number; seed: number }, v: Voice) { balloon(c, t, x, y, max, tail, o, PAPER, v, n); }
/** Lo que se levanta la esquina: sube al aparecer y, si se tarda, un gesto corto cada cuatro segundos. */
const lift = (a: number) => { if (settings.calm) return 62; if (a < 300) return 62 * ease(a / 300); const u = ((a - 300) % 4200) - 3400; return 62 + (u > 0 ? 13 * Math.sin((Math.PI * u) / 800) ** 2 : 0); };
const lifting = (a: number) => !settings.calm && (a < 340 || (a - 300) % 4200 > 3360);
/** Seguir: una esquina de página doblada. Debajo asoma lo negro de la siguiente. */
function corner(c: Ctx, x: number, y: number, age: number) {
  const s = lift(age); c.save(); c.translate(x, y); poly(c, K, [[-s - 9, 3], [3, -s - 9], [3, 3]]); poly(c, hot(), [[-s, 1], [1, -s], [-s * 0.86, -s * 0.9]]); c.strokeStyle = K; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath(); c.moveTo(-s - 3, 2); c.lineTo(-s * 0.86, -s * 0.9); c.lineTo(2, -s - 3); c.stroke(); c.restore();
}
