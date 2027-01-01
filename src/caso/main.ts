// El caso del día: se interroga a las líneas de un programa y se acusa a la que tiene el error.
import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "../landing/cuenta";
import { grabar, type Grabacion } from "../shared/pasos";
import { declara, delDia, guarda, type Marca, marcas, numero, racha, rango, resumen, semana } from "./logica";

const $ = <T extends HTMLElement>(q: string) => document.querySelector<T>(q)!, esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const HOY = numero(), pide = Number(new URLSearchParams(location.search).get("n")), N = Number.isInteger(pide) && pide > 0 && pide <= HOY ? pide : HOY, caso = delDia(N), lineas = caso.codigo.split("\n");
const fecha = new Date(); fecha.setDate(fecha.getDate() - (HOY - N)); const dia = semana(fecha);
/** Las líneas que solo cierran no van a la rueda. El resto lleva su número y un vecino que la representa. */
const mudas = new Set(lineas.flatMap((l, i) => (/^[\])};,\s]*$|^\s*\}\s*else\s*\{\s*$/.test(l) ? [i + 1] : []))), quienes = lineas.map((_, i) => i + 1).filter((n) => !mudas.has(n));
const VECINOS = ["nora", "penrose", "camilo", "iris", "grant", "beatriz", "pat", "lena"], vecino = (n: number) => VECINOS[(quienes.indexOf(n) * 3 + N) % 8], visible = (n: number) => quienes.indexOf(n) + 1;
const MENTOR = ["margarita", "margarita", "gus", "gus", "rochy", "rochy", "margarita"][caso.nivel - 1];
const EMPIEZA = ["Los lunes se empieza suave. Toca una línea y pregúntale qué hizo.", "Hoy alguien decidió mal. Pregúntales y mira qué contestan.", "Este da vueltas. Cuéntalas antes de acusar a nadie.", "Listas. Recuerda que se cuentan desde cero. No digo más.", "Viernes de funciones: fíjate en lo que entra y en lo que sale.", "Sábado. Este ya pica un poco.", "El del domingo engaña a cualquiera. A mí también me pasó."][caso.nivel - 1];
const guardada = marcas()[N] as (Marca & { p?: number[]; x?: number[]; fin?: boolean }) | undefined, pregunto = new Set<number>(guardada?.p ?? []), libres = new Set<number>((guardada?.x ?? []).filter((n) => !acierta(n)));
let sel = 0, nuevo = 0, fin: "" | "si" | "no" = guardada?.fin ? (guardada.ok ? "si" : "no") : "", quien = guardada?.fin && guardada.ok ? guardada.x!.at(-1)! : caso.culpable, grabado: Grabacion | null = null, dice = Object.keys(marcas()).length ? EMPIEZA : "Una de estas líneas tiene el error. Toca cualquiera y pregúntale qué hizo; cuando sospeches, acúsala.", animo = "normal";
function acierta(n: number) { return n === caso.culpable || !!caso.otras?.some(([o]) => o === n); }
const acusadas = () => libres.size + (fin === "si" ? 1 : 0), marca = (): Marca => ({ i: pregunto.size, a: acusadas(), ok: fin === "si" });
const salva = () => guarda(N, { ...marca(), p: [...pregunto], x: [...libres, ...(fin === "si" ? [quien] : [])], fin: !!fin } as Marca);
const arreglo = (n: number) => (n === caso.culpable ? caso.arreglo : caso.otras!.find(([o]) => o === n)![1]);

