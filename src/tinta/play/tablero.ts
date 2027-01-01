// El tablero de corcho: fotos, notas y cordel. Al final de cada acto se clavan las pruebas que de verdad dicen algo.
import { at, blob, clip, closed, cold, fill, hatch, hot, ink, K, line, outline, PAPER, poly, rng, slab, spatter, strong, stroke, type Ctx, type P, type ThemeName } from "../ink";
import { drawPerson, type Who } from "../cast/people";
import type { Mood } from "../cast/face";
import { mark, own, phase, save, told } from "../game";
import { layout, text, word } from "../letters";
import { fitSize } from "../page";
import { photo, pin } from "../props/things";
import { sound } from "../sound";
import { AUTO, block, hot as button, jolt, redraw, sleep, splash, turn, type Turn } from "../stage";
import { enter, order, Table } from "./base";
import { ring } from "./buscar";
import { Bust } from "./bust";

export interface Note { id: string; text: string; /** Por qué no sirve (o por qué sí). */ why: string; kind?: "nota" | "ficha" | "telegrama" }
export interface BoardRound { photo: Who | "sombra"; label: string; ask: string; need: number; ok: string[]; good: string; who?: Who; mood?: Mood; /** sirve cualquiera (sospecha personal) */ free?: boolean; /** es él: se rodea, no se tacha */ culprit?: boolean }
export interface BoardOpts { id: string; theme: ThemeName; who: Who; intro: string; notes: Note[]; rounds: BoardRound[]; kind?: Turn; /** fotos pequeñas ya clavadas */ wall?: { who: Who | "sombra"; label: string }[] }

/** Retrato de un sospechoso; `sombra` es el hombre sin cara. */
export function mugshot(c: Ctx, who: Who | "sombra", w: number, h: number) {
  if (who === "sombra") { c.save(); c.translate(w * 0.46, h * 0.44); c.scale(w / 560, w / 560); fill(c, K, [[-290, 480, 1], [-270, 300], [-150, 210], [-70, 190], [-90, 130], [-120, 40], [-110, -60], [-170, -76], [-150, -104], [-104, -112], [-90, -190], [-10, -170], [76, -192], [100, -112], [170, -94], [160, -66], [116, -58], [124, 40], [90, 130], [76, 190], [160, 212], [270, 300], [290, 480, 1]]); c.restore(); word(c, "?", w * 0.38, h * 0.3, { size: w * 0.34, color: hot(), weight: 0.2 }); return; }
  const k = w / 480; c.save(); c.translate(w * 0.46, h * 0.46); c.scale(k, k); fill(c, K, [[120, -400, 1], [500, -400, 1], [500, 600, 1], [230, 600, 1]]); drawPerson(c, who, { mood: "normal", light: "lado" }); c.restore();
}
export function cork(c: Ctx) {
  c.fillStyle = K; c.fillRect(0, 0, 1440, 810); const b: P[] = [[20, 20, 1], [1420, 16, 1], [1422, 792, 1], [18, 794, 1]]; fill(c, cold(0.72, 0.02), b); clip(c, closed(b), () => { const r = rng(5); for (let i = 0; i < 420; i++) { c.fillStyle = r() > 0.5 ? cold(1, 0.2) : ink(0.9, 0.2, 0.2); c.beginPath(); c.ellipse(r() * 1440, r() * 810, 2 + r() * 5, 1.5 + r() * 2.4, r() * 3, 0, 7); c.fill(); } spatter(c, K, 700, 400, 900, 90, 8); }); outline(c, b, 12); c.strokeStyle = hot(); c.lineWidth = 7; c.strokeRect(11, 11, 1418, 788);
}
/** Cordel tenso entre dos chinchetas. */
export function string(c: Ctx, a: [number, number], b: [number, number], seed = 1) { const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 8]; stroke(c, K, 8, [a, m, b], "firme", seed); stroke(c, hot(), 4, [a, m, b], "firme", seed); }

