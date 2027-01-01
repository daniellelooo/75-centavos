# Plan de la noche del 31 de diciembre de 2026 (documento interno de trabajo)

Encargo de Daniel: libertad creativa total. Mejorar a fondo 75 Centavos, dejar listos el segundo (Diez días) y el
tercero (La consulta) con historia, jugabilidad y estilo nuevos; después mejorar la portada, un documento de modelo de
negocio, 5 guiones de video y más ideas; si sobra crédito, los otros dos juegos. Todo en `diseno/remake`, sin publicar.

Regla de estilo de Daniel (1 de enero de 2027): "no quiero que todos los juegos sean con el mismo estilo de 75
centavos, cada juego debe tener su propia estetica". Nada de la maqueta (figuras, luces, paneles, letra) se reutiliza en
otro juego. 1986 maqueta de juguete; 1995 caricatura de sábado por la mañana en primera persona; 1974 cómic de tinta;
1941 libro de papel desplegable; 1999 consola de pocos polígonos. Un hilo escondido las une:
**la taza roja desportillada**, que aparece en las cinco y se puede encontrar.

## Pistas de trabajo (cada una en su carpeta, para no pisarse)

| Pista | Carpeta | Página |
|---|---|---|
| A. 75 Centavos mejorado | `src/maqueta/` | `/maqueta/` |
| B. Diez días (1995) | `src/dias/` | `/diez-dias/` |
| C. La consulta (1974) | `src/tinta/` | `/la-consulta/` |
| D. Negocio, guiones y mercadeo | `docs/entregables/` (PDF) | artifact privado |
| E. Portada, retos y perfil | `src/landing/`, `src/retos/` | `/`, `/retos/`, `/perfil/` |
| F. Código Cuervo y Medianoche | `src/cuervo/`, `src/poligono/` | `/codigo-cuervo/`, `/medianoche/` |

Compartido (`src/shared/pasos.ts`), ejecución paso a paso; lo hace la pista A antes que nada y lo sube solo:
```ts
/** Cómo queda todo justo después de correr una línea. */
export interface Cajon { nombre: string; valor: string; ambito: string; nuevo?: boolean; cambio?: boolean }
export interface Momento { linea: number; cajones: Cajon[]; /** líneas de salida que ya se imprimieron */ salida: number }
export interface Grabacion { momentos: Momento[]; salida: string[]; error?: string; cortada?: boolean }
/** Corre el código instrumentado en un Worker con tiempo límite. html: la página de prueba en las misiones de DOM. */
export function grabar(codigo: string, o?: { previo?: string; globals?: Record<string, unknown>; html?: string; async?: boolean; maximo?: number }): Promise<Grabacion>;
```

Reglas comunes: español; cero emojis; nada por debajo de 14 px; sin botones que palpiten; sin Inter, Roboto, JetBrains
Mono, Bricolage, Archivo, didonas ni letras muy condensadas; caras redondas; no atravesar muebles; animación ambiental
con calma; una sola idea visual por juego. Commits solo de las rutas propias (`git commit -- rutas`), sin coautor, y push.
Pruebas en Chrome real con Playwright (bloquear el websocket de Vite con `routeWebSocket`), un navegador a la vez por
pista. Conservar ids de misión (dd1..dd12, lc1..lc12), claves de guardado `eternal.<id>.v1` y el orden de conceptos.
Nombres y empresas ficticios.

## A. 75 Centavos: qué se añade
1. **Cámara lenta**: tras ejecutar, botón para ver el programa línea a línea con las variables como cajones con etiqueta.
2. **El otro lado**: escenas cortas entre actos en el cuarto del intruso (Hannover, edificio nevado, una ventana
   encendida, manos y nuca, nunca la cara hasta la redada). Cuenta qué hace él con lo que Sam le puso delante.
3. **Sesión en vivo / Las llaves**: en los actos 2, 3 y 5 el intruso teclea en directo; el jugador agita las llaves
   sobre el conector para meter ruido en la línea cuando va a llevarse algo serio, sin pasarse para que no sospeche.
4. **El cebo**: elegir qué títulos de documentos falsos morderá, según lo que ya se sabe de él.
5. **Ordenar**: reto nuevo, tiras de papel de un programa que salieron revueltas y se ponen en orden (también sirve sin teclado).
6. Respuestas de Sam a elegir en momentos sueltos, con efecto en cómo lo tratan Ruth y Kessler.
7. Tarjeta final para compartir, con tiempo, intentos y rango.

