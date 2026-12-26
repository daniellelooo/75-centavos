// Byte, el gato del laboratorio: una cabeza y dos cuerpos (sentado y enroscado). La cabeza se cuelga del
// hueso que toque, así que sirve para los dos. Medidas al doble de su tamaño: el juego lo encoge.
import { cinta, curva, elip, paso, Pieza, tramo } from "./arcilla.mjs";
const NARANJA = "#ee8f3c", RAYA = "#b9561c", CREMA = "#fff0d8", ROSA = "#e98b7c", S = [1, -1];
const suelo = (x, y) => y; // para restar: lo que queda bajo el suelo
/** Punto de la superficie de f saliendo desde c en la dirección d. */
const rayo = (f, c, d, alza = 0) => { const l = Math.hypot(...d); let t = 0; for (let i = 0; i < 90; i++) { const v = f(c[0] + (d[0] / l) * t, c[1] + (d[1] / l) * t, c[2] + (d[2] / l) * t) - alza; if (v > -1e-4) break; t -= v * 0.8; } return c.map((v, k) => v + (d[k] / l) * t); };
const sobre = (f, k) => (x, y, z) => f(x, y, z) - k;
const dedos = (p, x, z, d = 0.024) => { for (const k of [-1, 0, 1]) p.mas(elip([x + k * d, 0.034, z - Math.abs(k) * 0.008], [0.0195, 0.027, 0.028]), 0.007); return p; };
/** Reparte una cola entre sus huesos, del b en adelante. */
const pesoCola = (P, b) => (q) => { let m = 1e9, t = 0; for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 8; j++) { const u = j / 8, d = Math.hypot(...[0, 1, 2].map((k) => q[k] - P[i][k] - (P[i + 1][k] - P[i][k]) * u)); if (d < m) { m = d; t = i + u; } } const c = Math.max(0, Math.min(P.length - 2, t - 0.5)), i = Math.min(P.length - 3, Math.floor(c)), f = paso(0.1, 0.9, c - i); return t < 0.5 ? [[b, 1]] : [[b + i, 1 - f], [b + i + 1, f]]; };

