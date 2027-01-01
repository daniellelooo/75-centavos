// Del hall a la azotea: qué se puede tocar en cada piso y cómo se ve según vaya la noche.
import { son } from "../audio";
import type { V3 } from "../motor/base";
import { Motas, Papeles } from "../motor/motas";
import { suelta } from "../motor/pintura";
import { Caja, Cortina, Febreros, Fusiblera, Letrero, Ocho, Pantalla, Persiana, Pizarra, Placa, Sucursales, Turnos, Vaho, cartel, enCrt, enRepisa } from "../mundo/aparatos";
import { BOVEDA, LB, PISO4, RUEDA } from "../mundo/arriba";
import { AZOTEA, LZ, LT, FACHADA } from "../mundo/azotea";
import type { Cuarto } from "../mundo/cuarto";
import { HALL, LC, LH, LO, OFICINAS, VX } from "../mundo/hall";
import type { Juego, Lugar, Punto } from "../juego/nucleo";
import { combinacion, fusibles, radio } from "../juego/acertijos";
import { T, type Partida } from "../juego/partida";
import { AJUSTES } from "../ui/ui";
import { ascensor, consejo } from "./comun";

export const A2 = {} as { febreros: Febreros; febT: Pantalla; caja: Caja; turnos: Turnos; turT: Pantalla; piso1: Placa; recibos: Papeles; vaho: Vaho; per: Persiana[]; facT: Pantalla; revT: Pantalla; placa: Placa; piso2: Placa; fus: Fusiblera; cortina: Cortina; pizarra: Pizarra; esperaT: Pantalla; guardaT: Pantalla; piso4: Placa; ocho: Ocho; lotT: Pantalla; cuenta: Placa[]; suc: Sucursales; cieT: Pantalla; voladores: Motas; neon: Letrero };
const MESES = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
const mas = (d: { listo?: (c: Cuarto) => void }, f: (c: Cuarto) => void) => { const a = d.listo; d.listo = (c) => { a?.(c); f(c); }; };
mas(HALL, (c) => {
  A2.febreros = new Febreros(c, [-3.9, 2.01, -4.425]); A2.febT = enRepisa(c, "febT", -3.9, -4.5); A2.caja = new Caja(c, [-2.86, 1.18, -3.875], 0.38); A2.turnos = new Turnos(c, [4.9, 2.76, -4.405]); A2.turT = enRepisa(c, "turT", 4.35, -4.5); A2.piso1 = new Placa(c, "piso1", [-5.6, 2.26, -4.29], 0.46); A2.vaho = new Vaho(c, [0.42, 1.66, -4.42], 0.52);
  cartel(c, "tasas", 96, 62, 0.84, [-2.75, 2.62, -4.43], 0, (p) => { p.f("#123a7a"); p.bisel(0, 0, 96, 62, "#ffd24a", "#8a5a10"); p.t("TASAS DE HOY", 48, 11, "#ffe9a8", 14, "VT323"); p.t("24% ANUAL", 48, 31, "#ffffff", 17, "Goldman"); p.t("DIVIDIDO EN 365 DÍAS", 48, 50, "#9fe4ff", 11, "VT323"); });
  const t = suelta(20, 40), p = t.p; p.f("#fbf6e6"); p.r(3, 3, 14, 2, "#1f4f9a"); for (let y = 9; y < 36; y += 4) p.r(3, y, 8 + ((y * 7) % 7), 1, "#5a5648"); t.sube(); A2.recibos = new Papeles(t.t, 0.13, 0.26, 150); c.pon(A2.recibos);
});
mas(OFICINAS, (c) => {
  A2.per = MESES.map((m, i) => new Persiana(c, i, [VX(i), 1.675, -2.97], m)); A2.facT = enRepisa(c, "facT", 6, -2.1, -Math.PI / 2); A2.revT = enRepisa(c, "revT", -6, 0.75, Math.PI / 2); A2.placa = new Placa(c, "placa", [-5.915, 1.87, 0.75], 1.12, Math.PI / 2, 150, 72); A2.piso2 = new Placa(c, "piso2", [-5.895, 2.28, -1.2], 0.6, Math.PI / 2); A2.fus = new Fusiblera(c, [5.825, 1.51, -0.35], -Math.PI / 2);
  cartel(c, "nudillos", 76, 96, 0.62, [5.965, 1.62, 0.5], -Math.PI / 2, (p) => { p.f("#fff2c8"); p.bisel(0, 0, 76, 96, "#c2406a", "#8a2448"); p.t("LOS NUDILLOS", 38, 10, "#a81f5a", 13, "VT323"); p.o(38, 58, 25, "#e0a67a", 20); p.r(22, 62, 32, 30, "#e0a67a"); for (let i = 0; i < 4; i++) { p.o(20 + i * 12, 43, 6.5, "#eab88c"); p.o(20 + i * 12, 42, 3, "#c98a5c"); } p.t("31 30 31", 38, 26, "#1f4f9a", 15, "VT323"); p.t("FEBRERO VA APARTE", 38, 89, "#5a2410", 10, "VT323"); });
});
mas(PISO4, (c) => { A2.cortina = new Cortina(c, [0.9, 1.485, -1.4], 1.42, 0.92); A2.pizarra = new Pizarra(c, [3.28, 1.72, -2.955]); A2.esperaT = enRepisa(c, "esperaT", 0.84, 2.25, -Math.PI / 2); A2.guardaT = enRepisa(c, "guardaT", 1.62, -3, 0, 1.02); A2.piso4 = new Placa(c, "piso4", [-6.395, 2.28, -1.1], 0.6, Math.PI / 2); });
mas(BOVEDA, (c) => { A2.ocho = new Ocho(c, [2.35, 1.31, RUEDA.c[2] + 0.13]); A2.lotT = enRepisa(c, "lotT", 0.55, -6.4); A2.cuenta = [[-1.5, "#7dffb0"], [-0.55, "#ff8a72"]].map(([x, k], i) => new Placa(c, `cuenta${i}`, [x as number, 0.47, -5.67], 0.5, 0, 84, 36, k as string)); c.h.choques.push([-1.0, -2.75, 1.0, -2.1]); });
mas(AZOTEA, (c) => { A2.suc = new Sucursales(c, [-0.42, 2.06, -3.86], 0, 2.0); A2.cieT = enCrt(c, "cieT", -0.75, 0.765, -3.16, 0, 1.05); A2.voladores = new Motas(1600); c.pon(A2.voladores); A2.neon = new Letrero(c, "neon", [-3.9, 2.46, -4.19], 150, 4.1, 0, "#ff5a8a", 3, 1.15); const { p } = A2.neon.a, n = A2.neon; n.pinta = () => { p.c.clearRect(0, 0, 150, 62); p.c.save(); p.c.translate(150, 0); p.c.scale(-1, 1); for (const [t, y, x] of [["BANCO", 12, 20], ["CAFETERO", 31, 22], ["DEL SUR", 51, 20]] as const) { p.t(t, 75, y + 1, "#7a1f4a", x, "Goldman"); p.t(t, 75, y, "#ff6f9c", x, "Goldman"); } p.c.restore(); n.a.sube(); }; n.pinta(); });
mas(FACHADA, (c) => { cartel(c, "nombre", 380, 32, 9.4, [0, 6.74, 0.45], 0, (p) => { p.c.clearRect(0, 0, 380, 32); p.t("BANCO CAFETERO DEL SUR", 191, 18, "#7a1f3a", 23, "Goldman"); p.t("BANCO CAFETERO DEL SUR", 190, 16, "#ffb0c4", 23, "Goldman"); }, 1.1); });

