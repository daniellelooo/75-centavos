// Muestras: cada instrumento, efecto y sílaba se calcula una sola vez, a 22 kHz como en los discos de la época. No hay archivos de sonido.
export const R = 22050;
export type M = Float32Array;
const TAU = Math.PI * 2; let sem = 7; const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647), blanco = () => rnd() * 2 - 1;

const llena = (seg: number, f: (t: number, i: number) => number): M => { const a = new Float32Array(Math.ceil(seg * R)); for (let i = 0; i < a.length; i++) a[i] = f(i / R, i); return a; };
const cae = (t: number, d: number) => Math.exp(-t / d), sube = (t: number, a: number) => Math.min(1, t / a);
type Mueve = number | ((t: number) => number); const en = (f: Mueve, t: number) => (typeof f === "number" ? f : f(t));
/** Filtro de dos polos: b deja los bajos, a los altos, p una banda. */
const filtra = (x: M, tipo: "b" | "a" | "p", f: Mueve, q = 0.7): M => { let u = 0, v = 0; const k = 1 / q; for (let i = 0; i < x.length; i++) { const g = Math.tan(Math.PI * Math.min(0.46, Math.max(20, en(f, i / R)) / R)), a1 = 1 / (1 + g * (g + k)), a2 = g * a1, d = x[i] - v, v1 = a1 * u + a2 * d, v2 = v + a2 * u + g * a2 * d; u = 2 * v1 - u; v = 2 * v2 - v; x[i] = tipo === "b" ? v2 : tipo === "p" ? v1 * k : x[i] - k * v1 - v2; } return x; };
const ruido = (seg: number, env: (t: number) => number) => llena(seg, (t) => blanco() * env(t));
/** Onda con fase continua. arm = cuánto lleva cada armónico. */
const onda = (seg: number, f: Mueve, arm: number[], env: (t: number) => number): M => { let p = 0; return llena(seg, (t) => { const q = en(f, t); p += (TAU * q) / R; let s = 0; for (let k = 0; k < arm.length; k++) if (arm[k] && q * (k + 1) < 10500) s += arm[k] * Math.sin(p * (k + 1)); return s * env(t); }); };
const CUA = [1, 0, 0.33, 0, 0.2, 0, 0.14], SIE = [1, 0.5, 0.33, 0.25, 0.2, 0.17, 0.14, 0.12], TRI = [1, 0, 0.11, 0, 0.04], SEN = [1];
/** Junta pedazos: [muestra, cuándo entra, cuánto]. */
const junta = (...p: [M, number?, number?][]): M => { const n = Math.max(...p.map(([m, e = 0]) => Math.round(e * R) + m.length)), a = new Float32Array(n); for (const [m, e = 0, v = 1] of p) { const o = Math.round(e * R); for (let i = 0; i < m.length; i++) a[o + i] += m[i] * v; } return a; };
/** Varios parciales que se apagan cada uno a su ritmo: campanas, metal, marimba. */
const suena = (seg: number, f: number, ps: [number, number, number][], ataque = 0.001) => { const fa = ps.map(() => rnd() * TAU); return llena(seg, (t) => { let s = 0; for (let k = 0; k < ps.length; k++) { const [r, v, d] = ps[k]; if (f * r < 10500) s += v * Math.exp(-t / d) * Math.sin(TAU * f * r * t + fa[k] * (ps.length > 4 ? 1 : 0)); } return s * sube(t, ataque); }); };
const metal = (seg: number, f: number, d: number) => suena(seg, f, [[1, 0.8, d], [1.41, 0.7, d * 0.8], [2.09, 0.6, d * 0.6], [2.56, 0.5, d * 0.5], [3.33, 0.4, d * 0.35], [4.17, 0.35, d * 0.25]]);
const golpe = (seg: number, f0: number, f1: number, d: number, r = 0.35, fr = 900) => junta([onda(seg, (t) => f1 + (f0 - f1) * cae(t, 0.022), SEN, (t) => cae(t, d) * sube(t, 0.0015))], [filtra(ruido(Math.min(seg, d * 3), (t) => cae(t, d * 0.4)), "b", fr), 0, r * 2.4]);
const clic = (f: number, d = 0.004, q = 1.6) => filtra(ruido(d * 9, (t) => cae(t, d)), "p", f, q);
const pip = (f: Mueve, seg: number, arm = CUA, d = 0.42) => onda(seg, f, arm, (t) => sube(t, 0.0025) * cae(t, seg * d) * Math.min(1, (seg - t) / 0.006));
/** Lo más fuerte que suena en 50 ms: sirve para dejar todo parejo. */
export const fuerza = (a: M) => { const w = Math.min(a.length, Math.round(0.05 * R)); let s = 0, m = 0; for (let i = 0; i < a.length; i++) { s += a[i] * a[i]; if (i >= w) s -= a[i - w] * a[i - w]; if (s > m) m = s; } return Math.sqrt(m / w); };
/** Lleva la muestra a un nivel, redondea los picos y cierra sin chasquido. */
export const nivela = (a: M, n: number, cierra = true): M => { const f = fuerza(a) || 1, k = n / f; for (let i = 0; i < a.length; i++) { const x = a[i] * k; a[i] = Math.abs(x) < 0.5 ? x : Math.sign(x) * (0.5 + 0.45 * Math.tanh((Math.abs(x) - 0.5) / 0.45)); } if (cierra) for (let i = 1; i <= 64 && i < a.length; i++) a[a.length - i] *= i / 64; return a; };
/** Ruido que se repite sin que se note la costura. */
const vuelta = (seg: number, f: (s: number) => M): M => { const x = 0.35, a = f(seg + x), n = Math.round(seg * R), c = a.length - n, b = a.slice(0, n); for (let i = 0; i < c; i++) { const k = i / c; b[i] = a[i] * Math.sqrt(k) + a[n + i] * Math.sqrt(1 - k); } return b; };
/** Sonido sostenido hecho de armónicos que caben enteros en la vuelta: se repite sin costura. */
const sostiene = (f: number, seg: number, arm: (k: number, hz: number) => number, des = [0], tope = 8000) => { const a = new Float32Array(Math.round(seg * R)), n = Math.floor(tope / f); for (const d of des) for (let k = 1; k <= n; k++) { const hz = Math.round(f * k * (1 + d) * seg) / seg, v = arm(k, hz); if (v < 0.004) continue; const p = rnd() * TAU; for (let i = 0; i < a.length; i++) a[i] += v * Math.sin((TAU * hz * i) / R + p); } return a; };
/** Cuerda pulsada: un pedacito de ruido que da vueltas y se va apagando. */
const pulsada = (n: number, seg: number, brillo: number, d: number) => { const b = Array.from({ length: n }, blanco); let u = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) b[i] = b[i] * brillo + b[(i + n - 1) % n] * (1 - brillo); return llena(seg, (_t, i) => { const k = i % n, v = b[k]; u = (v + b[(k + 1) % n]) * 0.5; b[k] = u * d; return v; }); };

