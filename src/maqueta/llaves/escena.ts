// «Las llaves»: el intruso pide algo que sí importa, y mientras se lo manda la línea, el jugador le ensucia justo
// eso agitando un manojo de llaves sobre el conector. Pase lo que pase la historia sigue; cambia lo que se dice.
import * as THREE from "three";
import type { Line, Mood } from "../../game/types";
import { cargarFiguras } from "../actors/figure";
import { ambiente } from "../audio/sound";
import type { Shot } from "../game/contracts";
import { alSaltar, type OtroCtx } from "../otro/escenas";
import { el, pressAdvance, say } from "../ui/ui";
import { Cinta, type Suceso } from "./cinta";
import { registros, RONDAS, type Resultado } from "./datos";
import { mesa, type Mesa } from "./mesa";

const AYUDA = "Sacude el ratón o mantén <kbd>Espacio</kbd>";
const entre = (a: number, b: number) => a + Math.random() * (b - a), clamp = THREE.MathUtils.clamp;
/** Después de qué línea de la charla aparecen las llaves en la mano de Sam. */
const TOMA: Record<number, number> = { 2: 2, 3: 3, 5: 3 };
/** Con qué cara escuchan esa noche Sam y Ruth cuando no pasa nada más. */
const GESTO: Record<number, [Mood, Mood]> = { 2: ["normal", "normal"], 3: ["serio", "normal"], 5: ["serio", "serio"] };

