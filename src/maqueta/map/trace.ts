// El rastreo de la llamada al final de cada acto: la línea avanza central a central mientras quede tiempo.
import * as THREE from "three";
import { PENALTY_MS, TRACES, traceSeconds, type TraceQuestion } from "../../game/trace";
import type { snd } from "../audio/sound";
import type { Line, Shot } from "../game/contracts";
import { FINALES } from "../game/finales";
import { el, esc } from "../ui/ui";
import { askSheet } from "./sheet";
import { buildTable, type Table } from "./table";
import "./map.css";

export interface TraceResult { hops: number; total: number; left: number; errors: number; cut: boolean }
/** Lo que el director le presta al mapa. */
export interface MapCtx {
  /** Pone en pantalla otra escena (null: vuelve el sótano). */
  view(scene: THREE.Scene | null, update?: (dt: number, t: number) => void): void;
  cut(shot: Shot | (() => Shot), secs: number): Promise<void>;
  screen(v: THREE.Vector3): [number, number];
  shake(k: number): void;
  talk(lines: Line[]): Promise<void>;
  curtain(on: boolean, text?: string, secs?: number): Promise<void>;
  wait(ms: number): Promise<void>;
  snd: typeof snd;
  calm: boolean;
  auto: boolean;
  /** Reflejos para los metales de la mesa (el mismo entorno del sótano). */
  env?: THREE.Texture;
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const AMBAR = "#ffb347", ROJO = "#ff3a22", VERDE = "#62f08a", GRIS = "#b4c2da";

/** Juega el rastreo del acto. Se entra y se sale con la cortina echada. */
export async function runTrace(act: number, penaltyMs: number, c: MapCtx): Promise<TraceResult> {
  const tr = TRACES[act], fin = FINALES[act], total = tr.questions.length, T: Table = buildTable(act, c.env ?? null), N = T.nodes;
  const all = traceSeconds(tr) * 1000; let left = Math.max(30000, all - penaltyMs), errors = 0, hops = 0, cut = false, time = 0;
  const anims = new Set<(dt: number) => void>();
  const tween = (secs: number, fn: (k: number) => void) => new Promise<void>((r) => { if (c.calm) { fn(1); r(); return; } let k = 0; const f = (dt: number) => { k = Math.min(1, k + dt / secs); fn(k); if (k >= 1) { anims.delete(f); r(); } }; anims.add(f); });
  c.view(T.scene, (dt, t) => { time = t; for (const f of [...anims]) f(dt); T.update(dt, t); });
  const fast = c.auto ? 0.55 : 1;

  // ---------------------------------------------------------------- planos
  const wide = (k = 1): (() => Shot) => { const t0 = time; return () => { const a = c.calm ? 0 : Math.sin((time - t0) * 0.14) * 0.09, far = Math.max(1, 1.7 / (innerWidth / innerHeight)); return { pos: V(Math.sin(a) * 15, 12.6 * k * far, 10.6 * k * far), look: V(0, 0.1, 0.25), fov: 30, focus: V(0, 0.3, 0.4), aperture: 0.28 }; }; };
  /** La central a la izquierda; a la derecha queda sitio para la hoja. */
  const close = (i: number, d = 4.1): (() => Shot) => {
    const n = N[i], side = innerWidth > 1000, t0 = time;
    return () => { const a = innerWidth / innerHeight, off = side ? 0.2 * 0.353 * d * a : 0, y = n.pos.y + (n.sat ? 0 : 0.36) - (side ? 0 : 0.35), push = c.calm ? 0 : Math.min(0.5, (time - t0) * 0.02); return { pos: V(n.pos.x + off - 0.55, y + (n.sat ? 0.5 : 1.75), n.pos.z + d - push), look: V(n.pos.x + off, y, n.pos.z), fov: 20, focus: V(n.pos.x, y, n.pos.z + 0.1), aperture: 0.9 }; };
  };
  /** Persigue la cabeza de la llamada. */
  const chase = (): (() => Shot) => { const p = T.head.clone(); return () => { p.lerp(T.head, 0.09); return { pos: V(p.x - 1.5, p.y + 2.7, p.z + 5.6), look: V(p.x + 0.35, p.y - 0.05, p.z), fov: 23, focus: p, aperture: 0.75 }; }; };

  // ---------------------------------------------------------------- papeles
  const clock = el("tr-reloj"); clock.hidden = true; const tape: { box?: HTMLElement } = {};
  const paint = () => {
    const s = Math.ceil(left / 1000); clock.className = `tr-reloj ${cut ? "cortada" : s <= 10 ? "poco" : ""}`; clock.style.setProperty("--p", String(Math.min(1, left / all)));
    clock.querySelector("b")!.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; clock.querySelector("span")!.textContent = cut ? "Línea cortada" : "Línea abierta"; clock.querySelector("em")!.textContent = `Salto ${Math.min(total, hops + 1)} de ${total}`;
  };
  clock.innerHTML = `<div><span></span><b></b><em style="font-style:normal"></em></div><i></i>`; clock.setAttribute("role", "timer"); paint();
  const log = (s: string, cls = "") => { tape.box?.remove(); tape.box = el(`tr-cinta ${cls}`, esc(s)); };

  // ---------------------------------------------------------------- saltos
  const light = (i: number, gris = cut) => {
    const n = N[i], origin = n.kind === 3; n.st.set(gris ? "gris" : origin ? "roja" : "ambar");
    log(gris ? `REGISTRO  ${n.log}` : n.log, gris ? "gris" : origin ? "roja" : "");
  };
  const run = async (i: number) => { // la llamada va de la central i-1 a la i
    const w = T.wires[i - 1]; w.color(cut ? GRIS : AMBAR, cut ? 0.6 : 1); T.head.copy(w.curve.getPointAt(0)); T.headOn = !cut;
    const len = w.curve.getLength(), secs = (cut ? 0.6 : Math.min(2.2, 0.9 + len * 0.2)) * fast;
    if (!cut) void c.cut(chase(), 0.7 * fast);
    if (!cut) await c.wait(320); let click = 0;
    await tween(secs, (k) => { const e = k * k * (3 - 2 * k); w.set(e); w.curve.getPointAt(e, T.head); if (!cut && e * len > click) { click += 0.5; c.snd.tecla(); } });
    T.headOn = false;
  };
  const ask = async (q: TraceQuestion, n: number): Promise<boolean> => {
    let on = true, sec = Math.ceil(left / 1000), stop!: () => void; const over = new Promise<"tiempo">((r) => (stop = () => r("tiempo")));
    const tick = (dt: number) => {
      if (!on) return; left = Math.max(0, left - dt * 1000); const s = Math.ceil(left / 1000); T.tension = Math.max(0, Math.min(1, 1 - left / 30000)); 
      if (s !== sec) { sec = s; if (s <= 10 && s > 0) { c.snd.tecla(); c.shake(0.35 + (10 - s) * 0.05); } } paint(); if (left <= 0) stop();
    }; anims.add(tick);
    const sheet = askSheet({
      small: `Central ${n} de ${total}`, title: q.ask, code: q.code, options: q.options, answer: q.answer, hint: n === 1 ? "Elige lo que imprime el programa. Teclas 1, 2 y 3. Cada error cuesta 10 segundos." : "¿Qué imprime?", good: "Correcto. La central pasa la llamada.", bad: "No. Eso no es lo que imprime. Menos 10 segundos.",
      auto: c.auto ? 420 : 0, snd: c.snd, still: () => !on,
      wrong: () => { errors++; left = Math.max(0, left - PENALTY_MS); paint(); c.shake(1.6); T.flash = 0.35; const m = el("tr-menos", "Menos 10 s"); clock.append(m); setTimeout(() => m.classList.add("fuera"), 900); setTimeout(() => m.remove(), 1400); if (left <= 0) stop(); },
      right: () => { on = false; },
    });
    const r = await Promise.race([sheet.done, over]); on = false; anims.delete(tick); sheet.close(r === "tiempo" ? 60 : 380); return r !== "tiempo";
  };

  // ---------------------------------------------------------------- función
  await c.cut(wide(1.12), 0); await c.wait(350); // los primeros fotogramas compilan materiales: que pase con la cortina echada
  await c.curtain(false, "", 0.8); void c.cut(wide(), 2.6);
  await c.wait(1100); c.snd.alarma(); T.spot(0); light(0); await c.wait(500);
  void c.cut(close(0), 1.9 * fast); await c.wait(1400); tape.box?.remove(); await c.talk(tr.intro);
  clock.hidden = false; await c.wait(250);
  for (let i = 1; i < N.length; i++) {
    const n = N[i], q = tr.questions[i - 1];
    if (!cut && q) {
      T.spot(i, "#cfe0ff", 26); void c.cut(close(i), (i === 1 ? 1.2 : 1.4) * fast); await c.wait(i === 1 ? 850 : 1000);
      if (await ask(q, i)) { hops++; paint(); }
      else {
        cut = true; paint(); T.wires.forEach((w) => w.color(ROJO, 1.4)); T.flash = 1; c.shake(4); c.snd.alarma(); await c.wait(500);
        T.wires.forEach((w) => w.color(GRIS, 0.6)); N.slice(0, i).forEach((x) => x.st.set("gris")); T.tension = 0.55; tape.box?.remove(); await c.talk(tr.cut); void c.cut(wide(1.04), 1.5); await c.wait(900);
      }
    }
    await run(i); light(i); T.spot(i, cut ? "#8e9bb5" : n.kind === 3 ? "#ff6a4a" : "#ffc98a", cut ? 10 : 40);
    if (cut) { await c.wait(260); continue; }
    c.snd.chincheta(); c.shake(0.7);
    if (n.kind === 3) { // el origen
      T.tension = 0; clock.hidden = true; c.snd.giro(); c.shake(3.2); T.flash = 0.8; void c.cut(close(i, 3.4), 1.0 * fast); if (act === 5) { await c.wait(700); T.police(); c.snd.alarma(); await c.wait(900); } await c.wait(1900);
    } else await c.wait(420);
  }
  T.tension = cut ? 0.4 : 0; clock.hidden = true;
  if (fin.closing) await shut(T, c, fast, cut); else { void c.cut(wide(1.04), 2.2 * fast); await c.wait(2700); }
  tape.box?.remove(); await c.curtain(true, "", 0.7); clock.remove(); c.view(null); T.dispose();
  return { hops, total, left: Math.ceil(left / 1000), errors, cut };
}

/** Acto 6: las puertas traseras se cierran una a una, de Alemania a Berkeley. */
async function shut(T: Table, c: MapCtx, fast: number, cut: boolean) {
  const N = T.nodes; T.tension = 0;
  for (let i = N.length - 1; i >= 0; i--) {
    const n = N[i]; T.spot(i, "#d9ffe0", 40);
    void c.cut(() => ({ pos: V(n.pos.x - 0.5, n.pos.y + (n.sat ? 0.5 : 1.5), n.pos.z + 4.3), look: V(n.pos.x, n.pos.y + (n.sat ? 0 : 0.3), n.pos.z), fov: 22, focus: V(n.pos.x, n.pos.y + 0.15, n.pos.z + 0.3), aperture: 0.8 }), (cut ? 0.5 : 0.75) * fast);
    await c.wait(700); if (n.st.door) n.st.door.close = 1; await c.wait(120); c.snd.puerta(); c.shake(1.1); n.st.set("verde"); if (i) T.wires[i - 1].color(VERDE, 1); await c.wait(420);
  }
  c.snd.bien(); void c.cut(() => ({ pos: V(0, 13.1, 11), look: V(0, 0.1, 0.25), fov: 30, focus: V(0, 0.3, 0.4), aperture: 0.28 }), 2.4 * fast); await c.wait(3000);
}
