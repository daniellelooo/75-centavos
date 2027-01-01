// El escenario: la página impresa, el reloj, las transiciones, la capa de botones y la entrada de teclado y ratón.
import { canvas, ease, PAPER, unit, type Ctx, type ThemeName } from "./ink";
import { Press } from "./press";
import { settings } from "./settings";
import { sound } from "./sound";

export const VW = 1440, VH = 810;
export interface Scene {
  draw(c: Ctx, t: number): void;
  /** Devuelve si hay que volver a componer. Se llama en cada fotograma. */
  step?(t: number): boolean;
  /** Color de lo que queda fuera de la página (pantallas que no son 16:9). */
  edge?: string;
  leave?(): void;
}
export type Turn = "trama" | "corte" | "negro" | "hoja";
export const params = new URLSearchParams(location.search);
export const AUTO = params.get("auto") === "1";
export const FAST = params.get("prisa") === "1";
/** En automático, cuántas veces más rápido se lee (?ritmo=4): para revisar páginas. */
export const PACE = Number(params.get("ritmo")) || 1;

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
export const layer = el<HTMLDivElement>("capa");
/** Encima de la página: pestañas fijas y, cuando se abre, el menú. */
export const tabs = document.createElement("div"), top = document.createElement("div"); el("sobre").append(tabs, top);
const live = el<HTMLDivElement>("lectura");
const press = new Press(el<HTMLCanvasElement>("papel"));
// sin transparencia: así la gráfica la copia tal cual, sin convertirla
const plate = document.createElement("canvas"), ctx = plate.getContext("2d", { alpha: false })!;
/** Píxeles de lienzo por unidad de página. Las láminas se guardan a esta resolución. */
export const view = { s: 1, x: 0, y: 0, d: 1.5, z: 1.5 };
let scene: Scene = { draw: () => undefined }, T = 0, last = 0, dirty = true, boil = 0, boilAt = 0, printed = false;
let tr = 1, trT = 0, trMs = 1, trDir: [number, number] = [1, 0], dark = 0, darkTo = 0, darkMs = 300, flood = 0, floodT = -1, floodAt: [number, number] = [VW / 2, VH / 2], floodOut = -1, shake = 0;
let sheet: { cv: HTMLCanvasElement; t: number } | null = null;
/** Cuadros por segundo, y cuántas veces se ha compuesto la página (lo caro). */
export const fps = { n: 0, at: 0, now: 60, comp: 0 };
export const now = () => T;
export const redraw = () => { dirty = true; };
/** Lo que se abre encima (pausa, libreta, opciones). La página de debajo se queda quieta y sin botones. */
let over: Scene | null = null;
export const overlay = (s: Scene | null) => { over?.leave?.(); over = s; layer.inert = !!s; tabs.inert = !!s; top.replaceChildren(); dirty = true; };
export const isOver = () => over !== null;
/** La página que se está leyendo, para enseñarla en pequeño. */
export const under = (c: Ctx) => scene.draw(c, T);

/** Puntos de lienzo por píxel, como mucho. Baja solo si la gráfica no llega a tiempo. */
let fine = Number(params.get("puntos")) || 2, slow = 0;
function resize() {
  const w = innerWidth, h = innerHeight; let d = Math.min(fine, Math.max(1.5, devicePixelRatio || 1)); if (w * d > 2900) d = 2900 / w;
  plate.width = Math.round(w * d); plate.height = Math.round(h * d);
  view.s = Math.min(w / VW, h / VH); view.x = (w - VW * view.s) / 2; view.y = (h - VH * view.s) / 2; view.d = d; view.z = unit.z = view.s * d;
  layer.style.setProperty("--s", String(view.s)); layer.style.left = `${view.x}px`; layer.style.top = `${view.y}px`; const up = el("sobre"); up.style.setProperty("--s", String(view.s)); up.style.left = layer.style.left; up.style.top = layer.style.top;
  dirty = true; for (const f of onResize) f();
}
export const onResize = new Set<() => void>();
window.addEventListener("resize", resize);

