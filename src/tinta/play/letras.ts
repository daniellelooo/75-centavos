// El clímax: la máquina saca el nombre letra a letra, y cada letra le cae a alguien de la sala.
import { clip, closed, ease, hot, K, line, once, outline, PAPER, poly, slab, strong, stroke, type Ctx, type P, type ThemeName } from "../ink";
import type { Pose } from "../cast/face";
import { drawPerson, type Who } from "../cast/people";
import { phase } from "../game";
import { boom } from "../letters";
import { sound } from "../sound";
import { ring } from "./buscar";
import { AUTO, block, jolt, now, redraw, show, sleep, splash, turn, view, VH, VW, type Scene } from "../stage";

export interface Beat { set: (c: Ctx, w: number, h: number) => void; who?: Who; x?: number; y?: number; k?: number; flip?: boolean; pose?: Pose; boom?: string; fore?: (c: Ctx, w: number, h: number) => void }
export interface LettersOpts { theme: ThemeName; name: string; count: string; beats: Beat[]; /** anchos de las viñetas de abajo */ widths: number[] }

class Letters implements Scene {
  edge = K; n = 0; at: number[] = []; tail = 0; private sheets: (HTMLCanvasElement | null)[] = []; private z = 0; q: P[][] = [];
  constructor(private o: LettersOpts) { let x = 22; const s = o.widths.reduce((a, b) => a + b, 0), W = VW - 44 - 12 * (o.widths.length - 1); const N = o.widths.length, d = (j: number) => (j === 0 || j === N ? 0 : j % 2 ? 13 : -11); o.widths.forEach((w, i) => { const k = (w / s) * W; this.q.push([[x + d(i), 352], [x + k + d(i + 1), 350], [x + k - d(i + 1), 786], [x - d(i), 788]]); x += k + 12; }); }
  step(t: number) { const l = this.at[this.n - 1] ?? -1e4; return t - l < 320 || (this.tail > 0 && t - this.tail < 600) || Math.floor(t / 260) !== this.tick(t); }
  private last = 0; private tick(t: number) { const v = this.last; this.last = Math.floor(t / 260); return v; }
  private sheet(i: number) { if (this.z !== view.z) { this.z = view.z; this.sheets.forEach((s) => s && (s.width = 1)); this.sheets = []; } return (this.sheets[i] ??= once(VW, VH, view.z, (c) => { const b = this.o.beats[i], q = this.q[i], [x, y] = q[0], w = q[1][0] - x, h = q[2][1] - y; clip(c, closed(q.map(([a, d]) => [a, d, 1] as P)), () => { c.save(); c.translate(x, y); b.set(c, w, h); if (b.who) { const k = b.k ?? 0.82; c.save(); c.translate(w * (b.x ?? 0.5), h * (b.y ?? 0.48)); c.scale(b.flip ? -k : k, k); drawPerson(c, b.who, b.pose ?? {}); c.restore(); } b.fore?.(c, w, h); if (b.boom) boom(c, b.boom, w * 0.08, h * 0.06, Math.min(54, (w * 0.98) / b.boom.length), -0.08, strong()); c.restore(); }); outline(c, q.map(([a, d]) => [a, d, 1] as P), 8, K, i); })); }
  draw(c: Ctx, t: number) {
    c.fillStyle = K; c.fillRect(-400, -400, VW + 800, VH + 800); const o = this.o;
    slab(c, PAPER, [[-20, 26], [VW + 20, 18], [VW + 20, 322], [-20, 330]], 7, 3); c.fillStyle = K; for (let i = 0; i < 30; i++) for (const y of [48, 302]) { c.beginPath(); c.arc(28 + i * 48, y, 7.5, 0, 7); c.fill(); }
    c.textBaseline = "alphabetic"; c.font = '700 26px "Courier Prime"'; c.fillText("empleado", 92, 104); c.fillText("veces", 1210, 104); line(c, K, 4, 86, 118, 1356, 116, 4); const px = 148, x0 = 92;
    [...o.name].slice(0, this.n).forEach((ch, i) => { const u = Math.min(1, (t - this.at[i]) / 130), k = 1 + (1 - ease(u)) * 0.5; c.save(); c.translate(x0 + i * px + 62, 272); c.scale(k, k); c.font = '700 214px "Courier Prime"'; c.textAlign = "center"; c.fillStyle = K; c.fillText(ch, 0, 0); c.restore(); });
    if (this.tail) { const u = Math.min(1, (t - this.tail) / 200); c.save(); c.translate(1262, 272); c.scale(1 + (1 - ease(u)) * 0.8, 1 + (1 - ease(u)) * 0.8); c.font = '700 190px "Courier Prime"'; c.textAlign = "center"; c.fillStyle = K; c.fillText(o.count, 0, 0); c.restore(); if (u >= 1) ring(c, [1150, 132, 224, 150]); }
    c.textAlign = "left"; const cx = this.n >= o.name.length ? 1160 : x0 + this.n * px; if (!this.tail && Math.floor(t / 260) % 2 === 0) { c.fillStyle = strong(); c.fillRect(cx, 282, 120, 12); } poly(c, K, [[cx + 20, 326], [cx + 100, 326], [cx + 84, 344], [cx + 36, 344]]);
    for (let i = 0; i < this.n; i++) { const u = Math.min(1, (t - this.at[i]) / 170), e = ease(u), q = this.q[i], mx = (q[0][0] + q[2][0]) / 2, my = (q[0][1] + q[2][1]) / 2; c.save(); c.translate(mx, my); c.scale(1.16 - 0.16 * e, 1.16 - 0.16 * e); c.translate(-mx, -my); c.globalAlpha = 1; c.drawImage(this.sheet(i), 0, 0, VW, VH); c.restore(); }
    void hot; void stroke;
  }
  leave() { this.sheets.forEach((s) => s && (s.width = 1)); this.sheets = []; }
}
export async function letters(o: LettersOpts): Promise<void> {
  let s!: Letters; await show(() => (s = new Letters(o)), { kind: "negro", theme: o.theme }); phase("letras"); sound.music(null); await sleep(500);
  for (let i = 0; i < o.name.length; i++) { const beat = setInterval(() => sound.sfx("latido"), 900 - i * 60); await turn(620); clearInterval(beat); s.at[i] = now(); s.n = i + 1; sound.sfx("martillo"); jolt(0.5 + i * 0.12); redraw(); await sleep(260); }
  await turn(1200); s.tail = now(); sound.sfx("martillo"); jolt(1.6); splash(1262, 230, 900); sound.sfx("giro"); redraw(); await sleep(700); await turn(1800); void AUTO; void block;
}
