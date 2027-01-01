// Estampados de 1995: garabatos, triángulos y manchas de color plano, dibujados en lienzo.
import * as THREE from "three";

export type Ctx = CanvasRenderingContext2D;
export const COL = { tinta: "#2a1550", turquesa: "#17a99e", turquesa2: "#0e8a86", menta: "#8fe0cf", morado: "#6a3fb0", morado2: "#4c2a8a", lila: "#b9a0ef", coral: "#ff6b57", coral2: "#e2483f", mostaza: "#ffc23c", crema: "#fff1d6", beis: "#f1e4c6", beis2: "#dccba6", durazno: "#ffc79c", rosa: "#ff9fb4", azul: "#3f7fe0", cielo: "#8fdcf2", verde: "#5cb85a", verde2: "#2f8a55", madera: "#f2a65e", madera2: "#d9823f" } as const;
let s = 77; const R = (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + ((s - 1) / 2147483646) * (b - a); };
export const semilla = (n: number) => { s = n; };

export function lienzo(w: number, h: number, fn: (c: Ctx) => void, rep?: [number, number]): THREE.CanvasTexture {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; fn(cv.getContext("2d")!); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t;
}
/** Garabato de pincel: una onda corta con las puntas redondas. */
export function garabato(c: Ctx, x: number, y: number, l: number, a: number, g: number, n = 3) {
  c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = g; c.lineCap = c.lineJoin = "round"; c.beginPath(); for (let i = 0; i <= n * 8; i++) { const t = i / (n * 8); c.lineTo((t - 0.5) * l, Math.sin(t * n * Math.PI * 2) * l * 0.13); } c.stroke(); c.restore();
}
const triangulo = (c: Ctx, x: number, y: number, r: number, a: number) => { c.beginPath(); for (let i = 0; i < 3; i++) { const q = a + (i / 3) * Math.PI * 2; c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } c.closePath(); };
/** Repite lo dibujado en los bordes para que el estampado case al ponerlo seguido. */
function enlosa(c: Ctx, n: number, fn: (x: number, y: number) => void, puntos: [number, number][]) { for (const [x, y] of puntos) for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) if (x + dx > -90 && x + dx < n + 90 && y + dy > -90 && y + dy < n + 90) fn(x + dx, y + dy); }
const rejilla = (n: number, k: number, j = 0.3): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i < k; i++) for (let q = 0; q < k; q++) o.push([((i + 0.5 + (q % 2) * 0.5 + R(-j, j)) / k) * n, ((q + 0.5 + R(-j, j)) / k) * n]); return o; };

