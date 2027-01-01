// El sótano, objeto por objeto: qué se puede tocar, qué dice cada cosa y cómo se ve según vaya la noche.
import { son } from "../audio";
import type { V3 } from "../motor/base";
import type { Cuarto } from "../mundo/cuarto";
import { Letrero, Maestro, Ocupantes, Pantalla, Pasera, Placa, Tambores, enCrt, enRepisa } from "../mundo/aparatos";
import { COMPUTO, LUZ } from "../mundo/computo";
import { ARCHIVO, ESTANTES, LA, LP, PASILLO } from "../mundo/sotano";
import type { Juego, Lugar, Punto } from "../juego/nucleo";
import { T, type Partida } from "../juego/partida";
import { consejo, encuentraTaza, greca, wilsonEnArchivo } from "./comun";

export const A1 = {} as { term: Pantalla; tambores: Tambores; maestro: Maestro; relojT: Pantalla; ocup: Ocupantes; piso: Placa; pasera: Pasera; pasT: Pantalla; letrero: Letrero; archT: Pantalla };
COMPUTO.listo = (c) => { A1.term = enCrt(c, "term", -0.72, 0.765, 0.06, 0, 1.12); A1.tambores = new Tambores(c, [4.56, 1.5, -0.03], -Math.PI / 2); };
PASILLO.listo = (c) => { A1.maestro = new Maestro(c, [-4.3, 1.79, -1.3]); A1.relojT = enCrt(c, "relojT", -4.62, 0.94, -1.24, 0.12, 0.82); A1.ocup = new Ocupantes(c, [-0.97, 1.62, -1.47]); A1.piso = new Placa(c, "pisoAsc", [-2.2, 2.2, -1.36], 0.46); A1.pasera = new Pasera(c, [5.05, 1.49, -1.42]); A1.pasT = enRepisa(c, "pasT", 3.95, -1.5); };
ARCHIVO.listo = (c) => { A1.letrero = new Letrero(c, "letrero", [-1.7, 2.63, -0.08], 236, 3.7); A1.archT = enCrt(c, "archT", 2.75, 0.765, -1.5, 0, 1.05); };

const pj = (j: Juego) => j as Partida;
/** Ocupantes según la regla que tenga el edificio. */
export const ocupantes = (j: Partida) => A1.ocup.pon(j.tras("mn9") || j.ya("reto.nacimientos") ? [["BEATRIZ", "47", 0], ["WILSON", "49", 0], ["CAMILO", "19", 0], ["ROSALBA P.", "99", 0]] : j.hechas >= 2 ? [["BEATRIZ", "47", 0], ["WILSON", "49", 0], ["CAMILO", "19", 0], ["MENOR P. 4", "0", 2]] : [["BEATRIZ", "-52", 1], ["WILSON", "-50", 1], ["CAMILO", "-80", 1], ["MENOR P. 4", "0", 2]]);
export const TOMA = {
  puerta: T([2.35, 1.72, 1.1], [4.75, 1.22, -0.62], 42), term: T([-0.72, 1.24, 1.15], [-0.72, 1.04, 0.1], 33), tambores: T([3.5, 1.56, 0.02], [4.6, 1.49, -0.03], 32), impresora: T([1.0, 1.75, -1.55], [1.05, 1.0, -2.9], 36),
  maestro: T([-4.15, 1.62, 0.85], [-4.3, 1.5, -1.3], 42), ocup: T([-0.95, 1.6, -0.15], [-0.97, 1.6, -1.47], 36), pasillo: T([-5.6, 1.9, 1.3], [3.2, 1.05, -0.9], 46), fondo: T([-0.6, 1.75, 1.2], [5.4, 1.2, -0.7], 42), pases: T([4.6, 1.6, 0.9], [5.15, 1.32, -1.1], 46),
  archivo: T([1.4, 2.05, 3.7], [-1.3, 1.5, -0.7], 40), hueco: T([-1.05, 1.62, 1.05], [-1.2, 1.53, -1.0], 30), letrero: T([-1.7, 2.15, 1.9], [-1.7, 2.35, -0.3], 48),
};

