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
