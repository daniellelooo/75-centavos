// Todo el sonido se sintetiza aquí: ambiente de cada acto, música, voces de murmullo y efectos.
// master -> limitador -> salida. Tres buses: efectos, ambiente y música.
/** «otro» es la buhardilla del intruso: ahí el número no es el acto, sino la visita. */
type Phase = "dia" | "noche" | "mapa" | "otro";
let LEVEL = 0.7;
let ac: AudioContext | null = null, master: GainNode, fx: GainNode, amb: GainNode, mus: GainNode, echo: DelayNode, noise: AudioBuffer;
let muted = false, scene: { act: number; phase: Phase } = { act: 1, phase: "dia" }, live = "";

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(l: readonly T[]) => l[Math.floor(Math.random() * l.length)];
const gain = (v: number, to: AudioNode) => { const g = ac!.createGain(); g.gain.value = v; g.connect(to); return g; };
const filter = (type: BiquadFilterType, f: number, q: number, to: AudioNode) => { const b = ac!.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; };

export function startAudio(): void {
  if (ac) { void ac.resume(); return; }
  ac = new AudioContext();
  const limit = ac.createDynamicsCompressor(); limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 12; limit.attack.value = 0.002; limit.release.value = 0.16; limit.connect(ac.destination);
  master = gain(muted ? 0 : LEVEL, limit); fx = gain(1, master); amb = gain(1, master); mus = gain(1, master);
  echo = ac.createDelay(1.5); echo.delayTime.value = 0.43; const back = gain(0.34, echo); echo.connect(filter("lowpass", 1500, 0.3, back)); echo.connect(gain(0.5, master));
  noise = ac.createBuffer(1, ac.sampleRate * 7, ac.sampleRate); // siete segundos: el bucle no se reconoce
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  buildLayers(); setInterval(tick, 250); apply();
}

export function setMuted(m: boolean): void { muted = m; if (ac) master.gain.setTargetAtTime(m ? 0 : LEVEL, ac.currentTime, 0.05); }

/** Volumen general, de 0 a 1. */
export function setVolume(v: number): void { LEVEL = 0.875 * v * v; if (ac && !muted) master.gain.setTargetAtTime(LEVEL, ac.currentTime, 0.05); }

// ------------------------------------------------------------ piezas

const tone = (f: number, len: number, g: number, type: OscillatorType = "sine", at = 0, to = f, out: AudioNode | null = null, attack = 0.008) => {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), n = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(to, 1), t + len);
  n.gain.setValueAtTime(0.0001, t); n.gain.exponentialRampToValueAtTime(g, t + attack); n.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(n).connect(out ?? fx); o.start(t); o.stop(t + len + 0.02);
};
const hiss = (f: number, q: number, len: number, g: number, at = 0, to = f, out: AudioNode | null = null, attack = 0) => {
  if (!ac) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), n = ac.createGain(), fl = filter("bandpass", f, q, n);
  s.buffer = noise; if (to !== f) { fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(to, t + len); }
  if (attack) { n.gain.setValueAtTime(0.0001, t); n.gain.exponentialRampToValueAtTime(g, t + attack); } else n.gain.setValueAtTime(g, t);
  n.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(fl); n.connect(out ?? fx); s.start(t, Math.random() * 6); s.stop(t + len);
};

// ------------------------------------------------------------ ambiente

type Layer = "vax" | "lluvia" | "aguacero" | "viento" | "calefactor" | "nieve" | "grillos" | "aire";
const layers = {} as Record<Layer, GainNode>;

