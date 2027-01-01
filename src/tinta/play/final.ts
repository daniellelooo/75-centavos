// Antes del final: a quién señalas tú. Y en la sala de juntas: cada mentira, con su prueba.
import { at, blob, cold, fill, hot, K, outline, PAPER, poly, slab, strong, type Ctx, type P, type ThemeName } from "../ink";
import type { Mood, Pose } from "../cast/face";
import type { Who } from "../cast/people";
import { mark, own, phase, save, told } from "../game";
import { word } from "../letters";
import { photo, pin } from "../props/things";
import { sound } from "../sound";
import { AUTO, block, hot as button, jolt, now, redraw, sleep, splash, turn } from "../stage";
import { enter, order, Table } from "./base";
import { ring } from "./buscar";
import { Bust } from "./bust";
import { stamp } from "./careo";
import { cork, mugshot } from "./tablero";

/** Dos fotos y una pregunta. No hay respuesta mala: se guarda y vuelve al final. */
export async function suspect(o: { theme: ThemeName; who: Who; intro: string; ask: string; options: { who: Who; id: string; label: string; why: string; reply: string }[] }): Promise<string> {
  let on = -1, over = -1; const box = (i: number): [number, number, number, number] => [520 + i * 450, 120, 380, 560], T = new Table((c) => { cork(c); o.options.forEach((q, i) => { const [x, y, w] = box(i); at(c, x, y, 1, () => { photo(c, w, 420, () => mugshot(c, q.who, w, 420), q.label, i ? hot(0.5) : cold(0.5)); pin(c, w / 2, 2); }, 0); void y; }); }, (c) => {
    o.options.forEach((q, i) => { const [x, y, w, h] = box(i); poly(c, K, [[x + 14, y + 452], [x + w + 2, y + 450], [x + w + 2, y + h + 12], [x + 14, y + h + 12]]); slab(c, PAPER, [[x + 6, y + 442], [x + w - 6, y + 440], [x + w - 6, y + h], [x + 6, y + h + 2]], 5, i); c.font = '700 21px "Courier Prime"'; c.fillStyle = K; wrap(c, q.why, x + 26, y + 476, w - 50, 27); if (on === i) ring(c, [x - 6, y - 4, w + 12, 424]); else if (over === i) ring(c, [x - 6, y - 4, w + 12, 424], PAPER, true); }); order(c, o.ask, 470, 34, 930, 1.16);
  });
  const g = new Bust(o.who, { q: [[34, 60], [456, 54], [450, 560], [38, 566]], at: [160, 330], k: 0.74, bg: () => hot(), wedge: [[290, 40, 1], [480, 40, 1], [480, 600, 1], [380, 600, 1]] as P[], balloon: [318, 150], max: 220 }); T.busts.push(g); const leave = await enter(() => T, o.theme, "trama"); phase("sospecha"); g.say(o.intro); let end!: () => void; const done = new Promise<void>((r) => { end = r; });
  o.options.forEach((q, i) => { const b = button(...box(i), `${q.label}. ${q.why}`, () => { if (on >= 0) return; on = i; own.suspect = q.id; save(); sound.sfx("rotulador"); jolt(0.5); g.say(q.reply, "duda"); redraw(); end(); }, "punto mira"); for (const e of ["pointerenter", "focus"]) b.addEventListener(e, () => { over = i; redraw(); }); for (const e of ["pointerleave", "blur"]) b.addEventListener(e, () => { over = -1; redraw(); }); if (AUTO && !i) void sleep(1000).then(() => b.click()); });
  await done; await sleep(500); block(false); await turn(1500); block(true); leave(); return own.suspect;
}
function wrap(c: Ctx, t: string, x: number, y: number, max: number, lh: number) { let l = ""; for (const w of t.split(" ")) { if (c.measureText(`${l} ${w}`).width > max && l) { c.fillText(l, x, y); y += lh; l = w; } else l = l ? `${l} ${w}` : w; } c.fillText(l, x, y); }

