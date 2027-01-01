# La consulta (1974): guion y decisiones

Novela gráfica de tinta. Todo es ficticio; se inspira en un secuestro aéreo de 1971 y en el lenguaje de consultas que
nació en San José en 1974. Se juega en `/la-consulta/` (código en `src/tinta/`, textos y misiones en
`src/stories/la-consulta/`).

**Tema**: que te escuchen. A Nora no la creyó nadie en 1971. Halston avisó tres veces de un fallo del avión y nadie lo
leyó: él robó un avión para que miraran; ella aprendió a preguntar mejor. «A la máquina le da igual quién pregunta. Solo
mira si la pregunta está bien hecha.»

## Reparto
- **Nora Salas**, 29. La jugadora. Mecanógrafa nueva; era la azafata del vuelo 214 y lo oculta hasta el final del acto 1.
- **Pat Duarte**, 50. Dueña de las cuarenta mil tarjetas. Sarcástica. Dibujó en papel la única ventana del cuarto.
- **Dr. Fenton**, 63. Inventó el lenguaje de preguntas. Calvo redondo, mechones blancos, pajarita.
- **Halston**, 54. Director de Aerolíneas Pacífico. Encantador. Paraguas siempre, corbata de clip. Es el hombre del 18C.
- **Inspectora Ibarra**, 45. Seguros Meridiano. Boina, gabardina, caramelo de palo. Cierra el caso el 31 de diciembre.
- **Grady**, 48. Jefe de Proceso de Datos: «seis semanas». Pista falsa. Coartada: concurso de chachachá en Fresno.
- **El hombre del 18C**: traje oscuro, gafas negras, solo silueta. Viajó como **L. ASHTON** (las siete letras de HALSTON).
- De oídas: **capitán Brandt** (se jubiló y compró un barco) y **Mateo Ruiz**, mecánico (asiento 4B, vive en Alaska).

## Pistas justas contra Halston (todas visibles antes del final)
1. «Pidió café con dos de azúcar y dio las gracias»: no está en ningún informe; solo lo sabían Nora y él (lc2).
2. Cojea más cuando llueve; «del esquí». El paraguas le hace de bastón (lc2, lc5, lc11).
3. Corbata de clip, como la que quedó en el asiento: «veinte años de uniforme» (lc5).
4. Huellas mojadas en el archivo: un zapato, otro que arrastra y un punto redondo, la punta del paraguas (lc8).
5. Hay cuatro llaves del archivo: Pat, Fenton, Grady y dirección (lc8).
6. Dice que pasó la noche en la torre; la lista de turnos pone ahí a LOMAX (lc9). No tiene turno (lc10).
7. Gira la taza roja para no beber por el desportillado, sin mirarla: ya había bebido de ella (lc11).
8. L. ASHTON es un anagrama de HALSTON (desde lc1).

## Actos
**Prólogo** (24 de noviembre de 1971, rojo y azul noche). El vuelo 214, el hombre del 18C, doscientos mil dólares, un
salto.
**1. El hombre del 18C** (octubre de 1974, mostaza y teja). Nora llega «seis semanas» al cuarto sin ventana. Grady
resume el caso de memoria y se equivoca; las tarjetas no. Giro: la última persona que habló con él es N. SALAS: Nora.
«Yo le serví el café.» Deducción: tres pistas de que conocía el avión por dentro. «Era uno de los nuestros.»
**2. Billetes marcados** (noviembre, mostaza y petróleo). Halston pasa a saludar: «¿Billetes? Creí que se los había
llevado el río.» Los billetes aparecen donde para la ruta de los martes de la propia aerolínea. La noche del 12 alguien
entra en el archivo con llave y se lleva la tarjeta 0042, la del billete L-0418: huellas mojadas de un zapato, de otro
que arrastra y un punto redondo. Deducción: descartar a Ruiz, a Brandt y a Nora. «Queda Grady.» Halston: «En esa ruta
van cientos. Yo mismo, cada martes.»
**3. La silla vacía** (diciembre, rojo y azul noche). Halston dice por teléfono que aquella noche estaba en la torre; el
JOIN pone allí a LOMAX. El LEFT JOIN deja tres sillas vacías: GRADY, HALSTON y RUIZ. La 0042 vuelve con un agujero
tapado con celo: decía RENO y ahora dice DENVER. Nora la corrige con UPDATE y WHERE. Halston gira la taza desportillada
sin mirarla, igual que en 1971. Ante seis directivos la máquina saca el nombre letra a letra; todos miran a Grady y la
primera letra es una H. Trece de quince. Careo con pruebas, anagrama (L. ASHTON) y se sienta por primera vez en toda la
historia: avisó tres veces de que esa escalera se abría en vuelo y nadie lo leyó. «Si nadie lee, que miren.» Nora, a
quien tampoco escucharon: «Preguntar otra vez. Mejor.» La coartada de Grady: concurso de chachachá en Fresno, cuarto
puesto.
**Epílogo** (enero de 1975, naranja y celeste). Una ventana de verdad, que da al aparcamiento. La aerolínea le escribe:
«Nos equivocamos. Su puesto la espera.» Ella: «No. Me quedo. Aquí por fin contestan.» La máquina pregunta «¿Y tú quién
eres?»: consola libre sobre la partida de quien juega, hecha tablas. «Lo que pasó de verdad.» Nora: «Yo soy inventada.
Las preguntas, no.» Contraportada con las cifras de la partida.