// ---- instrumentos
export interface Ins { m: () => M; /** nota de la muestra, en hercios */ f: number; lazo?: boolean; /** entra y sale en segundos */ a?: number; s?: number }
const forma = (...F: [number, number, number][]) => (hz: number) => F.reduce((s, [f, w, v]) => s + v * Math.exp(-(((hz - f) / w) ** 2)), 0.02);
const C4 = 261.63, AA = forma([720, 190, 1], [1180, 220, 0.6], [2600, 420, 0.22]);
export const INS: Record<string, Ins> = {
  piano: { f: C4, s: 0.35, m: () => llena(2.2, (t) => { const p = TAU * C4 * t; return Math.sin(p + 1.15 * cae(t, 0.34) * Math.sin(p)) * cae(t, 0.85) * sube(t, 0.002) + 0.16 * Math.sin(p * 2 + 0.5 * cae(t, 0.1) * Math.sin(p * 14)) * cae(t, 0.16); }) },
  cuerdas: { f: C4, lazo: true, a: 0.45, s: 0.9, m: () => sostiene(C4, 2, (k, hz) => (1 / k) * (hz < 2400 ? 1 : Math.exp(-(hz - 2400) / 1500)), [-0.004, 0, 0.0045]) },
  coro: { f: C4, lazo: true, a: 0.5, s: 1, m: () => sostiene(C4, 2, (k, hz) => AA(hz) / k ** 0.3, [-0.0045, 0.0015, 0.005], 4200) },
  flauta: { f: C4 * 2, lazo: true, a: 0.06, s: 0.12, m: () => junta([sostiene(C4 * 2, 1, (k) => [0, 1, 0.32, 0.14, 0.05, 0.02][k] ?? 0)], [filtra(vuelta(1, (s) => ruido(s, () => 1)), "p", C4 * 4, 2.5), 0, 0.09]) },
  organo: { f: C4, lazo: true, a: 0.05, s: 0.25, m: () => sostiene(C4, 2, (k) => [0, 1, 0.55, 0.4, 0.3, 0, 0.16, 0, 0.12][k] ?? 0, [0, 0.003]) },
  acordeon: { f: C4 * 2, lazo: true, a: 0.018, s: 0.07, m: () => sostiene(C4 * 2, 1, (k) => (k % 2 ? 1 : 0.55) / k ** 0.85, [-0.0035, 0.004], 7500) },
  zumbido: { f: 73.42, lazo: true, a: 2, s: 2.2, m: () => sostiene(73.42, 4, (k) => 1 / k ** 1.7, [-0.006, 0, 0.007], 620) },
  caja: { f: C4 * 4, s: 0.5, m: () => junta([suena(1.7, C4 * 4, [[1, 1, 0.5], [4.02, 0.16, 0.16], [6.9, 0.07, 0.05]])], [clic(5200, 0.002), 0, 0.25]) },
  marimba: { f: C4, s: 0.2, m: () => junta([suena(0.9, C4, [[1, 1, 0.2], [3.93, 0.28, 0.06], [9.2, 0.08, 0.02]])], [clic(1500, 0.003), 0, 0.35]) },
  pizz: { f: R / 112, s: 0.12, m: () => filtra(pulsada(112, 1.1, 0.5, 0.988), "b", 3200) },
  bajo: { f: 65.41, s: 0.09, m: () => llena(1.5, (t) => { const p = TAU * 65.41 * t; return (Math.sin(p + 0.9 * cae(t, 0.08) * Math.sin(p * 2)) + 0.34 * Math.sin(p * 2) * cae(t, 0.3) + 0.12 * Math.sin(p * 3) * cae(t, 0.12)) * cae(t, 0.75) * sube(t, 0.004); }) },
  pulso: { f: C4, s: 0.1, m: () => filtra(onda(0.5, C4, SIE, (t) => cae(t, 0.15) * sube(t, 0.002)), "b", (t) => 700 + 2600 * cae(t, 0.07), 1.3) },
  campana: { f: C4 * 2, s: 1.2, m: () => suena(3, C4 * 2, [[0.5, 0.35, 1.3], [1, 0.8, 0.95], [1.19, 0.4, 0.7], [1.5, 0.25, 0.5], [2, 0.5, 0.45], [2.74, 0.22, 0.25], [3.76, 0.12, 0.14]]) },
  bombo: { f: 1, m: () => golpe(0.35, 120, 47, 0.1, 0.18, 1800) },
  aro: { f: 1, m: () => junta([suena(0.09, 820, [[1, 0.7, 0.012], [2.3, 0.5, 0.008]])], [clic(2600, 0.004), 0, 0.8]) },
  plato: { f: 1, m: () => filtra(ruido(0.07, (t) => cae(t, 0.014)), "a", 6200) },
  semillas: { f: 1, m: () => filtra(ruido(0.09, (t) => sube(t, 0.016) * cae(t, 0.022)), "p", 5400, 0.9) },
  guacharaca: { f: 1, m: () => filtra(llena(0.1, (t) => blanco() * (0.3 + 0.7 * Math.abs(Math.sin(Math.PI * 62 * t))) * sube(t, 0.01) * cae(t, 0.045)), "p", 4300, 1.1) },
  cencerro: { f: 1, m: () => suena(0.28, 562, [[1, 0.7, 0.07], [1.5, 0.75, 0.055], [2.9, 0.2, 0.02]]) },
  llamador: { f: 1, m: () => golpe(0.22, 300, 236, 0.05, 0.16, 2400) },
  alegre: { f: 1, m: () => golpe(0.34, 250, 178, 0.1, 0.1, 1500) },
  tambora: { f: 1, m: () => golpe(0.4, 104, 71, 0.13, 0.22, 700) },
  tictac: { f: 1, m: () => junta([clic(2100, 0.003, 3)], [suena(0.05, 1480, [[1, 0.5, 0.008]])]) },
  hierro: { f: 1, m: () => metal(1.1, 318, 0.3) },
};

