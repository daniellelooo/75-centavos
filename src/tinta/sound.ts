// El sonido de la novela: el combo toca según el acto, los efectos van con las viñetas y cada sitio tiene su ruido de fondo.
// No hay ni un archivo de audio: todo se hace con WebAudio (ver sound/).
import type { ThemeName } from "./ink";
import { settings } from "./settings";
import { Band, type Song } from "./sound/band";
import { ambience, BOOM, FX, mumble, type Place } from "./sound/effects";
import { Kit, room } from "./sound/kit";

interface Parts { music: GainNode; muffle: BiquadFilterNode; fade: GainNode; fx: GainNode; amb: GainNode; band: Band; hands: Kit }
interface Rig extends Parts { ac: AudioContext }
let rig: Rig | null = null, want: Song | null = null, playing: Song | null = null, act: Song = "uno", soft = false, since = 0, place: Place | null = null, hush: ((at: number) => void) | null = null, here: Place | null = null;
const last = new Map<string, number>();

/** Mesa de mezclas entera. Vale para cualquier contexto: así se puede medir sin altavoces (tools/tinta/sonido.mjs). */
export function wire(ac: BaseAudioContext): Parts {
  const cp = ac.createDynamicsCompressor(), music = ac.createGain(), fade = ac.createGain(), muffle = ac.createBiquadFilter(), fx = ac.createGain(), amb = ac.createGain(), echo = room(ac), dry = room(ac, 0.7);
  cp.threshold.value = -16; cp.ratio.value = 3.2; cp.attack.value = 0.004; cp.release.value = 0.2; cp.connect(ac.destination); muffle.type = "lowpass"; muffle.frequency.value = 18000; fade.connect(muffle); muffle.connect(music); for (const g of [music, fx, amb]) g.connect(cp); echo.connect(fade); dry.connect(fx);
  const r = { music, muffle, fade, fx, amb, band: new Band(new Kit(ac, fade, echo)), hands: new Kit(ac, fx, dry) }; level(r, 0); return r;
}
function level(r: Parts, t: number) { r.music.gain.setTargetAtTime(settings.music * 1.35, t, 0.05); r.fx.gain.setTargetAtTime(settings.fx * 1.1, t, 0.05); r.amb.gain.setTargetAtTime(settings.fx * 0.7, t, 0.05); }
/** Cada poco: cambia de tema si toca y apunta las notas que vienen. */
function tick() {
  const r = rig; if (!r || r.ac.state !== "running") return; const t = r.ac.currentTime, name = want;
  // un cambio tiene que durar medio segundo antes de hacer caso: las páginas piden su tema y luego lo afinan
  if (name !== playing && performance.now() - since > 480) { playing = name; r.fade.gain.cancelScheduledValues(t); r.fade.gain.setTargetAtTime(0, t, 0.16); r.band.start(null, t); if (name) { const at = t + 0.75; r.fade.gain.setValueAtTime(1, at - 0.05); r.band.start(name, at); } }
  r.band.soft = soft; r.band.fill(t + 0.32, t); if (place !== here) { hush?.(t); hush = place ? ambience(r.hands, place, r.amb) : null; here = place; }
}
export const sound = {
  /** Se llama con el primer gesto: antes el navegador no deja sonar nada. */
  start() { if (!rig) { const ac = new AudioContext({ latencyHint: "interactive" }); rig = { ac, ...wire(ac) }; window.setInterval(tick, 80); document.addEventListener("visibilitychange", () => { if (document.hidden) void rig!.ac.suspend(); else void rig!.ac.resume(); }); } if (rig.ac.state === "suspended" && !document.hidden) void rig.ac.resume(); },
  sfx(name: string) {
    const r = rig; if (!r || r.ac.state !== "running" || !settings.fx) return; const t = r.ac.currentTime + 0.008; if (t - (last.get(name) ?? -1) < 0.03) return; last.set(name, t);
    if (name.startsWith("voz:")) { const [, who, n] = name.split(":"); mumble(r.hands, t + 0.05, who, Math.max(1, Math.min(5, Math.round(Number(n || 8) / 3)))); return; } if (name.startsWith("boom:")) { FX[BOOM[name.slice(5)] ?? "golpe"](r.hands, t); return; } FX[name]?.(r.hands, t);
  },
  /** Tema del acto: lo pone el escenario al cambiar de tintas. */
  theme(n: ThemeName) { const s = n as Song; act = s; soft = false; this.ask(s); },
  /** «trabajo» baja el tema del acto a contrabajo y escobillas; null, silencio. */
  music(n: string | null) { soft = n === "trabajo"; this.ask(n === null ? null : n === "trabajo" ? act : (n as Song)); },
  ask(n: Song | null) { if (n !== want) { want = n; since = performance.now(); } },
  place(p: Place | null) { place = p; }, levels() { if (rig) level(rig, rig.ac.currentTime); },
  /** Con el menú abierto la música se oye desde el cuarto de al lado. */
  muffle(on: boolean) { if (rig) rig.muffle.frequency.setTargetAtTime(on ? 480 : 18000, rig.ac.currentTime, 0.12); },
};
