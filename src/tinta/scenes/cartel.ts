// Piezas para enseñar el juego fuera de él: la imagen que se comparte y la lámina de la portada del sitio.
// /la-consulta/?pagina=social (se recorta a 1200x630) y /la-consulta/?pagina=lamina (1280x720). Las saca tools/tinta/piezas.mjs.
import { at, cold, fill, hot, K, onHot, PAPER, poly, slab, type Ctx } from "../ink";
import { caption, word, wordWidth } from "../letters";
import { card, CARD_H, CARD_W } from "../props/card";
import { poster } from "../ui/portada";
import { Page, rows } from "../page";
import { show } from "../stage";
import { art, bust, flat, L, type Make } from "./kit";

/** Un montón de tarjetas con cuántas hay y de qué ciudad son. El origen es el centro de la primera, a ras de mesa. */
function pile(c: Ctx, n: number, name: string, seed: number) {
  const k = 0.41, w = CARD_W * k, h = CARD_H * k, mid = (n - 1) / 2; let x = 0, y = 0;
  for (let i = 0; i < n; i++) { x = -w / 2 + (i - mid) * 7; y = -h - i * 25; at(c, x, y, k, () => card(c, [name, "20", `L-04${10 + seed * 4 + i}`], [11, 4, 8], { plain: true, tint: (i + seed) % 3 === 1 ? "calida" : "papel" }), Math.sin(seed * 3 + i * 2.1) * 0.025); }
  slab(c, hot(), [[x + w - 46, y - 22], [x + w + 12, y - 25], [x + w + 14, y + 40], [x + w - 44, y + 42]], seed + 3, 5); const m = String(n), z = { size: 44, weight: 0.22 }; word(c, m, x + w - 16 - wordWidth(m, z) / 2, y - 13, { ...z, color: K });
  const s = { size: 25, weight: 0.18 }; word(c, name, -wordWidth(name, s) / 2, 24, { ...s, color: PAPER });
}
const ASK = ["SELECT ciudad, COUNT(*)", "FROM billetes", "GROUP BY ciudad;"], KEY = /^(SELECT|FROM|GROUP|BY|COUNT\(\*\))$/;
function paper(c: Ctx, w: number, h: number) {
  flat("calida", "no")(c, w, h); at(c, 44, 40, 1, () => {
    const W = w - 92, H = h; poly(c, K, [[10, 12], [W + 12, 6], [W + 14, H], [8, H]]); slab(c, PAPER, [[0, 0], [W, -6], [W + 2, H], [-2, H]], 4); c.fillStyle = K; for (let y = 22; y < H; y += 26) for (const x of [20, W - 20]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
    const size = Math.min(50, (W - 110) / 23 / 0.6), step = size * 1.5; c.font = `700 ${size}px "Courier Prime"`; c.textBaseline = "alphabetic"; c.textAlign = "left";
    ASK.forEach((l, i) => { let x = 58; for (const q of l.split(/(\s+)/)) { const col = KEY.test(q.replace(/[,;]/g, "")); c.fillStyle = col ? cold() : K; c.fillText(q, x, 92 + i * step); if (col) c.fillText(q, x + 1, 92 + i * step); x += q.length * size * 0.6; } if (i === 2) { c.fillStyle = hot(); c.fillRect(x + 4, 92 + i * step - size * 0.72, size * 0.56, size * 0.94); } });
  }, -0.012);
}
const PILES: [string, number][] = [["RENO", 4], ["BOISE", 3], ["PORTLAND", 3], ["SACRAMENTO", 3], ["DENVER", 1], ["FRESNO", 1]];
function table(c: Ctx, w: number, h: number) {
  flat("fria", "trama")(c, w, h); const y = h - 74; fill(c, K, [[0, y + 6, 1], [w * 0.4, y - 1, 1], [w, y + 3, 1], [w, h, 1], [0, h, 1]]); PILES.forEach(([n, k], i) => at(c, w * (0.5 + (i - 2.5) * 0.161), y - 9, 1, () => pile(c, k, n, i)));
  caption(c, "*GROUP BY*: un montón por ciudad.", -4, -4, 900, { size: 30, color: onHot(), weight: 0.16 }, hot());
}

export async function cartel(que: string): Promise<void> {
  if (que === "social") { await poster(true); return; }
  const q = rows([0.5, [0.44, 0.56]], [0.5, [1]]), make: Make[] = [
    bust("nora", [L("nora", "¿En qué ciudades gasta *el dinero*?", "decidida", { at: [0.77, 0.25], size: 1.2, max: 215 })], { bg: flat("fria", "rayos"), x: 0.29, y: 0.56, k: 0.98, pose: { mood: "decidida", look: [0.5, 0.1] } }),
    art(paper), art(table),
  ];
  const p = new Page(make.map((m, i) => { const xs = q[i].map((v) => v[0]), ys = q[i].map((v) => v[1]); return m(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); }), { layout: q, still: true }); await show(() => p, { kind: "corte", theme: "dos" }); await p.play();
}
