// «Ordenar»: la impresora soltó un programa a tiras y hay que ponerlas en orden, con el ratón o con las flechas.
// No se compara con una solución: el orden se ejecuta de verdad y cuenta lo que imprime.
import type { Mission } from "../../game/types";
import { grabar } from "../../shared/pasos";
import { taskHtml } from "../../ui/example";
import { REVUELTOS } from "../game/revueltos";
import { snd } from "../audio/sound";
import type { Reto } from "./terminal-retos";
import { esc, wait } from "./ui";

/** Ejecuta un orden y devuelve lo que imprime, o por qué no arranca. */
export async function prueba(m: { id: string }, lineas: string[]): Promise<{ salida: string[]; error?: string }> {
  const code = lineas.join("\n"), g = await grabar(code, { mision: { id: m.id }, async: /\bawait\b/.test(code) || undefined }); return { salida: g.salida, error: g.cortada ? "No termina nunca." : g.error };
}
/** Las tiras no tienen erratas: lo que falla es el sitio, y eso es lo que se cuenta. */
const porque = (e: string) => { const n = e.match(/llamado "([^"]+)"/)?.[1]; return n ? `No llega al final: usa <b>${esc(n)}</b> antes de que exista.` : /^La máquina no entiende/.test(e) ? "No arranca: hay una llave que se abre y no se cierra donde toca." : /^Algo falló/.test(e) ? "No llega al final: usa una variable antes de crearla." : `No llega al final. ${esc(e.split(/(?<=\.) /)[0])}`; };
const giro = (i: number) => (((i * 37) % 11) - 5) * 0.11;

