// El garaje de Gus: cemento, bloques, el equipo de radio encendido y herramientas por todas partes.
import * as THREE from "three";
import { loft, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import { HOLES, LAND } from "../game/finales";
import { casa, type Place } from "./casa-base";

const losas = () => T.canvasTex(2048, 1536, (c) => {
  c.fillStyle = "#8f8d86"; c.fillRect(0, 0, 2048, 1536);
  for (let i = 0; i < 9000; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(50,48,44,.13)" : "rgba(230,226,214,.12)"; const r = rnd(1, 4); c.fillRect(rnd(0, 2048), rnd(0, 1536), r, r); }
  for (let i = 0; i < 26; i++) { const x = rnd(0, 2048), y = rnd(0, 1536), r = rnd(80, 260), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 2 ? "rgba(60,56,48,.16)" : "rgba(226,220,202,.14)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  c.fillStyle = "rgba(38,35,31,.75)"; for (const x of [512, 1024, 1536]) c.fillRect(x - 4, 0, 8, 1536); for (const y of [512, 1024]) c.fillRect(0, y - 4, 2048, 8); c.fillStyle = "rgba(240,236,224,.2)"; for (const x of [512, 1024, 1536]) c.fillRect(x + 4, 0, 3, 1536); for (const y of [512, 1024]) c.fillRect(0, y + 4, 2048, 3);
  // grieta
  c.strokeStyle = "rgba(32,28,24,.8)"; c.lineWidth = 4; c.lineJoin = "round"; let x = 700, y = 1536; c.beginPath(); c.moveTo(x, y); const ramas: [number, number][] = []; while (y > 860) { x += rnd(-26, 34); y -= rnd(18, 44); c.lineTo(x, y); if (rnd() < 0.2) ramas.push([x, y]); } c.stroke(); c.lineWidth = 2; for (const [a, b] of ramas) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + rnd(20, 70), b - rnd(-10, 50)); c.stroke(); }
  // manchas de aceite y rodadas
  const charco = (a: number, b: number, r: number, col: string) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 40; i++) { const g = i * 0.15708, q = r * (1 + 0.22 * Math.sin(g * 3 + a) + 0.12 * Math.sin(g * 5 + b)); c.lineTo(a + Math.cos(g) * q * 1.25, b + Math.sin(g) * q * 0.8); } c.fill(); };
  for (const [a, b, r] of [[1840, 760, 74], [1730, 800, 20], [1900, 860, 13], [1770, 700, 9]]) { charco(a, b, r * 1.25, "rgba(70,52,36,.22)"); charco(a, b, r, "rgba(44,32,26,.42)"); charco(a + r * 0.1, b, r * 0.6, "rgba(96,74,110,.25)"); charco(a + r * 0.1, b, r * 0.34, "rgba(90,130,120,.25)"); }
  c.fillStyle = "rgba(30,27,25,.13)"; for (const q of [1440, 1800]) for (let k = 0; k < 1100; k += 14) { c.fillRect(q + Math.sin(k / 300) * 12, k, 46, 8); }
});
const bloques = () => T.canvasTex(512, 512, (c) => {
  c.fillStyle = "#7f817c"; c.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = -1; x < 3; x++) { const px = x * 256 + (y % 2) * 128, l = 63 + ((x * 7 + y * 5 + 14) % 5) * 1.6; c.fillStyle = `hsl(48 7% ${l}%)`; c.fillRect(px + 4, y * 128 + 4, 248, 120); c.fillStyle = "rgba(255,255,248,.2)"; c.fillRect(px + 4, y * 128 + 4, 248, 5); c.fillStyle = "rgba(40,40,36,.2)"; c.fillRect(px + 4, y * 128 + 117, 248, 7); }
  for (let i = 0; i < 2600; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(45,45,40,.15)" : "rgba(255,255,248,.15)"; c.fillRect(rnd(0, 512), rnd(0, 512), 3, 3); }
});

