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
  // ------------------------------------------------------------------ Acto 2 · La trampa
  m6: {
    effect: { print: "sospechosas: 3", barks: [["ruth", "Tres nombres, una sola costumbre."]] },
    pickup: {
      at: "vax",
      label: "Ver quién más entró anoche",
      lines: [
        { who: "narrador", text: "La VAX guarda la lista de sesiones de anoche. A las 3:10, tres cuentas por la misma línea." },
        { who: "sam", text: "hunter... y otras dos que nadie usa desde hace años: quasar y nadir." },
      ],
      doc: { title: "Sesiones de anoche · línea tty14", body: "03:10  hunter\n03:10  quasar\n03:11  nadir" },
    },
  },
  m7: {
    effect: { print: "madrugada: 3,2,4,5,1", barks: [["sam", "Todas antes de las seis."], ["ruth", "Su día empieza cuando el nuestro acaba."]] },
    pickup: {
      at: "printer",
      label: "Recoger el listado de horas",
      lines: [{ who: "sam", text: "Todas las conexiones de anoche. Becarios, gente de día... y alguien más." }],
      doc: { title: "Conexiones de anoche · hora de entrada", body: "3  14  2  23  4  5  11  1\n(cargadas en la variable horas)" },
    },
  },
  m8: {
    effect: { alarm: true, print: "hunter: true · ruth: false", barks: [["kessler", "Pita. Y a mí no me despierta."], ["ruth", "Conectado a mi terminal."]] },
  },
  m9: {
    effect: { print: "duracion: 49 min", barks: [["ruth", "No llega a la hora."], ["sam", "Hay que darle algo que leer."]] },
    pickup: {
      at: "tapes",
      label: "Revisar la cinta de anoche",
      lines: [
        { who: "narrador", text: "La cinta de respaldo de anoche. Una sola visita de quasar, de principio a fin." },
        { who: "sam", text: "Entró a las 2:51 y se fue a las 3:40. Restar 40 menos 51 da negativo. Mejor que cuente la máquina." },
      ],
      search: {
        goal: "Averigua a qué hora entró y salió el intruso anoche.",
        ask: [{ who: "ruth", text: "Lo de anoche ya no está en pantalla. ¿Dónde lo copia la VAX cada noche, Sam?" }],
        misses: {
          printer: [{ who: "sam", text: "El listado de horas de entrada. No dice a qué hora se fue." }],
          vax: [{ who: "sam", text: "En pantalla solo está lo de ahora. Lo de anoche ya se copió a otra parte." }],
          calendar: [{ who: "sam", text: "Septiembre. Ruth tachó cada noche que entró. Casi todas." }],
          "ruth-terminal": [{ who: "ruth", text: "Mi terminal factura, no vigila. Busca el respaldo." }],
        },
      },
      doc: { title: "Cinta de respaldo · anoche", body: "02:51  entra quasar\n03:40  sale  quasar" },
    },
  },
  m10: {
    ruthAtNight: true,
    effect: { print: "SDINET-misiles.txt ...", barks: [["ruth", "Que lea. Que lea mucho."]] },
  },
  // ------------------------------------------------------------------ Acto 3 · El rastro
  m11: {
    effect: { print: "conexion.cuenta: hunter", barks: [["kessler", "Una ficha por conexión. Así se trabaja."]] },
    pickup: {
      at: "printer",
      label: "Recoger la conexión del martes",
      lines: [{ who: "sam", text: "La conexión del martes, en papel. hunter, a las 3, cuarenta y siete minutos." }],
      doc: { title: "Conexión del martes", body: "cuenta:  hunter\nhora:    3\nminutos: 47" },
    },
  },
  m12: {
    effect: { print: "veces: 3", barks: [["ruth", "Tres de siete. Puntual como un reloj."]] },
    pickup: {
      at: "filing",
      label: "Sacar el expediente del archivador",
      lines: [{ who: "sam", text: "\"REGISTROS — SEMANA 49\". Ruth tiene una letra impecable." }],
      doc: { title: "Registros · semana 49", body: "7 fichas: cuenta, hora, comando, minutos\n(cargadas en la variable registros)" },
    },
  },
  m13: { effect: { print: "deHunter: 3 registros", barks: [["ruth", "Una línea. Así me gusta."]] } },
  m14: {
    effect: { print: "nuclear · SDI · NORAD", barks: [["kessler", "Esto ya no es cosa de centavos."]] },
  },
  m15: {
    ruthAtNight: true,
    effect: { alarm: true, print: "total: 97 minutos", barks: [["ruth", "Más de hora y media. Lo tienen."]] },
  },
  // ------------------------------------------------------------------ Acto 4 · El comprador
  m16: {
    effect: { print: "total: 49 min", barks: [["ruth", "Ahora sí suma."]] },
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "Una voz con acento alemán: «Policía de Hannover. Las facturas telefónicas salen ahora por télex.»" },
        { who: "sam", text: "Danke. Creo." },
      ],
      doc: { title: "Télex de Hannover · factura telefónica", body: "Llamadas (minutos): 12, 30, 7\nDestino de las largas: Berlín Este" },
    },
  },
  m17: { effect: { print: "canal A: 3 · canal B: 2", barks: [["kessler", "Cada canal con su cuenta. Eso le gustará."]] } },
  m18: { effect: { print: "filtro(\"pago\"): listo", barks: [["ruth", "Una fábrica de filtros. Me encanta."]] } },
  m19: {
    effect: { print: "pagos: 2", barks: [["sam", "Dos pagos. Alguien está comprando."]] },
    pickup: {
      at: "printer",
      label: "Recoger los mensajes interceptados",
      lines: [{ who: "sam", text: "Cinco mensajes. Casi todos parecen nada. Casi." }],
      doc: { title: "Mensajes interceptados", body: "hola, sigues ahi?\nsegundo pago recibido\nnecesito mas planos\nel pago llega el viernes\nbuen viaje" },
    },
  },
  m20: { ruthAtNight: true, effect: { alarm: true, print: "BOVEDA BLOQUEADA", barks: [["sam", "Tres intentos. Y nada."], ["ruth", "La bóveda aguanta."]] } },
  // ------------------------------------------------------------------ Acto 5 · La conexión
  m21: { effect: { print: "lbl.ciudad: Berkeley", barks: [["kessler", "Un mapa que entiende todo el mundo."]] } },
  m22: {
    effect: { print: "Datex-P (Bremen)", barks: [["ruth", "Ya no salen símbolos raros."]] },
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "La línea cruje: «Bremen al habla. ¿En qué formato quieren los nodos?»" },
        { who: "sam", text: "Nombre y ciudad entre paréntesis. Ahora mismo se lo preparo." },
      ],
      doc: { title: "Télex para Bremen", body: "Formato: NOMBRE (CIUDAD)\nEjemplo: LBL (Berkeley)" },
    },
  },
  m23: {
    effect: { print: "saltos: 6 · último: Berkeley", barks: [["sam", "Seis saltos para llegar a mi sótano."]] },
    pickup: {
      at: "cork",
      label: "Copiar la ruta del corcho",
      lines: [
        { who: "narrador", text: "Entre las pistas del corcho, un hilo rojo une seis chinchetas, de Hannover a Berkeley." },
        { who: "sam", text: "La ruta entera. Hannover, Bremen, el satélite, la costa este, Oakland y nosotros." },
      ],
      search: {
        goal: "Reúne la ruta completa de la llamada.",
        ask: [{ who: "ruth", text: "Cada salto lo fuimos clavando en algún sitio, Sam. Míralo todo junto." }],
        misses: {
          printer: [{ who: "sam", text: "Conexiones locales. Aquí no aparece Europa." }],
          tapes: [{ who: "sam", text: "Las cintas ven la última línea, no el camino entero." }],
          vax: [{ who: "sam", text: "La VAX solo sabe quién llama, no por dónde." }],
          window: [{ who: "sam", text: "Llueve sobre Berkeley. La ruta no está ahí fuera." }],
        },
      },
      doc: { title: "Ruta de la llamada", body: "Hannover > Bremen > satélite\n> costa este > Oakland > Berkeley" },
    },
  },
  m24: { effect: { print: "E. Vogel alias HUNTER", barks: [["kessler", "Ficha lista. Que la firme el juez."]] } },
  m25: {
    ruthAtNight: true,
    effect: { alarm: true, print: "señuelos servidos: 3", barks: [["ruth", "Sigue leyendo. Sigue..."]] },
  },
  // ------------------------------------------------------------------ Acto 6 · Tiempo real
  m26: { effect: { print: "conectando ... listo", barks: [["ruth", "El de abajo no espera al de arriba."]] } },
  m27: {
    effect: { print: "Bremen: true", barks: [["sam", "Abierta. Como temíamos."]] },
    pickup: {
      at: "phone",
      label: "Contestar el teléfono",
      lines: [
        { who: "narrador", text: "«Aquí Bremen. Alguien sigue entrando por nuestro nodo. ¿Pueden comprobarlo desde allí?»" },
        { who: "sam", text: "Le pregunto a su nodo ahora mismo." },
      ],
      doc: { title: "Llamada de Bremen", body: "«Alguien sigue entrando por nuestro nodo.»\npreguntarNodo(\"Bremen\") → promesa" },
    },
  },
  m28: {
    effect: { print: "abiertos: Tymnet, Bremen", barks: [["kessler", "Dos puertas. Que las cierren."]] },
    pickup: {
      at: "printer",
      label: "Recoger la lista de nodos",
      lines: [{ who: "sam", text: "La lista que pidió el FBI: todos los nodos de la ruta, uno por renglón." }],
      doc: { title: "Nodos de la ruta", body: "LBL · Tymnet · CostaEste · Bremen · Hannover" },
    },
  },
  m29: { effect: { print: "Satelite: sin respuesta", barks: [["ruth", "Calla. Pero el programa sigue en pie."]] } },
  m30: {
    ruthAtNight: true,
    effect: { alarm: true, print: "PUERTAS TRASERAS: 3 · CERRANDO", barks: [["ruth", "Todas a la vez. A tiempo."]] },
  },
};

export const stageOf = (id: string | undefined): Staging => (id ? STAGE[id] ?? {} : {});
