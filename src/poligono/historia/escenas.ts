// Las escenas que dispara un objeto: la mímica en el vidrio, el informe del piso 4, los casos, la bóveda y el turno 100.
import { CONTENT } from "../../stories/medianoche/content";
import { son } from "../audio";
import { INFORMES, informe } from "../juego/informe";
import type { Linea } from "../juego/nucleo";
import { T, lineas, type Partida } from "../juego/partida";
import type { Persona } from "../motor/gente";
import { LB } from "../mundo/arriba";
import { AJUSTES, limpio } from "../ui/ui";
import { A2, TOMA2 } from "./salas2";

/** Carta de acto sobre negro, con lo que cuenta el narrador. */
export async function acto(j: Partida, n: number) {
  const a = CONTENT.acts[n - 1]; await j.negro(1, 0.5); const A = await j.ui.acto(a.title, a.date, 3); A.style.cursor = "default"; await j.di(lineas(a.opening).map((l): Linea => [l[0], l[1], l[2], { cam: "igual" }]), { deja: true }); A.remove();
}
export async function niega(j: Partida, p: Persona) { for (const a of [0.5, -0.5, 0.45, -0.3]) { p.ajusta({ cab: [0, a, 0] }); await j.espera(0.17); } p.ajusta(null); }
export async function asiente(j: Partida, p: Persona) { for (const a of [0.34, -0.05, 0.3]) { p.ajusta({ cab: [a, 0, 0] }); await j.espera(0.18); } p.ajusta(null); }