function cabeza() {
  const c = [0, 0.16, 0.04], R = [0.216, 0.172, 0.176], craneo = elip(c, R), en = (a, e, k = 1) => [c[0] + Math.sin(a) * Math.cos(e) * R[0] * k, c[1] + Math.sin(e) * R[1] * k, c[2] + Math.cos(a) * Math.cos(e) * R[2] * k];
  const h = (n) => () => [[n, 1]];
  const C = new Pieza("cabeza", { color: NARANJA, tris: 3000, paso: 0.0055, tipo: 1, brillo: 0.72, hueso: h(0), uv: (q) => [0.5 + q[0] / 0.5, 0.5 + (q[1] - 0.16) / 0.5], cara: (n, q) => (n[2] > 0.08 && q[2] > 0.06 ? 1 : 0) });
  C.mas(craneo); for (const s of S) { C.mas(elip([s * 0.118, 0.108, 0.082], [0.1, 0.078, 0.086]), 0.06); for (const [y, k] of [[0.125, 1], [0.088, 0.85]]) C.mas(cinta([[s * 0.17, y, 0.06], [s * 0.222, y - 0.012, 0.045], [s * (0.222 + 0.036 * k), y - 0.036, 0.03]], [0.03, 0.024, 0.004], [0.026, 0.02, 0.004], null, { n: 8 }), 0.022); } // mofletes con pelo
  C.mas(elip([0, 0.1, 0.17], [0.075, 0.05, 0.05]), 0.04).mas(tramo([0, 0.02, -0.01], [0, 0.1, 0.0], 0.09), 0.05);
  const M = new Pieza("hocico", { color: CREMA, tris: 1100, paso: 0.004, brillo: 0.72, hueso: h(0) }); for (const s of S) M.mas(elip([s * 0.036, 0.1, 0.2], [0.052, 0.04, 0.037]), 0.016); M.mas(elip([0, 0.07, 0.188], [0.036, 0.026, 0.03]), 0.016);
  const N = new Pieza("nariz", { color: "#d9675f", tris: 260, paso: 0.0032, brillo: 0.3, hueso: h(0) }).mas(elip([0, 0.137, 0.226], [0.024, 0.0105, 0.014])).mas(elip([0, 0.128, 0.231], [0.012, 0.0105, 0.012]), 0.012);
  const B = new Pieza("boca", { color: "#5d2a1c", tris: 420, paso: 0.0026, brillo: 0.6, hueso: h(0) }).mas(cinta([[0, 0.122, 0.236], [0, 0.104, 0.236]], 0.0036, 0.0036, null, { n: 4 })); for (const s of S) B.mas(cinta([[0, 0.104, 0.235], [s * 0.018, 0.092, 0.238], [s * 0.04, 0.096, 0.236], [s * 0.05, 0.106, 0.229]], [0.0036, 0.0036, 0.0036, 0.002], 0.0036, null, { n: 10 }), 0.002);
  const o = [];
  for (const [i, s] of S.entries()) {
    const P = [[s * 0.118, 0.262, 0.035], [s * 0.15, 0.345, 0.03], [s * 0.18, 0.425, 0.012]], q = P.map(([x, y, z], k) => [x - s * 0.004, y - k * 0.008, z + 0.022 - k * 0.004]);
    o.push(new Pieza("oreja" + s, { color: NARANJA, tris: 520, paso: 0.0042, brillo: 0.72, hueso: h(1 + i) }).mas(cinta(P, [0.084, 0.06, 0.007], [0.03, 0.022, 0.007], null, { n: 12 })).menos(cinta(q, [0.055, 0.037, 0.004], [0.016, 0.012, 0.004], null, { n: 10 }), 0.008, ROSA));
  }
  const L = new Pieza("rayas", { color: RAYA, tris: 1500, paso: 0.0042, brillo: 0.75, hueso: h(0) }), raya = (P, w) => L.mas(cinta(P, w, 0.0075, craneo, { n: 14 }), 0.002);
  raya([en(0, 0.66, 1.005), en(0, 1.1, 1.01), en(Math.PI, 1.4, 1.01), en(Math.PI, 0.75, 1.005)], [0.006, 0.02, 0.022, 0.006]);
  for (const s of S) { raya([en(s * 0.3, 0.62, 1.005), en(s * 0.36, 0.95, 1.01), en(s * 1.1, 1.3, 1.01), en(s * 2.4, 0.95, 1.005)], [0.005, 0.017, 0.019, 0.005]); for (const [e, l] of [[0.32, 0.9], [-0.02, 1]]) raya([en(s * 1.42, e - 0.05, 1.01), en(s * 1.75, e, 1.012), en(s * (1.75 + 0.55 * l), e + 0.06, 1.004)], [0.005, 0.019, 0.005]); }
  return { huesos: [[0, 0, 0, -1], [0.118, 0.265, 0.03, 0], [-0.118, 0.265, 0.03, 0]], piezas: [C, M, N, B, ...o, L] };
}

