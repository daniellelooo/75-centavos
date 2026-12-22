// Acuerdos entre las piezas de la maqueta: el decorado, las figuras, la terminal, el mapa y las
// escenas de cada misión. El director (director.ts) las une; ninguna pieza conoce a las demás.
import type * as THREE from "three";
import type { Line, Mission } from "../../game/types";
import type { Figure } from "../actors/figure";
import type { World } from "../set/basement";
import type { snd } from "../audio/sound";

export type V3 = [number, number, number];
export type P2 = [number, number];
export type Who = "sam" | "ruth" | "kessler" | "margarita" | "gus" | "rochy";

/** Un plano de cámara. */
export interface Shot {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  /** Punto enfocado (por defecto, donde mira). */
  focus?: THREE.Vector3;
  /** Cuánto desenfoca el resto: 0 nada, 1 miniatura. */
  aperture?: number;
}

/** Un objeto del cuarto con el que se puede hacer algo. Los ids son los de src/game/stage.ts. */
export interface Spot {
  id: string;
  label: string;
  /** Dónde se para Sam y hacia dónde mira. */
  stand: P2;
  look: V3;
  /** Caja para pulsar con el ratón. */
  box: { p: V3; s: V3 };
  /** Plano corto para cuando ahí pasa algo (posición, mirada, apertura del ángulo). */
  close: { pos: V3; look: V3; fov: number };
}

/** Sitio marcado en el suelo para una figura. */
export interface Mark { p: P2; heading: number; gesture?: Figure["gesture"]; sitting?: boolean }

/** Lo que recibe una escena de misión para actuar. Todo lo que se añada con `add` se retira solo al terminar. */
export interface Ctx {
  mission: Mission;
  /** Lo que imprimió el programa del jugador en el primer caso de prueba. */
  logs: string[];
  world: World;
  figs: Record<Who, Figure>;
  scene: THREE.Scene;
  snd: typeof snd;
  /** Movimiento reducido: saltar animaciones largas. */
  calm: boolean;
  wait(ms: number): Promise<void>;
  /** Llama a fn(k) con k de 0 a 1 durante esos segundos, con arranque y frenada suaves. */
  tween(secs: number, fn: (k: number) => void): Promise<void>;
  /** Se llama en cada fotograma hasta que termina la escena (o hasta que se llame a lo que devuelve). */
  tick(fn: (dt: number, t: number) => void): () => void;
  add<T extends THREE.Object3D>(o: T): T;
  /** Pasa a un plano; la promesa se cumple al llegar. */
  cut(shot: Shot | (() => Shot), secs: number): Promise<void>;
  /** Plano corto de un objeto del cuarto. */
  closeUp(spotId: string, secs?: number): Promise<void>;
  /** Una figura camina hasta un sitio esquivando muebles. */
  walk(who: Who, to: P2, speed?: number): Promise<void>;
  /** Una figura se gira hacia un punto. */
  face(who: Who, x: number, z: number): void;
  /** Globo corto sobre una figura (o sobre un punto del cuarto), sin parar el juego. */
  bark(at: Who | V3, text: string, ms?: number): Promise<void>;
  /** Diálogo normal, con tarjeta y avance del jugador. */
  talk(lines: Line[]): Promise<void>;
  /** Papel de la impresora: líneas que salen con ruido de matriz. */
  print(lines: string[]): Promise<void>;
}
/** Lo que pasa en la maqueta cuando el código de una misión funciona. De 4 a 9 segundos. */
export type Vignette = (c: Ctx) => Promise<void>;
export type { Line, Mission };
