import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
// Portada: la página recorre el edificio (edificio.ts); la resta de Ruth se arregla aquí mismo, con
// el corrector del juego, y el botón de cuenta de la barra (sin sesión, "Entrar"; con sesión, el avatar de Clerk y tu perfil).
import type { Edificio, Parada } from "./edificio";
import { entrar, getClerk, hasAccounts } from "../shared/auth";

const slot = document.querySelector<HTMLElement>("#cuenta");

async function paint(): Promise<void> {
  if (!slot || !hasAccounts()) return;
  const clerk = await getClerk();
  if (!clerk) return;
  if (clerk.isSignedIn) {
    slot.innerHTML = `<a class="me" href="/perfil/">Mi perfil</a><span id="avatar"></span>`;
    clerk.mountUserButton(slot.querySelector("#avatar") as HTMLDivElement, { afterSignOutUrl: "/" } as never);
  } else {
    slot.innerHTML = `<button class="enter" type="button">Entrar</button>`;
    (slot.querySelector(".enter") as HTMLButtonElement).onclick = () => void entrar({ forceRedirectUrl: "/perfil/" });
  }
}

void (async () => {
  await paint();
  const clerk = await getClerk();
  let was = clerk?.isSignedIn;
  clerk?.addListener(() => {
    if (clerk.isSignedIn !== was) {
      was = clerk.isSignedIn;
      void paint();
    }
  });
})();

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

// el contador de Wes y el mensaje de Iris
const contador = document.querySelector("#contador")!, cable = document.querySelector("#cable")!, descifrar = document.querySelector("#descifrar")!;
document.querySelector("#visitar")!.addEventListener("click", () => { const n = Number(contador.textContent) + 1; contador.textContent = String(n); casa?.visita(n); });
descifrar.addEventListener("click", () => { cable.textContent = cable.textContent!.split(" ").reverse().join(" "); descifrar.textContent = cable.textContent.startsWith("EL") ? "Volver a cifrar" : "Descifrar"; });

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
    casa = await edificio(lienzo, (p) => tramos.find((t) => t.dataset.p === p)?.scrollIntoView({ behavior: "smooth" }), (c) => document.documentElement.style.setProperty("--cielo", c), matchMedia("(prefers-reduced-motion: reduce)").matches);
    sigue(); lienzo.classList.add("listo");
    if (import.meta.env.DEV) (window as never as Record<string, unknown>).casa = casa;
  } catch (e) { console.warn("Sin 3D:", e); document.documentElement.classList.add("sin3d"); } // queda la imagen fija del edificio
})();
