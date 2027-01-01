# Eternal Games

**Five detective games that teach programming, each one drawn in its own style.** You
solve the case by writing real code: JavaScript in four of them, SQL in the other. Every
mission introduces a new piece of the language right when the story needs it.

**Play:** https://75-centavos.vercel.app (free, in Spanish, in the browser, no account needed)

![A toy building cut in half: one floor per game](public/og-eternal-games.jpg)

| | Story | You learn | It looks like |
|---|---|---|---|
| ![75 Centavos](public/og-75-centavos.jpg) | **75 Centavos** · Berkeley, 1986. The lab's bill is off by 75 cents, and someone is breaking in at night from across the ocean. 30 missions. | JavaScript from zero to classes, closures and `async/await` | A toy diorama |
| ![Diez días](public/og-diez-dias.jpg) | **Diez días** · Mountain View, 1995. Web pages don't move. You have ten days to change that. 12 missions. | The DOM and events | A Saturday-morning cartoon, in first person |
| ![La consulta](public/og-la-consulta.jpg) | **La consulta** · San José, 1974. A man jumped off a plane with 200,000 dollars. A typist asks a machine who he was. 12 missions. | SQL, up to joins | An ink comic |
| ![Código Cuervo](public/og-codigo-cuervo.jpg) | **Código Cuervo** · England, 1941. Someone in the house is writing in code. 12 missions. | Strings, objects and functions | A pop-up paper book |
| ![Medianoche](public/og-medianoche.jpg) | **Medianoche** · Bogotá, 1999. A bank's basement, hours before the year 2000. 12 missions. | Dates, formats and edge cases | A nineties console |

There are also 24 standalone challenges (`/retos/`) and a daily one-minute puzzle that
works on a phone (`/caso/`): read a short program and point at the line with the bug.

## How it works

- **Your code really runs.** It executes in a Web Worker with a 1.5 s limit, so an endless
  loop never freezes the game, and it is checked against several cases, so typing the
  answer by hand does not pass.
- **Mistakes get a useful answer.** The common ones (a missing quote, `=` instead of `===`,
  a forgotten `return`, a `JOIN` without its `ON`) are recognised and explained in plain
  words, pointing at the line.
- **Slow motion.** A step recorder replays your program line by line and shows what each
  variable holds and why each condition was true or false.
- **Everything is drawn in code.** Sets, faces, paper, ink and sound are generated with
  three.js, Canvas 2D and Web Audio. The only models are the 75 Centavos characters and
  the cat, and those are sculpted by scripts too (`tools/maqueta/esculpir`).
- **Progress stays in the browser.** An optional account copies it to the cloud.

**Stack:** TypeScript, Vite, three.js, CodeMirror 6, sql.js, Web Workers, Web Audio,
Vitest. Accounts and cloud saves use Clerk and Neon Postgres through Vercel serverless
functions (`api/`).

## Run it locally

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest
npm run build   # type-check + production build
```

The games work without any environment variables. To enable accounts and cloud saves, copy
`.env.example` to `.env.local` and set:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Clerk, exposed to the browser)
- `CLERK_SECRET_KEY` (Clerk, server only)
- `DATABASE_URL` (Neon Postgres, server only; create the tables with `node --env-file=.env.local scripts/db-init.mjs`)
- `CIFRAS_DE` (Clerk user ids, comma separated: who can open `/cifras/`, the anonymous count of how far players get)

The `api/` functions run on Vercel; use `vercel dev` to run them locally.

## Dónde está cada cosa

| Carpeta | Qué hay |
|---|---|
| `src/maqueta` | 75 Centavos |
| `src/dias` | Diez días |
| `src/tinta` | La consulta |
| `src/cuervo` | Código Cuervo |
| `src/poligono` | Medianoche |
| `src/game`, `src/stories` | Las misiones de cada juego: qué piden, cómo se comprueban, lección y pistas |
| `src/shared` | El diagnóstico de errores, la cámara lenta, la cuenta y el conteo anónimo |
| `src/landing`, `src/retos`, `src/caso` | La portada, los retos y El caso del día |
| `tests` | Cada misión se resuelve bien y mal; también las historias, los retos y los guardados |
| `tools` | Recorridos automáticos con navegador real, medidores de cuadros por segundo y las recetas de portadas y clips |

Las historias están inspiradas en hechos reales. Los personajes y los nombres son ficticios.

La primera versión de 75 Centavos, en pixel art con Phaser, sigue en `src/scenes` y
`public/assets`.

## License

Code: [MIT](LICENSE). Fonts are SIL OFL, from Fontsource. The first version used
third-party art that keeps its own licenses: Kenney's Roguelike Indoors (CC0,
[`public/assets/vendor/LICENSE-kenney.txt`](public/assets/vendor/LICENSE-kenney.txt)) and
piano_no_renshu characters (CC0, [`tools/art/source/LICENSE-piano.txt`](tools/art/source/LICENSE-piano.txt)).
