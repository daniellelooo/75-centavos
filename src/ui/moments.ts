// Momentos: escenas cortas que interrumpen el juego cuando pasa algo que merece
// celebrarse. Todas se pueden saltar (Espacio, Enter o clic) y duran unos segundos.
//
// - reacción: quien dio el encargo celebra con su gesto propio
// - concepto nuevo: se descubre una tarjeta del álbum
// - a la primera: sello por resolver sin fallos ni pistas
// - giro: la historia da un vuelco
// - fin de acto: cartel con quienes participaron
import { CHAR, CHAR_NAMES, type CharName } from "../config";
import type { ConceptGroup } from "../game/concept-groups";
import { GROUPS, iconIndex } from "../game/concept-groups";
import type { Mood } from "../game/types";
import { sfx } from "../audio/sfx";
import { bustStyle } from "./dialog";
import { el, esc, ui } from "./dom";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Monta la capa del momento y la quita al terminar o al saltarla. */
function stage(cls: string, html: string, ms: number, skipAfter = 350): { box: HTMLElement; done: Promise<void> } {
  const box = el("div", `moment ${cls}`);
  box.innerHTML = html;
  ui.append(box);
  let finish!: () => void;
  const done = new Promise<void>((r) => (finish = r));
  const t0 = performance.now();
  const end = () => {
    window.removeEventListener("keydown", onKey, true);
    clearTimeout(timer);
    box.classList.add("out");
    setTimeout(() => {
      box.remove();
      finish();
    }, 160);
  };
  const skip = () => {
    if (performance.now() - t0 > skipAfter) end();
  };
  const onKey = (e: KeyboardEvent) => {
    if (["Space", "Enter", "KeyE", "KeyZ", "Escape"].includes(e.code)) {
      e.preventDefault();
      e.stopPropagation();
      skip();
    }
  };
  window.addEventListener("keydown", onKey, true);
  box.addEventListener("click", skip);
  const timer = setTimeout(end, ms);
  return { box, done };
}

/** Estilo del sprite de reacciones (6 cuadros por personaje, 48x56). */
function reactStyle(who: CharName, frame: number, scale: number): string {
  const rows = Object.keys(CHAR).length;
  return [
    `background-size: calc(${48 * 6 * scale} * var(--u)) calc(${56 * rows * scale} * var(--u))`,
    `background-position: calc(${-frame * 48 * scale} * var(--u)) calc(${-CHAR[who] * 56 * scale} * var(--u))`,
  ].join(";");
}

export function iconStyle(key: string, scale: number): string {
  return [
    `background-size: calc(${16 * GROUPS.length * scale} * var(--u)) calc(${16 * scale} * var(--u))`,
    `background-position: calc(${-iconIndex(key) * 16 * scale} * var(--u)) 0`,
  ].join(";");
}

// ------------------------------------------------------------------ reacción

const QUIPS: Partial<Record<CharName, string[]>> = {
  sam: ["¡Lo tengo!", "Eso cuadra.", "Un hilo menos."],
  ruth: ["¡Así se hace!", "Limpio.", "Eso es ciencia."],
  kessler: ["Bien hecho.", "Correcto.", "Eso me sirve."],
  margarita: ["¡Muy bien, mija!", "Eso es.", "Lo sabía."],
  gus: ["¡Recibido, cambio!", "Señal clara.", "Cinco por nueve."],
  rochy: ["Ni yo lo hacía tan rápido.", "Pasa todo. Bien.", "Ok, eso estuvo bueno."],
  lena: ["¡Sí!", "¡Funciona!", "Uno menos."],
  kraus: ["Excelente.", "Eso vende.", "Así me gusta."],
  wes: ["¡Se ve increíble!", "Me encanta.", "¡Eso!"],
  nora: ["¡Perfecto!", "Los números no mienten.", "Bien visto."],
  fenton: ["Elegante.", "Impecable.", "Exacto."],
  pat: ["Archivado.", "Todo en orden.", "Bien."],
  iris: ["¡Descifrado!", "Bien hecho.", "Adelante."],
  penrose: ["¡Brillante!", "Qué maravilla.", "Eso es."],
  hale: ["Buen trabajo.", "Afirmativo.", "Siga así."],
  camilo: ["¡Uy, sí!", "¡Eso!", "Pasó a la primera... casi."],
  beatriz: ["Muy bien.", "Eso tranquiliza.", "Así me gusta."],
  wilson: ["Eso, joven.", "Como en los ochenta.", "Correcto."],
};
const lastQuip: Partial<Record<CharName, number>> = {};

function quip(who: CharName): string {
  const list = QUIPS[who] ?? ["¡Bien!"];
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastQuip[who]) i = (i + 1) % list.length;
  lastQuip[who] = i;
  return list[i];
}

