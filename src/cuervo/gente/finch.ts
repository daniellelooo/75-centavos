// El teniente Finch: impecable, rubio, siempre sonriente. El periódico bajo el brazo y un lápiz azul en el bolsillo.
import { caja, disco, plano, raya, sombra, T, texto } from "../papel/tinta";
import { cuencas, type Ficha } from "../papel/muneco";
import { mano, manga, mejilla } from "./comun";

const CARA = { x: 7, y: -42, sep: 27, rx: 5.8, ry: 7, pup: 4 }, UN = "#7c7f58", US = "#454a33";
export const FINCH: Ficha = {
  id: "finch", nombre: "Finch", alto: 250,
  partes: {
    piernas: { z: -0.03, caja: [-26, -100, 36, 0], pinta: (c) => { for (const x of [-11, 12]) { const d = `M${x - 9} -100L${x + 9} -100L${x + 7} -34L${x - 7} -34Z`; plano(c, d, UN); sombra(c, d, "lapiz", US, 0.9, `M${x - 12} -100L${x - 1} -100L${x - 1} -30L${x - 12} -30Z`); const b = `M${x - 8} -40L${x + 8} -40L${x + 7} -12C${x + 16} -9 ${x + 20} -5 ${x + 20} 0L${x - 8} 0Z`; plano(c, b, "#33151c"); raya(c, `M${x + 3} -36L${x + 2} -14M${x + 9} -7L${x + 15} -4`, "#a2606a", 2.4); raya(c, `M${x - 8} -1.4L${x + 20} -1.4`, "#170a0d", 2.2); } } },
    bd: { de: "torso", en: [27, -59], z: -0.022, caja: [-12, -14, 12, 42], pinta: (c) => manga(c, 29, 9.6, 8, UN, US), rem: [[0, -2]] },
    bdA: { de: "bd", en: [0, 31], z: -0.036, caja: [-13, -11, 15, 48], pinta: (c) => { mano(c, 0, 26, T.piel, { guante: T.nieve }); manga(c, 24, 8, 7.2, UN, US); caja(c, -8, 17, 16, 2.2, T.mostaza); }, rem: [[0, 0]] },
    diario: { de: "bdA", en: [1, 36], z: -0.026, nivel: true, lee: true, caja: [-34, -30, 36, 24], pinta: (c) => { c.save(); c.rotate(-0.12); caja(c, -32, -24, 64, 44, T.nieve); caja(c, -32, -24, 64, 44, "rgba(160,180,200,.18)"); texto(c, "EL HERALDO", 0, -13, 9.6, T.tinta, { f: "Bowlby One", peso: 400 }); raya(c, "M-28 -9L28 -9", T.tinta, 1); for (let i = 0; i < 5; i++) { raya(c, `M-28 ${-4 + i * 4.6}L-4 ${-4 + i * 4.6}`, T.gris, 1.3); } for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if ((i + j * 2) % 3 === 0) caja(c, 1 + j * 5.4, -5 + i * 5.4, 5.4, 5.4, T.noche); raya(c, "M1 -5L28 -5L28 16.6L1 16.6Z", T.noche, 1); raya(c, "M-32 20L32 20M-32 16L-30 20", T.cielo, 1.4); c.restore(); } },
    torso: { en: [0, -96], z: 0, caja: [-40, -76, 42, 16], pinta: (c) => {
      const d = "M-18 -71C-32 -70 -37 -62 -36 -50C-34 -30 -27 -20 -28 -4L-33 12C-12 17 14 17 35 12L30 -4C29 -20 36 -30 38 -50C39 -62 34 -70 20 -71Z"; plano(c, d, UN); sombra(c, d, "lapiz", US, 0.95, "M-44 -76L-14 -76C-20 -40 -14 0 -18 20L-44 20Z"); plano(c, "M-9 -72L1 -48L11 -72Z", "#d9d8bd"); plano(c, "M1 -66L-3 -62L-1 -50L1 -47L3 -50L5 -62Z", US); raya(c, "M-10 -72L1 -46L12 -72M1 -46L1 14", US, 2);
      caja(c, -31, -8, 64, 7, "#5b3a22"); caja(c, -5, -9.4, 12, 9.6, T.mostaza); caja(c, -2, -6.6, 6, 4, "#5b3a22"); raya(c, "M30 -66L-27 -9", "#5b3a22", 5); for (const y of [-34, -20, 5]) disco(c, 1, y, 2.5, T.mostaza); for (const x of [-25, 11]) { caja(c, x, -42, 16, 15, "#6c7049"); raya(c, `M${x} -37L${x + 16} -37`, US, 1.6); disco(c, x + 8, -35, 1.5, T.mostaza); }
      // El lápiz azul asoma del bolsillo.
      caja(c, 20, -56, 4.4, 17, "#2f7fd0"); plano(c, "M20 -56L22.2 -62L24.4 -56Z", "#f0d8b4"); caja(c, 21.4, -60.4, 1.6, 2.6, "#1e5fa8"); for (const s of [-1, 1]) { plano(c, `M${1 + s * 20} -70L${1 + s * 35} -63L${1 + s * 33} -58L${1 + s * 18} -64Z`, US); disco(c, 1 + s * 26, -64, 1.8, T.mostaza); }
    } },
    cabeza: { de: "torso", en: [2, -68], z: -0.014, caja: [-42, -84, 46, 4], pinta: (c) => { const d = "M-34 -48C-38 -30 -36 -18 -30 -12C-26 -6 30 -6 34 -14C40 -22 42 -34 40 -48C38 -72 20 -82 2 -82C-18 -82 -32 -70 -34 -48Z"; plano(c, d, "#d8a83c"); sombra(c, d, "lapiz", T.ocre, 0.9); } },
    cara: { de: "cabeza", z: 0.03, caja: [-42, -84, 46, 4], pinta: (c) => {
      disco(c, -33, -36, 6, T.piel, 8); disco(c, -33, -36, 3, T.rubor, 4.6); const d = "M-32 -46C-33 -70 -17 -80 4 -80C27 -80 40 -66 39 -45C38 -16 25 0 6 0C-14 0 -30 -18 -32 -46Z"; plano(c, d, T.piel); sombra(c, d, "lapiz", T.rubor, 0.36, "M-42 -84L-20 -84C-28 -40 -16 -10 6 4L-42 4Z"); mejilla(c, -13, -25, 7.6, T.rojo, 0.42); mejilla(c, 29, -25, 7, T.rojo, 0.42); raya(c, "M1 -4.6C4 -3 8 -3 11 -4.6", "#dda48c", 1.3); cuencas(c, CARA);
    } },
    pelo: { de: "cabeza", z: 0.05, caja: [-42, -86, 46, -36], pinta: (c) => { const d = "M-36 -34C-42 -56 -32 -80 2 -84C32 -86 46 -64 41 -38C38 -46 37 -52 35 -57C20 -58 4 -62 -8 -70C-14 -62 -24 -58 -30 -54C-32 -48 -34 -40 -36 -34Z"; plano(c, d, "#e3b548"); sombra(c, d, "lapiz", T.ocre, 0.75, undefined, 40); raya(c, "M-8 -70C4 -62 20 -60 35 -60M-10 -70C-16 -64 -24 -60 -30 -58", "#f7dd8e", 1.8); } },
    nariz: { de: "cabeza", en: [13, -32], z: 0.046, caja: [-6, -10, 8, 7], m: 0, k: 7, pinta: (c) => { const d = "M-2 -8C-4 -2 -5.4 2 -3 4.6C0 6.4 5.4 5 6 1.4C6 -2 2 -5 0 -8.6Z"; plano(c, d, "#eeb39c"); sombra(c, d, "puntos", T.rojo, 0.35); } },
    gorra: { de: "cabeza", en: [3, -68], z: 0.066, caja: [-50, -34, 54, 16], pinta: (c) => {
      const d = "M-40 0C-54 -10 -46 -26 -26 -30C-8 -33 20 -33 36 -28C52 -23 56 -9 42 0Z"; plano(c, d, UN); sombra(c, d, "lapiz", US, 0.9, "M-60 6L-60 -12C-36 -6 30 -6 60 -12L60 6Z"); plano(c, "M-39 -2C-18 -7 20 -7 41 -2L40 9C18 3 -18 3 -38 9Z", US); plano(c, "M-28 7C-8 1 22 1 42 6C50 13 42 16 32 13C12 7 -6 8 -20 12C-30 14 -34 12 -28 7Z", "#33151c"); raya(c, "M-20 9C-2 4 20 4 38 9", "#a2606a", 1.6); disco(c, 2, -6, 6.4, T.mostaza); plano(c, "M2 -11L4 -7L8 -6L5 -3L6 1L2 -1L-2 1L-1 -3L-4 -6L0 -7Z", "#f7e3a2"); raya(c, "M-36 -22C-20 -28 10 -29 30 -25", "#a5a878", 2);
    } },
    bi: { de: "torso", en: [-28, -58], z: 0.05, caja: [-12, -14, 12, 42], pinta: (c) => manga(c, 29, 10, 8.2, UN, US), rem: [[0, -2]] },
    biA: { de: "bi", en: [0, 31], z: 0.066, caja: [-13, -11, 15, 48], pinta: (c) => { mano(c, 0, 26, T.piel, { guante: T.nieve }); manga(c, 24, 8, 7.2, UN, US); caja(c, -8, 17, 16, 2.2, T.mostaza); }, rem: [[0, 0]] },
  },
  cara: { en: "cabeza", ...CARA, parpado: "#e7b49b", reposo: 0.2, boca: [10, -16, 1.02], ceja: { y: -56, w: 8, h: 2.4, color: "#a9781f", z: 0.045 }, z: 0.03 },
  poses: {
    reposo: { bi: -6, biA: 8, bd: 30, bdA: 62 }, ofrece: { bi: -6, biA: 8, bd: 62, bdA: 30 }, saluda: { bi: -6, biA: 8, bd: 62, bdA: 118, cabeza: 2 }, explica: { bi: -14, biA: 84, bd: 30, bdA: 62 }, atras: { bi: 14, biA: -34, bd: 18, bdA: -30 }, encoge: { bi: -32, biA: 80, bd: 34, bdA: 64, cabeza: -4 }, senala: { bi: 64, biA: 20, bd: 30, bdA: 62 }, cae: { bi: -4, biA: 4, bd: 6, bdA: 8, cabeza: -6 },
  },
};
