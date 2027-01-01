// Las doce misiones vistas desde el edificio: qué datos hacen falta y qué se mueve con lo que conteste el código.
import type { Veredicto } from "../codigo/corrige";
import { sonda } from "../codigo/corrige";
import { cierraBien } from "../codigo/retos";
import { son } from "../audio";
import { suave } from "../motor/base";
import { LUZ } from "../mundo/computo";
import { LO } from "../mundo/hall";
import { LA, LP } from "../mundo/sotano";
import type { Mision, Partida, RetoSala } from "../juego/partida";
import { A1, TOMA } from "./salas1";
import { A2, TOMA2, hojas } from "./salas2";

const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x), dos = (n: number) => String(n).padStart(2, "0"), lista = (v: Veredicto, i = 0): unknown[] | null => { const p = v.outs[i]?.values?.__probe; return Array.isArray(p) ? (p as unknown[]) : null; };
const dice = (x: unknown) => (x === undefined ? "?" : typeof x === "string" ? x : num(x) ? String(x) : Number.isNaN(x as number) ? "NaN" : String(x));
/** No llegó nada: el aparato hace el amago y se queda donde estaba. */
async function amago(j: Partida) { son("traba"); j.temblor = 0.012; await j.espera(0.28); j.temblor = 0; await j.espera(0.25); }
const bis = (a: number) => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;

