// El comandante Hale: ancho como una puerta, abrigo de marina con botones dorados, gorra blanca y barba de patrón.
import { caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import { cuencas, type Ficha } from "../papel/muneco";
import { mano, manga, mejilla, zapato } from "./comun";

const CARA = { x: 6, y: -42, sep: 29, rx: 5.2, ry: 6.2, pup: 3.5 }, AB = T.tinta, AS = T.noche;
export const HALE: Ficha = {
  id: "hale", nombre: "Hale", alto: 254,
  partes: {
    piernas: { z: -0.03, caja: [-34, -56, 42, 0], pinta: (c) => { for (const x of [-18, 18]) { caja(c, x - 10, -56, 20, 46, "#141d38"); zapato(c, x, "#0d142a", "#060a17", 28, 14); raya(c, `M${x + 6} -9C${x + 12} -8 ${x + 15} -6 ${x + 17} -4`, T.cielo, 1.6); } } },
    bd: { de: "torso", en: [44, -96], z: -0.022, caja: [-16, -18, 16, 48], pinta: (c) => manga(c, 35, 14, 11.5, AB, AS), rem: [[0, -2]] },
    bdA: { de: "bd", en: [0, 37], z: -0.038, caja: [-16, -15, 18, 54], pinta: (c) => { mano(c, 0, 31, T.piel, { esc: 1.15 }); manga(c, 29, 11.5, 10.4, AB, AS); for (const y of [15, 20, 25]) caja(c, -11, y, 22, 2.4, T.mostaza); }, rem: [[0, 0]] },
    farol: { de: "bdA", en: [3, 46], z: -0.05, nivel: true, oculta: true, caja: [-16, -8, 16, 46], pinta: (c) => { raya(c, "M-9 12C-10 -6 10 -6 9 12", T.mostaza, 2.4); plano(c, "M-11 12L11 12L8 6L-8 6Z", T.noche); caja(c, -9, 12, 18, 24, "#f7dc8f"); plano(c, "M0 17C-5 24 -5 31 0 33C5 31 5 24 0 17Z", T.mostaza); raya(c, "M-9 12L-9 36M9 12L9 36M0 12L0 16", T.noche, 2.2); caja(c, -12, 36, 24, 6, T.noche); } },
    torso: { en: [0, -44], z: 0, caja: [-70, -118, 72, 18], pinta: (c) => {
      const d = "M-22 -114C-44 -112 -56 -104 -58 -90C-60 -56 -64 -18 -67 12C-30 19 34 19 69 11C66 -18 62 -56 60 -90C58 -104 46 -112 24 -114Z"; plano(c, d, AB); sombra(c, d, "lapiz", AS, 1, "M-76 -120L-26 -120C-36 -70 -38 -10 -40 24L-76 24Z"); sombra(c, d, "lapiz", T.azul, 0.5, "M30 -112L60 -104L66 10L50 14C54 -30 46 -80 30 -112Z");
      plano(c, "M-22 -114L2 -66L-10 -64L-32 -92L-26 -96L-38 -103Z", "#25407a"); plano(c, "M24 -114L2 -66L14 -64L36 -92L30 -96L42 -103Z", "#25407a"); raya(c, "M-22 -114L2 -66L24 -114M-32 -92L-10 -64M36 -92L14 -64M2 -66L2 15", AS, 2); plano(c, "M-16 -115L2 -78L18 -115Z", T.nieve); plano(c, "M2 -106L-4 -100L0 -82L2 -79L4 -82L8 -100Z", T.noche); for (const y of [-50, -28, -6]) for (const x of [-13, 17]) { disco(c, x, y, 4.6, AS); disco(c, x - 0.3, y - 0.5, 3.8, T.mostaza); disco(c, x - 1.2, y - 1.5, 1.3, "#f7e3a2"); } for (const s of [-1, 1]) { plano(c, `M${1 + s * 26} -113L${1 + s * 50} -103L${1 + s * 47} -96L${1 + s * 24} -105Z`, T.mostaza); raya(c, `M${1 + s * 30} -109L${1 + s * 47} -100`, T.ocre, 1.6); } raya(c, "M-50 -8L-28 -11M30 -11L52 -8", AS, 2.6); for (let i = 0; i < 4; i++) caja(c, 30 + i * 6, -74, 5, 7, [T.rojo, T.mostaza, T.cielo, T.pino][i]!);
    } },
    cabeza: { de: "torso", en: [1, -108], z: -0.014, caja: [-46, -84, 48, 4], pinta: (c) => { disco(c, 2, -40, 41, "#c9d3de", 40); sombra(c, "M-46 -84L48 -84L48 6L-46 6Z", "lapiz", T.gris, 0.5, "M-40 -40C-40 -90 44 -90 43 -40C43 10 -40 10 -40 -40Z"); } },
    cara: { de: "cabeza", z: 0.03, caja: [-46, -84, 48, 4], pinta: (c) => {
      disco(c, -37, -38, 6.4, T.piel, 9); disco(c, -37, -38, 3.2, T.rubor, 5); const d = "M-37 -46C-37 -70 -20 -82 3 -82C28 -82 42 -69 42 -45C41 -16 26 2 4 2C-18 2 -36 -16 -37 -46Z"; plano(c, d, "#f0c2a8"); sombra(c, d, "lapiz", T.rubor, 0.6, "M-46 -84L-22 -84C-32 -40 -18 -8 6 6L-46 6Z"); mejilla(c, -18, -28, 9, T.rojo, 0.72); mejilla(c, 32, -28, 8, T.rojo, 0.72); raya(c, "M-20 -31C-18 -29 -14 -28 -10 -28.6M26 -31C24 -29 22 -28.4 20 -28.4", "#c98a72", 1.2); cuencas(c, CARA);
    } },
    barba: { de: "cabeza", z: 0.037, caja: [-46, -42, 50, 16], pinta: (c) => {
      const d = "M-39 -40C-45 -18 -36 8 -14 13C0 16 14 15 24 11C42 3 49 -18 43 -40C40 -30 35 -24 27 -22C18 -25 12 -24 9 -22.6C4 -24.6 -4 -24 -10 -21C-24 -21 -34 -28 -39 -40Z"; plano(c, d, "#dde5ec"); sombra(c, d, "lapiz", T.gris, 0.95, "M-50 -40L-18 -24L-10 20L-50 20Z"); raya(c, "M-34 -20C-34 -8 -28 2 -18 7M-24 -12C-22 -4 -16 2 -8 5M36 -20C36 -8 30 2 22 6M28 -10C26 -3 22 2 16 4M0 6C4 8 8 8 12 6", "#9fadbd", 1.7);
    } },
    nariz: { de: "cabeza", en: [12, -32], z: 0.056, caja: [-10, -10, 12, 10], m: 0, k: 7, pinta: (c) => { const d = "M-4.6 -6.6C-9 -2 -8.6 6 -2 8C5 9.6 10.6 5 9.6 -0.6C8.6 -6.6 0 -10 -4.6 -6.6Z"; plano(c, d, "#e08a78"); sombra(c, d, "puntos", T.rojo, 0.9); disco(c, 2.6, -2, 2, "#f7d6c8"); } },
    gorra: { de: "cabeza", en: [2, -66], z: 0.066, caja: [-60, -34, 62, 22], pinta: (c) => {
      const d = "M-46 2C-66 -8 -56 -24 -34 -28C-12 -33 16 -33 36 -28C58 -24 68 -8 48 2Z"; plano(c, d, T.nieve); sombra(c, d, "lapiz", T.cielo, 0.85, "M-66 6L-66 -14C-40 -6 30 -6 66 -14L66 6Z"); const b = "M-45 0C-20 -6 22 -6 47 0L45 14C22 7 -20 7 -43 14Z"; plano(c, b, AB); raya(c, "M-44 8C-20 2 22 2 46 8", T.mostaza, 1.8); plano(c, "M-34 11C-12 4 24 4 46 11C52 18 44 21 34 18C14 12 -6 12 -24 17C-34 19 -40 16 -34 11Z", AS); raya(c, "M-26 13C-6 8 20 8 40 14", T.cielo, 1.5); disco(c, 2, -5, 8.4, T.mostaza); raya(c, "M2 -10L2 1M-2 -7L6 -7M-3 -2C-2 2 6 2 7 -2", AS, 1.7);
    } },
    bi: { de: "torso", en: [-45, -95], z: 0.05, caja: [-16, -18, 16, 48], pinta: (c) => manga(c, 35, 14.4, 12, AB, AS), rem: [[0, -2]] },
    biA: { de: "bi", en: [0, 37], z: 0.066, caja: [-16, -15, 18, 54], pinta: (c) => { mano(c, 0, 31, T.piel, { esc: 1.15 }); manga(c, 29, 11.5, 10.4, AB, AS); for (const y of [15, 20, 25]) caja(c, -11, y, 22, 2.4, T.mostaza); }, rem: [[0, 0]] },
  },
  cara: { en: "cabeza", ...CARA, parpado: "#dfa98f", reposo: 0.26, boca: [9, -14, 0.95], ceja: { y: -56, w: 11, h: 4.6, color: "#e6ecf2", z: 0.05, pobladas: true }, z: 0.03 },
  poses: {
    reposo: { bi: -10, biA: 10, bd: 10, bdA: 10 }, explica: { bi: -12, biA: 78, bd: 30, bdA: 66 }, senala: { bi: -10, biA: 12, bd: 82, bdA: 8, cabeza: -2 }, piensa: { bi: 14, biA: 112, bd: 8, bdA: 20, cabeza: 4 }, alza: { bi: -12, biA: 14, bd: 92, bdA: 66 }, saluda: { bi: -10, biA: 10, bd: 74, bdA: 112, cabeza: 2 }, encoge: { bi: -30, biA: 80, bd: 30, bdA: 72, cabeza: -5 }, atras: { bi: -26, biA: 62, bd: 22, bdA: -40 }, lleva: { bi: -10, biA: 10, bd: 30, bdA: 74 },
  },
};
