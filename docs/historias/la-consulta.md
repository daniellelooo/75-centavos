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
**1. El hombre del 18C** (octubre, mostaza y teja). Giro: la última persona que habló con él es N. SALAS: Nora.
Deducción: tres pistas de que conocía el avión por dentro. «Era uno de los nuestros.»
**2. Billetes marcados** (noviembre, mostaza y petróleo). Giro: las ciudades dibujan el mapa de rutas de la aerolínea;
alguien entra de noche en el archivo con llave y se lleva tarjetas. Deducción: descartar a Brandt, Ruiz y Nora.
**3. La silla vacía** (diciembre, rojo y azul noche, las tintas de la noche de 1971). LEFT JOIN saca dos nombres sin
turno, GRADY y HALSTON; todos miran a Grady. Ante seis directivos, la primera letra no es una G.
**Epílogo** (enero de 1975): un cuarto con ventana. Lo que pasó de verdad. La última consulta es sobre quien juega.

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
| lc8 | HAVING | ¿Dónde tiene costumbre de ir? | mapa; linterna en el archivo; deducción 2 |
| lc9 | JOIN ON | ¿Quién trabajó aquella noche? | |
| lc10 | LEFT JOIN, IS NULL | ¿Y quién no? | predecir quién se queda sin pareja |
| lc11 | UPDATE WHERE | Devolver a una tarjeta lo que le quitaron | tarjeta al trasluz; sospecha final |
| lc12 | JOIN + GROUP BY + ORDER BY | ¿Quién estaba allí cada vez? | seis directivos, letra a letra, careo final, anagrama |

## Mirada
Cómic impreso de los setenta: negro con pincel, dos tintas planas en trama por acto, papel crema. Nada de la maqueta ni
de la portada (ni figuras, ni luces, ni paneles, ni letras). Dos voces: rotulado a mano (personas) y teletipo (máquina).
La interfaz también es cómic y teletipo: fichas, cartelas, libreta de taquigrafía, teclas.
