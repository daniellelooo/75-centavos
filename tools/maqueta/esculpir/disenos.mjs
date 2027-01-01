// Los seis personajes. Medidas en espacio de figura: suelo en y = 0, mira hacia +z, brazos caídos.
// Rasgos, pelo y ropa salen de tools/art/portraits.py.
import { aro, caja, cinta, clamp, elip, paso, pegar, Pieza, secciones, tramo } from "./arcilla.mjs";

// huesos: 0 cuerpo · 1 cabeza · 2-4 brazo izquierdo · 5-7 derecho · 8-9 pierna izquierda · 10-11 derecha · 12-13 trenzas · 14-15 cejas · 16 pecho (sale solo del 0, por altura) · 17-18 pies
export const HOMBRO = 0.782, CADERA = 0.38, RODILLA = 0.21, CUELLO = 0.87, CY = 1.15;
const CR = [0, 1.17, -0.01], RR = [0.262, 0.25, 0.25], craneo = elip(CR, RR), CABEZA = () => [[1, 1]], CUERPO = (q) => { const k = 0.55 * paso(0.45, 0.35, q[1]), l = paso(-0.05, 0.05, q[0]); return [[0, 1 - k], [8, k * l], [10, k * (1 - l)]]; }; // el borde de la ropa acompaña al muslo
/** Punto sobre la cabeza: a = giro (0 delante), e = altura en radianes, k = separación. */
const cab = (a, e, k = 1.1) => [CR[0] + Math.sin(a) * Math.cos(e) * RR[0] * k, CR[1] + Math.sin(e) * RR[1] * k, CR[2] + Math.cos(a) * Math.cos(e) * RR[2] * k];
const S = [1, -1];
const TELA = 2, CARA = 1;

function cabeza(o) {
  const p = new Pieza("cabeza", { color: o.tono, tris: 2600, paso: 0.0065, tipo: CARA, brillo: 0.55, hueso: (q) => { const t = paso(0.82, 0.89, q[1]); return [[1, t], [0, 1 - t]]; } });
  const m = o.mand; p.mas(craneo).mas(elip([0, m[3] ?? 1.045, m[4] ?? 0.03], m.slice(0, 3)), 0.1);
  for (const s of S) p.mas(elip([s * (o.mejX ?? 0.12), 1.07, 0.125], [0.085, 0.075, 0.085].map((v) => v * (o.mej ?? 1))), 0.07);
  p.mas(tramo([0, 0.78, -0.012], [0, 0.96, -0.012], o.cuello ?? 0.055), 0.035);
  if (o.ceno) p.mas(elip([0, 1.205, 0.2], [0.15, 0.022, 0.035]), 0.05);
  // la nariz sale de la cara, no va pegada encima
  const n = o.nariz; p.mas(tramo([0, 1.115, 0.232], [0, n[1], n[2]], 0.012, n[0] * 0.7), 0.045).mas(elip([0, n[1], n[2] + 0.004], [n[0] * (n[3] ?? 1), n[0] * 0.85, n[0]]), 0.018);
  if (n[4]) for (const s of S) p.mas(elip([s * n[0] * 0.85, n[1] - 0.004, n[2] - 0.012], [n[0] * 0.55, n[0] * 0.5, n[0] * 0.6]), 0.012);
  const g = o.oreja ?? 1;
  for (const s of S) p.mas(elip([s * (o.orejaX ?? 0.262), 1.105, -0.005], [0.024 * g, 0.052 * g, 0.036 * g], [0, s * 0.35, -s * 0.18]), 0.02).menos(elip([s * ((o.orejaX ?? 0.262) + 0.026 * g), 1.11, 0.012], [0.014 * g, 0.03 * g, 0.019 * g], [0, s * 0.35, -s * 0.18]), 0.012, o.dentro);
  return p;
}
/** Base del pelo: el cráneo algo más grande, con la ventana de la cara y las orejas abiertas. */
function pelo(o) {
  const p = new Pieza("pelo", { color: o.color, tris: o.tris ?? 3600, paso: 0.0055, brillo: o.brillo ?? 0.6, hueso: o.hueso ?? CABEZA });
  const k = o.k ?? 1.07; p.mas(elip([CR[0], CR[1] + 0.004, CR[2] - 0.004], RR.map((v) => v * k)));
  p.menos(elip([0, o.frente ?? 1.03, 0.27], [o.ancho ?? 0.236, (o.linea ?? 1.235) - (o.frente ?? 1.03), 0.265]), 0.015);
  p.menos(caja([0, (o.nuca ?? 1.0) - 0.3, 0.1], [1, 0.6, 1.2], 0.02), 0.03);
  if (o.orejas !== false) for (const s of S) p.menos(elip([s * 0.28, 1.09, 0.03], [0.07, 0.075, 0.07]), 0.02);
  return p;
}
const mecha = (P, w, h = 0.024, s = 3, n = 14) => cinta(P, w, h, craneo, { n, surcos: s });
const gafas = (o) => {
  const p = new Pieza("gafas", { color: o.color, tris: 1500, paso: 0.0036, brillo: 0.22, hueso: CABEZA }), f = (x) => x * x * 1.7, z = o.z ?? 0.272, y = o.y ?? 1.116;
  for (const s of S) p.mas(aro([s * 0.1, y, z], o.w, o.h, o.e, o.r, f), 0.004).mas(cinta([[s * (0.1 + o.w), y + 0.012, z - f(0.1 + o.w)], [s * 0.245, y + 0.012, 0.13], [s * 0.274, y + 0.006, 0.02]], o.r * 0.9, o.r * 0.9, null, { n: 10 }), 0.006);
  return p.mas(cinta([[-0.1 + o.w, y + 0.012, z - 0.001], [0, y + 0.022, z + 0.004], [0.1 - o.w, y + 0.012, z - 0.001]], o.r, o.r, null, { n: 8 }), 0.006);
};

// ---- brazos: solo el izquierdo; el derecho es su espejo
const pesoBrazo = (q) => { const y = q[1] - HOMBRO, a = paso(-0.23, -0.14, y), m = paso(-0.345, -0.385, y); return [[2, a], [3, (1 - a) * (1 - m)], [4, (1 - a) * m]]; };
function mano(o) {
  const x = o.sx, y = HOMBRO - 0.365, g = o.mano ?? 1, p = new Pieza("mano", { color: o.tono, tris: 1100, paso: 0.004, brillo: 0.55, espejo: true, hueso: pesoBrazo });
  const v = o.brazo ?? 0.034; p.mas(tramo([x, HOMBRO - (o.desde ?? 0.3), 0], [x, y, 0], o.desde ? v * 1.25 : v, v * 0.88));
  p.mas(elip([x, y - 0.04 * g, 0.002], [0.026 * g, 0.044 * g, 0.039 * g]), 0.02);
  for (let k = 0; k < 4; k++) { const z = (0.028 - k * 0.0185) * g, l = [0.036, 0.043, 0.039, 0.03][k] * g; p.mas(cinta([[x + 0.002, y - 0.06 * g, z], [x + 0.001, y - 0.066 * g - l * 0.55, z * 1.04], [x - 0.012 * g, y - 0.066 * g - l, z * 0.98]], [0.0125 * g, 0.0128 * g, 0.0098 * g], [0.0125 * g, 0.0128 * g, 0.0098 * g], null, { n: 6 }), 0.006); }
  p.mas(cinta([[x - 0.006, y - 0.018 * g, 0.026 * g], [x - 0.012, y - 0.04 * g, 0.049 * g], [x - 0.016, y - 0.064 * g, 0.054 * g]], [0.0145 * g, 0.014 * g, 0.0105 * g], [0.0145 * g, 0.014 * g, 0.0105 * g], null, { n: 6 }), 0.014);
  return p;
}
const pliegues = (x, a) => (px, y, z) => { const r = y - HOMBRO; return a * Math.sin(r * 95 + Math.atan2(px - x, z) * 1.5) * Math.exp(-(((r + 0.19) / 0.06) ** 2)); };
function manga(o) { // larga
  const x = o.sx, w = o.w ?? 1, p = new Pieza("manga", { color: o.color, tris: 1200, paso: 0.0062, brillo: o.brillo ?? 0.92, tipo: o.tipo ?? 0, uv: o.uv, espejo: true, hueso: pesoBrazo });
  p.mas(tramo([x - 0.012, HOMBRO - 0.034, 0], [x, HOMBRO - 0.19, 0], 0.052 * w, 0.05 * w)).mas(tramo([x, HOMBRO - 0.19, 0], [x, HOMBRO - 0.325, 0], 0.05 * w, 0.045 * w), 0.02).mas(elip([x - 0.06, HOMBRO - 0.022, 0], [0.085, 0.043, 0.06 * w], [0, 0, -0.42]), 0.035);
  return p.relieve(pliegues(x, 0.0035));
}
const puno = (o) => new Pieza("puno", { color: o.color, tris: 260, paso: 0.0055, brillo: 0.9, espejo: true, hueso: pesoBrazo }).mas(secciones([[HOMBRO - 0.362, 0.043 * (o.w ?? 1), 0.046 * (o.w ?? 1)], [HOMBRO - 0.322, 0.047 * (o.w ?? 1), 0.05 * (o.w ?? 1)]], 0.008, o.sx)).relieve(o.canale ? (x, y, z) => 0.0014 * Math.cos(Math.atan2(x - o.sx, z) * 18) : null);
function mangaCorta(o) {
  const x = o.sx, w = o.w ?? 1, f = HOMBRO - o.hasta, p = new Pieza("manga", { color: o.color, tris: 900, paso: 0.0062, brillo: 0.92, tipo: o.tipo ?? 0, uv: o.uv, espejo: true, hueso: pesoBrazo });
  p.mas(tramo([x - 0.012, HOMBRO - 0.034, 0], [x, f + 0.035, 0], (o.hombro ?? 0.054) * w, (o.boca ?? 0.06) * w)).mas(elip([x - 0.06, HOMBRO - 0.022, 0], [0.085, 0.043, 0.062 * w], [0, 0, -0.42]), 0.035).menos(caja([x, f - 0.1, 0], [0.4, 0.2, 0.4], 0.004), 0.012); return p.relieve(pliegues(x, 0.002));
}
const vuelta = (o) => new Pieza("vuelta", { color: o.color, tris: 300, paso: 0.0055, brillo: 0.9, espejo: true, hueso: pesoBrazo }).mas(secciones([[HOMBRO - o.hasta - 0.012, o.r, o.r * 1.04], [HOMBRO - o.hasta + 0.016, o.r * 1.02, o.r * 1.06]], 0.007, o.sx));

// ---- piernas y zapatos, también en espejo
const pesoPierna = (q) => { const c = paso(0.31, 0.4, q[1]) * 0.94, a = paso(0.17, 0.25, q[1]); const f = paso(0.1, 0.062, q[1]); return [[0, c], [8, (1 - c) * a], [9, (1 - c) * (1 - a) * (1 - f)], [17, (1 - c) * (1 - a) * f]]; };
function pantalon(o) {
  const x = o.lx, w = o.w ?? 1, p = new Pieza("pantalon", { color: o.color, tris: 1000, paso: 0.0068, brillo: 0.88, espejo: true, hueso: pesoPierna });
  p.mas(tramo([x * 0.88, 0.362, 0], [x, 0.21, 0.004], 0.076 * w, 0.068 * w)).mas(tramo([x, 0.21, 0.004], [x, 0.105, -0.002], 0.066 * w, 0.064 * w), 0.02).menos(caja([x, -0.03, 0], [0.5, 0.2, 0.5], 0.004), 0.014).relieve((px, y, z) => 0.003 * Math.sin(y * 105 + Math.atan2(px - x, z) * 1.3) * Math.exp(-(((y - 0.115) / 0.045) ** 2)));
  return p;
}
const dobladillo = (o) => new Pieza("dobladillo", { color: o.color, tris: 300, paso: 0.006, brillo: 0.88, espejo: true, hueso: () => [[9, 1]] }).mas(secciones([[0.068, 0.069 * o.w, 0.072 * o.w], [0.104, 0.071 * o.w, 0.074 * o.w]], 0.009, o.lx));
function zapato(o) {
  const x = o.lx, g = [0, 0.13, 0], p = new Pieza("zapato", { color: o.color, tris: 800, paso: 0.0055, brillo: 0.3, espejo: true, hueso: () => [[17, 1]] });
  p.mas(elip([x + 0.008, 0.042, 0.066], [0.058, 0.044, 0.066], g)).mas(elip([x, 0.05, -0.012], [0.05, 0.05, 0.056]), 0.04).mas(tramo([x, 0.055, -0.01], [x, 0.092, -0.012], 0.045, 0.04), 0.03);
  p.menos(caja([x, -0.1, 0], [0.4, 0.236, 0.6], 0.004), 0.004).mas(secciones([[0.002, 0.057, 0.106, 0.034, 2.6], [0.019, 0.06, 0.109, 0.034, 2.6]], 0.005, x + 0.003), 0.002, o.suela ?? "#241814");
  if (o.puntera) p.mas(elip([x + 0.01, 0.034, 0.088], [0.054, 0.034, 0.05], g), 0.004, o.puntera);
  for (const z of [0.03, 0.05]) p.mas(cinta([[x - 0.026, 0.083 - (z - 0.03) * 0.5, z], [x, 0.094 - (z - 0.03) * 0.6, z + 0.004], [x + 0.03, 0.083 - (z - 0.03) * 0.5, z]], 0.0052, 0.005, null, { n: 5 }), 0.002, o.cordon ?? "#e6d6b2");
  return p;
}

