// L. ASHTON: las siete letras del nombre falso, para leerlas despacio.
import { ease, hot, K, line, mix, PAPER, poly, rays, slab, strong, stroke, cold, type P, type ThemeName } from "../ink";
import type { Who } from "../cast/people";
import { phase } from "../game";
import { sound } from "../sound";
import { AUTO, block, hot as button, jolt, now, redraw, sleep, splash, turn } from "../stage";
import { enter, order, Table } from "./base";
import { Bust } from "./bust";

export interface AnagramOpts { theme: ThemeName; from: string; to: string; who: Who; intro: string; ask: string; nudge: string; good: string; accused: Who }
export async function anagram(o: AnagramOpts): Promise<void> {
  const L = [...o.from], W = 150, G = 14, n = L.length, X0 = (1440 - n * W - (n - 1) * G) / 2, home = (i: number) => X0 + i * (W + G), slot: number[] = [], at = L.map(() => 0), bad = L.map(() => -1e4); let miss = 0;
  const Y0 = 96, Y1 = 316, T = new Table((c) => {
    c.fillStyle = K; c.fillRect(0, 0, 1440, 810); rays(c, hot(), 720, 250, 210, 1100, 40, 7, 0.035); for (let i = 0; i < n; i++) { poly(c, K, [[home(i) - 8, Y1 - 8], [home(i) + W + 8, Y1 - 8], [home(i) + W + 8, Y1 + 186], [home(i) - 8, Y1 + 186]]); c.strokeStyle = PAPER; c.lineWidth = 4; c.setLineDash([12, 9]); c.strokeRect(home(i) + 4, Y1 + 4, W - 8, 168); c.setLineDash([]); }
  }, (c, t) => {
    L.forEach((ch, i) => { const k = slot.indexOf(i), u = k < 0 ? 0 : ease(Math.min(1, (t - at[i]) / 300)), x = k < 0 ? home(i) : mix(home(i), home(k), u), y = k < 0 ? Y0 : mix(Y0, Y1, u) - Math.sin(u * Math.PI) * 60, q = Math.max(0, 1 - (t - bad[i]) / 420), dx = Math.sin(t * 0.05) * 9 * q; c.save(); c.translate(x + dx + W / 2, y + 86); c.rotate(Math.sin(i * 2.7) * 0.035 * (1 - u)); poly(c, K, [[-W / 2 + 8, -76], [W / 2 + 8, -78], [W / 2 + 8, 98], [-W / 2 + 8, 98]]); slab(c, k >= 0 ? strong() : PAPER, [[-W / 2, -86], [W / 2, -88], [W / 2, 88], [-W / 2, 90]], 6, i); for (let j = 0; j < 4; j++) { c.fillStyle = K; c.fillRect(-52 + j * 34, 64, 11, 15); } c.font = '700 150px "Courier Prime"'; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = k >= 0 ? PAPER : K; c.fillText(ch, 0, 42); c.textAlign = "left"; c.restore(); });
    order(c, o.ask, 30, 26, 900); void stroke; void line;
  }, true, K);
  const a = new Bust(o.who, { q: [[30, 528], [704, 522], [700, 786], [34, 788]], at: [150, 640], k: 0.52, bg: () => cold(), wedge: [[500, 500, 1], [720, 500, 1], [720, 800, 1], [590, 800, 1]] as P[], balloon: [450, 640], max: 380 }), b = new Bust(o.accused, { q: [[722, 522], [1410, 526], [1406, 788], [718, 786]], at: [1240, 640], k: 0.52, flip: true, bg: () => K, wedge: [[720, 500, 1], [1000, 500, 1], [900, 800, 1], [720, 800, 1]] as P[], balloon: [940, 640], max: 300 }); T.busts.push(a, b);
  const leave = await enter(() => T, o.theme, "negro"); phase("anagrama"); b.turn(o.accused, "duda"); a.say(o.intro, "decidida"); let end!: () => void; const done = new Promise<void>((r) => { end = r; }), bs: HTMLButtonElement[] = [];
  const pick = (i: number) => { if (slot.includes(i) || slot.length === n) return; if (L[i] !== o.to[slot.length]) { bad[i] = now(); sound.sfx("mal"); if (++miss === 3 || miss % 5 === 0) a.say(o.nudge, "duda"); redraw(); return; } at[i] = now(); slot.push(i); bs[i].hidden = true; sound.sfx("sello"); jolt(0.3); if (slot.length === 3) b.look("sorpresa"); if (slot.length === 5) b.look("miedo", { alt: "sincorbata" }); redraw(); if (slot.length === n) end(); };
  L.forEach((ch, i) => { bs[i] = button(home(i), Y0, W, 176, `Letra ${ch}`, () => pick(i), "punto mira"); }); const key = (e: KeyboardEvent) => { if (e.metaKey || e.ctrlKey || e.key.length !== 1) return; const ch = e.key.toUpperCase(), i = L.findIndex((v, j) => v === ch && !slot.includes(j)); if (i >= 0) { e.preventDefault(); pick(i); } }; window.addEventListener("keydown", key);
  if (AUTO) void sleep(900).then(async () => { for (const ch of o.to) { pick(L.findIndex((v, j) => v === ch && !slot.includes(j))); await sleep(360); } });
  await done; window.removeEventListener("keydown", key); await sleep(500); jolt(1.4); splash(720, 400, 900); sound.sfx("giro"); a.say(o.good, "decidida"); b.hush(); await sleep(700); block(false); await turn(2000); block(true); leave();
}
