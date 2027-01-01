// Texturas de 128 por 128 pintadas a mano con código. Todas viven en una sola pila para que cada cuarto se dibuje de una vez.
import * as THREE from "three";
import { azar, entre, hex } from "./base";

export const LADO = 128;
type C2 = CanvasRenderingContext2D;
export interface Pincel { c: C2; z: () => number; f(k: string): void; r(x: number, y: number, w: number, h: number, k: string): void; l(a: number, b: number, c: number, d: number, k: string, w?: number): void; o(x: number, y: number, r: number, k: string, ry?: number): void; t(s: string, x: number, y: number, k: string, px: number, letra?: string, al?: CanvasTextAlign): void; grano(a: number): void; manchas(n: number, k: string, a: number, r0: number, r1: number): void; bisel(x: number, y: number, w: number, h: number, a: string, b: string): void }

const lienzo = () => { const e = document.createElement("canvas"); e.width = e.height = LADO; return e; };
export function pincel(e: HTMLCanvasElement, semilla = 7): Pincel {
  const c = e.getContext("2d", { willReadFrequently: true })!, z = azar(semilla), W = e.width, H = e.height;
  const p: Pincel = {
    c, z, f: (k) => { c.fillStyle = k; c.fillRect(0, 0, W, H); }, r: (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); },
    l: (a, b, x, y, k, w = 1) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); },
    o: (x, y, r, k, ry = r) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); },
    t: (s, x, y, k, px, letra = "Play", al = "center") => { c.fillStyle = k; c.font = `700 ${px}px ${letra}, Arial`; c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y); },
    grano: (a) => { const d = c.getImageData(0, 0, W, H); for (let i = 0; i < d.data.length; i += 4) { const g = (z() - 0.5) * 2 * a; d.data[i] += g; d.data[i + 1] += g; d.data[i + 2] += g; } c.putImageData(d, 0, 0); },
    manchas: (n, k, a, r0, r1) => { const [R, G, B] = hex(k).map((v) => Math.round(v * 255)); for (let i = 0; i < n; i++) { const x = z() * W, y = z() * H, r = r0 + z() * (r1 - r0); for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) { if (x + dx + r < 0 || x + dx - r > W || y + dy + r < 0 || y + dy - r > H) continue; const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, `rgba(${R},${G},${B},${a})`); g.addColorStop(1, `rgba(${R},${G},${B},0)`); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } } },
    bisel: (x, y, w, h, a, b) => { p.r(x, y, w, 1, a); p.r(x, y, 1, h, a); p.r(x, y + h - 1, w, 1, b); p.r(x + w - 1, y, 1, h, b); },
  };
  return p;
}