## B. Diez días (1995): primera persona en el cubículo de Lena
**Mirada**: cubículo de 1995 en California: verde azulado, morado, coral y mostaza; moqueta con garabatos, persiana con
sol de tarde, lámpara de lava, cajas de pizza que se acumulan, calendario que se arranca del 10 al 0. La gente se asoma
por encima del tabique (primero se ve pasar el pelo azul de Wes). Figuras de cara redonda del motor de la maqueta.
**El PC** (Ventanal 95, beta): escritorio usable con correo, navegador Nébula, editor de guiones, mensajero, papelera,
campo minado, música, fondos y «Mi página», una página propia donde se programa lo que se quiera. La página corre
**viva** en un iframe aislado: lo que programas responde a tus clics y tus teclas. **La lupa** enseña la etiqueta HTML al
pasar por encima: el encargo no da el selector, se averigua. «Ver código fuente» también es investigar.

**Las dos preguntas**: ¿quién esconde mensajes en las páginas (firma *moka*, con cuenta atrás «Faltan 10»)? ¿Quién le pasa
la demo a Coloso, el rival? Parecen la misma persona. **La letra**: cada quien escribe HTML a su manera (mayúsculas o
minúsculas, comillas, sangría, comentarios) y se puede comparar con las páginas personales de la intranet. Esa mecánica se
aprende al final del acto 1 (son dos personas), destapa a moka en el 2 y al topo en el 3.
**Reparto**: Lena (tú), Kraus (jefe acelerado), Wes (diseño, otro pelo cada acto), Dot (servidores, seca, siempre con
sueño), Grant (consultor de los inversores, traje, café de papel, pregunta mucho). **moka es Dot**: escribe el lenguaje
ella sola, en diez noches, y Kraus lo oculta porque a los inversores les vendió un equipo de diez personas. **El topo es
Grant.** Pistas justas de moka: la cafetera en vivo (webcam de la intranet) enseña de madrugada una manga de su chaleco;
en el chat escribe «estoy muerta» en femenino; su letra es la de la página de Dot.

| Día | Misión | Concepto | Qué se descubre |
|---|---|---|---|
| 10 | dd1 El titular | querySelector, textContent | La portada dice «Faltan 10» y nadie lo escribió. |
| 9 | dd2 Tinta invisible | classList, style | Un párrafo del color del fondo: «Alguien de dentro se lo cuenta todo a Coloso. No soy yo.» |
| 8 | dd3 La imagen de fuera | getAttribute, setAttribute | El logo se pide al servidor de Coloso: cada visita los avisa. |
| 8 | dd4 Doce ojos | querySelectorAll, forEach | Doce imágenes espía; moka les cambió el alt y juntas dicen SALADEJUNTAS. |
| 7 | dd5 La trampa | click | Botón «Plan secreto» que cuenta clics. De madrugada marca tres. |
| 6 | dd6 La página de noche | toggle | Con la página a oscuras aparece otro mensaje: «Miren la cafetera después de medianoche». |
| 5 | dd7 Lo que se borra | input, value | Alguien escribe «Estimados: el guion va maña» y lo borra. |
| 4 | dd8 La combinación | keydown | Apagón. Con una tecla se abre la consola de moka y se habla con ella. |
| 3 | dd9 El registro | createElement, appendChild | Cada noche, 23:10, sala de juntas, archivos hacia Coloso. |
| 2 | dd10 La plaga | delegación, remove | Anuncios que se multiplican al cerrarlos: primero a mano, luego con código. |
| 1 | dd11 El formulario | submit, preventDefault | Los correos de la prensa iban a Coloso; la letra es la del topo. |
| 0 | dd12 La demo | filtrar en vivo | Ante la prensa alguien pide «escriba Coloso» y el filtro deja a la vista lo que hizo Grant. |

**Fuera de la pantalla**: al final, moka dice que esta página también es una página. Con las herramientas reales del
navegador (F12) el jugador encuentra `#moka` y, si la destapa con lo que aprendió, el juego lo nota y da la escena secreta.
Cierre: ventas le cambia el nombre, «que Java está de moda. Nadie los va a confundir». Ficha «Lo que pasó de verdad».

