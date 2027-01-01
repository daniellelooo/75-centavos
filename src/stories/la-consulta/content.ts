// La consulta: San José, California, 1974. Hace tres años un hombre saltó del vuelo 214 con doscientos mil dólares.
// Quedan cuarenta mil tarjetas perforadas, un lenguaje de preguntas recién inventado y una mecanógrafa nueva.
// Aquí van las doce consultas (lección, encargo, pistas, corrector). Las páginas del cómic están en src/tinta/scenes.
import type { StoryContent, StoryMission } from "../types";
import { sqlCheck } from "../../game/sandbox-sql";
import { billetes, llamadas, pasajeros, tocadas, turnos, viajes } from "./data";

const STARTER = "-- Escribe tu consulta debajo\n";
const PASAJEROS = "pasajeros (asiento, nombre, pago, trayecto, maletas)";
const LLAMADAS = "llamadas (hora, quien, dice)";
const BILLETES = "billetes (serie, valor, ciudad)";
const BILLETES_4 = "billetes (serie, valor, ciudad, parada)";
const EMPLEADOS = "empleados (ficha, nombre, puesto)";
const TURNOS = "turnos (ficha, lugar)";
const VIAJES = "viajes (empleado, parada)";

const sqlMission = (m: Omit<StoryMission, "sandbox" | "starter" | "capture" | "check"> & { ok: string; starter?: string; sql: NonNullable<StoryMission["sql"]> }): StoryMission => {
  const { ok, ...rest } = m;
  return { sandbox: "sql", starter: STARTER, capture: [], check: sqlCheck({ ordered: m.sql.ordered, ok }), ...rest };
};