function compose() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; const S = over ?? scene; ctx.fillStyle = S.edge ?? PAPER; ctx.fillRect(0, 0, plate.width, plate.height);
  const q = shake > 0.02 ? shake * 9 : 0, dx = q ? Math.sin(T * 0.09) * q : 0, dy = q ? Math.cos(T * 0.11) * q : 0;
  ctx.setTransform(view.z, 0, 0, view.z, (view.x + dx) * view.d, (view.y + dy) * view.d);
  S.draw(ctx, T);
  if (sheet) { const u = (T - sheet.t) / 520, e = u * u; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(-plate.width * 1.15 * e, -plate.height * 0.12 * e); ctx.rotate(-0.1 * e); ctx.fillStyle = "rgba(255,0,0,.9)"; ctx.fillRect(14, 16, plate.width, plate.height); ctx.drawImage(sheet.cv, 0, 0, plate.width, plate.height); if (u >= 1) sheet = null; }
}
function frame(t: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(60, t - last || 16); last = t; T += dt;
  fps.n++; if (t - fps.at > 1000) { fps.now = Math.round((fps.n * 1000) / (t - fps.at)); fps.n = 0; fps.at = t; slow = fps.now < 50 ? slow + 1 : 0; }
  if ((over ?? scene).step?.(T)) dirty = true;
  if (sheet || shake > 0.02) dirty = true; shake *= Math.pow(0.9, dt / 16);
  let go = dirty || !printed;
  if (tr < 1) { tr = Math.min(1, (T - trT) / trMs); go = true; }
  if (dark !== darkTo) { dark += Math.sign(darkTo - dark) * Math.min(Math.abs(darkTo - dark), dt / darkMs); go = true; }
  if (floodT >= 0) { flood = ease((T - floodT) / 620) * 1900; go = true; if (floodOut >= 0 && T > floodOut) { floodT = -1; flood = 0; } }
  if (!settings.calm && T - boilAt > 210) { boilAt = T; boil = (boil + 1) % 5; go = true; }
  if (dirty) { dirty = false; fps.comp++; compose(); press.upload(plate); }
  if (go) { printed = true; press.print(view.d, { boil: settings.calm ? 0 : boil, flood: flood * view.s, floodAt: [view.x + floodAt[0] * view.s, view.y + floodAt[1] * view.s], mis: 1, tr: tr < 1 ? tr : 1, trDir, dark }); }
}
/** Si un cuadro no cabe en su tiempo, se imprime con menos puntos: algo menos fino, pero sin tirones. Se mide el coste de verdad: con la batería baja el navegador da 30 por segundo aunque sobre máquina. */
export function tune(ms = cost(3)) { slow = 0; if (ms < 11 || fine <= 1) return; fine = ms > 24 || fine <= 1.5 ? 1 : 1.5; resize(); }
/** Lo que cuesta un cuadro entero (componer, subir e imprimir, esperando a que la tarjeta gráfica acabe), en milisegundos. Para `tools/tinta/fps.mjs`. */
export function cost(n = 1): number { const px = new Uint8Array(4), t = performance.now(); for (let i = 0; i < n; i++) { compose(); press.upload(plate); press.print(view.d, { boil, flood: 0, floodAt: [0, 0], mis: 1, tr: 1, trDir, dark }); press.gl.readPixels(0, 0, 1, 1, press.gl.RGBA, press.gl.UNSIGNED_BYTE, px); } return (performance.now() - t) / n; }
export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, FAST ? Math.min(ms, 30) : ms));
/** Anuncia el texto a lectores de pantalla. */
export const say = (t: string) => { live.textContent = t.replace(/[*`]/g, ""); };

/** Cambia de escena. La escena se construye ya con las tintas nuevas. */
export async function show(make: () => Scene, o: { kind?: Turn; theme?: ThemeName; dir?: [number, number]; ms?: number } = {}) {
  let kind = o.kind ?? "trama"; if (FAST || skip.on) kind = "corte"; if (settings.calm && kind === "hoja") kind = "trama";
  if (kind === "negro") { layer.classList.add("fuera"); darkTo = 1; darkMs = 260; await sleep(300); }
  let snap: HTMLCanvasElement | null = null; if (kind === "hoja") { const [cv, c] = canvas(plate.width, plate.height); c.drawImage(plate, 0, 0); snap = cv; }
  if (slow >= 3) tune();
  scene.leave?.(); layer.replaceChildren(); layer.classList.remove("fuera"); if (kind === "trama") press.keep();
  if (o.theme) { press.setTheme(o.theme); if (kind !== "trama") press.setTheme(o.theme); document.documentElement.dataset.acto = o.theme; sound.theme(o.theme); }
  scene = make(); scene.step?.(T); compose(); press.upload(plate); dirty = true;
  if (snap) sheet = { cv: snap, t: T };
  if (kind === "trama") { trDir = o.dir ?? [0.9, 0.3]; trMs = o.ms ?? 620; trT = T; tr = 0; sound.sfx("papel"); await sleep(trMs * 0.72); } else if (kind === "hoja") { sound.sfx("pagina"); await sleep(380); } else if (kind === "negro") { darkTo = 0; darkMs = 420; await sleep(300); }
}
/** La tinta inunda la página desde un punto y se retira cuando se indique. */
export function splash(x: number, y: number, ms = 900) { if (settings.calm) return; floodAt = [x, y]; floodT = T; floodOut = T + ms; }
export const jolt = (k = 1) => { if (!settings.calm) shake = k; };
export const setDark = (v: number, ms = 400) => { darkTo = v; darkMs = ms; };

// --- entrada ---
export const skip = { on: false };
let wake: (() => void) | null = null, blocked = 0;
/** Otros (pausa, libreta) bloquean el avance mientras están abiertos. */
export const block = (v: boolean) => { blocked += v ? 1 : -1; };
export const isBlocked = () => blocked > 0;
export function go() { if (blocked) return; const w = wake; if (w) { wake = null; w(); } }
/** Espera a que el jugador siga. En automático, sigue solo. */
export const turn = (auto = 700) => new Promise<void>((r) => { if (skip.on) return r(); wake = r; if (AUTO) setTimeout(() => { if (wake === r) { wake = null; r(); } }, FAST ? 12 : auto / PACE); });
/** Espera que se puede saltar con un clic. */
export const pause = (ms: number) => new Promise<void>((r) => { if (skip.on || FAST) return r(); let done = false; const f = () => { if (!done) { done = true; if (wake === f) wake = null; r(); } }; wake = f; setTimeout(f, ms); });
export const waiting = () => wake !== null;
export function skipScene() { skip.on = true; go(); }

export const mouse = { x: VW / 2, y: VH / 2 };
window.addEventListener("pointermove", (e) => { mouse.x = (e.clientX - view.x) / view.s; mouse.y = (e.clientY - view.y) / view.s; });
for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => sound.start(), { capture: true });
el("papel").addEventListener("click", go); layer.addEventListener("click", (e) => { if (e.target === layer) go(); });
window.addEventListener("keydown", (e) => { const a = document.activeElement as HTMLElement | null, busy = a && (a.closest(".cm-editor") || (a !== document.body && /^(BUTTON|INPUT|A|SELECT|TEXTAREA)$/.test(a.tagName))); if (busy && e.key !== "ArrowRight") return; if (a?.closest(".cm-editor")) return; if (over) return; if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { if (wake && !blocked) { e.preventDefault(); go(); } } });

/** Botón transparente sobre la página, en coordenadas de página. */
export function hot(x: number, y: number, w: number, h: number, label: string, f: () => void, cls = "punto", host: HTMLElement = layer): HTMLButtonElement {
  const b = document.createElement("button"); b.type = "button"; b.className = cls; b.setAttribute("aria-label", label); b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; b.addEventListener("click", (e) => { e.stopPropagation(); f(); }); host.append(b); return b;
}
/** Los botones y textos se van con la página: se apagan ya y se quitan al entrar la siguiente. */
export const clearLayer = () => { layer.classList.add("fuera"); };
export function boot() { resize(); requestAnimationFrame(frame); }