// ---- ropa del tronco
const tronco = (nombre, color, sec, o = {}) => new Pieza(nombre, { color, tris: 1500, paso: 0.0065, brillo: 0.92, hueso: CUERPO, ...o }).mas(secciones(sec, o.borde ?? 0.012));
const pinza = (abajo, abre) => (x, y, z) => Math.max(Math.abs(x) * Math.cos(abre) - (y - abajo) * Math.sin(abre), 0.02 - z); // escote en pico
const pieza = (nombre, color, o = {}) => new Pieza(nombre, { color, tris: 500, paso: 0.0045, brillo: 0.6, hueso: CUERPO, ...o });
function cuelloCamisa(sobre, color, o = {}) {
  const p = pieza("cuello", color, { tris: 700, brillo: 0.75 }), a = o.a ?? 1, y = o.y ?? 0.872;
  for (const s of S) p.mas(cinta([[0, y + 0.012, -0.066 * a], [s * 0.052 * a, y + 0.01, -0.036 * a], [s * 0.066 * a, y, 0.022], [s * 0.044 * a, y - 0.018, 0.074 * a], [s * 0.05 * a, y - 0.06, 0.098 * a]], [0.02, 0.022, 0.024, 0.026, 0.006], 0.0075, sobre, { n: 18 }), 0.004);
  return p;
}
function corbata(sobre, color, abajo, arriba = 0.835) {
  const P = [0, 0.25, 0.5, 0.75, 1].map((t) => pegar(sobre, [0, arriba - (arriba - abajo) * t, 0], "delante", 0.006));
  return pieza("corbata", color, { brillo: 0.5, tris: 420 }).mas(cinta(P, [0.013, 0.018, 0.023, 0.028, 0.003], 0.0065, sobre, { n: 18 })).mas(elip([P[0][0], P[0][1] + 0.002, P[0][2] + 0.004], [0.02, 0.018, 0.014]), 0.005);
}
const boton = (p, sobre, x, y, r, color) => p.mas(elip(pegar(sobre, [x, y, 0], "delante", 0.004), [r, r, r * 0.55]), 0.001, color);
/** Tejido que da la vuelta al cuerpo: x repite cada tanto, con costura por detrás. */
const envuelve = (cx, r, tam) => (q) => [(Math.atan2(q[0] - cx, q[2]) * r) / tam, q[1] / tam, (Math.PI * 2 * r) / tam];

/** Cuerpo delgado con jersey de pico, camisa y pantalón. */
function lana(d) {
  const o = { lana: "#80553a", rib: "#5e3c28", camisa: "#f6ecd6", corbata: "#a8322f", pantalon: "#3a3f5c", vuelta: "#444a6b", zapato: "#6b3a20", sx: 0.168, lx: 0.079, ...d }, { sx, lx, tono } = o;
  const sec = [[0.345, 0.147, 0.112], [0.42, 0.15, 0.116], [0.55, 0.151, 0.118], [0.68, 0.167, 0.12], [0.76, 0.162, 0.106], [0.822, 0.108, 0.082], [0.862, 0.064, 0.06]];
  const J = tronco("jersey", o.lana, sec, { tris: 1700 }).menos(pinza(0.655, 0.42), 0.012), C = tronco("camisa", o.camisa, sec.map(([y, a, b]) => [y + 0.004, a - 0.009, b - 0.009]), { tris: 700, brillo: 0.75 });
  J.relieve((x, y, z) => 0.0022 * Math.sin(y * 80 + Math.atan2(x, z) * 2) * Math.exp(-(((y - 0.43) / 0.05) ** 2)));
  const V = pieza("ribete", o.rib, { brillo: 0.92, tris: 900 }), full = secciones(sec);
  for (const s of S) V.mas(cinta([[s * 0.0, 0.655], [s * 0.034, 0.735], [s * 0.066, 0.805], [s * 0.076, 0.845]].map(([x, y]) => pegar(full, [x, y, 0], "delante", 0.002)).concat([[s * 0.07, 0.868, -0.015], [0, 0.872, -0.064]]), 0.0125, 0.0085, full, { n: 26 }), 0.004);
  V.mas(secciones([[0.333, 0.152, 0.118], [0.374, 0.156, 0.121]], 0.009), 0.002);
  return [J, C, V, ...(o.corbata ? [corbata(C.f, o.corbata, 0.68)] : []), cuelloCamisa(C.f, o.cuello ?? "#fbf3e0"), manga({ sx, color: o.mangas ?? o.lana }), puno({ sx, color: o.puno ?? o.rib, canale: true }), mano({ sx, tono }),
    tronco("cadera", o.pantalon, [[0.27, 0.1, 0.08], [0.33, 0.138, 0.104], [0.39, 0.14, 0.106]], { tris: 300 }), pantalon({ lx, color: o.pantalon }), dobladillo({ lx, color: o.vuelta, w: 1 }), zapato({ lx, color: o.zapato })];
}

function sam() {
  const sx = 0.168, lx = 0.079, tono = "#f0b68c", H = pelo({ color: "#35325f", linea: 1.262, nuca: 0.985, ancho: 0.222 });
  // tazón con vida: raya de lado, flequillo en puntas anchas que caen hacia la derecha
  for (const [a0, a1, e, w] of [[-0.25, -0.95, 0.12, 0.062], [-0.12, -0.6, 0.2, 0.068], [0.0, -0.22, 0.17, 0.07], [0.1, 0.16, 0.23, 0.068], [0.25, 0.55, 0.17, 0.068], [0.4, 0.95, 0.11, 0.062]]) H.mas(mecha([cab(a0, 1.3, 1.05), cab((a0 + a1) / 2, 0.92, 1.13), cab(a1 * 0.95, 0.52, 1.155), cab(a1 + 0.1, e, 1.1)], [0.03, w, w * 1.02, w * 0.72, 0.008], [0.02, 0.026, 0.026, 0.02, 0.008]), 0.012);
  for (const s of S) for (const [a, e, w] of [[1.22, -0.34, 0.05], [1.56, -0.5, 0.058], [1.95, -0.66, 0.066]]) H.mas(mecha([cab(s * a * 0.8, 1.15, 1.05), cab(s * a, 0.62, 1.14), cab(s * a, 0.05, 1.16), cab(s * (a - 0.12), e, 1.07)], [0.03, w, w * 1.05, w * 0.7, 0.007], [0.02, 0.028, 0.028, 0.02, 0.008]), 0.012);
  for (const [a, e] of [[-0.75, -0.72], [-0.38, -0.82], [0, -0.78], [0.38, -0.84], [0.75, -0.72]]) H.mas(mecha([cab(Math.PI + a * 0.6, 1.1, 1.06), cab(Math.PI + a, 0.5, 1.13), cab(Math.PI + a, -0.2, 1.13), cab(Math.PI + a, e, 1.0)], [0.03, 0.07, 0.07, 0.05, 0.01], [0.02, 0.026, 0.026, 0.018, 0.008]), 0.012);
  H.mas(mecha([cab(0.5, 1.35, 1.06), cab(1.4, 1.38, 1.2), cab(2.0, 1.15, 1.3)], [0.026, 0.024, 0.005], [0.018, 0.016, 0.005], 0), 0.02); // el remolino que nunca se deja peinar
  return { tono, sx, lx, rz: 0.12, piezas: [cabeza({ tono, dentro: "#c97a58", mand: [0.21, 0.152, 0.195], nariz: [0.026, 1.062, 0.262] }), H, gafas({ color: "#1d1928", w: 0.083, h: 0.079, e: 2.15, r: 0.0088 }), ...lana({ tono })] };
}