// ---- lo que se oye en cada sitio
export const AMB: Record<string, () => M> = {
  lluvia: () => vuelta(5, (s) => { const a = filtra(filtra(ruido(s, (t) => 0.8 + 0.2 * Math.sin(t * 1.3)), "a", 700), "b", 5200); for (let i = 0; i < s * 34; i++) { const o = Math.floor(rnd() * (a.length - 600)), v = 0.25 + rnd() * 0.9, f = 1500 + rnd() * 3200; for (let k = 0; k < 420; k++) a[o + k] += v * Math.exp(-k / 70) * Math.sin((TAU * f * k) / R) * 0.5; } return a; }),
  viento: () => vuelta(8, (s) => filtra(ruido(s, (t) => 0.55 + 0.45 * Math.sin(t * 0.79) * Math.sin(t * 0.31 + 1)), "p", (t) => 380 + 210 * Math.sin(t * 0.55) + 90 * Math.sin(t * 1.7), 2.2)),
  tubo: () => junta([sostiene(120, 2, (k) => [0, 1, 0.5, 0.3, 0.2, 0.16, 0.12, 0.08, 0.06][k] ?? 0)], [filtra(vuelta(2, (s) => ruido(s, () => 1)), "a", 4000), 0, 0.05]),
  cuarto: () => vuelta(5, (s) => filtra(ruido(s, () => 1), "b", 210)),
  motor: () => junta([sostiene(58, 2, (k) => 1 / k ** 1.25, [0, 0.01], 900)], [filtra(vuelta(2, (s) => ruido(s, (t) => 0.7 + 0.3 * Math.sin(TAU * 4 * t))), "b", 500), 0, 0.5]),
  ciudad: () => vuelta(9, (s) => { const a = filtra(ruido(s, () => 0.5), "b", 300); for (const [e, v, f] of [[0.9, 0.9, 92], [1.3, 0.6, 130], [3.4, 1, 78], [3.5, 0.5, 120], [5.8, 0.7, 104], [7.1, 0.9, 84], [7.25, 0.55, 140]]) { const b = golpe(0.9, f * 1.5, f * 0.7, 0.16, 0.5, 600), o = Math.round(e * R); for (let i = 0; i < b.length && o + i < a.length; i++) a[o + i] += b[i] * v * 0.9; } return a; }),
};

