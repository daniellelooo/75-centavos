// «El otro lado»: entre acto y acto, menos de un minuto en la buhardilla de quien está al otro extremo de la línea.
// Cuenta qué hace con lo que Sam le puso delante y por qué lo hace. La cara no se ve hasta la redada.
import * as THREE from "three";
import type { SaveData } from "../../game/state";
import type { Line } from "../../game/types";
import { cargarFiguras, Figure } from "../actors/figure";
import type { Shot } from "../game/contracts";
import { V } from "../game/camera";
import type { MapCtx } from "../map/trace";
import { ambiente } from "../audio/sound";
import { buena, carpeta } from "../cebo/datos";
import { el, pickButton, pressAdvance, say } from "../ui/ui";
import { cuarto, type Cuarto, type Visita } from "./cuarto";
import { fachada, type Fachada, type Noche } from "./fachada";
import type { Cuenta } from "../game/cuenta";
import { recibo } from "./recibo";
import { sobre } from "./sobre";

/** Lo del mapa y, además, a qué velocidad corre la escena (sube mientras el jugador la acelera). */
export interface OtroCtx extends MapCtx { prisa(): number; /** Vuelve al paso normal. */ calma(): void; /** Por dónde mira un píxel de la pantalla. */ rayo(x: number, y: number): THREE.Ray; /** Una imagen de la escena, al tamaño que se pida. */ retrata(w: number, h: number, s: THREE.Scene, shot: Shot): HTMLCanvasElement }
/** Lo que el jugador decidió o hizo antes, y aquí se nota. */
export type Decisiones = NonNullable<SaveData["decisiones"]>;

const NOCHES: Record<Visita, Noche> = { 1: "verano", 2: "nevada", 3: "nochevieja", 4: "ventisca", 5: "alba" };
const CALLE = { pos: V(1.5, 7.6, 40), look: V(0, 5.6, 0), fov: 24, aperture: 0.5 }, VENTANUCO = { pos: V(-2.9, 10.95, 8.2), look: V(-3.28, 10.34, 0.2), fov: 20, aperture: 0.7 };
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const mezcla = (a: Shot, b: Shot, k: number): Shot => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: a.fov + (b.fov - a.fov) * k, focus: (a.focus ?? a.look).clone().lerp(b.focus ?? b.look, k), aperture: (a.aperture ?? 1) + ((b.aperture ?? 1) - (a.aperture ?? 1)) * k });
/** El mismo plano un poco más cerca: así respira sin que se note que se mueve. */
const cerca = (s: Shot, k = 0.07): Shot => ({ ...s, pos: s.pos.clone().lerp(s.look, k) });

let saltar: (() => void) | null = null;
/** ¿Hay una escena que se pueda saltar? Escape la corta. */
export const enEscena = () => saltar !== null;
export const saltaEscena = () => saltar?.();
export const alSaltar = (fn: (() => void) | null) => void (saltar = fn);
/** Esc, o el botón que sale a los pocos segundos: la escena se acaba ya y lo que falte por decir se pasa solo. */
function salida(auto: boolean) {
  const nota = el("saltar", "<kbd>Esc</kbd>Saltar", "button"), sale = setTimeout(() => (nota.hidden = auto), 3500); nota.hidden = true; let fuera = false, prisas = 0;
  saltar = nota.onclick = () => { if (fuera) return; fuera = true; clearTimeout(sale); nota.hidden = true; prisas = window.setInterval(pressAdvance, 30); };
  return { get fuera() { return fuera; }, cierra() { clearInterval(prisas); clearTimeout(sale); nota.remove(); saltar = null; } };
}

let dobles: [Figure, Figure] | null = null, jefa: Figure | null = null;