function ruth() {
  const sx = 0.146, lx = 0.066, tono = "#f7c8a8", naranja = "#d3552a", H = pelo({ color: naranja, linea: 1.27, nuca: 1.0, ancho: 0.222, tris: 3300 });
  for (const s of S) {
    for (const [a, e, w] of [[0.24, 0.24, 0.058], [0.56, 0.17, 0.062], [0.9, 0.02, 0.058]]) H.mas(mecha([cab(s * 0.05, 1.18 - a * 0.1, 1.06), cab(s * a * 0.55, 0.92, 1.14), cab(s * a, 0.55, 1.15), cab(s * (a + 0.14), e, 1.09)], [0.026, w, w * 1.05, w * 0.7, 0.007], [0.018, 0.026, 0.026, 0.019, 0.008]), 0.012);
    // de la raya hasta la goma, tirante
    for (const [a, e0, w] of [[1.2, 1.1, 0.055], [1.65, 1.2, 0.062]]) H.mas(mecha([cab(s * 0.35, e0, 1.05), cab(s * a, 0.72, 1.13), cab(s * (a + 0.05), 0.15, 1.13), [s * 0.268, 1.045, -0.012]], [0.03, w, w * 0.95, 0.03], [0.02, 0.027, 0.026, 0.024]), 0.012);
    for (const [a, e] of [[0.25, 0.7], [0.65, 0.35], [0.95, 0.0]]) H.mas(mecha([cab(Math.PI - s * 0.06, e + 0.35, 1.05), cab(Math.PI - s * a, e, 1.12), cab(Math.PI - s * (a + 0.45), -0.12, 1.12), [s * 0.262, 1.045, -0.03]], [0.03, 0.066, 0.058, 0.028], [0.02, 0.026, 0.026, 0.022]), 0.012);
  }
  // trenzas: gajos cruzados, cada vez más pequeños, goma y pincel
  const T = new Pieza("trenza", { color: naranja, tris: 1500, paso: 0.0048, brillo: 0.6, espejo: true, hueso: () => [[12, 1]] }), tx = 0.27, tz = -0.004, ty = 1.03;
  for (let i = 0; i < 6; i++) { const k = 1 - i * 0.055, y = ty - 0.03 - i * 0.048; for (const s of S) T.mas(elip([tx + s * 0.02 * k, y - (s > 0 ? 0 : 0.024), tz + 0.006], [0.021 * k, 0.04 * k, 0.031 * k], [0, 0, s * 0.62]), 0.005); }
  const fin = ty - 0.33; for (let k = 0; k < 5; k++) { const a = k * 1.257, c = Math.cos(a), d = Math.sin(a); T.mas(cinta([[tx + c * 0.006, fin, tz + d * 0.006], [tx + c * 0.017, fin - 0.034, tz + d * 0.017], [tx + c * 0.008, fin - 0.075, tz + d * 0.008]], [0.012, 0.017, 0.003], [0.012, 0.014, 0.003], null, { n: 8 }), 0.004); }
  const goma = (y, r) => secciones([[y - 0.009, r, r], [y + 0.009, r, r]], 0.008, tx); T.mas((x, y, z) => goma(ty, 0.036)(x, y, z - tz), 0.001, "#f7c21a").mas((x, y, z) => goma(fin + 0.004, 0.026)(x, y, z - tz), 0.001, "#f7c21a");
  const sb = [[0.57, 0.112, 0.09], [0.6, 0.128, 0.103], [0.7, 0.142, 0.108], [0.765, 0.14, 0.096], [0.822, 0.094, 0.075], [0.86, 0.058, 0.056]], B = tronco("blusa", "#f8efdc", sb, { tris: 800, brillo: 0.75 });
  const sv = [[0.225, 0.205, 0.185, 0, 2], [0.31, 0.176, 0.155, 0, 2], [0.42, 0.13, 0.112, 0, 2], [0.5, 0.117, 0.098], [0.6, 0.136, 0.112], [0.695, 0.146, 0.114]], full = secciones(sv), tela = { tipo: TELA, color: "#ffffff", uv: envuelve(0, 0.15, 0.118) };
  const pierna = (q) => { const k = paso(0.36, 0.23, q[1]) * 0.5, l = paso(-0.06, 0.06, q[0]); return [[0, 1 - k], [8, k * l], [10, k * (1 - l)]]; };
  const D = tronco("vestido", "#ffffff", sv, { ...tela, tris: 2000, brillo: 0.85, hueso: pierna }).relieve((x, y, z) => 0.0085 * Math.sin(Math.atan2(x, z) * 11) * paso(0.46, 0.23, y)).menos(secciones([[0.1, 0.19, 0.17, 0, 2], [0.225, 0.182, 0.162, 0, 2], [0.31, 0.14, 0.12, 0, 2]], 0.004), 0.004).menos((x, y, z) => Math.max(0.69 - y, elip([0, 0.72, 0], [0.132, 0.05, 0.1])(x, y, z)), 0.002);
  for (const s of S) D.mas(cinta([[s * 0.08, 0.66], [s * 0.082, 0.73]].map((q) => pegar((x, y, z) => Math.min(full(x, y, z), B.f(x, y, z)), [...q, 0], "delante", 0.004)).concat([pegar(B.f, [s * 0.08, 0.79, 0], "delante", 0.004), pegar(B.f, [s * 0.078, 0, 0.0], "arriba", 0.005), pegar(B.f, [s * 0.075, 0.78, 0], "atras", 0.004), pegar(B.f, [s * 0.07, 0.7, 0], "atras", 0.005)]), 0.019, 0.0065, B.f, { n: 24 }), 0.004);
  const X = pieza("cinto", "#6a371f", { brillo: 0.4, tris: 500 }).mas(secciones([[0.487, 0.128, 0.109], [0.517, 0.128, 0.109]], 0.007)); X.mas(caja([0, 0.502, 0.111], [0.04, 0.038, 0.01], 0.006), 0.001, "#e0aa38"); for (const s of S) boton(X, D.f, s * 0.08, 0.678, 0.0115, "#e0aa38");
  const M = mangaCorta({ sx, color: "#f8efdc", hasta: 0.1, w: 1.12, boca: 0.056, hombro: 0.058 });
  return { tono, sx, lx, rz: 0.114, falda: true, trenza: [tx, ty, tz], piezas: [cabeza({ tono, dentro: "#dc9274", mand: [0.208, 0.148, 0.192], nariz: [0.017, 1.084, 0.254] }), H, T, gafas({ color: "#eeb021", w: 0.083, h: 0.074, e: 3, r: 0.0092 }),
    B, D, X, cuelloCamisa(B.f, "#fff8e8", { a: 0.94, y: 0.868 }), M, vuelta({ sx, color: "#fff8e8", hasta: 0.108, r: 0.054 }), mano({ sx, tono, mano: 0.94, desde: 0.08, brazo: 0.03 }),
    piernaDesnuda({ lx, tono }), media({ lx, color: "#f6ecd6" }), zapato({ lx, color: "#8a3a22" })] };
}
const piernaDesnuda = (o) => new Pieza("pierna", { color: o.tono, tris: 420, paso: 0.0062, brillo: o.brillo ?? 0.55, espejo: true, hueso: (q) => pesoPierna([q[0], Math.min(q[1], 0.34), q[2]]) }).mas(tramo([o.lx, 0.37, 0], [o.lx, 0.21, 0.004], 0.05, 0.041)).mas(tramo([o.lx, 0.21, 0.004], [o.lx, 0.07, -0.006], 0.041, 0.033), 0.02);
const media = (o) => new Pieza("media", { color: o.color, tris: 360, paso: 0.0055, brillo: 0.9, espejo: true, hueso: (q) => { const f = paso(0.1, 0.062, q[1]); return [[9, 1 - f], [17, f]]; } }).mas(secciones([[0.06, 0.041, 0.043, -0.006], [0.1, 0.041, 0.043, -0.004], [0.145, 0.046, 0.048]], 0.006, o.lx)).mas(secciones([[0.13, 0.0515, 0.0535], [0.156, 0.0515, 0.0535]], 0.007, o.lx), 0.002);

const cejas = (color, w, o = {}) => S.map((s) => { // con bulto propio: se mueven con el ánimo
  const p = new Pieza("ceja" + s, { color, tris: 320, paso: 0.004, brillo: 0.8, hueso: () => [[s > 0 ? 14 : 15, 1]] }), cara = o.sobre;
  const P = [[0.04, 1.192], [0.09, 1.214], [0.158, 1.196]].map(([x, y]) => pegar(cara, [s * x, y, 0], "delante", 0.006)); p.mas(cinta(P, [w * 0.8, w, w * 0.7, 0.004], [0.013, 0.015, 0.01, 0.004], cara, { surcos: 2 }));
  for (let k = 0; k < 3; k++) { const x = 0.055 + k * 0.034; p.mas(cinta([pegar(cara, [s * x, 1.196, 0], "delante", 0.008), pegar(cara, [s * (x + 0.024), 1.212 + w * 0.45, 0], "delante", 0.014), pegar(cara, [s * (x + 0.05), 1.206 + w * 0.5, 0], "delante", 0.012)], [w * 0.5, w * 0.6, 0.003], [0.01, 0.011, 0.003], cara, { n: 8 }), 0.006); } return p;
});

function kessler() {
  const sx = 0.19, lx = 0.088, tono = "#eeb48e", F = cabeza({ tono, dentro: "#cc7a5c", mand: [0.205, 0.155, 0.185, 1.03], mej: 1.08, nariz: [0.034, 1.066, 0.262, 1.2, 1], oreja: 1.28, orejaX: 0.262, cuello: 0.066, ceno: true });
  const H = new Pieza("pelo", { color: "#d9d9e2", tris: 2400, paso: 0.0055, brillo: 0.6, hueso: CABEZA });
  for (const s of S) for (const [a, e0, e1, w] of [[1.2, 0.2, -0.14, 0.03], [1.42, 0.32, 0.0, 0.044], [1.72, 0.36, 0.02, 0.05], [2.05, 0.34, -0.4, 0.056], [2.4, 0.32, -0.5, 0.058], [2.76, 0.3, -0.55, 0.06], [3.06, 0.28, -0.58, 0.056]]) H.mas(mecha([cab(s * (a - 0.14), e0, 0.97), cab(s * a, e0 - 0.08, 1.07), cab(s * (a + 0.08), (e0 + e1) / 2, 1.12), cab(s * (a + 0.12), e1, 1.02)], [0.016, w, w * 1.05, w * 0.75, 0.01], [0.012, 0.026, 0.03, 0.022, 0.008]), 0.014);
  const B = new Pieza("bigote", { color: "#e4e4ea", tris: 900, paso: 0.0042, brillo: 0.7, hueso: CABEZA });
  for (const s of S) for (const [x0, x1, y1, w] of [[0.002, 0.046, 1.012, 0.02], [0.012, 0.078, 1.016, 0.02], [0.024, 0.106, 1.03, 0.017]]) B.mas(cinta([[s * x0, 1.05, 0.262], [s * (x0 * 0.4 + x1 * 0.6), 1.046, 0.262 - x1 * 0.12], [s * x1, y1, 0.246 - x1 * 0.3]], [0.012, w, w * 0.9, 0.004], [0.014, 0.019, 0.015, 0.004], craneo, { surcos: 2 }), 0.007);
  const sec = [[0.42, 0.17, 0.142, 0.01], [0.5, 0.186, 0.17, 0.022], [0.58, 0.187, 0.168, 0.022], [0.69, 0.186, 0.144, 0.01], [0.765, 0.182, 0.116], [0.825, 0.12, 0.09], [0.864, 0.074, 0.07]], C = tronco("camisa", "#f7f4ea", sec, { tris: 1600, brillo: 0.78 }).relieve((x, y, z) => 0.0028 * Math.sin(y * 85 + Math.atan2(x, z) * 2.2) * Math.exp(-(((y - 0.47) / 0.04) ** 2)));
  const P = tronco("cadera", "#666673", [[0.27, 0.12, 0.088], [0.33, 0.158, 0.112, 0.002], [0.42, 0.182, 0.157, 0.014], [0.475, 0.19, 0.172, 0.022]], { tris: 700, brillo: 0.85 });
  const T = pieza("tirantes", "#7b5128", { brillo: 0.5, tris: 1000 }), G = (x, y, z) => Math.min(C.f(x, y, z), P.f(x, y, z));
  for (const s of S) { T.mas(cinta([[0.108, 0.462], [0.112, 0.58], [0.108, 0.7]].map(([x, y]) => pegar(G, [s * x, y, 0], "delante", 0.004)).concat([pegar(C.f, [s * 0.1, 0.785, 0], "delante", 0.004), pegar(C.f, [s * 0.096, 0, 0], "arriba", 0.004), pegar(C.f, [s * 0.082, 0.78, 0], "atras", 0.004), pegar(C.f, [s * 0.03, 0.64, 0], "atras", 0.005), pegar(G, [0, 0.47, 0], "atras", 0.005)]), 0.0175, 0.0062, C.f, { n: 34 }), 0.003); T.mas(caja(pegar(G, [s * 0.108, 0.468, 0], "delante", 0.006), [0.04, 0.026, 0.012], 0.005, [0, s * 0.45, 0]), 0.001, "#e0aa38"); }
  return { tono, sx, lx, rz: 0.15, pesado: true, cejas: [0.098, 1.2, 0.2], piezas: [F, H, B, ...cejas("#e4e4ea", 0.019, { sobre: F.f }), C, P, T, corbata(C.f, "#cf3a38", 0.52), cuelloCamisa(C.f, "#ffffff", { a: 1.12 }), manga({ sx, color: "#f7f4ea", w: 1.08, brillo: 0.78 }), puno({ sx, color: "#ffffff", w: 1.04 }), mano({ sx, tono, mano: 1.1 }),
    pantalon({ lx, color: "#666673", w: 1.12 }), dobladillo({ lx, color: "#5b5b68", w: 1.08 }), zapato({ lx, color: "#2a2430" })] };
}

const caidaPelo = (q) => { const k = q[2] > 0.03 ? paso(0.8, 0.98, q[1]) : paso(0.72, 1.0, q[1]); return [[1, k], [0, 1 - k]]; };
/** Melena lisa hasta el pecho, con flequillo. */
function largo(color) {
  const H = pelo({ color, linea: 1.27, nuca: 0.96, ancho: 0.224, tris: 4600, hueso: caidaPelo, orejas: false, brillo: 0.58 });
  for (const [a0, a1, e, w] of [[-0.12, -0.85, 0.08, 0.06], [-0.08, -0.5, 0.2, 0.064], [0, -0.14, 0.24, 0.066], [0.06, 0.24, 0.22, 0.066], [0.12, 0.6, 0.16, 0.064], [0.2, 0.92, 0.04, 0.056]]) H.mas(mecha([cab(a0, 1.28, 1.05), cab((a0 + a1) / 2, 0.95, 1.12), cab(a1, 0.55, 1.145), cab(a1 + Math.sign(a1) * 0.08, e, 1.09)], [0.03, w, w, w * 0.75, 0.008], [0.02, 0.025, 0.025, 0.018, 0.007]), 0.011);
  for (const s of S) for (const [a, y1, w, z] of [[1.12, 0.72, 0.042, 0.075], [1.45, 0.64, 0.054, 0.03], [1.85, 0.6, 0.064, -0.05]]) { const r = [Math.sin(a) * 0.3, Math.cos(a) * 0.29]; H.mas(mecha([cab(s * a * 0.7, 1.1, 1.05), cab(s * a, 0.6, 1.14), cab(s * a, -0.05, 1.17), [s * r[0] * 0.94, 0.93, r[1] * 0.94], [s * r[0] * 0.82, 0.82, z], [s * r[0] * 0.7, y1, z]], [0.03, w, w * 1.08, w, w * 0.85, 0.01], [0.02, 0.027, 0.03, 0.028, 0.022, 0.008], 3, 20), 0.012); }
  for (const [a, y1] of [[-0.95, 0.6], [-0.58, 0.55], [-0.2, 0.58], [0.2, 0.54], [0.58, 0.58], [0.95, 0.55]]) H.mas(mecha([cab(Math.PI + a * 0.6, 1.1, 1.05), cab(Math.PI + a, 0.45, 1.12), cab(Math.PI + a, -0.25, 1.13), [-Math.sin(a) * 0.24, 0.9, -Math.cos(a) * 0.12 - 0.09], [-Math.sin(a) * 0.21, 0.74, -Math.cos(a) * 0.07 - 0.095], [-Math.sin(a) * 0.17, y1, -Math.cos(a) * 0.06 - 0.09]], [0.03, 0.072, 0.074, 0.066, 0.056, 0.012], [0.02, 0.026, 0.03, 0.03, 0.024, 0.008], 3, 20), 0.012);
  return H;
}

