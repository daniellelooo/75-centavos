// Lo que no se ve de «El caso del día»: qué caso toca, qué declara cada línea y cómo se guarda.
import type { Grabacion, Momento } from "../shared/pasos";
import { CASOS, type Caso } from "./casos";

/** El primer caso salió el lunes 28 de diciembre de 2026. */
const DIA = 86400000, INICIO = Date.UTC(2026, 11, 28) / DIA;
export const numero = (f = new Date()) => Date.UTC(f.getFullYear(), f.getMonth(), f.getDate()) / DIA - INICIO + 1;
export const semana = (f = new Date()) => ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][f.getDay()];
/** Los días de la semana van de fácil a difícil; cada semana estrena los suyos y a las ocho semanas vuelven a empezar. */
export const delDia = (n: number): Caso => { const k = (((n - 1) % 56) + 56) % 56; return CASOS.filter((c) => c.nivel === (k % 7) + 1)[Math.floor(k / 7)]; };

const lista = (xs: string[]) => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " y " + xs.at(-1));
const unos = (xs: string[]) => (xs.length > 5 ? [...xs.slice(0, 4), "…", xs.at(-1)!] : xs);
/** Lo que cuenta una línea de lo que pasó cuando le tocó, con los valores que vio. */
export function declara(g: Grabacion, lineas: string[], n: number): string {
  const l = lineas[n - 1].trim(), ms = g.momentos.map((m, i) => ({ m, antes: g.momentos[i - 1] as Momento | undefined })).filter((x) => x.m.linea === n);
  if (!ms.length) return /else/.test(l) && /^[}\s]*else[\s{]*$/.test(l) ? "Yo solo separo los dos caminos. No hice nada más." : /^[\])};,\s]*$/.test(l) ? "Yo solo cierro lo que otro abrió. No vi nada." : /^\{.*\},?$/.test(l) ? "Yo solo traigo datos. Están escritos aquí mismo, léelos." : "A mí nunca me llamaron. No llegué a hacer nada.";
  const pre = ms.filter((x) => x.m.nota?.tipo === "si" || x.m.nota?.tipo === "no"), dev = ms.filter((x) => x.m.nota?.tipo === "devuelve"), sale = ms.flatMap((x) => g.salida.slice(x.antes?.salida ?? 0, x.m.salida));
  // un cambio es un valor distinto al último que tuvo esa variable, aunque se haya dejado de ver un rato
  const cambios = new Map<string, string[]>(), sabe = new Map<string, string>();
  for (const m of g.momentos) for (const c of m.cajones) { const k = `${c.ambito}/${c.nombre}`; if (sabe.get(k) === c.valor && !(c.nuevo && m.linea === n && / of /.test(l))) continue; sabe.set(k, c.valor); if (m.linea === n && c.valor !== "función" && m.nota?.tipo !== "entra") (cambios.get(c.nombre) ?? cambios.set(c.nombre, []).get(c.nombre)!).push(c.valor); }
  const p: string[] = [], si = (m: Momento) => m.nota!.tipo === "si", bucle = /^(for|while)\b/.test(l), de = /^for \((?:let|const|var) (\w+) of /.exec(l)?.[1];
  if (de) { p.push(`Fui repartiendo los datos de a uno: ${lista(unos(cambios.get(de) ?? []))}.`); cambios.delete(de); }
  else if (pre.length && bucle) { const v = pre.filter((x) => si(x.m)).length, fin = pre.at(-1)!.m, var1 = [...cambios.keys()][0], vs = var1 ? cambios.get(var1)!.slice(0, v) : []; if (var1) cambios.delete(var1); p.push(`Di ${v} ${v === 1 ? "vuelta" : "vueltas"}${vs.length ? `, con ${var1} en ${lista(unos(vs))}` : ""}.${si(fin) ? "" : ` Paré porque ${fin.vale ?? "la condición"} ya no se cumplía.`}`); }
  else if (pre.length === 1) p.push(pre[0].m.vale ? `Pregunté si ${pre[0].m.vale}. La respuesta fue ${si(pre[0].m) ? "sí" : "no"}.` : `Lo tomé como un ${si(pre[0].m) ? "sí" : "no"}.`);
  else if (pre.length) p.push(`Pregunté ${pre.length} veces: ${unos(pre.map(({ m }) => `${m.vale ?? "la condición"}, ${si(m) ? "sí" : "no"}`)).join("; ")}.`);
  for (const [q, vs] of cambios) { const u = vs.filter((v, i) => v !== vs[i - 1]); p.push(u.length === 1 ? `Dejé ${q} en ${u[0]}.` : `Fui dejando ${q} en ${lista(unos(u))}.`); }
  if (dev.length) p.push(`Devolví ${lista(unos(dev.map((x) => x.m.nota!.texto)))}.`);
  if (sale.length) p.push(`Mostré ${lista(unos(sale))}.`);
  if (!p.length) return /^function /.test(l) ? "Solo expliqué cómo se hace. El trabajo es de las de adentro." : `Pasé ${ms.length > 1 ? ms.length + " veces" : "por ahí"} y todo quedó igual que antes.`;
  return p.join(" ");
}

export interface Marca { i: number; a: number; ok: boolean }
const LLAVE = "eternal.caso.v1";
export const marcas = (): Record<string, Marca> => { try { return JSON.parse(localStorage.getItem(LLAVE) ?? "{}"); } catch { return {}; } };
export const guarda = (n: number, m: Marca) => { try { localStorage.setItem(LLAVE, JSON.stringify({ ...marcas(), [n]: m })); } catch { /* sin almacenamiento */ } };
/** Días seguidos resueltos hasta hoy; si hoy falta, la de ayer sigue viva. */
export function racha(hoy: number, ms = marcas()): number { let n = ms[hoy]?.ok ? hoy : hoy - 1, k = 0; while (ms[n]?.ok) { k++; n--; } return k; }
export const rango = (m: Marca) => (!m.ok ? "Se escapó" : m.a === 1 && m.i === 0 ? "Sin una sola pregunta" : m.a === 1 && m.i <= 2 ? "Ojo de detective" : m.a === 1 ? "A la primera" : m.a === 2 ? "A la segunda" : "Por los pelos");
export const resumen = (n: number, c: Caso, m: Marca) => { const i = m.i === 0 ? "sin interrogar a nadie" : m.i === 1 ? "con 1 interrogatorio" : `con ${m.i} interrogatorios`; return `El caso del día ${n}: ${c.titulo}\n${m.ok ? `Encontré la línea culpable ${["", "a la primera", "a la segunda", "a la tercera"][m.a]}, ${i}.` : "Se me escapó la línea culpable."}`; };
