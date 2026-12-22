// Sonido sintetizado: lluvia, zumbido de la VAX, pasos, teclas, impresora, teléfono y voces de murmullo.
let ac: AudioContext | null = null, master: GainNode, noise: AudioBuffer;

export function startAudio(): void {
  if (ac) { void ac.resume(); return; }
  ac = new AudioContext();
  master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const loop = (type: BiquadFilterType, f: number, q: number, g: number) => {
    const s = ac!.createBufferSource(); s.buffer = noise; s.loop = true;
    const fl = ac!.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const gn = ac!.createGain(); gn.gain.value = 0; gn.gain.linearRampToValueAtTime(g, ac!.currentTime + 2.5);
    s.connect(fl).connect(gn).connect(master); s.start();
  };
  loop("bandpass", 1900, 0.4, 0.035); loop("lowpass", 420, 0.3, 0.07);
  for (const [f, g] of [[58, 0.03], [116.6, 0.013], [174, 0.006]]) { const o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = f; o.type = "triangle"; gn.gain.value = g; o.connect(gn).connect(master); o.start(); }
}

const tone = (f: number, len: number, g: number, type: OscillatorType = "sine", at = 0, to = f) => {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), n = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + len);
  n.gain.setValueAtTime(0.0001, t); n.gain.exponentialRampToValueAtTime(g, t + 0.008); n.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(n).connect(master); o.start(t); o.stop(t + len + 0.02);
};
const hiss = (f: number, q: number, len: number, g: number, at = 0) => {
  if (!ac) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), n = ac.createGain();
  s.buffer = noise; fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = q;
  n.gain.setValueAtTime(g, t); n.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(fl).connect(n).connect(master); s.start(t, Math.random()); s.stop(t + len);
};

/** Ambiente del cuarto según el acto y la hora (lluvia, nieve, grillos, música). */
export function ambiente(_act: number, _phase: "dia" | "noche" | "mapa"): void {}
export function setMuted(m: boolean): void { if (ac) master.gain.setTargetAtTime(m ? 0 : 0.7, ac.currentTime, 0.05); }

export const snd = {
  paso: () => { hiss(260 + Math.random() * 90, 1.4, 0.07, 0.22); tone(95, 0.05, 0.07, "sine", 0, 60); },
  tecla: () => { hiss(2600 + Math.random() * 1200, 2, 0.03, 0.12); tone(180, 0.025, 0.04, "square"); },
  papel: () => { hiss(3800, 0.7, 0.22, 0.14); hiss(5200, 0.8, 0.16, 0.1, 0.12); },
  voz: (who: string) => tone((who === "ruth" ? 330 : who === "sam" ? 205 : 150) * (0.92 + Math.random() * 0.2), 0.055, 0.05, "triangle"),
  silla: () => { tone(420, 0.16, 0.03, "sawtooth", 0, 300); hiss(700, 1, 0.2, 0.1); },
  mal: () => { tone(196, 0.16, 0.09, "square", 0, 180); tone(147, 0.26, 0.09, "square", 0.15, 130); },
  bien: () => [523, 659, 784, 1047].forEach((f, i) => { tone(f, 0.5, 0.08, "triangle", i * 0.09); tone(f * 2, 0.3, 0.02, "sine", i * 0.09); }),
  matriz: () => { for (let i = 0; i < 9; i++) hiss(2100 + (i % 3) * 400, 6, 0.018, 0.3, i * 0.012); },
  chincheta: () => { tone(900, 0.04, 0.12, "square", 0, 300); hiss(1500, 2, 0.05, 0.2); },
  timbre: () => { for (let i = 0; i < 18; i++) { tone(i % 2 ? 1320 : 1060, 0.07, 0.06, "triangle", i * 0.05); } },
  alarma: () => { for (let i = 0; i < 3; i++) tone(880, 0.18, 0.09, "square", i * 0.28, 660); },
  puerta: () => { hiss(240, 1, 0.25, 0.4); tone(140, 0.2, 0.08, "sine", 0.05, 70); },
  giro: () => { tone(98, 1.1, 0.14, "sawtooth", 0, 49); hiss(300, 0.6, 0.8, 0.2); },
  gato: () => { for (let i = 0; i < 14; i++) hiss(130, 2, 0.05, 0.35, i * 0.055); },
};
