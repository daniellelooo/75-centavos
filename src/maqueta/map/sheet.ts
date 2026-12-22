// La hoja de pregunta que usan el rastreo y la deducción: opciones barajadas, teclas 1, 2 y 3 o clic.
import type { snd } from "../audio/sound";
import { shuffledIdx } from "../../ui/dom";
import { el, esc } from "../ui/ui";

export interface Ask {
  small: string; title: string; code?: string; options: string[]; answer: number; hint: string; good: string; bad: string;
  /** Milisegundos hasta contestar solo; 0 si juega una persona. */
  auto: number; snd: typeof snd; still(): boolean; wrong(): void; right(): void;
}
export function askSheet(a: Ask): { done: Promise<void>; close(ms: number): void } {
  const order = shuffledIdx(a.options.length);
  const box = el(`tr-hoja ${a.code ? "codigo" : ""} ${(a.code?.split("\n").length ?? 0) > 6 ? "largo" : ""}`, `<small>${esc(a.small)}</small><h3>${esc(a.title)}</h3>${a.code ? `<pre>${esc(a.code)}</pre>` : ""}
    <div class="tr-ops">${order.map((i, n) => `<button data-i="${i}"><kbd>${n + 1}</kbd>${esc(a.options[i])}</button>`).join("")}</div><p class="pie" role="status">${esc(a.hint)}</p>`);
  const foot = box.querySelector<HTMLElement>(".pie")!; let finish!: () => void, over = false; const done = new Promise<void>((r) => (finish = r));
  const choose = (i: number) => {
    const b = box.querySelector<HTMLButtonElement>(`[data-i="${i}"]`); if (over || a.still() || !b || b.disabled) return;
    if (i === a.answer) { over = true; b.classList.add("bien"); foot.className = "pie"; foot.textContent = a.good; a.snd.bien(); a.right(); finish(); return; }
    b.disabled = true; b.classList.add("mal"); foot.className = "pie mal"; foot.textContent = a.bad; a.snd.mal(); box.classList.remove("tiembla"); void box.offsetWidth; box.classList.add("tiembla"); a.wrong();
  };
  const key = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= order.length) { e.preventDefault(); e.stopPropagation(); if (!e.repeat) choose(order[n - 1]); } };
  window.addEventListener("keydown", key, true); box.querySelectorAll<HTMLButtonElement>("button").forEach((b) => (b.onclick = () => choose(+b.dataset.i!)));
  if (a.auto) setTimeout(() => choose(a.answer), a.auto);
  return { done, close(ms) { window.removeEventListener("keydown", key, true); setTimeout(() => { box.classList.add("fuera"); setTimeout(() => box.remove(), 320); }, ms); } };
}
