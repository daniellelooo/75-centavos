// Los instrumentos: contrabajo, vibráfono, piano eléctrico, trompeta con sordina, flauta, cuerdas, guitarra con wah y escobillas.
// Todo sale de osciladores y ruido. Sirve igual para el sonido en vivo que para medirlo sin altavoces.
export const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export class Kit {
  readonly noise: AudioBuffer; private shimmer: GainNode;
  constructor(readonly ac: BaseAudioContext, readonly out: AudioNode, readonly wet: AudioNode) {
    const n = ac.sampleRate * 2; this.noise = ac.createBuffer(1, n, ac.sampleRate); const d = this.noise.getChannelData(0); let s = 20261231;
    for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 2147483647) * 2 - 1; }
    // el trémolo del vibráfono es uno para todas las láminas, como el motor del de verdad
    this.shimmer = ac.createGain(); this.shimmer.gain.value = 0.78; const o = ac.createOscillator(), k = ac.createGain(); o.frequency.value = 5.1; k.gain.value = 0.22; o.connect(k); k.connect(this.shimmer.gain); o.start(); this.send(this.shimmer, 0.45);
  }
  /** Conecta a la salida y, en parte, a la sala. */
  send(n: AudioNode, wet = 0, to: AudioNode = this.out) { n.connect(to); if (wet) { const g = this.ac.createGain(); g.gain.value = wet; n.connect(g); g.connect(this.wet); } }
  env(t: number, v: number, a: number, d: number, hold = 0) { const g = this.ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + a + hold, d / 4); return g; }
  osc(f: number, t: number, d: number, to: AudioNode, type: OscillatorType = "sine", from = f, glide = 0.03) { const o = this.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); if (from !== f) o.frequency.exponentialRampToValueAtTime(f, t + glide); o.connect(to); o.start(t); o.stop(t + d); return o; }
  filter(type: BiquadFilterType, f: number, q = 0.7) { const b = this.ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  /** Golpe de ruido filtrado: escobillas, papel, teclas. */
  hiss(t: number, v: number, d: number, f: number, q = 0.7, o: { to?: number; a?: number; type?: BiquadFilterType; wet?: number; hold?: number } = {}) {
    const s = this.ac.createBufferSource(), b = this.filter(o.type ?? "bandpass", f, q), g = this.env(t, v, o.a ?? 0.002, d, o.hold), end = t + (o.a ?? 0.002) + (o.hold ?? 0) + d * 1.5; s.buffer = this.noise; s.loop = true; if (o.to) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(o.to, end); } s.connect(b); b.connect(g); this.send(g, o.wet ?? 0); s.start(t, (t * 7.31) % 1.7); s.stop(end);
  }
  /** Golpe grave: bombo, sello, puerta. */
  thud(t: number, v: number, d: number, f = 110, to = 42, wet = 0) { const g = this.env(t, v, 0.003, d); this.osc(to, t, d * 1.6, g, "sine", f, d * 0.5); this.send(g, wet); }
  ping(t: number, v: number, d: number, f: number, wet = 0.1, type: OscillatorType = "sine") { const g = this.env(t, v, 0.001, d); this.osc(f, t, d * 1.6, g, type); this.send(g, wet); }

  bass(n: number, t: number, v = 0.3, d = 0.62) {
    const f = hz(n), g = this.env(t, v * 0.74, 0.007, d), lp = this.filter("lowpass", 950, 0.9), u = this.ac.createGain(); lp.frequency.setValueAtTime(950, t); lp.frequency.exponentialRampToValueAtTime(240, t + 0.35); lp.connect(g); u.gain.value = 0.34;
    this.osc(f, t, d * 1.6, lp, "triangle", f * 1.025); this.osc(f * 2, t, d * 1.6, u, "sine"); this.osc(f, t, d * 1.6, u, "sawtooth"); u.connect(lp); this.send(g, 0.06); this.hiss(t, v * 0.16, 0.02, 1100, 1.2);
  }
  vib(n: number, t: number, v = 0.1, d = 2) { const f = hz(n); for (const [m, k, e] of [[1, 1, 1], [4, 0.2, 0.3], [10, 0.05, 0.05]] as const) { const g = this.env(t, v * k * 1.2, 0.002, d * e); this.osc(f * m, t, d * e * 1.6, g); g.connect(this.shimmer); } }
  chord(ns: number[], t: number, v = 0.05, d = 2, gap = 0.016) { ns.forEach((n, i) => this.vib(n, t + i * gap, v, d)); }
  rhodes(n: number, t: number, v = 0.08, d = 1.5) { const f = hz(n), g = this.env(t, v * 1.25, 0.004, d), m = this.ac.createGain(), c = this.osc(f, t, d * 1.6, g); m.gain.setValueAtTime(f * 1.5, t); m.gain.setTargetAtTime(f * 0.18, t, 0.12); this.osc(f, t, d * 1.6, m); m.connect(c.frequency); this.send(g, 0.25); this.ping(t, v * 0.09, 0.07, f * 7, 0.1); }
  /** Trompeta con sordina: nasal, con vibrato tardío. */
  horn(n: number, t: number, d: number, v = 0.07) {
    const f = hz(n), g = this.env(t, v * 1.35, 0.035, 0.16, Math.max(0.02, d - 0.06)), b = this.filter("bandpass", 1450, 1.1), p = this.filter("peaking", 2700, 2), o = this.osc(f, t, d + 0.35, b, "sawtooth", f * 0.965, 0.06), l = this.ac.createOscillator(), k = this.ac.createGain(); p.gain.value = 7;
    l.frequency.value = 5.4; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(f * 0.011, t + Math.min(0.5, d)); l.connect(k); k.connect(o.frequency); l.start(t); l.stop(t + d + 0.35); b.connect(p); p.connect(g); this.send(g, 0.5);
  }
  flute(n: number, t: number, d: number, v = 0.06) { const f = hz(n), g = this.env(t, v * 1.25, 0.05, 0.14, Math.max(0.02, d - 0.08)), o = this.osc(f, t, d + 0.3, g, "sine", f * 0.985, 0.05), h = this.ac.createGain(), l = this.ac.createOscillator(), k = this.ac.createGain(); h.gain.value = 0.16; h.connect(g); this.osc(f * 2, t, d + 0.3, h); l.frequency.value = 5; k.gain.value = f * 0.007; l.connect(k); k.connect(o.frequency); l.start(t); l.stop(t + d + 0.3); this.send(g, 0.45); this.hiss(t, v * 0.14, d * 0.8, f * 2, 2.5, { a: 0.03, wet: 0.3 }); }
  strings(ns: number[], t: number, d: number, v = 0.04, tremolo = false) {
    const lp = this.filter("lowpass", 1250, 0.5), g = this.ac.createGain(), e = Math.min(0.9, d * 0.35); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + e); g.gain.setValueAtTime(v, t + Math.max(e, d - 0.5)); g.gain.linearRampToValueAtTime(0, t + d + 0.25); lp.connect(g);
    for (const n of ns) for (const q of [-5, 5]) { const o = this.osc(hz(n), t, d + 0.3, lp, "sawtooth"); o.detune.value = q; }
    if (tremolo) { const m = this.ac.createGain(), l = this.ac.createOscillator(), k = this.ac.createGain(); m.gain.value = 0.6; l.type = "triangle"; l.frequency.value = 8.6; k.gain.value = 0.4; l.connect(k); k.connect(m.gain); l.start(t); l.stop(t + d + 0.3); g.connect(m); this.send(m, 0.5); } else this.send(g, 0.5);
  }
  /** Guitarra con wah: un acorde seco que abre o cierra la boca. */
  wah(ns: number[], t: number, v = 0.05, up = true, d = 0.12) { const b = this.filter("bandpass", 700, 3.4), g = this.env(t, v * 2.3, 0.003, d); b.frequency.setValueAtTime(up ? 520 : 2100, t); b.frequency.exponentialRampToValueAtTime(up ? 2100 : 620, t + d); b.connect(g); for (const n of ns) this.osc(hz(n), t, d * 1.6, b, "sawtooth"); this.send(g, 0.12); }

  kick(t: number, v = 0.3) { this.thud(t, v * 0.62, 0.16, 120, 46); this.hiss(t, v * 0.12, 0.012, 2400); }
  /** Escobilla: el golpe y lo que arrastra detrás. */
  brush(t: number, v = 0.05, d = 0.2) { this.hiss(t, v, d, 4200, 0.5, { a: 0.012, wet: 0.12 }); this.hiss(t, v * 0.5, 0.05, 1700, 0.8); }
  sweep(t: number, v: number, d: number) { this.hiss(t, v, d, 3000, 0.5, { a: d * 0.5, to: 5200 }); }
  hat(t: number, v = 0.03, d = 0.045) { this.hiss(t, v * 1.5, d, 8200, 0.6, { type: "highpass" }); }
  rim(t: number, v = 0.08) { this.ping(t, v, 0.04, 1720, 0.15, "triangle"); this.ping(t, v * 0.6, 0.03, 920, 0.1); }
  snap(t: number, v = 0.12) { v *= 2.3; this.hiss(t, v, 0.03, 2300, 2.2, { wet: 0.5 }); this.hiss(t + 0.007, v * 0.8, 0.05, 1500, 3, { wet: 0.5 }); }
  clock(t: number, v = 0.05, high = true) { this.ping(t, v, 0.035, high ? 1880 : 1410, 0.3, "triangle"); this.hiss(t, v * 0.7, 0.01, 4200, 2); }
}
/** La sala: un eco corto de ruido que se apaga. */
export function room(ac: BaseAudioContext, seconds = 1.7): ConvolverNode {
  const n = Math.round(ac.sampleRate * seconds), b = ac.createBuffer(2, n, ac.sampleRate); let s = 77;
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const u = i / n; lp += ((s / 2147483647) * 2 - 1 - lp) * (0.55 - u * 0.4); d[i] = lp * Math.pow(1 - u, 2.6) * (i < 300 ? i / 300 : 1); } }
  const c = ac.createConvolver(); c.buffer = b; return c;
}
