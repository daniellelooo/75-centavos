// Lo que la gente lleva en las manos: la taza, la tarjeta, el llavero, los buñuelos. Cada cosa dice por dónde se agarra.
import type { Pieza } from "./gente";

type V3 = [number, number, number];
/** Ángulos de la boca de la taza con la altura que le falta: el golpe queda al frente. */
const BOCA: [number, number][] = [[-0.5, 0], [-0.33, 0.016], [-0.2, 0.02], [-0.02, 0.041], [0.1, 0.029], [0.2, 0.031], [0.36, 0.006], [0.47, 0]];
export const TAZA = { h: 0.122, rb: 0.051, rt: 0.059 };
/** Las caras de la taza [cuatro puntos, color]. La misma sirve en la mano, en la caja y en los bolsillos. */
export function caraTaza(): [V3, V3, V3, V3, string][] {
  const { h, rb, rt } = TAZA, g = 0.0075, F: [V3, V3, V3, V3, string][] = [], A: [number, number][] = [...BOCA]; for (let i = 1; i < 12; i++) A.push([0.47 + ((Math.PI * 2 - 0.97) * i) / 12, 0]); A.push([Math.PI * 2 - 0.5, 0]);
  const r = (y: number) => rb + (rt - rb) * (y / h), P = (a: number, y: number, k = 0): V3 => [Math.sin(a) * (r(y) - k), y, Math.cos(a) * (r(y) - k)];
  for (let i = 0; i + 1 < A.length; i++) {
    const [a, fa] = A[i], [b, fb] = A[i + 1], roto = fa > 0 || fb > 0, ta = h - fa, tb = h - fb, q = roto ? 0.007 : 0;
    F.push([P(a, 0), P(b, 0), P(b, 0.014), P(a, 0.014), "#8a1611"], [P(a, 0.014), P(b, 0.014), P(b, 0.066), P(a, 0.066), "#b3231b"], [P(a, 0.066), P(b, 0.066), P(b, tb - q), P(a, ta - q), "#cf3026"]);
    if (roto) F.push([P(a, ta - q), P(b, tb - q), P(b, tb), P(a, ta), "#fff3e4"]);
    F.push([P(a, ta), P(b, tb), P(b, tb, g), P(a, ta, g), roto ? "#fff8ee" : "#ea5546"], [P(b, tb, g), P(a, ta, g), P(a, 0.05, g), P(b, 0.05, g), "#efe3d4"], [P(b, 0.05, g), P(a, 0.05, g), P(a, 0.012, g), P(b, 0.012, g), "#b9a793"]);
    F.push([P(b, 0), P(a, 0), [0, 0, 0], [0, 0, 0], "#6d100c"], [P(a, 0.012, g), P(b, 0.012, g), [0, 0.012, 0], [0, 0.012, 0], "#8f7f6c"]);
  }
  return F;
}
/** El asa, por puntos. */
export const ASA: V3[] = Array.from({ length: 8 }, (_, i) => { const a = -1.32 + (i * 2.64) / 7; return [-0.05 - Math.cos(a) * 0.041, 0.063 + Math.sin(a) * 0.041, 0]; });
const taza = (p: Pieza) => { for (const [a, b, c, d, k] of caraTaza()) p.cuadro(a, b, c, d, k); for (let i = 0; i + 1 < ASA.length; i++) p.tubo(ASA[i], ASA[i + 1], 0.0115, 7, i === 3 ? "#d8382c" : "#b8251c"); };
/** Cuatro dedos y un pulgar que rodean algo redondo por el lado izquierdo de quien lo tiene. */
const dedos = (p: Pieza, piel: string, R: number, y0: number, paso: number) => {
  for (let f = 0; f < 4; f++) { const y = y0 + f * paso, L = [1.02, 0.74, 0.7, 0.86][f], Q = (a: number, k = 0): V3 => [Math.sin(a) * (R + 0.011 + k), y + (a - 1) * 0.004, Math.cos(a) * (R + 0.011 + k)], as = [2.3, 1.9, 1.5, 1.14, L]; for (let i = 0; i + 1 < as.length; i++) p.tubo(Q(as[i], 0.003), Q(as[i + 1], i + 2 === as.length ? -0.001 : 0.003), 0.0128 - i * 0.0005, 7, piel); const u = Q(L), v = Q(L - 0.06, 0.0045); p.bola(u[0], u[1], u[2], 0.0122, 0.0118, 0.0122, piel, 7, 5); p.bola(v[0], v[1] + 0.001, v[2], 0.0074, 0.007, 0.0074, "#f0c0a0", 6, 4); }
  p.bola(R + 0.02, y0 + paso * 1.35, -0.03, 0.03, 0.045, 0.045, piel, 8, 6); const T: V3[] = [[R + 0.024, y0 + 0.035, -0.02], [R + 0.022, y0 + 0.072, -0.03], [R + 0.006, y0 + 0.104, -0.026]]; for (let i = 0; i < 2; i++) p.tubo(T[i], T[i + 1], 0.0145 - i * 0.0015, 7, piel); p.bola(T[2][0], T[2][1], T[2][2], 0.0135, 0.0135, 0.0135, piel, 7, 5);
};
const llamita = (p: Pieza, x: number, y: number, z: number, e = 1) => p.torno([[0, 0.006 * e], [0.016 * e, 0.015 * e], [0.036 * e, 0.009 * e], [0.056 * e, 0.001]], 6, [[3.4, 1.0, 0.12], [3.6, 1.7, 0.25], [3.4, 1.15, 0.12], [3.0, 0.62, 0.06]], { en: [x, y, z], tapas: false });
const papel = (p: Pieza, w: number, h: number, k: string, lineas: [number, number, number, number, string][]) => { p.caja(0, 0, 0, w, h, 0.004, k); for (const [x, y, a, b, c] of lineas) p.caja(x, y, 0.003, a, b, 0.0015, c); };

