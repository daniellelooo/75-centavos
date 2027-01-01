// Quién es quién: medidas, ropa pintada y todo lo que hace que cada silueta se reconozca de lejos.
import { azar } from "./base";
import type { Ficha, Hueso, Pieza } from "./gente";
import type { Pincel } from "./pintura";

type H = Record<Hueso, Pieza>; type UV = [number, number, number, number];
const TORSO: UV = [0, 0.5, 1, 1], MANGA: UV = [0, 0.25, 0.5, 0.5], PIERNA: UV = [0.5, 0.25, 1, 0.5], FALDA: UV = [0, 0.07, 1, 0.25], W = "#ffffff";
const LADOS = [["I", 1], ["D", -1]] as const;

/** Nuca, cuello, orejas y nariz. La cara la pone la persona. */
function craneo(h: H, f: Ficha, o: { nuca: string; nariz?: [number, number, number]; narizC: string; orejas?: number; cuello?: number }) {
  const { R } = f.m, [ax, ay, az] = f.m.ancho ?? [1.06, 1, 0.98], y = R * 0.9, a: number[][] = []; for (let j = 0; j <= 8; j++) { const t = (j / 8 - 0.5) * Math.PI, c = Math.max(0.001, Math.cos(t)), s = Math.sin(t), g = 1 + 0.045 * Math.exp(-(((s + 0.35) / 0.3) ** 2)); a.push([s * R * ay, c * R * ax * g, c * R * az * g]); }
  h.cab.torno(a, 8, o.nuca, { en: [0, y, 0], tapas: false, arco: [Math.PI / 2, Math.PI * 1.5] }); h.tor.torno([[f.m.torso - 0.05, o.cuello ?? 0.066], [f.m.torso + 0.06, (o.cuello ?? 0.066) * 0.9]], 8, f.rasgos.piel, { tapas: false, en: [0, 0, f.m.joroba ?? 0] });
  const [nw, nh, nd] = o.nariz ?? [0.024, 0.021, 0.03]; h.cab.bola(0, y - R * 0.17, R * az * 0.985, nw, nh, nd, o.narizC, 6, 4); const q = o.orejas ?? 1; if (q) for (const s of [-1, 1]) h.cab.bola(s * R * ax * 1.0, y - R * 0.06, -0.006, 0.02 * q, 0.042 * q, 0.03 * q, f.rasgos.piel, 5, 4);
}
/** Brazos y piernas con ropa; zapatos con suela. */
function miembros(h: H, f: Ficha, o: { manga: string; gm: number; puno?: string; pierna: string; gp: number; zapato: string; suela: string; tacon?: boolean; texM?: boolean; texP?: boolean; hombro?: string; zl?: number }) {
  const { brazo: B, pierna: P } = f.m, g = o.gm, q = o.gp, zl = o.zl ?? 1;
  for (const [s, k] of LADOS) {
    h[`b${s}`].torno([[-B * 0.5 - 0.01, g * 0.82], [-B * 0.3, g * 0.95], [-0.03, g * 1.08], [0.012, g * 0.98], [0.04, g * 0.56], [0.048, g * 0.1]], 8, o.texM ? W : [o.manga, o.manga, o.hombro ?? o.manga], { uv: o.texM ? MANGA : undefined });
    h[`a${s}`].torno([[-B * 0.45, g * 0.7], [-B * 0.41, g * 0.86], [-B * 0.15, g * 0.88], [0.015, g * 0.8]], 7, [o.puno ?? o.manga, o.puno ?? o.manga, o.manga, o.manga]);
    h[`m${s}`].bola(0, -0.042, 0.002, 0.037, 0.052, 0.034, f.rasgos.piel, 6, 5).bola(-k * 0.03, -0.03, 0.022, 0.014, 0.026, 0.015, f.rasgos.piel, 5, 3);
    h[`p${s}`].torno([[-P * 0.48 - 0.01, q * 0.84], [-P * 0.25, q * 0.96], [0.03, q * 1.06]], 7, o.texP ? W : o.pierna, { uv: o.texP ? PIERNA : undefined }); h[`r${s}`].torno([[-P * 0.44, q * 0.8], [-P * 0.2, q * 0.86], [0.01, q * 0.84]], 7, o.texP ? W : o.pierna, { uv: o.texP ? [0.5, 0.25, 1, 0.4] : undefined });
    const b = -P * 0.08, t = o.tacon ? 0.03 : 0; h[`t${s}`].torno([[b, 0.048, 0.1 * zl, 0, 0.034], [b + 0.018, 0.052, 0.106 * zl, 0, 0.034], [b + 0.02, 0.049, 0.101 * zl, 0, 0.033], [b + 0.05 + t, 0.046, 0.08 * zl, 0, 0.02], [b + 0.085 + t, 0.04, 0.048, 0, -0.004]], 9, [o.suela, o.suela, o.zapato, o.zapato, o.zapato]);
  }
}
const cintura = (h: H, rx: number, rz: number, k: string) => h.cad.torno([[-0.075, rx * 0.86, rz * 0.9], [-0.03, rx, rz], [0.05, rx, rz]], 10, k);
const tela = (p: Pincel, x: number, y: number, w: number, hh: number, k: string, luz = "rgba(255,255,255,.14)", som = "rgba(0,0,0,.16)") => { p.r(x, y, w, hh, k); for (let i = 0; i < (w * hh) / 70; i++) p.r(x + Math.floor(p.z() * w), y + Math.floor(p.z() * hh), 1 + Math.floor(p.z() * 3), 1, p.z() < 0.5 ? luz : som); };