interface Gesticula { poses: string[]; ops: string[]; /** -1: ninguna sirve */ bien: number; dice: string[]; si?: Linea[]; no: string }
const MIMICA: Gesticula[] = [
  { poses: ["bajito"], ops: ["Que me agache", "Alguien bajito", "Que se le cayó una moneda"], bien: 1, dice: ["¿Que me agache?", "¿Alguien bajito?", "¿Se le cayó una moneda?"], no: "Mueve la cabeza que no y vuelve a poner la mano a la altura del codo." },
  { poses: ["sueno"], ops: ["Dormido", "Que se queda a dormir aquí", "Que le duele una muela"], bien: 0, dice: ["¿Dormido?", "¿Se va a quedar a dormir?", "¿Le duele una muela?"], no: "Cierra los ojos más fuerte. Casi se duerme él." },
  { poses: [], ops: ["Una silla", "La letra h", "Un 4 al revés"], bien: 2, dice: ["¿Una silla?", "¿Una hache?", "¿Un cuatro? ¿El piso cuatro?"], no: "Golpea el vidrio. Por fuera se lee bien. Por dentro, al contrario." },
  { poses: ["palo1", "palo2"], ops: ["Está barriendo", "Está remando", "Está batiendo natilla"], bien: -1, dice: ["¿Barriendo?", "¿Remando?", "¿Batiendo natilla?"], no: "Lo piensa. Mueve la mano: más o menos. Y se da por vencido." },
  { poses: ["panza"], ops: ["Que comió mucho", "Que está contento", "Que le duele el estómago"], bien: -1, dice: ["¿Que comió muchos buñuelos?", "¿Que está contento?", "¿Que le duele el estómago?"], no: "Se agarra la cabeza con las dos manos y pega el bíper al vidrio." },
];
export async function mimica(j: Partida) {
  const H = j.lleva("hernando", "hall", 0.3, -5.5, 0, "saluda", "alegre"), c = j.sala; H.claro = 0.8; j.gente.camilo.pon(-0.35, -3.35, Math.PI); j.corta(TOMA2.puerta); son("vidrio");
  await j.di([["camilo", "¡Don Hernando! ¡No le oigo nada!", "alegre", { cam: TOMA2.cristal, a: "hernando" }], ["narrador", "Don Hernando habla. El vidrio es blindado y no deja pasar ni una palabra. Empieza a hacer señas.", undefined, { cam: TOMA2.puerta }]], { deja: true });
  for (const [i, M] of MIMICA.entries()) {
    const ojo = i === 2 ? T([0.2, 1.62, -2.35], [0.34, 1.58, -5.0], 38) : TOMA2.puerta; let quedan = M.ops.map((_, k) => k), vivo = true; if (i === 2) { H.ponPose("quieto", "pilla"); son("tiza"); j.corta(ojo); await j.tween(AJUSTES.quieto ? 0.4 : 1.5, (k) => A2.vaho.pon(k), (k) => k); } else { j.corta(TOMA2.puerta); void (async () => { for (let k = 0; vivo; k++) { H.ponPose(M.poses[k % M.poses.length], i === 4 ? "alegre" : "normal"); await j.espera(0.8); } })(); await j.espera(0.8); }
    for (;;) { const k = quedan[await j.ui.opciones(quedan.map((q) => M.ops[q]), i ? "¿Y ahora?" : "¿Qué está diciendo?", "der")]; await j.di([["camilo", M.dice[k], k === M.bien ? "sorpresa" : "normal", { cam: TOMA2.cristal, a: "hernando" }]], { deja: true }); j.corta(ojo); if (k === M.bien) { vivo = false; son("bien"); H.ponPose("quieto", "alegre"); await asiente(j, H); break; } vivo = M.bien >= 0; son("mal"); H.gesto = "serio"; await niega(j, H); await j.di([["narrador", M.no, undefined, { cam: "igual" }]], { deja: true }); if (M.bien < 0) { vivo = false; break; } quedan = quedan.filter((q) => q !== k); }
    vivo = false; H.ajusta(null); H.ponPose("quieto", "normal"); if (i === 2) { await j.espera(0.3); A2.vaho.pon(0); } await j.espera(0.25);
  }
  await j.lee(`<h2>BÍPER · MENSAJE 1 DE 1 · 20:03</h2><p class="maq">LUZ DARY EN LA CLINICA AGUACLARA.\nYA CASI. VENGASE.\n\n                        SU SENORA</p>`, "banda"); await j.di([["camilo", "¿Quién es Luz Dary?", "sorpresa"], ["beatriz", "La hija, mijo. Estaba esperando para enero.", "alegre"], ["camilo", "Ah. Entonces la barriga no eran los buñuelos.", "serio"], ["camilo", "¡Váyase, don Hernando! ¡Aquí cuidamos nosotros!", "alegre", { cam: TOMA2.cristal, pose: "saluda", a: "hernando" }]], { deja: true }); j.gente.camilo.ponPose("quieto");
  // consigna los buñuelos y se va
  await H.anda([...[[1.2, -5.05]]].map(([x, z]) => H.pos.clone().set(x, 0, z)), 2); H.rumbo = 0; H.ponPose("quieto"); H.toma("bunuelos"); j.corta(TOMA2.buzon); await j.espera(0.9); son("buzon"); await j.espera(0.15); H.toma(null); await j.espera(0.6); await j.di([["genaro", "Consignación nocturna: seis buñuelos. Valor en libros: cero pesos. Todavía están tibios.", undefined, { cam: "igual" }]], { deja: true }); await j.recibe("bunuelos", false); j.ui.aviso("Guardaste **los buñuelos** en Objetos.", 3.4);
  const t = c.parte("taxi"); t.visible = true; const x0 = t.position.x; j.corta(TOMA2.calle); H.ponPose("quieto", "alegre"); son("taxi"); t.position.x = x0 + 8; await Promise.all([j.tween(1.3, (k) => { t.position.x = x0 + 8 * (1 - k); }), H.anda([H.pos.clone().set(2.75, 0, -6.2)], 1.6)]); H.rumbo = 0; H.ponPose("saluda"); await j.espera(0.9); j.fuera("hernando"); son("cierra"); await j.espera(0.35); son("taxi"); await j.tween(1.5, (k) => { t.position.x = x0 - 13 * k * k; }, (k) => k); t.visible = false; t.position.x = x0;
  await j.di([["camilo", "Alguien bajito. Dormido. Piso cuatro. Y con un palo.", "serio"], ["beatriz", "¿Un bebé con una escoba?", "sorpresa"], ["camilo", "O con un remo.", "normal"], ["beatriz", "Abramos ese ascensor, Camilo.", "serio"]], { deja: true }); j.apunta("mimica");
}

