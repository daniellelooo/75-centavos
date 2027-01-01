// Acto 1. Diciembre: aprender a mirar un texto letra por letra, y una frase que no tenía que salir de la casa.
import { CONTENT, descesar } from "../../stories/codigo-cuervo/content";
import { corre } from "../corrige";
import type { Juego, Paso } from "../juego";
import { firma } from "../ui/papeles";

export const PRIMERO = CONTENT.missions[0]!.cases[0]!.globals().mensaje as string;
/** Se acerca a una ventana y cuenta lo que se ve dentro. */
const asoma = (j: Juego, v: Record<string, string>) => Object.fromEntries(Object.entries(v).map(([k, t]) => [k, async () => { const p = j.haz("donde", k) as [number, number, number] | undefined; if (p) { j.T.fija = true; void j.L.va({ de: [p[0] * 0.86, p[1] + 0.55, p[2] + 5.2], a: [p[0], p[1] - 0.3, p[2]], fov: 28 }, 1.3); } await j.dice(t); j.T.fija = false; }]));
export const UNO: Paso[] = [
  { id: "llegada", titulo: "La llegada", acto: 1, hoja: "llegada:noche", async va(j) {
    await j.pagina("llegada:noche", { iris: [-1.5, 1], hale: [1.3, -1, "atras"] }); j.cartel(1); await j.L.tween(j.relee ? 0.2 : 1.6, () => {});
    await j.dice(`
      : Diciembre de 1941. Un auto negro deja a Iris delante de una casa enorme. Trae una maleta, demasiada bufanda y ninguna explicación.
      iris/sorpresa>encoge: Me dijeron que era por un crucigrama.
      hale/serio: Comandante Hale. Firme aquí.
      iris: ¿Qué es?
      hale/serio>explica: Un papel. Dice que no contará lo que vea en esta casa. Tampoco lo escribirá. Ni a su madre.
      iris>piensa: ¿Y si lo recorto?
      hale/sorpresa: ¿Cómo dice?
      iris>explica: Recorto papel cuando me pongo nerviosa. Barcos, pájaros. Lo que salga.
      hale/serio>piensa: ...De recortar no dice nada. Firme.`);
    const f = await j.papel("firma", () => firma(j.ui, j.x("firma"))); j.pone("firma", f);
    await j.dice(`
      * finch entra 3.5 -1
      finch/alegre>ofrece: ¿Es ella? ¿La de los once minutos?
      hale/serio: El teniente Finch, nuestro enlace. Duerme en el ala este y sale a las seis por el correo y el periódico. Trae los dos, y demasiada alegría.
      finch/risa>explica: El país entero tardó una hora con aquel crucigrama. Usted, once minutos. Tenga el de hoy. Mañana me dice si lo resolvió.
      iris/alegre: ¿Usted también los hace?
      finch/alegre: Yo solo los reparto.
      hale/serio>senala: Adentro. Aquí afuera escuchan hasta los pinos.`);
    await j.busca({ titulo: "Entra en la casa", basta: ["puerta"], cosas: {
      puerta: async () => { await j.haz("abre"); },
      buzon: `iris: Un buzón con candado. El correo sale una vez al día.
        finch/alegre: Conmigo. Cartas de amor, facturas y crucigramas. De todo un poco.`,
      bici: `iris: Una bicicleta con cesta. Huele a tinta de periódico.
        finch>explica: Diez kilómetros de ida y diez de vuelta. Por eso duermo tan bien.`,
      ventana: `iris: Todas las cortinas están cerradas, menos una. Arriba, en el ala este, se escapa una raya de luz.
        hale/serio: Alguien no cierra bien. Ya hablaremos de eso.`,
    } });
  } },
  { id: "carta", titulo: "La primera carta", acto: 1, hoja: "biblioteca:noche", mision: "cc1", async va(j) {
    await j.pagina("biblioteca:noche", { iris: [-2.3, 1], penrose: [0.6, -1], hale: [2.85, -1, "atras"] });
    await j.dice(`
      : Por fuera, una casa de campo. Por dentro, cien personas leyendo cartas que no son para ellas.
      penrose/alegre>alza: ¡La del crucigrama! Profesor Penrose. ¿Té?
      iris: No, gracias.
      penrose>sirve: Aquí el té no se acepta ni se rechaza. Llega.
      * suena te
      * penrose saca taza
      iris/alegre: Bonita taza.
      penrose/alegre>bebe: Es nueva. La compré roja para que nadie me la confunda con la suya.
      * penrose guarda taza
      penrose/serio: Hay una red de espías que firma como el Cuervo. Cada noche cuenta por radio por dónde pasan nuestros barcos.
      hale/serio: Y cada semana faltan barcos.
      iris/preocupado: ¿Y qué dicen los mensajes?
      penrose: Letras. Páginas de letras que no dicen nada. Por eso construí esto.`);
    await j.ensena(async (M) => { M.filas("BUENAS NOCHES", 0, 2.6, { esc: 1.2 }); await j.T.dice(`
      iris/sorpresa: ¿Y qué sabe hacer?
      penrose/alegre: Nada. Esa es su gracia. Hay que decírselo todo, paso a paso, en un idioma que se llama JavaScript.
      iris: ¿Por qué se llama así?
      penrose: Lo soñé. En el sueño tampoco lo explicaban.`); });
    await j.busca({ titulo: "Mira la biblioteca", basta: ["reloj", "estante"], cosas: {
      reloj: `iris: Ese reloj marca las once y veinte. El mío dice que son y veintisiete.
        penrose>senala: Atrasa siete minutos desde 1936. En esta casa se llega tarde por tradición.`,
      estante: `iris: Doce tomos de «Aves de las islas».
        penrose: Del antiguo dueño. Coleccionaba pájaros en papel. Comen menos y no opinan.`,
      cuadro: `iris: Se parece al comandante.
        hale/serio: El almirante Hawthorn. Perdió tres barcos.
        iris/preocupado: ¿En combate?
        hale/serio>atras: En la niebla. Todavía los estamos buscando.`,
      globo: `iris: Media Inglaterra está borrada de tanto señalarla con el dedo.
        hale: Por ahí pasa todo lo que comemos.`,
    } });
    await j.mision("cc1");
  } },
  { id: "escucha", titulo: "Las once y siete", acto: 1, hoja: "radio", mision: "cc2", async va(j) {
    await j.pagina("radio", { iris: [-1.5, 1], penrose: [-3.3, 1], tilly: [1.5, -1, "escucha"] });
    await j.dice(`
      tilly/alegre>explica: Tú eres la nueva. Tilly. No toques los cables rojos.
      iris: Entendido.
      tilly>encoge: Ni los otros.
      penrose/alegre: Tilly escucha el aire ocho horas al día, con un chicle.
      tilly/serio>teclea: El chicle es por el oído. El Cuervo sale todas las noches a las once y siete.
      iris>piensa: ¿A las once y siete? ¿Quién queda a las once y siete?
      tilly/alegre>encoge: Yo, cuando no quiero ir.`);
    await j.mision("cc2");
    await j.dice(`
      * penrose sale
      tilly>piensa: Se le enfría la tetera. Oye, prueba tu máquina con mi nota del té.`);
    await j.predice("donde");
    await j.dice(`
      tilly/alegre: Qué lista. Ahora escucha tú. Esto lo grabé anoche, en cera.`);
    await j.busca({ titulo: "Escucha la grabación", basta: ["disco"], cosas: {
      disco: `* suena morse
        * espera 1.6
        tilly>escucha: Ese es él. Ahora escucha lo de detrás.
        * suena reloj
        * espera 1.8
        iris/sorpresa: ¿Son campanadas?
        tilly: Once. Las conté. Y eran las once y siete: mi reloj va con el de la radio.
        iris>piensa: Entonces hay un reloj que va mal.
        tilly>encoge: O alguien que vive siete minutos tarde.`,
      cajon: `tilly/serio: Ese cajón es privado.
        iris: Perdona.
        tilly/alegre: Es una foto de mi hermano Joe con un pez. El pez es más grande en persona.`,
      mapa: `iris: ¿Cada alfiler es un mensaje?
        tilly: Cada alfiler es una noche sin dormir. Los mensajes van aparte.`,
    } });
  } },
  { id: "rueda", titulo: "La rueda de César", acto: 1, hoja: "biblioteca:dia", mision: "cc3", async va(j) {
    await j.pagina("biblioteca:dia", { iris: [-1.7, 1], finch: [1.2, -1, "ofrece"] });
    await j.dice(`
      finch/alegre: Buenos días. ¿Ya lo resolvió?
      iris: Todavía no lo he abierto.
      finch/alegre>explica: Lo firma Mirlo. Nadie lo ha visto nunca: manda los crucigramas por carta. Adelante, yo espero.`);
    const s = await j.crucigrama("uno");
    await j.dice(`
      ${s > 0 && s < 150 ? "finch/sorpresa: ¿Ya? Me asusta un poco, señorita Vale." : "finch/alegre: El país entero sigue en el uno horizontal. Va usted muy bien."}
      iris>piensa: Grajo. Lo confunden con el cuervo.
      finch/risa: Y se ofende. Hasta mañana.
      * finch sale
      * penrose entra 1.3 -1
      penrose/alegre>alza: Hoy, la rueda. Julio César escribía así a sus generales: cada letra, corrida unos puestos.
      iris: ¿Y funcionaba?
      penrose>encoge: Hasta lo del puñal, muy bien.
      penrose>explica: Este papel dice KROD. Gire la rueda hasta que salga algo que se pueda decir delante de mi madre.`);
    if (!j.tuvo("retos", "krod") || j.relee) { await j.rueda({ texto: "KROD", salto: 3, aviso: "Gira el disco rojo con el ratón, o con las flechas, hasta que se entienda" }); j.suma("retos", "krod"); }
    await j.dice(`
      iris/alegre>salta: ¡HOLA! Salto tres.
      penrose/alegre: Acaba de leer su primer mensaje secreto. No decía gran cosa, pero estaba muy bien guardado.`);
    await j.mision("cc3");
  } },
  { id: "pudin", titulo: "El pudín", acto: 1, hoja: "biblioteca:pudin", async va(j) {
    await j.pagina("biblioteca:pudin", { tilly: [-4.2, 1], penrose: [-2.75, 1], iris: [-1.2, 1], hale: [0.75, -1], abney: [2.5, -1, "jarras"], finch: [4.2, -1, "atras"] });
    await j.dice(`
      : Esa noche cenaron todos en la biblioteca, porque en el comedor se helaba la sopa.
      abney/alegre>alza: Pudín de ciruelas. Sin ciruelas. Hay guerra.
      tilly/serio: ¿Esto se come o va para los sacos de arena?
      abney/serio>jarras: Se come. Y se repite.
      finch/alegre: Tiene personalidad.
      hale/serio: Profesor. El convoy de mañana sale a las nueve de la noche.
      penrose/alegre: O sea, después del pudín.
      hale/serio: ...
      hale/alegre: Después del pudín.
      finch/risa>senala: Comandante, creo que sonrió. ¿Llamo al médico?
      : Fue la primera vez que lo vieron reír. Duró lo que dura un pudín.
      tilly>encoge: Me voy a la escucha. Si me duermo, la culpa es de la cocinera.
      * tilly sale
      abney>explica: Las sobras, para mis palomas. Ellas sí saben comer.
      * abney sale
      finch/alegre: El correo no se ordena solo. Buenas noches.
      * finch sale
      penrose>encoge: Se me enfría la tetera.
      * penrose sale
      hale: Dejó el pudín, señorita Vale.
      iris/alegre: Usted también, comandante.
      * suena reloj
      * espera 1.4
      : El reloj de la repisa dio las once. Iris y Hale seguían mirando el pudín.`);
  } },
  { id: "mapas", titulo: "Después del pudín", acto: 1, hoja: "mapas", mision: "cc4", async va(j) {
    await j.pagina("mapas", { penrose: [-3.1, 1], iris: [-1.4, 1], hale: [1.4, -1, "atras"] });
    await j.dice(`
      * tilly entra 3.4 -1
      tilly/sorpresa>alza: Recién salido. Once y siete, exacto.`);
    await j.mision("cc4");
    await j.dice(`
      iris/serio: Tilly. ¿A qué hora lo copiaste?
      tilly: A las once y siete. Como siempre.
      iris>piensa: El reloj de la biblioteca acababa de dar las once.
      penrose/sorpresa: Atrasa siete minutos.
      iris/serio>senala: Las once y siete en todas partes. Las once en punto en esta casa.`);
    j.hecho("reloj");
    await j.dice(`
      hale/preocupado: El Cuervo oye ese reloj.
      penrose/preocupado: Y oyó lo del pudín.
      iris>explica: Mi función lee cualquier salto. Queda un mensaje sin leer: el de la primera noche.`);
    if (!j.tuvo("retos", "releer") || j.relee) {
      const o = await corre("releer", j.S.data.drafts.cc4 || CONTENT.missions[3]!.hints.at(-1)!, { __otro: PRIMERO }), p = o?.values.__probe, lista = Array.isArray(p) && p.length === 26 && p.every((x) => typeof x === "string" && x.length === PRIMERO.length) ? (p as string[]) : undefined;
      await j.rueda({ texto: PRIMERO, salto: 6, lista, aviso: "Cada vuelta llama a tu función `descifrar`. Busca el salto de la primera noche" }); j.suma("retos", "releer");
    }
    await j.dice(`
      * suena giro
      : ${descesar(PRIMERO, 6)}.
      iris/sorpresa: La chica del crucigrama soy yo.
      tilly/preocupado: Ese llegó la misma noche que tú.
      hale/serio: Los del turno duermen en el pueblo. Esa noche, en esta casa, éramos cinco.`);
    if (!j.tuvo("retos", "ruta1") || j.relee) { await j.dice("hale/serio>senala: Ese convoy no sale a las nueve. Muévalo usted: por el norte, y ahora mismo."); await j.arrastra({ ruta: ["norte"], aviso: "Lleva el convoy por la ranura del norte" }); j.suma("retos", "ruta1"); }
    await j.dice(`
      penrose: ¿Y qué le decimos a la gente?
      hale: Que salió antes del pudín.`);
  } },
  { id: "ventanas", titulo: "Cinco ventanas", acto: 1, hoja: "casa", async va(j) {
    await j.pagina("casa", {});
    await j.dice(`
      : A medianoche quedaban cinco ventanas encendidas.`);
    await j.busca({ titulo: "Mira las cinco ventanas", cosas: asoma(j, {
      penrose: ": El profesor Penrose discute con la tetera. Va perdiendo.",
      tilly: ": Tilly baila con los audífonos puestos. No se oye nada, pero baila bien.",
      abney: ": La señora Abney amasa pan a medianoche. Amasa fuerte, como si el pan le hubiera dicho algo.",
      hale: ": El comandante se quita la gorra, la mira y se la vuelve a poner.",
      finch: ": El teniente Finch afila un lápiz. Lo guarda. Saca otro y lo afila también.",
    }) });
    await j.dice(`
      : Desayunaban juntos todas las mañanas. Uno de los cinco era el Cuervo.
      : Iris no podía contarlo ni escribirlo. Sacó las tijeras y recortó una casa con cinco ventanas.`);
  } },
];
