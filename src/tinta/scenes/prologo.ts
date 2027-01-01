// 1971: el salto. Casi mudo. Aquí están, a la vista, tres de las pistas que se usan después.
import { at, cold, fill, hot, K, line, outline, PAPER, poly, slab, stroke, type Ctx, type P } from "../ink";
import { figure } from "../cast/figures";
import { cabin, seat, storm, tailStairs } from "../places/flight";
import { holdCup, pinch } from "../props/hands";
import { clipTie, cup, sheet } from "../props/things";
import { art, bust, cam, camT, comic, flat, L, N, still } from "./kit";

/** El hombre sentado, visto desde el pasillo. */
/** Sentado de verdad: la fila de delante le tapa las piernas. */
export const seated = (c: Ctx, who: "hombre" | "halston" = "hombre") => { at(c, 1010, 1060, 1.02, () => figure(c, who === "hombre" ? "hombre" : "halston", { rim: true })); for (const [x, w] of [[690, 210], [908, 216], [1132, 220]]) { const b: P[] = [[x + 6, 960, 1], [x, 790], [x + 12, 716], [x + w * 0.24, 700], [x + w * 0.76, 700], [x + w - 12, 716], [x + w, 790], [x + w - 6, 960, 1]]; outline(c, b, 15, PAPER, x); fill(c, K, b); line(c, PAPER, 4, x + 34, 742, x + w - 34, 740, x); } };
/** La nota, escrita a máquina. */
const ransom = (c: Ctx) => sheet(c, 470, 300, ["TENGO UNA BOMBA.", "", "200.000 $ EN USADOS.", "DOS PARACAÍDAS.", "LA ESCALERA DE COLA,", "ABIERTA."], 27, { 4: hot(), 5: hot() });

export async function prologo() {
  await comic("noche71", "negro", [[0.6, [1]], [0.4, [0.46, 0.54]]], [
    art(() => undefined, [N("24 de noviembre de 1971."), N("Vuelo 214 de Aerolíneas Pacífico.", [1, 1])], { live: camT(700, 420, 1.02, (c, t) => storm(c, t, false)), behind: true, fps: 12, from: "corte" }),
    art(cam(900, 500, 0.62, (c) => cabin(c, { man: () => seated(c) })), [N("Un hombre de traje oscuro ocupa el asiento 18C.")], { from: "izq" }),
    (w, h) => ({ set: (c) => { flat("calida", "der")(c, w, h); at(c, w * 0.5, h * 0.6, 0.72, () => pinch(c, "hombre", () => at(c, -330, -170, 1, () => { slab(c, PAPER, [[0, 0], [320, -6], [322, 190], [4, 194]], 6, 3); stroke(c, K, 5, [[0, 0], [160, 104], [320, -6]], "firme"); stroke(c, K, 4, [[4, 194], [120, 84]], "sale"); stroke(c, K, 4, [[322, 190], [204, 82]], "sale"); }, -0.07))); }, from: "der", lines: [L("voz", "Señorita, será mejor que *lea* la nota.", undefined, { at: [0.72, 0.2], tail: [1.02, 0.5], max: 260 })] }),
  ], { bg: K });
  await comic("noche71", "hoja", [[0.52, [0.4, 0.6]], [0.48, [0.36, 0.3, 0.34]]], [
    bust("azafata", [], { bg: flat("fria", "rayos"), x: 0.46, y: 0.52, pose: { mood: "miedo", light: "lado" }, hold: 900, push: 1.06, from: "golpe" }),
    (w, h) => ({ set: (c) => { c.fillStyle = cold(); c.fillRect(0, 0, w, h); fill(c, K, [[0, 0, 1], [w * 0.2, 0, 1], [w * 0.08, h, 1], [0, h, 1]]); at(c, w * 0.16, h * 0.1, 1.04, () => ransom(c), -0.03); }, from: "der", lines: [N("Cuatro líneas. Ninguna falta de ortografía.", [1, 1])] }),
    bust("hombre", [], { bg: flat("fria", "der"), x: 0.44, y: 0.54, pose: { light: "lado", mood: "normal" }, hold: 700, push: 1.07 }),
    (w, h) => ({ set: (c) => { flat("calida", "no")(c, w, h); at(c, w * 0.4, h * 0.94, 1.12, () => holdCup(c, "hombre", () => cup(c, false))); }, hold: 900 }),
    (w, h) => ({ set: (c) => { flat("fria", "izq")(c, w, h); at(c, w * 0.56, h * 0.2, 0.82, () => pinch(c, "hombre", () => at(c, -30, -24, 0.98, () => clipTie(c), 0.06))); }, lines: [N("Se quitó la corbata. Como quien acaba el turno.", [0, 1], { max: 230 })] }),
  ], { bg: K });
  await comic("noche71", "corte", [[0.7, [1]], [0.3, [0.62, 0.38]]], [
    (w, h) => ({ live: (c: Ctx, _w, _h, t) => at(c, w / 2 - 700, h / 2 - 416, 1.4, () => tailStairs(c, t, () => at(c, 500, 742, 0.62, () => figure(c, "hombre", { rim: true })))), behind: true, fps: 12, from: "golpe", lines: [N("A las 20:13 bajó hasta el último peldaño."), N("De noche, con lluvia y zapatos de vestir.", [1, 0.86])], set: (c) => { c.fillStyle = K; c.fillRect(0, 0, w, h); } }),
    (w, h) => ({ live: camT(960, 460, 0.86, (c, t) => storm(c, t, true, Math.sin(t / 90) > 0.96 ? 0.8 : 0)), behind: true, fps: 12, hold: 1100, from: "izq", set: (c) => { c.fillStyle = K; c.fillRect(0, 0, w, h); } }),
    still((c, w, h) => at(c, w * 0.27, h * 0.1, h / 400, () => { seat(c, -170, 0, 340, 420, 2); at(c, -6, 92, 0.7, () => clipTie(c), 0.1); }), { tone: "fria", hold: 300, lines: [N("Dejó un nombre falso, una corbata y un asiento *vacío*.", [1, 0.5], { max: 232 })] }),
  ], { bg: K });
  void poly; void outline;
}