/** Tela del cubículo: turquesa con garabatos tono sobre tono. */
export const tela = () => { semilla(31); return lienzo(512, 512, (c) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, 512, 512); const P = rejilla(512, 5), A = P.map(() => [R(0, 6), R(), R(52, 84)]); let i = 0; c.strokeStyle = "#c3dfe6"; for (const p of P) { const a = A[i++]; enlosa(c, 512, (x, y) => garabato(c, x, y, a[2], a[0], 9), [p]); } }, [1, 1]); };
/** Moqueta: morada con confeti de triángulos, rayas y garabatos. */
export const moqueta = () => { semilla(12); return lienzo(1024, 1024, (c) => {
  c.fillStyle = "#4b3a86"; c.fillRect(0, 0, 1024, 1024); const P = rejilla(1024, 9, 0.34); const cols = ["#ff8d6e", "#22b3a7", "#ffc94f", "#7d68c4", "#f48fb6"];
  P.forEach((p, i) => { const k = i % 4, col = cols[(i * 7 + Math.floor(i / 9)) % 5], a = R(0, 6), z = R(0.8, 1.2); enlosa(c, 1024, (x, y) => { c.fillStyle = c.strokeStyle = col; if (k === 0) garabato(c, x, y, 74 * z, a, 10, 2); else if (k === 1) { triangulo(c, x, y, 21 * z, a); c.fill(); } else if (k === 2) { c.lineWidth = 9; c.lineCap = "round"; for (let j = -1; j < 2; j++) { c.beginPath(); c.moveTo(x + Math.cos(a) * 20 - Math.sin(a) * j * 16, y + Math.sin(a) * 20 + Math.cos(a) * j * 16); c.lineTo(x - Math.cos(a) * 20 - Math.sin(a) * j * 16, y - Math.sin(a) * 20 + Math.cos(a) * j * 16); c.stroke(); } } else { c.lineWidth = 8; c.beginPath(); c.arc(x, y, 14 * z, 0, 7); c.stroke(); } }, [p]); });
}, [1, 1]); };
/** El vaso de papel que todo el mundo tuvo: brochazo turquesa y garabato morado. */
export const vaso = () => lienzo(512, 256, (c) => { c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 512, 256); for (const x of [0, 256]) { c.strokeStyle = "#1db5ab"; garabato(c, x + 128, 132, 250, -0.08, 54, 1); c.strokeStyle = "#6a3fb0"; garabato(c, x + 128, 122, 200, -0.12, 11, 3); } });
export const alfombrilla = () => lienzo(512, 420, (c) => {
  c.fillStyle = "#ff7d68"; c.fillRect(0, 0, 512, 420); c.fillStyle = "#ffc94f"; c.beginPath(); c.arc(120, 300, 150, 0, 7); c.fill(); c.fillStyle = "#17a99e"; triangulo(c, 370, 130, 150, 0.4); c.fill(); c.strokeStyle = "#4c2a8a"; garabato(c, 250, 210, 330, -0.5, 20, 3); c.fillStyle = "#fff1d6"; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(300 + (i % 7) * 30, 270 + Math.floor(i / 7) * 30, 6, 0, 7); c.fill(); }
});
export const corcho = () => { semilla(5); return lienzo(512, 512, (c) => { c.fillStyle = "#e7b06f"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 420; i++) { c.fillStyle = ["#cf9452", "#f3c58b", "#c4853f"][i % 3]; c.beginPath(); c.ellipse(R(0, 512), R(0, 512), R(2, 7), R(2, 5), R(0, 3), 0, 7); c.fill(); } }); };