function buildLayers() {
  const bed = (l: Layer) => (layers[l] ??= gain(0, amb));
  const loop = (l: Layer, type: BiquadFilterType, f: number, q: number, g: number, sway?: [hz: number, df: number, dg: number]) => {
    const s = ac!.createBufferSource(), n = gain(g, bed(l)), fl = filter(type, f, q, n); s.buffer = noise; s.loop = true; s.connect(fl); s.start(0, Math.random() * 6);
    if (sway) for (const [k, amt] of [[1, sway[1]], [1.37, sway[2]]] as const) { const o = ac!.createOscillator(); o.frequency.value = sway[0] * k; o.connect(gain(amt, k === 1 ? (fl.frequency as unknown as AudioNode) : (n.gain as unknown as AudioNode))); o.start(); }
  };
  const hum = (l: Layer, f: number, g: number, type: OscillatorType = "triangle") => { const o = ac!.createOscillator(); o.type = type; o.frequency.value = f; o.connect(gain(g, bed(l))); o.start(); };
  // la VAX: transformador, ventiladores y un batido muy lento entre dos motores
  hum("vax", 58, 0.014); hum("vax", 58.21, 0.011); hum("vax", 116.6, 0.006); hum("vax", 174, 0.003, "sine"); loop("vax", "lowpass", 420, 0.3, 0.035); loop("vax", "bandpass", 860, 3, 0.012, [0.07, 40, 0.003]);
  loop("lluvia", "bandpass", 1900, 0.4, 0.034, [0.05, 260, 0.008]); loop("lluvia", "lowpass", 380, 0.3, 0.035); loop("lluvia", "highpass", 5200, 0.3, 0.006);
  loop("aguacero", "bandpass", 1250, 0.35, 0.075, [0.09, 300, 0.022]); loop("aguacero", "lowpass", 300, 0.4, 0.09); loop("aguacero", "highpass", 4200, 0.3, 0.014, [0.13, 0, 0.005]);
  loop("viento", "bandpass", 420, 2.6, 0.11, [0.06, 190, 0.06]); loop("viento", "bandpass", 760, 7, 0.035, [0.11, 260, 0.024]);
  hum("calefactor", 100, 0.008); hum("calefactor", 200, 0.003); loop("calefactor", "bandpass", 620, 0.7, 0.026);
  loop("nieve", "lowpass", 240, 0.2, 0.05, [0.04, 50, 0.016]);
  loop("aire", "bandpass", 520, 0.4, 0.016, [0.05, 120, 0.006]);
  // grillos: dos animales con ritmos que no coinciden, en un bucle de once segundos
  const R = ac!.sampleRate, b = ac!.createBuffer(1, R * 11, R), d = b.getChannelData(0);
  for (const [f, every, g, off] of [[4150, 0.92, 0.5, 0], [4620, 1.31, 0.28, 0.4]]) for (let t0 = off; t0 < 10.4; t0 += every * rnd(0.94, 1.06)) if (Math.random() > 0.12) for (let c = 0; c < 3; c++) {
    const s0 = Math.floor((t0 + c * 0.062) * R), n = Math.floor(0.042 * R); for (let i = 0; i < n && s0 + i < d.length; i++) d[s0 + i] += Math.sin((i / R) * f * Math.PI * 2) * Math.sin((i / n) * Math.PI) ** 2 * g;
  }
  const s = ac!.createBufferSource(); s.buffer = b; s.loop = true; s.connect(gain(0.024, bed("grillos"))); s.start();
}

/** Qué capas suenan en cada acto y a qué volumen. */
function mixOf(act: number, phase: Phase): Partial<Record<Layer, number>> {
  if (phase === "otro") return [{}, { vax: 0.22, aire: 1.1, grillos: 0.7 }, { vax: 0.22, nieve: 1, viento: 0.3 }, { vax: 0.22, nieve: 0.7 }, { vax: 0.22, nieve: 0.7, viento: 1.1 }, { vax: 0.2, nieve: 0.4, aire: 1 }, { aire: 1.1, vax: 0.3 }][act] ?? {};
  const n = phase !== "dia";
  switch (act) {
    case 1: return { vax: 1, lluvia: n ? 1 : 0.8 };
    case 2: return { vax: 0.9, aire: 1, grillos: n ? 1 : 0 };
    case 3: return { vax: 0.9, viento: n ? 1 : 0.75, calefactor: 1 };
    case 4: return { vax: 0.65, nieve: 1, calefactor: 0.35 };
    case 5: return { vax: 0.85, aguacero: 1 };
    default: return { vax: 0.85, aire: 1.2, grillos: n ? 1.1 : 0 };
  }
}

