import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource/chango/latin-400.css";
import "@fontsource/courier-prime/latin-400.css";
import "@fontsource/courier-prime/latin-700.css";
// Página de perfil: la pared del jugador. Con ?u=alias, la de cualquiera que la tenga pública. Sin nada, la tuya:
// lo que lleva este navegador (y, con sesión, tu cuenta), las tazas que has encontrado y los retos.
import "./cuenta";
import { partidas, type Historia } from "./partidas";
import { viaje } from "./viaje";
import { api, entrar, hasAccounts, siHaySesion, type Perfil } from "../shared/auth";
import { NIVELES, PERSONAJES, RETOS } from "../retos/data";
import { progreso } from "../retos/progreso";

interface Juego { juego: string; misiones: number; terminado: boolean; rango: string; tiempo_ms: number }
interface Publico { alias: string; nombre: string; desde: string; juegos: Juego[] }

const root = document.querySelector<HTMLElement>("#perfil")!;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const tiempo = (ms: number) => { const m = Math.round(ms / 60000); return m < 1 ? "" : m < 60 ? `${m} min jugados` : `${Math.floor(m / 60)} h ${m % 60} min jugados`; };
const LUGAR: Record<Historia, string> = { "75-centavos": "Berkeley, 1986", "diez-dias": "Mountain View, 1995", "la-consulta": "San José, 1974", "codigo-cuervo": "Inglaterra, 1941", medianoche: "Bogotá, 1999" };
const TAZA = `<path d="M25 9h3.5a4.5 4.5 0 0 1 0 11H25"/><path class="cuerpo" d="M4 3h5l2 3 2.6-3H26v20a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/>`;

/** Lo que hay que enseñar de cada historia: lo de este navegador y, si llega de la cuenta y va más adelante, eso. */
function historias(nube: Juego[], soloNube = false) {
  return partidas().map((p) => {
    const j = nube.find((x) => x.juego === p.id), aqui = soloNube ? { hechas: 0, acabada: false, ms: 0 } : { hechas: p.hechas, acabada: p.acabada, ms: p.horas * 3.6e6 };
    return { ...p, hechas: Math.min(p.total, Math.max(aqui.hechas, j?.misiones ?? 0)), acabada: aqui.acabada || !!j?.terminado, ms: Math.max(aqui.ms, Number(j?.tiempo_ms ?? 0)), rango: j?.rango ?? "" };
  });
}
type Una = ReturnType<typeof historias>[number];
const cartel = (p: Una, i: number) => `<li><a class="cartel t${i}" href="${p.enlace}">
  <strong>${p.id === "la-consulta" ? `<img src="/img/portada/titulo-la-consulta.webp" width="1642" height="360" alt="La consulta" />` : p.titulo}</strong><small>${LUGAR[p.id]}</small>
  <img src="/img/portada/${p.id}.webp" width="480" height="360" alt="" loading="lazy" />
  ${p.acabada ? `<em>Completa</em><span>${tiempo(p.ms)}</span>` : p.hechas ? `<em>Misión ${p.hechas + 1} de ${p.total}</em><i style="--v:${p.hechas / p.total}"></i>` : `<em>Sin empezar</em>`}
</a></li>`;
function pared(todas: Una[], retos: number | null, conTazas: boolean): string {
  const n = todas.filter((p) => p.taza).length;
  const estante = `<div><h2>Las tazas</h2><div class="tabla">${todas.map((p) => `<svg class="taza ${p.taza ? "hay" : ""}" viewBox="0 0 34 30" fill="none" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="${p.taza ? `Taza de ${p.titulo}` : "Hueco sin taza"}">${TAZA}</svg>`).join("")}</div>
    <p class="nota-tazas" id="nota-tazas">${n === 5 ? "Las cinco. Misma taza, mismo golpe en el borde." : n ? `Llevas ${n} de 5. Siempre roja, siempre con el mismo golpe en el borde.` : "Vacía, por ahora. En cada historia hay una taza roja con un golpe en el borde."}</p></div>`;
  const marcador = `<div class="marcador"><h2>Retos</h2><ul>${retos === null ? NIVELES.map((nv) => { const rs = RETOS.filter((r) => r.nivel === nv.n), ok = rs.filter((r) => progreso.resueltos[r.id]).length; return `<li><img src="/img/mentores/${nv.personaje}-${ok === rs.length ? "alegre" : "normal"}.webp" width="56" height="56" alt="${PERSONAJES[nv.personaje].nombre}" /><span><b>${esc(nv.titulo)}</b><i style="--v:${ok / rs.length}"></i></span>${ok} de ${rs.length}</li>`; }).join("") : `<li style="grid-template-columns:1fr auto"><span><b>Resueltos</b><i style="--v:${retos / RETOS.length}"></i></span>${retos} de ${RETOS.length}</li>`}</ul><a href="/retos/">Ir a los retos</a></div>`;
  return `<ol class="carteles">${todas.map(cartel).join("")}</ol><div class="repisa">${conTazas ? estante : ""}${marcador}</div>${conTazas && n === 5 ? viaje() : ""}`;
}