// --- Camilo: el practicante. Chaqueta de bloques de color, maletín enorme y audífonos al cuello
const camilo: Ficha = {
  id: "camilo", nombre: "Camilo", voz: { f: 190, v: 1.06 }, m: { pierna: 0.56, torso: 0.42, brazo: 0.5, R: 0.225, hombro: 0.168, cadera: 0.078, escala: 1 },
  rasgos: { piel: "#d99a6c", sombra: "rgba(130,58,38,.42)", rubor: "rgba(226,92,66,.5)", iris: "#5b3118", ceja: "#2a1712", cejaG: 4.4, pecas: true },
  ropa: (p) => {
    tela(p, 0, 0, 128, 64, "#149a9c"); p.r(0, 0, 128, 21, "#d6336c"); p.c.fillStyle = "#f4f1e6"; p.c.beginPath(); p.c.moveTo(0, 20); for (let i = 0; i <= 8; i++) p.c.lineTo(i * 16, i % 2 ? 29 : 20); p.c.lineTo(128, 25); for (let i = 8; i >= 0; i--) p.c.lineTo(i * 16, (i % 2 ? 29 : 20) + 5); p.c.fill();
    p.r(0, 57, 128, 7, "#0c6b70"); for (let x = 0; x < 128; x += 3) p.r(x, 57, 1, 7, "#0a5257"); p.r(63, 0, 2, 58, "#f4f1e6"); p.r(62, 30, 4, 4, "#f2c230"); for (const x of [43, 79]) { p.r(x, 0, 7, 50, "#b9861c"); p.r(x + 1, 0, 2, 50, "#e0ad3a"); } p.r(86, 34, 11, 7, "#f2c230"); p.t("JAM", 91.5, 38, "#1a3b6b", 6);
    tela(p, 0, 64, 64, 32, "#149a9c"); p.r(0, 64, 64, 9, "#d6336c"); p.r(0, 73, 64, 4, "#f4f1e6"); tela(p, 64, 64, 64, 32, "#3c5f9a"); for (const x of [66, 96, 126]) p.r(x, 64, 1, 32, "#284474"); p.r(74, 66, 14, 26, "rgba(255,255,255,.12)"); p.r(104, 66, 14, 26, "rgba(255,255,255,.12)");
  },
  viste: (h, f) => {
    craneo(h, f, { nuca: "#2c1a13", narizC: "#cf8658" }); cintura(h, 0.128, 0.108, "#3c5f9a"); miembros(h, f, { manga: "#149a9c", gm: 0.06, puno: "#0c6b70", pierna: W, gp: 0.073, zapato: "#f2efe4", suela: "#d6336c", texM: true, texP: true, zl: 1.12 });
    h.tor.torno([[-0.065, 0.128, 0.108], [-0.04, 0.15, 0.125], [0.08, 0.158, 0.13], [0.21, 0.168, 0.128], [0.31, 0.17, 0.12], [0.38, 0.12, 0.095], [0.425, 0.075, 0.07]], 12, W, { uv: TORSO }); h.tor.torno([[0.385, 0.098, 0.09], [0.445, 0.092, 0.09]], 10, "#a8234f", { tapas: false });
    h.tor.caja(0, 0.19, -0.205, 0.27, 0.33, 0.15, "#e0a52a").caja(0, 0.335, -0.215, 0.28, 0.07, 0.17, "#b97f16").caja(0, 0.11, -0.295, 0.19, 0.15, 0.05, "#c98f1e").caja(0, 0.17, -0.322, 0.05, 0.02, 0.01, "#f4e7bd"); h.tor.torno([[0.4, 0.118, 0.11], [0.422, 0.122, 0.114]], 10, "#22262c", { arco: [0.5, Math.PI * 2 - 0.5], tapas: false }); for (const s of [-1, 1]) h.tor.bola(s * 0.098, 0.398, 0.085, 0.034, 0.034, 0.03, "#f08a24", 6, 4).bola(s * 0.112, 0.398, 0.1, 0.024, 0.024, 0.02, "#22262c", 6, 4);
    const R = f.m.R, y = R * 0.9, z = azar(8), C = ["#3b2318", "#2c1a13", "#4a2d1e", "#33201a"]; const rizo = (a: number, e: number, k: number, r = 0.07) => { const q = R * k; h.cab.bola(Math.sin(a) * Math.cos(e) * q, y + Math.sin(e) * q, Math.cos(a) * Math.cos(e) * q, r * (0.9 + z() * 0.25), r * (0.85 + z() * 0.25), r * (0.9 + z() * 0.2), C[Math.floor(z() * 4)], 6, 4); };
    for (let i = 0; i < 7; i++) rizo(-0.95 + i * 0.316, 0.76 + (i % 2) * 0.1, 1.06, 0.058); for (let i = 0; i < 9; i++) rizo(i * 0.7 + 0.2, 1.05 + (i % 2) * 0.16, 1.14, 0.078); rizo(0, 1.5, 1.2, 0.085); for (let i = 0; i < 9; i++) rizo(1.35 + i * 0.45, 0.52 + (i % 2) * 0.13, 1.1, 0.075); for (let i = 0; i < 8; i++) rizo(1.62 + i * 0.43, 0.1 + (i % 2) * 0.12, 1.06, 0.07); for (let i = 0; i < 6; i++) rizo(1.95 + i * 0.47, -0.28, 1.0, 0.062);
  },
};

