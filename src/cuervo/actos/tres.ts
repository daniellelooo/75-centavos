// Acto 3. Febrero: la clave es una palabra, y la palabra la llevaba a la mesa todas las mañanas quien la escribía.
import { CONTENT, vig } from "../../stories/codigo-cuervo/content";
import { corre } from "../corrige";
import type { Hecho } from "../hechos";
import type { Juego, Paso } from "../juego";
import { carta, guia, sospechosos } from "../ui/papeles";
import { guardaTaza } from "../tazas";
import { FALSOS } from "../retos";

/** Todo esto se dice o se ve sí o sí antes del tablero, toque lo que toque quien juega. */
const HASTA_TABLERO: Hecho[] = ["reloj", "palomas", "hale", "tilly", "abney", "penrose", "gorra", "diario", "lapiz", "tiro"];
export const SUR = "EL CONVOY CAMBIA DE RUTA PASARA POR EL SUR", ROLLO = vig(SUR, "PINZON", 1);
const sol = (j: Juego, id: string) => j.S.data.drafts[id] || CONTENT.missions.find((m) => m.id === id)!.hints.at(-1)!;
export const TRES: Paso[] = [
  { id: "averiado", titulo: "Una carta con sal", acto: 3, hoja: "biblioteca:noche", mision: "cc9", async va(j) {
    await j.pagina("biblioteca:noche", { iris: [-1.9, 1], penrose: [3.1, -1], hale: [1, -1, "lleva"] }); j.cartel(3); await j.L.tween(j.relee ? 0.2 : 1.6, () => {});
    const c = (j.aviso || j.x("aviso")) !== "rita"; if (j.S.data.done <= 8 || j.relee) {
      await j.dice(`
        : Febrero. Llegó una carta del barco que volvió con el agujero. Todavía olía a sal.`);
      await j.papel("carta", () => carta(j.ui, `Vapor ${c ? "Santa Rita" : "Reina Carlota"}`, `Comandante: salimos cuarenta y uno y llegamos cuarenta y uno. El agujero lo tapamos con un armario.\n\nLos muchachos dicen que fue mala suerte. Yo digo que fue buena: había niebla y dispararon mal. No sé a quién hay que darle las gracias por la niebla.${c ? "" : "\n\nEl telegrafista Joe manda decir que no dejó de cantar en todo el viaje. Pedimos ayuda."}`, "Capitán O. Lund"));
      await j.dice(`
        hale/preocupado: Creen que fue la suerte.
        iris/serio: Mejor.
        hale/serio: Sí. Mejor.
        * finch entra -4.1 1
        finch/alegre>ofrece: Buenos días. ¿Ya lo resolvió?`);
      await j.crucigrama("tres");
      await j.dice(`
        iris: Garza. «Se queda quieta y nadie la ve.»
        finch/alegre>explica: Un animal paciente. Me cae bien.
        * finch sale`);
    }
    await j.mision("cc9");
  } },
  { id: "garza", titulo: "G, A, R, Z, A", acto: 3, hoja: "radio", mision: "cc10", async va(j) {
    await j.pagina("radio", { iris: [-1.3, 1], penrose: [-3.2, 1], tilly: [1.6, -1, "escucha"], hale: [3.7, -1, "atras"] });
    if (j.S.data.done <= 9 || j.relee) {
      await j.dice(`
        penrose>explica: Si la clave es más corta que el mensaje, se repite. Cuando se acaba, vuelve a empezar.
        iris: ¿Y cómo sabe la máquina por qué letra va?
        penrose/alegre: Con el resto. Adivínelo antes que ella.`);
      await j.predice("vuelta");
      await j.dice(`
        tilly/sorpresa>alza: ¡Comandante! Un agente nuevo. Pidió la clave del día, sin cifrar.
        hale/serio: ¿Y se la dieron?
        tilly/risa: G, A, R, Z, A. Dos veces, por si no la había copiado bien.
        penrose/alegre: Siempre hay un sobrino.`);
    }
    await j.mision("cc10");
    await j.dice(`
      * suena sirena
      * luz alarma
      tilly/sorpresa: ¡Aviones! Todos abajo.
      penrose/preocupado: Mi máquina.
      hale/serio>senala: Abajo, profesor.`);
  } },
  { id: "refugio", titulo: "La alarma", acto: 3, hoja: "refugio", mision: "cc11", async va(j) {
    await j.pagina("refugio", { abney: [-4.2, 1, "abraza"], tilly: [-2.8, 1], iris: [-1.3, 1], penrose: [0.55, -1, "alza"], hale: [2.4, -1, "atras"], finch: [4.1, -1, "encoge"] });
    if (j.S.data.done <= 10 || j.relee) {
      await j.dice(`
        : El refugio era la bodega. Olía a carbón, a manzanas y a gente haciendo como que no tenía miedo.
        hale/sorpresa: ¿Bajó la máquina usted solo?
        penrose/alegre: La máquina, la tetera y la taza. Los oficiales tienen piernas.
        * penrose saca taza
        * suena golpe
        * haz golpe
        * penrose guarda taza
        * suena taza
        * espera 0.7
        penrose/preocupado: Mi taza.
        abney/preocupado: Se le saltó un pedazo.
        : Todos miraron el golpe del borde. Era del tamaño de una lenteja.
        * penrose saca rota
        penrose/alegre>bebe: Bueno. Ahora se bebe por el otro lado.
        * suena golpe
        * haz golpe
        hale/serio: Si supiéramos cuándo se van.
        tilly>escucha: Lo están diciendo. Ahora mismo, por radio. Cifrado.`);
    }
    await j.mision("cc11");
    await j.dice(`
      * luz lampara
      hale/alegre>explica: Entonces les doy otra buena noticia. El convoy del domingo irá por el sur. Los cuarenta.
      finch/alegre: Qué alivio, comandante.
      abney: Entonces a la cama. Mañana hay que darles de comer a los mismos.
      * abney sale
      * tilly sale
      * finch sale
      * penrose guarda rota
      * penrose sale
      iris/serio: Comandante. Garza.
      hale: ¿Qué pasa con la garza?
      iris/serio>senala: Uno vertical. La escribí yo, esta mañana, con tinta.
      hale/sorpresa: ¿En el crucigrama?
      iris>explica: La primera columna es siempre un pájaro. Es la clave del día. Llega a toda Inglaterra antes del desayuno, y nadie sospecha de un pasatiempo.
      * suena giro`); j.hecho("diario");
    await j.dice(`
      hale/serio: Usted ganó aquel concurso en once minutos.
      iris/preocupado: Lo había hecho la misma persona. Le rompí la clave sin saberlo.
      hale/preocupado: Una semana después me llegó una nota para que la trajera aquí. Sin firma.`);
    await j.papel("carta", () => carta(j.ui, "La nota sin firma", "Comandante: si busca a alguien que lea lo que no se entiende, contrate a la señorita Vale. Téngala cerca.\n\nUn aficionado a los pasatiempos.", "(Escrita con **lápiz azul**)", "Guardar la nota")); j.hecho("lapiz");
    await j.dice(`
      iris/serio: «Téngala cerca.» No era un consejo para usted. Era un plan.`);
  } },
  { id: "palomar", titulo: "El palomar", acto: 3, hoja: "palomar", mision: "cc12", async va(j) {
    await j.pagina("palomar", { abney: [-2.9, 1], iris: [-1.1, 1], hale: [1.9, -1, "atras"] });
    if (j.S.data.done <= 11 || j.relee) {
      await j.dice(`
        : Al amanecer subieron los tres al palomar. La señora Abney llevaba su llave colgada del cuello.
        abney/alegre: Pasen sin pisar. Mis palomas leen más que el comandante.
        hale/serio: No lo dudo.
        abney/preocupado>encoge: Lo que no encuentran es el maíz. Anoche le pregunté a la máquina en qué caja está y me dijo que no hay. El profesor dice que no discuta con ella.`);
      await j.reto("maiz");
      await j.dice(`
        abney/risa: ¡En la dos! Me iba a casar con esa máquina y ya no sé.`);
      await j.busca({ titulo: "Registra el palomar", cosas: {
        nidos: async () => {
          await j.dice(`
            iris>senala: Los crucigramas de todo el invierno. Cada uno con su fecha y su pájaro.
            iris>piensa: En diciembre, la clave era un salto. El mensaje del pudín tenía salto cinco.`);
          for (;;) { const r = await j.elige("iris>piensa: La A es la letra 0. ¿Qué pájaro salió el día del pudín?", ["Grajo", "Halcón", "Faisán"], 2); if (r === 2) break; await j.dice(r ? "iris: Halcón empieza por H, que es la 7. Ese fue el del despacho." : "iris: Grajo empieza por G, que es la 6. Ese fue el de la primera noche."); }
          await j.dice(`
            iris/sorpresa: Faisán. La F es la 5. En diciembre bastaba la primera letra. Ahora usa la palabra entera.`);
        },
        tiro: async () => { await j.dice(`
          * suena reloj
          * espera 1
          abney: Ese es el reloj de la biblioteca. Sube por el tiro de la chimenea y suena como si estuviera aquí.
          iris/serio: Así sabe cuándo son las once. Las suyas.`); j.hecho("tiro"); },
        cajas: `hale/serio: Detrás del último nido hay un transmisor. Está tibio.
          iris: Y un papel enrollado, listo para esta noche.
          abney/serio>jarras: Con razón no ponían.`,
      } });
    }
    await j.mision("cc12");
    await j.dice(`
      iris>piensa: Y este papel, el de esta noche, no lo abre ningún pájaro de la lista.
      hale/serio: Déjelo donde estaba. Y baje sin hacer ruido.`);
  } },
  { id: "tablero", titulo: "Cinco recortes", acto: 3, hoja: "biblioteca:dia", async va(j) {
    await j.pagina("biblioteca:dia", { iris: [-1.8, 1], hale: [1.2, -1, "atras"], penrose: [3.1, -1] });
    await j.dice(`
      * finch entra -4.1 1
      finch/alegre: Buenos días. Hoy no hay periódico. La nieve cortó el camino.
      iris: Qué pena.
      finch/alegre: Un día sin tarea. Disfrútelo.
      * finch sale
      hale/serio: Un nombre sin pruebas no me sirve. Descártelos uno por uno, señorita Vale. Empiece por mí.`);
    if (!j.tuvo("retos", "tablero") || j.relee) { await j.papel("tablero", () => sospechosos(j.ui, HASTA_TABLERO, (p) => { j.pista = p; })); j.suma("retos", "tablero"); }
    await j.dice(`
      iris/serio: Finch.
      penrose/sorpresa: ¿El muchacho del periódico?
      hale/serio: Es una corazonada muy bien ordenada. Necesito que ese papel se pueda leer.
      iris>explica: Mi función prueba pájaros. Que pruebe todos los de este invierno.`);
    if (!j.tuvo("retos", "pinzon") || j.relee) {
      const ks = ["GRAJO", "FAISAN", "HALCON", "LECHUZA", "MIRLO", "TORDO", "URRACA", "GARZA", "CORMORAN"], o = await corre("probar", sol(j, "cc12"), { __otro: ROLLO, __claves: ks, __nueva: "PINZON" }), p = o?.values.__probe, vacio = !Array.isArray(p) || p[0] === "" || p[0] === undefined;
      await j.ensena(async (M) => { const F = M.filas(ROLLO, 0, 3.45, { esc: 0.94 }), N = M.etiqueta("romper(papel, pajaros)", 0, 1.9, { px: 22, fondo: "#b7d2e4", f: "Inconsolata" }); void N; for (const k of ks) { const t = M.tarjeta(k, 0, 1.05, { px: 32, fondo: "#dca22b", tinta: "#0f1930" }), d = vig(ROLLO, k, -1); F.f.forEach((f, i) => { if (ROLLO[i] !== " ") f.pon(d[i]!, "cifra"); }); j.L.c.sucio = 2; j.suena("rueda"); await j.L.tween(0.42, () => {}); t.removeFromParent(); } F.f.forEach((f, i) => { if (ROLLO[i] !== " ") f.pon(ROLLO[i]!, "cifra"); }); M.etiqueta(vacio ? 'devuelve ""' : "no aparece CONVOY", 0, 1.05, { px: 26, fondo: "#f6f9fc", f: "Inconsolata" }); j.suena("mal"); await j.L.tween(1.5, () => {}); });
      await j.dice(`
        penrose/preocupado: Se le acabaron los pájaros.
        iris>piensa: O se guardó uno.
        iris: Profesor, los tomos de «Aves de las islas». ¿Están en inglés?
        penrose: En los dos idiomas. El antiguo dueño no se fiaba de ninguno.`);
      await j.papel("guia", () => guia(j.ui, ROLLO, (k) => vig(ROLLO, k, -1)), { clave: "PINZON" }); j.suma("retos", "pinzon");
    }
    await j.dice(`
      * suena giro
      : ${SUR}.
      iris/serio: Pinzón. En inglés, finch. Firmó con su propio nombre.
      hale/serio: Lo del sur lo dije anoche, en el refugio. A un metro de él.
      penrose/preocupado: Y yo le serví té.`);
  } },
  { id: "falso", titulo: "Escribir como el Cuervo", acto: 3, hoja: "biblioteca:noche", async va(j) {
    await j.pagina("biblioteca:noche", { tilly: [-3.6, 1], iris: [-1.9, 1], hale: [1.1, -1, "atras"], penrose: [3, -1] });
    if (!j.tuvo("retos", "falso") || j.relee) {
      await j.dice(`
        hale/serio: Voy a detenerlo.
        iris/serio: Todavía no. Si esta noche no transmite nadie, sabrán que lo tenemos.
        penrose/preocupado: Y los cuarenta barcos salen el domingo de todas formas.
        iris>explica: Su mensaje está enrollado detrás de un nido. Ya lo cifró: para él ahora solo son letras. No lo va a volver a leer.
        tilly/alegre>alza: Se lo cambiamos.
        hale/sorpresa: ¿Por cuál?`);
      const fs = [["El convoy no sale esta semana", "hale/serio: Y el domingo lo verían salir tres pescadores y medio puerto."], [`${FALSOS[0][0]}${FALSOS[0].slice(1).toLowerCase().replace("roca negra", "Roca Negra").replace("pasara", "pasará")}`, ""], ["Sabemos quién eres", "tilly/alegre: Ese es mi favorito.\nhale/serio: Es muy satisfactorio y muy tonto."]];
      for (;;) { const r = await j.elige("iris>piensa: Tiene que ser mentira, y tienen que creérsela. ¿Qué escribimos?", fs.map((f) => f[0]!), 1); if (r === 1) break; await j.dice(fs[r]![1]!); }
      await j.dice(`
        hale/alegre: La Roca Negra. Allí no hay nada desde que se fue el faro.
        penrose/alegre: Tres meses leyendo, Iris. Hoy le toca escribir.`);
      await j.reto("falso", sol(j, "cc10").replaceAll("descifrarClave", "cifrar").replaceAll("descifrar", "cifrar"));
    }
    await j.dice(`
      tilly/risa: Parece suyo.
      iris/serio: Hasta las once de las suyas, entonces.`);
  } },
  { id: "cambio", titulo: "Nadie se levanta", acto: 3, hoja: "cocina", async va(j) {
    await j.pagina("cocina", { finch: [0.9, -1, "encoge"], abney: [-1, 1, "jarras"], penrose: [3, -1] });
    await j.dice(`
      abney/serio: De aquí no se levanta nadie sin probar el pudín.
      finch/preocupado: Señora Abney, tengo correo que ordenar.
      abney/serio>jarras: Se repite.
      penrose/alegre>alza: Le quedó muy bien. Casi sabe a algo.
      : En ese momento, dos pisos más arriba, Iris y Tilly cambiaban un papel enrollado por otro. Las palomas no dijeron nada.
      * iris entra -3 1
      iris/alegre: ¿Queda pudín?
      abney/alegre: Lleva usted una pluma en la boina, hija.
      * suena reloj
      * espera 1.3
      finch/alegre: Las once. Ahora sí me perdonan.
      * finch sale
      : Finch subió al tejado, desenrolló el mensaje de Iris y lo transmitió letra por letra, con muy buena mano.
      penrose: ¿Y si se dio cuenta?
      iris/serio: Entonces lo sabremos el domingo.`);
  } },
  { id: "mar", titulo: "Cuarenta", acto: 3, hoja: "mar", async va(j) {
    await j.pagina("mar", { iris: [-4.1, 1], hale: [-3, 1, "atras"] });
    await j.dice(`
      : El domingo, antes de que saliera el sol, Iris y Hale miraban el canal del sur.
      iris/preocupado: No se ve nada.
      hale/serio: Espere.`);
    await j.T.general(1.4); j.T.fija = true; const m = j.meta("0 barcos"), pon = (n: number) => { m.querySelector("span")!.textContent = n === 1 ? "1 barco" : `${n} barcos`; if (n % 4 === 1) j.suena("ficha"); };
    j.L.c.ambiente("manana"); await j.haz("pasan", pon);
    await j.dice(`
      hale/serio: Treinta y siete.`); j.haz("otro"); pon(38); await j.L.tween(0.9, () => {}); j.haz("otro"); pon(39);
    await j.dice(`
      hale/serio: Treinta y ocho. Treinta y nueve...
      iris/preocupado: Falta uno.
      * espera 1.4`); j.haz("ultimo", (j.aviso || j.x("aviso")) === "rita" ? "carlota" : "rita"); pon(40); j.suena("giro"); await j.L.tween(3.2, () => {});
    await j.dice(`
      : El último venía despacio, con un armario clavado en la proa.
      iris/alegre: Cuarenta.
      hale/serio: Voy a contarlos otra vez.
      : En la Roca Negra los esperaron toda la noche, con mucho frío y muy buena puntería.
      hale/alegre: Cuarenta. Los conté dos veces.`); m.remove(); j.T.fija = false;
  } },
  { id: "manana", titulo: "Uno vertical", acto: 3, hoja: "biblioteca:dia", async va(j) {
    await j.pagina("biblioteca:dia", { iris: [-1.5, 1], hale: [3.4, -1, "atras"], finch: [1.1, -1, "ofrece"] });
    await j.dice(`
      finch/alegre: Buenos días. Ya abrieron el camino. ¿Lo resuelve?
      iris: Me falta una palabra. Uno vertical.`);
    await j.crucigrama("cuatro");
    await j.dice(`
      iris/serio: Pinzón.
      finch/sorpresa: ...
      finch/alegre>encoge: ¿Once minutos?
      iris/serio: Esta vez tardé tres meses.
      hale/serio: Teniente. Deje el periódico en la mesa.
      finch: Los hacía pensando en usted, ¿sabe? Era la única que los terminaba.
      iris/preocupado: Eran muy buenos.
      finch>senala: ¿Puedo quedarme con el lápiz?
      hale/serio: No.
      * finch sale
      : Afuera seguía nevando. La casa entera desayunó sin periódico.`);
  } },
  { id: "despedida", titulo: "Otro papel", acto: 3, hoja: "llegada:alba", async va(j) {
    await j.pagina("llegada:alba", { tilly: [-4.2, 1], abney: [-2.6, 1], iris: [-0.9, 1, "lleva"], penrose: [1.3, -1], hale: [3.3, -1, "atras"] });
    await j.dice(`
      : En marzo se descongeló el lago.
      abney/risa>alza: ¡Once huevos! Esta mañana. Once.
      tilly/alegre: Joe contestó mi canción. La cantó por radio, entera.
      iris/alegre: ¿Y qué tal?
      tilly/risa: Medio Atlántico pidió silencio.
      * penrose saca rota
      penrose>alza: Tenga. Para el viaje.
      iris/sorpresa: Pero es su taza.
      penrose/alegre: Tiene un golpe. Se bebe por el otro lado.
      * penrose guarda rota
      * suena taza
      iris/alegre: Ya no sé beber de otra forma.
      hale/serio>explica: Falta un papel. Dice que nada de esto pasó. Firme aquí.
      iris>piensa: Comandante. ¿De recortar sigue sin decir nada?
      hale/alegre: ...Sigue sin decir nada.`);
  } },
  { id: "epilogo", titulo: "La última página", acto: 3, hoja: "epilogo", async va(j) {
    await j.pagina("epilogo", {});
    await j.dice(`
      : Iris cumplió. No lo contó, no lo escribió y a su madre le dijo que trabajó en una oficina.
      : Más de treinta años después, aquella gente pudo hablar por fin de la casa. Ella ya lo tenía todo recortado.
      : Le falta la última página. En tu mesa, a su lado, está la misma taza.`);
    await j.papel("taza", () => new Promise<void>((ok) => { j.T.fija = true; j.L.manos = true; void j.L.va({ de: [6.9, 4.4, 6.2], a: [6.3, 0.1, -0.9], fov: 28 }, 1.8); const m = j.meta("Toma la taza roja"), b = j.etiqueta("La taza roja", j.mesa.taza, 0.75, () => fin()), fin = () => { j.mesa.alTomarTaza = null; m.remove(); b.remove(); ok(); }; j.mesa.alTomarTaza = fin; }));
    guardaTaza("codigo-cuervo"); j.suena("taza"); j.ui.aviso("Taza roja guardada. Tiene un golpe: se bebe por el otro lado."); await j.L.tween(1.6, () => {}); j.T.fija = false; await j.T.general(1.3);
  } },
];