const PINTA: Record<string, (p: Pincel) => void> = {
  liso: (p) => { p.f("#ffffff"); p.grano(5); },
  // pisos
  baldosa: (p) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const g = 176 + Math.floor(p.z() * 18) - ((i + j) % 2) * 10; p.r(i * 32, j * 32, 32, 32, `rgb(${g - 6},${g + 2},${g - 4})`); } p.manchas(40, "#e8eee6", 0.16, 2, 7); p.manchas(26, "#5f6d66", 0.2, 2, 9); p.grano(7); for (let i = 0; i < 4; i++) { p.r(i * 32, 0, 1, 128, "#6c7872"); p.r(0, i * 32, 128, 1, "#6c7872"); p.r(i * 32 + 1, 0, 1, 128, "#cfd8d0"); p.r(0, i * 32 + 1, 128, 1, "#cfd8d0"); } },
  marmol: (p) => { p.f("#cfc8b8"); p.manchas(26, "#a89c86", 0.3, 8, 30); p.manchas(20, "#f2ecdd", 0.4, 6, 22); for (let i = 0; i < 9; i++) { let x = p.z() * 128, y = p.z() * 128; for (let s = 0; s < 12; s++) { const a = x + (p.z() - 0.3) * 16, b = y + (p.z() - 0.4) * 14; p.l(x, y, a, b, "rgba(120,104,84,.34)", 0.8); x = a; y = b; } } p.grano(4); const c = p.c; c.fillStyle = "#4d3a34"; for (const [x, y] of [[0, 0], [64, 0], [0, 64], [64, 64], [128, 0], [0, 128], [128, 128], [64, 128], [128, 64]]) { c.beginPath(); c.moveTo(x - 9, y); c.lineTo(x, y - 9); c.lineTo(x + 9, y); c.lineTo(x, y + 9); c.fill(); } p.r(0, 0, 128, 1, "#8f8472"); p.r(0, 64, 128, 1, "#8f8472"); p.r(0, 0, 1, 128, "#8f8472"); p.r(64, 0, 1, 128, "#8f8472"); },
  tapete: (p) => { p.f("#9a9a9a"); p.grano(26); for (let y = 0; y < 128; y += 2) p.r(0, y, 128, 1, "rgba(0,0,0,.07)"); },
  asfalto: (p) => { p.f("#6c7072"); p.grano(22); p.manchas(18, "#2d3236", 0.4, 6, 24); p.manchas(12, "#9aa0a0", 0.2, 3, 12); },
  // muros
  pared: (p) => { p.f("#e4e4de"); p.manchas(30, "#b9bab2", 0.22, 10, 34); p.manchas(18, "#ffffff", 0.25, 6, 22); p.grano(5); for (let i = 0; i < 12; i++) { const x = p.z() * 128, y = p.z() * 128; p.l(x, y, x + (p.z() - 0.5) * 8, y + p.z() * 16, "rgba(90,90,84,.2)", 0.7); } },
  bloque: (p) => { p.f("#8d908c"); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const x = i * 32 + (j % 2) * 16, g = 205 + Math.floor(p.z() * 30); p.r(x + 1, j * 16 + 1, 31, 15, `rgb(${g},${g + 1},${g - 5})`); p.r(x + 1, j * 16 + 1, 31, 1, "#f6f6ee"); p.r(x + 1, j * 16 + 15, 31, 1, "#a9aba4"); } p.manchas(24, "#84867e", 0.24, 5, 20); p.grano(8); },
  ladrillo: (p) => { p.f("#5c4a44"); for (let j = 0; j < 16; j++) for (let i = -1; i < 6; i++) { const x = i * 24 + (j % 2) * 12, g = p.z(); p.r(x + 1, j * 8 + 1, 22, 6, `rgb(${150 + g * 46},${74 + g * 26},${58 + g * 18})`); } p.manchas(20, "#3a2420", 0.25, 6, 20); p.grano(9); },
  techo: (p) => { p.f("#dfe3dc"); p.grano(6); const d = p.z; for (let i = 0; i < 420; i++) p.r(Math.floor(d() * 128), Math.floor(d() * 128), 1, 1, d() < 0.5 ? "#a9aea6" : "#c2c7bf"); p.r(0, 0, 128, 2, "#8c928c"); p.r(0, 0, 2, 128, "#8c928c"); p.r(0, 64, 128, 2, "#8c928c"); p.r(64, 0, 2, 128, "#8c928c"); p.r(0, 2, 128, 1, "#f6faf4"); p.r(0, 66, 128, 1, "#f6faf4"); },
  // materiales
  metal: (p) => { p.f("#dadedd"); p.manchas(20, "#9ea4a4", 0.22, 8, 30); for (let i = 0; i < 46; i++) { const x = p.z() * 128, y = p.z() * 128; p.l(x, y, x + (p.z() - 0.5) * 22, y + (p.z() - 0.5) * 3, p.z() < 0.5 ? "rgba(255,255,255,.35)" : "rgba(70,76,78,.25)", 0.7); } p.grano(4); },
  cepillado: (p) => { p.f("#c9cccb"); for (let y = 0; y < 128; y++) { const g = 170 + p.z() * 70; p.r(0, y, 128, 1, `rgba(${g},${g + 2},${g + 2},.55)`); } p.grano(4); },
  rejilla: (p) => { p.f("#7b8280"); for (let y = 0; y < 128; y += 8) { p.r(0, y, 128, 3, "#23292a"); p.r(0, y + 3, 128, 1, "#565e5d"); p.r(0, y + 7, 128, 1, "#a4acaa"); } p.r(0, 0, 4, 128, "#8b9391"); p.r(124, 0, 4, 128, "#676f6d"); },
  madera: (p) => { p.f("#9a6a42"); for (let i = 0; i < 90; i++) { const x = p.z() * 128, g = p.z(); p.c.strokeStyle = g < 0.5 ? "rgba(70,40,22,.28)" : "rgba(206,152,98,.25)"; p.c.lineWidth = 1; p.c.beginPath(); p.c.moveTo(x, 0); p.c.bezierCurveTo(x + (p.z() - 0.5) * 14, 40, x + (p.z() - 0.5) * 14, 88, x, 128); p.c.stroke(); } p.grano(6); p.r(0, 0, 1, 128, "#4c2d1a"); },
  carton: (p) => { p.f("#b98e5e"); p.manchas(12, "#8e683f", 0.25, 8, 26); for (let y = 0; y < 128; y += 3) p.r(0, y, 128, 1, "rgba(90,58,30,.10)"); p.r(0, 56, 128, 15, "#d2b384"); p.r(0, 56, 128, 1, "#a27a4c"); p.r(0, 70, 128, 1, "#a27a4c"); p.grano(6); },
  // aparatos: se ponen completos en una cara
  rack: (p) => { p.f("#39474c"); p.bisel(0, 0, 128, 128, "#65757a", "#1b2427"); p.r(6, 6, 116, 20, "#1a2326"); for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) p.r(11 + i * 7, 10 + j * 7, 3, 3, ["#ff6a3c", "#3d4b4f", "#ffd75e", "#3d4b4f", "#63ffb0", "#3d4b4f"][Math.floor(p.z() * 6)]); for (let j = 0; j < 4; j++) { p.r(6, 32 + j * 23, 116, 20, "#2b373b"); p.bisel(6, 32 + j * 23, 116, 20, "#55666b", "#161d20"); for (let i = 0; i < 12; i++) p.r(12 + i * 8, 37 + j * 23, 4, 10, i % 3 ? "#4d5d62" : "#8a9a9d"); p.r(112, 38 + j * 23, 5, 5, p.z() < 0.5 ? "#63ffb0" : "#ff6a3c"); } p.grano(4); },
  cinta: (p) => { p.f("#c7cdc6"); p.bisel(0, 0, 128, 128, "#f0f5ee", "#7c847e"); p.r(8, 8, 112, 84, "#20282c"); for (const x of [38, 90]) { p.o(x, 40, 24, "#9c5a2e"); p.o(x, 40, 23, "#6b3a20"); p.o(x, 40, 13, "#dfe5de"); p.o(x, 40, 4, "#20282c"); for (let a = 0; a < 3; a++) p.o(x + Math.cos(a * 2.09) * 8, 40 + Math.sin(a * 2.09) * 8, 3, "#20282c"); } p.r(50, 70, 28, 12, "#556066"); p.l(38, 64, 52, 76, "#6b3a20", 2); p.l(90, 64, 76, 76, "#6b3a20", 2); p.r(8, 98, 112, 22, "#98a29c"); for (let i = 0; i < 5; i++) p.r(14 + i * 14, 104, 9, 9, ["#e8542e", "#f4c542", "#38505a", "#38505a", "#4cc08a"][i]); p.grano(4); },
  papel: (p) => { for (let y = 0; y < 128; y += 16) { p.r(0, y, 128, 8, "#f4f6ec"); p.r(0, y + 8, 128, 8, "#c7e6cf"); } for (let y = 2; y < 128; y += 4) { let x = 12; while (x < 112) { const w = 2 + p.z() * 12; if (p.z() < 0.8) p.r(x, y, w, 1, "#4b5a58"); x += w + 3; } } for (let y = 3; y < 128; y += 8) { p.r(3, y, 3, 3, "#33403f"); p.r(122, y, 3, 3, "#33403f"); } },
  teclas: (p) => { p.f("#b9b6a4"); for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { const y = 6 + j * 24, x = 4 + i * 8; if (j === 4 && i > 3 && i < 10) continue; p.r(x, y, 7, 20, i > 12 || j === 0 ? "#8f9a94" : "#e6e3d2"); p.r(x, y + 17, 7, 3, "#85826f"); } p.r(36, 102, 47, 20, "#e6e3d2"); p.r(36, 119, 47, 3, "#85826f"); },
  consola: (p) => { p.f("#06231c"); for (let y = 8; y < 120; y += 8) { let x = 8; const n = 20 + p.z() * 90; while (x < n) { const w = 4 + p.z() * 16; p.r(x, y, w, 3, p.z() < 0.12 ? "#ffcf5a" : "#4dffa6"); x += w + 4; } } p.r(8, 118, 6, 6, "#9dffcf"); for (let y = 0; y < 128; y += 2) p.r(0, y, 128, 1, "rgba(0,0,0,.28)"); },
  apagada: (p) => { p.f("#1b2a2c"); const g = p.c.createLinearGradient(0, 0, 128, 128); g.addColorStop(0, "#4d6669"); g.addColorStop(0.35, "#22353a"); g.addColorStop(1, "#131d1f"); p.c.fillStyle = g; p.c.fillRect(0, 0, 128, 128); p.c.fillStyle = "rgba(200,230,230,.22)"; p.c.beginPath(); p.c.moveTo(12, 12); p.c.lineTo(54, 12); p.c.lineTo(20, 74); p.c.lineTo(12, 74); p.c.fill(); },
  puerta: (p) => { p.f("#5d7f83"); p.bisel(0, 0, 128, 128, "#8db0b2", "#2f4548"); p.bisel(10, 8, 108, 50, "#3b5558", "#86a9ab"); p.bisel(10, 68, 108, 50, "#3b5558", "#86a9ab"); p.manchas(16, "#31484b", 0.28, 6, 22); p.manchas(5, "#8a5a38", 0.3, 3, 9); p.grano(6); },
  cajon: (p) => { for (let j = 0; j < 4; j++) { p.r(0, j * 32, 128, 32, "#8f9c8e"); p.bisel(2, j * 32 + 1, 124, 30, "#c0ccbe", "#566155"); p.r(40, j * 32 + 6, 48, 9, "#e9e6d2"); p.r(46, j * 32 + 9, 30, 1, "#5a5f55"); p.r(46, j * 32 + 12, 22, 1, "#5a5f55"); p.r(48, j * 32 + 20, 32, 5, "#394139"); p.r(48, j * 32 + 20, 32, 1, "#d8e0d4"); } p.grano(5); },
  afiche: (p) => { p.f("#1f6f6a"); p.r(6, 6, 116, 116, "#f2e7c8"); p.r(6, 6, 116, 60, "#3aa6a0"); p.o(64, 46, 24, "#ffcf4a"); p.r(6, 58, 116, 10, "#2f7d3c"); p.c.fillStyle = "#3f9a4c"; p.c.beginPath(); p.c.moveTo(6, 62); p.c.lineTo(40, 30); p.c.lineTo(72, 62); p.c.fill(); p.c.fillStyle = "#2c7a42"; p.c.beginPath(); p.c.moveTo(50, 62); p.c.lineTo(92, 24); p.c.lineTo(122, 62); p.c.fill(); p.t("AHORRE", 64, 84, "#a3281f", 19); p.t("desde hoy", 64, 104, "#3a3a34", 14); },
  calendario: (p) => { p.f("#f4f1e4"); p.r(0, 0, 128, 34, "#b3261e"); p.t("DICIEMBRE", 64, 13, "#fff", 15); p.t("1999", 64, 27, "#ffd9a0", 11); for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) { const n = j * 7 + i - 1; if (n < 1 || n > 31) continue; p.t(String(n), 11 + i * 17.5, 44 + j * 18, i === 6 ? "#b3261e" : "#2b2b2b", 11); } p.c.strokeStyle = "#1a57c4"; p.c.lineWidth = 2; p.c.beginPath(); p.c.ellipse(81, 116, 10, 9, 0, 0, 7); p.c.stroke(); },
  nebula: (p) => { p.f("#b98e5e"); p.grano(6); p.r(0, 52, 128, 12, "#d2b384"); p.t("NÉBULA", 64, 28, "#3c2c78", 24); p.t("Sunnyvale, California", 64, 42, "#3c2c78", 9); p.c.strokeStyle = "#a3281f"; p.c.lineWidth = 2; p.c.strokeRect(20, 76, 88, 34); p.t("LIQUIDACIÓN", 64, 87, "#a3281f", 13); p.t("LOTE 41 DE 60", 64, 101, "#a3281f", 10); },
  cajaBanco: (p) => { p.f("#c6a878"); p.grano(7); p.r(0, 0, 128, 20, "#a98a5c"); p.r(0, 20, 128, 1, "#7d6340"); p.r(30, 40, 68, 42, "#f0ead2"); p.r(30, 40, 68, 9, "#1f6f6a"); for (let i = 0; i < 4; i++) p.r(36, 55 + i * 6, 30 + p.z() * 26, 2, "#6a6a60"); p.o(64, 104, 9, "#4a3520", 5); },
};