const MISSIONS: StoryMission[] = [
  // ---------------------------------------------------------------- Acto 1
  sqlMission({
    id: "lc1", act: 1, giver: "fenton", title: "Quién iba en ese avión", concept: "SELECT ... FROM",
    briefing: [
      { who: "fenton", text: "Dígale qué columnas quiere y de qué montón salen. Nada más. Ella hace el resto.", mood: "alegre" },
      { who: "nora", text: "El asiento y el nombre. Del montón de pasajeros." },
    ],
    debrief: [
      { who: "pat", text: "Cuatro segundos. A mí me cuesta más ponerme las gafas.", mood: "sorpresa" },
    ],
    lesson: {
      title: "Pedir columnas",
      body: "Una tabla es un montón de tarjetas iguales: cada tarjeta es una fila y cada casilla, una columna. Con `SELECT` dices qué columnas quieres ver, separadas por comas, y con `FROM` de qué tabla salen. La respuesta es otra tabla, con las columnas en el orden en que las pediste.",
      example: "SELECT puerta, hora\nFROM salidas;",
    },
    task: "Imprime las columnas `asiento` y `nombre`, en ese orden, de la tabla `pasajeros`.",
    borrowed: [PASAJEROS], cases: pasajeros,
    sql: { solution: "SELECT asiento, nombre FROM pasajeros", ordered: false },
    ok: "Diez pasajeros, diez asientos.",
    hints: [
      "Empieza por `SELECT` y el nombre de la primera columna: `asiento`.",
      "Entre columna y columna va una coma, pero después de la última no. Luego `FROM` y el nombre de la tabla.",
      "SELECT asiento, nombre\nFROM pasajeros;",
    ],
  }),
  sqlMission({
    id: "lc2", act: 1, giver: "pat", title: "La ficha del 18C", concept: "* y WHERE",
    briefing: [
      { who: "pat", text: "Quieren la tarjeta entera, con todos sus campos. Pero solo la de ese asiento.", mood: "serio" },
      { who: "nora", text: "Todas las columnas. Donde el asiento sea el 18C." },
    ],
    debrief: [
      { who: "pat", text: "Ahí lo tienes. Un hombre entero en cinco casillas.", mood: "serio" },
    ],
    lesson: {
      title: "Quedarse con unas filas",
      body: "El asterisco `*` quiere decir «todas las columnas». `WHERE` pone una condición y solo pasan las filas que la cumplen. Los textos van entre comillas simples y escritos igual que en la tarjeta, mayúsculas incluidas; los números van sin comillas.",
      example: "SELECT *\nFROM maletas\nWHERE color = 'VERDE';",
    },
    task: "Imprime todas las columnas de `pasajeros`, pero solo de la fila cuyo `asiento` es `'18C'`.",
    borrowed: [PASAJEROS], cases: pasajeros,
    sql: { solution: "SELECT * FROM pasajeros WHERE asiento = '18C'", ordered: false },
    ok: "Una fila. La que todos buscan.",
    hints: [
      "Con `SELECT *` salen todas las columnas. Después, `FROM pasajeros`, como antes.",
      "La condición va al final: `WHERE`, la columna, el signo `=` y el valor. `18C` es un texto: necesita comillas simples.",
      "SELECT *\nFROM pasajeros\nWHERE asiento = '18C';",
    ],
  }),
  sqlMission({
    id: "lc3", act: 1, giver: "fenton", title: "Los que no piensan volver", concept: "AND / OR",
    briefing: [
      { who: "fenton", text: "Dos condiciones. Con AND hacen falta las dos. Con OR basta con una.", mood: "normal" },
      { who: "nora", text: "Efectivo y sin maletas. Las dos." },
    ],
    debrief: [
      { who: "pat", text: "Dos tarjetas. Y una la conozco.", mood: "sorpresa" },
    ],
    lesson: {
      title: "Dos condiciones a la vez",
      body: "En un `WHERE` caben varias condiciones. Con `AND` la fila pasa si cumple las dos; con `OR`, si cumple al menos una. Cada condición se escribe completa: columna, signo y valor.",
      example: "SELECT hora, puerta\nFROM salidas\nWHERE destino = 'RENO' AND retraso > 30;",
    },
    task: "De `pasajeros`, imprime `asiento` y `nombre` de quienes cumplen las dos cosas: su `pago` es `'EFECTIVO'` y sus `maletas` son `0`.",
    borrowed: [PASAJEROS], cases: pasajeros,
    sql: { solution: "SELECT asiento, nombre FROM pasajeros WHERE pago = 'EFECTIVO' AND maletas = 0", ordered: false },
    ok: "Dos personas viajaban así aquella tarde.",
    hints: [
      "Primero lo que ya sabes: `SELECT asiento, nombre FROM pasajeros WHERE` y la primera condición.",
      "Une las dos condiciones con `AND`. `'EFECTIVO'` lleva comillas porque es texto; el `0` no, porque es un número.",
      "SELECT asiento, nombre\nFROM pasajeros\nWHERE pago = 'EFECTIVO' AND maletas = 0;",
    ],
  }),
  sqlMission({
    id: "lc4", act: 1, giver: "pat", title: "La última llamada", concept: "ORDER BY y LIMIT",
    briefing: [
      { who: "pat", text: "A Grady se le cayeron al suelo. Están todas, pero en el orden en que las recogió: ninguno.", mood: "serio" },
      { who: "nora", text: "De la más tarde a la más temprana. Y solo la primera." },
    ],
    debrief: [
      { who: "pat", text: "Nora. ¿Por qué no lees lo que pone?", mood: "preocupado" },
    ],
    lesson: {
      title: "Ordenar y quedarse con la primera",
      body: "`ORDER BY` ordena el resultado por una columna: de menor a mayor, o al revés si añades `DESC`. `LIMIT` corta la lista y deja solo las primeras filas. El orden de las piezas es siempre el mismo: `SELECT`, `FROM`, `WHERE`, `ORDER BY`, `LIMIT`.",
      example: "SELECT nombre, peso\nFROM maletas\nORDER BY peso DESC\nLIMIT 3;",
    },
    task: "De `llamadas`, imprime `hora` y `quien` de la última llamada del vuelo: ordena por `hora`, de la más tarde a la más temprana, y quédate solo con `1` fila.",
    borrowed: [LLAMADAS], cases: llamadas,
    sql: { solution: "SELECT hora, quien FROM llamadas ORDER BY hora DESC LIMIT 1", ordered: true },
    ok: "Las 20:11. Dos minutos antes del salto.",
    hints: [
      "Sin `WHERE` esta vez. Después de `FROM llamadas` va `ORDER BY` y la columna por la que ordenas.",
      "`ORDER BY hora` pone primero la más temprana. Para darle la vuelta, añade `DESC`. Y al final, `LIMIT 1`.",
      "SELECT hora, quien\nFROM llamadas\nORDER BY hora DESC\nLIMIT 1;",
    ],
  }),
  // ---------------------------------------------------------------- Acto 2
  sqlMission({
    id: "lc5", act: 2, giver: "pat", title: "Dónde aparece el dinero", concept: "DISTINCT",
    briefing: [
      { who: "pat", text: "Quince telegramas de quince bancos. Cada uno con su billete, su ciudad y su disgusto.", mood: "normal" },
      { who: "nora", text: "Solo las ciudades. Y cada una, una vez." },
    ],
    debrief: [
      { who: "pat", text: "Seis ciudades. Y ninguna tiene playa. Qué forma de desperdiciar un botín.", mood: "alegre" },
    ],
    lesson: {
      title: "Sin repetir",
      body: "Si una columna tiene valores repetidos, el resultado también los repite. `SELECT DISTINCT` deja cada valor una sola vez. Se escribe justo después de `SELECT`, antes de la columna.",
      example: "SELECT DISTINCT color\nFROM maletas;",
    },
    task: "De `billetes`, imprime la columna `ciudad` sin que se repita ninguna.",
    borrowed: [BILLETES], cases: billetes,
    sql: { solution: "SELECT DISTINCT ciudad FROM billetes", ordered: false },
    ok: "Seis ciudades para quince billetes.",
    hints: [
      "Empieza con `SELECT ciudad FROM billetes`: verás quince filas, con ciudades repetidas.",
      "Pon `DISTINCT` entre `SELECT` y `ciudad`.",
      "SELECT DISTINCT ciudad\nFROM billetes;",
    ],
  }),
  sqlMission({
    id: "lc6", act: 2, giver: "fenton", title: "Cuánto ha gastado", concept: "COUNT, SUM, AVG y AS",
    briefing: [
      { who: "fenton", text: "Ya no quiere ver tarjetas: quiere una cuenta. Cuántas hay, cuánto suman, cuánto vale una de media.", mood: "normal" },
      { who: "nora", text: "Tres números. Y cada uno con su nombre, para no confundirlos." },
    ],
    debrief: [
      { who: "pat", text: "Seiscientos dólares en tres años. Yo gasto más en lápices.", mood: "sorpresa" },
    ],
    lesson: {
      title: "Muchas filas, un número",
      body: "Las funciones de resumen leen muchas filas y devuelven un solo número: `COUNT(*)` cuenta filas, `SUM(columna)` suma una columna y `AVG(columna)` calcula la media. Con `AS` le pones nombre a la columna que sale. Se pueden pedir varias a la vez, separadas por comas.",
      example: "SELECT COUNT(*) AS bultos, SUM(peso) AS kilos\nFROM maletas;",
    },
    task: "Resume `billetes` en una fila con tres columnas: cuántos hay (`cuantos`), la suma de `valor` (`total`) y la media de `valor` (`media`), en ese orden.",
    borrowed: [BILLETES], cases: billetes,
    sql: { solution: "SELECT COUNT(*) AS cuantos, SUM(valor) AS total, AVG(valor) AS media FROM billetes", ordered: false },
    ok: "Quince billetes, seiscientos dólares, cuarenta de media.",
    hints: [
      "La primera columna es `COUNT(*) AS cuantos`. Las otras dos siguen el mismo molde, con `SUM` y `AVG`.",
      "`SUM(valor) AS total` y `AVG(valor) AS media`. Las tres separadas por comas, y al final `FROM billetes`.",
      "SELECT COUNT(*) AS cuantos,\n       SUM(valor) AS total,\n       AVG(valor) AS media\nFROM billetes;",
    ],
  }),
  sqlMission({
    id: "lc7", act: 2, giver: "fenton", title: "La consulta de Grady", concept: "GROUP BY", kind: "fix",
    briefing: [
      { who: "fenton", text: "No está mal escrita. Está mal pensada: cuenta todo junto y le pone el nombre de una ciudad cualquiera.", mood: "serio" },
      { who: "nora", text: "Le falta hacer montones antes de contar." },
    ],
    debrief: [
      { who: "pat", text: "Seis montones. Reno gana, pero no corre sola.", mood: "normal" },
    ],
    lesson: {
      title: "Un montón por cada valor",
      body: "`GROUP BY` junta en un montón las filas que tienen el mismo valor en una columna, y los resúmenes se calculan una vez por montón. Sin él, `COUNT(*)` cuenta todas las filas juntas. Va después de `FROM` (y de `WHERE`, si lo hay).",
      example: "SELECT color, COUNT(*) AS bultos\nFROM maletas\nGROUP BY color;",
    },
    task: "Arregla la consulta de Grady: tiene que salir una fila por `ciudad`, con su nombre y cuántos billetes aparecieron en ella (`cuantos`).",
    starter: "-- Consulta de GRADY. No tocar.\nSELECT ciudad, COUNT(*) AS cuantos\nFROM billetes;",
    borrowed: [BILLETES], cases: billetes,
    sql: { solution: "SELECT ciudad, COUNT(*) AS cuantos FROM billetes GROUP BY ciudad", ordered: false },
    ok: "Ahora sí: una fila por ciudad.",
    hints: [
      "Las dos primeras líneas están bien. Ejecútala tal cual y mira cuántas filas salen: una sola.",
      "Falta una línea al final que diga por qué columna se hacen los montones. Cuidado con el punto y coma: va detrás de esa línea.",
      "SELECT ciudad, COUNT(*) AS cuantos\nFROM billetes\nGROUP BY ciudad;",
    ],
  }),
  sqlMission({
    id: "lc8", act: 2, giver: "fenton", title: "Una costumbre", concept: "HAVING",
    briefing: [
      { who: "fenton", text: "WHERE mira tarjetas sueltas. Usted quiere mirar montones ya hechos. Eso es HAVING.", mood: "normal" },
      { who: "nora", text: "Las ciudades con tres o más." },
    ],
    debrief: [
      { who: "pat", text: "Cuatro. Espera. Yo he visto ese dibujo.", mood: "sorpresa" },
    ],
    lesson: {
      title: "Filtrar montones",
      body: "`WHERE` decide qué filas entran antes de agrupar. `HAVING` decide qué montones se quedan después, y por eso puede usar los resúmenes: `COUNT(*)`, `SUM`, `AVG`. Va justo detrás de `GROUP BY`. `>=` significa «mayor o igual».",
      example: "SELECT color, SUM(peso) AS kilos\nFROM maletas\nGROUP BY color\nHAVING SUM(peso) > 100;",
    },
    task: "Imprime `ciudad` y el número de billetes (`cuantos`) de cada ciudad, pero solo de las ciudades donde han aparecido `3` o más.",
    borrowed: [BILLETES], cases: billetes,
    sql: { solution: "SELECT ciudad, COUNT(*) AS cuantos FROM billetes GROUP BY ciudad HAVING COUNT(*) >= 3", ordered: false },
    ok: "Cuatro ciudades. Tres veces ya no es casualidad.",
    hints: [
      "Empieza con la consulta que acabas de arreglar: `SELECT ciudad, COUNT(*) AS cuantos FROM billetes GROUP BY ciudad`.",
      "Después de `GROUP BY ciudad` va `HAVING` con la condición sobre el montón: `COUNT(*) >= 3`.",
      "SELECT ciudad, COUNT(*) AS cuantos\nFROM billetes\nGROUP BY ciudad\nHAVING COUNT(*) >= 3;",
    ],
  }),
  // ---------------------------------------------------------------- Acto 3
  sqlMission({
    id: "lc9", act: 3, giver: "pat", title: "Aquella noche", concept: "JOIN ... ON",
    briefing: [
      { who: "pat", text: "En una caja, quién es cada ficha. En otra, dónde le tocó trabajar. Las dos llevan el número de ficha.", mood: "normal" },
      { who: "nora", text: "Entonces cada tarjeta de turno puede encontrar a su dueño." },
    ],
    debrief: [
      { who: "pat", text: "Cabina, pasillo, torre y mostrador. Todos en su sitio.", mood: "normal" },
    ],
    lesson: {
      title: "Enganchar dos tablas",
      body: "`JOIN` une dos tablas fila con fila. `ON` dice qué columna tiene que coincidir para que dos filas se enganchen. Como las dos tablas pueden tener columnas con el mismo nombre, se escribe de cuál es cada una: `tabla.columna`.",
      example: "SELECT maletas.color, vuelos.destino\nFROM maletas\nJOIN vuelos ON maletas.vuelo = vuelos.numero;",
    },
    task: "Une `turnos` con `empleados` por la columna `ficha`. Imprime `empleados.nombre` y `turnos.lugar`, en ese orden.",
    borrowed: [EMPLEADOS, TURNOS], cases: turnos,
    sql: { solution: "SELECT empleados.nombre, turnos.lugar FROM turnos JOIN empleados ON turnos.ficha = empleados.ficha", ordered: false },
    ok: "Cinco turnos, cinco nombres.",
    hints: [
      "Primero qué quieres ver: `SELECT empleados.nombre, turnos.lugar`. Después `FROM turnos`.",
      "`JOIN empleados ON` y las dos columnas que tienen que coincidir: `turnos.ficha = empleados.ficha`.",
      "SELECT empleados.nombre, turnos.lugar\nFROM turnos\nJOIN empleados ON turnos.ficha = empleados.ficha;",
    ],
  }),
  sqlMission({
    id: "lc10", act: 3, giver: "fenton", title: "La silla vacía", concept: "LEFT JOIN e IS NULL",
    briefing: [
      { who: "fenton", text: "JOIN se olvida de quien no encuentra pareja. LEFT JOIN no: lo deja en la mesa, con el sitio de al lado vacío.", mood: "normal" },
      { who: "nora", text: "Pues quiero ver los sitios vacíos." },
    ],
    debrief: [
      { who: "pat", text: "Tres nombres. Tres personas que no estaban donde creíamos.", mood: "serio" },
    ],
    lesson: {
      title: "Ver a quien falta",
      body: "`LEFT JOIN` conserva todas las filas de la primera tabla, aunque no tengan pareja en la segunda; el hueco se rellena con `NULL`, que significa «aquí no hay nada». Para buscar huecos se usa `IS NULL`, porque `= NULL` nunca se cumple.",
      example: "SELECT vuelos.numero\nFROM vuelos\nLEFT JOIN maletas ON vuelos.numero = maletas.vuelo\nWHERE maletas.vuelo IS NULL;",
    },
    task: "Imprime `empleados.nombre` de quienes no tienen ningún turno aquella noche: parte de `empleados`, une `turnos` por `ficha` con `LEFT JOIN` y quédate con las filas donde `turnos.ficha` está vacía.",
    borrowed: [EMPLEADOS, TURNOS], cases: turnos,
    sql: { solution: "SELECT empleados.nombre FROM empleados LEFT JOIN turnos ON empleados.ficha = turnos.ficha WHERE turnos.ficha IS NULL", ordered: false },
    ok: "Los que faltaban en la lista.",
    hints: [
      "Esta vez la tabla que manda es `empleados`: va en el `FROM`. Detrás, `LEFT JOIN turnos ON` y la ficha de cada una.",
      "Cuando alguien no tiene turno, `turnos.ficha` queda vacía. La condición es `WHERE turnos.ficha IS NULL`.",
      "SELECT empleados.nombre\nFROM empleados\nLEFT JOIN turnos ON empleados.ficha = turnos.ficha\nWHERE turnos.ficha IS NULL;",
    ],
  }),
  sqlMission({
    id: "lc11", act: 3, giver: "pat", title: "El agujero tapado", concept: "UPDATE ... SET ... WHERE",
    briefing: [
      { who: "pat", text: "El agujero de debajo del celo dice RENO. El de encima, DENVER. Devuélvele lo que le quitaron.", mood: "serio" },
      { who: "nora", text: "Solo a esa. A la L-0418." },
    ],
    debrief: [
      { who: "pat", text: "Una tarjeta. Solo una. Ya eres mejor que Grady.", mood: "alegre" },
    ],
    lesson: {
      title: "Corregir un dato",
      body: "`UPDATE` cambia datos que ya están en la tabla: dices la tabla, la columna y su valor nuevo con `SET`, y qué filas se cambian con `WHERE`. Sin `WHERE` se cambian todas. No imprime nada: para ver el resultado hay que preguntar después.",
      example: "UPDATE maletas\nSET color = 'VERDE'\nWHERE numero = 88;",
    },
    task: "En la tabla `billetes`, cambia la columna `parada` a `'RENO-27'`, solo en la fila cuya `serie` es `'L-0418'`.",
    borrowed: [BILLETES_4], cases: tocadas,
    sql: { solution: "UPDATE billetes SET parada = 'RENO-27' WHERE serie = 'L-0418'", ordered: true, verify: "SELECT serie, parada FROM billetes ORDER BY serie" },
    ok: "La L-0418 vuelve a decir la verdad.",
    hints: [
      "Aquí no hay `SELECT`. Empieza con `UPDATE billetes`.",
      "Después `SET parada =` y el valor nuevo entre comillas. Y antes de ejecutar, el `WHERE` con la serie, o las cambiarás todas.",
      "UPDATE billetes\nSET parada = 'RENO-27'\nWHERE serie = 'L-0418';",
    ],
  }),
  sqlMission({
    id: "lc12", act: 3, giver: "fenton", title: "Quién estaba allí", concept: "JOIN + GROUP BY + ORDER BY",
    briefing: [
      { who: "fenton", text: "No le tiemble la mano. Ya sabe hacer cada trozo. Solo falta ponerlos en fila.", mood: "alegre" },
      { who: "nora", text: "Enganchar. Amontonar. Ordenar. Y que lo diga ella." },
    ],
    debrief: [
      { who: "pat", text: "Ahí viene. Callaos todos.", mood: "serio" },
    ],
    lesson: {
      title: "Todo junto",
      body: "Una consulta larga se escribe en orden: qué quieres ver (`SELECT`), de dónde sale (`FROM` y `JOIN ... ON`), qué montones haces (`GROUP BY`) y cómo lo ordenas (`ORDER BY`). El nombre que pones con `AS` también sirve para ordenar.",
      example: "SELECT vuelos.destino, COUNT(*) AS bultos\nFROM maletas\nJOIN vuelos ON maletas.vuelo = vuelos.numero\nGROUP BY vuelos.destino\nORDER BY bultos DESC;",
    },
    task: "Une `billetes` con `viajes` por la columna `parada`. Imprime `viajes.empleado` y cuántos billetes le coinciden (`veces`), una fila por empleado, de más a menos.",
    borrowed: [BILLETES_4, VIAJES], cases: viajes,
    sql: { solution: "SELECT viajes.empleado, COUNT(*) AS veces FROM billetes JOIN viajes ON billetes.parada = viajes.parada GROUP BY viajes.empleado ORDER BY veces DESC", ordered: true },
    ok: "La máquina ya tiene un nombre.",
    hints: [
      "Ve por partes: `SELECT viajes.empleado, COUNT(*) AS veces`, `FROM billetes` y el `JOIN viajes ON` con la `parada` de cada tabla.",
      "Falta un montón por persona, `GROUP BY viajes.empleado`, y el orden de más a menos, `ORDER BY veces DESC`.",
      "SELECT viajes.empleado, COUNT(*) AS veces\nFROM billetes\nJOIN viajes ON billetes.parada = viajes.parada\nGROUP BY viajes.empleado\nORDER BY veces DESC;",
    ],
  }),
];

