// Sonido de la oficina, todo sintetizado: banda de dibujos animados de los noventa (bajo, marimba, órgano y caja),
// voces de cada personaje y los ruidos del PC.
type Pista = { i: Instr; n: string; v?: number };
type Instr = "bajo" | "marimba" | "organo" | "piano" | "vibra" | "bombo" | "caja" | "plato" | "pizz";
interface Tema { bpm: number; swing?: number; pistas: Pista[] }

let C: AudioContext | null = null, salida: GainNode, efectos: GainNode, musica: GainNode, ruido: AudioBuffer, eco: ConvolverNode;
const vol = { total: 0.7, musica: 0.5 };
/** Los temas tranquilos van escritos muy bajos: se suben para que no desaparezcan. */
const FUERZA: Record<string, number> = { noche: 1.7, misterio: 2.3, tormenta: 3 }; let fuerza = 1, agachada = false;
const nivel = () => vol.musica ** 2 * (agachada ? 1.15 : 2.5) * fuerza;
export const volumen = (total: number, mus: number) => { vol.total = total; vol.musica = mus; if (C) { salida.gain.setTargetAtTime(total * total, C.currentTime, 0.03); musica.gain.setTargetAtTime(nivel(), C.currentTime, 0.2); } };
/** Se llama con el primer clic: antes el navegador no deja sonar nada. */
export function despierta() {
  if (C) { void C.resume(); return; } C = new AudioContext(); const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; salida = C.createGain(); efectos = C.createGain(); musica = C.createGain(); musica.gain.value = 0; salida.connect(comp).connect(C.destination); efectos.connect(salida); musica.connect(salida);
  ruido = C.createBuffer(1, C.sampleRate, C.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ir = C.createBuffer(2, C.sampleRate * 0.7, C.sampleRate); for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3.2; } eco = C.createConvolver(); eco.buffer = ir; const g = C.createGain(); g.gain.value = 0.16; eco.connect(g).connect(salida);
  volumen(vol.total, vol.musica); document.addEventListener("visibilitychange", () => void (document.hidden ? C!.suspend() : C!.resume()));
}
const ahora = () => C!.currentTime;
type Forma = OscillatorType;
/** Una nota suelta: frecuencia (puede deslizarse), duración, forma, fuerza. */
function nota(f: number, d: number, o: { a?: number; tipo?: Forma; v?: number; t?: number; ataque?: number; corte?: number; a2?: number; q?: number; donde?: AudioNode; eco?: boolean } = {}) {
  if (!C) return; const t = (o.t ?? ahora()) + 0.001, os = C.createOscillator(), g = C.createGain(), v = o.v ?? 0.2, at = o.ataque ?? 0.004; os.type = o.tipo ?? "sine"; os.frequency.setValueAtTime(f, t); if (o.a) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.a), t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + d); let n: AudioNode = os; if (o.corte) { const b = C.createBiquadFilter(); b.type = "lowpass"; b.Q.value = o.q ?? 1; b.frequency.setValueAtTime(o.corte, t); if (o.a2) b.frequency.exponentialRampToValueAtTime(o.a2, t + d * 0.7); n = os.connect(b); } n.connect(g); g.connect(o.donde ?? efectos); if (o.eco) g.connect(eco); os.start(t); os.stop(t + d + 0.03);
}
function soplo(d: number, o: { f?: number; a?: number; q?: number; v?: number; t?: number; tipo?: BiquadFilterType; ataque?: number; donde?: AudioNode; eco?: boolean } = {}) {
  if (!C) return; const t = (o.t ?? ahora()) + 0.001, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = ruido; s.loop = true; b.type = o.tipo ?? "bandpass"; b.frequency.setValueAtTime(o.f ?? 1800, t); if (o.a) b.frequency.exponentialRampToValueAtTime(o.a, t + d); b.Q.value = o.q ?? 1;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v ?? 0.15, t + (o.ataque ?? 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g); g.connect(o.donde ?? efectos); if (o.eco) g.connect(eco); s.start(t, Math.random() * 0.7); s.stop(t + d + 0.03);
}

