// Láminas de prueba del cómic: /tools/tinta/lamina.html?que=reparto&quien=nora&tema=uno
import "@fontsource/courier-prime/latin-700.css";
import { Press } from "../../src/tinta/press";
import { A, B, canvas, cold, fill, ink, K, PAPER, type ThemeName } from "../../src/tinta/ink";
import { drawPerson, PEOPLE, type Who } from "../../src/tinta/cast/people";
import type { Light, Mood } from "../../src/tinta/cast/face";
import { word } from "../../src/tinta/letters";
import * as H from "../../src/tinta/props/hands";
import * as T from "../../src/tinta/props/things";
import { card, fieldWidths } from "../../src/tinta/props/card";
import * as R from "../../src/tinta/places/room";
import * as Ar from "../../src/tinta/places/archive";
import * as Fl from "../../src/tinta/places/flight";
import * as Ci from "../../src/tinta/places/city";

const q = new URLSearchParams(location.search), D = Math.min(2, Math.max(1.5, devicePixelRatio));
const press = new Press(document.getElementById("papel") as HTMLCanvasElement), [pl, c] = canvas(innerWidth * D, innerHeight * D);
press.setTheme((q.get("tema") ?? "uno") as ThemeName); press.setTheme((q.get("tema") ?? "uno") as ThemeName);
const W = innerWidth, H_ = innerHeight;
c.scale(D, D); c.fillStyle = PAPER; c.fillRect(0, 0, W, H_);
const MOODS: Mood[] = ["normal", "sonrie", "risa", "habla", "duda", "sorpresa", "decidida", "triste", "enfado", "miedo", "cansada"];
const cell = (x: number, y: number, w: number, h: number, f: () => void, bg = 0) => {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = [B, A, PAPER, ink(0, 0.4, 0.4)][bg % 4]; c.fillRect(x, y, w, h);
  if (bg !== 2) fill(c, K, [[x + w * 0.62, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x + w * 0.8, y + h, 1]]);
  c.save(); c.translate(x, y); f(); c.restore(); c.restore(); c.strokeStyle = K; c.lineWidth = 5; c.strokeRect(x, y, w, h);
};
await Promise.all(["700 20px 'Courier Prime'"].map((f) => document.fonts.load(f)));
const que = q.get("que") ?? "reparto";
if (que === "gestos") {
  const who = (q.get("quien") ?? "nora") as Who, n = 4, w = W / n, h = H_ / 3;
  MOODS.forEach((m, i) => cell((i % n) * w + 6, Math.floor(i / n) * h + 6, w - 12, h - 12, () => { const k = h / 470; c.translate(w * 0.46, h * 0.5); c.scale(k, k); drawPerson(c, who, { mood: m, light: (q.get("luz") ?? "lado") as Light, tilt: (i % 3 - 1) * 0.05 }); }, i));
  cell(3 * w + 6, 2 * h + 6, w - 12, h - 12, () => { const k = h / 470; c.translate(w * 0.46, h * 0.5); c.scale(k, k); drawPerson(c, who, { mood: "normal", light: "abajo", alt: "credencial" }); }, 2);
} else if (que === "figuras") {
  const F = await import("../../src/tinta/cast/figures"); const l = ["nora", "azafata", "pat", "fenton", "halston", "ibarra", "grady", "hombre"] as const; c.fillStyle = PAPER; c.fillRect(0, 0, 1440, 400); c.fillStyle = cold(); c.fillRect(0, 400, 1440, 10);
  l.forEach((f, i) => { c.save(); c.translate(100 + i * 178, 392); c.scale(0.6, 0.6); F.figure(c, f); c.restore(); }); c.fillStyle = K; c.fillRect(0, 410, 1440, 400); for (let i = 0; i < 6; i++) { c.save(); c.translate(130 + i * 236, 760); c.scale(1.2, 1.2); F.exec(c, i); c.restore(); }
} else if (que === "sitio") {
  const L: Record<string, [number, number, () => void]> = { cuarto: [2400, 900, () => R.room(c)], archivo: [1600, 900, () => Ar.archive(c, { missing: true })], cajones: [1200, 620, () => { Ar.drawers(c); }], cabina: [1600, 900, () => Fl.cabin(c)], tormenta: [1440, 810, () => Fl.storm(c, 900)], escalera: [1000, 800, () => Fl.tailStairs(c, 500)], aeropuerto: [1600, 900, () => Ci.airport(c, 500)], edificio: [1200, 900, () => Ci.building(c, 500)], noche: [1200, 900, () => Ci.building(c, 500, { night: true })], juntas: [2000, 900, () => { Ci.boardroom(c, 500); c.translate(1560, 600); Ci.cart(c); }], cartel: [380, 540, () => R.poster(c, 380, 540)] };
  const names = (q.get("n") ?? "cuarto").split(","), cols = names.length > 2 ? 2 : 1, w = W / cols, h = H_ / Math.ceil(names.length / cols);
  names.forEach((n, i) => { const [a, b, f] = L[n], k = Math.min((w - 10) / a, (h - 10) / b); c.save(); c.translate((i % cols) * w + 5, Math.floor(i / cols) * h + 5); c.scale(k, k); c.beginPath(); c.rect(0, 0, a, b); c.clip(); f(); c.restore(); });
} else if (que === "manos") {
  const w = W / 3, h = H_ / 2, S: [string, () => void][] = [
    ["pinza", () => { c.translate(w * 0.5, h * 0.5); H.pinch(c, "nora", () => { c.save(); c.translate(-330, -190); c.rotate(-0.06); c.scale(0.72, 0.72); card(c, ["18C", "L. ASHTON", "EFECTIVO", "IDA", "0"], [4, 11, 10, 7, 3]); c.restore(); }); }],
    ["teclas", () => { c.translate(w * 0.5, h * 0.42); c.save(); c.translate(0, 110); T.teletype(c, 60, 2); c.restore(); H.typing(c, "nora", 300); }],
    ["puño", () => { c.translate(w * 0.4, h * 0.46); H.fist(c, "halston", () => { c.save(); c.translate(0, 560); T.umbrella(c); c.restore(); }); }],
    ["señala", () => { c.translate(w * 0.12, h * 0.5); H.point(c, "ibarra"); }],
    ["taza", () => { c.translate(w * 0.36, h * 0.78); H.holdCup(c, "hombre", () => T.cup(c)); }],
    ["palma", () => { c.translate(w * 0.5, h * 0.52); H.palm(c, "pat", () => undefined); }]];
  S.forEach(([n, f], i) => cell((i % 3) * w + 8, Math.floor(i / 3) * h + 8, w - 16, h - 16, () => { c.save(); f(); c.restore(); word(c, n, 16, 14, { size: 16 }); }, i));
} else if (que === "cosas") {
  const w = W / 5, h = H_ / 3, R = [["18C", "L. ASHTON", "EFECTIVO", "IDA", "0"]], S: [string, number, () => void][] = [
    ["taza", 1, () => { c.translate(w * 0.45, h * 0.9); T.cup(c, true, 300); }], ["teletipo", 0.52, () => { c.translate(w * 0.5, h * 0.94); c.scale(0.55, 0.55); T.teletype(c); }], ["lampara", 1, () => { c.translate(w * 0.5, h * 0.3); T.lamp(c); }], ["cinta", 1, () => { c.translate(w * 0.28, 16); c.scale(0.46, 0.46); T.cabinet(c, 1, 2); }], ["caja", 1, () => { c.translate(w * 0.16, h * 0.34); T.cardBox(c, 170, 110, "PASAJEROS", 3, true); }],
    ["corbata", 1, () => { c.translate(w * 0.5, 34); c.scale(0.74, 0.74); T.clipTie(c); }], ["paraguas", 1, () => { c.translate(w * 0.5, h * 0.96); c.scale(0.38, 0.38); T.umbrella(c, true); }], ["maletin", 1, () => { c.translate(w * 0.5, h * 0.84); T.briefcase(c); }], ["telefono", 1, () => { c.translate(w * 0.5, h * 0.76); T.phone(c); }], ["billete", 1, () => { c.translate(w * 0.06, h * 0.25); c.scale(0.72, 0.72); T.bill(c, "20", "L-0418"); }],
    ["cerradura", 1, () => { c.translate(w * 0.5, h * 0.5); T.lock(c); }], ["avion", 1, () => { c.translate(w * 0.5, h * 0.5); c.scale(0.33, 0.33); T.plane(c); }], ["tarjeta", 1, () => { c.translate(w * 0.05, h * 0.25); c.scale(0.5, 0.5); card(c, R[0], fieldWidths(["a", "b", "c", "d", "e"], R)); }], ["foto", 1, () => { c.translate(w * 0.22, h * 0.08); T.photo(c, 150, 190, () => { c.translate(70, 76); c.scale(0.36, 0.36); drawPerson(c, "nora", {}); }, "NORA SALAS"); }], ["hoja", 1, () => { c.translate(w * 0.14, h * 0.12); T.sheet(c, 200, 190, ["CIUDAD", "RENO", "BOISE"]); }]];
  S.forEach(([n, , f], i) => cell((i % 5) * w + 6, Math.floor(i / 5) * h + 6, w - 12, h - 12, () => { c.save(); f(); c.restore(); word(c, n, 12, 10, { size: 13 }); }, 2 + (i % 2)));
} else if (que === "uno") {
  const who = (q.get("quien") ?? "nora") as Who, k = (H_ / 700) * +(q.get("k") ?? 1);
  c.fillStyle = B; c.fillRect(0, 0, W, H_); fill(c, A, [[0, 0, 1], [W * 0.3, 0, 1], [W * 0.1, H_, 1], [0, H_, 1]]); fill(c, K, [[W * 0.7, 0, 1], [W, 0, 1], [W, H_, 1], [W * 0.84, H_, 1]]);
  c.translate(W * 0.5, H_ * 0.36); c.scale(k, k); drawPerson(c, who, { mood: (q.get("gesto") ?? "normal") as Mood, light: (q.get("luz") ?? "lado") as Light, tilt: 0.03, alt: q.get("alt") ?? "" });
} else {
  const all = Object.keys(PEOPLE) as Who[], n = Math.ceil(all.length / 2) || 1, w = W / n, h = H_ / 2;
  all.forEach((who, i) => cell((i % n) * w + 8, Math.floor(i / n) * h + 8, w - 16, h - 16, () => { const k = h / 620; c.translate(w * 0.48, h * 0.38); c.scale(k, k); drawPerson(c, who, { mood: (q.get("gesto") ?? "normal") as Mood }); c.restore(); c.save(); word(c, who, (i % n) * w + 24, Math.floor(i / n) * h + h - 50, { size: 20, color: PAPER }); }, i));
}
press.upload(pl); press.print(D, { boil: 1, flood: 0, floodAt: [0, 0], mis: 1, tr: 1, trDir: [1, 0], dark: 0 });
(window as unknown as { listo: boolean }).listo = true;
