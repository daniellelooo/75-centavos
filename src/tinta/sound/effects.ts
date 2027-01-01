// Efectos: papel, teletipo, sellos, chinchetas, y el murmullo de trompeta con el que hablan los personajes.
import { hz, type Kit } from "./kit";

type Fx = (k: Kit, t: number) => void;
let turnNo = 0;
const key: Fx = (k, t) => { const i = turnNo++ % 5; k.hiss(t, 0.17, 0.022, 2300 + i * 260, 2.4); k.thud(t, 0.1, 0.03, 260 - i * 12, 140); };
const chatter = (k: Kit, t: number, n: number, v = 0.15, gap = 0.043) => { for (let i = 0; i < n; i++) { const at = t + i * gap + ((i * 7) % 3) * 0.004; k.hiss(at, v * (0.7 + ((i * 5) % 4) * 0.12), 0.016, 1900 + ((i * 7) % 6) * 210, 3); if (i % 4 === 0) k.thud(at, v * 0.5, 0.025, 210, 120); } };
const sheet = (k: Kit, t: number, v = 0.16) => { k.hiss(t, v, 0.11, 2500, 0.6, { a: 0.02, to: 4600 }); k.hiss(t + 0.07, v * 0.55, 0.14, 4300, 0.7, { a: 0.03 }); };

