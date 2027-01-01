// La terminal: el editor vive dentro del cristal del monitor de la maqueta. A la derecha, los papeles de la mesa;
// debajo del cristal, las teclas difíciles. En ventanas estrechas los papeles se abren desde un botón.
import "./terminal.css";
import { completionStatus } from "@codemirror/autocomplete";
import { borrowedFor } from "../../game/borrowed";
import { stageOf } from "../../game/stage";
import type { Mission } from "../../game/types";
import { exampleHtml, taskHtml } from "../../ui/example";
import { snd } from "../audio/sound";
import { execute, type Verdict } from "../game/execute";
import { REVUELTOS } from "../game/revueltos";
import { persist, save } from "../game/progress";
import { lenta, type Lenta, type Mueble } from "./lenta";
import { makeEditor } from "./terminal-editor";
import { failHtml, passHtml, tropiezo } from "./terminal-report";
import { ordenar } from "./ordenar";
import { encontrar, predecir, type Reto } from "./terminal-retos";
import { settings } from "../../game/settings";
import { el, esc, gracia, LETRA, wait } from "./ui";

export interface Rect { x: number; y: number; w: number; h: number }
export interface Terminal {
  /** Dónde está el cristal del monitor en pantalla, en cada fotograma. */
  place(r: Rect): void;
  /** El veredicto al aprobar, o null si se levanta. */
  done: Promise<Verdict | null>;
  destroy(): void;
  /** Pruebas y demostración: contesta el reto previo si lo hay, escribe la solución y ejecuta. */
  solve(fast: boolean): Promise<void>;
}

/** La primera vez se explica qué es la cámara lenta; en cuanto se abre, no se vuelve a decir. */
const VISTA = "75centavos.lenta.v1", sinVer = () => { try { return !localStorage.getItem(VISTA); } catch { return false; } }, yaVista = () => { try { localStorage.setItem(VISTA, "1"); } catch { /* sin almacenamiento */ } };
const KEYS = ["`", "${}", "{}", "[]", "()", "=>", ";"];

/** Cada renglón del ejemplo aparte: si no cabe, sigue debajo con sangría y sin partir palabras. */
const codeLines = (html: string) => html.split("\n").map((l) => {
  const n = l.match(/^ */)![0].length, body = l.slice(n).replace(/(<[^>]*>)|\.(?=[a-zA-Z])/g, (_, tag: string) => tag ?? "<wbr>.");
  return `<span class="ren" style="--s:${n}">${body || " "}</span>`;
}).join("");