/** El rodaje de una escena: decorados, tomas, tiempos y voces, todo obediente a la prisa y al salto. */
async function rueda(c: OtroCtx, visita: Visita, titulo: string, guion: (r: Rodaje) => Promise<void>, impreso: string[] = []): Promise<void> {
  await c.curtain(true, titulo, 0.7);
  await cargarFiguras(visita === 5 ? ["vogel", "comisaria"] : ["vogel"]); dobles ??= [new Figure("vogel"), new Figure("vogel")];
  const env = c.env ?? null; for (const f of dobles) { f.root.visible = true; Object.assign(f, { gesture: "", mood: "normal", lookAt: null, speaking: false }); }
  const F = fachada(NOCHES[visita], env, dobles[0]), Q = cuarto(visita, env, dobles[1], impreso), anims = new Set<(dt: number) => void>();
  let donde: "calle" | "cuarto" = "cuarto", reloj = 0;
  const up = (dt: number, t: number) => { const d = dt * Math.min(3, c.prisa()); reloj += d; for (const f of [...anims]) f(dt); if (donde === "calle") F.update(d, t); else { Q.update(d, t); if (jefa?.root.parent) jefa.update(d); } };
  const ver = (d: typeof donde) => { donde = d; c.view(d === "calle" ? F.scene : Q.scene, up); };
  const tween = (secs: number, fn: (k: number) => void) => new Promise<void>((ok) => { let k = 0; const f = (dt: number) => { k = X.fuera ? 1 : Math.min(1, k + (dt * c.prisa()) / secs); fn(k * k * (3 - 2 * k)); if (k >= 1) { anims.delete(f); ok(); } }; anims.add(f); });
  const R: Rodaje = {
    F, Q, c, tween, get fuera() { return X.fuera; },
    espera: (s) => tween(s, () => {}),
    // entre decorados, la cortina dura un suspiro: es un corte a negro
    toma(d, a, b, secs = 7) { let k = 0; ver(d); void c.cut(() => mezcla(a, b ?? cerca(a), c.calm ? 0.5 : k), 0); void tween(secs, (q) => (k = q)); },
    async di(who, text) { if (X.fuera) return; const f = who === "el" || who === "emil" ? Q.el : who === "comisaria" ? jefa : null; await say({ who, text } as unknown as Line, c.auto, (on) => { if (f) f.speaking = on; }); if (f) f.speaking = false; c.calma(); if (!X.fuera) await R.espera(0.12); },
    async teclea(previas, texto, lento = 1) { for (let i = 1; i <= texto.length && !X.fuera; i++) { Q.pantalla([...previas, texto.slice(0, i)]); if (c.prisa() < 3) c.snd.tecla(); await R.espera(rnd(0.05, 0.13) * lento); } Q.pantalla([...previas, texto]); },
    async borra(previas, texto) { const fijo = texto.startsWith("> ") ? 2 : 0; for (let i = texto.length; i >= fijo && !X.fuera; i -= 1) { Q.pantalla([...previas, texto.slice(0, i)]); if (i % 2 && c.prisa() < 3) c.snd.tecla(); await R.espera(0.045); } Q.pantalla([...previas, texto.slice(0, fijo)]); },
    async timbra(veces) { for (let i = 0; i < veces && !X.fuera; i++) { Q.suena = true; c.snd.timbre(); await R.espera(0.95); Q.suena = false; if (i < veces - 1) await R.espera(0.75); } },
    async descuelga() { Q.suena = false; Q.el.typing = false; Q.auricular("mano"); Q.el.gesture = "telefono"; c.snd.chincheta(); await R.espera(0.7); },
    async cuelga(d) { Q.el.gesture = ""; Q.auricular(d); c.snd.chincheta(); await R.espera(0.35); },
  };
  // los dos decorados se compilan con la cortina echada, para que los cortes no den tirones
  ver("cuarto"); await c.cut(Q.planos.nuca, 0); await c.wait(280); ver("calle"); await c.cut(CALLE, 0); await c.wait(420);
  ambiente(visita, "otro");
  const X = salida(c.auto);
  try { await guion(R); } catch (e) { console.error("el otro lado", e); }
  await c.curtain(true, "", X.fuera ? 0.35 : 1.1); X.cierra();
  c.view(null); F.dispose(); Q.dispose(); jefa?.root.removeFromParent();
}
interface Rodaje {
  F: Fachada; Q: Cuarto; c: OtroCtx; readonly fuera: boolean;
  tween(secs: number, fn: (k: number) => void): Promise<void>;
  espera(secs: number): Promise<void>;
  /** Una toma que se mueve despacio de un plano a otro. */
  toma(donde: "calle" | "cuarto", a: Shot, b?: Shot, secs?: number): void;
  di(who: string, text: string): Promise<void>;
  teclea(previas: string[], texto: string, lento?: number): Promise<void>;
  borra(previas: string[], texto: string): Promise<void>;
  timbra(veces: number): Promise<void>;
  descuelga(): Promise<void>;
  cuelga(donde: "acoplado" | "colgado"): Promise<void>;
}
/** Primer plano de la pantalla: él se aparta para que se lea. */
async function lee(r: Rodaje, fn: () => Promise<void>) { r.Q.el.root.visible = r.Q.silla.visible = false; r.toma("cuarto", r.Q.planos.pantalla, cerca(r.Q.planos.pantalla, 0.1), 9); await fn(); r.Q.el.root.visible = r.Q.silla.visible = true; }