// --- Doña Beatriz: la jefe. Ruana roja, permanente grande y gafas de gato
const beatriz: Ficha = {
  id: "beatriz", nombre: "Doña Beatriz", voz: { f: 205, v: 0.95 }, faldon: true, m: { pierna: 0.52, torso: 0.43, brazo: 0.47, R: 0.218, hombro: 0.108, cadera: 0.066, escala: 1, ancho: [1.07, 1.02, 0.98] },
  rasgos: { piel: "#e8b48e", sombra: "rgba(150,66,52,.38)", rubor: "rgba(224,84,84,.5)", iris: "#3f5a2c", ceja: "#6b2f1e", cejaG: 2.8, labio: "#c02638", pestanas: true, lentes: { tipo: "gato", c: "#7c1f4a" }, arrugas: 1, lunar: true, ojo: [9.6, 11.6], bocaW: 11 },
  ropa: (p) => {
    tela(p, 0, 0, 128, 64, "#b9202c", "rgba(255,160,130,.3)", "rgba(60,0,10,.3)"); for (const y of [40, 46]) { p.r(0, y, 128, 2, "#f0e2c4"); p.r(0, y + 2, 128, 1, "#5c0f18"); } for (let x = 0; x < 128; x += 8) { p.r(x + 2, 51, 4, 4, "#f0b43c"); p.r(x + 3, 50, 2, 6, "#f0b43c"); } p.r(0, 60, 128, 4, "#7c1220"); p.r(62, 0, 4, 64, "#7c1220"); p.r(0, 0, 128, 3, "#7c1220");
    tela(p, 0, 96, 128, 23, "#4a4f63"); for (let x = 4; x < 128; x += 12) p.r(x, 96, 1, 23, "#363a4b");
  },
  viste: (h, f) => {
    craneo(h, f, { nuca: "#7d3a22", narizC: "#dfa07a", nariz: [0.017, 0.015, 0.022], orejas: 0 }); miembros(h, f, { manga: "#8f1722", gm: 0.046, puno: "#fff8e8", pierna: "#5b4650", gp: 0.05, zapato: "#7c1f4a", suela: "#3d0f26", tacon: true, zl: 0.9 });
    h.cad.torno([[-0.33, 0.15, 0.125], [-0.16, 0.152, 0.128], [0.0, 0.14, 0.118], [0.06, 0.118, 0.1]], 11, W, { uv: FALDA }); const pico = (t: number, j: number) => 1 + [0.1, 0.06, 0.02, 0, 0, 0][j] * Math.cos(4 * t + Math.PI);
    h.tor.torno([[-0.07, 0.262, 0.212], [0.06, 0.24, 0.195], [0.2, 0.222, 0.176], [0.31, 0.196, 0.154], [0.385, 0.128, 0.11], [0.44, 0.082, 0.078]], 14, W, { uv: TORSO, onda: pico, tapas: false }); for (let i = 0; i < 22; i++) { const t = (i / 22) * 6.2832, w = pico(t, 0), x = Math.sin(t) * 0.262 * w, z = Math.cos(t) * 0.212 * w; h.tor.caja(x, -0.092, z, 0.018, 0.05, 0.01, i % 2 ? "#f0e2c4" : "#b9202c", undefined, 0, t); }
    const R = f.m.R, y = R * 0.9, z = azar(5), C = ["#8c4226", "#7d3a22", "#a3532f", "#934a2a"]; const b = (a: number, e: number, k: number, r: number) => { const q = R * k; h.cab.bola(Math.sin(a) * Math.cos(e) * q, y + Math.sin(e) * q, Math.cos(a) * Math.cos(e) * q, r * 1.05, r * 0.92, r, C[Math.floor(z() * 4)], 6, 5); };
    b(0, 1.5, 1.14, 0.13); for (let i = 0; i < 6; i++) b(-0.9 + i * 0.36, 0.84 + (i % 2) * 0.06, 1.08, 0.072); for (let i = 0; i < 8; i++) b(1.3 + i * 0.53, 0.72, 1.16, 0.115); for (let i = 0; i < 8; i++) b(1.38 + i * 0.5, 0.18, 1.2, 0.112); for (let i = 0; i < 8; i++) b(1.42 + i * 0.49, -0.32, 1.16, 0.1); for (let i = 0; i < 6; i++) b(1.75 + i * 0.5, -0.74, 1.05, 0.08); for (const s of [-1, 1]) h.cab.bola(s * R * 1.06, y - R * 0.44, 0.06, 0.018, 0.022, 0.014, "#ffd34a", 5, 4);
  },
};

