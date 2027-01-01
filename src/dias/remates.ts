// Lo que pasa antes de algunos encargos y después de resolverlos: cada uno tiene su escena.
import * as THREE from "three";
import { agacha, suenaTema } from "./audio";
import { ACUSA, DIAS, ESCRIBE, GRANT_TARJETA, LETRAS, TEORIA } from "./guion";
import type { Juego } from "./juego";
import { toma, type Toma } from "./mundo/cafe";
import { boton, h, suena } from "./pc/escritorio";
import { cafetera } from "./web/paginas";
import { espera } from "./ui/ui";

type Escena = (j: Juego) => Promise<void>;
const PC = "pc" as const;

/** Escenas que sustituyen o preceden al encargo. `corto`: la partida se retoma y solo hace falta poner el decorado. */
export const PRELUDIOS: Partial<Record<string, (j: Juego, corto?: boolean) => Promise<void>>> = {
  dd8: async (j, corto) => {
    if (corto) { await j.luz("apagon", [22, 51], 0.4); return; }
    await espera(1.3); suena.fn("trueno"); blanco(); j.o.cam.sacude(0.7); await espera(0.5); suena.fn("apagon"); j.pc.esc.el.animate([{ filter: "brightness(2.4)" }, { filter: "brightness(.1)", offset: 0.3 }, { filter: "brightness(1.5)", offset: 0.5 }, { filter: "none" }], { duration: 900 }); await j.luz("apagon", [22, 51], 0.25); await espera(1.1); suena.fn("telefono"); await espera(1.5);
    await j.habla(j.mision.briefing, {}, {}, "b", { sinVerse: true });
  },
  dd12: async (j, corto) => {
    j.publico.entra(); j.publico.tinte("#ffffff"); suena.fn("murmullo"); if (corto) { await espera(0.8); return; } await j.va("charla"); await espera(0.9); const D = DIAS[11]; suena.fn("foto"); foto(j); await espera(0.5);
    await j.habla(j.mision.briefing, { ...D.pos, kraus: 0.02, dot: 0.6 }, D.g, "b");
  },
};

/** Destello blanco de una cámara o un relámpago. */
export function blanco(fuerza = 0.85, ms = 420) { const d = h("div"); d.style.cssText = "position:fixed;inset:0;background:#fff;z-index:60;pointer-events:none"; document.body.append(d); void d.animate([{ opacity: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.15 : fuerza }, { opacity: 0 }], { duration: ms, easing: "ease-out" }).finished.then(() => d.remove()); }
export const foto = (j: Juego) => { suena.fn("foto"); blanco(0.5, 300); j.publico.flash = 1; };
async function denoche(j: Juego, t: [number, number]) { suenaTema("noche"); await Promise.all([j.luz("noche", t, 2.2), espera(2.2)]); }

/** Zona que se puede tocar sobre una persona, pegada a su dibujo. */
function tocaPersona(j: Juego, punto: () => THREE.Vector3, radio: number, etiqueta: string): Promise<void> {
  return new Promise((ok) => { const b = boton("", "punto", () => { j.cada = antes; b.remove(); ok(); }); b.setAttribute("aria-label", etiqueta); document.body.append(b); const antes = j.cada; j.cada = (dt, t) => { antes(dt, t); const c = j.o.cam.cam, p = punto(), q = p.clone().add(new THREE.Vector3(0, radio, 0)).project(c), v = p.project(c), x = (v.x * 0.5 + 0.5) * j.o.W, y = (0.5 - v.y * 0.5) * j.o.H, r = Math.max(28, Math.abs((v.y - q.y) * 0.5 * j.o.H)); b.style.cssText = `left:${(x - r).toFixed(1)}px;top:${(y - r).toFixed(1)}px;width:${(r * 2).toFixed(1)}px;height:${(r * 2).toFixed(1)}px`; }; b.focus({ preventScroll: true }); });
}

