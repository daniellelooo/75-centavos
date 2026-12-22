// Lo que pasa en el tubo antes de programar: predecir qué imprime un programa o señalar la línea rara de un registro.
import type { Mission } from "../../game/types";
import { shuffledIdx } from "../../ui/dom";
import { taskHtml } from "../../ui/example";
import { snd } from "../audio/sound";
import { esc, wait } from "./ui";

export interface Reto { /** Se cumple cuando el jugador ya puede programar. */ done: Promise<void>; solve(fast: boolean): Promise<void>; focus(): void }

/** Mueve el foco entre botones con las flechas. */
const arrows = (box: HTMLElement, sel: string) => box.addEventListener("keydown", (e) => {
  const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
  const all = [...box.querySelectorAll<HTMLButtonElement>(sel)].filter((b) => !b.disabled), i = all.indexOf(document.activeElement as HTMLButtonElement);
  e.preventDefault(); all[(i + d + all.length) % all.length]?.focus();
});

/** El programa tal cual, y abajo la salida que falta: el jugador la escribe eligiendo. */
export function predecir(box: HTMLElement, m: Mission): Reto {
  const p = m.predict!, order = shuffledIdx(p.options.length);
  box.innerHTML = `<p class="tarea">${taskHtml(p.q)}</p>
    <ol class="listado" tabindex="0" aria-label="Programa">${m.starter.trimEnd().split("\n").map((l) => `<li>${esc(l) || " "}</li>`).join("")}</ol>
    <div class="imprime"><p>Imprime: <b class="hueco"></b></p><div class="opciones">${order.map((i, n) => `<button data-i="${i}"><kbd>${n + 1}</kbd>${esc(p.options[i])}</button>`).join("")}</div></div>
    <div class="tras" aria-live="polite"></div>`;
  let ok!: () => void, picked = false; const done = new Promise<void>((r) => (ok = r)), gap = box.querySelector<HTMLElement>(".hueco")!;
  const choose = async (i: number, quick = false) => {
    if (picked) return; picked = true; const right = i === p.answer, tras = box.querySelector<HTMLElement>(".tras")!;
    box.querySelectorAll<HTMLButtonElement>(".opciones button").forEach((b) => { b.disabled = true; if (+b.dataset.i! === i) b.classList.add("mia"); });
    gap.classList.add("corre"); snd.tecla(); await wait(quick ? 60 : 650); gap.classList.remove("corre");
    gap.textContent = p.options[p.answer]; box.querySelector(`.opciones [data-i="${p.answer}"]`)!.classList.add("buena");
    if (right) snd.bien(); else snd.mal();
    tras.innerHTML = `<p class="${right ? "bien" : "mal"}">${taskHtml(right ? p.right : p.wrong)}</p><button class="seguir">Abrir el programa</button>`;
    const b = tras.querySelector("button")!; b.onclick = () => { window.removeEventListener("keydown", key); ok(); }; b.focus({ preventScroll: true }); tras.scrollIntoView({ block: "nearest" });
  };
  const key = (e: KeyboardEvent) => { if (!box.isConnected) return window.removeEventListener("keydown", key); const n = +e.key - 1; if (!picked && !e.metaKey && !e.ctrlKey && order[n] !== undefined) { e.preventDefault(); void choose(order[n]); } };
  window.addEventListener("keydown", key); arrows(box, ".opciones button");
  box.querySelectorAll<HTMLButtonElement>(".opciones button").forEach((b) => (b.onclick = () => void choose(+b.dataset.i!)));
  return { done, focus: () => box.querySelector<HTMLButtonElement>(".opciones button")?.focus(), async solve(fast) { await wait(fast ? 80 : 1500); await choose(p.answer, fast); await wait(fast ? 80 : 1800); box.querySelector<HTMLButtonElement>(".seguir")?.click(); } };
}

/** El registro ocupa el tubo; cada renglón se puede señalar. Los que tienen explicación se apagan. */
export function encontrar(box: HTMLElement, m: Mission): Reto {
  const p = m.spot!;
  box.innerHTML = `<p class="tarea">${taskHtml(p.q)}</p><div class="registro">${p.lines.map((l, i) => `<button data-i="${i}">${esc(l)}</button>`).join("")}</div>
    <div class="tras" aria-live="polite"><p class="tenue">Señala la línea con el ratón, o con las flechas y Enter.</p></div>`;
  let ok!: () => void, found = false; const done = new Promise<void>((r) => (ok = r)), tras = box.querySelector<HTMLElement>(".tras")!, reg = box.querySelector<HTMLElement>(".registro")!;
  const choose = (b: HTMLButtonElement) => {
    if (found) return;
    if (+b.dataset.i! !== p.answer) { snd.mal(); b.classList.add("descartada"); b.disabled = true; tras.innerHTML = `<p class="mal">${taskHtml(p.wrong)}</p>`; reg.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus(); return; }
    found = true; snd.bien(); reg.classList.add("hallada"); b.classList.add("esa"); reg.querySelectorAll("button").forEach((x) => (x.disabled = true));
    tras.innerHTML = `<p class="bien">${taskHtml(p.right)}</p><button class="seguir">Escribir el programa</button>`; const s = tras.querySelector("button")!; s.onclick = () => ok(); s.focus();
  };
  arrows(reg, "button"); reg.querySelectorAll<HTMLButtonElement>("button").forEach((b) => (b.onclick = () => choose(b)));
  return { done, focus: () => reg.querySelector<HTMLButtonElement>("button")?.focus(), async solve(fast) { await wait(fast ? 80 : 1800); choose(reg.querySelector<HTMLButtonElement>(`[data-i="${p.answer}"]`)!); await wait(fast ? 80 : 1800); box.querySelector<HTMLButtonElement>(".seguir")?.click(); } };
}
