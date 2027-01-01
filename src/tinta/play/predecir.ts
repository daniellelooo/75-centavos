// Antes de escribir: decidir con la mano qué tarjetas se quedarían. Luego se comprueba.
import { ease, K, once, PAPER, poly, slab, strong, stroke, type ThemeName } from "../ink";
import type { Who } from "../cast/people";
import { phase } from "../game";
import { CARD_H, CARD_W, cardSheet, fieldWidths } from "../props/card";
import { sound } from "../sound";
import { AUTO, block, hot as button, jolt, now, redraw, sleep, splash, turn, view } from "../stage";
import { hot } from "../ink";
import { enter, order, Table } from "./base";
import { Bust } from "./bust";
import { light } from "./mesa";

export interface PredictOpts { theme: ThemeName; who: Who; intro: string; ask: string; strip: string; columns: string[]; rows: (string | number)[][]; keep: (r: (string | number)[]) => boolean; tab: number[]; good: string; bad: (missing: number, extra: number) => string; /** segunda baraja, solo para mirar */ side?: { title: string; rows: string[] } }
export async function predict(o: PredictOpts): Promise<void> {
  const rows = o.rows.map((r) => r.map(String)), w = fieldWidths(o.columns, rows), n = rows.length, cols = o.side ? 2 : 3, rowsN = Math.ceil(n / cols), X0 = o.side ? 480 : 470, W = (o.side ? 1130 : 1420) - X0, px = W / cols, py = Math.min(176, 640 / rowsN), k = Math.min((px * 0.92) / CARD_W, (py - 38) / CARD_H), Y0 = 116 + (680 - rowsN * py) / 2, on = new Set<number>(), lift = rows.map(() => 0); let checked = false, t0 = 0;
  const at = (i: number): [number, number] => [X0 + ((i % cols) + 0.5) * px, Y0 + (Math.floor(i / cols) + 0.5) * py + 10];
  const T = new Table((c) => {
    light(c); c.fillStyle = PAPER; poly(c, K, [[462, 24], [1420, 18], [1420, 84], [462, 90]]); slab(c, PAPER, [[454, 14], [1410, 10], [1410, 74], [454, 78]], 6, 3); c.font = '700 25px "Courier Prime"'; c.fillStyle = K; c.textBaseline = "middle"; let x = 478; for (const q of o.strip.split(" ")) { c.fillStyle = /^[A-Z]{2,}$/.test(q) ? strong() : K; c.fillText(q, x, 45); x += (q.length + 1) * 15; } c.textBaseline = "alphabetic";
    if (o.side) { poly(c, K, [[1152, 112], [1424, 108], [1424, 742], [1152, 746]]); slab(c, PAPER, [[1144, 102], [1414, 98], [1414, 732], [1144, 736]], 6, 4); c.fillStyle = K; c.font = '700 22px "Courier Prime"'; c.fillText(o.side.title, 1166, 140); c.fillRect(1164, 150, 228, 4); c.font = '700 21px "Courier Prime"'; o.side.rows.forEach((r, i) => c.fillText(r, 1166, 188 + i * 36)); }
  }, (c, t) => {
    rows.forEach((r, i) => { const [x, y] = at(i), goal = on.has(i) ? 1 : 0; lift[i] += (goal - lift[i]) * 0.3; if (Math.abs(goal - lift[i]) > 0.01) redraw(); const u = lift[i], s = cardSheet(r, w, { plain: true, tint: on.has(i) ? "calida" : "papel" }, view.z * 0.8, "pre"), W = (CARD_W + 12) * k, H = (CARD_H + 14) * k; c.save(); c.translate(x, y - u * 9); c.rotate(Math.sin(i * 5.1) * 0.014 + u * 0.016); c.drawImage(s, -CARD_W * k * 0.5, -CARD_H * k * 0.5, W, H);
      const lb = o.tab.map((q) => r[q]).join(" · "); c.font = '700 17px "Courier Prime"'; const tw = c.measureText(lb).width + 18; c.fillStyle = K; c.fillRect(-CARD_W * k * 0.5 + 8, -CARD_H * k * 0.5 - 18, tw + 8, 30); c.fillStyle = PAPER; c.fillRect(-CARD_W * k * 0.5 + 12, -CARD_H * k * 0.5 - 14, tw, 24); c.fillStyle = K; c.textBaseline = "middle"; c.fillText(lb, -CARD_W * k * 0.5 + 21, -CARD_H * k * 0.5 - 1); c.textBaseline = "alphabetic";
      if (checked && (o.keep(o.rows[i]) || on.has(i))) { const good = o.keep(o.rows[i]) && on.has(i), q = ease((t - t0 - i * 40) / 140); if (q > 0) { c.translate(CARD_W * k * 0.5 - 40, -4); c.scale(0.9 * q, 0.9 * q); if (good) for (const [lw, col] of [[22, K], [11, strong()]] as const) stroke(c, col, lw, [[-34, 2], [-10, 28], [40, -40]], "firme", 2); else for (const [lw, col] of [[22, K], [11, PAPER]] as const) { stroke(c, col, lw, [[-30, -30], [0, 0], [32, 34]], "firme", 2); stroke(c, col, lw, [[32, -32], [0, 2], [-30, 34]], "firme", 3); } } } c.restore(); });
    order(c, o.ask, 30, 470, 380);
  });
  const b = new Bust(o.who, { q: [[28, 26], [430, 22], [434, 440], [24, 446]], at: [150, 276], k: 0.66, bg: () => hot(), wedge: [[250, 0, 1], [460, 0, 1], [460, 470, 1], [340, 470, 1]], balloon: [292, 110], max: 220 }); T.busts.push(b);
  const leave = await enter(() => T, o.theme, "trama"); phase("predecir"); b.say(o.intro); let end!: () => void; const done = new Promise<void>((r) => { end = r; });
  const bs = rows.map((r, i) => { const [x, y] = at(i), el = button(x - CARD_W * k * 0.5, y - CARD_H * k * 0.5 - 10, CARD_W * k, CARD_H * k + 10, `${o.columns.map((c, j) => `${c} ${r[j]}`).join(", ")}`, () => { if (checked) return; if (on.has(i)) on.delete(i); else on.add(i); el.setAttribute("aria-pressed", String(on.has(i))); sound.sfx("papel"); redraw(); }, "punto carta"); el.setAttribute("aria-pressed", "false"); return el; });
  const check = T.keys.add("COMPROBAR", 40, 690, 370, 62, () => {
    if (checked) return; const miss = o.rows.filter((r, i) => o.keep(r) && !on.has(i)).length, extra = o.rows.filter((r, i) => !o.keep(r) && on.has(i)).length; checked = true; t0 = now(); redraw(); setTimeout(redraw, 900);
    if (!miss && !extra) { sound.sfx("bien"); splash(900, 420, 700); b.say(o.good, "sonrie"); T.keys.set(check, { hide: true }); for (const e of bs) e.disabled = true; void (async () => { await sleep(500); block(false); await turn(1500); block(true); end(); })(); } else { sound.sfx("mal"); jolt(0.5); b.say(o.bad(miss, extra), "duda"); setTimeout(() => { checked = false; redraw(); }, 2200); }
  }, { col: () => hot(), size: 27 });
  const tick = setInterval(() => { if (checked && now() - t0 < 900) redraw(); }, 16); if (AUTO) void sleep(900).then(async () => { o.rows.forEach((r, i) => { if (o.keep(r)) bs[i].click(); }); await sleep(700); check.el.click(); });
  await done; clearInterval(tick); leave(); void once;
}