/** Cómo fue la noche de las llaves de ese acto, si se jugó. */
/** Lo que se cuela de la noche del cebo: qué compró quien pagó y qué le sobró a él. */
const mordida = (d: Decisiones) => { const l = (d.cebo ?? []).map((t) => carpeta(t)).filter((x) => !!x); return { mala: l.find((x) => !buena(x)) ?? null, falla: (l.find(buena) ?? l[0])?.falla ?? "En la página nueve hay un satélite que no existe." }; };
const jugadas = (d: Decisiones, acto: number) => { const l = d.llaves?.[acto]; return l && !l.saltada ? l : null; };

// ------------------------------------------------------------------ agosto: la factura
const agosto = async (r: Rodaje) => {
  const { Q, F, c } = r, P = Q.planos;
  Q.pantalla(["LBL-VAX", "", "login: "]);
  r.toma("calle", CALLE, { ...CALLE, pos: V(-0.4, 8.4, 30), look: V(-1.2, 6.6, 0) }, 9); void c.curtain(false, "", 1.3); F.tranvia(); await r.espera(2.4);
  await r.di("narrador", "Al otro lado del océano también hay alguien que no duerme.");
  r.toma("calle", VENTANUCO, { ...VENTANUCO, pos: V(-3.1, 10.8, 6.6) }, 5); await r.espera(2.2);
  await lee(r, async () => { await r.teclea(["LBL-VAX", ""], "login: hunter"); await r.espera(0.3); await r.teclea(["LBL-VAX", "", "login: hunter"], "clave: ******"); await r.espera(0.35); Q.pantalla(["LBL-VAX", "", "login: hunter", "clave: ******", "", "Bienvenido, hunter.", "", "> "]); c.snd.ficha(); await r.espera(0.7); await r.di("narrador", "Entra, mira y se va. Nueve segundos. Setenta y cinco centavos."); });
  r.toma("cuarto", P.nuca, undefined, 8); await r.di("narrador", "Nadie los va a echar en falta.");
  r.toma("cuarto", P.pared, cerca(P.pared, 0.14), 8); await r.espera(0.5); await r.di("narrador", "Colecciona puertas. Casi ninguna estaba cerrada.");
  r.toma("cuarto", P.factura, cerca(P.factura, 0.1), 8); c.snd.papel(); await r.espera(0.6); await r.di("narrador", "Debe ochocientos cuarenta marcos de teléfono. Es el último aviso.");
  r.toma("cuarto", P.general, cerca(P.general, 0.12), 9); await r.di("narrador", "Si le cortan la línea, se queda sin la única cosa que le contesta.");
  await r.espera(0.7);
};

