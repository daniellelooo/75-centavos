// «El cebo»: con lo que abrió anoche delante, el jugador sella las tres carpetas que el intruso no va a poder dejar
// pasar. No hay respuesta que bloquee la historia: cambia cuánto aguanta en línea y lo que se lleva.
import * as THREE from "three";
import type { Line, Mood } from "../../game/types";
import { cargarFiguras } from "../actors/figure";
import { ambiente } from "../audio/sound";
import { V } from "../game/camera";
import type { Shot } from "../game/contracts";
import { alSaltar, type OtroCtx } from "../otro/escenas";
import { el, pressAdvance, say } from "../ui/ui";
import { BYTE, buena, CARPETAS, cierre, INTRO, minutos, PIDE, TINTA } from "./datos";
import { mesaCebo, type MesaCebo } from "./mesa";

/** Devuelve los títulos sellados, en orden. Vacío si se saltó. Empieza y termina con la cortina echada. */
export async function elCebo(act: number, c: OtroCtx): Promise<string[]> {
  await c.curtain(true, "", 0.6); await cargarFiguras(["sam", "ruth"]);
  const M: MesaCebo = mesaCebo(act, c.env ?? null), anims = new Set<(dt: number) => void>(), { sam, ruth } = M, elegidas: number[] = [];
  let fuera = false, eligiendo = false, bajo = -1, tecla0 = false, acaba: (i: number) => void = () => {};
  const tween = (secs: number, fn: (k: number) => void) => new Promise<void>((ok) => { let k = 0; const f = (dt: number) => { k = fuera ? 1 : Math.min(1, k + (dt * c.prisa()) / secs); fn(k); if (k >= 1) { anims.delete(f); ok(); } }; anims.add(f); });
  const espera = (s: number) => tween(s, () => {}), plano = (s: () => Shot, secs: number) => void c.cut(s, c.calm ? 0 : secs);

  // ---------------------------------------------------------------- mando: el ratón lleva el sello; las flechas saltan de carpeta en carpeta
  const tablero = new THREE.Plane(V(0, 1, 0), -0.525), P = V(0, 0, 0);
  const pon = (i: number | null) => { if (M.foco === i) return; M.foco = i; if (i !== null && i !== BYTE && !M.selladas.has(i)) c.snd.pulso(); document.body.style.cursor = i !== null && !M.selladas.has(i) ? "pointer" : ""; };
  const apunta = (e: PointerEvent) => { const r = c.rayo(e.clientX, e.clientY); return r.intersectPlane(tablero, P) ? M.que(P) : null; };
  const mueve = (e: PointerEvent) => { if (!eligiendo) return; const i = apunta(e); tecla0 = false; M.mano = (M.mano ?? V(0, 0, 0)).copy(P).clamp(V(-1.35, 0, -0.7), V(1.25, 0, 0.7)); pon(i); };
  const pulsa = (i: number | null) => { if (!eligiendo || i === null) return; if (i === BYTE) { c.snd.gato(); M.byte.saluda(); } else if (!M.selladas.has(i)) acaba(i); };
  const baja = (e: PointerEvent) => { if ((e.target as HTMLElement).closest?.("button") || !eligiendo) return; mueve(e); pulsa(M.foco); };
  const lleva = (i: number) => { bajo = i; tecla0 = true; M.mano = M.centro(i); pon(i); };
  const tecla = (e: KeyboardEvent) => {
    if (!eligiendo) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); if (bajo < 0 || !tecla0) { lleva(M.foco ?? 4); return; } const x = Math.max(0, Math.min(2, (bajo % 3) + d[0])), y = Math.max(0, Math.min(2, Math.floor(bajo / 3) + d[1])); lleva(y * 3 + x); }
    else if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); if (M.foco !== null) pulsa(M.foco); }
  };
  const oye: [string, EventListener][] = [["pointermove", mueve as EventListener], ["pointerdown", baja as EventListener], ["keydown", tecla as EventListener]]; for (const [n, f] of oye) addEventListener(n, f);

  // ---------------------------------------------------------------- hablar
  const habla = async (l: Line) => {
    if (fuera) return; const f = l.who === "sam" ? sam : l.who === "ruth" ? ruth : null, o = f === sam ? ruth : sam;
    if (f) { f.mood = (l.mood ?? "normal") as Mood; f.lookAt = o.position.clone().setY(1.15).add(V(0, 0, 0.5)); o.lookAt = f.position.clone().setY(1.15).add(V(0, 0, 0.35)); }
    await say(l, c.auto, (on) => { if (f) f.speaking = on; }); if (f) f.speaking = false; c.calma();
  };
  const atentos = () => { sam.lookAt = V(-0.1, 0.5, 0.1); ruth.lookAt = V(0.1, 0.5, 0.1); sam.mood = ruth.mood = "normal"; };
  const guia = el("llaves-guia"); guia.hidden = true;
  const di = () => { const n = TINTA - elegidas.length; guia.innerHTML = ["", "Queda uno.", "Quedan dos.", "Sella los tres títulos que va a morder."][n]; guia.hidden = false; };

  // ---------------------------------------------------------------- función
  const nota = el("saltar", "<kbd>Esc</kbd>Saltar", "button"); nota.hidden = true; const sale = setTimeout(() => (nota.hidden = c.auto), 3500); let prisas = 0;
  const salta = () => { if (fuera) return; fuera = true; nota.hidden = guia.hidden = true; acaba(-1); prisas = window.setInterval(pressAdvance, 30); }; alSaltar(salta); nota.onclick = salta;
  c.view(M.scene, (dt, t) => { for (const f of [...anims]) f(dt); M.update(dt, t); }); atentos(); await c.cut(M.planos.todo, 0); await c.wait(400); ambiente(act, "noche"); await c.curtain(false, "", 0.9); await espera(0.7);
  for (const [i, l] of INTRO.entries()) {
    if (i === 0) { plano(M.planos.papel, 1.5); await espera(0.9); } else if (i === 1) { plano(M.planos.mesa, 1.3); await espera(0.8); } else { plano(M.planos.caras, 1); await espera(0.6); }
    await habla(l);
  }
  while (elegidas.length < TINTA && !fuera) {
    atentos(); plano(M.planos.mesa, elegidas.length ? 0.9 : 1.2); await espera(elegidas.length ? 0.6 : 1); if (fuera) break;
    let i: number;
    if (c.auto) { i = CARPETAS.findIndex((q, n) => buena(q) && !M.selladas.has(n)); M.mano = M.centro(i); pon(i); await espera(0.5); }
    else { c.calma(); di(); eligiendo = true; i = await new Promise<number>((ok) => (acaba = ok)); eligiendo = false; guia.hidden = true; document.body.style.cursor = ""; }
    if (i < 0) break;
    elegidas.push(i); await M.sella(i, () => { c.snd.sello(); c.shake(1.1); if (elegidas.length === 1) M.byte.saluda(); }); M.foco = null; M.mano = null; await espera(0.3);
    plano(M.planos.caras, 0); for (const l of CARPETAS[i].dicen) await habla(l);
  }
  const titulos = elegidas.map((i) => CARPETAS[i].titulo);
  if (!fuera) {
    // la cuenta, a lápiz rojo y debajo del listado
    atentos(); plano(M.planos.papel, 0); await espera(0.5); const ms = elegidas.map((i) => CARPETAS[i].min), n = minutos(titulos), txt = `hoy: ${ms.join(" + ")}\n= ${n} minutos\nhacen falta ${PIDE}`; let suena = 0;
    await tween(2.1, (k) => { const q = Math.round(k * txt.length); M.apunta(txt.slice(0, q)); if (q > suena && c.prisa() < 3) { suena = q + 7; c.snd.lapiz(); } }); M.apunta(txt); await espera(0.9);
    plano(M.planos.caras, 0); for (const l of cierre(titulos)) await habla(l); await espera(0.2);
  }
  eligiendo = false; document.body.style.cursor = ""; await c.curtain(true, "", fuera ? 0.35 : 0.7); clearInterval(prisas); clearTimeout(sale); for (const [n, f] of oye) removeEventListener(n, f); guia.remove(); nota.remove(); alSaltar(null); c.view(null); M.dispose();
  return fuera ? [] : titulos;
}
