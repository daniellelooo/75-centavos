# Plan de la noche del 31 de diciembre de 2026 (documento interno de trabajo)

Encargo de Daniel: libertad creativa total. Mejorar a fondo 75 Centavos, dejar listos el segundo (Diez días) y el
tercero (La consulta) con historia, jugabilidad y estilo nuevos; después mejorar la portada, un documento de modelo de
negocio, 5 guiones de video y más ideas; si sobra crédito, los otros dos juegos. Todo en `diseno/remake`, sin publicar.

Regla de estilo decidida: **cada historia se ve como su época** (1941 impreso de guerra, 1974 cómic de tinta, 1986
maqueta de juguete, 1995 primera persona ante un PC beige, 1999 consola de polígonos). Un hilo escondido las une:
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

Compartido (`src/shared/`): `pasos.ts` = ejecución paso a paso (se hace primero).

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
sol de tarde, lámpara de lava, cajas de pizza que se acumulan día a día, calendario que se arranca. La gente se asoma
por encima del tabique (primero se ve pasar el pelo azul de Wes). Figuras de cara redonda, las del motor de la maqueta.
**El PC**: escritorio completo y usable (NébulaOS): correo, navegador Nébula, editor de guiones, mensajero, papelera,
buscaminas, tocadiscos MIDI, fondos. La página corre **viva** en el navegador del juego: los clics, las teclas y los
formularios que programas funcionan de verdad. **La lupa** (inspector) enseña etiqueta, id y clase al pasar por encima:
el encargo no da el selector, se averigua mirando la página. Ver código fuente también es investigar.
**Historia**: empresa pequeña, diez días para la demo, rival enorme (Coloso). Cada noche aparecen en las páginas mensajes
escondidos con una cuenta atrás, firmados con una taza de café: **moka**. Además alguien pasa la demo a Coloso. Parece la
misma persona. Giro al final del acto 2: moka no es el topo; es quien escribe el lenguaje de noche en el cuarto de
servidores y avisa a quien lo prueba de día. Acto 3: descubrir al topo y salvar la demo en directo.
**Reparto**: Lena (tú), Kraus (jefe acelerado), Wes (diseño, cambia de color de pelo cada acto), Dot (servidores, seca,
desconfía de todo), Grant (consultor de los inversores, café y sonrisa; el topo), moka (se conoce al final).
Cierre con guiño real: el lenguaje se llama Moka y a última hora ventas lo rebautiza JavaScript, "que Java está de moda.
Nadie los va a confundir".
**Conceptos usados como herramientas de detective**: dd1 leer y cambiar el titular; dd2 tinta invisible (texto del color
del fondo); dd3 de qué servidor viene una imagen; dd4 destapar o cambiar muchos a la vez; dd5 una trampa que cuenta
clics; dd6 panel que se abre y cierra; dd7 `input` ve lo que alguien escribe y borra antes de enviar; dd8 combinación de
teclas; dd9 construir la lista; dd10 plaga de ventanas emergentes, un solo oyente para todas; dd11 el formulario que
mandaba los correos a Coloso; dd12 la demo ante la prensa con el registro de visitas.
Hitos: buscar en las páginas, tablero de sospechosos al final de cada acto, noche de apagón hablando con moka, plaga de
ventanas en tiempo real, demo final con reloj.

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

## D. Entregables en PDF o artifact (no md): modelo de negocio con cifras y fuentes, 5 guiones, ideas extra.
