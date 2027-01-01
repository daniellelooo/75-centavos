// Prender la consola: la marca inventada, la portada sobre la fachada con lluvia, y la partida.
import * as THREE from "three";
import "../mundo/cosas"; import "../mundo/telas";
import { empieza } from "../../shared/conteo";
import { StoryState } from "../../story/state";
import { despierta, son, tema } from "../audio";
import { entre, G, suave } from "../motor/base";
import { armaPila } from "../motor/pintura";
import { AZOTEA, FACHADA, TRANSITO } from "../mundo/azotea";
import { BOVEDA, PISO4 } from "../mundo/arriba";
import { COMPUTO } from "../mundo/computo";
import { Cuarto, type DefCuarto } from "../mundo/cuarto";
import { CABINA, HALL, OFICINAS } from "../mundo/hall";
import { ARCHIVO, PASILLO } from "../mundo/sotano";
import { AJUSTES, PRISA, boton, guardaAjustes, h, teclas } from "../ui/ui";
import { ETAPAS } from "../historia/guion";
import { MISIONES, RETOSALA } from "../historia/misiones";
import { SALAS1 } from "../historia/salas1";
import { SALAS2 } from "../historia/salas2";
import { aplica, menu, opciones } from "./menu";
import { MS, Partida, T } from "./partida";

