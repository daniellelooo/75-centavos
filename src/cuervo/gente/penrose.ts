// El profesor Penrose: muy alto, calvo con dos mechones, chaleco de punto, pantuflas de cuadros y la tetera siempre.
import { caja, disco, plano, raya, sombra, T } from "../papel/tinta";
import { cuencas, type Ficha } from "../papel/muneco";
import type { Ctx } from "../papel/tijera";
import { mano, manga, mejilla } from "./comun";

const CARA = { x: 6, y: -47, sep: 29, rx: 5.6, ry: 6.8, pup: 3.7 }, CAM = T.escarcha;
/** Cenefa de punto: rombos, puntos y rayas, como los chalecos de las islas. */
function punto(c: Ctx, d: string): void {
  c.save(); c.clip(new Path2D(d)); for (let y = -70, i = 0; y < 14; i++) { const t = i % 3; if (t === 0) { caja(c, -40, y, 80, 9, T.nieve); for (let x = -40; x < 40; x += 9) plano(c, `M${x} ${y + 4.5}L${x + 4.5} ${y + 0.8}L${x + 9} ${y + 4.5}L${x + 4.5} ${y + 8.2}Z`, T.rojo); y += 12; } else if (t === 1) { for (let x = -40; x < 40; x += 5) caja(c, x, y, 2.6, 2.6, T.mostaza); y += 7; } else { caja(c, -40, y, 80, 2.4, T.salvia); for (let x = -38; x < 40; x += 6) caja(c, x, y + 4, 3, 3, T.nieve); y += 12; } } c.restore();
}
export function taza(c: Ctx, rota = false): void {
  raya(c, "M9 -14C20 -16 21 -3 8 -4", T.rojo, 4.4); const d = rota ? "M-11 -20L2 -20L4 -15L7 -19.4L11 -20L9.4 0L-9.4 0Z" : "M-11 -20L11 -20L9.4 0L-9.4 0Z"; plano(c, d, T.rojo); sombra(c, d, "lapiz", T.vino, 0.95, "M-14 -22L-3 -22L-2 2L-14 2Z"); if (!rota) { c.save(); disco(c, 0, -20, 11, "#e9564f", 2.8); disco(c, 0, -19.8, 8.8, T.caoba, 1.9); c.restore(); } else raya(c, "M2 -20L4 -15L7 -19.4", T.nieve, 2.2); raya(c, "M6.4 -15L5.6 -5", "#f08a80", 1.8);
}
export const PENROSE: Ficha = {
  id: "penrose", nombre: "Penrose", alto: 268,
  partes: {
    piernas: { z: -0.03, caja: [-34, -112, 40, 0], pinta: (c) => {
      for (const x of [-13, 13]) { const d = `M${x - 11} -112L${x + 11} -112L${x + 8.5} -9L${x - 8.5} -9Z`; plano(c, d, T.pizarra); sombra(c, d, "rayas", T.tinta, 0.35, undefined, 90); sombra(c, d, "lapiz", T.tinta, 0.9, `M${x - 14} -112L${x - 2} -112L${x - 2} 0L${x - 14} 0Z`); const z = `M${x - 9} -11C${x - 11} -4 ${x - 11} 0 ${x - 8} 0L${x + 20} 0C${x + 22} -7 ${x + 14} -10 ${x + 7} -11Z`; plano(c, z, T.rojo); c.save(); c.clip(new Path2D(z)); for (let i = -12; i < 24; i += 7) { caja(c, x + i, -14, 2, 16, T.pino); } caja(c, x - 14, -7, 40, 1.8, T.mostaza); c.restore(); raya(c, `M${x - 9} -1.2L${x + 20} -1.2`, T.vino, 2); }
    } },
    bd: { de: "torso", en: [27, -58], z: -0.02, caja: [-12, -14, 12, 44], pinta: (c) => manga(c, 31, 10, 8.6, CAM, T.cielo, { rayas: T.cielo, puno: T.nieve }), rem: [[0, -2]] },
    bdA: { de: "bd", en: [0, 33], z: -0.034, caja: [-13, -11, 15, 50], pinta: (c) => { manga(c, 29, 7, 5.4, T.piel, T.rubor); mano(c, 0, 29, T.piel, { cerrada: true }); }, rem: [[0, 0]] },
    tetera: { de: "bdA", en: [3, 40], z: -0.05, nivel: true, caja: [-30, -8, 50, 44], pinta: (c) => {
      raya(c, "M-17 12C-31 8 -30 32 -14 31", T.azul, 4.6); plano(c, "M16 26C28 26 28 12 40 9L45 13C36 17 36 34 18 34Z", T.nieve); const d = "M-20 24C-20 10 -10 5 2 5C14 5 23 11 23 24C23 36 14 42 2 42C-11 42 -20 36 -20 24Z"; plano(c, d, T.nieve); sombra(c, d, "lapiz", T.cielo, 0.8, "M-24 0L-8 0C-14 20 -12 34 0 46L-24 46Z"); c.save(); c.clip(new Path2D(d)); for (let x = -18; x < 24; x += 10) { disco(c, x, 25, 3.2, T.azul); disco(c, x + 5, 20, 1.5, T.azul); disco(c, x + 5, 30, 1.5, T.azul); } c.restore();
      raya(c, "M-15 8C-6 4 10 4 18 8", T.azul, 2.6); plano(c, "M-9 6C-8 0 12 0 13 6Z", T.azul); disco(c, 2, -2, 3.8, T.azul); raya(c, "M2 -2C2 -8 2 -8 2 -6", T.azul, 2);
    } },
    torso: { en: [0, -106], z: 0, caja: [-38, -78, 40, 14], pinta: (c) => {
      const s = "M-18 -73C-31 -71 -37 -62 -36 -48L-31 8C-10 14 12 14 33 8L37 -48C38 -62 33 -71 20 -73Z"; plano(c, s, CAM); const d = "M-22 -72C-31 -70 -33 -62 -32 -50L-29 10C-10 15 12 15 31 10L34 -50C35 -62 33 -70 24 -72L15 -73L2 -46L-11 -73Z"; plano(c, d, T.pino); punto(c, d); sombra(c, d, "lapiz", T.noche, 0.75, "M-44 -80L-16 -80C-22 -40 -20 0 -18 20L-44 20Z"); caja(c, -30, 6, 62, 2.4, T.pino); raya(c, "M-11 -73L2 -46L15 -73", T.noche, 2.6); raya(c, "M2 -45L2 12", T.noche, 1.5); for (const y of [-34, -18, -2]) disco(c, 6, y, 2.2, T.nieve);
      plano(c, "M1 -64L-13 -72L-13 -57Z", T.rojo); plano(c, "M3 -64L17 -72L17 -57Z", T.rojo); disco(c, 2, -64.4, 3.6, T.vino);
    } },
    cabeza: { de: "torso", en: [2, -70], z: -0.014, caja: [-68, -92, 66, 4], pinta: (c) => {
      const I = "M-28 -34C-38 -27 -52 -30 -56 -39C-65 -41 -67 -51 -60 -56C-62 -65 -54 -71 -46 -67C-40 -72 -32 -70 -28 -64Z", D = "M34 -34C43 -28 55 -31 58 -40C66 -42 68 -51 61 -56C63 -64 55 -70 48 -67C43 -71 36 -70 33 -64Z"; plano(c, I, T.nieve); plano(c, D, T.nieve); sombra(c, I, "lapiz", T.cielo, 0.7, "M-70 -46L-20 -40L-20 -20L-70 -20Z"); sombra(c, D, "lapiz", T.cielo, 0.7, "M30 -40L70 -46L70 -20L30 -20Z");
      raya(c, "M-34 -40C-42 -34 -50 -38 -50 -44M-36 -54C-44 -50 -52 -54 -51 -60M40 -40C46 -34 53 -38 53 -44M42 -54C48 -50 55 -54 54 -60", T.gris, 1.8); disco(c, 2, -46, 34, T.piel, 41);
    } },
    cara: { de: "cabeza", z: 0.03, caja: [-44, -94, 46, 2], pinta: (c) => {
      disco(c, -36, -39, 7, T.piel, 9.6, -0.12); disco(c, -36.5, -39, 3.6, T.rubor, 5.6, -0.12); const d = "M-35 -46C-37 -74 -20 -92 3 -92C27 -92 42 -74 40 -46C39 -17 24 0 4 0C-17 0 -34 -17 -35 -46Z"; plano(c, d, T.piel); sombra(c, d, "lapiz", T.rubor, 0.46, "M-44 -94L-20 -94C-32 -50 -20 -12 6 4L-44 4Z"); mejilla(c, -17, -28, 9); mejilla(c, 30, -28, 8); raya(c, "M-10 -75C-2 -77 10 -77 18 -74M-6 -69C2 -70.6 8 -70.6 14 -69", "#dda48c", 1.5); raya(c, "M14 -88C20 -86 26 -82 29 -77", "#fdeee4", 3); raya(c, "M-5 -9C0 -6.4 8 -6.4 13 -9", "#dda48c", 1.4); cuencas(c, CARA);
    } },
    nariz: { de: "cabeza", en: [12, -36], z: 0.046, caja: [-10, -11, 12, 11], m: 0, k: 7, pinta: (c) => { const d = "M-4 -8C-7 -1 -9 3 -6.4 7C-3 10.6 6 10.6 9 6.4C11.4 2.4 8 -3 4 -8C1 -10.4 -2.6 -10.6 -4 -8Z"; plano(c, d, "#eea890"); sombra(c, d, "puntos", T.rojo, 0.7, "M-12 0L14 0L14 14L-12 14Z"); disco(c, 2.4, 1.4, 1.7, "#fbe3d6"); } },
    gafas: { de: "cabeza", en: [6, -47], z: 0.062, caja: [-34, -16, 34, 16], m: 0.5, k: 6, pinta: (c) => { raya(c, "M-27 -2L-34 -5M-3 -3C-1 -6 1 -6 3 -3", T.tinta, 2.6); for (const s of [-1, 1]) { c.strokeStyle = T.tinta; c.lineWidth = 3; c.beginPath(); c.arc(s * 14.6, 0, 12.2, 0, 7); c.stroke(); } } },
    bi: { de: "torso", en: [-29, -57], z: 0.05, caja: [-12, -14, 12, 44], pinta: (c) => manga(c, 31, 10.4, 8.8, CAM, T.cielo, { rayas: T.cielo, puno: T.nieve }), rem: [[0, -2]] },
    biA: { de: "bi", en: [0, 33], z: 0.066, caja: [-13, -11, 15, 50], pinta: (c) => { manga(c, 29, 7, 5.4, T.piel, T.rubor); mano(c, 0, 29, T.piel); }, rem: [[0, 0]] },
    taza: { de: "biA", en: [2, 50], z: 0.09, nivel: true, oculta: true, caja: [-13, -24, 22, 2], m: 1, k: 6, pinta: (c) => taza(c) },
    rota: { de: "biA", en: [2, 50], z: 0.09, nivel: true, oculta: true, caja: [-13, -24, 22, 2], m: 1, k: 6, pinta: (c) => taza(c, true) },
  },
  cara: { en: "cabeza", ...CARA, parpado: "#e7b49b", reposo: 0.22, boca: [9, -17, 0.96], ceja: { y: -66, w: 11, h: 5, color: T.nieve, z: 0.056, pobladas: true }, z: 0.03 },
  poses: {
    reposo: { bi: -7, biA: 12, bd: 26, bdA: 66 }, explica: { bi: -16, biA: 92, bd: 26, bdA: 66 }, senala: { bi: 62, biA: 22, bd: 26, bdA: 66, cabeza: -2 }, piensa: { bi: 20, biA: 106, bd: 22, bdA: 60, cabeza: 5 }, sirve: { bd: 56, bdA: 44, bi: 24, biA: 76, cabeza: -6 }, alza: { bi: -8, biA: 14, bd: 88, bdA: 52, cabeza: 3 }, encoge: { bi: -34, biA: 84, bd: 32, bdA: 72, cabeza: -6 }, bebe: { bi: 26, biA: 92, bd: 26, bdA: 66 },
  },
};
