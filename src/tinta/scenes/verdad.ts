// «Lo que pasó de verdad». Cada frase está comprobada; las fuentes, en docs/historias/la-consulta.md.
import { at, blob, clip, closed, cold, fill, hatch, hot, K, line, outline, PAPER, poly, rng, slab, spatter, stroke, type Ctx, type P } from "../ink";
import { word } from "../letters";
import { figure } from "../cast/figures";
import { cabin, seat, storm, tailStairs } from "../places/flight";
import { holdCup } from "../props/hands";
import { card } from "../props/card";
import { bill, clipTie, cup, plane, teletype } from "../props/things";
import { seated } from "./prologo";
import { art, bust, cam, camT, chapter, comic, flat, L, N } from "./kit";

/** Portada de periódico con las iniciales equivocadas. */
const paper = (c: Ctx) => { poly(c, K, [[12, 12], [372, 8], [376, 420], [14, 424]]); slab(c, PAPER, [[0, 0], [360, -4], [362, 408], [2, 410]], 6); word(c, "EL DIARIO", 62, 18, { size: 44, weight: 0.19 }); line(c, K, 4, 16, 80, 346, 78, 2); word(c, "¿QUIÉN ES", 24, 98, { size: 42, weight: 0.17 }); word(c, "D. B. COOPER?", 24, 152, { size: 42, weight: 0.19, color: hot() }); c.fillStyle = cold(0.9); c.fillRect(22, 216, 150, 176); fill(c, K, [[40, 392, 1], [44, 330], [76, 306], [70, 262], [56, 256], [78, 232], [118, 232], [140, 256], [126, 262], [120, 306], [152, 330], [156, 392, 1]]); for (let i = 0; i < 8; i++) { c.fillStyle = K; c.fillRect(190, 222 + i * 21, 148 - (i % 3) * 22, 6); } stroke(c, hot(), 9, [[22, 206], [150, 200], [318, 208]], "ambos", 3); };
/** La orilla: arena, agua y fajos medio enterrados. */
const shore = (c: Ctx, w: number, h: number) => { c.fillStyle = cold(); c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) stroke(c, PAPER, 5, [[w * (0.1 + i * 0.16), h * (0.08 + (i % 3) * 0.06)], [w * (0.18 + i * 0.16), h * (0.06 + (i % 3) * 0.06)], [w * (0.26 + i * 0.16), h * (0.09 + (i % 3) * 0.06)]], "ambos", i); const b: P[] = [[0, h * 0.36, 1], [w * 0.3, h * 0.3], [w * 0.66, h * 0.36], [w, h * 0.28, 1], [w, h, 1], [0, h, 1]]; fill(c, PAPER, b); stroke(c, K, 7, [[0, h * 0.36], [w * 0.3, h * 0.3], [w * 0.66, h * 0.36], [w, h * 0.28]], "firme"); clip(c, closed(b), () => { spatter(c, K, w * 0.5, h * 0.7, w * 0.6, 60, 3); [[0.3, 0.5, -0.16], [0.56, 0.58, 0.12], [0.42, 0.72, -0.05]].forEach(([x, y, r], i) => at(c, w * x - 90, h * y, 0.62, () => bill(c, "20", `L-0${i + 4}12`), r)); fill(c, PAPER, [[0, h * 0.86, 1], [w * 0.3, h * 0.8], [w * 0.62, h * 0.88], [w, h * 0.82, 1], [w, h, 1], [0, h, 1]]); stroke(c, K, 5, [[0, h * 0.86], [w * 0.3, h * 0.8], [w * 0.62, h * 0.88], [w, h * 0.82]], "ambos", 4); }); };
/** La cola del avión y la paleta que cierra el paso a la escalera. */
const vane = (c: Ctx, w: number, h: number) => { flat("fria", "no")(c, w, h); c.translate(0, h * 0.12); poly(c, PAPER, [[0, h * 0.1], [w * 0.8, h * 0.3], [w * 0.96, h * 0.42], [w * 0.62, h * 0.6], [0, h * 0.66]]); line(c, K, 9, 0, h * 0.1, w * 0.8, h * 0.3, 2); line(c, K, 9, w * 0.96, h * 0.42, w * 0.62, h * 0.6, 3); line(c, K, 9, w * 0.62, h * 0.6, 0, h * 0.66, 4); stroke(c, hot(), 18, [[0, h * 0.32], [w * 0.5, h * 0.38], [w * 0.86, h * 0.4]], "firme"); poly(c, K, [[w * 0.3, h * 0.62], [w * 0.58, h * 0.6], [w * 0.56, h * 0.66], [w * 0.31, h * 0.68]]); at(c, w * 0.34, h * 0.64, 1, () => { stroke(c, K, 22, [[0, 0], [14, 44]], "firme"); slab(c, hot(), [[-26, 40], [64, 34], [70, 82], [-18, 90]], 8, 2); c.fillStyle = K; c.beginPath(); c.arc(8, 8, 15, 0, 7); c.fill(); }); for (let i = 0; i < 4; i++) stroke(c, PAPER, 6, [[w * 0.99, h * (0.66 + i * 0.07)], [w * (0.66 + i * 0.04), h * (0.68 + i * 0.07)]], "sale", i); };
const folder = (c: Ctx, w: number, h: number) => { flat("negro", "no")(c, w, h); const s = Math.min(w / 560, h / 330); at(c, w / 2, h * 0.37, s * 0.9, () => { slab(c, hot(), [[-220, -120], [-90, -122], [-70, -98], [224, -100], [228, 120], [-222, 122]], 8); slab(c, PAPER, [[-120, -62], [130, -66], [132, -18], [-118, -14]], 6); c.font = '700 26px "Courier Prime"'; c.fillStyle = K; c.fillText("VUELO 305", -76, -30); c.save(); c.rotate(-0.07); outline(c, [[-166, 18, 1], [180, 18, 1], [180, 82, 1], [-166, 82, 1]], 7, K, 3); word(c, "SIN RESOLVER", -142, 30, { size: 40, weight: 0.2, color: K }); c.restore(); }, -0.03); };
/** Las tarjetas caídas al suelo, con su número de orden a la derecha. */
const dropped = (c: Ctx, w: number, h: number) => { flat("calida", "no")(c, w, h); const r = rng(8); for (let i = 0; i < 9; i++) at(c, w * (0.02 + r() * 0.62), h * (0.04 + r() * 0.56), 0.44, () => card(c, ["", "", `00${10 + i}`], [14, 14, 6], { tint: i % 3 === 0 ? "fria" : undefined, hide: true }), (r() - 0.5) * 1.5); };
const table = (c: Ctx, w: number, h: number) => { flat("fria", "no")(c, w, h); const s = Math.min(w / 560, h / 330); at(c, w * 0.5 - 200 * s, h * 0.24, s, () => { poly(c, K, [[12, 12], [412, 10], [412, 222], [12, 224]]); slab(c, PAPER, [[0, 0], [400, -2], [400, 210], [0, 212]], 7); c.fillStyle = hot(); c.fillRect(4, 3, 392, 46); for (const y of [50, 104, 158]) line(c, K, 5, 0, y, 400, y, y); for (const x of [134, 268]) line(c, K, 5, x, 0, x, 210, x); c.fillStyle = K; for (let i = 0; i < 9; i++) c.fillRect(20 + (i % 3) * 134, 70 + Math.floor(i / 3) * 54, 56 + ((i * 37) % 38), 11); }, -0.03); };