const nombres = Object.keys(PINTA), extra: [string, (p: Pincel) => void][] = [];
/** Los cuartos registran aquí sus texturas propias antes de que se arme la pila. */
export const textura = (n: string, f: (p: Pincel) => void) => { if (!capas.has(n)) { extra.push([n, f]); capas.set(n, nombres.length + extra.length - 1); } return n; };
const capas = new Map(nombres.map((n, i) => [n, i]));
export const capa = (n: string) => { const c = capas.get(n); if (c === undefined) throw new Error(`no existe la textura ${n}`); return c; };

export const pila = { value: null as THREE.DataArrayTexture | null };
export function armaPila() {
  const todas: [string, (p: Pincel) => void][] = [...nombres.map((n) => [n, PINTA[n]] as [string, (p: Pincel) => void]), ...extra], N = todas.length, d = new Uint8Array(LADO * LADO * 4 * N);
  todas.forEach(([n, f], i) => {
    const e = lienzo(), p = pincel(e, 11 + i * 37); f(p); void n;
    const im = p.c.getImageData(0, 0, LADO, LADO).data, o = i * LADO * LADO * 4;
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) { const a = (y * LADO + x) * 4, b = o + ((LADO - 1 - y) * LADO + x) * 4; for (let k = 0; k < 3; k++) d[b + k] = entre(Math.round(im[a + k] / 8.23) * 8.23, 0, 255); d[b + 3] = im[a + 3] > 127 ? 255 : 0; }
  });
  const t = new THREE.DataArrayTexture(d, LADO, LADO, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; pila.value?.dispose(); pila.value = t; return t;
}
/** Una textura suelta, para pantallas y letreros que cambian. */
export function suelta(w: number, h: number, semilla = 5) {
  const e = document.createElement("canvas"); e.width = w; e.height = h; const t = new THREE.CanvasTexture(e); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true;
  return { e, t, p: pincel(e, semilla), sube: () => { t.needsUpdate = true; } };
}
