// Careo: alguien dice algo y hay que tocar, en lo que imprimió la máquina, el dato que lo desmiente.
import { cold, hot, K, line, onHot, outline, PAPER, poly, strong, stroke, theme, ink, type Ctx, type P, type ThemeName } from "../ink";
import type { Mood, Pose } from "../cast/face";
import type { Who } from "../cast/people";
import type { SqlTable } from "../../game/sandbox-sql";
import { mark, note, phase, told } from "../game";
import { word, wordWidth } from "../letters";
import { sound } from "../sound";
import { AUTO, hot as button, jolt, now, redraw, sleep, turn, type Turn } from "../stage";
import { enter, order, Table } from "./base";
import { ring } from "./buscar";
import { Bust } from "./bust";

export interface Round {
  says: string; mood?: Mood; alt?: Partial<Pose>;
  /** Casillas que lo desmienten. */
  ok: (r: number, c: number, t: SqlTable) => boolean;
  /** Si se señala otra cosa. */
  no: string;
  /** Quien lo remata y lo que dice. */
  proof: string; who?: Who; proofMood?: Mood;
  /** Cómo se sale del paso. */
  after?: string; afterMood?: Mood; afterAlt?: Partial<Pose>;
}
export interface FaceOff { theme: ThemeName; who: Who; head: string; table: SqlTable; rounds: Round[]; ask?: string; clue?: string; kind?: Turn; phone?: boolean; /** Sin el «FALSO»: solo hay que señalar. */ mark?: boolean }
const num = (v: unknown) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(Math.round(v * 100) / 100) : String(v));
const tt = (c: Ctx, t: string, x: number, y: number, size: number, col = K, align: CanvasTextAlign = "left") => { c.font = `700 ${size}px "Courier Prime"`; c.fillStyle = col; c.textAlign = align; c.textBaseline = "middle"; c.fillText(t, x, y); c.textAlign = "left"; c.textBaseline = "alphabetic"; };