// ---------------------------------------------------------------- voces
const TONO: Record<string, number> = { wes: 205, kraus: 112, dot: 262, grant: 146, lena: 300, prensa: 236, narrador: 190 };
const FORMA: Record<string, [number, number]> = { a: [820, 1300], e: [480, 2050], i: [310, 2450], o: [500, 900], u: [340, 780] };
let ultimaVoz = 0;
function voz(quien: string, ch: string) {
  if (!C || ahora() - ultimaVoz < 0.055) return; ultimaVoz = ahora(); const t = ahora() + 0.001;
  if (quien === "moka") { nota(880 + (ch.charCodeAt(0) % 5) * 55, 0.035, { tipo: "square", v: 0.03 }); return; } if (quien === "narrador") { nota(190 + (ch.charCodeAt(0) % 4) * 12, 0.04, { tipo: "triangle", v: 0.03 }); return; }
  const v = ch.normalize("NFD")[0].toLowerCase(), F = FORMA[v] ?? FORMA["eiaou"[ch.charCodeAt(0) % 5]], base = TONO[quien] ?? 200, f = base * (1 + ((ch.charCodeAt(0) * 7) % 9 - 4) * 0.022), os = C.createOscillator(), g = C.createGain(), d = FORMA[v] ? 0.095 : 0.06; os.type = quien === "grant" ? "triangle" : "sawtooth"; os.frequency.setValueAtTime(f * 1.05, t); os.frequency.linearRampToValueAtTime(f * 0.96, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(quien === "kraus" ? 0.34 : 0.28, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); for (const [k, fr] of F.entries()) { const b = C.createBiquadFilter(), x = C.createGain(); b.type = "bandpass"; b.frequency.value = fr * (quien === "kraus" ? 0.88 : quien === "dot" || quien === "lena" ? 1.12 : 1); b.Q.value = 6; x.gain.value = k ? 0.6 : 1; os.connect(b).connect(x).connect(g); } g.connect(efectos); os.start(t); os.stop(t + d + 0.02);
}

// ---------------------------------------------------------------- ruidos
const RUIDOS: Record<string, () => void> = {
  tecla: () => { soplo(0.022, { f: 2600 + Math.random() * 1400, q: 1.4, v: 0.1 }); nota(190 + Math.random() * 40, 0.025, { tipo: "triangle", v: 0.05 }); },
  tac: () => soplo(0.03, { f: 1900 + Math.random() * 700, q: 2, v: 0.12 }), tic: () => { soplo(0.014, { f: 3400, q: 2, v: 0.13 }); soplo(0.014, { f: 2500, q: 2, v: 0.07, t: ahora() + 0.055 }); },
  pasa: () => nota(420, 0.07, { a: 760, tipo: "triangle", v: 0.09 }), abre: () => { nota(300, 0.1, { a: 620, tipo: "square", v: 0.035 }); }, cierra: () => { nota(620, 0.1, { a: 280, tipo: "square", v: 0.035 }); },
  papel: () => { soplo(0.22, { f: 2200, a: 5200, q: 0.7, v: 0.1, ataque: 0.05 }); soplo(0.09, { f: 3600, q: 0.8, v: 0.08, t: ahora() + 0.16 }); },
  aviso: () => { nota(784, 0.35, { v: 0.12, eco: true }); nota(1046, 0.5, { v: 0.1, t: ahora() + 0.11, eco: true }); },
  bien: () => [523, 659, 784, 1046, 1318].forEach((f, i) => golpe(f, ahora() + i * 0.068, 0.2, efectos)), mal: () => { nota(233, 0.24, { a: 208, tipo: "sawtooth", v: 0.1, corte: 900 }); nota(175, 0.5, { a: 138, tipo: "sawtooth", v: 0.11, corte: 700, t: ahora() + 0.22 }); },
  cartel: () => { nota(240, 0.42, { a: 1300, v: 0.1 }); soplo(0.9, { f: 6200, q: 0.5, v: 0.13, t: ahora() + 0.38, tipo: "highpass", eco: true }); nota(98, 0.35, { a: 45, v: 0.3, t: ahora() + 0.38 }); [392, 523, 659].forEach((f) => nota(f, 0.5, { tipo: "sawtooth", v: 0.045, corte: 2400, a2: 700, t: ahora() + 0.38, eco: true })); },
  empieza: () => { [392, 523, 659, 784].forEach((f, i) => golpe(f, ahora() + i * 0.06, 0.2, efectos)); nota(300, 0.3, { a: 1500, v: 0.07, t: ahora() + 0.24 }); },
  asoma: () => { nota(260, 0.13, { a: 620, tipo: "triangle", v: 0.16 }); soplo(0.05, { f: 900, v: 0.08, t: ahora() + 0.1 }); }, baja: () => nota(560, 0.13, { a: 230, tipo: "triangle", v: 0.1 }),
  ojo: () => { const b = 330 + Math.random() * 420; nota(b, 0.1, { a: b * 2.1, v: 0.12 }); }, boing: () => { nota(180, 0.34, { a: 520, tipo: "triangle", v: 0.16 }); nota(520, 0.2, { a: 260, tipo: "triangle", v: 0.08, t: ahora() + 0.12 }); },
  trueno: () => { soplo(2.6, { f: 420, a: 60, q: 0.4, v: 0.75, tipo: "lowpass", ataque: 0.02, eco: true }); soplo(0.25, { f: 2600, q: 0.4, v: 0.3, eco: true }); }, apagon: () => { nota(220, 1.3, { a: 32, tipo: "sawtooth", v: 0.16, corte: 900, a2: 90 }); soplo(0.05, { f: 1500, v: 0.3 }); }, vuelve: () => { nota(50, 0.9, { a: 110, tipo: "sawtooth", v: 0.1, corte: 300, a2: 1200 }); nota(988, 0.16, { tipo: "square", v: 0.05, t: ahora() + 0.7 }); },
  foto: () => { soplo(0.03, { f: 4200, q: 1, v: 0.28 }); soplo(0.05, { f: 2400, q: 1, v: 0.16, t: ahora() + 0.07 }); nota(3200, 0.9, { a: 7400, v: 0.012, t: ahora() + 0.1 }); },
  oh: () => { for (let i = 0; i < 9; i++) { const f = 150 + Math.random() * 190; nota(f, 1.1, { a: f * 0.86, tipo: "sawtooth", v: 0.03, corte: 850, ataque: 0.12, t: ahora() + Math.random() * 0.12, eco: true }); } }, murmullo: () => { for (let i = 0; i < 14; i++) nota(130 + Math.random() * 190, 0.13 + Math.random() * 0.14, { tipo: "sawtooth", v: 0.045, corte: 700, t: ahora() + Math.random() * 1.6, ataque: 0.03 }); },
  aplausos: () => { for (let i = 0; i < 110; i++) soplo(0.03, { f: 900 + Math.random() * 1600, q: 1.2, v: 0.11 + Math.random() * 0.14, t: ahora() + Math.random() ** 0.7 * 3.2, eco: i % 4 === 0 }); },
  telefono: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) nota(i % 2 ? 1180 : 940, 0.05, { tipo: "square", v: 0.035, t: ahora() + k * 0.75 + i * 0.045 }); }, burbuja: () => { for (let i = 0; i < 4; i++) { const f = 190 + Math.random() * 160; nota(f, 0.13, { a: f * 1.9, v: 0.1, t: ahora() + i * 0.13 }); } },
  gota: () => nota(620, 0.09, { a: 1400, v: 0.1, eco: true }), café: () => soplo(1.5, { f: 700, a: 1500, q: 2.5, v: 0.24, ataque: 0.2 }), pop: () => { nota(900, 0.06, { a: 240, tipo: "square", v: 0.07 }); soplo(0.03, { f: 1800, v: 0.14 }); }, chin: () => { golpe(1568, ahora(), 0.2, efectos); golpe(2093, ahora() + 0.09, 0.2, efectos); }, tapa: () => { soplo(0.05, { f: 500, v: 0.25, q: 0.7 }); nota(120, 0.09, { a: 70, v: 0.25 }); }, pincho: () => { nota(1400, 0.05, { a: 500, tipo: "triangle", v: 0.1 }); soplo(0.03, { f: 800, v: 0.12 }); },
  corre: () => { for (let i = 0; i < 9; i++) { nota(170 + (i % 2) * 45, 0.05, { tipo: "triangle", v: 0.13, t: ahora() + i * 0.08 }); soplo(0.03, { f: 1100, v: 0.05, t: ahora() + i * 0.08 }); } },
};
export function sonido(s: string) { if (!C) return; if (s.startsWith("voz:")) { const [, q, ch] = s.split(":"); voz(q, ch); } else RUIDOS[s]?.(); }

