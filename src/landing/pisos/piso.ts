import type * as THREE from "three";
/** Un piso con estilo propio: se pinta encima del edificio, con su profundidad, para que losas y pilares lo sigan tapando. */
export interface Piso {
  readonly y: number;
  readonly s: THREE.Scene;
  /** Hay que calcular sus sombras en el próximo cuadro. */
  sombra: boolean;
  /** La cámara acaba de llegar. */
  llega(): void;
  /** El ratón está encima, desde la calle. */
  saluda(si: boolean): void;
  toca(dt: number, t: number): void;
  /** caja: el trozo de pantalla que ocupa, en píxeles. pxu: píxeles por metro. */
  pinta(cam: THREE.PerspectiveCamera, caja: THREE.Vector4, pxu: number): void;
}
