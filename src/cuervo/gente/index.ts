import type { Ficha } from "../papel/muneco";
import { ABNEY } from "./abney";
import { FINCH } from "./finch";
import { HALE } from "./hale";
import { IRIS } from "./iris";
import { PENROSE } from "./penrose";
import { TILLY } from "./tilly";

export const GENTE = { iris: IRIS, penrose: PENROSE, hale: HALE, tilly: TILLY, abney: ABNEY, finch: FINCH } satisfies Record<string, Ficha>;
export type Quien = keyof typeof GENTE;
/** Color de la pestaña del nombre y tono de la voz. */
export const SENAS: Record<Quien, { color: string; tinta: string; voz: number; tipo: "suave" | "grave" | "nasal" }> = {
  iris: { color: "#dca22b", tinta: "#1a2c52", voz: 232, tipo: "suave" }, penrose: { color: "#1b4a40", tinta: "#f6f9fc", voz: 138, tipo: "nasal" }, hale: { color: "#1a2c52", tinta: "#f6f9fc", voz: 88, tipo: "grave" },
  tilly: { color: "#a94c1e", tinta: "#ffffff", voz: 268, tipo: "nasal" }, abney: { color: "#4f6a93", tinta: "#ffffff", voz: 186, tipo: "suave" }, finch: { color: "#5d6140", tinta: "#ffffff", voz: 152, tipo: "suave" },
};
