// Lo que se dibuja encima de la maqueta: diálogo, objetivo, etiqueta, globos, cortinas y tarjetas.
import { settings } from "../../game/settings";
import type { Line } from "../../game/types";
import { snd } from "../audio/sound";

const root = document.querySelector<HTMLDivElement>("#ui")!;
export const el = (cls: string, html = "", tag = "div"): HTMLElement => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; root.append(e); return e; };
/** Escala de lo que va encima de la maqueta: crece con la pantalla y con el tamaño de letra elegido. */
export const LETRA = { normal: 1, grande: 1.14, enorme: 1.28 } as const;
const escala = () => document.documentElement.style.setProperty("--e", (Math.min(1.7, Math.max(1, Math.min(innerWidth / 1440, innerHeight / 810))) * LETRA[settings.letra]).toFixed(3));
escala(); window.addEventListener("resize", escala); document.addEventListener("letra", escala);
export const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
/** Texto con `código` marcado. */
export const rich = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
export const NAMES: Record<string, string> = { ruth: "Ruth", sam: "Sam", kessler: "Dr. Kessler", margarita: "Margarita", gus: "Gus", rochy: "Rochy", el: "hunter", emil: "Emil", comprador: "Al teléfono", comisaria: "La comisaria", greta: "Greta" };

const card = el("tarjeta"), goalEl = el("objetivo"), tag = el("etiqueta"), veil = el("cortina");
card.hidden = goalEl.hidden = tag.hidden = true;
goalEl.setAttribute("role", "status"); card.setAttribute("aria-live", "polite");

let advance: (() => void) | null = null;
export const isTalking = () => advance !== null;
export const pressAdvance = () => advance?.();

/** Una línea en la tarjeta. Con el primer toque se completa; con el segundo, sigue. */
export async function say(line: Line, auto: boolean, onChar?: (talking: boolean) => void): Promise<void> {
  const name = NAMES[line.who] ?? "";
  card.className = `tarjeta ${line.who}`;
  card.innerHTML = `${name ? `<b>${name}</b>` : ""}<p><span class="v"></span><span class="r"></span></p>${auto ? "" : "<kbd>Espacio</kbd>"}`;
  card.hidden = false;
  const v = card.querySelector(".v")!, r = card.querySelector(".r")!, text = line.text;
  let done = false, skip = false;
  const next = new Promise<void>((res) => { advance = () => (done ? res() : void (skip = true)); });
  onChar?.(true);
  const pasoTexto = auto ? 4 : settings.texto === "entero" ? 1e4 : settings.texto === "rapido" ? 3 : 1;
  for (let i = 0; i <= text.length && !skip; i += pasoTexto) {
    v.textContent = text.slice(0, i); r.textContent = text.slice(i);
    if (i % 3 === 0 && line.who !== "narrador") snd.voz(line.who);
    await wait(/[.?!:]/.test(text[i - 1] ?? "") && !auto && pasoTexto === 1 ? 130 : 17);
  }
  v.textContent = text; r.textContent = ""; done = true; card.classList.add("lista"); onChar?.(false);
  await (auto ? wait(120 + text.length * 2) : next);
  advance = null; card.hidden = true;
}