// ---------------------------------------------------------------- música
/** Golpe de marimba. */
function golpe(f: number, t: number, v: number, donde: AudioNode) { nota(f, 0.34, { v, t, donde, eco: true, ataque: 0.002 }); nota(f * 3.94, 0.07, { v: v * 0.3, t, donde, ataque: 0.001 }); }
const INSTR: Record<Instr, (f: number, t: number, d: number, v: number) => void> = {
  bajo: (f, t, d, v) => { nota(f, Math.min(0.42, d * 1.25), { tipo: "sawtooth", v: v * 0.42, t, corte: 1500, a2: 180, q: 3, donde: musica }); nota(f, Math.min(0.5, d * 1.4), { v: v * 0.5, t, donde: musica }); }, marimba: (f, t, _d, v) => golpe(f, t, v * 0.3, musica),
  organo: (f, t, d, v) => { for (const [k, g] of [[1, 1], [2, 0.5], [3, 0.3]]) nota(f * k, Math.max(0.09, d * 0.7), { v: v * 0.09 * g, t, donde: musica, ataque: 0.01 }); }, piano: (f, t, d, v) => { nota(f, d * 1.5, { v: v * 0.13, t, donde: musica, ataque: 0.006, eco: true }); nota(f * 2, d * 0.5, { v: v * 0.04, t, donde: musica }); nota(f * 14, 0.05, { v: v * 0.014, t, donde: musica }); },
  vibra: (f, t, _d, v) => { nota(f, 1.5, { v: v * 0.16, t, donde: musica, eco: true }); nota(f * 4, 0.35, { v: v * 0.05, t, donde: musica }); }, pizz: (f, t, _d, v) => nota(f, 0.2, { tipo: "triangle", v: v * 0.34, t, corte: 1800, a2: 400, donde: musica, eco: true }),
  bombo: (_f, t, _d, v) => nota(118, 0.17, { a: 42, v: v * 0.6, t, donde: musica }), caja: (_f, t, _d, v) => { soplo(0.11, { f: 1900, q: 0.6, v: v * 0.2, t, donde: musica }); nota(190, 0.06, { a: 130, v: v * 0.14, t, donde: musica }); }, plato: (_f, t, _d, v) => soplo(0.045, { f: 8200, q: 0.7, v: v * 0.085, t, tipo: "highpass", donde: musica }),
};
const SEMI: Record<string, number> = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11 };
const hz = (n: string) => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? 440 * 2 ** ((SEMI[m[1]] - 9 + (+m[2] - 4) * 12) / 12) : 0; };
const rep = (s: string, n: number) => Array(n).fill(s).join(" ");
// cada paso es una corchea; "x" golpea, "." calla, "A4+C5" suenan a la vez
const TEMAS: Record<string, Tema> = {
  oficina: { bpm: 116, swing: 0.16, pistas: [
    { i: "bajo", v: 0.9, n: "F2 . C2 F2 . A2 C3 . D2 . A2 D2 . F2 A2 . G2 . D2 G2 . Bb2 D3 . C2 . G2 C2 . E2 G2 . F2 . C2 F2 . A2 C3 . D2 . A2 D2 . F2 A2 . Bb1 . F2 Bb1 . D2 F2 . C2 . G2 C2 E2 G2 Bb2 ." },
    { i: "marimba", v: 0.8, n: "A4 . C5 . A4 G4 F4 . . F4 . A4 . D5 . . Bb4 . D5 . Bb4 A4 G4 . . G4 . Bb4 . E5 . . A4 . C5 . F5 . C5 . D5 . A4 . F4 . A4 . Bb4 . D5 . F5 . D5 . C5 . Bb4 . G4 . E4 . . . . . . . . . . . . . A4 C5 D5 . . . . . . . . . . . . . G4 Bb4 C5 . F5 . . C5 . . A4 . D5 . . A4 . . F4 . Bb4 . . D5 . F5 . D5 C5 . G4 . C5 . . ." },
    { i: "organo", v: 0.8, n: rep(". . A3+C4+F4 . . . A3+C4+F4 . . . A3+D4+F4 . . . A3+D4+F4 . . . Bb3+D4+G4 . . . Bb3+D4+G4 . . . Bb3+C4+E4 . . . Bb3+C4+E4 .", 2) },
    { i: "bombo", v: 0.6, n: "x . . x x . . ." }, { i: "caja", v: 0.55, n: ". . x . . . x . . . x . . . x x" }, { i: "plato", v: 0.8, n: "x x x x" }] },
  noche: { bpm: 84, swing: 0.2, pistas: [
    { i: "piano", v: 0.9, n: "A3+C4+E4+G4 . . . . . A3+C4+E4 . D4+F4+A4+C5 . . . . . . . F3+A3+C4+E4 . . . . . F3+A3+C4 . E3+G#3+B3+D4 . . . . . . ." }, { i: "bajo", v: 0.6, n: "A1 . . . . . E2 . D2 . . . . . A1 . F1 . . . . . C2 . E2 . . . B1 . . ." },
    { i: "vibra", v: 0.7, n: "E5 . . . . D5 . C5 . . . . . . . . A4 . . . . C5 . E5 . . . . . . . . . . . . . . . . . . . . F5 . E5 . C5 . . . . . . . B4 . . . G#4 . . ." }, { i: "plato", v: 0.5, n: "x . x ." }, { i: "caja", v: 0.16, n: ". . . . x . . ." }] },
  misterio: { bpm: 96, pistas: [
    { i: "pizz", v: 0.9, n: "D3 . . Ab3 . . D3 . F3 . . Ab3 . . . . C3 . . Gb3 . . C3 . Eb3 . . Gb3 . . . ." }, { i: "bajo", v: 0.5, n: "D2 . . . . . . . D2 . . . . . . . C2 . . . . . . . C2 . . . . . B1 ." }, { i: "vibra", v: 0.5, n: ". . . . . . . . . . . . A4 . Ab4 . . . . . . . . . . . . . G4 . Gb4 ." }, { i: "plato", v: 0.5, n: ". . x ." }] },
  demo: { bpm: 138, swing: 0.1, pistas: [
    { i: "bajo", v: 0.9, n: "G2 . D2 G2 . B2 D3 . E2 . B2 E2 . G2 B2 . A2 . E2 A2 . C3 E3 . D2 . A2 D2 F#2 A2 C3 ." }, { i: "organo", v: 1, n: ". . B3+D4+G4 . . . B3+D4+G4 B3+D4+G4 . . B3+E4+G4 . . . B3+E4+G4 . . . C4+E4+A4 . . . C4+E4+A4 C4+E4+A4 . . C4+D4+F#4 . . . C4+D4+F#4 ." },
    { i: "marimba", v: 0.85, n: "B4 D5 G5 . D5 . B4 . G4 . B4 . E5 . B4 . C5 E5 A5 . E5 . C5 . F#5 . D5 . C5 . A4 ." }, { i: "bombo", v: 0.7, n: "x . x . x . x ." }, { i: "caja", v: 0.6, n: ". . x . . . x x" }, { i: "plato", v: 0.8, n: "x x x x" }] },
  tormenta: { bpm: 60, pistas: [{ i: "bajo", v: 0.7, n: "A1 . . . . . . . F1 . . . . . . . D2 . . . . . . . E2 . . . . . . ." }, { i: "vibra", v: 0.95, n: ". . . . E5 . . . . . . . . . . . . . . . F5 . E5 . . . . . . . . ." }] },
};
let tema = "", reloj = 0, paso = 0, sig = 0;
const pasos = new Map<string, string[]>();
export function suenaTema(n: string) {
  fuerza = FUERZA[n] ?? 1; if (C) musica.gain.setTargetAtTime(nivel(), C.currentTime, 0.25);
  if (tema === n) return; tema = n; clearInterval(reloj); reloj = 0; if (!C || !n) return; const T = TEMAS[n]; if (!T) return; paso = 0; sig = ahora() + 0.25; const d = 30 / T.bpm; T.pistas.forEach((p, i) => pasos.set(`${n}${i}`, p.n.split(/\s+/)));
  reloj = window.setInterval(() => { if (!C || C.state !== "running") return; if (sig < ahora() - 0.5) sig = ahora() + 0.05; while (sig < ahora() + 0.22) { T.pistas.forEach((p, i) => { const s = pasos.get(`${n}${i}`)!, x = s[paso % s.length]; if (x === "." || !x) return; const t = sig + (paso % 2 ? (T.swing ?? 0) * d : 0), v = (p.v ?? 1) * (paso % 4 === 0 ? 1 : 0.84); if (x === "x") INSTR[p.i](0, t, d, v); else for (const k of x.split("+")) INSTR[p.i](hz(k), t, d, v); }); paso++; sig += d; } }, 70);
}
/** La música baja mientras alguien habla o pasa algo importante. */
export const agacha = (si: boolean) => { agachada = si; if (C) musica.gain.setTargetAtTime(nivel(), C.currentTime, 0.25); };
