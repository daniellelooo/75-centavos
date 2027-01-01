// La mesa: la consulta hecha con las manos. Las tarjetas de la tabla caen, se enganchan (JOIN), se descartan (WHERE),
// se amontonan (GROUP BY), se tachan las casillas que nadie pidió (SELECT) y se ordenan (ORDER BY).
// Cada palabra de la consulta entra como una onomatopeya y la tira de papel marca por dónde va la máquina.
import { cold, ease, hot, K, mix, once, outline, PAPER, poly, slab, stroke, strong, theme, type Ctx, type P } from "../ink";
import { boom, caption, captionSize, layout, text, wordWidth } from "../letters";
import { capFill, capInk } from "../page";
import { CARD_H, CARD_W, cardSheet, fieldSpan, fieldWidths } from "../props/card";
import { cardBox, cup } from "../props/things";
import { settings } from "../settings";
import { sound } from "../sound";
import { clearLayer, hot as button, isOver, jolt, now, pause, say, view, VH, VW, type Scene } from "../stage";
import { looked, readColumns, type Pair, type Trace } from "./trace";
import type { Kind } from "./plan";

interface Card { deck: number; fields: string[]; w: number[]; x: number; y: number; r: number; k: number; x0: number; y0: number; r0: number; k0: number; x1: number; y1: number; r1: number; k1: number; t0: number; d: number; arc: number; fall: boolean; gone: boolean; tab: string; mark: 0 | 1 | -1; markAt: number; bars: number[]; barAt: number; z: number; ghost: boolean; clip: boolean; warm: boolean; taped?: number }
interface Unit { cards: Card[]; key: string }
const NAME: Record<Kind, string> = { select: "SELECT", from: "FROM", join: "JOIN", where: "WHERE", group: "GROUP BY", having: "HAVING", order: "ORDER BY", limit: "LIMIT", update: "UPDATE", set: "SET" };
const TOP = 226, MID = 512;
const n$ = (n: number, one: string, many: string) => `*${n}* ${n === 1 ? one : many}`;

/** Foco de la lámpara: la tinta del acto en el centro y puntos negros que crecen hasta cerrar en negro. */
export function light(c: Ctx) {
  c.fillStyle = K; c.fillRect(-400, -400, VW + 800, VH + 800); c.fillStyle = cold(0.95); c.beginPath(); c.ellipse(720, 500, 1010, 520, 0, 0, 7); c.fill();
  c.fillStyle = K; for (let y = -10; y < VH + 20; y += 15) for (let x = (Math.round(y / 15) % 2) * 8.5; x < VW + 20; x += 17) { const d = Math.hypot((x - 720) / 1010, (y - 500) / 520), r = (d - 0.62) * 27; if (r > 0.6) { c.beginPath(); c.arc(x, y, Math.min(13, r), 0, 7); c.fill(); } }
}
const tick = (c: Ctx) => { stroke(c, K, 25, [[8, 44], [32, 72, 1], [92, 6]], "sale"); stroke(c, PAPER, 12, [[10, 45], [32, 70, 1], [88, 10]], "sale", 2); };
const cross = (c: Ctx) => { for (const w of [26, 13]) { stroke(c, w > 20 ? K : hot(), w, [[12, 8], [48, 44], [88, 80]], "firme", 2); stroke(c, w > 20 ? K : hot(), w, [[88, 10], [50, 42], [10, 82]], "firme", 3); } };