/** El informe del piso 4 y lo que había detrás de la puerta. */
export async function firmaB(j: Partida) {
  const c = j.sala, B = j.gente.beatriz, R = j.gente.rosalba, Y = j.yo; await j.di([["genaro", "La guardería solo se abre con un informe F-31. Diga quién está adentro.", undefined, { cam: TOMA2.puertaG }]], { deja: true }); const bien = await informe(j, INFORMES.b); j.marca("f31.b"); if (bien) j.marca("adivino"); Y.pon(-0.1, 1.35, 1.9); B.pon(-0.35, 0.35, 1.2); B.ponPose("cintura", "normal");
  await j.di([["genaro", bien ? "Una persona mayor. No me consta. Aquí dice cero años." : "Recibido. Falta la firma de un acudiente mayor de edad.", undefined, { cam: TOMA2.puertaG }], ["beatriz", "Firma él. Tiene diecinueve.", "normal"], ["camilo", "¿Yo?", "sorpresa"], ["beatriz", "Firme, mijo. Después nos preocupamos.", "pilla"], ["genaro", "Acudiente: Camilo Rojas. Parentesco: ninguno, todavía. Pueden pasar.", undefined, { cam: TOMA2.puertaG }]], { deja: true });
  const p = c.parte("puertaG"); j.corta(TOMA2.puertaG); son("picaporte"); await j.espera(0.3); son("puerta2"); await j.tween(1.3, (k) => { p.rotation.y = -1.5 * k; }); c.h.choques = c.h.choques.filter((q) => !(q as unknown as { g?: 1 }).g); await j.negro(1, 0.3); Y.pon(1.9, 1.35, 2.2); B.pon(1.75, 0.35, 1.9); B.ponPose("quieto", "sorpresa"); Y.gesto = "sorpresa"; R.ponPose("duerme", "dormido").fija(); R.claro = 0.6; A2.cortina.hay = false;
  j.corta(T([4.55, 1.35, -2.3], [2.9, 0.95, 0.35], 44)); await j.negro(0, 0.4); await j.espera(0.9); await j.mueve(TOMA2.mecedora, 2.2); await j.espera(0.9);
  await j.di([...(bien ? ([["camilo", "Lo sabía.", "alegre"], ["beatriz", "¿Cómo?", "sorpresa"], ["camilo", "Los bebés no tejen.", "normal"]] as Linea[]) : ([["camilo", "Ese bebé tiene canas.", "sorpresa"]] as Linea[])), ["beatriz", "Es doña Rosalba. Viene todos los meses a mirar que su plata siga ahí, y se lleva un caramelo.", "tierno"], ["genaro", "Bajen la voz. Apenas se durmió.", undefined, { cam: TOMA2.mecedora }]], { con: "beatriz", deja: true });
  j.corta(TOMA2.mecedora); await j.espera(0.6); R.gesto = "sorpresa"; son("apunta"); await j.espera(0.6); R.ponPose("sentado", "alegre");
  await j.di([["rosalba", "¿Ya van a atender el turno cien?", "alegre", { cam: TOMA2.mecedora, lleva: "turno" }], ["camilo", "Su papelito dice cero cero, señora.", "normal"], ["rosalba", "Cien, mijo. Ese tablero no tiene sino dos puestos, y el uno se les quedó por fuera.", "pilla", { cam: TOMA2.mecedora }], ["genaro", "Edad: cero años. Le canto desde las once de la mañana.", undefined, { cam: "igual" }], ["rosalba", "Canta bonito el muchacho. Un poquito repetido.", "alegre", { cam: "igual", lleva: null }], ["beatriz", "Doña Rosalba, ¿usted en qué año nació?", "serio"], ["rosalba", "El primero de enero de mil novecientos. A las doce de la noche cumplo cien.", "tierno", { cam: TOMA2.suya }], ["camilo", "Mil novecientos. Con dos cifras...", "sorpresa"]], { deja: true });
  const suya = (j.st.data.drafts.mn2 ?? "").split("\n").map((l) => l.trim()).find((l) => /2000|20/.test(l) && /return|=|\?/.test(l)) ?? "return 2000 + aa;"; son("papel");
  await j.ui.doc(`<h2>FICHA DE LA MENOR · PISO 4</h2><p class="maq">NACIMIENTO   01/01/<b class="rojo">00</b>\nREGLA        anioCompleto(0)\nAUTOR        PRACTICANTE, 18:52\n\n             <b class="rojo">${limpio(suya.slice(0, 44))}</b>\n\nRESULTADO    NACIÓ EN <b class="rojo">2000</b>. EDAD: 0</p><p style="margin-top:8px"><b>El 00 de ella es 1900. El 00 de esta noche es 2000.</b><br>En el papel se escriben igual, y tu regla mandó los dos al mismo siglo.</p>`, "banda", "Entendido");
  await j.di([["camilo", "Esa línea la escribí yo.", "preocupado"], ["wilson", "La mía le ponía 1900 a todo el mundo. Con la mía ella salía bien, y los demás salían mal.", "serio"], ["beatriz", "Con dos cifras no hay regla que acierte siempre. Lo que no hicimos fue probarla con alguien de su edad.", "serio"], ["rosalba", "Entonces pruébela conmigo, que no tengo afán. He esperado cien años.", "alegre", { cam: TOMA2.mecedora }]], { con: "beatriz", deja: true }); j.marca("revelada");
}