function sentado() {
  const T = new Pieza("cuerpo", { color: NARANJA, tris: 3000, paso: 0.0062, brillo: 0.75, hueso: (q) => { const t = paso(0.24, 0.42, q[1]); return [[0, 1 - t], [1, t]]; } });
  T.mas(elip([0, 0.2, -0.09], [0.178, 0.205, 0.2])).mas(tramo([0, 0.27, -0.03], [0, 0.555, 0.02], 0.152, 0.092), 0.09); for (const s of S) T.mas(elip([s * 0.135, 0.14, 0.0], [0.084, 0.135, 0.155], [0.12, 0, 0]), 0.03); T.menos(suelo, 0.02);
  const cuerpo = T.f, peso = T.hueso, piel = { paso: 0.005, brillo: 0.75, hueso: peso };
  const P = new Pieza("pechera", { ...piel, color: CREMA, tris: 700 }).mas(sobre(cuerpo, 0.0045)).solo(elip([0, 0.4, 0.15], [0.088, 0.17, 0.12]), 0.006);
  for (const [x, y] of [[0, 0.245], [-0.034, 0.275], [0.034, 0.275]]) P.mas(cinta([rayo(cuerpo, [0, y + 0.1, 0], [x, 0, 1], 0.004), rayo(cuerpo, [0, y + 0.03, 0], [x, 0, 1], 0.007), rayo(cuerpo, [0, y - 0.02, 0], [x * 0.8, 0, 1], 0.008)], [0.03, 0.022, 0.003], 0.008, cuerpo, { n: 8 }), 0.008); // mechones del pecho
  const R = new Pieza("rayas", { ...piel, color: RAYA, tris: 2000 });
  for (const [y, fin, w] of [[0.1, 1.95, 0.017], [0.185, 1.55, 0.02], [0.27, 1.5, 0.02], [0.35, 1.45, 0.018], [0.425, 1.6, 0.015]]) for (const s of S) R.mas(cinta([0, 0.3, 0.65, 1].map((t) => rayo(cuerpo, [0, y + t * -0.02 + (1 - t) * 0.02, -0.05], [Math.sin(s * (Math.PI - (Math.PI - fin) * t)), 0, Math.cos(Math.PI - (Math.PI - fin) * t)], 0.001)), [w * 0.8, w, w * 0.9, 0.004], 0.0075, cuerpo, { n: 16 }), 0.003);
  for (const s of S) for (const [y, z] of [[0.215, 0.05], [0.15, 0.075]]) R.mas(cinta([-0.075, -0.02, 0.04].map((d, k) => rayo(cuerpo, [s * 0.1, y - k * 0.012, z + d], [s, 0.1, 0], 0.001)), [0.004, 0.015, 0.004], 0.0075, cuerpo, { n: 10 }), 0.002);
  const pies = new Pieza("pies", { color: CREMA, tris: 900, paso: 0.005, brillo: 0.75, hueso: () => [[0, 1]] }); for (const s of S) { pies.mas(elip([s * 0.152, 0.036, 0.13], [0.05, 0.04, 0.085])); dedos(pies, s * 0.152, 0.2); } pies.menos(suelo, 0.006);
  const patas = S.map((s, i) => { const b = 3 + i * 2; return [
    new Pieza("pata" + s, { color: NARANJA, tris: 700, paso: 0.0052, brillo: 0.75, hueso: (q) => { const a = paso(0.185, 0.275, q[1]), p = paso(0.32, 0.4, q[1]) * 0.7; return [[1, p], [b, (1 - p) * a], [b + 1, (1 - p) * (1 - a)]]; } }).mas(tramo([s * 0.07, 0.345, 0.075], [s * 0.064, 0.09, 0.135], 0.058, 0.043)).mas(cinta([[s * 0.108, 0.255, 0.08], [s * 0.1, 0.25, 0.13]], 0.01, 0.01, null, { n: 4 }), 0.004, NARANJA),
    dedos(new Pieza("media" + s, { color: CREMA, tris: 700, paso: 0.0046, brillo: 0.75, hueso: () => [[b + 1, 1]] }).mas(tramo([s * 0.0645, 0.125, 0.127], [s * 0.064, 0.05, 0.145], 0.0515, 0.047)).mas(elip([s * 0.064, 0.037, 0.165], [0.049, 0.038, 0.058]), 0.02), s * 0.064, 0.21).menos(suelo, 0.006)]; }).flat();
  const A = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 2; A.push([Math.sin(a) * 0.114, 0.538 - Math.cos(a) * 0.016, 0.026 + Math.cos(a) * 0.114]); }
  const K = new Pieza("collar", { color: "#cf2f2f", tris: 900, paso: 0.0046, brillo: 0.4, hueso: () => [[1, 1]] }).mas(cinta(A, 0.017, 0.011, cuerpo, { n: 48 }));
  const cas = [0, 0.494, 0.158], G = new Pieza("cascabel", { color: "#f4bd32", tris: 500, paso: 0.0036, brillo: 0.22, hueso: () => [[1, 1]] }).mas(elip(cas, [0.031, 0.031, 0.031])).mas(cinta(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [Math.sin(a) * 0.031, cas[1] + 0.003, cas[2] + Math.cos(a) * 0.031]; }), 0.004, 0.004, null, { n: 24 }), 0.002).menos(cinta([[-0.012, cas[1] - 0.012, cas[2] + 0.03], [0.012, cas[1] - 0.012, cas[2] + 0.03]], 0.004, 0.006, null, { n: 3 }), 0.001, "#4a2a10");
  const Q = [[0, 0.075, -0.235], [0.13, 0.055, -0.3], [0.27, 0.05, -0.235], [0.335, 0.048, -0.07], [0.31, 0.047, 0.09], [0.215, 0.047, 0.205]];
  return { caja: [[-0.42, 0.05, -0.42], [0.42, 0.8, 0.42]], huesos: [[0, 0.16, -0.08, -1], [0, 0.34, -0.01, 0], [0, 0.565, 0.02, 1], [0.07, 0.345, 0.075, 1], [0.067, 0.21, 0.107, 3], [-0.07, 0.345, 0.075, 1], [-0.067, 0.21, 0.107, 5], ...Q.slice(0, 5).map((q, i) => [...q, i ? 6 + i : 0])], piezas: [T, P, R, pies, ...patas, K, G, ...cola(Q, 7)] };
}
function cola(Q, b) {
  const h = pesoCola(Q, b), C = curva(Q, 40), r = (t) => 0.04 + 0.012 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.9), tr = (a, z) => { const P = []; for (let i = 0; i <= 5; i++) P.push(C[Math.round((a + ((z - a) * i) / 5) * 40)]); return P; };
  const T = new Pieza("cola", { color: NARANJA, tris: 1100, paso: 0.0055, brillo: 0.75, hueso: h }).mas(cinta(C.filter((_, i) => i % 5 === 0), [0, 0.25, 0.5, 0.75, 1].map(r), [0, 0.25, 0.5, 0.75, 1].map(r), null, { n: 30 }));
  const A = new Pieza("aros", { color: RAYA, tris: 900, paso: 0.0052, brillo: 0.75, hueso: h }); for (const [a, z] of [[0.17, 0.23], [0.35, 0.42], [0.53, 0.6], [0.7, 0.76]]) A.mas((x, y, w) => { const m = C[Math.round(((a + z) / 2) * 40)], n = C[Math.round(z * 40)], d = [0, 1, 2].map((k) => n[k] - m[k]), l = Math.hypot(...d); return Math.max(T.f(x, y, w) - 0.004, Math.abs(((x - m[0]) * d[0] + (y - m[1]) * d[1] + (w - m[2]) * d[2]) / l) - 0.0135, Math.hypot(x - m[0], y - m[1], w - m[2]) - 0.08); }, 0.002);
  const P = new Pieza("punta", { color: CREMA, tris: 500, paso: 0.005, brillo: 0.75, hueso: h }).mas(cinta(tr(0.86, 1), [r(0.86) + 0.003, r(0.93) + 0.004, r(1) + 0.004], [r(0.86) + 0.003, r(0.93) + 0.004, r(1) + 0.004], null, { n: 10 }));
  return [T, A, P];
}