export function openTerminal(m: Mission, onRun: (v: Verdict) => void, mueble: Mueble | null = null): Terminal {
  const doc = stageOf(m.id).pickup?.doc, { described, shown } = borrowedFor(m), ex = exampleHtml(m.lesson.example);
  const given = m.starter.trimEnd(), same = (code: string) => code.trimEnd() === given;
  const ready = m.kind === "fix" || m.kind === "predict"; // el programa ya viene escrito
  const loaded = [...described, ...shown].join("\n");

  const scr = el("cristal", `
    <div class="imagen">
      <div class="reto" hidden></div><div class="lenta" hidden></div>
      <div class="taller">
        <p class="tarea" tabindex="-1">${ready ? `<span class="tipo">Arreglar</span>` : ""}${taskHtml(m.task)}</p>
        ${loaded ? `<div class="cargado"><p>Ya está en la máquina${shown.length && m.cases.length > 1 ? ". Los datos cambian en cada prueba, la forma no" : ""}:</p><pre tabindex="0">${esc(loaded)}</pre></div>` : ""}
        <div class="editor"></div>
        <p class="oculto" id="ayuda-editor">Control más Enter ejecuta. Para salir del editor con el tabulador, pulsa antes Control más M, o Mayúsculas más Alt más M en Mac. Escape se levanta de la terminal.</p>
        <div class="mandos"><button class="run">Ejecutar</button><button class="hint">Pista</button><button class="despacio" hidden>Cámara lenta</button><button class="papel">Papeles</button><button class="inicial">Código inicial</button><button class="quit">Levantarse</button></div>
        <div class="salida" role="log" aria-label="Respuesta de la máquina" tabindex="0"></div>
      </div>
    </div>`);
  scr.setAttribute("role", "region"); scr.setAttribute("aria-label", `Terminal. ${m.title}`);
  const papers = el("papeles", `
    ${doc ? `<section class="factura" tabindex="0"><h2>${esc(doc.title)}</h2><p>${esc(doc.body)}</p></section>` : ""}
    <div class="carpeta"><div class="lomos" role="tablist"><button role="tab" id="lomo-leccion" aria-controls="hoja-leccion">Lección</button><button role="tab" id="lomo-pistas" aria-controls="hoja-pistas">Pistas</button><button class="cerrar">Cerrar</button></div>
      <section class="manual" id="hoja-leccion" role="tabpanel" aria-labelledby="lomo-leccion" tabindex="0"><h2>${esc(m.lesson.title)}</h2>${m.lesson.body.split("\n").map((t) => `<p>${taskHtml(t)}</p>`).join("")}<pre>${codeLines(ex.html)}</pre>${ex.peeks ? `<p class="piensa">Piensa qué imprimirá y pulsa <b>¿?</b> para comprobarlo.</p>` : ""}</section>
      <section class="manual" id="hoja-pistas" role="tabpanel" aria-labelledby="lomo-pistas" tabindex="0"></section></div>`);
  const keys = el("teclas", KEYS.map((k) => `<button data-k="${esc(k)}" aria-label="Escribir ${esc(k)}">${esc(k)}</button>`).join(""));
  const $ = <T extends HTMLElement>(s: string, box = scr) => box.querySelector<T>(s)!;
  const out = $(".salida"), runBtn = $<HTMLButtonElement>(".run"), hintBtn = $<HTMLButtonElement>(".hint"), taller = $(".taller"), box = $(".reto"), slowBtn = $<HTMLButtonElement>(".despacio");

  let resolve!: (v: Verdict | null) => void, busy = false, fails = 0, passed: Verdict | null = null, auto = false, gone = false, ultimo: { code: string; v: Verdict } | null = null, film: Lenta | null = null;
  const done = new Promise<Verdict | null>((r) => (resolve = r));
  // con pocas líneas escritas, el editor cede sitio y la respuesta se lee entera; lo que no quepa se le quita a él, que se desplaza solo
  const hueco = $(".editor"), suelo = () => {
    const alto = Math.min(8.6, (ed.view.state.doc.lines + 0.8) * 1.65), pon = (v: string) => hueco.style.setProperty("--suelo", v), sobra = (e: HTMLElement) => Math.max(0, e.scrollHeight - e.clientHeight - 1); pon(`${alto}em`); if (taller.hidden) return;
    const falta = sobra(taller) + sobra(out); if (falta) pon(`max(${Math.min(alto, 5)}em, calc(${alto}em - ${falta}px))`); if (sobra(taller)) pon("3.4em");
  };
  // la letra grande no puede echar la respuesta fuera del cristal: baja hasta que caben el enunciado, los datos, tres líneas de código, los botones y cuatro de respuesta
  let letra = 17, menor = 17;
  const encaja = () => {
    let f = letra; scr.style.setProperty("--f", `${f}px`); if (taller.hidden) return;
    hueco.style.setProperty("--suelo", "5.8em"); while (f > menor && taller.scrollHeight > taller.clientHeight + 1) scr.style.setProperty("--f", `${(f = Math.max(menor, f - 0.5))}px`);
    suelo(); ed.view.requestMeasure();
  };
  const show = (html: string) => { out.innerHTML = html; out.scrollTop = 0; suelo(); };
  const invita = () => (!slowBtn.hidden && sinVer() ? `<p class="consejo">Pulsa <b>Cámara lenta</b> para ver el programa línea a línea y qué guarda cada variable.</p>` : "");

  const run = async () => {
    if (busy || passed) return; busy = true; runBtn.disabled = true; snd.tecla(); ed.error(null);
    const code = ed.code();
    // probar el programa averiado tal como venía no cuenta como intento: es la forma de ver qué hace mal
    if (!ready || !same(code)) { save.attempts[m.id] = (save.attempts[m.id] ?? 0) + 1; persist(); }
    show(`<p class="tenue">Ejecutando</p>`);
    const v = await execute(m, code); if (gone) return;
    onRun(v); busy = false; runBtn.disabled = false; ultimo = { code, v }; slowBtn.hidden = !!v.reload || v.error?.at !== undefined && v.error.at !== null;
    if (v.pass) {
      passed = v; snd.bien(); show(passHtml(m, v, code) + invita()); scr.classList.add("resuelto");
      runBtn.textContent = "Continuar"; runBtn.focus();
      if (auto) { await wait(900); resolve(v); }
      return;
    }
    const d = tropiezo(m, v, code), l = d?.linea ?? v.line; snd.mal(); show(failHtml(m, v, code, ++fails, d) + (d ? "" : invita())); if (l) ed.error(l);
    out.querySelector<HTMLButtonElement>(".recargar")?.addEventListener("click", () => location.reload());
    scr.classList.remove("falla"); void scr.offsetWidth; scr.classList.add("falla"); ed.view.focus();
  };
  let first = true;
  const ed = makeEditor($(".editor"), m, save.drafts[m.id] ?? (given ? given + "\n" : ""), {
    run: () => void run(),
    change: (code) => { if (first) return; snd.tecla(); save.drafts[m.id] = code; persist(); suelo(); },
  });
  first = false;

  // ---------------------------------------------------------------- papeles
  const tabs = { leccion: $("#lomo-leccion", papers), pistas: $("#lomo-pistas", papers) };
  const open = (id: keyof typeof tabs) => { for (const k of ["leccion", "pistas"] as const) { const on = k === id; tabs[k].setAttribute("aria-selected", String(on)); tabs[k].tabIndex = on ? 0 : -1; $(`#hoja-${k}`, papers).hidden = !on; } };
  const drawer = (on: boolean) => { papers.classList.toggle("abierto", on); $(".papel").setAttribute("aria-expanded", String(on)); };
  const hints = () => {
    const n = Math.min(save.hintsUsed[m.id] ?? 0, m.hints.length), left = m.hints.length - n, label = !left ? "Sin más pistas" : left === 1 ? "Ver la solución" : "Pista";
    hintBtn.textContent = label; hintBtn.disabled = !left; tabs.pistas.textContent = n ? `Pistas (${n})` : "Pistas";
    $("#hoja-pistas", papers).innerHTML = n ? m.hints.slice(0, n).map((h, i) => `<h2>${i === m.hints.length - 1 ? "Solución" : `Pista ${i + 1}`}</h2>${i === m.hints.length - 1 || /;\s*$/.test(h) ? `<pre>${codeLines(esc(h))}</pre>` : `<p>${taskHtml(h)}</p>`}`).join("") : `<p>Aún no has pedido ninguna. Hay ${m.hints.length}, y la última es la solución.</p>`;
  };
  hintBtn.onclick = () => {
    save.hintsUsed[m.id] = Math.min((save.hintsUsed[m.id] ?? 0) + 1, m.hints.length); persist(); hints(); open("pistas"); drawer(true); snd.papel();
    const p = $("#hoja-pistas", papers); p.scrollTop = p.scrollHeight; if (papers.classList.contains("cajon")) p.focus(); else ed.view.focus();
  };
  for (const k of ["leccion", "pistas"] as const) {
    tabs[k].onclick = () => { open(k); snd.papel(); };
    tabs[k].onkeydown = (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { const o = k === "leccion" ? "pistas" : "leccion"; open(o); tabs[o].focus(); } };
  }
  papers.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>(".peek"); if (b && !b.classList.contains("shown")) { b.textContent = `// ${b.dataset.v ?? ""}`; b.classList.add("shown"); snd.tecla(); } });
  $(".cerrar", papers).onclick = () => { drawer(false); $(".papel").focus(); };
  $(".papel").onclick = () => { drawer(!papers.classList.contains("abierto")); snd.papel(); };
  hints(); open((save.hintsUsed[m.id] ?? 0) > 0 ? "pistas" : "leccion");

  // ---------------------------------------------------------------- cámara lenta
  const vuelve = () => { if (!film) return; film.cerrar(); film = null; taller.hidden = keys.hidden = false; papers.classList.add("on"); ed.view.requestMeasure(); if (passed) runBtn.focus(); else ed.view.focus(); };
  slowBtn.onclick = () => { if (!ultimo || film || busy) return; snd.cajon(); yaVista(); out.querySelectorAll(".consejo").forEach((c) => c.textContent?.startsWith("Pulsa Cámara") && c.remove()); taller.hidden = keys.hidden = true; papers.classList.remove("on"); drawer(false); film = lenta($(".lenta"), { m, ...ultimo, mueble, salir: vuelve }); };

  // ---------------------------------------------------------------- mandos
  const leave = () => resolve(passed);
  runBtn.onclick = () => (passed ? resolve(passed) : void run());
  $(".quit").onclick = leave;
  $(".inicial").onclick = () => { ed.set(given ? given + "\n" : ""); ed.error(null); show(`<p class="tenue">Volvió el código inicial. Ctrl + Z recupera lo que tenías.</p>`); ed.view.focus(); };
  keys.querySelectorAll<HTMLButtonElement>("button").forEach((b) => { b.onmousedown = (e) => e.preventDefault(); b.onclick = () => ed.insert(b.dataset.k!); });
  const key = (e: KeyboardEvent) => {
    if (film) { if (e.key === "Escape") vuelve(); else if (!film.tecla(e)) return; e.preventDefault(); e.stopPropagation(); return; }
    if (e.key !== "Escape" || completionStatus(ed.view.state) !== null) return; // con sugerencias abiertas, Escape solo las cierra
    e.preventDefault(); e.stopPropagation();
    if (papers.classList.contains("cajon") && papers.classList.contains("abierto")) return drawer(false);
    leave();
  };
  window.addEventListener("keydown", key, true);

  // ---------------------------------------------------------------- arranque
  let reto: Reto | null = null;
  const work = () => {
    box.hidden = true; taller.hidden = keys.hidden = false; ed.view.requestMeasure(); ed.view.focus();
    show(ready ? `<p class="tenue">Este programa ya está escrito, pero no hace lo que debe. ${m.kind === "fix" ? "Ejecútalo para ver qué pasa y arréglalo." : "Arréglalo y pulsa Ejecutar."} Las líneas que cambies quedan marcadas.</p>` : `<p class="tenue">Escribe el código y pulsa Ejecutar, o Ctrl + Enter.</p>`); encaja();
  };
  // el reto previo solo se plantea la primera vez: quien vuelve con código empezado va directo al editor
  if ((m.predict || m.spot || REVUELTOS[m.id]) && !save.attempts[m.id] && (!save.drafts[m.id] || same(save.drafts[m.id]))) {
    taller.hidden = keys.hidden = true; box.hidden = false; reto = m.predict ? predecir(box, m) : m.spot ? encontrar(box, m) : ordenar(box, m);
    void reto.done.then(() => { if (!gone) work(); });
  } else work();
  let ya = () => {}; const wake = setTimeout(() => { ya = gracia(); scr.classList.add("on"); papers.classList.add("on"); keys.classList.add("on"); if (reto) reto.focus(); else ed.view.focus(); }, 60);

  let last = "";
  return {
    done,
    place(at) {
      const g = at.w * 0.011, r = { x: at.x - g, y: at.y - g, w: at.w + g * 2, h: at.h + g * 2 }; // hasta tapar el borde del cristal de la maqueta
      const id = [r.x, r.y, r.w, r.h, innerWidth, innerHeight].map(Math.round).join() + settings.letra; if (id === last) return; last = id;
      const W = innerWidth, H = innerHeight, l = LETRA[settings.letra], f = Math.max(16, Math.min(28, r.h / 31)) * l; letra = f; menor = f / Math.max(1, l);
      Object.assign(scr.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px`, visibility: "visible" });
      // el borde del tubo es abombado: los lados salen y las esquinas entran
      const { w, h } = r, b = w * 0.011, c = w * 0.035;
      scr.style.clipPath = `path("M ${b + c} ${b} Q ${w / 2} ${-b} ${w - b - c} ${b} Q ${w - b} ${b} ${w - b} ${b + c} Q ${w + b} ${h / 2} ${w - b} ${h - b - c} Q ${w - b} ${h - b} ${w - b - c} ${h - b} Q ${w / 2} ${h + b} ${b + c} ${h - b} Q ${b} ${h - b} ${b} ${h - b - c} Q ${-b} ${h / 2} ${b} ${b + c} Q ${b} ${b} ${b + c} ${b} Z")`;
      Object.assign(keys.style, { left: `${r.x + w / 2}px`, top: `${Math.min(H - 48, r.y + h + Math.max(8, (H - r.y - h) * 0.2))}px` });
      const x = r.x + w * 1.085, room = W - x - 24, tight = W <= 1000 || room < 250;
      papers.classList.toggle("cajon", tight); scr.classList.toggle("estrecho", tight); scr.classList.toggle("corto", r.h / f < 32); scr.classList.toggle("letra-grande", l > 1);
      Object.assign(papers.style, tight ? { left: "", width: "" } : { left: `${x}px`, width: `${Math.min(Math.max(430, W * 0.27), room)}px` });
      papers.style.setProperty("--f", `${Math.max(16, Math.min(25, f / l - 1)) * l}px`); encaja();
    },
    async solve(fast) {
      auto = true; await wait(fast ? 80 : 900); if (reto) { await reto.solve(fast); await wait(60); }
      const code = m.hints[m.hints.length - 1]; ed.set(fast ? code : "");
      if (!fast) for (const ch of code) { ed.view.dispatch(ed.view.state.replaceSelection(ch)); await wait(ch === "\n" ? 90 : 26); }
      await wait(fast ? 60 : 500); await run();
    },
    destroy() {
      gone = true; film?.cerrar(); clearTimeout(wake); ya(); window.removeEventListener("keydown", key, true);
      for (const e of [scr, papers, keys]) e.classList.remove("on"); scr.classList.add("off");
      setTimeout(() => { ed.view.destroy(); scr.remove(); papers.remove(); keys.remove(); }, 200);
    },
  };
}