export interface Util { /** cuánto sube por encima de su origen: así nunca llega a la cara */ alto: number; /** por dónde la agarra cada mano */ I?: V3; D?: V3; /** hacia un lado y hacia adelante de lo normal */ corre?: V3; inclina?: number; /** junto a la oreja, en radios de cabeza */ cabeza?: V3; /** su frente busca la cámara */ frente?: boolean; /** la mano da la vuelta con la cosa */ gira?: boolean; arma: (p: Pieza, piel: string) => void }
export const UTILES: Record<string, Util> = {
  taza: { alto: 0.122, frente: true, I: [0.072, 0.05, -0.004], D: [-0.07, 0.03, -0.012], arma: (p) => taza(p) },
  tazaM: { alto: 0.122, gira: true, I: [0.088, 0.05, -0.035], arma: (p, piel) => { taza(p); dedos(p, piel, TAZA.rt, 0.022, 0.0245); } },
  tinto: { alto: 0.08, D: [-0.05, 0.03, -0.008], corre: [-0.06, 0, 0], arma: (p) => { p.torno([[0, 0.026], [0.07, 0.037], [0.074, 0.038]], 9, ["#dfe6ea", "#ffffff", "#ffffff"], { tapas: false }).torno([[0.06, 0.034], [0.062, 0.001]], 9, "#3a1a0c", { tapas: false }); } },
  tarjeta: { alto: 0.05, frente: true, D: [-0.1, -0.02, -0.006], inclina: -0.18, arma: (p) => { const L: [number, number, number, number, string][] = [[0, 0.036, 0.17, 0.006, "#b9a068"]]; for (let i = 0; i < 17; i++) for (let j = 0; j < 5; j++) if ((i * 5 + j * 7) % 4 === 0) L.push([-0.08 + i * 0.01, 0.022 - j * 0.014, 0.005, 0.009, "#2c2014"]); papel(p, 0.19, 0.092, "#efdfae", L); p.caja(0.093, 0.044, 0, 0.012, 0.012, 0.006, "#c9b070", undefined, 0, 0, 0.78); } },
  llavero: { alto: 0.075, frente: true, D: [-0.012, 0.055, -0.014], arma: (p) => { p.torno([[-0.004, 0.036], [-0.002, 0.04], [0.002, 0.04], [0.004, 0.036]], 14, "#e8b23e", { en: [0, 0, 0] }); p.P.forEach((_, i) => { if (i % 3 === 1) { const y = p.P[i], z = p.P[i + 1]; p.P[i] = z; p.P[i + 1] = y; const n = p.N[i]; p.N[i] = p.N[i + 1]; p.N[i + 1] = n; } }); p.I.reverse(); p.caja(0, 0, 0.005, 0.04, 0.006, 0.002, "#8a5a10").caja(0, 0.013, 0.005, 0.03, 0.005, 0.002, "#8a5a10").caja(0, -0.013, 0.005, 0.03, 0.005, 0.002, "#8a5a10"); p.tubo([0, 0.038, 0], [0, 0.06, 0], 0.003, 5, "#c8ccd2"); for (const [x, k, a] of [[0.018, "#c8ccd2", 0.35], [-0.02, "#d9a441", -0.3]] as const) p.caja(x, 0.03, -0.008, 0.02, 0.018, 0.004, k, undefined, 0, 0, a).caja(x * 2.1, 0.0, -0.008, 0.008, 0.055, 0.004, k, undefined, 0, 0, a).caja(x * 2.7, -0.022, -0.008, 0.016, 0.007, 0.004, k, undefined, 0, 0, a); } },
  cedula: { alto: 0.045, frente: true, D: [-0.05, -0.022, -0.006], corre: [-0.03, 0, 0], inclina: -0.12, arma: (p) => papel(p, 0.118, 0.076, "#f2e6bc", [[0, 0.03, 0.118, 0.014, "#c8503a"], [-0.034, -0.006, 0.034, 0.042, "#8fb4c4"], [-0.034, -0.004, 0.018, 0.018, "#d99a6c"], [-0.034, -0.02, 0.026, 0.012, "#5b2a78"], [0.022, 0.01, 0.056, 0.005, "#5a4a34"], [0.022, -0.004, 0.056, 0.005, "#5a4a34"], [0.014, -0.018, 0.04, 0.008, "#8a2f22"]]) },
  turno: { alto: 0.04, frente: true, D: [-0.028, -0.02, -0.005], corre: [-0.03, 0, 0], inclina: -0.2, arma: (p) => papel(p, 0.06, 0.075, "#fff8e8", [[0, 0.026, 0.044, 0.006, "#c8503a"], [-0.011, -0.004, 0.014, 0.026, "#1a1a2e"], [-0.011, -0.004, 0.006, 0.016, "#fff8e8"], [0.011, -0.004, 0.014, 0.026, "#1a1a2e"], [0.011, -0.004, 0.006, 0.016, "#fff8e8"]]) },
  recibo: { alto: 0.09, frente: true, I: [0.05, -0.05, -0.006], D: [-0.05, -0.05, -0.006], inclina: -0.3, arma: (p) => papel(p, 0.105, 0.2, "#fbfbf2", [[0, 0.08, 0.07, 0.01, "#2a3a8a"], ...[0.056, 0.04, 0.024, 0.008, -0.008, -0.024].map((y, i): [number, number, number, number, string] => [-0.01 + (i % 2) * 0.008, y, 0.07 - (i % 3) * 0.012, 0.004, "#6a6f86"]), [0, -0.055, 0.08, 0.014, "#c8402a"]]) },
  bunuelos: { alto: 0.15, I: [0.1, 0.04, 0], D: [-0.1, 0.04, 0], arma: (p) => { p.caja(0, 0.06, 0, 0.19, 0.12, 0.13, "#c89a64").caja(0, 0.121, 0, 0.17, 0.004, 0.11, "#7a5430").caja(0, 0.06, 0.067, 0.1, 0.05, 0.002, "#f0e2c0").caja(0, 0.066, 0.069, 0.07, 0.01, 0.002, "#b8432a").caja(0, 0.049, 0.069, 0.05, 0.007, 0.002, "#b8432a"); for (const [x, z, y] of [[-0.05, 0.02, 0.122], [0.005, -0.02, 0.126], [0.055, 0.018, 0.12], [-0.01, 0.03, 0.118]]) p.bola(x, y, z, 0.034, 0.03, 0.034, "#d8923a", 8, 5); } },
  plato: { alto: 0.14, I: [0.088, -0.004, -0.01], D: [-0.088, -0.004, -0.01], arma: (p) => { p.torno([[0, 0.03], [0.007, 0.082], [0.013, 0.09]], 12, ["#c8b8e0", "#f4f0ff", "#ffffff"]).torno([[0.012, 0.03], [0.028, 0.05], [0.052, 0.05], [0.074, 0.03], [0.08, 0.006]], 9, ["#a85a20", "#d8923a", "#e8a84a", "#e0a044", "#c88432"], { tapas: false }); p.tubo([0, 0.076, 0], [0.003, 0.116, 0], 0.0045, 5, "#fff0d8"); } },
  platoL: { alto: 0.17, I: [0.088, -0.004, -0.01], D: [-0.088, -0.004, -0.01], arma: (p, k) => { UTILES.plato.arma(p, k); llamita(p, 0.003, 0.116, 0, 0.9); } },
  fosforo: { alto: 0.11, D: [-0.008, 0, -0.01], corre: [-0.09, 0.01, 0.02], arma: (p) => { p.tubo([0, 0, 0], [0.004, 0.066, 0], 0.0035, 5, "#f0dcb0"); llamita(p, 0.004, 0.064, 0, 0.95); } },
  linterna: { alto: 0.05, D: [0, -0.012, -0.05], corre: [-0.13, -0.16, 0.02], arma: (p) => { p.tubo([0, 0, -0.1], [0, 0, 0.05], 0.019, 9, "#c4281f").tubo([0, 0, 0.05], [0, 0, 0.1], 0.027, 9, "#1a1d22"); p.tubo([0, 0, 0.1], [0, 0, 0.103], 0.022, 9, [2.6, 2.4, 1.7]); } },
  bocina: { alto: 0, cabeza: [-1.24, 0.66, 0.84], D: [-0.034, -0.035, -0.008], arma: (p) => {
    const a = 0.3, q = (y: number, z: number): V3 => [-0.004, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) * -1 + z * Math.cos(a)]; const C = (y: number, z: number, w: number, h: number, d: number, k: string) => { const e = q(y, z); p.caja(e[0], e[1], e[2], w, h, d, k, undefined, -a, 0, 0); };
    C(0, 0, 0.042, 0.165, 0.056, "#e9e4d6"); C(0.066, 0.001, 0.05, 0.036, 0.06, "#cfc8b6"); C(-0.07, 0.006, 0.05, 0.03, 0.06, "#cfc8b6"); C(0.02, 0, 0.0445, 0.04, 0.036, "#5fae8a"); for (const y of [-0.014, -0.032, -0.05]) C(y, 0, 0.0445, 0.01, 0.036, "#3a3f4a"); const A = q(0.08, -0.018), B = q(0.19, -0.018); p.tubo(A, B, 0.006, 6, "#2a2d36"); p.bola(B[0], B[1], B[2], 0.009, 0.009, 0.009, "#2a2d36", 6, 4);
  } },
};