// ---- efectos
export interface Efecto { m: () => M; /** nivel, 1 es lo normal */ v?: number; /** cuánto retumba */ r?: number; /** cuánto cambia el tono cada vez */ d?: number }
const notas = (fs: number[], paso: number, seg: number, arm: number[] = TRI, d = 0.4) => junta(...fs.map((f, i): [M, number, number] => [pip(f, seg, arm, d), i * paso, 1]));
const serie = (n: number, cuando: (k: number) => number, que: (k: number) => M, v: (k: number) => number = () => 1) => junta(...Array.from({ length: n }, (_, k): [M, number, number] => [que(k), cuando(k), v(k)]));
const chirrido = (seg: number, f0: number, f1: number) => filtra(onda(seg, (t) => f0 + (f1 - f0) * (t / seg) + 26 * Math.sin(t * 61) + 40 * Math.sin(t * 23), SIE, (t) => Math.sin(Math.PI * Math.min(1, t / seg)) * (0.45 + 0.55 * Math.abs(Math.sin(t * 47)))), "p", (f0 + f1), 1.4);
const roce = (seg: number, f: Mueve, q = 1, env: (t: number) => number = (t) => Math.sin(Math.PI * t / seg)) => filtra(ruido(seg, env), "p", f, q);
export const EFECTOS: Record<string, Efecto> = {
  tic: { v: 0.55, m: () => pip(1180, 0.04) }, cursor: { v: 0.38, m: () => pip(880, 0.032) }, pasa: { v: 0.3, m: () => junta([pip(590, 0.03)], [pip(880, 0.035), 0.022]) }, atras: { v: 0.5, m: () => junta([pip(740, 0.045)], [pip(494, 0.07), 0.045]) },
  menu: { v: 0.6, r: 0.2, m: () => notas([392, 523, 659, 784], 0.035, 0.22) }, usa: { v: 0.42, m: () => junta([clic(1900, 0.004)], [pip(523, 0.05, TRI), 0.005, 0.5]) }, marca: { v: 1.15, r: 0.6, m: () => junta([filtra(onda(3.4, (t) => 55 + 1.5 * Math.sin(t * 3), SIE, (t) => sube(t, 0.9) * cae(Math.max(0, t - 1.2), 0.8)), "b", (t) => 160 + 1500 * sube(t, 1.3) * cae(Math.max(0, t - 1.3), 0.7))], ...[220, 330, 440, 660, 987.77].map((f, i): [M, number, number] => [suena(2.2, f, [[1, 0.6, 0.8], [2, 0.25, 0.4], [3, 0.12, 0.2]], 0.01), 1.0 + i * 0.09, 0.5]), [filtra(ruido(2, (t) => sube(t, 1) * cae(Math.max(0, t - 1), 0.25)), "a", 4500), 0.1, 0.1]) },
  empieza: { v: 1, r: 0.5, m: () => junta([golpe(0.8, 110, 44, 0.24, 0.3)], ...[293.66, 440, 587.33, 698.46, 880].map((f, i): [M, number, number] => [suena(1.3, f, [[1, 0.6, 0.42], [2, 0.2, 0.2]], 0.004), i * 0.055, 0.42])) },
  papel: { v: 0.55, d: 0.08, m: () => filtra(ruido(0.34, (t) => Math.exp(-(((t - 0.05) / 0.03) ** 2)) + 0.8 * Math.exp(-(((t - 0.15) / 0.045) ** 2)) * (0.5 + 0.5 * Math.abs(Math.sin(t * 320))) + 0.5 * Math.exp(-(((t - 0.26) / 0.03) ** 2))), "p", 3300, 0.7) },
  apunta: { v: 0.6, r: 0.25, m: () => junta([roce(0.07, 3600, 1.5), 0, 0.8], [roce(0.09, 3000, 1.5), 0.085, 0.9], [suena(0.7, 1318.5, [[1, 0.5, 0.2], [2, 0.14, 0.1]]), 0.2, 0.55], [suena(0.8, 1760, [[1, 0.5, 0.24], [2, 0.12, 0.1]]), 0.28, 0.5]) },
  campana: { v: 0.85, r: 0.5, m: () => suena(2.6, 659.26, [[0.5, 0.35, 1.1], [1, 0.8, 0.8], [1.19, 0.35, 0.6], [1.5, 0.22, 0.45], [2, 0.45, 0.4], [2.74, 0.2, 0.22]]) },
  cito: { v: 0.5, m: () => junta([roce(0.16, 1900, 1, (t) => cae(t, 0.05)), 0, 0.9], [pip(987.77, 0.09, SEN, 0.9), 0.05, 0.5], [clic(1400, 0.006), 0.15, 0.7]) },
  paso: { v: 0.34, r: 0.12, d: 0.14, m: () => junta([golpe(0.09, 150, 88, 0.02, 0.5, 1100)], [clic(1700, 0.005), 0.004, 0.3]) }, paso2: { v: 0.26, d: 0.14, m: () => golpe(0.1, 120, 76, 0.024, 0.5, 520) },
  abre: { v: 0.8, r: 0.35, m: () => junta([clic(1500, 0.007)], [metal(0.14, 520, 0.03), 0.01, 0.35], [chirrido(0.75, 300, 420), 0.12, 0.42], [golpe(0.25, 90, 60, 0.06, 0.4, 500), 0.84, 0.7]) }, cierra: { v: 0.9, r: 0.35, m: () => junta([golpe(0.3, 130, 62, 0.07, 0.6, 900)], [metal(0.2, 430, 0.04), 0.03, 0.4], [clic(1800, 0.006), 0.07, 0.6]) },
  puerta: { v: 0.9, r: 0.4, m: () => junta([metal(0.16, 610, 0.03), 0, 0.5], [clic(1500, 0.008), 0.03, 0.8], [roce(0.55, (t) => 420 + 300 * t, 0.9), 0.1, 0.7], [golpe(0.4, 120, 54, 0.09, 0.6, 800), 0.62, 1], [metal(0.3, 380, 0.06), 0.63, 0.35]) }, puerta2: { v: 0.8, r: 0.3, m: () => junta([clic(1900, 0.007), 0, 0.8], [roce(0.5, (t) => 700 - 400 * t, 0.9), 0.06, 0.55], [golpe(0.3, 140, 66, 0.06, 0.6, 1000), 0.52, 0.9], [clic(2400, 0.005), 0.56, 0.5]) },
  portazo: { v: 1.5, r: 0.75, m: () => junta([golpe(0.9, 150, 42, 0.2, 0.9, 1500)], [metal(1, 196, 0.24), 0.005, 0.5], [clic(2200, 0.012), 0, 0.9]) }, picaporte: { v: 0.6, d: 0.05, m: () => junta([metal(0.08, 900, 0.016), 0, 0.7], [clic(2000, 0.006), 0.02], [metal(0.1, 760, 0.02), 0.13, 0.7], [clic(1500, 0.006), 0.15, 0.9]) },
  tecla: { v: 0.34, d: 0.1, m: () => junta([clic(2500, 0.004)], [clic(1100, 0.007), 0.012, 0.6], [clic(3000, 0.003), 0.05, 0.35]) }, tecla2: { v: 0.42, d: 0.08, m: () => junta([clic(1900, 0.005)], [golpe(0.05, 210, 150, 0.012, 0.2), 0.004, 0.5], [clic(2800, 0.003), 0.06, 0.4]) },
  corre: { v: 0.5, r: 0.15, m: () => serie(9, (k) => k * 0.045, (k) => pip([523, 784, 659, 988, 587, 1175, 784, 1318, 1568][k], 0.042, CUA, 0.6), (k) => 0.6 + k * 0.05) }, mal: { v: 0.62, m: () => junta([pip(196, 0.15, CUA, 1.2)], [pip(147, 0.24, CUA, 0.8), 0.15]) }, bien: { v: 0.72, r: 0.4, m: () => junta(...[523.25, 659.26, 783.99, 1046.5].map((f, i): [M, number, number] => [suena(0.95, f, [[1, 0.7, 0.26], [2, 0.25, 0.14], [4, 0.1, 0.05]], 0.002), i * 0.075, i === 3 ? 1 : 0.75])) },
  objeto: { v: 0.8, r: 0.45, m: () => junta(...([[587.33, 0], [783.99, 0.11], [987.77, 0.22], [880, 0.36], [1174.66, 0.5]] as const).map(([f, e]): [M, number, number] => [junta([suena(1, f, [[1, 0.7, 0.3], [2, 0.3, 0.16], [3, 0.12, 0.08]], 0.002)], [suena(1, f / 2, [[1, 0.3, 0.3]], 0.004)]), e, e > 0.4 ? 1 : 0.8])) },
  ascensor: { v: 0.85, r: 0.3, m: () => junta([golpe(0.4, 110, 52, 0.09, 0.6, 700)], [metal(0.3, 260, 0.06), 0.02, 0.3], [filtra(onda(2, (t) => 46 + 34 * sube(t, 1.1) - 20 * sube(Math.max(0, t - 1.5), 0.5), SIE, (t) => sube(t, 0.4) * Math.min(1, (2 - t) / 0.4)), "b", 620), 0.12, 0.7], [golpe(0.3, 90, 50, 0.07, 0.5, 600), 2.02, 0.7]) },
  apagon: { v: 1.2, r: 0.5, m: () => junta([metal(0.3, 240, 0.06), 0, 0.5], [golpe(0.4, 140, 50, 0.1, 0.7, 1200)], [filtra(onda(1.7, (t) => 26 + 190 * cae(t, 0.5), SIE, (t) => cae(t, 0.75)), "b", (t) => 200 + 1900 * cae(t, 0.4)), 0.03, 0.9]) },
  sello: { v: 0.85, r: 0.15, m: () => junta([golpe(0.16, 190, 92, 0.034, 0.8, 1500)], [clic(1200, 0.01), 0.006, 0.6], [roce(0.07, 2600, 1, (t) => cae(t, 0.02)), 0.1, 0.3]) }, fusible: { v: 0.7, d: 0.05, m: () => junta([suena(0.12, 1900, [[1, 0.6, 0.018], [1.8, 0.4, 0.01]])], [clic(1300, 0.006), 0.05], [pip(120, 0.2, CUA, 0.5), 0.07, 0.4]) },
  palanca: { v: 1, r: 0.3, m: () => junta([roce(0.12, 900, 1), 0, 0.5], [golpe(0.3, 150, 60, 0.07, 0.8, 1100), 0.11], [metal(0.35, 330, 0.07), 0.11, 0.5]) }, salta: { v: 0.8, r: 0.15, m: () => junta([clic(2600, 0.006)], [roce(0.2, (t) => 3800 - 9000 * t, 0.8, (t) => cae(t, 0.05) * (0.4 + 0.6 * Math.abs(Math.sin(t * 410)))), 0.01, 0.9], [golpe(0.14, 130, 70, 0.03, 0.4), 0.03, 0.8]) },
  traba: { v: 0.8, r: 0.25, d: 0.05, m: () => junta([clic(1400, 0.008)], [metal(0.24, 480, 0.05), 0.004, 0.6], [golpe(0.14, 120, 70, 0.03, 0.4), 0.05, 0.9], [metal(0.16, 390, 0.03), 0.055, 0.4]) }, torniquete: { v: 0.8, r: 0.2, m: () => junta([serie(6, (k) => k * 0.07, () => clic(1700, 0.005), (k) => 0.5 + k * 0.06)], [golpe(0.3, 110, 58, 0.07, 0.6, 800), 0.46, 1], [metal(0.3, 300, 0.06), 0.47, 0.5]) },
  dial: { v: 0.4, m: () => junta([clic(1900, 0.005)], [clic(1500, 0.005), 0.06, 0.7]) }, tope: { v: 0.6, m: () => golpe(0.13, 230, 150, 0.026, 0.4, 1200) }, ficha: { v: 0.6, d: 0.06, m: () => junta([suena(0.09, 1250, [[1, 0.6, 0.014], [2.4, 0.35, 0.008]])], [golpe(0.07, 240, 160, 0.014, 0.3), 0, 0.5]) }, lamina: { v: 0.34, d: 0.2, m: () => junta([clic(1500, 0.006)], [roce(0.04, 2300, 1, (t) => cae(t, 0.012)), 0, 0.5]) },
  greca: { v: 0.6, m: () => junta([roce(1.7, (t) => 2800 + 700 * Math.sin(t * 3), 0.7, (t) => sube(t, 0.25) * Math.min(1, (1.7 - t) / 0.5) * (0.7 + 0.3 * Math.sin(t * 29))), 0, 0.6], [serie(13, (k) => 0.18 + k * 0.1 + (k % 3) * 0.02, (k) => pip((t) => 180 + (k % 4) * 55 + t * 1500, 0.06, SEN, 0.8)), 0, 0.5]) },
  tambor: { v: 0.75, r: 0.2, m: () => serie(22, (k) => 0.92 * (k / 22) ** 1.5, (k) => (k % 2 ? clic(1500, 0.005) : junta([clic(1900, 0.005)], [metal(0.06, 700, 0.01), 0, 0.3])), (k) => 0.6 + 0.4 * (k / 22)) }, prende: { v: 0.6, r: 0.25, m: () => junta([suena(0.16, 2350, [[1, 0.5, 0.03], [1.6, 0.3, 0.015]])], [suena(0.16, 2200, [[1, 0.5, 0.03]]), 0.13, 0.7], [golpe(0.15, 120, 100, 0.03, 0.2), 0.24, 0.6], [onda(0.5, 120, CUA, (t) => sube(t, 0.05) * cae(t, 0.2)), 0.24, 0.3]) },
  estante: { v: 0.95, r: 0.4, m: () => junta([filtra(ruido(2, (t) => sube(t, 0.3) * Math.min(1, (2 - t) / 0.25) * (0.7 + 0.3 * Math.sin(t * 38))), "b", 260), 0, 1.6], [serie(16, (k) => 0.12 + k * 0.115, () => clic(900, 0.008), () => 0.35)], [chirrido(0.7, 240, 200), 0.5, 0.16], [golpe(0.5, 100, 44, 0.12, 0.7, 700), 1.95, 1.3]) },
  tiza: { v: 0.45, d: 0.12, m: () => junta([clic(2500, 0.004)], [roce(0.13, (t) => 3600 + 2600 * t, 2.4), 0.008, 0.8]) }, tubo: { v: 0.9, r: 0.35, m: () => junta([roce(0.85, (t) => 500 + 2400 * (t / 0.85) ** 2, 1.5, (t) => (t / 0.85) ** 1.5 * Math.min(1, (0.85 - t) / 0.05))], [golpe(0.3, 210, 96, 0.06, 0.6, 1300), 0.84, 1.2], [metal(0.2, 540, 0.03), 0.85, 0.3]) },
  zumba: { v: 0.6, m: () => filtra(onda(0.4, 120, SIE, (t) => sube(t, 0.01) * Math.min(1, (0.4 - t) / 0.05) * (0.7 + 0.3 * Math.sign(Math.sin(t * 190)))), "p", 900, 0.6) }, reja: { v: 0.85, r: 0.5, m: () => junta([metal(0.3, 420, 0.06), 0, 0.5], [filtra(ruido(1.3, (t) => Math.sin(Math.PI * t / 1.3) * (0.5 + 0.5 * Math.abs(Math.sin(t * 52)))), "p", 1300, 0.9), 0.05, 0.7], [chirrido(1, 520, 700), 0.15, 0.22], [golpe(0.4, 130, 60, 0.08, 0.5, 900), 1.35, 1], [metal(0.6, 350, 0.14), 1.36, 0.6]) },
  vidrio: { v: 0.8, r: 0.4, m: () => serie(3, (k) => k * 0.19, () => junta([golpe(0.16, 330, 240, 0.03, 0.3, 1800)], [suena(0.2, 1480, [[1, 0.25, 0.04], [1.7, 0.16, 0.025]])])) }, buzon: { v: 0.85, r: 0.3, m: () => junta([chirrido(0.28, 620, 480), 0, 0.25], [golpe(0.22, 160, 80, 0.05, 0.6, 1000), 0.3], [metal(0.35, 360, 0.08), 0.3, 0.7], [golpe(0.2, 110, 60, 0.05, 0.6, 500), 0.52, 0.8]) },
  taxi: { v: 0.7, r: 0.2, m: () => junta([filtra(onda(2.4, (t) => 62 + 16 * Math.sin(Math.PI * t / 2.4), SIE, (t) => Math.sin(Math.PI * t / 2.4) * (0.8 + 0.2 * Math.sin(t * 88))), "b", 480), 0, 1], [filtra(ruido(2.4, (t) => Math.sin(Math.PI * t / 2.4) ** 2), "p", 1700, 0.5), 0, 0.5]) }, telefono: { v: 0.6, r: 0.3, m: () => junta(...[0, 0.42].map((e): [M, number, number] => [onda(0.34, (t) => (Math.sin(t * TAU * 22) > 0 ? 1046 : 1318), TRI, (t) => sube(t, 0.005) * Math.min(1, (0.34 - t) / 0.03)), e, 1])) },
  rueda: { v: 0.85, r: 0.45, m: () => junta([serie(20, (k) => k * 0.08, () => junta([clic(1100, 0.006)], [metal(0.07, 500, 0.014), 0, 0.4]), () => 0.6)], [filtra(onda(1.7, (t) => 74 + 9 * Math.sin(t * 7), SIE, (t) => Math.sin(Math.PI * t / 1.7)), "b", 400), 0, 0.35]) }, boveda: { v: 1.3, r: 0.8, m: () => junta([golpe(0.9, 90, 34, 0.24, 0.8, 600)], [metal(1.2, 142, 0.35), 0.02, 0.5], [roce(1.5, (t) => 3600 - 1500 * t, 0.6, (t) => sube(t, 0.1) * cae(t, 0.5)), 0.15, 0.25], [filtra(ruido(2, (t) => sube(t, 0.5) * Math.min(1, (2 - t) / 0.6)), "b", 170), 0.35, 1.8], [golpe(0.9, 80, 34, 0.24, 0.8, 500), 2.25, 1]) },
  volador: { v: 1, r: 0.6, d: 0.16, m: () => junta([onda(0.75, (t) => 620 + 1500 * (t / 0.75) ** 0.7, SEN, (t) => sube(t, 0.1) * Math.min(1, (0.75 - t) / 0.2) * (0.6 + 0.4 * Math.sin(t * 150))), 0, 0.16], [golpe(0.9, 130, 40, 0.2, 1, 900), 0.8, 1.5], [serie(34, (k) => 0.95 + (k / 34) ** 0.8 * 1.1 + rnd() * 0.05, () => clic(2600 + rnd() * 2600, 0.003), (k) => 0.55 * (1 - k / 38))]) },
  fosforo: { v: 0.6, m: () => junta([roce(0.2, 3400, 1, (t) => sube(t, 0.02) * cae(t, 0.07)), 0, 1], [filtra(ruido(0.8, (t) => sube(t, 0.05) * cae(t, 0.22) * (0.7 + 0.3 * Math.sin(t * 57))), "p", 900, 0.6), 0.1, 0.9]) }, soplo: { v: 0.55, m: () => roce(0.55, (t) => 1100 - 700 * t, 0.7) },
  cumple: { v: 0.75, r: 0.35, m: () => junta(...([[392, 0, 0.16], [392, 0.18, 0.1], [440, 0.3, 0.26], [523.25, 0.6, 0.26], [659.26, 0.9, 0.5], [587.33, 1.45, 0.14], [659.26, 1.6, 0.14], [783.99, 1.76, 0.75]] as const).map(([f, e, s]): [M, number, number] => [junta([pip(f, s, CUA, 1)], [pip(f / 2, s, TRI, 1), 0, 0.5]), e, 1])) },
};

