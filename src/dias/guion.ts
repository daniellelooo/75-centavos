// La dirección de cada día: cuándo es, qué luz hay, qué página está puesta, quién se asoma y dónde, y qué gestos hace.
import type { Gesto, Quien } from "./gente/reparto";
import type { Hora } from "./mundo/escena";
import type { Line } from "../game/types";
import type { Acertijo } from "./ui/tablero";

export interface Dia {
  faltan: number; cuando: string; hora: Hora; reloj: [number, number]; color: string; url: string;
  /** Sitio de cada quien en el tabique. */
  pos: Partial<Record<Quien, number>>;
  /** Gestos: "b0" es la primera frase del encargo; "d0", la primera del cierre. */
  g?: Record<string, Gesto>;
  parte?: string;
  /** Lo que queda apuntado en la libreta al terminar. */
  pista?: string;
  tema?: string;
}
const U = "http://www.nebula.com/";
export const DIAS: Dia[] = [
  { faltan: 10, cuando: "Viernes 5 de mayo", hora: "manana", reloj: [9, 10], color: "#17a99e", url: `${U}portada.html`, pos: { kraus: 0.4, wes: -0.5 }, g: { b0: "brazos", b1: "senala", b2: "celebra", b3: "papel", d0: "senala", d1: "piensa", d2: "encoge" }, parte: "Primera parte: Papel quieto", pista: "Alguien cambió mi título por «Faltan 10». Yo no fui." },
  { faltan: 9, cuando: "Sábado 6 de mayo", hora: "tarde", reloj: [15, 40], color: "#6a3fb0", url: `${U}portada.html`, pos: { wes: -0.42, kraus: 0.5 }, g: { b0: "encoge", b1: "senala", d0: "piensa", d1: "brazos", d2: "silencio" }, pista: "«No somos diez. Moka». Estaba escrito del color del fondo. Y el edificio no tiene sótano." },
  { faltan: 8, cuando: "Domingo 7 de mayo", hora: "manana", reloj: [11, 25], color: "#e2483f", url: `${U}portada.html`, pos: { dot: 0.36, wes: -0.62 }, g: { b0: "taza", b1: "senala", d0: "taza", d1: "silencio", d2: "piensa" }, pista: "El logo salía de una máquina de Coloso. Para ponerlo así hay que estar dentro de la oficina." },
  { faltan: 8, cuando: "Domingo, once de la noche", hora: "noche", reloj: [23, 5], color: "#2a1f6b", url: `${U}portada.html`, pos: { wes: -0.44, dot: 0.44 }, g: { b0: "silencio", b1: "encoge", b2: "taza", d0: "senala", d1: "piensa", d3: "taza" }, tema: "noche", pista: "Doce imágenes invisibles avisan cuándo se abre la página. Las letras dicen SALA DE JUNTAS. El HTML va en MAYÚSCULAS y sin comillas." },
  { faltan: 7, cuando: "Lunes 8 de mayo", hora: "tarde", reloj: [16, 20], color: "#e59a12", url: `${U}carpeta.html`, pos: { wes: -0.5, dot: 0.42, kraus: 0.16, grant: 0.66 }, g: { b0: "celebra", b1: "taza", b2: "senala", d0: "celebra", d1: "encoge", d2: "brazos" }, parte: "Segunda parte: Alguien toca", pista: "A las 23:10 alguien tocó el botón tres veces. Grant, el de los inversores, lleva dos semanas aquí." },
  { faltan: 6, cuando: "Martes 9 de mayo", hora: "tarde", reloj: [17, 5], color: "#17a99e", url: `${U}demo.html`, pos: { kraus: 0.06, grant: 0.72, wes: -0.5 }, g: { b0: "celebra", b1: "piensa", b2: "brazos", d0: "senala", d1: "taza" }, pista: "«Miren la cafetera después de medianoche». Una manga morada llenó una taza roja a la que le falta un pedazo." },
  { faltan: 5, cuando: "Miércoles 10 de mayo", hora: "ocaso", reloj: [18, 30], color: "#c8366a", url: `${U}bloc.html`, pos: { dot: 0.34, wes: -0.5 }, g: { b0: "piensa", b1: "senala", d0: "encoge", d1: "piensa", d2: "silencio" }, pista: "«Estimados: el guion de la demo…» Alguien de aquí adentro le escribe a Coloso." },
  { faltan: 4, cuando: "Jueves 11 de mayo, de noche", hora: "noche", reloj: [22, 50], color: "#2a1f6b", url: `${U}moka.html`, pos: { dot: 0.02 }, g: { d0: "linterna", d1: "linterna", d2: "linterna", d3: "silencio" }, tema: "tormenta", pista: "Moka es Dot. No hay diez ingenieros: hay diez noches. Los ojos no los puso ella." },
  { faltan: 3, cuando: "Viernes 12 de mayo", hora: "manana", reloj: [9, 30], color: "#17a99e", url: `${U}puerta.html`, pos: { dot: 0.4, wes: -0.44 }, g: { b0: "papel", b1: "senala", d0: "senala", d1: "piensa", d2: "encoge" }, parte: "Tercera parte: La demo", pista: "La tarjeta 7 entra a la sala de juntas a las 23:10. Es una tarjeta de visita. La lleva Grant." },
  { faltan: 2, cuando: "Sábado 13 de mayo", hora: "ocaso", reloj: [19, 15], color: "#e2483f", url: `${U}demo.html`, pos: { wes: -0.44, dot: 0.44 }, g: { b0: "celebra", b1: "taza", d0: "senala", d1: "piensa" }, pista: "Los anuncios de Coloso tienen la misma letra que los doce ojos: mayúsculas, sin comillas." },
  { faltan: 1, cuando: "Domingo 14 de mayo", hora: "ocaso", reloj: [18, 50], color: "#6a3fb0", url: `${U}prensa.html`, pos: { kraus: 0.1, dot: 0.46, wes: -0.5 }, g: { b0: "papel", b1: "encoge", d0: "senala", d1: "brazos" }, pista: "El formulario mandaba los nombres de la prensa a Coloso." },
  { faltan: 0, cuando: "Lunes 15 de mayo, diez de la mañana", hora: "manana", reloj: [10, 0], color: "#e59a12", url: `${U}archivo.html`, pos: { kraus: 0.02, dot: 0.66, grant: -0.62, wes: -0.62 }, g: { b0: "celebra", b1: "senala", b2: "taza", d0: "senala", d1: "encoge", d2: "taza" }, tema: "demo", pista: "El buscador lo dijo delante de cuarenta periodistas: la entrega para Coloso era de la tarjeta 7." },
];

