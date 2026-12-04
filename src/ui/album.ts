// Álbum de conceptos: las tarjetas que se van descubriendo al estrenar cada grupo de
// conceptos. Las que faltan salen tapadas, con una pista de cuántas quedan.
import { GROUPS } from "../game/concept-groups";
import { sfx } from "../audio/sfx";
import { el, esc, ui } from "./dom";
import { iconStyle } from "./moments";

export function openAlbum(seen: string[], all: string[]): Promise<void> {
  return new Promise((resolve) => {
    const groups = GROUPS.filter((g) => all.includes(g.key));
    const got = groups.filter((g) => seen.includes(g.key)).length;
    const box = el("div", "album pixel-frame");
    box.innerHTML = `
      <div class="al-head"><b>ÁLBUM DE CONCEPTOS</b><span>${got} de ${groups.length}</span></div>
      <div class="al-grid">${groups
        .map((g) =>
          seen.includes(g.key)
            ? `<div class="al-card"><div class="al-icon" style="${iconStyle(g.key, 3)}"></div><div class="al-title">${esc(g.title)}</div><div class="al-line">${esc(g.line)}</div></div>`
            : `<div class="al-card locked"><div class="al-q">?</div><div class="al-title">Sin descubrir</div></div>`,
        )
        .join("")}</div>
      <div class="al-foot">ESC o clic para cerrar</div>`;
    ui.append(box);
    sfx("open");
    const close = () => {
      window.removeEventListener("keydown", onKey, true);
      box.remove();
      sfx("close");
      resolve();
    };
    const onKey = (e: KeyboardEvent) => {
      if (["Escape", "Enter", "Space", "KeyE"].includes(e.code)) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener("keydown", onKey, true);
    box.addEventListener("click", close);
  });
}