export const MISIONES: Record<string, Mision> = {
  mn1: {
    toma: TOMA.puerta, rotulo: "Puerta del sótano", pide: [["pase", "Me falta una fecha de ejemplo. El practicante tiene un pase, y lo dejó por ahí."], ["hoja", "Me falta la fecha de hoy. La impresora ya la escribió."]],
    datos: () => [{ t: "Tu pase", x: "`31/12/99`" }, { t: "La hoja de las seis", x: "`01/01/00`" }, { t: "Los tambores", x: "Día, mes y año, en ese orden. Solo giran con números." }],
    async efecto(j, v) {
      const t = A1.tambores, K = ["dia", "mes", "anio"]; t.verde = false; t.malo = [null, null, null]; if (!v.outs.length) return amago(j);
      for (const i of [0, 1]) {
        const o = v.outs[i]?.values; if (!o) break; const q = K.map((k) => o[k]), de = [...t.v], a = q.map((x, k) => (num(x) ? de[k] + ((((x - de[k]) % 100) + 100) % 100 || 100) : de[k])); son("tambor");
        await j.tween(1.15, (k) => { t.v = de.map((d, n) => d + (a[n] - d) * Math.min(1, k * (1.25 - n * 0.1))); t.pinta(); }); t.v = q.map((x, k) => (num(x) ? ((x % 100) + 100) % 100 : de[k] % 100)); t.malo = q.map((x) => (num(x) ? null : dice(x))); t.pinta(); if (q.some((x) => !num(x))) { await amago(j); return; } son("tope"); await j.espera(0.4);
      }
      if (!v.bien) return amago(j); t.verde = true; t.pinta(); son("bien"); await j.espera(0.35); son("puerta"); const h = j.sala.parte("hoja"); await j.tween(1.5, (k) => { h.rotation.y = 1.35 * k; }); j.sala.luz(LUZ.emer, 1.2, 0.4);
    },
  },
  mn2: {
    toma: TOMA.maestro, rotulo: "Reloj maestro", pide: [["nota84", "No sé dónde partir el siglo. El señor Wilson lo dejó escrito en la tapa del reloj."], ["edades", "Antes de tocar el reloj, mire la lista de ocupantes. Verá el daño."]],
    datos: () => [{ t: "La nota de Wilson", x: "Del `00` al `49`: 2000. Del `50` al `99`: 1900." }, { t: "Lo que hace hoy", x: "`1900 + aa`, siempre." }],
    async efecto(j, v) {
      const m = A1.maestro, p = lista(v), xs = [99, 0, 49, 50, 5], W = [1999, 2000, 2049, 1950, 2005]; if (!p) return amago(j); const gira = async (dia: string, fecha: string, anio: string, mal: boolean) => { m.ant = m.anio.padEnd(4, " "); m.dia = dia; m.fecha = fecha; m.anio = anio; m.mal = mal; son("ficha"); await j.tween(0.3, (k) => { m.q = k; m.pinta(); }, (k) => k); m.ant = ""; m.q = 1; m.pinta(); };
      for (let k = 0; k < xs.length; k++) { const ok = p[k] === W[k]; await gira(`AÑO ${dos(xs[k])}`, "ES", num(p[k]) ? String(p[k]).slice(0, 4).padStart(4, " ") : "????", !ok); await j.espera(ok ? 0.34 : 0.9); if (!ok) { await amago(j); return; } }
      await gira("SÁBADO", "1 ENE", "2000", false); son("campana"); A1.relojT.pon(["ANIOCOMPLETO", "!PRACTICANTE 18:52", "", "HOY: 01/01/2000"]); await j.espera(0.35); son("prende"); const c = j.sala; c.luz(LP.a, 1, 0.5, 1.2); c.luz(LP.amb, 1, 0.5); c.luz(LP.gas, 1, 0.4); await j.tween(0.5, (k) => { j.luzMano = 1.15 * (1 - k); }); await j.espera(0.7);
    },
    async despues(j) { j.corta(TOMA.ocup); await j.espera(0.4); A1.ocup.pon([["BEATRIZ", "47", 0], ["WILSON", "49", 0], ["CAMILO", "19", 0], ["MENOR P. 4", "0", 2]]); son("tic"); await j.espera(0.5); await j.di([["camilo", "Cuarenta y siete, cuarenta y nueve y diecinueve. Volvimos.", "alegre", { cam: "igual" }], ["camilo", "El menor del piso 4 sigue en cero.", "serio", { cam: "igual" }], ["genaro", "Con su regla también da cero. Sigue solo. Le voy a cantar algo.", undefined, { cam: "igual" }]], { deja: true }); j.apunta("menor"); },
  },
  mn3: {
    toma: TOMA.archivo, rotulo: "Estantes rodantes", pide: [["diez", "El letrero lee por columnas. La medida está en la etiqueta del estante."]],
    datos: () => [{ t: "La etiqueta", x: "`05/01/2000`. Diez espacios: dos, dos y cuatro, más las barras." }, { t: "Lo que llega hoy", x: "`5/1/2000`. Ocho espacios." }],
    async efecto(j, v) {
      const L = A1.letrero, p = lista(v), C = [["05/01/2000", "85"], ["31/12/1999", "84"], ["09/09/1999", "83"]]; if (!p) return amago(j);
      for (let k = 0; k < 3; k++) { const r = dice(p[k]).slice(0, 15), w = C[k][0], malas = [...w].map((c, i) => (r[i] === c ? -1 : i)).filter((i) => i >= 0); for (let i = 1; i <= Math.max(10, r.length); i++) { L.ls = [r.slice(0, i) + (i >= Math.max(10, r.length) ? ` ESTANTE ${C[k][1]}` : ""), "LEYENDO COLUMNAS"]; L.pinta(true, malas.filter((q) => q < i)); son("tic", 0.6); await j.espera(0.045); } if (malas.length || r.length !== 10) { L.ls[1] = "ESTANTE DESCONOCIDO"; L.pinta(true, malas); await amago(j); await j.espera(0.4); return; } await j.espera(0.35); }
      if (!v.bien) return; L.ls[1] = "ABRIENDO 84 Y 85"; L.pinta(true); son("bien"); const c = j.sala, e = c.parte("e0"), z = e.position.z; c.luz(LA.bomb, 1, 0.5, 0.8); c.luz(LA.emer, 0, 0.6); son("estante"); j.temblor = 0.006; const W = j.gente.wilson, alto = W.pos.y; await j.tween(2, (k) => { e.position.z = z + 0.95 * k; W.pos.y = alto * (1 - k); }); j.temblor = 0; son("cierra"); j.gente.wilson.ponPose("atras", "alegre");
    },
    async despues(j) { const W = j.gente.wilson, Y = j.yo; await j.negro(1, 0.2); W.pon(1.32, 0.72, Math.PI / 2); W.ponPose("quieto", "normal").fija(); Y.pon(2.26, 0.72, -Math.PI / 2); await j.negro(0, 0.25); await j.di([["wilson", "Tome. Esta es la tarjeta original, la del 14 de marzo del 84. Guárdela, que de esto ya no hacen.", "normal", { lleva: "tarjeta" }]], { con: "camilo", deja: true }); await j.pasa(W, Y, "tarjeta", { queda: true }); await j.di([["camilo", "¿Cada hueco es una letra?", "sorpresa"], ["wilson", "Cada hueco es una tarde de mi vida.", "serio"]], { con: "wilson", deja: true }); Y.toma(null); await j.recibe("tarjeta"); },
  },
  mn4: {
    toma: TOMA.pases, rotulo: "Tablero de pases", pide: [["pases", "El tablero de pases está a su derecha. Mírelo antes de discutir con él."]],
    datos: () => [{ t: "Tu pase", x: "Entraste el `31/12/99`. Vence el `05/01/00`." }, { t: "Lo que hace hoy", x: "Compara los textos letra por letra." }, { t: "Lo que pide Wilson", x: "Un número: año, mes y día. `19991231`." }],
    async efecto(j, v) {
      const p = lista(v), C = ["31/12/99", "01/01/00", "05/01/00", "15/06/87"], W = [19991231, 20000101, 20000105, 19870615], P = A1.pasera; if (!p) return amago(j); P.est = P.est.map(() => 1); P.pinta();
      for (let k = 0; k < 4; k++) { const ok = p[k] === W[k]; A1.pasT.pon([C[k], `!${dice(p[k]).slice(0, 14)}`, "", ok ? "SIRVE" : "NO SIRVE"]); son(ok ? "tic" : "mal"); await j.espera(0.5); if (!ok) { await amago(j); return; } }
      for (let i = 0; i < 8; i++) { P.est[i] = 2; P.pinta(); son("tic"); await j.espera(0.1); } A1.pasT.pon(["PASES AL DIA", "", "TORNIQUETE LIBRE"]); son("torniquete");
    },
  },
  mn5: {
    toma: TOMA2.febreros, rotulo: "Calendarios del plan", pide: [["plan", "Ábrame la carpeta del plan. Está sobre el pedestal del ascensor."], ["almanaque", "¿Y usted con qué autoridad habla de años bisiestos? Busque un almanaque."], ["turno00", "Antes, un favor: mire el tablero de turnos. Hay uno que no contesta desde la mañana."]],
    datos: () => [{ t: "El plan", x: "Visita técnica: `29/02/2000`." }, { t: "El almanaque", x: "Se divide por 4. Salvo si se divide por 100. Salvo si también se divide por 400." }, { t: "Dos pruebas", x: "1900 no fue bisiesto. El 2000 sí." }],
    async efecto(j, v) {
      const F = A2.febreros, p = lista(v), de = [2, 0, 1, 3]; if (!p) return amago(j); F.dias = [0, 0, 0, 0]; F.mal = [false, false, false, false]; let mal = false; for (let k = 0; k < 4; k++) { F.sel = k; const r = p[de[k]], n = r === true ? 29 : 28; for (let d = 7; d <= 35; d += 7) { F.dias[k] = Math.min(n, d); F.pinta(); son("tic", 0.5); await j.espera(0.05); } F.mal[k] = r !== bis(F.anios[k]); mal ||= F.mal[k]; F.pinta(); son(F.mal[k] ? "mal" : "apunta"); await j.espera(0.35); } F.sel = -1; F.pinta();
      if (!v.bien) { if (mal) await amago(j); return; } son("sello"); A2.febT.pon(["PLAN APROBADO", "!VISITA 29/02/2000", "", "GRACIAS"]); await j.espera(0.4);
    },
    async despues(j) { A2.piso1.pon("1", "SIN CORRIENTE"); await j.di([["genaro", "Falta la corriente. El ascensor se alimenta del tablero del segundo piso.", undefined, { cam: TOMA2.ascHall }], ["beatriz", "Por las escaleras, mijo. Yo aquí le guardo el puesto.", "normal"]], { deja: true }); },
  },
  mn6: {
    toma: TOMA2.ventanas, rotulo: "Fachada", pide: [["nudillos", "Hay un cartel que explica los meses con la mano. Está al lado de los fusibles."]],
    datos: () => [{ t: "Los nudillos", x: "Nudillo 31, hueco 30. En orden: 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31." }, { t: "Febrero", x: "29 cuando `esBisiesto(anio)` diga `true`." }, { t: "El puesto de enero", x: "El 0." }],
    async efecto(j, v) {
      const P = A2.per, d = v.outs.length ? await sonda("mn6", j.taller.codigo()) : null; if (!d) { for (const p of P) { p.n = 0; p.ab = 0; p.rota = false; p.pinta(); } return amago(j); } const n = d.map((x) => (num(x) ? Math.max(0, Math.min(31, x)) : 0)); P.forEach((p, i) => { p.ab = 0; p.n = 0; p.rota = !num(d[i]); }); let ult = -1;
      await j.tween(2.2, (k) => { P.forEach((p, i) => { const q = Math.max(0, Math.min(1, k * 2.1 - i * 0.1)), a = Math.round(p.n); p.n = n[i] * q; if (Math.round(p.n) !== a || (p.rota && k < 0.1)) p.pinta(); }); const s = Math.floor(k * 30); if (s !== ult) { ult = s; son("lamina", 0.5); } }, (k) => k); for (const p of P) p.pinta(); if (!v.bien) { if (P.some((p) => p.rota)) await amago(j); return; }
      await j.espera(0.4); son("bien"); j.sala.luz(LO.calle, 1.15, 1); A2.facT.pon(["FACHADA EN HORA", "", "CORRIENTE: SI"]); await j.tween(1.5, (k) => { P.forEach((p, i) => { const q = suave(Math.max(0, Math.min(1, k * 1.9 - i * 0.075))); if (Math.abs(q - p.ab) > 0.02 || q === 1) { p.ab = q; p.pinta(); } }); }, (k) => k);
    },
    async despues(j) { j.corta(TOMA2.ciudad); await j.espera(1.2); await j.di([["camilo", "Mire eso. Bogotá con todas las luces prendidas. Y nadie sabe que se pueden apagar.", "normal", { cam: "igual" }]], { deja: true }); },
  },
  mn7: {
    toma: TOMA2.placa, rotulo: "Ascensor, segundo piso", pide: [["placa", "Mire la placa del ascensor. Ahí está la fecha de la última revisión."]],
    datos: () => [{ t: "La placa", x: "Última revisión: `12/11/1999`. Máximo permitido: 90 días." }, { t: "Hoy, para el edificio", x: "`1/1/2000`" }, { t: "Un día", x: "`1000 * 60 * 60 * 24` milisegundos, o sea 86400000." }],
    async efecto(j, v) {
      const P = A2.placa, p = lista(v), r = p?.[0]; if (!p) return amago(j); if (!num(r)) { P.pon(dice(r).slice(0, 10), "ESO NO SE PUEDE CONTAR"); return amago(j); } let u = ""; await j.tween(1.3, (k) => { const t = `${Math.round(r * k)} DÍAS`; if (t !== u) { u = t; P.pon(t, "DESDE LA ÚLTIMA REVISIÓN", "#ffb52e"); son("tic", 0.35); } }); P.pon(`${Number.isInteger(r) ? r : r.toFixed(2)} DÍAS`, r >= 0 && r <= 90 ? "MÁXIMO 90" : "FUERA DE NORMA", "#ffb52e"); if (!v.bien) { await j.espera(0.3); return amago(j); }
      P.pon("50 DÍAS", "MÁXIMO 90. PUEDE SUBIR", "#7dffb0"); son("bien"); await j.espera(0.5); son("ascensor"); A2.piso2.pon("1½"); await j.espera(0.8); A2.piso2.pon("2"); son("campana"); const b = j.lleva("beatriz", "oficinas", -5.45, -1.2, Math.PI / 2, "quieto", "sorpresa"); b.claro = 0.7; await j.tween(1.1, (k) => hojas(j.sala, k, "z")); await j.espera(0.2); void j.ve(b, -4.7, -0.4, 1.0, 1.2).then(() => b.ponPose("quieto", "alegre")); await j.espera(0.8);
    },
    async despues(j) { await j.di([["beatriz", "¡Aire! Aire de oficina, pero aire.", "alegre"], ["camilo", "¿Está bien, doña Beatriz?", "preocupado"], ["beatriz", "Tres horas con la misma musiquita, mijo. La tengo aprendida por voces.", "serio", { pose: "cintura" }], ["beatriz", "Gracias.", "tierno", { pose: "quieto" }]], { con: "beatriz", deja: true }); },
  },
  mn8: {
    toma: TOMA2.cajero, rotulo: "Cajero del hall", pide: [["tasas", "La fórmula está en el cartel de tasas, encima del cajero."]],
    datos: () => [{ t: "El cartel", x: "Saldo × tasa ÷ 100 ÷ 365 × días." }, { t: "Cómo se imprime", x: "Con dos decimales, como texto." }, { t: "Si los días son negativos", x: "`0.00`. Ni un peso." }],
    async efecto(j, v) {
      const p = lista(v), C = A2.caja, W = ["29589.04", "419.18", "0.00"]; if (!p) return amago(j); const N = ["30 DÍAS", "1 DÍA", "-36500 DÍAS"]; for (let k = 0; k < 3; k++) { const r = dice(p[k]), ok = typeof p[k] === "string" && Math.abs(Number(p[k]) - Number(W[k])) < 0.011; C.pon([N[k], `!${r.slice(0, 12)}`, ok ? "PAGA ESO" : "PAGA TODO"], ok ? "#9fffc8" : "#ffb0a0"); son(ok ? "tic" : "mal"); if (!ok) for (let i = 0; i < 26; i++) A2.recibos.echa([-2.86, 0.98, -3.84], [(Math.random() - 0.5) * 2.6, 1.6 + Math.random() * 2, 1.4 + Math.random() * 2], 11); await j.espera(0.6); if (!ok) return amago(j); }
      if (!v.bien) return; j.sala.datos.calla = true; son("bien"); C.pon(["CUENTAS EN PAZ", "", "BUENAS NOCHES"]); await j.espera(0.6);
    },
    async despues(j) { j.corta(TOMA2.cajero); son("papel"); A2.recibos.echa([-2.86, 0.98, -3.84], [0.1, 1.5, 1.6], 20, 1.5); await j.espera(0.8); await j.di([["camilo", "Salió uno más. Este no es mío.", "sorpresa", { cam: TOMA2.cajero }]], { deja: true }); await j.lee(`<h2>MI PRIMERA ALCANCÍA</h2><p class="maq">CUENTA PARA RECIÉN NACIDOS\n\nTITULAR      ROSALBA P.\nNACIMIENTO   <b class="rojo">01/01/00</b>\nEDAD         0 AÑOS\nSALDO        <b class="rojo">$4.180.000,00</b>\n\nRECLAME SU SONAJERO EN EL PISO 4.</p>`, "banda", "alcancia"); await j.di([["beatriz", "Cuatro millones. ¿De dónde saca un bebé cuatro millones?", "sorpresa"], ["camilo", "Y nació mañana.", "serio"], ["beatriz", "Subamos. Ahora sí por el ascensor, que ya lo arreglaron.", "normal"]], { con: "beatriz", deja: true }); },
  },
  mn9: {
    toma: TOMA2.pizarra, rotulo: "Pizarra de la guardería", pide: [["anios", "Necesito casos de verdad. Pregúnteles en qué año nacieron."]],
    datos: () => [{ t: "Lo que hay en la pizarra", x: "Beatriz 1952, Wilson 1950, Camilo 1980, Hernando 1957 y doña Rosalba 1900." }, { t: "Cada caso", x: "`{ entrada: 52, esperado: 1952 }`" }, { t: "Lo que se cuenta", x: "Los que **no** dan lo esperado." }],
    async efecto(j, v) {
      const B = A2.pizarra, F: [string, number, number][] = [["Beatriz", 52, 1952], ["Wilson", 50, 1950], ["Camilo", 80, 1980], ["Hernando", 57, 1957], ["Rosalba", 0, 1900]], R: [string, string, number][] = F.map(([n, , e]) => [n, `debe ser ${e}`, 0]); const r = v.outs[0]?.values?.__probe, err = !v.outs.length || v.outs[0]?.ok === false; B.pon("PROBANDO TU REGLA", R); if (err) return amago(j);
      for (let k = 0; k < F.length; k++) { const [n, a, e] = F[k], q = a <= 49 ? 2000 + a : 1900 + a; R[k] = [n, `${dos(a)} da ${q}`, q === e ? 1 : 2]; B.pon("PROBANDO TU REGLA", R); son(q === e ? "tiza" : "mal"); await j.espera(q === e ? 0.36 : 0.7); } const bien = r === 1; B.pon("PROBANDO TU REGLA", [...R, ["Tu cuenta de fallos", dice(r).slice(0, 8), bien ? 1 : 2]]); son(bien ? "apunta" : "mal"); await j.espera(0.5); if (v.bien) { const s = v.outs[1]?.values?.__probe; B.pon("FALLA 1 DE 5 AQUÍ, 5 DE 7 EN PENSIONES", [...R, ["Tu cuenta de fallos", `1 y ${dice(s)}`, 1]]); son("bien"); } else await amago(j);
    },
    async despues(j) { await j.di([["rosalba", "¿Y eso se arregla, o me quedo de recién nacida?", "alegre"], ["beatriz", "Se arregla pensando para qué es la fecha. Un vencimiento mira para adelante. Un nacimiento, para atrás.", "serio"], ["camilo", "Nadie nace mañana.", "sorpresa"], ["beatriz", "Eso. Escríbalo ahí mismo, en la pizarra.", "alegre"]], { con: "beatriz", deja: true }); },
  },
  mn10: {
    toma: TOMA2.tubos, rotulo: "Tubos de la bóveda", pide: [["lote", "El lote ya cayó por los tubos. Abra las cápsulas y mire qué mandaron."]],
    datos: () => [{ t: "El lote", x: "`\"31/12/99\"`, `\"3l/12/99\"`, `\"15-01-00\"`, `\"29/02/00\"`, `\"\"` y `\"02/01/00\"`." }, { t: "Una fecha mala", x: "No tiene tres pedazos, o alguno no es un número." }, { t: "Lo que pasa hoy", x: "Con la primera mala se cae todo el lote." }],
    async efecto(j, v) {
      const c = j.sala, B = [0, 3, 5], o = v.outs[0]?.values ?? {}, b = num(o.buenas) ? o.buenas : 0, m = num(o.malas) ? o.malas : 0, cae = v.outs[0]?.ok === false || !v.outs.length; for (let i = 0; i < 6; i++) c.parte(`cap${i}`).visible = false; A2.cuenta[0].pon("0", "BUENAS"); A2.cuenta[1].pon("0", "MALAS"); let nb = 0, nm = 0; A2.lotT.pon(["PROCESANDO", "!LOTE DE 6"]);
      for (let i = 0; i < 6; i++) { const q = c.parte(`cap${i}`), bien = v.bien ? B.includes(i) : nb < b && (nm >= m || B.includes(i)); if (!v.bien && !cae && nb >= b && nm >= m) break; const x = bien ? -1.5 : -0.55, k = bien ? nb : nm; q.visible = true; q.rotation.set(0, 0.5 + i, 0); son("tubo"); if (cae && i === 1) { await j.tween(0.5, (t) => { q.position.set(-1.02, 1.95 - 0.5 * t, -6.0); q.rotation.z = Math.sin(t * 40) * 0.1; }); A2.lotT.pon(["PROCESO CAIDO", "!3L NO ES NUMERO"]); await amago(j); return; } const X = x + (k - 1) * 0.22, Z = -5.98 + (k % 2) * 0.12, a = cae ? -1.02 : x; await j.tween(0.42, (t) => { const s = Math.min(1, t * 1.25); q.position.set(a + (X - a) * s, 2.0 - 1.25 * t * t, -6.02 + (Z + 6.02) * s); q.rotation.y = 0.5 + i + t * 2; }); son("tope"); if (bien) nb++; else nm++; A2.cuenta[bien ? 0 : 1].pon(String(bien ? nb : nm), bien ? "BUENAS" : "MALAS"); await j.espera(0.12); }
      if (!v.bien) { A2.cuenta[0].pon(num(o.buenas) ? String(b) : "?", "BUENAS"); A2.cuenta[1].pon(num(o.malas) ? String(m) : "?", "MALAS"); return amago(j); } A2.lotT.pon(["LOTE LIMPIO", "!LAS MALAS, APARTE"]); son("bien");
    },
  },
  mn11: {
    toma: TOMA2.turnos, rotulo: "Tablero de turnos", pide: [["fila", "Pregúntele a la señora Beatriz por la fila. Yo solo llamo."]],
    datos: () => [{ t: "Cada movimiento", x: "`{ fecha: \"02/01/00\", monto: 50000 }`" }, { t: "El orden", x: "De la fecha más vieja a la más nueva." }, { t: "Si se ordena como texto", x: "El `01/01/00` se cuela antes del `15/12/99`." }],
    async efecto(j, v) {
      const T = A2.turnos, r = v.outs[0]?.values?.ordenados, W = ["15/12/99", "30/12/99", "31/12/99", "01/01/00", "02/01/00"], M: Record<string, string> = { "02/01/00": "50.000", "30/12/99": "120.000", "31/12/99": "-40.000", "15/12/99": "800.000", "01/01/00": "20.000" }; if (!Array.isArray(r) || !r.length) return amago(j); const f = (r as { fecha?: unknown }[]).slice(0, 5).map((x) => String(x?.fecha ?? "?")), de = ["02/01/00", "30/12/99", "31/12/99", "15/12/99", "01/01/00"];
      for (let k = 0; k < f.length; k++) { const a = de.indexOf(f[k]); if (a > k) de.splice(k, 0, de.splice(a, 1)[0]); else if (a < 0) de[k] = f[k]; T.pon("99", de.map((t, i) => ({ t, m: M[t] ?? "", ya: i <= k && t === W[i], mal: i <= k && t !== W[i] }))); son(f[k] === W[k] ? "ficha" : "mal"); await j.espera(0.4); } if (!v.bien) return amago(j);
      await j.espera(0.3); for (let k = 0; k < 5; k++) { const L = de.slice(k + 1).map((t) => ({ t, m: M[t] ?? "", ya: true })); T.pon("99", L); son("tic"); await j.espera(0.16); } son("ficha"); await j.tween(0.5, (k) => { T.pon("100", [{ t: "AL DÍA", m: "", ya: true }], k); }); son("campana");
    },
    async despues(j) { const { turno100 } = await import("./escenas"); await turno100(j); },
  },
  mn12: {
    toma: TOMA2.tablero, rotulo: "Cuarenta sucursales", pide: [["legal", "¿Qué hora es? No me pregunte a mí. Ponga la radio."]],
    datos: () => [{ t: "La hora legal", x: "El corte es `19991231`." }, { t: "Cada cuenta", x: "`{ numero: \"001-4471\", saldo: 2500000, vence: \"31/12/99\" }`" }, { t: "Las malas", x: "No se suman. Solo se cuentan." }],
    async efecto(j, v) {
      const S = A2.suc, d = v.outs.length && v.outs[0]?.ok !== false ? await sonda("mn12", j.taller.codigo()) : null; S.est = S.est.map(() => 1); S.pinta(); A2.cieT.pon(["ENVIANDO CIERRE", "!A 40 SUCURSALES"]); if (!d) { A2.cieT.pon(["CIERRE DEL AÑO", "!NADA QUE ENVIAR"]); return amago(j); } const pl = j.sala.parte("plato"); void j.tween(3, (k) => { if (pl) pl.rotation.y = k * 1.4; }); let mal = 0;
      for (let i = 0; i < 40; i++) { const ok = cierraBien(i, d[i]); S.est[i] = ok ? 2 : 3; if (!ok) mal++; S.pinta(); son(ok ? "punto" : "mal", ok ? 0.4 + i * 0.012 : 0.3); await j.espera(mal > 3 ? 0.02 : 0.065); } if (!v.bien) { A2.cieT.pon(["CIERRE DEL AÑO", `!NO CUADRA EN ${mal || "?"}`]); return amago(j); } A2.cieT.pon(["CIERRE 1999", "!CUADRA", "", "40 DE 40"]); son("bien");
    },
  },
};

