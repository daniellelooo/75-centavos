import type * as THREE from "three";
import type { NombreAmbiente } from "../papel/carton";
import type { Toma } from "../papel/libro";
import type { Pliego } from "../papel/pliego";
/** Una luz propia: dónde está, de qué color y hasta dónde llega. */
export interface Luz { p: [number, number, number]; color?: number; fuerza?: number; radio?: number }
/** Algo de la página que se puede mirar de cerca. `y` es la altura de su etiqueta. */
export interface Cosa { o: THREE.Object3D; nombre: string; y?: number; /** Dónde clavar la etiqueta, en coordenadas de la pieza. */ x?: number }
export interface Hoja { id: string; pl: Pliego; amb: NombreAmbiente; tema: string | null; cosas: Record<string, Cosa>; /** Plano general propio. */ toma?: Toma; /** Plano de conversación propio, si lo que importa no es la gente. */ charla?: Toma; /** La lámpara de la página. */ luz?: Luz; /** Lo que cada página sabe hacer: abrir una puerta, mover un barco. */ hace: Record<string, (...a: never[]) => unknown> }
export const pideHaz = (h: Hoja, n: string, ...a: unknown[]): unknown => (h.hace[n] as ((...x: unknown[]) => unknown) | undefined)?.(...a);
/** Una animación corta que vive mientras viva la página. */
export const anima = (pl: Pliego, d: number, f: (k: number) => void): Promise<void> => new Promise((ok) => { let t = 0; const q = pl.vive((dt) => { t += dt; const k = Math.min(1, t / d); f(k * k * (3 - 2 * k)); pl.c.sucio = 2; if (k >= 1) { q(); ok(); } }); });