export const FX: Record<string, Fx> = {
  papel: (k, t) => sheet(k, t),
  pagina: (k, t) => { k.hiss(t, 0.2, 0.2, 1100, 0.5, { a: 0.12, to: 5200 }); k.hiss(t + 0.24, 0.14, 0.12, 3600, 0.6, { a: 0.01 }); k.thud(t + 0.3, 0.1, 0.07, 130, 70); },
  vineta: (k, t) => { k.hiss(t, 0.055, 0.045, 3300, 0.8, { a: 0.006 }); k.thud(t + 0.02, 0.07, 0.05, 170, 90); },
  golpe: (k, t) => { k.thud(t, 0.42, 0.3, 150, 38, 0.35); k.hiss(t, 0.2, 0.07, 1500, 0.5, { wet: 0.5 }); k.hiss(t + 0.01, 0.1, 0.2, 380, 0.6); },
  tecla: key, tecleo: (k, t) => chatter(k, t, 9), imprime: (k, t) => { chatter(k, t, 13, 0.14, 0.036); k.hiss(t + 0.5, 0.1, 0.09, 900, 0.9, { a: 0.03, to: 1900 }); },
  // la máquina piensa: relés y un motor que sube
  motor: (k, t) => { const g = k.env(t, 0.055, 0.25, 0.5, 0.45); k.osc(118, t, 1.6, g, "sawtooth", 62, 0.6); const lp = k.filter("lowpass", 520); g.connect(lp); k.send(lp, 0.1); for (let i = 0; i < 15; i++) { const at = t + 0.05 + i * 0.057 + ((i * 11) % 4) * 0.008; k.hiss(at, 0.07, 0.012, 2800 + ((i * 3) % 5) * 300, 3.5, { wet: 0.2 }); } },
  perfora: (k, t) => { k.thud(t, 0.2, 0.05, 210, 80); k.hiss(t, 0.16, 0.025, 1500, 1.6); k.hiss(t + 0.045, 0.1, 0.02, 3400, 2.5); },
  barajar: (k, t) => { for (let i = 0; i < 15; i++) k.hiss(t + i * 0.029 + ((i * 5) % 3) * 0.005, 0.06 + (i % 5 === 0 ? 0.035 : 0), 0.02, 2500 + i * 110, 1.1); k.thud(t + 0.47, 0.1, 0.05, 150, 80); },
  caer: (k, t) => { k.hiss(t, 0.09, 0.16, 3800, 0.9, { a: 0.03, to: 1500 }); k.hiss(t + 0.24, 0.07, 0.03, 2100, 1); },
  enganche: (k, t) => { for (const [d, f] of [[0, 2350], [0.085, 1780]] as const) { k.ping(t + d, 0.06, 0.12, f, 0.25, "triangle"); k.ping(t + d, 0.03, 0.09, f * 1.53, 0.2); k.hiss(t + d, 0.1, 0.014, 3000, 2); } },
  rotulador: (k, t) => { k.hiss(t, 0.17, 0.34, 2100, 1.8, { a: 0.04, to: 2900 }); const g = k.env(t, 0.011, 0.06, 0.16, 0.16); k.osc(1380, t, 0.5, g, "sine", 980, 0.3); k.send(g, 0.1); },
  sello: (k, t) => { k.thud(t, 0.36, 0.14, 190, 52, 0.2); k.hiss(t, 0.18, 0.05, 1100, 0.7, { wet: 0.25 }); k.hiss(t + 0.11, 0.05, 0.06, 2800, 0.9); },
  chincheta: (k, t) => { k.ping(t, 0.11, 0.035, 840, 0.15, "triangle"); k.hiss(t, 0.09, 0.012, 3800, 2); k.thud(t, 0.11, 0.05, 230, 130); },
  tic: (k, t) => k.clock(t, 0.11), latido: (k, t) => { k.thud(t, 0.36, 0.13, 74, 44); k.thud(t + 0.17, 0.25, 0.12, 62, 40); },
  telefono: (k, t) => { for (const d of [0, 0.62]) for (let i = 0; i < 13; i++) for (const f of [1320, 1655]) k.ping(t + d + i * 0.036, 0.05, 0.07, f * (i % 2 ? 1 : 1.006), 0.3, "triangle"); },
  // el martillo de la planta nueve y el acorde del giro
  martillo: (k, t) => { k.thud(t, 0.55, 0.5, 130, 31, 0.6); k.hiss(t, 0.22, 0.12, 900, 0.5, { wet: 0.8 }); k.ping(t, 0.05, 0.6, 311, 0.6, "triangle"); },
  giro: (k, t) => { k.strings([50, 56, 61, 64], t, 1.5, 0.05, true); k.horn(62, t, 0.3, 0.07); k.horn(68, t + 0.02, 1, 0.07); [86, 80, 77, 73, 68].forEach((n, i) => k.vib(n, t + 0.06 + i * 0.055, 0.05, 1.8)); k.thud(t, 0.3, 0.5, 90, 36, 0.4); },
  bien: (k, t) => { [62, 65, 69, 72, 77].forEach((n, i) => k.vib(n, t + i * 0.075, 0.085, 1.7)); k.bass(38, t, 0.2, 0.9); k.brush(t + 0.3, 0.03); },
  // «uah, uah»: la sordina se ríe un poco
  mal: (k, t) => { for (const [d, n, l] of [[0, 58, 0.16], [0.24, 53, 0.36]] as const) { const f = hz(n), g = k.env(t + d, 0.2, 0.02, 0.16, l), b = k.filter("bandpass", 500, 2.6); b.frequency.setValueAtTime(420, t + d); b.frequency.linearRampToValueAtTime(1500, t + d + l * 0.45); b.frequency.linearRampToValueAtTime(430, t + d + l + 0.1); k.osc(f * 0.97, t + d, l + 0.4, b, "sawtooth", f, l); b.connect(g); k.send(g, 0.3); } },
  puerta: (k, t) => { k.thud(t, 0.22, 0.09, 210, 84, 0.2); k.hiss(t, 0.13, 0.02, 2600, 2.2, { wet: 0.2 }); k.ping(t + 0.07, 0.05, 0.05, 1240, 0.25, "triangle"); k.hiss(t + 0.07, 0.1, 0.014, 3600, 2.4); },
  clic: (k, t) => { k.ping(t, 0.05, 0.03, 2150, 0.1, "triangle"); k.hiss(t, 0.11, 0.01, 3300, 2.5); },
};
/** Onomatopeyas: lo que pone en la viñeta es lo que suena. */
export const BOOM: Record<string, string> = { CLAC: "puerta", CLIC: "clic", RIIIN: "telefono", TAC: "sello", "TAC TAC": "tecleo" };

