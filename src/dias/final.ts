// El final: la noticia, la taza, la portada de la revista y lo que pasó de verdad.
import { CONTENT } from "../stories/diez-dias/content";
import { suenaTema } from "./audio";
import { DIAS } from "./guion";
import type { Juego } from "./juego";
import { boton, h, suena } from "./pc/escritorio";
import { foto } from "./remates";
import { espera } from "./ui/ui";

const TAZAS = "eternal.tazas.v1";
/** La taza roja desportillada aparece en todas las historias: aquí se la regala Dot. */
export function guardaTaza(id = "diez-dias") { try { const t = JSON.parse(localStorage.getItem(TAZAS) ?? "[]") as string[]; if (!t.includes(id)) localStorage.setItem(TAZAS, JSON.stringify([...t, id])); } catch { /* sin almacenamiento */ } }
const tiempo = (ms: number) => { const m = Math.max(1, Math.round(ms / 60000)); return m < 60 ? `${m} ${m === 1 ? "minuto" : "minutos"}` : `${Math.floor(m / 60)} h ${m % 60} min`; };

export async function final(j: Juego): Promise<"oficina" | "nada"> {
  j.escena = true; const d = j.st.data; suenaTema("oficina"); await j.va("charla"); j.publico.sale(); await espera(0.6);
  await j.habla(CONTENT.ending, { kraus: 0.64, dot: 0.02, wes: -0.6 }, { f0: "papel", f1: "senala", f2: "taza", f3: "celebra", f4: "encoge", f5: "celebra" }, "f", { quedan: true });
  await j.habla([{ who: "dot", mood: "alegre", text: "Toma. Está rota, pero así nadie te la quita." }, { who: "wes", mood: "alegre", text: "Lena, ¿y mañana qué hacemos?" }, { who: "dot", text: "Mañana dormir." }], { kraus: 0.64, dot: 0.02, wes: -0.6 }, { h0: "taza", h1: "encoge", h2: "silencio" }, "h", { quedan: true });
  foto(j); guardaTaza(); await espera(0.1); const im = j.o.foto(); await espera(0.5); await j.seVan(); d.finished = true; d.done = CONTENT.missions.length; j.st.write();
  return revista(j, im);
}

const suma = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
export function revista(j: Juego, im: string): Promise<"oficina" | "nada"> {
  const d = j.st.data, v = h("main", "revista"), intentos = suma(d.attempts), pistas = suma(d.hintsUsed); suena.fn("papel");
  v.innerHTML = `<article class="re-p"><header><small>Junio de 1995. Número 3. Gratis si la lees en la fila</small><h1>Navegar</h1></header><div class="re-f"><img src="${im}" alt="Kraus, Dot y Wes asomados al cubículo de Lena"><b>La página que se mueve</b></div><ul><li><strong>Nébula</strong> era una sola ingeniera y nadie se dio cuenta</li><li><strong>Coloso</strong> dice que fue un error del programa</li><li><strong>Java y JavaScript:</strong> cómo no confundirlos. Página 40. No lo logramos</li></ul><footer>Código de Lena: 12 páginas vivas, ${intentos} ${intentos === 1 ? "intento" : "intentos"}, ${pistas} ${pistas === 1 ? "pista" : "pistas"} y ${tiempo(j.st.totalMs)}</footer></article>
  <article class="re-d"><h2>Lo que pasó de verdad</h2><p><b>Mayo de 1995.</b> Brendan Eich escribió en unos diez días la primera versión de un lenguaje para el navegador Netscape.</p><p><b>Se llamó Mocha.</b> En septiembre le pusieron LiveScript y en diciembre, JavaScript. Java estaba de moda. Por dentro se parecen muy poco.</p><p><b>La cafetera también existió.</b> En la Universidad de Cambridge apuntaron una cámara a la suya para no hacer el viaje en vano. Estuvo en la web desde 1993 hasta 2001.</p><p><b>Y lo que escribiste aquí funciona hoy.</b> querySelector, addEventListener, classList: abre cualquier página, pulsa F12 y pruébalo.</p><p class="re-s">Dicen que en esta misma página hay una nota de moka. No se ve, pero el código fuente no miente.</p><div class="re-b"></div></article>`;
  return new Promise((ok) => { const fin = (q: "oficina" | "nada") => { suena.fn("papel"); v.remove(); ok(q); }; v.querySelector(".re-b")!.append(boton("Seguir en la oficina", "boton", () => fin("oficina")), Object.assign(h("a", "boton seg"), { href: "/", textContent: "Más historias" })); document.body.append(v); for (const [i, a] of [...v.children].entries()) a.animate([{ transform: `translateY(90vh) rotate(${i ? 8 : -9}deg)` }, { transform: "none" }], { duration: 620, delay: i * 260, fill: "backwards", easing: "cubic-bezier(.2,1.2,.4,1)" }); (v.querySelector("button") as HTMLButtonElement).focus({ preventScroll: true }); });
}
export const PISTAS = (n: number) => DIAS.slice(0, n).map((d, i) => ({ t: CONTENT.missions[i].title, p: d.pista ?? "" })).filter((x) => x.p);