/** Juega la noche de las llaves de ese acto. Empieza y termina con la cortina echada. */
export async function lasLlaves(act: number, c: OtroCtx): Promise<Resultado> {
  const R = RONDAS[act]; await c.curtain(true, "", 0.6); await cargarFiguras(["sam", "ruth"]);
  const M: Mesa = mesa(act, c.env ?? null, R.nota), L = new Cinta(registros(R)), anims = new Set<(dt: number) => void>(), { sam, ruth } = M; M.scene.userData.cinta = L;
  let fuera = false, jugando = false, libre = false, pausa = false, energia = 0, pulsada = false, mano = 0, ruido = 0, agitado = 0, marca: number | null = null, lento = 1, suena = 0, humor = 0, demo = 0;
  const tween = (secs: number, fn: (k: number) => void) => new Promise<void>((ok) => { let k = 0; const f = (dt: number) => { k = fuera ? 1 : Math.min(1, k + (dt * (jugando || libre ? 1 : c.prisa())) / secs); fn(k); if (k >= 1) { anims.delete(f); ok(); } }; anims.add(f); });
  const espera = (s: number) => tween(s, () => {});

  // ---------------------------------------------------------------- lo que teclea él
  // su pantalla: arriba lo que le va llegando, tal como le llega, y abajo lo que escribe
  const cabeza = act === 2 ? "TTY14   quasar" : "TTY14   hunter", llega: string[] = []; let frase = "> ", viejas = 0, turno = Promise.resolve();
  const pinta = (cursor = true) => M.monitor([cabeza, ...Array.from({ length: 5 }, (_, i) => llega.slice(-5)[i] ?? ""), frase], cursor);
  const teclea = (texto: string): Promise<void> => (turno = turno.then(async () => { const n = ++viejas; frase = "> "; for (const ch of texto) { if (fuera) return; await espera(ch === "<" ? entre(0.16, 0.3) : entre(0.06, 0.17)); frase = ch === "<" ? frase.slice(0, -1) : frase + ch; c.snd.tecla(); pinta(); } void espera(2.4).then(() => { if (n === viejas) { frase = "> "; pinta(); } }); await espera(0.3); }));

  // ---------------------------------------------------------------- mando: el ratón sacudido, el botón o la barra
  let lx = 0, ly = 0;
  const mueve = (e: PointerEvent) => { if (lx || ly) energia = Math.min(1.5, energia + ((Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly) * 0.7) / innerWidth) * 6.5); lx = e.clientX; ly = e.clientY; mano = clamp((lx / innerWidth) * 2 - 0.8, -1, 1); };
  const baja = (e: PointerEvent) => { if ((e.target as HTMLElement).closest?.("button")) return; if (libre || jugando) pulsada = true; pausa = false; }, sube = () => (pulsada = false);
  const tecla = (e: KeyboardEvent) => { if (e.key !== " " || !(libre || jugando)) return; e.preventDefault(); pulsada = e.type === "keydown"; if (pulsada) pausa = false; }, seva = () => { pulsada = false; pausa = jugando; };
  const oye: [string, EventListener][] = [["pointermove", mueve as EventListener], ["pointerdown", baja as EventListener], ["pointerup", sube], ["keydown", tecla as EventListener], ["keyup", tecla as EventListener], ["blur", seva], ["focus", () => (pausa = false)]]; for (const [n, f] of oye) addEventListener(n, f);

  // ---------------------------------------------------------------- ayudas
  const guia = el("llaves-guia"); guia.hidden = true; const di = (html: string | null) => { guia.hidden = !html; if (html && guia.innerHTML !== html) { guia.innerHTML = html; guia.style.animation = "none"; void guia.offsetWidth; guia.style.animation = ""; } };
  const animo = (s: typeof sam.mood, r: typeof ruth.mood, t: number, secs = 1.3) => { sam.mood = s; ruth.mood = r; humor = t + secs; };
  const leido = () => { const i = L.letras.findIndex((l) => !l.paso), ult = L.letras[(i < 0 ? L.letras.length : i) - 1]; llega.length = 0; for (const l of L.letras) { if (!l.paso) break; llega[l.reg] = (llega[l.reg] ?? "") + (l.sucia ? l.raro : l.c); } if (ult) pinta(); };
  let quejas = 0, gustos = 0, acaba!: () => void; const acabado = new Promise<void>((ok) => (acaba = ok));
  const pasa = (e: Suceso, t: number) => {
    if (e.tipo === "letra") { if (e.sucia) c.snd.chasquido(); else c.snd.pulso(); leido(); }
    else if (e.tipo === "salvo") { c.snd.salvo(); animo("alegre", "alegre", t); }
    else if (e.tipo === "fuga") { c.snd.mal(); animo("preocupado", "sorpresa", t, 1.8); void teclea(R.gusto[gustos++ % R.gusto.length]); }
    else if (e.tipo === "manchado") { c.snd.chincheta(); animo("sorpresa", "serio", t, 1.6); void teclea(R.quejas[Math.min(quejas++, 1)]); }
    else if (e.tipo === "fin" || e.tipo === "corte") acaba();
  };
  const up = (dt: number, t: number) => {
    for (const f of [...anims]) f(dt); energia *= Math.exp(-dt * 6.2); demo = Math.max(0, demo - dt);
    const quiere = demo > 0 ? 0.9 : c.auto ? (jugando && L.toca(0.06) ? 1 : 0) : libre || jugando ? Math.max(pulsada ? 1 : 0, clamp((energia - 0.12) * 1.5, 0, 1)) : 0;
    ruido += (quiere - ruido) * (1 - Math.exp(-dt * (quiere > ruido ? 24 : 12))); if (ruido > 0.35) agitado += dt; if (ruido > 0.3 && t > suena) { suena = t + entre(0.05, 0.095); c.snd.llaves(ruido); }
    M.llaves(dt, t, ruido, mano);
    if (jugando && !pausa) { for (const e of L.avanza(R.vel * lento * (c.auto ? 2.3 : 1) * dt, ruido)) pasa(e, t); if (act === 2 && !c.auto) ayuda(); }
    if (humor && t > humor) { [sam.mood, ruth.mood] = GESTO[act]; humor = 0; }
    M.cinta(L, marca); M.aguja += (L.asoma / 3 - M.aguja) * Math.min(1, dt * 5); M.update(dt, t);
  };
  // la primera noche, los dos primeros registros van más despacio y se explican
  const ayuda = () => { const i = L.actual, x = L.tramos[i].x0 - L.s; if (i === 0) { lento = 0.8; di("Esta cuenta no sale en la nota. Déjala pasar limpia."); } else if (i === 1) { marca = 1; lento = x > 0.45 ? 0.8 : 0.55; di("Esta sí: agita mientras pasa por el marco."); } else if (marca !== null) { marca = null; lento = 1; di(null); } };

  const habla = async (l: Line) => { if (fuera) return; const f = l.who === "sam" ? sam : l.who === "ruth" ? ruth : null, o = f === sam ? ruth : sam; if (f) { f.mood = l.mood ?? "normal"; f.lookAt = o.position.clone().setY(1.15).add(new THREE.Vector3(0, 0, 0.5)); o.lookAt = f.position.clone().setY(1.15).add(new THREE.Vector3(0, 0, 0.5)); } await say(l, c.auto, (on) => { if (f) f.speaking = on; }); if (f) { f.speaking = false; if (f.mood !== "risa") [sam.mood, ruth.mood] = GESTO[act]; } c.calma(); };
  const atentos = () => { sam.lookAt = ruth.lookAt = new THREE.Vector3(-0.15, 0.5, 0); [sam.mood, ruth.mood] = GESTO[act]; };
  const plano = (s: () => Shot, secs: number) => void c.cut(s, c.calm ? 0 : secs);

  // ---------------------------------------------------------------- función
  c.view(M.scene, up); [sam.mood, ruth.mood] = GESTO[act]; pinta(); M.conLlaves = false; M.cinta(L); await c.cut(M.planos.todo, 0); await c.wait(450); ambiente(act, "mapa");
  const nota = el("saltar", "<kbd>Esc</kbd>Saltar", "button"); nota.hidden = true; const sale = setTimeout(() => (nota.hidden = c.auto), 3500); let prisas = 0;
  const salta = () => { if (fuera) return; fuera = true; nota.hidden = true; acaba(); prisas = window.setInterval(pressAdvance, 30); }; alSaltar(salta); nota.onclick = salta;
  await c.curtain(false, "", 0.9); void teclea(R.pide); await espera(1.3);
  for (const [i, l] of R.intro.entries()) {
    if (i === 1) plano(M.planos.caras, 1.1);
    await habla(l);
    if (i === TOMA[act] && !fuera) { M.conLlaves = true; atentos(); plano(M.planos.llaves, 0.8); demo = 0.75; await espera(1.5); }
  }
  plano(M.planos.todo, 1.2); atentos(); await espera(0.9);
  if (!c.auto && !fuera) { // un momento para cogerles el aire
    libre = true; agitado = 0; document.body.style.cursor = "none"; di(act === 2 ? `Pruébalas: ${AYUDA.toLowerCase()}.` : "Ensucia solo lo que cumpla la nota."); let t = 0; await new Promise<void>((ok) => { const f = (dt: number) => { t += dt; if (fuera || agitado > 0.55 || t > (act === 2 ? 12 : 2.6)) { anims.delete(f); ok(); } }; anims.add(f); }); if (act === 2 && agitado > 0.5) { di("Así suena una mala línea."); await espera(1.5); } di(null); libre = false; pulsada = false;
  }
  if (!fuera) { c.calma(); jugando = true; await acabado; jugando = false; document.body.style.cursor = ""; pulsada = false; di(null); c.calma(); }
  const r: Resultado = { fugas: L.fugas.map((i) => L.regs[i].texto), salvos: L.salvos, sospecha: L.sospecha, corte: L.corte, ...(fuera ? { saltada: true } : {}) };
  if (!fuera) {
    if (L.corte) { await teclea(R.quejas[2]); if (act !== 5) { viejas++; frase = "LINEA CORTADA"; pinta(false); c.snd.ficha(); } }
    await espera(0.8); plano(M.planos.caras, 1); await espera(0.7); for (const l of R.fin(r)) await habla(l); await espera(0.3);
  }
  document.body.style.cursor = ""; await c.curtain(true, "", fuera ? 0.35 : 0.8); clearInterval(prisas); clearTimeout(sale); for (const [n, f] of oye) removeEventListener(n, f); guia.remove(); nota.remove(); alSaltar(null); c.view(null); M.dispose();
  return r;
}
