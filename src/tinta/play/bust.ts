// Un busto vivo en su viñeta, con globo: quien da el encargo mientras se escribe, o quien contesta en un careo.
import { canvas, clip, fill, hot, K, outline, PAPER, type Ctx, type P, type XY } from "../ink";
import type { Mood, Pose } from "../cast/face";
import { drawPerson, type Who } from "../cast/people";
import { balloon, balloonSize, layout, type Voice } from "../letters";
import { log } from "../log";
import { fitSize, textSize } from "../page";
import { settings, wordMs } from "../settings";
import { sound } from "../sound";
import { now, say, view } from "../stage";

export interface BustOpts { q: XY[]; at: XY; k: number; flip?: boolean; bg?: () => string; wedge?: P[]; balloon: XY; max: number; pose?: Pose; back?: (c: Ctx) => void }
export class Bust {
  who: Who; mood: Mood = "normal"; private alt: Partial<Pose> = {};
  private cv: HTMLCanvasElement; private c: Ctx; private x: number; private y: number; private w: number; private h: number;
  private text = ""; private voice: Voice = "habla"; private born = 0; private words = 0; private last = ""; private blinkAt = now() + 1500;
  constructor(who: Who, private o: BustOpts) {
    this.who = who; const xs = o.q.map((p) => p[0]), ys = o.q.map((p) => p[1]); this.x = Math.min(...xs) - 30; this.y = Math.min(...ys) - 30; this.w = Math.max(...xs) - this.x + 130; this.h = Math.max(...ys) - this.y + 60; [this.cv, this.c] = canvas(this.w * view.z, this.h * view.z);
  }
  /** Cambia de persona (plano y contraplano). */
  turn(who: Who, mood: Mood = "normal", alt: Partial<Pose> = {}) { this.who = who; this.mood = mood; this.alt = alt; this.text = ""; this.last = ""; }
  look(mood: Mood, alt: Partial<Pose> = {}) { this.mood = mood; this.alt = alt; }
  say(text: string, mood: Mood = "habla", voice: Voice = "habla") { this.text = text; this.mood = mood; this.voice = voice; this.born = now(); this.words = text.split(" ").length; this.last = ""; say(text); log(this.who, text); sound.sfx(`voz:${this.who}:${this.words}`); }
  hush() { this.text = ""; this.last = ""; }
  get talking() { return this.text !== "" && now() - this.born < 120 + this.words * wordMs(); }
  /** Devuelve si ha cambiado algo desde la última vez. */
  step(t: number): boolean {
    const blink = !settings.calm && t > this.blinkAt; if (blink && t > this.blinkAt + 130) this.blinkAt = t + 2200 + Math.random() * 3600; const n = this.text ? (settings.speed === "ya" || settings.calm ? 999 : Math.min(this.words, Math.floor((t - this.born) / Math.max(1, wordMs())))) : 0, key = `${this.who}|${this.mood}|${JSON.stringify(this.alt)}|${blink}|${n}|${this.text}|${view.z}|${settings.size}`;
    if (key === this.last) return false; this.last = key; this.paint(blink, n); return true;
  }
  private paint(blink: boolean, n: number) {
    const { c, o } = this, z = view.z; if (this.cv.width !== Math.ceil(this.w * z)) { this.cv.width = Math.ceil(this.w * z); this.cv.height = Math.ceil(this.h * z); } c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(z, 0, 0, z, -this.x * z, -this.y * z);
    const p = new Path2D(); o.q.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); const [x0, y0] = o.q[0], [x2, y2] = o.q[2];
    clip(c, p, () => { c.fillStyle = (o.bg ?? hot)(); c.fillRect(x0 - 40, y0 - 40, x2 - x0 + 90, y2 - y0 + 90); o.back?.(c); if (o.wedge) fill(c, K, o.wedge); c.save(); c.translate(...o.at); c.scale(o.flip ? -o.k : o.k, o.k); drawPerson(c, this.who, { ...o.pose, mood: this.mood, blink, ...this.alt }); c.restore(); });
    outline(c, o.q.map(([x, y]) => [x, y, 1] as P), 7, K, 3, [-0.55, -0.83], 0.72);
    if (this.text) { const [bx, by] = o.balloon, half = (s: number) => balloonSize(layout(this.text, o.max, { size: s, seed: this.words }), s, this.voice), top = Math.min(...o.q.map((v) => v[1])) - 20, face = (s: number) => { const [w, h] = half(s); return Math.hypot(Math.max(0, Math.abs(o.at[0] - bx) - w) / (132 * o.k), Math.max(0, Math.abs(o.at[1] + 8 * o.k - by) - h) / (158 * o.k)); }, near = Math.min(0.84, face(textSize(0.94) / settings.size));
      const size = fitSize(0.94, (s) => by - half(s)[1] >= top && face(s) >= near), lo = { size, seed: this.words }, [rx, ry] = half(size), mx = o.at[0] + (o.flip ? -40 : 40) * o.k, my = o.at[1] + 96 * o.k, dx = mx - bx, dy = my - by, d = Math.hypot(dx, dy) || 1, edge = 1 / Math.hypot(dx / d / rx, dy / d / ry); let L = edge + 10; for (; L < d; L += 3) { const qx = (bx + (dx / d) * L - o.at[0]) / (132 * o.k), qy = (by + (dy / d) * L - o.at[1] - 8 * o.k) / (158 * o.k); if (qx * qx + qy * qy < 1) break; } L = Math.max(edge + 14, Math.min(L, edge + 90)); balloon(c, this.text, bx, by, o.max, [bx + (dx / d) * L, by + (dy / d) * L], lo, PAPER, this.voice, n); }
  }
  draw(c: Ctx) { c.drawImage(this.cv, this.x, this.y, this.cv.width / view.z, this.cv.height / view.z); }
  free() { this.cv.width = 1; }
}
