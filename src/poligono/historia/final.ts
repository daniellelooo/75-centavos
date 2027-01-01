// La medianoche de verdad, el cumpleaños, la ficha de lo que pasó en el mundo y el edificio para recorrerlo con calma.
import { CONTENT } from "../../stories/medianoche/content";
import { son, tema } from "../audio";
import type { Linea } from "../juego/nucleo";
import { T, lineas, type Partida } from "../juego/partida";
import { LZ } from "../mundo/azotea";
import { boton, h } from "../ui/ui";
import { registraTaza } from "./comun";
import { A2, TOMA2, volador } from "./salas2";

const FIN = lineas(CONTENT.ending), igual = (l: Linea): Linea => [l[0], l[1], l[2], { cam: "igual" }], PI = Math.PI;
const CIELO = T([0.35, 1.5, 3.9], [0.1, 3.55, -6], 54), CARAS = T([-0.2, 1.7, -3.35], [-0.15, 1.28, -0.9], 50);
/** Los cuatro contra la baranda, mirando la ciudad. */
function formacion(j: Partida, r = PI) { const L: [keyof Partida["gente"], number, number][] = [["beatriz", -1.35, -0.95], ["rosalba", -0.5, -0.85], ["camilo", 0.3, -0.95], ["wilson", 1.12, -0.9]]; for (const [q, x, z] of L) { const p = q === "camilo" ? j.yo.pon(x, z, r) : j.lleva(q, "azotea", x, z, r); p.ponPose("quieto", "normal"); p.raiz.rotation.x = 0; } }

/** En corrillo, medio vueltos hacia nosotros: la ciudad y los voladores quedan detrás de quien habla. */
function corrillo(j: Partida) { const L: [keyof Partida["gente"], number, number, number][] = [["beatriz", -1.42, -0.62, 0.95], ["rosalba", -0.56, -1.0, 0.3], ["camilo", 0.36, -1.0, -0.35], ["wilson", 1.2, -0.58, -0.95]]; for (const [q, x, z, r] of L) { const p = j.gente[q].pon(x, z, r); p.ponPose("quieto", "normal").fija(); p.mira(null); } }

