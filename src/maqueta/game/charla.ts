// Frases sueltas de Ruth, de Kessler y de la ventana: las mismas del juego actual (LabScene.ts).
import type { Line, Mission } from "../../game/types";

import { ecos, recuerdos } from "./respuestas";

export function chatter(who: "ruth" | "kessler", m: Mission | undefined, r?: Record<string, number>): Line {
  const act = m?.act ?? 7;
  const pick = (opts: string[]) => opts[Math.floor(Math.random() * opts.length)];
  if (who === "ruth" && m && m.giver !== "ruth")
    return { who, text: m.giver === "kessler" ? "Kessler te estaba buscando. Pon cara de informe." : "La terminal es la de la izquierda. La que zumba." };
  const RUTH: Record<number, string[]> = {
    1: ["La terminal es la de la izquierda. La que zumba.", "Si la VAX pita tres veces, no toques nada y llámame."],
    2: ["Si tu función falla, no es personal. Casi nunca.", "Le puse nombre a la alarma: Pitufa."],
    3: ["Llevo tres días sin ver la luz del sol. Byte tampoco.", "El hombre del gobierno se bebió mi café. Dos veces."],
    4: ["¿Has visto la nieve? Yo tampoco: estoy aquí abajo contigo.", "Berlín Este. Nunca pensé que diría eso en un sótano de California."],
    5: ["Aprendí tres palabras en alemán: danke, bitte y Datenleitung.", "Si la redada sale bien, me voy de vacaciones. Si sale mal, también."],
    6: ["Todo lo que llega tarde llega igual. Menos el café: ese llega frío.", "Cuando esto acabe, quiero un trabajo aburrido. Muy aburrido."],
    7: ["Duerme algo, Sam. Te lo has ganado."],
  };
  const KESSLER: Record<number, string[]> = {
    1: ["Sam, ¿verdad? El astrónomo. Que la factura cuadre y no tendremos que hablar mucho.", "Una semana, Sam. Y un informe que yo entienda."],
    2: ["El decano pregunta por qué la factura de café se ha triplicado.", "Haz lo que tengas que hacer. Pero que no salga en el periódico."],
    3: ["Antes me molestaban 75 centavos. Ahora me llama gente que no dice su apellido.", "Sam. Buen trabajo. No se lo digas a nadie."],
    4: ["El gobierno quiere informes semanales. Yo quiero dormir semanalmente.", "Si alguien pregunta, aquí solo hacemos astronomía."],
    5: ["Coordinar cuatro países por télex. Esto es peor que el comité de presupuestos.", "Mañana, a esta hora, o somos héroes o somos noticia."],
    6: ["Me han pedido una charla sobre seguridad informática. A mí.", "Gracias, Sam. Lo digo una vez y no lo repito."],
    7: ["La puerta de mi despacho está abierta. Literalmente: se rompió el pestillo."],
  };
  const mios = recuerdos(who, m, r), pool = (who === "ruth" ? RUTH : KESSLER)[Math.min(act, 7)];
  return ecos("pasillo", [{ who, text: pick(mios.length && Math.random() < 0.5 ? mios : pool) }], act > 1 && act < 7 ? r : undefined)[0];
}

/** Lo que ve Sam por la ventana según el mes del acto. */
export function windowLine(act: number, night: boolean): string {
  const lines: Record<number, [string, string]> = {
    1: ["El campus en agosto. Hace dos semanas yo miraba galaxias. Hoy miro facturas.", "Las luces de Berkeley. En algún lugar, alguien está despierto con la misma pantalla que yo."],
    2: ["Septiembre. Los estudiantes vuelven y no saben que su universidad es la puerta de un espía.", "Medianoche. La bahía está en calma. Nuestro intruso, no."],
    3: ["Diciembre. Alguien colgó luces en la residencia de enfrente. Aquí, Ruth colgó las suyas.", "Luces de Navidad en las colinas. En Alemania ya es por la mañana."],
    4: ["Está nevando en Berkeley. Los becarios salieron a hacer fotos. Nadie se lo cree.", "La nieve no hace ruido. La VAX, sí."],
    5: ["Llueve desde hace tres días. Kessler dice que es buena señal. No sabe de qué.", "Lluvia y relámpagos. En Hannover está amaneciendo."],
    6: ["Junio. El campus huele a hierba cortada y a final de curso.", "Una noche de verano con la ventana abierta. Casi parece una noche normal."],
  };
  const pair = lines[act] ?? lines[1];
  return night ? pair[1] : pair[0];
}
