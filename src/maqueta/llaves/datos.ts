// Las tres noches de «Las llaves»: qué pide el intruso, qué dice la nota (código de lo que se aprende en ese acto)
// y qué se comenta después, según cómo haya ido.
import type { Line } from "../../game/types";
import type { Registro } from "./cinta";

export interface Resultado { /** Textos de lo que se llevó entero. */ fugas: string[]; salvos: number; /** De 0 a 3. */ sospecha: number; /** Colgó, harto del ruido. */ corte: boolean; saltada?: boolean }
type Dato = Record<string, string | number>;
export interface Ronda {
  /** Lo que teclea para pedirlo, con sus dedazos: «<» borra una letra. */
  pide: string;
  nota: { titulo: string; codigo: string[] };
  /** La regla de la nota, para saber cuáles son. */
  regla: (d: Dato) => boolean;
  datos: Dato[];
  texto: (d: Dato) => [antes: string, secreto: string];
  /** Metros de cinta por segundo. */
  vel: number;
  intro: Line[];
  /** Cómo se queja cuando le llega sucio algo que no tocaba: a la primera, a la segunda y al colgar. */
  quejas: [string, string, string];
  /** Lo que teclea al llevarse algo bueno. */
  gusto: string[];
  fin: (r: Resultado) => Line[];
}
const sis = (text: string): Line => ({ who: "sistema", text }), ruth = (text: string, mood?: Line["mood"]): Line => ({ who: "ruth", text, mood }), sam = (text: string, mood?: Line["mood"]): Line => ({ who: "sam", text, mood });