/** El personaje celebra con su gesto propio en un recuadro abajo a la izquierda. */
export async function momentReaction(who: CharName): Promise<void> {
  if (!(who in CHAR)) return;
  const { box, done } = stage(
    "m-reaction",
    `<div class="rx-burst"></div>
     <div class="rx-face"></div>
     <div class="rx-say"><span class="rx-name">${esc(CHAR_NAMES[who])}</span>${esc(quip(who))}</div>`,
    1900,
  );
  const face = box.querySelector(".rx-face") as HTMLElement;
  sfx("cheer");
  for (let f = 0; f < 6; f++) {
    face.setAttribute("style", reactStyle(who, f, 2));
    await wait(f < 3 ? 90 : 160);
    if (!box.isConnected) break;
  }
  // un par de rebotes con la risa
  for (let k = 0; k < 4 && box.isConnected; k++) {
    face.setAttribute("style", reactStyle(who, 4 + (k % 2), 2));
    await wait(180);
  }
  await done;
}

// ------------------------------------------------------------------ concepto nuevo

export async function momentConcept(g: ConceptGroup): Promise<void> {
  const { box, done } = stage(
    "m-concept",
    `<div class="mc-rays"></div>
     <div class="mc-card">
       <div class="mc-kicker">CONCEPTO NUEVO</div>
       <div class="mc-icon" style="${iconStyle(g.key, 5)}"></div>
       <div class="mc-title">${esc(g.title)}</div>
       <div class="mc-line">${esc(g.line)}</div>
       <div class="mc-foot">Guardado en tu álbum</div>
     </div>
     <div class="mc-sparks">${"<i></i>".repeat(10)}</div>`,
    3400,
    600,
  );
  sfx("discover");
  setTimeout(() => box.isConnected && sfx("sparkle"), 520);
  await done;
}

// ------------------------------------------------------------------ a la primera

export async function momentFirstTry(title = ""): Promise<void> {
  // una ficha de papel sube por la esquina y un sello de escritorio le cae encima
  const { box, done } = stage(
    "m-stamp",
    `<div class="ms-card">
       <div class="ms-kicker">MISIÓN</div>
       <div class="ms-title">${esc(title)}</div>
       <div class="ms-ink" style="--row:0"></div>
       <div class="ms-tool"></div>
     </div>`,
    2100,
  );
  setTimeout(() => {
    sfx("stamp");
    box.querySelector(".ms-card")?.classList.add("hit");
  }, 620);
  await done;
}

// ------------------------------------------------------------------ giro

/** Sacude el lienzo del juego unos píxeles, en escalones. */
function quake(): void {
  const c = document.querySelector("canvas");
  const u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--u")) || 2;
  c?.animate(
    [0, -3, 3, -2, 2, -1, 0].map((d, i) => ({ transform: `translate(${d * u}px, ${(i % 2 ? 1 : -1) * Math.abs(d) * u * 0.5}px)` })),
    { duration: 360, easing: "steps(7)" },
  );
}

export async function momentTwist(who: CharName | null, mood: Mood, title: string): Promise<void> {
  const face = who && who in CHAR ? `<div class="mt-face" style="${bustStyle(who, mood, "base", 2)}"></div>` : "";
  const { done } = stage(
    "m-twist",
    `<div class="mt-panel pixel-frame${face ? " has-face" : ""}">${face}
       <div class="mt-mark">!</div>
       <div class="mt-kicker">GIRO</div>
       <div class="mt-title">${esc(title)}</div>
     </div>`,
    2600,
    500,
  );
  sfx("twist");
  quake();
  await done;
}

// ------------------------------------------------------------------ fin de acto

/** Muñeco del mundo dibujado con CSS a escala 2, caminando en el sitio. */
function walker(who: CharName, i: number): string {
  const row = CHAR[who] * 4; // mirando de frente
  return `<div class="ma-walker" style="--row:${row};animation-delay:${0.2 + i * 0.12}s,${0.2 + i * 0.12}s"></div>`;
}

export async function momentAct(n: number, title: string, cast: CharName[]): Promise<void> {
  const people = cast.filter((c) => c in CHAR).slice(0, 6).map(walker).join("");
  const { box, done } = stage(
    "m-act",
    `<div class="ma-panel pixel-frame">
       <div class="ma-kicker">FIN DEL ACTO ${n}</div>
       <div class="ma-title">${esc(title)}</div>
       <div class="ma-floor">${people}</div>
       <div class="ms-ink ma-ink" style="--row:1"></div>
       <div class="ms-tool ma-tool"></div>
     </div>`,
    3800,
    700,
  );
  sfx("success");
  const hit = 1300 + cast.length * 120;
  setTimeout(() => {
    sfx("stamp");
    box.querySelector(".ma-panel")?.classList.add("hit");
  }, hit);
  box.style.setProperty("--hit", `${hit - 420}ms`);
  await done;
}

/** Elige qué reacción hace el muñeco en el mundo: nunca la misma dos veces seguidas. */
export function pickNoRepeat<T>(list: readonly T[], last: T | undefined): T {
  if (list.length <= 1) return list[0];
  let i = Math.floor(Math.random() * list.length);
  if (list[i] === last) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
  return list[i];
}
