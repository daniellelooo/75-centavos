// Arranque de Código Cuervo: fuentes, partida, la tapa del libro, las pestañas de arriba, el índice y las opciones.
import "@fontsource/cabin/latin-400.css"; import "@fontsource/cabin/latin-500.css"; import "@fontsource/cabin/latin-600.css"; import "@fontsource/cabin/latin-700.css"; import "@fontsource/bowlby-one/latin-400.css"; import "@fontsource/inconsolata/latin-500.css"; import "@fontsource/inconsolata/latin-700.css";
import "./ui/ui.css";
import { empieza } from "../shared/conteo";
import { mountMobileGate } from "../shared/mobile-gate";
import { CONTENT } from "../stories/codigo-cuervo/content";
import { PASOS } from "./actos";
import { despierta, suena, tema } from "./audio";
import { Juego } from "./juego";
import { tapa } from "./portada";
import { hoja } from "./papel/tijera";
import { verdad } from "./ui/verdad";
import { boton, h, letras } from "./ui/ui";

/** La fibra del papel, para todo lo que va encima del libro. */
function fibra(): void { const b = hoja(180, 180) as unknown as HTMLCanvasElement | OffscreenCanvas, q = document.createElement("canvas"); q.width = q.height = 180; void b; const c = q.getContext("2d")!; for (let i = 0; i < 260; i++) { const x = Math.random() * 180, y = Math.random() * 180, a = Math.random() * 6.3, L = 4 + Math.random() * 13; c.strokeStyle = Math.random() > 0.5 ? "rgba(40,66,104,.055)" : "rgba(255,255,255,.3)"; c.lineWidth = 0.5 + Math.random() * 0.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + 2, y + Math.sin(a) * L * 0.5 - 2, x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke(); } document.documentElement.style.setProperty("--fibra", `url(${q.toDataURL()})`); }
async function arranca(): Promise<void> {
  fibra(); await Promise.all(["700 20px Cabin", "600 20px Cabin", "500 20px Cabin", "400 20px Cabin", "400 20px 'Bowlby One'", "700 20px Inconsolata"].map((f) => document.fonts.load(f, "áñÑ¿A"))).catch(() => {});
  const j = new Juego(document.getElementById("mundo") as HTMLCanvasElement), { L, ui, S } = j, D = S.data; j.pasos = PASOS; const nube = S.connect().catch(() => false);
  if (import.meta.env.DEV) { const q = new URLSearchParams(location.search), k = Number(q.get("prisa") ?? 1); L.prisa = ui.prisa = k; const TODOS = { tilly: [-4.2, 1], penrose: [-2.75, 1], iris: [-1.2, 1], hale: [0.75, -1], abney: [2.5, -1], finch: [4.2, -1] } as Parameters<Juego["pagina"]>[1];
    Object.assign(window, { J: Object.assign(j, { escenasFps: [...new Set(PASOS.map((p) => p.hoja))], ponFps: async (id: string) => { j.sola = j.relee = true; document.querySelector(".portada")?.remove(); j.i = Math.max(0, PASOS.findIndex((p) => p.hoja === id)); await j.pagina(id, TODOS); } }) }); }
  L.cubierta(tapa()); void L.va(CERRADO, 0); j.mesa.capitulo(1); L.arranca(); addEventListener("pagehide", () => S.write()); setInterval(() => { if (!document.hidden) S.write(); }, 60000);
  const arriba = [boton("Hechos", "", () => j.verHechos()), boton("Opciones", "", () => opciones()), boton("Índice", "", () => indice())]; ui.tapas.append(...arriba); ui.tapas.classList.add("fuera");
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.defaultPrevented && !ui.abierto && !document.querySelector(".cm-tooltip-autocomplete")) { e.preventDefault(); opciones(); } });
  const arrancada = { ya: false }; const entra = (i: number, relee = false) => { if (arrancada.ya) return; despierta(); (document.activeElement as HTMLElement | null)?.blur(); if (!relee) empieza("codigo-cuervo", D.done); arrancada.ya = true; j.relee = relee; port.classList.add("va"); setTimeout(() => port.remove(), 400); ui.tapas.classList.remove("fuera"); void j.corre(i).then(fin); };
  /** Por dónde iba: el paso guardado o, en partidas viejas, el que sigue a la última misión hecha. */
  const donde = (): number => { const k = PASOS.findIndex((p) => p.id === j.x("paso")); if (k >= 0) return k; if (!D.done) return 0; const u = CONTENT.missions[Math.min(11, D.done - 1)]!.id, n = Number(u.slice(2)); let r = 0; PASOS.forEach((p, i) => { if (p.mision && Number(p.mision.slice(2)) <= n) r = i + 1; }); return Math.min(PASOS.length - 1, r); };
  const hay = D.introSeen || D.done > 0 || !!j.x("paso"), acabada = D.finished && j.x("paso") === "fin";
  const indice = () => {
    const P = ui.abre("indice", { titulo: "Índice" }), g = h("div", "in"), hasta = D.finished ? PASOS.length : donde() + 1; CONTENT.acts.forEach((a, n) => { const c = h("div"); c.append(h("h3", "", `${n + 1}. ${a.title}`)); PASOS.forEach((p, i) => { if (p.acto !== n + 1) return; const b = h("button"); b.type = "button"; b.textContent = i < hasta ? (p.titulo ?? p.id) : "Sin abrir"; b.disabled = i >= hasta; b.addEventListener("click", () => { suena("hoja"); const v = new URL(location.href); v.searchParams.set("pagina", p.id); S.write(); location.href = v.toString(); }); c.append(b); }); g.append(c); }); P.el.append(h("p", "", D.finished ? "Abre el libro por donde quieras. Tu partida no cambia." : "Vuelve a cualquier página que ya hayas visto. Tu partida no cambia."), g);
  };
  const opciones = () => {
    const P = ui.abre("opc", { titulo: "Opciones" }), fila = (t: string, n: HTMLElement) => { const l = h("label"); l.append(h("span", "", t), n); P.el.append(l); }, rango = (k: "total" | "musica") => { const i = h("input"); i.type = "range"; i.min = "0"; i.max = "1"; i.step = "0.05"; i.value = String(j.op[k]); i.addEventListener("input", () => { j.op[k] = Number(i.value); j.aplica(true); }); i.addEventListener("change", () => suena("ficha")); return i; }, check = (k: "mudo" | "quieto") => { const i = h("input"); i.type = "checkbox"; i.checked = j.op[k]; i.addEventListener("change", () => { j.op[k] = i.checked; j.aplica(true); suena("toque"); }); return i; };
    fila("Volumen", rango("total")); fila("Música", rango("musica")); fila("Sin sonido", check("mudo")); fila("Menos movimiento", check("quieto")); const v = h("div", "velos"); for (const [k, n] of [["lenta", "Lenta"], ["normal", "Normal"], ["rapida", "Rápida"], ["todo", "De golpe"]] as const) { const b = h("button", j.op.velocidad === k ? "aqui" : "", n); b.type = "button"; b.addEventListener("click", () => { j.op.velocidad = k; j.aplica(true); suena("toque"); for (const x of v.children) x.classList.toggle("aqui", x === b); }); v.append(b); } const d = h("div", "fi-v"); d.append(h("span", "", "Texto"), v); d.style.cssText = "display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center;margin:15px 0"; P.el.append(d);
    const f = h("div", "fila"); f.append(boton("Volver", "pino", () => P.cierra())); if (arrancada.ya) f.append(boton("Cerrar el libro", "", () => { S.write(); location.href = location.pathname; })); f.append(boton("Más historias", "", () => { S.write(); location.href = "/"; })); if (hay || arrancada.ya) { let seguro = false; const b = boton("Empezar de cero", "", () => { if (!seguro) { seguro = true; b.querySelector("span")!.textContent = "Sí, borrar la partida"; b.classList.add("rojo"); return; } S.reset(); location.href = location.pathname; }); f.append(b); } P.el.append(f);
  };
  const fin = async () => { ui.tapas.classList.add("fuera"); if (j.relee) { location.href = location.pathname; return; } j.fase = "verdad"; await verdad(ui); tema(null); j.T.calla(); void L.va(CERRADO, 2.6); await L.cierra(2.6); location.href = location.pathname; };
  // ---- la tapa
  const port = h("div", "portada"), t = h("h1", "seo-copy", "Código Cuervo"), n = PASOS[donde()]; port.append(t); port.append(h("p", "", acabada ? "El libro está terminado. Casi." : hay ? `Vas por «${n?.titulo ?? ""}». ${D.done} de 12 mensajes leídos.` : "Inglaterra, diciembre de 1941. Alguien cuenta cada noche por dónde pasan los barcos. Lo hace desde dentro."));
  const b1 = boton(acabada ? "Volver a abrirlo" : hay ? "Seguir leyendo" : "Abrir el libro", "rojo gr", () => (acabada ? indice() : entra(donde()))); port.append(b1); const f = h("div", "fila"); if (hay) f.append(boton("Índice", "", () => indice())); f.append(boton("Opciones", "", () => opciones()), boton("Más historias", "", () => { location.href = "/"; })); port.append(f); ui.raiz.append(port); b1.focus({ preventScroll: true }); void letras; ui.libre = () => { if (!arrancada.ya && !acabada) { ui.libre = null; entra(donde()); } };
  void nube; const pide = new URLSearchParams(location.search).get("pagina"), k = PASOS.findIndex((p) => p.id === pide); if (k >= 0) { history.replaceState(null, "", location.pathname + (import.meta.env.DEV ? location.search.replace(/[?&]pagina=[^&]*/, "") : "")); entra(k, true); } else await j.T.ensaya();
}
const CERRADO = { de: [1.45, 10.6, 8.1] as [number, number, number], a: [1.05, -0.2, 0.25] as [number, number, number], fov: 30 };
// En el teléfono se avisa primero; si alguien tiene teclado y quiere seguir, el juego arranca al quitar el aviso.
mountMobileGate("Código Cuervo"); const aviso = document.querySelector(".mobile-gate");
if (!aviso) void arranca(); else new MutationObserver((_, o) => { if (aviso.isConnected) return; o.disconnect(); void arranca(); }).observe(document.body, { childList: true });
