// Enero de 1975: la ventana, el nombre del lenguaje y una pregunta que no hace nadie de la sala.
import { at, blob, cold, fill, hot, K, outline, PAPER, poly, rays, shape, slab, stroke, type Ctx } from "../ink";
import { figure } from "../cast/figures";
import { paperWindow, room } from "../places/room";
import { freeDesk } from "../play/libre";
import { cup, sheet, teletype } from "../props/things";
import { printed } from "./acto1";
import { art, bust, cam, camT, comic, duo, flat, L, N } from "./kit";

/** Un caramelo de palo, que en esta historia es un apretón de manos. */
const lolly = (c: Ctx) => { stroke(c, K, 17, [[0, 20], [16, 190]], "firme"); stroke(c, PAPER, 9, [[0, 20], [16, 190]], "firme"); shape(c, hot(), blob(0, -16, 54, 54), 8); stroke(c, PAPER, 8, [[-28, -30], [-14, -46], [6, -50]], "ambos"); };
const letter = (c: Ctx) => sheet(c, 620, 360, ["AEROLÍNEAS PACÍFICO", "", "Estimada señorita Salas:", "Nos equivocamos.", "Su puesto la espera.", "", "Reciba nuestras disculpas."], 30, { 0: cold() });

export const EP = {
  async ventana() {
    await comic("enero", "negro", [[0.58, [1]], [0.42, [0.34, 0.3, 0.36]]], [
      art(cam(1240, 420, 0.74, (c) => room(c, { window: true, chair: false, people: (c) => { at(c, 900, 742, 0.96, () => figure(c, "pat")); at(c, 1560, 750, 0.96, () => figure(c, "nora")); } })), [N("San José. Enero de 1975."), L("pat", "Nos han dado una *ventana*. De las de verdad.", "sonrie", { at: [0.17, 0.44], tail: [0.296, 0.262], max: 250 })], { from: "izq" }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5 - 168, h * 0.5 - 150, 1.4, () => paperWindow(c, true)); }, [], { hold: 900, from: "golpe", live: camT(0, 0, 1, () => undefined) }),
      bust("pat", [L("pat", "Da al aparcamiento.", "sonrie")], { bg: flat("fria", "der") }),
      bust("nora", [L("nora", "Es *preciosa*.", "risa")], { bg: flat("calida", "izq"), flip: true }),
    ]);
    await comic("enero", "hoja", [[0.5, [0.54, 0.46]], [0.5, [0.32, 0.32, 0.36]]], [
      duo("grady", "nora", [L("grady", "Oiga, Salas. ¿Cuánto se tarda en aprender esto?", "duda"), L("nora", "*Doce* preguntas.", "sonrie")], { bg: flat("fria", "suelo"), k: 0.74 }),
      duo("grady", "pat", [L("grady", "¿Y si uno es un poco burro?", "duda"), L("pat", "*Trece*.", "risa")], { bg: flat("calida", "suelo"), k: 0.66 }),
      bust("ibarra", [L("ibarra", "Caso cerrado. El de *verdad*.", "sonrie")], { bg: flat("calida", "der"), pose: { alt: "sincaramelo" } }),
      art((c, w, h) => { flat("fria", "izq")(c, w, h); at(c, w * 0.56, h * 0.5, 0.84, () => lolly(c), 0.22); }, [L("voz", "Tenga. Se lo ha ganado.", undefined, { at: [0.42, 0.14], tail: [-0.02, 0.36], max: 190 })], { from: "corte" }),
      bust("nora", [], { bg: flat("papel", "izq"), flip: true, pose: { mood: "sonrie" }, hold: 900, fore: (c, w, h) => at(c, w * 0.35, h * 0.74, 0.5, () => lolly(c), -0.5) }),
    ]);
  },
  async nombre() {
    await comic("enero", "hoja", [[0.5, [0.5, 0.5]], [0.5, [0.32, 0.36, 0.32]]], [
      bust("fenton", [L("fenton", "Ya solo falta ponerle nombre al lenguaje.", "sonrie")], { bg: flat("papel", "der"), x: 0.28 }),
      art(printed(["", "  S E Q U E L", ""], 1, 54), [L("voz", "¿Qué le parece?", undefined, { at: [0.28, 0.86], tail: [-0.02, 0.8] })], { from: "golpe" }),
      bust("pat", [L("pat", "Largo. Yo le quitaría las *vocales*.", "duda")], { bg: flat("calida", "der") }),
      bust("fenton", [], { bg: flat("negro", "no"), x: 0.5, pose: { mood: "duda", look: [0.5, -0.8] }, hold: 1200, push: 1.06 }),
      bust("fenton", [L("fenton", "...", "sorpresa", { max: 90 })], { bg: flat("fria", "izq"), flip: true, from: "golpe" }),
    ]);
  },
  async carta() {
    await comic("enero", "hoja", [[0.56, [0.62, 0.38]], [0.44, [0.34, 0.66]]], [
      art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.06, h * 0.12, 1, () => letter(c), -0.03); at(c, w * 0.83, h * 0.94, 1.02, () => cup(c, true)); }, [], { hold: 1700, from: "izq" }),
      bust("pat", [L("pat", "¿Te vas a *volar* otra vez?", "triste")], { bg: flat("calida", "izq"), flip: true }),
      bust("nora", [], { bg: flat("negro", "no"), x: 0.5, pose: { mood: "duda", look: [0.9, 0.5] }, hold: 1100, push: 1.06 }),
      bust("nora", [L("nora", "No. Me quedo.", "sonrie"), L("nora", "Aquí por fin *contestan*.", "sonrie")], { bg: flat("calida", "rayos"), x: 0.24, k: 0.92, pose: { alt: "credencial" }, from: "golpe" }),
    ]);
  },
  async noche() {
    await comic("enero", "negro", [[0.5, [0.4, 0.6]], [0.5, [0.34, 0.66]]], [
      art((c, w, h) => { flat("fria", "no")(c, w, h); rays(c, K, w * 0.5, h * 0.5, 150, w, 30, 4, 0.04); at(c, w * 0.5, h * 1.02, 1.12, () => teletype(c, 120, 0)); }, [N("Y una noche, sin que nadie tecleara nada...", [0, 1], { max: 280 })], { from: "corte", boom: { t: "TAC", x: 0.05, y: 0.1, size: 60, rot: -0.12, col: PAPER } }),
      art(printed(["¿Y TÚ", "QUIÉN ERES?"], 99, 82), [], { hold: 1500, push: 1.05, from: "golpe", sfx: "imprime" }),
      bust("nora", [], { bg: flat("fria", "der"), pose: { mood: "sorpresa" }, hold: 900 }),
      (w, h) => ({ set: flat("calida", "rayos"), cast: [{ who: "nora", x: w * 0.3, y: h * 0.56, k: 1.05, pose: { mood: "sonrie", look: [0, 0], turn: 0 } }], lines: [L("nora", "A mí ya me conoce.", "sonrie"), L("nora", "Creo que va por *ti*.", "sonrie")], from: "golpe" }),
    ], { bg: K });
  },
  tu: () => freeDesk({ theme: "enero", leave: "SEGUIR" }),
};
void fill; void hot; void outline; void poly; void slab;
