// Página de muestra para afinar el dibujo: /la-consulta/?pagina=muestra
import { at, cold, fill, hot, K, PAPER, poly, type Ctx } from "../ink";
import { Page, rows, type PanelDef } from "../page";
import { room } from "../places/room";
import { cup } from "../props/things";
import { typing } from "../props/hands";
import { teletype } from "../props/things";
import { show } from "../stage";

const cam = (x: number, y: number, k: number, f: (c: Ctx) => void) => (c: Ctx, w: number, h: number) => { c.save(); c.translate(w / 2, h / 2); c.scale(k, k); c.translate(-x, -y); f(c); c.restore(); };
export async function muestra() {
  const defs: PanelDef[] = [
    { set: cam(1240, 430, 0.56, (c) => room(c)), from: "izq", lines: [{ who: "narrador", text: "San José, California. Octubre de 1974." }, { who: "narrador", text: "Un cuarto sin ventana, cuarenta mil tarjetas y un caso que se cierra en diciembre.", at: [1, 1] }] },
    { set: (c, w, h) => { c.fillStyle = hot(); c.fillRect(0, 0, w, h); fill(c, K, [[w * 0.66, 0, 1], [w, 0, 1], [w, h, 1], [w * 0.84, h, 1]]); }, cast: [{ who: "pat", x: 190, y: 190, k: 0.72 }], from: "der", lines: [{ who: "pat", text: "La ventana es esa. La dibujé *yo*.", mood: "sonrie" }] },
    { set: (c, w, h) => { c.fillStyle = cold(); c.fillRect(0, 0, w, h); poly(c, K, [[0, h * 0.7], [w, h * 0.6], [w, h], [0, h]]); at(c, w * 0.5, h * 1.02, 0.86, () => teletype(c, 60, 2)); at(c, w * 0.5, h * 0.74, 0.74, () => typing(c, "nora", 200)); }, boom: { t: "TAC TAC", x: 0.06, y: 0.12, size: 34, rot: -0.12 }, hold: 500 },
    { set: (c, w, h) => { c.fillStyle = PAPER; c.fillRect(0, 0, w, h); fill(c, K, [[0, 0, 1], [w * 0.3, 0, 1], [w * 0.18, h, 1], [0, h, 1]]); }, cast: [{ who: "fenton", x: 300, y: 210, k: 0.7, flip: true }], lines: [{ who: "fenton", text: "A ella le da igual quién pregunte. Solo mira si la pregunta está *bien hecha*.", mood: "habla" }] },
    { set: (c, w, h) => { c.fillStyle = K; c.fillRect(0, 0, w, h); at(c, w * 0.44, h * 0.94, 0.92, () => cup(c)); }, hold: 400 },
  ];
  const p = new Page(defs, { layout: rows([0.53, [0.64, 0.36]], [0.47, [0.32, 0.44, 0.24]]) });
  await show(() => p, { kind: "corte", theme: "uno" }); await p.play();
}
