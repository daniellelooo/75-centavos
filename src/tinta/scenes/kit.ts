// Ayudas para escribir páginas: fondos de viñeta, encuadres, bustos y una página en una llamada.
import { clip, cold, fill, hatch, hot, K, PAPER, poly, rays, spatter, type Ctx, type P, type ThemeName } from "../ink";
import type { Mood, Pose } from "../cast/face";
import type { Who } from "../cast/people";
import { word, wordWidth } from "../letters";
import { Page, rows, type Line, type PanelDef, type Speaker } from "../page";
import { mark, phase, told } from "../game";
import { show, skip, view, VH, VW, type Turn } from "../stage";

export type Art = (c: Ctx, w: number, h: number) => void;
export type Make = (w: number, h: number) => PanelDef;
/** Una línea de diálogo. */
export const L = (who: Speaker, text: string, mood?: Mood, o: Partial<Line> = {}): Line => ({ who, text, mood, ...o });
/** Voz de la narración, con su esquina. */
export const N = (text: string, at?: [number, number], o: Partial<Line> = {}): Line => ({ who: "narrador", text, at, ...o });
/** Encuadra un decorado: el punto (x, y) al centro de la viñeta y a escala k. */
export const cam = (x: number, y: number, k: number, f: (c: Ctx) => void): Art => (c, w, h) => { c.save(); c.translate(w / 2, h / 2); c.scale(k, k); c.translate(-x, -y); f(c); c.restore(); };
/** Lo mismo para lo que se mueve. */
export const camT = (x: number, y: number, k: number, f: (c: Ctx, t: number) => void) => (c: Ctx, w: number, h: number, t: number) => { c.save(); c.translate(w / 2, h / 2); c.scale(k, k); c.translate(-x, -y); f(c, t); c.restore(); };

export type Tone = "calida" | "fria" | "papel" | "negro";
const tone = (t: Tone) => (t === "calida" ? hot() : t === "fria" ? cold() : t === "papel" ? PAPER : K);
export type Cut = "der" | "izq" | "suelo" | "techo" | "rayos" | "trama" | "no" | "marco";
/** Fondo plano con una mancha negra: lo que da peso a una viñeta de bustos. */
export function flat(t: Tone = "calida", cut: Cut = "der"): Art {
  return (c, w, h) => {
    c.fillStyle = tone(t); c.fillRect(0, 0, w, h); const k = t === "negro" ? hot() : K;
    if (cut === "der") fill(c, k, [[w * 0.64, 0, 1], [w, 0, 1], [w, h, 1], [w * 0.82, h, 1]]); else if (cut === "izq") fill(c, k, [[0, 0, 1], [w * 0.34, 0, 1], [w * 0.18, h, 1], [0, h, 1]]); else if (cut === "suelo") fill(c, k, [[0, h * 0.72, 1], [w, h * 0.6, 1], [w, h, 1], [0, h, 1]]); else if (cut === "techo") fill(c, k, [[0, 0, 1], [w, 0, 1], [w, h * 0.3, 1], [0, h * 0.16, 1]]);
    else if (cut === "rayos") rays(c, k, w * 0.42, h * 0.5, Math.min(w, h) * 0.3, Math.max(w, h), 34, 3, 0.035); else if (cut === "trama") { hatch(c, k, [[0, 0, 1], [w, 0, 1], [w, h, 1], [0, h, 1]], -0.7, 26, 7, 5); } else if (cut === "marco") { const q: P[] = [[0, 0, 1], [w, 0, 1], [w, h, 1], [0, h, 1]]; fill(c, k, q); fill(c, tone(t), [[w * 0.1, h * 0.1, 1], [w * 0.92, h * 0.06, 1], [w * 0.9, h * 0.94, 1], [w * 0.08, h * 0.92, 1]]); }
  };
}
export interface BustArt { bg?: Art; x?: number; y?: number; k?: number; flip?: boolean; pose?: Pose; fore?: Art; live?: PanelDef["live"]; from?: PanelDef["from"]; hold?: number; boom?: PanelDef["boom"]; push?: number; fps?: number; behind?: boolean }
/** Viñeta con un busto. */
export const bust = (who: Who, lines: Line[] = [], o: BustArt = {}): Make => (w, h) => ({ set: o.bg ?? flat(), cast: [{ who, x: w * (o.x ?? (o.flip ? 0.68 : 0.32)), y: h * (o.y ?? 0.5), k: o.k ?? Math.min(h / 440, w / 420), flip: o.flip, pose: o.pose }], fore: o.fore, live: o.live, behind: o.behind, fps: o.fps, lines, from: o.from, hold: o.hold, boom: o.boom, push: o.push });
/** Dos personas frente a frente. */
export const duo = (a: Who, b: Who, lines: Line[], o: BustArt & { ka?: number; kb?: number; xa?: number; xb?: number; ya?: number; yb?: number; pa?: Pose; pb?: Pose } = {}): Make => (w, h) => { const k = o.k ?? Math.min(h / 440, w / 760); return { set: o.bg ?? flat("calida", "no"), cast: [{ who: a, x: w * (o.xa ?? 0.24), y: h * (o.ya ?? 0.54), k: k * (o.ka ?? 1), pose: o.pa }, { who: b, x: w * (o.xb ?? 0.76), y: h * (o.yb ?? 0.54), k: k * (o.kb ?? 1), flip: true, pose: o.pb }], fore: o.fore, live: o.live, lines, from: o.from, hold: o.hold, boom: o.boom }; };
/** Viñeta de un solo dibujo. */
export const art = (set: Art, lines: Line[] = [], o: Partial<PanelDef> = {}): Make => () => ({ set, lines, ...o });
/** Viñeta negra con un objeto solo: un silencio. */
export const still = (f: Art, o: Partial<PanelDef> & { tone?: Tone } = {}): Make => () => ({ set: (c, w, h) => { c.fillStyle = tone(o.tone ?? "negro"); c.fillRect(0, 0, w, h); f(c, w, h); }, hold: 1100, ...o });