// --- Wilson: alto, encorvado, calvo y con bigote. Las tarjetas perforadas en el bolsillo
const wilson: Ficha = {
  id: "wilson", nombre: "Wilson", voz: { f: 118, v: 0.9 }, m: { pierna: 0.63, torso: 0.47, brazo: 0.56, R: 0.214, hombro: 0.158, cadera: 0.075, escala: 1.02, joroba: 0.05, ancho: [1.03, 1.07, 1] },
  rasgos: { piel: "#c98d66", sombra: "rgba(110,50,34,.42)", rubor: "rgba(206,86,58,.42)", iris: "#4a2c1a", ceja: "#5d5048", cejaG: 5.2, cejaL: 12, lentes: { tipo: "cuadrado", c: "#2a1f1c" }, arrugas: 1, bocaY: 97, bocaW: 9, ojoY: 61, ojo: [9, 11] },
  ropa: (p) => {
    tela(p, 0, 0, 128, 64, "#a8742c", "rgba(255,220,150,.22)", "rgba(60,30,0,.24)"); for (let x = 0; x < 128; x += 4) p.r(x, 0, 1, 64, "rgba(70,36,6,.22)"); p.c.fillStyle = "#e9ecf0"; p.c.beginPath(); p.c.moveTo(50, 0); p.c.lineTo(78, 0); p.c.lineTo(66, 42); p.c.lineTo(62, 42); p.c.fill(); p.c.fillStyle = "#0f6d6a"; p.c.beginPath(); p.c.moveTo(61, 1); p.c.lineTo(67, 1); p.c.lineTo(68.5, 32); p.c.lineTo(64, 39); p.c.lineTo(59.5, 32); p.c.fill(); for (let y = 6; y < 34; y += 7) p.r(61, y, 6, 2, "#f2c230"); p.r(62, 41, 4, 23, "#7d5218"); for (const y of [45, 53, 60]) p.r(66, y, 3, 3, "#3b2408"); p.r(0, 58, 128, 6, "#8a5c1e"); p.r(78, 20, 15, 2, "#7d5218"); p.r(30, 40, 16, 2, "#7d5218"); p.r(82, 40, 16, 2, "#7d5218");
    tela(p, 64, 64, 64, 32, "#5a5f66"); p.r(80, 64, 1, 32, "#44484e"); p.r(112, 64, 1, 32, "#44484e");
  },
  viste: (h, f) => {
    craneo(h, f, { nuca: "#c98d66", narizC: "#bd7450", nariz: [0.034, 0.03, 0.044], orejas: 1.25 }); cintura(h, 0.13, 0.115, "#5a5f66"); miembros(h, f, { manga: "#a8742c", gm: 0.054, puno: "#8a5c1e", pierna: W, gp: 0.066, zapato: "#5a3018", suela: "#2b170c", texP: true, zl: 1.18 });
    h.tor.torno([[-0.07, 0.134, 0.125, 0, 0.006], [0.02, 0.15, 0.148, 0, 0.018], [0.13, 0.155, 0.155, 0, 0.022], [0.26, 0.158, 0.135, 0, 0.02], [0.37, 0.15, 0.115, 0, 0.03], [0.43, 0.105, 0.09, 0, 0.042], [0.47, 0.064, 0.062, 0, 0.05]], 12, W, { uv: TORSO }); h.tor.caja(0.088, 0.345, 0.147, 0.062, 0.05, 0.012, "#f0dfae", undefined, -0.2).caja(0.078, 0.36, 0.144, 0.05, 0.04, 0.01, "#e0c98c", undefined, -0.2, 0, 0.1);
    const R = f.m.R, y = R * 0.9; for (let i = 0; i < 9; i++) { const a = 1.32 + i * 0.398; h.cab.bola(Math.sin(a) * R * 1.03, y - R * 0.08 + Math.sin(i * 2.1) * 0.008, Math.cos(a) * R * 1.0, 0.05, 0.062, 0.045, ["#6b5f56", "#7d7168", "#5d5048"][i % 3], 6, 4); } for (const s of [-1, 1]) h.cab.bola(s * 0.032, y - R * 0.375, R * 0.99, 0.042, 0.023, 0.026, "#5d5048", 7, 4).bola(s * 0.07, y - R * 0.43, R * 0.925, 0.03, 0.018, 0.022, "#5d5048", 6, 4);
  },
};

