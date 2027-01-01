// La piel de las ventanas: marcos y degradados pintados en cuadros grandes, con el mismo tramado de la imagen.
const B = [-4, 0, -3, 1, 2, -2, 3, -1, -3, 1, -4, 0, 3, -1, 2, -2];
type C = [number, number, number];
const n = (h: string): C => { const v = parseInt(h.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
const lz = (w: number, h: number) => { const e = document.createElement("canvas"); e.width = w; e.height = h; return e; };
const url = (e: HTMLCanvasElement) => `url(${e.toDataURL()})`;
/** Degradado de arriba abajo, color de 15 bits. */
function degrada(alto: number, paradas: [number, string][]) {
  const e = lz(4, alto), c = e.getContext("2d")!, d = c.createImageData(4, alto), P = paradas.map(([t, k]) => [t, n(k)] as const);
  for (let y = 0; y < alto; y++) for (let x = 0; x < 4; x++) { const t = y / (alto - 1); let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const q = Math.max(0, Math.min(1, (t - P[i][0]) / (P[i + 1][0] - P[i][0]))), o = (y * 4 + x) * 4; for (let k = 0; k < 3; k++) d.data[o + k] = Math.max(0, Math.min(255, Math.floor((P[i][1][k] + (P[i + 1][1][k] - P[i][1][k]) * q + B[(x & 3) + (y & 3) * 4] * 1.1 + 2) / 8) * 8.226)); d.data[o + 3] = 255; }
  c.putImageData(d, 0, 0); return url(e);
}
/** Marco de nueve partes con esquinas en escalera. */
function marco(fuera: string, luz: string, sombra: string, dentro: string) {
  const e = lz(12, 12), c = e.getContext("2d")!, r = (x: number, y: number, w: number, h: number, k: string) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
  r(1, 0, 10, 12, fuera); r(0, 1, 12, 10, fuera); r(1, 1, 10, 10, luz); r(1, 10, 10, 1, sombra); r(10, 1, 1, 10, sombra); r(2, 2, 8, 8, dentro); c.clearRect(3, 3, 6, 6); return url(e);
}
function dibujo(f: string[], k: Record<string, string>) { const e = lz(f[0].length, f.length), c = e.getContext("2d")!; f.forEach((l, y) => [...l].forEach((q, x) => { if (k[q]) { c.fillStyle = k[q]; c.fillRect(x, y, 1, 1); } })); return e; }
export const escala = (e: HTMLCanvasElement, s: number) => { const o = lz(e.width * s, e.height * s), c = o.getContext("2d")!; c.imageSmoothingEnabled = false; c.drawImage(e, 0, 0, o.width, o.height); return o; };

const FLECHA = ["1...........", "11..........", "121.........", "1221........", "12221.......", "122221......", "1222221.....", "12222221....", "122222221...", "1222222221..", "12222211111.", "122122 1....".replace(" ", "1"), "121.1221....", "11..1221....", ".....1221...", ".....1221...", "......11...."];
const MANO = ["....11......", "...1221.....", "...1221.....", "...1221.....", "...1221111..", "...12212211.", ".1112212212 1".replace(" ", ""), "122122222221", "122222222221", ".12222222221", ".1222222222 1".replace(" ", ""), "..122222221.", "..122222221.", "...1222221..", "...1111111.."];
export function viste() {
  const R = document.documentElement.style, pon = (k: string, v: string) => R.setProperty(k, v);
  const az: [number, string][] = [[0, "#3a6fd0"], [0.16, "#2a4bb0"], [0.55, "#1a2a80"], [1, "#0c1148"]];
  pon("--az-s", degrada(20, az)); pon("--az-m", degrada(56, az)); pon("--az-l", degrada(210, az));
  pon("--ve-m", degrada(64, [[0, "#0c3a2c"], [0.4, "#07241c"], [1, "#03120e"]])); pon("--gr-m", degrada(20, [[0, "#d8dccf"], [0.5, "#b3b8ac"], [1, "#8b9188"]])); pon("--am-m", degrada(18, [[0, "#ffe27a"], [0.5, "#f3b43a"], [1, "#c97a1c"]])); pon("--ro-m", degrada(18, [[0, "#ff8a6a"], [0.5, "#d9402f"], [1, "#8f1c1c"]]));
  pon("--marco", marco("#03051c", "#dfe8ff", "#7f93d8", "#26388f")); pon("--marco-v", marco("#010a07", "#58e0a0", "#1f7a55", "#0b3b2b")); pon("--marco-g", marco("#1a1d1a", "#f5f7ee", "#6c726a", "#aab0a4")); pon("--marco-a", marco("#3a1d05", "#fff2b8", "#a8641a", "#f3b43a"));
  const punta = dibujo(["1111111", "1222221", ".12221.", "..121..", "...1..."], { "1": "#0a1030", "2": "#eaf2ff" }), punta2 = dibujo(["1111111", "1222221", ".12221.", "..121..", "...1..."], { "1": "#3a1d05", "2": "#ffd24a" }), cur = dibujo(["11.....", "1211...", "122211.", "1222221", "122211.", "1211...", "11....."], { "1": "#3a1d05", "2": "#ffd24a" });
  pon("--punta", url(punta)); pon("--punta2", url(punta2)); pon("--cursor", url(cur));
  const K = { "1": "#060a24", "2": "#ffffff" }, K2 = { "1": "#3a1d05", "2": "#ffd24a" }; pon("--flecha", `${url(escala(dibujo(FLECHA, K), 2))} 1 1, auto`); pon("--mano", `${url(escala(dibujo(MANO, K2), 2))} 9 1, pointer`);
}