export const RETOSALA: Record<string, RetoSala> = {
  limite: {
    toma: TOMA.fondo, rotulo: "Luces del fondo", n: 2, datos: [{ t: "La etiqueta de las luces", x: "Garantía hasta el `49`." }, { t: "Tu regla", x: "Del `00` al `49`: 2000. Del `50` al `99`: 1900." }],
    async efecto(j, v) { const c = j.sala, p = lista(v), dd = p?.[2]; if (!p || !v.bien) { c.luz(LP.b, 0.5, 0.05, 0.3); son("zumba"); await j.espera(0.35); c.luz(LP.b, 0, 0.1); await j.espera(0.2); if (num(dd) && dd !== 2049) await j.espera(0.1); return; } son("prende"); c.luz(LP.b, 1, 0.4, 1); await j.espera(0.5); c.luz(LP.c, 1, 0.4, 1); c.luz(LP.emer, 0, 0.8); void j.tween(0.5, (k) => { j.luzMano = 1.15 * (1 - k); }); await j.espera(0.6); son("reja"); const r = c.parte("reja"), x = r.position.x; await j.tween(1.5, (k) => { r.position.x = x + (2.58 - x) * k; }); son("cierra"); },
  },
  nacimientos: {
    toma: TOMA2.pizarra, rotulo: "Pizarra de la guardería", n: 9, datos: [{ t: "Doña Rosalba", x: "Nació en `1900`. Tu regla le da `2000`." }, { t: "Hoy de verdad", x: "`1999`, y le quedan horas." }],
    async efecto(j, v) { const B = A2.pizarra, p = lista(v), N: [string, number, number][] = [["Rosalba", 0, 1900], ["Un pensionado", 12, 1912], ["Beatriz", 52, 1952], ["Camilo", 80, 1980]]; if (!p) return amago(j); const R: [string, string, number][] = []; for (let k = 0; k < N.length; k++) { const [n, a, e] = N[k]; R.push([n, `${dos(a)} nació en ${dice(p[k]).slice(0, 5)}`, p[k] === e ? 1 : 2]); B.pon("NADIE NACE MAÑANA", R); son(p[k] === e ? "tiza" : "mal"); await j.espera(0.4); } if (v.bien) { son("bien"); A2.guardaT.pon(["ROSALBA P.", "!EDAD: 99", "", "DISCULPE"]); } else await amago(j); },
  },
  cuatro: {
    toma: TOMA2.mesaA, rotulo: "Registro de personas", n: 12, datos: [{ t: "Doña Rosalba", x: "`registrar(1, 1, 1900)`" }, { t: "La niña", x: "`registrar(1, 1, 2000)`" }],
    async efecto(j, v) { const p = lista(v); if (!p) return amago(j); A2.cieT.pon(["ROSALBA P.", `!${dice(p[0]).slice(0, 14)}`, "ALBA", `!${dice(p[1]).slice(0, 14)}`]); son(v.bien ? "bien" : "mal"); await j.espera(0.6); if (!v.bien) await amago(j); },
  },
};
