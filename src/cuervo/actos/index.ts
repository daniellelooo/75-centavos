import type { Paso } from "../juego";
import { DOS } from "./dos";
import { TRES } from "./tres";
import { UNO } from "./uno";
export const PASOS: Paso[] = [...UNO, ...DOS, ...TRES];
