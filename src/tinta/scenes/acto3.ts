// Acto 3: la silla vacía.
import { at, blob, fill, glow, hot, ink, K, line, PAPER, poly, rays, slab, spatter, stroke, type Ctx } from "../ink";
import { drawPerson } from "../cast/people";
import { exec, figure } from "../cast/figures";
import { note, solved } from "../game";
import { word } from "../letters";
import { boardroom, building, cart } from "../places/city";
import { cabin } from "../places/flight";
import { footprints } from "../places/archive";
import { gapDrawer, tower } from "../places/map";
import { room } from "../places/room";
import { anagram } from "../play/anagrama";
import { query } from "../play/consulta";
import { exhibits, suspect } from "../play/final";
import { letters } from "../play/letras";
import { predict } from "../play/predecir";
import { search } from "../play/buscar";
import { board } from "../play/tablero";
import { card, fieldWidths } from "../props/card";
import { holdCup, palm, pinch } from "../props/hands";
import { clipTie, cup, lamp, rain, sheet, umbrella } from "../props/things";
import { printed } from "./acto1";
import { art, bust, cam, chapter, comic, duo, flat, L, N, still } from "./kit";
import { seated } from "./prologo";

/** Hoja de calendario arrancable. */
const leaf = (day: string, month = "DICIEMBRE") => (c: Ctx, w: number, h: number) => { flat("calida", "no")(c, w, h); const s = Math.min(w / 300, h / 330); at(c, w / 2, h / 2, s, () => { poly(c, K, [[-96, -122], [110, -124], [112, 140], [-94, 140]]); slab(c, PAPER, [[-104, -132], [100, -134], [102, 126], [-102, 128]], 6); c.fillStyle = K; c.fillRect(-103, -133, 204, 48); word(c, month, -84, -122, { size: 24, color: PAPER, weight: 0.17 }); word(c, day, day.length > 1 ? -72 : -34, -56, { size: 122, weight: 0.2, color: hot() }); for (const x of [-60, 60]) stroke(c, K, 9, [[x, -148], [x, -122]], "firme"); }, -0.04); };
const taped = (c: Ctx) => card(c, ["L-0418", "20", "DENVER", "0042"], [8, 4, 12, 6], { taped: 13 });
const six = (c: Ctx, look = 0) => { for (let i = 0; i < 6; i++) at(c, 330 + i * 262, 648, 1.16, () => exec(c, i, { look })); };
/** La sala de la planta nueve, con los seis, Nora y su máquina a un lado y Halston de pie al otro. */
const nine = (c: Ctx, o: { halston?: boolean; nora?: boolean } = {}) => { boardroom(c, 500, { storm: true, men: () => six(c) }); if (o.nora !== false) { at(c, 250, 890, 1.02, () => figure(c, "nora")); at(c, 470, 640, 0.8, () => cart(c, 150)); } if (o.halston !== false) at(c, 1800, 892, 1.04, () => figure(c, "halston")); };
const halfFace = (c: Ctx, w: number, h: number) => { c.fillStyle = hot(); c.fillRect(0, 0, w, h); rays(c, K, w * 0.5, h * 0.4, w * 0.5, h, 26, 4, 0.05); };