// --- Don Hernando: el vigilante. Ancho, de gorra, con los buñuelos en la mano
const hernando: Ficha = {
  id: "hernando", nombre: "Don Hernando", voz: { f: 128, v: 1 }, m: { pierna: 0.5, torso: 0.46, brazo: 0.48, R: 0.228, hombro: 0.2, cadera: 0.092, escala: 1.02, ancho: [1.13, 0.99, 1] },
  rasgos: { piel: "#b97a50", sombra: "rgba(96,40,24,.44)", rubor: "rgba(208,72,50,.55)", iris: "#3a2012", ceja: "#1f1411", cejaG: 5.6, cejaL: 10, barba: "rgba(60,44,44,.28)", bocaW: 14, ojo: [9.4, 11.4] },
  ropa: (p) => {
    tela(p, 0, 0, 128, 64, "#24365c"); p.r(0, 55, 128, 6, "#15181f"); p.r(58, 54, 12, 8, "#d9b24a"); p.r(61, 56, 6, 4, "#15181f"); p.r(63, 0, 2, 54, "#1a2744"); for (const y of [35, 46]) p.r(62.5, y, 3, 3, "#d9b24a"); p.r(40, 16, 15, 2, "#1a2744"); p.r(73, 16, 15, 2, "#1a2744"); p.r(40, 18, 15, 11, "#2c426e"); p.r(73, 18, 15, 11, "#2c426e"); p.c.fillStyle = "#f0c94c"; p.c.beginPath(); p.c.moveTo(75, 7); p.c.lineTo(86, 7); p.c.lineTo(85, 13); p.c.lineTo(80.5, 16); p.c.lineTo(76, 13); p.c.fill(); p.c.fillStyle = "#14171d"; p.c.beginPath(); p.c.moveTo(60, 0); p.c.lineTo(68, 0); p.c.lineTo(66, 5); p.c.lineTo(67.5, 24); p.c.lineTo(64, 29); p.c.lineTo(60.5, 24); p.c.lineTo(62, 5); p.c.fill();
    tela(p, 64, 64, 64, 32, "#1d2b4a"); p.r(80, 64, 2, 32, "#d9b24a"); p.r(112, 64, 2, 32, "#d9b24a");
  },
  viste: (h, f) => {
    craneo(h, f, { nuca: "#1f1411", narizC: "#aa6238", nariz: [0.034, 0.028, 0.036], orejas: 1.1, cuello: 0.085 }); cintura(h, 0.168, 0.15, "#1d2b4a"); miembros(h, f, { manga: "#24365c", gm: 0.066, puno: "#1a2744", pierna: W, gp: 0.082, zapato: "#17181c", suela: "#0b0b0d", texP: true, zl: 1.15 });
    h.tor.torno([[-0.07, 0.172, 0.158, 0, 0.004], [0.04, 0.2, 0.198, 0, 0.02], [0.15, 0.205, 0.198, 0, 0.018], [0.27, 0.2, 0.165, 0, 0.006], [0.37, 0.18, 0.125], [0.43, 0.12, 0.1], [0.47, 0.084, 0.08]], 13, W, { uv: TORSO }); for (const s of [-1, 1]) h.tor.caja(s * 0.15, 0.408, 0, 0.09, 0.02, 0.11, "#d9b24a", undefined, 0, 0, -s * 0.35); h.tor.caja(0.17, 0.0, 0.1, 0.05, 0.08, 0.03, "#0e0f12").caja(0.17, 0.035, 0.118, 0.034, 0.018, 0.004, "#9ee27c");
    const R = f.m.R, y = R * 0.9; h.cab.torno([[R * 0.3, R * 1.16, R * 1.06], [R * 0.56, R * 1.17, R * 1.07]], 14, "#15181f", { en: [0, y, 0], tapas: false }).torno([[R * 0.54, R * 1.18, R * 1.08], [R * 0.86, R * 1.4, R * 1.34], [R * 1.02, R * 1.36, R * 1.3], [R * 1.12, R * 0.7, R * 0.66]], 14, ["#24365c", "#2c426e", "#2c426e", "#324a7a"], { en: [0, y + 0.004, -0.008] }).torno([[R * 0.33, R * 1.14, R * 1.05], [R * 0.2, R * 1.24, R * 1.52]], 8, ["#0e0f12", "#23262e"], { en: [0, y, 0], arco: [-0.95, 0.95], tapas: false }).caja(0, y + R * 0.72, R * 1.25, 0.06, 0.062, 0.02, "#f0c94c", undefined, 0.3);
  },
};

