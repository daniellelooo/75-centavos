// Lo que se ve en la maqueta al resolver cada misión de los actos 4 a 6.
import type { Vignette } from "../contracts";
import { ACTO4 } from "./b-acto4";
import { ACTO5 } from "./b-acto5";
import { ACTO6 } from "./b-acto6";

export const B: Record<string, Vignette> = { ...ACTO4, ...ACTO5, ...ACTO6 };
