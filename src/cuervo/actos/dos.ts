// Acto 2. Enero: contar letras, descartar gente y elegir a cuál de dos barcos avisar.
import { CONTENT, descesar } from "../../stories/codigo-cuervo/content";
import type { Juego, Paso } from "../juego";

const DESPACHO = CONTENT.missions[4]!.cases[0]!.globals().mensaje as string;
/** La máquina repasa un mensaje ya roto y lo deja en claro. */
export const revela = (j: Juego, cifrado: string, claro: string, eti: string) => j.ensena(async (M) => { const F = M.filas(cifrado, 0, 3.3, { esc: 1 }); M.etiqueta(eti, 0, 1.1, { px: 22, fondo: "#b7d2e4" }); await j.L.tween(0.5, () => {}); await F.escribe(claro, "claro", 0.03, () => {}); await j.L.tween(1.5, () => {}); });
export const DOS: Paso[] = [
  { id: "cocina", titulo: "Las palomas no duermen", acto: 2, hoja: "cocina", async va(j) {
    await j.pagina("cocina", { iris: [-2.2, 1], abney: [1.2, -1, "jarras"] }); j.cartel(2); await j.L.tween(j.relee ? 0.2 : 1.6, () => {});
    await j.dice(`
      : Enero. El lago se ha helado y nadie le dice a nadie lo que piensa.
      abney/serio: Ni un huevo. Desde diciembre, mis palomas no ponen.
      iris/preocupado: ¿Están enfermas?
      abney>explica: Están sin dormir. Cuando el reloj da las once se despiertan todas a la vez. Todas las noches, como si las llamaran a misa.
      iris>piensa: ¿Y de día?
      abney/alegre: De día duermen encima de los periódicos viejos. Se los pongo en los nidos. Es lo único que respetan.`);
    j.hecho("palomas");
    await j.busca({ titulo: "Mira la cocina", basta: ["campanas", "llave"], cosas: {
      campanas: `iris: ¿Una campanilla para cada cuarto?
        abney: La del despacho del este suena más que ninguna. El comandante pide galletas de madrugada. Yo no he dicho nada.`,
      llave: `iris: Hay un gancho vacío. Pone «Palomar».
        abney/serio: La llave de repuesto. Falta desde diciembre. Se la habrá comido una paloma.`,
      horno: `iris/alegre: Huele a pan.
        abney/alegre: Harina, patata y paciencia. De lo tercero queda poco.`,
      te: `iris: ¿Todo esto es té?
        abney: Es la ración del profesor. Para una semana.`,
    } });
    await j.dice(`
      * finch entra 3.9 -1
      finch/alegre>ofrece: Buenos días. ¿Ya lo resolvió?`);
    await j.crucigrama("dos");
    await j.dice(`
      iris>piensa: Halcón. Otra vez un pájaro en el uno vertical.
      finch/alegre: Mirlo barre para casa.
      finch>senala: Permítame. A «halcón» le falta la tilde.
      * suena lapiz
      : Finch saca un lápiz azul del bolsillo y corrige el periódico con mucho cuidado.
      abney/alegre: Qué manos tan limpias tiene este muchacho.`);
  } },
  { id: "tiras", titulo: "Las manías del español", acto: 2, hoja: "biblioteca:noche", mision: "cc6", async va(j) {
    await j.pagina("biblioteca:noche", { iris: [-2, 1], penrose: [1, -1], hale: [3.2, -1, "atras"] });
    if (j.S.data.done <= 4 || j.relee) await j.dice(`
      hale/serio: Reglas. No se lo digan a nadie. Ni a los que les caen bien. Sobre todo a esos.
      penrose: ¿A la tetera tampoco?
      hale/serio: ...A la tetera tampoco.`);
    await j.mision("cc5"); await j.predice("cuenta"); await j.mision("cc6");
    if (!j.tuvo("retos", "despacho") || j.relee) { await revela(j, DESPACHO, descesar(DESPACHO, 7), "salto 7"); j.suma("retos", "despacho"); }
    await j.dice(`
      hale/sorpresa: Duermo ahí desde el lunes. No se lo he dicho a nadie.
      penrose: Lo sabemos, comandante. Lo oímos.
      hale/preocupado: ¿Lo oyen?
      penrose/alegre>explica: Ronca usted en morse.
      iris>piensa: El Cuervo cuenta dónde duerme Hale. Si fuera Hale, no gastaría luz en eso.
      iris/serio: Y la noche del pudin, cuando dio las once, estaba conmigo mirando el pudin.`);
    j.hecho("hale");
    await j.dice(`
      hale/serio: ¿Me acaba de descartar?
      iris/alegre: Con cariño.`);
  } },
  { id: "cancion", titulo: "La canción de Joe", acto: 2, hoja: "radio", async va(j) {
    await j.pagina("radio", { iris: [-1.6, 1], tilly: [1.4, -1, "baila"] });
    await j.dice(`
      * tema radio
      tilly/alegre: A las diez y media pongo música para los barcos. Está prohibidísimo, así que tú no la oyes.
      iris/alegre: No la oigo. Me gusta mucho.
      tilly>explica: Mi hermano Joe va en el Reina Carlota. Si suena esta canción, sabe que estoy bien. Si no suena, sabe que me han pillado.`);
    await j.busca({ titulo: "Espera con Tilly a las once y siete", basta: ["cajon"], cosas: {
      cajon: `tilly/alegre: Esta es su carta. Dice: «He cantado la tuya a toda la cubierta. Han pedido que pare».
        iris/alegre: ¿Canta mal?
        tilly/risa: Canta fatal. Es lo mejor que tiene.`,
      mapa: `iris: Hay un alfiler con una cinta azul.
        tilly: Ese es Joe. Lo muevo yo, que así va más despacio.`,
      disco: `tilly: La aguja la cambio cada noche. Es lo más parecido que tengo a un vicio.`,
    } });
    await j.dice(`
      * tema nada
      * suena morse
      tilly/serio>teclea: Las once y siete. Ahí está. Chist.
      : Tilly copia letra a letra, con las dos manos. Iris la mira. Nadie puede transmitir y copiar a la vez.`);
    j.hecho("tilly");
    await j.dice(`
      tilly>encoge: ¿Qué miras?
      iris/alegre: Nada. Que me alegro.`);
  } },
  { id: "pasillo", titulo: "Sombras en la escalera", acto: 2, hoja: "pasillo", async va(j) {
    await j.pagina("pasillo", { iris: [-4, 1, "piensa"] });
    await j.dice(`
      : La noche siguiente, Iris se quedó a oscuras en el pasillo. Desde allí se veía la escalera.
      iris: Diez minutos antes de las once.`);
    const mira = async (k: string, g: string, ops: string[], bien: number, mal: string, si: string): Promise<void> => { j.T.calla(); await j.haz("sombra", k); if (g) await j.T.dice(g); for (;;) { const r = await j.elige("iris/serio: ¿Quién es?", ops, bien); if (r === bien) break; await j.dice(mal); } await j.dice(si); };
    await mira("abney", "", ["La señora Abney", "Tilly", "El profesor Penrose"], 0, "iris>piensa: No. Lleva cofia y un cubo, y baja despacio. Mira otra vez.", `
      iris: La señora Abney, con el cubo vacío. Baja del palomar y cierra la puerta.`); j.hecho("abney");
    await mira("penrose", `
      * suena reloj
      * espera 1.2
      : Las once. En el piso de abajo, alguien susurra: «No te pongas así. Te he calentado yo».`, ["Finch", "El profesor Penrose", "Hale"], 1, "iris>piensa: Alto, con dos mechones y hablándole a una tetera. Solo hay uno.", `
      iris/alegre: El profesor. Sigue perdiendo la discusión.`); j.hecho("penrose");
    await mira("gorra", `
      * suena hoja
      : Y al mismo tiempo, arriba, otra sombra sube hacia el tejado.`, ["Hale", "Finch", "No se puede saber"], 2, "iris>piensa: Solo se ve una gorra y un papel bajo el brazo. En esta casa hay dos gorras.", `
      iris/serio: Una gorra. Un papel doblado bajo el brazo. En esta casa hay dos gorras.`); j.hecho("gorra");
    await j.dice(`
      : Cuando Iris llegó al último escalón, la puerta del tejado estaba cerrada con llave.`);
  } },
  { id: "orden", titulo: "El comandante ordena", acto: 2, hoja: "biblioteca:dia", mision: "cc7", async va(j) {
    await j.pagina("biblioteca:dia", { iris: [-1.8, 1], penrose: [3.1, -1], hale: [1, -1, "lleva"] });
    if (j.S.data.done <= 6 || j.relee) {
      await j.dice(`
        hale/alegre: He adelantado trabajo. He ordenado las tiras yo mismo.
        penrose/preocupado: ¿Con la máquina?
        hale/serio: Con la máquina. Y ha quedado al revés. Será cosa suya.
        penrose>encoge: La máquina hace lo que le dicen, comandante. Es su único defecto.`);
      await j.reto("orden");
      await j.dice(`
        hale/serio: Era una resta.
        iris/alegre: Casi siempre es una resta.`);
    }
    await j.mision("cc7");
  } },
  { id: "dilema", titulo: "Dos barcos", acto: 2, hoja: "mapas", mision: "cc8", async va(j) {
    await j.pagina("mapas", { penrose: [-3.3, 1], iris: [-1.5, 1], hale: [1.3, -1, "atras"] });
    await j.mision("cc8");
    if (!j.x("aviso") || j.relee) {
      await j.dice(`
        iris>piensa: Hay que avisar a los dos.
        hale/serio: No.
        penrose/serio>explica: Si los dos esquivan la misma noche, el Cuervo sabrá que lo leemos. Cambiará la clave y volveremos a estar sordos.
        hale/serio: Puedo mover uno. Solo uno, y con una excusa.
        * tilly entra 3.5 -1
        tilly/preocupado: El Reina Carlota lleva el correo, las medicinas y a mi hermano.
        hale/serio: El Santa Rita lleva harina para una ciudad entera.
        iris/preocupado: ¿Y quién lo decide?
        hale/preocupado: Yo llevo un año decidiéndolo. Hoy se lo pido a usted.`);
      const r = await j.arrastra({ ruta: ["carlota", "rita"], aviso: "Elige a cuál avisar: sácalo de la ruta de los alfileres" }), a = r === 1 ? "rita" : "carlota"; j.pone("aviso", a); j.aviso = a;
      for (;;) {
        const e = await j.elige("hale/serio: Ahora, la excusa. ¿Cómo se ha enterado ese barco?", ["Un avión lo vio todo de casualidad", "Un pesquero avisó por radio", "No hace falta dar explicaciones"]); if (e < 2) { j.pone("excusa", e ? "pesquero" : "avion"); break; }
        await j.dice("penrose>explica: Un barco que acierta sin motivo es un telegrama para el Cuervo. Necesita una casualidad. Las casualidades hay que fabricarlas.");
      }
      await j.dice(j.x("excusa") === "pesquero" && !j.relee ? "hale: Un pesquero. Le pondremos nombre y hasta gato." : "hale: Un avión que pasaba por ahí. Pasará esta tarde, para que alguien lo vea.");
    }
    const c = (j.aviso || j.x("aviso")) !== "rita"; await j.haz("vuelve", c ? "rita" : "carlota");
    await j.dice(`
      * suena ola
      : El jueves, el ${c ? "Reina Carlota" : "Santa Rita"} llegó sin un rasguño. El ${c ? "Santa Rita" : "Reina Carlota"} volvió a puerto el sábado, con un agujero en la proa y la tripulación entera, helada y viva.
      : Hale contó a los hombres en el muelle. Luego los contó otra vez.
      ${c ? "tilly: Gracias. No sé si se puede dar las gracias por esto." : "tilly/serio: Joe dice que el agua estaba fría. Que no es culpa tuya. Yo también lo digo."}
      iris/preocupado: ¿Cómo duerme usted, comandante?
      hale/serio: En el despacho del este. Mal.
      : Esa noche Tilly puso la canción dos veces.`);
  } },
];
