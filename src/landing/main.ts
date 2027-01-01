import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "@fontsource/chango/latin-400.css";
import "@fontsource/courier-prime/latin-400.css";
import "@fontsource/courier-prime/latin-700.css";
import "./placas.css";
// Portada: la página recorre el edificio (edificio.ts); la resta de Ruth se arregla aquí mismo, con
// el corrector del juego, y las placas muestran lo que cada jugador lleva.
import type { Edificio, Parada } from "./edificio";
import "./cuenta";
import { partidas } from "./partidas";

// ------------------------------------------------------------------ la terminal de la portada
const form = document.querySelector<HTMLFormElement>("#tubo")!, linea = form.querySelector("input")!, salida = form.querySelector("output")!;
const corrector = () => Promise.all([import("../maqueta/game/execute"), import("../game/missions")]);
linea.addEventListener("focus", () => void corrector(), { once: true });
const escribe = (logs: string[], texto: string) => {
  salida.replaceChildren();
  if (logs.length) { const b = document.createElement("b"); b.textContent = "> " + logs[0]; salida.append(b); }
  salida.append(texto);
};
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const boton = form.querySelector("button")!; boton.disabled = true;
  try {
    const [{ execute }, { MISSIONS }] = await corrector();
    const v = await execute(MISSIONS.find((m) => m.id === "m2")!, `let diferencia = ${linea.value};\nconsole.log(diferencia);`);
    escribe(v.logs, v.pass ? "No es cero. Nueve segundos de computadora que nadie pagó." : v.feedback);
    if (v.pass) casa?.resuelto();
  } catch { escribe([], "La terminal no pudo arrancar. Recarga la página."); }
  boton.disabled = false;
});

// ------------------------------------------------------------------ lo que llevas
const TAZA = `<svg class="taza" viewBox="0 0 34 30" aria-hidden="true"><path class="asa" d="M25 9h3.5a4.5 4.5 0 0 1 0 11H25"/><path class="cuerpo" d="M4 3h5l2 3 2.6-3H26v20a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/></svg>`;
const todas = partidas(), halladas = todas.filter((p) => p.taza).length;
for (const p of todas) {
  const boton = document.querySelector<HTMLAnchorElement>(`[data-historia="${p.id}"]`), avance = document.querySelector<HTMLElement>(`[data-avance="${p.id}"]`), fila = document.querySelector<HTMLElement>(`[data-fila="${p.id}"]`);
  if (boton) boton.textContent = p.enMarcha ? "Seguir jugando" : p.acabada ? "Jugar otra vez" : `Jugar ${p.titulo}`;
  if (avance && (p.enMarcha || p.acabada)) { avance.innerHTML = p.acabada ? "Historia completa" : `Misión ${p.hechas + 1} de ${p.total}<i style="--v:${p.hechas / p.total}"></i>`; avance.classList.add("llevas"); }
  if (fila) { fila.insertAdjacentHTML("beforeend", TAZA); fila.classList.toggle("con-taza", p.taza); if (p.enMarcha || p.acabada) fila.querySelector("i")!.textContent = p.acabada ? "Completa" : `Misión ${p.hechas + 1} de ${p.total}`; }
}
const sigues = [...todas].reverse().find((p) => p.enMarcha), empezar = document.querySelector<HTMLAnchorElement>("#empezar")!;
if (sigues) { empezar.href = sigues.enlace; empezar.textContent = `Seguir con ${sigues.titulo}`; document.querySelector<HTMLAnchorElement>(".barra .jugar")!.href = sigues.enlace; }
if (halladas) document.querySelector("#tazas")!.textContent = halladas < 5 ? `Llevas ${halladas} de 5 tazas. Hay una escondida en cada historia.` : "Tienes las cinco tazas. Búscalas ahora en tu perfil.";

// ------------------------------------------------------------------ los clips: se cargan y suenan en silencio solo cuando su placa está a la vista
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, clips = [...document.querySelectorAll<HTMLVideoElement>("video.clip")];
const mira = new IntersectionObserver((es) => { for (const { target, isIntersecting } of es) { const v = target as HTMLVideoElement; if (isIntersecting && !quieto) { if (!v.src) v.src = `/clips/${v.dataset.clip}.mp4`; void v.play().catch(() => undefined); } else v.pause(); } }, { threshold: 0.35 });
for (const v of clips) mira.observe(v);

// ------------------------------------------------------------------ el edificio
const lienzo = document.querySelector<HTMLCanvasElement>("#edificio")!, tramos = [...document.querySelectorAll<HTMLElement>(".tramo")], botones = [...document.querySelectorAll<HTMLAnchorElement>(".botonera a")], pie = document.querySelector("footer")!;
let casa: Edificio | null = null;
/** Cada tramo sujeta su parada mientras su texto está quieto; entre tramo y tramo, la cámara viaja. */
function sigue() {
  const vh = innerHeight, movil = innerWidth < 900, r = tramos.map((t) => t.getBoundingClientRect());
  const ini = (i: number) => (movil ? r[i].top - vh * 0.62 : r[i].top - vh * 0.12), fin = (i: number) => (movil ? r[i].bottom - vh * 0.8 : r[i].bottom - vh * 0.88);
  let i = 0; while (i < r.length - 1 && fin(i) < 0) i++;
  const p = (j: number) => tramos[j].dataset.p as Parada, viaje = i > 0 && ini(i) > 0, a = viaje ? i - 1 : i, k = viaje ? 1 - ini(i) / Math.max(1, ini(i) - fin(i - 1)) : 0;
  casa?.va(p(a), p(i), k); casa?.activa(pie.getBoundingClientRect().top > 60);
  const aqui = p(k > 0.5 || !viaje ? i : a); for (const b of botones) b.toggleAttribute("aria-current", b.dataset.p === (aqui === "terminal" ? "sotano" : aqui));
}
addEventListener("scroll", sigue, { passive: true }); addEventListener("resize", sigue); sigue();
void (async () => {
  try {
    const [{ edificio }] = await Promise.all([import("./edificio"), document.fonts.load("40px Bungee"), document.fonts.load('600 30px "IBM Plex Mono"')]);
    casa = await edificio(lienzo, (p) => tramos.find((t) => t.dataset.p === p)?.scrollIntoView({ behavior: "smooth" }), (c) => document.documentElement.style.setProperty("--cielo", c), quieto);
    sigue(); lienzo.classList.add("listo");
    if (import.meta.env.DEV) (window as never as Record<string, unknown>).casa = casa;
  } catch (e) { console.warn("Sin 3D:", e); document.documentElement.classList.add("sin3d"); } // queda la imagen fija del edificio
})();

// ------------------------------------------------------------------ el caso de hoy, y el enlace para abrir los juegos en el computador
void import("../caso/logica").then(({ delDia, numero }) => { const c = delDia(numero()); document.querySelector("#hoy-t")!.textContent = `Hoy: ${c.titulo}.`; document.querySelector("#hoy-h")!.textContent = c.historia; });
const mandame = document.querySelector<HTMLButtonElement>("#mandame");
mandame?.addEventListener("click", async () => { const url = `${location.origin}/`; try { if (navigator.share) await navigator.share({ title: "Eternal Games", text: "Para abrir en el computador", url }); else { await navigator.clipboard.writeText(url); mandame.textContent = "enlace copiado"; } } catch { /* canceló */ } });