function apply() {
  if (!ac) return;
  const id = `${scene.act}${scene.phase}`; if (id === live) return; const first = !live; live = id;
  const mix = mixOf(scene.act, scene.phase), t = ac.currentTime, map = scene.phase === "mapa" ? 0.55 : 1;
  for (const l of Object.keys(layers) as Layer[]) layers[l].gain.setTargetAtTime((mix[l] ?? 0) * map, t, first ? 1.1 : 1.6);
  nextThunder = t + rnd(6, 14); startMusic(first ? 5 : 3);
}

/** Ambiente del cuarto según el acto y la hora. Se puede pedir antes de que haya sonido: queda apuntado. */
export function ambiente(act: number, phase: Phase): void { scene = { act, phase }; apply(); }

let nextThunder = 0, nextBird = 0, nextTick = 0;
/** Sucesos sueltos: gotas, truenos, pájaros, tictac del calefactor. */
function happen(now: number) {
  const { act, phase } = scene, soft = phase === "mapa" ? 0.5 : 1; if (phase === "otro") return;
  if ((act === 1 || act === 5) && Math.random() < (act === 5 ? 0.7 : 0.4)) hiss(rnd(2200, 4800), 9, 0.03, rnd(0.02, 0.06) * soft, rnd(0, 0.24), undefined, amb);
  if (act === 5 && now > nextThunder) {
    nextThunder = now + rnd(18, 42); const len = rnd(3.5, 6), g = rnd(0.35, 0.6) * soft;
    hiss(130, 0.6, len, g, 0, 48, amb, 0.5); hiss(70, 0.9, len * 1.2, g * 1.1, rnd(0.5, 1.1), 38, amb, 0.9); if (Math.random() < 0.5) hiss(420, 0.5, 0.9, g * 0.14, 0, 120, amb, 0.12);
  }
  if ((act === 6 || (act === 2 && Math.random() < 0.4)) && phase === "dia" && now > nextBird) {
    nextBird = now + rnd(2.2, 8); const f = rnd(2300, 3600), kind = Math.random(), far = rnd(0.006, 0.016), n = Math.floor(rnd(2, 6));
    for (let i = 0; i < n; i++) if (kind < 0.4) tone(f, 0.09, far, "sine", i * 0.13, f * 1.35, amb, 0.02); else if (kind < 0.75) tone(f * 1.3, 0.13, far, "sine", i * 0.2, f * (i % 2 ? 0.95 : 1.1), amb, 0.03); else tone(f * (1 + i * 0.05), 0.05, far, "sine", i * 0.075, f * 1.1, amb, 0.01);
  }
  if ((act === 3 || act === 4) && now > nextTick) { nextTick = now + rnd(4, 13); const n = Math.floor(rnd(1, 4)); for (let i = 0; i < n; i++) tone(rnd(1500, 2100), 0.035, 0.013 * soft, "triangle", i * rnd(0.16, 0.3), 1300, amb, 0.002); }
}

// ------------------------------------------------------------ música
// Suena por frases cortas con silencios largos en medio, y cada frase se improvisa: no hay bucle que canse.

const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** Acordes en notas MIDI (bajo primero) y la escala con la que se improvisa encima. */
const WARM = { scale: [65, 67, 69, 72, 74, 77, 79], songs: [
  [[41, 57, 60, 64], [38, 57, 60, 65], [43, 58, 62, 65], [36, 58, 62, 64]],
  [[46, 57, 62, 65], [45, 55, 60, 64], [43, 58, 62, 65], [41, 57, 60, 67]],
  [[41, 57, 60, 67], [40, 55, 58, 60], [38, 53, 57, 60], [46, 57, 62, 65]],
] };
const TENSE = { scale: [62, 64, 65, 69, 70, 72, 74], songs: [
  [[38, 57, 60, 64], [38, 58, 62, 65], [43, 58, 62, 69], [45, 55, 62, 64]],
  [[38, 53, 57, 64], [36, 53, 57, 63], [46, 53, 57, 64], [45, 55, 58, 61]],
] };
type Compas = [acorde: number[], canto: [pulso: number, nota: number][]];
const TEMA: Compas[] = [[[38, 57, 65], [[0, 69], [1.5, 76], [2, 74]]], [[46, 58, 62], [[0, 65], [2, 69]]], [[43, 58, 65], [[0, 74], [1, 72], [2, 70]]], [[45, 57, 61], [[0, 69]]]];
const TEMA_FIN: Compas[] = [[[38, 57, 66], [[0, 69], [1.5, 76], [2, 74]]], [[43, 59, 62], [[0, 66], [2, 69]]], [[45, 57, 64], [[0, 74], [1, 73], [2, 71]]], [[38, 57, 66], [[0, 74]]]];
const SHIFT = [0, 0, 2, -3, -2, -1, 3]; // cada acto, su tono
let bus: GainNode | null = null, bar = 0, bars = 0, nextBar = Infinity, song: number[][] = WARM.songs[0], last = 3;