export interface Exhibit { id: string; label: string; art: (c: Ctx, w: number, h: number) => void }
export interface Lie { says: string; mood?: Mood; alt?: Partial<Pose>; ok: string; no: Record<string, string>; other: string; proof: string; who?: Who; after?: string; afterMood?: Mood; afterAlt?: Partial<Pose> }
/** La última ronda: miente, y se le enseña la prueba que toca. */
export async function exhibits(o: { theme: ThemeName; who: Who; items: Exhibit[]; lies: Lie[]; ask: string }): Promise<void> {
  const left = o.lies.filter(() => !told()); if (!left.length) return;
  const used = new Set<string>(o.lies.filter((l) => !left.includes(l)).map((l) => l.ok)), cw = 236, ch = 300, X0 = 664, Y0 = 96, box = (i: number): [number, number, number, number] => [X0 + (i % 3) * (cw + 16), Y0 + Math.floor(i / 3) * (ch + 34), cw, ch]; let over = -1, hit = -1, false_ = 0;
  const T = new Table((c) => {
    c.fillStyle = K; c.fillRect(0, 0, 1440, 810); o.items.forEach((q, i) => { const [x, y, w, h] = box(i); c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = [cold(), hot(), PAPER][(i * 2 + Math.floor(i / 3)) % 3]; c.fillRect(0, 0, w, h); q.art(c, w, h - 46); c.restore(); outline(c, [[x, y, 1], [x + w, y - 2, 1], [x + w, y + h, 1], [x, y + h, 1]], 8, K, i); slab(c, PAPER, [[x - 3, y + h - 46], [x + w + 3, y + h - 48], [x + w + 3, y + h + 2], [x - 3, y + h + 3]], 6, i); word(c, q.label, x + 14, y + h - 36, { size: Math.min(25, (w - 28) / q.label.length / 0.62), weight: 0.18 }); });
  }, (c) => { o.items.forEach((q, i) => { const [x, y, w, h] = box(i); if (used.has(q.id)) { c.fillStyle = "rgba(0,0,0,0)"; for (const [lw, col] of [[18, K], [9, strong()]] as const) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + 24, y + 24); c.lineTo(x + w - 24, y + h - 70); c.stroke(); } } }); if (hit >= 0) ring(c, box(hit)); else if (over >= 0) ring(c, box(over), PAPER, true); order(c, o.ask, 664, 26, 740); });
  const a = new Bust(o.who, { q: [[30, 30], [632, 24], [626, 486], [34, 492]], at: [206, 262], k: 0.94, bg: () => hot(), wedge: [[330, 0, 1], [660, 0, 1], [660, 520, 1], [440, 520, 1]] as P[], balloon: [436, 130], max: 250 }), n = new Bust("nora", { q: [[34, 510], [626, 504], [630, 782], [30, 786]], at: [488, 640], k: 0.62, flip: true, bg: () => cold(), wedge: [[0, 480, 1], [250, 480, 1], [180, 800, 1], [0, 800, 1]] as P[], balloon: [218, 640], max: 240 }); T.busts.push(a, n);
  const leave = await enter(() => T, o.theme, "trama"); phase("pruebas");
  for (const R of left) {
    hit = -1; false_ = 0; n.turn("nora", "decidida"); a.look(R.mood ?? "habla", R.alt); a.say(R.says, R.mood ?? "habla"); redraw(); const bs: HTMLButtonElement[] = [];
    await new Promise<void>((done) => { o.items.forEach((q, i) => { if (used.has(q.id)) return; const b = button(...box(i), q.label, () => { if (hit >= 0) return; if (q.id !== R.ok) { sound.sfx("mal"); jolt(0.4); n.say(R.no[q.id] ?? R.other, "duda"); return; } hit = i; for (const x of bs) x.remove(); sound.sfx("sello"); jolt(1.1); redraw(); done(); }, "punto mira"); for (const e of ["pointerenter", "focus"]) b.addEventListener(e, () => { over = i; redraw(); }); for (const e of ["pointerleave", "blur"]) b.addEventListener(e, () => { over = -1; redraw(); }); bs.push(b); if (AUTO && q.id === R.ok) void sleep(900).then(() => b.click()); }); });
    over = -1; false_ = now(); if (R.who && R.who !== "nora") n.turn(R.who); n.say(R.proof, "decidida"); a.look("sorpresa", R.afterAlt ?? R.alt); const off = stamp(T, () => false_); await sleep(450); block(false); await turn(1500); block(true); used.add(R.ok); false_ = 0; off(); if (R.after) { n.hush(); a.say(R.after, R.afterMood ?? "duda"); if (R.afterAlt) a.look(R.afterMood ?? "duda", R.afterAlt); redraw(); await sleep(300); block(false); await turn(1400); block(true); } mark();
  }
  splash(330, 300, 700); await sleep(300); leave(); void fill; void blob;
}
