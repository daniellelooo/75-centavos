// «El cebo»: ocho títulos de documentos que no existen y tinta para tres. Lo que abrió anoche dice qué va a morder.
import type { Line } from "../../game/types";

export interface Carpeta {
  titulo: string;
  /** Cuántos minutos se va a quedar leyéndola. */
  min: number;
  dicen: Line[];
  /** Lo que nota en diciembre quien se la compró. */
  falla: string;
  /** Por qué se cansa antes de leer, si no es buen cebo. */
  pega?: string;
  /** Lo que se cuenta de ella cuando él ya la tiene en casa. */
  subraya?: string;
  color: string;
}
const ruth = (text: string, mood?: Line["mood"]): Line => ({ who: "ruth", text, mood }), sam = (text: string, mood?: Line["mood"]): Line => ({ who: "sam", text, mood });

/** En el orden en que están sobre la mesa, de izquierda a derecha y de arriba abajo. El último hueco es de Byte. */
export const CARPETAS: Carpeta[] = [
  { titulo: "Menú del comedor", min: 1, color: "#d9b878", dicen: [ruth("Ni yo leo el menú.", "serio")], falla: "En la página nueve hay lentejas.", pega: "Con el menú del comedor se aburre enseguida.", subraya: " Hasta el menú del comedor." },
  { titulo: "Satélite KESTREL-4", min: 22, color: "#d2aa66", dicen: [ruth("¿Y los otros tres?"), sam("Que los busque.", "alegre")], falla: "En la página nueve hay un satélite que no existe." },
  { titulo: "Nóminas de otoño", min: 1, color: "#dcc08a", dicen: [ruth("La de agosto le duró un minuto.", "serio")], falla: "En la página nueve está el sueldo del conserje.", pega: "Con las nóminas se aburre enseguida.", subraya: " Hasta las nóminas." },
  { titulo: "Interceptores en órbita baja", min: 22, color: "#d6b070", dicen: [sam("Suena carísimo.", "alegre"), ruth("Esa es la idea.", "alegre")], falla: "En la página nueve hay un interceptor que no existe." },
  { titulo: "ALTO SECRETO. No leer", min: 3, color: "#cf9f5c", dicen: [ruth("Solo te falta ponerle un lazo.", "serio"), sam("Yo la abriría.", "alegre")], falla: "En la página nueve dice «no leer». Nada más.", pega: "Desde lo de «No leer» anda desconfiado.", subraya: " Menos lo de «No leer». Eso ni lo abrió." },
  { titulo: "Radar de largo alcance", min: 22, color: "#dbb97c", dicen: [ruth("Trece minutos estuvo con el otro.", "alegre")], falla: "En la página nueve hay un radar en mitad de un lago." },
  { titulo: "Catálogo de galaxias", min: 1, color: "#d4ae6c", dicen: [sam("Ese es mío. Es de verdad."), ruth("Por eso no lo va a abrir.")], falla: "En la página nueve hay una galaxia. Una de verdad.", pega: "Con tus galaxias se aburre enseguida.", subraya: " Menos las galaxias de Sam, que sí existen." },
  { titulo: "Presupuesto de misiles", min: 22, color: "#d8b574", dicen: [ruth("Nadie inventa un presupuesto. Se lo va a creer.", "alegre")], falla: "En la página nueve hay una suma que no da." },
];
export const BYTE = CARPETAS.length, TINTA = 3, PIDE = 60;

/** Lo que abrió anoche y cuántos minutos se quedó. */
export const ANOCHE: [string, number][] = [["menu-comedor", 0], ["misil-pershing", 11], ["nominas-agosto", 1], ["orbita-satelites", 14], ["catalogo-estelar", 0], ["radar-norte", 13], ["turno-limpieza", 0]];

export const INTRO: Line[] = [
  ruth("Esto es lo que abrió anoche, y los minutos que se quedó."),
  sam("Y estos son los títulos que se me han ocurrido.", "alegre"),
  ruth("Queda tinta para tres sellos. Que muerda."),
];
const LETRA: Record<number, string> = { 3: "Tres", 5: "Cinco", 24: "Veinticuatro", 26: "Veintiséis", 45: "Cuarenta y cinco", 47: "Cuarenta y siete", 66: "Sesenta y seis" };
export const carpeta = (titulo?: string) => CARPETAS.find((c) => c.titulo === titulo);
export const buena = (c: Carpeta) => c.min >= 20;
export const minutos = (titulos: string[]) => titulos.reduce((s, t) => s + (carpeta(t)?.min ?? 0), 0);
/** Cómo se lo toman cuando ya hay tres selladas. */
export function cierre(titulos: string[]): Line[] {
  const n = minutos(titulos), q = `${LETRA[n] ?? n} minutos.`;
  return [
    ...(n >= PIDE ? [ruth(`${q} La telefónica pide una hora.`, "alegre"), sam("Ni mi tesis la leyeron tanto rato.", "risa")]
      : n > 40 ? [ruth(`${q} La telefónica pide una hora.`), sam("Pues que corra la telefónica.")]
      : n > 20 ? [ruth(`${q} Se va a ir enseguida.`, "serio"), sam("Habrá que correr.", "preocupado")]
      : [ruth(`${q} Ni se quita el abrigo.`, "serio"), sam("Habrá que correr mucho.", "preocupado")]),
    ruth("Ahora hacen falta cien más. Con un bucle, no a mano."),
  ];
}
/** La primera que no muerde, para contarlo cuando importe. */
export const floja = (titulos?: string[]) => titulos?.map((t) => carpeta(t)).find((c) => c && !buena(c)) ?? null;
