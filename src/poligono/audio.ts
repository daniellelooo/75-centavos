// El sonido del juego: una tarjeta inventada con muestras a 22 kHz, un secuenciador y una sala que retumba. Todo sale de aquí, sin archivos.
import { AMB, EFECTOS, INS, R } from "./sonido/muestras";
import { TEMAS, lee, type Nota, type Pista, type Tema } from "./sonido/temas";

type Ctx = BaseAudioContext;
const B = new Map<string, AudioBuffer>(), pide = new Map<string, ((b: AudioBuffer) => void)[]>(), cola: string[] = []; let W: Worker | null = null, ocupado = false;
const sigue = () => { if (ocupado || !cola.length || !W) return; ocupado = true; W.postMessage(cola.shift()!); };
function arranca() { if (W) return; W = new Worker(new URL("./sonido/muestras.worker.ts", import.meta.url), { type: "module" }); W.onmessage = (e: MessageEvent<[string, Float32Array<ArrayBuffer> | null]>) => { const [k, a] = e.data; ocupado = false; if (a) { const b = new AudioBuffer({ length: a.length, sampleRate: R, numberOfChannels: 1 }); b.copyToChannel(a, 0); B.set(k, b); for (const f of pide.get(k) ?? []) f(b); } pide.delete(k); sigue(); }; }
/** Pide una muestra; si corre prisa pasa adelante en la fila. */
function trae(k: string, fn?: (b: AudioBuffer) => void, prisa = false) { const b = B.get(k); if (b) { fn?.(b); return; } const l = pide.get(k); if (l) { if (fn) l.push(fn); if (prisa) { const i = cola.indexOf(k); if (i > 0) { cola.splice(i, 1); cola.unshift(k); } } return; } pide.set(k, fn ? [fn] : []); if (prisa) cola.unshift(k); else cola.push(k); sigue(); }
const muestra = (k: string) => new Promise<AudioBuffer>((ok) => trae(k, ok));

/** El cuarto donde retumba todo: primeros rebotes y una cola que se va oscureciendo. */
function sala(c: Ctx) { const n = Math.round(c.sampleRate * 2.1), b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let u = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate, a = 0.5 - 0.42 * Math.min(1, t / 1.6); u += ((Math.random() * 2 - 1) - u) * a; d[i] = u * Math.exp(-t / 0.48) * Math.min(1, t / 0.012); } for (const [e, v] of [[0.019, 0.5], [0.031, -0.4], [0.047, 0.34], [0.068, -0.26]]) d[Math.round((e + k * 0.004) * c.sampleRate)] += v; } const v = c.createConvolver(); v.buffer = b; return v; }
interface Mesa { c: Ctx; sale: GainNode; mus: GainNode; filtro: BiquadFilterNode; efe: GainNode; voz: GainNode; tel: BiquadFilterNode; rev: GainNode; revM: GainNode }
function mesa(c: Ctx): Mesa {
  const g = (v: number, a: AudioNode) => { const x = c.createGain(); x.gain.value = v; x.connect(a); return x; }, lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 6; lim.attack.value = 0.004; lim.release.value = 0.18; lim.connect(c.destination);
  const sale = g(1, lim), filtro = c.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 9500; filtro.Q.value = 0.3; filtro.connect(sale); const mus = g(0.5, filtro), efe = g(1, sale), voz = g(0.8, sale), v = sala(c); v.connect(g(0.55, sale)); const rev = g(1, v), vm = sala(c); vm.connect(g(0.5, filtro)); const revM = g(1, vm); const tel = c.createBiquadFilter(); tel.type = "bandpass"; tel.frequency.value = 1350; tel.Q.value = 1.1; tel.connect(g(1.5, voz)); return { c, sale, mus, filtro, efe, voz, tel, rev, revM };
}

