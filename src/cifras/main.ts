// Las cifras: hasta qué misión llega la gente. Solo para quien hace el juego; con ?ejemplo=1 se ve con números inventados.
import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "../landing/cuenta";
import { api, conSesion, entrar, getClerk } from "../shared/auth";
import { ejemplo, embudo, gente, marcas, parte, type Fila } from "./embudo";

const raiz = document.querySelector<HTMLElement>("#cifras")!, DE_EJEMPLO = new URLSearchParams(location.search).get("ejemplo") === "1";
const JUEGOS: [string, string, () => Promise<{ title: string; act: number }[]>][] = [
  ["75-centavos", "75 Centavos", () => import("../game/missions").then((m) => m.MISSIONS)],
  ["diez-dias", "Diez días", () => import("../stories/diez-dias/content").then((m) => m.CONTENT.missions)],
  ["la-consulta", "La consulta", () => import("../stories/la-consulta/content").then((m) => m.CONTENT.missions)],
  ["codigo-cuervo", "Código Cuervo", () => import("../stories/codigo-cuervo/content").then((m) => m.CONTENT.missions)],
  ["medianoche", "Medianoche", () => import("../stories/medianoche/content").then((m) => m.CONTENT.missions)],
];
const RANGOS: [number, string][] = [[7, "7 días"], [30, "30 días"], [0, "Desde el comienzo"]], META = 20;
let juego = "75-centavos", dias = 0, filas: Fila[] = [];
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const recado = (html: string) => { raiz.innerHTML = `<section class="aviso">${html}</section>`; };
const grupo = (rotulo: string, clase: string, xs: [string | number, string][], ya: string | number) => `<div class="grupo" role="group" aria-label="${rotulo}">${xs.map(([v, t]) => `<button type="button" data-${clase}="${v}" aria-pressed="${v === ya}">${t}</button>`).join("")}</div>`;