export async function finale(j: Partida) {
  const c = j.sala, d = c.datos as { vol?: number }, R = j.gente.rosalba, W = j.gente.wilson, B = j.gente.beatriz, Y = j.yo;
  if (!j.ya("fin.doce")) {
    j.hora(23, 59); await j.di([["camilo", "¿Y si algo quedó mal?", "preocupado", { a: "wilson" }], ["wilson", "Mañana lo arreglamos. Lo de hoy ya lo hicimos.", "serio", { a: "camilo" }], ["Radio", "Falta un minuto para el año 2000. Agárrense de alguien.", undefined, { cam: TOMA2.mesaA }]], { con: "beatriz", deja: true }); await j.negro(1, 0.35); formacion(j); j.corta(CIELO); tema(null); await j.negro(0, 0.5);
    const N = h("div", "cuenta"); N.setAttribute("aria-live", "assertive"); j.ui.capa.append(N); for (let n = 5; n > 0; n--) { N.textContent = String(n); son("tope", 0.7 + (5 - n) * 0.08); await j.espera(0.95); } N.remove(); j.hora(24, 0); son("campana"); for (const [g, v] of [[LZ.neon, 0], [LZ.nav, 0], [LZ.lamp, 0], [LZ.cielo, 0.55]] as const) c.luz(g, v, 0.05); await j.espera(1.5); son("prende"); for (const g of [LZ.nav, LZ.lamp, LZ.neon, LZ.cielo]) c.luz(g, 1, 0.25, 0.5);
    await j.espera(0.9); await j.di([igual(FIN[0])], { deja: true }); d.vol = 0.8; volador(c, [-3, 12, -24], 130); await j.espera(0.45); volador(c, [5, 15, -27], 130); tema("fiesta"); await j.espera(1.5); for (const p of [B, W, R, j.yo]) p.gesto = "alegre"; d.vol = 1.7; await j.espera(1.9); j.corta(CARAS); for (const p of [B, W, R, j.yo]) p.claro = 0.7; await j.espera(1.3); await j.di([FIN[1], FIN[2]], { con: "camilo", deja: true }); j.marca("fin.doce"); await j.negro(1, 0.25); corrillo(j); j.corta(TOMA2.mesaA); await j.negro(0, 0.25);
  } else { formacion(j); corrillo(j); d.vol = 1.2; j.hora(24, 1); tema("fiesta"); await j.negro(0, 0.3); }
  // cien años
  if (!j.ya("fin.cien")) {
    d.vol = 0.9; A2.cieT.pon(["ROSALBA P.", "!EDAD: 100", "", "CAMPO AMPLIADO"]); await j.di([["genaro", "Señora Rosalba P. Edad: 100 años. Tuve que pedir un campo de tres cifras.", undefined, { cam: TOMA2.mesaA }], ["rosalba", "Cien. ¿Quién lo iba a decir? Yo no, que no sé programar.", "risa"], ["camilo", "Hay buñuelos. Lo que no hay es vela.", "normal", { a: "rosalba", lleva: "bunuelos" }], ["wilson", "Hay un fósforo. Para el siglo, alcanza.", "pilla", { a: "rosalba", lleva: "fosforo" }]], { con: "rosalba", deja: true });
    Y.toma(null); W.toma(null); R.pon(-0.5, -0.85, 0); R.ponPose("quieto", "alegre").toma("plato"); Y.pon(0.28, -1.0, -1.2); B.pon(-1.25, -1.0, 1.2); W.pon(0.95, -1.35, -1.0); j.corta(T([-0.3, 1.16, 1.02], [-0.47, 0.86, -0.85], 34)); await j.espera(0.9); R.toma("platoL"); son("fosforo"); await j.espera(0.9);
    await j.di([["genaro", "Feliz cumpleaños. Sé una sola canción, pero se puede acelerar.", undefined, { cam: "igual" }]], { deja: true }); son("cumple"); await j.espera(2.6); R.gesto = "sorpresa"; await j.espera(0.7); son("soplo"); const h = R.cosa!.localToWorld(R.cosa!.position.clone().set(0, 0.13, 0)); R.toma("plato"); for (let i = 0; i < 12; i++) A2.voladores.echa([h.x, h.y, h.z], [(Math.random() - 0.5) * 0.3, 0.3 + Math.random() * 0.3, 0.1], "#8a86a8", 0.9, 0.02, -0.2, 0.5); R.gesto = "risa"; for (const p of [B, W, j.yo]) p.ponPose("celebra", "risa"); d.vol = 2.4; await j.espera(1.9); for (const p of [B, W, j.yo]) p.ponPose("quieto", "alegre"); d.vol = 0.9; corrillo(j); R.ponPose("quieto", "pilla");
    await j.di([["camilo", "¿Qué pidió?", "alegre", { a: "rosalba" }], ["rosalba", "Otro buñuelo.", "pilla"]], { con: "camilo", deja: true }); R.toma(null); corrillo(j); if (j.tiene("bunuelos")) j.suelta("bunuelos"); j.marca("fin.cien");
  }
  // la niña
  if (!j.ya("reto.cuatro")) {
    j.hora(24, 9); son("telefono"); await j.espera(0.9); await j.di([["beatriz", "Es Hernando, desde la clínica.", "sorpresa", { a: "camilo", lleva: "bocina" }], ["hernando", "¡Es niña! A las doce y cuatro minutos. Tres kilos doscientos. ¡Y no se fue la luz ni un segundo!", undefined, { cam: "igual" }], ["camilo", "¿Ni un segundo?", "sorpresa", { a: "beatriz" }], ["hernando", "Ni uno. ¿Por qué? ¿Se iba a ir?", undefined, { cam: "igual" }], ["beatriz", "Por nada, Hernando. Por nada.", "tierno", { a: "camilo" }], ["hernando", "El papá la quería llamar Milenia. Ya le dije que no. Se llama Alba.", undefined, { cam: "igual" }]], { con: "beatriz", deja: true }); B.toma(null); await j.di([["rosalba", "Alba. A esa niña le falta el principio.", "tierno"], ["genaro", "Registro nuevo: Alba, nacida el 01/01/00. Un momento. Ya tengo una señora con esa fecha.", undefined, { cam: TOMA2.mesaA }], ["camilo", "No. Otra vez no.", "preocupado"]], { con: "beatriz", deja: true });
    while (!(await j.reto("cuatro"))) await j.di([["genaro", "No puedo guardar a dos personas en la misma ficha. Una se me vuelve a quedar sin acompañante.", undefined, { cam: TOMA2.mesaA }]], { deja: true });
    await j.di([["genaro", "Rosalba, 01/01/1900. Alba, 01/01/2000. Cien años de diferencia y ya no se confunden.", undefined, { cam: TOMA2.mesaA }], ["wilson", "Cuatro cifras. Dos columnas más por fecha. En el 84 me habrían echado.", "serio", { a: "camilo" }], ["camilo", "¿Y en el año diez mil?", "pilla", { a: "wilson" }], ["wilson", "Que llamen al practicante.", "risa", { a: "camilo" }]], { con: "wilson", deja: true });
  }
  // la taza: pasa de la mano de Wilson a las de Camilo
  d.vol = 1.1; B.pon(-2.1, -0.3, 1.5); R.pon(-2.6, -0.9, 1.3); W.pon(0.62, -0.95, -PI / 2); W.ponPose("quieto", "normal").fija(); Y.pon(-0.36, -0.95, PI / 2); Y.ponPose("quieto").fija(); Y.mira(null); W.mira(null); W.toma("tazaM", { en: [0.06, W.ficha.m.torso - 0.02, 0.44], giro: PI / 2 });
  const q = W.cosa!.localToWorld(W.cosa!.position.clone().set(0, 0.07, 0)), K = T([q.x - 0.05, q.y - 0.1, q.z + 0.62], [q.x + 0.02, q.y + 0.005, q.z], 36); j.corta(K); await j.espera(0.5); volador(c, [q.x - 3.5, q.y + 4.2, -22], 120); await j.espera(0.7); volador(c, [q.x + 2.6, q.y + 5.2, -25], 120); await j.espera(1.3);
  const abre = () => { W.pon(0.66, -0.95, -PI / 2 + 0.55); Y.pon(-0.4, -0.95, PI / 2 - 0.55); }; abre(); W.toma("taza"); await j.di([[FIN[3][0], FIN[3][1], FIN[3][2], { a: "camilo" }]], { con: "camilo", deja: true }); await j.pasa(W, Y, "taza", { queda: true }); abre(); await j.di([[FIN[4][0], FIN[4][1], FIN[4][2], { a: "wilson", cam: T([0.45, 1.42, 0.7], [-0.6, 1.16, -0.95], 33) }], [FIN[5][0], FIN[5][1], FIN[5][2], { a: "camilo" }]], { con: "wilson", deja: true }); registraTaza(); await j.recibe("taza"); await j.negro(1, 0.4); Y.toma(null); formacion(j); j.corta(CIELO); d.vol = 1.5; await j.negro(0, 0.6); await j.espera(1.2); await j.di([igual(FIN[6])], { deja: true }); j.hora(24, 20); j.marca("fin"); j.st.data.finished = true; j.guarda(); await j.negro(1, 1.1); d.vol = 0; const A = await j.ui.acto("Feliz 2000", "Bogotá, 1 de enero de 2000, 12:20 a. m.", 3.4); await verdad(j); A.remove(); j.ponSala("azotea", 0.9, 0.2, PI); d.vol = 0.35; await j.negro(0, 0.6);
}