export function casaGus(scene: THREE.Scene, act: number): Place {
  const V1 = { x: 0.35, w: 1.5, y0: 1.5, y1: 2.8 };
  const c = casa(scene, act, {
    placa: "El garaje de Gus", x1: 5.1, suelo: losas(), pared: { tex: bloques(), m: 1.6, color: "#d9d6c8", corte: "#a5a297", rugoso: 0.97 }, marco: "#5f7a68", ventanas: [V1],
    mesa: { color: "#a9763f", pata: "#6e4a28", w: 2.5, cx: -3.0 }, silla: "#8c3a24", flexo: "#c0392b", dia: 0.86,
  });
  const { k, mat, dyn, image, mug, papers, books, caja, listado, X1, block, spot, lampara, ticks, glow, bulb } = c;
  // franja pintada de verde y rodapié
  k.add(rbox(X1 + 7, 1.05, 0.012, 0.003, 1), mat.pintura, "#6f8f7a", { p: [(X1 - 7) / 2, 0.55, -4.494] }); k.add(rbox(0.012, 1.05, 9, 0.003, 1), mat.pintura, "#6f8f7a", { p: [-6.994, 0.55, 0] }); k.add(rbox(X1 + 7, 0.035, 0.016, 0.003, 1), mat.pintura, "#e2b23a", { p: [(X1 - 7) / 2, 1.09, -4.492] }); k.add(rbox(0.016, 0.035, 9, 0.003, 1), mat.pintura, "#e2b23a", { p: [-6.992, 1.09, 0] });
  c.puerta(3.45, "#7a8f86", "#5f7a68");
  // tubo eléctrico, cuadro de luces y vigas
  k.add(tube([[-6.9, 3.25, 4.4], [-6.9, 3.25, -4.38], [-6.8, 3.25, -4.42], [X1, 3.25, -4.42]], 0.022, 60, 8), mat.metal, "#a7a59a"); for (let x = -6; x < X1; x += 1.3) k.add(rbox(0.05, 0.08, 0.05, 0.01), mat.metal, "#8b897f", { p: [x, 3.25, -4.45] });

  // ================================================================ escritorio y terminal
  for (const x of [-4.1, -1.9]) { k.add(rbox(0.09, 0.62, 0.09, 0.012), mat.madera, "#6e4a28", { p: [x, 0.31, -3.36] }); k.add(rbox(0.09, 0.62, 0.09, 0.012), mat.madera, "#6e4a28", { p: [x, 0.31, -2.54] }); k.add(rbox(0.05, 0.07, 0.8, 0.01), mat.madera, "#6e4a28", { p: [x, 0.17, -2.95] }); }
  mug([-3.66, 0.715, -2.62], "#3f5a46"); papers([-2.3, 0.72, -2.66], 6); books([-2.0, 0.715, -3.12], 4, 0.3); caja([-3.65, 0, -3.15], 0.5, 0.36, 0.4, 0.1); caja([-2.35, 0, -3.15], 0.46, 0.42, 0.42, -0.1, true);
  // indicativo sobre la mesa, hecho con letras de matrícula
  // ================================================================ mapamundi con chinchetas y tarjetas QSL
  const MW = 1.9, MH = 1.12, MX = -3.2, MY = 2.36, px = (lo: number) => ((lo + 180) / 360) * 1024, py = (la: number) => ((84 - la) / 144) * 604;
  const poli = (q: T.Ctx, P: [number, number][]) => { q.beginPath(); P.forEach(([a, b], i) => (i ? q.lineTo(px(a), py(b)) : q.moveTo(px(a), py(b)))); q.closePath(); q.fill(); };
  image(T.canvasTex(1024, 604, (q) => {
    q.fillStyle = "#8fbcc0"; q.fillRect(0, 0, 1024, 604); q.strokeStyle = "rgba(255,255,255,.35)"; q.lineWidth = 1.5; for (let i = 0; i < 1024; i += 85.3) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, 604); q.stroke(); } for (let i = 0; i < 604; i += 63) { q.beginPath(); q.moveTo(0, i); q.lineTo(1024, i); q.stroke(); }
    LAND.forEach((P, i) => { q.fillStyle = ["#e8c98a", "#e6dcc0", "#b9c98a", "#d9a070", "#c9d09a"][i % 5]; poli(q, P as [number, number][]); q.strokeStyle = "rgba(90,60,30,.5)"; q.lineWidth = 2; q.stroke(); }); q.fillStyle = "#8fbcc0"; HOLES.forEach((P) => poli(q, P as [number, number][]));
    q.strokeStyle = "#f7efdc"; q.lineWidth = 22; q.strokeRect(0, 0, 1024, 604); q.strokeStyle = "rgba(80,50,30,.16)"; q.lineWidth = 3; for (const x of [256, 512, 768]) { q.beginPath(); q.moveTo(x, 0); q.lineTo(x, 604); q.stroke(); }
  }), MW, MH, [MX, MY, -4.485]);
  const pared = (lo: number, la: number): V3 => [MX - MW / 2 + (px(lo) / 1024) * MW, MY + MH / 2 - (py(la) / 604) * MH, -4.46], casaP = pared(-122, 38);
  for (const [lo, la, col] of [[139, 36, "#c0392b"], [-47, -20, "#2f7a4a"], [26, 63, "#24506b"], [2, 47, "#e2b23a"], [134, -26, "#c0392b"], [37, 55, "#8a5cb0"], [-70, -34, "#e2b23a"], [28, -28, "#24506b"]] as [number, number, string][]) { const p = pared(lo, la); k.add(new THREE.SphereGeometry(0.019, 10, 8), mat.loza, col, { p }); k.add(tube([casaP, [(casaP[0] + p[0]) / 2, (casaP[1] + p[1]) / 2 - 0.04, -4.455], p], 0.0028, 12, 4), mat.mate, "#c0392b"); } k.add(new THREE.SphereGeometry(0.026, 12, 10), mat.loza, "#c0392b", { p: casaP });
  // QSL: cada una con su país, sobre un corcho
  const QX = -1.42; k.add(rbox(1.36, 1.5, 0.03, 0.01), mat.madera, "#6e4a28", { p: [QX, 2.2, -4.48] }); k.add(rbox(1.26, 1.4, 0.034, 0.004), mat.mate, "#b98a55", { p: [QX, 2.2, -4.477] });
  const PAIS: [string, string, (q: T.Ctx) => void][] = [
    ["JA1", "Japón", (q) => { q.fillStyle = "#fbf6ea"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#c8322b"; q.beginPath(); q.arc(100, 58, 34, 0, 7); q.fill(); }], ["PY2", "Brasil", (q) => { q.fillStyle = "#2f8a4e"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#f2c838"; q.beginPath(); q.moveTo(100, 12); q.lineTo(180, 58); q.lineTo(100, 104); q.lineTo(20, 58); q.fill(); q.fillStyle = "#27498c"; q.beginPath(); q.arc(100, 58, 24, 0, 7); q.fill(); }],
    ["OH2", "Finlandia", (q) => { q.fillStyle = "#f8f5ec"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#2a5fa0"; q.fillRect(56, 0, 26, 128); q.fillRect(0, 46, 200, 26); }], ["VK3", "Australia", (q) => { q.fillStyle = "#e0934a"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#a8482a"; q.beginPath(); q.moveTo(20, 96); q.quadraticCurveTo(60, 26, 110, 38); q.quadraticCurveTo(166, 34, 184, 96); q.fill(); }],
    ["LU5", "Argentina", (q) => { q.fillStyle = "#86bfe0"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#fbf8ee"; q.fillRect(0, 42, 200, 42); q.fillStyle = "#e9b53a"; q.beginPath(); q.arc(100, 63, 13, 0, 7); q.fill(); }], ["SM0", "Suecia", (q) => { q.fillStyle = "#2f69a4"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#f0c738"; q.fillRect(60, 0, 24, 128); q.fillRect(0, 48, 200, 24); }],
    ["ZS6", "Sudáfrica", (q) => { q.fillStyle = "#e8bf62"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#4b3a2a"; q.fillRect(98, 50, 8, 56); q.beginPath(); q.ellipse(102, 46, 60, 17, 0, 0, 7); q.fill(); }], ["DL7", "Alemania", (q) => { q.fillStyle = "#4b7a5b"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#e9dfc8"; q.fillRect(70, 34, 60, 74); q.fillStyle = "#8c2f24"; q.beginPath(); q.moveTo(58, 38); q.lineTo(100, 8); q.lineTo(142, 38); q.fill(); }],
    ["XE1", "México", (q) => { q.fillStyle = "#f4ecd8"; q.fillRect(0, 0, 200, 128); q.fillStyle = "#2f7a4a"; q.fillRect(0, 0, 62, 128); q.fillStyle = "#b8342b"; q.fillRect(138, 0, 62, 128); }],
  ];
  PAIS.forEach(([sigla, pais, dibuja], i) => { const x = QX - 0.4 + (i % 3) * 0.4, y = 2.67 - Math.floor(i / 3) * 0.44, r = [0.05, -0.04, 0.07, -0.06, 0.03, -0.05, 0.04, 0.06, -0.03][i]; image(T.canvasTex(400, 320, (q) => { q.save(); q.scale(2, 2); dibuja(q); q.restore(); q.fillStyle = "#fbf5e4"; q.fillRect(0, 216, 400, 104); q.fillStyle = "#2c2a33"; q.textBaseline = "middle"; q.font = `700 52px ${T.MONO}`; q.fillText(sigla, 20, 270); q.font = `600 34px ${T.SERIF}`; q.textAlign = "right"; q.fillText(pais, 384, 271); q.strokeStyle = "rgba(60,40,20,.35)"; q.lineWidth = 6; q.strokeRect(3, 3, 394, 314); }), 0.36, 0.288, [x, y, -4.45 + (i % 2) * 0.003], [0, 0, r]); k.add(new THREE.SphereGeometry(0.014, 10, 8), mat.loza, ["#c0392b", "#e2b23a", "#24506b"][i % 3], { p: [x, y + 0.125, -4.437] }); });

  // ================================================================ banco de radio, pared izquierda
  k.at({ p: [-6.52, 0, -1.75], r: [0, Math.PI / 2, 0] }, () => {
    k.add(rbox(3.3, 0.09, 0.86, 0.015), mat.madera, "#b98a50", { p: [0, 0.86, 0] }); k.add(rbox(3.2, 0.05, 0.7, 0.01), mat.madera, "#8a6236", { p: [0, 0.24, 0] }); for (const x of [-1.55, 0, 1.55]) for (const z of [-0.34, 0.34]) k.add(rbox(0.1, 0.84, 0.1, 0.012), mat.madera, "#8a6236", { p: [x, 0.42, z] });
    caja([-1.05, 0.265, 0.02], 0.62, 0.36, 0.5, 0.05); caja([-0.4, 0.265, 0], 0.46, 0.3, 0.44, -0.1, true); caja([1.0, 0.265, 0.05], 0.7, 0.4, 0.5, 0.04); k.add(rbox(0.5, 0.32, 0.3, 0.02), mat.metal, "#a83229", { p: [0.4, 0.425, 0.05] }); k.add(tube([[0.25, 0.58, 0.05], [0.27, 0.67, 0.05], [0.53, 0.67, 0.05], [0.55, 0.58, 0.05]], 0.012, 12), mat.metal, "#d5cfc0");
    // receptor grande
    const caja2 = (x: number, w: number, h: number, col: string, d = 0.44) => { k.add(rbox(w, h, d, 0.018), mat.pintura, col, { p: [x, 0.905 + h / 2, -0.12] }); k.add(rbox(w - 0.04, h - 0.04, 0.012, 0.006), mat.pintura, "#23262b", { p: [x, 0.905 + h / 2, -0.12 + d / 2] }); for (const s of [-1, 1]) k.add(rbox(0.02, h * 0.7, 0.04, 0.008), mat.metal, "#c9c4b6", { p: [x + s * (w / 2 - 0.012), 0.905 + h / 2, 0.115] }); };
    const mando = (x: number, y: number, r: number, col = "#c9c4b6") => { k.add(rcyl(r, r * 0.9, 0.035, 0.006, 24), mat.metal, col, { p: [x, y, 0.105], r: [Math.PI / 2, 0, 0] }); k.add(rbox(0.004, r * 0.8, 0.004, 0.001, 1), mat.mate, "#c0392b", { p: [x, y + r * 0.45, 0.143] }); };
    caja2(-0.62, 0.86, 0.42, "#7d8a86"); caja2(0.24, 0.72, 0.36, "#8d8f8a"); caja2(0.9, 0.42, 0.42, "#5a625f"); caja2(0.24, 0.6, 0.2, "#7d8a86", 0.36); // el último se tapa con el de encima
    k.add(rbox(0.6, 0.22, 0.36, 0.018), mat.pintura, "#4d5a66", { p: [0.24, 1.385, -0.14] }); k.add(rbox(0.56, 0.18, 0.012, 0.006), mat.pintura, "#1d2025", { p: [0.24, 1.385, 0.044] });
    mando(-0.62, 1.04, 0.07); mando(-0.86, 1.0, 0.032); mando(-0.4, 1.0, 0.032); mando(-0.92, 1.2, 0.022, "#c0392b"); mando(-0.32, 1.2, 0.022, "#e2b23a"); mando(0.05, 1.0, 0.03); mando(0.17, 1.0, 0.03); mando(0.42, 1.03, 0.055); for (let i = 0; i < 4; i++) k.add(rbox(0.024, 0.045, 0.02, 0.005), mat.metal, "#e8e2d2", { p: [0.75 + i * 0.1, 0.98, 0.11], r: [i % 2 ? 0.3 : -0.3, 0, 0] });
    // altavoz, micrófono de mesa, manipulador y auriculares
    k.add(rbox(0.34, 0.34, 0.26, 0.03), mat.madera, "#6e4a28", { p: [-1.3, 1.075, -0.16] }); k.add(rcyl(0.13, 0.13, 0.012, 0.004, 28), mat.mate, "#2b2520", { p: [-1.3, 1.075, -0.026], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 5; i++) k.add(rbox(0.22 - Math.abs(i - 2) * 0.035, 0.007, 0.01, 0.002, 1), mat.metal, "#b9a47a", { p: [-1.3, 1.075 + (i - 2) * 0.044, -0.008] });
    k.add(rcyl(0.075, 0.06, 0.03), mat.metal, "#b9b4a6", { p: [-0.95, 0.905, 0.26] }); k.add(tube([[-0.95, 0.93, 0.26], [-0.95, 1.08, 0.25], [-0.95, 1.12, 0.27]], 0.011, 8), mat.metal, "#b9b4a6"); k.add(loft([{ y: 0, rx: 0.022, rz: 0.022 }, { y: 0.03, rx: 0.042, rz: 0.03 }, { y: 0.1, rx: 0.044, rz: 0.03 }, { y: 0.12, rx: 0.02, rz: 0.015 }], 10, 20), mat.metal, "#d5cfc0", { p: [-0.95, 1.12, 0.27], r: [0.35, 0, 0] });
    k.add(rbox(0.19, 0.02, 0.12, 0.006), mat.madera, "#4a2f1a", { p: [-0.3, 0.915, 0.28] }); k.add(rbox(0.15, 0.012, 0.02, 0.004), mat.metal, "#d9a63a", { p: [-0.3, 0.95, 0.28], r: [0, 0, 0.05] }); k.add(rcyl(0.02, 0.02, 0.016), mat.plastico, "#17141c", { p: [-0.22, 0.955, 0.28] });
    k.add(new THREE.TorusGeometry(0.1, 0.012, 8, 24, Math.PI), mat.metal, "#3a3a40", { p: [0.62, 0.95, 0.24], r: [-1.2, 0, 0] }); for (const s of [-1, 1]) k.add(rcyl(0.05, 0.05, 0.04, 0.014, 20), mat.plastico, "#1f1c22", { p: [0.62 + s * 0.1, 0.915, 0.24] });
    papers([0.05, 0.91, 0.27], 4, 0.22, 0.28); k.add(rcyl(0.007, 0.004, 0.17, 0.001, 8), mat.madera, "#e2b23a", { p: [0.1, 0.945, 0.2], r: [Math.PI / 2, 0, 0.5] }); mug([1.25, 0.905, 0.22], "#c4893a");
    // tornillo de banco
    k.add(rbox(0.16, 0.12, 0.2, 0.02), mat.metal, "#3f5f73", { p: [1.48, 0.965, 0.3] }); k.add(rbox(0.18, 0.09, 0.05, 0.01), mat.metal, "#3f5f73", { p: [1.48, 1.06, 0.36] }); k.add(rbox(0.18, 0.09, 0.05, 0.01), mat.metal, "#3f5f73", { p: [1.48, 1.06, 0.45] }); k.add(rcyl(0.014, 0.014, 0.26), mat.metal, "#c9c4b6", { p: [1.48, 0.99, 0.62], r: [Math.PI / 2, 0, Math.PI] }); k.add(rcyl(0.008, 0.008, 0.2), mat.metal, "#c9c4b6", { p: [1.38, 0.99, 0.61], r: [0, 0, -Math.PI / 2] });
    // tablero de herramientas
    k.add(rbox(3.1, 1.25, 0.03, 0.008), mat.madera, "#c7a26a", { p: [0, 2.2, -0.44] }); for (let x = 0; x < 31; x++) for (let y = 0; y < 12; y++) k.add(new THREE.CircleGeometry(0.008, 6), mat.mate, "#6b4d2a", { p: [-1.5 + x * 0.1, 1.65 + y * 0.1, -0.423] });
    const z = -0.39, m1 = "#c9c4b6", mango = (x: number, y: number, h: number, col: string) => k.add(rcyl(0.022, 0.018, h, 0.006, 12), mat.pintura, col, { p: [x, y, z] });
    for (let i = 0; i < 6; i++) { const x = -1.38 + i * 0.13, h = 0.34 - i * 0.03; k.add(rbox(0.026, h, 0.012, 0.004), mat.metal, m1, { p: [x, 2.52, z] }); for (const s of [-1, 1]) { k.add(new THREE.TorusGeometry(0.03, 0.011, 6, 14, s > 0 ? 4.6 : 6.3), mat.metal, m1, { p: [x, 2.52 + s * (h / 2 + 0.02), z], r: [0, 0, s > 0 ? 2.4 : 0] }); } }
    for (let i = 0; i < 6; i++) { const x = -1.38 + i * 0.12; k.add(rcyl(0.007, 0.007, 0.17, 0.001, 8), mat.metal, m1, { p: [x, 1.75, z] }); mango(x, 1.92, 0.12, ["#c0392b", "#e2b23a", "#24506b"][i % 3]); }
    for (const [x, col] of [[-0.45, "#8a5a30"], [-0.2, "#c0392b"]] as [number, string][]) { k.add(rcyl(0.018, 0.014, 0.42, 0.006, 12), mat.madera, col, { p: [x, 2.2, z] }); k.add(rbox(0.2, 0.065, 0.055, 0.012), mat.metal, "#8f8b80", { p: [x, 2.62, z] }); }
    k.at({ p: [0.32, 2.42, z], r: [0, 0, -0.16] }, () => { k.add(loft([{ y: -0.34, rx: 0.028, rz: 0.004, n: 6 }, { y: 0.3, rx: 0.09, rz: 0.004, n: 6 }], 4, 14), mat.metal, m1, { r: [0, 0, Math.PI / 2] }); k.add(rbox(0.15, 0.19, 0.035, 0.03), mat.madera, "#8a5a30", { p: [-0.36, 0, 0] }); });
    for (const [x, y, r] of [[0.95, 2.45, 0.16], [1.28, 2.1, 0.12]]) { for (let i = 0; i < 3; i++) k.add(new THREE.TorusGeometry(r - i * 0.018, 0.014, 7, 30), mat.plastico, i % 2 ? "#e07b2a" : "#d56a1e", { p: [x, y, z + i * 0.012] }); }
    for (const [x, col] of [[0.05, "#c0392b"], [0.24, "#24506b"], [0.43, "#e2b23a"]] as [number, string][]) { for (const s of [-1, 1]) k.add(tube([[x, 1.98, z], [x + s * 0.05, 1.86, z], [x + s * 0.035, 1.7, z]], 0.012, 8), mat.plastico, col); k.add(rbox(0.045, 0.1, 0.02, 0.01), mat.metal, m1, { p: [x, 2.03, z] }); }
    for (let i = 0; i < 5; i++) { k.add(rcyl(0.05, 0.05, 0.1, 0.008, 18), mat.loza, "#dfe6df", { p: [0.78 + i * 0.15, 1.655, -0.36] }); k.add(rcyl(0.053, 0.053, 0.022, 0.006, 18), mat.metal, "#c0392b", { p: [0.78 + i * 0.15, 1.755, -0.36] }); } k.add(rbox(0.84, 0.03, 0.16, 0.006), mat.madera, "#8a6236", { p: [1.08, 1.64, -0.36] });
  });
  block(-6.52, -1.75, 0.95, 3.45);
  // diales encendidos: el espectro que se mueve y la aguja de señal
  const dial = T.canvasTex(512, 160, () => {}), dm = image(dial, 0.6, 0.17, [-6.403, 1.235, -1.13], [0, Math.PI / 2, 0], { roughness: 0.4, emissive: "#ffffff", emissiveMap: dial, emissiveIntensity: 0.5 });
  const osc = T.canvasTex(256, 160, () => {}); image(osc, 0.3, 0.17, [-6.47, 1.385, -2.06], [0, Math.PI / 2, 0], { emissive: "#ffffff", emissiveMap: osc, emissiveIntensity: 1.5 });
  const agujas = T.canvasTex(256, 128, () => {}); image(agujas, 0.3, 0.15, [-6.403, 1.2, -2.65], [0, Math.PI / 2, 0], { emissive: "#ffffff", emissiveMap: agujas, emissiveIntensity: 0.42 });
  const frec = T.canvasTex(256, 80, (q) => { q.fillStyle = "#1a0d06"; q.fillRect(0, 0, 256, 80); q.fillStyle = "#ff8a2a"; q.font = `700 54px ${T.MONO}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("14.195", 128, 43); }); image(frec, 0.3, 0.09, [-6.403, 1.17, -1.99], [0, Math.PI / 2, 0], { emissive: "#ffffff", emissiveMap: frec, emissiveIntensity: 1.6 }); void dm;
  const piloto = glow("#ff4a2a", 3), verde = glow("#5dff8a", 2.4); for (let i = 0; i < 4; i++) bulb(0.011, [-6.4, 1.07, -2.5 - i * 0.1], i % 2 ? verde : piloto);
  let rt = 0; ticks.push((dt, t) => {
    rt += dt; if (rt < 0.09) return; rt = 0; const s = Math.max(0, Math.sin(t * 0.8)) * (0.5 + 0.5 * Math.sin(t * 9));
    T.redraw(dial, (q, w, h) => { q.fillStyle = "#f3c878"; q.fillRect(0, 0, w, h); q.fillStyle = "#4a2410"; q.font = `600 30px ${T.MONO}`; q.textAlign = "center"; for (let i = 0; i <= 50; i++) q.fillRect(10 + i * 9.8, 62, 2, i % 5 ? 18 : 34); for (let i = 0; i < 6; i++) q.fillText(String(14 + i * 0.1).slice(0, 4), 40 + i * 86, 42); q.fillStyle = "#c0261a"; q.fillRect(256 + Math.sin(t * 0.21) * 130, 8, 5, h - 16); });
    T.redraw(osc, (q, w, h) => { q.fillStyle = "#04140a"; q.fillRect(0, 0, w, h); q.strokeStyle = "rgba(90,220,130,.25)"; q.lineWidth = 1; for (let i = 0; i < w; i += 32) { q.beginPath(); q.moveTo(i, 0); q.lineTo(i, h); q.moveTo(0, i); q.lineTo(w, i); q.stroke(); } q.strokeStyle = "#7dffa8"; q.lineWidth = 4; q.beginPath(); for (let x = 0; x <= w; x += 4) q.lineTo(x, h / 2 + Math.sin(x * 0.09 + t * 8) * Math.sin(x * 0.02 + t) * (12 + s * 48)); q.stroke(); });
    T.redraw(agujas, (q, w, h) => { q.fillStyle = "#f6e7c0"; q.fillRect(0, 0, w, h); q.strokeStyle = "#3a2414"; q.lineWidth = 4; q.beginPath(); q.arc(w / 2, h + 10, 96, Math.PI * 1.2, Math.PI * 1.65); q.stroke(); q.strokeStyle = "#c0392b"; q.beginPath(); q.arc(w / 2, h + 10, 96, Math.PI * 1.65, Math.PI * 1.8); q.stroke(); const a = Math.PI * (1.24 + s * 0.45); q.strokeStyle = "#17120e"; q.beginPath(); q.moveTo(w / 2, h + 10); q.lineTo(w / 2 + Math.cos(a) * 104, h + 10 + Math.sin(a) * 104); q.stroke(); });
    radioLuz.intensity = 1.7 + s * 0.5;
  });
  const radioLuz = lampara([-6.0, 1.45, -1.6], 1.8, 2.6, "#ffb45a", 0);

  // ================================================================ puerta de garaje, al fondo a la derecha
  const GX = 3.15; k.add(rbox(3.2, 2.72, 0.06, 0.02), mat.pintura, "#4f6a5a", { p: [GX, 1.35, -4.48] });
  for (let r = 0; r < 4; r++) { k.add(rbox(2.94, 0.62, 0.06, 0.018), mat.pintura, "#e6dcc2", { p: [GX, 0.33 + r * 0.64, -4.44] }); for (let q = 0; q < 4; q++) { const x = GX - 1.08 + q * 0.72; if (r === 3) { k.add(rbox(0.56, 0.34, 0.03, 0.01), mat.loza, act === 4 ? "#b7cbe0" : "#7fa0b8", { p: [x, 2.25, -4.405] }); k.add(rbox(0.02, 0.34, 0.04, 0.004), mat.pintura, "#e6dcc2", { p: [x, 2.25, -4.4] }); } else k.add(rbox(0.56, 0.38, 0.03, 0.03, 3), mat.pintura, "#d6cbb0", { p: [x, 0.33 + r * 0.64, -4.41] }); } }
  for (const s of [-1, 1]) k.add(rbox(0.07, 2.75, 0.1, 0.01), mat.metal, "#9a988e", { p: [GX + s * 1.53, 1.37, -4.4] }); k.add(rcyl(0.05, 0.05, 3.1, 0.01, 14), mat.metal, "#8b897f", { p: [GX + 1.55, 2.86, -4.34], r: [0, 0, Math.PI / 2] }); k.add(rbox(0.26, 0.05, 0.06, 0.015), mat.metal, "#6b6960", { p: [GX, 0.62, -4.37] });

  // ================================================================ la bicicleta, en su caballete
  const BX = 2.75, BZ = -3.0, rueda = (x: number) => { k.add(new THREE.TorusGeometry(0.4, 0.03, 10, 44), mat.mate, "#1f1c1e", { p: [x, 0.43, 0] }); k.add(new THREE.TorusGeometry(0.37, 0.012, 8, 44), mat.metal, "#d5cfc0", { p: [x, 0.43, 0] }); k.add(rcyl(0.03, 0.03, 0.1), mat.metal, "#b9b4a6", { p: [x, 0.43, -0.05], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 14; i++) k.add(rbox(0.004, 0.36, 0.004, 0.001, 1), mat.metal, "#d5cfc0", { p: [x + Math.sin(i * 0.449) * 0.18, 0.43 + Math.cos(i * 0.449) * 0.18, 0], r: [0, 0, -i * 0.449] }); };
  k.at({ p: [BX, 0, BZ], r: [0.06, 0.12, 0] }, () => {
    rueda(-0.62); rueda(0.62); const rojo = "#c0392b", t = (a: V3, b: V3, r = 0.021, col = rojo) => k.add(tube([a, b], r, 2, 12), mat.loza, col);
    t([-0.62, 0.43, 0], [-0.12, 0.4, 0], 0.014); t([-0.62, 0.43, 0], [-0.26, 0.86, 0], 0.013); t([-0.12, 0.4, 0], [-0.28, 0.95, 0]); t([-0.12, 0.4, 0], [0.42, 0.86, 0]); t([-0.26, 0.86, 0], [0.4, 0.93, 0]); t([0.38, 1.04, 0], [0.45, 0.78, 0], 0.024); for (const s of [-1, 1]) k.add(tube([[0.45, 0.78, s * 0.03], [0.5, 0.62, s * 0.045], [0.62, 0.43, s * 0.045]], 0.013, 8), mat.loza, rojo);
    k.add(loft([{ y: -0.15, rx: 0.03, rz: 0.02 }, { y: 0, rx: 0.045, rz: 0.03 }, { y: 0.1, rx: 0.09, rz: 0.03 }, { y: 0.14, rx: 0.06, rz: 0.02 }], 10, 18), mat.mate, "#4a2c18", { p: [-0.3, 1.0, 0], r: [0, 0, Math.PI / 2] }); k.add(tube([[0.37, 1.05, 0], [0.36, 1.14, 0]], 0.014, 3), mat.metal, "#d5cfc0"); k.add(tube([[0.24, 1.13, -0.3], [0.34, 1.16, -0.2], [0.37, 1.14, 0], [0.34, 1.16, 0.2], [0.24, 1.13, 0.3]], 0.013, 20), mat.metal, "#d5cfc0"); for (const s of [-1, 1]) k.add(tube([[0.27, 1.14, s * 0.27], [0.18, 1.11, s * 0.33]], 0.021, 4), mat.plastico, "#17141c");
    k.add(rcyl(0.1, 0.1, 0.014, 0.003, 26), mat.metal, "#b9b4a6", { p: [-0.12, 0.4, 0.04], r: [Math.PI / 2, 0, 0] }); for (const s of [-1, 1]) { k.add(tube([[-0.12, 0.4, s * 0.06], [-0.12 + s * 0.13, 0.4 - s * 0.1, s * 0.075]], 0.012, 3), mat.metal, "#b9b4a6"); k.add(rbox(0.09, 0.022, 0.08, 0.006), mat.plastico, "#17141c", { p: [-0.12 + s * 0.13, 0.4 - s * 0.1, s * 0.12] }); } k.add(tube([[-0.62, 0.47, 0.04], [-0.12, 0.49, 0.04]], 0.005, 2), mat.metal, "#6b6960"); k.add(tube([[-0.62, 0.39, 0.04], [-0.12, 0.31, 0.04]], 0.005, 2), mat.metal, "#6b6960");
    // la antena con la que la arregló, atada al sillín
    k.add(tube([[-0.42, 0.95, 0.02], [-0.72, 1.75, 0.02]], 0.007, 3), mat.metal, "#e8e2d2"); for (let i = 0; i < 4; i++) { const f = 0.35 + i * 0.18; k.add(rbox(0.006, 0.006, 0.44 - i * 0.07, 0.001, 1), mat.metal, "#e8e2d2", { p: [-0.42 - 0.3 * f, 0.95 + 0.8 * f, 0.02] }); } for (const y of [0.93, 1.02]) k.add(new THREE.TorusGeometry(0.022, 0.01, 6, 12), mat.plastico, "#2f5f9a", { p: [-0.41, y, 0.02], r: [Math.PI / 2, 0, 0] });
    k.add(tube([[-0.15, 0.36, 0.04], [-0.1, 0.02, 0.26]], 0.012, 3), mat.metal, "#6b6960");
  }); block(BX, BZ, 2.1, 0.6);
  // neumáticos
  k.at({ p: [4.45, 0, -1.55] }, () => { for (let i = 0; i < 4; i++) { const o: V3 = [Math.sin(i * 2.1) * 0.035, 0.12 + i * 0.215, Math.cos(i * 2.1) * 0.035]; k.add(new THREE.TorusGeometry(0.29, 0.125, 16, 40), mat.mate, i % 2 ? "#29262a" : "#232024", { p: o, r: [Math.PI / 2, 0, 0], s: [1, 1, 0.85] }); for (let j = 0; j < 26; j++) { const a = j * 0.2417; k.add(rbox(0.02, 0.15, 0.05, 0.004, 1), mat.mate, "#343036", { p: [o[0] + Math.cos(a) * 0.41, o[1], o[2] + Math.sin(a) * 0.41], r: [0, -a, 0] }); } } k.add(rbox(0.4, 0.3, 0.3, 0.02), mat.metal, "#2f5f9a", { p: [0, 1.04, 0], r: [0, 0.5, 0] }); k.add(rbox(0.16, 0.03, 0.03, 0.01), mat.metal, "#d5cfc0", { p: [0, 1.21, 0], r: [0, 0.5, 0] }); }); block(4.45, -1.55, 0.9, 0.9);

  // ================================================================ mesa plegable con termo y revistas
  k.at({ p: [2.45, 0, 1.45], r: [0, 0.12, 0] }, () => {
    k.add(rbox(1.55, 0.045, 0.8, 0.02), mat.plastico, "#d9cfb4", { p: [0, 0.7, 0] }); k.add(rbox(1.57, 0.03, 0.82, 0.014), mat.metal, "#8b897f", { p: [0, 0.68, 0] }); for (const s of [-1, 1]) { k.add(tube([[s * 0.62, 0.67, -0.34], [s * 0.62, 0.02, 0.34]], 0.016, 3), mat.metal, "#8b897f"); k.add(tube([[s * 0.58, 0.67, 0.34], [s * 0.58, 0.02, -0.34]], 0.016, 3), mat.metal, "#8b897f"); }
    k.add(rcyl(0.06, 0.06, 0.26, 0.015, 24), mat.loza, "#2f6a4a", { p: [0.42, 0.725, -0.14] }); for (const y of [0.76, 0.94]) k.add(rcyl(0.062, 0.062, 0.016, 0.004, 24), mat.metal, "#d5cfc0", { p: [0.42, y, -0.14] }); k.add(rcyl(0.047, 0.055, 0.07, 0.012, 22), mat.metal, "#d5cfc0", { p: [0.42, 0.985, -0.14] }); mug([0.2, 0.725, 0.12], "#e6dcc2");
    for (const [x, z, r, col, t] of [[-0.42, 0.06, 0.2, "#c0392b", "QST"], [-0.36, 0.02, -0.1, "#e2b23a", "73"], [-0.12, -0.14, -0.3, "#2f5f9a", "CQ"]] as [number, number, number, string, string][]) { const y = 0.73 + (t === "73" ? 0.014 : 0); k.add(rbox(0.26, 0.012, 0.35, 0.002, 1), mat.mate, "#f3ead4", { p: [x, y, z], r: [0, r, 0] }); const m = image(T.canvasTex(260, 350, (q) => { q.fillStyle = col; q.fillRect(0, 0, 260, 350); q.fillStyle = "#fbf5e4"; q.font = `700 92px ${T.SERIF}`; q.textAlign = "center"; q.fillText(t, 130, 96); q.fillRect(30, 124, 200, 170); q.strokeStyle = "#2c2a33"; q.lineWidth = 7; q.beginPath(); q.moveTo(130, 286); q.lineTo(130, 160); q.moveTo(80, 160); q.lineTo(180, 160); q.moveTo(95, 186); q.lineTo(165, 186); q.stroke(); }), 0.26, 0.35, [0, 0, 0]); const w = new THREE.Vector3(x, y + 0.0075, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.12); m.position.set(2.45 + w.x, w.y, 1.45 + w.z); m.rotation.set(-Math.PI / 2, 0, r + 0.12); }
  }); block(2.45, 1.45, 1.65, 0.95);
  const plegable = (x: number, z: number, ry: number) => { k.at({ p: [x, 0, z], r: [0, ry, 0] }, () => { k.add(rbox(0.44, 0.035, 0.42, 0.016), mat.metal, "#5a7a86", { p: [0, 0.43, 0] }); k.add(rbox(0.42, 0.2, 0.025, 0.012), mat.metal, "#5a7a86", { p: [0, 0.8, -0.25], r: [-0.1, 0, 0] }); for (const s of [-1, 1]) { k.add(tube([[s * 0.21, 0.92, -0.27], [s * 0.21, 0.43, -0.14], [s * 0.21, 0.01, 0.24]], 0.012, 10), mat.metal, "#c9c4b6"); k.add(tube([[s * 0.19, 0.42, 0.17], [s * 0.19, 0.01, -0.24]], 0.012, 4), mat.metal, "#c9c4b6"); } }); block(x, z, 0.5, 0.5); };
  plegable(2.3, 2.5, 3.0); plegable(3.85, 1.15, -1.75);
  // cajas de cintas y trastos
  caja([-6.45, 0, 0.75], 0.75, 0.5, 0.6, 0.06); caja([-6.45, 0.5, 0.72], 0.6, 0.4, 0.5, -0.12); caja([-6.35, 0, 1.55], 0.62, 0.42, 0.56, 0.2, true); listado([-5.72, 0, 0.72], 0.18, 0.3); block(-6.35, 1.12, 0.95, 1.55); for (let i = 0; i < 4; i++) k.add(rcyl(0.17, 0.17, 0.035, 0.008, 28), mat.plastico, ["#c8bfa8", "#2f4858", "#8c2f24", "#d9a63a"][i], { p: [-6.45, 0.9 + i * 0.036, 0.72] });
  k.at({ p: [-6.62, 0, 2.5] }, () => { k.add(rcyl(0.22, 0.17, 0.42, 0.02, 24), mat.metal, "#8b9a94"); for (const [a, h, col] of [[0.12, 1.45, "#c9a26a"], [-0.1, 1.6, "#b98a50"]] as [number, number, string][]) { k.add(rcyl(0.015, 0.015, h, 0.004, 10), mat.madera, col, { p: [a * 0.5, 0.1, a], r: [a, 0, a] }); } k.add(rbox(0.28, 0.1, 0.06, 0.02), mat.mate, "#c0392b", { p: [0.18, 1.62, -0.2], r: [-0.1, 0, 0.1] }); }); block(-6.62, 2.5, 0.45, 0.45);
  // bobina de cable coaxial y lata de pintura
  k.at({ p: [4.3, 0, 3.5] }, () => { for (const y of [0.02, 0.36]) k.add(rcyl(0.34, 0.34, 0.035, 0.008, 32), mat.madera, "#b98a50", { p: [0, y, 0] }); for (let i = 0; i < 9; i++) k.add(new THREE.TorusGeometry(0.24, 0.02, 7, 30), mat.plastico, "#1d1a20", { p: [0, 0.075 + i * 0.034, 0], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.1, 0.1, 0.2, 0.01, 22), mat.metal, "#c9c4b6", { p: [0.03, 0.395, 0.04] }); k.add(rcyl(0.092, 0.092, 0.008, 0.002, 22), mat.loza, "#6f8f7a", { p: [0.03, 0.592, 0.04] }); }); block(4.3, 3.5, 0.75, 0.75);
  k.add(tube([[4.0, 0.03, 3.6], [3.5, 0.02, 3.9], [2.9, 0.02, 3.6], [2.2, 0.02, 3.95], [1.7, 0.02, 3.7]], 0.016, 40, 8), mat.plastico, "#1d1a20");
  // fluorescente colgado: la luz fría del taller
  k.at({ p: [-1.0, 0, 0.0] }, () => {}); lampara([3.1, 2.5, -1.2], 3.2, 6, "#ffe2b4", 0);
  k.at({ p: [-1.95, 3.08, -4.38] }, () => { k.add(rcyl(0.05, 0.05, 0.06), mat.metal, "#5f7a68", { p: [0, 0, 0] }); k.add(tube([[0, 0.03, 0], [0, 0.1, 0.16], [0, 0.02, 0.32]], 0.013, 10), mat.metal, "#5f7a68"); k.add(turned([[0.17, 0], [0.16, 0.03], [0.07, 0.12], [0.03, 0.16]]), c.doble, "#5f7a68", { p: [0, -0.13, 0.32] }); }); lampara([-1.95, 2.99, -4.06], 1.0, 3.4);
  // interruptor, extintor
  k.at({ p: [-1.95, 0, -4.36] }, () => {}); k.at({ p: [1.42, 1.28, -4.36] }, () => { k.add(loft([{ y: -0.24, rx: 0.075, rz: 0.075 }, { y: 0.16, rx: 0.075, rz: 0.075 }, { y: 0.23, rx: 0.03, rz: 0.03 }], 10, 22), mat.loza, "#c0261a"); k.add(rbox(0.09, 0.03, 0.03, 0.008), mat.metal, "#17141c", { p: [0.02, 0.26, 0.02] }); k.add(tube([[0.05, 0.24, 0.02], [0.12, 0.12, 0.05], [0.09, -0.12, 0.05]], 0.011, 10), mat.plastico, "#17141c"); });

  // ================================================================ fuera: la entrada del coche y la torre de la antena
  c.hierba(1500, X1 + 0.36, 7.33, -4.84, 4.84, (x, z) => !(x > 5.45 && z > -1.7 && z < 1.9) && Math.hypot(x - 6.35, z + 3.2) > 0.42);
  k.add(rbox(1.85, 0.05, 3.5, 0.02), mat.yeso, act === 4 ? "#d3dce6" : "#a9a69b", { p: [6.4, -0.005, 0.1] }); k.add(rbox(1.85, 0.052, 0.04, 0.004), mat.mate, "#6b685f", { p: [6.4, -0.004, 0.1] });
  k.at({ p: [6.35, 0, -3.2] }, () => {
    const L3: [number, number][] = [[0.2, 0], [-0.1, 0.173], [-0.1, -0.173]], AL = 5.2, acero = "#b9bcb6"; k.add(rbox(0.7, 0.1, 0.7, 0.02), mat.yeso, "#9a978c", { p: [0, 0.02, 0] });
    const e = (y: number) => 1 - (y / AL) * 0.62; L3.forEach(([x, z]) => k.add(tube([[x, 0.05, z], [x * 0.38, AL, z * 0.38]], 0.016, 2, 8), mat.metal, acero)); for (let i = 0; i < 13; i++) { const y0 = 0.1 + i * 0.39, y1 = y0 + 0.39; for (let j = 0; j < 3; j++) { const a = L3[(j + i) % 3], b = L3[(j + i + 1) % 3]; k.add(tube([[a[0] * e(y0), y0, a[1] * e(y0)], [b[0] * e(y1), y1, b[1] * e(y1)]], 0.0075, 2, 6), mat.metal, acero); } }
    k.add(rcyl(0.02, 0.02, 0.7), mat.metal, acero, { p: [0, AL - 0.05, 0] });
  });
  const yagi = new THREE.Group(), yk = new (k.constructor as new () => typeof k)(); yk.add(rbox(2.0, 0.035, 0.035, 0.006), mat.metal, "#d5d2c6", { p: [0, 0, 0] }); [-0.95, -0.35, 0.15, 0.6, 0.95].forEach((x, i) => yk.add(rcyl(0.011, 0.011, 1.9 - i * 0.2, 0.002, 8), mat.metal, "#d5d2c6", { p: [x, 0, -(1.9 - i * 0.2) / 2], r: [Math.PI / 2, 0, 0] })); yagi.add(yk.build()); yagi.position.set(6.35, 5.75, -3.2); dyn.add(yagi); ticks.push((_, t) => (yagi.rotation.y = 0.5 + Math.sin(t * 0.12) * 0.7));
  const roja = glow("#ff3a24", 4), rl = bulb(0.04, [6.35, 5.9, -3.2], roja); ticks.push((_, t) => (rl.visible = t % 1.6 < 0.8));
  k.add(tube([[6.3, 5.1, -3.2], [5.9, 3.9, -3.9], [5.4, 3.6, -4.6]], 0.01, 20, 6), mat.plastico, "#1d1a20");

  spot("radio", "Equipo de radio", [-5.6, -1.75], [-6.5, 1.15, -1.75], [-6.5, 1.1, -1.7], [0.8, 1.0, 2.6], [-3.9, 1.85, -0.1], [-6.4, 1.22, -1.8], 25);
  spot("qsl", "Tarjetas QSL", [-1.25, -3.85], [QX, 2.0, -4.5], [QX, 2.2, -4.45], [1.4, 1.5, 0.25], [0.25, 2.25, -1.1], [QX + 0.08, 2.2, -4.45], 25);
  spot("bike", "Bicicleta", [2.35, -2.25], [BX, 0.7, BZ], [BX, 0.7, BZ], [2.0, 1.3, 0.6], [1.2, 1.55, 0.35], [BX - 0.05, 0.78, BZ], 28);
  return c.fin({ mentor: { p: [-0.6, -0.6], heading: 0.2 }, puerta: { p: [-6.15, 3.45], heading: 1.57 } });
}
