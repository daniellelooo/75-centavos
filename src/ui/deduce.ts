import { sfx } from "../audio/sfx";
import { DEDUCE_PENALTY_MS, type Deduction } from "../game/deductions";
import { el, esc, shuffledIdx, ui } from "./dom";

/** Pantalla de deducción: las pistas del corcho a la vista y las preguntas de quien hay que
 *  convencer. Resuelve con los milisegundos de penalización acumulados. */
export function openDeduction(d: Deduction, clues: { title: string; text: string }[]): Promise<number> {
  return new Promise((resolve) => {
    sfx("open");
    const box = el("div", "deduce");
    ui.append(box);
    let qi = 0;
    let penalty = 0;
    // la buena no cae siempre en el mismo sitio: cada pregunta mezcla sus opciones
    const orders = d.questions.map((q) => shuffledIdx(q.options.length));
    const paint = (msg = "", cls = "") => {
      const q = d.questions[qi];
      box.innerHTML = `
        <div class="cork">${clues.map((c) => `<div class="note" data-t="${esc(c.title)}"><b>${esc(c.title)}</b>${esc(c.text)}</div>`).join("")}</div>
        <div class="ask pixel-frame">
          <small>${esc(d.asker)} · PREGUNTA ${qi + 1} DE ${d.questions.length}</small>
          <p>${esc(q.q)}</p>
          <div class="opts">${orders[qi].map((i, n) => `<button class="btn opt" data-i="${i}"><span class="key">${n + 1}</span>${esc(q.options[i])}</button>`).join("")}</div>
          <div class="msg ${cls}">${msg || "Contesta con lo que dicen tus pistas. Teclas 1, 2 y 3."}</div>
        </div>`;
      box.querySelectorAll<HTMLButtonElement>(".opt").forEach((b) => (b.onclick = () => choose(Number(b.dataset.i))));
    };
    const choose = (i: number) => {
      const q = d.questions[qi];
      const b = box.querySelector(`.opt[data-i="${i}"]`) as HTMLButtonElement | null;
      if (!b || b.disabled) return;
      if (i === q.answer) {
        sfx("success");
        box.querySelector(`.note[data-t="${CSS.escape(q.clue)}"]`)?.classList.add("hit");
        qi++;
        if (qi >= d.questions.length) {
          setTimeout(() => {
            window.removeEventListener("keydown", onKey, true);
            box.remove();
            resolve(penalty);
          }, 700);
          return;
        }
        setTimeout(() => paint(), 600);
        return;
      }
      sfx("fail");
      penalty += DEDUCE_PENALTY_MS;
      b.disabled = true;
      b.classList.add("wrong");
      const note = box.querySelector(`.note[data-t="${CSS.escape(q.clue)}"]`);
      note?.classList.add("glow");
      const m = box.querySelector(".msg") as HTMLDivElement;
      m.className = "msg bad";
      m.textContent = `«¿Seguro?» Eso no es lo que dice tu pista "${q.clue}". Al otro lado resoplan: menos 10 segundos de línea.`;
    };
    const onKey = (e: KeyboardEvent) => {
      if (["1", "2", "3"].includes(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        choose(orders[qi]?.[Number(e.key) - 1] ?? -1);
      }
    };
    window.addEventListener("keydown", onKey, true);
    paint();
  });
}
