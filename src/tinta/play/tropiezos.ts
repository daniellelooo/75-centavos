// Qué quería decir quien ha tecleado. SQLite dice dónde se ha perdido; esto mira las palabras y dice qué falta, qué sobra o qué va en otro sitio.
import type { SqlTable } from "../../game/sandbox-sql";
import { tokens } from "./plan";

/** Las tablas a la vista, con sus columnas. */
export type Boxes = Record<string, string[]>;
/** «pasajeros (asiento, nombre)» se lee como { pasajeros: ["asiento", "nombre"] }. */
export const boxes = (list: readonly string[] = []): Boxes => Object.fromEntries(list.flatMap((s) => { const m = /^(\w+)\s*\(([^)]*)\)/.exec(s); return m ? [[m[1], m[2].split(/,\s*/)]] : []; }));
export interface Slip { title?: string; hint: string; /** Letra del texto donde está el tropiezo. */ at?: number }

/** Cuántas letras hay que cambiar, poner, quitar o intercambiar para ir de una palabra a otra. */
function apart(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}
/** La palabra de la lista que más se parece, si se parece lo bastante. */
function nearest(w: string, list: readonly string[]): { w: string; n: number } | undefined {
  const k = w.toLowerCase(); let best: string | undefined, n = k.length < 3 ? 1 : k.length < 6 ? 2 : 3;
  for (const x of list) { const q = apart(k, x.toLowerCase()); if (q < n) { n = q; best = x; } }
  return best ? { w: best, n } : undefined;
}
const KEYS = ["SELECT", "FROM", "WHERE", "GROUP", "ORDER", "HAVING", "LIMIT", "DISTINCT", "JOIN", "LEFT", "UPDATE", "SET", "AND", "COUNT", "SUM", "AVG", "DESC", "NULL"];
const MORE = new Set("BY AS ON OR NOT IN IS LIKE BETWEEN ASC INNER OUTER CROSS RIGHT FULL NATURAL USING MIN MAX TOTAL UNION ALL CASE WHEN THEN ELSE END INSERT INTO VALUES DELETE CREATE TABLE DROP ALTER EXISTS OFFSET ROUND UPPER LOWER LENGTH SUBSTR COALESCE IFNULL CAST INTEGER TEXT WITH REPLACE PRAGMA EXPLAIN TRUE FALSE GROUP_CONCAT ABS TRIM".split(" "));
const SPANISH: Record<string, string> = { Y: "AND", O: "OR", DONDE: "WHERE", DESDE: "FROM", DE: "FROM", SELECCIONA: "SELECT", SELECCIONAR: "SELECT", ORDENAR: "ORDER BY", AGRUPAR: "GROUP BY", "LÍMITE": "LIMIT", COMO: "AS", NULO: "NULL", NULA: "NULL", "VACÍO": "NULL", VACIO: "NULL", "VACÍA": "NULL", VACIA: "NULL", EMPTY: "NULL", UNIR: "JOIN", ACTUALIZAR: "UPDATE", CAMBIAR: "UPDATE", ES: "IS" };
const SUMS: Record<string, string> = { MEDIA: "AVG", PROMEDIO: "AVG", AVERAGE: "AVG", SUMA: "SUM", SUMAR: "SUM", CONTAR: "COUNT", CUENTA: "COUNT", CUANTOS: "COUNT", "CUÁNTOS": "COUNT", "MÁXIMO": "MAX", MAXIMO: "MAX", "MÍNIMO": "MIN", MINIMO: "MIN" };
const DIGITS: Record<string, number> = { CERO: 0, UNO: 1, DOS: 2, TRES: 3 };
const list = (a: readonly string[]) => (a.length < 2 ? `\`${a[0]}\`` : `${a.slice(0, -1).map((x) => `\`${x}\``).join(", ")} y \`${a[a.length - 1]}\``);
const full = (w: string) => (w === "GROUP" || w === "ORDER" ? `${w} BY` : w);
const LINE = ["SELECT", "FROM", "JOIN", "WHERE", "GROUP", "HAVING", "ORDER", "LIMIT"];