/** Frases que dependen de lo que pase en cada remate. */
export const GRANT_TARJETA: Line[] = [{ who: "grant", mood: "alegre", text: "¿Todo bien por aquí? Sigan, sigan. Yo solo miro." }];
export const TEORIA = {
  acierta: "Y tú ya lo sabías. Fueron los dos espacios después del punto, ¿verdad?",
  falla: (q: string) => `Apuntaste que moka era ${q}. Me ofende un poco. Mira cómo escribe: se le nota todo.`,
};

export const LETRAS: Acertijo = {
  titulo: "¿De qué mano es cada recorte?",
  zonas: [{ id: "moka", titulo: "La mano de moka", pie: "La que deja notas" }, { id: "ojos", titulo: "La mano de los ojos", pie: "La que espía la portada" }],
  tiras: [
    { id: "a", codigo: true, va: "moka", texto: '<p id="nota">no somos diez.  -- moka</p>' }, { id: "b", codigo: true, va: "ojos", texto: "<IMG CLASS=ojo SRC=ojo.gif ALT=S>" }, { id: "c", codigo: true, va: "ojos", texto: "<TABLE WIDTH=90%><TR><TD>INFORME" },
    { id: "d", codigo: true, va: "moka", texto: '<h1 id="titular">Faltan 9</h1>' }, { id: "e", codigo: true, va: "moka", texto: "<!-- ojo:  el baño no suena,  respira. -->" }, { id: "f", codigo: true, va: "ojos", texto: "<P ALIGN=center>PROXIMAMENTE" },
  ],
  mal: (t) => t.va === "ojos" ? "Fíjate en las etiquetas: van en MAYÚSCULAS y los atributos no llevan comillas. Moka no escribe así." : "Minúsculas, comillas en los atributos y dos espacios después del punto. Eso no lo escribió quien puso los ojos.",
};
export const ESCRIBE: Acertijo = {
  titulo: "¿Cómo escribe cada uno?",
  zonas: [{ id: "wes", titulo: "Wes", cara: "wes" }, { id: "kraus", titulo: "Kraus", cara: "kraus" }, { id: "dot", titulo: "Dot", cara: "dot" }, { id: "grant", titulo: "Grant", cara: "grant" }],
  tiras: [
    { id: "a", va: "wes", codigo: true, texto: '<font color="#ff66cc" size="6">~*~ HOLA ~*~</font>' }, { id: "b", va: "kraus", texto: "Reglas de la casa. Uno: el microondas es mío. (Dictado a mi asistente)" },
    { id: "c", va: "dot", texto: "no hace falta que contestes.  de hecho, mejor no." }, { id: "d", va: "grant", texto: "ESTIMADOS: HAGAN COMO SI NO ESTUVIERA. ATENTAMENTE, G. H." },
  ],
  mal: (t) => ({ a: "Colores, tamaños y adornos. Eso es de alguien que diseña.", b: "«Dictado a mi asistente». Solo una persona de aquí tiene asistente.", c: "Todo en minúsculas y con dos espacios después del punto. Mira en el correo quién escribe así.", d: "Mayúsculas y mucha cortesía. En el correo hay cartas iguales." })[t.id] ?? "Esa letra no es suya.",
};
export const ACUSA: Acertijo = {
  titulo: "¿Quién le cuenta la demo a Coloso?",
  zonas: [{ id: "wes", titulo: "Wes", cara: "wes" }, { id: "kraus", titulo: "Kraus", cara: "kraus" }, { id: "dot", titulo: "Dot", cara: "dot" }, { id: "grant", titulo: "Grant", cara: "grant" }],
  tiras: [
    { id: "a", va: "grant", texto: "Escribe en MAYÚSCULAS, como los doce ojos" }, { id: "b", va: "grant", texto: "Lleva la tarjeta 7, la de las 23:10" }, { id: "c", va: "grant", texto: "Preguntó a qué hora se vacía la oficina" },
    { id: "d", va: "wes", texto: "Inventó el botón del plan secreto" }, { id: "e", va: "kraus", texto: "Tocó el botón una vez, de día, porque decía «secreto»" }, { id: "f", va: "dot", texto: "Se queda de noche, pero para escribir Moka" },
  ],
  mal: (t, z) => ({ a: `${z.titulo} no escribe así. Repasa las cartas: solo una persona grita con tanta educación.`, b: "Las tarjetas de la casa van del 1 al 4. La 7 es de visita.", c: "Esa carta está en el correo. Mira quién la firma.", d: "El cebo fue idea de quien hizo la página amarilla.", e: "Eso lo confesó alguien a quien le encanta la palabra «secreto».", f: "Eso ya lo sabemos desde el apagón." })[t.id] ?? "Esa pista no es de esa persona.",
};

