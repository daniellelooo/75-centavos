// Sonido hecho en el navegador: contrabajo y escobillas de fondo, papel, teléfono, impresora.
let ac: AudioContext | null = null;
let out: GainNode, noise: AudioBuffer, timer = 0;
export let muted = false;
export function start() {
  if (ac) { void ac.resume(); return; }
  ac = new AudioContext();
  out = ac.createGain(); out.gain.value = muted ? 0 : 0.8;
  const cp = ac.createDynamicsCompressor(); out.connect(cp); cp.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  let next = ac.currentTime + 0.4, i = 0;
  const line = [38, 41, 43, 44, 45, 43, 41, 36, 38, 45, 44, 43, 41, 40, 38, 33];
  timer = window.setInterval(() => {
    if (!ac) return;
    while (next < ac.currentTime + 0.3) {
      pluck(line[i % 16], next, 0.17);
      brush(next, i % 2 ? 0.05 : 0.02, 0.2);
      if (i % 2) brush(next + 0.36, 0.018, 0.08);
      next += 0.54; i++;
    }
  }, 90);
}
export function toggle() { muted = !muted; if (ac) out.gain.setTargetAtTime(muted ? 0 : 0.8, ac.currentTime, 0.05); return muted; }
export const stop = () => { clearInterval(timer); };
function env(t: number, v: number, a: number, d: number, to: AudioNode = out) { const g = ac!.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); g.connect(to); return g; }
function pluck(n: number, t: number, v: number) {
  const f = 440 * 2 ** ((n - 69) / 12);
  for (const [m, k, ty] of [[1, 1, "triangle"], [2, 0.25, "sine"]] as const) { const o = ac!.createOscillator(); o.type = ty; o.frequency.setValueAtTime(f * m * 1.03, t); o.frequency.exponentialRampToValueAtTime(f * m, t + 0.04); o.connect(env(t, v * k, 0.006, 0.6)); o.start(t); o.stop(t + 0.8); }
}
function brush(t: number, v: number, d: number, f = 5200, q = 0.6) { const s = ac!.createBufferSource(); s.buffer = noise; const b = ac!.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; s.connect(b); b.connect(env(t, v, 0.015, d)); s.start(t, Math.random()); s.stop(t + d + 0.1); }
function tone(f: number, t: number, d: number, v: number, ty: OscillatorType = "square") { const o = ac!.createOscillator(); o.type = ty; o.frequency.value = f; o.connect(env(t, v, 0.004, d)); o.start(t); o.stop(t + d + 0.1); }
export function sfx(k: "papel" | "tecla" | "fallo" | "acierto" | "impresora" | "telefono" | "clic") {
  if (!ac) return;
  const t = ac.currentTime + 0.01;
  if (k === "papel") { brush(t, 0.22, 0.13, 2600); brush(t + 0.09, 0.13, 0.16, 4200); }
  if (k === "clic") brush(t, 0.14, 0.03, 1800, 2);
  if (k === "tecla") brush(t, 0.12, 0.025, 2400 + Math.random() * 900, 3);
  if (k === "fallo") { tone(150, t, 0.18, 0.1); tone(110, t + 0.15, 0.3, 0.1); }
  if (k === "acierto") [50, 57, 62, 66, 69].forEach((n, i) => pluck(n + 12, t + i * 0.07, 0.16));
  if (k === "impresora") for (let i = 0; i < 34; i++) { brush(t + i * 0.045, 0.12, 0.03, 1500 + (i % 7) * 230, 4); if (i % 11 === 10) brush(t + i * 0.045, 0.2, 0.09, 700, 1); }
  if (k === "telefono") for (let i = 0; i < 26; i++) tone(i % 2 ? 1320 : 1660, t + i * 0.04, 0.05, 0.045, "triangle");
}
