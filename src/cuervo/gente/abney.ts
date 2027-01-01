// La señora Abney: redonda, moño, delantal y una paloma que no se baja del hombro.
import { caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import { cuencas, type Ficha } from "../papel/muneco";
import type { Ctx } from "../papel/tijera";
import { mano, manga, mejilla, zapato } from "./comun";

const CARA = { x: 6, y: -39, sep: 27, rx: 5.4, ry: 6.6, pup: 3.8 }, VE = "#7a93b4", VS = "#3c547c";
/** Una paloma posada, mirando a la derecha. Apoya en (0,0). */
export function paloma(c: Ctx, k = "#b9c6d6", s = "#5f7592"): void {
  raya(c, "M-3 4L-3 -4M4 4L4 -4", T.rojo, 2.4); const d = "M-33 -12C-24 -16 -18 -22 -10 -27C0 -33 8 -36 10 -42C14 -48 24 -46 25 -38C26 -26 20 -6 2 -4C-10 -3 -22 -6 -33 -12Z"; plano(c, d, k); plano(c, "M8 -42C12 -48 24 -47 25 -38C25 -34 24 -30 22 -26C16 -24 10 -28 8 -34Z", s); raya(c, "M9 -30C13 -26 19 -26 22 -29", T.musgo, 3); const a = "M-28 -12C-20 -22 -6 -28 6 -24C6 -14 -6 -8 -28 -12Z"; plano(c, a, "#93a6bd"); sombra(c, a, "lapiz", s, 1); raya(c, "M-16 -11L-2 -22M-10 -11L4 -20", T.tinta, 1.8); plano(c, "M24 -40L31 -37L24 -35Z", T.mostaza); disco(c, 18, -39, 2.5, T.nieve); disco(c, 18.4, -39, 1.4, T.noche);
}
export const ABNEY: Ficha = {
  id: "abney", nombre: "Señora Abney", alto: 212,
  partes: {
    piernas: { z: -0.03, caja: [-26, -30, 34, 0], pinta: (c) => { for (const x of [-13, 13]) { caja(c, x - 7, -30, 14, 22, "#5a3a46"); zapato(c, x, "#2a1620", "#120910", 22, 11); } } },
    bd: { de: "torso", en: [34, -76], z: -0.022, caja: [-15, -17, 15, 42], pinta: (c) => manga(c, 28, 13, 10.4, VE, VS, { puno: T.nieve }), rem: [[0, -2]] },
    bdA: { de: "bd", en: [0, 30], z: -0.036, caja: [-13, -13, 16, 44], pinta: (c) => { manga(c, 20, 8.6, 6.8, T.piel, T.rubor); mano(c, 0, 21, T.piel, { esc: 1.05 }); }, rem: [[0, 0]] },
    cucharon: { de: "bdA", en: [3, 30], z: -0.05, caja: [-10, -12, 12, 62], pinta: (c) => { raya(c, "M0 -6L0 42", T.tabla, 4.4); disco(c, 0, 50, 8.4, T.tabla, 10); disco(c, 0, 49, 5, T.ciruela, 6.4); } },
    torso: { en: [0, -26], z: 0, caja: [-66, -96, 68, 20], pinta: (c) => {
      const d = "M-18 -92C-36 -90 -46 -80 -47 -66C-48 -50 -60 -20 -62 12C-30 19 32 19 64 12C62 -20 50 -50 49 -66C48 -80 38 -90 20 -92Z"; plano(c, d, VE); for (let y = -84; y < 14; y += 13) for (let x = -58 + ((y + 84) % 26 ? 7 : 0); x < 60; x += 14) { c.save(); c.clip(new Path2D(d)); disco(c, x, y, 1.9, T.escarcha); c.restore(); } sombra(c, d, "lapiz", VS, 0.95, "M-70 -98L-22 -98C-34 -60 -38 -10 -40 24L-70 24Z");
      const p = "M-24 -72L26 -72L30 -36C42 -30 50 -10 51 11C30 16 -28 16 -49 11C-48 -10 -40 -30 -28 -36Z"; plano(c, p, T.nieve); sombra(c, p, "lapiz", T.hielo, 1, "M-52 -74L-12 -74L-22 20L-52 20Z"); raya(c, "M-28 -36C-10 -31 12 -31 30 -36", T.cielo, 2.4); raya(c, "M-20 -72L-18 -92M22 -72L20 -92", T.nieve, 7); raya(c, "M-22 -14L24 -14L22 6C10 10 -10 10 -20 6Z", T.cielo, 1.7); raya(c, "M-46 6C-20 12 24 12 48 6", T.rojo, 2); disco(c, 2, -86, 4, T.rojo);
      raya(c, "M30 -34C36 -28 38 -22 36 -14", T.mostaza, 2.2); c.strokeStyle = T.mostaza; c.lineWidth = 2.6; c.beginPath(); c.arc(36, -8, 6, 0, 7); c.stroke(); for (const [x, y] of [[32, 0], [37, 2], [42, -1]] as const) { raya(c, `M36 -2L${x} ${y + 8}`, T.ocre, 2.6); disco(c, x, y + 10, 2.4, T.ocre); }
    } },
    cabeza: { de: "torso", en: [1, -88], z: -0.014, caja: [-46, -108, 48, 4], pinta: (c) => { disco(c, 4, -88, 19, "#cfd8e2", 17); sombra(c, "M-16 -88A20 18 0 1 0 24 -88A20 18 0 1 0 -16 -88Z", "lapiz", T.gris, 0.9); raya(c, "M-9 -88C-4 -98 12 -98 17 -88M-8 -82C0 -74 10 -74 16 -82", T.gris, 1.8); raya(c, "M-20 -96L26 -84", T.tabla, 3.4); const d = "M-37 -44C-42 -22 -36 -8 -28 -4C-20 2 26 2 34 -4C42 -10 45 -24 42 -44C40 -68 22 -78 3 -78C-18 -78 -34 -68 -37 -44Z"; plano(c, d, "#cfd8e2"); sombra(c, d, "lapiz", T.gris, 0.9); } },
    cara: { de: "cabeza", z: 0.03, caja: [-38, -78, 46, 4], pinta: (c) => {
      const d = "M-34 -40C-35 -62 -18 -73 4 -73C28 -73 42 -60 41 -39C40 -13 26 2 5 2C-17 2 -33 -13 -34 -40Z"; plano(c, d, "#f3c8b0"); sombra(c, d, "lapiz", T.rubor, 0.46, "M-40 -78L-20 -78C-30 -40 -18 -8 6 6L-40 6Z"); mejilla(c, -17, -23, 10, T.rojo, 0.66); mejilla(c, 31, -23, 9, T.rojo, 0.66); raya(c, "M-22 -34C-21 -31 -19 -29.6 -16 -29M31 -34C31 -31 29 -29.6 27 -29", "#c98a72", 1.2); raya(c, "M-4 -6C1 -3 10 -3 15 -6", "#dda48c", 1.5); disco(c, -31, -14, 2.4, T.mostaza); cuencas(c, CARA);
    } },
    nariz: { de: "cabeza", en: [12, -29], z: 0.044, caja: [-9, -8, 10, 8], m: 0, k: 7, pinta: (c) => { const d = "M-4 -4C-7.6 1 -5 6.4 1 6.4C7.4 6.4 9 1 6 -2.4C3.4 -5.6 -1.4 -7.4 -4 -4Z"; plano(c, d, "#e9a48e"); sombra(c, d, "puntos", T.rojo, 0.6); } },
    flequillo: { de: "cabeza", z: 0.05, caja: [-44, -84, 50, -34], pinta: (c) => { const d = "M-39 -36C-44 -60 -28 -80 4 -80C36 -80 50 -58 44 -36C42 -48 36 -56 26 -60C18 -66 10 -70 4 -71C-2 -66 -14 -58 -26 -56C-34 -52 -37 -46 -39 -36Z"; plano(c, d, "#dbe3eb"); sombra(c, d, "lapiz", T.gris, 0.85, undefined, 30); raya(c, "M4 -71C-4 -62 -16 -56 -28 -52M5 -71C16 -66 30 -60 38 -50", "#9fadbd", 1.8); } },
    bi: { de: "torso", en: [-36, -75], z: 0.05, caja: [-15, -17, 15, 42], pinta: (c) => manga(c, 28, 13.4, 10.8, VE, VS, { puno: T.nieve }), rem: [[0, -2]] },
    biA: { de: "bi", en: [0, 30], z: 0.066, caja: [-13, -13, 16, 44], pinta: (c) => { manga(c, 20, 8.6, 6.8, T.piel, T.rubor); mano(c, 0, 21, T.piel, { esc: 1.05 }); }, rem: [[0, 0]] },
    paloma: { de: "torso", en: [-53, -80], z: 0.085, caja: [-34, -48, 30, 6], pinta: (c) => paloma(c) },
  },
  cara: { en: "cabeza", ...CARA, parpado: "#e2af98", reposo: 0.24, boca: [10, -14, 0.96], ceja: { y: -51, w: 8, h: 2.8, color: "#9fadbd", z: 0.045 }, z: 0.03 },
  poses: {
    reposo: { bi: -14, biA: 22, bd: 16, bdA: 32, cucharon: -50 }, jarras: { bi: -46, biA: 92, bd: 20, bdA: 34, cucharon: -50 }, explica: { bi: -18, biA: 82, bd: 34, bdA: 62, cucharon: 40 }, senala: { bi: -14, biA: 22, bd: 74, bdA: 18, cucharon: 92 }, alza: { bi: -14, biA: 20, bd: 92, bdA: 60, cucharon: 20 }, encoge: { bi: -34, biA: 84, bd: 34, bdA: 72, cabeza: -5 }, abraza: { bi: 34, biA: 92, bd: -10, bdA: 88, cabeza: -7, cucharon: 30 }, llora: { bi: 36, biA: 128, bd: 12, bdA: 30, cabeza: -10, cucharon: -42 },
  },
};
