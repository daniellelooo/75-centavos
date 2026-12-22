// Las casas de los mentores. Mismo sistema de coordenadas que el sótano: la terminal está en SCREEN,
// así la cámara y la silla sirven igual. La obra común está en casa-base.ts.
import type * as THREE from "three";
import type { MentorKey } from "../../game/mentors";
import { casaGus } from "./casa-gus";
import { casaMargarita } from "./casa-margarita";
import { casaRochy } from "./casa-rochy";
import type { Place } from "./casa-base";
export type { Place };

const CASAS: Record<MentorKey, (scene: THREE.Scene, act: number) => Place> = { margarita: casaMargarita, gus: casaGus, rochy: casaRochy };
export const buildHouse = (scene: THREE.Scene, mentor: MentorKey, act: number): Place => CASAS[mentor](scene, act);