async function pinta(): Promise<void> {
  const e = embudo(filas, juego), nombre = JUEGOS.find((j) => j[0] === juego)!, ms = await nombre[2]().catch(() => []), ticks = marcas(Math.max(...e.pasos.map((p) => p.n))), tope = ticks.at(-1)!;
  const titulo = (i: number) => (i ? `Misión ${i}${ms[i - 1] ? `: ${ms[i - 1].title}` : ""}` : "Empezaron"), peor = e.peor === null ? null : { i: e.peor, ...e.pasos[e.peor] };
  const frase = !e.empiezan ? "Todavía no ha empezado nadie en estos días." : peor ? `${gente(peor.pierde)} ${peor.pierde === 1 ? "se fue" : "se fueron"} sin pasar la misión ${peor.i}${ms[peor.i - 1] ? `, «${esc(ms[peor.i - 1].title)}»` : ""}. Es el escalón donde más gente se pierde.` : "Nadie se ha quedado en el camino.";
  raiz.innerHTML = `
    <h1>Hasta dónde llega la gente</h1>
    ${DE_EJEMPLO ? `<p class="de-mentira"><b>Números de ejemplo.</b> Están inventados para ver la página antes de que haya gente jugando.</p>` : ""}
    <div class="filtros">${grupo("Juego", "juego", JUEGOS.map(([id, t]) => [id, t]), juego)}${grupo("Días", "dias", RANGOS, dias)}</div>
    <section class="hoja">
      <dl class="tres"><div><dt>Empezaron</dt><dd>${e.empiezan.toLocaleString("es-CO")}</dd></div><div><dt>Terminaron</dt><dd>${e.terminan.toLocaleString("es-CO")}</dd></div><div><dt>Lo abrieron en un teléfono</dt><dd>${e.telefono.toLocaleString("es-CO")}</dd></div></dl>
      ${juego === "75-centavos" && !dias ? `<div class="veinte"><p><b>${e.terminan >= META ? "Ya van los veinte" : `Faltan ${META - e.terminan} para los veinte`}</b> que terminan el caso, la señal para abrir el pase.</p><div class="ventanas" aria-hidden="true">${Array.from({ length: META }, (_, i) => `<i class="${i < e.terminan ? "luz" : ""}"></i>`).join("")}</div></div>` : ""}
      <figure>
        <figcaption><h2>Personas que pasaron cada misión</h2><p>${frase}</p></figcaption>
        <div class="grafica" style="--n:${e.pasos.length}">
          <div class="eje" aria-hidden="true">${ticks.map((t) => `<span style="bottom:${(t / tope) * 100}%">${t.toLocaleString("es-CO")}</span>`).join("")}</div>
          <div class="campo">${ticks.slice(1).map((t) => `<hr style="bottom:${(t / tope) * 100}%" />`).join("")}
            <ol>${e.pasos.map((p, i) => `<li class="${i === peor?.i ? "peor" : ""}${i && ms[i - 1] && ms[i]?.act !== undefined && ms[i].act !== ms[i - 1].act ? " cierra" : ""}" tabindex="0" data-i="${i}" aria-label="${esc(titulo(i))}. ${gente(p.n)}${i ? `, ${parte(p.n, e.empiezan)} de las que empezaron` : ""}."><i style="height:${(p.n / tope) * 100}%">${i === peor?.i ? `<em>−${p.pierde}</em>` : i === 0 || i === e.pasos.length - 1 ? `<em>${p.n}</em>` : ""}</i></li>`).join("")}</ol>
          </div>
          <div class="pies" aria-hidden="true">${e.pasos.map((_, i) => `<span>${i === 0 ? "Inicio" : e.pasos.length > 20 ? (i % 5 === 0 ? i : "") : i}</span>`).join("")}</div>
          <div class="globo" hidden></div>
        </div>
      </figure>
      <p class="ojo">Cada navegador cuenta una vez: quien juega en dos computadores sale dos veces, y quien apagó el conteo no sale.${dias ? " En pocos días también aparecen personas que habían empezado antes, así que una misión puede tener más gente que la anterior." : ""}</p>
      <details><summary>Ver los números en una tabla</summary><div class="rueda"><table><thead><tr><th scope="col">Hasta dónde</th><th scope="col">Personas</th><th scope="col">De las que empezaron</th><th scope="col">Se fueron aquí</th></tr></thead><tbody>${e.pasos.map((p, i) => `<tr><th scope="row">${esc(titulo(i))}</th><td>${p.n.toLocaleString("es-CO")}</td><td>${parte(p.n, e.empiezan)}</td><td>${i ? p.pierde : ""}</td></tr>`).join("")}</tbody></table></div></details>
    </section>`;
  const globo = raiz.querySelector<HTMLElement>(".globo")!, caja = raiz.querySelector<HTMLElement>(".grafica")!;
  const muestra = (li: HTMLElement | null) => { if (!li) { globo.hidden = true; return; } const i = +li.dataset.i!, p = e.pasos[i], r = li.getBoundingClientRect(), c = caja.getBoundingClientRect(); globo.innerHTML = `<b>${gente(p.n)}</b><span>${esc(titulo(i))}</span>${i ? `<span>${parte(p.n, e.empiezan)} de las que empezaron</span>${p.pierde ? `<span>Aquí se ${p.pierde === 1 ? "fue 1" : `fueron ${p.pierde}`}</span>` : ""}` : ""}`; globo.hidden = false; const x = Math.max(0, Math.min(c.width - globo.offsetWidth, r.left - c.left + r.width / 2 - globo.offsetWidth / 2)); globo.style.left = `${x}px`; globo.style.top = `${Math.max(-8, li.querySelector("i")!.getBoundingClientRect().top - c.top - globo.offsetHeight - 34)}px`; };
  for (const li of raiz.querySelectorAll<HTMLElement>(".grafica li")) { li.onmouseenter = li.onfocus = () => muestra(li); li.onmouseleave = li.onblur = () => muestra(null); }
}
async function trae(): Promise<void> {
  if (DE_EJEMPLO) { const k = dias ? dias / 40 : 1; filas = ejemplo().map((f) => ({ ...f, n: Math.round(f.n * k) })); return pinta(); }
  try { filas = (await api<{ filas: Fila[] }>(`/api/pasos?dias=${dias}`)).filas; await pinta(); } catch (e) { const t = (e as Error).message; recado(/403|no son de esta/.test(t) ? `<h1>Esta cuenta no ve las cifras</h1><p>Solo las ve quien hace el juego. Si eres tú, agrega el id de tu cuenta a la variable <code>CIFRAS_DE</code> en Vercel. Lo encuentras en tu usuario de Clerk y empieza por <code>user_</code>.</p>` : `<h1>No pudimos traer las cifras</h1><p>El servidor no respondió. Prueba otra vez en un momento.</p><button type="button" class="boton" data-otra>Probar otra vez</button>`); }
}
raiz.addEventListener("click", (ev) => { const b = (ev.target as HTMLElement).closest("button"); if (!b) return; if (b.dataset.juego) { juego = b.dataset.juego; void pinta().then(() => raiz.querySelector<HTMLElement>(`[data-juego="${juego}"]`)?.focus()); } else if (b.dataset.dias) { dias = +b.dataset.dias; void trae().then(() => raiz.querySelector<HTMLElement>(`[data-dias="${dias}"]`)?.focus()); } else if (b.matches("[data-otra]")) void trae(); else if (b.matches("[data-entrar]")) void entrar(); });

if (DE_EJEMPLO) void trae();
else if (!conSesion()) recado(`<h1>Las cifras</h1><p>Hasta qué misión llega la gente en cada juego. Entra con la cuenta de quien los hace.</p><button type="button" class="boton" data-entrar>Entrar</button>`);
else void getClerk().then(() => trae());
