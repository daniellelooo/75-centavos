// Papeles y menús: portada, pausa, cuaderno y cierre de acto.
import { CHEAT } from "../../game/cheats";
import { ACTS, MISSIONS } from "../../game/missions";
import { rankOf } from "../../game/rank";
import type { Finale } from "../game/finales";
import type { TraceResult } from "../map/trace";
import { save } from "../game/progress";
import { el, esc, pickButton, rich, wait } from "./ui";

const close = async (e: HTMLElement) => { e.classList.add("fuera"); await wait(450); e.remove(); };

export async function cover(auto: boolean): Promise<string> {
  const m = MISSIONS[save.done], started = save.done > 0 || save.briefed;
  const c = el("portada", `<h1>75 Centavos</h1><p>Aprende JavaScript resolviendo un caso inspirado en hechos reales.</p>
    ${m && started ? `<p class="donde">Acto ${m.act}, ${esc(ACTS[m.act - 1].title)}. Misión ${save.done + 1} de ${MISSIONS.length}: ${esc(m.title)}</p>` : ""}
    <div class="fila">${m ? `<button data-r="seguir">${started ? "Continuar" : "Empezar"}</button>` : `<button data-r="cuaderno">Abrir el cuaderno</button>`}${started ? `<button class="claro" data-r="nueva">Empezar de nuevo</button>` : ""}</div>`);
  const r = auto ? (await wait(600), "seguir") : await pickButton(c);
  void close(c); return r;
}

export async function confirmBox(title: string, text: string, yes: string): Promise<boolean> {
  const c = el("velo", `<div class="hoja"><h2>${esc(title)}</h2><p>${esc(text)}</p><div class="fila"><button data-r="no">Volver</button><button class="claro" data-r="si">${esc(yes)}</button></div></div>`);
  const r = await pickButton(c); void close(c); return r === "si";
}

export async function pauseMenu(muted: boolean): Promise<string> {
  const c = el("velo", `<div class="hoja pausa"><h2>Pausa</h2><button data-r="seguir">Seguir</button><button data-r="cuaderno">Cuaderno</button><button data-r="sonido">${muted ? "Encender el sonido" : "Apagar el sonido"}</button><button data-r="portada">Volver a la portada</button></div>`);
  const key = (e: KeyboardEvent) => { if (e.key === "Escape") c.querySelector<HTMLButtonElement>("[data-r=seguir]")!.click(); };
  window.addEventListener("keydown", key); const r = await pickButton(c); window.removeEventListener("keydown", key);
  void close(c); return r;
}

/** El cuaderno de Sam: por cada misión resuelta, la pista, la lección y la chuleta. */
export async function notebook(): Promise<void> {
  const done = MISSIONS.slice(0, save.done), c = el("velo", "");
  let i = Math.max(0, done.length - 1);
  await new Promise<void>((res) => {
    const paint = () => {
      const m = done[i];
      c.innerHTML = `<div class="cuaderno"><nav>${ACTS.map((a) => { const ms = done.filter((x) => x.act === a.n); return ms.length ? `<h3>${esc(a.title)}</h3>${ms.map((x) => `<button class="${x === m ? "on" : ""}" data-i="${done.indexOf(x)}">${esc(x.title)}</button>`).join("")}` : ""; }).join("") || "<p>Aún no hay nada escrito. La primera página se llena al resolver la primera misión.</p>"}</nav>
        <article>${m ? `<h2>${esc(m.lesson.title)}</h2><p>${rich(m.lesson.body)}</p><pre>${esc(m.lesson.example)}</pre><h3>Para recordar</h3><pre>${esc(CHEAT[m.id] ?? "")}</pre><div class="recorte"><b>${esc(m.clue.title)}</b><p>${esc(m.clue.text)}</p></div>` : ""}</article><button class="cerrar" data-r="x">Cerrar</button></div>`;
      c.querySelectorAll<HTMLButtonElement>("[data-i]").forEach((b) => (b.onclick = () => { i = +b.dataset.i!; paint(); }));
      c.querySelector<HTMLButtonElement>(".cerrar")!.onclick = () => finish();
      c.querySelector<HTMLButtonElement>("nav .on")?.focus();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); if (e.key === "ArrowDown" && i < done.length - 1) { i++; paint(); } if (e.key === "ArrowUp" && i > 0) { i--; paint(); } };
    const finish = () => { window.removeEventListener("keydown", key); res(); };
    window.addEventListener("keydown", key); paint();
  });
  await close(c);
}

/** Cierre de acto: lo aprendido, cómo fue cada misión y el rastreo. Devuelve "seguir" o "repetir". */
export async function endCard(act: number, f: Finale, t: TraceResult, auto: boolean): Promise<string> {
  const ms = MISSIONS.filter((m) => m.act === act);
  const c = el("velo cierre", `<div class="hoja expediente"><h2>${f.closing ? "Historia completada" : `Acto ${act} completado`}</h2>
    <p>${act === 1 ? "Empezaste sin saber programar. Ya sabes:" : "Nuevo en tu cuaderno:"}</p><ul class="sabes">${f.learned.map((l) => `<li>${rich(l)}</li>`).join("")}</ul>
    <table>${ms.map((m) => { const a = save.attempts[m.id] ?? 1, h = save.hintsUsed[m.id] ?? 0; return `<tr><td>${esc(m.title)}</td><td>${a} intento${a > 1 ? "s" : ""}</td><td>${a === 1 && !h ? "Perfecto" : !h ? "Sin pistas" : `${h} pista${h > 1 ? "s" : ""}`}</td></tr>`; }).join("")}</table>
    ${t.total ? `<p>${t.cut ? `Rastreo cortado en el salto ${t.hops + 1} de ${t.total}. El resto llegó tarde, por los registros.` : `Rastreo completo. Sobraron ${t.left} segundos${t.errors ? `, con ${t.errors} error${t.errors > 1 ? "es" : ""}` : ", sin errores"}.`}</p>` : ""}
    <p>${f.closing ? "Nivel alcanzado: <b>Desarrollador JavaScript junior</b>" : `Nuevo rango: <b>${esc(rankOf(save.done))}</b>`}</p>
    ${f.closing ? "" : `<p class="tenue">${rich(f.teaser)}</p>`}
    <div class="fila"><button data-r="seguir">${f.next ? `Continuar: acto ${f.next}` : "Volver al laboratorio"}</button>${t.cut ? `<button class="claro" data-r="repetir">Repetir el rastreo</button>` : ""}</div></div>`);
  const r = auto ? (await wait(900), "seguir") : await pickButton(c);
  void close(c); return r;
}