/** Qué hay que hacer ahora. `ayuda` dice cómo: solo la primera vez. */
export function goal(text: string | null, title = "", ayuda = ""): void {
  goalEl.hidden = !text; if (!text) return;
  goalEl.innerHTML = `${title ? `<small>${esc(title)}</small>` : ""}${esc(text)}${ayuda ? `<em>${esc(ayuda)}</em>` : ""}`;
  goalEl.classList.remove("entra"); void goalEl.offsetWidth; goalEl.classList.add("entra");
}
export function showTag(label: string | null, x = 0, y = 0): void {
  tag.hidden = !label; if (!label) return;
  if (tag.dataset.l !== label) { tag.dataset.l = label; tag.innerHTML = `<kbd>E</kbd>${esc(label)}`; }
  const w = tag.offsetWidth / 2 + 14; x = Math.min(innerWidth - w, Math.max(w, x));
  tag.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`;
}
/** Hacia dónde queda lo que toca hacer cuando no cabe en la pantalla: un papelito en el borde con una flecha. Se puede pulsar. */
const rumbo = el("rumbo", `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12h17M12.5 5l7 7-7 7"/></svg><span></span>`, "button"); rumbo.hidden = true; rumbo.tabIndex = -1;
export function showRumbo(label: string | null, x = 0, y = 0, ve?: () => void): void {
  rumbo.hidden = !label; if (!label) return;
  const t = rumbo.lastElementChild!; if (t.textContent !== label) t.textContent = label; rumbo.onclick = () => ve?.();
  const W = innerWidth, H = innerHeight, w = rumbo.offsetWidth / 2 + 16, h = rumbo.offsetHeight / 2, px = Math.min(W - w, Math.max(w, x)), py = Math.min(H - h - 18, Math.max(h + 104, y));
  rumbo.classList.toggle("der", x > W / 2); rumbo.style.setProperty("--a", `${Math.round((Math.atan2(y - py, x - px) * 180) / Math.PI)}deg`);
  rumbo.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px) translate(-50%, -50%)`;
}

/** Globos cortos que siguen a una figura. El director los coloca en cada fotograma. */
export const balloons = new Set<{ el: HTMLElement; at: () => [number, number] }>();
export async function balloon(text: string, at: () => [number, number], ms: number): Promise<void> {
  const b = { el: el("globo", esc(text)), at }; { const [x, y] = at(); b.el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)`; } balloons.add(b);
  await wait(ms); b.el.classList.add("fuera"); await wait(220); balloons.delete(b); b.el.remove();
}

/** Cortina negra entre escenas, con una hora o un lugar si hace falta. */
export async function curtain(on: boolean, text = "", secs = 0.6): Promise<void> {
  veil.style.transitionDuration = `${secs}s`; veil.style.visibility = "";
  if (on) veil.innerHTML = text ? `<p>${esc(text)}</p>` : "";
  veil.classList.toggle("on", on); await wait(secs * 1000); if (!on) void despeja();
}
/** Abierta del todo se quita de en medio, con su letrero: una capa transparente a pantalla completa cuesta y puede dejar un fantasma. */
async function despeja() {
  const abierta = () => !veil.classList.contains("on");
  while (abierta() && +getComputedStyle(veil).opacity > 0.01) await wait(80); // con el equipo ocupado, la transición acaba después que el reloj
  if (abierta()) { veil.innerHTML = ""; veil.style.visibility = "hidden"; }
}

/** Portadilla de acto. */
export async function actCard(n: number, title: string, date: string, auto: boolean): Promise<void> {
  const c = el("acto", `<p>Acto ${n}</p><h2>${esc(title)}</h2><p>${esc(date)}</p>`);
  await wait(auto ? 900 : 3000); c.classList.add("fuera"); await wait(700); c.remove();
}

/** Aviso breve arriba: pista nueva, concepto nuevo. */
export async function toast(small: string, text: string): Promise<void> {
  const t = el("aviso", `<small>${esc(small)}</small>${esc(text)}`); await wait(3200); t.classList.add("fuera"); await wait(500); t.remove();
}

/** Quien venía pasando líneas con la barra no pulsa sin querer lo que acaba de salir: al principio no se hace caso a la barra
 *  ni a Enter, y un botón nunca se pulsa por dejarlas apretadas. Devuelve cómo quitarlo. */
export function gracia(ms = 550): () => void {
  const t0 = performance.now(), f = (e: KeyboardEvent) => { if ((e.key === " " || e.key === "Enter") && (performance.now() - t0 < ms || (e.repeat && (e.target as HTMLElement).closest?.("button")))) { e.preventDefault(); e.stopImmediatePropagation(); } };
  addEventListener("keydown", f, true); addEventListener("keyup", f, true); return () => { removeEventListener("keydown", f, true); removeEventListener("keyup", f, true); };
}
/** Espera a que se pulse uno de los botones con data-r y devuelve su valor. */
export const pickButton = (box: HTMLElement): Promise<string> => new Promise((res) => {
  const ya = gracia(); box.querySelectorAll<HTMLButtonElement>("button[data-r]").forEach((b) => (b.onclick = () => { ya(); res(b.dataset.r!); }));
  box.querySelector<HTMLButtonElement>("button[data-r]")?.focus();
});
