// El cuervo de la tapa y de las páginas: una silueta con un ojo blanco. Está posado, con las patas en y = 0.
import type { Ctx } from "../papel/tijera";
import { disco, plano, raya, sombra, T } from "../papel/tinta";
export function pintaCuervo(c: Ctx, k = "#141c33"): void {
  raya(c, "M-2 -14L-4 0M9 -14L9 0M-9 0L2 0M4 0L15 0", "#39435c", 2.6); const d = "M-58 2C-44 -10 -36 -26 -24 -40C-14 -54 0 -60 12 -62C12 -78 26 -88 40 -84C48 -82 52 -76 52 -70L74 -62L51 -59C50 -40 40 -20 20 -12C2 -6 -16 -14 -28 -12C-38 -10 -48 -2 -58 2Z"; plano(c, d, k); sombra(c, d, "lapiz", "#3d4f7a", 0.75, "M-30 -44C-10 -52 14 -44 20 -28C8 -16 -20 -18 -44 -6Z"); raya(c, "M-22 -36C-6 -46 10 -40 14 -28M-30 -24C-14 -32 4 -28 10 -20", "#3d4f7a", 2); disco(c, 38, -70, 4, T.nieve); disco(c, 39, -70, 1.9, "#0b1020");
}
