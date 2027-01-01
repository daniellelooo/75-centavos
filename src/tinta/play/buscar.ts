// Viñeta grande donde se busca: se toca un objeto y se abre una tira con el detalle y lo que dice alguien.
import { hot, K, PAPER, stroke, strong, type Ctx, type P, type ThemeName } from "../ink";
import type { Mood, Pose } from "../cast/face";
import type { Who } from "../cast/people";
import { note, phase } from "../game";
import { rect, type PanelDef } from "../page";
import { settings } from "../settings";
import { sound } from "../sound";
import { AUTO, hot as button, mouse, redraw, sleep, type Turn } from "../stage";
import { enter, order, Table, talk } from "./base";

export interface Spot {
  id: string; box: [number, number, number, number]; label: string;
  /** Detalle dibujado (en píxeles de viñeta). */
  art?: (c: Ctx, w: number, h: number) => void; artW?: number;
  who?: Who | "narrador"; text: string; mood?: Mood; alt?: Partial<Pose>;
  /** Hace falta para seguir. */
  need?: boolean; clue?: string; run?: () => void; boom?: PanelDef["boom"];
  /** Más viñetas después de la primera. */
  more?: { who: Who; text: string; mood?: Mood; alt?: Partial<Pose> }[];
}
export interface SearchOpts { theme: ThemeName; goal: string; back: (c: Ctx) => void; live?: (c: Ctx, t: number) => void; spots: Spot[]; dark?: boolean; kind?: Turn; edge?: string }

/** Cerco de pincel alrededor de un objeto. */
export function ring(c: Ctx, [x, y, w, h]: [number, number, number, number], col = strong(), thin = false) {
  const p: P[] = [], a = w / 2 + 14, b = h / 2 + 12, X = x + w / 2, Y = y + h / 2; for (let i = 0; i <= 15; i++) { const u = -2.1 + i * 0.46, k = 1 + i * 0.006; p.push([X + Math.cos(u) * a * k, Y + Math.sin(u) * b * k]); } stroke(c, PAPER, thin ? 12 : 17, p, "sale", 5); stroke(c, K, thin ? 7 : 12, p, "sale", 5); stroke(c, col, thin ? 3.4 : 7, p, "sale", 6);
}
export async function search(o: SearchOpts): Promise<Set<string>> {
  const found = new Set<string>(), need = o.spots.filter((s) => s.need); let over: Spot | null = null, hint: Spot | null = null, lx = 720, ly = 380;
  const back = (c: Ctx) => { o.back(c); }, aim = () => (over ? [over.box[0] + over.box[2] / 2, over.box[1] + over.box[3] / 2] : [mouse.x, mouse.y]);
  const T = new Table(back, (c, t) => {
    o.live?.(c, t); for (const s of o.spots) if (found.has(s.id)) ring(c, s.box); if (o.dark) { const [x, y] = aim(), k = settings.calm ? 1 : 0.22; lx += (x - lx) * k; ly += (y - ly) * k; const R = 168, p = new Path2D(); p.rect(-400, -400, 2240, 1610); p.ellipse(lx, ly, R, R * 0.94, 0, 0, 7); c.fillStyle = K; c.fill(p, "evenodd"); c.strokeStyle = hot(); c.lineWidth = 7; c.beginPath(); c.ellipse(lx, ly, R + 2, R * 0.94 + 2, 0, 0, 7); c.stroke(); c.strokeStyle = PAPER; c.lineWidth = 2.4; c.beginPath(); c.ellipse(lx, ly, R - 7, R * 0.94 - 7, 0, 0, 7); c.stroke(); for (const s of o.spots) if (found.has(s.id)) ring(c, s.box, strong(), true); }
    if (over && !found.has(over.id)) ring(c, over.box, PAPER, true); if (hint) ring(c, hint.box, hot()); order(c, need.length > 1 ? `${o.goal} *${need.filter((s) => found.has(s.id)).length} de ${need.length}*` : o.goal, 30, 26, 560);
  }, !!o.live || !!o.dark, o.edge ?? K);
  const leave = await enter(() => T, o.theme, o.kind); phase("buscar"); let end!: () => void; const done = new Promise<void>((r) => { end = r; });
  const move = () => { if (o.dark) redraw(); }; window.addEventListener("pointermove", move);
  const open = async (s: Spot) => {
    if (T.over) return; sound.sfx("papel"); hint = null; over = null; const fresh = !found.has(s.id); found.add(s.id); if (s.clue && fresh) note(s.clue); s.run?.(); const aw = s.art ? s.artW ?? 330 : 0, H = 280, talks = s.who && s.who !== "narrador", tw = talks ? 470 : 0, W = aw + (aw && tw ? 18 : 0) + tw, x = Math.max(28, Math.min(1412 - W, s.box[0] + s.box[2] / 2 - W / 2)), y = s.box[1] + s.box[3] / 2 > 400 ? 126 : 496, defs: PanelDef[] = [];
    if (s.art) defs.push({ q: rect(x, y, aw, H), set: s.art, from: "golpe", boom: s.boom, hold: 350, lines: talks ? undefined : [{ who: "narrador", text: s.text, at: [0.5, 1], max: aw - 20 }] }); else if (!talks) defs.push({ q: rect(x, y + 60, 430, 120), set: (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); }, lines: [{ who: "narrador", text: s.text, at: [0.5, 0.5], max: 380 }] });
    if (talks) defs.push(talk(x + aw + (aw ? 18 : 0), y, tw, H, s.who as Who, s.text, { mood: s.mood, alt: s.alt })); await T.strip(defs); for (const m of s.more ?? []) await T.strip([talk(x + aw + (aw ? 18 : 0), y, Math.max(tw, 470), H, m.who, m.text, { mood: m.mood, alt: m.alt, flip: m.who !== s.who })]);
    if (need.every((n) => found.has(n.id))) end();
  };
  for (const s of o.spots) { const b = button(...s.box, s.label, () => void open(s), "punto mira"); b.addEventListener("pointerenter", () => { over = s; redraw(); }); b.addEventListener("focus", () => { over = s; redraw(); }); for (const e of ["pointerleave", "blur"]) b.addEventListener(e, () => { if (over === s) over = null; redraw(); }); }
  T.keys.add("PISTA", 30, 738, 134, 42, () => { const s = need.find((n) => !found.has(n.id)); if (!s) return; hint = s; redraw(); setTimeout(() => { hint = null; redraw(); }, 2600); }, { hint: "Señalar dónde mirar" });
  if (AUTO) void (async () => { for (const s of need) { await sleep(500); await open(s); } })();
  await done; await sleep(240); window.removeEventListener("pointermove", move); leave(); return found;
}