function margarita() {
  const sx = 0.15, lx = 0.064, tono = "#f5cfae", plata = "#dfe0ec";
  const H = largo(plata);
  const oro = pieza("oro", "#eebc34", { brillo: 0.25, tris: 260, hueso: CABEZA }); for (const s of S) oro.mas(elip([s * 0.215, 1.0, 0.1], [0.015, 0.018, 0.015]));
  const sec = [[0.315, 0.158, 0.13], [0.4, 0.148, 0.122], [0.52, 0.136, 0.11], [0.66, 0.145, 0.112], [0.755, 0.145, 0.098], [0.822, 0.096, 0.076], [0.86, 0.06, 0.058]], lana = "#9361bd", canto = "#6f4797", full = secciones(sec);
  const J = tronco("chaqueta", lana, sec, { tris: 1600 }).menos(pinza(0.63, 0.4), 0.012), C = tronco("blusa", "#f8efdc", sec.slice(1).map(([y, a, b]) => [y, a - 0.009, b - 0.009]), { tris: 600, brillo: 0.75 });
  const V = pieza("ribete", canto, { brillo: 0.9, tris: 1100 }); for (const s of S) V.mas(cinta([[0, 0.63], [s * 0.034, 0.72], [s * 0.064, 0.8], [s * 0.073, 0.84]].map(([x, y]) => pegar(full, [x, y, 0], "delante", 0.002)).concat([[s * 0.066, 0.866, -0.015], [0, 0.87, -0.062]]), 0.0125, 0.0085, full, { n: 26 }), 0.004);
  V.mas(cinta([0.64, 0.54, 0.43, 0.325].map((y) => pegar(full, [0, y, 0], "delante", 0.001)), 0.015, 0.007, full), 0.003); for (let i = 0; i < 4; i++) boton(V, V.f, 0, 0.6 - i * 0.072, 0.0095, "#fff4dc");
  for (const s of S) V.mas(cinta([0.055, 0.115].map((x) => pegar(full, [s * x, 0.43, 0], "delante", 0.002)), 0.0075, 0.007, full, { n: 6 }), 0.002);
  const K = pieza("collar", "#eebc34", { brillo: 0.25, tris: 420, paso: 0.0036 }).mas(cinta([[-0.045, 0.84], [-0.028, 0.79], [0, 0.765], [0.028, 0.79], [0.045, 0.84]].map(([x, y]) => pegar(C.f, [x, y, 0], "delante", 0.003)), 0.0038, 0.0038, null, { n: 16 })).mas(elip(pegar(C.f, [0, 0.754, 0], "delante", 0.006), [0.012, 0.014, 0.008]), 0.002);
  const pierna = (q) => { const k = paso(0.34, 0.16, q[1]) * 0.5, l = paso(-0.05, 0.05, q[0]); return [[0, 1 - k], [8, k * l], [10, k * (1 - l)]]; };
  const FA = tronco("falda", "#56416f", [[0.16, 0.185, 0.16, 0, 2], [0.26, 0.165, 0.142, 0, 2], [0.36, 0.14, 0.115, 0, 2]], { tris: 1000, hueso: pierna }).relieve((x, y, z) => 0.0055 * Math.sin(Math.atan2(x, z) * 15) * paso(0.36, 0.18, y)).menos(secciones([[0.05, 0.17, 0.145, 0, 2], [0.24, 0.14, 0.118, 0, 2]], 0.004), 0.004);
  return { tono, sx, lx, rz: 0.115, falda: true, piezas: [cabeza({ tono, dentro: "#dc9c7c", mand: [0.208, 0.148, 0.192], nariz: [0.019, 1.074, 0.25] }), H, oro, J, C, V, K, FA, manga({ sx, color: lana, w: 0.95 }), puno({ sx, color: canto, w: 0.98, canale: true }), mano({ sx, tono, mano: 0.94, brazo: 0.03 }),
    piernaDesnuda({ lx, tono: "#d9bfae", brillo: 0.75 }), zapato({ lx, color: "#6a3c5e", cordon: "#d9a63a" })] };
}

function gus() {
  const sx = 0.192, lx = 0.088, tono = "#e9ac83", cana = "#a59b88", osc = "#8b7f6c", F = cabeza({ tono, dentro: "#c67a58", mand: [0.2, 0.15, 0.185, 1.03], mej: 1.05, nariz: [0.033, 1.07, 0.262, 1.2, 1], oreja: 1.12, orejaX: 0.268, cuello: 0.068, ceno: true });
  const H = pelo({ color: cana, linea: 1.285, nuca: 1.0, ancho: 0.236, k: 1.05, tris: 2600, brillo: 0.6 });
  for (const [a0, a1, e, w] of [[-0.75, -0.95, 0.42, 0.05], [-0.7, -0.6, 0.42, 0.058], [-0.65, -0.22, 0.4, 0.062], [-0.6, 0.18, 0.4, 0.064], [-0.5, 0.56, 0.38, 0.062], [-0.35, 0.95, 0.32, 0.055]]) H.mas(mecha([cab(a0, 1.0, 1.05), cab((a0 + a1) / 2, 0.92, 1.15), cab(a1 - 0.05, 0.68, 1.17), cab(a1 + 0.16, e, 1.08)], [0.028, w, w, w * 0.7, 0.009], [0.02, 0.028, 0.028, 0.019, 0.008]), 0.012);
  for (const s of S) for (const [a, e, w] of [[1.2, 0.0, 0.034], [1.9, -0.45, 0.056], [2.35, -0.62, 0.062], [2.85, -0.68, 0.064]]) H.mas(mecha([cab(s * a * 0.9, 1.0, 1.04), cab(s * a, 0.55, 1.09), cab(s * a, 0.0, 1.09), cab(s * a, e, 1.01)], [0.03, w, w, w * 0.7, 0.01], [0.018, 0.022, 0.022, 0.016, 0.008]), 0.012);
  // barba cerrada: volumen propio abierto por la boca y vetas talladas
  const B = new Pieza("barba", { color: cana, tris: 2400, paso: 0.0052, brillo: 0.65, hueso: CABEZA });
  B.mas(elip([0, 1.0, 0.055], [0.222, 0.135, 0.2])).menos(caja([0, 1.24, 0.1], [1, 0.36, 1], 0.03), 0.05).menos(elip([0, 1.12, 0.26], [0.165, 0.085, 0.16]), 0.03).menos(caja([0, 1, -0.17], [1, 1, 0.3], 0.02), 0.04).menos(elip([0, 1.0, 0.27], [0.044, 0.021, 0.05]), 0.01);
  for (const s of S) { for (const [a, y0, y1, w] of [[0.1, 0.985, 0.845, 0.036], [0.42, 0.985, 0.858, 0.04], [0.78, 1.0, 0.878, 0.042], [1.12, 1.05, 0.915, 0.042], [1.38, 1.1, 0.965, 0.034]]) { const r = (k) => [s * Math.sin(a) * 0.225 * k, Math.cos(a) * 0.205 * k + 0.045]; const [x0, z0] = r(0.98), [x1, z1] = r(1.07), [x2, z2] = r(0.8); B.mas(cinta([[x0, y0, z0], [x1, (y0 + y1) / 2, z1], [x2, y1, z2]], [w * 0.6, w, w * 0.8, 0.007], [0.012, 0.022, 0.018, 0.006], elip([0, 1.0, 0.05], [0.2, 0.15, 0.18]), { surcos: 3 }), 0.012); }
    for (const [x0, x1, y1, w] of [[0.002, 0.052, 1.018, 0.018], [0.014, 0.088, 1.02, 0.019]]) B.mas(cinta([[s * x0, 1.05, 0.264], [s * (x0 * 0.4 + x1 * 0.6), 1.044, 0.262 - x1 * 0.1], [s * x1, y1, 0.246 - x1 * 0.28]], [0.012, w, w * 0.9, 0.004], [0.013, 0.018, 0.015, 0.004], craneo, { surcos: 2 }), 0.007, osc); }
  const sec = [[0.43, 0.178, 0.148, 0.01], [0.52, 0.188, 0.162, 0.016], [0.62, 0.19, 0.154, 0.012], [0.7, 0.19, 0.138, 0.006], [0.768, 0.184, 0.116], [0.826, 0.12, 0.09], [0.864, 0.074, 0.07]], fran = (cx, r) => ({ tipo: TELA, color: "#ffffff", uv: envuelve(cx, r, 0.15) });
  const C = tronco("camisa", "#ffffff", sec, { ...fran(0, 0.167), tris: 1500 }).relieve((x, y, z) => 0.0028 * Math.sin(y * 85 + Math.atan2(x, z) * 2.2) * Math.exp(-(((y - 0.49) / 0.04) ** 2))), P = tronco("cadera", "#86714c", [[0.27, 0.12, 0.088], [0.33, 0.158, 0.112, 0.002], [0.42, 0.182, 0.154, 0.012], [0.452, 0.186, 0.16, 0.014]], { tris: 600, brillo: 0.88 });
  const X = pieza("cinto", "#54321c", { brillo: 0.45, tris: 900 }).mas(secciones([[0.428, 0.189, 0.16, 0.012], [0.462, 0.191, 0.163, 0.014]], 0.007)); X.mas(caja([0, 0.445, 0.178], [0.052, 0.042, 0.012], 0.007), 0.001, "#e0aa38").mas(caja([0, 0.445, 0.182], [0.03, 0.02, 0.012], 0.004), 0.001, "#54321c");
  X.mas(cinta([0.78, 0.7, 0.6, 0.5].map((y) => pegar(C.f, [0, y, 0], "delante", 0.001)), 0.016, 0.0055, C.f), 0.002, "#a83229"); for (let i = 0; i < 4; i++) boton(X, C.f, 0, 0.76 - i * 0.075, 0.009, "#fff4dc");
  for (const s of S) X.mas(caja(pegar(C.f, [s * 0.1, 0.672, 0], "delante", 0.002), [0.07, 0.022, 0.012], 0.005, [0, s * 0.42, 0]), 0.001, "#a83229");
  return { tono, sx, lx, rz: 0.15, pesado: true, cejas: [0.098, 1.2, 0.2], piezas: [F, H, B, ...cejas(osc, 0.016, { sobre: F.f }), C, P, X, cuelloCamisa(C.f, "#b23a30", { a: 1.12 }), mangaCorta({ sx, hasta: 0.16, w: 1.08, boca: 0.056, ...fran(sx, 0.06) }), vuelta({ sx, color: "#a83229", hasta: 0.168, r: 0.063 }), mano({ sx, tono, mano: 1.12, desde: 0.12, brazo: 0.04 }),
    pantalon({ lx, color: "#86714c", w: 1.12 }), dobladillo({ lx, color: "#96815a", w: 1.1 }), zapato({ lx, color: "#6e4526", cordon: "#d8b06a" })] };
}

