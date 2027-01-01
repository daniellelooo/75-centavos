// Arranque de Diez días: fuentes, partida, portada, opciones y la fila de los doce días.
import "@fontsource/chango/latin-400.css"; import "@fontsource/righteous/latin-400.css"; import "@fontsource/patrick-hand/latin-400.css"; import "@fontsource/patrick-hand/latin-ext-400.css"; import "@fontsource/shrikhand/latin-400.css"; import "@fontsource/anonymous-pro/latin-400.css"; import "@fontsource/anonymous-pro/latin-700.css";
import { empieza } from "../shared/conteo";
import { mountMobileGate } from "../shared/mobile-gate";
import { CONTENT } from "../stories/diez-dias/content";
import { StoryState } from "../story/state";
import { despierta, sonido, suenaTema, volumen } from "./audio";
import { cosas } from "./cosas";
import { final, PISTAS } from "./final";
import { Juego } from "./juego";
import { boton, h, suena } from "./pc/escritorio";
import { SITIOS } from "./mundo/escena";
import { AJUSTES, espera, guardaAjustes, ICO, PRISA } from "./ui/ui";

mountMobileGate("Diez días");
const N = CONTENT.missions.length;
async function arranca() {
  await Promise.all(["20px Chango", "20px Righteous", "20px 'Patrick Hand'", "20px Shrikhand", "18px 'Anonymous Pro'", "700 18px 'Anonymous Pro'"].map((f) => document.fonts.load(f, "áñÑ¿A"))).catch(() => {});
  const st = new StoryState("diez-dias"), j = new Juego(document.querySelector<HTMLCanvasElement>("#mundo")!, st); suena.fn = sonido; volumen(AJUSTES.volumen, AJUSTES.musica); cosas(j); const nube = st.connect().catch(() => false);
  const d = st.data, U = j.ui; if (import.meta.env.DEV) { Object.assign(window, { J: j, ST: st }); const k = +(new URLSearchParams(location.search).get("prisa") ?? 1); PRISA.k = j.o.prisa = k; }

  // ---- opciones y libreta
  const opciones = () => {
    const P = U.panel("<h2>Opciones</h2>"), fila = (t: string, n: HTMLElement) => { const f = h("div", "fila"); f.append(h("span", "", t), n); P.el.append(f); }, rango = (v: number, fn: (v: number) => void, t: string) => { const i = h("input"); i.type = "range"; i.min = "0"; i.max = "1"; i.step = "0.05"; i.value = String(v); i.setAttribute("aria-label", t); i.addEventListener("input", () => fn(+i.value)); i.addEventListener("change", () => suena.fn("chin")); return i; };
    fila("Volumen", rango(AJUSTES.volumen, (v) => { AJUSTES.volumen = v; volumen(v, AJUSTES.musica); guardaAjustes(); }, "Volumen")); fila("Música", rango(AJUSTES.musica, (v) => { AJUSTES.musica = v; volumen(AJUSTES.volumen, v); guardaAjustes(); }, "Música"));
    const t = h("div", "tallas"); for (const [v, n] of [[0.9, "Pequeña"], [1, "Normal"], [1.2, "Grande"]] as const) { const b = boton(n, "boton seg", () => { suena.fn("tic"); letra(v); for (const x of t.children) x.setAttribute("aria-pressed", String(x === b)); }); b.setAttribute("aria-pressed", String(AJUSTES.letra === v)); t.append(b); } fila("Letra del código", t);
    const f = h("div", "fila"); f.append(boton("Volver", "boton", () => P.cierra()), boton("Salir a la portada", "boton seg", () => { st.write(); location.reload(); })); P.el.append(f);
  };
  const limpio = (t: string) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
  const libreta = () => {
    const L = PISTAS(d.done - (j.extra().pend ? 1 : 0)), P = U.panel(""), caja = h("div", "cu-h"), pie = h("div", "cu-b"); suena.fn("papel"); P.el.classList.add("cuaderno"); P.el.setAttribute("aria-label", "Libreta de pistas");
    caja.tabIndex = 0; caja.innerHTML = `<h2>Libreta de pistas</h2>${j.trabajando ? `<p><mark>Ahora</mark> ${limpio(j.mision.task)}</p>` : ""}${L.length ? `<ul>${L.map((x) => `<li>${x.p}</li>`).join("")}</ul>` : "<p>Todavía no he apuntado nada. Apenas llevo un rato aquí.</p>"}`;
    pie.append(boton("Cerrar", "boton", () => P.cierra())); P.el.replaceChildren(h("div", "cu-e"), caja, pie); caja.scrollTop = caja.scrollHeight;
  };
  const letra = (v: number) => { AJUSTES.letra = v; j.pc.esc.el.style.setProperty("--letra", String(v)); j.pc.editor.vista.requestMeasure(); guardaAjustes(); }; letra(AJUSTES.letra || 1);
  U.alAjustes = opciones; U.alLibreta = libreta; U.alSilla = () => void (j.donde === "pc" ? j.va("silla") : !j.escena && j.va("pc"));
  for (const [i, t, fn] of [["silla", "Levantar la vista", () => void (!j.escena && j.va("silla"))], ["libreta", "Libreta de pistas", libreta], ["ajustes", "Opciones", opciones]] as const) { const b = h("button", "", ICO[i]); b.type = "button"; b.title = t; b.setAttribute("aria-label", t); b.addEventListener("click", () => { suena.fn("tic"); fn(); }); j.hoja.cab.append(b); }
  window.addEventListener("keydown", (e) => { if (e.key !== "Escape" || j.pc.escucha || document.querySelector(".velo,.portada,.cm-tooltip-autocomplete") || U.hablando) return; e.preventDefault(); opciones(); });
  addEventListener("pagehide", () => st.write()); setInterval(() => { if (!document.hidden) st.write(); }, 60000);

  // ---- el secreto de la F12: una nota de moka en el código de esta página
  const nota = document.querySelector("#moka"); if (nota) new MutationObserver(() => { if (nota.classList.contains("fantasma")) return; suena.fn("bien"); U.piensa("«si llegaste hasta aquí,  ya eres de las mías.  -- moka»", 8); const D = j.o.gente.dot; if (!D.visible && !j.escena) void D.asoma(0.3).then(async () => { D.animo("alegre"); D.gesto("taza"); await espera(5); await D.baja(); }); }).observe(nota, { attributes: true });
  console.log("%cmoka 0.4%c  hola.  hay una nota escondida en esta página.  se llama moka y tiene la clase fantasma.  tú ya sabes quitarla.", "background:#1d1250;color:#66ff99;padding:2px 8px;font-weight:bold", "color:#6a3fb0");

  // ---- portada
  const G = j.o.gente, M0 = CONTENT.missions[Math.min(N - 1, d.done)]; j.donde = "portada"; j.o.cam.actual = { ...SITIOS.portada, p: SITIOS.portada.p.clone() }; j.o.cub.lava.visible = false; j.hoja.pon(M0, Math.min(N - 1, d.done), 0, ""); document.body.classList.add("listo"); void j.pc.pon(j.paginaDe(0)); j.pc.nav.coloca(150, 30, 700, 660); j.pc.nav.abre(); j.pc.esc.hora("9:10"); j.escena = true; void espera(0.9).then(async () => { if (!document.querySelector(".portada")) return; await G.wes.asoma(-0.06); G.wes.animo("alegre"); await espera(0.5); if (!document.querySelector(".portada")) return; await G.kraus.asoma(0.48); G.kraus.animo("alegre"); G.kraus.gesto("celebra"); await espera(2.4); G.kraus.gesto(""); });
  await Promise.race([nube, espera(1.4)]); const hay = d.introSeen || d.done > 0;
  const q = await U.portada(hay, hay && d.finished ? "Terminaste la demo. La oficina sigue abierta." : hay ? `${d.done} de ${N} trabajos hechos. ${d.done < N ? `Sigue: ${CONTENT.missions[Math.min(N - 1, d.done)].title}` : ""}` : "California, 1995. Las páginas de internet no se mueven. Tienes diez días para cambiarlo, escribiendo código de verdad."); despierta(); sonido("empieza"); j.o.cub.lava.visible = true; for (const p of Object.values(G)) void p.baja(true);
  if (q === "nueva") st.reset(); await nube; empieza(st.id, d.done);
  if (!d.introSeen) { suenaTema("oficina"); await j.va("pc", 1.5); await j.habla(CONTENT.intro.slice(0, 1), {}); void j.va("silla", 2.2).then(() => G.wes.pasa(-1.7, 1.7, 0.9)); await espera(1.5); await j.habla(CONTENT.intro.slice(1), {}); d.introSeen = true; st.write(); }
  if (!d.finished) { for (let i = Math.max(0, d.done - (j.extra().pend ? 1 : 0)); i < N; i++) await j.dia(i); await final(j); }
  for (;;) await libre();

  /** La oficina después de la demo: la página propia, el correo y cualquier día otra vez. */
  async function libre() {
    j.escena = false; j.n = N - 1; j.apps.reparte(N); j.pc.esc.limpia(); j.pc.nav.coloca(8, 6, 474, 712); j.pc.nav.abre(); await j.pc.pon({ url: "http://www.nebula.com/portada.html", html: j.paginaDe(1).html.replace("Faltan 9", "La demo ya pasó") }); suenaTema("oficina"); void j.luz("tarde", [16, 45], 1); await j.va("silla");
    const i = await new Promise<number>((ok) => { const P = U.panel("<h2>La oficina sigue abierta</h2><p>Puedes repetir cualquier día, leer el correo o hacer tu propia página en el PC.</p>"), g = h("div", "dias"); CONTENT.missions.forEach((m, k) => g.append(boton(`${k + 1}. ${m.title}`, "boton seg", () => { P.cierra(); ok(k); }))); const f = h("div", "fila"); f.append(boton("Ir a mi página", "boton", () => { P.cierra(); void j.va("pc").then(() => j.apps.abreMia()); }), Object.assign(h("a", "boton seg"), { href: "/", textContent: "Más historias" })); P.el.append(g, f); U.alLibreta = () => { void Promise.resolve().then(() => ok(-1)); }; });
    U.alLibreta = libreta; if (i >= 0) await j.dia(i, true);
  }
}
void arranca();