/** Cada uno dice en qué año nació y queda en la pizarra. */
export async function anios(j: Partida) {
  const B = A2.pizarra, F: [string, string, number][] = [], va = async (n: string, t: string) => { F.push([n, t, 0]); j.corta(TOMA2.pizarra); B.pon("CASOS DE PRUEBA", F); son("tiza"); await j.espera(0.85); };
  await j.di([["camilo", "Necesito saber en qué año nacieron. Todos.", "normal"], ["beatriz", "Mil novecientos cincuenta y dos. Y no se comenta afuera.", "serio"]], { con: "beatriz", deja: true }); await va("Beatriz  52", "debe ser 1952");
  await j.di([["wilson", "Cincuenta. Si nazco un año antes, su regla me manda al 2049.", "pilla"]], { con: "camilo", deja: true }); await va("Wilson   50", "debe ser 1950"); await va("Camilo   80", "debe ser 1980");
  await j.di([["beatriz", "Hernando es del 57. Lo sé porque me lo cobra cada cumpleaños.", "alegre"]], { con: "camilo", deja: true }); await va("Hernando 57", "debe ser 1957"); await j.di([["rosalba", "Mil novecientos. ¿Se lo deletreo?", "pilla"]], { con: "camilo", deja: true }); await va("Rosalba  00", "debe ser 1900"); await j.di([["camilo", "Cinco casos. Con cada uno, lo que entra y lo que debería salir.", "alegre", { cam: "igual" }]], { deja: true }); j.marca("casos"); j.apunta("anios");
}

/** La rueda gira y la puerta se abre. */
export async function abreBoveda(j: Partida) {
  const c = j.sala, W = j.gente.wilson; await j.di([["genaro", "Doce de julio de 1947. Ocho cifras, con el año completo. Da gusto.", undefined, { cam: "igual" }], ["wilson", "La única fecha del banco que guardaron entera. Por eso es la única que no ha dado guerra.", "serio"]], { deja: true });
  const t = c.parte("timon"), b = c.parte("bov"); j.corta(TOMA2.rueda); W.pon(1.95, -0.7, -2.4); j.yo.pon(-0.6, -0.3, Math.PI); son("rueda"); await j.tween(1.7, (k) => { t.rotation.z = -k * 6.28; }); await j.espera(0.2); son("boveda"); t.visible = false; c.luz(LB.oro, 1, 1.4); j.temblor = 0.008; await j.tween(2.3, (k) => { b.rotation.y = -1.75 * k; }); j.temblor = 0; c.h.choques = c.h.choques.filter((q) => !(q[0] === -1 && q[1] === -2.75)); j.marca("boveda"); await Promise.all([j.mueve(TOMA2.adentro, 1.5), j.ve(W, 0.8, -4.75, -0.1, 2.3).then(() => W.ponPose("atras"))]);
  await j.di([["wilson", "Las sucursales mandaron su lote por teléfono, y el módem del 84 no pudo con cuarenta a la vez.", "serio", { cam: "igual" }], ["wilson", "Así que lo mandaron con mensajero. En disquetes, por los tubos. Ahí están cayendo.", "normal", { cam: "igual" }]], { deja: true });
}

/** Doña Rosalba, por fin, en la ventanilla. */
export async function turno100(j: Partida) {
  const R = j.gente.rosalba; await j.di([["genaro", "Turno 100, caja 2. Con disculpas por la demora.", undefined, { cam: TOMA2.turnos }], ["rosalba", "¡Presente!", "risa", { lleva: "cedula" }], ["beatriz", "Cuénteme, doña Rosalba. ¿En qué le puedo ayudar?", "alegre"], ["rosalba", "Vengo por lo mío. Mi nieta dice que a las doce se acaba el mundo.", "serio", { pose: "quieto" }], ["beatriz", "¿Y la nieta dónde está?", "normal"], ["rosalba", "En Melgar. En la piscina.", "pilla"]], { con: "rosalba", deja: true }); R.toma(null);
  await j.di([["camilo", "Son cuatro millones ciento ochenta mil. ¿Los saca hoy?", "normal"], ["rosalba", "¿Este aparato lo dejó andando usted?", "normal"], ["camilo", "Con ayuda. Sí, señora.", "alegre"], ["rosalba", "Entonces déjelos ahí. Y deme un caramelo, que de eso en Melgar no hay.", "tierno"], ["genaro", "Operación: ninguna. Tiempo de atención: doce horas y media. Récord de la sucursal.", undefined, { cam: TOMA2.hall }], ["beatriz", "Falta una sola cosa, Camilo. El cierre del año. Y ese no se puede repetir.", "serio"]], { con: "rosalba", deja: true }); void R;
}
