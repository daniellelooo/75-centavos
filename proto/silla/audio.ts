// Sonido hecho a mano con WebAudio: lluvia, zumbido del sótano, teclas, relés, papel.
export class Sound {
  private c: AudioContext | null = null;
  private bus!: GainNode;
  private noise!: AudioBuffer;
  private ringing: { stop: () => void } | null = null;
  muted = false;
  start() {
    if (this.c) { void this.c.resume(); return; }
    const c = (this.c = new AudioContext());
    this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.bus = c.createGain(); this.bus.gain.value = 0.8;
    const comp = c.createDynamicsCompressor(); this.bus.connect(comp).connect(c.destination);
    this.bed("lowpass", 900, 0.028); this.bed("bandpass", 4200, 0.007); this.bed("lowpass", 150, 0.11);
    for (const [f, v] of [[60, 0.02], [120, 0.011], [180, 0.003]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(this.bus); o.start(); }
    const drip = () => { if (this.c) { this.tone(rrand(700, 1500), 0.05, 0.012, "sine", rrand(300, 600)); setTimeout(drip, rrand(1200, 5200)); } };
    drip();
  }
  mute(m: boolean) { this.muted = m; if (this.c) this.bus.gain.setTargetAtTime(m ? 0 : 0.8, this.c.currentTime, 0.05); }
  private bed(type: BiquadFilterType, f: number, v: number) { const c = this.c!, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; b.type = type; b.frequency.value = f; g.gain.value = v; s.connect(b).connect(g).connect(this.bus); s.start(); }
  private burst(f: number, dur: number, v: number, q = 1, at = 0, type: BiquadFilterType = "bandpass") {
    const c = this.c; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(b).connect(g).connect(this.bus); s.start(t, Math.random() * 2, dur + 0.05);
  }
  private tone(f: number, dur: number, v: number, type: OscillatorType = "sine", to = f, at = 0) {
    const c = this.c; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.bus); o.start(t); o.stop(t + dur + 0.02);
  }
  key() { this.burst(rrand(1900, 2900), 0.035, 0.22, 1.2); this.burst(420, 0.05, 0.22, 1, 0.004); this.burst(3400, 0.02, 0.07, 2, 0.07); }
  relay() { this.burst(1500, 0.04, 0.4, 2); this.tone(90, 0.12, 0.25, "sine", 50); }
  crtOn() { this.relay(); this.tone(60, 0.7, 0.2, "sawtooth", 110); this.tone(9000, 1.6, 0.006, "sine", 15000, 0.1); }
  paper() { for (let i = 0; i < 5; i++) this.burst(rrand(2500, 5200), rrand(0.05, 0.14), 0.09, 0.7, i * 0.055); }
  chair() { this.tone(310, 0.18, 0.018, "sawtooth", 240); this.burst(300, 0.2, 0.1, 1); }
  step(v = 0.25) { this.burst(170, 0.1, v, 1.2, 0, "lowpass"); this.burst(1100, 0.03, v * 0.25, 1); }
  steps(n: number, gap: number, v0: number, v1: number) { for (let i = 0; i < n; i++) setTimeout(() => this.step(v0 + ((v1 - v0) * i) / Math.max(1, n - 1)), i * gap); }
  door() { this.burst(700, 0.05, 0.35, 2); this.tone(190, 0.5, 0.02, "sawtooth", 130, 0.05); this.burst(130, 0.22, 0.5, 1, 0.55, "lowpass"); }
  fail() { this.tone(196, 0.28, 0.07, "square", 185); this.tone(147, 0.4, 0.06, "square", 139, 0.16); }
  ok() { this.tone(660, 0.12, 0.05, "square"); this.tone(880, 0.22, 0.05, "square", 880, 0.12); }
  print(rows: number, each: number) { const c = this.c; if (!c) return; for (let r = 0; r < rows; r++) { const t = r * each; for (let i = 0; i < 30; i++) this.burst(rrand(2300, 3000), 0.012, 0.15, 5, t + (i / 30) * each * 0.72); this.burst(520, 0.08, 0.3, 2, t + each * 0.8); } }
  tape() { this.burst(400, 0.5, 0.2, 1); this.tone(70, 2.4, 0.05, "sawtooth", 210); }
  drone() { this.tone(55, 5, 0.12, "sine", 52); this.tone(58.3, 5, 0.09, "sine", 55); }
  ring() {
    this.stopRing(); let on = true;
    const go = () => { if (!on || !this.c) return; for (let i = 0; i < 26; i++) { this.tone(i % 2 ? 1180 : 960, 0.09, 0.055, "triangle", undefined, i * 0.052); this.tone(i % 2 ? 2360 : 1930, 0.05, 0.02, "sine", undefined, i * 0.052); } setTimeout(go, 3000); };
    go(); this.ringing = { stop: () => { on = false; } };
  }
  stopRing() { this.ringing?.stop(); this.ringing = null; }
  lift() { this.burst(900, 0.05, 0.4, 2); this.burst(2000, 1.6, 0.012, 0.5, 0.1); }
}
const rrand = (a: number, b: number) => a + Math.random() * (b - a);