async function ajeno(alias: string): Promise<void> {
  const r = await fetch(`/api/publico?alias=${encodeURIComponent(alias)}`);
  if (!r.ok) { root.innerHTML = `<h1>Perfil no encontrado</h1><p>Puede que no exista o que su dueño lo tenga en privado.</p><a class="boton" href="/">Ir a Eternal Games</a>`; return; }
  const p = (await r.json()) as Publico; document.title = `${p.nombre || p.alias} — Eternal Games`;
  const desde = new Date(p.desde).toLocaleDateString("es", { month: "long", year: "numeric" });
  root.innerHTML = `<div class="placa-nombre"><h1>${esc(p.nombre || p.alias)}</h1><p>@${esc(p.alias)}, jugando desde ${esc(desde)}</p></div>${pared(historias(p.juegos, true), Math.min(RETOS.length, p.juegos.find((x) => x.juego === "retos")?.misiones ?? 0), false)}`;
}

/** La tuya se ve siempre, con lo que lleva este navegador; la cuenta llega después y solo suma. */
async function propio(): Promise<void> {
  const pinta = (titulo: string, sub: string, nube: Juego[], suelo = "") => { root.innerHTML = `<div class="placa-nombre"><h1>${titulo}</h1><p>${sub}</p></div>${pared(historias(nube), null, true)}${suelo}`; };
  const jugadas = partidas().filter((p) => p.hechas).length;
  pinta("Tu cuarto", jugadas ? "Lo que llevas jugado en este navegador." : "Todavía vacío. Se llena según juegas.", []);
  if (!hasAccounts()) return;
  const clerk = await siHaySesion();
  if (!clerk?.isSignedIn) {
    root.insertAdjacentHTML("beforeend", `<section class="suelo"><h2>Guárdalo en tu cuenta</h2><p>Entra con Google o con tu correo para seguir desde cualquier computador y tener un perfil que puedes compartir. Jugar sigue siendo gratis y sin cuenta.</p><button type="button" class="boton" id="entrar">Entrar</button></section>`);
    root.querySelector<HTMLButtonElement>("#entrar")!.onclick = () => void entrar(); return;
  }
  const yo = await api<Perfil & { desde: string; juegos: Juego[] }>("/api/perfil"), enlace = `${location.origin}/perfil/?u=${yo.alias}`;
  pinta(esc(yo.nombre || yo.alias), `@${esc(yo.alias)}, jugando desde ${esc(new Date(yo.desde).toLocaleDateString("es", { month: "long", year: "numeric" }))}`, yo.juegos, `<section class="suelo"><form class="datos" autocomplete="off">
    <h2>Tus datos</h2>
    <label>Nombre visible<input name="nombre" maxlength="40" value="${esc(yo.nombre)}" /></label>
    <label>Alias, el de tu enlace<input name="alias" maxlength="24" value="${esc(yo.alias)}" pattern="[a-z0-9-]{3,24}" /></label>
    <label class="si ancho"><input type="checkbox" name="publico" ${yo.publico ? "checked" : ""} />Perfil público: cualquiera con el enlace puede verlo</label>
    <div class="fila ancho"><code>${esc(enlace)}</code><button type="button" class="copiar">Copiar enlace</button></div>
    <div class="fila ancho"><button class="boton" type="submit">Guardar</button><span class="aviso" aria-live="polite"></span></div>
  </form><div class="adios"><button type="button" class="borrar">Borrar mi cuenta</button><p hidden>Se borran la cuenta, el perfil y las partidas de la nube. No se puede deshacer. Lo que está en este navegador se queda. <button type="button" class="si-borrar">Sí, borrar todo</button> <button type="button" class="no-borrar">Mejor no</button></p></div></section>`);
  const adios = root.querySelector<HTMLElement>(".adios")!, seguro = adios.querySelector("p")!;
  adios.onclick = async (e) => {
    const b = (e.target as HTMLElement).closest("button"); if (!b) return;
    if (!b.matches(".si-borrar")) { seguro.hidden = !seguro.hidden; return; }
    b.disabled = true; b.textContent = "Borrando...";
    try { await api("/api/perfil", { method: "DELETE" }); await clerk.signOut().catch(() => undefined); location.href = "/perfil/"; } catch (err) { b.disabled = false; b.textContent = "Probar otra vez"; seguro.firstChild!.textContent = `${(err as Error).message} `; }
  };
  const form = root.querySelector("form")!, aviso = form.querySelector<HTMLElement>(".aviso")!;
  form.querySelector<HTMLButtonElement>(".copiar")!.onclick = async () => { await navigator.clipboard.writeText(enlace).catch(() => undefined); aviso.textContent = "Enlace copiado."; };
  form.onsubmit = async (e) => {
    e.preventDefault(); const fd = new FormData(form);
    try { await api("/api/perfil", { method: "PUT", body: JSON.stringify({ nombre: fd.get("nombre"), alias: String(fd.get("alias") ?? "").toLowerCase(), publico: fd.get("publico") === "on" }) }); await propio(); root.querySelector(".aviso")!.textContent = "Guardado."; } catch (err) { aviso.textContent = (err as Error).message; }
  };
}

const u = new URLSearchParams(location.search).get("u");
void (u ? ajeno(u) : propio()).catch(() => { root.insertAdjacentHTML("afterbegin", `<p class="fallo">No se pudo leer tu cuenta. Prueba de nuevo en un momento.</p>`); });