export async function faceOff(o: FaceOff): Promise<void> {
  const left = o.rounds.filter(() => !told()); if (!left.length) return;
  const { columns, rows } = o.table, single = rows.length === 1, X0 = 700, X1 = 1372, Y0 = 190, n = single ? columns.length : rows.length, rh = Math.min(single ? 88 : 66, 520 / (n + (single ? 0 : 1))), cw = (X1 - X0) / (single ? 1 : columns.length), fs = Math.min(30, rh * 0.5);
  const cell = (r: number, c: number): [number, number, number, number] => (single ? [X0 + 210, Y0 + c * rh + 6, X1 - X0 - 224, rh - 12] : [X0 + c * cw + 4, Y0 + (r + 1) * rh + 5, cw - 10, rh - 10]);
  let hit: [number, number] | null = null, false_ = 0, over: [number, number] | null = null;
  const T = new Table((c) => {
    c.fillStyle = PAPER; c.fillRect(0, 0, 1440, 810); poly(c, K, [[652, 34], [1416, 28], [1420, 786], [648, 786]]); poly(c, PAPER, [[640, 22], [1404, 18], [1406, 772], [638, 774]]); const band = theme.name === "uno" ? ink(0, 0.13) : theme.name === "dos" ? ink(0, 0, 0.11) : ink(0, 0.02, 0.1); c.fillStyle = band; for (let i = 0; i < n + (single ? 0 : 1); i += 2) c.fillRect(676, Y0 + i * rh, 694, rh); c.fillStyle = K; for (let y = 40; y < 764; y += 27) for (const x of [657, 1387]) { c.beginPath(); c.arc(x, y, 5.4, 0, 7); c.fill(); }
    outline(c, [[640, 22, 1], [1404, 18, 1], [1406, 772, 1], [638, 774, 1]], 7, K, 3, [-0.5, -0.8], 0.72); poly(c, strong(), [[676, 126], [1370, 123], [1370, 168], [676, 170]]); word(c, o.head, 692, 134, { size: 26, color: PAPER, weight: 0.18 });
    if (single) columns.forEach((h, i) => { const y = Y0 + (i + 0.5) * rh; tt(c, h, X0 + 4, y, Math.min(21, fs)); tt(c, num(rows[0][i]), X0 + 226, y, fs); line(c, K, 2.4, X0 - 10, Y0 + (i + 1) * rh, X1 - 6, Y0 + (i + 1) * rh, i); });
    else { columns.forEach((h, i) => tt(c, h, X0 + i * cw + 12, Y0 + rh * 0.5, Math.min(21, fs))); line(c, K, 5, X0 - 12, Y0 + rh, X1 - 4, Y0 + rh, 2); rows.forEach((r, j) => r.forEach((v, i) => tt(c, num(v), X0 + i * cw + 12, Y0 + (j + 1.5) * rh, Math.min(fs, (cw - 24) / Math.max(1, num(v).length) / 0.6)))); }
  }, (c) => {
    if (over && !hit) { const [x, y, w, h] = cell(...over); c.strokeStyle = K; c.lineWidth = 4; c.setLineDash([12, 8]); c.strokeRect(x, y, w, h); c.setLineDash([]); } if (hit) { const [x, y, w, h] = cell(...hit), v = num(rows[hit[0]][hit[1]]); ring(c, o.mark === false && !single ? [X0 - 2, y, 470, h] : single ? [x, y, Math.min(w, 46 + v.length * fs * 0.6), h] : [x, y, w, h]); } else order(c, o.ask ?? "Toca el dato que lo desmiente.", 660, 46, 700);
    void onHot;
  });
  const accused = new Bust(o.who, { q: [[30, 30], [612, 24], [606, 486], [34, 492]], at: [206, 262], k: 0.94, bg: () => hot(), wedge: [[330, 0, 1], [640, 0, 1], [640, 520, 1], [430, 520, 1]] as P[], balloon: [430, 130], max: 236, back: o.phone ? (c) => { for (let i = 0; i < 9; i++) stroke(c, K, 5, [[20, 60 + i * 52], [320, 40 + i * 52], [640, 66 + i * 52]], "ambos", i); } : undefined });
  const nora = new Bust("nora", { q: [[34, 510], [606, 504], [610, 782], [30, 786]], at: [474, 640], k: 0.62, flip: true, bg: () => cold(), wedge: [[0, 480, 1], [250, 480, 1], [180, 800, 1], [0, 800, 1]] as P[], balloon: [214, 640], max: 224 }); T.busts.push(accused, nora);
  const leave = await enter(() => T, o.theme, o.kind ?? "trama"); phase("careo");
  for (const R of left) {
    hit = null; false_ = 0; nora.turn("nora", R === o.rounds[0] ? "duda" : "decidida"); accused.look(R.mood ?? "habla", R.alt); accused.say(R.says, R.mood ?? "habla", o.phone ? "radio" : "habla"); redraw(); let tries = 0;
    await new Promise<void>((done) => {
      const all: HTMLButtonElement[] = []; const pick = async (r: number, c: number) => { if (hit) return; if (R.ok(r, c, o.table)) { hit = [r, c]; for (const b of all) b.remove(); sound.sfx("sello"); jolt(1); redraw(); done(); } else { tries++; sound.sfx("mal"); jolt(0.4); nora.say(tries > 2 ? `Piensa en lo que acaba de decir: «${R.says}»` : R.no, "duda"); redraw(); } };
      rows.forEach((row, r) => row.forEach((v, c) => { const b = button(...cell(r, c), `${columns[c]}: ${num(v)}${single ? "" : `, fila ${r + 1}`}`, () => void pick(r, c), "punto mira"); for (const e of ["pointerenter", "focus"]) b.addEventListener(e, () => { over = [r, c]; redraw(); }); for (const e of ["pointerleave", "blur"]) b.addEventListener(e, () => { over = null; redraw(); }); all.push(b); }));
      if (AUTO) void sleep(900).then(() => { for (let r = 0; r < rows.length; r++) for (let c = 0; c < columns.length; c++) if (R.ok(r, c, o.table)) return void pick(r, c); });
    });
    over = null; false_ = now(); const w = R.who ?? "nora"; if (w !== nora.who) nora.turn(w); nora.say(R.proof, R.proofMood ?? "decidida"); accused.look("sorpresa", R.afterAlt ?? R.alt); const off = o.mark !== false ? stamp(T, () => false_) : null; await sleep(420); await wait(); off?.(); if (R.after) { nora.hush(); accused.say(R.after, R.afterMood ?? "duda", o.phone ? "radio" : "habla"); if (R.afterAlt) accused.look(R.afterMood ?? "duda", R.afterAlt); false_ = 0; redraw(); await sleep(300); await wait(); } mark();
  }
  if (o.clue) note(o.clue); leave();
}
/** «FALSO», estampado en una etiqueta debajo de lo que acaba de decir. */
export function stamp(T: Table, at: () => number) { const old = T.draw.bind(T); T.draw = (c, t) => { old(c, t); if (!at()) return; const u = Math.min(1, (t - at()) / 150), k = 1 + (1 - u) * 0.7; c.save(); c.translate(474, 322); c.scale(k, k); c.rotate(-0.12); const W = 136, H = 50; poly(c, K, [[-W - 2, -H + 12], [W + 14, -H + 8], [W + 16, H + 14], [-W + 4, H + 16]]); poly(c, PAPER, [[-W, -H], [W - 2, -H - 5], [W + 4, H], [-W + 5, H + 4]]); outline(c, [[-W, -H, 1], [W - 2, -H - 5, 1], [W + 4, H, 1], [-W + 5, H + 4, 1]], 7, K, 4, [-0.5, -0.8], 0.72); outline(c, [[-W + 15, -H + 14, 1], [W - 16, -H + 10, 1], [W - 11, H - 14, 1], [-W + 19, H - 11, 1]], 6, strong(), 7, [-0.5, -0.8], 0.6); const o = { size: 52, weight: 0.3, color: strong() }; word(c, "FALSO", -wordWidth("FALSO", o) / 2, -27, o); c.restore(); }; redraw(); return () => { T.draw = old; redraw(); }; }
/** Espera a que se pulse en cualquier sitio. */
async function wait() { const { block } = await import("../stage"); block(false); await turn(1300); block(true); }