function startMusic(wait: number) {
  if (!ac) return; const t = ac.currentTime;
  if (bus) { const old = bus; old.gain.cancelScheduledValues(t); old.gain.setTargetAtTime(0, t, 0.9); setTimeout(() => old.disconnect(), 6000); }
  bus = gain(1, mus); bar = 0; bars = 0; nextBar = t + wait;
}

/** Piano eléctrico: fundamental, un poco de octava y un martillo de campanilla. */
function key(m: number, at: number, len: number, g: number) {
  const f = hz(m); tone(f, len, g, "sine", at, f, bus, 0.012); tone(f * 2, len * 0.5, g * 0.16, "sine", at, f * 2, bus, 0.01); tone(f * 7, 0.09, g * 0.045, "sine", at, f * 7, bus, 0.004); tone(f, len * 0.7, g * 0.4, "sine", at, f, echo, 0.02);
}
function pad(m: number, at: number, len: number, g: number, cut: number) {
  const t = ac!.currentTime + at, n = ac!.createGain(), fl = filter("lowpass", cut, 0.4, n); n.connect(bus!);
  n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(g, t + len * 0.4); n.gain.linearRampToValueAtTime(0, t + len);
  for (const c of [-5, 5]) { const o = ac!.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = c; o.connect(fl); o.start(t); o.stop(t + len + 0.05); }
}

function playBar(at: number): number {
  const { act, phase } = scene, up = SHIFT[act] ?? 0;
  if (phase === "otro") { // el tema de Emil: siempre las mismas notas, como quien tararea solo. Al final resuelve en mayor
    const fin = act === 6, beat = 60 / 62, n = bar % 4, [acorde, canto] = (fin ? TEMA_FIN : TEMA)[n], alto = bar % 8 > 3 ? 12 : 0;
    key(acorde[0], at, beat * 3.2, 0.036); acorde.slice(1).forEach((m, i) => { key(m, at + beat * (1 + i), 1.9, 0.014); pad(m, at, beat * 3.3, 0.0055, 620); });
    for (const [s, m] of canto) key(m + alto, at + s * beat + rnd(0, 0.03), 2.6, alto ? 0.02 : 0.032);
    bar++; return beat * 3 + (bar % 8 === 0 ? rnd(4, 7) : 0);
  }
  if (phase === "mapa") { // pulso grave como un corazón, un bajo quieto y alguna nota que no resuelve
    const beat = 60 / 63, len = beat * 4;
    for (let i = 0; i < 4; i++) { tone(62, 0.34, 0.13, "sine", at + i * beat, 41, bus, 0.012); tone(56, 0.26, 0.07, "sine", at + i * beat + 0.24, 39, bus, 0.012); }
    if (bar % 2 === 0) { const root = [38, 38, 36, 37][(bar / 2) % 4] + up; pad(root, at, len * 2.1, 0.022, 260); pad(root + 19, at, len * 2.1, 0.007, 620); }
    if (Math.random() < 0.55) key(pick([62, 65, 69, 70, 73]) + up, at + Math.floor(rnd(0, 7)) * beat / 2, 2.6, 0.02);
    bar++; return len;
  }
  const night = phase === "noche", book = night ? TENSE : WARM, beat = 60 / (night ? 58 : 70), len = beat * 4;
  if (bar === bars) { bar = 0; bars = 8; song = pick(book.songs); last = Math.floor(rnd(2, 5)); }
  const c = song[bar % 4].map((m) => m + up), close = bar === bars - 1;
  key(c[0], at, len * 0.95, 0.045);
  c.slice(1).forEach((m, i) => { pad(m, at, len * 1.12, night ? 0.0075 : 0.006, night ? 480 : 850); if (!night) key(m, at + beat * (bar % 2 ? 1.5 : 1) + i * 0.035, 1.8, 0.017); else if (i === bar % 3) key(m, at + beat * 2, 2.4, 0.015); });
  if (bar > 0) for (let s = 0; s < 8; s++) { // melodía: por pasos cortos, con aire
    if (Math.random() > (night ? 0.17 : 0.3) * (s % 2 ? 0.7 : 1.25) || (close && s > 2)) continue;
    last = Math.max(0, Math.min(book.scale.length - 1, last + pick([-2, -1, -1, 1, 1, 2]))); key(book.scale[last] + up, at + s * beat / 2 + rnd(0, 0.018), night ? 2.6 : 1.7, rnd(0.024, 0.036));
  }
  bar++; return bar === bars ? len + rnd(14, 30) : len;
}

