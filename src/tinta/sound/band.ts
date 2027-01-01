// El combo y sus partituras. Un mismo motivo (1-5-b5-4-b3-1, «¿quién fue?») cambia de traje en cada acto:
// swing en el primero, persecución con wah en el segundo, reloj y cuerdas en el tercero, bossa en mayor cuando se abre la ventana.
import type { Kit } from "./kit";

export type Song = "portada" | "noche71" | "uno" | "dos" | "tres" | "enero" | "careo";
/** Compás, semicorchea de entrada, nota MIDI y duración en semicorcheas. */
type Note = [bar: number, step: number, n: number, len: number];
interface Chart { bpm: number; swing: number; /** Compases de la vuelta. */ bars: number; play(b: Band, bar: number, s: number, t: number, q: number): void }

const walk = (lines: number[][]) => (b: Band, bar: number, s: number, t: number, v = 0.3) => { const l = lines[bar % lines.length]; if (s % 4 === 0) b.kit.bass(l[s / 4], t, v); if (s === 14 && b.rnd() < 0.22) b.kit.bass(l[3] - 1, t, v * 0.55, 0.2); };
const riff = (bars: [number, number, number?][][], up = 0) => (b: Band, bar: number, s: number, t: number, v = 0.3) => { for (const [at, n, d] of bars[bar % bars.length]) if (at === s) b.kit.bass(n + up, t, v, d ?? 0.3); };
const tune = (notes: Note[], bar: number, s: number, f: (n: number, len: number) => void) => { for (const [b, at, n, len] of notes) if (b === bar && at === s) f(n, len); };

const WALK1 = walk([[38, 41, 43, 44], [45, 43, 41, 40], [43, 46, 50, 48], [50, 45, 44, 41], [46, 45, 44, 41], [45, 43, 40, 37], [38, 40, 41, 45], [43, 40, 37, 33], [38, 36, 34, 33], [38, 45, 44, 43], [43, 41, 40, 38], [38, 41, 45, 50], [46, 50, 46, 44], [45, 49, 45, 43], [41, 40, 38, 36], [34, 33, 37, 40]]);
const COMP1 = [[53, 57, 59, 64], [53, 57, 59, 64], [58, 62, 65, 69], [53, 57, 59, 64], [56, 60, 62, 67], [55, 58, 61, 65], [53, 57, 59, 64], [55, 58, 61, 65]], HITS1 = [[6], [2, 12], [6, 14], [10], [2], [6, 12], [14], [0, 6]];
const TUNE1: Note[] = [[8, 4, 62, 2], [8, 6, 69, 6], [8, 12, 68, 2], [8, 14, 67, 2], [9, 0, 65, 6], [9, 8, 62, 8], [10, 4, 65, 2], [10, 6, 70, 6], [10, 12, 69, 2], [10, 14, 67, 2], [11, 0, 65, 11], [12, 4, 62, 2], [12, 6, 68, 4], [12, 10, 65, 5], [13, 0, 64, 6], [13, 8, 61, 7], [14, 0, 62, 13]];
const BASS2 = riff([[[0, 28], [3, 28, 0.18], [6, 40, 0.2], [8, 38], [11, 35, 0.2], [14, 33, 0.2]], [[0, 28], [3, 28, 0.18], [6, 31, 0.2], [8, 33], [10, 34, 0.18], [12, 35], [14, 38, 0.2]], [[0, 28], [3, 28, 0.18], [6, 40, 0.2], [8, 38], [11, 35, 0.2], [14, 33, 0.2]], [[0, 36], [3, 36, 0.18], [6, 43, 0.2], [8, 35], [11, 35, 0.2], [14, 27, 0.2]]], 5);
const TUNE2: Note[] = [[4, 0, 64, 3], [4, 4, 71, 8], [4, 12, 70, 2], [4, 14, 69, 2], [5, 0, 67, 5], [5, 6, 64, 9], [6, 0, 67, 3], [6, 4, 74, 7], [6, 12, 71, 2], [6, 14, 70, 2], [7, 0, 69, 3], [7, 4, 67, 3], [7, 8, 66, 7]];
const ROOT3 = [36, 32, 29, 31], REST3 = [[51, 55, 59, 62], [48, 51, 55, 60], [51, 55, 56, 60], [53, 56, 59, 62]], TUNE3: Note[] = [[0, 0, 72, 8], [0, 8, 79, 8], [1, 4, 78, 4], [1, 8, 77, 8], [2, 4, 75, 12], [3, 8, 71, 8], [4, 0, 72, 16]];
const ROOT5 = [41, 41, 43, 36, 45, 38, 43, 36], REST5 = [[52, 55, 57, 60], [52, 55, 57, 60], [53, 57, 58, 62], [52, 57, 58, 62], [52, 55, 60, 64], [54, 57, 60, 63], [53, 57, 58, 62], [52, 57, 58, 62]];
const TUNE5: Note[] = [[0, 0, 65, 4], [0, 4, 72, 9], [0, 14, 70, 2], [1, 0, 69, 5], [1, 6, 67, 2], [1, 8, 65, 8], [2, 2, 67, 2], [2, 4, 74, 8], [2, 12, 72, 4], [3, 0, 70, 6], [3, 6, 69, 9], [4, 0, 67, 4], [4, 4, 76, 8], [4, 12, 74, 4], [5, 0, 72, 6], [5, 6, 69, 8], [6, 0, 70, 6], [6, 6, 69, 2], [6, 8, 67, 6], [7, 0, 65, 4], [7, 4, 64, 4], [7, 8, 67, 6]];
const BASS0 = riff([[[0, 38], [3, 38, 0.18], [6, 41, 0.2], [8, 43], [10, 44, 0.18], [12, 43], [14, 41, 0.2]], [[0, 38], [6, 36, 0.2], [8, 33], [11, 36, 0.25]], [[0, 38], [3, 38, 0.18], [6, 41, 0.2], [8, 43], [10, 44, 0.18], [12, 45], [14, 48, 0.2]], [[0, 46], [4, 46, 0.2], [6, 45, 0.2], [8, 45], [12, 37], [14, 40, 0.2]]]);
const TUNE0: Note[] = [[0, 4, 62, 2], [0, 6, 69, 7], [1, 0, 68, 2], [1, 2, 67, 2], [1, 4, 65, 4], [1, 8, 62, 7], [2, 4, 65, 2], [2, 6, 72, 7], [3, 0, 70, 3], [3, 4, 69, 3], [3, 8, 67, 3], [3, 12, 64, 4], [4, 0, 62, 14]];

