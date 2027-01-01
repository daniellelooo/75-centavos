// Página de retos: la azotea, con los retos colgados de la cuerda y el cielo que oscurece con la dificultad (#/),
// y cada reto con su editor (#/id). Un mentor de 75 Centavos lleva cada nivel.
import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "../landing/cuenta";
import { EditorView, basicSetup } from "codemirror";
import { keymap } from "@codemirror/view";
import { Prec } from "@codemirror/state";
import { acceptCompletion } from "@codemirror/autocomplete";
import { indentWithTab } from "@codemirror/commands";
import { javascript } from "@codemirror/lang-javascript";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { entrar } from "../shared/auth";
import { NIVELES, PERSONAJES, RETOS, type Nivel, type Personaje, type Reto } from "./data";
import { comprobar, type Resultado } from "./check";
import { conectar, enLaNube, guardarCodigo, marcarResuelto, nivelAlcanzado, progreso } from "./progreso";

const root = document.querySelector<HTMLElement>("#retos")!;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
/** Texto del enunciado: lo que va entre `comillas invertidas` sale como código. */
const rico = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");

type Animo = "normal" | "sorpresa" | "serio" | "alegre";
const busto = (p: Personaje, a: Animo = "normal") => `<img class="busto" src="/img/mentores/${p}-${a}.webp" width="420" height="420" alt="${PERSONAJES[p].nombre}" />`;