// ------------------------------------------------------------------ noviembre: los papeles de Sam
const noviembre = async (r: Rodaje, d: Decisiones) => {
  const { Q, c } = r, P = Q.planos, claves = jugadas(d, 2);
  Q.pantalla(["SDINET", "", "misiles.txt", "satelites.txt", "presupuesto.txt", "", "> "]);
  r.toma("calle", CALLE, { ...CALLE, pos: V(-0.6, 8.6, 29), look: V(-1.4, 7, 0) }, 9); void c.curtain(false, "", 1.3); await r.espera(2);
  await r.di("narrador", "Allí ya nieva. Él lleva semanas leyendo lo que escribió Sam.");
  r.toma("cuarto", P.papel, cerca(P.papel, 0.08), 7); c.snd.papel(); await r.espera(0.5); for (let i = 0; i < 6; i++) { if (c.prisa() < 3) c.snd.lapiz(); await r.tween(0.44, (k) => (Q.subraya = (i + k) / 6)); } await r.di("narrador", `No hay una sola palabra cierta. Él lo subraya todo.${mordida(d).mala?.subraya ?? ""}`);
  r.toma("cuarto", P.nuca, cerca(P.nuca, 0.12), 12); await r.descuelga();
  await r.di("comprador", "¿Es bueno?"); await r.di("el", "Es lo mejor que he encontrado.");
  if (claves) { await r.di("comprador", "¿Y las claves?"); await r.di("el", claves.fugas.length ? "Una funciona." : "Llegaron rotas. Esa línea tiene ruido."); await r.di("comprador", claves.fugas.length ? "Mil marcos." : "Entonces, mil marcos. Ni uno más."); }
  else await r.di("comprador", "Mil marcos.");
  await r.cuelga("acoplado");
  r.toma("cuarto", P.mesa, { ...P.mesa, pos: V(0.72, 1.3, -0.56), look: V(0.27, 0.74, -1.22) }, 6); await r.espera(0.5);
  for (let i = 1; i <= 10; i++) { Q.dinero = i; if (c.prisa() < 3) c.snd.ficha(); await r.espera(i < 3 ? 0.42 : 0.24); }
  await r.di("narrador", "Con eso paga el teléfono.");
  r.toma("cuarto", P.regalo, cerca(P.regalo, 0.1), 7); await r.espera(0.5); await r.di("narrador", "Y con lo que sobra, una bufanda para su hermana.");
  Q.el.typing = true; r.toma("cuarto", P.general, cerca(P.general, 0.12), 9); await r.espera(0.5);
  await r.di("narrador", "Nadie le ha dicho que vende papeles falsos. Ni lo que hacen los que pagan cuando se dan cuenta."); await r.espera(0.6);
};