function tick() {
  if (!ac) return; const now = ac.currentTime; happen(now);
  if (nextBar < now - 0.5) nextBar = now + 0.1; // la pestaña estuvo dormida
  while (nextBar < now + 1.5) nextBar += playBar(Math.max(0, nextBar - now));
}

// ------------------------------------------------------------ voces

/** Murmullos: dos formantes que cambian de vocal, con la altura y el grano de cada quien. */
/** `tel`: llega por el auricular. */
const VOICES: Record<string, { f: number; size: number; g: number; tel?: boolean }> = { el: { f: 132, size: 1.03, g: 0.8 }, emil: { f: 132, size: 1.03, g: 0.85 }, comprador: { f: 84, size: 0.82, g: 1.5, tel: true }, comisaria: { f: 202, size: 1.1, g: 0.82 }, greta: { f: 272, size: 1.2, g: 1.5, tel: true }, sam: { f: 158, size: 1, g: 0.85 }, ruth: { f: 238, size: 1.16, g: 0.82 }, kessler: { f: 92, size: 0.84, g: 0.92 } };
const VOWELS = [[730, 1190], [520, 1750], [330, 2150], [480, 930], [360, 800]] as const;
let spoke = 0, line = 0;
function murmur(who: string) {
  if (!ac) return; const t = ac.currentTime; if (t - spoke < 0.075) return;
  if (t - spoke > 0.5) line = 0; spoke = t; if (++line % 9 === 8) { spoke = t + 0.07; return; } // respiro entre palabras
  const v: (typeof VOICES)[string] = VOICES[who] ?? { f: 138, size: 0.95, g: 0.85 }, len = rnd(0.075, 0.105), f = v.f * (1.07 - Math.min(line, 40) * 0.003) * rnd(0.93, 1.1), [a, b] = pick(VOWELS);
  const n = ac.createGain(); n.gain.setValueAtTime(0.0001, t); n.gain.linearRampToValueAtTime(v.g, t + 0.016); n.gain.linearRampToValueAtTime(0.0001, t + len); const soft = v.tel ? filter("bandpass", 1500, 1.6, fx) : filter("lowpass", 2400, 0.2, fx); n.connect(soft);
  const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * rnd(0.9, 1.07), t + len);
  o.connect(filter("bandpass", a * v.size, 5, gain(0.42, n))); o.connect(filter("bandpass", b * v.size, 7, gain(0.2, n))); o.connect(filter("lowpass", f * 1.6, 0.4, gain(0.2, n))); o.start(t); o.stop(t + len + 0.02);
  mus.gain.cancelScheduledValues(t); mus.gain.setTargetAtTime(0.6, t, 0.12); mus.gain.setTargetAtTime(1, t + 0.6, 0.7); // la música se aparta
}