/** Tono de cada uno: cuanto más grave, más se calla. */
const VOICE: Record<string, [n: number, rough: number]> = { nora: [64, 0.2], pat: [60, 0.9], fenton: [51, 0.4], halston: [46, 0.3], ibarra: [59, 0.3], grady: [54, 0.5], hombre: [43, 0.2], azafata: [66, 0.2], brandt: [48, 0.4], ruiz: [52, 0.3], directivo: [47, 0.5] };
/** Habla de trompeta con sordina: unas pocas sílabas que suben o bajan. */
export function mumble(k: Kit, t: number, who: string, n: number) {
  const [note, rough] = VOICE[who] ?? [55, 0.3], s = [0, 2, -1, 3, -2, 1, 0]; for (let i = 0; i < n; i++) {
    const j = (turnNo++ * 3 + i) % 7, l = 0.055 + (j % 3) * 0.018, at = t + i * 0.105, f = hz(note + s[j] + (i === n - 1 ? -1.5 : 0)), g = k.env(at, 0.1, 0.014, 0.07, l), b = k.filter("bandpass", 600, 2.2); b.frequency.setValueAtTime(480 + j * 30, at); b.frequency.linearRampToValueAtTime(950 + (j % 4) * 230, at + l * 0.6); b.frequency.linearRampToValueAtTime(560, at + l + 0.05);
    k.osc(f, at, l + 0.16, b, "sawtooth", f * 0.95, 0.04); if (rough > 0.6) k.hiss(at, 0.04, l, 900, 1.4); b.connect(g); k.send(g, 0.12);
  }
}

export type Place = "sala" | "avion" | "lluvia" | "calle";
/** Ruido de fondo de cada sitio. Devuelve cómo apagarlo. */
export function ambience(k: Kit, place: Place, to: AudioNode): (at: number) => void {
  const ac = k.ac, g = ac.createGain(), t = ac.currentTime, stops: AudioScheduledSourceNode[] = []; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.6); g.connect(to);
  const wind = (type: BiquadFilterType, f: number, q: number, v: number, sway = 0, rate = 0.13) => { const s = ac.createBufferSource(), b = k.filter(type, f, q), v$ = ac.createGain(); s.buffer = k.noise; s.loop = true; s.playbackRate.value = 0.83 + rate; v$.gain.value = v; s.connect(b); b.connect(v$); v$.connect(g); s.start(t, rate * 3); stops.push(s); if (sway) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = rate; a.gain.value = v * sway; l.connect(a); a.connect(v$.gain); l.start(); stops.push(l); } };
  const hum = (f: number, v: number, type: OscillatorType = "sine") => { const o = ac.createOscillator(), a = ac.createGain(), b = k.filter("lowpass", f * 4); o.type = type; o.frequency.value = f; a.gain.value = v; o.connect(b); b.connect(a); a.connect(g); o.start(); stops.push(o); };
  if (place === "sala") { hum(60, 0.02, "sawtooth"); hum(120, 0.007); wind("bandpass", 420, 0.5, 0.018, 0.2, 0.07); wind("bandpass", 2600, 1.4, 0.0035, 0.5, 0.31); }
  if (place === "avion") { hum(88, 0.03, "sawtooth"); hum(89.3, 0.02, "sawtooth"); wind("lowpass", 260, 0.6, 0.13, 0.25, 0.09); wind("bandpass", 1300, 0.5, 0.015, 0.4, 0.17); }
  if (place === "lluvia") { wind("highpass", 3600, 0.4, 0.017, 0.25, 0.11); wind("bandpass", 1100, 0.5, 0.016, 0.4, 0.23); wind("lowpass", 190, 0.5, 0.05, 0.6, 0.05); }
  if (place === "calle") { wind("lowpass", 340, 0.5, 0.05, 0.5, 0.06); wind("bandpass", 900, 0.6, 0.006, 0.7, 0.12); }
  return (at) => { g.gain.cancelScheduledValues(at); g.gain.setTargetAtTime(0, at, 0.45); for (const s of stops) s.stop(at + 2.6); };
}
