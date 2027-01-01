// Parte una consulta en sus trozos (SELECT, FROM, JOIN, WHERE...) con su sitio en el texto. Es solo para dibujar:
// quien de verdad la entiende es SQLite. Si no se reconoce la forma, no hay mesa y la respuesta sale impresa igual.
export type Kind = "select" | "from" | "join" | "where" | "group" | "having" | "order" | "limit" | "update" | "set";
export interface Clause { k: Kind; /** texto sin la palabra clave */ body: string; /** texto entero, tal como lo escribió el jugador */ raw: string; a: number; b: number }
export interface Source { table: string; alias: string; on?: string; left?: boolean }
export interface Plan {
  kind: "select" | "update";
  text: string;
  clauses: Clause[];
  sources: Source[];
  distinct: boolean;
  select: string;
  get(k: Kind): Clause | undefined;
}
interface Tok { t: string; u: string; a: number; b: number; d: number; w: boolean }

/** Palabras, textos, números y signos, con la profundidad de paréntesis. Los comentarios se saltan. */
export function tokens(code: string): Tok[] {
  const re = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"|\[[^\]]*\]|[A-Za-zÀ-ÿ_][\wÀ-ÿ]*|\d+(?:\.\d+)?|<>|<=|>=|!=|==|\|\||[^\s]/g, out: Tok[] = [];
  let d = 0;
  for (const m of code.matchAll(re)) {
    const t = m[0]; if (t.startsWith("--") || t.startsWith("/*")) continue;
    if (t === ")") d--;
    out.push({ t, u: t.toUpperCase(), a: m.index, b: m.index + t.length, d, w: /^[A-Za-zÀ-ÿ_]/.test(t) });
    if (t === "(") d++;
  }
  return out;
}
const unquote = (s: string) => s.replace(/^["[]|["\]]$/g, "");

export function plan(code: string): Plan | null {
  let T = tokens(code); while (T.length && T[T.length - 1].t === ";") T = T.slice(0, -1);
  if (!T.length || T.some((t) => t.t === ";")) return null;
  if (T.some((t, i) => i && t.d === 0 && /^(UNION|INTERSECT|EXCEPT|WITH)$/.test(t.u)) || T[0].u === "WITH") return null;
  const at: { k: Kind; i: number; n: number; left?: boolean; cross?: boolean }[] = [];
  for (let i = 0; i < T.length; i++) {
    const t = T[i], x = T[i + 1]?.u; if (t.d || !t.w) continue;
    if (t.u === "SELECT") at.push({ k: "select", i, n: 1 }); else if (t.u === "FROM") at.push({ k: "from", i, n: 1 }); else if (t.u === "WHERE") at.push({ k: "where", i, n: 1 });
    else if (t.u === "GROUP" && x === "BY") at.push({ k: "group", i, n: 2 }); else if (t.u === "ORDER" && x === "BY") at.push({ k: "order", i, n: 2 }); else if (t.u === "HAVING") at.push({ k: "having", i, n: 1 }); else if (t.u === "LIMIT") at.push({ k: "limit", i, n: 1 });
    else if (t.u === "UPDATE") at.push({ k: "update", i, n: 1 }); else if (t.u === "SET") at.push({ k: "set", i, n: 1 });
    else if (/^(LEFT|INNER|CROSS|JOIN|RIGHT|FULL|NATURAL)$/.test(t.u)) { let n = 0, left = false, odd = false; while (T[i + n] && /^(LEFT|RIGHT|FULL|INNER|OUTER|CROSS|NATURAL)$/.test(T[i + n].u)) { left ||= T[i + n].u === "LEFT"; odd ||= /RIGHT|FULL|NATURAL/.test(T[i + n].u); n++; } if (T[i + n]?.u !== "JOIN" || odd) return null; at.push({ k: "join", i, n: n + 1, left }); i += n; }
  }
  if (!at.length || at[0].i) return null;
  const clauses: Clause[] = at.map((c, j) => { const end = (at[j + 1]?.i ?? T.length) - 1, a = T[c.i].a, b = T[end].b, body = end >= c.i + c.n ? code.slice(T[c.i + c.n].a, b) : ""; return { k: c.k, a, b, body, raw: code.slice(a, b) }; });
  const get = (k: Kind) => clauses.find((c) => c.k === k), one = (k: Kind) => clauses.filter((c) => c.k === k).length <= 1;
  if (!(["select", "from", "where", "group", "having", "order", "limit", "update", "set"] as Kind[]).every(one)) return null;
  const src = (body: string): Source | null => { const t = tokens(body); if (!t.length || !(t[0].w || /^["[]/.test(t[0].t))) return null; let i = 1, alias = unquote(t[0].t); if (t[i]?.u === "AS") i++; if (t[i] && (t[i].w || t[i].t[0] === '"') && t[i].u !== "ON" && t[i].u !== "USING") { alias = unquote(t[i].t); i++; } const s: Source = { table: unquote(t[0].t), alias }; if (t[i]?.u === "ON") s.on = body.slice(t[i].b).trim(); else if (t[i]) return null; return s; };
  if (clauses[0].k === "update") { const s = src(clauses[0].body); return s && get("set") ? { kind: "update", text: code, clauses, sources: [s], distinct: false, select: "", get } : null; }
  const sel = get("select"), from = get("from"); if (!sel || !from) return null;
  const sources: Source[] = []; const f = src(from.body); if (!f) return null; sources.push(f);
  at.filter((c) => c.k === "join").forEach((c, j) => { const s = src(clauses.filter((q) => q.k === "join")[j].body); if (s) { s.left = c.left; sources.push(s); } });
  if (sources.length !== 1 + at.filter((c) => c.k === "join").length || sources.length > 2) return null;
  const distinct = /^distinct\b/i.test(sel.body);
  return { kind: "select", text: code, clauses, sources, distinct, select: sel.body.replace(/^(distinct|all)\b\s*/i, ""), get };
}
/** Hay una función de resumen en el SELECT. */
export const summarizes = (s: string) => /\b(count|sum|avg|min|max|total|group_concat)\s*\(/i.test(s.replace(/'(?:[^']|'')*'/g, "''"));
/** Trozos de una lista separada por comas de primer nivel. */
export function items(s: string): string[] {
  const out: string[] = []; let last = 0; for (const t of tokens(s)) if (t.t === "," && !t.d) { out.push(s.slice(last, t.a).trim()); last = t.b; }
  out.push(s.slice(last).trim()); return out.filter(Boolean);
}