// ---- voces: una sílaba corta por cada tres letras
const VOCAL: Record<string, [number, number, number]> = { a: [760, 1260, 2600], e: [480, 1850, 2600], i: [320, 2200, 2950], o: [500, 900, 2500], u: [340, 760, 2350] };
/** k: 0 entra suave, 1 con la nariz (m, n), 2 con golpe (p, t, k), 3 con aire (s, f). */
export const silaba = (f: number, v: string, k: number, seg = 0.1): M => {
  const [a, b, c] = VOCAL[v] ?? VOCAL.a, F = forma([a, 120, 1], [b, 170, 0.55], [c, 260, 0.2]), G = forma([280, 90, 0.9], [2200, 300, 0.05]), n = Math.floor(3900 / f), A = Array.from({ length: n }, (_, i) => F(f * (i + 1)) / (i + 1) ** 0.35), B = Array.from({ length: n }, (_, i) => G(f * (i + 1)) / (i + 1) ** 0.35), cs = k === 3 ? 0.03 : k === 2 ? 0.01 : 0; let p = 0;
  const voz = llena(seg, (t) => { p += (TAU * f * (1 + 0.05 * cae(t, 0.03) - 0.06 * (t / seg))) / R; const na = k === 1 ? Math.max(0, 1 - t / 0.03) : 0; let s = 0; for (let i = 0; i < n; i++) s += (A[i] * (1 - na) + B[i] * na) * Math.sin(p * (i + 1)); return s * sube(t, k === 2 ? 0.003 : 0.014) * Math.min(1, (seg - t) / 0.035); });
  return junta([voz, cs], ...(k === 2 ? [[clic(1700, 0.003), 0, 0.5] as [M, number, number]] : k === 3 ? [[filtra(ruido(0.04, (t) => Math.sin(Math.PI * t / 0.04)), "a", 4200), 0, 0.28] as [M, number, number]] : []));
};
/** GENARO habla como lo que es: una máquina de 1984. */
export const maquina = (n: number): M => filtra(pip([392, 440, 523.25, 349.23][n % 4], 0.034, CUA, 1.6), "b", 2600);
export const emisora = (f: number): M => {
  if (f === 1260) return junta(...Array.from({ length: 6 }, (_, k): [M, number, number] => [pip(1000, k === 5 ? 0.5 : 0.09, SEN, 3), k, 1]), [new Float32Array(R * 6), 0, 0]);
  if (f === 620) { const N: [number, number][] = [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, 0.5], [659, 4]]; let e = 0; return junta(...N.map(([h, d]): [M, number, number] => { const q: [M, number, number] = [pip(h, d * 0.24, [1, 0.5, 0.3, 0.2], 2), e, 1]; e += d * 0.25; return q; })); }
  const g = f === 880 ? 210 : f === 1040 ? 150 : 112, paso = f === 1040 ? 0.11 : 0.17, n = f === 1040 ? 34 : 24, o = junta(...Array.from({ length: n }, (_, k): [M, number, number] => [silaba(g * (1 + 0.14 * Math.sin(k * 1.9) + (f === 1040 ? k * 0.006 : 0)), "aeiou"[(k * 7 + (k >> 2)) % 5], (k * 5) % 4), k * paso + (k > n / 2 ? 0.25 : 0), k % 7 === 6 ? 0 : 1])); return f === 1040 ? junta([o], [filtra(ruido(o.length / R, () => 1), "p", 900, 0.6), 0, 0.5]) : o;
};
