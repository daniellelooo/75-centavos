// Acto 1: el hombre del 18C.
import { at, cold, fill, hot, K, line, PAPER, poly, strong, type Ctx } from "../ink";
import { figure, type Figure } from "../cast/figures";
import { PASAJEROS } from "../../stories/la-consulta/data";
import { findCup, note, solved } from "../game";
import { word } from "../letters";
import { building } from "../places/city";
import { cabin } from "../places/flight";
import { paperWindow, poster, room } from "../places/room";
import { board, mugshot } from "../play/tablero";
import { faceOff } from "../play/careo";
import { query } from "../play/consulta";
import { predict } from "../play/predecir";
import { search } from "../play/buscar";
import type { SqlTable } from "../../game/sandbox-sql";
import { card, fieldWidths } from "../props/card";
import { holdCup, palm, pinch, typing } from "../props/hands";
import { cardBox, clipTie, cup, photo, pin, sheet, teletype } from "../props/things";
import { art, bust, cam, chapter, comic, duo, flat, L, N } from "./kit";
import { seated } from "./prologo";

/** El cuarto entero encuadrado para buscar: pantalla = (x - 1360) * 0.9 + 720, y * 0.9. */
/** Las dos de pie junto a los armarios, recortadas con un filo de papel: detrás todo es negro. */
export const both = (c: Ctx) => { at(c, 682, 790, 0.94, () => figure(c, "pat", { rim: true })); at(c, 920, 806, 0.96, () => figure(c, "nora", { rim: true })); };
export const wholeRoom = (people?: (c: Ctx) => void) => (c: Ctx) => cam(1360, 450, 0.9, (c) => room(c, { people }))(c, 1440, 810);
export const printed = (lines: string[], hotAt: number, size = 30) => (c: Ctx, w: number, h: number) => { c.fillStyle = cold(); c.fillRect(0, 0, w, h); const sw = Math.max(...lines.map((l) => l.length)) * size * 0.6 + 120, sh = lines.length * size * 1.7 + 50, k = Math.min(1.25, (w * 0.86) / sw, (h * 0.86) / sh); at(c, w * 0.5 - (sw / 2) * k, h * 0.5 - (sh / 2) * k, k, () => sheet(c, sw, sh, lines, size, { [hotAt]: strong() }), -0.03); };

