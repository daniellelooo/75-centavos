// Qué le pasa a cada tarjeta en cada trozo de la consulta. Se averigua preguntándoselo a SQLite con las filas marcadas.
import { items, plan, summarizes, type Clause, type Plan, type Source } from "./plan";
import { ask, type Table } from "./sql";

export interface Deck { src: Source; columns: string[]; rows: { id: string; fields: string[] }[] }
/** Una fila de trabajo: qué tarjeta de la primera tabla y cuál de la segunda (null si el sitio está vacío). */
export type Pair = [string, string | null];
export interface Trace {
  plan: Plan; decks: Deck[];
  joined?: Pair[]; kept?: Pair[];
  /** Montón de cada fila y su etiqueta. */
  piles?: { key: string; label: string; rows: Pair[]; out?: unknown[] }[];
  /** Montones que pasan el HAVING. */
  left?: string[];
  ordered?: Pair[] | string[]; limited?: Pair[] | string[];
  /** Filas iguales tras el SELECT (DISTINCT): cada grupo se queda en una. */
  same?: Pair[][];
  changed?: string[]; after?: Deck;
  result?: Table;
}
const str = (v: unknown) => (v === null || v === undefined ? "NULL" : String(v));
const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
const deck = (src: Source, n: number, t: Table): Deck => ({ src, columns: t.columns.slice(1), rows: t.rows.map((r) => ({ id: `${n}:${String(r[0])}`, fields: r.slice(1).map(str) })) });