/** Pelo corto revuelto: cada mechón va por su lado. */
function revuelto(color) {
  const H = pelo({ color, linea: 1.262, nuca: 0.99, ancho: 0.23 });
  // revuelto: cada mechón va por su lado, con volumen arriba
  for (const [a0, a1, e, w] of [[0.3, -1.0, 0.2, 0.058], [0.4, -0.62, 0.15, 0.064], [-0.3, -0.3, 0.27, 0.06], [0.5, 0.02, 0.16, 0.066], [-0.3, 0.42, 0.25, 0.062], [0.1, 0.72, 0.13, 0.062], [0.3, 1.04, 0.16, 0.052]]) H.mas(mecha([cab(a0, 1.2, 1.08), cab((a0 + a1) / 2, 0.95, 1.2), cab(a1, 0.6, 1.19), cab(a1 + 0.13, e, 1.1)], [0.03, w, w, w * 0.65, 0.006], [0.022, 0.032, 0.03, 0.02, 0.006]), 0.013);
  for (const [a, e, l, g] of [[0.5, 1.15, 1.42, 0.5], [-0.8, 1.05, 1.38, -0.5], [2.2, 1.0, 1.4, 0.5], [-2.3, 1.05, 1.36, -0.4], [1.4, 0.85, 1.33, 0.4], [-1.5, 0.75, 1.32, -0.4], [3.1, 0.65, 1.32, 0.3]]) H.mas(mecha([cab(a, e, 1.03), cab(a + g * 0.3, e + 0.02, 1.2), cab(a + g, e - 0.02, l)], [0.046, 0.042, 0.004], [0.032, 0.027, 0.004], 2), 0.026);
  for (const s of S) for (const [a, e, w] of [[1.25, -0.1, 0.044], [1.62, -0.25, 0.052], [2.0, -0.55, 0.06], [2.45, -0.7, 0.066], [2.9, -0.66, 0.066]]) H.mas(mecha([cab(s * a * 0.85, 1.0, 1.06), cab(s * a, 0.55, 1.15), cab(s * (a + 0.05), 0.0, 1.15), cab(s * (a - 0.1), e, 1.08)], [0.03, w, w, w * 0.6, 0.006], [0.02, 0.028, 0.028, 0.019, 0.007]), 0.013);
  return H;
}

function rochy() {
  const sx = 0.212, lx = 0.098, tono = "#f2c49a", F = cabeza({ tono, dentro: "#d18f68", mand: [0.215, 0.155, 0.195, 1.025], mejX: 0.13, mej: 1.25, nariz: [0.034, 1.074, 0.258, 1.15], oreja: 1.05, orejaX: 0.272, cuello: 0.075 }), H = revuelto("#6f4a2e");
  const sec = [[0.365, 0.208, 0.178, 0.02, 2.1], [0.43, 0.222, 0.204, 0.032, 2.1], [0.52, 0.22, 0.205, 0.034, 2.1], [0.63, 0.21, 0.18, 0.022, 2.2], [0.72, 0.206, 0.146, 0.008], [0.775, 0.198, 0.122], [0.83, 0.13, 0.095], [0.86, 0.086, 0.08]], verde = "#578a4b", C = tronco("camiseta", verde, sec, { tris: 1700 }).relieve((x, y, z) => 0.003 * Math.sin(y * 70 + Math.atan2(x, z) * 2.4) * Math.exp(-(((y - 0.42) / 0.05) ** 2)));
  const R = pieza("ribete", "#3f6737", { brillo: 0.92, tris: 700 }).mas(secciones([[0.358, 0.21, 0.18, 0.02, 2.1], [0.378, 0.214, 0.184, 0.021, 2.1]], 0.007)).mas(cinta([...Array(9)].map((_, i) => { const a = (i / 8) * Math.PI * 2; return [Math.sin(a) * 0.08, 0.858 - Math.cos(a) * 0.008, Math.cos(a) * 0.076]; }), 0.011, 0.009, C.f, { n: 28 }), 0.002);
  const L = pieza("logo", "#fed018", { brillo: 0.5, tris: 500, paso: 0.0036 }), q = pegar(C.f, [0, 0.67, 0], "delante", 0.001), inc = [-0.3, 0, 0]; L.mas(caja(q, [0.104, 0.062, 0.014], 0.006, inc)); for (const s of S) L.mas(elip([s * 0.026, q[1] + 0.005, q[2] + 0.007], [0.0105, 0.0105, 0.005], inc), 0.001, "#3a5030"); L.mas(caja([0, q[1] - 0.02, q[2] + 0.0135], [0.06, 0.012, 0.006], 0.003, inc), 0.001, "#c98a10");
  return { tono, sx, lx, rz: 0.19, pesado: true, piezas: [F, H, gafas({ color: "#45406b", w: 0.086, h: 0.066, e: 5, r: 0.0105, z: 0.276 }), C, R, L, mangaCorta({ sx, color: verde, hasta: 0.13, w: 1.18, boca: 0.06 }), vuelta({ sx, color: "#3f6737", hasta: 0.136, r: 0.0695 }), mano({ sx, tono, mano: 1.08, desde: 0.1, brazo: 0.042 }),
    tronco("cadera", "#4a5f92", [[0.27, 0.13, 0.1], [0.33, 0.178, 0.132, 0.004], [0.42, 0.2, 0.17, 0.018]], { tris: 400 }), pantalon({ lx, color: "#4a5f92", w: 1.18 }), dobladillo({ lx, color: "#6c82b4", w: 1.18 }), zapato({ lx, color: "#c8433a", puntera: "#f6efe0", suela: "#f6efe0", cordon: "#fffaf0" })] };
}

