// Acto 2: billetes marcados.
import type { SqlTable } from "../../game/sandbox-sql";
import { at, cold, fill, hot, K, line, PAPER, poly, slab, stroke, type Ctx } from "../ink";
import { figure } from "../cast/figures";
import { note, solved } from "../game";
import { building } from "../places/city";
import { drawers, footprints } from "../places/archive";
import { bigMap, cityAt, gapDrawer } from "../places/map";
import { paperWindow, poster, ROUTE } from "../places/room";
import { faceOff } from "../play/careo";
import { query } from "../play/consulta";
import { pins } from "../play/mapa";
import { predict } from "../play/predecir";
import { search } from "../play/buscar";
import { board, mugshot, string } from "../play/tablero";
import { card } from "../props/card";
import { pinch } from "../props/hands";
import { bill, clipTie, lock, phone, photo, pin, rain, teletype } from "../props/things";
import { printed, wholeRoom } from "./acto1";
import { art, bust, cam, chapter, comic, duo, flat, L, N } from "./kit";

/** La ventana de papel, puesta al día: Pat le ha dibujado lluvia. */
const wet = (c: Ctx) => { paperWindow(c, false); for (let i = 0; i < 16; i++) { const x = 56 + ((i * 41) % 134), y = 42 + ((i * 59) % 96); stroke(c, K, 3.4, [[x, y], [x - 6, y + 20]], "entra", i); } };
const wetRoom = (people?: (c: Ctx) => void) => wholeRoom((c) => { c.save(); c.translate(1052, 150); wet(c); c.restore(); people?.(c); });
/** Mapa con las cuatro chinchetas y el cordel: el dibujo que hay que reconocer. */
const drawn = (c: Ctx, w: number, h: number) => { c.fillStyle = K; c.fillRect(0, 0, w, h); bigMap(c, w, h); const p = ROUTE.map((n) => cityAt(n, 0, 0, w, h)); for (let i = 0; i + 1 < p.length; i++) string(c, p[i], p[i + 1], i + 2); for (const q of p) pin(c, q[0], q[1]); };
let gastado: SqlTable | null = null;
const umbrellaMan = (c: Ctx, w: number, h: number) => { flat("fria", "no")(c, w, h); fill(c, PAPER, [[0, h * 0.82, 1], [w, h * 0.78, 1], [w, h, 1], [0, h, 1]]); line(c, K, 5, 0, h * 0.82, w, h * 0.78, 2); at(c, w * 0.42, h * 0.95, h / 700, () => figure(c, "halston")); for (let i = 0; i < 7; i++) stroke(c, K, 4, [[w * (0.24 + i * 0.07), h * (0.2 + (i % 3) * 0.2)], [w * (0.235 + i * 0.07), h * (0.26 + (i % 3) * 0.2)]], "entra", i); };