const tinta = (l: string) => esc(l).replace(/(&#34;.*?&#34;)|\b(let|const|for|of|while|if|else|function|return|true|false)\b|\b(\d+(?:\.\d+)?)\b(?!;)/g, (t, s, k, n) => (s ? `<em class="s">${s}</em>` : k ? `<em class="k">${k}</em>` : n ? `<em class="n">${n}</em>` : t));
function pinta(): void {
  $("#codigo").innerHTML = lineas.map((l, i) => {
    const n = i + 1; if (mudas.has(n)) return `<li class="cierra">${esc(l)}</li>`; const es = !!fin && n === quien, li = libres.has(n), s = sel === n && !fin && !li;
    return `<li class="linea${s ? " sel" : ""}${li ? " libre" : ""}${es ? " es" : ""}"><button type="button" data-n="${n}" aria-expanded="${s}"><i>${visible(n)}</i><code>${tinta(l)}</code></button>${li ? `<b class="sello${nuevo === n ? " nuevo" : ""}">Inocente</b>` : es ? `<b class="sello${nuevo === n ? " nuevo" : ""}">Culpable</b>` : ""}${pregunto.has(n) && grabado ? `<p class="dice">${esc(declara(grabado, lineas, n))}</p>` : ""}${s ? `<div class="acc">${pregunto.has(n) ? "" : `<button type="button" class="pregunta">¿Qué hiciste?</button>`}<button type="button" class="acusa">Acusar a la ${visible(n)}</button></div>` : ""}${es ? `<p class="era"><small>${arreglo(n) ? "Así debía ser" : "Esta línea sobra: sin ella, el programa funciona"}</small>${esc(arreglo(n).trim())}</p>` : ""}</li>`;
  }).join("");
  for (const b of document.querySelectorAll<HTMLElement>(".sosp")) { const n = +b.dataset.n!, es = !!fin && n === quien; b.className = `sosp${sel === n && !fin && !libres.has(n) ? " de-pie" : ""}${libres.has(n) ? " fuera" : ""}${es ? " es" : ""}`; const p = es ? "culpable" : fin || libres.has(n) ? "libre" : sel === n && pregunto.has(n) ? "habla" : "normal"; const im = b.querySelector("img")!; if (!im.src.endsWith(`${vecino(n)}-${p}.webp`)) im.src = `/img/caso/${vecino(n)}-${p}.webp`; }
  const pie = document.querySelector<HTMLElement>(".sosp.de-pie, .sosp.es"), r = $(".rueda"); r.classList.toggle("luz", !!pie); if (pie) { const a = pie.getBoundingClientRect(), b = r.getBoundingClientRect(); r.style.setProperty("--x", `${a.left + a.width / 2 - b.left}px`); r.style.setProperty("--ancho", `${Math.max(62, a.width * 0.85)}px`); }
  const ms = marcas(), lunes = N - ((N - 1) % 7), k = racha(HOY, ms);
  const dias = `<ol class="dias" aria-label="Esta semana">${[..."LMXJVSD"].map((d, i) => { const n = lunes + i, m = ms[n] as (Marca & { fin?: boolean }) | undefined; return `<li>${n > HOY ? `<span aria-label="Aún no sale">${d}</span>` : `<a href="/caso/${n === HOY ? "" : `?n=${n}`}"${n === N ? ` aria-current="page"` : ""} class="${m?.fin ? (m.ok ? "bien" : "mal") : ""}" aria-label="Caso ${n}${m?.fin ? (m.ok ? ", resuelto" : ", sin resolver") : ""}">${d}</a>`}</li>`; }).join("")}</ol>`;
  $("#lado").innerHTML = fin
    ? `<div class="fin"><h2>${rango(marca())}</h2><p>${esc(caso.porque)}</p><div class="habla"><img src="/img/mentores/${MENTOR}-${fin === "si" ? "alegre" : "serio"}.webp" alt="" width="84" height="84" /><p>${dice}</p></div><div class="bot"><button type="button" class="comparte">Compartir</button>${N === HOY ? "" : `<a class="ir" href="/caso/">Ir al de hoy</a>`}</div>${dias}<p>${k > 1 ? `Llevas ${k} días seguidos. ` : ""}Mañana sale otro.</p><div class="sigue"><b>¿Y si el caso fuera de verdad?</b><p>${matchMedia("(pointer: coarse)").matches ? "En 75 Centavos persigues a un intruso escribiendo código. Se juega en un computador: mándate el enlace y ábrelo allá." : "En 75 Centavos persigues a un intruso escribiendo código, desde la primera línea."}</p>${matchMedia("(pointer: coarse)").matches ? `<button type="button" class="manda">Mandarme el enlace</button>` : `<a class="ir" href="/maqueta/">Jugar 75 Centavos</a>`}</div></div>`
    : `<div class="habla"><img src="/img/mentores/${MENTOR}-${animo}.webp" alt="" width="84" height="84" /><p aria-live="polite">${dice}</p></div><dl class="cuentas"><div><dt>${pregunto.size === 1 ? "pregunta" : "preguntas"}</dt><dd>${pregunto.size}</dd></div><div><dt>${3 - libres.size === 1 ? "acusación te queda" : "acusaciones te quedan"}</dt><dd>${3 - libres.size}</dd></div></dl>${dias}`;
}
const elige = (n: number, baja = false) => { if (fin || libres.has(n)) return; sel = sel === n && !baja ? 0 : n; pinta(); if (baja) $(`.linea > [data-n="${n}"]`).scrollIntoView({ block: "center", behavior: "smooth" }); else document.querySelector<HTMLElement>(`.linea > [data-n="${n}"]`)?.focus({ preventScroll: true }); };
async function manda(texto: string, b: HTMLElement): Promise<void> { const url = `${location.origin}/${texto ? "caso/" : ""}`, t = texto || "75 Centavos, para abrir en el computador"; try { if (navigator.share && matchMedia("(pointer: coarse)").matches) await navigator.share({ text: t, url }); else { await navigator.clipboard.writeText(`${t}\n${url}`); b.textContent = "Copiado"; } } catch { /* canceló */ } }
document.addEventListener("click", (e) => {
  const t = e.target as HTMLElement, s = t.closest<HTMLElement>(".sosp"), l = t.closest<HTMLElement>(".linea > button");
  if (s) elige(+s.dataset.n!, true); else if (l) elige(+l.dataset.n!);
  else if (t.closest(".pregunta")) { pregunto.add(sel); dice = ["Eso fue lo que vio. ¿Le crees?", "Anotado. Compáralo con lo que debía pasar.", "Cada una cuenta lo suyo. Busca la que no encaja.", "Ya preguntaste bastante. ¿De quién sospechas?"][Math.min(3, pregunto.size - 1)]; animo = "normal"; salva(); pinta(); }
  else if (t.closest(".acusa")) {
    const n = sel; sel = 0; nuevo = n;
    if (acierta(n)) { fin = "si"; quien = n; dice = libres.size === 0 && pregunto.size === 0 ? "¿Sin preguntarle a nadie? Me quito el sombrero." : libres.size === 0 ? "A la primera. Buen ojo." : "Costó, pero cayó. Así se aprende."; }
    else { libres.add(n); if (libres.size >= 3) { fin = "no"; dice = "Se nos escapó. Mira bien cómo lo hizo, que mañana sale otro."; } else { animo = "serio"; dice = libres.size === 2 ? "Esa tampoco fue. Te queda una acusación: pregunta antes." : "Esa línea hizo bien su trabajo. Sigue buscando."; } }
    salva(); pinta(); nuevo = 0; if (fin && innerWidth < 900) $("#lado").scrollIntoView({ block: "start", behavior: "smooth" });
  } else if (t.closest(".comparte")) void manda(resumen(N, caso, marca()), t); else if (t.closest(".manda")) void manda("", t);
});
addEventListener("resize", () => pinta());

$("#num").textContent = N === HOY ? `El caso del día, ${dia}` : `Caso ${N}, ${dia}`; $("#titulo").textContent = caso.titulo; $("#historia").textContent = caso.historia; document.title = `${caso.titulo}: el caso del día | Eternal Games`;
$("#fila").innerHTML = quienes.map((n) => `<button type="button" class="sosp" data-n="${n}" aria-label="Línea ${visible(n)}"><b>${visible(n)}</b><img src="/img/caso/${vecino(n)}-normal.webp" alt="" width="360" height="568" /></button>`).join("");
if (fin) dice = fin === "si" ? "Caso cerrado. Buen trabajo." : "Este se nos escapó. El próximo cae.";
pinta();
void (async () => { const [mal, bien] = await Promise.all([grabar(caso.codigo), grabar(lineas.map((l, i) => (i + 1 === caso.culpable ? caso.arreglo : l)).join("\n"))]); grabado = mal; $("#debia").textContent = bien.salida.join("\n"); $("#mostro").textContent = mal.salida.join("\n"); $("#recibos").hidden = false; pinta(); })();