const LETRAS = ["400 20px Play", "700 20px Play", "700 20px Goldman", "20px 'Share Tech Mono'", "20px VT323"];
/** Cuatro bloques que se arman en una E. */
const MARCA: DefCuarto = {
  id: "marca", nombre: "", limite: [-9, -9, 9, 9], niebla: [[0, 0, 0], 6, 16, 1], grupos: [[[0.4, 0.4, 0.52], 1], [[1, 0.92, 0.8], 1], [[0.4, 0.5, 1], 1]], camaras: [{ id: "f", p: [0, 0, 6], a: [0, 0, 0], f: 34, z: [-99, -99, 99, 99] }],
  arma(o) { o.luz(0, [0, 2, 0], 0.5, 99, { libre: true }); o.luz(1, [2.2, 2.6, 3.4], 1.5, 9, { libre: true }); o.luz(2, [-2.6, -1, 2.4], 1.1, 7, { libre: true }); for (const [n, x, y, w, a, k, k2] of [["b0", -0.47, -0.8, 0.34, 1.6, "#ffd24a", "#d98a1c"], ["b1", 0.13, 0.46, 0.84, 0.34, "#ff8a5a", "#c4402a"], ["b2", 0.06, -0.17, 0.7, 0.34, "#ff4f88", "#a81f5a"], ["b3", 0.13, -0.8, 0.84, 0.34, "#58b8ff", "#2458b8"]] as const) o.parte(n, [x, y + a / 2, 0], () => o.caja(x, y, 0, w, a, 0.42, { c: k, c2: k2, seg: 0.5, s: false })); },
};
async function marca(j: Partida) {
  const c = new Cuarto(MARCA).armaYa(), cam = new THREE.PerspectiveCamera(34, 1.6, 0.05, 30); cam.position.set(0, 0.12, 6.4); cam.lookAt(0, -0.16, 0); j.otra = { esc: c.esc, cam, fondo: new THREE.Color(0, 0, 0), antes: () => c.activa(G.uT.value) };
  const A = h("div", "marca", "<b>ETERNA</b><span>32 bits y mucha paciencia</span>"); j.ui.capa.append(A); let prisa = false; const q = teclas(() => { prisa = true; return true; }), cl = () => { prisa = true; }; addEventListener("pointerdown", cl); j.c.negro = 0; son("marca");
  const de = [[-4, 2.4, -2.2], [4.2, 2.2, 1.9], [4.6, -0.6, -2.6], [2.6, -3.4, 2.4]], o = de.map((_, i) => c.parte(`b${i}`).position.clone()); let s = 0, ant = performance.now();
  while (s < 3.5) { for (let i = 0; i < 4; i++) { const p = c.parte(`b${i}`), v = 1 - suave(entre((s - 0.15 - i * 0.2) / 0.85, 0, 1)); p.position.set(o[i].x + de[i][0] * v, o[i].y + de[i][1] * v, v * 3); p.rotation.set(v * de[i][2], v * 4, v * 2); } c.raiz.rotation.y = suave(entre((s - 1.3) / 1.2, 0, 1)) * Math.PI * 2 - 0.34; A.classList.toggle("si", s > 1.75); await j.espera(0.001); const t = performance.now(); s += ((t - ant) / 1000) * (prisa ? 9 : 1); ant = t; }
  q(); removeEventListener("pointerdown", cl); A.remove(); await j.negro(1, 0.25); j.otra = null;
}
/** El nombre del juego en puntos gordos: letras con degradado, canto y un reloj en vez de la O. */
function logo() {
  const f = "700 46px Goldman", W = 420, H = 66, e = document.createElement("canvas"); e.width = W; e.height = H; const c = e.getContext("2d", { willReadFrequently: true })!; c.font = f; c.textBaseline = "alphabetic"; const a = "MEDIAN", b = "CHE", wa = c.measureText(a).width, R = 17, xo = 6 + wa + R + 2, xb = xo + R + 4, y = 50;
  const capa = (dx: number, dy: number, k: string | CanvasGradient) => { c.fillStyle = k; c.fillText(a, 6 + dx, y + dy); c.fillText(b, xb + dx, y + dy); c.beginPath(); c.arc(xo + dx, y - 17 + dy, R, 0, 7); c.fill(); }; for (let d = 5; d >= 0; d--) for (const [x, z] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [1, -1], [-1, 1]]) capa(x, z + d, "#03051c"); for (let d = 4; d > 0; d--) capa(0, d, "#8f2f1c"); const g = c.createLinearGradient(0, 14, 0, 52); g.addColorStop(0, "#fff6c0"); g.addColorStop(0.45, "#ffd24a"); g.addColorStop(0.55, "#f0952c"); g.addColorStop(1, "#e0502c"); capa(0, 0, g);
  c.fillStyle = "#fff8e2"; c.beginPath(); c.arc(xo, y - 17, R - 4, 0, 7); c.fill(); c.strokeStyle = "#1a1a2e"; c.lineWidth = 3; c.beginPath(); c.moveTo(xo, y - 17); c.lineTo(xo - 2, y - 27); c.stroke(); c.lineWidth = 2; c.strokeStyle = "#c4281f"; c.beginPath(); c.moveTo(xo, y - 17); c.lineTo(xo - 1, y - 29); c.stroke(); c.fillStyle = "#1a1a2e"; for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2; c.fillRect(Math.round(xo + Math.cos(t) * 11 - 1), Math.round(y - 17 + Math.sin(t) * 11 - 1), 2, 2); }
  const d = c.getImageData(0, 0, W, H), B = [-4, 0, -3, 1, 2, -2, 3, -1, -3, 1, -4, 0, 3, -1, 2, -2]; for (let i = 0; i < d.data.length; i += 4) { const px = (i / 4) % W, py = Math.floor(i / 4 / W); d.data[i + 3] = d.data[i + 3] > 120 ? 255 : 0; for (let k = 0; k < 3; k++) d.data[i + k] = Math.max(0, Math.min(255, Math.floor((d.data[i + k] + B[(px & 3) + (py & 3) * 4] * 1.2 + 2) / 8) * 8.226)); } c.putImageData(d, 0, 0); const w = Math.ceil(xb + c.measureText(b).width + 7), q = c.getImageData(0, 0, w, H); e.width = w; c.putImageData(q, 0, 0); return { e, w, H };
}
async function portada(j: Partida): Promise<"sigue" | "nueva"> {
  const d = j.st.data, hay = d.introSeen || d.done > 0, D = h("div", hay ? "tit hay" : "tit"), L = logo(), LB = h("div", "logo"), S = h("p", "sub"), O = h("div", "ops2"), P = h("div", "pista"); LB.setAttribute("role", "img"); LB.setAttribute("aria-label", "Medianoche"); LB.append(L.e); const mide = () => { const u = Math.max(2, Math.min(Math.round(j.c.k * 0.74), Math.floor((innerWidth * j.c.dpr * 0.8) / L.w))) / j.c.dpr; L.e.style.cssText = `width:${L.w * u}px;height:${L.H * u}px;display:block;image-rendering:pixelated`; }; mide(); window.addEventListener("resize", mide);
  S.innerHTML = !hay ? "Bogotá, 31 de diciembre de 1999. Un edificio entero cree que va a ser 1900. Solo quedó suelto el practicante." : d.finished ? "Las cuarenta sucursales amanecieron bien. El edificio sigue abierto." : `<b>${d.done} de 12</b> rutinas arregladas. Sigue: ${MS[Math.min(11, d.done)].title}.`; P.textContent = "Se juega con teclado y ratón. Se guarda sola.";
  return new Promise((ok) => {
    const fin = (q: "sigue" | "nueva") => { u(); window.removeEventListener("resize", mide); despierta(); son("empieza"); D.classList.add("sale"); setTimeout(() => D.remove(), 420 / Math.min(4, PRISA.k)); ok(q); }, b: HTMLButtonElement[] = []; if (hay) b.push(boton(d.finished ? "Volver al edificio" : "Continuar", "", () => fin("sigue"))); let seguro = false; const n = boton(hay ? "Empezar de cero" : "Empezar", "", () => { if (hay && !seguro) { seguro = true; n.textContent = "¿Borrar la partida? Sí"; return; } fin("nueva"); }); b.push(n, boton("Opciones", "", () => { const V = j.ui.panel("ven alta", () => b[0].focus({ preventScroll: true })); V.el.append(h("h2", "", "Opciones")); opciones(V.el); const f = h("div", "pie"); f.append(boton("Volver", "oro", () => V.cierra())); V.el.append(f); }), boton("Más historias", "", () => { location.href = "/"; }));
    const u = teclas((e) => { if (document.querySelector(".velo")) return false; const i = b.indexOf(document.activeElement as HTMLButtonElement); if (e.key === "ArrowDown" || e.key === "ArrowUp") { b[(i + (e.key === "ArrowDown" ? 1 : b.length - 1) + b.length) % b.length].focus(); son("cursor"); return true; } return false; }); O.append(...b); D.append(LB, S, O, P); j.ui.capa.append(D); b[0].focus({ preventScroll: true }); if (PRISA.k > 3) setTimeout(() => fin(hay ? "sigue" : "nueva"), 60);
  });
}
export async function arranca() {
  await Promise.all(LETRAS.map((f) => document.fonts.load(f, "áñÑ¿A0"))).catch(() => {}); const lienzo = h("canvas"); lienzo.id = "pantalla"; lienzo.setAttribute("aria-hidden", "true"); document.body.prepend(lienzo); armaPila();
  const st = new StoryState("medianoche"), nube = st.connect().catch(() => false), j = new Partida(lienzo, st), q = new URLSearchParams(location.search), dev = import.meta.env.DEV; j.defs = Object.fromEntries([COMPUTO, PASILLO, ARCHIVO, HALL, OFICINAS, CABINA, PISO4, BOVEDA, AZOTEA, FACHADA, TRANSITO].map((d) => [d.id, d])); j.lugares = { ...SALAS1, ...SALAS2 }; j.misiones = MISIONES; j.retos = RETOSALA; j.etapas = ETAPAS; j.ui.alMenu = (k) => menu(j, k); aplica();
  if (dev) { Object.assign(window, { J: j, ST: st, THREE }); PRISA.k = +(q.get("prisa") ?? 1); } addEventListener("pagehide", () => j.guarda()); setInterval(() => { if (!document.hidden && j.modo !== "fuera") j.guarda(); }, 30000); document.addEventListener("visibilitychange", () => { if (document.hidden) j.guarda(); });
  j.c.negro = 1; j.prepara("fachada", "computo", "transito"); if (dev && q.has("sala")) { const e = q.get("etapa"); if (e) j.salta(e); j.ponSala(q.get("sala")!, +(q.get("x") ?? 0), +(q.get("z") ?? 1.5), +(q.get("r") ?? 0)); j.c.negro = 0; j.libre(); return; }
  let vista = false; try { vista = sessionStorage.getItem("eternal.poligono.marca") === "1"; sessionStorage.setItem("eternal.poligono.marca", "1"); } catch { /* sin memoria */ } despierta(); if (!vista && !AJUSTES.quieto && PRISA.k < 3) await marca(j);
  while (!j.listo("fachada")) await j.espera(0.02); await Promise.race([nube, new Promise((r) => setTimeout(r, 900))]); j.relee(); j.ponSala("fachada"); tema("portada"); j.minutos = st.data.finished ? 24 * 60 : 17 * 60 + 55; j.relojes(); const va = T([-8.5, 1.5, 14.9], [-3.8, 6.6, 0], 46), viene = T([-6.9, 1.8, 14.1], [-3.5, 6.6, 0], 46); let t0 = 0; const mece = (dt: number) => { t0 += dt; const k = AJUSTES.quieto ? 0.4 : 0.5 - 0.5 * Math.cos(t0 * 0.09); j.toma = { p: va.p.map((v, i) => v + (viene.p[i] - v) * k) as [number, number, number], a: va.a.map((v, i) => v + (viene.a[i] - v) * k) as [number, number, number], f: 46 }; }; j.cada.add(mece); await j.negro(0, 0.7);
  const r = await portada(j); j.cada.delete(mece); if (r === "nueva") { st.reset(); j.relee(); } await nube; empieza(st.id, st.data.done); const e = dev ? q.get("etapa") : null; if (e) j.salta(e); j.alDia(); guardaAjustes(); if (j.etapa !== "intro") { await j.negro(1, 0.4); j.entra(); j.libre(); await j.negro(0, 0.4); } await j.corre();
}
