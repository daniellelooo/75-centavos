// La escena que remata cada misión. Sin escena propia, el director usa la genérica (impresora y comentarios).
import type { Vignette } from "../contracts";
import { A } from "./act1-3";
import { B } from "./act4-6";

export const VIGNETTES: Record<string, Vignette> = { ...A, ...B };