// ------------------------------------------------------------------ 31 de diciembre: siempre da ocupado
const ultimaNoche = async (r: Rodaje, d: Decisiones) => {
  const nodos = jugadas(d, 3), { Q, F, c } = r, P = Q.planos, color = new THREE.Color(); let fiesta = true;
  void (async () => { while (fiesta && !r.fuera) { F.cohete(); color.setHSL([0.02, 0.1, 0.38, 0.56, 0.86][(Math.random() * 5) | 0], 0.9, 0.5); Q.destello(color); c.snd.cohete(); await r.espera(rnd(0.7, 1.9)); } })();
  Q.pantalla(["> "]); Q.el.typing = false;
  r.toma("calle", CALLE, { ...CALLE, pos: V(-0.2, 9.2, 31), look: V(-1, 7.6, 0) }, 9); void c.curtain(false, "", 1.3); await r.espera(2.4);
  await r.di("narrador", "Treinta y uno de diciembre. Todo el mundo celebra algo.");
  r.toma("cuarto", P.general, cerca(P.general, 0.1), 10); await r.espera(1.4);
  r.toma("cuarto", P.telefono, cerca(P.telefono, 0.08), 7); for (let i = 0; i < 3; i++) { c.snd.ocupado(); await r.espera(0.85); }
  await r.di("narrador", "Su hermana lleva tres domingos llamando. Siempre da ocupado.");
  r.toma("cuarto", P.regalo, cerca(P.regalo, 0.1), 7); await r.espera(1.9);
  r.toma("cuarto", P.telefono, cerca(P.telefono, 0.12), 9); await r.espera(0.5); await r.cuelga("colgado"); await r.espera(1.1); await r.timbra(2);
  r.toma("cuarto", P.nuca, cerca(P.nuca, 0.12), 14); await r.descuelga();
  await r.di("el", "¿Greta?"); if (nodos) await r.di("comprador", nodos.fugas.length ? "La lista de nodos era buena. Lo demás, no." : "La lista de nodos llegó podrida. Y lo demás es peor.");
  await r.di("comprador", mordida(d).falla); await r.di("el", "Yo solo copio lo que hay."); await r.di("comprador", "Entonces alguien te está escribiendo las páginas.");
  c.snd.ficha(); await r.cuelga("acoplado");
  r.toma("cuarto", P.cenicero, cerca(P.cenicero, 0.12), 6); await r.espera(2.2);
  r.toma("cuarto", P.general, cerca(P.general, 0.12), 8); Q.el.typing = true; await r.di("narrador", "Podría apagarlo todo y bajar a la calle. Vuelve a conectarse."); fiesta = false; await r.espera(0.5);
};

// ------------------------------------------------------------------ febrero: la maleta
const febrero = async (r: Rodaje) => {
  const { Q, F, c } = r, P = Q.planos, log = ["LBL-VAX", "", "clave incorrecta", "clave incorrecta", "BOVEDA CERRADA", ""];
  Q.el.typing = false; Q.pantalla([...log, "> "]);
  r.toma("calle", { ...CALLE, pos: V(3.4, 4.4, 26), look: V(1.2, 3.2, 1) }, { ...CALLE, pos: V(1.2, 7.6, 31), look: V(-0.8, 6.4, 0) }, 10); void c.curtain(false, "", 1.3); await r.espera(1.8);
  await r.di("narrador", "Abajo hay una camioneta que lleva tres días sin moverse.");
  r.toma("cuarto", P.pared, cerca(P.pared, 0.16), 8); await r.espera(0.7); await r.di("narrador", "Ha descolgado todas las puertas. Todas menos una.");
  r.toma("cuarto", P.maleta, cerca(P.maleta, 0.1), 8); await r.espera(0.6); await r.di("narrador", "Tiene la maleta hecha desde el martes.");
  F.tranvia();
  await lee(r, async () => { await r.espera(0.8); await r.di("narrador", "Tres claves malas, y la bóveda se cerró sola. Ahora sabe que alguien lo mira."); await r.espera(0.5); await r.teclea(log, "> quien eres?", 1.5); await r.espera(1.9); await r.borra(log, "> quien eres?"); await r.espera(0.5); await r.di("narrador", "Podría irse. Pero hacía meses que nadie le prestaba tanta atención."); });
  r.toma("cuarto", P.telefono, cerca(P.telefono, 0.05), 3); await r.cuelga("colgado"); await r.timbra(1);
  r.toma("cuarto", P.nuca, cerca(P.nuca, 0.12), 12); await r.descuelga(); await r.di("comprador", "Uno más. Radares. Y no te volvemos a llamar."); await r.cuelga("acoplado");
  Q.el.typing = true; r.toma("cuarto", P.teclas, cerca(P.teclas, 0.06), 5); for (let i = 0; i < 12 && !r.fuera; i++) { c.snd.tecla(); await r.espera(rnd(0.07, 0.2)); }
  r.toma("calle", VENTANUCO, { ...VENTANUCO, pos: V(-1.6, 9.6, 15) }, 5); await r.espera(2.4);
};

