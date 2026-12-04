# Arte y momentos — diseño (fase 1 de 2)

Fecha: 2026-12-04 · Estado: borrador para aprobar

## Por qué

Daniel retoma el juego después de un tiempo y lo que recuerda es que "todo era super
repetitivo". Quiere que el juego sea "mucho más detallado": personajes con más detalle
(sobre todo en los diálogos, donde más se ven) y animaciones distintas al completar
misiones o cuando pasa algo, como en Dave the Diver cuando el cocinero descubre un plato
nuevo o cuando hay un evento. Dave the Diver es una idea de referencia, no un modelo a
copiar: no se calca ningún personaje ni escena de ese juego.

Hoy:

- Los retratos del diálogo son recortes de 16x20 px del sprite del mundo, ampliados x2,
  con 4 expresiones (`normal`, `sorpresa`, `serio`, `alegre`). Casi no se distinguen.
- En las 4 historias nuevas (`StoryScene.celebrate`) toda misión resuelta termina igual:
  saltito de dos personajes + emote `brillo`/`alegre`.
- En 75 Centavos (`LabScene`) no hay celebración: se resuelve y empieza el debrief.

## Objetivos

1. **Retratos grandes** para los 18 personajes, dibujados a mano, con más expresiones,
   parpadeo y boca que se mueve mientras habla.
2. **Momentos**: escenas cortas, dibujadas y animadas, que interrumpen el juego cuando
   pasa algo que merece celebrarse. Varios tipos, para que no se repitan.
3. **Celebraciones variadas** al resolver misiones, en las dos escenas de juego
   (`LabScene` y `StoryScene`), que no repitan la misma dos veces seguidas.

## No objetivos (de esta fase)

- Cambiar la resolución del juego o redibujar el mundo (personajes del mundo, muebles,
  cuartos) a mayor tamaño: eso es la **fase 2**, con su propio diseño.
- Cambiar la mecánica de las misiones (todas siguen siendo: encargo, terminal, prueba).
- Nuevas historias o nuevo contenido de enseñanza.

## Anti-objetivos (fallaría aunque funcione)

- Imágenes generadas por IA. Todo el arte sale del pipeline propio en `tools/art/`
  (Python + PIL, dibujado como el sprite de Rochy).
- Algo "exagerado": efectos que tapen el juego, momentos largos o que no se puedan saltar.
- Que los momentos frenen a quien ya los vio: se pueden saltar con Espacio/Enter/clic y
  ninguno dura más de ~3 s.
- Emojis en la UI.

## Restricciones

- Phaser 4 para el mundo; diálogos, terminal y menús son DOM (`src/ui/`), escalados con
  `--u`/`--z`. Los momentos y retratos viven en el DOM, así no dependen de la resolución
  del mundo y sobreviven a la fase 2.
- Pixel art nítido (`image-rendering: pixelated`), paleta coherente con la actual y el
  contorno de tinta del pipeline (`save()` en `tools/art`).
- Trabajo en `develop`, commits por fase, verificación en navegador real y en producción.

## Enfoques considerados

- **A. Retratos grandes + momentos + celebraciones** (elegido para esta fase).
- **B. Rehacer todo el mundo más grande** (fase 2).
- **C. Solo animaciones con el arte actual** (queda dentro de A).

Daniel dijo "me gusta todo". Se hacen A y B, en ese orden: A primero porque se nota
desde el primer día, no depende de la resolución y no se tira cuando llegue B.

## Diseño

### 1. Retratos

- Tamaño de arte: busto (cabeza y hombros) de unos **48x56 px**, unas tres veces el
  actual. Se muestran en el diálogo al tamaño que encaje en la caja actual ampliada
  (el diálogo puede crecer en alto si hace falta).
- Por personaje, una hoja con:
  - expresiones: `normal`, `alegre`, `sorpresa`, `serio`, `preocupado`, `risa`
    (las dos nuevas se añaden al tipo `Mood`; el contenido existente sigue válido),
  - 2 cuadros de boca hablando por expresión (cerrada = la expresión base),
  - 1 cuadro de ojos cerrados para el parpadeo.
- Comportamiento: mientras se escribe el texto, la boca alterna; al terminar, se cierra.
  Parpadeo cada 2–5 s al azar. Al cambiar de expresión, un pequeño "rebote" de 1–2 px.
- Personajes: los 18 de `CHAR` (sam, ruth, kessler, margarita, gus, rochy, lena, kraus,
  wes, nora, fenton, pat, iris, penrose, hale, camilo, beatriz, wilson). Cada uno con un
  rasgo propio reconocible que coincida con su sprite del mundo (ropa, pelo, gafas...).