/** Páginas chiquitas donde corre el ejemplo del manual. `pre` se corre antes y no se enseña. */
export const EJEMPLOS: Record<string, { html: string; pre?: string; haz: string }> = {
  dd1: { html: '<h1 id="cartel">Buenas tardes</h1>', haz: "Mira el cartel: el ejemplo lo lee y después lo cambia." },
  dd2: { html: "<style>.viejo{font-family:monospace;text-decoration:line-through}.grande{font-size:44px;font-weight:bold}</style><p id=\"cartel\" class=\"viejo\">Se vende bicicleta</p>", haz: "El cartel deja de estar tachado, crece y se pone azul." },
  dd3: { html: '<p><img id="foto" src="imagenes/obras.gif" alt="mundo.gif" width="96" height="96"></p><p>La foto debería ser un mundo.</p>', haz: "El alt dice cómo se llama el archivo bueno. El ejemplo lo usa para cambiar el src." },
  dd4: { html: "<style>.foto{width:64px;border:4px solid #999;padding:6px;margin:4px}.vista{border-color:#e00000;background:#ffe9a8}</style>" + ["mundo", "disco", "fuego"].map((f) => `<img class="foto" src="imagenes/${f}.gif" alt="${f} ">`).join(""), haz: "Las tres fotos reciben la clase, y sus nombres se juntan en uno solo." },
  dd5: { html: '<p>Total: <b id="total">10</b></p><button id="sumar">Sumar 5</button>', haz: "Córrelo y después toca el botón varias veces." },
  dd6: { html: '<style>#puerta{width:120px;height:130px;background:#8a4b22;border:4px solid #000;color:#fff}.abierta{background:#ffe27a!important;color:#000!important}</style><button id="puerta">Puerta</button><h2 id="cartel">Toque</h2>', haz: "Córrelo y toca la puerta: se abre y se cierra." },
  dd7: { html: '<p><input id="campo" size="24"></p><p>Eco: <b id="eco"></b></p><p>Largo: <b id="largo">0</b></p>', haz: "Córrelo y escribe en el recuadro." },
  dd8: { html: '<style>#luz{width:110px;height:110px;border-radius:50%;background:#444;border:4px solid #000}.encendida{background:#ffd800!important}</style><div id="luz"></div><p>Toca aquí y pulsa Enter.</p>', haz: "Córrelo, haz clic dentro de la página y pulsa Enter." },
  dd9: { html: '<h2>Invitados</h2><ul id="lista"></ul>', haz: "La lista está vacía. El ejemplo fabrica un renglón por cada nombre." },
  dd10: { html: '<style>#mesa p{background:#ffe9a8;padding:8px;border:2px solid #a60}</style><div id="mesa"><p>Plato <button class="romper">romper</button></p><p>Vaso <button class="romper">romper</button></p><p>Jarra <button class="romper">romper</button></p></div>', haz: "Córrelo y rompe lo que quieras. Un solo oyente sirve para todo." },
  dd11: { html: '<form id="pedido" action="http://cocina.com"><p>Plato: <input id="plato" value="Sopa"></p><button>Pedir</button></form><p id="aviso"></p>', haz: "Córrelo y pide algo: el formulario no se va a ningún lado." },
  dd12: { html: '<style>#caja{width:150px;height:80px;border:5px solid #000;background:#ffc23c;font-size:22px;padding:8px}.vacia{background:#ddd!important;border-style:dashed!important}</style><div id="caja">Una caja</div>', pre: "window.total = 0;", haz: "Dice true porque «viaje a la luna» contiene «luna». Y la caja se pone gris porque el total es 0." },
};