// ---- el secuenciador
const cache = new Map<string, { p: Pista; notas: Nota[]; pasos: number }[]>();
const partes = (n: string) => { let q = cache.get(n); if (!q) { const T = TEMAS[n]; q = T.pistas.map((p) => ({ p, ...lee(p.n, T.compas) })); cache.set(n, q); } return q; };
class Banda {
  readonly out: GainNode; private revs = new Map<Pista, { g: GainNode; r: GainNode | null; vib: GainNode | null }>(); private dura: number; private total: number; private hechos = 0; private cero: number; private vivos = new Set<AudioScheduledSourceNode>(); private amb: AudioScheduledSourceNode[] = []; parada = false; readonly T: Tema;
  constructor(readonly m: Mesa, readonly n: string, entra: number, en = m.c.currentTime + 0.06) {
    const c = m.c, T = (this.T = TEMAS[n]); this.out = c.createGain(); this.out.gain.setValueAtTime(0.0001, en - 0.05 > 0 ? en - 0.05 : 0); this.out.gain.linearRampToValueAtTime(T.g, en + entra); this.out.connect(m.mus); const env = c.createGain(); env.gain.setValueAtTime(0.0001, en - 0.05 > 0 ? en - 0.05 : 0); env.gain.linearRampToValueAtTime(0.5 * T.g, en + entra); env.connect(m.revM); this.sec = env; this.dura = 60 / T.bpm / T.paso; this.total = Math.max(...partes(n).map((q) => q.pasos)); this.cero = en;
    for (const { p } of partes(n)) { const g = c.createGain(); g.gain.value = p.v; const pa = c.createStereoPanner(); pa.pan.value = p.p ?? 0; g.connect(pa).connect(this.out); let r: GainNode | null = null, vib: GainNode | null = null; if (p.r) { r = c.createGain(); r.gain.value = p.r; pa.connect(r).connect(env); } if (p.vib) { const o = c.createOscillator(); o.frequency.value = p.vib[0]; vib = c.createGain(); vib.gain.value = p.vib[1]; o.connect(vib); o.start(en); this.amb.push(o); } this.revs.set(p, { g, r, vib }); }
    for (const [a, v] of T.amb ?? []) trae(`a:${a}`, (b) => { if (this.parada) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = v; s.connect(g).connect(this.out); s.start(Math.max(c.currentTime, en), Math.random() * b.duration * 0.5); this.amb.push(s); });
  }
  private sec: GainNode;
  /** Deja escritas las notas que caen antes de ese momento. */
  agenda(hasta: number) {
    const c = this.m.c, T = this.T; while (this.cero + this.hechos * this.dura < hasta) { const st = this.hechos++, t = this.cero + st * this.dura + (T.cojea && st % 2 ? T.cojea * this.dura : 0); if (t < c.currentTime - 0.02) continue;
      for (const q of partes(this.n)) { const s = (st % this.total) % q.pasos; for (const x of q.notas) if (x[0] === s) this.toca(q.p, x, t); } }
  }
  private toca(p: Pista, [, largo, ms, f]: Nota, t: number) {
    const I = INS[p.i], b = B.get(`i:${p.i}`), c = this.m.c, o = this.revs.get(p)!; if (!b) { trae(`i:${p.i}`, undefined, true); return; } const golpe = I.f === 1, dur = largo * this.dura * (p.l ?? 1);
    for (const m of ms) { const s = c.createBufferSource(), g = c.createGain(), v = f * (0.9 + Math.random() * 0.14) / Math.sqrt(ms.length); s.buffer = b; s.playbackRate.value = golpe ? 0.985 + Math.random() * 0.03 : (440 * 2 ** ((m + (p.t ?? 0) - 69) / 12)) / I.f; const e = Math.max(c.currentTime, t + (golpe ? 0 : Math.random() * 0.006)); let fin: number;
      if (I.lazo) { s.loop = true; const a = Math.min(I.a ?? 0.05, dur * 0.6), sa = I.s ?? 0.1; fin = e + dur + sa; g.gain.setValueAtTime(0.0001, e); g.gain.linearRampToValueAtTime(v, e + a); g.gain.setValueAtTime(v, e + Math.max(a, dur)); g.gain.linearRampToValueAtTime(0.0001, fin); } else { g.gain.setValueAtTime(v, e); fin = e + b.duration / s.playbackRate.value; if (!golpe && dur + (I.s ?? 0.1) < fin - e) { fin = e + dur + (I.s ?? 0.1) * 2; g.gain.setValueAtTime(v, e + dur); g.gain.exponentialRampToValueAtTime(0.0008, fin); } }
      if (o.vib && s.detune) o.vib.connect(s.detune); s.connect(g).connect(o.g); s.start(e); s.stop(fin + 0.02); this.vivos.add(s); s.onended = () => { this.vivos.delete(s); g.disconnect(); }; }
  }
  para(s: number) { this.parada = true; const c = this.m.c, t = c.currentTime; for (const o of [this.out, this.sec]) { o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0.0001, t + s); } setTimeout(() => { for (const x of [...this.vivos, ...this.amb]) try { x.stop(); } catch { /* ya calló */ } this.out.disconnect(); this.sec.disconnect(); }, (s + 0.3) * 1000); }
}