## Misiones
| id | concepto | la pregunta | además |
|---|---|---|---|
| lc1 | SELECT FROM | ¿Quién iba en ese avión? | buscar la caja en el cuarto |
| lc2 | * y WHERE | ¿Qué sabemos del 18C? | careo con Grady |
| lc3 | AND / OR | ¿Alguien más viajaba así? | predecir qué tarjetas quedan; tablero |
| lc4 | ORDER BY, LIMIT | ¿Quién habló con él por última vez? | deducción 1 |
| lc5 | DISTINCT | ¿Dónde ha aparecido el dinero? | |
| lc6 | COUNT, SUM, AVG, AS | ¿Cuánto ha gastado? | careo con Brandt |
| lc7 | GROUP BY | ¿Cuántos en cada ciudad? | arreglar la consulta de Grady |
| lc8 | HAVING | ¿Dónde tiene costumbre de ir? | predecir qué montones quedan; mapa; linterna en el archivo; deducción 2 |
| lc9 | JOIN ON | ¿Quién trabajó aquella noche? | |
| lc10 | LEFT JOIN, IS NULL | ¿Y quién no? | predecir quién se queda sin pareja |
| lc11 | UPDATE WHERE | Devolver a una tarjeta lo que le quitaron | tarjeta al trasluz; sospecha final |
| lc12 | JOIN + GROUP BY + ORDER BY | ¿Quién estaba allí cada vez? | seis directivos, letra a letra, careo final, anagrama |

## Mirada
Cómic impreso de los setenta: negro con pincel, dos tintas planas en trama por acto, papel crema. Nada de la maqueta ni
de la portada (ni figuras, ni luces, ni paneles, ni letras). Dos voces: rotulado a mano (personas) y teletipo (máquina).
La interfaz también es cómic y teletipo: fichas, cartelas, libreta de taquigrafía, teclas. Nada se lee por debajo de 14 px.

## Cómo está hecho
- **Imprenta** (`src/tinta/ink.ts`, `press.ts`, `stage.ts`): se dibuja en un lienzo de 1440 x 810 con tres planchas (negro, tinta
  cálida, tinta fría) y un programa de WebGL las imprime con su trama, su registro y su papel. Cambiar de acto es cambiar dos tintas.
- **Páginas** (`page.ts`, `scenes/kit.ts`): `comic(tema, paso de página, filas, viñetas)`. Los globos buscan sitio solos sin tapar
  caras. Las viñetas calladas se acercan despacio (`push`); la lluvia, el humo y los parpadeos van a once cuadros a propósito, los
  globos y la cámara a sesenta.
- **Consulta** (`play/consulta.ts`, `editor.ts`, `judge.ts`, `tropiezos.ts`): CodeMirror sobre papel continuo y SQLite de verdad en un
  Worker. `tropiezos.ts` explica el fallo con las palabras de lo que se ha escrito, no con el mensaje de SQLite, que a veces engaña
  (sin FROM dice «no such column»).
- **Mesa de tarjetas** (`play/trace.ts`, `mesa.ts`): `trace` ejecuta la consulta por partes y guarda qué filas pasan cada una; `mesa`
  lo representa con tarjetas que llevan los agujeros reales de su fila.
