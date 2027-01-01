// La deducción: convencer a quien abre la línea con lo que dicen las pistas del corcho.
import * as THREE from "three";
import { DEDUCE_PENALTY_MS, DEDUCTIONS } from "../../game/deductions";
import { MISSIONS } from "../../game/missions";
import { tube, type V3 } from "../engine/build";
import type { Shot } from "../game/contracts";
import type { World } from "../set/basement";
import { askSheet } from "./sheet";
import type { MapCtx } from "./trace";
import "./map.css";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const CORK = V(-3.0, 2.12, -4.4), FOV = 24;

/** Devuelve los milisegundos de penalización para el rastreo. */
export async function runDeduction(act: number, w: World, c: MapCtx): Promise<number> {
  const d = DEDUCTIONS[act]; if (!d) return 0;
  // el plano deja `wide` metros de ancho y pone el punto a la izquierda, con la hoja a la derecha
  const frame = (p: THREE.Vector3, wide: number): (() => Shot) => { const t0 = performance.now(); return () => {
    const a = innerWidth / innerHeight, side = innerWidth > 1000, dist = (side ? wide : wide * 0.62) / (2 * Math.tan((FOV * Math.PI) / 360) * a), x = p.x + (side ? wide * 0.2 : 0), y = p.y - (side ? 0 : 0.42 * wide * 0.62 / a), s = c.calm ? 0 : Math.sin((performance.now() - t0) * 0.0004) * 0.03;
    return { pos: V(x + s, y + 0.05, p.z + dist), look: V(x, y, p.z), fov: FOV, focus: V(p.x, p.y, p.z), aperture: 0.35 };
  }; };
  const all = frame(CORK, 4.12), marks: THREE.Mesh[] = [], hilo = new THREE.MeshStandardMaterial({ color: "#c0261f", roughness: 0.65, emissive: "#c0261f", emissiveIntensity: 0.25 });
  /** Rodea la nota con hilo rojo: queda como prueba usada. */
  const loop = async (p: THREE.Vector3) => {
    const pts: V3[] = []; for (let i = 0; i <= 44; i++) { const a = (i / 40) * Math.PI * 2 + 1.9, r = 1 + (i / 44) * 0.05; pts.push([p.x + Math.cos(a) * 0.375 * r, p.y + Math.sin(a) * 0.285 * r, p.z + 0.075 + Math.sin(i) * 0.002]); }
    const m = new THREE.Mesh(tube(pts, 0.0085, 160, 6), hilo), n = m.geometry.index!.count, t0 = performance.now(); m.castShadow = true; m.geometry.setDrawRange(0, 0); w.clue.parent!.add(m); marks.push(m);
    if (!c.calm) for (;;) { const k = Math.min(1, (performance.now() - t0) / 480); m.geometry.setDrawRange(0, Math.floor((n * k) / 6) * 6); if (k >= 1) break; await new Promise(requestAnimationFrame); }
    m.geometry.setDrawRange(0, Infinity);
  };

  for (const m of MISSIONS) if (m.act === act && !w.clueNote(m.clue.title)) await w.pinClue(m.clue);
  // la luz de la pantalla se presta para alumbrar el corcho: una lámpara nueva obligaría a recompilar los materiales
  const luz = w.crtLight, was = { pos: luz.position.clone(), color: luz.color.clone(), distance: luz.distance }; luz.position.set(CORK.x, CORK.y + 0.25, CORK.z + 1.7); luz.color.set("#ffe2b8"); luz.distance = 5;
  w.lightClue(null); await c.cut(all, 1.2);
  let penalty = 0;
  for (const [i, q] of d.questions.entries()) {
    let answered = false; const at = w.clueNote(q.clue);
    const sheet = askSheet({
      small: `${d.asker.charAt(0)}${d.asker.slice(1).toLowerCase()}`.replace(/\b(tymnet|hannover|bremen|bundespost)\b/g, (s) => s[0].toUpperCase() + s.slice(1)).replace(/\bfbi\b/, "FBI") + ` · Pregunta ${i + 1} de ${d.questions.length}`,
      title: q.q, options: q.options, answer: q.answer, hint: "Contesta con lo que dicen tus pistas. Teclas 1, 2 y 3.", good: `Lo dice tu pista «${q.clue}».`,
      bad: `«¿Seguro?» Eso no es lo que dice tu pista «${q.clue}». Al otro lado resoplan: menos 10 segundos de línea.`,
      auto: c.auto ? 450 : 0, snd: c.snd, still: () => answered,
      wrong: () => { penalty += DEDUCE_PENALTY_MS; c.shake(1); w.lightClue(q.clue); if (at) void c.cut(frame(at, 1.75), 0.8); },
      right: () => { answered = true; },
    });
    await sheet.done; w.lightClue(q.clue); c.snd.chincheta(); void c.cut(all, 0.7);
    if (at) await loop(at); await c.wait(750); sheet.close(0); w.lightClue(null); await c.wait(280);
  }
  luz.position.copy(was.pos); luz.color.copy(was.color); luz.distance = was.distance;
  await c.wait(350); for (const m of marks) { m.removeFromParent(); m.geometry.dispose(); } hilo.dispose();
  return penalty;
}
