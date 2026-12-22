// Mapa, ruta de la llamada y final de cada acto: los mismos datos del juego actual (NetScene.ts).
import type { Line } from "../../game/types";

export type LL = [number, number];

export const LAND: LL[][] = [
  [[-168,66],[-160,70],[-140,70],[-125,70],[-95,72],[-80,73],[-65,62],[-60,55],[-55,50],[-66,45],[-70,42],[-75,38],[-76,35],[-81,31],[-80,26],[-82,25],[-84,30],[-90,29],[-97,27],[-97,22],[-105,20],[-110,23],[-115,30],[-118,34],[-122,37],[-124,40],[-125,48],[-132,55],[-140,60],[-150,60],[-165,62]],
  [[-73,78],[-60,82],[-30,83],[-20,75],[-22,70],[-40,62],[-50,64],[-55,70],[-70,76]],
  [[-24,64],[-22,66.5],[-14,66.5],[-13,65],[-18,63.4]],
  [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[5,53],[8,54],[8,57],[5,59],[5,62],[14,68],[25,71],[32,70],[34,45],[28,41],[23,37],[20,40],[15,38],[12,44],[8,44],[3,42],[0,38],[-5,36]],
  [[-6,50],[2,51],[1,53],[-2,56],[-3,58.5],[-6,58],[-5,55],[-3,54],[-5,52]],
  [[-10,52],[-6,52],[-6,55],[-8,55.3],[-10,54]],
  [[-17,21],[-17,28],[-10,30],[-6,36],[10,37],[11,33],[20,31],[34,31],[34,15],[-17,15]],
];
export const HOLES: LL[][] = [[[-95,60],[-80,62],[-78,55],[-82,52],[-90,57]]];


export interface Hop { ll: LL; label: string; log: string; kind: number; dy?: number }
export interface Finale {
  hops: Hop[];
  /** Ampliación de Alemania Occidental: los nodos están demasiado juntos para el mapa grande. */
  inset?: { nodes: { x: number; y: number; label: string; kind: number; log: string }[] };
  dialog: Line[];
  learned: string[];
  teaser: string;
  next?: number;
  /** Final de la historia: todos los nodos se cierran en verde. */
  closing?: boolean;
  /** Epílogo tras el diálogo (líneas de narrador). */
  epilogue?: Line[];
}

const ROUTE = (t: string[]): Hop[] => [
  { ll: [-122.3, 37.9], label: "BERKELEY", log: `${t[0]}  CONEXION ENTRANTE  cuenta=hunter`, kind: 1, dy: -6 },
  { ll: [-119.5, 36.2], label: "TYMNET OAKLAND", log: `${t[1]}  la llamada entra por Tymnet`, kind: 0, dy: 10 },
  { ll: [-77.2, 38.9], label: "COSTA ESTE", log: `${t[2]}  rebota en la costa este`, kind: 0 },
  { ll: [-42, 50], label: "SATÉLITE", log: `${t[3]}  enlace transatlántico`, kind: 2 },
];