- Pipeline: nuevo `tools/art/portraits.py` que dibuja a partir de plantillas ASCII +
  paleta por personaje, con piezas compartidas (cabezas base, ojos, bocas) para que 18
  personajes x 6 expresiones sean manejables. Salida: `public/assets/portraits_hd.png`
  (o una hoja por personaje) y vistas previas ampliadas en `tools/art/preview/`.

### 2. Momentos

Capa DOM a pantalla del juego, encima de todo, con un panel pixelado y animación por
cuadros (CSS steps o sprites). Se saltan con Espacio/Enter/clic. Sonido propio por tipo.

| Momento | Cuándo | Qué se ve |
|---|---|---|
| **Concepto nuevo** | Primera misión resuelta de un **grupo de conceptos** que no había salido antes en esa historia (ver abajo) | Una tarjeta gira y se revela con brillo: icono pixelado del concepto, su nombre (`lesson.title`) y una línea. Es "el plato nuevo descubierto" del juego. Se guarda en el álbum de conceptos (ver abajo). |
| **A la primera** | Misión resuelta en el primer intento y sin pistas | Sello que cae sobre la pantalla ("A LA PRIMERA") con sacudida corta. |
| **Giro** | Una línea de diálogo marcada como evento (`event: "giro"` en `Line`) | Destello, el retrato del personaje en primer plano con expresión fuerte y una franja con el texto. |
| **Fin de acto** | Al cerrar un acto | Cartel del acto con los retratos de quienes participaron, que entran uno a uno, y el número del acto sellado. En 75 Centavos va antes de la escena de red existente. |

**Grupos de conceptos** (decisión mía): los 78 `concept` son todos distintos, así que se
agrupan a mano en unos **15–20 grupos** (por ejemplo "arrays", "eventos de la página",
"consultas con JOIN"), con un campo `group` por misión. Así el momento sale **3–5 veces
por historia**, no en cada misión. Un icono de ~24x24 por grupo.

**Giros** (decisión mía): marco **1–2 líneas por historia** en los guiones actuales, en
las revelaciones que ya existen (no se escribe contenido nuevo).

**Álbum** (decisión mía): en 75 Centavos se amplía el cuaderno existente
(`src/ui/notebook.ts`) con las tarjetas e iconos por grupo. Las 4 historias, que no tienen
cuaderno, ganan una pantalla de álbum sencilla desde la pausa con sus tarjetas.

**Modo práctica** (decisión mía): la práctica del cuaderno y los entrenamientos no
disparan momentos ni desbloquean tarjetas.

### 3. Celebraciones al resolver

- Junto al panel del momento (o solo, si no toca momento), quien dio el encargo hace una
  **reacción propia** en su retrato: una animación corta de 4–8 cuadros con su gesto
  (por ejemplo: Kessler golpea la mesa satisfecho, Wilson levanta el pulgar).
  Decisión mía: reacción propia para quienes dan encargos (ruth, kessler, beatriz, fenton,
  hale, kraus, pat, penrose, wes, wilson) y para quien juega cada historia (sam, lena,
  nora, iris, camilo). Las misiones nocturnas de 75 Centavos (`giver: "terminal"`) las
  celebra Sam. Los demás (mentores) quedan para más adelante.
- En el mundo, un repertorio de reacciones del sprite (saltito, giro, aplauso, brazos
  arriba, emote variado) elegido al azar sin repetir la anterior.
- `LabScene` gana la celebración que hoy no tiene.
- Orden si coinciden varios: reacción del mundo → concepto nuevo → a la primera → debrief.
  Fin de acto va después del debrief.

### 4. Datos y guardado

- `StoryState` y la partida de `LabScene` guardan los grupos ya descubiertos
  (`concepts: string[]`). "A la primera" = `attempts === 1` y `hintsUsed === 0`. Partidas viejas: se rellenan con los conceptos de las misiones
  ya hechas, sin mostrar el momento (no se reproduce todo de golpe).
- La nube guarda lo mismo dentro de `datos` (sin cambios en la API).

## Pruebas

- Unitarias: elección de momento según estado (primer concepto, a la primera, fin de
  acto), no-repetición de reacciones, migración de partidas viejas.
- Prueba que cada personaje tenga retrato con todas las expresiones y cada concepto su icono.
- Navegador real: jugar al menos una misión de cada historia y de 75 Centavos viendo cada
  tipo de momento; capturas para Daniel.

## Lo que queda a criterio de quien lo construya

- Tamaño exacto del retrato y de la caja de diálogo, dentro de "unas tres veces".
- Cómo se comparten piezas entre personajes en el pipeline.
- Duraciones exactas, curvas y sonidos de cada momento.
- Qué gesto concreto tiene cada personaje en su reacción.
- Cómo se agrupan conceptos parecidos en un mismo icono.