const ESCENAS: Record<number, [string, (r: Rodaje, d: Decisiones) => Promise<void>]> = { 1: ["Mientras tanto, en otra parte", agosto], 2: ["Mientras tanto, en Alemania", noviembre], 3: ["Hannover, esa misma noche", ultimaNoche], 4: ["Hannover, cinco semanas después", febrero] };
/** La escena que va detrás de cada acto. Empieza y termina con la cortina echada. */
export async function otroLado(acto: number, c: OtroCtx, d: Decisiones = {}): Promise<void> {
  const e = ESCENAS[acto]; if (!e) return;
  const t = d.cebo?.length ? d.cebo : ["Interceptores en órbita baja", "Satélite KESTREL-4", "Presupuesto de misiles"];
  await rueda(c, acto as Visita, e[0], (r) => e[1](r, d), ["SDINET", ...t.flatMap((x, i) => [x.slice(0, 31), ["página 2 de 11", "página 9 de 14", "página 5 de 20"][i % 3]]), "NO FOTOCOPIAR"].slice(0, 9));
}

// ------------------------------------------------------------------ marzo: la redada
const RESPUESTA: Record<string, string> = { "Sé que estás ahí.": "Yo también sé que estás ahí.", "Vete a casa.": "Esta es mi casa.", "Me debes 75 centavos.": "¿Todo esto por setenta y cinco centavos?" };
export async function redada(c: OtroCtx, d: Decisiones = {}): Promise<void> {
  const frase = d.frase && RESPUESTA[d.frase] ? d.frase : "Sé que estás ahí.", avisos = jugadas(d, 5);
  await rueda(c, 5, "Hannover, siete y siete de la mañana", async (r) => {
    const { Q, F } = r, P = Q.planos, yo = Q.el, hoja = ["radares.txt", "", "Estacion Norte .... 14", "Estacion Delta .... 09", "Estacion Faro ..... 22", ""];
    jefa ??= new Figure("comisaria"); const J = jefa; Object.assign(J, { gesture: "", mood: "serio", lookAt: null, walking: 0 }); J.root.visible = false; J.position.set(1.4, 0, -2.75); J.heading = J.root.rotation.y = 0; Q.scene.add(J.root);
    Q.pantalla([...hoja, ""], false);
    r.toma("calle", { ...CALLE, pos: V(5.5, 4.2, 25), look: V(2.2, 2.8, 1) }, { ...CALLE, pos: V(-1.2, 8.2, 29), look: V(-1.6, 7.2, 0) }, 8); void c.curtain(false, "", 1.3); await r.espera(4.6);
    r.toma("cuarto", P.nuca, cerca(P.nuca, 0.08), 9); await r.espera(1.2);
    if (!avisos) await r.espera(0.5);
    else if (avisos.corte) await r.di("narrador", "Hace un rato preguntó si era Sam. Nadie le contestó.");
    else if (avisos.fugas.length) await r.di("narrador", "nadir le avisó a tiempo. Él lo leyó y se quedó.");
    else await r.di("el", "nadir escribe, pero no se le entiende nada.");
    await lee(r, async () => { await r.espera(0.5); await r.teclea(hoja, frase, 0.5); yo.typing = false; await r.espera(0.9); await r.di("narrador", "La última línea no la escribió ningún general."); });
    r.toma("cuarto", P.nuca, cerca(P.nuca, 0.16), 14); await r.espera(0.7); await r.di("el", RESPUESTA[frase]);
    // pasos en la escalera: primero la raya de luz, después la puerta
    r.toma("cuarto", P.puerta, cerca(P.puerta, 0.05), 12); void r.tween(0.5, (k) => (Q.rendija = k)); for (let i = 0; i < 4; i++) { c.snd.paso(); await r.espera(0.34); } await r.espera(0.5);
    c.snd.puerta(); J.root.visible = true; await r.tween(0.75, (k) => (Q.puerta = k));
    const gira = (a: number, secs: number) => { const de = yo.root.rotation.y; yo.heading = a; return r.tween(secs, () => { const g = yo.root.rotation.y; Q.silla.rotation.y = g - Math.PI + (r.fuera ? a - de : 0); }); };
    const anda = (f: Figure, x: number, z: number, secs: number) => { const p = f.position.clone(); let n = 0; f.walking = 1; f.heading = Math.atan2(x - p.x, z - p.z); return r.tween(secs, (k) => { f.position.set(p.x + (x - p.x) * k, 0, p.z + (z - p.z) * k); if (Math.floor(k * 4) > n) { n++; c.snd.paso(); } if (k >= 1) f.walking = 0; }); };
    await anda(J, 1.36, -1.22, 1.3); J.heading = -1.25; J.lookAt = V(yo.position.x, 1.2, yo.position.z); await r.espera(0.3);
    await r.di("comisaria", "¿Emil Vogel?");
    // y por fin se da la vuelta
    c.snd.silla(); r.toma("cuarto", P.cara, cerca(P.cara, 0.12), 16); yo.mood = "sorpresa"; await gira(0.5, 1.5); yo.lookAt = V(0.62, 1.24, 0.35); await r.espera(0.9); yo.mood = "serio";
    await r.di("emil", "¿Quién me encontró?");
    const EN = { pos: V(-0.12, 1.3, 1.02), look: V(1.1, 1.1, -1.25), fov: 25, aperture: 0.9 } as Shot; r.toma("cuarto", EN, cerca(EN, 0.1), 9); await r.di("comisaria", "Un astrónomo. No le cuadraban setenta y cinco centavos.");
    r.toma("cuarto", P.cara, cerca(P.cara, 0.2), 9); yo.mood = "normal"; await r.espera(0.7); yo.mood = "alegre"; await r.di("emil", "Nueve segundos. Se los debo."); yo.mood = "normal"; await r.espera(0.3);
    // alguien cuelga por fin ese teléfono
    c.snd.chincheta(); Q.auricular("colgado"); r.toma("cuarto", P.telefono, cerca(P.telefono, 0.14), 9); await r.espera(1.3); await r.timbra(2);
    r.toma("cuarto", EN, cerca(EN, 0.06), 5); await r.di("comisaria", "Conteste.");
    yo.lookAt = null; r.toma("cuarto", P.cara, cerca(P.cara, 0.22), 14); await r.descuelga(); yo.mood = "preocupado";
    await r.di("greta", "¿Emil? ¡Por fin! Siempre da ocupado."); yo.mood = "alegre"; await r.di("emil", "Ya no, Greta."); await r.espera(0.5);
    r.toma("calle", VENTANUCO, { ...VENTANUCO, pos: V(-1.2, 9.4, 17), look: V(-2.6, 9.6, 0) }, 7); await r.espera(1.9); c.snd.ficha(); F.luz = 0; dobles![0].root.visible = false; await r.espera(1.1);
    await r.di("narrador", "A las siete y doce se apagó la ventana."); await r.espera(0.5);
  });
}