const colores = HighlightStyle.define([
  { tag: t.keyword, color: "#ffcc1a" },
  { tag: [t.number, t.bool, t.null], color: "#7de3ff" },
  { tag: [t.string, t.special(t.string)], color: "#7dffb0" },
  { tag: t.comment, color: "#ab9fd6" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#ffb28a" },
  { tag: [t.operator, t.punctuation], color: "#d3c9f7" },
  { tag: [t.variableName, t.propertyName], color: "#ffffff" },
]);

const nivelDe = (r: Reto) => NIVELES.find((n) => n.n === r.nivel)!;
const hechos = () => RETOS.filter((r) => progreso.resueltos[r.id]).length;

let editor: EditorView | null = null;

// ------------------------------------------------------------------ lista

const nubes = `<svg class="nubes" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 90V52c34-26 82-20 100 6 20-44 96-44 118-4 14-18 46-20 62 0 26-52 122-50 146 2 18-20 52-16 66 4 22-38 92-40 114-2 16-16 44-16 58 2 28-54 128-48 150 6 16-20 50-20 66-2 20-40 90-42 112-4 18-18 50-16 64 4 24-46 108-44 130 0 16-16 44-14 58 4 22-36 84-36 106 0 22-20 60-16 90 8V90z"/></svg>`;

function lista(): void {
  document.title = "Retos de programación en JavaScript — Eternal Games";
  const n = hechos(), alcanzado = nivelAlcanzado(), sigue = RETOS.find((r) => !progreso.resueltos[r.id]), nube = enLaNube() ? "Guardado en tu cuenta." : `Se guarda en este navegador. <button type="button" class="enlace" data-entrar>Entra</button> para guardarlo en tu cuenta.`;
  root.className = "azotea";
  root.innerHTML = `
    <section class="z-alto">
      <div>
        <h1>Retos de programación</h1>
        <p>Ejercicios cortos de JavaScript, del primer <code>if</code> a los clásicos de las pruebas técnicas. Escribes una función y unas pruebas te dicen al momento si funciona y, si no, en qué caso falla.</p>
        <div class="z-avance" style="--v:${n / RETOS.length}"><b>${n} de ${RETOS.length} resueltos${alcanzado ? `, nivel ${alcanzado} completo` : ""}</b><i></i><span>${nube}</span></div>
      </div>
      ${sigue ? `<a class="z-sigue" href="#/${sigue.id}"><small>${n ? "El siguiente" : "Empieza por aquí"}</small><strong>${esc(sigue.titulo)}</strong><span>Nivel ${sigue.nivel}, con ${PERSONAJES[nivelDe(sigue).personaje].nombre}</span><em>Resolver</em></a>` : `<div class="z-sigue"><small>Los 24</small><strong>Todos resueltos</strong><span>Prueba a resolver alguno de otra forma: casi siempre hay más de una.</span></div>`}
    </section>
    ${NIVELES.map(nivelHtml).join("")}`;
  bindEntrar();
}

function nivelHtml(nv: Nivel): string {
  const rs = RETOS.filter((r) => r.nivel === nv.n), ok = rs.filter((r) => progreso.resueltos[r.id]).length;
  return `
    <section class="z-nivel n${nv.n}">
      ${nubes}
      <div class="z-quien">
        <h2><small>Nivel ${nv.n}</small>${esc(nv.titulo)}</h2>
        <p>${esc(nv.temas[0].toUpperCase() + nv.temas.slice(1).replace(/ · /g, ", "))}.</p>
        <p class="z-dice">${esc(ok === rs.length ? "Los ocho. Ya no te queda nada en mi cuerda." : nv.intro)}</p>
        <img src="/img/mentores/${nv.personaje}.webp" width="500" height="789" alt="${PERSONAJES[nv.personaje].nombre}" loading="lazy" />
      </div>
      <ol class="z-cuerda">
        ${rs.map((r, i) => `<li><a href="#/${r.id}" class="${progreso.resueltos[r.id] ? "hecho" : ""}"><b>${i + 1}</b><span>${esc(r.titulo)}</span>${r.clasico ? "<i>Clásico de entrevista</i>" : ""}${progreso.resueltos[r.id] ? "<u>Resuelto</u>" : ""}</a></li>`).join("")}
      </ol>
    </section>`;
}

function bindEntrar(): void {
  root.querySelectorAll<HTMLButtonElement>("[data-entrar]").forEach((b) => {
    b.onclick = () => void entrar({ forceRedirectUrl: location.href });
  });
}

// ------------------------------------------------------------------ un reto

function reto(r: Reto): void {
  const nv = nivelDe(r);
  const rs = RETOS.filter((x) => x.nivel === r.nivel);
  const idx = rs.indexOf(r);
  const siguiente = RETOS[RETOS.indexOf(r) + 1];
  document.title = `${r.titulo} — Retos de JavaScript — Eternal Games`;
  root.className = `azotea mesa n${nv.n}`;
  root.innerHTML = `
    <a class="volver" href="#/">Todos los retos</a>
    <div class="m-dos">
      <article class="m-hoja">
        <p class="m-donde">Nivel ${nv.n}, reto ${idx + 1} de ${rs.length}${r.clasico ? ". Clásico de entrevista" : ""}</p>
        <h1>${esc(r.titulo)}</h1>
        <p>${rico(r.enunciado)}</p>
        <h2>Ejemplos</h2>
        <pre class="m-ej">${r.ejemplos.map(esc).join("\n")}</pre>
        <div class="m-pistas"></div>
        <button type="button" class="m-boton" data-pista>Ver una pista (1 de ${r.pistas.length})</button>
      </article>
      <div class="m-pc">
        <div class="m-mentor">${busto(nv.personaje, progreso.resueltos[r.id] ? "alegre" : "normal")}<p>${esc(r.dice)}</p></div>
        <div class="m-pantalla"></div>
        <div class="m-botones">
          <button type="button" class="boton" data-run>Ejecutar pruebas</button>
          <span>Ctrl + Enter</span>
          <button type="button" class="m-boton" data-reset>Empezar de cero</button>
        </div>
        <div class="m-sale" aria-live="polite">${progreso.resueltos[r.id] ? `<p class="bien">Ya lo resolviste. Puedes intentarlo de otra forma.</p>` : `<p>Escribe la función y pulsa Ejecutar pruebas.</p>`}</div>
        ${siguiente ? `<a class="m-sigue" href="#/${siguiente.id}">Siguiente: ${esc(siguiente.titulo)}</a>` : ""}
      </div>
    </div>`;

  // editor
  editor?.destroy();
  editor = new EditorView({
    doc: progreso.codigo[r.id] ?? r.inicio,
    parent: root.querySelector(".m-pantalla") as HTMLElement,
    extensions: [
      basicSetup,
      EditorView.lineWrapping,
      javascript(),
      Prec.highest(keymap.of([{ key: "Tab", run: acceptCompletion }])),
      keymap.of([indentWithTab, { key: "Mod-Enter", run: () => (void ejecutar(), true) }]),
      syntaxHighlighting(colores),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) guardarCodigo(r.id, u.state.doc.toString());
      }),
    ],
  });
  const este = editor; void document.fonts.ready.then(() => este.requestMeasure()); if (matchMedia("(pointer: fine)").matches) editor.focus();

  // pistas, una a una
  let vistas = 0;
  const hintBtn = root.querySelector<HTMLButtonElement>("[data-pista]")!;
  const hints = root.querySelector<HTMLElement>(".m-pistas")!;
  hintBtn.onclick = () => {
    const p = r.pistas[vistas++];
    const ultima = vistas === r.pistas.length;
    hints.insertAdjacentHTML(
      "beforeend",
      ultima ? `<div class="m-pista"><b>Solución</b><pre>${esc(p)}</pre></div>` : `<div class="m-pista"><b>Pista ${vistas}</b><p>${rico(p)}</p></div>`,
    );
    if (vistas >= r.pistas.length) hintBtn.remove();
    else hintBtn.textContent = vistas === r.pistas.length - 1 ? "Ver la solución" : `Ver otra pista (${vistas + 1} de ${r.pistas.length})`;
  };

  root.querySelector<HTMLButtonElement>("[data-reset]")!.onclick = () => {
    if (!editor || !confirm("¿Borrar lo que escribiste en este reto y empezar de cero?")) return;
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: r.inicio } });
    editor.focus();
  };

  const runBtn = root.querySelector<HTMLButtonElement>("[data-run]")!;
  const out = root.querySelector<HTMLElement>(".m-sale")!;
  let corriendo = false;
  async function ejecutar(): Promise<void> {
    if (corriendo || !editor) return;
    corriendo = true;
    runBtn.disabled = true;
    out.innerHTML = `<p>Ejecutando las pruebas...</p>`;
    const res = await comprobar(r, editor.state.doc.toString());
    corriendo = false;
    runBtn.disabled = false;
    out.innerHTML = resultadoHtml(res);
    const cara = root.querySelector<HTMLImageElement>(".m-mentor img")!, said = root.querySelector<HTMLElement>(".m-mentor p")!, pon = (a: Animo) => { cara.src = `/img/mentores/${nv.personaje}-${a}.webp`; };
    if (res.tipo === "ok") {
      const nuevo = marcarResuelto(r.id);
      pon("alegre");
      said.textContent = nuevo ? felicitacion(nv.personaje) : "Otra vez bien. Se nota que ya no es suerte.";
    } else {
      pon(res.tipo === "error" ? "sorpresa" : "serio");
      said.textContent = res.tipo === "error" ? "Algo se ha roto antes de llegar a las pruebas. Mira el mensaje." : "Casi. Mira qué caso no cuadra.";
    }
  }
  runBtn.onclick = () => void ejecutar();
}