// ================================================================ los de las otras historias
/** Vestido o blusa con falda de una pieza: cuello, cinto, mangas cortas o largas. */
function vestido(d) {
  const o = { sx: 0.146, lx: 0.066, zapato: "#6a3a24", media: null, cinto: null, falda: null, ...d }, { sx, lx, tono } = o;
  const st = [[0.478, 0.12, 0.1], [0.52, 0.121, 0.101], [0.6, 0.134, 0.11], [0.7, 0.146, 0.113], [0.765, 0.143, 0.099], [0.822, 0.097, 0.078], [0.86, 0.06, 0.058]], sf = [[0.215, 0.2, 0.18, 0, 2], [0.31, 0.172, 0.152, 0, 2], [0.42, 0.133, 0.115, 0, 2], [0.5, 0.119, 0.1, 0, 2]];
  const pierna = (q) => { const k = paso(0.36, 0.23, q[1]) * 0.5, l = paso(-0.06, 0.06, q[0]); return [[0, 1 - k], [8, k * l], [10, k * (1 - l)]]; };
  const B = tronco("blusa", o.color, st, { tris: 1300 }), F = tronco("falda", o.falda ?? o.color, sf, { tris: 1700, hueso: pierna }).relieve((x, y, z) => 0.0075 * Math.sin(Math.atan2(x, z) * (o.tablas ?? 9)) * paso(0.44, 0.23, y)).menos(secciones([[0.1, 0.186, 0.166, 0, 2], [0.215, 0.178, 0.158, 0, 2], [0.31, 0.138, 0.118, 0, 2]], 0.004), 0.004);
  const X = pieza("cinto", o.cinto ?? o.falda ?? o.color, { brillo: 0.5, tris: 500 }).mas(secciones([[0.487, 0.128, 0.109], [0.517, 0.128, 0.109]], 0.007)); if (o.cinto) X.mas(caja([0, 0.502, 0.111], [0.04, 0.038, 0.01], 0.006), 0.001, "#e0aa38");
  if (o.botones) for (let i = 0; i < 3; i++) boton(X, B.f, 0, 0.76 - i * 0.075, 0.0095, o.botones);
  if (o.bolsillos) for (const s of S) X.mas(caja(pegar(B.f, [s * 0.075, 0.69, 0], "delante", 0.002), [0.062, 0.05, 0.012], 0.006, [0, s * 0.4, 0]), 0.001, o.bolsillos);
  const M = o.larga ? [manga({ sx, color: o.color, w: 0.95 }), puno({ sx, color: o.puno ?? o.color, w: 0.98 }), mano({ sx, tono, mano: 0.94, brazo: 0.03 })] : [mangaCorta({ sx, color: o.color, hasta: 0.1, w: 1.12, boca: 0.056, hombro: 0.058 }), vuelta({ sx, color: o.puno ?? o.cuello ?? o.color, hasta: 0.108, r: 0.054 }), mano({ sx, tono, mano: 0.94, desde: 0.08, brazo: 0.03 })];
  return { B, piezas: [B, F, X, cuelloCamisa(B.f, o.cuello ?? "#fff4dc", { a: 0.94, y: 0.868 }), ...M, piernaDesnuda({ lx, tono: o.pierna ?? tono }), ...(o.media ? [media({ lx, color: o.media })] : []), zapato({ lx, color: o.zapato })] };
}
/** Flequillo y casco tirante, la base de Ruth, para recogidos. */
function recogido(color, alto = 1.045) {
  const H = pelo({ color, linea: 1.262, nuca: 1.0, ancho: 0.222, tris: 3300 });
  for (const s of S) {
    for (const [a, e, w] of [[0.16, 0.2, 0.06], [0.48, 0.17, 0.064], [0.86, 0.03, 0.058]]) H.mas(mecha([cab(s * 0.05, 1.18 - a * 0.1, 1.06), cab(s * a * 0.6, 0.92, 1.13), cab(s * a, 0.55, 1.14), cab(s * (a + 0.08), e, 1.09)], [0.026, w, w * 1.05, w * 0.8, 0.01], [0.018, 0.025, 0.025, 0.019, 0.008]), 0.012);
    for (const [a, e0, w] of [[1.2, 1.1, 0.055], [1.65, 1.2, 0.062]]) H.mas(mecha([cab(s * 0.35, e0, 1.05), cab(s * a, 0.72, 1.12), cab(s * (a + 0.05), 0.15, 1.12), [s * 0.262, alto, -0.02]], [0.03, w, w * 0.95, 0.03], [0.02, 0.026, 0.025, 0.02]), 0.012);
    for (const [a, e] of [[0.25, 0.7], [0.65, 0.35], [0.95, 0.0]]) H.mas(mecha([cab(Math.PI - s * 0.06, e + 0.35, 1.05), cab(Math.PI - s * a, e, 1.12), cab(Math.PI - s * (a + 0.4), -0.05, 1.12), [s * 0.25, alto, -0.05]], [0.03, 0.066, 0.058, 0.028], [0.02, 0.026, 0.026, 0.02]), 0.012);
  }
  return H;
}
function lena() {
  const tono = "#f6cfa9", pelo = "#5f3d27", V = vestido({ tono, color: "#f6f1e6", falda: "#b8392f", cuello: "#b8392f", puno: "#b8392f", cinto: "#8c2a24", tablas: 13, media: "#2f2c3f", zapato: "#3a2620" }), tx = 0.285, ty = 1.2, tz = -0.03;
  const T = new Pieza("trenza", { color: pelo, tris: 1500, paso: 0.0052, brillo: 0.6, espejo: true, hueso: () => [[12, 1]] }); // coletas altas y llenas
  for (const [a, b, l] of [[0, 0.03, 0.42], [2.1, 0.026, 0.38], [4.2, 0.03, 0.36]]) { const c = Math.cos(a) * b, d = Math.sin(a) * b; T.mas(cinta([[tx, ty, tz], [tx + 0.055 + c, ty - 0.05, tz + d], [tx + 0.075 + c * 1.2, ty - l * 0.55, tz + d * 1.3], [tx + 0.045 + c * 0.4, ty - l, tz + d * 0.6]], [0.022, 0.05, 0.052, 0.006], [0.02, 0.044, 0.046, 0.006], null, { n: 16, surcos: 3 }), 0.014); }
  { const g = secciones([[-0.016, 0.037, 0.037], [0.016, 0.037, 0.037]], 0.01); T.mas((x, y, z) => g(x - tx - 0.006, y - ty, z - tz), 0.001, "#2fa598"); }
  const L = pieza("lazo", "#b8392f", { tris: 500 }), c = pegar(V.B.f, [0, 0.8, 0], "delante", 0.006); for (const s of S) L.mas(elip([s * 0.032, c[1], c[2] + 0.004], [0.034, 0.02, 0.013], [0, s * 0.3, s * 0.25]), 0.004).mas(cinta([c, pegar(V.B.f, [s * 0.03, 0.735, 0], "delante", 0.004)], [0.01, 0.016], 0.006, V.B.f, { n: 6 }), 0.004); L.mas(elip([0, c[1], c[2] + 0.01], [0.014, 0.014, 0.012]), 0.003);
  return { tono, sx: 0.146, lx: 0.066, rz: 0.114, falda: true, trenza: [tx, ty, tz], piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.208, 0.148, 0.192], nariz: [0.017, 1.08, 0.252] }), recogido(pelo, 1.17), T, L, ...V.piezas] };
}
function wes() {
  const tono = "#f6cfa9", H = pelo({ color: "#2bb5a6", linea: 1.255, nuca: 0.99, ancho: 0.226, brillo: 0.5 });
  for (const [a, e, a2, l, w] of [[-0.9, 0.62, -1.25, 1.42, 0.06], [-0.45, 0.72, -0.75, 1.56, 0.066], [0, 0.76, -0.15, 1.66, 0.07], [0.45, 0.72, 0.55, 1.6, 0.066], [0.9, 0.6, 1.2, 1.46, 0.06], [Math.PI - 0.7, 0.8, 2.3, 1.45, 0.07], [Math.PI, 0.7, 3.2, 1.5, 0.07], [Math.PI + 0.7, 0.8, 3.98, 1.45, 0.07]]) H.mas(mecha([cab(a, e - 0.3, 1.04), cab(a, e, 1.16), cab((a + a2) / 2, e + 0.22, (1.1 + l) / 2), cab(a2, e + 0.38, l)], [0.05, w, w * 0.7, 0.005], [0.028, 0.04, 0.032, 0.005]), 0.022); // cresta de puntas
  for (const s of S) for (const [a, e, w] of [[1.3, 0.0, 0.04], [1.75, -0.35, 0.054], [2.3, -0.6, 0.064], [2.85, -0.64, 0.066]]) H.mas(mecha([cab(s * a * 0.9, 1.0, 1.05), cab(s * a, 0.5, 1.11), cab(s * a, 0.0, 1.1), cab(s * a, e, 1.03)], [0.03, w, w, w * 0.6, 0.008], [0.02, 0.024, 0.024, 0.018, 0.008]), 0.012);
  const P = lana({ tono, lana: "#6c3f9f", rib: "#54307f", camisa: "#fed018", cuello: "#54307f", corbata: null, pantalon: "#2f3350", vuelta: "#454a6e", zapato: "#f1ead9" });
  return { tono, sx: 0.168, lx: 0.079, rz: 0.12, piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.21, 0.152, 0.195], nariz: [0.022, 1.07, 0.254] }), H, ...P] };
}
function conLargo(tono, color, V, aretes) {
  const oro = pieza("oro", aretes ?? "#f4ecd8", { brillo: 0.3, tris: 260, hueso: CABEZA }); for (const s of S) oro.mas(elip([s * 0.215, 1.0, 0.1], [0.014, 0.017, 0.014]));
  return { tono, sx: 0.146, lx: 0.066, rz: 0.114, falda: true, piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.208, 0.148, 0.192], nariz: [0.019, 1.076, 0.252] }), largo(color), ...(aretes ? [oro] : []), ...V.piezas] };
}
const nora = () => conLargo("#f6cfa9", "#b8633a", vestido({ tono: "#f6cfa9", color: "#d9a02c", cuello: "#fff1d2", cinto: "#7a3f22", larga: true, zapato: "#7a3f22" }), "#f4ecd8");
const pat = () => conLargo("#fbe0c4", "#2f2b40", vestido({ tono: "#fbe0c4", color: "#6f8240", cuello: "#d8622a", cinto: "#d8622a", larga: true, puno: "#d8622a", zapato: "#3a2a24" }));
function iris() {
  const tono = "#f6cfa9", pelo = "#5f3d27", H = recogido(pelo, 1.1); // moño alto con cinta
  const M = new Pieza("mono", { color: pelo, tris: 900, paso: 0.0052, brillo: 0.6, hueso: CABEZA }), c = [0, 1.475, -0.05]; M.mas(elip(c, [0.105, 0.08, 0.1]));
  for (const [a, b] of [[0, 0.5], [1.05, 0.2], [2.1, 0.45], [3.14, 0.3], [4.2, 0.5], [5.2, 0.2]]) M.mas(cinta([[c[0] + Math.cos(a) * 0.1, c[1] - 0.035, c[2] + Math.sin(a) * 0.095], [c[0] + Math.cos(a + 0.6) * 0.092, c[1] + 0.035, c[2] + Math.sin(a + 0.6) * 0.088], [c[0] + Math.cos(a + 1.5) * 0.035, c[1] + 0.082, c[2] + Math.sin(a + 1.5) * 0.034]], [0.02, 0.034, 0.012], [0.012, 0.018, 0.01], elip(c, [0.105, 0.08, 0.1]), { surcos: 2 }), 0.008);
  M.mas(secciones([[1.405, 0.082, 0.08, -0.05], [1.428, 0.082, 0.08, -0.05]], 0.01), 0.001, "#2f7a50");
  const V = vestido({ tono, color: "#c0a873", cuello: "#8a7448", cinto: "#6a4a28", puno: "#8a7448", bolsillos: "#a08a58", botones: "#e0aa38", tablas: 7, zapato: "#4a3020", media: "#d9c79c" });
  return { tono, sx: 0.146, lx: 0.066, rz: 0.114, falda: true, piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.208, 0.148, 0.192], nariz: [0.018, 1.08, 0.252] }), H, M, ...V.piezas] };
}
function penrose() {
  const tono = "#f6cfa9";
  return { tono, sx: 0.168, lx: 0.079, rz: 0.12, piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.21, 0.152, 0.195], nariz: [0.026, 1.062, 0.264] }), revuelto("#c4a878"), ...lana({ tono, lana: "#61743c", rib: "#4a5a2d", camisa: "#efe7d4", corbata: "#7a4f2c", mangas: "#efe7d4", puno: "#e2d7bc", pantalon: "#6b5a42", vuelta: "#7a684e", zapato: "#4a3020" })] };
}
function camilo() {
  const tono = "#d99e6d";
  return { tono, sx: 0.168, lx: 0.079, rz: 0.12, piezas: [cabeza({ tono, dentro: "#b06a44", mand: [0.21, 0.152, 0.195], nariz: [0.024, 1.068, 0.256, 1.15] }), revuelto("#2b2436"), ...lana({ tono, lana: "#8e2b40", rib: "#6c1f31", camisa: "#f6ecd6", corbata: null, pantalon: "#35518a", vuelta: "#5673ab", zapato: "#e9e2d2" })] };
}
function beatriz() {
  const tono = "#f6cfa9", H = pelo({ color: "#5f3b2b", linea: 1.262, nuca: 0.93, ancho: 0.225, k: 1.12, tris: 4200, orejas: false }); // melena corta con volumen
  for (const [a0, a1, e, w] of [[-0.2, -0.85, 0.1, 0.066], [-0.1, -0.45, 0.18, 0.07], [0, -0.05, 0.2, 0.07], [0.1, 0.38, 0.18, 0.07], [0.2, 0.82, 0.1, 0.066]]) H.mas(mecha([cab(a0, 1.25, 1.12), cab((a0 + a1) / 2, 0.95, 1.22), cab(a1, 0.55, 1.22), cab(a1, e, 1.11)], [0.03, w, w, w * 0.85, 0.014], [0.02, 0.03, 0.03, 0.022, 0.009]), 0.012);
  for (const s of S) for (const [a, w] of [[1.15, 0.056], [1.55, 0.068], [2.05, 0.076], [2.6, 0.08], [3.05, 0.076]]) H.mas(mecha([cab(s * a * 0.85, 1.05, 1.1), cab(s * a, 0.6, 1.24), cab(s * a, 0.0, 1.3), cab(s * a, -0.5, 1.26), cab(s * (a - 0.1), -0.78, 1.08)], [0.03, w, w * 1.1, w, 0.022], [0.022, 0.036, 0.042, 0.036, 0.014]), 0.013);
  const V = vestido({ tono, color: "#8e2b40", cuello: "#fbf3e0", larga: true, falda: "#4a2433", puno: "#6c1f31", botones: "#e0aa38", tablas: 6, zapato: "#2a1a22", pierna: "#dcb594" });
  const oro = pieza("oro", "#f2b92c", { brillo: 0.25, tris: 260, hueso: CABEZA }); for (const s of S) oro.mas(elip([s * 0.225, 1.0, 0.1], [0.017, 0.02, 0.016]));
  return { tono, sx: 0.146, lx: 0.066, rz: 0.114, falda: true, piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.208, 0.148, 0.192], nariz: [0.021, 1.074, 0.254] }), H, oro, ...V.piezas] };
}