export const A2 = {
  async abre() {
    await chapter("dos", "ACTO 2", "BILLETES MARCADOS", "San José, California · noviembre de 1974", (c, w, h) => { flat("fria", "no")(c, w, h); at(c, 210, -330, 1.3, () => building(c, 900, { night: true, lit: 24 })); });
    await comic("dos", "hoja", [[0.52, [0.62, 0.38]], [0.48, [0.3, 0.4, 0.3]]], [
      art(cam(600, 470, 0.94, (c) => building(c, 0, { night: true, lit: 24, rain: false })), [N("Noviembre. Llueve en San José por primera vez en ocho meses.")], { live: (c, w, h, t) => rain(c, w, h, t, 44), fps: 12, from: "izq" }),
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5 - 158, h * 0.5 - 132, 1.3, () => wet(c)); }, [N("Pat ha puesto al día la ventana.", [1, 1])], { from: "der" }),
      bust("ibarra", [L("ibarra", "El banco apuntó la serie de *cada* billete del rescate.")], { bg: flat("calida", "der") }),
      art((c, w, h) => { flat("fria", "no")(c, w, h); for (let i = 0; i < 4; i++) at(c, w * 0.12 + i * 34, h * 0.1 + i * 46, 1, () => bill(c, "20", ["L-0402", "L-0405", "L-0411", "L-0418"][i]), -0.08 + i * 0.05); }, [], { hold: 600, from: "golpe" }),
      bust("ibarra", [L("ibarra", "En tres años han vuelto quince. De uno en uno. Como quien no quiere la cosa.", "duda")], { bg: flat("negro", "no"), flip: true, pose: { light: "lado" } }),
    ]);
  },
  async antes5() {
    await comic("dos", "hoja", [[0.52, [0.4, 0.6]], [0.48, [0.34, 0.3, 0.36]]], [
      art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5 - 116, h * 0.1, 1, () => photo(c, 232, 284, () => mugshot(c, "nora", 232, 284), "N. SALAS", cold(0.5)), 0.03); pin(c, w * 0.5, h * 0.1 + 4); }, [], { from: "golpe", hold: 500, sfx: "chincheta" }),
      duo("ibarra", "nora", [L("ibarra", "Estuvo en ese avión. Y ahora trabaja justo aquí. Al tablero. Nada personal."), L("nora", "Salgo fatal.", "duda")], { bg: flat("fria", "suelo"), k: 0.72 }),
      bust("pat", [L("pat", "A mí me sacaron peor en el carné.", "sonrie")], { bg: flat("calida", "der") }),
      bust("nora", [], { bg: flat("negro", "no"), flip: true, pose: { mood: "decidida", light: "lado" }, hold: 700 }),
      bust("nora", [L("nora", "Primero, *dónde*. Cada ciudad, una vez. Sin repetir.", "decidida")], { bg: flat("fria", "izq"), flip: true }),
    ]);
  },
  async lc5() { await query("lc5", { theme: "dos", head: "4 NOV 1974" }); solved("lc5"); },
  async despues5() {
    await comic("dos", "corte", [[0.54, [0.34, 0.3, 0.36]], [0.46, [0.3, 0.34, 0.36]]], [
      art(printed(["ciudad", "RENO", "BOISE", "PORTLAND", "SACRAMENTO", "FRESNO", "DENVER"], 99, 31), [], { from: "golpe", hold: 900 }),
      art(umbrellaMan, [], { hold: 900, from: "der" }),
      bust("halston", [L("halston", "¿Billetes? Creí que se los había llevado el río.", "sorpresa")], { bg: flat("calida", "izq"), flip: true, pose: { alt: "sincorbata" } }),
      art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.56, h * 0.18, 0.8, () => pinch(c, "halston", () => at(c, -30, -24, 0.98, () => clipTie(c), 0.06))); }, [], { boom: { t: "CLIC", x: 0.07, y: 0.7, size: 46, rot: -0.12 }, hold: 800, from: "golpe" }),
      bust("halston", [L("halston", "Veinte años de uniforme y nunca aprendí a hacer el nudo.", "risa")], { bg: flat("papel", "izq"), flip: true }),
      duo("pat", "nora", [L("pat", "Yo a mi marido se lo hacía. Corredizo.", "sonrie")], { bg: flat("calida", "suelo"), k: 0.62, pb: { mood: "duda", look: [-0.9, 0.1] } }),
    ]); note("nudo");
  },
  async antes6() {
    await comic("dos", "hoja", [[1, [0.3, 0.36, 0.34]]], [
      bust("halston", [L("halston", "Total, ¿cuánto habrá gastado? ¿La mitad? ¿*Todo*?", "duda")], { bg: flat("calida", "der"), x: 0.4, y: 0.62, k: 1.02 }),
      bust("nora", [L("nora", "Eso se puede preguntar.", "sonrie")], { bg: flat("fria", "rayos"), flip: true, x: 0.56, y: 0.56, k: 1.1 }),
      bust("fenton", [L("fenton", "Tres preguntas de una vez: cuántos, cuánto y de cuánto en cuánto.", "sonrie")], { bg: flat("papel", "der"), x: 0.42, y: 0.64, k: 1 }),
    ]);
  },
  async lc6() { gastado = await query("lc6", { theme: "dos", head: "5 NOV 1974" }); solved("lc6"); },
  async careo6() {
    await comic("dos", "corte", [[1, [0.44, 0.56]]], [
      art((c, w, h) => { flat("calida", "rayos")(c, w, h); at(c, w * 0.5, h * 0.72, 1.9, () => phone(c, false)); }, [], { boom: { t: "RIIIN", x: 0.1, y: 0.08, size: 92, rot: -0.1 }, hold: 800, from: "golpe", sfx: "telefono" }),
      bust("ibarra", [L("ibarra", "El comandante Brandt. Llama desde su *barco*.", "duda"), L("ibarra", "Dice que tiene opiniones.", "cansada")], { bg: flat("fria", "der"), x: 0.34, y: 0.58, k: 1.12 }),
    ]);
    await faceOff({ theme: "dos", who: "brandt", head: "BILLETES GASTADOS", phone: true, table: gastado ?? { columns: ["cuantos", "total", "media"], rows: [[15, 600, 40]] }, rounds: [
      { says: "Ese dinero está en el fondo del río. Nadie ha gastado ni un billete.", mood: "habla", ok: (_r, c) => c === 0, no: "Habla de billetes. De si hay o no hay.", proof: "Quince, comandante. Con número de serie.", after: "Pues se lo fundió todo en una semana. Como haría yo.", afterMood: "risa" },
      { says: "Se lo fundió todo en una semana. Como haría yo.", mood: "risa", ok: (_r, c) => c === 1, no: "Mira lo que suman.", proof: "Seiscientos dólares. De doscientos mil. En tres años.", after: "Entonces ese hombre no necesita el dinero.", afterMood: "duda" },
    ] });
    await comic("dos", "corte", [[1, [0.4, 0.6]]], [bust("ibarra", [L("ibarra", "No es un ladrón con prisa.")], { bg: flat("calida", "der"), x: 0.42, y: 0.6, k: 1.06 }), bust("nora", [L("nora", "Es alguien con *otro sueldo*.", "decidida")], { bg: flat("negro", "rayos"), flip: true, x: 0.6, y: 0.54, k: 1.3, from: "golpe" })]); note("sueldo");
  },
  async antes7() {
    await comic("dos", "hoja", [[0.54, [0.5, 0.5]], [0.46, [0.34, 0.3, 0.36]]], [
      bust("grady", [L("grady", "He escrito una consulta. Yo solo. Una ciudad: Reno. Quince billetes. *Caso resuelto*.", "sonrie")], { bg: flat("calida", "rayos"), x: 0.32 }),
      art(printed(["ciudad    billetes", "RENO            15"], 1, 44), [], { from: "golpe", hold: 800 }),
      bust("nora", [L("nora", "Quince en Reno. ¿Y Boise?", "duda")], { bg: flat("fria", "izq"), flip: true }),
      bust("grady", [L("grady", "Boise es ruido.", "normal")], { bg: flat("papel", "der") }),
      bust("fenton", [L("fenton", "A la pregunta le falta decir una cosa: que haga *montones*.", "sonrie")], { bg: flat("calida", "izq"), flip: true }),
    ]);
  },
  async lc7() { await query("lc7", { theme: "dos", head: "11 NOV 1974", who: "grady" }); solved("lc7"); },
  async despues7() {
    await comic("dos", "corte", [[0.5, [0.4, 0.6]], [0.5, [0.56, 0.44]]], [
      bust("grady", [L("grady", "Yo iba a decir eso mismo.", "duda")], { bg: flat("calida", "der"), x: 0.34 }),
      duo("pat", "grady", [L("pat", "Ibas a decir Reno.", "sonrie")], { bg: flat("fria", "suelo"), k: 0.72, pb: { mood: "enfado" } }),
      bust("nora", [L("nora", "Un billete suelto viaja solo. Cambia de mano y acaba en cualquier parte."), L("nora", "Tres en la misma ciudad son una *costumbre*.", "decidida")], { bg: flat("papel", "der"), x: 0.24 }),
      bust("fenton", [L("fenton", "`WHERE` mira tarjeta a tarjeta. `HAVING` mira el montón *entero*.", "sonrie")], { bg: flat("calida", "izq"), flip: true }),
    ]);
  },
  predice8: () => predict({ theme: "dos", who: "fenton", intro: "Antes de escribir: ¿qué montones se quedan?", ask: "Toca los montones que pasan el *HAVING*.", strip: "HAVING COUNT(*) >= 3", columns: ["ciudad", "billetes"], rows: [["RENO", 4], ["BOISE", 3], ["PORTLAND", 3], ["SACRAMENTO", 3], ["FRESNO", 1], ["DENVER", 1]], keep: (r) => Number(r[1]) >= 3, tab: [0, 1], good: "Cuatro montones. El tres también entra: lleva el signo igual.", bad: (m, e) => (e ? "Sobra alguno. Ese montón tiene menos de tres." : m > 1 ? `Faltan ${m}. Ojo: >= quiere decir tres o más.` : "Falta uno. Ojo: >= quiere decir tres o más.") }),
  async lc8() { await query("lc8", { theme: "dos", head: "12 NOV 1974" }); solved("lc8"); },
  mapa: () => pins({ theme: "dos", who: "ibarra", intro: "Clávelas en el mapa. Solo las que son costumbre.", ask: "Clava las ciudades con *tres billetes o más*.", piles: [["RENO", 4], ["BOISE", 3], ["PORTLAND", 3], ["SACRAMENTO", 3], ["FRESNO", 1], ["DENVER", 1]], min: 3, no: "Ahí solo apareció uno. Pudo llegar en cualquier bolsillo.", good: "Espera. Ese dibujo yo lo he visto *antes*.", goodWho: "pat" }),
  cartel: () => search({
    theme: "dos", goal: "¿Dónde has visto *ese dibujo*?", kind: "trama", back: (c) => { wetRoom((c) => { at(c, 690, 820, 1, () => figure(c, "pat")); at(c, 930, 836, 1, () => figure(c, "nora")); })(c); at(c, 1160, 560, 1, () => { slab(c, PAPER, [[-8, -8], [244, -10], [246, 196], [-8, 198]], 6, 2); drawn(c, 236, 188); }, 0.03); },
    spots: [
      { id: "cartel", box: [876, 160, 162, 232], label: "Cartel de la aerolínea", need: true, who: "pat", text: "Portland, Boise, Reno, Sacramento y vuelta. Es la ruta de los *martes*.", mood: "sorpresa", clue: "ruta", artW: 300, art: (c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5 - 92, h * 0.5 - 130, 0.97, () => poster(c, 190, 270)); } },
      { id: "ventana", box: [443, 130, 200, 186], label: "Ventana de papel", who: "pat", text: "Ahí solo llueve. Y me quedó bien.", mood: "sonrie", art: (c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.5 - 122, h * 0.5 - 100, 1.02, () => wet(c)); } },
      { id: "maquina", box: [580, 290, 286, 168], label: "Teletipo", who: "fenton", text: "Ella ya ha contestado. Ahora le toca a usted.", mood: "sonrie", art: (c, w, h) => { flat("negro", "no")(c, w, h); at(c, w * 0.5, h * 0.96, 0.74, () => teletype(c, 120, 4)); } },
      { id: "telefono", box: [463, 445, 117, 76], label: "Teléfono", who: "pat", text: "Brandt ha llamado otras dos veces. Está muy solo, ese hombre.", mood: "cansada", art: (c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5, h * 0.78, 1.1, () => phone(c)); } },
    ],
  }),
  async vuela() {
    await comic("dos", "corte", [[0.62, [0.58, 0.42]], [0.38, [0.36, 0.3, 0.34]]], [
      art((c, w, h) => drawn(c, w, h), [N("No es una huida. Es un *horario*.", [0, 1])], { from: "golpe" }),
      bust("nora", [L("nora", "No huyó.", "habla"), L("nora", "*Sigue volando.*", "decidida")], { bg: flat("negro", "rayos"), flip: true, x: 0.6, k: 0.98 }),
      bust("ibarra", [L("ibarra", "Con ustedes.", "duda")], { bg: flat("calida", "der"), pose: { alt: "sincaramelo" } }),
      bust("halston", [L("halston", "En esa ruta van cientos. Yo mismo, cada martes. Fila *uno*.", "sonrie")], { bg: flat("fria", "izq"), flip: true }),
      bust("grady", [L("grady", "Yo me mareo en el ascensor.", "miedo")], { bg: flat("papel", "izq"), flip: true }),
    ]);
  },
  async noche() {
    await comic("dos", "negro", [[0.5, [0.44, 0.56]], [0.5, [0.34, 0.3, 0.36]]], [
      art(cam(700, 440, 0.9, (c) => building(c, 0, { night: true, lit: 59, rain: false })), [N("Esa misma noche.")], { live: (c, w, h, t) => rain(c, w, h, t, 36), fps: 12 }),
      duo("pat", "nora", [L("pat", "Te juro que cerré. Yo cierro hasta los *paréntesis*.", "duda"), L("nora", "Pues está abierto.", "sorpresa")], { bg: flat("negro", "no"), k: 0.72, pa: { light: "abajo" }, pb: { light: "abajo" } }),
      art((c, w, h) => { flat("fria", "no")(c, w, h); poly(c, K, [[w * 0.44, 0], [w, 0], [w, h], [w * 0.52, h]]); at(c, w * 0.3, h * 0.5, 1.1, () => lock(c)); }, [], { hold: 600 }),
      bust("nora", [L("nora", "No enciendas la luz.", "decidida", { voice: "susurro" })], { bg: flat("negro", "no"), pose: { light: "abajo" } }),
      art((c, w, h) => { c.fillStyle = K; c.fillRect(0, 0, w, h); fill(c, PAPER, [[w * 0.1, h * 0.5], [w * 0.2, h * 0.4], [w, h * 0.05, 1], [w, h * 0.95, 1], [w * 0.2, h * 0.6]]); slab(c, hot(), [[-20, h * 0.43], [w * 0.2, h * 0.43], [w * 0.2, h * 0.57], [-20, h * 0.57]], 6); }, [], { boom: { t: "CLAC", x: 0.4, y: 0.4, size: 50, col: K, rot: -0.06 }, hold: 500, from: "corte" }),
    ], { bg: K });
  },
  busca: () => search({
    theme: "dos", goal: "Alguien ha entrado. Busca *qué ha cambiado*.", dark: true, kind: "corte", back: (c) => {
      c.fillStyle = K; c.fillRect(0, 0, 1440, 810); at(c, 20, 20, 0.95, () => drawers(c)); poly(c, PAPER, [[0, 612], [1440, 612], [1440, 810], [0, 810]]); for (let i = -3; i < 16; i++) line(c, K, 3, i * 130 + 180, 612, i * 170 - 60, 810, i); line(c, K, 3, 0, 690, 1440, 690); line(c, K, 7, 0, 612, 1440, 612);
      slab(c, hot(), [[1196, 60], [1420, 50], [1420, 640], [1196, 620]], 8); slab(c, K, [[1220, 96], [1396, 90], [1396, 250], [1220, 252]], 5); at(c, 1246, 400, 0.52, () => lock(c)); at(c, 330, 704, 0.66, () => footprints(c, 5, cold(0.95)), 0.03);
      at(c, 312, 226, 1, () => { slab(c, K, [[0, 0], [268, -4], [290, 196], [-20, 200]], 6); gapDrawer(c, 262, 190); });
    },
    spots: [
      { id: "cajon", box: [300, 222, 290, 198], label: "Un cajón mal cerrado", need: true, who: "pat", text: "Cuarenta y uno. Cuarenta y tres. Falta la *cuarenta y dos*.", mood: "sorpresa", clue: "hueco", artW: 420, art: (c, w, h) => gapDrawer(c, w, h) },
      { id: "huellas", box: [300, 680, 640, 104], label: "Marcas en el suelo", need: true, who: "nora", text: "Un zapato. Otro que arrastra. Y un *punto redondo*. Está mojado.", mood: "duda", clue: "huellas", artW: 420, art: (c, w, h) => { flat("papel", "no")(c, w, h); at(c, 70, 86, 1, () => footprints(c, 2, cold(0.95)), 0.05); } },
      { id: "candado", box: [1200, 336, 96, 120], label: "La cerradura", need: true, who: "pat", text: "Ni un arañazo. Esto lo han abierto con *llave*.", mood: "duda", clue: "llave", art: (c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5, h * 0.5, 1.16, () => lock(c)); } },
      { id: "etiqueta", box: [1216, 90, 184, 164], label: "El cartel de la puerta", who: "pat", text: "Ahí ponía «solo personal». Con la lluvia ya solo pone «solo».", mood: "sonrie" },
    ],
  }),
  async llaves() {
    await comic("dos", "corte", [[0.5, [0.5, 0.5]], [0.5, [0.25, 0.25, 0.25, 0.25]]], [
      bust("pat", [L("pat", "Hay cuatro llaves. La mía, la del doctor, la de Grady... y la de *dirección*.", "duda")], { bg: flat("negro", "no"), pose: { light: "abajo" }, x: 0.28 }),
      bust("nora", [L("nora", "La cuarenta y dos era un billete de *Reno*.", "decidida")], { bg: flat("fria", "izq"), flip: true, pose: { light: "lado" } }),
      ...(["pat", "fenton", "grady", "halston"] as const).map((q, i) => art((c, w, h) => { flat(i % 2 ? "fria" : "calida", "no")(c, w, h); at(c, w * 0.46, h * 0.5, 0.62, () => key(c, i)); void q; }, [N(["Archivo", "Laboratorio", "Datos", "Dirección"][i], [0.5, 1])], { hold: 260, from: "golpe", sfx: "tic" })),
    ], { bg: K });
  },
  tablero: () => board({
    id: "acto2", theme: "dos", who: "ibarra", intro: "Cuatro fotos. Quíteme las que sobren, y dígame por qué.",
    notes: [
      { id: "alaska", text: "Desde 1972 vive en *Alaska*. Allí no ha aparecido ni un billete.", why: "Eso es de otro. Mire la foto." }, { id: "barco", text: "Se compró un *barco*.", why: "Con su jubilación. Lo comprobé. Y se marea." }, { id: "pilotaba", text: "A las 20:13 estaba *pilotando* ese avión.", why: "Eso es de otro. Mire la foto." },
      { id: "nervios", text: "Aquella noche estaba *muerta de miedo*.", why: "Había una bomba a bordo. Yo también lo habría estado." }, { id: "sinllave", text: "No tiene *llave* del archivo.", why: "Eso es de otra persona. Mire la foto." }, { id: "cuco", text: "Colecciona *relojes de cuco*.", why: "Eso es grave. Pero no es delito." },
    ],
    rounds: [
      { photo: "ruiz", label: "M. RUIZ", ask: "Mateo Ruiz, mecánico. ¿Qué lo *descarta*?", need: 1, ok: ["alaska"], good: "Aquella noche volvía a casa por su madre. Fuera del tablero." },
      { photo: "brandt", label: "BRANDT", ask: "El comandante Brandt. ¿Qué lo *descarta*?", need: 1, ok: ["pilotaba"], good: "Cuesta saltar de un avión que estás pilotando. Fuera." },
      { photo: "nora", label: "N. SALAS", ask: "Nora Salas. ¿Qué la *descarta*?", need: 1, ok: ["sinllave"], good: "Ya se lo dije. No era nada personal." },
    ],
  }),
  async cierra() {
    await comic("dos", "negro", [[0.44, [0.3, 0.34, 0.36]], [0.56, [1]]], [
      bust("ibarra", [L("ibarra", "Queda *Grady*.", "decidida")], { bg: flat("calida", "der") }),
      bust("grady", [L("grady", "¿Por qué me miran todos?", "miedo")], { bg: flat("papel", "izq"), flip: true }),
      bust("nora", [L("nora", "Queda alguien con llave. Alguien que lee nuestras preguntas...", "duda")], { bg: flat("fria", "der"), k: 0.72, x: 0.24 }),
      art((c, w, h) => { c.fillStyle = K; c.fillRect(0, 0, w, h); poly(c, hot(), [[w * 0.3, 0], [w, 0], [w, h], [w * 0.12, h]]); at(c, w * 0.62, h * 0.76, 1.12, () => pinch(c, "hombre", () => at(c, -400, -250, 0.9, () => card(c, ["L-0418", "20", "RENO", "0042"], [8, 4, 12, 6], {}), -0.05))); }, [N("...y se está llevando las *respuestas*.", [0, 1])], { from: "golpe" }),
    ], { bg: K });
  },
};
/** Una llave de las antiguas, con su etiqueta. */
function key(c: Ctx, i: number) {
  c.save(); c.rotate(-0.5 + i * 0.22); for (const [col, w] of [[K, 30], [i % 2 ? hot() : cold(), 15]] as const) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, -84, 52, 0, 7); c.stroke(); stroke(c, col, w, [[0, -34], [0, 150]], "firme", i); stroke(c, col, w * 0.9, [[0, 142], [48 - (i % 2) * 14, 142]], "firme", i); stroke(c, col, w * 0.9, [[0, 104], [34 + (i % 2) * 16, 104]], "firme", i + 3); } c.restore();
}
