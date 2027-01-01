// Lo que contesta Sam: seis veces en toda la historia, y ninguna es la mala. Cambian cómo le hablan Ruth y Kessler
// después, no lo que pasa. Se guardan en la partida por su nombre y el número de la opción.
import type { Line, Mission } from "../../game/types";

const sam = (text: string, mood?: Line["mood"]): Line => ({ who: "sam", text, mood }), ruth = (text: string, mood?: Line["mood"]): Line => ({ who: "ruth", text, mood }), kessler = (text: string, mood?: Line["mood"]): Line => ({ who: "kessler", text, mood });
interface Opcion { dice: Line; replica: Line[] }
export interface Pregunta { id: string; /** Después de cuántas líneas se pregunta y cuántas de las siguientes sustituye. */ tras: number; quita: number; antes?: Line[]; opciones: Opcion[] }

export const PREGUNTAS: Record<string, Pregunta> = {
  "m3.debrief": { id: "mote", tras: 1, quita: 1, opciones: [
    { dice: sam("Si la cierro, se va. Si la vigilo, quizá vuelva."), replica: [kessler("Hablas como un pescador.", "serio")] },
    { dice: sam("Son setenta y cinco centavos. Quiero saber de quién.", "serio"), replica: [kessler("Hablas como un contador.", "serio")] },
    { dice: sam("Dame unos días. Si me equivoco, los pago yo.", "alegre"), replica: [kessler("Hablas como un jugador.", "serio")] },
  ] },
  "m6.debrief": { id: "apuesta", tras: 1, quita: 1, opciones: [
    { dice: sam("Un café a que son tres.", "alegre"), replica: [ruth("Hecho. El mío, con canela.", "alegre")] },
    { dice: sam("Yo también digo que es uno."), replica: [ruth("Así no se puede apostar.")] },
    { dice: sam("No apuesto con quien guarda los recibos."), replica: [ruth("Los guardo todos.", "alegre")] },
  ] },
  "m13.debrief": { id: "navidad", tras: 0, quita: 0, antes: [ruth("Es casi Navidad, Sam. ¿No te espera nadie?")], opciones: [
    { dice: sam("Mi madre cree que sigo mirando galaxias."), replica: [ruth("Llámala. Yo vigilo la línea.")] },
    { dice: sam("Voy en enero. Siempre digo enero."), replica: [ruth("Yo también digo enero.")] },
    { dice: sam("Aquí también hay luces que parpadean.", "alegre"), replica: [ruth("Eso es lo más triste que he oído hoy.", "alegre")] },
  ] },
  "m20.debrief": { id: "pena", tras: 2, quita: 0, antes: [ruth("¿Te da pena?")], opciones: [
    { dice: sam("Un poco."), replica: [ruth("A mí también. No se lo digas a Kessler.")] },
    { dice: sam("Ninguna. Vende lo que roba.", "serio"), replica: [ruth("Ya. Pero llevas diez minutos mirando el cursor.")] },
    { dice: sam("Me da curiosidad."), replica: [ruth("Eso dicen todos los gatos.", "alegre")] },
  ] },
  "m25.briefing": { id: "frase", tras: 3, quita: 0, antes: [ruth("¿Y la última línea? Va a ser lo último que lea.")], opciones: [
    { dice: sam("Sé que estás ahí.", "serio"), replica: [ruth("Da escalofríos. Déjala.")] },
    { dice: sam("Vete a casa."), replica: [ruth("Nadie le ha dicho eso en mucho tiempo.")] },
    { dice: sam("Me debes 75 centavos.", "alegre"), replica: [ruth("Kessler la va a enmarcar.", "alegre")] },
  ] },
  "m28.debrief": { id: "puesto", tras: 99, quita: 0, antes: [kessler("Cuando esto acabe hay un puesto fijo aquí abajo. Con ventana.")], opciones: [
    { dice: sam("Echo de menos las galaxias."), replica: [kessler("Las galaxias no pagan horas extra.", "serio")] },
    { dice: sam("¿Ruth se queda?"), replica: [kessler("Ruth no se ha ido nunca.", "serio")] },
    { dice: sam("¿El café va incluido?", "alegre"), replica: [kessler("No abuses.", "serio")] },
  ] },
};
type Dichas = Record<string, number> | undefined;
const MOTES = ["pescador", "contador", "jugador"];
/** Cómo lo llama Kessler desde que lo oyó hablar en agosto. */
export const mote = (r: Dichas) => (r?.mote === undefined ? null : MOTES[r.mote] ?? null);
const mayus = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Líneas que solo salen si antes se contestó algo: dónde van (0, al principio) y cuáles, por opción. */
const ECOS: Record<string, { de: string; en: number; l: Line[][] }[]> = {
  "m16.briefing": [{ de: "navidad", en: 0, l: [[ruth("¿Qué te dijo tu madre?"), sam("Que me abrigue. Vivo en California.", "alegre")], [ruth("Ya es enero, Sam."), sam("Ya.")], [ruth("He dejado puestas las luces de Navidad. Por ti.", "alegre")]] }],
  "m26.briefing": [{ de: "apuesta", en: 0, l: [[ruth("Al final eran dos: ni uno ni tres. El café, a medias.", "alegre")], [ruth("Al final eran dos. Menos mal que no apostamos.", "alegre")], [ruth("Al final eran dos. Guardé el recibo de lo que no apostaste.", "alegre")]] }],
  "final5.dialogo": [
    { de: "mote", en: 0, l: [[kessler("Pescador. Picó.")], [kessler("Contador. Ya sabes a quién pasarle la factura.")], [kessler("Jugador. Ganaste.")]] },
    { de: "pena", en: 2, l: [[ruth("¿Te sigue dando pena?"), sam("Más que antes.", "serio")], [ruth("Tiene veintitrés años, Sam."), sam("No lo sabía.", "serio")], [ruth("¿Y la curiosidad?"), sam("Se me pasó cuando le vi la cara.", "serio")]] },
  ],
  "final6.dialogo": [{ de: "mote", en: 2, l: [0, 1, 2].map(() => [ruth("Te ha llamado Sam.", "alegre")]) }],
};
/** El epílogo de Sam, según lo que le contestó a Kessler. */
const DESTINO = ["", "Sam aceptó el puesto. Ruth volvió de las vacaciones dos días antes, y nadie le preguntó por qué.", "Sam aceptó el puesto. El café va incluido. Lo hizo poner por escrito."];