export const A1 = {
  async abre() {
    await chapter("uno", "ACTO 1", "EL HOMBRE DEL 18C", "San José, California · octubre de 1974", (c, w, h) => { flat("calida", "no")(c, w, h); at(c, 210, -330, 1.3, () => building(c, 0, { rain: false })); });
    await comic("uno", "hoja", [[0.56, [0.38, 0.62]], [0.44, [0.34, 0.3, 0.36]]], [
      art(cam(560, 560, 0.86, (c) => building(c, 0, { rain: false })), [N("Continental de Máquinas Contables.")], { from: "izq" }),
      art(cam(780, 420, 0.66, (c) => room(c, { people: (c) => { at(c, 330, 716, 0.86, () => figure(c, "nora")); } })), [N("Planta baja, al fondo. La puerta que nadie pide para Navidad.", [1, 0])], { from: "der" }),
      bust("pat", [L("pat", "Bienvenida al cuarto sin ventana. La ventana es *esa*.", "sonrie")], {}),
      art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.5 - 140, h * 0.5 - 112, 1.14, () => paperWindow(c, false)); }, [L("voz", "La dibujé yo.", undefined, { at: [0.3, 0.9], tail: [-0.02, 0.8] })]),
      bust("nora", [L("nora", "Tiene sol.", "duda"), L("nora", "Qué detalle.", "sonrie")], { flip: true, bg: flat("calida", "izq") }),
    ]);
    await comic("uno", "hoja", [[0.5, [0.62, 0.38]], [0.5, [0.3, 0.7]]], [
      duo("pat", "nora", [L("pat", "Cuarenta mil tarjetas. Pasajeros, billetes, turnos. El caso *entero* está aquí dentro."), L("nora", "¿Y por qué nadie lo resolvió?", "duda"), L("pat", "Porque está aquí dentro.", "cansada")], { bg: cam(2060, 320, 0.8, (c) => room(c)), k: 0.66 }),
      bust("nora", [L("voz", "Oye. Llevas la credencial al revés.", undefined, { at: [0.4, 0.14], tail: [-0.03, 0.3], max: 220 }), L("nora", "Ya.", "normal")], { flip: true, y: 0.56, x: 0.62, bg: flat("calida", "izq") }),
      art((c, w, h) => { flat("negro", "no")(c, w, h); at(c, w * 0.08, h * 0.2, 1, () => cardBox(c, w * 0.84, h * 0.62, "PASAJEROS", 2, true)); }, [], { hold: 500 }),
      bust("pat", [L("pat", "Empieza por lo fácil. Tráeme la caja de *PASAJEROS*."), L("pat", "Está donde debe. O sea, búscala.", "sonrie")], { bg: flat("fria", "der"), x: 0.24, k: 0.78 }),
    ]);
  },
  busca: () => search({
    theme: "uno", goal: "Busca la caja de *PASAJEROS*.", back: wholeRoom(both),
    spots: [
      { id: "caja", box: [1216, 398, 120, 82], label: "Caja de la cuarta balda", need: true, who: "pat", text: "Esa. Diez pasajeros, diez tarjetas. Un avión casi vacío.", mood: "sonrie", art: (c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.12, h * 0.26, 1, () => cardBox(c, w * 0.76, h * 0.56, "PASAJEROS", 2, true)); } },
      { id: "ventana", box: [443, 130, 200, 186], label: "Ventana de papel", who: "pat", text: "Sol todo el año. Y no se limpia.", mood: "risa", art: (c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.5 - 122, h * 0.5 - 100, 1.02, () => paperWindow(c, false)); } },
      { id: "cartel", box: [876, 160, 162, 232], label: "Cartel de la aerolínea", who: "pat", text: "Las rutas de Pacífico. Regalo de la casa, junto con cuarenta mil tarjetas.", mood: "duda", clue: "cartel", art: (c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.5 - 88, h * 0.5 - 126, 0.94, () => poster(c, 190, 270)); } },
      { id: "maquina", box: [580, 290, 286, 168], label: "Teletipo", who: "fenton", text: "No muerde. Contesta, que es peor.", mood: "sonrie", art: (c, w, h) => { flat("negro", "no")(c, w, h); at(c, w * 0.5, h * 0.96, 0.74, () => teletype(c, 120, 4)); } },
      { id: "cinta", box: [108, 490, 132, 72], label: "Cartel de no tocar", who: "pat", text: "Grady pone uno en todo lo que no entiende. Por eso hay tantos.", mood: "sonrie", art: (c, w, h) => { flat("calida", "no")(c, w, h); c.save(); c.translate(w * 0.5, h * 0.5); c.rotate(-0.05); c.fillStyle = K; c.fillRect(-126, -66, 268, 150); c.fillStyle = PAPER; c.fillRect(-134, -76, 268, 150); c.strokeStyle = K; c.lineWidth = 7; c.strokeRect(-134, -76, 268, 150); word(c, "NO TOCAR", -106, -48, { size: 42, weight: 0.17 }); word(c, "GRADY", -60, 14, { size: 32, color: hot(), weight: 0.17 }); c.restore(); } },
      { id: "pruebas", box: [984, 440, 76, 108], label: "Bolsa de pruebas", who: "pat", text: "Lo único que dejó: una corbata. Mírala por detrás: no lleva nudo, lleva un *clip*.", mood: "duda", clue: "clip", art: (c, w, h) => { flat("fria", "der")(c, w, h); at(c, w * 0.5, 12, 0.84, () => clipTie(c), 0.06); } },
      { id: "taza", box: [874, 424, 104, 90], label: "Taza", who: "nora", text: "Es mía. Está desportillada. Hay que beber por el otro lado.", mood: "normal", clue: "taza", run: () => { findCup(); }, art: (c, w, h) => { flat("negro", "no")(c, w, h); at(c, w * 0.46, h * 0.88, 1.1, () => cup(c)); } },
    ],
  }),
  async antes1() {
    await comic("uno", "hoja", [[0.52, [0.56, 0.44]], [0.48, [0.33, 0.33, 0.34]]], [
      duo("ibarra", "pat", [L("ibarra", "Ibarra, Seguros Meridiano. El 31 de diciembre cierro el caso. Con nombre o sin él."), L("ibarra", "Solo quiero saber quién iba en ese avión.", "decidida")], { bg: cam(250, 400, 0.9, (c) => room(c)), k: 0.66, xa: 0.3, xb: 0.86, kb: 0.94 }),
      bust("grady", [L("grady", "¿Una lista nueva? Eso es un programa nuevo. Seis semanas.")], { bg: flat("calida", "der"), x: 0.34 }),
      bust("halston", [L("halston", "Halston, director de la aerolínea. Tómense su tiempo. Nadie tiene prisa.", "sonrie")], { bg: flat("fria", "izq"), flip: true, from: "izq" }),
      bust("fenton", [L("fenton", "O se lo pregunta a la máquina. *Ahora*.", "sonrie")], { bg: flat("papel", "der") }),
      bust("grady", [L("grady", "A las máquinas no se les pregunta. Se las programa.", "enfado")], { bg: flat("negro", "rayos"), flip: true }),
    ]);
    await comic("uno", "corte", [[0.5, [0.58, 0.42]], [0.5, [0.36, 0.64]]], [
      duo("fenton", "nora", [L("fenton", "¿Sabe escribir a máquina?"), L("nora", "Es lo único que me dejan hacer.", "cansada")], { bg: flat("fria", "suelo"), k: 0.72 }),
      bust("fenton", [L("fenton", "Entonces siéntese.", "sonrie")], { bg: flat("calida", "rayos") }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5, h * 0.98, 0.94, () => teletype(c, 60, 2)); at(c, w * 0.5, h * 0.72, 0.8, () => typing(c, "nora", 200)); }, [], { hold: 600, boom: { t: "TAC", x: 0.06, y: 0.08, size: 48, rot: -0.14, col: PAPER } }),
      bust("fenton", [L("fenton", "A ella le da igual quién pregunte. Solo mira si la pregunta está *bien hecha*.")], { bg: flat("papel", "der"), x: 0.24, k: 0.8 }),
    ]);
  },
  async lc1() { lista = await query("lc1", { theme: "uno", head: "14 OCT 1974" }); solved("lc1"); },
  async senala() {
    await faceOff({ theme: "uno", who: "ibarra", head: "VUELO 214", table: lista ?? { columns: ["asiento", "nombre"], rows: PASAJEROS.map((r) => [r[0], r[1]]) }, ask: "Toca al pasajero que busca todo el país.", mark: false, rounds: [{ says: "Diez pasajeros. ¿Cuál es el nuestro?", mood: "habla", ok: (r, _c, t) => t.rows[r].includes("18C"), no: "No. Ese bajó por la escalera de delante, como todo el mundo.", proof: "Dieciocho C. L. Ashton.", proofMood: "decidida" }] });
    await comic("uno", "corte", [[0.56, [0.5, 0.5]], [0.44, [1]]], [
      bust("ibarra", [L("ibarra", "Va directa al asiento. ¿Cómo sabe que era *ese*?", "duda")], { bg: flat("fria", "der") }),
      bust("nora", [L("nora", "Lo leí en el periódico.", "normal")], { bg: flat("calida", "izq"), flip: true, pose: { look: [-0.8, 0.3] } }),
      (w, h) => ({ set: (c) => { flat("negro", "no")(c, w, h); fill(c, cold(), [[0, h * 0.1, 1], [w, 0, 1], [w, h * 0.86, 1], [0, h, 1]]); }, cast: [{ who: "ibarra", x: w * 0.5, y: h * 0.46, k: 1.5, pose: { mood: "duda", light: "lado" } }], hold: 1400, from: "golpe" }),
    ]);
  },
  async antes2() {
    await comic("uno", "hoja", [[0.5, [0.42, 0.58]], [0.5, [0.3, 0.32, 0.38]]], [
      bust("halston", [L("halston", "Ashton. Un tipo educado, dicen. Pidió café con *dos de azúcar* y dio las gracias."), L("halston", "Hay que tener sangre fría.", "sonrie")], { bg: flat("fria", "der"), x: 0.3, k: 0.72, pose: { alt: "" } }),
      duo("pat", "halston", [L("pat", "Qué señor tan encantador. ¿Y esa cojera? ¿Del golf?", "sonrie"), L("halston", "Del esquí. Cuando llueve, me acuerdo.", "risa")], { bg: flat("calida", "suelo"), k: 0.7 }),
      (w, h) => ({ set: (c) => { flat("calida", "no")(c, w, h); fill(c, PAPER, [[0, h * 0.8, 1], [w, h * 0.76, 1], [w, h, 1], [0, h, 1]]); line(c, K, 5, 0, h * 0.8, w, h * 0.76, 2); at(c, w * 0.42, h * 0.92, 1.55, () => figure(c, "halston")); }, hold: 900 }),
      bust("nora", [], { bg: flat("negro", "no"), flip: true, x: 0.56, pose: { mood: "duda", look: [-0.7, 0.2], light: "lado" }, hold: 1200, push: 1.06 }),
      bust("ibarra", [L("ibarra", "Quiero la ficha *entera* de ese asiento.", "decidida")], { bg: flat("calida", "der") }),
    ]);
  },
  async lc2() { await query("lc2", { theme: "uno", head: "15 OCT 1974", who: "pat" }); solved("lc2"); },
  async careo2() {
    await comic("uno", "corte", [[0.58, [1]], [0.42, [0.5, 0.5]]], [
      art((c, w, h) => { flat("fria", "rayos")(c, w, h); at(c, w * 0.5 - 430, h * 0.5 - 190, 1.66, () => card(c, ["18C", "L. ASHTON", "EFECTIVO", "IDA", "0"], fieldWidths(["asiento", "nombre", "pago", "trayecto", "maletas"], [["18C", "L. ASHTON", "EFECTIVO", "IDA Y VUELTA", "0"]]), {}), -0.025); }, [N("Una fila, una tarjeta. Cada columna, un dato. Cada agujero, una letra.", [0, 1])], { from: "golpe" }),
      bust("pat", [L("pat", "Mira. Este hombre tiene más agujeros que su historia.", "duda")], { bg: flat("calida", "der") }),
      bust("grady", [L("grady", "¿Qué historia? Era un pasajero cualquiera.", "normal")], { bg: flat("papel", "izq"), flip: true }),
    ]);
    const t: SqlTable = { columns: ["asiento", "nombre", "pago", "trayecto", "maletas"], rows: [["18C", "L. ASHTON", "EFECTIVO", "IDA", 0]] };
    await faceOff({ theme: "uno", who: "grady", head: "FICHA DEL 18C", table: t, rounds: [
      { says: "Ida y vuelta, como todo el mundo.", ok: (_r, c) => c === 3, no: "Eso no habla de si pensaba volver.", proof: "IDA. Y ya está. No pensaba volver." },
      { says: "Bueno. Pero facturó su maleta. Nadie viaja sin maleta.", mood: "duda", ok: (_r, c) => c === 4, no: "Busca la casilla del equipaje.", proof: "Cero maletas.", after: "Será un error de perforación.", afterMood: "enfado" },
    ] });
    await comic("uno", "corte", [[1, [0.56, 0.44]]], [bust("pat", [L("pat", "Yo no cometo *errores* de perforación.", "enfado")], { bg: flat("calida", "rayos"), x: 0.38, k: 1.24 }), bust("grady", [], { bg: flat("negro", "no"), flip: true, k: 1.0, pose: { mood: "miedo", light: "lado" }, hold: 1200 })]);
  },
  async antes3() {
    await comic("uno", "hoja", [[0.54, [0.5, 0.5]], [0.46, [0.4, 0.6]]], [
      bust("ibarra", [L("ibarra", "Efectivo. Solo ida. Sin maletas. Así viaja quien no piensa volver.")], { bg: cam(1700, 420, 0.9, (c) => room(c)), x: 0.3, k: 0.84 }),
      bust("ibarra", [L("ibarra", "¿Había *alguien más* así?", "decidida")], { bg: flat("negro", "no"), x: 0.5, k: 1.3, y: 0.56, pose: { light: "lado" }, from: "golpe" }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.52, h * 0.66, 0.84, () => palm(c, "fenton", () => at(c, -210, -150, 0.5, () => card(c, ["4B", "M. RUIZ", "EFECTIVO", "IDA", "0"], [4, 11, 10, 7, 3], {}), -0.1))); }, [], { hold: 500 }),
      bust("fenton", [L("fenton", "Con *AND* hacen falta las dos cosas. Con *OR* basta con una. Pruebe primero con los dedos.", "sonrie")], { bg: flat("papel", "der"), x: 0.24, k: 0.72 }),
    ]);
  },
  predice3: () => predict({ theme: "uno", who: "fenton", intro: "No escriba todavía. ¿Cuáles se quedan?", ask: "Toca las tarjetas que cumplen *las dos cosas*.", strip: "WHERE pago = 'EFECTIVO' AND maletas = 0", columns: ["asiento", "nombre", "pago", "trayecto", "maletas"], rows: PASAJEROS as (string | number)[][], keep: (r) => r[2] === "EFECTIVO" && r[4] === 0, tab: [1, 2, 4], good: "Exacto. Ahora pídaselo a ella.", bad: (m, e) => (e ? (e > 1 ? `Sobran ${e}. Con AND, si falla una cosa, fuera.` : "Sobra una. Con AND, si falla una cosa, fuera.") : m > 1 ? `Faltan ${m}. Mire el pago y las maletas.` : "Falta una. Mire el pago y las maletas.") }),
  async lc3() { await query("lc3", { theme: "uno", head: "16 OCT 1974" }); solved("lc3"); note("ruiz"); },
  async despues3() {
    await comic("uno", "hoja", [[0.56, [0.52, 0.48]], [0.44, [0.3, 0.36, 0.34]]], [
      (w, h) => ({ set: (c) => { c.fillStyle = cold(0.72); c.fillRect(0, 0, w, h); at(c, w * 0.12, h * 0.12, 1, () => photo(c, 230, 280, () => mugshot(c, "ruiz", 230, 280), "M. RUIZ · 4B", cold(0.5)), -0.04); at(c, w * 0.52, h * 0.16, 1, () => photo(c, 230, 280, () => mugshot(c, "sombra", 230, 280), "L. ASHTON · 18C", hot(0.5)), 0.05); pin(c, w * 0.12 + 118, h * 0.12 + 4); pin(c, w * 0.52 + 112, h * 0.16 + 6); }, hold: 700, from: "izq" }),
      bust("pat", [L("pat", "Ruiz. Mateo Ruiz. Era *mecánico*. De la casa.", "sorpresa"), L("ibarra", "Dos nombres. Ya tenemos tablero.", undefined, { at: [0.72, 0.84], tail: [1.02, 0.9] })], { bg: flat("calida", "der"), k: 0.78 }),
      bust("grady", [L("grady", "¿Y el piloto? Brandt se jubiló y se compró un barco.", "duda")], { bg: flat("fria", "der") }),
      bust("halston", [L("halston", "Brandt es un héroe. Por favor.", "triste")], { bg: flat("papel", "izq"), flip: true }),
      bust("pat", [L("pat", "Y tú siempre tan encantador, Grady.", "cansada")], { bg: flat("calida", "izq"), flip: true }),
    ]);
  },
  async antes4() {
    await comic("uno", "hoja", [[0.5, [0.44, 0.56]], [0.5, [0.32, 0.36, 0.32]]], [
      (w, h) => ({ set: (c) => { flat("fria", "no")(c, w, h); for (let i = 0; i < 7; i++) at(c, w * (0.02 + (i % 4) * 0.25), h * (0.1 + Math.floor(i / 4) * 0.42), 0.42, () => card(c, [["19:36", "BRANDT"], ["18:20", "N. SALAS"], ["20:05", "BRANDT"], ["19:52", "DUNN"], ["20:11", "·······"], ["18:24", "BRANDT"], ["19:41", "N. SALAS"]][i], [6, 10], {}), Math.sin(i * 7) * 0.5); }, hold: 500, from: "golpe" }),
      duo("ibarra", "pat", [L("ibarra", "Las llamadas de la cabina, aquella noche. Se le cayeron a Grady."), L("pat", "Es todo lo que hizo esta semana.", "sonrie")], { bg: flat("calida", "suelo"), k: 0.7 }),
      bust("ibarra", [L("ibarra", "Quiero al *último* que habló antes del salto. Ese lo vio de cerca.", "decidida")], { bg: flat("papel", "der") }),
      (w, h) => ({ set: (c) => { flat("negro", "no")(c, w, h); at(c, w * 0.5, h * 0.98, 0.84, () => teletype(c, 60, 0)); at(c, w * 0.5, h * 0.7, 0.72, () => typing(c, "nora", 0)); }, hold: 1300, push: 1.05, from: "corte" }),
      bust("pat", [L("pat", "¿Nora? La máquina espera.", "duda")], { bg: flat("calida", "izq"), flip: true }),
    ]);
  },
  async lc4() { await query("lc4", { theme: "uno", head: "18 OCT 1974" }); solved("lc4"); },
  async confiesa() {
    await comic("uno", "corte", [[0.42, [1]], [0.58, [0.34, 0.3, 0.36]]], [
      art(printed(["hora    quien", "20:11   N. SALAS"], 1, 54), [], { hold: 1100, from: "golpe" }),
      bust("ibarra", [L("ibarra", "N. Salas. Azafata. ¿Alguien sabe qué fue de ella?")], { bg: flat("calida", "der") }),
      bust("fenton", [], { bg: flat("fria", "izq"), flip: true, pose: { mood: "duda", look: [-0.8, 0.1] }, hold: 1000 }),
      bust("nora", [], { bg: flat("negro", "no"), flip: true, x: 0.56, pose: { mood: "triste", look: [0, 0.8] }, hold: 1300, push: 1.07 }),
    ]);
    await comic("uno", "corte", [[1, [1]]], [(w, h) => ({ set: (c) => { flat("calida", "rayos")(c, w, h); }, cast: [{ who: "nora", x: w * 0.36, y: h * 0.4, k: 1.2, pose: { mood: "decidida", alt: "credencial" } }], from: "golpe", lines: [L("nora", "Está aquí.", "decidida", { at: [0.76, 0.28] }), N("La credencial, del derecho. *NORA SALAS*.", [0, 1])] })]);
    await comic("noche71", "negro", [[0.55, [0.6, 0.4]], [0.45, [0.32, 0.32, 0.36]]], [
      art(cam(960, 520, 0.84, (c) => cabin(c, { man: () => { seated(c); at(c, 800, 1060, 1.06, () => figure(c, "azafata")); } })), [N("«Yo le serví el café.»")], { from: "corte" }),
      (w, h) => ({ set: (c) => { flat("calida", "no")(c, w, h); at(c, w * 0.42, h * 0.92, 1.3, () => holdCup(c, "hombre", () => cup(c, false))); }, lines: [N("«La taza estaba desportillada. Le dio la vuelta y bebió por el otro lado.»", [1, 0], { max: 300 })] }),
      (w, h) => ({ set: (c) => { flat("fria", "no")(c, w, h); at(c, w * 0.52, h * 0.56, 0.72, () => pinch(c, "nora", () => at(c, -300, -160, 0.66, () => sheet(c, 440, 280, ["TENGO UNA BOMBA.", "", "200.000 $ EN USADOS."], 27), -0.06))); }, lines: [N("«Yo llevé la nota.»", [0, 1])] }),
      (w, h) => ({ set: (c) => { flat("calida", "no")(c, w, h); at(c, w * 0.5, h * 0.3, 0.72, () => pinch(c, "hombre", () => at(c, -40, -30, 0.9, () => clipTie(c), 0.1))); }, lines: [N("«Yo le vi quitarse la corbata.»", [0, 1])] }),
      bust("azafata", [N("«Y nadie ha vuelto a verle la cara. Solo yo.»", [1, 1])], { bg: flat("negro", "no"), x: 0.44, y: 0.4, k: 0.62, pose: { mood: "miedo", light: "lado" } }),
    ], { bg: K });
    await comic("uno", "negro", [[0.52, [0.5, 0.5]], [0.48, [0.36, 0.28, 0.36]]], [
      bust("nora", [L("nora", "Le dije a la policía que ese hombre conocía el avión *por dentro*.", "habla")], { bg: flat("calida", "der"), k: 0.84 }),
      art((c, w, h) => { flat("negro", "no")(c, w, h); at(c, w * 0.5 - 250, h * 0.5 - 130, 1, () => sheet(c, 500, 250, ["DECLARACIÓN N.º 7", "", "AZAFATA NERVIOSA."], 36, { 2: hot() }), -0.05); }, [L("voz", "Escribieron esto.", undefined, { at: [0.26, 0.86], tail: [-0.02, 0.8] })], { from: "golpe" }),
      bust("nora", [L("nora", "Me dejaron en tierra. Y nadie volvió a preguntarme nada.", "triste")], { bg: flat("fria", "der") }),
      bust("ibarra", [], { bg: flat("negro", "no"), flip: true, pose: { mood: "triste", alt: "sincaramelo", light: "lado" }, hold: 1100, push: 1.06 }),
      bust("fenton", [L("fenton", "Pues aquí la que pregunta es *usted*.", "decidida")], { bg: flat("papel", "izq"), flip: true }),
    ]);
  },
  tablero: () => board({
    id: "acto1", theme: "uno", who: "ibarra", intro: "Conocía el avión por dentro. Demuéstremelo con tres pruebas.",
    notes: [
      { id: "escalera", text: "Pidió la *escalera de cola* abierta en vuelo.", why: "" }, { id: "cafe", text: "Tomó el café con *dos de azúcar*.", why: "Medio país toma dos de azúcar. Yo tomo tres." }, { id: "flaps", text: "Exigió los *flaps a quince grados*.", why: "" },
      { id: "efectivo", text: "Pagó el billete en *efectivo*.", why: "Eso dice que no quería dejar rastro. No que fuera de la casa." }, { id: "clip", text: "Llevaba corbata de *clip*, como las de uniforme.", why: "" }, { id: "nombre", text: "Se llamaba *L. Ashton*.", why: "Nadie secuestra un avión con su nombre. Será inventado. O casi." },
    ],
    rounds: [{ photo: "sombra", label: "L. ASHTON", ask: "¿Qué *tres* cosas solo sabría alguien de la aerolínea?", need: 3, ok: ["escalera", "flaps", "clip"], good: "Nadie sabe eso leyendo el periódico. Era de la casa.", who: "ibarra" }],
  }),
  async cierra() {
    await comic("uno", "negro", [[0.3, [0.5, 0.5]], [0.7, [1]]], [
      bust("nora", [L("nora", "No era un loco.", "decidida")], { bg: flat("negro", "no"), x: 0.3, k: 0.56, pose: { light: "lado" } }),
      bust("halston", [L("halston", "Dios santo.", "sorpresa")], { bg: flat("fria", "izq"), flip: true, k: 0.56 }),
      (w, h) => ({ set: (c) => { flat("calida", "no")(c, w, h); for (let i = 0; i < 6; i++) { line(c, K, i % 2 ? 2.4 : 4.4, 0, h - 60 - i * 82, w, h - 64 - i * 82, i); c.font = '700 20px "Courier Prime"'; c.fillStyle = K; c.fillText(`${(i + 2) * 0.3 > 1.9 ? "" : ((i + 2) * 0.3).toFixed(2).replace(".", ",") + " m"}`, 14, h - 68 - i * 82); } poly(c, K, [[0, h - 46], [w, h - 50], [w, h], [0, h]]); (["ruiz", "brandt", "grady", "pat", "halston"] as Figure[]).forEach((f, i) => at(c, 250 + i * 236, h - 26, 0.7, () => figure(c, f))); }, from: "golpe", lines: [N("Era *uno de los nuestros*.", [0, 0])] }),
    ], { bg: K });
  },
};
let lista: SqlTable | null = null;