/** Una página entera: reparto de viñetas y contenido. */
export async function comic(theme: ThemeName, kind: Turn, spec: [number, number[]][], makes: Make[], o: { bg?: string } = {}) {
  if (told() || skip.on) return; phase("historia"); const q = rows(...spec), defs = makes.map((m, i) => { const xs = q[i].map((p) => p[0]), ys = q[i].map((p) => p[1]); return m(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); });
  const p = new Page(defs, { layout: q, bg: o.bg }); await show(() => p, { kind, theme }); await p.play(); mark();
}
/** Doble página: el pliego mide el doble y la cámara lo recorre. */
export async function spread(theme: ThemeName, kind: Turn, panels: { q: [number, number][]; make: Make }[], wide = 2400, o: { bg?: string } = {}) {
  if (told() || skip.on) return; phase("historia"); const defs = panels.map(({ q, make }) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return { ...make(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), q }; }); const p = new Page(defs, { wide, bg: o.bg }); await show(() => p, { kind, theme }); await p.play(); mark();
}
/** Portadilla de acto: número enorme, título a brocha y fecha. */
export async function chapter(theme: ThemeName, n: string, title: string, date: string, back: Art) {
  if (told() || skip.on) return; phase("historia"); const size = Math.min(124, 1180 / Math.max(1, wordWidth(title, { size: 1, weight: 0.2 }))); const p = new Page([{ q: [[0, 0], [VW, 0], [VW, VH], [0, VH]], bare: true, from: "corte", set: (c, w, h) => {
    back(c, w, h); poly(c, K, [[0, 440], [w, 356], [w, h], [0, h]]); spatter(c, K, 300, 412, 260, 26, 4); word(c, n, 96, 462, { size: 58, color: hot(), weight: 0.19 }); for (const [dx, col] of [[7, hot()], [0, PAPER]] as const) word(c, title, 92 + dx, 548 + dx, { size, color: col, weight: 0.2, seed: 9 }); c.font = '700 30px "Courier Prime"'; c.fillStyle = PAPER; c.fillText(date, 98, 548 + size + 70);
  }, hold: 2400 }], { bg: K }); await show(() => p, { kind: "negro", theme }); await p.play(); mark(); void clip; void view;
}