export const A3 = {
  async abre() {
    await chapter("tres", "ACTO 3", "LA SILLA VACÍA", "San José, California · diciembre de 1974", (c, w, h) => { flat("negro", "no")(c, w, h); at(c, -60, -250, 0.84, () => boardroom(c, 300, { storm: true })); });
    await comic("tres", "hoja", [[1, [0.3, 0.36, 0.34]]], [
      art(leaf("16"), [N("Faltan dos semanas para cerrar el caso.", [0, 1])], { from: "golpe" }),
      art((c, w, h) => { flat("negro", "no")(c, w, h); at(c, 0, h * 0.2, 1, () => gapDrawer(c, w, h * 0.66)); }, [N("Falta una tarjeta.", [0, 1])], {}),
      art(cam(1360, 640, 1.5, (c) => room(c, { chair: true })), [N("Y falta alguien en una lista. Aún no saben *quién*.", [1, 1])], { from: "der" }),
    ]);
  },
  async antes9() {
    await comic("tres", "hoja", [[0.52, [0.44, 0.56]], [0.48, [0.3, 0.34, 0.36]]], [
      bust("ibarra", [L("ibarra", "La noche del salto. ¿Quién trabajaba, y *dónde*?", "decidida")], { bg: flat("fria", "der"), x: 0.28 }),
      duo("pat", "fenton", [L("pat", "Aquí dice: la 19, en la torre. ¿Y quién es la *19*?", "duda"), L("fenton", "Los nombres están en otra caja.", "sonrie")], { bg: flat("calida", "suelo"), k: 0.7 }),
      (w, h) => ({ set: (c) => { flat("negro", "no")(c, w, h); at(c, w * 0.06, h * 0.14, 0.52, () => card(c, ["19", "TORRE"], [5, 12], {}), -0.05); at(c, w * 0.3, h * 0.52, 0.52, () => card(c, ["19", "LOMAX"], [5, 12], { tint: "calida" }), 0.04); }, hold: 700, from: "golpe" }),
      bust("fenton", [L("fenton", "Cada tarjeta busca a su *pareja*.", "sonrie")], { bg: flat("papel", "der") }),
      bust("pat", [L("pat", "Más romántico que mi exmarido.", "cansada")], { bg: flat("calida", "izq"), flip: true }),
    ]);
  },
  async lc9() { await query("lc9", { theme: "tres", head: "16 DIC 1974", who: "pat" }); solved("lc9"); },
  async despues9() {
    await comic("tres", "corte", [[0.54, [0.56, 0.44]], [0.46, [0.34, 0.3, 0.36]]], [
      art(cam(600, 300, 0.78, (c) => tower(c, 300)), [L("halston", "¿Yo, aquella noche? En la *torre*, al teléfono. Hasta las cuatro.", undefined, { voice: "radio", at: [0.3, 0.2], tail: [-0.02, 0.5], max: 300 })], { from: "izq" }),
      art(printed(["nombre    lugar", "SALAS     PASILLO", "BRANDT    CABINA", "LOMAX     TORRE", "VEGA      MOSTRADOR", "DUNN      CABINA"], 99, 30), [], { hold: 1000, from: "golpe" }),
      bust("pat", [L("pat", "El director siempre tan servicial.", "sonrie")], { bg: flat("calida", "der") }),
      bust("nora", [], { bg: flat("negro", "no"), flip: true, pose: { mood: "duda", look: [-0.6, 0.6], light: "lado" }, hold: 1000 }),
      bust("nora", [L("nora", "Miramos a los que *están*. ¿Y si miramos a los que no?", "decidida")], { bg: flat("fria", "izq"), flip: true }),
    ]);
  },
  predice10: () => predict({ theme: "tres", who: "fenton", intro: "Con LEFT JOIN nadie se levanta de la mesa. ¿Quién se queda sin pareja?", ask: "Toca a quien *no tenga turno*.", strip: "LEFT JOIN turnos ... WHERE turnos.ficha IS NULL", columns: ["ficha", "nombre"], rows: [[8, "BRANDT"], [11, "DUNN"], [22, "GRADY"], [3, "HALSTON"], [19, "LOMAX"], [27, "RUIZ"], [15, "SALAS"], [30, "VEGA"]], keep: (r) => ["GRADY", "HALSTON", "RUIZ"].includes(String(r[1])), tab: [0, 1], side: { title: "TURNOS", rows: ["15 PASILLO", " 8 CABINA", "19 TORRE", "30 MOSTRADOR", "11 CABINA"] }, good: "Tres sillas vacías. Ahora, que lo diga ella.", bad: (m, e) => (e ? "Alguno de esos sí aparece en la lista de turnos." : m > 1 ? `Faltan ${m}. Busque cada número en la otra lista.` : "Falta uno. Busque su número en la otra lista.") }),
  async lc10() { await query("lc10", { theme: "tres", head: "17 DIC 1974" }); solved("lc10"); note("silla"); },
  async despues10() {
    await comic("tres", "corte", [[0.5, [0.4, 0.3, 0.3]], [0.5, [0.34, 0.3, 0.36]]], [
      art(printed(["nombre", "GRADY", "HALSTON", "RUIZ"], 99, 46), [], { hold: 900, from: "golpe" }),
      bust("ibarra", [L("ibarra", "Ruiz iba de pasajero. Quedan *dos*.", "decidida")], { bg: flat("calida", "der") }),
      bust("pat", [L("pat", "Halston es jefe. Los jefes no fichan.", "duda")], { bg: flat("papel", "izq"), flip: true }),
      bust("grady", [L("grady", "¡Yo tampoco fiché! Yo estaba en... Eso es asunto *mío*.", "miedo")], { bg: flat("calida", "rayos") }),
      bust("halston", [], { bg: flat("negro", "no"), flip: true, pose: { mood: "normal", light: "lado" }, hold: 900 }),
      bust("ibarra", [L("ibarra", "Un hueco no es una prueba. Tráiganme algo que *esté*.", "decidida")], { bg: flat("fria", "der") }),
    ]);
  },
  async antes11() {
    await comic("tres", "hoja", [[0.54, [0.42, 0.58]], [0.46, [0.34, 0.3, 0.36]]], [
      bust("pat", [L("pat", "La cuarenta y dos ha *vuelto*. Ella sola. Como mi gato.", "sorpresa")], { bg: flat("calida", "der"), x: 0.28 }),
      art((c, w, h) => { flat("negro", "no")(c, w, h); at(c, 0, h * 0.18, 1, () => gapDrawer(c, w, h * 0.7, true)); }, [], { hold: 900, from: "golpe" }),
      art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.56, h * 0.66, 0.66, () => palm(c, "nora", () => at(c, -210, -150, 0.62, () => taped(c), -0.1))); }, [], { hold: 600 }),
      bust("nora", [L("nora", "Ayer decía RENO.", "duda")], { bg: flat("papel", "izq"), flip: true }),
      bust("nora", [L("nora", "Ponla a la *luz*.", "decidida")], { bg: flat("negro", "no"), flip: true, pose: { light: "abajo" } }),
    ]);
  },
  contraluz: () => search({
    theme: "tres", goal: "Mírala a contraluz. Encuentra *el arreglo*.", kind: "corte", back: (c) => {
      c.fillStyle = K; c.fillRect(0, 0, 1440, 810); c.fillStyle = glow(c, 720, 330, 760, [0, PAPER], [0.5, ink(0, 0.12, 0, 1)], [1, ink(1)]); c.fillRect(0, 0, 1440, 810); at(c, 720, 84, 1.5, () => lamp(c, 90)); at(c, 210, 214, 1.96, () => taped(c), -0.02);
    },
    spots: [
      { id: "celo", box: [588, 266, 80, 268], label: "Un trozo de celo", need: true, who: "pat", text: "Un agujero *tapado* con celo. Y otro hecho encima. Esto lo ha hecho una persona.", mood: "sorpresa", clue: "celo", art: (c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5 - 13 * 42, h * 0.5 - 320, 2.9, () => taped(c)); } },
      { id: "serie", box: [226, 226, 250, 66], label: "El número de serie", who: "nora", text: "La L-0418. La que faltaba.", mood: "duda" },
      { id: "numero", box: [920, 226, 280, 66], label: "El número de orden", who: "pat", text: "Cada tarjeta lleva su número de orden. Por si se te caen. O por si las tira Grady.", mood: "sonrie" },
    ],
  }),
  async repara() {
    await comic("tres", "corte", [[0.5, [0.5, 0.5]], [0.5, [0.34, 0.3, 0.36]]], [
      bust("nora", [L("nora", "Solo ha tocado *una*. Sabía cuál lo delataba.", "decidida")], { bg: flat("fria", "der"), x: 0.28 }),
      bust("fenton", [L("fenton", "Se arregla con `UPDATE`. Y con `WHERE`, por lo que más quiera.", "duda")], { bg: flat("papel", "izq"), flip: true }),
      bust("pat", [L("pat", "Sin `WHERE` las cambia *todas*. Grady lo hizo una vez.")], { bg: flat("calida", "der") }),
      bust("grady", [], { bg: flat("negro", "no"), flip: true, pose: { mood: "cansada" }, hold: 700 }),
      bust("pat", [L("pat", "Estuvimos en agosto hasta octubre.", "cansada")], { bg: flat("calida", "izq"), flip: true }),
    ]);
  },
  async lc11() { await query("lc11", { theme: "tres", head: "19 DIC 1974", who: "pat" }); solved("lc11"); },
  async antesTaza() {
    await comic("tres", "hoja", [[1, [0.34, 0.33, 0.33]]], [
      bust("ibarra", [L("ibarra", "Mañana, planta nueve. Seis directivos.", "normal"), L("ibarra", "Si la máquina no dice un nombre, *cierro*.", "decidida")], { bg: flat("fria", "der"), x: 0.42, y: 0.6, k: 1.04 }),
      bust("grady", [L("grady", "Mañana me viene fatal.", "miedo")], { bg: flat("calida", "rayos"), x: 0.46, y: 0.6, k: 1.06 }),
      bust("halston", [L("halston", "Allí estaré. En primera fila.", "sonrie")], { bg: flat("papel", "izq"), flip: true, x: 0.58, y: 0.6, k: 1.06 }),
    ]);
  },
  sospecha: () => suspect({ theme: "tres", who: "nora", intro: "Quedan dos sillas vacías. Antes de preguntar, dilo tú.", ask: "¿Quién crees *tú* que fue?", options: [{ who: "grady", id: "GRADY", label: "GRADY", why: "Tiene llave. No fichó. Y no quiere decir dónde estaba.", reply: "Ojalá no. Con lo mal que miente..." }, { who: "halston", id: "HALSTON", label: "HALSTON", why: "Tiene llave. No fichó. Y siempre llega en el peor momento.", reply: "Eso habrá que decirlo delante de él." }] }),
  async taza() {
    await comic("tres", "negro", [[0.5, [0.4, 0.26, 0.34]], [0.5, [0.3, 0.3, 0.4]]], [
      art(cam(350, 452, 0.72, (c) => room(c, { people: (c) => at(c, 300, 742, 0.9, () => figure(c, "halston")) })), [N("Aquella noche llovía como *nunca*.", [0, 1])], { from: "izq" }),
      art((c, w, h) => { flat("fria", "no")(c, w, h); fill(c, PAPER, blob(w * 0.5, h * 0.94, w * 0.44, h * 0.13, 14, 0.08)); at(c, w * 0.5, h * 0.95, h / 700, () => umbrella(c, true), 0.05); }, [], { hold: 800 }),
      bust("halston", [L("halston", "Solo venía a desearles suerte.", "sonrie")], { bg: flat("calida", "izq"), flip: true }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.4, h * 0.95, 1.16, () => holdCup(c, "halston", () => cup(c, true))); }, [], { hold: 1000, from: "golpe" }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.4, h * 0.95, 1.16, () => holdCup(c, "halston", () => cup(c, false))); for (const s of [0, 1]) stroke(c, K, 9, [[w * 0.12 + s * 14, h * 0.24], [w * 0.3, h * (0.1 + s * 0.05)], [w * 0.5, h * (0.13 + s * 0.05)]], "sale", s); }, [], { hold: 1000, from: "corte" }),
      (w, h) => ({ set: flat("fria", "der"), cast: [{ who: "halston", x: w * 0.4, y: h * 0.48, k: 0.9, pose: { mood: "normal", blink: true } }], fore: (c) => at(c, w * 0.42, h * 0.98, 0.94, () => holdCup(c, "halston", () => cup(c, false))), hold: 1200 }),
    ], { bg: K });
    await comic("tres", "corte", [[1, [0.5, 0.5]]], [
      bust("halston", [L("halston", "Buenas noches. Que descansen.", "sonrie")], { bg: flat("negro", "no"), flip: true, x: 0.56, y: 0.58, k: 1.1, pose: { light: "lado" } }),
      bust("nora", [L("nora", "Ni siquiera la *miró*.", "miedo"), L("voz", "¿El qué?", undefined, { at: [0.2, 0.84], tail: [-0.02, 0.94] }), L("nora", "La taza.", "miedo")], { bg: flat("calida", "rayos"), x: 0.5, y: 0.56, k: 1.24, from: "golpe" }),
    ], { bg: K });
    await comic("noche71", "corte", [[0.72, [0.5, 0.5]], [0.28, [0.64, 0.36]]], [
      art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.4, h * 0.9, 1.62, () => holdCup(c, "hombre", () => cup(c, false))); }, [N("*1971*")], { from: "corte", hold: 900 }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.4, h * 0.9, 1.62, () => holdCup(c, "halston", () => cup(c, false))); }, [N("*1974*")], { from: "corte", hold: 1200 }),
      bust("nora", [L("nora", "Es la del *avión*. Me la llevé aquella noche. Y solo una persona sabe por qué lado se bebe.", "decidida")], { bg: flat("negro", "no"), x: 0.2, y: 0.56, k: 0.56, pose: { light: "lado" } }),
      bust("pat", [L("pat", "Ay, madre.", "miedo")], { bg: flat("fria", "izq"), flip: true, x: 0.66, k: 0.56 }),
    ], { bg: K }); note("taza");
  },
  tablero: () => board({
    id: "acto3", theme: "tres", who: "pat", intro: "No basta con que te caiga mal. ¿Qué lo ata a *él*, y solo a él?", kind: "negro",
    notes: [
      { id: "clip", text: "Usa corbata *de clip*. Como la que dejó el 18C.", why: "" }, { id: "llave", text: "Tiene *llave* del archivo.", why: "Grady también la tiene. Con eso solo no vale." }, { id: "pie", text: "Arrastra un pie y lleva *paraguas*. Como las huellas.", why: "" },
      { id: "turno", text: "Aquella noche *no fichó*.", why: "Ni Grady. Ni Ruiz. Un hueco no es una prueba." }, { id: "taza", text: "Giró la *taza* sin mirarla.", why: "" }, { id: "sonrisa", text: "*Sonríe* a todo el mundo.", why: "Eso da grima. Pero no es delito." },
    ],
    rounds: [{ photo: "halston", label: "HALSTON", ask: "¿Qué *tres* cosas lo unen al hombre del 18C?", need: 3, ok: ["clip", "pie", "taza"], good: "Madre mía. Y mañana hay que decirlo en voz alta.", mood: "sorpresa", culprit: true }],
  }),
  async antes12() {
    await comic("tres", "negro", [[0.56, [1]], [0.44, [0.34, 0.3, 0.36]]], [
      art(cam(1010, 520, 0.72, (c) => nine(c)), [N("Planta nueve. 20 de diciembre de 1974.", [0, 1])], { from: "izq", live: (c, w, _h, t) => { c.save(); c.beginPath(); c.rect(0, 0, w, 150); c.clip(); rain(c, w, 150, t, 12); c.restore(); }, fps: 10 }),
      bust("directivo", [L("directivo", "¿La *mecanógrafa* va a hacer la demostración?", "duda", { at: [0.74, 0.3], max: 200 })], { bg: flat("calida", "der") }),
      bust("fenton", [L("fenton", "La máquina no distingue.", "sonrie")], { bg: flat("papel", "izq"), flip: true }),
      bust("halston", [L("halston", "Siéntense, señores. Yo prefiero de *pie*.", "sonrie")], { bg: flat("fria", "izq"), flip: true }),
    ], { bg: K });
    await comic("tres", "corte", [[1, [0.4, 0.6]]], [
      bust("ibarra", [L("ibarra", "Pregúntele quién fue.")], { bg: flat("fria", "der"), x: 0.44, y: 0.6, k: 1.06 }),
      bust("nora", [L("nora", "Eso no lo sabe.", "normal"), L("nora", "Mejor: ¿quién estaba *allí* cada vez que apareció un billete?", "decidida")], { bg: flat("calida", "rayos"), x: 0.5, y: 0.6, k: 1.22, from: "golpe", pose: { alt: "credencial" } }),
    ], { bg: K });
  },
  async lc12() { await query("lc12", { theme: "tres", head: "20 DIC 1974", noCards: true, mask: "empleado", who: "fenton" }); solved("lc12"); },
  letras: () => letters({
    theme: "tres", name: "HALSTON", count: "13", widths: [172, 166, 172, 176, 172, 186, 250], beats: [
      { set: flat("calida", "no"), who: "grady", pose: { mood: "cansada" }, k: 0.8, y: 0.46 }, { set: flat("papel", "no"), who: "fenton", pose: { mood: "sorpresa" }, k: 0.72, y: 0.48 }, { set: flat("fria", "no"), who: "pat", pose: { mood: "sorpresa", look: [1, 0] }, k: 0.82, y: 0.48 },
      { set: (c, w, h) => { flat("fria", "no")(c, w, h); fill(c, PAPER, [[0, h * 0.84, 1], [w, h * 0.78, 1], [w, h, 1], [0, h, 1]]); line(c, K, 6, 0, h * 0.84, w, h * 0.78, 2); at(c, w * 0.2, h * 0.93, 0.6, () => umbrella(c, false), 0.3); for (let i = 0; i < 3; i++) stroke(c, PAPER, 6, [[w * (0.12 + i * 0.1), h * (0.44 - i * 0.05)], [w * (0.3 + i * 0.1), h * (0.3 - i * 0.03)]], "sale", i); }, boom: "CLAC" },
      { set: flat("calida", "no"), who: "ibarra", pose: { mood: "decidida", alt: "sincaramelo" }, k: 0.8, y: 0.48 },
      { set: (c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.6, h * 0.24, 0.72, () => pinch(c, "halston", () => at(c, -30, -24, 1, () => clipTie(c), 0.1))); } },
      { set: halfFace, who: "halston", pose: { mood: "miedo", light: "lado", alt: "sincorbata" }, k: 1.0, y: 0.48 },
    ],
  }),
  async trece() {
    await comic("tres", "corte", [[0.42, [0.5, 0.5]], [0.58, [1]]], [
      bust("directivo", [L("directivo", "Trece de quince. ¿Eso es mucho?", "duda")], { bg: flat("fria", "der") }),
      bust("fenton", [L("fenton", "Es *él*.", "decidida")], { bg: flat("papel", "izq"), flip: true }),
      bust("halston", [L("halston", "Vuelo mucho, señores. ¿Van a creer a una *máquina de escribir*?", "risa")], { bg: flat("calida", "rayos"), x: 0.34, y: 0.5, k: 1.02, from: "golpe" }),
    ], { bg: K });
  },
  pruebas: () => exhibits({
    theme: "tres", who: "halston", ask: "Miente. Toca la *prueba* que lo desmonta.",
    items: [
      { id: "turnos", label: "LOS TURNOS", art: (c, w, h) => at(c, w * 0.1, h * 0.14, 1, () => sheet(c, w * 0.82, h * 0.72, ["SALAS  PASILLO", "LOMAX    TORRE", "BRANDT  CABINA"], 17), -0.05) },
      { id: "huellas", label: "LAS HUELLAS", art: (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h + 46); at(c, w * 0.24, h * 1.02, 0.66, () => footprints(c, 2, K), -Math.PI / 2 + 0.12); } },
      { id: "taza", label: "EL CAFÉ", art: (c, w, h) => at(c, w * 0.52, h * 0.92, 0.84, () => cup(c, false)) },
      { id: "celo", label: "LA 0042", art: (c, w, h) => at(c, w * 0.06, h * 0.24, 0.4, () => taped(c), -0.06) },
      { id: "corbata", label: "LA CORBATA", art: (c, w, h) => at(c, w * 0.5, h * 0.02, 0.76, () => clipTie(c), 0.06) },
      { id: "ficha", label: "FICHA DEL 18C", art: (c, w, h) => at(c, w * 0.05, h * 0.26, 0.41, () => card(c, ["18C", "L. ASHTON", "EFECTIVO"], fieldWidths(["a", "b", "c"], [["18C", "L. ASHTON", "EFECTIVO"]]), {}), 0.05) },
    ],
    lies: [
      { says: "Además, aquella noche yo estaba en la torre. Al teléfono.", mood: "sonrie", ok: "turnos", other: "Eso no dice quién estaba en la torre.", no: { taza: "La taza, luego. Primero, la torre.", ficha: "Eso es del avión. Él habla de la torre." }, proof: "En la torre solo consta *Lomax*.", after: "¡Pues fue Grady! Él tiene llave. Él tocó esa tarjeta.", afterMood: "enfado" },
      { says: "¡Fue Grady! Él tiene llave. Él tocó esa tarjeta.", mood: "enfado", ok: "huellas", other: "Eso no dice quién entró en el archivo.", no: { celo: "Eso prueba que alguien la tocó. No quién.", turnos: "Grady tampoco fichó. Por ahí, no." }, proof: "Grady no arrastra un pie. Ni usa *paraguas*.", who: "pat", after: "Yo de ese hombre solo sé lo que dicen los informes.", afterMood: "duda" },
      { says: "Yo de ese hombre solo sé lo que dicen los informes.", mood: "duda", ok: "taza", other: "Eso sí sale en los informes.", no: { corbata: "La corbata salió en todos los periódicos.", ficha: "La ficha está en el informe. Busca algo que no esté." }, proof: "«Café con *dos de azúcar*». Lo dijo usted. No está en ningún informe: el café se lo serví *yo*.", after: "¡Se llamaba Ashton! ¡Lo pone en su lista! ¡Ashton!", afterMood: "miedo", afterAlt: { alt: "sincorbata" } },
      { says: "¡Se llamaba Ashton! ¡Lo pone en su lista! ¡Ashton!", mood: "miedo", alt: { alt: "sincorbata" }, ok: "ficha", other: "Busca el nombre. El que dio para subir.", no: {}, proof: "Sí. Vamos a leerla *despacio*." },
    ],
  }),
  anagrama: () => anagram({ theme: "tres", from: "LASHTON", to: "HALSTON", who: "nora", accused: "halston", intro: "L. Ashton. Siete letras. Póngalas en otro orden.", ask: "Ordena las letras. ¿Qué *nombre* sale?", nudge: "Empieza por la *hache*. Está de pie, al fondo de la sala.", good: "Ni siquiera se molestó en inventarse uno." }),
  async confiesa() {
    await comic("tres", "corte", [[1, [1]]], [(w, h) => ({ set: (c) => { halfFace(c, w, h); spatter(c, K, w * 0.5, h * 0.5, 700, 60, 5); }, cast: [{ who: "ibarra", x: w * 0.36, y: h * 0.48, k: 1.5, pose: { mood: "decidida", alt: "sincaramelo" } }], lines: [L("ibarra", "*Siéntese*, señor Halston.", "decidida", { at: [0.78, 0.26], size: 1.5, voice: "grito" })], from: "golpe" })]);
    await comic("tres", "negro", [[0.52, [0.36, 0.64]], [0.48, [0.36, 0.3, 0.34]]], [
      still((c, w, h) => { flat("papel", "no")(c, w, h); fill(c, K, [[0, h * 0.5, 1], [w, h * 0.38, 1], [w, h * 0.42, 1], [0, h * 0.56, 1]]); at(c, w * 0.12, h * 0.84, h / 500, () => umbrella(c, false), 1.36); }, { hold: 700 }),
      art(cam(980, 500, 0.66, (c) => cabin(c, { man: () => seated(c, "halston") })), [N("Y por primera vez en tres años, se sentó.", [0, 1])], { from: "corte", hold: 700 }),
      bust("halston", [L("halston", "Avisé *tres* veces de que esa escalera se abría en vuelo. Tres informes.", "triste")], { bg: flat("calida", "der"), pose: { alt: "sincorbata" } }),
      bust("halston", [L("halston", "Nadie los leyó.", "cansada")], { bg: flat("negro", "no"), x: 0.5, k: 1.06, y: 0.56, pose: { light: "lado", alt: "sincorbata" } }),
      bust("halston", [L("halston", "Pensé: si nadie lee, que *miren*.", "triste")], { bg: flat("fria", "izq"), flip: true, pose: { alt: "sincorbata" } }),
    ], { bg: K });
    await comic("tres", "hoja", [[0.5, [0.5, 0.5]], [0.5, [0.3, 0.3, 0.4]]], [
      bust("nora", [L("nora", "A mí tampoco me escuchó nadie.", "triste")], { bg: flat("fria", "der"), x: 0.3 }),
      bust("halston", [L("halston", "¿Y usted qué hizo?", "triste")], { bg: flat("calida", "izq"), flip: true, pose: { alt: "sincorbata" } }),
      bust("nora", [], { bg: flat("negro", "no"), x: 0.5, pose: { mood: "normal", light: "lado" }, hold: 1100 }),
      bust("nora", [L("nora", "Preguntar otra vez.", "decidida")], { bg: flat("calida", "der"), pose: { alt: "credencial" } }),
      bust("nora", [L("nora", "*Mejor.*", "decidida", { size: 1.5 })], { bg: flat("calida", "rayos"), x: 0.42, k: 1.06, pose: { alt: "credencial" }, from: "golpe" }),
    ]);
    await comic("tres", "hoja", [[1, [0.56, 0.44]]], [
      bust("grady", [L("grady", "Fresno. Concurso de chachachá.", "duda"), L("grady", "Cuarto puesto. Lo digo por si alguien lo preguntaba.", "normal")], { bg: flat("papel", "der"), x: 0.34, y: 0.58, k: 1.2 }),
      bust("pat", [L("pat", "*¿Cuarto?*", "risa")], { bg: flat("calida", "rayos"), flip: true, x: 0.56, y: 0.58, k: 1.14 }),
    ]); void line; void building; void drawPerson;
  },
};