- **Guardado**: misiones, borradores y pistas en `eternal.la-consulta.v1` (común a todas las historias); paso, página a medias,
  tablero y sospechas en `eternal.la-consulta.tinta.v1`; opciones en `eternal.tinta.ajustes.v1`; la taza roja en `eternal.tazas.v1`.
  Si se cierra a medias se vuelve a la misma página, a la misma mentira del careo y al mismo papel. Las búsquedas y el mapa vuelven
  a su principio (son uno a siete toques).
- **Sonido** (`sound.ts`, `sound/`): todo por WebAudio, sin archivos. Temas de contrabajo, vibráfono y escobillas, voces de soplido
  para los globos y máquina, lluvia y avión de fondo. Medido con `tools/tinta/sonido.mjs`: temas entre -26,8 y -30,6 dBFS.
- **Dura** unos doce minutos si no se juega (ocho y medio de historia leída deprisa); con las doce consultas escritas a mano y los
  acertijos, alrededor de una hora. `tools/tinta/dura.mjs` lo mide.

## Direcciones útiles
`/la-consulta/?paso=<id>` empieza en un paso (ids en `src/tinta/story.ts`); `&hasta=<id>` para ahí; `&auto=1` se juega sola;
`&prisa=1` sin esperas; `&fallo=1` con una consulta mal antes de la buena; `&ritmo=3` más deprisa; `&puntos=1` menos resolución.
`?pagina=consulta&caso=lc5&tema=dos`, `?pagina=mesa&caso=lc7&tema=dos`, `?pagina=social`, `?pagina=lamina`, `?pagina=muestra`.

## Herramientas (`tools/tinta/`)
`play` la juega sola y avisa de errores; `mano` escribe las consultas tecla a tecla, con fallos; `fallos` lanza 180 consultas
equivocadas y enseña qué contesta cada una; `teclado` resuelve los acertijos sin ratón; `recarga` cierra a medias y comprueba
adónde se vuelve; `menus` abre pausa, libreta y opciones en cada clase de página y mira que todo siga donde estaba; `fps` mide cuadros y coste; `letra` busca textos por debajo de 14 px; `paginas` hace hojas de contacto
(`LETRA=1.28` con la letra enorme);
`piezas` y `clip` sacan la imagen social, la lámina y el clip de la portada; `dura`, `sonido`, `foto` y `tira`, lo que dicen.

## De dónde sale «Lo que pasó de verdad»
El secuestro (24 de noviembre de 1971, vuelo 305, asiento 18C, 36 pasajeros, 200.000 dólares, cuatro paracaídas, corbata de clip,
unos 5.800 dólares hallados por un niño en 1980, el FBI deja de dedicarle recursos en julio de 2016):
[FBI](https://www.fbi.gov/seattle/press-releases/2016/update-on-investigation-of-1971-hijacking-by-d.b.-cooper),
[Wikipedia](https://en.wikipedia.org/wiki/D._B._Cooper),
[Rolling Stone, sobre la azafata](https://www.rollingstone.com/culture/culture-features/db-cooper-tina-mucklow-untold-story-1111944/),
[la corbata al microscopio](https://fstoppers.com/historical/db-cooper-left-his-clip-tie-seat-18e-and-electron-microscope-found-two-pure-905202).
La pieza que impide abrir la escalera en vuelo: [Cooper vane](https://en.wikipedia.org/wiki/Cooper_vane),
[The Autopian](https://www.theautopian.com/how-the-most-famous-unknown-airplane-hijacker-inspired-one-of-the-simplest-and-cleverest-airplane-parts-ever/).
SQL (Codd en 1970, SEQUEL de Chamberlin y Boyce en 1974, el cambio de nombre al parecer por una marca registrada):
[IBM](https://www.ibm.com/history/relational-database), [History of Information](https://www.historyofinformation.com/detail.php?id=910),
[CACM](https://cacm.acm.org/research/50-years-of-queries), [The Register](https://www.theregister.com/2024/05/31/fifty_years_of_sql/).
Tarjetas perforadas: Columbia, [tarjetas](https://www.columbia.edu/cu/computinghistory/cards.html) y
[clasificadoras](https://www.columbia.edu/cu/computinghistory/sorters.html).