// --- Doña Rosalba: chiquita, sombrero de fieltro, pañolón y cartera enorme. Cien años menos un día
const rosalba: Ficha = {
  id: "rosalba", nombre: "Doña Rosalba", voz: { f: 262, v: 0.86 }, faldon: true, m: { pierna: 0.36, torso: 0.36, brazo: 0.38, R: 0.208, hombro: 0.09, cadera: 0.055, escala: 1, joroba: 0.03, ancho: [1.08, 0.98, 0.98] },
  rasgos: { piel: "#e2b18c", sombra: "rgba(140,70,54,.4)", rubor: "rgba(232,96,104,.62)", iris: "#6b4a2e", ceja: "#d8d2cc", cejaG: 2.8, cejaL: 9, labio: "#b8474e", lentes: { tipo: "redondo", c: "#c79a3a" }, arrugas: 2, ojo: [8.4, 9.8], sep: 20, bocaW: 10, bocaY: 92 },
  ropa: (p) => {
    tela(p, 0, 0, 128, 64, "#5b2a78", "rgba(214,160,255,.25)", "rgba(20,0,40,.3)"); for (let i = 0; i < 30; i++) { const x = (i * 37) % 128, y = 8 + ((i * 23) % 44), k = ["#f06aa0", "#f5c542", "#f08a5a"][i % 3]; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) p.r(x + a, y + b, 2, 2, k); p.r(x, y, 2, 2, "#fff6d8"); p.r(x + 4, y + 2, 3, 1, "#58a06a"); } p.r(0, 56, 128, 3, "#f5c542"); p.r(0, 60, 128, 4, "#3c1854"); p.r(60, 0, 8, 64, "#3c1854"); p.r(62, 14, 4, 4, "#ffd34a");
    tela(p, 0, 96, 128, 23, "#274c4a"); for (let x = 3; x < 128; x += 9) for (let y = 98; y < 118; y += 7) p.r(x + ((y / 7) % 2 ? 4 : 0), y, 2, 2, "#8fc4a8");
  },
  viste: (h, f) => {
    craneo(h, f, { nuca: "#efece6", narizC: "#d6946e", nariz: [0.026, 0.022, 0.032], orejas: 1.05 }); miembros(h, f, { manga: "#274c4a", gm: 0.042, puno: "#f0e6d2", pierna: "#6b5a52", gp: 0.044, zapato: "#2a1f24", suela: "#120c0f", zl: 0.82 });
    h.cad.torno([[-0.315, 0.178, 0.155], [-0.16, 0.16, 0.14], [0.0, 0.136, 0.12], [0.06, 0.11, 0.1]], 12, W, { uv: FALDA }); const pico = (t: number, j: number) => 1 + [0.12, 0.07, 0.02, 0, 0][j] * Math.cos(t + Math.PI);
    h.tor.torno([[-0.05, 0.208, 0.18, 0, 0.005], [0.08, 0.196, 0.168, 0, 0.008], [0.2, 0.164, 0.14, 0, 0.012], [0.3, 0.112, 0.1, 0, 0.022], [0.365, 0.07, 0.068, 0, 0.03]], 13, W, { uv: TORSO, onda: pico, tapas: false }); for (let i = 0; i < 20; i++) { const t = (i / 20) * 6.2832, w = pico(t, 0); h.tor.caja(Math.sin(t) * 0.208 * w, -0.075, Math.cos(t) * 0.18 * w + 0.005, 0.014, 0.05, 0.008, i % 2 ? "#f5c542" : "#8b4bb0", undefined, 0, t); }
    const R = f.m.R, y = R * 0.9, C = ["#f6f3ee", "#e6e1da", "#eeeae3"]; for (let i = 0; i < 6; i++) { const a = -0.92 + i * 0.37; h.cab.bola(Math.sin(a) * R * 0.94, y + R * 0.58, Math.cos(a) * R * 0.86, 0.055, 0.04, 0.046, C[i % 3], 6, 4); } for (let i = 0; i < 9; i++) { const a = 1.3 + i * 0.46; h.cab.bola(Math.sin(a) * R * 1.04, y + R * (i % 2 ? 0.28 : 0.1), Math.cos(a) * R * 0.98, 0.06, 0.07, 0.055, C[i % 3], 6, 4); } h.cab.bola(0, y + R * 0.15, -R * 1.22, 0.085, 0.08, 0.07, "#f6f3ee", 8, 6);
    h.cab.torno([[0, R * 1.3, R * 1.24], [0.012, R * 1.32, R * 1.26], [0.018, R * 0.86, R * 0.84]], 14, ["#23302f", "#2f4341", "#2f4341"], { en: [0, y + R * 0.72, -0.004], tapas: false }).torno([[0, R * 0.86, R * 0.84], [0.03, R * 0.86, R * 0.84], [0.032, R * 0.84, R * 0.82], [0.085, R * 0.78, R * 0.76], [0.11, R * 0.5, R * 0.48], [0.1, 0.01, 0.01]], 14, ["#b8336a", "#b8336a", "#2f4341", "#3a524f", "#3a524f", "#2f4341"], { en: [0, y + R * 0.78, -0.004], tapas: false }).caja(R * 0.83, y + R * 1.08, 0.02, 0.012, 0.12, 0.034, "#f5c542", undefined, 0, 0, -0.35).caja(R * 0.87, y + R * 1.02, 0.045, 0.01, 0.09, 0.026, "#f08a5a", undefined, 0.25, 0, -0.5);
  },
};
export const ELENCO: Record<string, Ficha> = { camilo, beatriz, wilson, hernando, rosalba };
