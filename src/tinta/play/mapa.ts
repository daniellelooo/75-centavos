// El mapa de las chinchetas: se clavan las ciudades que pasan el filtro y el cordel va haciendo el dibujo.
import { at, cold, hot, K, line, PAPER, slab, stroke, type P, type ThemeName } from "../ink";
import type { Who } from "../cast/people";
import { phase } from "../game";
import { word } from "../letters";
import { bigMap, cityAt } from "../places/map";
import { ROUTE } from "../places/room";
import { pin } from "../props/things";
import { sound } from "../sound";
import { AUTO, block, hot as button, jolt, now, redraw, sleep, splash, turn } from "../stage";
import { enter, order, Table } from "./base";
import { Bust } from "./bust";
import { cork, string } from "./tablero";

export interface MapOpts { theme: ThemeName; who: Who; intro: string; ask: string; piles: [string, number][]; min: number; no: string; good: string; goodWho?: Who }
const MX = 512, MY = 96, MW = 872, MH = 664;
export async function pins(o: MapOpts): Promise<void> {
  const ok = o.piles.filter(([, n]) => n >= o.min).map(([c]) => c), on = new Map<string, number>(); let over = "", closed = 0;
  const pos = (n: string) => cityAt(n, MX, MY, MW, MH), label = (n: string): [number, number, number, number] => { const [x, y] = pos(n), w = Math.max(148, n.length * 14 + 54), left = n === "DENVER"; return [left ? x - w - 6 : x + 18, y - 44, w, 74]; };
  const T = new Table((c) => {
    cork(c); at(c, MX, MY, 1, () => bigMap(c, MW, MH)); for (const [x, y] of [[MX + 20, MY + 14], [MX + MW - 20, MY + 14]] as const) pin(c, x, y, cold());
    for (const [n, k] of o.piles) { const [x, y, w] = label(n); c.save(); c.translate(x + w / 2, y + 30); c.rotate(Math.sin(k * 3 + x) * 0.03); for (let i = Math.min(4, k) - 1; i >= 0; i--) slab(c, i ? cold(0.5) : PAPER, [[-w / 2 + i * 5, -25 - i * 5], [w / 2 + i * 5, -26 - i * 5], [w / 2 + i * 5, 23 - i * 5], [-w / 2 + i * 5, 24 - i * 5]], 4, i + k); word(c, n, -w / 2 + 10, -17, { size: 17, weight: 0.17 }); c.font = '700 21px "Courier Prime"'; c.fillStyle = K; c.fillText(`${k} ${k === 1 ? "billete" : "billetes"}`, -w / 2 + 9, 17); c.restore(); }
  }, (c, t) => {
    const list = ROUTE.slice(0, -1), full = ok.every((n) => on.has(n)); for (let i = 0; i < list.length; i++) { const a = list[i], b = list[(i + 1) % list.length]; if (!on.has(a) || !on.has(b) || (i === list.length - 1 && !full)) continue; const s = Math.max(on.get(a)!, on.get(b)!, closed && i === list.length - 1 ? closed : 0), u = Math.min(1, (t - s) / 420), A = pos(a), B = pos(b); string(c, A, [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], i + 2); }
    if (over && !on.has(over)) { const [x, y] = pos(over); c.strokeStyle = K; c.lineWidth = 5; c.setLineDash([10, 7]); c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke(); c.setLineDash([]); } for (const n of on.keys()) pin(c, ...pos(n)); order(c, `${o.ask} *${on.size} de ${ok.length}*`, 512, 30, 880);
  }, true);
  const g = new Bust(o.who, { q: [[38, 60], [480, 54], [474, 520], [42, 526]], at: [168, 318], k: 0.78, bg: () => hot(), wedge: [[300, 30, 1], [520, 30, 1], [520, 560, 1], [390, 560, 1]] as P[], balloon: [338, 158], max: 220 }); T.busts.push(g);
  const leave = await enter(() => T, o.theme, "hoja"); phase("mapa"); g.say(o.intro); let end!: () => void; const done = new Promise<void>((r) => { end = r; }), bs = new Map<string, HTMLButtonElement>();
  const put = (n: string) => { if (on.has(n)) return; if (!ok.includes(n)) { sound.sfx("mal"); jolt(0.4); g.say(o.no, "duda"); return; } on.set(n, now()); sound.sfx("chincheta"); jolt(0.3); bs.get(n)!.remove(); over = ""; if (ok.every((q) => on.has(q))) { closed = now() + 380; end(); } redraw(); };
  for (const [n, k] of o.piles) { const [x, y, w, h] = label(n), [cx] = pos(n), b = button(Math.min(x, cx - 24), y, w + 42, h, `${n}: ${k}`, () => put(n), "punto mira"); for (const e of ["pointerenter", "focus"]) b.addEventListener(e, () => { over = n; redraw(); }); for (const e of ["pointerleave", "blur"]) b.addEventListener(e, () => { over = ""; redraw(); }); bs.set(n, b); }
  if (AUTO) void sleep(900).then(async () => { for (const n of ok) { put(n); await sleep(420); } });
  await done; await sleep(900); splash(...pos("RENO"), 700); sound.sfx("bien"); if (o.goodWho && o.goodWho !== g.who) g.turn(o.goodWho); g.say(o.good, "sorpresa"); await sleep(500); block(false); await turn(1700); block(true); leave(); void line; void stroke;
}
