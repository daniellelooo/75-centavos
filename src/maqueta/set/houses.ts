// Las casas de los mentores. Mismo sistema de coordenadas que el sótano: la terminal está en SCREEN,
// así la cámara y la silla sirven igual. Debe dar lo que el director usa en cualquier decorado.
import type * as THREE from "three";
import type { MentorKey } from "../../game/mentors";
import { buildWorld, type World } from "./basement";

export type Place = Pick<World, "spots" | "solid" | "marks" | "act" | "chair" | "cat" | "state" | "dustMat" | "update" | "dispose">;
export function buildHouse(scene: THREE.Scene, _mentor: MentorKey, act: number): Place { const w = buildWorld(scene, act); w.marks.mentor = { p: [-0.6, -0.6], heading: 0.2 }; return w; }
