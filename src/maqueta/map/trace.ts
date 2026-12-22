// El rastreo de la llamada al final de cada acto.
import type * as THREE from "three";
import type { Line, Shot } from "../game/contracts";
import type { snd } from "../audio/sound";

export interface TraceResult { hops: number; total: number; left: number; errors: number; cut: boolean }
/** Lo que el director le presta al mapa. */
export interface MapCtx {
  /** Pone en pantalla otra escena (null: vuelve el sótano). */
  view(scene: THREE.Scene | null, update?: (dt: number, t: number) => void): void;
  cut(shot: Shot | (() => Shot), secs: number): Promise<void>;
  screen(v: THREE.Vector3): [number, number];
  shake(k: number): void;
  talk(lines: Line[]): Promise<void>;
  curtain(on: boolean, text?: string, secs?: number): Promise<void>;
  wait(ms: number): Promise<void>;
  snd: typeof snd;
  calm: boolean;
  auto: boolean;
}
/** Juega el rastreo del acto. Se entra y se sale con la cortina echada. */
export async function runTrace(_act: number, _penaltyMs: number, _c: MapCtx): Promise<TraceResult> {
  return { hops: 0, total: 0, left: 0, errors: 0, cut: false };
}
