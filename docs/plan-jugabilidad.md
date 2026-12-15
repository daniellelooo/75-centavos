# Plan de jugabilidad: que 75 Centavos se juegue, no solo se estudie

Diagnóstico del 2026-12-07, tras jugar el Acto 1 completo como jugador nuevo: todo el acto es
la misma vuelta (hablar, terminal, celebrar, hablar). Los ejercicios piden casi lo mismo, el
cuarto es decorado, la terminal se siente como un libro y el clímax es una escena que se mira.

La regla de todo el plan: **cada concepto de JavaScript tiene que servir para algo que el
jugador quiere hacer en ese momento**, y lo que hace tiene que notarse en el mundo.

Se prueba primero en el Acto 1 de 75 Centavos. Lo que funcione se lleva a los demás actos y a
las otras historias.

## Fases

| # | Fase | Qué cambia para el jugador | Estado |
|---|------|----------------------------|--------|
| 1 | Rastreo jugable | Al final de cada acto el intruso está en línea y hay un reloj. Cada central pide un dato: lees un programa corto y eliges qué imprime. Un error cuesta 10 s. Si se acaba el tiempo, cuelga y el resto llega tarde por los registros (gris en el mapa). Se puede repetir. | Hecho (actos 1 a 6) |
| 2 | Investigar el cuarto | Los datos del código salen del mundo: la factura en el escritorio, el listado de la impresora, el calendario. Ruth ya no dicta los números; el jugador los encuentra y quedan apuntados en el cuaderno. | Hecho (actos 1 a 6). Búsquedas sin flecha: factura (calendario), cuenta (cinta), horas de quasar (cinta, acto 2), ruta de la llamada (corcho, acto 5). El resto se recoge en VAX, impresora, teléfono o archivador y queda "SOBRE LA MESA" en la terminal. |
| 3 | El código se nota en el laboratorio | Al ejecutar, la impresora saca el listado, la VAX parpadea, Ruth se acerca a mirar. Si falla, la impresora escupe basura o salta un pitido, y el mensaje de error lo dice un personaje, no una caja de texto. | Hecho (actos 1 a 6): las 30 misiones imprimen su resultado y alguien lo comenta; la alarma suena en m4, m8, m15, m20, m25 y m30. Calendario y perchero cambian con el acto. |
| 4 | Variedad de retos | Además de "escribe desde cero": arreglar el programa roto de Ruth, adivinar qué imprime antes de ejecutar y encontrar la línea rara de un registro. Al menos dos tipos distintos por acto. | Hecho (actos 1 a 6): un ARREGLAR y un PREDECIR por acto (m2/m4, m8/m6, m13/m14, m16/m17, m22/m21, m29/m27). Las opciones se mezclan al mostrarse. ENCONTRAR la línea rara de un registro en m12 y m19, antes de programar. |
| 5 | Deducir en el corcho | Antes del rastreo, el jugador arma la conclusión del acto con las pistas del corcho (cuándo entra, con qué cuenta, desde dónde). Si se equivoca, Kessler no le cree y hay que volver a mirar. | Hecho (actos 1 a 6): operadora, supervisor de Tymnet, Bundespost, policía de Hannover, fiscal de Bremen y FBI. Cada error quita 10 s al rastreo. |
| 6 | Pulido | La tarjeta de "Concepto nuevo" sin rayos de luz. Repasar ritmo: menos líneas seguidas de diálogo, más acción entre ellas. | Tarjeta hecha: ahora es una ficha que se clava con una chincheta, sin rayos ni destellos. Ritmo: ningún encargo pasa de cuatro líneas seguidas; los de m2, m10 y m20 y el cierre de m25 se juntaron en menos líneas. |

## Notas de diseño

- El rastreo usa solo conceptos que el acto ya enseñó. Cada respuesta está comprobada contra
  JavaScript real en `tests/trace.test.ts`, así que no puede quedar una opción "correcta" que
  no lo sea.
- Perder el rastreo no rompe la historia: los hechos del acto siguen siendo los mismos, cambia
  cómo se llega a ellos (tarde y por registros) y queda anotado en la partida (`save.trace`).
- Nada de esto alarga el acto con más ejercicios del mismo tipo: o sustituye, o mete acción
  entre ejercicios.