export function ordenar(box: HTMLElement, m: Mission): Reto {
  const p = REVUELTOS[m.id]; let orden = [...p.mezcla], cogida: HTMLElement | null = null, fallos = 0, hecho = false, ocupado = false, ok!: () => void; const done = new Promise<void>((r) => (ok = r));
  box.innerHTML = `<p class="tarea">${taskHtml(p.q)}</p><ol class="tiras" aria-label="Tiras del programa">${orden.map((i) => `<li data-i="${i}" style="--g:${giro(i)}deg"><button>${esc(p.lineas[i])}</button></li>`).join("")}</ol>
    <div class="tras" aria-live="polite"><p class="tenue">Arrástralas con el ratón. Con el teclado: flechas para elegir, Espacio para agarrar y soltar.</p></div><div class="mandos"><button class="run probar">Probar el orden</button><button class="ver" hidden>Ver el orden</button></div>`;
  const ol = box.querySelector<HTMLElement>(".tiras")!, tras = box.querySelector<HTMLElement>(".tras")!, probar = box.querySelector<HTMLButtonElement>(".probar")!, ver = box.querySelector<HTMLButtonElement>(".ver")!, lis = () => [...ol.children] as HTMLElement[], boton = (l: Element) => l.querySelector<HTMLButtonElement>("button")!;
  const limpia = () => lis().forEach((l) => l.classList.remove("ojo"));
  /** Cambia el orden en la página y deja que cada tira vaya desde donde estaba. */
  const pon = (fn: () => void, menos: HTMLElement | null = null) => {
    const antes = new Map(lis().map((l) => [l, l.offsetTop])); fn(); orden = lis().map((l) => +l.dataset.i!);
    for (const l of lis()) { const d = antes.get(l)! - l.offsetTop; if (d && l !== menos) l.animate([{ translate: `0 ${d}px` }, { translate: "0 0" }], { duration: 170, easing: "cubic-bezier(.2,.8,.3,1)" }); }
  };
  const mueve = (l: HTMLElement, a: number) => { const all = lis(), i = all.indexOf(l), j = Math.max(0, Math.min(all.length - 1, a)); if (i === j) return; snd.papel(); pon(() => (j > i ? all[j].after(l) : all[j].before(l)), null); };
  const suelta = () => { cogida?.classList.remove("cogida"); cogida = null; };

  // ---------------------------------------------------------------- ratón
  ol.addEventListener("pointerdown", (e) => {
    const l = (e.target as HTMLElement).closest<HTMLElement>("li"); if (!l || hecho || e.button) return; e.preventDefault(); suelta(); limpia(); boton(l).focus({ preventScroll: true }); cogida = l; l.classList.add("cogida"); snd.papel(); ol.setPointerCapture(e.pointerId);
    let agarre = e.clientY - l.getBoundingClientRect().top; const r0 = ol.getBoundingClientRect(), h = l.offsetHeight;
    const va = (q: PointerEvent) => {
      const y = q.clientY - r0.top + ol.scrollTop - agarre, all = lis(), i = all.indexOf(l), centro = y + h / 2; let j = i; while (j > 0 && centro < all[j - 1].offsetTop + all[j - 1].offsetHeight * 0.5) j--; while (j < all.length - 1 && centro > all[j + 1].offsetTop + all[j + 1].offsetHeight * 0.5) j++;
      if (j !== i) { snd.pulso(); pon(() => (j > i ? all[j].after(l) : all[j].before(l)), l); } l.style.translate = `0 ${y - l.offsetTop}px`;
    };
    const fin = () => { ol.removeEventListener("pointermove", va); ol.removeEventListener("pointerup", fin); ol.removeEventListener("pointercancel", fin); const d = l.style.translate; l.style.translate = ""; if (d) l.animate([{ translate: d }, { translate: "0 0" }], { duration: 130, easing: "ease-out" }); suelta(); snd.chincheta(); };
    ol.addEventListener("pointermove", va); ol.addEventListener("pointerup", fin); ol.addEventListener("pointercancel", fin);
  });
  // ---------------------------------------------------------------- teclado
  ol.addEventListener("keydown", (e) => {
    const l = (e.target as HTMLElement).closest<HTMLElement>("li"); if (!l || hecho) return; const all = lis(), i = all.indexOf(l), d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (cogida) { suelta(); snd.chincheta(); } else { limpia(); cogida = l; l.classList.add("cogida"); snd.papel(); } return; }
    if (!d) return; e.preventDefault(); if (cogida) { mueve(cogida, i + d); boton(cogida).focus(); } else (all[i + d] ? boton(all[i + d]) : probar).focus();
  });
  probar.addEventListener("keydown", (e) => { if (e.key === "ArrowUp" && !hecho) { e.preventDefault(); const all = lis(); boton(all[all.length - 1]).focus(); } });
  ol.addEventListener("click", (e) => e.preventDefault());

  // ---------------------------------------------------------------- probar
  const meta = prueba(m, p.lineas), acaba = (salida: string[]) => {
    hecho = true; snd.bien(); ol.classList.add("grapadas"); lis().forEach((l) => (boton(l).disabled = true)); ver.hidden = true;
    tras.innerHTML = `<p class="bien">Imprime: <b>${esc(salida.join(", "))}</b>. ${taskHtml(p.bien)}</p>`; probar.textContent = "Escribir el programa"; probar.onclick = () => ok(); probar.disabled = false; probar.focus({ preventScroll: true });
  };
  const corre = async () => {
    if (ocupado || hecho) return; ocupado = true; suelta(); limpia(); probar.disabled = true; snd.tecla(); tras.innerHTML = `<p class="tenue">Ejecutando</p>`;
    const quiere = (await meta).salida, r = await prueba(m, orden.map((i) => p.lineas[i])); ocupado = false; probar.disabled = false; if (!box.isConnected) return;
    if (!r.error && r.salida.join("\n") === quiere.join("\n")) return acaba(r.salida);
    snd.mal(); fallos++; const sale = r.salida.length ? `Imprime <b>${esc(r.salida.join(", "))}</b>, y tenía que imprimir <b>${esc(quiere.join(", "))}</b>.` : r.error ? porque(r.error) : "No imprime nada.";
    const mal = orden.findIndex((i, n) => p.lineas[i] !== p.lineas[n]), ojo = fallos > 1 && mal >= 0; if (ojo) lis()[mal].classList.add("ojo"); if (fallos > 2) ver.hidden = false;
    tras.innerHTML = `<p class="mal">${sale}${ojo ? " La primera fuera de sitio es la marcada." : ""}</p>`; if (!r.error || fallos > 1) boton(lis()[Math.max(0, mal)]).focus({ preventScroll: true });
  };
  const ordena = async (ms: number) => { for (let n = 0; n < p.lineas.length; n++) { const l = lis().find((x) => +x.dataset.i! === n)!; if (lis().indexOf(l) !== n) { mueve(l, n); await wait(ms); } } };
  probar.onclick = () => void corre(); ver.onclick = async () => { ver.hidden = true; await ordena(220); await corre(); };
  return { done, focus: () => boton(ol.firstElementChild!)?.focus({ preventScroll: true }), async solve(fast) { await wait(fast ? 60 : 1500); await ordena(fast ? 30 : 420); await corre(); await wait(fast ? 80 : 1700); probar.click(); } };
}