const pj = (j: Juego) => j as Partida, V = (x: number, y: number, z: number): V3 => [x, y, z];
export const TOMA2 = {
  puerta: T([0.15, 1.62, -1.2], [0.25, 1.28, -5.3], 40), calle: T([-1.7, 1.9, 0.6], [1.4, 1.15, -6.6], 46), febreros: T([-3.9, 1.72, -2.35], [-3.9, 1.84, -4.45], 46), cajero: T([-2.2, 1.6, -1.9], [-2.82, 1.3, -4.1], 44), turnos: T([4.75, 2.25, -1.7], [4.85, 2.5, -4.4], 42), buzon: T([0.72, 1.5, -2.75], [1.56, 1.12, -4.4], 42), cristal: T([0.62, 1.55, -5.55], [-0.35, 1.27, -3.35], 36), hall: T([2.4, 2.7, 3.6], [-2.3, 1.2, -3.8], 50), ascHall: T([-3.7, 1.7, -1.2], [-5.6, 1.2, -4.4], 42), lampara: T([-1.2, 1.6, 4.1], [0.3, 2.5, -2.6], 56),
  ventanas: T([-2.2, 2.0, 2.9], [0.7, 1.5, -3.0], 60), fusibles: T([4.3, 1.62, -0.35], [5.85, 1.5, -0.35], 40), fusiblesA: T([3.85, 1.5, -0.35], [5.85, 1.33, -0.35], 40), placa: T([-3.9, 1.8, 0.95], [-5.95, 1.72, -0.15], 50), asc2: T([-3.1, 1.66, -0.5], [-5.95, 1.2, -1.2], 42), ciudad: T([0.1, 1.85, 0.9], [0.5, 1.72, -3], 52), oscuro: T([3.3, 2.3, 3.6], [-0.6, 1.1, -1.2], 50),
  espera: T([-1.4, 2.2, 3.9], [-2.6, 0.95, -1.9], 46), cortina: T([-1.3, 1.62, -0.35], [0.9, 1.42, -1.42], 42), mecedora: T([2.62, 1.0, 1.1], [3.37, 0.5, -0.72], 38), suya: T([2.86, 0.86, 0.36], [3.38, 0.545, -0.72], 33), pizarra: T([3.28, 1.62, 0.5], [3.28, 1.66, -3], 42), guarda: T([1.5, 1.85, 2.5], [3.9, 0.95, -1.0], 50), puertaG: T([-1.1, 1.6, 1.6], [0.95, 1.1, 0.75], 40), bolsa: T([-1.98, 1.16, -1.42], [-2.3, 0.5, -2.44], 36),
  rueda: T([-1.5, 1.75, 2.1], [0.35, 1.25, -2.5], 46), ocho: T([2.05, 1.5, -0.95], [2.35, 1.33, -2.3], 38), tubos: T([-0.1, 1.6, -4.15], [-0.98, 1.12, -6.1], 46), adentro: T([0.1, 1.55, -1.1], [-0.3, 1.2, -6], 54),
  tablero: T([-0.75, 1.95, -1.2], [-0.55, 1.78, -3.9], 46), cielo: T([-0.4, 1.35, 3.2], [-0.4, 4.3, -6], 60), mesaA: T([0.3, 1.65, -1.55], [-0.95, 1.1, -3.15], 42), antena: T([-0.9, 1.5, 0.2], [1.6, 3.1, -2.6], 46), gente: T([2.5, 1.75, 2.9], [-1.2, 1.35, -2.0], 46),
};
/** Abre o cierra las hojas del ascensor de un piso. */
export const hojas = (c: Cuarto, k: number, eje: "x" | "z") => { const a = c.parte("ascI"), b = c.parte("ascD"); for (const [q, s] of [[a, -1], [b, 1]] as const) { q.userData.o ??= q.position[eje]; q.position[eje] = (q.userData.o as number) + s * (eje === "z" ? -1 : 1) * 0.56 * k; } };
const ascP = (j: Partida, p: V3, pisa: [number, number], no: string): Punto => ({ id: "asc", n: "Ascensor", p, pisa, meta: () => j.tras("mn7") && !!j.rumbo, haz: async () => { if (j.tras("mn7")) await ascensor(j); else { son("traba"); await j.piensa(no, "serio"); } } });
export const esBoveda = (j: Partida) => j.ya("boveda");