function rosca() {
  const eje = (a, k = 1) => [Math.cos(a) * 0.205 * k, 0.118 + 0.022 * Math.sin((a - 0.3) * 0.8), -Math.sin(a) * 0.175 * k], gr = (a) => 0.112 + 0.05 * paso(0.2, 3.2, a);
  const T = new Pieza("cuerpo", { color: NARANJA, tris: 3400, paso: 0.0064, brillo: 0.75 }); for (let i = 0; i < 12; i++) { const a = 0.15 + i * 0.35, b = a + 0.35; T.mas(tramo(eje(a), eje(b), gr(a), gr(b)), 0.02); }
  T.mas(elip([-0.13, 0.1, 0.13], [0.13, 0.115, 0.115], [0, 0.5, 0]), 0.03).mas(elip([0, 0.07, 0.02], [0.13, 0.08, 0.13]), 0.05).menos(suelo, 0.02); const cuerpo = T.f;
  const R = new Pieza("rayas", { color: RAYA, tris: 1900, paso: 0.0052, brillo: 0.75 });
  for (const a of [0.75, 1.25, 1.75, 2.25, 2.75, 3.25]) { const c = eje(a), n = [Math.cos(a), 0, -Math.sin(a)]; R.mas(cinta([-0.75, -0.1, 0.55, 1.15].map((f) => rayo(cuerpo, c, [n[0] * Math.sin(f), Math.cos(f), n[2] * Math.sin(f)], 0.001)), [0.005, 0.02, 0.021, 0.004], 0.0078, cuerpo, { n: 16 }), 0.002); }
  const M = new Pieza("manos", { color: CREMA, tris: 700, paso: 0.005, brillo: 0.75 }).mas(tramo([0.24, 0.045, 0.16], [0.1, 0.042, 0.31], 0.042, 0.043)); for (const k of [-1, 0, 1]) M.mas(elip([0.085 + k * 0.019, 0.036, 0.335 + k * 0.014], [0.021, 0.026, 0.026]), 0.007); M.menos(suelo, 0.006);
  const Q = [4.15, 4.5, 4.85, 5.2, 5.55, 5.85].map((a, i) => [Math.cos(a) * 0.375 + 0.0, 0.05, -Math.sin(a) * (0.345 + i * 0.008)]);
  return { caja: [[-0.45, 0.05, -0.42], [0.5, 0.6, 0.48]], huesos: [[0, 0, 0, -1], [0.165, 0.07, 0.115, 0], ...Q.slice(0, 5).map((q, i) => [...q, i ? 1 + i : 0])], piezas: [T, R, M, ...cola(Q, 2)] };
}
export const GATO = { "byte-cabeza": cabeza, "byte-sentado": sentado, "byte-rosca": rosca };