// ------------------------------------------------------------------ junio: el sobre
/** Lo último que llega de Hannover, sobre la mesa de Sam. */
export async function elSobre(c: OtroCtx): Promise<void> {
  await c.curtain(true, "", 0.7); const S = sobre(c.env ?? null), anims = new Set<(dt: number) => void>(), X = salida(c.auto);
  const tween = (secs: number, fn: (k: number) => void) => new Promise<void>((ok) => { let k = 0; const f = (dt: number) => { k = X.fuera ? 1 : Math.min(1, k + (dt * c.prisa()) / secs); fn(k); if (k >= 1) { anims.delete(f); ok(); } }; anims.add(f); });
  const di = async (who: string, text: string) => { if (!X.fuera) await say({ who, text } as unknown as Line, c.auto); };
  ambiente(6, "otro"); let q = 0; c.view(S.scene, (dt, t) => { for (const f of [...anims]) f(dt); S.update(dt, t); }); await c.cut(() => mezcla(S.planos[0], S.planos[1], c.calm ? 1 : q * q * (3 - 2 * q)), 0); await c.wait(500);
  void tween(16, (k) => (q = k)); await c.curtain(false, "", 1.2); await tween(1, () => {});
  await di("narrador", "En junio llegó un sobre de Hannover. Sin remite y sin carta.");
  if (!X.fuera) c.snd.papel(); for (let i = 1; i <= 3; i++) { void tween(0.55, (k) => S.moneda(i - 1, k)); await tween(0.42, () => {}); if (!X.fuera) c.snd.ficha(); }
  await tween(0.9, () => {}); await di("narrador", "Dentro había tres monedas de veinticinco."); await di("kessler", "Ahora sí cuadra.");
  await c.curtain(true, "", X.fuera ? 0.35 : 1); X.cierra(); c.view(null); S.dispose();
}