/** Luces del sótano: antes del simulacro, apagón y después de la regla nueva. */
function sotano(j: Partida, c: Cuarto) {
  const ap = j.ya("apagon") && j.hechas < 2;
  if (c.d.id === "computo") { c.luz(LUZ.fluo, ap ? 0 : 1, 0); c.luz(LUZ.emer, ap ? 1.5 : 0, 0); c.luz(LUZ.amb, ap ? 1.05 : 1, 0); c.luz(LUZ.nav, ap ? 0.55 : 1, 0); c.luz(LUZ.nav2, ap ? 0.5 : 1, 0); c.luz(LUZ.pant, ap ? 1.2 : 1, 0); c.luz(LUZ.lamp, ap ? 0.55 : 1, 0); }
  if (c.d.id === "pasillo") { const f = j.ya("reto.limite") || j.tras("mn3"); c.luz(LP.a, ap ? 0 : 1, 0); c.luz(LP.b, f ? 1 : 0, 0); c.luz(LP.c, f ? 1 : 0, 0); c.luz(LP.emer, ap ? 1.15 : f ? 0 : 1.05, 0); c.luz(LP.amb, ap ? 1.35 : 1, 0); c.tinta(LP.amb, ap ? [0.36, 0.45, 0.58] : [0.62, 0.4, 0.34]); c.luz(LP.gas, ap ? 1.1 : 1, 0); }
  if (c.d.id === "archivo") { const f = j.hechas >= 3; c.luz(LA.bomb, f ? 1 : 0.5, 0); c.luz(LA.emer, f ? 0 : 0.5, 0); }
  j.luzMano = ap || (c.d.id === "pasillo" && !j.ya("reto.limite") && !j.tras("mn3")) ? 1.15 : 0;
}
const V = (x: number, y: number, z: number): V3 => [x, y, z];

