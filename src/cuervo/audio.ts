// Todo el sonido se fabrica aquí: papel, madera, una caja de música y seis voces de sílabas. Ningún archivo.
import type { Quien } from "./gente";
import { SENAS } from "./gente";

export const vol = { total: 0.8, musica: 0.55, mudo: false };
let ac: AudioContext | null = null, sal: GainNode, mus: GainNode, efe: GainNode, eco: ConvolverNode, ruidoB: AudioBuffer, tapa: BiquadFilterNode;
const ahora = () => ac!.currentTime;
/** El navegador solo deja sonar después de un gesto. */
export function despierta(): void {
  if (ac) { if (ac.state === "suspended") void ac.resume(); return; } try { ac = new AudioContext(); } catch { return; }
  const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.attack.value = 0.004; c.release.value = 0.2; sal = ac.createGain(); sal.connect(c); c.connect(ac.destination); mus = ac.createGain(); tapa = ac.createBiquadFilter(); tapa.type = "lowpass"; tapa.frequency.value = 9000; mus.connect(tapa); tapa.connect(sal); efe = ac.createGain(); efe.connect(sal);
  const n = ac.sampleRate; ruidoB = ac.createBuffer(1, n * 2, n); const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ir = ac.createBuffer(2, n * 1.3, n); for (let k = 0; k < 2; k++) { const b = ir.getChannelData(k); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * (1 - i / b.length) ** 3.4; } eco = ac.createConvolver(); eco.buffer = ir; const ge = ac.createGain(); ge.gain.value = 0.16; eco.connect(ge); ge.connect(sal); volumen();
  if (pide) { const p = pide; pide = null; tema(p); }
}
export function volumen(): void { if (!ac) return; const t = ahora(); sal.gain.setTargetAtTime(vol.mudo ? 0 : vol.total, t, 0.05); mus.gain.setTargetAtTime(vol.musica * 3 * (baja ? 0.45 : 1), t, 0.25); tapa.frequency.setTargetAtTime(baja ? 2600 : 9000, t, 0.3); }
let baja = false; /** Baja la música mientras alguien habla. */ export function agacha(si: boolean): void { if (si === baja) return; baja = si; volumen(); }
function nota(f: number, t: number, d: number, v: number, o: { tipo?: OscillatorType; a?: number; a2?: number; lp?: number; a_eco?: boolean; en?: AudioNode; baja?: number } = {}): void {
  if (!ac) return; const s = ac.createOscillator(), g = ac.createGain(); s.type = o.tipo ?? "sine"; s.frequency.setValueAtTime(f, t); if (o.baja) s.frequency.exponentialRampToValueAtTime(Math.max(20, f * o.baja), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a ?? 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); let u: AudioNode = s; if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = o.lp; s.connect(f2); u = f2; } u.connect(g); g.connect(o.en ?? efe); if (o.a_eco) g.connect(eco); s.start(t); s.stop(t + d + 0.03);
}
function ruido(t: number, d: number, v: number, f: number, o: { q?: number; f2?: number; tipo?: BiquadFilterType; a?: number; a_eco?: boolean } = {}): void {
  if (!ac) return; const s = ac.createBufferSource(); s.buffer = ruidoB; s.loop = true; const b = ac.createBiquadFilter(); b.type = o.tipo ?? "bandpass"; b.Q.value = o.q ?? 0.9; b.frequency.setValueAtTime(f, t); if (o.f2) b.frequency.exponentialRampToValueAtTime(o.f2, t + d); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a ?? 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(g); g.connect(efe); if (o.a_eco) g.connect(eco); s.start(t, Math.random()); s.stop(t + d + 0.03);
}
const caja = (f: number, t: number, v = 0.13, en?: AudioNode) => { nota(f, t, 1.5, v, { en, a_eco: true }); nota(f * 3.01, t, 0.5, v * 0.22, { en }); nota(f * 5.2, t, 0.16, v * 0.12, { en }); };
const SON = {
  hoja: (t: number) => { ruido(t, 0.9, 0.16, 700, { f2: 3600, q: 0.6, a: 0.35 }); ruido(t + 0.55, 0.9, 0.2, 3200, { f2: 420, q: 0.5, a: 0.2 }); for (let i = 0; i < 9; i++) ruido(t + 0.3 + i * 0.13 + Math.random() * 0.05, 0.05, 0.07 + Math.random() * 0.06, 1800 + Math.random() * 2600, { q: 1.6 }); },
  cae: (t: number) => { ruido(t, 0.26, 0.24, 260, { tipo: "lowpass" }); ruido(t, 0.16, 0.14, 2400, { f2: 500 }); nota(74, t, 0.22, 0.16, { baja: 0.6 }); },
  solapa: (t: number) => { ruido(t, 0.13, 0.2, 1300, { f2: 3800, q: 0.8, a: 0.03 }); ruido(t + 0.1, 0.06, 0.2, 2200, { q: 1.2 }); nota(160, t + 0.1, 0.07, 0.07, { baja: 0.5 }); },
  baja: (t: number) => { ruido(t, 0.16, 0.16, 3600, { f2: 900, q: 0.8, a: 0.02 }); nota(120, t + 0.12, 0.08, 0.07, { baja: 0.5 }); },
  ficha: (t: number) => { ruido(t, 0.035, 0.17, 2600 + Math.random() * 900, { q: 1.8 }); nota(330 + Math.random() * 60, t, 0.045, 0.045, { tipo: "triangle", baja: 0.6 }); },
  tira: (t: number) => { ruido(t, 0.24, 0.09, 1500, { f2: 3000, q: 1.2, a: 0.05 }); ruido(t + 0.22, 0.04, 0.12, 1900, { q: 2 }); },
  rueda: (t: number) => { ruido(t, 0.025, 0.14, 3400, { q: 3 }); nota(520, t, 0.03, 0.04, { tipo: "square", lp: 1800, baja: 0.7 }); },
  tecla: (t: number) => { ruido(t, 0.03, 0.07, 1900 + Math.random() * 1400, { q: 1.4 }); nota(150 + Math.random() * 30, t, 0.03, 0.03, { baja: 0.6 }); },
  toque: (t: number) => { ruido(t, 0.03, 0.1, 2100, { q: 1.6 }); nota(420, t, 0.05, 0.04, { tipo: "triangle" }); },
  saca: (t: number) => { ruido(t, 0.8, 0.13, 500, { f2: 1900, q: 0.7, a: 0.2 }); for (let i = 0; i < 7; i++) ruido(t + i * 0.1, 0.03, 0.09, 900 + i * 180, { q: 2.4 }); nota(92, t + 0.76, 0.2, 0.15, { baja: 0.6 }); },
  bien: (t: number) => { [659.3, 784, 1046.5].forEach((f, i) => caja(f, t + i * 0.11, 0.15)); },
  hecho: (t: number) => { caja(587.3, t, 0.12); caja(880, t + 0.14, 0.12); },
  mal: (t: number) => { for (const d of [0, 0.13]) { nota(170, t + d, 0.1, 0.16, { tipo: "triangle", baja: 0.55 }); ruido(t + d, 0.05, 0.12, 700, { q: 1.4 }); } },
  giro: (t: number) => { [[110, 0], [116.5, 0.02], [164.8, 0.04]].forEach(([f, d]) => nota(f!, t + d!, 2.6, 0.11, { tipo: "sawtooth", lp: 620, a: 0.5, a_eco: true })); caja(1244.5, t + 0.1, 0.08); caja(1174.7, t + 0.5, 0.08); },
  sello: (t: number) => { nota(88, t, 0.18, 0.3, { baja: 0.5 }); ruido(t, 0.09, 0.22, 420, { tipo: "lowpass" }); },
  cajon: (t: number) => { ruido(t, 0.3, 0.16, 480, { f2: 900, q: 0.9, a: 0.06 }); nota(130, t + 0.28, 0.1, 0.13, { baja: 0.6 }); },
  te: (t: number) => { for (let i = 0; i < 16; i++) nota(620 + Math.random() * 500 + i * 24, t + i * 0.055 + Math.random() * 0.02, 0.06, 0.022, { baja: 1.25 }); ruido(t, 0.95, 0.028, 1700, { q: 0.7, a: 0.1 }); },
  taza: (t: number) => { for (const f of [2310, 3120, 4170, 5260]) nota(f, t, 0.34, 0.08, { a_eco: true }); ruido(t, 0.08, 0.3, 4200, { q: 0.8 }); nota(2100, t + 0.2, 0.2, 0.05); nota(2700, t + 0.31, 0.12, 0.035); },
  paloma: (t: number) => { for (const [d, f] of [[0, 390], [0.24, 450], [0.5, 410]] as const) { nota(f, t + d, 0.24, 0.07, { a: 0.06, baja: 0.86 }); nota(f * 2, t + d, 0.2, 0.014, { a: 0.06 }); } },
  reloj: (t: number) => { for (let i = 0; i < 4; i++) { nota(523.3, t + i * 0.72, 1.5, 0.08, { a_eco: true }); nota(1318.5, t + i * 0.72, 0.8, 0.028, { a_eco: true }); } },
  morse: (t: number) => { let x = t; for (const l of [1, 3, 1, 1, 3, 1, 3, 3, 1]) { nota(712, x, l * 0.065 + 0.01, 0.05); x += (l + 1) * 0.065; } },
  sirena: (t: number) => { if (!ac) return; const s = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); s.type = "sawtooth"; f.type = "lowpass"; f.frequency.value = 900; for (let i = 0; i < 4; i++) { s.frequency.setValueAtTime(230, t + i * 2.2); s.frequency.linearRampToValueAtTime(520, t + i * 2.2 + 1.1); s.frequency.linearRampToValueAtTime(230, t + i * 2.2 + 2.2); } g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11, t + 0.5); g.gain.setValueAtTime(0.11, t + 7); g.gain.linearRampToValueAtTime(0.0001, t + 8.8); s.connect(f); f.connect(g); g.connect(efe); g.connect(eco); s.start(t); s.stop(t + 9); },
  golpe: (t: number) => { nota(52, t, 1.1, 0.34, { baja: 0.5 }); ruido(t, 1.2, 0.16, 190, { tipo: "lowpass", a_eco: true }); },
  ola: (t: number) => { ruido(t, 3.4, 0.11, 360, { f2: 900, q: 0.4, a: 1.5 }); },
  avion: (t: number) => { for (const f of [86, 88.4, 172]) nota(f, t, 2.8, 0.05, { tipo: "sawtooth", lp: 420, a: 1.1, baja: 0.88 }); },
  tijera: (t: number) => { for (const d of [0, 0.3]) { ruido(t + d, 0.15, 0.13, 3200, { f2: 5600, q: 2, a: 0.07 }); ruido(t + d + 0.15, 0.03, 0.2, 5200, { q: 3 }); } },
  lapiz: (t: number) => { for (let i = 0; i < 4; i++) ruido(t + i * 0.085, 0.07, 0.07, 2900 + (i % 2) * 700, { q: 2.2, a: 0.02 }); },
} satisfies Record<string, (t: number) => void>;
export type Sonido = keyof typeof SON;
const ult = new Map<string, number>();
export function suena(n: Sonido): void { if (!ac || vol.mudo) return; const t = ahora(), u = ult.get(n) ?? -1; if (t - u < (n === "ficha" || n === "rueda" || n === "tecla" ? 0.022 : 0.06)) return; ult.set(n, t); SON[n](t + 0.005); }
const FORM: Record<string, [number, number]> = { a: [760, 1250], e: [480, 1900], i: [310, 2300], o: [480, 860], u: [330, 760] };
/** Una sílaba de la voz de alguien: dos formantes sobre un zumbido. */
export function habla(q: Quien, l: string): void {
  if (!ac || vol.mudo) return; const k = SENAS[q], v = l.toLowerCase().normalize("NFD").replace(/[^a-z]/g, "")[0] ?? "a", f = FORM[v] ?? FORM["aeiou"[v.charCodeAt(0) % 5]!]!, t = ahora() + 0.003, d = k.tipo === "grave" ? 0.095 : 0.075, h = k.voz * (0.93 + Math.random() * 0.15), s = ac.createOscillator(), g = ac.createGain(); s.type = k.tipo === "nasal" ? "sawtooth" : "triangle"; s.frequency.setValueAtTime(h * 1.03, t); s.frequency.linearRampToValueAtTime(h * 0.96, t + d); const e = k.voz > 200 ? 1.16 : k.voz < 110 ? 0.9 : 1;
  for (const [i, ff] of f.entries()) { const b = ac.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = ff * e; b.Q.value = k.tipo === "nasal" ? 7 : 4.5; const gg = ac.createGain(); gg.gain.value = i ? 0.5 : 1; s.connect(b); b.connect(gg); gg.connect(g); } g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k.tipo === "nasal" ? 0.11 : 0.2, t + 0.014); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(efe); s.start(t); s.stop(t + d + 0.02);
}
// ---------- Música: compases de acorde más una melodía de caja de música ----------
const SEM: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = (n: string): number => { const m = /^([A-G])([#b]?)(\d)$/.exec(n)!; return 440 * 2 ** ((SEM[m[1]!]! + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) - 4) * 12 - 9) / 12); };
interface Tema { bpm: number; pulso: number; acordes: string[][]; mel: string; col?: number; bajo?: number; pizz?: number }
const TEMAS: Record<string, Tema> = {
  casa: { bpm: 92, pulso: 3, acordes: [["D3", "A3", "F4"], ["D3", "A3", "F4"], ["G3", "D4", "Bb4"], ["A3", "E4", "C#5"], ["D3", "A3", "F4"], ["Bb3", "F4", "D5"], ["G3", "Bb3", "E4"], ["A3", "C#4", "G4"]], mel: "A5 . F5 | D5 . . | Bb5 A5 G5 | E5 . . | F5 . A5 | D6 . C6 | Bb5 G5 E5 | A5 . . | A5 . F5 | D5 . E5 | F5 G5 Bb5 | A5 . . | D6 C6 A5 | F5 . D5 | E5 . C#5 | D5 . .", pizz: 0.05, bajo: 0.07 },
  noche: { bpm: 66, pulso: 4, acordes: [["D3", "A3", "D4"], ["Bb3", "D4", "F4"], ["G3", "D4", "G4"], ["A3", "C#4", "E4"]], mel: ". . A5 . | . . . F5 | . D5 . . | . . C#5 . | . . E5 . | F5 . . . | . G5 . Bb5 | A5 . . .", col: 0.035, bajo: 0.05 },
  cocina: { bpm: 112, pulso: 4, acordes: [["F3", "A3", "C4"], ["D3", "F3", "A3"], ["G3", "Bb3", "D4"], ["C3", "E3", "G3"]], mel: "C5 . F5 A5 | . G5 F5 . | D5 . G5 Bb5 | . A5 G5 . | A5 . C6 A5 | F5 . D5 . | E5 G5 . Bb5 | A5 . . .", pizz: 0.065, bajo: 0.08 },
  radio: { bpm: 104, pulso: 4, acordes: [["G3", "B3", "D4"], ["E3", "G3", "B3"], ["A3", "C4", "E4"], ["D3", "F#3", "C4"]], mel: ". D5 . G5 | B5 . A5 G5 | . E5 . A5 | C6 . B5 A5 | . D5 . G5 | B5 . D6 . | C6 A5 F#5 . | G5 . . .", pizz: 0.05, bajo: 0.07 },
  espera: { bpm: 84, pulso: 4, acordes: [["A3", "C4", "E4"], ["A3", "C4", "F4"], ["A3", "D4", "F4"], ["G#3", "B3", "E4"]], mel: "E5 . . A5 | . . C6 . | B5 . A5 . | G#5 . . . | E5 . . A5 | . F5 . . | D5 . F5 . | E5 . . .", pizz: 0.035, bajo: 0.06 },
  alarma: { bpm: 72, pulso: 4, acordes: [["D2", "D3", "A3"], ["Eb2", "Eb3", "Bb3"], ["D2", "D3", "A3"], ["C#2", "C#3", "G3"]], mel: ". . . . | . . . . | . A4 . . | . . Bb4 . | . . . . | G4 . . . | . . F4 . | E4 . . .", col: 0.05, bajo: 0.1 },
  mar: { bpm: 76, pulso: 3, acordes: [["D3", "A3", "F#4"], ["B2", "F#3", "D4"], ["G3", "D4", "B4"], ["A3", "E4", "C#5"]], mel: "F#5 . A5 | D6 . . | B5 . D6 | C#6 . A5 | F#5 . A5 | B5 . D6 | E6 . C#6 | D6 . .", col: 0.05, pizz: 0.03, bajo: 0.08 },
  fin: { bpm: 80, pulso: 3, acordes: [["F3", "C4", "A4"], ["D3", "A3", "F4"], ["Bb3", "F4", "D5"], ["C3", "G3", "E4"]], mel: "C6 . A5 | F5 . . | D6 . C6 | G5 . . | A5 . C6 | F6 . D6 | C6 Bb5 G5 | F5 . .", col: 0.035, pizz: 0.035, bajo: 0.06 },
};
export type NombreTema = keyof typeof TEMAS | string;
let pide: string | null = null, sueno = "", paso = 0, prox = 0, reloj = 0;
export function tema(n: string | null): void {
  if (!ac) { pide = n; return; } if ((n ?? "") === sueno) return; sueno = n ?? ""; clearInterval(reloj); paso = 0; if (!n) return; const T = TEMAS[n]!, mel = T.mel.split("|").map((x) => x.trim().split(/\s+/)), b = 60 / T.bpm; prox = ahora() + 0.4;
  reloj = window.setInterval(() => {
    if (!ac || document.hidden) { if (ac) prox = Math.max(prox, ahora() + 0.1); return; } while (prox < ahora() + 0.3) {
      const c = Math.floor(paso / T.pulso), q = paso % T.pulso, A = T.acordes[c % T.acordes.length]!, n2 = mel[c % mel.length]?.[q], calla = Math.floor(c / mel.length) % 3 === 2; if (n2 && n2 !== "." && !calla) caja(hz(n2), prox, 0.075, mus);
      if (q === 0 && T.bajo) nota(hz(A[0]!) / 2, prox, b * 1.7, T.bajo, { tipo: "triangle", en: mus, lp: 500 }); if (q > 0 && T.pizz) for (const f of A.slice(1)) nota(hz(f), prox, 0.22, T.pizz, { tipo: "triangle", en: mus, lp: 1600, a: 0.006 });
      if (q === 0 && T.col) for (const f of A) { nota(hz(f), prox, b * T.pulso * 1.25, T.col, { tipo: "sawtooth", en: mus, lp: 680, a: b * 0.9 }); } paso++; prox += b;
    }
  }, 90);
}