export async function board(o: BoardOpts): Promise<Record<string, string[]>> {
  const answers: Record<string, string[]> = {}, used = new Set<string>(), solved: BoardRound[] = [], left = o.rounds.filter((r) => { if (!told()) return true; answers[r.label] = r.free ? own.board[o.id] ?? [] : r.ok.slice(0, r.need); if (!r.free) answers[r.label].forEach((id) => used.add(id)); solved.push(r); return false; });
  if (!left.length) return answers;
  let R = left[0], on: string[] = [], bad: string[] = [], lock = false, caught = false;
  const N = o.notes.length, cols = N > 6 ? 3 : N > 4 ? 3 : 2, cw = 306, ch = N > 6 ? 146 : 176, X0 = 476 + (3 - cols) * 80, Y0 = 138; const at0 = (i: number): [number, number] => [X0 + (i % cols) * cw + Math.sin(i * 4.7) * 7, Y0 + Math.floor(i / cols) * (ch + 22) + Math.cos(i * 3.1) * 7]; const nw = 282, nh = ch - 14;
  const PX: [number, number] = [150, 92];
  const T = new Table(cork, (c) => {
    at(c, PX[0], PX[1], 1, () => photo(c, 236, 286, () => mugshot(c, R.photo, 236, 286), R.label, cold(0.5)), -0.03); o.wall?.forEach((f, i) => at(c, 1100 + i * 150, 604, 1, () => photo(c, 122, 152, () => mugshot(c, f.who, 122, 152), f.label, cold(0.5)), (i % 2 ? 1 : -1) * 0.04)); solved.forEach((s, i) => at(c, 484 + i * 152, 622, 1, () => { photo(c, 122, 152, () => mugshot(c, s.photo, 122, 152), s.label, cold(0.5)); if (!s.free) for (const [w, col] of [[17, K], [8, hot()]] as const) { stroke(c, col, w, [[8, 10], [60, 78], [116, 146]], "firme", 2); stroke(c, col, w, [[114, 8], [60, 76], [8, 142]], "firme", 3); } }, (i % 2 ? 1 : -1) * 0.04));
    o.notes.forEach((q, i) => { if (used.has(q.id)) return; const [x, y] = at0(i), kind = q.kind ?? (["nota", "ficha", "telegrama"] as const)[i % 3]; at(c, x + nw / 2, y + nh / 2, 1, () => { const w = nw, h = nh, X = -w / 2, Y = -h / 2; c.fillStyle = K; c.fillRect(X + 7, Y + 9, w, h); slab(c, PAPER, [[X, Y], [X + w, Y - 2], [X + w - 1, Y + h], [X + 1, Y + h + 2]], 5, i); if (kind === "ficha") { c.fillStyle = hot(); c.fillRect(X + 4, Y + 20, w - 8, 3); c.fillStyle = cold(0.9); for (let j = 1; j < 5; j++) c.fillRect(X + 4, Y + 20 + j * 26, w - 8, 1.8); } if (kind === "telegrama") { c.fillStyle = cold(0.5); c.fillRect(X + 3, Y + 3, w - 6, 16); line(c, K, 3, X, Y + 20, X + w, Y + 20, i); } const size = fitSize(0.98, (s) => layout(q.text, w - 34, { size: s }).h < h - 34), b = layout(q.text, w - 34, { size }); text(c, q.text, 0, -b.h / 2 + 8, w - 34, { size, weight: 0.15 }); if (bad.includes(q.id)) for (const [lw, col] of [[16, K], [8, strong()]] as const) { stroke(c, col, lw, [[-90, -44], [0, 0], [96, 48]], "firme", 2); stroke(c, col, lw, [[94, -46], [0, 2], [-92, 46]], "firme", 3); } }, Math.sin(i * 2.3) * 0.022); });
    for (const id of on) { const i = o.notes.findIndex((q) => q.id === id), [x, y] = at0(i); string(c, [PX[0] + 118, PX[1] + 4], [x + nw / 2, y + 4], i + 1); pin(c, x + nw / 2, y + 4); } pin(c, PX[0] + 118, PX[1] + 4, strong()); if (caught) ring(c, [PX[0] - 8, PX[1] - 4, 252, 300]); order(c, `${R.ask}${R.need > 1 ? ` *${on.length} de ${R.need}*` : ""}`, 470, 34, 930, 1.16);
  });
  const g = new Bust(o.who, { q: [[34, 436], [452, 430], [456, 776], [30, 780]], at: [146, 616], k: 0.58, bg: () => hot(), wedge: [[290, 400, 1], [470, 400, 1], [470, 800, 1], [380, 800, 1]] as P[], balloon: [314, 556], max: 218 }); T.busts.push(g);
  const leave = await enter(() => T, o.theme, o.kind ?? "trama"); phase("tablero"); g.say(o.intro); const bs = new Map<string, HTMLButtonElement>(); let end!: () => void;
  const check = T.keys.add("COMPROBAR", 1120, 724, 280, 48, () => void verify(), { col: () => hot(), size: 24, off: true });
  const sync = () => { T.keys.set(check, { off: lock || on.length !== R.need, label: R.free ? "ELEGIR" : "COMPROBAR" }); redraw(); };
  o.notes.forEach((q, i) => { const [x, y] = at0(i), b = button(x, y, nw, nh, q.text.replace(/\*/g, ""), () => { if (lock || used.has(q.id)) return; if (on.includes(q.id)) on = on.filter((v) => v !== q.id); else { if (on.length >= R.need) on = on.slice(1); on.push(q.id); } for (const [id, e] of bs) e.setAttribute("aria-pressed", String(on.includes(id))); sound.sfx("chincheta"); sync(); }, "punto carta"); b.setAttribute("aria-pressed", "false"); bs.set(q.id, b); });
  async function verify() {
    if (lock || on.length !== R.need) return; const wrong = R.free ? [] : on.filter((id) => !R.ok.includes(id));
    if (wrong.length) { lock = true; bad = wrong; sync(); sound.sfx("mal"); jolt(0.6); g.say(o.notes.find((q) => q.id === wrong[0])!.why, "duda"); await sleep(1500); on = on.filter((id) => !wrong.includes(id)); bad = []; lock = false; for (const [id, e] of bs) e.setAttribute("aria-pressed", String(on.includes(id))); sync(); return; }
    lock = true; caught = !!R.culprit; sync(); sound.sfx(caught ? "rotulador" : "bien"); splash(PX[0] + 118, PX[1] + 140, 760); if (R.who && R.who !== g.who) g.turn(R.who); g.say(R.good, R.mood ?? "decidida"); answers[R.label] = [...on]; await sleep(500); block(false); await turn(1600); block(true); end();
  }
  for (const id of used) bs.get(id)!.hidden = true;
  for (const r of left) { if (r !== R) { if (g.who !== o.who) g.turn(o.who); else g.hush(); } R = r; on = []; lock = false; sync(); const next = new Promise<void>((v) => { end = v; }); if (AUTO) void sleep(1100).then(async () => { for (const id of r.ok.slice(0, r.need)) { bs.get(id)!.click(); await sleep(240); } await sleep(300); check.el.click(); }); await next; mark(); if (r === o.rounds.at(-1)) break; if (!r.free) for (const id of on) { used.add(id); bs.get(id)!.hidden = true; } solved.push(r); on = []; }
  own.board[o.id] = Object.values(answers).flat(); save(); leave(); void blob; void hatch; void poly; return answers;
}
