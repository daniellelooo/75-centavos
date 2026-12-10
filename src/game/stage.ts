// Puesta en escena de cada misión: lo que pasa en el laboratorio además del
// diálogo y la terminal. No cambia la historia; le da cuerpo.
import type { Line } from "./types";

export interface Pickup {
  /** Dónde está: la impresora, el archivador, el teléfono o cualquier otro objeto del cuarto (su id). */
  at: string;
  /** Texto del objetivo y de la tecla E. */
  label: string;
  /** Lo que se dice al recogerlo (una llamada, un comentario...). */
  lines: Line[];
  /** Hay que encontrarlo: sin flecha ni etiqueta que lo delate. */
  search?: {
    /** Objetivo que se muestra mientras se busca. */
    goal: string;
    /** Lo que dice Ruth si le preguntas mientras buscas. */
    ask: Line[];
    /** Lo que se encuentra al mirar en sitios equivocados (por id del objeto). */
    misses: Record<string, Line[]>;
  };
  /** El papel que queda sobre la mesa de la terminal, con los datos para el código. */
  doc?: { title: string; body: string };
}

/** Lo que pasa en el laboratorio cuando el código funciona: la impresora saca el resultado
 *  y alguien comenta. */
export interface Effect {
  /** Lo que imprime la impresora (una línea corta). */
  print?: string;
  /** Salta la alarma de la terminal (el programa avisa). */
  alarm?: boolean;
  /** Comentarios en globo, en orden: personaje o "sam". */
  barks?: [string, string][];
}

export interface Staging {
  pickup?: Pickup;
  effect?: Effect;
  /** Ruth acompaña a Sam esa noche junto a su escritorio. */
  ruthAtNight?: boolean;
}

export const STAGE: Record<string, Staging> = {
  m4: { effect: { alarm: true, print: "02:00 ALERTA / 14:00 normal", barks: [["ruth", "Ya avisa sola. Que suene, entonces."]] } },
  m1: {
    effect: { print: "facturado: 2387.5", barks: [["ruth", "Anotado. Ahora la máquina lo recuerda."]] },
    pickup: {
      at: "calendar",
      label: "Tomar la factura del calendario",
      lines: [
        { who: "narrador", text: "Detrás del calendario, sujeta con una pinza, la factura de agosto." },
        { who: "sam", text: "Total facturado: 2387.50. Lo llevo a la terminal." },
      ],
      search: {
        goal: "Busca la factura de agosto en el sótano.",
        ask: [{ who: "ruth", text: "Yo la dejo siempre donde se ve el día de cierre. Así no se me olvida.", mood: "alegre" }],
        misses: {
          printer: [{ who: "sam", text: "Solo conexiones del día. La factura no sale por la impresora." }],
          "ruth-terminal": [{ who: "ruth", text: "En mi mesa no. Piensa: ¿dónde se mira qué día cierra el mes?" }],
          tapes: [{ who: "sam", text: "Cintas de respaldo. Ninguna factura." }],
          chalk: [{ who: "sam", text: "Cometas y órbitas. Mis números, no los de contabilidad." }],
          poster: [{ who: "sam", text: "Detrás del póster solo hay humedad." }],
        },
      },
      doc: { title: "Factura de agosto de 1986", body: "Tiempo de computadora facturado\nTOTAL ......... $2387.50" },
    },
  },
  m2: {
    effect: { print: "diferencia: 0.75", barks: [["ruth", "¿Setenta y cinco centavos?"], ["sam", "Nueve segundos sin pagar."]] },
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "«Contabilidad. Los usuarios pagaron 2386.75 este mes. Como siempre, cuadra.»" },
        { who: "sam", text: "Ya veremos si cuadra." },
      ],
      doc: { title: "Nota de la llamada", body: "Contabilidad: pagado $2386.75\nFactura:      $2387.50" },
    },
  },
  m3: {
    effect: { print: "Cuenta sin dueño: hunter", barks: [["ruth", "Esto se lo llevo a Kessler."]] },
    pickup: {
      at: "tapes",
      label: "Revisar la cinta de anoche",
      lines: [
        { who: "narrador", text: "La cinta de respaldo del 2 de agosto. Sam la monta y busca los nueve segundos." },
        { who: "sam", text: "Aquí. Nueve segundos cobrados a una cuenta que se llama... hunter." },
      ],
      search: {
        goal: "Averigua a qué cuenta se cobraron los nueve segundos.",
        ask: [{ who: "ruth", text: "La pantalla solo enseña lo de hoy. Pero la VAX copia todo, cada noche, en algún sitio." }],
        misses: {
          printer: [{ who: "sam", text: "Conexiones de hoy. Lo de anoche ya no está en el papel." }],
          vax: [{ who: "sam", text: "En pantalla solo está lo de ahora. Lo de ayer lo copia en otro sitio cada noche." }],
          "ruth-terminal": [{ who: "ruth", text: "Mi terminal solo factura. Quién usó qué, eso lo guarda la VAX en respaldo." }],
          calendar: [{ who: "sam", text: "El día de cierre. La factura ya la tengo." }],
        },
      },
      doc: { title: "Cinta de respaldo · 2 de agosto", body: "02:51  cuenta=hunter  CPU 9 s\n       sin dueño en el registro" },
    },
  },
  m5: {
    effect: { print: "noches: 12", barks: [["sam", "Doce noches. Siempre de madrugada."]] },
    pickup: {
      at: "printer",
      label: "Recoger el registro de la impresora",
      lines: [{ who: "sam", text: "Treinta días de conexiones en papel continuo. Lo paso a la terminal." }],
      doc: { title: "Registro de agosto", body: "Un renglón por día, del 1 al 30.\nhuboConexion(dia) responde true o false." },
    },
  },
  m7: {
    pickup: {
      at: "printer",
      label: "Recoger el listado de horas",
      lines: [{ who: "sam", text: "Todas las conexiones de anoche. Becarios, gente de día... y alguien más." }],
    },
  },
  m10: { ruthAtNight: true },
  m12: {
    pickup: {
      at: "filing",
      label: "Sacar el expediente del archivador",
      lines: [{ who: "sam", text: "\"REGISTROS — SEMANA 49\". Ruth tiene una letra impecable." }],
    },
  },
  m15: { ruthAtNight: true },
  m16: {
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "Una voz con acento alemán: «Policía de Hannover. Las facturas telefónicas salen ahora por télex.»" },
        { who: "sam", text: "Danke. Creo." },
      ],
    },
  },
  m19: {
    pickup: {
      at: "printer",
      label: "Recoger los mensajes interceptados",
      lines: [{ who: "sam", text: "Cinco mensajes. Casi todos parecen nada. Casi." }],
    },
  },
  m22: {
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "La línea cruje: «Bremen al habla. ¿En qué formato quieren los nodos?»" },
        { who: "sam", text: "Nombre y ciudad entre paréntesis. Ahora mismo se lo preparo." },
      ],
    },
  },
  m25: { ruthAtNight: true },
  m27: {
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "«Aquí Bremen. Alguien sigue entrando por nuestro nodo. ¿Pueden comprobarlo desde allí?»" },
        { who: "sam", text: "Le pregunto a su nodo ahora mismo." },
      ],
    },
  },
  m30: { ruthAtNight: true },
};

export const stageOf = (id: string | undefined): Staging => (id ? STAGE[id] ?? {} : {});
