// Tilly, la radio: una nube de rizos, auriculares enormes, peto y un chicle que no se acaba.
import { azar, caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import { cuencas, type Ficha } from "../papel/muneco";
import { mano, manga, mejilla, zapato } from "./comun";

const CARA = { x: 6, y: -39, sep: 27, rx: 6.2, ry: 7.6, pup: 4.4 }, JE = T.cielo, JS = T.azul, PE = T.tinta;
export const TILLY: Ficha = {
  id: "tilly", nombre: "Tilly", alto: 214,
  partes: {
    piernas: { z: -0.03, caja: [-30, -84, 36, 0], pinta: (c) => { for (const x of [-12, 12]) { const d = `M${x - 10} -84L${x + 10} -84L${x + 10} -12L${x - 10} -12Z`; plano(c, d, PE); sombra(c, d, "lapiz", T.noche, 0.9, `M${x - 12} -84L${x - 2} -84L${x - 2} -8L${x - 12} -8Z`); caja(c, x - 11, -18, 22, 7, T.cielo); zapato(c, x, T.rojo, T.vino, 23, 11); raya(c, `M${x - 7} -2L${x + 15} -2`, T.nieve, 3); } } },
    bd: { de: "torso", en: [23, -49], z: -0.022, caja: [-12, -14, 12, 38], pinta: (c) => manga(c, 25, 9.8, 8.2, JE, JS), rem: [[0, -2]] },
    bdA: { de: "bd", en: [0, 27], z: -0.036, caja: [-13, -11, 15, 44], pinta: (c) => { mano(c, 0, 23, T.piel); manga(c, 21, 8.2, 7.4, JE, JS, { puno: T.azul }); }, rem: [[0, 0]] },
    torso: { en: [0, -76], z: 0, caja: [-36, -62, 38, 14], pinta: (c) => {
      const d = "M-16 -58C-28 -56 -33 -48 -32 -38L-29 8C-10 13 12 13 31 8L34 -38C35 -48 30 -56 18 -58Z"; plano(c, d, JE); for (let y = -54; y < 0; y += 6) raya(c, `M-33 ${y}C-10 ${y + 4} 12 ${y + 4} 35 ${y}`, T.hielo, 1.3); sombra(c, d, "lapiz", JS, 0.8, "M-40 -62L-14 -62C-20 -30 -18 0 -16 16L-40 16Z"); const p = "M-18 -40L20 -40L21 -12C26 -8 31 -4 32 8C12 14 -10 14 -30 8C-30 -4 -24 -8 -19 -12Z"; plano(c, p, PE); sombra(c, p, "lapiz", T.noche, 0.9, "M-32 -42L-8 -42L-12 16L-32 16Z"); raya(c, "M-15 -40L-22 -57M17 -40L24 -57", PE, 6.4); disco(c, -14, -36, 3, T.mostaza); disco(c, 16, -36, 3, T.mostaza); raya(c, "M-10 -28L12 -28L12 -12C6 -8 -4 -8 -10 -12Z", T.cielo, 1.6); caja(c, 4, -34, 3, 12, T.mostaza); plano(c, "M4 -34L5.5 -38L7 -34Z", T.nieve);
    } },
    cabeza: { de: "torso", en: [1, -55], z: -0.014, caja: [-58, -94, 62, 12], pinta: (c) => {
      const r = azar(3), q: [number, number, number][] = [[-34, -58, 19], [-44, -36, 17], [-38, -14, 16], [-24, -76, 19], [0, -84, 20], [26, -78, 19], [42, -58, 18], [49, -36, 16], [43, -14, 16], [-26, 0, 11], [30, 0, 11], [2, -50, 42]]; for (const [x, y, s] of q) disco(c, x, y, s, T.jengibre); for (const [x, y, s] of q.slice(0, 11)) { raya(c, `M${x - s * 0.5} ${y + s * 0.2}C${x - s * 0.6} ${y - s * 0.7} ${x + s * 0.6} ${y - s * 0.7} ${x + s * 0.4} ${y + s * 0.1}C${x + s * 0.2} ${y + s * 0.5} ${x - s * 0.2} ${y + s * 0.3} ${x - s * 0.1} ${y - s * 0.1}`, r() > 0.5 ? "#8f3f18" : "#e18a4e", 2); }
    } },
    cara: { de: "cabeza", z: 0.03, caja: [-38, -78, 44, 2], pinta: (c) => {
      const d = "M-32 -42C-33 -64 -17 -75 4 -75C27 -75 40 -62 39 -41C38 -16 24 0 5 0C-15 0 -30 -16 -32 -42Z"; plano(c, d, "#f6d5c0"); sombra(c, d, "lapiz", T.rubor, 0.34, "M-38 -78L-20 -78C-28 -40 -16 -10 4 2L-38 2Z"); mejilla(c, -15, -23, 8.4); mejilla(c, 29, -23, 7.8); for (const [x, y] of [[-20, -30], [-14, -31], [-9, -29], [22, -31], [28, -31], [33, -29], [9, -35], [14, -34]] as const) disco(c, x, y, 1.1, "#c9784f"); cuencas(c, CARA);
    } },
    nariz: { de: "cabeza", en: [11, -28], z: 0.044, caja: [-6, -6, 8, 6], m: 0, k: 7, pinta: (c) => { const d = "M-3 -3C-5 1 -2 4.6 1.4 4.6C5 4.6 6.4 1 4 -2C2 -4.6 -1.4 -5.6 -3 -3Z"; plano(c, d, "#eeb39c"); sombra(c, d, "puntos", T.rojo, 0.5); } },
    flequillo: { de: "cabeza", z: 0.05, caja: [-46, -92, 52, -40], pinta: (c) => { for (const [x, y, s] of [[-30, -60, 13], [-16, -70, 14], [2, -74, 14], [20, -71, 14], [35, -61, 13]] as const) { disco(c, x, y, s, T.jengibre); raya(c, `M${x - s * 0.5} ${y + s * 0.3}C${x - s * 0.6} ${y - s * 0.6} ${x + s * 0.6} ${y - s * 0.6} ${x + s * 0.4} ${y + s * 0.2}C${x + s * 0.2} ${y + s * 0.5} ${x - s * 0.1} ${y + s * 0.3} ${x} ${y}`, x % 4 ? "#8f3f18" : "#e18a4e", 2); } } },
    cascos: { de: "cabeza", z: 0.07, caja: [-64, -108, 68, -14], pinta: (c) => { raya(c, "M-45 -44C-50 -112 54 -112 50 -44", T.noche, 8); raya(c, "M-43 -50C-46 -104 50 -104 48 -50", T.gris, 2); for (const s of [-1, 1]) { const x = 2.5 + s * 48; disco(c, x, -38, 12, T.noche, 17); disco(c, x - s * 4, -38, 9.6, T.rojo, 13.6); disco(c, x - s * 5, -38, 4.4, T.vino, 7); } raya(c, "M-46 -22C-50 -12 -46 -4 -40 2", T.noche, 2.6); } },
    globo: { de: "cabeza", en: [18, -14], z: 0.1, oculta: true, caja: [-16, -16, 16, 16], m: 1, pinta: (c) => { disco(c, 0, 0, 14, "#ee9aa8"); disco(c, -5, -5, 3.4, "#fbdbe0"); } },
    bi: { de: "torso", en: [-25, -48], z: 0.05, caja: [-12, -14, 12, 38], pinta: (c) => manga(c, 25, 10.2, 8.4, JE, JS), rem: [[0, -2]] },
    biA: { de: "bi", en: [0, 27], z: 0.066, caja: [-13, -11, 15, 44], pinta: (c) => { mano(c, 0, 23, T.piel); manga(c, 21, 8.2, 7.4, JE, JS, { puno: T.azul }); }, rem: [[0, 0]] },
  },
  cara: { en: "cabeza", ...CARA, parpado: "#ecc0a6", reposo: 0.12, boca: [10, -14, 1], ceja: { y: -53, w: 7.6, h: 2.6, color: "#8f3f18", z: 0.045 }, z: 0.03 },
  poses: {
    reposo: { bi: -8, biA: 12, bd: 8, bdA: 10 }, explica: { bi: -14, biA: 74, bd: 34, bdA: 74 }, senala: { bi: -8, biA: 14, bd: 78, bdA: 12 }, escucha: { bi: -126, biA: -62, bd: 10, bdA: 14, cabeza: -5 }, teclea: { bi: 26, biA: 74, bd: 28, bdA: 74, cabeza: -4 }, alza: { bi: -12, biA: 14, bd: 98, bdA: 56 }, encoge: { bi: -34, biA: 86, bd: 34, bdA: 74, cabeza: -5 }, baila: { bi: -96, biA: -54, bd: 96, bdA: 54, cabeza: 7 }, jarras: { bi: -46, biA: 96, bd: 46, bdA: -96 },
  },
};
