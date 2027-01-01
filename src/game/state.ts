// Progreso de la partida. Vive en localStorage; si no está disponible
// (modo privado), el juego funciona igual sin guardar.

import { avanza } from "../shared/conteo";

export interface SaveData {
  version: 1;
  /** Cuántas misiones del acto se han superado. */
  done: number;
  /** El jugador ya escuchó el encargo de la misión actual. */
  briefed: boolean;
  /** Ya recogió lo que la misión pide antes de la terminal (papel, expediente, llamada). */
  picked: boolean;
  /** Borradores de código por misión. */
  drafts: Record<string, string>;
  /** Pistas usadas por misión (para el resumen final). */
  hintsUsed: Record<string, number>;
  /** Veces que se pulsó EJECUTAR por misión. */
  attempts: Record<string, number>;
  /** Repasos acertados en el cuaderno: cuántos y cuándo fue el último. */
  review: Record<string, { ok: number; last: number }>;
  introSeen: boolean;
  /** Último acto cuya presentación ya se vio. */
  actIntro: number;
  actComplete: boolean;
  /** Sesiones con Margarita: ejercicios aprobados por sesión. Sin clave, aún no la mandaron;
   *  igual a los ejercicios, terminada; uno más, ya se contó en el laboratorio. */
  training: Record<string, number>;
  /** Milisegundos jugados en total (todas las sesiones). */
  playMs: number;
  /** Grupos de conceptos ya descubiertos (tarjetas del cuaderno). Sin campo: partida vieja. */
  concepts?: string[];
  /** Mejor rastreo de cada acto: saltos ganados, de cuántos, segundos que sobraron y errores. */
  trace?: Record<number, { hops: number; total: number; left: number; errors: number }>;
  /** Último acto cuyo cierre (deducción, rastreo y conversación) ya se vio. Sin campo: partida vieja. */
  cierres?: number;
  /** Escenas sueltas que ya pasaron: al recargar a mitad no se repiten. */
  vistas?: string[];
  /** Lo que el jugador eligió o hizo y luego se nota en lo que dicen los demás. */
  decisiones?: {
    /** Títulos de los documentos falsos que dejó a la vista. */
    cebo?: string[];
    /** Última línea de radares.txt. */
    frase?: string;
    /** Respuestas de Sam, por momento. */
    respuestas?: Record<string, number>;
    /** Cómo fue cada noche de las llaves, por acto. */
    llaves?: Record<number, { fugas: string[]; salvos: number; sospecha: number; corte: boolean; saltada?: boolean }>;
  };
}

const KEY = "75centavos.save.v1";

export function freshSave(): SaveData {
  return { version: 1, done: 0, briefed: false, picked: false, drafts: {}, hintsUsed: {}, attempts: {}, review: {}, introSeen: false, actIntro: 0, actComplete: false, training: {}, playMs: 0 };
}

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as SaveData;
    if (data.version !== 1) return null;
    const merged = { ...freshSave(), ...data };
    // partidas guardadas antes de que existieran varios actos
    if (merged.introSeen && !merged.actIntro) merged.actIntro = 1;
    return merged;
  } catch {
    return null;
  }
}

const listeners: Array<(data: SaveData) => void> = [];
/** Avisa cada vez que se guarda (la nube sube la partida un poco después). */
export function onSaveWritten(fn: (data: SaveData) => void): void {
  listeners.push(fn);
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* sin guardado disponible */
  }
  avanza("75-centavos", data.done, data.done >= 30 && (data.cierres ?? 6) >= 6);
  for (const fn of listeners) fn(data);
}

export function clearSave(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada */
  }
}

/** Estado vivo compartido entre escenas y UI. */
export const save: SaveData = loadSave() ?? freshSave();

export function resetSave(): void {
  delete save.trace; delete save.decisiones; delete save.cierres; delete save.vistas;
  Object.assign(save, freshSave(), { concepts: [] });
  writeSave(save);
}