export const RONDAS: Record<number, Ronda> = {
  2: {
    pide: "tyoe<<pe claves.txt",
    nota: { titulo: "Ensucia la clave si esto da true:", codigo: ['cuenta === "ruth" ||', 'cuenta === "kessler"'] },
    regla: (d) => d.cuenta === "ruth" || d.cuenta === "kessler",
    datos: [["invitado", "invitado"], ["ruth", "sin-azucar"], ["biblioteca", "silencio"], ["kessler", "presupuesto"], ["visitas", "1234"], ["impresora", "atasco"], ["ruth", "byte-el-gato"], ["telescopio", "saturno"], ["kessler", "pipa-nueva"], ["almacen", "tornillo"]].map(([cuenta, clave]) => ({ cuenta, clave })),
    texto: (d) => [`${d.cuenta}: `, `${d.clave}`], vel: 0.44,
    intro: [
      sis("03:20 — quasar pide claves.txt"),
      ruth("Ese archivo no es falso. Ya cambié casi todas las claves. Faltan la mía y la de Kessler."),
      sam("Si lo echo, sabrá que lo miramos. Pero de una mala línea no sospecha nadie. Préstame tus llaves.", "alegre"),
      ruth("Sacúdelas encima del conector. Lo de la nota, que no se entienda. Lo demás, que le llegue limpio."),
    ],
    quejas: ["mala linea", "otra vez ruido", "asi no se puede"], gusto: ["esta sirve", "gracias"],
    fin: (r) => r.corte ? [sis("03:26 — quasar cuelga"), ruth("Demasiado ruido. Se cansó."), sam("Volverá. Todavía le quedan misiles por leer."), sis("03:31 — quasar entra otra vez")]
      : r.fugas.length ? [r.fugas.some((f) => f.startsWith("ruth")) ? ruth(r.fugas.some((f) => f.includes("byte")) ? "Se llevó la mía entera. Y era buena: el nombre del gato." : "Se llevó la mía entera. Voy a tener que pensar otra.", "preocupado") : ruth("Se llevó la de Kessler. Se lo dices tú.", "preocupado"), sam(r.fugas.length > 2 ? "Cambiamos todas esta noche. Hasta la de la impresora." : "La cambiamos antes de que la pruebe.")]
      : [ruth("Está maldiciendo a la telefónica.", "risa"), sam("Como todo el mundo.", "alegre")],
  },
  3: {
    pide: "type nodos.tct<<xt",
    nota: { titulo: "Ensucia lo que devuelva:", codigo: ["nodos.filter(", "  (n) => n.nivel >= 3)"] },
    regla: (d) => +d.nivel >= 3,
    datos: ([["TALLER", 1], ["RADAR-2", 4], ["MUELLE", 2], ["SILO-9", 3], ["COCINA", 2], ["ARCHIVO", 1], ["BASE-7", 5], ["HANGAR", 3], ["RADIO", 2], ["TORRE-1", 4], ["JARDIN", 1]] as [string, number][]).map(([nodo, nivel]) => ({ nodo, nivel })),
    texto: (d) => ["", `${d.nodo} nivel: ${d.nivel}`], vel: 0.5,
    intro: [
      sis("01:48 — hunter pide nodos.txt"),
      ruth("La lista de máquinas de toda la red. De nivel tres para arriba son militares."),
      sam("Si las lee, salta hasta allí y perdemos la noche.", "serio"),
      ruth("Ten. Ya las traía en la mano."),
    ],
    quejas: ["ruido", "repite", "cuelgo y vuelvo"], gusto: ["bonito nombre", "apuntado"],
    fin: (r) => r.corte ? [sis("02:06 — hunter cuelga"), ruth("Colgó."), sam("Es la tercera vez que entra esta noche. Entrará una más.")]
      : r.fugas.length ? [ruth(`Se llevó ${r.fugas[0].split(" ")[0]} entero.`, "preocupado"), sam("Los llamo ahora mismo. Que cambien la cerradura antes del desayuno.", "serio")]
      : [ruth("Le está echando la culpa al satélite.", "risa"), sam("Pobre satélite. Carga con todo.", "alegre")],
  },
  5: {
    pide: "type radares.txt",
    nota: { titulo: "Ensucia el aviso si esto da true:", codigo: ["peligroso() {", '  return this.de === "nadir";', "}"] },
    regla: (d) => d.de === "nadir",
    datos: ([["radar", "NORTE 14"], ["nadir", "cuelga"], ["radar", "DELTA 09"], ["nadir", "coches abajo"], ["radar", "FARO 22"], ["radar", "MURO 31"], ["nadir", "por el patio"], ["radar", "ISLA 05"], ["nadir", "ya suben"], ["nadir", "sal de ahi"]] as [string, string][]).map(([de, texto]) => ({ de, texto })),
    texto: (d) => [`${d.de}: `, `${d.texto}`], vel: 0.54,
    intro: [
      ruth("Ya está leyendo los radares. Pero alguien más le escribe."),
      sam("nadir. Está en la calle, y ve los coches de policía.", "serio"),
      ruth("Si le llega un aviso, cuelga. Y la policía abrirá un cuarto vacío."),
      sam("Las llaves. Por última vez.", "serio"),
    ],
    quejas: ["no te leo", "que pasa hoy", "eres tu, verdad?"], gusto: ["ya lo se", "lo se"],
    fin: (r) => r.corte ? [ruth("Sabe que somos nosotros.", "sorpresa"), sam("Y no cuelga.", "serio")]
      : r.fugas.length ? [ruth("Ese le llegó entero. Sabe que están abajo.", "sorpresa"), sam("Y no cuelga.", "serio"), ruth("¿Por qué no cuelga?", "preocupado")]
      : [ruth("Le gritan que se vaya y solo le llega ruido.", "preocupado"), sam("Ya lo sé.", "serio")],
  },
};

/** La cinta de una noche: cada dato con su texto y, si la regla lo pide, el tramo que hay que ensuciar. */
export const registros = (r: Ronda): Registro[] => r.datos.map((d) => { const [a, b] = r.texto(d); return { texto: a + b, tramo: r.regla(d) ? [a.length, a.length + b.length] : null }; });
