// El reparto entero, por nombre.
import type { Ctx } from "../ink";
import type { Pose } from "./face";
import { azafata, brandt, directivo, ruiz } from "./extras";
import { fenton } from "./fenton";
import { grady } from "./grady";
import { halston } from "./halston";
import { hombre } from "./hombre";
import { ibarra } from "./ibarra";
import { nora } from "./nora";
import { pat } from "./pat";

export const PEOPLE = { nora, pat, fenton, halston, ibarra, grady, hombre, azafata, brandt, ruiz, directivo } as const;
export type Who = keyof typeof PEOPLE;
export const drawPerson = (c: Ctx, who: Who, o: Pose) => PEOPLE[who](c, o);