export const SALAS1: Record<string, Lugar> = {
  computo: {
    piso: "Sótano", tema: (j) => (j.ya("apagon") && j.hechas < 2 ? "apagon" : "sotano"),
    estado(J, c) {
      const j = pj(J); sotano(j, c); const ap = j.ya("apagon"), ab = j.hechas >= 1; const h = c.parte("hoja"); h.rotation.y = ab ? 1.35 : ap ? 0 : 0.9; A1.tambores.v = ab ? [1, 1, 0] : [31, 12, 99]; A1.tambores.malo = ap && !ab ? [null, null, null] : [null, null, null]; A1.tambores.verde = !ap || ab; A1.tambores.pinta();
      A1.term.pon(!ap ? ["RELOJ DE PRUEBAS", "!31/12/99  23:59", "", "ENTER PARA SIMULAR", "LA MEDIANOCHE"] : j.hechas >= 2 ? ["HOY: 01/01/2000", "!ESTE SI", "", "RUTINAS: " + j.hechas + " DE 12"] : ["HOY: 01/01/1900", "!LUNES, FESTIVO", "", "PUERTAS CERRADAS"]);
      c.parte("tazaN").visible = false; J.relojes();
    },
    puntos(J) {
      const j = pj(J), ap = j.ya("apagon"), L: Punto[] = [];
      if (!ap) L.push({ id: "enter", n: "Terminal de la mesa", p: V(-0.72, 1.36, 0.1), pisa: [-0.3, 1.02], mira: V(-0.72, 1, 0), meta: () => true, haz: async () => { j.corta(TOMA.term); await j.espera(0.4); const k = await j.ui.opciones(["Pulsar Enter", "Todavía no"], "Son casi las seis. El reloj de pruebas espera."); if (k === 0) j.marca("enter"); } });
      else if (j.hechas < 1) L.push({ id: "mn1", n: "Programar la puerta", p: V(-0.72, 1.36, 0.1), pisa: [-0.3, 1.02], mira: V(-0.72, 1, 0), meta: () => j.pistas.includes("pase") && j.pistas.includes("hoja"), haz: () => j.mision("mn1") });
      else L.push({ id: "mn1", n: "Terminal de la puerta", p: V(-0.72, 1.36, 0.1), pisa: [-0.3, 1.02], haz: () => j.mision("mn1") });
      if (ap) L.push({ id: "tambores", n: "Tambores de la puerta", p: V(4.4, 1.86, -0.03), pisa: [3.8, -0.03], meta: () => j.hechas < 1 && !j.ya("vio.tambores"), haz: async () => { j.corta(TOMA.tambores); if (j.hechas >= 1) { await j.piensa("Uno, uno, cero. La puerta quedó convencida.", "alegre"); return; } await j.di([["camilo", "Día, mes y año. Están trabados.", "serio", { cam: "igual" }], ["genaro", "Esta puerta pide tres números. Por el cable le llega un solo texto.", undefined, { cam: "igual" }]], { deja: true }); await j.predice("texto", async () => { j.corta(TOMA.tambores); await j.espera(0.3); A1.tambores.malo = ["051", null, null]; A1.tambores.pinta(); son("traba"); await j.espera(1); }); await j.di([["camilo", "Si le mando texto, se atora. Tengo que darle números.", "normal", { cam: "igual" }]]); j.marca("vio.tambores"); } });
      if (ap) L.push({ id: "hoja", n: "Lo que imprimió la máquina", p: V(1.05, 1.34, -2.6), pisa: [1.05, -1.95], mira: V(1.05, 1, -2.9), meta: () => j.hechas < 1 && j.ya("vio.tambores") && !j.pistas.includes("hoja"), haz: async () => { j.corta(TOMA.impresora); await j.espera(0.3); await j.lee(`<h2>BANCO CAFETERO DEL SUR</h2><p class="maq">FECHA DE HOY      01/01/00\nAÑO COMPLETO      1900\nDÍA               LUNES, FESTIVO\nESTADO            EDIFICIO SIN INAUGURAR\n\nSE RUEGA DESALOJAR HASTA 1962.</p>`, "banda", "hoja"); if (j.hechas < 1) await j.piensa("01/01/00. Así escribe la máquina la fecha de hoy.", "serio"); } });
      L.push({ id: "pase", n: "Tu pase", p: V(2.45, 1.16, 0.0), pisa: [3.05, 0.25], mira: V(2.2, 0.8, 0.1), meta: () => ap && j.hechas < 1 && j.ya("vio.tambores") && !j.pistas.includes("pase"), si: () => !j.tiene("pase"), haz: async () => { await j.lee(`<h2>PASE DE PRACTICANTE</h2><p>Camilo Rojas, 19 años<br>Motivo: contar monitores<br>Entrada: <b>31/12/99</b></p><p style="font-size:16px;margin-top:10px">Detrás dice: «Si encuentra este pase, devuélvalo. Si encuentra al practicante, también.»</p>`, "", "pase", "Guardarlo"); await j.recibe("pase"); } });
      L.push({ id: "monitores", n: "Monitores por contar", p: V(-3.6, 1.9, -0.6), pisa: [-2.95, -0.35], haz: async () => { const n = +(j.ex.mon ?? "0"); j.ex.mon = String(n + 1); const t = ["Uno, dos, tres... treinta y siete. Me paga el banco por hora, así que voy despacio.", "Treinta y seis. Antes eran treinta y siete. Alguien se llevó uno o yo no sé contar.", "Treinta y siete otra vez. Voy a poner que son «como treinta y siete»."]; await j.piensa(j.ya("fin") ? "Treinta y siete. Listo el inventario. Un año me tomó, si uno cuenta desde anoche." : t[n % 3], n % 3 === 1 ? "preocupado" : "normal"); if (j.ya("fin")) j.marca("inventario"); } });
      L.push({ id: "nebula", n: "Cajas de Nébula", p: V(-3.9, 1.26, 1.45), pisa: [-2.75, 1.3], mira: V(-4, 0.6, 1.4), haz: () => encuentraTaza(j) });
      L.push({ id: "greca", n: "La greca", p: V(3.85, 1.52, 2.35), pisa: [3.12, 2.3], haz: () => greca(j) });
      L.push({ id: "radio", n: "Radio", p: V(2.45, 1.82, -3.0), pisa: [2.35, -2.35], haz: async () => { son("dial"); await j.piensa(ap && j.hechas < 2 ? "Sin luz suena igual: tiene pilas. Un villancico a media velocidad. Da más miedo que el silencio." : "«Y ahora, el villancico número treinta y uno de la noche.» La gente lleva la cuenta.", ap && j.hechas < 2 ? "preocupado" : "normal"); } });
      L.push({ id: "racks", n: "El computador grande", p: V(-2.24, 1.9, -2.6), pisa: [-2.2, -2.2], haz: () => j.di([["camilo", ap ? "Sigue prendido. Es lo único que no se asustó." : "Ocupa media sala y guarda menos que un disquete de los míos. Pero tiene luces.", "normal", { cam: "amplia" }]]) });
      L.push({ id: "cal", n: "Calendario", p: V(1.75, 2.06, -3.3), pisa: [1.75, -2.2], haz: () => j.piensa("Diciembre de 1999. El de enero lo mandaron hacer, pero llegó con un solo mes impreso: dice «por confirmar».") });
      if (ap) L.push({ id: "cito", n: "Citófono", p: V(4.45, 1.72, 0.56), pisa: [3.85, 0.62], haz: () => consejo(j) });
      if (ap) L.push({ id: "sale", n: j.hechas >= 1 ? "Salir al pasillo" : "Puerta cerrada", p: V(4.45, 1.3, -0.98), pisa: [3.95, -0.98], meta: () => j.hechas >= 1 && !!j.rumbo, haz: async () => { if (j.hechas < 1) { son("traba"); await j.piensa(j.ya("vio.tambores") ? "Cerrada. Los tambores mandan." : "Cerrada. Al lado hay tres tambores con números.", "preocupado"); return; } await j.cruza("pasillo", -6.1, 0.55, Math.PI / 2); } });
      return L;
    },
  },
  pasillo: {
    piso: "Sótano", tema: (j) => (j.hechas < 2 ? "apagon" : "sotano"),
    estado(J, c) {
      const j = pj(J); j.marca("fue.pasillo"); sotano(j, c); const m = A1.maestro, si = j.hechas >= 2; m.dia = si ? "SÁBADO" : "LUNES"; m.anio = si ? "2000" : "1900"; m.q = 1; m.ant = ""; m.mal = false; m.pinta(); ocupantes(j); A1.relojT.pon(si ? ["ANIOCOMPLETO", "!PRACTICANTE 18:52", "", "HOY: 01/01/2000"] : ["RELOJ MAESTRO", "!AÑO = 1900 + AA", "", "HOY: 01/01/1900"]); A1.piso.pon(j.hechas >= 7 ? "S" : "1", j.hechas >= 7 ? "" : "DETENIDO"); A1.pasera.est = A1.pasera.est.map(() => (j.hechas >= 4 ? 2 : 1)); A1.pasera.pinta(); A1.pasT.pon(j.hechas >= 4 ? ["PASES AL DIA", "", "TORNIQUETE LIBRE"] : ["CONTROL DE PASES", "!TODOS VENCIDOS"]);
      const r = c.parte("reja"); r.position.x = j.hechas >= 3 || j.ya("reto.limite") || j.tras("mn2") && j.ya("reto.limite") ? 2.58 : 1.25; c.parte("hojaC").rotation.y = -1.3; if (j.va("mn4")) j.lleva("wilson", "pasillo", 4.55, 0.55, -2.2, "atras", "serio");
    },
    puntos(J) {
      const j = pj(J), L: Punto[] = [], si = j.hechas >= 2, lim = j.ya("reto.limite") || j.hechas >= 3;
      L.push({ id: "computo", n: "Sala de cómputo", p: V(-6.75, 1.3, 0.55), pisa: [-6.3, 0.55], meta: () => j.rumbo === "computo", haz: () => j.cruza("computo", 3.7, -0.98, -Math.PI / 2) });
      L.push({ id: "mn2", n: si ? "Terminal del reloj" : "Programar el reloj", p: V(-4.62, 1.36, -1.1), pisa: [-4.55, -0.66], mira: V(-4.5, 1.2, -1.3), meta: () => !si && j.pistas.includes("nota84") && j.pistas.includes("edades"), haz: () => j.mision("mn2") });
      if (j.ya("fin")) L.push({ id: "tapa", n: j.ya("nota2050") ? "Tapa del reloj" : "Dejar una nota en el reloj", p: V(-3.85, 1.22, -1.12), pisa: [-3.75, -0.66], meta: () => !j.ya("nota2050"), haz: async () => { const mia = (j.st.data.drafts.mn2 ?? "").split("\n").find((l) => /<|>/.test(l))?.trim() ?? "if (aa <= 49)"; await j.lee(`<h2>MANTENIMIENTO DEL RELOJ</h2><p class="maq">1-ENE-2000, 1:10 A. M.\n\nESTO PARTE EL SIGLO EN DOS:\n  <b class="rojo">${mia.replace(/</g, "&lt;").slice(0, 40)}</b>\nALCANZA HASTA EL 2049.\n\nSI LO LEE EL PRACTICANTE DEL 2050:\nCUATRO CIFRAS, AUNQUE CUESTE MAS.\nY PRUEBELO CON LA PERSONA MAS VIEJA\nQUE CONOZCA.   C.</p><p>La puse encima de la de don Wilson, con la misma cinta.</p>`, "banda"); if (!j.ya("nota2050")) { j.marca("nota2050"); son("objeto"); j.ui.aviso("**Secreto encontrado.** La nota queda para el 2050.", 5); } } });
      else L.push({ id: "tapa", n: "Tapa del reloj", p: V(-3.85, 1.22, -1.12), pisa: [-3.75, -0.66], meta: () => !si && !j.pistas.includes("nota84"), haz: () => j.lee(`<h2>MANTENIMIENTO DEL RELOJ</h2><p class="maq">14-MAR-84\nEL AÑO ES 1900 MAS LAS DOS CIFRAS.\nSE AHORRAN DOS COLUMNAS POR FECHA.\n\nSI UN DIA TOCA PARTIR EL SIGLO:\n  DEL 00 AL 49 ... 2000\n  DEL 50 AL 99 ... 1900\n\nPREGUNTAR OTRA VEZ EN 1999.  W.</p>`, "banda", "nota84") });
      L.push({ id: "ocup", n: "Lista de ocupantes", p: V(-0.97, 2.02, -1.4), pisa: [-0.97, -0.5], meta: () => !si && !j.pistas.includes("edades"), haz: async () => { j.corta(TOMA.ocup); await j.espera(0.5); if (!si) { await j.di([["camilo", "Doña Beatriz, cincuenta y dos años bajo cero. Yo, ochenta bajo cero.", "sorpresa", { cam: "igual" }], ["genaro", "1900 menos 1980. La cuenta cuadra.", undefined, { cam: "igual" }], ["camilo", "¿Y ese menor del piso 4?", "serio", { cam: "igual" }], ["genaro", "Edad: 0 años. Sin acompañante. Ya he avisado once veces.", undefined, { cam: "igual" }]]); j.apunta("edades"); } else await j.di([["camilo", j.tras("mn9") ? "Doña Rosalba P., 99. Ahora sí." : "Todos con su edad. Y el menor, en cero.", "serio", { cam: "igual" }]]); } });
      L.push({ id: "asc", n: "Ascensor", p: V(-2.2, 1.5, -1.3), pisa: [-2.2, -0.8], meta: () => j.tras("mn7") && !!j.rumbo && j.rumbo !== "archivo" && j.rumbo !== "computo", haz: async () => { if (j.tras("mn7")) { const { ascensor } = await import("./comun"); await ascensor(j); return; } j.remoto.beatriz ??= { sala: "cabina", toma: T([0.2, 1.52, 1.75], [0, 1.4, -0.1], 30) }; await j.di([["camilo", "¿Doña Beatriz? ¿Me oye por el hueco?", "normal", { cam: "amplia" }], ["beatriz", "Lo oigo por el hueco y por el citófono. Con uno basta, mijo.", "serio"]]); } });
      L.push({ id: "gaseosa", n: "Máquina de Kolita", p: V(-0.25, 1.98, -0.8), pisa: [-0.2, -0.45], haz: () => j.piensa(j.ya("fin") ? "«Kolita: seiscientos pesos.» Echo la moneda de cincuenta. La devuelve. Año nuevo, máquina igual." : si ? "«Kolita: seiscientos pesos.» Tengo una moneda de cincuenta y una esperanza." : "«La Kolita se inventa en 1952. Vuelva entonces.» Le hicieron el mismo cable a todo.", si ? "normal" : "sorpresa") });
      if (!lim) L.push({ id: "limite", n: "Luces del fondo", p: V(3.95, 1.56, -1.2), pisa: [3.95, -0.62], mira: V(3.95, 1.2, -1.4), si: () => si, meta: () => si && j.ya("vio.reja"), haz: async () => { if (!j.ya("vio.luces")) { j.corta(TOMA.fondo); await j.di([["genaro", "Las luces del fondo están fuera de garantía. Se venció en 1949.", undefined, { cam: "igual" }], ["camilo", "La etiqueta dice «garantía hasta el 49».", "serio", { cam: "igual" }], ["genaro", "Eso dije.", undefined, { cam: "igual" }], ["wilson", "Esa copia de la regla la hice yo, de afán. Revise el límite, joven.", "serio"]]); j.marca("vio.luces"); } await j.reto("limite"); } });
      L.push({ id: "reja", n: lim ? "Entrar al archivo" : "Reja del archivo", p: V(1.25, 1.5, -1.3), pisa: [1.25, -0.85], meta: () => (si && j.hechas < 3 && !lim && !j.ya("vio.reja")) || j.rumbo === "archivo", haz: async () => { if (!lim) { son("traba"); await j.di([["genaro", "La reja abre sola cuando hay luz. Norma contra incendios de 1977.", undefined, { cam: "igual" }], ["camilo", si ? "Y las luces del fondo siguen apagadas. El tablero está al lado de los pases." : "Primero el reloj. Sin hora no hay luz, y sin luz no hay reja.", "serio", { cam: "amplia" }]]); if (si) { j.marca("vio.reja"); j.meta = "Prende las **luces del fondo**. La terminal está en la pared, pasando la reja."; } return; } await j.cruza("archivo", 4.3, 1.3, -Math.PI / 2, "metal"); } });
      L.push({ id: "aviso", n: "Aviso", p: V(3.1, 0.86, -0.85), pisa: [2.75, -0.35], haz: () => j.piensa("«Piso mojado.» Está seco desde el lunes. El aviso vive aquí.") });
      if (si) L.push({ id: "pasera", n: "Tablero de pases", p: V(5.05, 2.1, -1.35), pisa: [5.05, -0.62], si: () => lim, meta: () => j.va("mn4") && !j.pistas.includes("pases"), haz: async () => { j.corta(TOMA.pases); await j.espera(0.4); if (j.hechas >= 4) { await j.piensa("Todos en verde. El 00 también.", "normal"); return; } await j.di([["camilo", "Todos en rojo. El mío vence el `05/01/00` y entré el `31/12/99`.", "serio", { cam: "igual" }], ["genaro", "`05/01/00` va antes que `31/12/99`. El cero va antes que el tres. Su pase venció antes de usarse.", undefined, { cam: "igual" }]], { deja: true }); j.apunta("pases"); await j.predice("orden"); await j.di([["camilo", "¿Y este de abajo? Visita 00. Entró a las 10:42 de la mañana, a Pensiones.", "sorpresa", { cam: T([5.3, 1.42, -0.55], [5.48, 1.22, -1.42], 26) }], ["wilson", "No marcó la salida. A todos se les olvida.", "normal", { cam: "igual" }]]); j.apunta("pase00"); } });
      if (lim) L.push({ id: "mn4", n: j.hechas >= 4 ? "Terminal de pases" : "Programar los pases", p: V(3.95, 1.56, -1.2), pisa: [3.95, -0.62], mira: V(3.95, 1.2, -1.4), meta: () => j.va("mn4") && j.hechas < 4 && j.pistas.includes("pases"), si: () => j.hechas >= 3, haz: () => j.mision("mn4") });
      L.push({ id: "torn", n: j.hechas >= 4 ? "Subir al hall" : "Torniquete", p: V(5.95, 1.35, 0.2), pisa: [5.45, 0.2], si: () => lim, meta: () => j.tras("f31a") && !j.tras("mn7") && !!j.rumbo, haz: async () => { if (!j.tras("f31a")) { son("traba"); await j.genaro(j.hechas >= 4 ? "Falta el informe. Sin informe no pasó." : "Pase vencido. Vuelva cuando no lo esté."); return; } son("torniquete"); void j.tween(0.7, (k) => { j.sala.parte("torniquete").rotation.z = (k * Math.PI * 2) / 3; }); await j.ve(j.yo, 6.7, 0.2, Math.PI / 2, 2); await j.cruza("hall", -6.3, 2.95, Math.PI / 2, "vidrio"); } });
      L.push({ id: "cito", n: "Citófono", p: V(2.1, 1.72, -1.4), pisa: [2.1, -0.75], haz: () => consejo(j) });
      return L;
    },
  },
  archivo: {
    piso: "Archivo", tema: "archivo",
    estado(J, c) {
      const j = pj(J), ya = j.hechas >= 3; sotano(j, c); ESTANTES.forEach((z, i) => (c.parte(`e${i}`).position.z = ya && i === 0 ? z + 0.95 : z)); c.h.choques = c.h.choques.filter((q) => !(q as unknown as { est?: boolean }).est); const ch = ya ? [-3.95, 0.05, 0.55, 0.75] : null; if (ch) { (ch as unknown as { est: boolean }).est = true; c.h.choques.push(ch as [number, number, number, number]); }
      if (ya) A1.letrero.pon("05/01/2000 ESTANTE 85", "1985 EXTRACTOS Y CUENTAS"); else A1.letrero.pon("5/1/2000   ESTANTE 85", "1984 EXTR CTOS Y CU NTAS"); A1.letrero.pinta(true, ya ? [] : [8, 9]); A1.archT.pon(ya ? ["LETRERO EN REGLA", "", "ESTANTES LIBRES"] : ["LETRERO", "!5/1/2000", "", "FALTAN COLUMNAS"]);
      if (!ya && j.ya("apagon")) wilsonEnArchivo(j);
    },
    puntos(J) {
      const j = pj(J), ya = j.hechas >= 3, L: Punto[] = [];
      L.push({ id: "sale", n: "Salir al pasillo", p: V(4.75, 1.4, 1.3), pisa: [4.3, 1.3], meta: () => !!j.rumbo, haz: () => j.cruza("pasillo", 1.25, -0.7, 0) });
      if (!ya) L.push({ id: "wilson", n: "Wilson", p: V(-1.2, 2.0, -0.3), pisa: [-1.2, 0.35], haz: () => j.di([["wilson", j.pistas.includes("diez") ? "¿Ya contó los espacios? Diez, joven. Como los dedos." : "La medida está en la etiqueta del estante, la de la punta. La escribí yo, con buena letra.", "serio", { cam: TOMA.hueco }]]) });
      if (ya && j.sala.gente.includes(j.gente.wilson)) L.push({ id: "wilson", n: "Wilson", p: V(3.72, 1.78, -2.6), pisa: [4.42, -1.5], mira: V(3.72, 1.3, -2.62), haz: () => j.di([["wilson", ["Aquí estoy, joven. El reloj maestro no se ha devuelto.", "Lo oigo por el citófono. Usted habla duro cuando se asusta.", "Busque la tarjeta del 84 si se pierde. Ahí está todo, incluido el error."][+(j.ex.wil ?? "0") % 3], "normal"]], { con: "camilo" }).then(() => { j.ex.wil = String(+(j.ex.wil ?? "0") + 1); }) });
      L.push({ id: "etiqueta", n: "Etiqueta del estante", p: V(0.62, 1.95, -0.5), pisa: [1.0, -0.15], si: () => !ya || !j.pistas.includes("diez"), meta: () => !ya && !j.pistas.includes("diez"), haz: () => j.lee(`<h2>ESTANTES RODANTES</h2><p class="maq">EL LETRERO LEE POR COLUMNAS\n\n  05/01/2000\n  1234567890\n\nDIA EN DOS. MES EN DOS. AÑO EN CUATRO.\nDIEZ ESPACIOS CONTADOS. NI UNO MENOS.</p>`, "banda", "diez") });
      L.push({ id: "mn3", n: ya ? "Terminal del letrero" : "Programar el letrero", p: V(2.75, 1.34, -1.35), pisa: [3.2, -0.62], mira: V(2.75, 1, -1.5), meta: () => !ya && j.pistas.includes("diez"), haz: () => j.mision("mn3") });
      L.push({ id: "fichas", n: "Ficheros", p: V(-4.35, 1.66, 1.2), pisa: [-3.75, 1.2], haz: () => j.piensa("Gavetas de tarjetas perforadas. Cada una es una línea. Si se te caen, el programa queda en otro orden y a veces mejora.") });
      L.push({ id: "carrito", n: "Carrito", p: V(0.95, 1.05, 1.55), pisa: [1.7, 1.75], haz: () => j.piensa("Tarjetas de 1984, amarradas con caucho. La de encima dice «no botar». La de abajo dice «en serio».") });
      L.push({ id: "extractos", n: "Cajas de extractos", p: V(1.15, 1.05, -2.6), pisa: [1.3, -2.05], haz: () => j.piensa("Extractos de 1985. «Retiro: dos mil pesos. Concepto: pollo asado.» La historia del país.") });
      L.push({ id: "cito", n: "Citófono", p: V(3.9, 1.72, -3.1), pisa: [3.95, -2.5], haz: () => consejo(j) });
      return L;
    },
  },
};
