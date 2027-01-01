// Cámara lenta: el programa que se acaba de ejecutar, línea a línea. El tubo enseña por dónde va, qué decide y qué
// imprime; el fichero de madera que hay al lado, lo que guarda cada variable.
import { caseReports } from "../../game/report";
import type { Mission } from "../../game/types";
import { grabar, type Cajon, type Grabacion } from "../../shared/pasos";
import { snd } from "../audio/sound";
import type { Verdict } from "../game/execute";
import { LLAMADAS } from "../game/llamadas";
import { relato } from "./relato";
import { pinta } from "./terminal-editor";
import { esc, wait } from "./ui";

/** El mueble de la mesa: el director se lo presta a la terminal. */
export interface Mueble { usa(on: boolean): void; muestra(lista: Cajon[], dur: number): { abre: number; cambia: number } }
export interface Lenta { cerrar(): void; /** Teclas mientras está abierta; true si la ha usado. */ tecla(e: KeyboardEvent): boolean }

const RITMO = { despacio: 1900, normal: 1050, deprisa: 420 } as const;
type Ritmo = keyof typeof RITMO;
let ritmo: Ritmo = "normal";
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Graba el programa con los datos de la prueba que falló (o la primera) y, si nadie llama a la función, con alguna llamada de muestra. */
async function graba(m: Mission, code: string, v: Verdict | null) {
  const falla = v && !v.pass && !v.error && m.cases.length > 1 ? Math.max(0, caseReports(m, v.outs).findIndex((r) => !r.pass)) : v?.error ? Math.max(0, v.outs.findIndex((o) => !o.ok)) : 0;
  const mision = { id: m.id, caso: falla }, g = await grabar(code, { mision }), extra = LLAMADAS[m.id];
  const llamada = g.momentos.some((q) => q.nota?.tipo === "entra" || q.nota?.tipo === "devuelve");
  if (!extra || llamada || g.error || g.cortada) return { g, code, extra: "", caso: falla };
  const base = code.trimEnd(), conMuestra = await grabar(`${base}\n${extra}`, { mision, async: /\bawait\b/.test(extra) || undefined });
  return conMuestra.momentos.length > g.momentos.length ? { g: conMuestra, code: base, extra, caso: falla } : { g, code, extra: "", caso: falla };
}