export const SALAS2: Record<string, Lugar> = {
  hall: {
    piso: "Piso 1", tema: (j) => (j.ya("fin") ? "fiesta" : pj(j).tras("f31b") ? "noche" : "hall"),
    estado(J, c) {
      const j = pj(J), luz = j.hechas >= 6; j.marca("fue.hall"); c.luz(LH.oro, luz ? 1 : 0.42, 0); c.luz(LH.emer, j.hechas >= 5 ? 0 : 0.85, 0); c.luz(LH.amb, luz ? 1 : 1.12, 0); j.luzMano = 0;
      A2.febreros.dias = [28, 29, 28, j.hechas >= 5 ? 29 : 28]; A2.febreros.mal = [false, false, false, j.hechas < 5]; A2.febreros.pinta(); A2.febT.pon(j.hechas >= 5 ? ["PLAN APROBADO", "!VISITA 29/02/2000", "", "GRACIAS"] : ["PLAN DE", "MANTENIMIENTO", "!29/02: NO EXISTE"]); A2.piso1.pon(j.hechas >= 7 ? "1" : "1", j.hechas >= 7 ? "" : "DETENIDO");
      const t11 = j.hechas >= 11; A2.turnos.pon(t11 ? "100" : "99", t11 ? [{ t: "AL DÍA", m: "", ya: true }] : j.hechas >= 10 ? [{ t: "02/01/00", m: "50.000" }, { t: "30/12/99", m: "120.000" }, { t: "31/12/99", m: "-40.000" }, { t: "15/12/99", m: "800.000" }, { t: "01/01/00", m: "20.000" }] : [{ t: "TURNO 00", m: "PENDIENTE", mal: true }]); A2.turT.pon(t11 ? ["FILA EN ORDEN"] : ["FILA DEL DIA", "!SIN AVANZAR"]);
      A2.caja.pon(j.hechas >= 8 ? ["BUENAS NOCHES", "", "RETIROS", "SALDOS"] : j.va("mn8") ? ["INTERESES", "!DE 100 AÑOS", "RETIRE SU", "DINERO"] : ["FUERA DE", "SERVICIO", "", "VUELVA EN 1985"]); if (!j.va("mn8")) A2.recibos.limpia(); A2.vaho.pon(0); c.parte("taxi").visible = false; hojas(c, 0, "x");
      if (j.va("mn8")) j.lleva("beatriz", "hall", -1.3, -2.9, -1.9, "cintura", "preocupado"); if (j.va("mn11") || j.ya("fin")) { j.lleva("beatriz", "hall", 3.5, -2.9, 0.4, "atras"); if (!j.ya("fin")) j.lleva("rosalba", "hall", 4.55, 0.35, Math.PI / 2, "quieto", "alegre"); }
    },
    toca(J, c, dt) { const j = pj(J), h = j.habla, t = j.toma; A2.recibos.toca(dt); A2.recibos.visible = !(h && t && Math.hypot(t.p[0] - h.pos.x, t.p[2] - h.pos.z) < 2.5); const d = c.datos as { rec?: number }; if (j.va("mn8") && j.hechas < 8 && !c.datos.calla) { d.rec = (d.rec ?? 0) + dt; while (d.rec > 0.22) { d.rec -= 0.22; A2.recibos.echa([-2.86, 0.98, -3.84], [(Math.random() - 0.5) * 1.6, 1.3 + Math.random() * 1.4, 1.2 + Math.random() * 1.6], 11); } } },
    puntos(J) {
      const j = pj(J), L: Punto[] = [], h5 = j.hechas >= 5;
      if (j.va("mn5") && !j.pistas.includes("mimica")) L.push({ id: "puerta", n: "Alguien golpea el vidrio", p: V(0.3, 2.1, -4.2), pisa: [0.25, -3.5], meta: () => true, haz: async () => { const { mimica } = await import("./escenas"); await mimica(j); } });
      else L.push({ id: "puerta", n: "La calle", p: V(0, 2.1, -4.2), pisa: [0, -3.5], haz: () => j.piensa(j.ya("fin") ? "La calle huele a pólvora y a natilla. Alguien quemó un muñeco de año viejo con corbata de gerente." : "No pasa nadie. Un perro con afán, nada más. Las puertas siguen con seguro hasta que el edificio diga otra cosa.") });
      L.push({ id: "mn5", n: h5 ? "Terminal del plan" : "Programar los febreros", p: V(-3.9, 1.56, -4.1), pisa: [-3.9, -3.42], mira: V(-3.9, 1.3, -4.4), meta: () => j.va("mn5") && j.hechas < 5 && ["plan", "almanaque", "turno00"].every((p) => j.pistas.includes(p)), haz: () => j.mision("mn5") });
      L.push({ id: "plan", n: "Plan de mantenimiento", p: V(-4.72, 1.42, -3.95), pisa: [-4.72, -3.3], meta: () => j.va("mn5") && j.pistas.includes("mimica") && !j.pistas.includes("plan"), haz: () => j.lee(`<h2>PLAN DE MANTENIMIENTO · ASCENSOR 1</h2><p class="maq">REVISIÓN ANTERIOR   12/11/1999\nPRÓXIMA VISITA      <b class="rojo">29/02/2000</b>\nTÉCNICO             P. QUIROGA\n\nESTADO: RECHAZADO\nMOTIVO: LA FECHA NO EXISTE</p><p>Con lápiz: «Claro que existe. Ya separé el día. P. Q.»</p>`, "banda", "plan") });
      L.push({ id: "almanaque", n: "Almanaque", p: V(5.2, 1.62, 2.1), pisa: [4.72, 2.1], mira: V(5.5, 1.2, 2.1), meta: () => j.va("mn5") && j.pistas.includes("mimica") && !j.pistas.includes("almanaque"), haz: () => j.lee(`<h2>ALMANAQUE DEL ARRIERO · 1999</h2><p>Luna menguante: buena para podar y para pedir fiado.</p><p><b>De los años bisiestos.</b> Lo es el que se puede repartir entre cuatro. Si también se reparte entre cien, ya no. Pero si se reparte entre cuatrocientos, otra vez sí.</p><p>Por eso 1900 no lo fue. El 2000 sí, aunque lo nieguen.</p>`, "", "almanaque") });
      L.push(ascP(j, V(-5.6, 1.6, -4.2), [-5.6, -3.4], h5 ? "«Sin corriente. Este ascensor se alimenta del segundo piso.» Toca subir a pie." : "«Plan de mantenimiento sin aprobar.» La pantalla de al lado dice por qué."));
      L.push({ id: "turno", n: j.hechas >= 11 ? "Tablero de turnos" : "Turno pendiente", p: V(4.9, 3.2, -4.3), pisa: [4.9, -3.1], meta: () => j.va("mn5") && j.pistas.includes("mimica") && !j.pistas.includes("turno00"), haz: async () => { j.corta(TOMA2.turnos); await j.espera(0.3); if (j.hechas >= 11) { await j.piensa("Turno 100. Le cupo.", "alegre"); return; } await j.di([["camilo", "Atendieron hasta el 99 y se quedaron debiendo el 00.", "serio", { cam: "igual" }], ["genaro", "El turno 00 no contesta. Lo llamé cuarenta y dos veces. Después me dio pena.", undefined, { cam: "igual" }]]); j.apunta("turno00"); } });
      L.push({ id: "cajero", n: "Cajero", p: V(-2.75, 2.1, -3.9), pisa: [-2.75, -3.2], si: () => !j.va("mn8") || j.hechas >= 8, haz: () => j.piensa(j.hechas >= 8 ? "Saldo: $4.212,50. Los cincuenta centavos son de intereses." : "Fuera de servicio hasta 1985. Ese año lo estrenan.", j.hechas >= 8 ? "normal" : "sorpresa") });
      L.push({ id: "tasas", n: "Tasas del día", p: V(-2.75, 2.98, -4.3), pisa: [-2.35, -2.7], meta: () => j.va("mn8") && j.hechas < 8 && !j.pistas.includes("tasas"), haz: () => j.lee(`<h2>TASAS DE HOY</h2><p>El interés se liquida por días:</p><p class="maq">SALDO × TASA ÷ 100 ÷ 365 × DÍAS</p><p>Siempre con <b>dos decimales</b>. Si los días son negativos, no se paga: <code>0.00</code>.</p><p style="font-size:16px">Letra pequeña: el banco no responde por siglos de más.</p>`, "", "tasas") });
      if (j.va("mn8") || j.hechas >= 8) L.push({ id: "mn8", n: j.hechas >= 8 ? "Terminal del cajero" : "Programar el cajero", p: V(-2.6, 1.66, -3.8), pisa: [-2.55, -3.15], mira: V(-2.75, 1.2, -4.1), meta: () => j.va("mn8") && j.hechas < 8 && j.pistas.includes("tasas"), haz: () => j.mision("mn8") });
      L.push({ id: "sube", n: "Escalera al segundo piso", p: V(-6.7, 1.6, -0.75), pisa: [-6.3, -0.75], meta: () => j.rumbo === "oficinas", haz: async () => { if (!j.tras("mn5")) { son("traba"); await j.genaro("Escalera reservada para personal con ascensor."); return; } await j.cruza("oficinas", 5.3, 1.55, -Math.PI / 2, "metal"); } });
      L.push({ id: "baja", n: "Escalera al sótano", p: V(-6.7, 1.6, 2.95), pisa: [-6.3, 2.95], meta: () => j.rumbo === "pasillo" || j.rumbo === "archivo", haz: () => j.cruza("pasillo", 5.45, 0.2, -Math.PI / 2, "vidrio") });
      L.push({ id: "pesebre", n: "Pesebre", p: V(2.95, 1.06, -2.1), pisa: [2.5, -1.35], haz: () => j.piensa("El pesebre del banco. Hay una oveja más grande que una casa, y un camión de bomberos que puso alguien con un hijo.") });
      L.push({ id: "buzon", n: "Consignaciones nocturnas", p: V(1.98, 1.66, -4.1), pisa: [1.75, -3.25], haz: () => j.piensa(j.pistas.includes("mimica") ? "Don Hernando consignó seis buñuelos por aquí. Quedó recibo." : "Para consignar de noche. Cabe un fajo, o un buñuelo.") });
      if (j.va("mn11") || j.hechas >= 11) L.push({ id: "mn11", n: j.hechas >= 11 ? "Terminal de turnos" : "Programar la fila", p: V(4.35, 1.56, -4.1), pisa: [4.35, -3.42], mira: V(4.35, 1.3, -4.4), meta: () => j.va("mn11") && j.hechas < 11 && j.pistas.includes("fila"), haz: () => j.mision("mn11") });
      L.push({ id: "banca", n: "Banca", p: V(-6.3, 1.1, -1.9), pisa: [-5.75, -2.1], haz: () => j.piensa("Madera dura, sin cojín. Diseñada para que la gente no se quede.") });
      L.push({ id: "cito", n: "Citófono", p: V(-4.72, 1.78, -4.4), pisa: [-4.85, -3.3], si: () => j.pistas.includes("plan"), haz: () => consejo(j) });
      return L;
    },
  },
  oficinas: {
    piso: "Piso 2", tema: (j) => (pj(j).tras("f31b") ? "noche" : "oficinas"),
    estado(J, c) {
      const j = pj(J), fu = j.ya("fusibles"), h6 = j.hechas >= 6, h7 = j.hechas >= 7; j.marca("fue.oficinas"); c.luz(LO.tubo, fu ? 1 : 0, 0); c.luz(LO.lamp, fu ? 1 : 0, 0); c.luz(LO.nav, fu ? 1 : 0.5, 0); c.luz(LO.emer, fu ? 0 : 1.35, 0); c.luz(LO.amb, fu ? 1 : 1.2, 0); c.luz(LO.calle, h6 ? 1.15 : 0.55, 0); c.luz(LO.pant, fu ? 1 : 0.6, 0); j.luzMano = fu ? 0 : 1.1;
      const D = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]; A2.per.forEach((p, i) => { p.n = h6 ? D[i] : 0; p.ab = h6 ? 1 : 0; p.rota = false; p.pinta(); }); A2.facT.pon(!fu ? [] : h6 ? ["FACHADA EN HORA", "", "CORRIENTE: SI"] : ["CALENDARIO DE", "LA FACHADA", "!MES: 0 DIAS"]); if (!fu) A2.facT.apaga(); A2.revT.pon(h7 ? ["REVISION VIGENTE", "!50 DIAS DE 90"] : h6 ? ["ULTIMA REVISION", "!DIAS: -36161?"] : ["SIN CORRIENTE"]); A2.placa.pon(h7 ? "50 DÍAS" : "12/11/1999", h7 ? "MÁXIMO 90. PUEDE SUBIR" : "ÚLTIMA REVISIÓN · MÁXIMO 90 DÍAS", h7 ? "#7dffb0" : "#ffb52e"); A2.piso2.pon(h7 ? "2" : h6 ? "1½" : "", h7 ? "" : ""); A2.fus.pon(fu ? [10, 15, 20, 25] : [null, null, null, null], false, fu); hojas(c, j.va("mn7") && h7 ? 1 : 0, "z");
      if (j.va("mn8") && !j.ya("baja8")) j.lleva("beatriz", "oficinas", -4.7, -0.4, 1.0, "quieto", "alegre");
    },
    puntos(J) {
      const j = pj(J), fu = j.ya("fusibles"), L: Punto[] = [];
      if (!fu) L.push({ id: "fus", n: "Tablero de fusibles", p: V(5.75, 2.2, -0.35), pisa: [5.2, -0.35], meta: () => true, haz: async () => { j.corta(TOMA2.fusibles); await j.di([["camilo", "Faltan cuatro fusibles. Aquí hay una caja con siete, todos distintos.", "serio", { cam: "igual" }], ["wilson", "Que ninguno quede corto, joven, y que entre todos no pasen de setenta. Como en los asados.", "normal"]], { deja: true }); j.yo.pon(5.1, 1.05, 2.2); j.corta(TOMA2.fusiblesA); const ok = await fusibles(j, (v, s) => A2.fus.pon(v, s)); if (!ok) return; A2.fus.pon([10, 15, 20, 25], false, true); j.corta(TOMA2.oscuro); son("prende"); const c = j.sala; c.luz(LO.tubo, 1, 0.3, 1.3); c.luz(LO.lamp, 1, 0.6); c.luz(LO.nav, 1, 0.6); c.luz(LO.emer, 0, 0.5); await j.tween(0.5, (k) => { j.luzMano = 1.1 * (1 - k); }); await j.espera(1.1); j.marca("fusibles"); this.estado!(j, c); await j.di([["camilo", "Hay luz. Y doce ventanas cerradas.", "alegre", { cam: "amplia" }]]); } });
      else L.push({ id: "fus", n: "Tablero de fusibles", p: V(5.75, 2.2, -0.35), pisa: [5.2, -0.35], haz: () => j.piensa("Diez, quince, veinte y veinticinco. Setenta justos. No le cabe ni una tostadora.") });
      if (fu) { L.push({ id: "nudillos", n: "Cartel de la pared", p: V(5.85, 2.3, 0.5), pisa: [5.2, 0.45], meta: () => j.va("mn6") && !j.pistas.includes("nudillos"), haz: async () => { await j.lee(`<h2>¿CUÁNTOS DÍAS TRAE EL MES?</h2><p>Cierre el puño y cuente nudillos y huecos, empezando por el primer nudillo: enero, febrero, marzo...</p><p><b>Nudillo, 31. Hueco, 30.</b> Julio y agosto caen los dos en nudillo.</p><p>Febrero va aparte: 28, o <b>29 si el año es bisiesto</b>.</p><p style="font-size:16px">Recursos Humanos. No golpear a nadie para comprobar.</p>`, "", "nudillos"); await j.predice("indice"); } });
        L.push({ id: "mn6", n: j.hechas >= 6 ? "Terminal de la fachada" : "Programar las ventanas", p: V(5.55, 1.56, -2.1), pisa: [4.95, -2.1], mira: V(5.9, 1.2, -2.1), meta: () => j.va("mn6") && j.hechas < 6 && j.pistas.includes("nudillos"), haz: () => j.mision("mn6") }); }
      if (j.hechas >= 6) { L.push({ id: "placa", n: "Placa del ascensor", p: V(-5.8, 2.34, 0.75), pisa: [-4.9, 0.95], meta: () => j.va("mn7") && !j.pistas.includes("placa"), haz: async () => { j.corta(TOMA2.placa); await j.di([["camilo", "Última revisión, 12 de noviembre de 1999. Máximo noventa días.", "serio", { cam: "igual" }], ["genaro", "Entre esa fecha y hoy hay menos 36.161 días. El ascensor es del futuro. No lo puedo autorizar.", undefined, { cam: "igual" }]]); j.apunta("placa"); } });
        L.push({ id: "mn7", n: j.hechas >= 7 ? "Terminal del ascensor" : "Programar la revisión", p: V(-5.55, 1.56, 0.75), pisa: [-5.0, 0.75], mira: V(-5.9, 1.2, 0.75), meta: () => j.va("mn7") && j.hechas < 7 && j.pistas.includes("placa"), haz: () => j.mision("mn7") });
        L.push({ id: "ciudad", n: "La ciudad", p: V(0.5, 1.9, -2.8), pisa: [0.5, -1.9], haz: async () => { j.corta(TOMA2.ciudad); await j.di([["camilo", j.ya("fin") ? "Primero de enero. La ciudad amaneció en su sitio." : "Se ve Monserrate. Allá arriba también tienen reloj, y nadie lo está mirando.", "normal", { cam: "igual" }]]); } }); }
      L.push(ascP(j, V(-5.75, 1.6, -1.2), [-5.0, -1.2], j.hechas >= 6 ? "Sigue entre dos pisos. Se oye a doña Beatriz tararear la musiquita." : "Ni un bombillo. Este ascensor come de la corriente de aquí."));
      L.push({ id: "esc", n: "Escalera al hall", p: V(5.7, 1.6, 1.55), pisa: [5.25, 1.55], meta: () => !!j.rumbo && !j.tras("mn7"), haz: () => j.cruza("hall", -6.25, -0.75, Math.PI / 2, "metal") });
      L.push({ id: "escritorio", n: "Escritorio", p: V(0.4, 1.5, 0.5), pisa: [-0.75, 1.1], haz: () => j.piensa("Un cactus, una foto de un perro y una nota: «Volver a llamar a Gladys». Con fecha de 1997.") });
      L.push({ id: "escritorio2", n: "Cajón abierto", p: V(-2.9, 1.5, 0.5), pisa: [-1.7, 1.05], haz: () => j.piensa("Tres grapadoras y ninguna grapa. Así se empieza a entender una oficina.") });
      L.push({ id: "cito", n: "Citófono", p: V(-5.85, 1.8, -2.35), pisa: [-5.2, -2.35], haz: () => consejo(j) });
      return L;
    },
  },
  cabina: { piso: "Ascensor", tema: "ascensor", estado(J, c) { const j = pj(J); c.luz(LC.techo, j.hechas < 2 ? 0.42 : j.hechas < 7 ? 0.75 : 1, 0); c.luz(LC.emer, j.hechas < 2 ? 1.3 : 0, 0); c.luz(LC.amb, 1.1, 0); }, puntos: () => [] },
  piso4: {
    piso: "Piso 4", tema: (j) => (pj(j).tras("f31b") ? "noche" : "cuna"),
    estado(J, c) {
      const j = pj(J), rev = j.ya("revelada"); j.marca("fue.piso4"); c.parte("puertaG").rotation.y = rev ? -1.5 : 0; c.h.choques = c.h.choques.filter((q) => !(q as unknown as { g?: 1 }).g); if (!rev) { const q = [0.82, 0.25, 0.98, 1.35] as [number, number, number, number]; (q as unknown as { g: 1 }).g = 1; c.h.choques.push(q); } A2.cortina.hay = !rev || j.va("mn9") && !j.ya("levanta"); A2.piso4.pon("4"); A2.esperaT.pon(rev ? ["PENSIONES", "", "BIENVENIDA"] : ["PISO 4", "!MENOR DE EDAD", "SIN ACOMPAÑANTE", "EDAD: 0"]); A2.guardaT.pon(j.ya("reto.nacimientos") ? ["ROSALBA P.", "!EDAD: 99", "", "DISCULPE"] : ["ROSALBA P.", "!EDAD: 0"]); hojas(c, 0, "z"); j.luzMano = 0;
      if (!j.ya("fin") && (j.va("f31b") || (j.va("mn9") && !j.ya("levanta")))) { const p = j.lleva("rosalba", "piso4", 3.35, -0.75, 0.35, "duerme", "dormido"); p.fija(); }
      if (j.va("f31b")) j.lleva("beatriz", "piso4", -4.2, 0.2, 1.6, "quieto", "serio"); if (j.va("mn9")) { j.lleva("beatriz", "piso4", 2.1, 0.6, 1.2, "atras"); j.lleva("wilson", "piso4", 4.9, 0.9, -2.3, "cintura"); if (j.ya("levanta")) j.lleva("rosalba", "piso4", 3.5, 0.45, -0.5, "quieto", "alegre"); if (j.hechas < 9 && !j.ya("casos")) A2.pizarra.pon("FELIZ 2000", [["Uvas", "12", 0], ["Lentejas", "sí", 0], ["Maletas", "listas", 0]]); } else if (!j.tras("mn9")) A2.pizarra.pon("FELIZ 2000", [["Uvas", "12", 0], ["Lentejas", "sí", 0], ["Maletas", "listas", 0]]);
    },
    toca(J, c, _dt, t) { const j = pj(J), ros = j.gente.rosalba, sienta = c.gente.includes(ros) && /duerme|sentado/.test(ros.pose), a = sienta ? Math.sin(t * 1.7) * 0.085 : 0; c.parte("mecedora").rotation.x = a; ros.raiz.rotation.x = sienta ? a : 0; A2.cortina.pinta(t); c.parte("movil").rotation.y = t * 0.3; },
    puntos(J) {
      const j = pj(J), rev = j.ya("revelada"), L: Punto[] = [];
      if (!rev) {
        L.push({ id: "bolsa", n: "Bolsa en una silla", p: V(-2.3, 1.16, -2.4), pisa: [-2.3, -1.75], meta: () => !j.pistas.includes("tejido"), haz: async () => { j.corta(TOMA2.bolsa); await j.di([["camilo", "Una bolsa con lana amarilla. Un saquito a medio tejer, con las agujas puestas.", "normal", { cam: "igual" }], ["beatriz", "De recién nacido. Mire ese tamañito.", "tierno", { cam: "igual" }], ["camilo", "¿Y quién lo estaba tejiendo?", "serio", { cam: "igual" }]]); j.apunta("tejido"); } });
        L.push({ id: "cortina", n: "Una sombra en la cortina", p: V(0.78, 2.12, -1.4), pisa: [0.2, -1.4], meta: () => !j.pistas.includes("sombra"), haz: async () => { j.corta(TOMA2.cortina); await j.espera(1.2); await j.di([["camilo", "Alguien se está meciendo.", "sorpresa", { cam: "igual" }], ["genaro", "Le canto desde las once de la mañana. Dejó de llorar. Nunca empezó, en realidad.", undefined, { cam: "igual" }]]); j.apunta("sombra"); } });
        L.push({ id: "baston", n: "Algo recostado", p: V(-0.95, 1.3, -2.5), pisa: [-0.9, -1.7], haz: () => j.piensa("Un palo con la punta doblada. Parece un paraguas al que se le fue la tela.") });
        L.push({ id: "libro", n: "Libro de visitas", p: V(-5.35, 1.5, -2.3), pisa: [-5.2, -1.85], haz: () => j.lee(`<h2>PENSIONES · VISITAS DEL 31</h2><p class="maq">09:15  A. Triviño      carné\n09:50  J. Mahecha      reclamo\n10:42  Rosalba P.      <b>«lo mío»</b>\n\n12:00  CERRADO. FELIZ AÑO.</p><p>La de las 10:42 tiene una letra preciosa, de pluma. Ya nadie hace la R así.</p>`, "banda") });
        L.push({ id: "f31b", n: "Puerta de la guardería", p: V(0.78, 1.7, 0.8), pisa: [0.2, 0.85], meta: () => j.pistas.includes("tejido") && j.pistas.includes("sombra"), haz: async () => { const { firmaB } = await import("./escenas"); await firmaB(j); } });
      } else {
        if (j.va("mn9") && !j.pistas.includes("anios") && j.ya("act3")) L.push({ id: "anios", n: "Preguntar en qué año nacieron", p: V(3.4, 1.95, 0.5), pisa: [2.9, 1.3], meta: () => true, haz: async () => { const { anios } = await import("./escenas"); await anios(j); } });
        if (j.ya("act3") || j.hechas >= 9) L.push({ id: "mn9", n: j.hechas >= 9 ? "Terminal de la guardería" : "Programar las pruebas", p: V(1.62, 1.6, -2.7), pisa: [1.62, -1.95], mira: V(1.62, 1.3, -3), meta: () => j.va("mn9") && j.hechas < 9 && j.pistas.includes("anios"), haz: () => j.mision("mn9") });
        if (j.va("mn9") && j.hechas >= 9 && !j.ya("reto.nacimientos")) L.push({ id: "nac", n: "Arreglar la regla", p: V(3.28, 2.45, -2.9), pisa: [3.0, -1.7], meta: () => true, haz: () => j.reto("nacimientos") });
        L.push({ id: "oso", n: "Oso", p: V(3.45, 1.12, -2.6), pisa: [3.9, -1.7], haz: () => j.piensa("Un oso con un ojo de menos. Se llama «Propiedad del Banco».") });
        L.push({ id: "pasa", n: "", p: V(0.9, -5, 0.8), pisa: [99, 99], si: () => false, haz: () => {} });
      }
      L.push(ascP(j, V(-6.2, 1.6, -1.1), [-5.5, -1.1], "")); L.push({ id: "mata", n: "Mata de la sala", p: V(-0.1, 1.5, -2.5), pisa: [-0.35, -1.75], haz: () => j.piensa("Un helecho con tarjeta de empleado. Lleva aquí más años que el gerente.") }); L.push({ id: "cito", n: "Citófono", p: V(-6.35, 1.8, 0.6), pisa: [-5.75, 0.6], haz: () => consejo(j) });
      return L;
    },
  },
  boveda: {
    piso: "S2", tema: "boveda",
    estado(J, c) {
      const j = pj(J), ab = j.ya("boveda"); j.marca("fue.boveda"); c.parte("bov").rotation.y = ab ? -1.75 : 0; c.parte("timon").visible = !ab; c.h.choques = c.h.choques.filter((q) => !(q[0] === -1 && q[1] === -2.75)); if (!ab) c.h.choques.push([-1, -2.75, 1, -2.1]); c.luz(LB.oro, ab ? 1 : 0.2, 0); A2.ocho.pon(ab ? "19470712" : "", 0); A2.lotT.pon(j.hechas >= 10 ? ["LOTE LIMPIO", "!LAS MALAS, APARTE"] : ["LOTE DE LAS", "SUCURSALES", "!PROCESO CAIDO"]); A2.cuenta.forEach((p, i) => p.pon(j.hechas >= 10 ? ["3", "3"][i] : "0", i ? "MALAS" : "BUENAS")); for (let i = 0; i < 6; i++) { const q = c.parte(`cap${i}`); q.visible = j.hechas >= 10; if (q.visible) { const b = [0, 3, 5].includes(i), k = b ? [0, 3, 5].indexOf(i) : [1, 2, 4].indexOf(i); q.position.set((b ? -1.5 : -0.55) + (k - 1) * 0.22, 0.75, -5.98 + (k % 2) * 0.12); q.rotation.set(0, 0.5 + k, 0); } } hojas(c, 0, "z");
      if (j.va("mn10")) j.lleva("wilson", "boveda", ab ? 0.9 : 1.3, ab ? -4.9 : -0.9, ab ? -2.4 : 2.6, "atras", "normal");
    },
    puntos(J) {
      const j = pj(J), ab = j.ya("boveda"), L: Punto[] = [];
      if (!ab) L.push({ id: "ocho", n: "Combinación", p: V(2.35, 1.86, -2.2), pisa: [2.3, -1.55], meta: () => true, haz: async () => { j.corta(TOMA2.ocho); const ok = await combinacion(j, (t, m) => A2.ocho.pon(t, m ? 1 : 2)); if (!ok) return; A2.ocho.pon("19470712", 0); const { abreBoveda } = await import("./escenas"); await abreBoveda(j); } });
      else { L.push({ id: "tubos", n: "Cápsulas del tubo", p: V(-1.0, 1.5, -5.7), pisa: [-1.0, -5.05], meta: () => j.va("mn10") && !j.pistas.includes("lote"), haz: async () => { j.corta(TOMA2.tubos); await j.lee(`<h2>LOTE DE LAS SUCURSALES</h2><p class="maq">"31/12/99"\n"<b class="rojo">3l</b>/12/99"      una ele\n"15<b class="rojo">-</b>01<b class="rojo">-</b>00"      guiones\n"29/02/00"\n"<b class="rojo"> </b>"             vacía\n"02/01/00"</p><p>Con esfero: «Las digité yo. Estoy en la fiesta pero mentalmente estoy con ustedes. Nelly, Aguaclara.»</p>`, "banda", "lote"); } });
        L.push({ id: "mn10", n: j.hechas >= 10 ? "Terminal del lote" : "Programar el lote", p: V(0.55, 1.56, -6.05), pisa: [0.55, -5.25], mira: V(0.55, 1.2, -6.3), meta: () => j.va("mn10") && j.hechas < 10 && j.pistas.includes("lote"), haz: () => j.mision("mn10") }); L.push({ id: "cajitas", n: "Cajitas de seguridad", p: V(2.6, 1.7, -4.4), pisa: [2.1, -4.4], haz: () => j.piensa("Trescientas doce cajitas. En la 41 alguien guarda un buñuelo de 1996. Lo dice la etiqueta.") }); }
      L.push(ascP(j, V(-4.1, 1.6, 0.4), [-3.4, 0.4], "")); L.push({ id: "mesa", n: "Mesa del vigilante", p: V(3.4, 1.4, 1.3), pisa: [2.55, 1.3], haz: () => j.piensa("Crucigrama a medias. «Lo que se acaba esta noche, cinco letras.» Don Hernando puso SIGLO. El milenio se acaba el otro año, pero que nadie le diga.") }); L.push({ id: "cito", n: "Citófono", p: V(-3.0, 1.8, -2.2), pisa: [-2.95, -1.5], haz: () => consejo(j) });
      return L;
    },
  },
  azotea: {
    piso: "Azotea", tema: (j) => (j.ya("fin") ? "fiesta" : "azotea"),
    estado(J, c) {
      const j = pj(J); j.marca("fue.azotea"); A2.suc.est = A2.suc.est.map(() => (j.hechas >= 12 ? 2 : 1)); A2.suc.pinta(); A2.cieT.pon(j.hechas >= 12 ? ["CIERRE 1999", "!CUADRA"] : ["CIERRE DEL AÑO", "!CORTE: FALTA"]); c.luz(LZ.vol, 0, 0);
      if (j.va("mn12") || j.va("final")) { j.lleva("beatriz", "azotea", -2.5, -1.9, 0.9, "atras"); j.lleva("wilson", "azotea", 0.35, -1.5, -1.0, "cintura"); j.lleva("rosalba", "azotea", -3.2, -2.25, 0.75, "sentado", "alegre").fija(); }
    },
    toca(J, c, dt, t) { const j = pj(J), d = c.datos as { vol?: number; sig?: number }; A2.voladores.toca(dt); c.niv[LZ.vol].v = Math.max(0, c.niv[LZ.vol].v - dt * 1.3); c.niv[LZ.vol].meta = c.niv[LZ.vol].v; if (d.vol) { d.sig = (d.sig ?? 0) - dt; if (d.sig <= 0) { d.sig = (0.35 + Math.random() * 1.1) / d.vol; volador(c); } } sube(c, dt); void t; void j; },
    puntos(J) {
      const j = pj(J), L: Punto[] = [];
      L.push({ id: "radio", n: "Radio", p: V(-1.55, 1.36, -3.0), pisa: [-1.65, -2.25], meta: () => j.va("mn12") && !j.pistas.includes("legal"), haz: async () => { j.corta(TOMA2.mesaA); const ok = await radio(j); if (ok && !j.pistas.includes("legal")) { j.hora(23, 47, [23, 56]); await j.di([["beatriz", "Esa es. La hora legal. Para el cierre manda esa, no la de Genaro.", "serio", { cam: "amplia" }], ["genaro", "Me acojo. Corte: 31 de diciembre de 1999. Como número, 19991231.", undefined, { cam: "igual" }]]); j.apunta("legal"); } } });
      L.push({ id: "mn12", n: j.hechas >= 12 ? "Terminal del cierre" : "Programar el cierre", p: V(-0.75, 1.42, -3.0), pisa: [-0.75, -2.3], mira: V(-0.75, 1, -3.1), meta: () => j.va("mn12") && j.hechas < 12 && j.pistas.includes("legal"), haz: () => j.mision("mn12") });
      L.push({ id: "suc", n: "Tablero de sucursales", p: V(-0.3, 2.72, -3.8), pisa: [0.1, -2.2], haz: () => j.piensa(j.hechas >= 12 ? "Cuarenta en verde. Hasta Aguaclara." : "Un bombillo por sucursal. Aguaclara es la primera: comparte la planta eléctrica con una clínica.", j.hechas >= 12 ? "alegre" : "serio") });
      L.push({ id: "antena", n: "Antena", p: V(1.6, 1.9, -2.2), pisa: [1.6, -1.55], haz: () => j.piensa("Por aquí sale el cierre a las cuarenta sucursales. También coge un canal mexicano.") });
      L.push({ id: "neon", n: "Letrero del banco", p: V(-3.9, 2.5, -3.9), pisa: [-3.9, -3.3], haz: () => j.piensa("BANCO CAFETERO DEL SUR, pero por la espalda. Las letras miran a la calle. Desde aquí hay que leerlo al revés.") });
      L.push({ id: "tanque", n: "Tanque de agua", p: V(-5.0, 2.3, 1.5), pisa: [-4.2, 1.4], haz: () => j.piensa("Mil litros. Alguien pintó «AQUÍ ESTUVO NELLY». Con fecha de dos cifras, claro.") });
      L.push({ id: "asc", n: "Bajar", p: V(4.3, 1.6, -2.4), pisa: [3.7, -2.4], meta: () => !!j.rumbo, haz: () => ascensor(j) }); return L;
    },
  },
  fachada: { piso: "", tema: "portada", estado(_j, c) { c.luz(LT.reloj, 1, 0); }, puntos: () => [] },
};
interface Sube { t: number; p: V3; a: string; b: string; l: V3; n: number }
/** Los que van subiendo: dejan una raya de chispas y estallan arriba. */
function sube(c: Cuarto, dt: number) { const L = c.datos.suben as Sube[] | undefined; if (!L?.length) return; for (const s of L) { s.t -= dt; const y = Math.max(0, s.t); A2.voladores.echa([s.p[0] - y * 1.4 + (Math.random() - 0.5) * 0.08, s.p[1] - y * 15, s.p[2]], [(Math.random() - 0.5) * 0.5, -1.4, 0], "#ffdf9a", 0.34, 0.13, 2, 0.5); if (s.t <= 0) { A2.voladores.estalla(s.p, [s.a, s.b], s.n, 6.4, 1.9, 0.26); son("volador", 0.5 + Math.random() * 0.4); const f = AJUSTES.quieto ? 0.45 : 1.15; c.tinta(LZ.vol, s.l); c.niv[LZ.vol].v = Math.max(c.niv[LZ.vol].v, f); c.niv[LZ.vol].meta = c.niv[LZ.vol].v; } } c.datos.suben = L.filter((s) => s.t > 0); }
/** Un volador que sube, estalla y alumbra la azotea. */
export function volador(c: Cuarto, en?: V3, n = 84) {
  const P: [string, string, V3][] = [["#ffd24a", "#fff3b8", [1, 0.8, 0.4]], ["#ff4f88", "#ffb0cc", [1, 0.36, 0.56]], ["#58e0ff", "#d8f6ff", [0.4, 0.8, 1]], ["#8dff8d", "#e0ffe0", [0.5, 1, 0.56]], ["#ff8a3a", "#ffe0b0", [1, 0.56, 0.26]], ["#c89aff", "#f0e0ff", [0.76, 0.6, 1]]], [a, b, l] = P[Math.floor(Math.random() * P.length)], p: V3 = en ?? [-13 + Math.random() * 26, 9 + Math.random() * 9, -22 - Math.random() * 12];
  ((c.datos.suben ??= []) as Sube[]).push({ t: 0.5, p, a, b, l, n });
}