export async function trace(code: string, setup: string): Promise<Trace | null> {
  const p = plan(code); if (!p) return null;
  const all = (s: Source) => `SELECT rowid AS _r, * FROM ${q(s.table)}`, body = (c?: Clause) => c?.body.trim() ?? "";
  if (p.kind === "update") {
    const s = p.sources[0], w = body(p.get("where")), out = await ask(setup, [all(s), `SELECT rowid FROM ${q(s.table)}${w ? ` WHERE ${w}` : ""}`, code, all(s)]);
    if (!out || out.some((t) => t.error)) return null; const d = deck(s, 0, out[0]);
    return { plan: p, decks: [d], changed: out[1].rows.map((r) => `0:${String(r[0])}`), after: deck(s, 0, out[3]) };
  }
  const [a, b] = p.sources, as = (s: Source) => `${q(s.table)} AS ${q(s.alias)}`, from = `FROM ${as(a)}${b ? ` ${b.left ? "LEFT " : ""}JOIN ${as(b)}${b.on ? ` ON ${b.on}` : ""}` : ""}`;
  const mark = `${q(a.alias)}.rowid AS _a, ${b ? `${q(b.alias)}.rowid` : "NULL"} AS _b`, W = body(p.get("where")), where = W ? ` WHERE ${W}` : "", H = body(p.get("having")), O = body(p.get("order")), L = body(p.get("limit")), sel = items(p.select), sum = summarizes(p.select) || summarizes(H);
  const G = items(body(p.get("group"))).map((g) => (/^\d+$/.test(g) ? (sel[+g - 1] ?? g).replace(/\s+as\s+\S+$/i, "") : sel.find((s) => new RegExp(`\\s+as\\s+"?${g.replace(/\W/g, "\\$&")}"?$`, "i").test(s))?.replace(/\s+as\s+\S+$/i, "") ?? g)), grouped = G.length > 0 || sum, gs = G.length ? `, ${G.join(", ")}` : "", by = G.length ? ` GROUP BY ${G.join(", ")}` : "";
  const ask1: Record<string, string> = { a: all(a), result: code, joined: `SELECT ${mark} ${from}`, kept: `SELECT ${mark} ${from}${where}` };
  if (b) ask1.b = all(b);
  if (grouped) { ask1.piles = `SELECT ${mark}${gs} ${from}${where}`; const end = `${from}${where}${by}${H ? ` HAVING ${H}` : ""}`, head = `SELECT ${G.length ? G.map((g, i) => `${g} AS _g${i}`).join(", ") + ", " : ""}${p.select}`; ask1.left = `${head} ${end}`; if (O) ask1.ordered = `${head} ${end} ORDER BY ${O}`; if (L) ask1.limited = `${head} ${end}${O ? ` ORDER BY ${O}` : ""} LIMIT ${L}`; }
  else { const list = `SELECT ${mark}, ${p.select} ${from}${where}`; if (p.distinct) ask1.same = list; if (O) ask1.ordered = `${list} ORDER BY ${O}`; if (L) ask1.limited = `${list}${O ? ` ORDER BY ${O}` : ""} LIMIT ${L}`; }
  const names = Object.keys(ask1), got = await ask(setup, names.map((n) => ask1[n])); if (!got) return null;
  const t: Record<string, Table | undefined> = {}; names.forEach((n, i) => { t[n] = got[i].error ? undefined : got[i]; });
  if (!t.a || !t.result || (b && !t.b)) return null;
  const pair = (r: unknown[]): Pair => [`0:${String(r[0])}`, r[1] === null ? null : `1:${String(r[1])}`], n = G.length, key = (r: unknown[]) => r.map(str).join(" · ");
  const out: Trace = { plan: p, decks: [deck(a, 0, t.a), ...(b && t.b ? [deck(b, 1, t.b)] : [])], result: t.result };
  if (b) out.joined = t.joined?.rows.map(pair); if (W) out.kept = t.kept?.rows.map(pair);
  if (grouped && t.piles && t.left) {
    const m = new Map<string, Pair[]>(); for (const r of t.piles.rows) { const k = key(r.slice(2)); m.set(k, [...(m.get(k) ?? []), pair(r)]); } const vals = new Map(t.left.rows.map((r) => [key(r.slice(0, n)), r.slice(n)]));
    out.piles = [...m].map(([k, rows]) => ({ key: k, label: k, rows, out: vals.get(k) })); if (H) out.left = [...vals.keys()]; if (t.ordered) out.ordered = t.ordered.rows.map((r) => key(r.slice(0, n))); if (t.limited) out.limited = t.limited.rows.map((r) => key(r.slice(0, n)));
  } else { if (t.same) { const m = new Map<string, Pair[]>(); for (const r of t.same.rows) { const k = key(r.slice(2)); m.set(k, [...(m.get(k) ?? []), pair(r)]); } out.same = [...m.values()]; } out.ordered = t.ordered?.rows.map(pair); out.limited = t.limited?.rows.map(pair); }
  return out;
}
/** Casillas que se leen en el SELECT, como "tabla:columna". null si se piden todas o si lo que sale son cuentas. */
export function readColumns(t: Trace): Set<string> | null {
  const sel = items(t.plan.select), out = new Set<string>(); if (sel.some((s) => s.includes("*")) || summarizes(t.plan.select)) return null;
  for (const s of sel) { const m = /^(?:"?(\w+)"?\.)?"?([\wÀ-ÿ]+)"?/.exec(s); if (!m) continue; t.decks.forEach((d, n) => { const own = !m[1] || [d.src.alias, d.src.table].some((x) => x.toLowerCase() === m[1].toLowerCase()), i = d.columns.findIndex((c) => c.toLowerCase() === m[2].toLowerCase()); if (own && i >= 0) out.add(`${n}:${i}`); }); }
  return out.size ? out : null;
}
/** Columnas que se miran en una condición, para enseñarlas en la pestaña de la tarjeta. */
export function looked(cond: string, d: Deck): number[] {
  const own = [d.src.alias, d.src.table].map((x) => x.toLowerCase()), seen = new Set<string>();
  for (const m of cond.replace(/'(?:[^']|'')*'/g, "''").matchAll(/(?:"?([\wÀ-ÿ]+)"?\s*\.\s*)?"?([A-Za-zÀ-ÿ_][\wÀ-ÿ]*)"?/g)) if (!m[1] || own.includes(m[1].toLowerCase())) seen.add(m[2].toLowerCase());
  return d.columns.map((c, i) => (seen.has(c.toLowerCase()) ? i : -1)).filter((i) => i >= 0);
}