const CHARTS: Record<Song, Chart> = {
  // la noche de 1971: casi nada, un pulso y una pregunta
  noche71: { bpm: 66, swing: 0, bars: 8, play(b, bar, s, t, q) {
    if (s === 0 || s === 2) b.kit.bass(33, t, s ? 0.15 : 0.24, 0.4); if (s === 0 && bar % 2 === 0) b.kit.strings(bar % 4 ? [44, 51, 56] : [45, 52, 57], t, q * 8, 0.022, bar % 8 === 6);
    if (!b.soft) tune([[0, 8, 69, 8], [1, 0, 76, 12], [2, 8, 75, 8], [3, 0, 74, 8], [3, 8, 72, 8], [4, 4, 69, 12], [6, 8, 68, 8], [7, 0, 69, 12]], bar % 8, s, (n) => b.kit.vib(n, t, 0.075, 3)); if (s === 12 && bar % 2) b.kit.sweep(t, 0.012, 0.6);
  } },
  uno: { bpm: 94, swing: 0.16, bars: 16, play(b, bar, s, t, q) {
    WALK1(b, bar, s, t, b.soft ? 0.2 : 0.28); if (s === 4 || s === 12) b.kit.brush(t, b.soft ? 0.026 : 0.045); else if (s % 8 === 0) b.kit.sweep(t, 0.016, 0.34); if (s % 8 === 6 && b.rnd() < 0.55) b.kit.brush(t, 0.014, 0.06);
    if (HITS1[(bar * 5 + (b.lap % 3)) % 8].includes(s) && (!b.soft || bar % 4 === 1)) b.kit.chord(COMP1[bar % 8], t, b.soft ? 0.02 : 0.034, 1.3); if (!b.soft && b.lap % 2 === 0) tune(TUNE1, bar, s, (n, l) => b.kit.horn(n, t, (l * q) / 4, 0.05));
  } },
  dos: { bpm: 100, swing: 0.03, bars: 8, play(b, bar, s, t, q) {
    BASS2(b, bar, s, t, b.soft ? 0.2 : 0.28); if (s % 2 === 0) b.kit.hat(t, s % 4 === 2 ? 0.028 : 0.014, s === 14 ? 0.12 : 0.04); else if (b.rnd() < 0.35) b.kit.hat(t, 0.008);
    if (b.soft) { if (s === 4 || s === 12) b.kit.rim(t, 0.03); return; } if (s === 0 || s === 10 || (s === 7 && bar % 2)) b.kit.kick(t, 0.2); if (s === 4 || s === 12) { b.kit.rim(t, 0.06); b.kit.brush(t, 0.05, 0.12); }
    const C = bar % 4 === 3 ? (s < 8 ? [55, 58, 64] : [57, 59, 63]) : [55, 59, 62]; if ([2, 3, 7, 10, 11, 15].includes(s) && (bar + b.lap) % 4 !== 2) b.kit.wah(C.map((n) => n + 5), t, 0.034, s % 2 === 1, s === 15 ? 0.07 : 0.11); if (b.lap % 2) tune(TUNE2, bar, s, (n, l) => b.kit.flute(n + 5, t, (l * q) / 4, 0.06)); if (bar === 7 && s === 12) b.kit.strings([64, 68, 74], t, q * 1.1, 0.02, true);
  } },
  tres: { bpm: 78, swing: 0, bars: 8, play(b, bar, s, t, q) {
    const r = ROOT3[bar % 4], c = REST3[bar % 4]; if (s % 4 === 0) b.kit.clock(t, b.soft ? 0.018 : 0.03, s % 8 === 0); if (s === 0 || s === 6) b.kit.bass(r, t, s ? 0.16 : 0.27, s ? 0.3 : 0.9); if (s === 14) b.kit.bass(r + (bar % 4 === 3 ? 4 : -1), t, 0.12, 0.25);
    if (s === 0) c.forEach((n, i) => b.kit.rhodes(n, t + i * 0.02, b.soft ? 0.02 : 0.036, 2.6)); if (b.soft) return; if (s === 10) b.kit.rhodes(c[3] + 12, t, 0.022, 1.6); if (s === 0 && bar % 4 === 2) b.kit.strings([c[0], c[2], c[3]], t, q * 7.6, 0.02, true); if (b.lap % 2 === 0) tune(TUNE3, bar, s, (n, l) => b.kit.vib(n, t, 0.07, (l * q) / 2)); else tune(TUNE3, bar, s, (n, l) => b.kit.horn(n - 12, t, (l * q) / 4.4, 0.036));
  } },
  enero: { bpm: 122, swing: 0, bars: 8, play(b, bar, s, t, q) {
    const r = ROOT5[bar], five = r > 40 ? r - 5 : r + 7, two = bar % 2; if (s === 0 || s === 14) b.kit.bass(s ? ROOT5[(bar + 1) % 8] : r, t, s ? 0.14 : 0.25, s ? 0.2 : 0.5); if (s === 6 || s === 8) b.kit.bass(five, t, s === 6 ? 0.13 : 0.22, s === 6 ? 0.2 : 0.45);
    if (s % 2 === 0) b.kit.hat(t, s % 4 ? 0.011 : 0.019, 0.05); if ((two ? [4, 10] : [0, 6, 12]).includes(s)) { REST5[bar].forEach((n, i) => b.kit.rhodes(n, t + i * 0.008, b.soft ? 0.016 : 0.028, 0.7)); if (!b.soft) b.kit.rim(t, 0.026); } if (!b.soft && b.lap % 2 === 0) tune(TUNE5, bar, s, (n, l) => b.kit.flute(n, t, (l * q) / 4, 0.05)); else if (!b.soft) tune(TUNE5, bar, s, (n, l) => (l > 5 ? b.kit.vib(n, t, 0.06, 1.8) : undefined));
  } },
  // careos y sospechas: contrabajo y chasquidos
  careo: { bpm: 104, swing: 0.16, bars: 4, play(b, bar, s, t) {
    riff([[[0, 38], [6, 38, 0.2], [8, 41], [14, 39, 0.2]], [[0, 38], [6, 36, 0.2], [8, 37]], [[0, 38], [6, 38, 0.2], [8, 43], [14, 44, 0.2]], [[0, 43], [4, 41], [8, 39], [12, 37]]])(b, bar, s, t, 0.27); if (s === 4 || s === 12) b.kit.snap(t, 0.07); if (s % 8 === 6) b.kit.brush(t, 0.014, 0.06); if (bar === 3 && s === 8 && b.lap % 2) b.kit.chord([56, 61, 63, 67], t, 0.03, 2);
  } },
  portada: { bpm: 106, swing: 0.05, bars: 8, play(b, bar, s, t, q) {
    BASS0(b, bar, s, t, 0.29); if (s === 0 || s === 10 || (s === 7 && bar % 2)) b.kit.kick(t, 0.22); if (s === 4 || s === 12) { b.kit.brush(t, 0.055, 0.14); b.kit.rim(t, 0.05); } if (s % 2 === 0) b.kit.hat(t, s % 4 ? 0.026 : 0.014, s === 14 ? 0.11 : 0.04);
    if (b.lap % 2 || bar > 4) { if ([3, 6, 11, 14].includes(s)) b.kit.wah(bar % 4 === 3 ? [55, 58, 61] : [53, 57, 60], t, 0.03, s % 2 === 1); } else if (bar < 5) tune(TUNE0, bar, s, (n, l) => { b.kit.horn(n, t, (l * q) / 4, 0.058); b.kit.vib(n + 12, t, 0.03, 1); }); if (s === 0 && bar % 4 === 3) b.kit.chord([56, 60, 62, 67], t, 0.03, 1.6);
  } },
};

export class Band {
  soft = false; lap = 0; private song: Chart | null = null; private bar = 0; private s = 0; private t0 = 0; private seed = 5;
  constructor(readonly kit: Kit) {}
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  start(name: Song | null, at: number) { this.song = name ? CHARTS[name] : null; this.bar = 0; this.s = 0; this.lap = 0; this.t0 = at; }
  private when(q: number) { const g = this.song!.swing, b = Math.floor(this.s / 4), f = this.s % 4; return this.t0 + q * (b + [0, 0.25 + g * 0.3, 0.5 + g, 0.75 + g * 0.4][f]); }
  /** Apunta en el reloj del sonido todo lo que toca antes de ese momento. */
  fill(until: number, from = 0) { const c = this.song; if (!c) return; const q = 60 / c.bpm; for (;;) { const t = this.when(q); if (t >= until) return; if (t >= from) c.play(this, this.bar, this.s, t, q); if (++this.s === 16) { this.s = 0; this.t0 += q * 4; if (++this.bar === c.bars) { this.bar = 0; this.lap++; } } } }
}