export const CONTENT: StoryContent = {
  intro: [
    { who: "narrador", text: "24 de noviembre de 1971. Un hombre de traje oscuro ocupa el asiento 18C del vuelo 214." },
    { who: "narrador", text: "Pide doscientos mil dólares, dos paracaídas y la escalera de cola abierta. A las 20:13 salta en plena noche." },
    { who: "narrador", text: "Deja un nombre falso, una corbata y un asiento vacío." },
    { who: "narrador", text: "San José, octubre de 1974. Un cuarto sin ventana, cuarenta mil tarjetas y un caso que se cierra el 31 de diciembre." },
    { who: "pat", text: "Bienvenida al cuarto sin ventana. La ventana es esa. La dibujé yo.", mood: "alegre" },
  ],
  acts: [
    {
      n: 1, title: "El hombre del 18C", date: "Octubre de 1974",
      opening: [
        { who: "narrador", text: "Continental de Máquinas Contables, planta baja, al fondo. Un cuarto sin ventana." },
        { who: "narrador", text: "Tres personas, cuarenta mil tarjetas y un caso que se cierra el 31 de diciembre." },
      ],
    },
    {
      n: 2, title: "Billetes marcados", date: "Noviembre de 1974",
      opening: [
        { who: "narrador", text: "Llueve sobre San José por primera vez en ocho meses." },
        { who: "narrador", text: "El banco anotó la serie de cada billete. En tres años han vuelto a aparecer quince. De uno en uno." },
      ],
    },
    {
      n: 3, title: "La silla vacía", date: "Diciembre de 1974",
      opening: [
        { who: "narrador", text: "Faltan dos semanas para cerrar el caso. Falta al menos una tarjeta." },
        { who: "narrador", text: "Y falta alguien en una lista. Todavía no saben quién." },
      ],
    },
  ],
  missions: MISSIONS,
  ending: [
    { who: "narrador", text: "Enero de 1975. La empresa les da un cuarto con ventana. De las de verdad." },
    { who: "pat", text: "Da al aparcamiento. Es preciosa.", mood: "alegre" },
    { who: "fenton", text: "Falta ponerle nombre al lenguaje. Algo corto. Lo van a escribir muchas veces.", mood: "alegre" },
    { who: "nora", text: "La aerolínea me ofrece volver. Con disculpas. Pero me quedo: aquí, por fin, contestan.", mood: "alegre" },
    { who: "narrador", text: "Medio siglo después, aquel lenguaje sigue respondiendo en casi todas partes. Le da igual quién pregunte. Solo mira si la pregunta está bien hecha." },
  ],
};