export async function verdad() {
  await chapter("noche71", "FUERA DE LA HISTORIA", "LO QUE PASÓ DE VERDAD", "Nora, Halston y la aseguradora son inventados. Lo que sigue, no.", (c) => at(c, -80, -190, 1, () => storm(c, 4000, true, 0)));
  await comic("noche71", "corte", [[0.54, [0.6, 0.4]], [0.46, [0.33, 0.27, 0.4]]], [
    (w, h) => ({ set: (c) => { c.fillStyle = K; c.fillRect(0, 0, w, h); }, behind: true, fps: 12, live: camT(840, 470, 0.62, (c, t) => storm(c, t, false, 0)), lines: [N("*24 de noviembre de 1971.* Un hombre que dijo llamarse Dan Cooper subió al vuelo 305, de Portland a Seattle.", [0, 1], { max: 430 })], from: "izq" }),
    art(cam(1000, 520, 0.56, (c) => cabin(c, { man: () => seated(c) })), [N("Se sentó en el *18C*.")], {}),
    art((c, w, h) => { flat("calida", "no")(c, w, h); [0, 1, 2].forEach((i) => at(c, w * 0.12 + i * 26, h * (0.16 + i * 0.13), 0.84, () => bill(c, "20", `L-0${i + 4}12`), -0.08 + i * 0.07)); }, [N("Pidió *200.000 dólares* y cuatro paracaídas.", [0, 1], { max: 260 })], {}),
    art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.34, h * 0.8, 0.9, () => holdCup(c, "nora", () => cup(c, false))); }, [N("Una azafata de 22 años, *Tina Mucklow*, se sentó a su lado e hizo de enlace.", [0, 1], { max: 290 })], {}),
    (w, h) => ({ live: (c: Ctx, _w, _h, t) => at(c, w / 2 - 500, h / 2 - 420, 1, () => tailStairs(c, t, () => at(c, 500, 742, 0.62, () => figure(c, "hombre", { rim: true })))), behind: true, fps: 12, set: (c) => { c.fillStyle = K; c.fillRect(0, 0, w, h); }, lines: [N("Soltó a los 36 pasajeros en Seattle. Y de noche, con lluvia, *saltó*.", [0, 1], { max: 330 })] }),
  ], { bg: K });
  await comic("noche71", "hoja", [[0.5, [0.32, 0.3, 0.38]], [0.5, [0.52, 0.48]]], [
    art((c, w, h) => { flat("fria", "no")(c, w, h); at(c, w * 0.5, h * 0.06, h / 420, () => { seat(c, -170, 0, 340, 420, 2); at(c, -6, 92, 0.74, () => clipTie(c), 0.1); }); }, [N("Dejó una corbata de *clip* en el asiento 18E.", [0, 1], { max: 250 })], {}),
    art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5 - 166, h * 0.06, 0.92, () => paper(c), -0.04); }, [N("Lo de «D. B.» fue un error de la prensa.", [0, 1], { max: 210 })], {}),
    art((c, w, h) => shore(c, w, h), [N("En *1980*, un niño de 8 años encontró unos 5.800 dólares en la orilla del río Columbia.", [0, 1], { max: 350 })], {}),
    art((c, w, h) => vane(c, w, h), [N("Desde entonces, esos aviones llevan una pieza que impide abrir la escalera en vuelo. Se llama *paleta Cooper*.", [1, 0], { max: 400 })], {}),
    art((c, w, h) => folder(c, w, h), [N("En 2016, el FBI dedicó a sus agentes a otros casos. *Nadie* sabe quién fue.", [0, 1], { max: 380 })], {}),
  ], { bg: K });
  await comic("enero", "hoja", [[0.52, [0.5, 0.5]], [0.48, [0.3, 0.32, 0.38]]], [
    art((c, w, h) => table(c, w, h), [N("San José, California, *1970*. Edgar Codd, de IBM, propone guardar los datos en tablas que se relacionan.", [0, 1], { max: 440 })], { from: "izq" }),
    art((c, w, h) => { flat("calida", "no")(c, w, h); at(c, w * 0.5, h * 0.8, 0.86, () => teletype(c, 190, 5)); }, [N("*1974*. Don Chamberlin y Ray Boyce publican allí un lenguaje para preguntarles: SEQUEL.", [0, 1], { max: 430 })], {}),
    art((c, w, h) => { flat("papel", "no")(c, w, h); word(c, "SQL", w * 0.5 - 148, h * 0.12, { size: 150, weight: 0.21, color: cold() }); }, [N("Luego se quedó en SQL. Al parecer, el otro nombre ya tenía dueño.", [0, 1], { max: 270 })], {}),
    art((c, w, h) => dropped(c, w, h), [N("Las tarjetas solían llevar número de orden. Por si se *caían*.", [0, 1], { max: 290 })], {}),
    bust("nora", [L("nora", "Yo soy inventada.", "sonrie"), L("nora", "Las preguntas, *no*.", "sonrie")], { bg: flat("calida", "rayos"), x: 0.34, k: 0.86, from: "golpe" }),
  ]);
}
void blob; void hatch; void plane;
