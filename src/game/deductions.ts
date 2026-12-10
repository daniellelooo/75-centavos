// Deducción antes del rastreo: Sam llama a la telefónica y tiene que convencer a la operadora
// con lo que dicen sus pistas. Cada respuesta equivocada hace perder tiempo de línea.
import type { Line } from "./types";

export interface DeduceQuestion {
  q: string;
  options: string[];
  answer: number;
  /** Título de la pista del corcho que lo demuestra. */
  clue: string;
}

export interface Deduction {
  /** Quién pregunta, como se lee en la cabecera. */
  asker: string;
  intro: Line[];
  questions: DeduceQuestion[];
  outro: Line[];
}

/** Segundos de línea que cuesta cada respuesta equivocada. */
export const DEDUCE_PENALTY_MS = 10000;

export const DEDUCTIONS: Record<number, Deduction> = {
  1: {
    asker: "OPERADORA DE LA TELEFÓNICA",
    intro: [
      { who: "sam", text: "Si lo llamo a la telefónica pueden seguir la llamada. Pero no rastrean a nadie sin motivos.", mood: "serio" },
      { who: "narrador", text: "Sam marca. Al otro lado, una operadora con sueño y muy poca paciencia." },
    ],
    questions: [
      { q: "¿Qué cuenta está usando esa persona?", options: ["hunter", "quasar", "sventek"], answer: 0, clue: "La cuenta" },
      { q: "¿A qué hora suele conectarse?", options: ["Siempre antes de las 6 de la mañana", "A mediodía", "Los fines de semana"], answer: 0, clue: "Horario" },
      { q: "¿Cuántas veces entró en agosto?", options: ["9", "12", "30"], answer: 1, clue: "Doce noches" },
      { q: "¿Y cómo se dio cuenta usted?", options: ["Se colgó la computadora", "Faltaban 75 centavos en la factura", "Lo vio su jefe"], answer: 1, clue: "El descuadre" },
    ],
    outro: [{ who: "narrador", text: "«Setenta y cinco centavos. Está bien, astrónomo. Abro la línea. Usted dígame lo que le pidan las centrales.»" }],
  },
};