// ---- lo que usa el juego
let A: AudioContext | null = null, Z: Mesa | null = null, banda: Banda | null = null, quiere: string | null = null, vol = 0.8, mus = 0.6, quedo = false, bajo = false, ultimo = new Map<string, number>();
const aplica = () => { if (!A || !Z) return; const t = A.currentTime; Z.sale.gain.setTargetAtTime(vol ** 1.5 * 1.25, t, 0.04); Z.mus.gain.setTargetAtTime(mus ** 1.4 * (bajo ? 0.25 : quedo ? 0.72 : 1), t, 0.12); Z.revM.gain.setTargetAtTime(mus ** 1.4 * (bajo ? 0.25 : quedo ? 0.5 : 1), t, 0.12); Z.filtro.frequency.setTargetAtTime(quedo ? 1500 : 9500, t, 0.16); };
/** El navegador solo deja sonar después de una tecla o un clic. */
export function despierta() {
  if (A) { if (A.state === "suspended" && !document.hidden) void A.resume(); return; } if (typeof AudioContext === "undefined") return; A = new AudioContext({ latencyHint: "interactive" }); Z = mesa(A); arranca(); aplica();
  for (const k of ["tic", "pasa", "cursor", "atras", "menu", "empieza", "usa", "paso", "papel", "bien", "mal", "campana", "cito", "tecla", "tecla2"]) trae(`e:${k}`); if (quiere) { const q = quiere; quiere = null; tema(q); } for (let i = 0; i < 4; i++) trae(`m:${i}`);
  window.setInterval(() => { if (A && banda && A.state === "running") banda.agenda(A.currentTime + 0.35); }, 90); setTimeout(() => { for (const k of Object.keys(EFECTOS)) trae(`e:${k}`); for (const k of Object.keys(INS)) trae(`i:${k}`); for (const k of Object.keys(AMB)) trae(`a:${k}`); }, 2500);
}
if (typeof document !== "undefined") { document.addEventListener("visibilitychange", () => { if (A) void (document.hidden ? A.suspend() : A.resume()); }); for (const e of ["pointerdown", "keydown"]) window.addEventListener(e, () => despierta(), { capture: true }); }
/** Un efecto. v sube o baja lo normal. */
export function son(n: string, v = 1) {
  const E = EFECTOS[n]; if (!A || !Z || !E || A.state !== "running") return; const t = A.currentTime; if (t - (ultimo.get(n) ?? -1) < 0.03) return; ultimo.set(n, t); const pedido = performance.now();
  trae(`e:${n}`, (b) => { if (!A || !Z || performance.now() - pedido > 180) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = 1 + (Math.random() * 2 - 1) * (E.d ?? 0.01); g.gain.value = v; s.connect(g).connect(Z.efe); if (E.r) { const r = A.createGain(); r.gain.value = E.r * 0.6; g.connect(r).connect(Z.rev); } s.start(); s.onended = () => g.disconnect(); }, true);
}
const TIMBRE: Record<string, { f: number; v: number; canta: number }> = { camilo: { f: 190, v: 1.06, canta: 0.09 }, beatriz: { f: 205, v: 0.95, canta: 0.07 }, wilson: { f: 118, v: 0.9, canta: 0.05 }, hernando: { f: 128, v: 1.05, canta: 0.08 }, rosalba: { f: 262, v: 0.86, canta: 0.13 } };
let porTel = false, sil = 0;
/** La voz de quien habla sale por el citófono. */
export const citofono = (si: boolean) => { porTel = si; };
/** Una sílaba por cada tres letras. La vocal sale de la letra que se está escribiendo. */
export function voz(q: string, c: string) {
  if (!A || !Z || A.state !== "running" || q === "narrador") return; if (q === "genaro") { trae(`m:${c.charCodeAt(0) % 4}`, (b) => echa(b, 1, 0.62, false), true); return; } const T = TIMBRE[q]; if (!T) return; const l = c.toLowerCase().normalize("NFD")[0], x = l.charCodeAt(0), vo = "aeiou".includes(l) ? l : "aeoia"[x % 5], k = /[mnñ]/.test(l) ? 1 : /[ptkcqbdg]/.test(l) ? 2 : /[sfzjxh]/.test(l) ? 3 : 0; sil++;
  trae(`v:${T.f}:${vo}:${k}`, (b) => echa(b, T.v * (1 + T.canta * Math.sin(sil * 1.3) + (Math.random() - 0.5) * 0.05), 0.5, porTel), true);
}
function echa(b: AudioBuffer, r: number, v: number, tel: boolean) { if (!A || !Z) return; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(tel ? Z.tel : Z.voz); if (!tel) { const e = A.createGain(); e.gain.value = 0.1; g.connect(e).connect(Z.rev); } s.start(); s.onended = () => g.disconnect(); }
/** Cambia la música. null la apaga. */
export function tema(n: string | null, s = 1.2) {
  if (n === (banda && !banda.parada ? banda.n : quiere)) return; quiere = n; if (!A || !Z) return; banda?.para(banda && s ? s : 0.05); banda = null; if (!n || !TEMAS[n]) return; const T = TEMAS[n], m = Z;
  void Promise.all([...new Set(T.pistas.map((p) => `i:${p.i}`))].map((k) => { const i = cola.indexOf(k); if (i > 0) { cola.splice(i, 1); cola.unshift(k); } return muestra(k); })).then(() => { if (quiere !== n || banda?.n === n) return; banda = new Banda(m, n, Math.max(0.2, s)); banda.agenda(m.c.currentTime + 0.35); });
}
export const volumen = (v: number, m: number) => { vol = v; mus = m; aplica(); };
/** Con el código al frente la música se va al fondo, como en la pausa de una consola. */
export const concentra = (si: boolean) => { if (quedo !== si) { quedo = si; aplica(); } };
let radioN: { r: AudioBufferSourceNode | null; gr: GainNode; e: AudioBufferSourceNode | null; ge: GainNode; f: number } | null = null;
/** El dial: v es cuánta lluvia y f la emisora más cercana. Con f en cero se apaga. */
export function estatica(v: number, f: number) {
  if (!A || !Z) return; const c = A, t = c.currentTime; if (!f) { if (radioN) { const q = radioN; radioN = null; q.gr.gain.setTargetAtTime(0, t, 0.03); q.ge.gain.setTargetAtTime(0, t, 0.03); setTimeout(() => { q.r?.stop(); q.e?.stop(); }, 300); } bajo = false; aplica(); return; }
  if (!radioN) { bajo = true; aplica(); const q = (radioN = { r: null as AudioBufferSourceNode | null, gr: c.createGain(), e: null as AudioBufferSourceNode | null, ge: c.createGain(), f: 0 }), am = c.createBiquadFilter(); am.type = "bandpass"; am.frequency.value = 1500; am.Q.value = 0.6; q.gr.gain.value = 0; q.ge.gain.value = 0; am.connect(Z.efe); q.gr.connect(am); q.ge.connect(am); trae("a:lluvia", (b) => { if (radioN !== q) return; q.r = c.createBufferSource(); q.r.buffer = b; q.r.loop = true; q.r.playbackRate.value = 1.7; q.r.connect(q.gr); q.r.start(); }, true); }
  const q = radioN; q.gr.gain.setTargetAtTime(0.06 + v * 0.42, t, 0.04); q.ge.gain.setTargetAtTime((1 - v) ** 1.5 * 0.85, t, 0.04); if (q.f !== f) { q.f = f; q.e?.stop(); q.e = null; trae(`r:${f}`, (b) => { if (radioN !== q || q.f !== f) return; q.e = c.createBufferSource(); q.e.buffer = b; q.e.loop = true; q.e.connect(q.ge); q.e.start(0, Math.random() * b.duration); }, true); }
}
/** Solo para pruebas: dibuja un tema sin tocarlo y dice qué tan fuerte queda. */
export async function mide(n: string, seg = 24) { arranca(); const T = TEMAS[n]; await Promise.all([...T.pistas.map((p) => muestra(`i:${p.i}`)), ...(T.amb ?? []).map(([a]) => muestra(`a:${a}`))]); const c = new OfflineAudioContext(2, Math.round(44100 * seg), 44100), m = mesa(c); m.mus.gain.value = 0.6 ** 1.4; m.revM.gain.value = 0.6 ** 1.4; m.sale.gain.value = 0.8 ** 1.5 * 1.25; new Banda(m, n, 0.1, 0.05).agenda(seg); const b = await c.startRendering(), d = b.getChannelData(0), e = b.getChannelData(1); let s = 0, p = 0; const v: number[] = []; for (let i = 0; i < d.length; i++) { const x = (d[i] ** 2 + e[i] ** 2) / 2; s += x; p = Math.max(p, Math.abs(d[i]), Math.abs(e[i])); if (i % 22050 === 22049) { v.push(s); s = 0; } } const db = (x: number) => +(10 * Math.log10(x / 22050 + 1e-12)).toFixed(1), o = [...v].sort((a, b) => a - b); return { n, medio: db(v.reduce((a, b) => a + b, 0) / v.length), bajo: db(o[Math.floor(o.length * 0.1)]), alto: db(o[Math.floor(o.length * 0.95)]), pico: +p.toFixed(2), audio: b }; }
