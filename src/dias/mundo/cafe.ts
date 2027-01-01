// Las fotos de la cafetera: 96 x 72 puntos, pocos colores y una raya de ruido, como las cámaras de entonces.
import { Pluma, type P } from "../gente/pluma";

const PAL = ["#1b1036", "#3b2a6b", "#5b478f", "#8c77bd", "#b7a6dc", "#e6dcf5", "#fffdf0", "#6a3fb0", "#8d5fd6", "#ff6b57", "#e2332e", "#8c1f2c", "#4a2517", "#7a4526", "#ffc23c", "#17a99e", "#f3c7a0"].map((h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
export interface Toma { /** de 0 a 1 */ cafe: number; taza?: boolean; brazo?: boolean; nota?: boolean; hora: string; noche?: boolean }
/** Una foto de la cámara, en datos. */
export function toma(o: Toma, n = 0): string {
  const W = 192, H = 144, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d", { willReadFrequently: true })!, p = new Pluma(c); p.w = 3.2; p.tinta = "#1b1036";
  c.fillStyle = o.noche ? "#3b2a6b" : "#b7a6dc"; c.fillRect(0, 0, W, H); c.fillStyle = o.noche ? "#5b478f" : "#e6dcf5"; for (let i = 0; i < 6; i++) c.fillRect(i * 36 - 4, 0, 33, 92); c.fillStyle = o.noche ? "#1b1036" : "#5b478f"; c.fillRect(0, 108, W, 40); c.fillStyle = o.noche ? "#5b478f" : "#8c77bd"; c.fillRect(0, 106, W, 6);
  // la máquina: torre, techo, plato y jarra
  const m = "#17a99e"; p.forma([[34, 20, 1], [106, 20, 1], [106, 44, 1], [60, 44, 1], [60, 104, 1], [34, 104, 1]], m); p.forma([[30, 98, 1], [112, 98, 1], [112, 110, 1], [30, 110, 1]], m); p.forma([[74, 44, 1], [96, 44, 1], [91, 53, 1], [79, 53, 1]], "#1b1036"); p.ovalo(47, 32, 4, 4, "#ff6b57", 2);
  const J: P[] = [[69, 58, 1], [101, 58, 1], [109, 78], [105, 97, 1], [65, 97, 1], [61, 78]], alto = 95 - 33 * o.cafe;
  p.forma(J, "#e6dcf5", { dentro: (x) => { if (o.cafe <= 0) return; x.fillStyle = "#4a2517"; x.fillRect(55, alto, 60, 50); x.fillStyle = "#7a4526"; x.fillRect(55, alto, 60, 3); } }); p.linea([[106, 64], [119, 67], [118, 84], [107, 88]], 5, "#1b1036", 1); p.forma([[70, 53, 1], [100, 53, 1], [101, 59, 1], [69, 59, 1]], "#1b1036");
  if (o.taza) p.con(142, 92, 0, () => { p.linea([[13, -8], [24, -7], [23, 6], [12, 8]], 5, "#1b1036", 1); p.forma([[-15, -15, 1], [-4, -15, 1], [0, -9, 1], [5, -15, 1], [15, -15, 1], [13, 15, 1], [-13, 15, 1]], "#e2332e"); p.linea([[-9, -8], [-8, 9]], 4, "#ff6b57", 0.6); });
  if (o.brazo) { p.forma([[W + 10, 20, 1], [160, 30], [124, 50], [112, 62, 1], [121, 76, 1], [150, 66], [W + 10, 66, 1]], "#8d5fd6"); p.linea([[170, 38], [150, 52]], 3, "#6a3fb0", 0.3); p.forma([[112, 58, 1], [121, 52, 1], [131, 71, 1], [121, 78, 1]], "#ff6b57"); p.forma([[121, 78, 1], [113, 84], [103, 80], [101, 71], [106, 62], [113, 59, 1]], "#f3c7a0"); if (o.cafe > 0.3) p.linea([[122, 62], [131, 74], [138, 90]], 4, "#4a2517", 1); }
  if (o.nota) p.con(150, 88, 0.08, () => { p.forma([[-20, -18, 1], [20, -18, 1], [20, 18, 1], [-20, 18, 1]], "#ffc23c"); for (let i = 0; i < 3; i++) p.linea([[-13, -9 + i * 9], [12 - i * 5, -9 + i * 9]], 2.6, "#1b1036", 1); });
  // baja resolución y paleta corta
  const w = 96, h = 72, q = document.createElement("canvas"); q.width = w; q.height = h; const d = q.getContext("2d", { willReadFrequently: true })!; d.imageSmoothingEnabled = true; d.drawImage(cv, 0, 0, w, h); const I = d.getImageData(0, 0, w, h), D = I.data; let s = 91 + n * 37; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < D.length; i += 4) { const y = (i / 4 / w) | 0, r = (az() - 0.5) * 26 + (y === 30 + ((n * 17) % 30) ? 60 : 0); let mejor = 1e9, k = 0; PAL.forEach((c2, j) => { const e = (D[i] + r - c2[0]) ** 2 + (D[i + 1] + r - c2[1]) ** 2 + (D[i + 2] + r - c2[2]) ** 2; if (e < mejor) { mejor = e; k = j; } }); D[i] = PAL[k][0]; D[i + 1] = PAL[k][1]; D[i + 2] = PAL[k][2]; }
  d.putImageData(I, 0, 0); const f = document.createElement("canvas"); f.width = w * 4; f.height = h * 4; const g = f.getContext("2d")!; g.imageSmoothingEnabled = false; g.drawImage(q, 0, 0, w * 4, h * 4); g.fillStyle = "#1b1036"; g.fillRect(0, h * 4 - 26, 118, 26); g.fillStyle = "#fffdf0"; g.font = "bold 18px 'Courier New', monospace"; g.fillText(o.hora, 8, h * 4 - 8); return f.toDataURL("image/png");
}