/** La ficha de lo que pasó fuera del juego. */
export function verdad(j: Partida): Promise<void> {
  return new Promise((ok) => {
    const P = j.ui.panel("ven alta", ok); P.el.style.width = "min(860px,100%)"; P.el.innerHTML = `<h2>Lo que pasó de verdad</h2><div class="verdad">
<p><b>Las dos cifras existieron.</b> Durante décadas los programas guardaron el año con dos cifras para ahorrar espacio. Al llegar el 2000, muchos iban a leer 1900.</p>
<p><b>Arreglarlo costó una fortuna.</b> La firma IDC lo calculó en unos 308.000 millones de dólares en todo el mundo. Otras cuentas llegaron a 600.000 millones.</p>
<p><b>Y esa noche casi no pasó nada.</b> Hubo tropiezos: la página del Observatorio Naval de Estados Unidos anunció el año 19100, una tienda de videos de Nueva York cobró 91.250 dólares por una película con cien años de retraso, y un hospital danés registró a un recién nacido con cien años de edad.</p>
<p><b>En Colombia</b>, el Banco de la República probó sus sistemas el sábado 1 de enero de 2000. Todo respondió, y el lunes 3 se trabajó normal.</p>
<p><b>Doña Rosalba es inventada. Lo que le pasa, no.</b> En 2012 una sueca de 105 años recibió una invitación al preescolar: había nacido en 1907 y el sistema leyó 2007.</p>
<p><b>La regla de la ventana</b>, la que programaste a las 18:52, fue el arreglo más usado. Dejó la cuenta pendiente: el 1 de enero de 2020 volvieron a fallar programas que la tenían, entre ellos los parquímetros de Nueva York.</p>
<p><b>Falta otro.</b> Muchos computadores cuentan los segundos desde 1970 en un número que se llena el 19 de enero de 2038. Alguien tendrá que pasar ese fin de año en el sótano.</p>
<p class="apunte">El banco, las sucursales y las personas de esta historia son inventados.</p></div>`; const f = h("div", "pie"), b = boton("Volver al edificio", "oro", () => P.cierra()); f.append(boton("Más historias", "", () => { location.href = "/"; }), b); P.el.append(f); b.focus({ preventScroll: true }); son("papel"); if (j.rapido) setTimeout(() => P.cierra(), 60);
  });
}
/** Después del final: todo abierto, sin afán. */
export function regreso(j: Partida) {
  j.hora(24, 20, [24, 59]); const d = j.trae("azotea").datos as { vol?: number }; d.vol = 0.35; j.metaDe = () => (j.ya("nota2050") ? "El edificio es tuyo. Puedes volver a programar cada terminal." : "El edificio es tuyo. Wilson dejó una nota en la **tapa del reloj**, hace quince años. ¿Y tú?"); j.libre();
}
