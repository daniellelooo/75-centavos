// Lo que sirve en todos los pisos: el ascensor, el citófono que aconseja, la greca y la taza.
import { son } from "../audio";
import type { Linea } from "../juego/nucleo";
import { T, type Partida } from "../juego/partida";

const TAZAS = "eternal.tazas.v1";
/** La taza roja de Nébula, que aparece en todos los juegos. */
export function registraTaza() { try { const l = new Set(JSON.parse(localStorage.getItem(TAZAS) ?? "[]") as string[]); l.add("medianoche"); localStorage.setItem(TAZAS, JSON.stringify([...l])); } catch { /* sin espacio */ } }
export async function encuentraTaza(j: Partida) {
  if (j.tiene("taza")) { await j.piensa("Computadores usados de Nébula, una empresa de California que quebró. Ya saqué lo bueno.", "alegre"); return; }
  const n = +(j.ex.neb ?? "0"); j.ex.neb = String(n + 1); j.guarda();
  if (n === 0) { await j.piensa("Nébula, California. Quebraron y el banco les compró los computadores por kilo.", "normal"); return; }
  if (n === 1 && !j.ya("fin")) { await j.piensa("Hay algo envuelto en periódico, al fondo. Está en inglés: «liquidación total».", "sorpresa"); return; }
  const t = j.sala.parte("tazaN"); j.corta(T([-3.42, 1.5, 1.86], [-4.08, 0.99, 1.43], 30)); t.visible = true; son("papel"); await j.espera(1.1); await j.di([["camilo", "Una taza roja. Con un golpe en el borde.", "sorpresa", { cam: "igual" }]], { deja: true }); t.visible = false; await j.di([["camilo", "Se bebe por el otro lado.", "alegre", { lleva: "taza" }]], { deja: true }); await j.espera(0.3); j.yo.toma(null); registraTaza(); await j.recibe("taza"); j.marca("taza.sola");
}
export async function greca(j: Partida) {
  son("greca"); const n = +(j.ex.tintos ?? "0"); j.ex.tintos = String(n + 1); j.guarda(); await j.espera(0.5); j.yo.toma("tinto");
  const t = j.ya("fin") ? "El primer tinto del 2000. Sabe igual que el último del 99." : ["Un tinto. Caliente, oscuro y con opinión. Partida guardada.", "Otro tinto. Este ya es por los nervios. Partida guardada.", "Tercer tinto. Oigo los colores. Partida guardada.", "La greca me mira con respeto. Partida guardada."][Math.min(3, n)]; await j.piensa(t, n > 1 ? "sorpresa" : "alegre"); j.yo.toma(null);
}
/** Wilson asoma la cara entera por el hueco del estante: está subido en un banco. Después queda libre, al lado del citófono del archivo. */
export function wilsonEnArchivo(j: Partida) { if (j.hechas >= 3) return j.lleva("wilson", "archivo", 3.72, -2.62, -0.1, "atras", "serio"); const W = j.lleva("wilson", "archivo", -1.2, -1.06, 0, "quieto", "serio"); W.pos.y = 0.24; return W; }
export const REMOTO = { beatriz: { sala: "cabina", toma: T([0.2, 1.52, 1.75], [0, 1.4, -0.1], 30) }, wilson: { sala: "archivo", toma: T([-1.05, 1.58, 0.75], [-1.2, 1.53, -1.06], 30) } };
/** Quién contesta el citófono y qué aconseja, según la noche. */
export async function consejo(j: Partida) {
  const C: Record<string, Linea[]> = {
    mn1: [["beatriz", j.pistas.includes("pase") && j.pistas.includes("hoja") ? "Ya tiene las dos fechas. Siéntese en el terminal y pártalas por la barra." : "Empiece por mirar los tambores, mijo. Y busque fechas escritas: su pase, lo que imprimió la máquina.", "normal"]],
    mn2: [["wilson", j.pistas.includes("nota84") ? "Del 00 al 49, el siglo nuevo. Del 50 al 99, el viejo. Ya lo leyó." : "Levante la tapa del mueble, joven. Ahí dejé una nota para este día.", "serio"]],
    mn3: [["wilson", j.hechas < 3 && !j.ya("reto.limite") ? "El límite, joven. Siempre es el límite." : "Las columnas. Diez por fecha. Cuéntelas.", "serio"]],
    mn4: [["beatriz", "Día, mes y año es bonito para la gente. Para comparar, póngalo al revés.", "normal"]],
    mn5: [["beatriz", j.pistas.includes("almanaque") ? "Tres preguntas en orden, mijo: cuatrocientos, cien y cuatro." : "El almanaque tiene la regla. Mi mamá lo leía como la Biblia.", "normal"]],
    mn6: [["beatriz", j.ya("fusibles") ? "Los nudillos, mijo. Cuéntese los nudillos." : "Los fusibles están al lado de la escalera. No deje que sumen de más.", "preocupado"]],
    mn7: [["beatriz", "Reste las fechas y divida por lo que dura un día. Y córrale.", "preocupado"]],
  }; const q = C[j.etapa]; if (!q) { await j.piensa("Suena a hueco. Están todos del otro lado, trabajando."); return; }
  son("cito"); await j.di(q);
}
const PARADAS: [string, string, number, number, number, (j: Partida) => string | null][] = [
  ["boveda", "S2 · Bóveda", -3.5, 0.4, Math.PI / 2, (j) => (j.va("mn10") || j.tras("mn10") ? null : "El botón de la bóveda pide llave. La llave la tiene doña Beatriz, y doña Beatriz dice que todavía no.")],
  ["pasillo", "S · Sótano", -2.2, -0.5, 0, () => null], ["hall", "1 · Hall", -5.6, -3.2, 0, () => null], ["oficinas", "2 · Oficinas", -4.9, -1.2, Math.PI / 2, () => null], ["piso4", "4 · Pensiones", -5.3, -1.1, Math.PI / 2, (j) => (j.tras("mn8") ? null : "El 4 no prende. «Menor sin acompañante. Piso en cuarentena.»")], ["azotea", "Azotea", 3.6, -2.4, -Math.PI / 2, (j) => (j.tras("mn11") ? null : "La azotea pide permiso del cierre. Y el cierre todavía no está.")],
];
export async function ascensor(j: Partida) {
  const aq = j.sala.d.id, P = PARADAS.filter((p) => p[0] !== aq), k = await j.ui.opciones([...P.map((p) => p[1]), "Quedarme aquí"], "¿A qué piso?"); if (k >= P.length) return; const [id, , x, z, r, no] = P[k], m = no(j); if (m) { son("traba"); await j.piensa(m, "serio"); return; } await j.cruza(id, x, z, r, "asc");
}