export const FINALES: Record<number, Finale> = {
  1: {
    hops: [...ROUTE(["02:51", "02:52", "02:53", "02:53"]), { ll: [9.7, 52.4], label: "???", log: "02:54  ORIGEN: FUERA DEL PAÍS", kind: 3 }],
    dialog: [
      { who: "sam", text: "No es un estudiante aburrido. La llamada cruza un océano.", mood: "sorpresa" },
      { who: "sam", text: "Setenta y cinco centavos. Alguien al otro lado del mundo está usando nuestra máquina para llegar a otra parte." },
      { who: "sam", text: "Si la cierro, desaparece. Si lo observo... quizá me lleve hasta él." },
    ],
    learned: ["let", "+ - * /", "textos y `${}`", "if / else", "for", "console.log"],
    teaser: "Acto 2, \"La trampa\": arrays, funciones y un anzuelo para que el intruso se quede en línea.",
    next: 2,
  },
  2: {
    hops: [...ROUTE(["03:12", "03:12", "03:13", "03:13"]), { ll: [9.2, 52.8], label: "ALEMANIA OCC.", log: "03:41  la línea cruza a la red alemana", kind: 0, dy: -10 }],
    inset: {
      nodes: [
        { x: 30, y: 22, label: "BREMEN", kind: 0, log: "04:20  Universidad de Bremen: otra puerta" },
        { x: 70, y: 46, label: "???", kind: 3, log: "04:22  la línea sigue... y se pierde" },
      ],
    },
    dialog: [
      { who: "ruth", text: "Setenta minutos leyendo documentos que no existen. La telefónica lo siguió hasta Alemania." },
      { who: "sam", text: "Una universidad en Bremen. Pero la universidad no es él: es otra puerta." },
      { who: "sam", text: "Detrás hay alguien más. Y ahora sabemos que le interesan los secretos militares." },
    ],
    learned: ["[ ] arrays", ".length", ".push()", "function", "return", "parámetros", "||"],
    teaser: "Acto 3, \"El rastro\": objetos, filter y map para leer sus pasos y terminar el rastreo.",
    next: 3,
  },
  3: {
    hops: [...ROUTE(["02:20", "02:21", "02:21", "02:22"]), { ll: [9.2, 52.8], label: "ALEMANIA OCC.", log: "02:58  la línea cruza a la red alemana", kind: 0, dy: -10 }],
    inset: {
      nodes: [
        { x: 30, y: 22, label: "BREMEN", kind: 0, log: "03:30  Universidad de Bremen" },
        { x: 70, y: 46, label: "HANNOVER", kind: 3, log: "03:57  ORIGEN: UN APARTAMENTO EN HANNOVER" },
      ],
    },
    dialog: [
      { who: "ruth", text: "Hannover. Un apartamento. Hay un nombre en el contrato del teléfono.", mood: "sorpresa" },
      { who: "sam", text: "Todo empezó con setenta y cinco centavos." },
      { who: "narrador", text: "Pero en la última sesión de hunter aparece algo que nadie esperaba: una lista de compradores." },
      { who: "sam", text: "No trabaja solo. Vende lo que encuentra. Y alguien paga.", mood: "serio" },
    ],
    learned: ["{ objetos }", ".propiedad", "arrays de objetos", "filter", "map", "=>", "for...of", "+="],
    teaser: "Acto 4, \"El comprador\": alcance y closures para seguir el dinero.",
    next: 4,
  },
  4: {
    hops: [...ROUTE(["02:10", "02:11", "02:11", "02:12"]), { ll: [9.2, 52.8], label: "ALEMANIA OCC.", log: "02:30  el intento viene de Alemania", kind: 0, dy: -10 }],
    inset: {
      nodes: [
        { x: 70, y: 46, label: "HANNOVER", kind: 0, log: "02:41  Hannover: intento bloqueado" },
        { x: 106, y: 26, label: "BERLÍN ESTE", kind: 3, log: "02:44  los pagos salen de Berlín Este" },
      ],
    },
    dialog: [
      { who: "sam", text: "Hannover roba, Berlín Este paga. Y nuestra VAX era la puerta de entrada.", mood: "serio" },
      { who: "ruth", text: "Esto ya no es cosa de un laboratorio, Sam." },
      { who: "sam", text: "Entonces necesitamos que todos trabajen juntos. Y que lo entiendan igual." },
    ],
    learned: ["alcance { }", "closures", "funciones que crean funciones", ".includes()", "estado privado"],
    teaser: "Acto 5, \"La conexión\": clases y this para coordinar la redada.",
    next: 5,
  },
  5: {
    hops: [...ROUTE(["21:45", "21:46", "21:46", "21:47"]), { ll: [9.2, 52.8], label: "ALEMANIA OCC.", log: "22:00  la línea sigue abierta", kind: 0, dy: -10 }],
    inset: {
      nodes: [
        { x: 30, y: 22, label: "BREMEN", kind: 0, log: "22:04  Bremen: línea estable" },
        { x: 70, y: 46, label: "HANNOVER", kind: 3, log: "22:09  CORTE EN ORIGEN: REDADA" },
      ],
    },
    dialog: [
      { who: "kessler", text: "Llamó la policía alemana. Dos detenidos en Hannover. Uno de ellos firmaba como hunter.", mood: "serio" },
      { who: "ruth", text: "Se acabó.", mood: "alegre" },
      { who: "sam", text: "No del todo. Sus puertas traseras siguen abiertas en media red.", mood: "serio" },
    ],
    learned: ["class", "constructor", "this", "métodos", "extends", "super", ".shift()"],
    teaser: "Acto 6, \"Tiempo real\": promesas, async y await para cerrar la última puerta.",
    next: 6,
  },
  6: {
    hops: [...ROUTE(["03:33", "03:33", "03:33", "03:33"]), { ll: [9.2, 52.8], label: "ALEMANIA OCC.", log: "03:33  todas las respuestas a la vez", kind: 0, dy: -10 }],
    closing: true,
    dialog: [
      { who: "ruth", text: "Todas cerradas. Ni una puerta abierta de Hannover a Berkeley.", mood: "alegre" },
      { who: "kessler", text: "Sam. El decano quiere conocerte. Y quiere saber por qué el café cuesta lo que cuesta." },
      { who: "sam", text: "Dígale que fueron setenta y cinco centavos muy bien invertidos.", mood: "alegre" },
    ],
    epilogue: [
      { who: "narrador", text: "Años después hubo un juicio en Alemania. La historia real que inspiró este juego es todavía más extraña." },
      { who: "narrador", text: "Ruth pidió vacaciones por primera vez en seis años. Byte se quedó con su silla." },
      { who: "narrador", text: "Sam volvió al telescopio. Pero ya no miraba solo las estrellas: ahora también leía los registros." },
      { who: "narrador", text: "Un año antes no sabía qué era una variable. Ahora escribía funciones, clases y promesas sin pedir permiso a nadie." },
      { who: "narrador", text: "No se volvió experto de la noche a la mañana. Pero había superado el primer nivel de un camino largo: el de desarrollador JavaScript junior." },
      { who: "narrador", text: "Todo empezó por setenta y cinco centavos. Y por alguien que no quiso olvidarlos." },
    ],
    learned: ["setTimeout", "promesas", ".then()", "async / await", "try / catch", "Promise.all"],
    teaser: "Fin de la historia principal. Inspirada en el caso real que un astrónomo de Berkeley destapó en 1986-87; personajes y nombres ficticios. Próximamente: nuevas historias con el DOM, eventos y módulos.",
  },
};