/** Lo que se ve por el ventanal: cielo a franjas, sol, colinas y palmeras, según la hora. */
export type Cielo = "manana" | "tarde" | "ocaso" | "noche" | "tormenta" | "alba";
const CIELOS: Record<Cielo, { f: string[]; sol?: [number, number, number, string]; colina: [string, string]; palma: string; luces?: string }> = {
  manana: { f: ["#58bfe8", "#7bd0ee", "#a4e0f2", "#cdeff4", "#f3f8e4"], sol: [0.24, 0.3, 46, "#fff6cf"], colina: ["#7fc78a", "#4fa873"], palma: "#1f6e5a" },
  tarde: { f: ["#3fa9de", "#74c6e4", "#b5e0dc", "#ffe6b0", "#ffcf8a"], sol: [0.66, 0.42, 58, "#fff0b0"], colina: ["#9cc06a", "#5f9f62"], palma: "#1d6455" },
  ocaso: { f: ["#5a3aa6", "#8f49b4", "#d9579b", "#ff7a6b", "#ffb45e"], sol: [0.5, 0.66, 92, "#ffe17a"], colina: ["#5b2f84", "#3c2068"], palma: "#26124c" },
  noche: { f: ["#120f3c", "#1a164c", "#241d5e", "#30266f", "#40307f"], sol: [0.72, 0.22, 34, "#fdf3cf"], colina: ["#1b1446", "#120d33"], palma: "#0b0726", luces: "#ffd36a" },
  tormenta: { f: ["#15132f", "#1e1b40", "#29254e", "#35305d", "#403a68"], colina: ["#15102f", "#0e0a22"], palma: "#08061a" },
  alba: { f: ["#4761b8", "#7f80cf", "#c59bd6", "#ffb9b0", "#ffe0a8"], sol: [0.3, 0.7, 50, "#fff3c0"], colina: ["#4d5aa0", "#35407f"], palma: "#1b2354" },
};
export function paisaje(t: THREE.CanvasTexture, q: Cielo) {
  const c = (t.image as HTMLCanvasElement).getContext("2d")!, W = c.canvas.width, H = c.canvas.height, k = CIELOS[q]; semilla(19);
  k.f.forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); c.lineTo(0, (i / 5) * H * 0.9); for (let x = 0; x <= W; x += 16) c.lineTo(x, (i / 5) * H * 0.9 + (i ? Math.sin(x * 0.011 + i * 2) * 9 : 0)); c.lineTo(W, H); c.fill(); });
  if (k.sol) { const [x, y, r, col] = k.sol; c.fillStyle = col; c.beginPath(); c.arc(x * W, y * H, r, 0, 7); c.fill(); if (q === "ocaso") { c.fillStyle = k.f[3]; for (let i = 0; i < 5; i++) c.fillRect(x * W - r - 4, y * H + r * (0.05 + i * 0.2), r * 2 + 8, 4 + i * 2.4); } }
  if (q === "noche") { c.fillStyle = "#fff"; for (let i = 0; i < 40; i++) c.fillRect(R(0, W), R(0, H * 0.6), 4, 4); }
  if (q === "manana" || q === "tarde") for (const [x, y, e] of [[0.55, 0.2, 1], [0.86, 0.34, 0.7], [0.1, 0.5, 0.6]]) { c.fillStyle = "#ffffff"; c.beginPath(); for (const [dx, dy, r] of [[-50, 8, 26], [-16, -8, 36], [26, -2, 30], [56, 10, 22]]) { c.moveTo(x * W + dx * e + r * e, y * H + dy * e); c.arc(x * W + dx * e, y * H + dy * e, r * e, 0, 7); } c.rect(x * W - 56 * e, y * H + 6 * e, 118 * e, 26 * e); c.fill(); }
  for (const [i, col] of k.colina.entries()) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 12) c.lineTo(x, H * (0.72 + i * 0.1) - Math.sin(x * 0.006 + i * 2.2) * 26 - Math.sin(x * 0.017 + i) * 9); c.lineTo(W, H); c.fill(); }
  if (k.luces) { c.fillStyle = k.luces; for (let i = 0; i < 46; i++) c.fillRect(R(0, W), R(H * 0.8, H), 6, 5); }
  for (const [x, h, e, l] of [[0.16, 0.62, 1.05, 0.05], [0.4, 0.42, 0.7, -0.03], [0.82, 0.7, 1.15, -0.06]]) {
    const bx = x * W, tx = bx + l * W, ty = H - h * H; c.strokeStyle = c.fillStyle = k.palma; c.lineCap = "round"; c.lineWidth = 17 * e; c.beginPath(); c.moveTo(bx, H + 9); c.quadraticCurveTo(bx + l * W * 0.1, H - h * H * 0.5, tx, ty); c.stroke();
    for (const a of [-2.95, -2.45, -1.9, -1.25, -0.7, -0.2, 0.25, 2.9]) { const L = 104 * e, ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.5 + 44 * e; c.beginPath(); c.moveTo(tx, ty - 7); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.9 - 26 * e, ex, ey); c.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.5 + 6 * e, tx, ty + 9); c.fill(); }
  }
  t.needsUpdate = true;
}

/** Rótulo de la empresa: planeta con anillo y NÉBULA en letras gordas. */
export function nebula(): THREE.CanvasTexture {
  const t = lienzo(1024, 420, () => {}), c = (t.image as HTMLCanvasElement).getContext("2d")!;
  const pinta = () => {
    c.clearRect(0, 0, 1024, 420); c.lineJoin = "round"; c.font = "190px 'Chango'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 26; c.strokeStyle = COL.tinta; c.strokeText("Nébula", 540, 250); c.fillStyle = COL.turquesa; c.fillText("Nébula", 548, 262); c.fillStyle = COL.crema; c.fillText("Nébula", 540, 250);
    c.save(); c.translate(150, 120); c.rotate(-0.35); c.fillStyle = COL.coral; c.strokeStyle = COL.tinta; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fill(); c.stroke(); c.fillStyle = COL.mostaza; c.beginPath(); c.arc(-20, -22, 20, 0, 7); c.fill(); c.lineWidth = 34; c.beginPath(); c.ellipse(0, 6, 128, 34, 0, -0.25, Math.PI + 0.25); c.stroke(); c.lineWidth = 15; c.strokeStyle = COL.mostaza; c.stroke(); c.restore(); t.needsUpdate = true;
  };
  pinta(); void document.fonts.load("190px 'Chango'").then(pinta); return t;
}
