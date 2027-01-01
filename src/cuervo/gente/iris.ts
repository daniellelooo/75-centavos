// Iris Vale: boina roja, una bufanda mostaza enorme y un lápiz clavado en el pelo.
import { caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import { cuencas, type Ficha } from "../papel/muneco";
import { mano, manga, mejilla, zapato } from "./comun";

const CARA = { x: 6, y: -41, sep: 28, rx: 6.4, ry: 8, pup: 4.5 }, ABR = T.azul, AS = T.tinta;
export const IRIS: Ficha = {
  id: "iris", nombre: "Iris", alto: 226,
  partes: {
    piernas: { z: -0.03, caja: [-30, -78, 36, 0], pinta: (c) => { for (const x of [-12, 12]) { const d = `M${x - 7} -78L${x + 7} -78L${x + 5.5} -8L${x - 5.5} -8Z`; plano(c, d, T.ciruela); sombra(c, d, "rayas", T.noche, 0.5); zapato(c, x, T.caoba, "#35130f", 24, 15); raya(c, `M${x - 7} -15L${x + 7} -15`, T.mostaza, 2.6); } } },
    bd: { de: "torso", en: [25, -50], z: -0.022, caja: [-12, -14, 12, 40], pinta: (c) => manga(c, 27, 10, 8, ABR, AS), rem: [[0, -2]] },
    bdA: { de: "bd", en: [0, 29], z: -0.036, caja: [-13, -11, 15, 46], pinta: (c) => { mano(c, 0, 25, T.piel); manga(c, 23, 8.4, 7.4, ABR, AS, { puno: T.tinta }); }, rem: [[0, 0]] },
    torso: { en: [0, -68], z: 0, caja: [-44, -64, 46, 26], pinta: (c) => {
      const d = "M-16 -61C-27 -59 -33 -51 -34 -41C-35 -20 -39 2 -43 20C-20 27 22 27 45 19C41 0 36 -20 35 -41C34 -51 28 -59 17 -61Z"; plano(c, d, ABR); sombra(c, d, "lapiz", AS, 0.95, "M-50 -64L-12 -64C-20 -40 -22 0 -26 30L-50 30Z"); sombra(c, d, "lapiz", AS, 0.5, "M26 -64L50 -64L50 30L34 30C32 0 30 -30 26 -64Z");
      raya(c, "M3 -58C4 -30 4 0 3 24", AS, 1.8); for (const y of [-34, -16, 2]) { disco(c, 11, y, 3.4, AS); disco(c, 10.6, y - 0.6, 2.7, T.mostaza); } raya(c, "M-30 -3L-15 -5M22 -5L36 -3", AS, 2.4); raya(c, "M-41 14C-20 21 22 21 43 13", T.cielo, 1.2);
    } },
    cola: { de: "torso", en: [-20, -50], z: 0.034, caja: [-16, -6, 18, 78], pinta: (c) => {
      const d = "M-11 -4C-14 20 -14 44 -12 66L14 68C14 44 15 18 12 -4Z"; for (let x = -10; x < 14; x += 4.6) raya(c, `M${x} 64L${x - 0.6 + Math.sin(x) * 1.4} 76`, T.ocre, 2.4); plano(c, d, T.mostaza); for (const y of [14, 20, 42, 48]) { c.save(); c.clip(new Path2D(d)); caja(c, -16, y, 34, y % 7 === 0 ? 6 : 3.4, T.nieve); c.restore(); } sombra(c, d, "lapiz", T.ocre, 0.9, "M-18 -6L-3 -6L-5 74L-18 74Z");
    } },
    cabeza: { de: "torso", en: [1, -56], z: -0.012, caja: [-50, -92, 50, 14], pinta: (c) => {
      const d = "M-40 -50C-47 -28 -48 -8 -42 2C-32 9 -18 10 -4 9C12 10 30 10 42 3C50 -8 47 -30 43 -50C40 -74 22 -88 2 -88C-20 -88 -36 -74 -40 -50Z"; plano(c, d, T.caoba); sombra(c, d, "lapiz", "#2c0f0d", 0.9); raya(c, "M-38 -8C-36 0 -30 4 -24 5M40 -10C39 -2 34 3 28 5", "#9c5340", 1.4);
    } },
    cara: { de: "cabeza", z: 0.03, caja: [-38, -80, 42, 2], pinta: (c) => {
      const d = "M-33 -44C-34 -66 -18 -79 3 -79C26 -79 40 -65 39 -43C38 -18 24 -1 5 -1C-15 -1 -31 -18 -33 -44Z"; plano(c, d, T.piel); sombra(c, d, "lapiz", T.rubor, 0.42, "M-40 -80L-22 -80C-30 -40 -18 -10 4 2L-40 2Z"); mejilla(c, -16, -25, 8.6); mejilla(c, 29, -25, 8); disco(c, 15, -31.4, 0.9, "#b9735f"); disco(c, 20, -33, 0.8, "#b9735f"); disco(c, -3, -32, 0.9, "#b9735f"); cuencas(c, CARA);
    } },
    nariz: { de: "cabeza", en: [10, -31], z: 0.044, caja: [-7, -7, 8, 7], m: 0, k: 7, pinta: (c) => { const d = "M-3.6 -3.4C-5.6 1 -3 5.2 1 5.2C5.4 5.2 7 1.6 5 -1.4C3 -4.6 -1.6 -6.6 -3.6 -3.4Z"; plano(c, d, "#eeb39c"); sombra(c, d, "puntos", T.rojo, 0.5); } },
    flequillo: { de: "cabeza", z: 0.052, caja: [-46, -88, 46, -26], pinta: (c) => {
      const d = "M-41 -30C-48 -62 -30 -87 3 -87C36 -87 50 -62 43 -32C39 -40 38 -47 36 -54C28 -60 20 -63 13 -69C2 -59 -14 -54 -29 -53C-34 -46 -37 -38 -41 -30Z"; plano(c, d, T.caoba); sombra(c, d, "lapiz", "#2c0f0d", 0.75, undefined, 30); raya(c, "M12 -69C0 -62 -14 -58 -28 -57M14 -70C22 -65 30 -62 36 -58", "#a65a45", 1.5);
    } },
    lapiz: { de: "cabeza", en: [37, -50], z: 0.06, caja: [-8, -28, 34, 12], m: 1.2, pinta: (c) => { c.save(); c.rotate(-0.62); plano(c, "M-6 -2.6L24 -2.6L24 2.6L-6 2.6Z", T.mostaza); caja(c, -6, -0.7, 30, 1.5, T.ocre); caja(c, 24, -2.6, 3, 5.2, T.gris); caja(c, 27, -2.6, 5, 5.2, T.rojo, 1.4); c.restore(); } },
    boina: { de: "cabeza", en: [0, -70], z: 0.068, caja: [-62, -42, 52, 14], pinta: (c) => {
      const d = "M-44 5C-62 2 -62 -16 -44 -27C-22 -39 18 -38 38 -24C50 -14 50 0 40 3C28 -4 14 -7 0 -6C-18 -5 -32 1 -44 5Z"; raya(c, "M-9 -34C-10 -37 -8 -40 -5 -40", T.vino, 4); plano(c, d, T.rojo); sombra(c, d, "lapiz", T.vino, 0.95, "M-70 20L-70 -20C-50 -10 -10 -14 30 -8L60 20Z"); raya(c, "M-44 5C-32 1 -18 -5 0 -6C14 -7 28 -4 40 3", T.vino, 3.4); raya(c, "M-46 -15C-34 -25 -12 -30 6 -30", "#e8736a", 2);
    } },
    bufanda: { de: "torso", en: [0, -56], z: 0.084, caja: [-52, -16, 54, 34], pinta: (c) => {
      const d = "M-40 -11C-53 -6 -52 14 -42 23C-28 32 -6 32 12 30C30 29 47 24 51 12C54 0 50 -10 41 -12C28 -4 14 0 0 0C-14 0 -28 -5 -40 -11Z"; plano(c, d, T.mostaza); c.save(); c.clip(new Path2D(d)); for (const [x, w] of [[-33, 5], [-25, 3], [10, 5], [18, 3], [39, 4]] as const) { c.save(); c.translate(x, 8); c.rotate(x / 130); caja(c, 0, -34, w, 64, T.nieve); c.restore(); } c.restore();
      sombra(c, d, "lapiz", T.ocre, 0.95, "M-56 8C-30 22 20 20 56 2L56 40L-56 40Z"); raya(c, "M-44 4C-26 15 6 17 28 12M-36 15C-18 23 4 24 20 22", "#8c5c12", 1.8);
    } },
    bi: { de: "torso", en: [-27, -49], z: 0.1, caja: [-12, -14, 12, 40], pinta: (c) => manga(c, 27, 10.4, 8.2, ABR, AS), rem: [[0, -2]] },
    biA: { de: "bi", en: [0, 29], z: 0.116, caja: [-13, -11, 15, 46], pinta: (c) => { mano(c, 0, 25, T.piel); manga(c, 23, 8.4, 7.4, ABR, AS, { puno: T.tinta }); }, rem: [[0, 0]] },
  },
  cara: { en: "cabeza", ...CARA, parpado: "#e7b49b", reposo: 0.14, boca: [9, -17, 1], ceja: { y: -56, w: 8, h: 2.6, color: "#3c1512", z: 0.045 }, z: 0.03 },
  poses: {
    reposo: { bi: -9, biA: 16, bd: 9, bdA: 12, cola: 3 }, explica: { bi: -14, biA: 70, bd: 34, bdA: 74 }, senala: { bi: -8, biA: 18, bd: 74, bdA: 14, cabeza: -3 }, piensa: { bi: 16, biA: 104, bd: 10, bdA: 66, cabeza: 5 }, alza: { bi: -14, biA: 20, bd: 96, bdA: 58, cabeza: 4, cola: -6 },
    encoge: { bi: -34, biA: 86, bd: 34, bdA: 70, cabeza: -5 }, escribe: { bi: 20, biA: 78, bd: 24, bdA: 84, cabeza: -7 }, salta: { bi: -128, biA: 18, bd: 128, bdA: 16, cola: -12 }, lleva: { bi: 14, biA: 92, bd: 18, bdA: 92 },
  },
};