/** La consulta no ha llegado a correr: por qué. `sol` es la buena, para saber de qué tabla se habla. */
export function slip(code: string, raw: string, B: Boxes = {}, sol = ""): Slip | null {
  const loose = code.replace(/'(?:[^']|'')*'|"[^"]*"|--[^\n]*/g, (s) => " ".repeat(s.length)), curly = /[‘’“”´«»]/.exec(loose);
  if (curly) return { title: "Esas comillas no valen", hint: `«${curly[0]}» es una comilla de imprenta. La máquina solo conoce la recta: '`, at: curly.index };
  for (const q of ["'", '"']) if (loose.includes(q)) return { title: "Hay una comilla sin cerrar", hint: "Los textos llevan una comilla delante y otra detrás.", at: loose.lastIndexOf(q) };
  let T = tokens(code); const cut = T.findIndex((x, k) => x.t === ";" && T[k + 1] && T[k + 1].t !== ";"), START = /^(SELECT|UPDATE|INSERT|DELETE|WITH|CREATE|DROP|ALTER|PRAGMA|EXPLAIN|VALUES|REPLACE)$/;
  if (cut >= 0 && !START.test(T[cut + 1].u)) return { title: "Hay un punto y coma en medio", hint: `Ahí se acaba la consulta, y lo que sigue, desde \`${T[cut + 1].t}\`, se queda fuera. El punto y coma va solo al final.`, at: T[cut].a };
  while (T.length && T[T.length - 1].t === ";") T = T.slice(0, -1);
  if (!T.length) return null;
  const U = T.map((x) => x.u), n = T.length, at0 = (w: string, from = 0) => T.findIndex((x, k) => k >= from && x.u === w && !x.d), tables = Object.keys(B), cols = [...new Set(Object.values(B).flat())], low = (k: number) => T[k]?.t.toLowerCase() ?? "";
  const alias = new Set<string>(); T.forEach((x, k) => { if (U[k - 1] === "AS") alias.add(x.t.toLowerCase().replace(/["']/g, "")); });
  const known = (k: number) => KEYS.includes(U[k]) || MORE.has(U[k]) || tables.includes(low(k)) || cols.includes(low(k)) || alias.has(low(k)), main = /\b(?:from|update)\s+(\w+)/i.exec(sol)?.[1] ?? tables[0] ?? "tabla", change = /^\s*update/i.test(sol);
  const word = (k: number): string => { let e = T[k].b; while (e < code.length && !/[\s;,()=]/.test(code[e])) e++; return code.slice(T[k].a, e); };

  // cómo empieza
  if (!START.test(U[0])) {
    const t = nearest(T[0].t, ["SELECT", "UPDATE"]), es = SPANISH[U[0]]; if (t || es === "SELECT" || es === "UPDATE") return { title: `«${T[0].t}» no se escribe así`, hint: `Se escribe \`${t?.w ?? es}\`.`, at: 0 };
    return change ? { title: "Falta UPDATE al principio", hint: `Para cambiar una tarjeta se empieza por \`UPDATE\` y el nombre de la tabla.`, at: 0 } : { title: "Falta SELECT al principio", hint: LINE.includes(U[0]) ? `Se empieza por \`SELECT\` y las columnas. \`${full(U[0])}\` va más adelante.` : "Toda pregunta empieza por `SELECT` y las columnas que quieres ver.", at: 0 };
  }
  if (U[0] === "DROP") return { title: "Has tirado la caja entera", hint: "Menos mal que la máquina guarda copia. Para corregir una tarjeta se usa `UPDATE`." };
  const sel = U[0] === "SELECT", fr = at0("FROM"), wh = at0("WHERE"), end = (k: number) => { const e = T.findIndex((x, j) => j > k && !x.d && LINE.includes(x.u)); return e < 0 ? n : e; };

  // palabras: textos sin comillas, palabras en español y erratas
  for (let k = 1; k < n; k++) {
    const x = T[k], op = /^(=|==|<>|!=|<|>|<=|>=)$/.test(T[k - 1].t), inList = sel && k < (fr < 0 ? n : fr) && !x.d;
    if (op && x.w && T[k + 1]?.t !== "." && !known(k) && T[k + 1]?.t !== "(") { const w = word(k); return x.u in DIGITS ? { title: `«${x.t}» no es un número para la máquina`, hint: `Los números se escriben en cifras: \`${DIGITS[x.u]}\`.`, at: x.a } : { title: `«${w}» va sin comillas`, hint: `Es un texto, y los textos van entre comillas simples: \`'${w}'\`.`, at: x.a }; }
    if (/^\d/.test(x.t) && T[k + 1]?.w && T[k + 1].a === x.b) { const w = word(k); return { title: `«${w}» va sin comillas`, hint: `Es un texto, y los textos van entre comillas simples: \`'${w}'\`.`, at: x.a }; }
    if (!x.w) continue;
    if (T[k + 1]?.t === "(" && !KEYS.includes(x.u) && !MORE.has(x.u) && !tables.includes(low(k))) { const f = SUMS[x.u] ?? nearest(x.t, ["COUNT", "SUM", "AVG", "MIN", "MAX"])?.w; if (f) return { title: `No hay ninguna función «${x.t}»`, hint: `Se escribe \`${f}\`.`, at: x.a }; continue; }
    if (known(k)) continue;
    if (x.u in SPANISH) return inList && /^(Y|O)$/.test(x.u) ? { title: `Entre columnas no va «${x.t}»`, hint: "Las columnas se separan con una coma.", at: x.a } : { title: "La máquina solo sabe inglés", hint: `«${x.t}» se escribe \`${SPANISH[x.u]}\`.`, at: x.a };
    const key = nearest(x.t, KEYS), isTable = T[k + 1]?.t === "." || /^(FROM|JOIN|UPDATE)$/.test(U[k - 1]), name = nearest(x.t, isTable ? tables : [...cols, ...tables]);
    if (name && (isTable || !key || name.n <= key.n)) return { title: `No existe ninguna ${tables.includes(name.w) ? "tabla" : "columna"} llamada «${x.t}»`, hint: `¿Querías decir \`${name.w}\`?`, at: x.a };
    if (key) return { title: `«${x.t}» no se escribe así`, hint: `Se escribe \`${U[k + 1] === "BY" ? key.w : full(key.w)}\`.`, at: x.a };
  }

  // SELECT: columnas y tabla
  if (sel) {
    const d = U[1] === "DISTINCT" ? 2 : 1;
    if (U[d] === "FROM" || n === d) return { title: "Faltan las columnas", hint: d === 2 ? "Detrás de `DISTINCT` va la columna que no quieres ver repetida." : "Entre `SELECT` y `FROM` van las columnas que quieres ver, o un `*` para verlas todas.", at: T[d - 1].a };
    if (fr < 0) { const stop = T.findIndex((x, k) => k > 1 && !x.d && (/^(WHERE|GROUP|ORDER|HAVING|LIMIT|JOIN|LEFT|ON)$/.test(x.u) || (tables.includes(low(k)) && T[k + 1]?.t !== "."))); return { title: "Falta el FROM", hint: `Ya has dicho qué columnas. Ahora, de qué tabla salen: \`FROM ${main}\`.`, at: T[(stop < 0 ? n : stop) - 1].a }; }
    if (T[fr - 1].t === ",") return { title: "Sobra una coma", hint: "Detrás de la última columna, antes de `FROM`, no va ninguna.", at: T[fr - 1].a };
    if (!T[fr + 1] || (KEYS.includes(U[fr + 1]) && T[fr + 1].t !== "(")) return { title: "Falta el nombre de la tabla", hint: `Va justo detrás de \`FROM\`: \`FROM ${main}\`.`, at: T[fr].a };
    const di = at0("DISTINCT"); if (di > 1) return { title: "DISTINCT va en otro sitio", hint: "Va pegado a `SELECT`, antes de la columna: `SELECT DISTINCT` y luego la columna.", at: T[di].a };
    if (/row value/.test(raw) || (T[1].t === "(" && T.slice(2, fr).some((x) => x.t === ",") && T[fr - 1].t === ")" && !/\bselect\b/i.test(code.slice(7)))) return { title: "Sobran los paréntesis", hint: "Las columnas van sueltas, separadas por comas.", at: T[1].a };
    for (let k = 1; k < fr; k++) { if (U[k] === "AS" && T[k].d) return { title: "El AS va fuera del paréntesis", hint: "Primero se cierra la cuenta y luego se le pone nombre: `SUM(valor) AS total`.", at: T[k].a };
      if (k > 1 && !T[k].d && T[k].w && !/^(AS|FROM|OVER|COLLATE)$/.test(U[k]) && (T[k - 1].t === ")" || (T[k - 1].w && U[k - 2] === "AS")) && !(T[k - 1].t === ")" && !T[k + 1]?.t.match(/^[(.]/) && !cols.includes(low(k)))) return { title: "Falta una coma", hint: `Entre una columna y la siguiente va una coma: justo antes de \`${T[k].t}\`.`, at: T[k].a }; }
    const twice = at0("WHERE", wh + 1); if (wh >= 0 && twice > 0) return { title: "Hay dos WHERE", hint: "Con uno basta. La segunda condición se añade detrás de `AND`.", at: T[twice].a };
    const g = at0("GROUP"); if (g >= 0 && wh > g && /\b(count|sum|avg|min|max)\s*\(/i.test(code.slice(T[wh].a))) return { title: "Para los montones no es WHERE", hint: "`WHERE` mira tarjetas sueltas, antes de agrupar. Para mirar los montones ya hechos se usa `HAVING`.", at: T[wh].a };
    let last = -1, before = ""; for (const w of LINE) { const p = at0(w); if (p < 0) continue; if (p < last) return { title: "Las partes van en otro orden", hint: `\`${full(before)}\` va antes que \`${full(w)}\`. El orden es SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY y LIMIT.`, at: T[p].a }; last = p; before = w; }
  }
  // UPDATE: tabla, SET y WHERE
  if (U[0] === "UPDATE") {
    if (U[1] === "FROM") return { title: "Sobra el FROM", hint: `\`UPDATE\` va seguido de la tabla, sin nada en medio: \`UPDATE ${main}\`.`, at: T[1].a };
    if (!T[1] || KEYS.includes(U[1])) return { title: "Falta el nombre de la tabla", hint: `Va justo detrás de \`UPDATE\`: \`UPDATE ${main}\`.`, at: 0 };
    const s = at0("SET"); if (s < 0) return { title: "Falta SET", hint: "Detrás de la tabla va `SET`, y luego la columna, un `=` y el valor nuevo.", at: T[1].a };
    if (wh >= 0 && wh < s) return { title: "Las partes van en otro orden", hint: "Primero `SET`, con el cambio; después `WHERE`, con la fila.", at: T[wh].a };
    if (!T[s + 1]?.w || KEYS.includes(U[s + 1])) return { title: "¿Qué columna cambia?", hint: "Detrás de `SET` va la columna, un `=` y el valor nuevo.", at: T[s].a };
  }
  // condiciones
  for (let k = 1; k < n; k++) {
    const x = T[k], inWhere = wh >= 0 && k > wh && k < end(wh);
    if (x.t === "=" && /^[<>]$/.test(T[k + 1]?.t ?? "") && T[k + 1].a === x.b) return { title: `El signo «=${T[k + 1].t}» va al revés`, hint: `Se escribe \`${T[k + 1].t}=\`: el igual, siempre detrás.`, at: x.a };
    if (x.t === "," && inWhere && !x.d) return { title: "Sobra una coma", hint: "Las condiciones no se separan con comas: se unen con `AND` o con `OR`.", at: x.a };
    if (x.t === "," && at0("ON") >= 0 && k > at0("ON") && k < end(at0("ON")) && !x.d) return { title: "Ahí no va una coma", hint: "`ON` compara dos columnas, una de cada tabla, con un `=` en medio.", at: x.a };
    if (/^['"]/.test(x.t) && T[k - 1].w && !known0(U[k - 1]) && (inWhere || U[0] === "UPDATE")) return { title: "Falta un signo", hint: `Entre \`${T[k - 1].t}\` y \`${x.t}\` va un \`=\`.`, at: x.a };
    if (x.u === "NULL" && T[k - 1].w && !/^(IS|NOT|SET|THEN|ELSE)$/.test(U[k - 1])) return { title: "Falta IS", hint: "Por los huecos se pregunta con dos palabras: `IS NULL`.", at: x.a };
    if (/^(GROUP|ORDER)$/.test(x.u) && U[k + 1] !== "BY") return { title: `Falta BY detrás de ${x.u}`, hint: `Van siempre juntas: \`${x.u} BY\` y la columna.`, at: x.a };
    if (x.u === "BY") {
      if (!/^(GROUP|ORDER)$/.test(U[k - 1])) return { title: "BY va suelto", hint: "Va siempre detrás de `GROUP` o de `ORDER`.", at: x.a };
      if (/^(DESC|ASC)$/.test(U[k + 1] ?? "")) return { title: `${U[k + 1]} va detrás`, hint: `Primero la columna y luego el sentido: \`ORDER BY ${T[k + 2]?.w ? T[k + 2].t : "columna"} ${U[k + 1]}\`.`, at: T[k + 1].a };
      if (!T[k + 1] || LINE.includes(U[k + 1])) return { title: `Falta la columna detrás de ${U[k - 1]} BY`, hint: U[k - 1] === "GROUP" ? "¿Por qué columna se hacen los montones?" : "¿Por qué columna se ordena?", at: x.a };
    }
    if (x.u === "LIMIT" && !/^\d/.test(T[k + 1]?.t ?? "")) return { title: "LIMIT ¿cuántas?", hint: "Detrás de `LIMIT` va un número: cuántas filas quieres.", at: x.a };
    if (/^(AND|OR|WHERE|HAVING|ON|JOIN)$/.test(x.u) && !T[k + 1]) return { title: "La consulta se queda a medias", hint: `Detrás de \`${x.u}\` falta algo.`, at: x.a };
  }
  const eq = T.findIndex((x, k) => k > (sel ? fr : at0("SET") + 3) && !x.d && /^(=|<|>|<=|>=|<>|!=)$/.test(x.t)); if (wh < 0 && eq > 0 && at0("ON") < 0 && at0("HAVING") < 0 && /syntax error/.test(raw)) return { title: "Falta el WHERE", hint: "Antes de la condición va `WHERE`.", at: T[eq - 1].a };
  if (T.filter((x) => x.t === "(").length > T.filter((x) => x.t === ")").length) return { title: "Hay un paréntesis sin cerrar", hint: "Cada paréntesis que se abre tiene que cerrarse.", at: T.filter((x) => x.t === "(").pop()!.a };

  // lo que solo sabe SQLite
  if (/JOIN clause is required before ON/.test(raw)) return { title: "Hay un ON sin JOIN", hint: "Antes de decir con qué columna se enganchan hay que decir con qué tabla: `JOIN` y su nombre." };
  if (/not allowed in the GROUP BY/.test(raw)) return { title: "Ahí no va la cuenta", hint: "En `GROUP BY` va la columna que tienen en común las tarjetas de un montón." };
  if (/misuse of aggregate/.test(raw) && wh >= 0) return { title: "Las cuentas no van en el WHERE", hint: "`WHERE` mira las tarjetas de una en una. Para mirar los montones ya contados se usa `HAVING`, detrás de `GROUP BY`.", at: T[wh].a };
  const am = /ambiguous column name: (?:\w+\.)?(\w+)/.exec(raw); if (am) { const w = tables.filter((t) => B[t].includes(am[1])); return { title: `Hay dos columnas «${am[1]}»`, hint: w.length > 1 ? `Está en ${list(w)}. Di de cuál es: \`${w[0]}.${am[1]}\`, por ejemplo.` : "Al unir tablas, di de cuál es cada columna: tabla.columna.", at: T.find((x, k) => x.t === am[1] && T[k - 1]?.t !== ".")?.a }; }
  const tb = /no such table: (\S+)/.exec(raw); if (tb && tables.length) return { title: `No hay ninguna tabla llamada «${tb[1]}»`, hint: tables.length > 1 ? `Las que hay son ${list(tables)}.` : `Solo está \`${tables[0]}\`.` };
  const nc = /no such column: (?:(\w+)\.)?(\S+)/.exec(raw);
  if (nc) {
    const [, t, c] = nc, f = /^(COUNT|SUM|AVG|MIN|MAX)$/i.exec(c), seen = tables.filter((x) => T.some((q) => q.t.toLowerCase() === x)), other = tables.find((x) => !seen.includes(x) && B[x].includes(c.toLowerCase())), pos = T.find((x) => x.t === c)?.a;
    if (f) return { title: `${f[0].toUpperCase()} lleva paréntesis`, hint: f[0].toUpperCase() === "COUNT" ? "`COUNT(*)` cuenta las filas." : `Dentro va la columna: \`${f[0].toUpperCase()}(columna)\`.`, at: pos };
    if (alias.has(c.toLowerCase())) return { title: `«${c}» todavía no existe`, hint: "Es el nombre que le acabas de poner a un resultado. Ahí va la columna de la tabla.", at: pos };
    if (other) return { title: `«${c}» está en otra tabla`, hint: `Está en \`${other}\`, y aquí solo has pedido ${list(seen.length ? seen : tables)}. Hay que unirlas con \`JOIN\`.`, at: pos };
    const from = t && B[t] ? [t] : seen; if (from.length) return { title: `No hay ninguna columna llamada «${c}»`, hint: from.map((x) => `\`${x}\` tiene ${list(B[x])}.`).join(" "), at: pos };
  }
  return null;
}
const known0 = (u: string) => /^(AS|LIKE|IN|BETWEEN|AND|OR|NOT|IS|THEN|ELSE|WHEN|SET|VALUES|BY|WHERE|SELECT|DISTINCT)$/.test(u);

/** Ha valido, pero hay una manía que conviene quitarse. */
export function habit(code: string, B: Boxes = {}): string | undefined {
  const T = tokens(code), names = new Set([...Object.keys(B), ...Object.values(B).flat()]), d = T.find((x, k) => x.t[0] === '"' && T[k - 1]?.u !== "AS" && !names.has(x.t.slice(1, -1).toLowerCase()) && T.every((q, j) => T[j - 1]?.u !== "AS" || q.t.replace(/"/g, "") !== x.t.slice(1, -1)));
  if (d) return `Esta máquina lo acepta; otras no. Los textos van con comilla simple: \`'${d.t.slice(1, -1)}'\`. La doble es para nombres de columnas.`;
  if (T.some((x) => x.t === "==")) return "Esta máquina lo acepta; otras no. En SQL se compara con un solo `=`.";
  return undefined;
}

/** La consulta ha corrido y no contesta lo que se pedía: lo que diría alguien que mira por encima del hombro. */
export function typical(id: string, code: string, t: SqlTable | null, B: Boxes = {}, sol = ""): string | null {
  const T = tokens(code), has = (...w: string[]) => w.every((q) => T.some((x) => x.u === q)), n = t?.rows.length ?? 0, cols = t?.columns.length ?? 0, every = Object.values(B).flat(), lit = (s: string) => tokens(s).filter((x) => /^['"]/.test(x.t)).map((x) => x.t.slice(1, -1)), want = lit(sol);
  for (const [k, x] of T.entries()) if (x.t[0] === "'" && T[k - 1]?.u !== "AS" && every.includes(x.t.slice(1, -1).toLowerCase())) return `${x.t} entre comillas es un *texto*, no la casilla. Quítaselas.`;
  for (const q of lit(code)) {
    if (want.includes(q) || every.includes(q.toLowerCase())) continue; const same = want.find((w) => w.replace(/\s/g, "").toLowerCase() === q.replace(/\s/g, "").toLowerCase());
    if (same) return q.replace(/\s/g, "") === same ? "Hay un *espacio* de más dentro de las comillas." : `En la tarjeta pone *${same}*. Para la máquina, mayúscula y minúscula no son lo mismo.`;
    if (/^\d+$/.test(q) && new RegExp(`\\D${q}\\b`).test(sol)) return "Los *números* van sin comillas. Con ellas es un texto.";
    const close = nearest(q, want)?.w ?? want.find((w) => q.length > 2 && w.toLowerCase().startsWith(q.toLowerCase())); if (close) return `¿«${q}»? En el encargo pone *${close}*.`;
  }
  const none = "*Ninguna*. ¿Está escrito igual que en la tarjeta, mayúsculas incluidas?", after = (w: string) => T[T.findIndex((x) => x.u === w) + 1];
  switch (id) {
    case "lc1": return has("*") ? "Salen *todas* las casillas. Pide solo las dos, con una coma en medio." : cols === 1 ? (has(",") ? null : T.findIndex((x) => x.u === "FROM") > 2 ? "Falta la *coma*. Sin ella cree que una columna es el apodo de la otra." : "Falta la otra casilla. Van las dos, con una *coma* en medio.") : cols > 2 ? "Sobra alguna casilla. Solo quiere *dos*." : null;
    case "lc2": return !has("WHERE") ? "Ha impreso *el avión entero*. Dile cuál con WHERE." : n > 1 ? "Ahí no compara nada. Di *qué casilla* tiene que ser igual a 18C." : !n ? (every.includes(after("WHERE")?.t.toLowerCase()) && after("WHERE").u !== "ASIENTO" ? "18C es un *asiento*. Búscalo en esa casilla." : none) : !has("*") ? "Quieren la tarjeta *entera*: con el asterisco salen todas las casillas." : null;
    case "lc3": return has("OR") ? "Con OR basta con *una* de las dos. Tú necesitas las dos a la vez." : !has("WHERE") ? "Están *los diez*. Falta poner las condiciones." : !n ? (/\bwhere\s+\w+\s+and\b|\band\s+\w+\s*;?\s*$/i.test(code) ? "Cada condición se escribe *completa*: casilla, signo y valor." : none) : !has("AND") ? "Vas por la mitad: falta *la otra condición*." : cols > 2 ? "Son ellos. Pero solo hacen falta *dos* casillas." : null;
    case "lc4": return has("MAX") ? "Buena idea, pero hoy toca *ordenar*: ORDER BY y luego quedarse con una." : !has("ORDER") ? "¿La última según quién? Ordénalas primero por *hora*." : after("BY")?.u !== "HORA" ? "Las has ordenado por otra casilla. La última es la de *hora* más tarde." : !has("DESC") ? "Esa es la *primera*. De la más tarde a la más temprana es DESC." : !has("LIMIT") ? "Bien ordenadas. Ahora quédate con *una*." : null;
    case "lc5": return has("DISTINCT") && cols > 1 ? "Así compara la tarjeta *entera*, y no hay dos iguales. Pide solo la ciudad." : !has("DISTINCT") ? (cols > 1 ? "Solo la *ciudad*. Y sin repetir." : "Reno sale *cuatro* veces. Pídelas sin repetir.") : null;
    case "lc6": return !/\b(count|sum|avg)\s*\(/i.test(code) ? "Eso es la lista. Yo quiero el *resumen*: contar, sumar y la media." : cols < 3 ? "Falta una de las *tres* cuentas." : null;
    case "lc7": return !has("GROUP") ? "Una sola fila: lo ha contado *todo junto*. Dile por qué columna agrupar." : /^['"]/.test(after("BY")?.t ?? "") ? "Se agrupa por la *casilla*, no por una ciudad en concreto." : after("BY")?.u !== "CIUDAD" ? "Has hecho un montón por *billete*. Yo quiero uno por ciudad." : cols < 2 ? "Están los montones. Falta *contarlos*." : null;
    case "lc8": return !has("GROUP") ? "Primero los *montones*: GROUP BY ciudad. Luego se mira cuáles se quedan." : !has("HAVING") ? "Salen las seis. Falta mirar *los montones* y tirar los pequeños." : !/having\s+(count|cuantos)/i.test(code) ? "HAVING tiene que mirar *cuántos* hay en cada montón: COUNT(*)." : has(">") && /\D3\b/.test(code) ? "«Tres o más» *incluye* el tres. Con > se queda fuera." : has("=") ? "Esos son los de tres *justos*. Con más de tres también valen." : null;
    case "lc9": return has("JOIN") && !has("ON") ? "Sin ON, cada turno se engancha con *los ocho* empleados. Cuarenta parejas y casi todas mentira." : !has("JOIN") ? (has(",", "TURNOS", "EMPLEADOS") && n > 8 ? "Así junta todas con *todas*. Con JOIN y ON dices cuál va con cuál." : "Eso es media historia. La otra mitad está en *la otra caja*.") : !n ? "No casa ninguna. ¿Qué número tienen *las dos* tarjetas?" : null;
    case "lc10": return /=\s*'?null\b/i.test(code) ? "Nada es igual a NULL, *ni otro NULL*. Por los huecos se pregunta con IS NULL." : /is\s+not\s+null/i.test(code) ? "Esos son los que *sí* estaban. Busco a los otros." : has("JOIN") && !has("LEFT") ? "JOIN tira a quien no tiene pareja. Y son *justo los que buscas*." : has("LEFT") && after("FROM")?.u === "TURNOS" ? "LEFT guarda entera la caja de *la izquierda*: la que va detrás de FROM." : /\bon\b[\s\S]*\bis\s+null/i.test(code) && !has("WHERE") ? "El hueco se mira *después* de enganchar: en un WHERE, no en el ON." : has("LEFT") && !has("WHERE") ? "Están los ocho. Quédate con los que tienen *el hueco* al lado." : /where\s+empleados\./i.test(code) && !n ? "Empleados no tiene huecos. El hueco queda del lado de *turnos*." : null;
    case "lc11": return has("UPDATE") && !has("WHERE") ? "Has cambiado *las quince*. Grady hizo lo mismo en agosto y acabó en octubre." : has("DELETE") ? "Has *tirado* la tarjeta. Solo había que corregirla." : has("INSERT") ? "Ahora hay *dos*. Hay que corregir la que ya estaba." : has("SELECT") ? "Eso la mira, pero *no la cambia*. Hay que perforarla de nuevo." : has("UPDATE") && after("SET")?.u !== "PARADA" ? "Esa casilla estaba bien. La del agujero tapado es *parada*." : null;
    case "lc12": return !has("JOIN") ? "Has contado *viajes*. Falta engancharlos con los billetes." : !has("ON") && !has("USING") ? "Sin ON, cada billete se engancha con *todos* los viajes. Así todos son culpables." : !has("GROUP") ? "Todos en *el mismo montón*. Hace falta uno por empleado." : cols < 2 ? "Salen los nombres. Falta *cuántas veces*." : has("LIMIT") ? "No le quites a nadie. Quiero ver también a *los otros*." : has("ORDER") && /^(VIAJES|EMPLEADO)$/.test(after("BY") ? T[T.map((x) => x.u).lastIndexOf("BY") + 1]?.u ?? "" : "") ? "Están por orden *alfabético*. Ponlos por número de veces." : !has("ORDER") || !has("DESC") ? "Está bien contado. Ahora, *de más a menos*." : null;
  }
  return null;
}