let foot = 0, pins = 0;
export const snd = {
  /** Talón y punta, un pie más grave que el otro. */
  paso: () => { const k = foot++ % 2 ? 1 : 0.88; tone(105 * k, 0.07, 0.13, "sine", 0, 58, null, 0.004); hiss(rnd(300, 380) * k, 1.2, 0.05, 0.17); hiss(rnd(900, 1200) * k, 1.6, 0.035, 0.05, 0.055); },
  /** Tecla mecánica: golpe al fondo y muelle al volver. */
  tecla: () => { const k = rnd(0.85, 1.18); hiss(2500 * k, 2.2, 0.022, 0.2); tone(210 * k, 0.03, 0.07, "triangle", 0, 150 * k, null, 0.002); hiss(4100 * k, 3, 0.014, 0.08, rnd(0.045, 0.065)); },
  papel: () => { hiss(3200, 0.7, 0.2, 0.13, 0, 5200, null, 0.05); hiss(5400, 0.8, 0.14, 0.11, 0.13, 3600, null, 0.03); hiss(1500, 1, 0.05, 0.06, 0.25); },
  /** Cajón de madera que sale, con la ficha que se pone de pie. */
  cajon: () => { hiss(540, 1.1, 0.12, 0.1, 0, 390, null, 0.03); tone(132, 0.06, 0.06, "sine", 0.1, 86, null, 0.003); hiss(3500, 1.4, 0.03, 0.05, 0.13); },
  ficha: () => { hiss(3000, 1.2, 0.035, 0.085); hiss(1700, 2, 0.02, 0.055, 0.035); },
  pulso: () => hiss(2100, 5, 0.012, 0.05),
  voz: murmur,
  silla: () => { tone(380, 0.17, 0.028, "sawtooth", 0, 270, null, 0.03); tone(610, 0.1, 0.012, "sawtooth", 0.05, 500, null, 0.02); hiss(600, 1, 0.2, 0.1, 0.02); tone(90, 0.08, 0.1, "sine", 0.18, 60); },
  mal: () => { for (const [f, at] of [[220, 0], [174.6, 0.17]] as const) { tone(f, 0.3, 0.12, "triangle", at, f * 0.96); tone(f * 0.5, 0.34, 0.09, "sine", at, f * 0.47); tone(f * 1.06, 0.2, 0.028, "square", at, f * 1.01); } },
  bien: () => { [72, 76, 79, 84].forEach((m, i) => { const f = hz(m); tone(f, 0.75, 0.085, "sine", i * 0.085); tone(f * 2, 0.4, 0.025, "sine", i * 0.085); tone(f, 0.5, 0.03, "triangle", i * 0.085); tone(f, 0.6, 0.03, "sine", i * 0.085, f, ac ? echo : null); }); tone(hz(48), 0.9, 0.08, "triangle", 0.255); },
  /** Nueve agujas y, cada tanto, el carro que vuelve. */
  matriz: () => { for (let i = 0; i < 9; i++) if (Math.random() > 0.2) hiss(1900 + (i % 3) * 450, 5, 0.016, 0.26, i * 0.012); tone(142, 0.1, 0.03, "sawtooth", 0, 150, null, 0.01); if (++pins % 16 === 0) { hiss(900, 2, 0.16, 0.12, 0, 1700); tone(120, 0.05, 0.12, "sine", 0.15, 70); } },
  chincheta: () => { tone(820, 0.035, 0.12, "triangle", 0, 300, null, 0.002); hiss(1500, 2, 0.04, 0.2); tone(150, 0.07, 0.12, "sine", 0.006, 80); },
  /** Campana de dos cascos golpeada veinte veces por segundo; la cola se queda sonando. */
  timbre: () => { for (let i = 0; i < 18; i++) { const f = i % 2 ? 1318 : 1046, l = i > 15 ? 0.5 : 0.1; tone(f, l, 0.05, "sine", i * 0.05, f, null, 0.002); tone(f * 2.76, l * 0.6, 0.02, "sine", i * 0.05, f * 2.76, null, 0.002); hiss(3400, 4, 0.012, 0.04, i * 0.05); } },
  alarma: () => { for (let i = 0; i < 3; i++) for (const [k, at] of [[1, 0], [0.75, 0.15]]) { tone(880 * k, 0.15, 0.055, "square", i * 0.32 + at, 872 * k, null, 0.006); tone(440 * k, 0.15, 0.07, "triangle", i * 0.32 + at); } },
  /** Pestillo, bisagra y golpe contra el marco. */
  puerta: () => { hiss(2400, 4, 0.025, 0.18); hiss(1500, 4, 0.03, 0.12, 0.05); tone(290, 0.24, 0.014, "sawtooth", 0.09, 380, null, 0.08); tone(96, 0.26, 0.26, "sine", 0.36, 46, null, 0.004); hiss(260, 0.9, 0.2, 0.34, 0.36, 130); hiss(2100, 3, 0.03, 0.1, 0.39); },
  /** Remate de giro: golpe grave, aire que sube al revés y un acorde menor que se queda en el aire. */
  giro: () => { hiss(300, 0.8, 0.5, 0.14, 0, 1500, null, 0.44); tone(73.4, 1.9, 0.19, "triangle", 0.48, 69, null, 0.01); tone(55, 1.2, 0.17, "sine", 0.48, 34, null, 0.006); for (const m of [50, 56, 62, 65]) tone(hz(m), 2, 0.04, "sawtooth", 0.48, hz(m) * 0.994, ac ? bright() : null, 0.05); },
  /** Manojo que choca: dos o tres golpes de metal fino, cada uno con sus parciales. */
  llaves: (k = 1) => { const n = k > 0.7 ? 3 : 2; for (let i = 0; i < n; i++) { const f = rnd(2300, 5400), at = i * rnd(0.012, 0.04), g = k * rnd(0.014, 0.03); tone(f, rnd(0.07, 0.2), g, "sine", at, f * 0.997, null, 0.0015); tone(f * 1.51, rnd(0.04, 0.1), g * 0.55, "sine", at, f * 1.5, null, 0.0015); hiss(rnd(5200, 8200), 2, 0.02, k * 0.06, at); } },
  /** Chispazo en la línea: lo que oye quien está al otro lado. */
  chasquido: () => { hiss(rnd(900, 2600), 1.1, rnd(0.02, 0.05), 0.11); hiss(rnd(3000, 5200), 0.8, 0.016, 0.07, 0.01); },
  /** Dos notas cortas: esa no se la llevó entera. */
  salvo: () => { for (const [m, at] of [[76, 0], [81, 0.085]] as const) { tone(hz(m), 0.34, 0.06, "sine", at, hz(m), null, 0.006); tone(hz(m) * 2, 0.16, 0.014, "sine", at); } },
  /** Cohete lejano, oído detrás del cristal: golpe sordo y chisporroteo. */
  cohete: () => { const g = rnd(0.5, 1); hiss(180, 0.7, 1.1, 0.3 * g, 0, 60, null, 0.012); tone(66, 0.55, 0.15 * g, "sine", 0, 33, null, 0.006); for (let i = 0; i < 12; i++) hiss(rnd(1700, 3600), 3, 0.03, rnd(0.008, 0.035) * g, 0.25 + rnd(0, 0.8)); },
  /** Señal de comunicando, tal como suena en el auricular. */
  ocupado: () => { tone(425, 0.48, 0.05, "sine", 0, 425, null, 0.012); tone(850, 0.48, 0.008, "sine", 0, 850, null, 0.012); },
  /** Sello de madera contra papel y mesa. */
  sello: () => { tone(150, 0.13, 0.34, "sine", 0, 52, null, 0.002); tone(310, 0.05, 0.1, "triangle", 0, 140, null, 0.002); hiss(900, 0.9, 0.05, 0.3, 0, 380); hiss(2600, 1.2, 0.02, 0.12); hiss(1900, 2, 0.05, 0.05, 0.1, 2700); },
  lapiz: () => { hiss(2500, 1.5, 0.3, 0.075, 0, 3300, null, 0.06); },
  gato: () => { for (let i = 0; i < 16; i++) { hiss(i < 8 ? 140 : 115, 2, 0.055, 0.32, i * 0.052); tone(i < 8 ? 52 : 46, 0.05, 0.05, "sine", i * 0.052); } },
};
/** Filtro que se cierra solo, para los metales del giro. */
function bright(): AudioNode { const f = filter("lowpass", 1700, 0.5, fx), t = ac!.currentTime; f.frequency.setValueAtTime(1700, t + 0.48); f.frequency.exponentialRampToValueAtTime(260, t + 2.2); return f; }