// ================================================================ los de Diez días, 1995
/** Traje de hombreras: saco abierto con solapas, camisa y corbata a listas. */
function traje(d) {
  const o = { saco: "#c98a2e", solapa: "#b27621", camisa: "#fbf6ea", corbata: "#d9543f", listas: "#17a398", pantalon: "#3f4a66", zapato: "#3a2620", boton: "#6b4214", sx: 0.186, lx: 0.084, k: 1, abajo: 0.575, ...d }, { sx, lx, tono, k } = o;
  const sec = [[0.318, 0.166 * k, 0.13 * k, 0.004], [0.42, 0.166 * k, 0.136 * k, 0.01], [0.55, 0.166 * k, 0.136 * k, 0.01], [0.68, 0.18 * k, 0.13 * k, 0.005], [0.77, 0.184 * k, 0.112], [0.828, 0.118 * k, 0.088], [0.864, 0.07, 0.066]];
  const J = tronco("saco", o.saco, sec, { tris: 1900, brillo: 0.82 }).menos(pinza(o.abajo, 0.33), 0.01).menos((x, y, z) => Math.max(Math.abs(x) - 0.0035, y - o.abajo, -z), 0.006), C = tronco("camisa", o.camisa, sec.map(([y, a, b, c]) => [y + 0.004, a - 0.011, b - 0.011, c]), { tris: 700, brillo: 0.75 }), full = secciones(sec);
  J.relieve((x, y, z) => 0.0022 * Math.sin(y * 74 + Math.atan2(x, z) * 2.2) * Math.exp(-(((y - 0.44) / 0.05) ** 2)));
  const V = pieza("solapas", o.solapa, { brillo: 0.78, tris: 1100 });
  for (const s of S) {
    V.mas(cinta([[s * 0.012, o.abajo + 0.006], [s * 0.05, o.abajo + 0.085], [s * 0.088, o.abajo + 0.17], [s * 0.082, 0.815]].map(([x, y]) => pegar(full, [x, y, 0], "delante", 0.003)).concat([[s * 0.074, 0.866, -0.012], [0, 0.873, -0.066]]), [0.006, 0.027, 0.036, 0.026, 0.018, 0.016], 0.0075, full, { n: 26 }), 0.003);
    V.mas(cinta([0.07, 0.128].map((x) => pegar(full, [s * x, 0.425, 0], "delante", 0.002)), 0.0115, 0.007, full, { n: 6 }), 0.002);
  }
  boton(V, full, 0.014, o.abajo - 0.035, 0.0115, o.boton); boton(V, full, 0.014, o.abajo - 0.105, 0.0115, o.boton);
  if (o.panuelo) V.mas(caja(pegar(full, [0.103, 0.7, 0], "delante", 0.004), [0.036, 0.022, 0.01], 0.004, [0, 0.5, 0.25]), 0.001, o.panuelo);
  const T = corbata(C.f, o.corbata, o.abajo + 0.01), lisa = corbata(C.f, o.corbata, o.abajo + 0.01).f; if (o.listas) for (const y of [0.79, 0.752, 0.714, 0.676, 0.638, 0.6]) { const q = caja(pegar(lisa, [0, y, 0], "delante", 0), [0.12, 0.013, 0.06], 0.002, [-0.2, 0, 0.55]); T.mas((X, Y, Z) => Math.max(q(X, Y, Z), lisa(X, Y, Z) - 0.0012), 0.0002, o.listas); }
  return [J, C, V, T, cuelloCamisa(C.f, o.cuello ?? "#ffffff", { a: 1.06 }), manga({ sx, color: o.saco, w: 1.1, brillo: 0.82 }), puno({ sx, color: o.camisa, w: 0.92 }), mano({ sx, tono, mano: o.mano ?? 1.04 }),
    tronco("cadera", o.pantalon, [[0.27, 0.108 * k, 0.084], [0.33, 0.148 * k, 0.112], [0.39, 0.15 * k, 0.114]], { tris: 300 }), pantalon({ lx, color: o.pantalon, w: 1.05 }), dobladillo({ lx, color: o.pantalon, w: 1.02 }), zapato({ lx, color: o.zapato })];
}
/** El jefe: pelo hacia atrás con gomina, saco mostaza y corbata que se oye. */
function kraus() {
  const tono = "#f0b890", pelo0 = "#5a3520", F = cabeza({ tono, dentro: "#cc7f5c", mand: [0.216, 0.158, 0.196, 1.03], mej: 1.14, nariz: [0.031, 1.068, 0.262, 1.15, 1], oreja: 1.12, orejaX: 0.266, cuello: 0.064 });
  const H = pelo({ color: pelo0, linea: 1.325, nuca: 0.98, ancho: 0.214, frente: 1.05, k: 1.05, tris: 3000, brillo: 0.3 });
  // de la frente a la nuca, por encima de la cabeza: x fija y giro en el plano de perfil
  const sag = (x, t, k) => { const r = Math.sqrt(Math.max(0.05, 1 - (x / 0.262) ** 2)); return [x * k, CR[1] + Math.sin(t) * RR[1] * r * k, CR[2] + Math.cos(t) * RR[2] * r * k]; };
  for (const x of [-0.2, -0.125, -0.042, 0.042, 0.125, 0.2]) H.mas(mecha([sag(x * 0.94, 0.86, 1.05), sag(x, 1.12, 1.15), sag(x, 1.6, 1.145), sag(x, 2.2, 1.13), sag(x * 0.96, 2.9, 1.11), sag(x * 0.86, 3.75, 1.0)], [0.034, 0.047, 0.05, 0.05, 0.046, 0.012], [0.02, 0.03, 0.026, 0.025, 0.024, 0.008], 4, 24), 0.012);
  for (const s of S) for (const [a, e, w] of [[1.22, -0.02, 0.032], [1.62, -0.1, 0.05], [2.05, -0.5, 0.058]]) H.mas(mecha([cab(s * (a - 0.34), 0.78, 1.04), cab(s * a, 0.52, 1.1), cab(s * (a + 0.1), 0.18, 1.1), cab(s * (a + 0.1), e, 1.03)], [0.026, w, w, 0.014], [0.018, 0.024, 0.022, 0.009]), 0.011);
  return { tono, sx: 0.186, lx: 0.084, rz: 0.13, piezas: [F, H, ...traje({ tono, panuelo: "#17a398" })] };
}
/** El consultor: traje pizarra, raya perfecta, ni un pelo fuera de sitio. */
function grant() {
  const tono = "#f7cda6", F = cabeza({ tono, dentro: "#dc9a78", mand: [0.208, 0.152, 0.194], nariz: [0.022, 1.066, 0.258, 1.05], cuello: 0.056 }), H = pelo({ color: "#c8984e", linea: 1.285, nuca: 0.985, ancho: 0.222, k: 1.06, tris: 3400, brillo: 0.4 });
  for (const [a0, a1, a2, e, w] of [[-0.62, -0.3, 0.02, 0.5, 0.056], [-0.66, -0.15, 0.42, 0.46, 0.062], [-0.7, 0.05, 0.8, 0.36, 0.064], [-0.8, 0.3, 1.14, 0.2, 0.062]]) H.mas(mecha([cab(a0, 0.86, 1.05), cab((a0 + a1) / 2, 1.02, 1.2), cab(a1 * 1.2, 0.98, 1.25), cab((a1 + a2) / 2, 0.76, 1.2), cab(a2, e, 1.08)], [0.03, w, w * 1.05, w, 0.012], [0.022, 0.032, 0.034, 0.028, 0.009], 4, 20), 0.011);
  for (const [a0, a1, e, w] of [[-0.66, -1.0, 0.3, 0.04], [-0.72, -1.3, 0.05, 0.048]]) H.mas(mecha([cab(a0, 0.95, 1.05), cab((a0 + a1) / 2, 0.8, 1.12), cab(a1, e, 1.05)], [0.028, w, 0.012], [0.018, 0.022, 0.008]), 0.011);
  for (const s of S) for (const [a, e, w] of [[1.3, 0.0, 0.036], [1.7, -0.3, 0.054], [2.2, -0.58, 0.062], [2.75, -0.64, 0.066]]) H.mas(mecha([cab(s * a * 0.9, 1.05, 1.05), cab(s * a, 0.55, 1.12), cab(s * a, 0.05, 1.11), cab(s * a, e, 1.03)], [0.03, w, w, w * 0.6, 0.01], [0.02, 0.025, 0.024, 0.017, 0.008]), 0.011);
  return { tono, sx: 0.18, lx: 0.082, rz: 0.12, piezas: [F, H, ...traje({ tono, saco: "#56658c", solapa: "#48567b", corbata: "#7d2440", listas: null, pantalon: "#4b597d", zapato: "#221d28", boton: "#2b3247", sx: 0.18, lx: 0.082, k: 0.94, mano: 0.98 })] };
}
/** La de los servidores: moño clavado con un lápiz, gafas con cadena y chaqueta de punto con puños a rayas. */
function dot() {
  const sx = 0.15, lx = 0.072, tono = "#eebf98", gris = "#6f6a79", H = recogido(gris, 1.12);
  H.mas(mecha([cab(0.1, 1.2, 1.07), cab(0.34, 0.95, 1.15), cab(0.6, 0.55, 1.155), cab(0.72, 0.1, 1.1)], [0.016, 0.03, 0.032, 0.01], [0.018, 0.026, 0.026, 0.009]), 0.004, "#e6e4ee"); // el mechón blanco
  const M = new Pieza("mono", { color: gris, tris: 1000, paso: 0.0052, brillo: 0.6, hueso: CABEZA }), c = [0.03, 1.44, -0.13]; M.mas(elip(c, [0.1, 0.082, 0.095]));
  for (const [a, b] of [[0, 0.5], [1.05, 0.2], [2.1, 0.45], [3.14, 0.3], [4.2, 0.5], [5.2, 0.2]]) M.mas(cinta([[c[0] + Math.cos(a) * 0.095, c[1] - 0.035, c[2] + Math.sin(a) * 0.09], [c[0] + Math.cos(a + 0.6) * 0.09, c[1] + 0.035, c[2] + Math.sin(a + 0.6) * 0.085], [c[0] + Math.cos(a + 1.5) * 0.035, c[1] + 0.084, c[2] + Math.sin(a + 1.5) * 0.034]], [0.02, 0.034, 0.012], [0.012, 0.018, 0.01], elip(c, [0.1, 0.082, 0.095]), { surcos: 2 }), 0.008);
  const L = new Pieza("lapiz", { color: "#f2b52e", tris: 420, paso: 0.004, brillo: 0.4, hueso: CABEZA }).mas(tramo([-0.16, 1.41, -0.1], [0.2, 1.5, -0.14], 0.0115)).mas(tramo([0.2, 1.5, -0.14], [0.224, 1.506, -0.1427], 0.0125), 0.001, "#e8837a").mas(tramo([-0.16, 1.41, -0.1], [-0.19, 1.4025, -0.0967], 0.0115, 0.003), 0.001, "#e9cfa0");
  const K = new Pieza("cadena", { color: "#e0aa38", tris: 500, paso: 0.0034, brillo: 0.3, hueso: (q) => { const t = paso(0.86, 0.98, q[1]); return [[1, t], [0, 1 - t]]; } }); for (const s of S) K.mas(cinta([[s * 0.276, 1.118, 0.03], [s * 0.285, 1.03, 0.02], [s * 0.2, 0.93, -0.01], [s * 0.09, 0.874, -0.066]], 0.0042, 0.0042, null, { n: 16 }));
  const sec = [[0.3, 0.166, 0.136], [0.4, 0.158, 0.132], [0.52, 0.15, 0.122], [0.66, 0.152, 0.118], [0.755, 0.148, 0.1], [0.822, 0.098, 0.078], [0.86, 0.06, 0.058]], lana0 = "#1f7f78", canto = "#17625d", full = secciones(sec);
  const J = tronco("chaqueta", lana0, sec, { tris: 1800 }).menos(pinza(0.6, 0.38), 0.012), C = tronco("blusa", "#f8efdc", sec.slice(1).map(([y, a, b]) => [y, a - 0.009, b - 0.009]), { tris: 600, brillo: 0.75 });
  J.relieve((x, y, z) => 0.0013 * Math.cos(Math.atan2(x, z) * 44) + 0.002 * Math.sin(y * 74 + Math.atan2(x, z) * 2) * Math.exp(-(((y - 0.42) / 0.05) ** 2)));
  const V = pieza("ribete", canto, { brillo: 0.9, tris: 1200 }); for (const s of S) V.mas(cinta([[0, 0.6], [s * 0.034, 0.7], [s * 0.064, 0.79], [s * 0.073, 0.84]].map(([x, y]) => pegar(full, [x, y, 0], "delante", 0.002)).concat([[s * 0.066, 0.866, -0.015], [0, 0.87, -0.062]]), 0.0135, 0.0085, full, { n: 26 }), 0.004);
  V.mas(cinta([0.61, 0.52, 0.42, 0.31].map((y) => pegar(full, [0, y, 0], "delante", 0.001)), 0.016, 0.007, full), 0.003); for (let i = 0; i < 4; i++) boton(V, V.f, 0, 0.57 - i * 0.07, 0.0135, "#8a5426");
  for (const s of S) V.mas(caja(pegar(full, [s * 0.09, 0.4, 0], "delante", 0.001), [0.078, 0.066, 0.011], 0.006, [0, s * 0.4, 0]), 0.002, canto);
  const P = puno({ sx, color: "#e8604c", w: 1.04, canale: true }); P.mas(secciones([[HOMBRO - 0.35, 0.0462, 0.0492], [HOMBRO - 0.341, 0.0468, 0.0498]], 0.003, sx), 0.0005, "#fbefd8").mas(secciones([[HOMBRO - 0.331, 0.0476, 0.0506], [HOMBRO - 0.322, 0.0484, 0.0514]], 0.003, sx), 0.0005, "#fbefd8");
  return { tono, sx, lx, rz: 0.125, piezas: [cabeza({ tono, dentro: "#cf8a66", mand: [0.208, 0.15, 0.194], nariz: [0.024, 1.066, 0.256, 1.05] }), H, M, L, K, gafas({ color: "#b8452f", w: 0.085, h: 0.08, e: 2, r: 0.0082, z: 0.276 }), J, C, V, cuelloCamisa(C.f, "#fff4dc", { a: 0.94, y: 0.868 }), manga({ sx, color: lana0, w: 1.02 }), P, mano({ sx, tono, mano: 0.96, brazo: 0.031 }),
    tronco("cadera", "#4b4658", [[0.27, 0.1, 0.082], [0.33, 0.142, 0.112], [0.38, 0.144, 0.114]], { tris: 300 }), pantalon({ lx, color: "#4b4658", w: 1.02 }), dobladillo({ lx, color: "#4b4658", w: 1 }), zapato({ lx, color: "#7a4a2c" })] };
}