function felicitacion(p: Personaje): string {
  const frases: Record<Personaje, string[]> = {
    margarita: ["Muy bien. Limpio y claro, como tiene que ser.", "Eso es. Ruth tardó más la primera vez, no se lo digas.", "Perfecto. Siguiente, cuando quieras."],
    gus: ["¡Recibido cinco por cinco! Señal perfecta. Cambio.", "Contacto confirmado. Esto merece tarjeta QSL.", "Copiado. Limpio como una noche sin interferencias."],
    rochy: ["Bien. Iba a decir algo más, pero me da pereza.", "Correcto. Ni yo lo habría hecho... bueno, sí, pero más tarde."],
  };
  const l = frases[p];
  return l[Math.floor(Math.random() * l.length)];
}

function resultadoHtml(res: Resultado): string {
  const logs = res.logs.length ? `<details><summary>Lo que mostró tu console.log</summary><pre>${esc(res.logs.slice(0, 40).join("\n"))}</pre></details>` : "";
  if (res.tipo === "error") return `<p class="mal">${esc(res.titulo)}</p>${res.linea ? `<p class="m-linea">Línea ${res.linea} <code>${esc(res.texto ?? "")}</code></p>` : ""}<p>${esc(res.detalle)}</p>${logs}`;
  const ok = res.casos.filter((c) => c.ok).length;
  const filas = res.casos.map((c) => `<li class="${c.ok ? "si" : "no"}"><b>${c.ok ? "Bien" : "Falla"}</b><span><code>${esc(c.llamada)}</code> ${c.ok ? `da <code>${esc(c.obtenido)}</code>` : `debía dar <code>${esc(c.esperado)}</code> y dio <code>${esc(c.obtenido)}</code>`}</span></li>`).join("");
  return `${res.tipo === "ok" ? `<p class="bien">Resuelto. Pasa las ${res.casos.length} pruebas.</p>` : `<p class="mal">Pasa ${ok} de ${res.casos.length} pruebas.</p>${res.consejo ? `<p>${esc(res.consejo)}</p>` : ""}`}<ul class="m-casos">${filas}</ul>${logs}`;
}

// ------------------------------------------------------------------ rutas

function render(): void {
  const id = location.hash.replace(/^#\/?/, "");
  const r = RETOS.find((x) => x.id === id);
  if (r) reto(r);
  else {
    editor?.destroy();
    editor = null;
    lista();
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
void conectar().then((ok) => {
  if (ok && !location.hash.replace(/^#\/?/, "")) render();
});
