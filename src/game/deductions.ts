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
  2: {
    asker: "SUPERVISOR DE TYMNET",
    intro: [
      { who: "ruth", text: "Tymnet lleva la línea hasta aquí. Si nos creen, siguen la llamada hacia atrás." },
      { who: "narrador", text: "Sam marca. Un supervisor de guardia, con la radio de fondo y ninguna gana de líos." },
    ],
    questions: [
      { q: "¿Con cuántas cuentas entra?", options: ["Una sola", "Tres, a la misma hora", "Ninguna, usa la de Ruth"], answer: 1, clue: "Tres cuentas" },
      { q: "¿A qué hora suele estar?", options: ["Entre la 1 y las 5 de la mañana", "A la hora de comer", "Solo los domingos"], answer: 0, clue: "Huso horario" },
      { q: "¿Cuánto tiempo necesitamos que siga conectado?", options: ["Diez minutos", "Más de una hora", "Da igual"], answer: 1, clue: "Una hora" },
      { q: "¿Y cómo piensan retenerlo tanto?", options: ["Pidiéndoselo por favor", "Con archivos SDINET falsos que quiere leer", "Apagando la VAX"], answer: 1, clue: "El anzuelo" },
    ],
    outro: [{ who: "narrador", text: "«Archivos falsos. Ustedes en Berkeley están locos. Me gusta. Abro la línea.»" }],
  },
  3: {
    asker: "BUNDESPOST · TELEFÓNICA ALEMANA",
    intro: [
      { who: "ruth", text: "Los alemanes solo rastrean con una razón de peso. Dásela, Sam.", mood: "serio" },
      { who: "narrador", text: "Una llamada a Bonn. Al otro lado, un funcionario que toma notas despacio." },
    ],
    questions: [
      { q: "¿Qué busca en sus computadoras?", options: ["Juegos y correo", "nuclear, SDI, NORAD", "Facturas"], answer: 1, clue: "Lo que busca" },
      { q: "¿Con qué frecuencia entra?", options: ["Una vez al año", "Tres veces por semana, de madrugada", "Cada hora"], answer: 1, clue: "Puntual" },
      { q: "¿Cuánto estuvo conectado esta noche?", options: ["97 minutos", "9 segundos", "12 minutos"], answer: 0, clue: "Rastreo" },
      { q: "¿Hay alguna autoridad interesada?", options: ["Nadie", "El gobierno ya pidió el expediente", "Solo el decano"], answer: 1, clue: "Expediente" },
    ],
    outro: [{ who: "narrador", text: "«Noventa y siete minutos. Suficiente. Seguimos la línea desde Bremen.»" }],
  },
  4: {
    asker: "POLICÍA DE HANNOVER",
    intro: [
      { who: "sam", text: "La policía de Hannover quiere pruebas antes de mover un dedo. Las tengo en el corcho." },
      { who: "narrador", text: "Un inspector contesta en un inglés cuidadoso. Tiene la factura del apartamento delante." },
    ],
    questions: [
      { q: "¿Adónde van las llamadas largas del apartamento?", options: ["A Berkeley", "Siempre al mismo número de Berlín Este", "A números al azar"], answer: 1, clue: "Berlín Este" },
      { q: "¿De qué hablan los mensajes interceptados?", options: ["De pagos y de planos", "Del tiempo", "De fútbol"], answer: 0, clue: "Pagos" },
      { q: "¿Qué intentaron anoche desde Hannover?", options: ["Saludar", "Borrar las pruebas de nuestra VAX", "Pagar la factura"], answer: 1, clue: "La bóveda" },
    ],
    outro: [{ who: "narrador", text: "«Pagos, planos y Berlín Este. Esto ya no es un estudiante. Abrimos la línea.»" }],
  },
  5: {
    asker: "FISCAL DE BREMEN",
    intro: [
      { who: "ruth", text: "La fiscal firma la orden solo si ve el caso entero. Cuéntaselo bien, Sam.", mood: "serio" },
      { who: "narrador", text: "Medianoche en Berkeley, mañana temprano en Bremen. La fiscal ya tiene la pluma en la mano." },
    ],
    questions: [
      { q: "¿Por dónde pasa la llamada?", options: ["Directa de Hannover a Berkeley", "Hannover, Bremen, el satélite, la costa este, Oakland, Berkeley", "Por Berlín Este"], answer: 1, clue: "La cadena" },
      { q: "¿Qué hace falta para que el registro sirva?", options: ["Que esté conectado cuando entren", "Que esté dormido", "Que confiese"], answer: 0, clue: "La orden" },
      { q: "¿Todos usan el mismo mapa de la red?", options: ["Cada uno el suyo", "Sí, la misma plantilla de nodo", "No hay mapa"], answer: 1, clue: "Un solo mapa" },
    ],
    outro: [{ who: "narrador", text: "«Firmado. Mantengan la línea abierta, que vamos subiendo.»" }],
  },
  6: {
    asker: "AGENTE DEL FBI",
    intro: [
      { who: "sam", text: "Un año diciendo que setenta y cinco centavos no eran asunto federal. Ahora llaman ellos.", mood: "serio" },
      { who: "narrador", text: "La línea de Washington suena metálica. El agente va directo al grano." },
    ],
    questions: [
      { q: "¿Qué quedó abierto tras la redada?", options: ["Nada", "Puertas traseras en otros nodos", "Solo la VAX"], answer: 1, clue: "Puertas" },
      { q: "¿Qué nodos siguen abiertos?", options: ["Tymnet y Bremen", "LBL y Hannover", "Todos"], answer: 0, clue: "Dos puertas" },
      { q: "¿Por qué no responde el satélite?", options: ["Está apagado", "Alguien lo está usando ahora mismo", "Llueve"], answer: 1, clue: "Silencio" },
    ],
    outro: [{ who: "narrador", text: "«Entendido. Le abrimos la línea. Ciérrelas antes de que borren nada.»" }],
  },
};