export function lenta(box: HTMLElement, o: { m: Mission; code: string; v: Verdict | null; mueble: Mueble | null; salir(): void }): Lenta {
  const { m, mueble } = o;
  box.innerHTML = `<p class="tenue espera">Rebobinando</p>`; box.hidden = false;
  let g: Grabacion = { momentos: [], salida: [] }, i = -1, corre = false, reloj = 0, viva = true, vez: number[] = [], lis: HTMLElement[] = [], texto: string[] = [], primera: Cajon[] = [], roto = false;
  const $ = <T extends HTMLElement>(s: string) => box.querySelector<T>(s)!;

  /** Cuánto dura cada paso. Un bucle largo se acelera solo a partir de la tercera vuelta, y frena cuando pasa algo distinto. */
  const dura = (k: number) => {
    const q = g.momentos[k], n = vez[k], base = RITMO[ritmo]; if (!q) return base;
    const distinto = q.salida > (g.momentos[k - 1]?.salida ?? 0) || (q.nota && !g.momentos.slice(0, k).some((a) => a.linea === q.linea && a.nota?.tipo === q.nota!.tipo));
    return distinto || n <= 3 ? base : Math.max(18, base * (g.cortada ? 0.6 : 0.82) ** (n - 3));
  };
  const va = (k: number, suave: boolean) => {
    i = Math.max(-1, Math.min(g.momentos.length - 1, k)); const q = g.momentos[i], fin = i === g.momentos.length - 1, dur = suave && !CALM ? Math.min(0.42, (corre ? dura(i) : 700) / 1000 * 0.5) : 0;
    lis.forEach((l) => { if (l.className !== "sep") l.className = ""; });
    const l = q && lis[q.linea - 1], mal = fin && roto; $(".prog").classList.toggle("veloz", corre && dura(i) < 200);
    if (l) { l.className = mal ? "va rota" : `va ${q.nota?.tipo === "si" ? "si" : q.nota?.tipo === "no" ? "no" : ""}`; aVista(l); }
    // cuántas veces ha pasado ya por cada línea; lo que decide y lo que hace en ella es una sola vez
    const pasos = new Map<string, number>(), top = new Map<number, number>(); for (const q of g.momentos.slice(0, i + 1)) { const t = q.nota?.tipo === "no" ? "si" : q.nota?.tipo ?? "", k = `${q.linea}|${t}`, n = (pasos.get(k) ?? 0) + 1; pasos.set(k, n); top.set(q.linea, Math.max(top.get(q.linea) ?? 0, n)); }
    lis.forEach((l, n) => { const t = top.get(n + 1) ?? 0, v = l.querySelector(".veces"); if (v) v.textContent = t > 1 ? `${t} veces` : ""; });
    const r = mueble?.muestra(q ? q.cajones : primera, dur); const nueva = q ? q.salida > (g.momentos[i - 1]?.salida ?? 0) : false;
    if (suave && dur > 0.05) { if (r?.abre) snd.cajon(); else if (r?.cambia) snd.ficha(); else snd.pulso(); if (nueva) setTimeout(() => viva && snd.tecla(), dur * 700); } else if (suave) snd.pulso();
    $(".vars").innerHTML = (q ? q.cajones : primera).map((c) => `<li${c.nuevo || c.cambio ? ' class="toca"' : ""}><b>${esc(c.nombre)}</b> ${esc(c.valor)}</li>`).join("");
    $(".dice").innerHTML = !q ? (primera.length ? "Estos datos ya estaban en la máquina. Ahora empieza tu programa." : "Empieza el programa.") : mal ? cierre() : relato(g, i, texto[q.linea - 1] ?? "") + (fin ? cierre() : "");
    $(".lineas").innerHTML = g.salida.slice(0, q?.salida ?? 0).slice(-6).map((t, n, a) => `<p class="log${nueva && n === a.length - 1 ? " nueva" : ""}">${esc(t)}</p>`).join("") || `<p class="tenue">Nada todavía.</p>`;
    $(".cuenta").textContent = `Paso ${i + 1} de ${g.momentos.length}`; const cinta = $<HTMLInputElement>(".rollo"); cinta.value = String(i + 1); cinta.style.setProperty("--v", `${((i + 1) / Math.max(1, g.momentos.length)) * 100}%`);
    $<HTMLButtonElement>(".atras").disabled = i < 0; $<HTMLButtonElement>(".paso").disabled = fin; $(".corre").textContent = corre ? "Parar" : fin ? "Otra vez" : "Seguir";
  };
  const cierre = () => g.cortada ? ` <b class="mal">Y así sin parar: lo corté en el paso ${g.momentos.length}. Busca qué variable tendría que cambiar para que el bucle acabe.</b>` : roto ? `<b class="mal">Aquí se rompe. ${esc(g.error!)}</b>` : ` <b class="bien">Fin del programa.</b>`;
  const aVista = (l: HTMLElement) => { const p = $(".prog"), a = l.offsetTop - p.offsetTop, h = l.offsetHeight; if (a < p.scrollTop + h) p.scrollTop = a - h * 1.5; else if (a + h > p.scrollTop + p.clientHeight - h) p.scrollTop = a + h * 2.5 - p.clientHeight; };
  const para = () => { corre = false; clearTimeout(reloj); };
  const sigue = () => { clearTimeout(reloj); if (!corre || !viva) return; if (i >= g.momentos.length - 1) { para(); va(i, false); return; }
    // muy deprisa no se enseñan todos los pasos: más de diez por segundo no se ven y molestan
    let k = i + 1, t = dura(k); while (t < 110 && k < g.momentos.length - 1) t += dura(++k); va(k, true); reloj = window.setTimeout(sigue, Math.max(110, Math.min(t, dura(k) < 110 ? 110 : t))); };
  const arranca = () => { if (i >= g.momentos.length - 1) va(-1, true); corre = true; $(".corre").textContent = "Parar"; reloj = window.setTimeout(sigue, 420); };
  const paso = (d: number) => { para(); va(i + d, true); };
  const pon = (r: Ritmo) => { ritmo = r; box.querySelectorAll<HTMLButtonElement>(".vel button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === r))); };
  const cerrar = () => { if (!viva) return; viva = false; para(); mueble?.usa(false); box.hidden = true; box.innerHTML = ""; };

  void (async () => {
    const [r] = await Promise.all([graba(m, o.code, o.v), wait(CALM ? 0 : 260)]); if (!viva) return; g = r.g;
    if (!g.momentos.length) {
      box.innerHTML = `<p class="tarea">${g.error ? "Este programa no llega a arrancar: antes de correr, la máquina lo lee entero y se atasca. Arregla primero la línea marcada." : g.cortada ? "No hubo forma de grabarlo: algo tardó demasiado." : "Aquí no hay nada que ver: el programa está vacío."}</p><div class="mandos"><button class="quit">Volver al código</button></div>`;
      $<HTMLButtonElement>(".quit").onclick = o.salir; $(".quit").focus(); return;
    }
    roto = !!g.error && !g.cortada; if (roto) { const u = g.momentos[g.momentos.length - 1]; g.momentos.push({ linea: g.lineaError ?? u.linea, cajones: u.cajones.map(({ nombre, valor, ambito }) => ({ nombre, valor, ambito })), salida: g.salida.length }); }
    const lineas = r.code.split("\n"), muestra = r.extra ? r.extra.split("\n") : []; texto = [...lineas, ...muestra]; const caso = m.cases.length > 1 ? m.cases[r.caso]?.label : "";
    const html = [...pinta(r.code), ...(r.extra ? pinta(r.extra) : [])], cuantas = new Map<string, number>();
    vez = g.momentos.map((q) => { const k = `${q.linea}|${q.nota?.tipo ?? ""}`, n = (cuantas.get(k) ?? 0) + 1; cuantas.set(k, n); return n; });
    primera = (g.inicio ?? []).map((c) => ({ ...c, nuevo: true }));
    box.innerHTML = `<div class="cabeza"><p><b>Cámara lenta</b>${caso ? ` Prueba: ${esc(caso)}` : ""}</p><p class="cuenta"></p></div>
      <ol class="prog amplio" tabindex="0" aria-label="Programa">${html.map((h, n) => `${n === lineas.length ? `<li class="sep">Para probarlo, la máquina llama así:</li>` : ""}<li data-n="${n + 1}"><span class="ren">${h || " "}</span><i class="veces"></i></li>`).join("")}</ol>
      <p class="dice" aria-live="polite"></p>
      <ul class="vars" aria-label="Variables"></ul>
      <div class="sale"><p class="tenue">Salida</p><div class="lineas"></div></div>
      <div class="cinta"><input class="rollo" type="range" min="0" max="${g.momentos.length}" value="0" aria-label="Paso del programa"><span class="vel" role="group" aria-label="Velocidad">${(Object.keys(RITMO) as Ritmo[]).map((r) => `<button data-v="${r}">${r[0].toUpperCase()}${r.slice(1)}</button>`).join("")}</span></div>
      <div class="mandos"><button class="atras" title="Flecha izquierda">Atrás</button><button class="paso" title="Flecha derecha">Paso</button><button class="corre" title="Espacio">Seguir</button><button class="quit">Volver al código</button></div>`;
    // letra grande si el programa cabe entero con ella
    const pr = $(".prog"); if (pr.scrollHeight > pr.clientHeight + 2 || Math.max(...texto.map((l) => l.length)) > 46) pr.classList.remove("amplio");
    lis = [...box.querySelectorAll<HTMLElement>(".prog li")].filter((l) => l.className !== "sep");
    $<HTMLButtonElement>(".atras").onclick = () => paso(-1); $<HTMLButtonElement>(".paso").onclick = () => paso(1); $<HTMLButtonElement>(".corre").onclick = () => (corre ? (para(), va(i, false)) : arranca());
    $<HTMLButtonElement>(".quit").onclick = o.salir; const cinta = $<HTMLInputElement>(".rollo"); cinta.oninput = () => { para(); va(+cinta.value - 1, false); };
    box.querySelectorAll<HTMLButtonElement>(".vel button").forEach((b) => (b.onclick = () => pon(b.dataset.v as Ritmo))); pon(ritmo);
    mueble?.usa(true); va(-1, true); $(".corre").focus(); corre = true; $(".corre").textContent = "Parar"; reloj = window.setTimeout(sigue, primera.length ? 1700 : 900);
  })();

  return {
    cerrar,
    tecla(e) {
      if (e.metaKey || e.ctrlKey || e.altKey || !g.momentos.length) return false; const enCinta = (e.target as HTMLElement).classList?.contains("rollo");
      if (e.key === "ArrowRight" && !enCinta) paso(1); else if (e.key === "ArrowLeft" && !enCinta) paso(-1); else if (e.key === "Home") { para(); va(-1, false); } else if (e.key === "End") { para(); va(g.momentos.length - 1, false); }
      else if (e.key === " " && !(e.target as HTMLElement).closest?.(".mandos button:not(.corre)")) { if (!e.repeat) $(".corre").click(); } else return false;
      return true;
    },
  };
}