## C. La consulta (1974): cómic de tinta, caso policial
**Mirada**: el prototipo `proto/tinta` (planchas, trama, registro corrido, globos a mano), con paleta propia de los
setenta: negro, mostaza y rojo teja sobre crema, y otra mezcla por acto. Páginas que se arman solas, viñetas que se
tocan para encontrar pistas, rótulos dibujados.
**Historia** (inspirada en un caso real de 1971, todo inventado): en noviembre de 1971 un hombre de traje oscuro viajó en
el asiento **18C** de Aerolíneas Pacífico con nombre falso, pidió doscientos mil dólares y saltó del avión en plena
noche. En 1974 la aseguradora va a cerrar el caso en unas semanas. Las pruebas están en cuarenta mil tarjetas perforadas
que nadie puede cruzar. Fenton tiene un cuarto sin ventana, una terminal y un lenguaje de preguntas en el que nadie cree.
Nora pregunta. Pat conoce cada tarjeta.
**Giros**: fin del acto 1, Nora era la azafata de ese vuelo y nadie le creyó que el hombre conocía el avión por dentro.
Fin del acto 2, las tarjetas de una persona faltan o están cambiadas: el culpable tuvo acceso. Acto 3, el LEFT JOIN
encuentra al que **no está** (el empleado sin turno aquella noche) y la gran pregunta, delante de seis directivos, saca
letra a letra el nombre del propio director de la aerolínea que encargó la búsqueda esperando que fracasara.
Pistas visuales justas del director: cojera que empeora con lluvia, corbata de clip, no se sienta nunca en la fila 18.
**SQL visible**: al ejecutar, las tarjetas caen sobre la mesa, se descartan las que no cumplen WHERE, se agrupan en
montones con GROUP BY y se enganchan con JOIN. Comparar testimonios con resultados y tablero de sospechosos por acto.
**Reparto**: Nora, Pat, Fenton, el director Halston, la inspectora de la aseguradora, el hombre del 18C (silueta).
**La terminal es un teletipo**: se escribe sobre papel continuo y la respuesta sale impresa; las tarjetas perforadas llevan
de verdad los agujeros de su fila. **Fuera de la pantalla**: la última consulta es sobre el propio jugador, con su partida
convertida en tablas (misiones, intentos, pistas, minutos), y queda una consola libre para seguir preguntando.

## D. Entregables en PDF o artifact (no md): modelo de negocio con cifras y fuentes, 5 guiones, ideas extra.

## F. Código Cuervo (1941): un libro de papel que se despliega (`src/cuervo/`)
**Mirada**: un libro abierto sobre una mesa a oscuras. Cada escena es una doble página que se levanta al pasar la hoja.
El pliegue es de verdad: cada pieza gira sobre su bisagra según cuánto esté abierta la hoja (pliegues en V, cajas,
tiras), así que pasar de escena es ver cerrarse un decorado y levantarse otro. Ese es el momento que se recuerda. Todo es
papel: capas recortadas con canto blanco, fibra, tinta plana con un pelo de desajuste, pestañas, solapas, ruedas y
remaches de latón; sombra suave entre capas; al mover el ratón se mueve un poco la cabeza. Paleta de invierno: azul tinta,
azul hielo, blanco nieve, rojo buzón, verde pino y un toque de mostaza. Nada de crema con ámbar. Letra: Besley recortada
en papel para títulos y una inglesa de la época para el texto (p. ej. Cabin).
**Gente**: muñecos de papel articulados con remaches, cara redonda; la expresión cambia girando o cambiando la pieza de
ojos y boca. Iris (boina, bufanda enorme, lápiz en el pelo), Penrose (alto, calva con dos mechones, chaleco de punto, la
tetera siempre), Hale (ancho, abrigo de marina, gorra), Tilly (radio, auriculares, mastica chicle), la señora Abney
(cocinera, cuida las palomas), el teniente Finch (impecable, sonriente, trae el periódico cada mañana).
**Las dos preguntas**: ¿qué dicen los mensajes? ¿Quién los escribe? Al final del acto 1, un mensaje descifrado repite una
frase que se dijo anoche en la biblioteca: el Cuervo vive en la casa. Al final del 2, el dilema: ya saben leerlo, pero si
esquivan todo, el enemigo cambiará la clave; el jugador elige a cuál convoy avisar y con qué excusa (un avión que «pasaba
por ahí»); el otro vuelve a puerto averiado y su carta llega después. En el 3, el giro: **el crucigrama del periódico era
el canal**. La palabra de la primera columna es la clave del día. Iris ganó el concurso en once minutos porque sin saberlo
rompió la clave, y por eso la trajeron: para tenerla cerca. El autor firma «Mirlo» y es **Finch**. La última clave no está
en la lista de pájaros: es PINZON (finch, en inglés). Pistas justas desde el principio: siempre pregunta «¿ya lo
resolvió?», sus definiciones repiten la misma trampa, el lápiz azul.
**Remate**: no lo detienen esa noche. Iris usa sus funciones al revés y **escribe** un mensaje falso con la clave de él:
los esperan en la Roca Negra mientras cuarenta barcos pasan por el sur. Se pasa de leer a escribir.
**Jugar con papel**: rueda de César que se gira a mano antes de programarla; tiras de frecuencia que salen del papel con
lo que contó tu código; tira de clave que se desliza bajo el texto; un crucigrama corto por acto; mapa del Atlántico con
barquitos en ranuras que se mueven con cada mensaje; pestañas, solapas y cajones para registrar cada cuarto; teatro de
sombras para saber quién habla de noche; tablero final con los hechos. Además predecir, arreglar y paso a paso.
**La taza**: la de Penrose, roja y nueva. En la alarma aérea se cae y se desportilla: «Ahora se bebe por el otro lado».
Aquí nace el golpe. Al final se la da a Iris.
**Ficha real** (comprobar en internet antes de escribirla): concurso de crucigramas del Daily Telegraph de enero de 1942,
Bletchley Park y las mujeres que trabajaron allí, las «cunas», el susto de los crucigramas de 1944.