/** El recibo de la partida, con la foto del último día. Se firma, se guarda como imagen y se sigue. */
export async function elRecibo(c: OtroCtx, datos: Cuenta, foto: HTMLCanvasElement, nombre = ""): Promise<void> {
  await c.curtain(true, "", 0.7); await cargarFiguras(["sam", "ruth"]); const R = recibo(c.env ?? null, datos, foto), anims = new Set<(dt: number) => void>(); let q = 0;
  const tween = (secs: number, fn: (k: number) => void) => new Promise<void>((ok) => { let k = 0; const f = (dt: number) => { k = Math.min(1, k + (dt * c.prisa()) / secs); fn(k); if (k >= 1) { anims.delete(f); ok(); } }; anims.add(f); });
  ambiente(6, "otro"); R.firma(nombre); c.view(R.scene, (dt, t) => { for (const f of [...anims]) f(dt); R.update(dt, t); }); await c.cut(() => mezcla(R.planos.cerca, R.planos.mesa, q * q * (3 - 2 * q)), 0); await c.wait(500); await c.curtain(false, "", 1);
  await tween(0.7, () => {}); c.snd.papel(); await tween(0.5, R.cae); void tween(c.auto ? 0.5 : 3.2, R.revela); await tween(1.5, () => {}); void tween(2.6, (k) => (q = k)); await tween(1.9, () => {});
  let dado = false; await tween(0.9, (k) => { R.sella(k); if (k >= 0.45 && !dado) { dado = true; c.snd.sello(); c.shake(0.5); } });
  const box = el("rubrica", `<label>Firma<input maxlength="24" placeholder="Tu nombre" autocomplete="off" spellcheck="false" value="${nombre.replace(/["&<]/g, "")}"></label><button data-g>Guardar imagen</button><button class="claro" data-r="seguir">Volver al laboratorio</button>`), campo = box.querySelector("input")!, g = box.querySelector<HTMLButtonElement>("[data-g]")!;
  campo.oninput = () => { R.firma(campo.value.trim()); c.snd.pulso(); }; campo.onkeydown = (e) => { if (e.key === "Enter") g.focus(); };
  g.onclick = () => { const im = c.retrata(1080, 1350, R.scene, R.planos.imagen); im.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "recibo-75-centavos.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); g.textContent = "Guardada"; c.snd.chincheta(); setTimeout(() => (g.textContent = "Guardar imagen"), 1800); }, "image/jpeg", 0.93); };
  if (c.auto) await c.wait(900); else { const r = pickButton(box); campo.focus(); await r; } box.classList.add("fuera"); await c.curtain(true, "", 0.8); box.remove(); c.view(null); R.dispose();
}
