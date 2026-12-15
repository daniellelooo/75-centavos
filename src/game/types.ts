// Tipos comunes de las misiones. Cada misión enseña una palabra del lenguaje
// justo cuando la historia la necesita. Los nombres son ficticios.

import type { RunOutput } from "./sandbox";

import type { CharName } from "../config";

export type Speaker = CharName | "narrador" | "sistema";

export type Mood = "normal" | "sorpresa" | "serio" | "alegre" | "preocupado" | "risa";

export interface Line {
  who: Speaker;
  text: string;
  /** Expresión del retrato (por defecto, normal). */
  mood?: Mood;
  /** Si la línea es un giro de la historia: titular del momento que se muestra antes. */
  giro?: string;
}

export interface TestCase {
  label: string;
  globals: () => Record<string, unknown>;
}

export interface CheckResult {
  pass: boolean;
  feedback: string;
}

/** Lo que la terminal necesita para enseñar, ejecutar y corregir un ejercicio. */
export interface Exercise {
  id: string;
  /** Acto al que pertenece (1, 2, 3...). */
  act: number;
  title: string;
  concept: string;
  /** Expresión que se evalúa tras el código del jugador (para probar funciones o leer la página). */
  probe?: string;
  /** Se ejecuta en modo asíncrono (await, setTimeout, promesas). */
  async?: boolean;
  /** Qué se ejecuta: JavaScript (por defecto), JavaScript sobre una página (dom) o consultas SQL. */
  sandbox?: "js" | "dom" | "sql";
  /** Solo SQL: la consulta de referencia; su resultado es el que se espera. */
  sql?: { solution: string; ordered: boolean; verify?: string };
  lesson: { title: string; body: string; example: string };
  /** Tipo de reto: escribir desde cero (por defecto), arreglar un programa roto o predecir antes de ejecutar. */
  kind?: "fix" | "predict" | "spot";
  /** Solo "predict": pregunta que se contesta antes de la primera ejecución. */
  predict?: { q: string; options: string[]; answer: number; right: string; wrong: string; globals: Record<string, unknown> };
  /** Solo "spot": un registro en el que hay que señalar la línea que no encaja, antes de programar. */
  spot?: { q: string; lines: string[]; answer: number; right: string; wrong: string };
  task: string;
  starter: string;
  borrowed: string[];
  cases: TestCase[];
  capture: string[];
  check: (outs: RunOutput[], cases: TestCase[]) => CheckResult;
  hints: string[];
}

export interface Mission extends Exercise {
  phase: "dia" | "noche";
  /** Quién da el encargo: un personaje o la propia terminal (de noche). */
  giver: "ruth" | "kessler" | "terminal";
  /** Hora que marca el reloj del juego durante la misión. */
  clock: string;
  briefing: Line[];
  debrief: Line[];
  clue: { title: string; text: string };
}