## G. Medianoche (1999): una consola de los noventa (`src/poligono/`)
**Mirada**: un juego de 1999 de pocos polígonos: imagen a 320x240 ampliada sin suavizar, vértices que saltan, texturas
pequeñas que se tuercen, color de 15 bits con tramado, oscuridad y niebla, **cámaras fijas que cortan de un plano a otro**
y la **puerta que se abre sobre negro** entre cuarto y cuarto. Arranque de consola inventada, menús azules con degradado,
tarjeta de memoria para guardar. Líneas de tubo suaves y opcionales. La interfaz y el código van a resolución normal y se
leen bien. Color: verde petróleo de fluorescente, naranja de la calle, rojo de emergencia y luces de Navidad. Personas de
cara redonda y cabeza grande, con la cara pintada en textura y cambio de expresión.
**Historia**: 31 de diciembre, seis de la tarde, Banco Cafetero del Sur (ficticio), centro de Bogotá, todo el mundo en
tierra caliente. Hacen el simulacro: adelantan el reloj de pruebas a las 00:00. Pero la rutina que Wilson escribió en 1984
también maneja el edificio, y el edificio entero cree que es **1900**: puertas bloqueadas, ascensor sin revisión desde
hace cien años, bóveda cerrada, luces fuera. Beatriz queda en el ascensor con el citófono, Wilson en el archivo con las
tarjetas perforadas y Camilo (tú, el practicante que vino a contar monitores) solo en el sótano. A medianoche de verdad
pasará lo mismo en cuarenta sucursales. Se sube piso por piso arreglando cada sistema; las voces acompañan por citófono.
Suspenso con humor, sin monstruos: recibos fechados en 1900, villancicos a otra velocidad, un ascensor que se mueve solo,
y el sistema que insiste: **«Menor de edad sin acompañante en el piso 4. Edad: 0 años»**. Un bebé perdido en el edificio.
**Giro (final del acto 2)**: no es un bebé. Es **doña Rosalba**, que vino a sacar sus ahorros «antes del fin del mundo» y
se quedó dormida en la sala de espera. Nació el 1 de enero de **1900**: con dos cifras, la ventana que tú mismo
programaste en mn2 la vuelve del 2000. Toda regla es una apuesta. Su fecha es el caso de prueba que faltaba en mn9. A
medianoche cumple cien años, y el cierre de las 23:59 tiene que decir 100 y no 0. Final en la azotea: voladores sobre
Bogotá, un buñuelo con una vela y el sistema que imprime «Feliz cumpleaños».
**Misiones** (mismos ids mn1 a mn12 y mismos conceptos, cada una abre algo): puerta del sótano; cerradura; letrero de
columnas del archivo (sale Wilson); pases vencidos; calendario del ascensor; persianas; días desde la última revisión
(sale Beatriz); cajero que paga intereses; pruebas con el caso de doña Rosalba; lote sucio de las sucursales; cola en
orden; cierre a contrarreloj.
**Jugar**: caminar con flechas o clic, linterna, objetos que se examinan girándolos, acertijos sin código (fusibles, panel
de cables, sintonizar el radio, la combinación de la bóveda con una fecha), la greca como punto de guardado, terminales
donde se programa; predecir, arreglar y paso a paso.
**La taza**: llegó en una caja de computadores usados de una empresa de California que quebró, Nébula. «Viene con un
golpe; se bebe por el otro lado.» Wilson se la da a Camilo.
**Ficha real** (comprobar en internet): lo que costó el efecto 2000, por qué no pasó nada, y la señora de más de cien años
a la que un sistema invitó al jardín infantil.