export const REMATES: Record<string, Escena> = {
  // el título cambia solo
  dd1: async (j) => { await espera(0.9); j.ui.piensa("Cambió la página, y el archivo de la página sigue igual. Lo hizo mi código.", 3.6); await espera(3.3); void j.pc.marco.haz("teclea", { sel: "#titular", texto: "Faltan 10", borra: true, ms: 95 }); await espera(2.2); j.ui.piensa("Yo no estoy tocando nada.", 2.6); await espera(2.9); await j.charla("debrief"); },
  dd2: async (j) => { await espera(0.5); suena.fn("boing"); j.pc.marco.manda("salta", { sel: "#nota" }); await espera(2.4); await j.charla("debrief"); },
  dd3: async (j) => { await espera(0.5); suena.fn("boing"); j.pc.marco.manda("salta", { sel: "#logo" }); await espera(2); await j.charla("debrief"); },
  // los ojos se abren, te siguen y de pronto miran a otra parte
  dd4: async (j) => {
    const P = j.pc; P.marco.manda("baja"); await espera(0.6); P.marco.manda("ojos"); await espera(1.5); let n = 0; const quita = P.marco.oye((a) => { if (a.t === "raton") { n++; P.marco.manda("mira", { x: a.x, y: a.y }); } }); await P.prueba("Mueve el ratón por la página, despacio.", () => n > 70); quita();
    P.marco.manda("guina"); await espera(0.5); P.marco.manda("mira", { x: -4000, y: -2600 }); suena.fn("aviso"); await espera(1.2); j.ui.piensa("Ya no me miran a mí. Todos miran hacia el fondo de la oficina.", 3.4); await espera(2.4);
    await j.va("atras", 1.7); void j.o.gente.dot.pasa(-1.5, 0.9, 0.55); await espera(1.6); j.ui.piensa("Son las once de la noche y hay luz en Servidores.", 3.2); await espera(3.2); await j.charla("debrief", { quedan: false });
    j.ui.piensa("En el corcho tengo recortes de las dos manos.", 2.6); await j.deduce(LETRAS); j.ui.piensa("Son dos personas distintas. Una avisa y la otra espía.", 3.6); await espera(3.2);
  },
  // el cebo: primero lo pruebas tú, de noche lo toca alguien más
  dd5: async (j) => {
    let n = 0; await j.pc.prueba("Prueba tu botón: tócalo un par de veces.", (a) => a.t === "clic" && a.en === "cebo" && ++n > 1); await espera(0.9); j.pc.pide("Lo dejo en cero y apago la luz. A ver quién cae."); await j.viva(); await denoche(j, [23, 10]); await espera(0.6); await j.pc.marco.haz("fantasma", { sel: "#cebo", veces: 3 }); j.pc.pide(null); await espera(1.3);
    await j.ui.dia(6, "Martes 9 de mayo, a primera hora", DIAS[5].color); suenaTema("oficina"); void j.luz("manana", [8, 55], 0); void j.ui.quitaDia(); await espera(0.7); await j.charla("debrief");
  },
  // la tinta que se ve a oscuras y la cafetera de medianoche
  dd6: async (j) => {
    await j.pc.prueba("Apágale la luz a la página.", (a) => a.t === "clic" && a.en === "interruptor"); await espera(0.4); j.pc.marco.manda("salta", { sel: ".fosforo" }); suena.fn("chin"); await espera(3); await j.charla("debrief");
    await j.ui.dia(6, "Esa noche", "#2a1f6b", "Todavía faltan"); void j.luz("noche", [0, 12], 0); suenaTema("noche"); void j.ui.quitaDia(); await espera(0.7); let k = 0; const T: Toma[] = [{ cafe: 0.16, hora: "00:12", noche: true }, { cafe: 1, hora: "00:14", noche: true }, { cafe: 0.82, taza: true, brazo: true, hora: "00:15", noche: true }, { cafe: 0.5, nota: true, hora: "00:16", noche: true }];
    const pag = (i: number) => ({ url: "http://www.nebula.com/cafetera.html", html: cafetera(["Ahora mismo: casi vacía", "Ahora mismo: llena", "Ahora mismo: alguien se está sirviendo", "Ahora mismo: a medias, y hay una nota"][i]), luego: () => j.pc.marco.manda("pon", { sel: "#camara", html: `<img src="${toma(T[i], i)}" width="384" height="288" alt="La cafetera vista por la cámara">` }) }); j.pc.especiales["cafetera.html"] = () => pag(k);
    await j.va(PC); j.pc.nav.frente(); await j.pc.pon(pag(0), false); const dice = ["Casi vacía. Recarga la página para ver la foto siguiente.", "Se llenó sola. Recarga otra vez.", "Una manga morada y una taza roja a la que le falta un pedazo. Recarga.", ""];
    while (k < 3) { j.pc.pide(dice[k]); await new Promise<void>((ok) => { const antes = j.pc.alAviso; j.pc.alAviso = (a) => { antes(a); if (a.t === "recarga") { j.pc.alAviso = antes; ok(); } }; const r = j.pc.recarga.bind(j.pc); j.pc.recarga = async () => { suena.fn("tic"); k++; j.pc.recarga = r; await j.pc.pon(pag(k), false); j.pc.alAviso({ t: "recarga" }); }; }); suena.fn(k === 1 ? "burbuja" : k === 2 ? "café" : "gota"); }
    await j.pc.prueba("Dejó una nota para mí: «si miras, es que sabes leer.  -- moka»", () => false); j.pc.pide(null);
  },
  // alguien más escribe en el bloc
  dd7: async (j) => {
    await j.pc.prueba("Escribe algo en el bloc.", (a) => a.t === "escribe" && a.id === "bloc" && String(a.v).length > 5); await espera(0.7); j.pc.pide("Esa no soy yo."); await j.pc.marco.haz("teclea", { sel: "#bloc", texto: "", borra: true, ms: 60 }); await espera(0.6); await j.pc.marco.haz("teclea", { sel: "#bloc", texto: "Estimados: el guion de la demo va maña", ms: 105 }); await espera(1.1); await j.pc.marco.haz("teclea", { sel: "#bloc", texto: "", borra: true, ms: 34 }); await espera(0.9); j.pc.pide(null);
    await j.charla("debrief"); j.ui.piensa("Cada quien escribe a su manera. Vamos a ponerle dueño a cada letra.", 3); await j.deduce(ESCRIBE); await espera(0.3); j.ui.piensa("Entonces, las notas de moka… «no somos diez.  -- moka».", 3); await espera(2.6); const N = ["Wes", "Kraus", "Dot", "Grant"], i = await j.ui.elige(N.map((x) => `Creo que moka es ${x}.`)); j.extra().teoria = N[i]; j.ui.piensa("Queda apuntado.", 2); await espera(1.4);
  },
  // del otro lado de la consola hay alguien
  dd8: async (j) => {
    const M = j.pc.marco; let fin = false; j.pc.escucha = true; await j.pc.prueba("Pulsa la tecla m.", (a) => a.t === "tecla" && a.k === "m"); let n = 0;
    const dice = async (t: string) => { const id = `l${++n}`; M.manda("pon", { sel: "#consola", html: `<p id="${id}"></p>` }); await espera(0.1); await M.haz("teclea", { sel: `#${id}`, texto: t, ms: 46 }); M.manda("baja"); await espera(0.45); }, lena = async (t: string) => { const id = `l${++n}`; M.manda("pon", { sel: "#consola", html: `<p id="${id}" style="color:#ffd800">&gt; ${t}</p>` }); suena.fn("tac"); M.manda("baja"); await espera(0.5); };
    await espera(0.5); const P1 = ["¿Quién eres?", "¿Dónde están los diez ingenieros?"], a = await j.ui.elige(P1); await lena(P1[a]); await dice(a ? "diez no hay.  hay una.  y está cansada." : "la que te deja notas.  la que no duerme."); const P2 = ["¿Por qué te escondes?", "¿Los doce ojos son tuyos?"], b = await j.ui.elige(P2); await lena(P2[b]);
    await dice(b ? "no.  yo cierro las comillas." : "porque kraus prometió un equipo.  si la prensa se entera,  adiós nébula."); await dice("estoy más cerca de lo que crees.  levanta la vista."); await espera(0.7); fin = true; void fin; j.pc.escucha = false; suena.fn("trueno"); blanco(0.7, 520); j.o.cam.sacude(0.5);
    const L = j.mision.debrief.slice(), t = j.extra().teoria; if (t) L.splice(1, 0, { who: "dot", mood: t === "Dot" ? "alegre" : "normal", text: t === "Dot" ? TEORIA.acierta : TEORIA.falla(t) }); await j.va("charla", 0.8); await j.habla(L, DIAS[7].pos, { d0: "linterna", d1: "linterna", d2: "linterna", d3: "linterna", d4: "silencio" }, "d"); suena.fn("vuelve"); await espera(0.5);
  },
  // la tarjeta de Grant
  dd9: async (j) => {
    await espera(0.5); j.pc.marco.manda("salta", { sel: ".raro" }); suena.fn("aviso"); await espera(2.2); await j.charla("debrief"); await espera(0.5); const G = j.o.gente.grant; G.q.animo = "alegre"; suena.fn("asoma"); await G.asoma(0.08); await j.habla(GRANT_TARJETA, { grant: 0.08 }, { x0: "brazos" }, "x", { quedan: true }); G.gesto(""); j.ui.piensa("Algo le cuelga del saco. Tócalo para verlo de cerca.", 6);
    await tocaPersona(j, () => new THREE.Vector3(G.x - 0.18, 1.395, -0.68), 0.075, "Mirar la tarjeta de Grant"); await tarjeta(j); suena.fn("baja"); await G.baja(); await espera(0.3); j.ui.piensa("Tarjeta 7. La misma que entra a las once y diez.", 3.2); await espera(2.8);
  },
  // juego rápido: cerrar anuncios con tu propio oyente
  dd10: async (j) => {
    const M = j.pc.marco, META = 14, TX = ["COMPRE COLOSO", "GANE UN SOFA", "MODEM USADO", "PAGINAS QUIETAS", "HAGA CLIC AQUI", "VISITANTE UN MILLON", "FAX A COLOR", "NO SE MUEVA"]; let n = 0, k = 0, vivos = 4; await espera(0.6); const dice = () => j.pc.pide(`Salen más. Ciérralos: tu código ya sabe. Van ${n} de ${META}.`, "Ya entendí", () => (n = META)); dice();
    const quita = M.oye((a) => { if (a.t === "clic" && /cerrar/.test(String(a.clase))) { n++; vivos--; suena.fn("pop"); dice(); } }), sale = () => { if (vivos > 8) return; const x = 2 + Math.random() * 48, y = 4 + Math.random() * 340; vivos++; k++; M.manda("pon", { sel: "#pantalla", html: `<DIV CLASS=anuncio STYLE="position:absolute;left:${x}%;top:${y}px;margin:0;background:${["#ffd800", "#ff9fb4", "#8fe0cf", "#ffffff"][k % 4]}"><BUTTON CLASS=cerrar STYLE="margin-left:10px">X</BUTTON><SPAN>${TX[k % TX.length]}</SPAN></DIV>` }); suena.fn("tac"); };
    while (n < META) { sale(); await espera(0.62); } quita(); j.pc.pide(null); M.manda("pon", { sel: "#pantalla", html: '<h2 style="text-align:center">COLOSO SE CANSO</h2>' }); suena.fn("bien"); await espera(1.6); await j.charla("debrief");
  },
  // a dónde iban los nombres, y la acusación
  dd11: async (j) => {
    let vacio = false, lleno = false; await j.pc.prueba("Pruébalo: envíalo vacío y después con un nombre.", (a) => { if (a.t === "envio" && a.frenado) { if (/nombre=(&|$)/.test(String(a.datos))) vacio = true; else lleno = true; } return vacio && lleno; }); await espera(1); await j.charla("debrief"); j.ui.piensa("Todo lo que tengo está en el corcho.", 2.4); await j.deduce(ACUSA); await espera(0.3);
    await j.va("charla"); await j.habla([{ who: "kraus", mood: "sorpresa", text: "¿Grant? Imposible. Me invitó a almorzar. Dos veces." }, { who: "kraus", mood: "serio", text: "Un número de tarjeta no alcanza para echar a un inversor la víspera de la demo. Necesito algo que no pueda negar." }, { who: "dot", mood: "serio", text: "Lo que escribe queda en el archivo. Si alguien lo busca, sale." }], DIAS[10].pos, { z0: "encoge", z1: "brazos", z2: "taza" }, "z");
  },
  // delante de la prensa
  dd12: async (j) => {
    await espera(0.3); await j.ui.dice("prensa", "Perdone. ¿Puede buscar la palabra «Coloso»? Es para un artículo."); j.ui.calla(); await j.pc.prueba("Escribe coloso en el buscador.", (a) => a.t === "escribe" && /coloso/i.test(String(a.v))); await espera(1.1); foto(j); j.publico.exclama(3); suena.fn("oh"); await espera(0.35); foto(j); await espera(0.9); await j.va("charla", 1); const D = DIAS[11]; await j.habla(j.mision.debrief, { kraus: 0.1, grant: -0.6, dot: 0.62 }, D.g, "d", { quedan: true });
    suena.fn("baja"); void j.o.gente.grant.baja(true).then(async () => { suena.fn("corre"); await j.o.gente.grant.pasa(-0.5, 1.6, 2.1); }); await espera(0.55); void j.o.gente.kraus.baja(true).then(() => j.o.gente.kraus.pasa(-0.2, 1.7, 1.9)); foto(j); await espera(0.5); suena.fn("aplausos"); j.publico.exclama(3); foto(j); await espera(2.4); await j.seVan(); agacha(false);
  },
};

/** La tarjeta de visita, de cerca. */
function tarjeta(j: Juego): Promise<void> { suena.fn("papel"); return new Promise((ok) => { const P = j.ui.panel('<div class="tarjeta"><b>VISITA</b><strong>7</strong><p>G. Hollis<br>De parte de: los inversores</p><small>Devolver al salir</small></div>', () => { suena.fn("tic"); ok(); }); P.el.classList.add("suelto"); P.el.append(boton("Guardarme el número", "boton", () => P.cierra())); }); }