/** Las mismas líneas con lo que se nota de lo ya contestado. */
export function ecos(clave: string, lines: Line[], r: Dichas): Line[] {
  let out = lines; const m = mote(r);
  // el mote, hasta el último día: entonces lo llama por su nombre
  if (m && !clave.startsWith("final6") && !/^m[1-3]\./.test(clave)) out = out.map((l) => (l.who === "kessler" ? { ...l, text: l.text.replace(/^Sam\b/, mayus(m)).replace(/\bSam\b/, m) } : l));
  if (clave === "final6.epilogo" && r?.puesto) out = out.map((l) => (l.text.startsWith("Sam volvió al telescopio") ? { ...l, text: DESTINO[r.puesto] ?? l.text } : l));
  let corre = 0; for (const e of ECOS[clave] ?? []) { const i = r?.[e.de]; if (i === undefined || !e.l[i]) continue; out = [...out.slice(0, e.en + corre), ...e.l[i], ...out.slice(e.en + corre)]; corre += e.l[i].length; }
  return out;
}
/** Frases sueltas de pasillo que recuerdan lo que se contestó. */
export function recuerdos(who: "ruth" | "kessler", m: Mission | undefined, r: Dichas): string[] {
  const act = m?.act ?? 7, out: string[] = [], k = mote(r); if (!r) return out;
  if (who === "kessler" && k && act > 1) out.push(...[["¿Cómo va la pesca?", "Paciencia, pescador. Eso me lo dijiste tú a mí."], ["¿Ya cuadra, contador?", "Contador, el decano quiere los números. Los de verdad."], ["¿Vamos ganando, jugador?", "Jugador, te quedan los días contados. Es una forma de hablar."]][r.mote]);
  if (who === "ruth" && r.apuesta !== undefined && act > 1 && act < 6) out.push(["Sigo esperando mi café con canela.", "Uno, Sam. Es uno. Ya lo verás. Ah, no, que no apostamos.", "Guardé el recibo del martes. Por si acaso."][r.apuesta]);
  if (who === "ruth" && r.pena !== undefined && act === 5) out.push(["Yo también pienso en él. Luego se me pasa.", "Hoy el cursor lo miras menos. Bien.", "¿Y qué te dice la curiosidad hoy?"][r.pena]);
  if (who === "kessler" && r.puesto !== undefined && act > 5) out.push(["He mirado el presupuesto de galaxias. Es peor que el nuestro.", "Ruth preguntó si te quedas. No te lo he dicho yo.", "El café sigue sin ir incluido."][r.puesto]);
  return out;
}
