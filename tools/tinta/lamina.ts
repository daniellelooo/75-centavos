// Láminas de prueba del cómic: /tools/tinta/lamina.html?que=reparto&quien=nora&tema=uno
import "@fontsource/courier-prime/latin-700.css";
import { Press } from "../../src/tinta/press";
import { A, B, canvas, fill, ink, K, PAPER, type ThemeName } from "../../src/tinta/ink";
import { drawPerson, PEOPLE, type Who } from "../../src/tinta/cast/people";
import type { Light, Mood } from "../../src/tinta/cast/face";
import { word } from "../../src/tinta/letters";

const q = new URLSearchParams(location.search), D = Math.min(2, Math.max(1.5, devicePixelRatio));
const press = new Press(document.getElementById("papel") as HTMLCanvasElement), [pl, c] = canvas(innerWidth * D, innerHeight * D);
press.setTheme((q.get("tema") ?? "uno") as ThemeName); press.setTheme((q.get("tema") ?? "uno") as ThemeName);
const W = innerWidth, H = innerHeight;
c.scale(D, D); c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
const MOODS: Mood[] = ["normal", "sonrie", "risa", "habla", "duda", "sorpresa", "decidida", "triste", "enfado", "miedo", "cansada"];
const cell = (x: number, y: number, w: number, h: number, f: () => void, bg = 0) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = [B, A, PAPER, ink(0, 0.4, 0.4)][bg % 4]; c.fillRect(x, y, w, h);
  if (bg !== 2) fill(c, K, [[x + w * 0.62, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x + w * 0.8, y + h, 1]]);
  c.save(); c.translate(x, y); f(); c.restore(); c.restore(); c.strokeStyle = K; c.lineWidth = 5; c.strokeRect(x, y, w, h);
};
await document.fonts.ready;
const que = q.get("que") ?? "reparto";
if (que === "gestos") {
  const who = (q.get("quien") ?? "nora") as Who, n = 4, w = W / n, h = H / 3;
  MOODS.forEach((m, i) => cell((i % n) * w + 6, Math.floor(i / n) * h + 6, w - 12, h - 12, () => { const k = h / 470; c.translate(w * 0.46, h * 0.5); c.scale(k, k); drawPerson(c, who, { mood: m, light: (q.get("luz") ?? "lado") as Light, tilt: (i % 3 - 1) * 0.05 }); }, i));
  cell(3 * w + 6, 2 * h + 6, w - 12, h - 12, () => { const k = h / 470; c.translate(w * 0.46, h * 0.5); c.scale(k, k); drawPerson(c, who, { mood: "normal", light: "abajo", alt: "credencial" }); }, 2);
} else if (que === "uno") {
  const who = (q.get("quien") ?? "nora") as Who, k = (H / 700) * +(q.get("k") ?? 1);
  c.fillStyle = B; c.fillRect(0, 0, W, H); fill(c, A, [[0, 0, 1], [W * 0.3, 0, 1], [W * 0.1, H, 1], [0, H, 1]]); fill(c, K, [[W * 0.7, 0, 1], [W, 0, 1], [W, H, 1], [W * 0.84, H, 1]]);
  c.translate(W * 0.5, H * 0.36); c.scale(k, k); drawPerson(c, who, { mood: (q.get("gesto") ?? "normal") as Mood, light: (q.get("luz") ?? "lado") as Light, tilt: 0.03, alt: q.get("alt") ?? "" });
} else {
  const all = Object.keys(PEOPLE) as Who[], n = Math.ceil(all.length / 2) || 1, w = W / n, h = H / 2;
  all.forEach((who, i) => cell((i % n) * w + 8, Math.floor(i / n) * h + 8, w - 16, h - 16, () => { const k = h / 620; c.translate(w * 0.48, h * 0.38); c.scale(k, k); drawPerson(c, who, { mood: (q.get("gesto") ?? "normal") as Mood }); c.restore(); c.save(); word(c, who, (i % n) * w + 24, Math.floor(i / n) * h + h - 50, { size: 20, color: PAPER }); }, i));
}
press.upload(pl); press.print(D, { boil: 1, flood: 0, floodAt: [0, 0], mis: 1, tr: 1, trDir: [1, 0], dark: 0 });
(window as unknown as { listo: boolean }).listo = true;