// ================================================================ el otro lado de la línea
/** El intruso: melena de raya en medio sobre un jersey noruego que le queda grande y mitones, que en su cuarto hace frío. */
function vogel() {
  const sx = 0.172, lx = 0.079, tono = "#f5cdab", rubio = "#9b8257", H = pelo({ color: rubio, linea: 1.345, nuca: 0.95, ancho: 0.222, orejas: false, tris: 4200, brillo: 0.5 });
  for (const s of S) {
    // cortina: de la raya a la sien, tapando la oreja
    for (const [a, e, w] of [[0.44, 0.5, 0.05], [0.8, 0.2, 0.06], [1.16, -0.1, 0.064]]) H.mas(mecha([cab(s * 0.05, 1.2 - a * 0.1, 1.07), cab(s * a * 0.55, 0.96, 1.2), cab(s * a, 0.52, 1.2), cab(s * (a + 0.12), e, 1.14)], [0.026, w, w * 1.08, w * 0.7, 0.008], [0.02, 0.032, 0.031, 0.022, 0.008]), 0.013);
    for (const [a, e, l, w] of [[1.52, -0.46, 1.17, 0.06], [1.94, -0.72, 1.2, 0.066], [2.38, -0.9, 1.22, 0.068], [2.8, -0.98, 1.24, 0.066]]) H.mas(mecha([cab(s * a * 0.82, 1.0, 1.07), cab(s * a, 0.5, 1.17), cab(s * (a + 0.04), -0.08, 1.18), cab(s * a, e * 0.72, 1.14), cab(s * (a - 0.07), e, l)], [0.032, w, w, w * 0.8, 0.008], [0.022, 0.031, 0.03, 0.024, 0.009]), 0.013);
  }
  H.mas(mecha([cab(Math.PI, 1.05, 1.08), cab(Math.PI - 0.05, 0.5, 1.17), cab(Math.PI + 0.06, -0.1, 1.18), cab(Math.PI - 0.04, -0.66, 1.15), cab(Math.PI + 0.05, -0.99, 1.25)], [0.034, 0.064, 0.064, 0.05, 0.008], [0.022, 0.031, 0.03, 0.024, 0.009]), 0.013);
  for (const [a, e, l, g] of [[0.7, 1.1, 1.36, 0.55], [-1.2, 0.95, 1.34, -0.5], [2.6, 0.95, 1.33, 0.4], [-2.5, 0.8, 1.31, 0.45]]) H.mas(mecha([cab(a, e, 1.05), cab(a + g * 0.3, e + 0.02, 1.19), cab(a + g, e - 0.04, l)], [0.04, 0.036, 0.004], [0.03, 0.024, 0.004], 2), 0.024); // los que no se dejan peinar
  const sec = [[0.318, 0.168, 0.14], [0.38, 0.18, 0.15], [0.48, 0.178, 0.148], [0.58, 0.176, 0.142], [0.68, 0.182, 0.134], [0.765, 0.176, 0.115], [0.826, 0.116, 0.09], [0.862, 0.076, 0.072]], TAM = 0.56, punto = (cx, r) => ({ tipo: TELA, color: "#ffffff", uv: envuelve(cx, r, TAM) });
  const J = tronco("jersey", "#ffffff", sec, { ...punto(0, (TAM * 2) / (Math.PI * 2)), tris: 1800 }).relieve((x, y, z) => 0.004 * Math.sin(y * 66 + Math.atan2(x, z) * 2.3) * Math.exp(-(((y - 0.42) / 0.06) ** 2)) + 0.0016 * Math.sin(y * 48 - Math.atan2(x, z) * 3));
  const V = pieza("ribete", "#2b3a58", { brillo: 0.95, tris: 1500 }).mas(secciones([[0.302, 0.176, 0.149], [0.352, 0.1855, 0.1565]], 0.012)).relieve((x, y, z) => 0.0014 * Math.cos(Math.atan2(x, z) * 40));
  const N = pieza("cuello", "#2b3a58", { brillo: 0.95, tris: 800, hueso: (q) => { const t = paso(0.86, 0.93, q[1]) * 0.55; return [[1, t], [0, 1 - t]]; } }).mas(secciones([[0.846, 0.083, 0.079], [0.874, 0.088, 0.084], [0.912, 0.08, 0.077]], 0.012)).relieve((x, y, z) => 0.0015 * Math.cos(Math.atan2(x, z) * 30));
  const x = sx, y = HOMBRO - 0.365, M = new Pieza("puno", { color: "#7c2f2b", tris: 900, paso: 0.0046, brillo: 0.95, espejo: true, hueso: pesoBrazo });
  M.mas(tramo([x, y + 0.03, 0], [x, y - 0.006, 0], 0.041, 0.037)).mas(elip([x, y - 0.036, 0.002], [0.0325, 0.046, 0.0455]), 0.02).mas(cinta([[x - 0.006, y - 0.018, 0.026], [x - 0.0115, y - 0.036, 0.046]], [0.018, 0.0175], [0.018, 0.0175], null, { n: 5 }), 0.012);
  for (let k = 0; k < 4; k++) { const z = 0.028 - k * 0.0185; M.mas(tramo([x + 0.002, y - 0.055, z], [x + 0.001, y - 0.079, z * 1.03], 0.016, 0.0155), 0.006); }
  return { tono, sx, lx, rz: 0.145, piezas: [cabeza({ tono, dentro: "#dc9a78", mand: [0.21, 0.154, 0.195], nariz: [0.021, 1.074, 0.254] }), H, J, V, N, manga({ sx, w: 1.16, tipo: TELA, color: "#ffffff", uv: envuelve(sx, (TAM * 8) / 12 / (Math.PI * 2), TAM) }), M, mano({ sx, tono }),
    tronco("cadera", "#5a4836", [[0.27, 0.1, 0.08], [0.33, 0.138, 0.104], [0.38, 0.14, 0.106]], { tris: 300 }), pantalon({ lx, color: "#5a4836", w: 1.04 }), dobladillo({ lx, color: "#67543f", w: 1.02 }), zapato({ lx, color: "#8a3f34", suela: "#e6d6b2", cordon: "#8a3f34" })] };
}

/** La comisaria que sube la escalera: gabardina con cinturón, melena corta gris y cara de no haber dormido tampoco. */
function comisaria() {
  const sx = 0.17, lx = 0.078, tono = "#f0c6a0", gris = "#8f8b92", H = pelo({ color: gris, linea: 1.275, nuca: 0.96, ancho: 0.222, k: 1.09, tris: 3800, orejas: false, brillo: 0.5 });
  for (const [a0, a1, a2, e, w] of [[0.5, 0.2, -0.16, 0.5, 0.056], [0.55, 0.05, -0.55, 0.38, 0.062], [0.6, -0.15, -0.95, 0.2, 0.064], [0.66, 0.9, 1.05, 0.25, 0.056]]) H.mas(mecha([cab(a0, 0.95, 1.06), cab((a0 + a1) / 2, 0.98, 1.18), cab((a1 + a2) / 2, 0.72, 1.2), cab(a2, e, 1.1)], [0.028, w, w, 0.014], [0.02, 0.03, 0.028, 0.009], 4, 18), 0.011);
  for (const s of S) for (const [a, e, w] of [[1.16, -0.5, 0.054], [1.5, -0.68, 0.064], [1.95, -0.78, 0.07], [2.45, -0.82, 0.074], [2.95, -0.84, 0.072]]) H.mas(mecha([cab(s * a * 0.85, 1.05, 1.08), cab(s * a, 0.6, 1.19), cab(s * a, 0.0, 1.22), cab(s * a, e * 0.6, 1.2), cab(s * (a - 0.1), e, 1.08)], [0.03, w, w * 1.04, w * 0.95, 0.016], [0.022, 0.032, 0.034, 0.03, 0.01]), 0.012);
  const piel = "#b8935c", oscuro = "#9a7844", faldon = [[0.2, 0.2, 0.166], [0.27, 0.19, 0.157], [0.36, 0.177, 0.147], [0.45, 0.167, 0.139], [0.53, 0.165, 0.137]], F = tronco("faldon", piel, faldon, { tris: 900, brillo: 0.8 }).menos((x, y, z) => Math.max(Math.abs(x + 0.03) - 0.0032, y - 0.49, -z), 0.006).relieve((x, y, z) => 0.003 * Math.sin(Math.atan2(x, z) * 9 + y * 3) * paso(0.46, 0.24, y));
  const C = pieza("cinto", oscuro, { brillo: 0.7, tris: 700 }).mas(secciones([[0.487, 0.172, 0.146], [0.517, 0.172, 0.146]], 0.006)), pl = secciones([[0.487, 0.173, 0.147], [0.517, 0.173, 0.147]], 0.006);
  C.mas(caja(pegar(pl, [0.012, 0.502, 0], "delante", 0.003), [0.05, 0.044, 0.012], 0.006), 0.001, "#4a3524"); for (const s of S) for (const y of [0.7, 0.6]) C.mas(elip(pegar(secciones([[0.55, 0.166, 0.136], [0.68, 0.18, 0.13], [0.77, 0.182, 0.112]]), [s * 0.085, y, 0], "delante", 0.004), [0.0125, 0.0125, 0.007]), 0.001, "#4a3524");
  const P = traje({ tono, saco: piel, solapa: "#a98350", camisa: "#35504b", cuello: "#35504b", corbata: "#35504b", listas: null, pantalon: "#3d3a44", zapato: "#33231c", boton: "#4a3524", sx, lx, k: 0.93, abajo: 0.56, mano: 0.95 });
  return { tono, sx, lx, rz: 0.15, piezas: [cabeza({ tono, dentro: "#cf8a66", mand: [0.208, 0.15, 0.194], nariz: [0.0225, 1.07, 0.256, 1.02] }), H, F, C, ...P] };
}

/** Forma de cada cabeza. Se aplica a todo lo que va en ella (cara, pelo, gafas) después de esculpir:
 *  alto = estirón vertical, sien / mejilla / barbilla = ancho a cada altura, fondo = nuca. */
const CABEZAS = { // caras redondas: la barbilla casi tan ancha como la mejilla, nunca en punta
  lena: { alto: 0.95, sien: 1.02, mejilla: 1.07, barbilla: 1.06, fondo: 1 }, wes: { alto: 1.0, sien: 0.97, mejilla: 0.99, barbilla: 1.0, fondo: 1 },
  nora: { alto: 0.99, sien: 0.98, mejilla: 1.0, barbilla: 0.98, fondo: 1 }, pat: { alto: 0.96, sien: 1.0, mejilla: 1.03, barbilla: 1.03, fondo: 1 },
  iris: { alto: 0.97, sien: 1.0, mejilla: 1.04, barbilla: 1.0, fondo: 1 }, penrose: { alto: 1.07, sien: 0.96, mejilla: 0.96, barbilla: 0.99, fondo: 1 },
  camilo: { alto: 0.98, sien: 1.0, mejilla: 1.04, barbilla: 1.06, fondo: 1 }, beatriz: { alto: 0.95, sien: 1.02, mejilla: 1.08, barbilla: 1.08, fondo: 1 },
  sam: { alto: 1.03, sien: 0.99, mejilla: 1.0, barbilla: 1.01, fondo: 0.98 },
  ruth: { alto: 0.95, sien: 1.03, mejilla: 1.07, barbilla: 1.03, fondo: 1.02 },
  kessler: { alto: 1.13, sien: 0.86, mejilla: 1.02, barbilla: 1.12, fondo: 1 },
  margarita: { alto: 0.95, sien: 0.98, mejilla: 1.05, barbilla: 1.04, fondo: 1 },
  gus: { alto: 1.04, sien: 1.02, mejilla: 1.03, barbilla: 1.2, fondo: 1.04 },
  rochy: { alto: 0.95, sien: 0.96, mejilla: 1.13, barbilla: 1.18, fondo: 1.03 },
  kraus: { alto: 0.99, sien: 0.98, mejilla: 1.07, barbilla: 1.13, fondo: 1 }, dot: { alto: 0.96, sien: 1.01, mejilla: 1.05, barbilla: 1.05, fondo: 1 }, grant: { alto: 1.05, sien: 0.97, mejilla: 0.99, barbilla: 1.02, fondo: 1 },
  vogel: { alto: 1.0, sien: 0.99, mejilla: 1.03, barbilla: 1.05, fondo: 1 }, comisaria: { alto: 0.98, sien: 1.0, mejilla: 1.04, barbilla: 1.04, fondo: 1 },
};
const mezcla = (a, b, t) => a + (b - a) * t;
export function deforma(quien) {
  const k = CABEZAS[quien];
  return ([x, y, z]) => {
    const t = paso(0.87, 0.97, y), w = y < 1.1 ? mezcla(k.barbilla, k.mejilla, paso(0.9, 1.1, y)) : mezcla(k.mejilla, k.sien, paso(1.1, 1.36, y));
    return [x * mezcla(1, w, t), y > 0.92 ? 0.92 + (y - 0.92) * k.alto : y, z * mezcla(1, mezcla(1, w, 0.35) * (z < 0 ? k.fondo : 1), t)];
  };
}
export const FIGURAS = { sam, ruth, kessler, margarita, gus, rochy, lena, wes, nora, pat, iris, penrose, camilo, beatriz, kraus, dot, grant, vogel, comisaria };
void clamp;