export class Mesa implements Scene {
  edge = K;
  private bg: HTMLCanvasElement; private ok: HTMLCanvasElement; private no: HTMLCanvasElement; private strip: [HTMLCanvasElement, number, number] | null = null;
  private word: [HTMLCanvasElement, number] | null = null; private note: [HTMLCanvasElement, number, number, number] | null = null;
  private tags: { cv: HTMLCanvasElement; x: number; y: number; w: number; h: number; t: number; key: string; gone: number }[] = [];
  private cards: Card[] = []; private units: Unit[] = []; private busy = 0; private quick = false; private z = 0; private born = now(); private away = 0; private boxes: string[];
  constructor(private t: Trace, private speed = 1) {
    const s = view.z; this.bg = once(VW + 800, VH, s, (c) => { c.translate(400, 0); light(c); c.save(); c.translate(1352, 832); c.scale(0.62, 0.62); cup(c); c.restore(); }); this.ok = once(100, 90, s, tick); this.no = once(100, 90, s, cross); this.boxes = t.decks.map((d) => d.src.table.toUpperCase());
  }
  draw(c: Ctx, t: number) {
    const u = settings.calm ? 1 : ease((t - this.born) / 420); c.drawImage(this.bg, -400, (1 - u) * 260, VW + 800, VH);
    c.save(); c.translate(0, (1 - u) * 500 + (this.away ? ease((t - this.away) / 380) * 130 : 0)); this.boxes.forEach((b, i) => { c.save(); c.translate(i ? 1230 : 26, 742 + (this.cards.length ? 0 : -20)); cardBox(c, 176, 96, b, i * 2, true); c.restore(); }); c.restore();
    for (const g of this.tags) if (g.t <= t) { const k = g.gone ? 1 - ease((t - g.gone) / 200) : ease((t - g.t) / 180); if (k > 0) c.drawImage(g.cv, g.x + (g.w * (1 - k)) / 2, g.y + (g.h * (1 - k)) / 2, g.w * k, g.h * k); }
    for (const k of [...this.cards].sort((a, b) => a.z - b.z)) if (!k.gone) this.paint(c, k, t);
    for (const g of this.tags) if (g.key[0] === "#" && g.t <= t && !g.gone) c.drawImage(g.cv, g.x, g.y, g.w, g.h);
    if (this.strip) c.drawImage(this.strip[0], 30, 20, this.strip[1], this.strip[2]);
    if (this.word) { const q = settings.calm ? 1 : ease((t - this.word[1]) / 170), k = mix(1.7, 1, q), w = this.word[0].width / view.z, h = this.word[0].height / view.z; c.save(); c.translate(800 + w / 2, 8 + h / 2); c.rotate((1 - q) * -0.12); c.scale(k, k); c.drawImage(this.word[0], -w / 2, -h / 2, w, h); c.restore(); }
    if (this.note) c.drawImage(this.note[0], 800, 112, this.note[1], this.note[2]);
  }
  private paint(c: Ctx, k: Card, t: number) {
    c.save(); c.translate(k.x, k.y); c.rotate(k.r); c.scale(k.k, k.k); const X = -CARD_W / 2, Y = -CARD_H / 2;
    if (k.ghost) { c.setLineDash([20, 15]); c.lineWidth = 7; c.strokeStyle = K; c.strokeRect(X + 8, Y + 8, CARD_W - 16, CARD_H - 16); c.setLineDash([]); c.font = `700 ${74}px "Courier Prime"`; c.fillStyle = K; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("NULL", 0, 8); c.textAlign = "left"; c.restore(); return; }
    const s = cardSheet(k.fields, k.w, { tint: k.warm ? "calida" : k.deck ? "fria" : "papel", taped: k.taped }, view.z * 0.8, "mesa"); c.drawImage(s, X - 3, Y - 3, CARD_W + 12, CARD_H + 14);
    if (k.bars.length) for (const i of k.bars) { const u = ease((t - k.barAt - i * 50) / 200), [a, b] = fieldSpan(k.w, i); if (u > 0) { c.fillStyle = K; c.fillRect(X + a, Y + 8 + (i % 2) * 2, (b - a) * u, CARD_H - 16); } }
    if (k.clip) { c.lineCap = "round"; for (const [w, col] of [[15, K], [6, hot()]] as const) { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(`M${-X - 26} -24H${-X + 20}V8H${-X - 34}V-36H${-X + 32}`)); } }
    if (k.tab && !k.fall) { const size = 15.5 / Math.max(0.3, k.k), pad = size * 0.6; c.font = `700 ${size}px "Courier Prime"`; const w = c.measureText(k.tab).width + pad * 2, h = size * 1.5, x = X + 14; c.fillStyle = K; c.fillRect(x - 4, Y - h * 0.74 - 4, w + 8, h + 4); c.fillStyle = k.mark < 0 ? cold(0.3) : PAPER; c.fillRect(x, Y - h * 0.74, w, h); c.fillStyle = K; c.textBaseline = "middle"; c.fillText(k.tab, x + pad, Y - h * 0.74 + h * 0.54); }
    if (k.mark && t > k.markAt) { const q = ease((t - k.markAt) / 120), z = mix(1.8, 1, q) * 1.25; c.globalAlpha = q; c.drawImage(k.mark > 0 ? this.ok : this.no, -X - 110 - 50 * (z - 1), -50 * z + 30, 100 * z, 90 * z); }
    c.restore();
  }
  step(t: number) {
    let moving = t - this.born < 460 || (this.away > 0 && t - this.away < 420) || (this.word !== null && t - this.word[1] < 200);
    for (const k of this.cards) { if (k.mark && t - k.markAt < 160) moving = true; if (k.bars.length && t - k.barAt < 700) moving = true; if (!k.d) continue; const u = Math.min(1, Math.max(0, (t - k.t0) / k.d)), e = k.fall ? u * u : ease(u); k.x = mix(k.x0, k.x1, e); k.y = mix(k.y0, k.y1, e) - Math.sin(u * Math.PI) * k.arc; k.r = mix(k.r0, k.r1, e); k.k = mix(k.k0, k.k1, e); moving = true; if (u >= 1) { k.d = 0; if (k.fall) k.gone = true; } }
    for (const g of this.tags) if (t - g.t < 240 || (g.gone && t - g.gone < 240)) moving = true;
    return moving || t < this.busy;
  }
  private to(k: Card, x: number, y: number, s: number, delay = 0, d = 420, o: { arc?: number; r?: number; fall?: boolean } = {}) { const calm = settings.calm || this.quick; Object.assign(k, { x0: k.x, y0: k.y, r0: k.r, k0: k.k, x1: x, y1: y, r1: o.r ?? 0, k1: s, t0: now() + (calm ? 0 : delay / this.speed), d: calm ? 1 : d / this.speed, arc: calm ? 0 : o.arc ?? 26, fall: !!o.fall }); if (!o.fall) k.z = ++this.z; }
  private unitTo(u: Unit, x: number, y: number, s: number, delay = 0, d = 420, o: { arc?: number; r?: number; fall?: boolean } = {}) { if (u.cards.length === 1) return this.to(u.cards[0], x, y, s, delay, d, o); u.cards.forEach((k, i) => this.to(k, x + (i ? 1 : -1) * CARD_W * s * 0.5, y, s, delay, d, o)); u.cards[0].z = ++this.z; }
  private grid(units: Unit[], delay = 24, d = 420) {
    const n = units.length, pair = units.some((u) => u.cards.length > 1), cols = pair ? (n < 2 ? 1 : 2) : n <= 3 ? Math.max(1, n) : n === 4 ? 2 : n <= 6 ? 3 : n <= 16 ? 4 : n <= 25 ? 5 : 6, rowsN = Math.ceil(n / cols) || 1, s = pair ? Math.min(0.62, 520 / rowsN / (CARD_H + 46)) : [0, 0.9, 0.86, 0.78, 0.62, 0.5, 0.42][cols], w = CARD_W * s * (pair ? 2 : 1), px = Math.min(w + (pair ? 60 : 24), 1400 / cols), py = Math.min(CARD_H * s + 42, 560 / rowsN);
    units.forEach((u, i) => { const row = Math.floor(i / cols), inRow = row === rowsN - 1 && rowsN === 1 ? n : cols; this.unitTo(u, VW / 2 + ((i % cols) - (inRow - 1) / 2) * px, MID + 6 + (row - (rowsN - 1) / 2) * py, s, i * delay, d, { r: Math.sin(i * 5.1) * 0.012 }); });
  }
  private async wait(ms: number) { if (this.quick) return; this.busy = now() + ms; await pause(ms / this.speed); }
  private stage(k: Kind, msg: string, w = NAME[k]) {
    const s = view.z, size = 56; let W = 30; [...w].forEach((ch) => { W += wordWidth(ch, { size }) + size * 0.4; }); this.word = [once(W + 20, 96, s, (c) => boom(c, w, 12, 22, size, 0, theme.name === "dos" ? hot() : strong())), now()];
    const b = layout(msg, 560, { size: 18 }), [cw, ch] = captionSize(b, 18); this.note = [once(cw + 14, ch + 14, s, (c) => caption(c, msg, 4, 4, 560, { size: 18, color: capInk() }, capFill())), cw + 14, ch + 14, 0];
    this.paper(k); say(`${w}. ${msg}`); if (!this.quick) { jolt(0.35); sound.sfx("sello"); }
  }
  /** La consulta en su tira, con el trozo que toca en tinta fuerte. */
  private paper(k: Kind) {
    const size = 20, cw = 12.05, max = 58, L: { t: string; on: boolean; key: boolean }[][] = [[]]; let n = 0;
    for (const q of this.t.plan.clauses) { const on = q.k === k || (k === "select" && q.k === "select"), ws = q.raw.replace(/--[^\n]*/g, "").trim().split(/\s+/), key = NAME[q.k].split(" ").length; if (n && n + q.raw.length > max) { L.push([]); n = 0; } ws.forEach((w, i) => { if (n + w.length > max) { L.push([]); n = 0; } L[L.length - 1].push({ t: w, on, key: i < key }); n += w.length + 1; }); }
    const h = L.length * 27 + 36, w = 742, s = view.z; this.strip = [once(w, h, s, (c) => {
      poly(c, K, [[8, 10], [w - 2, 8], [w - 4, h], [6, h - 2]]); slab(c, PAPER, [[3, 3], [w - 12, 4], [w - 11, h - 9], [3, h - 9]], 5, 2); c.fillStyle = K; for (let y = 16; y < h - 14; y += 20) for (const x of [15, w - 24]) { c.beginPath(); c.arc(x, y, 3.6, 0, 7); c.fill(); }
      c.textBaseline = "alphabetic"; L.forEach((l, i) => { let x = 34; const y = 31 + i * 27; l.forEach((q, j) => { const W = q.t.length * cw; if (q.on) { c.fillStyle = strong(); c.fillRect(x - 5, y - 18, W + (l[j + 1]?.on ? cw + 5 : 10), 25); } c.font = `700 ${size}px "Courier Prime"`; c.fillStyle = q.on ? PAPER : q.key ? strong() : K; c.fillText(q.t, x, y); x += W + cw; }); });
    }), w, h];
  }
  private tabs(deck: number, cols: number[]) { const d = this.t.decks[deck]; for (const k of this.cards) if (k.deck === deck && !k.ghost) k.tab = cols.map((i) => k.fields[i]).join(" · ") || k.fields[0]; void d; }
  private tag(key: string, x: number, y: number, t: string, delay = 0, big = false) { const z = big ? 30 : 23, mx = big ? 900 : 420, b = layout(t, mx, { size: z }), [w, h] = captionSize(b, z * 0.62); const cv = once(w + 12, h + 12, view.z, (c) => { const W = w, H = h, q: P[] = [[4, 4, 1], [W, 3, 1], [W, H, 1], [4, H, 1]]; c.fillStyle = K; c.fillRect(8, 9, W, H); poly(c, key[0] === "#" ? strong() : PAPER, q.map((p) => [p[0], p[1]])); outline(c, q, 5); text(c, t, W / 2 + 2, H / 2 + 2 - b.h / 2, mx, { size: z, color: key[0] === "#" ? PAPER : K, weight: 0.16 }); }); this.tags.push({ cv, x: x - w / 2, y: y - h / 2, w: w + 12, h: h + 12, t: now() + (this.quick ? 0 : delay / this.speed), key, gone: 0 }); }

  /** Reproduce la consulta entera. Un clic adelanta; «saltar» la termina. */
  async play() {
    const b = button(1284, 22, 130, 38, "Saltar las tarjetas", () => { this.quick = true; for (const k of this.cards) if (k.d) k.t0 = -1e9; window.dispatchEvent(new Event("mesa:saltar")); }, "saltar"); b.textContent = "SALTAR ▸▸"; const esc = (e: KeyboardEvent) => { if (e.key !== "Escape" || isOver()) return; e.preventDefault(); e.stopImmediatePropagation(); b.click(); }; window.addEventListener("keydown", esc, true);
    const over = new Promise<void>((r) => window.addEventListener("mesa:saltar", () => r(), { once: true }));
    await Promise.race([this.run(), over]); window.removeEventListener("keydown", esc, true); clearLayer();
  }
  private async run() {
    const T = this.t, p = T.plan; await this.wait(260);
    T.decks.forEach((d, n) => { const w = fieldWidths(d.columns, d.rows.map((r) => r.fields)); for (const r of d.rows) this.cards.push({ deck: n, fields: r.fields, w, x: n ? 1318 : 114, y: 800, r: 0, k: 0.3, x0: 0, y0: 0, r0: 0, k0: 0, x1: 0, y1: 0, r1: 0, k1: 0, t0: 0, d: 0, arc: 0, fall: false, gone: false, tab: r.fields[0], mark: 0, markAt: 0, bars: [], barAt: 0, z: ++this.z, ghost: false, clip: false, warm: false }); });
    const of = new Map<string, Card>(); let i = 0; for (const d of T.decks) for (const r of d.rows) of.set(r.id, this.cards[i++]); const two = T.decks.length > 1, [A, B] = T.decks;
    if (p.kind === "update") return this.update(of);
    this.tabs(0, two ? looked(A.src.on ?? B.src.on ?? "", A).slice(0, 1).concat(A.columns.length > 1 ? [A.columns.length > 2 ? 1 : 1] : []) : [0, 1].filter((q) => q < A.columns.length)); if (two) this.tabs(1, looked(B.src.on ?? "", B).slice(0, 1).concat(B.columns.length > 1 ? [1] : []));
    this.stage("from", `${n$(A.rows.length, "tarjeta", "tarjetas")} de ${A.src.table}${two ? ` y *${B.rows.length}* de ${B.src.table}` : ""}, sobre la mesa.`); sound.sfx("barajar");
    this.units = A.rows.map((r) => ({ cards: [of.get(r.id)!], key: pk([r.id, null]) }));
    if (!two) { this.grid(this.units, 55, 460); await this.wait(900 + A.rows.length * 60); } else { const s = A.rows.length + B.rows.length > 18 ? 0.36 : 0.5, half = (us: Card[], x0: number, per: number) => us.forEach((k, j) => this.to(k, x0 + (j % per) * (CARD_W * s + 14), TOP + 60 + Math.floor(j / per) * Math.min(CARD_H * s + 34, 520 / Math.ceil(us.length / per)), s, j * 50)); const wide = s < 0.4 ? 3 : A.rows.length > 5 ? 2 : 1; half(A.rows.map((r) => of.get(r.id)!), wide > 1 ? 170 : 220, wide); await this.wait(900); half(B.rows.map((r) => of.get(r.id)!), B.rows.length > 5 ? (s < 0.4 ? 820 : 930) : 1180, B.rows.length > 5 ? (s < 0.4 ? 3 : 2) : 1); sound.sfx("barajar"); await this.wait(700); await this.join(of); }
    this.away = now(); if (T.kept) await this.where();
    if (T.piles) await this.piles(); else await this.read();
    if (T.ordered && !T.piles) { const want = T.ordered as Pair[]; this.stage("order", this.byOrder()); this.tabs(0, this.orderCols()); this.sortUnits(want); this.grid(this.units, 40, 620); sound.sfx("barajar"); await this.wait(1500); }
    if (T.limited && !T.piles) { const want = new Set((T.limited as Pair[]).map(pk)); this.stage("limit", want.size === 1 ? "Solo la *primera*. Las demás, al suelo." : `Solo las *${want.size}* primeras.`); this.drop((u) => !want.has(u.key)); await this.wait(600); this.grid(this.units); await this.wait(1100); }
    await this.wait(700);
  }
  private orderCols() { const o = this.t.plan.get("order")!.body, A = this.t.decks[0], c = looked(o, A); return [...c, ...(c.includes(1) ? [] : [1])].filter((i) => i < A.columns.length).slice(0, 2); }
  private byOrder() { const o = this.t.plan.get("order")!.body, d = /\bdesc\b/i.test(o); return `Por ${o.replace(/\s+(desc|asc)\b/gi, "").trim()}, de ${d ? "*mayor a menor*" : "*menor a mayor*"}.`; }
  private sortUnits(want: Pair[]) { const at = new Map(want.map((p, i) => [pk(p), i])); this.units.sort((a, b) => (at.get(a.key) ?? 99) - (at.get(b.key) ?? 99)); }
  private drop(out: (u: Unit) => boolean) { const no = this.units.filter(out); this.units = this.units.filter((u) => !out(u)); no.forEach((u, i) => u.cards.forEach((k) => { k.z = 999 + i; this.to(k, k.x + Math.sin(i * 3.3) * 70, 1020, k.k, 30 * i, 520, { fall: true, arc: 30, r: Math.sin(i * 2.1 + 1) * 0.7 }); })); if (no.length) sound.sfx("caer"); return no.length; }

  private async join(of: Map<string, Card>) {
    const T = this.t, left = !!T.decks[1].src.left, on = T.decks[1].src.on, pairs = (T.joined ?? []).slice(0, 12), more = (T.joined?.length ?? 0) - pairs.length, used = new Set<Card>(), take = (id: string) => { const k = of.get(id)!; if (!used.has(k)) { used.add(k); return k; } const n: Card = { ...k, z: ++this.z }; this.cards.push(n); return n; };
    const col = on ? on.split("=")[0].trim().split(".").pop()! : ""; const full = pairs.filter((p) => p[1]).length;
    this.stage("join", on ? `Cada tarjeta busca a quien tenga *su mismo número de ${col.replace(/"/g, "")}*.`.replace("número de parada", "código de parada") : "Sin ON, cada una se engancha con *todas*.", left ? "LEFT JOIN" : "JOIN"); await this.wait(700);
    this.units = pairs.map((p) => { const a = take(p[0]); let b: Card; if (p[1]) { b = take(p[1]); } else { b = { ...a, ghost: true, tab: "", x: a.x + 300, z: ++this.z }; this.cards.push(b); } a.clip = !!p[1]; return { cards: [a, b], key: pk(p) }; });
    const alone = this.cards.filter((k) => !this.units.some((u) => u.cards.includes(k))); this.grid(this.units, 120, 560); sound.sfx("enganche"); alone.forEach((k, i) => this.to(k, k.x, 1030, k.k, 300 + i * 40, 560, { fall: true, r: 0.5 - i * 0.2, arc: 10 })); await this.wait(1100 + pairs.length * 130);
    this.stage("join", `${n$(full + Math.max(0, more), "pareja enganchada", "parejas enganchadas")}${left && pairs.length > full ? ` y *${pairs.length - full}* con el sitio vacío: NULL` : alone.length ? `. ${n$(alone.length, "tarjeta se queda", "tarjetas se quedan")} sin pareja y fuera` : ""}.`, left ? "LEFT JOIN" : "JOIN"); await this.wait(1500);
  }
  private async where() {
    const T = this.t, w = T.plan.get("where")!.body, keep = new Set((T.kept ?? []).map(pk)), all = this.units.length; this.stage("where", `Una por una: ¿cumple${/\b(and|or)\b/i.test(w) ? " lo que se pide" : ""}?`);
    T.decks.forEach((d, n) => { const c = looked(w, d); if (c.length) this.tabs(n, [...c.slice(0, 3), ...(T.decks.length > 1 && !n && !c.includes(1) ? [1] : [])]); }); const gap = Math.min(150, 1700 / Math.max(1, all)); this.units.forEach((u, i) => { const k = u.cards[u.cards.length - 1].ghost ? u.cards[0] : u.cards[u.cards.length - 1]; k.mark = keep.has(u.key) ? 1 : -1; k.markAt = now() + (this.quick ? 0 : (250 + i * gap) / this.speed); }); if (!this.quick) this.units.forEach((_, i) => setTimeout(() => { if (!this.quick) sound.sfx("tic"); }, (250 + i * gap) / this.speed)); await this.wait(600 + all * gap);
    this.drop((u) => !keep.has(u.key)); const n = this.units.length; this.stage("where", n ? `Se ${n === 1 ? "queda" : "quedan"} *${n}* de *${all}*.` : `No se queda *ninguna*. Ni una de ${all}.`); await this.wait(520); for (const k of this.cards) k.mark = 0; this.grid(this.units); await this.wait(900);
  }
  private async piles() {
    const T = this.t, P$ = T.piles!, g = T.plan.get("group"); if (!this.units.length) return; if (g) this.stage("group", `Un montón por cada *${g.body.trim().split(".").pop()}*.`); else this.stage("select", `Sin GROUP BY van todas al *mismo montón*: ${this.units.length} tarjetas, una sola cuenta.`);
    if (g) T.decks.forEach((d, n) => { const c = looked(g.body, d); if (c.length) this.tabs(n, c.slice(0, 2)); }); const n = P$.length, cols = n <= 3 ? n : n === 4 ? 2 : 3, rowsN = Math.ceil(n / cols), s = n === 1 ? 0.8 : 0.58, px = Math.min(440, 1340 / cols), py = 560 / rowsN, at: Record<string, [number, number]> = {};
    P$.forEach((q, i) => { const x = VW / 2 + ((i % cols) - (cols - 1) / 2) * px, y = MID + (Math.floor(i / cols) - (rowsN - 1) / 2) * py + (n === 1 ? 10 : 6); at[q.key] = [x, y]; q.rows.forEach((r, j) => { const u = this.units.find((v) => v.key === pk(r)); if (u) this.unitTo(u, x + j * 4 - 8, y + 8 - j * (n === 1 ? 7 : 11), s, (i * 2 + j) * 55, 560); }); }); sound.sfx("barajar"); await this.wait(900 + this.units.length * 60);
    const label = (q: (typeof P$)[number]) => { const [x, y] = at[q.key], names = T.result?.columns ?? [], skipN = g ? q.key.split(" · ") : []; this.tag("#" + q.key, x, y + CARD_H * s * 0.5 + 8, n === 1 && !g ? names.map((c, i) => `${c} *${fmt(q.out?.[i])}*`).join(" · ") : `${skipN.join(" ")}  ${(q.out ?? []).filter((v) => !skipN.includes(String(v))).map(fmt).join(" ") || q.rows.length}`, 0, n === 1); }; P$.forEach(label); sound.sfx("sello"); await this.wait(1500);
    if (T.left) { const keep = new Set(T.left); this.stage("having", `Ahora se miran los montones: se ${keep.size === 1 ? "queda" : "quedan"} *${keep.size}* de *${n}*.`); await this.wait(900); const fall = P$.filter((q) => !keep.has(q.key)), ids = new Set(fall.flatMap((q) => q.rows.map(pk))); for (const t of this.tags) if (fall.some((q) => t.key === "#" + q.key)) t.gone = now(); this.drop((u) => ids.has(u.key)); await this.wait(1300); }
    const order = (T.limited ?? T.ordered) as string[] | undefined; if (order && n > 1) { this.stage(T.ordered ? "order" : "limit", T.ordered ? this.byOrder() : `LIMIT: solo ${order.length}.`); const gone = P$.filter((q) => !order.includes(q.key)), ids = new Set(gone.flatMap((q) => q.rows.map(pk))); this.drop((u) => ids.has(u.key)); for (const t of this.tags) t.gone = now(); const m = order.length, cs = m <= 4 ? m : 3, rn = Math.ceil(m / cs); order.forEach((key, i) => { const q = P$.find((v) => v.key === key)!, x = VW / 2 + ((i % cs) - (cs - 1) / 2) * Math.min(440, 1380 / cs), y = MID + (Math.floor(i / cs) - (rn - 1) / 2) * (560 / rn) + 6; at[key] = [x, y]; q.rows.forEach((r, j) => { const u = this.units.find((v) => v.key === pk(r)); if (u) this.unitTo(u, x + j * 4 - 8, y + 8 - j * 11, s, i * 90, 620); }); }); await this.wait(900); order.forEach((key) => label(P$.find((v) => v.key === key)!)); await this.wait(1100); }
  }
  /** SELECT: se tachan las casillas que nadie ha pedido. */
  private async read() {
    const T = this.t, cols = readColumns(T), same = T.same; if (!this.units.length) { await this.wait(700); return; }
    const names = [...(cols ?? [])].map((c) => { const [d, i] = c.split(":").map(Number); return T.decks[d].columns[i]; }); this.stage("select", cols ? `Solo se ${names.length > 1 ? "leen" : "lee"} *${names.join("* y *")}*. Lo demás, tachado.` : "Con el asterisco se leen todas las casillas.", same ? "DISTINCT" : "SELECT");
    if (cols) for (const k of this.units.flatMap((u) => u.cards)) if (!k.ghost) { k.bars = k.fields.map((_, i) => i).filter((i) => !cols.has(`${k.deck}:${i}`)); k.barAt = now(); const own = k.fields.filter((_, i) => cols.has(`${k.deck}:${i}`)); k.tab = own.join(" · "); } sound.sfx("rotulador"); await this.wait(same ? 1200 : 1700);
    if (same) { const keep: Unit[] = []; for (const g of same) { const us = g.map((p) => this.units.find((u) => u.key === pk(p))).filter((u): u is Unit => !!u); if (us.length) { keep.push(us[0]); for (const u of us.slice(1)) for (const k of u.cards) this.to(k, us[0].cards[0].x1 || us[0].cards[0].x, us[0].cards[0].y, k.k, 60, 480); us[0].cards.forEach((k) => { k.z = ++this.z + 500; }); } } const n = this.units.length; this.stage("select", `Las repetidas se meten debajo. De *${n}* quedan *${keep.length}*.`, "DISTINCT"); sound.sfx("barajar"); await this.wait(900); const ks = new Set(keep.flatMap((u) => u.cards)); this.cards.forEach((k) => { if (!ks.has(k)) k.gone = true; }); this.units = keep; this.grid(keep); await this.wait(1200); }
  }
  private async update(of: Map<string, Card>) {
    const T = this.t, D = T.decks[0], ch = new Set(T.changed), set = T.plan.get("set")!.body, col = D.columns.findIndex((c) => new RegExp(`^"?${c}"?\\s*=`, "i").test(set.trim())), w = T.plan.get("where"); this.units = D.rows.map((r) => ({ cards: [of.get(r.id)!], key: r.id })); this.tabs(0, [0, Math.max(0, col)]);
    this.stage("update", `${n$(D.rows.length, "tarjeta", "tarjetas")} de ${D.src.table}, listas para cambiar.`); this.grid(this.units, 50, 460); sound.sfx("barajar"); await this.wait(1700);
    if (w) { this.stage("where", "¿Cuál hay que cambiar?"); this.units.forEach((u, i) => { u.cards[0].mark = ch.has(u.key) ? 1 : -1; u.cards[0].markAt = now() + (200 + i * 90) / this.speed; }); await this.wait(900 + this.units.length * 90); this.drop((u) => !ch.has(u.key)); await this.wait(500); for (const k of this.cards) k.mark = 0; this.grid(this.units); await this.wait(700); }
    const n = this.units.length; this.stage("set", !n ? "Ninguna cumple: no se cambia *nada*." : w ? `Se ${n === 1 ? "perfora" : "perforan"} de nuevo ${n$(n, "tarjeta", "tarjetas")}.` : `Sin WHERE se perforan *las ${n}*. Todas. Igual que hizo Grady en agosto.`); const aft = new Map(T.after!.rows.map((r) => [r.id, r.fields])), wd = fieldWidths(D.columns, T.after!.rows.map((r) => r.fields).concat(D.rows.map((r) => r.fields))); for (const [i, u] of this.units.entries()) { const k = u.cards[0]; if (i < 15) { k.fields = aft.get(u.key)!; k.w = wd; k.warm = true; k.tab = `${k.fields[0]} · ${k.fields[Math.max(0, col)]}`; this.to(k, k.x1, k.y1, k.k1 || k.k, 0, 260, { arc: 26 }); sound.sfx("perfora"); await this.wait(w ? 500 : 130); } } jolt(w ? 0.6 : 1.4); await this.wait(1900);
  }
  leave() { this.quick = true; for (const c of [this.bg, this.strip?.[0], this.word?.[0], this.note?.[0]]) if (c) c.width = 1; this.cards = []; }
}
const pk = (p: Pair) => `${p[0]}|${p[1] ?? ""}`;
const fmt = (v: unknown) => (v === undefined || v === null ? "" : typeof v === "number" ? String(Math.round(v * 100) / 100) : String(v));
