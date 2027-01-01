// Lo que se monta en la máquina para cada encargo y cómo se mueve con el resultado del jugador.
import * as THREE from "three";
import type { RunOutput } from "../../game/sandbox";
import { suena } from "../audio";
import { ALFABETO, CONTENT, cesar, contarLetras, descesar, vig } from "../../stories/codigo-cuervo/content";
import { caja, T } from "../papel/tinta";
import { recorta } from "../papel/tijera";
import type { Filas } from "./fichas";
import type { Maquina } from "./maquina";

export interface Mec { corre(o: RunOutput[], bien: boolean): Promise<void> }
const caso = (id: string) => CONTENT.missions.find((m) => m.id === id)!.cases[0]!.globals(), pr = (o: RunOutput[]): unknown[] => { const p = o[0]?.values.__probe; return Array.isArray(p) ? p : []; }, tx = (v: unknown): v is string => typeof v === "string", num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const esp = (M: Maquina, d: number) => M.L.tween(d, () => {}), tac = () => suena("ficha");
const voltea = (F: Filas, v: unknown, bien: boolean, d = 0.02) => F.escribe(tx(v) ? v.toUpperCase().slice(0, 90) : "", bien ? "claro" : "mal", d, tac);
/** La clave repetida bajo el texto, saltando los espacios. */
export const bajo = (t: string, k: string) => { let j = 0; return [...t].map((c) => (c === " " ? " " : k[j++ % k.length]!)).join(""); };
async function muevea(M: Maquina, o: THREE.Object3D, x: number, y: number, d = 0.5, alto = 0.4): Promise<void> { const a = o.position.x, b = o.position.y, z = o.position.z; await M.L.tween(d, (k) => { o.position.set(a + (x - a) * k, b + (y - b) * k, z + Math.sin(k * Math.PI) * alto); M.c.sucio = 2; }); o.position.z = z; }
const reparte = (M: Maquina, ps: string[], y0: number, px: number, ancho: number, o: { fondo?: string; tinta?: string } = {}) => { const W = ps.map((p) => (p.length * px * 0.66 + px * 1.5) / 100), filas: number[][] = [[]]; let w = 0; ps.forEach((_, i) => { if (w + W[i]! > ancho && filas.at(-1)!.length) { filas.push([]); w = 0; } filas.at(-1)!.push(i); w += W[i]!; }); const s: [number, number][] = []; filas.forEach((f, j) => { const t = f.reduce((a, i) => a + W[i]!, 0); let x = -t / 2; for (const i of f) { s[i] = [x + W[i]! / 2, y0 - j * px * 0.026]; x += W[i]!; } }); return { g: ps.map((p, i) => M.tarjeta(p, s[i]![0], s[i]![1], { px, ...o })), s }; };

export const ARMA: Record<string, (M: Maquina) => Mec> = {
  cc1: (M) => {
    const t = caso("cc1").mensaje as string, F = M.filas(t, 0, 3.42, { hueco: true }), N = M.numero(3, "letras", 0, 1.35, 1.7), L = t.replaceAll(" ", "").length; N.pon(0);
    return { async corre(o) { const n = num(o[0]?.values.letras), todas = n === t.length; N.pon(0); let k = 0; for (let i = 0; i < t.length; i++) { if (t[i] === " " && !todas) continue; void F.salta(i); if (n !== null && k < n) { N.pon(++k); tac(); } await esp(M, 0.045); } if (n === null || n !== (todas ? t.length : L)) { await esp(M, 0.2); N.pon(o[0]?.values.letras); } } };
  },
  cc2: (M) => {
    const t = caso("cc2").mensaje as string, F = M.filas(t, 0, 3.42, {}), N = M.numero(3, "posición", 0, 1.25, 1.5), m = M.c.malla(recorta([-98, -28, 98, 28], (c) => { caja(c, -96, -26, 192, 52, T.rojo, 3); c.save(); c.globalCompositeOperation = "destination-out"; caja(c, -89, -19.5, 178, 39, "#000", 1); c.restore(); }, { k: 4, margen: 1.8 }), { grano: 0.05 }), casa: [number, number] = [-1.5, 1.9]; m.position.set(casa[0], casa[1], 0.09); M.sitio.add(m);
    return { async corre(o) { const v = o[0]?.values ?? {}, l = v.limpio, p = num(v.posicion); N.pon("?"); if (tx(l)) await F.escribe(l, "cifra", 0.018, tac); const a = p !== null && p >= 0 ? F.donde[p] : undefined, b = p !== null ? F.donde[p + 5] : undefined; if (a && b && a[1] === b[1]) { await muevea(M, m, (a[0] + b[0]) / 2, 3.42 + a[1], 0.8, 0.2); suena("solapa"); } else await muevea(M, m, casa[0], casa[1], 0.5, 0.2); N.pon(v.posicion); } };
  },
  cc3: (M) => {
    const R = M.rueda(-1.16, 2.16, 1), P: [string, number][] = [["C", 2], ["Y", 3], [caso("cc3").__letra as string, caso("cc3").__salto as number]], f = P.map(([l, s], i) => { const y = 3.2 - i * 1.02; M.ficha(l, "cifra", 0.98, y, 1.3); M.etiqueta(`+${s}`, 1.6, y, { px: 22, fondo: T.hielo }); return M.ficha(" ", "hueco", 2.22, y, 1.3); });
    return { async corre(o) { const p = pr(o); for (const q of f) q.pon(" ", "hueco"); for (let i = 0; i < 3; i++) { const [l, s] = P[i]!, v = p[i]; await R.va(s, 0.7); await esp(M, 0.12); f[i]!.pon(tx(v) && v.length === 1 ? v : "?", v === cesar(l, s) ? "claro" : "mal"); M.c.sucio = 2; suena("ficha"); await esp(M, 0.3); } } };
  },
  cc4: (M) => {
    const g = caso("cc4"), t = g.mensaje as string, F = M.filas(t, 0, 3.56), R = M.rueda(-1.45, 1.3, 0.62), N = M.numero(2, "salto", 1.35, 1.5, 1.6); N.pon(0);
    return { async corre(o) { const v = pr(o)[2]; await F.escribe(t, "cifra", 0); await R.va(g.salto as number, 0.8); N.pon(g.salto); await voltea(F, v, v === descesar(t, g.salto as number), 0.045); } };
  },
  cc5: (M) => {
    const t = caso("cc5").mensaje as string, ls = [...new Set(t.replaceAll(" ", ""))].sort(), F = M.filas(t, 0, 3.66, { esc: 0.86, ancho: 20, paso: 0.44 }), B = M.tiras(ls, 11, 0, 0.98, 0.86);
    return { async corre(o) { const c = (o[0]?.values.cuenta ?? {}) as Record<string, unknown>, k: Record<string, number> = {}; for (const l of ls) B.pon(l, 0); for (let i = 0; i < t.length; i++) { const l = t[i]!; if (l === " ") continue; void F.salta(i, 0.1, 0.16); const m = num(c[l]); k[l] = (k[l] ?? 0) + 1; if (m !== null && k[l]! <= m) { void B.sube(l, k[l]!, 0.2); suena("tira"); } await esp(M, 0.07); } for (const l of ls) { const m = num(c[l]); if (m !== null && m !== k[l]) void B.sube(l, Math.min(13, Math.max(0, m)), 0.3); if (m === null) B.t.get(l)!.f.pon(l, "mal"); } await esp(M, 0.35); } };
  },
  cc6: (M) => {
    const t = caso("cc6").__texto as string, c = contarLetras(t), ls = Object.keys(c).sort(), B = M.tiras(ls, 11, 0, 1.15, 0.9); for (const l of ls) B.pon(l, c[l]!); const f = M.ficha(" ", "hueco", 0, 3.5, 1.5); f.g.position.x = 2.2; M.etiqueta("la que más sale", 1.15, 3.5, { px: 16, fondo: T.hielo });
    return { async corre(o) { const v = pr(o)[1], l = tx(v) ? v : ""; f.pon(" ", "hueco"); for (const q of ls) B.t.get(q)!.f.pon(q, "cifra"); let m = ""; for (const q of ls) { if (!m || c[q]! > c[m]!) m = q; void B.sube(q, c[q]! + 0.35, 0.1).then(() => B.sube(q, c[q]!, 0.12)); suena("tira"); await esp(M, 0.09); } await B.marca(l); f.pon(l.length === 1 ? l : typeof v === "number" ? String(v).slice(-1) : "?", l === m ? "claro" : "mal"); M.c.sucio = 2; if (l === m) suena("solapa"); } };
  },
  cc7: (M) => {
    const c = caso("cc7").cuenta as Record<string, number>, ls = Object.keys(c), B = M.tiras(ls, 10, -1.12, 1.15, 0.56); B.g.scale.set(0.56, 0.9, 1); for (const q of B.t.values()) q.g.scale.x *= 1.55; for (const l of ls) B.pon(l, c[l]!); const R = M.rueda(1.72, 2.62, 0.64), N = M.numero(2, "salto", 1.72, 1.12, 1.35); N.pon(0);
    return { async corre(o) { const { ranking: r, salto: s } = o[0]?.values ?? {}; N.pon("?"); if (Array.isArray(r) && r.length === ls.length && r.every((x) => x in c)) { suena("tira"); await B.ordena(r as string[], 1); suena("solapa"); await B.marca(r[0] as string); } const n = num(s); if (n !== null) await R.va(((Math.round(n) % 26) + 26) % 26, 0.9); N.pon(s); } };
  },
  cc8: (M) => {
    const t = caso("cc8").mensaje as string, ps = t.split(" "), { g, s } = reparte(M, ps, 3.3, 34, 5.2), F = M.filas(ps.slice().reverse().join(" "), 0, 1.35, { ancho: 16, hueco: true }); for (const f of F.f) f.pon(" ", "hueco"); void s;
    return { async corre(o, bien) { const v = pr(o)[1], q = tx(v) ? v.split(" ") : []; await F.escribe("", "cifra", 0); const libres = ps.map((_, i) => i), dest = q.map((w) => { const k = libres.findIndex((i) => ps[i] === w); return k < 0 ? -1 : libres.splice(k, 1)[0]!; }); if (q.length === ps.length && dest.every((d) => d >= 0)) { const W = q.map((w) => (w.length * 34 * 0.66 + 51) / 100); let x = 0, y = 3.3; const fila: number[] = []; const cierra = () => { let a = -fila.reduce((n, i) => n + W[i]!, 0) / 2; for (const i of fila) { void muevea(M, g[dest[i]!]!, a + W[i]! / 2, y, 0.9, 0.3 + i * 0.07); a += W[i]!; } fila.length = 0; }; q.forEach((_, i) => { if (x + W[i]! > 5.2 && fila.length) { cierra(); y -= 0.884; x = 0; } fila.push(i); x += W[i]!; }); cierra(); suena("hoja"); await esp(M, 1); suena("solapa"); } await voltea(F, v, bien || v === ps.slice().reverse().join(" ")); } };
  },
  cc9: (M) => {
    const k = caso("cc9").__clave as string, F = M.filas(k, 0, 3.1, { esc: 2.5, estilo: "clave" }), x0 = -((k.length - 1) * 0.75) / 2, n = [...k].map((_, i) => M.numero(2, "", x0 + i * 0.75, 1.75, 1.05)); for (const q of n) q.pon(" "); M.etiqueta("La A es 0. La Z es 25.", 0, 0.78, { px: 17, fondo: T.hielo });
    return { async corre(o) { const v = pr(o)[1]; for (const q of n) q.pon(" "); for (let i = 0; i < k.length; i++) { void F.salta(i); await esp(M, 0.16); const q = Array.isArray(v) ? v[i] : undefined; n[i]!.pon(typeof q === "string" ? NaN : q); tac(); await esp(M, 0.14); } } };
  },
  cc10: (M) => tripe(M, caso("cc10").mensaje as string, caso("cc10").clave as string, -1, (o) => pr(o)[1]),
  cc11: (M) => {
    const t = caso("cc11").__texto as string, F = M.filas(t, 0, 3.56), R = M.rueda(-1.45, 1.3, 0.62), N = M.numero(2, "salto", 1.35, 1.5, 1.6); N.pon(0);
    return { async corre(o) { const v = num(pr(o)[0]), fin = v !== null && v >= 0 && v < 26 ? Math.round(v) : 25; R.ang = 0; N.pon(0); for (let s = 0; s <= fin; s++) { const d = descesar(t, s), b = s === fin && v !== null && v >= 0 && d.includes("TIEMPO"); if (s) void R.da(1, 0.1); suena("rueda"); N.pon(s); F.f.forEach((f, i) => { if (t[i] !== " ") f.pon(d[i]!, b ? "claro" : "cifra"); }); M.c.sucio = 2; await esp(M, 0.17); } N.pon(pr(o)[0]); } };
  },
  cc12: (M) => {
    const g = caso("cc12"), t = g.mensaje as string, ks = g.claves as string[], F = M.filas(t, 0, 3.62), { g: c, s } = reparte(M, ks, 1.5, 25, 5.3, { fondo: T.mostaza, tinta: T.noche });
    return { async corre(o) { const v = pr(o)[0]; for (const [i, x] of c.entries()) x.position.set(s[i]![0], s[i]![1], 0.05); const cual = ks.findIndex((k) => vig(t, k, -1) === v); for (let i = 0; i <= (cual < 0 ? ks.length - 1 : cual); i++) { void muevea(M, c[i]!, s[i]![0], s[i]![1] + 0.16, 0.3, 0.3).then(() => (i === cual ? undefined : muevea(M, c[i]!, s[i]![0], s[i]![1], 0.2, 0.05))); suena("solapa"); const d = vig(t, ks[i]!, -1); F.f.forEach((f, q) => { if (t[q] !== " ") f.pon(d[q]!, "cifra"); }); M.c.sucio = 2; await esp(M, 0.55); } await voltea(F, tx(v) && v ? v : t, cual >= 0 && (v as string).includes("CONVOY"), 0.012); } };
  },
  falso: (M) => tripe(M, "EL CONVOY PASARA POR LA ROCA NEGRA AL AMANECER", "PINZON", 1, (o) => pr(o)[1]),
  orden: (M) => { const v: Record<string, number> = { A: 4, B: 10, C: 2, D: 7 }, ls = Object.keys(v), B = M.tiras(ls, 11, 0, 1.15, 0.9); for (const l of ls) B.pon(l, v[l]!); return { async corre(o) { const r = o[0]?.values.tiras; if (Array.isArray(r)) { const q = r.map((n) => ls.find((l) => v[l] === n)).filter((l): l is string => !!l); if (q.length === 4) { suena("tira"); await B.ordena(q, 0.9); suena("solapa"); } } } }; },
  maiz: (M) => { const ps = ["CLAVOS", "TRAPOS", "MAIZ"], { g, s } = reparte(M, ps, 2.75, 30, 5.6), N = M.numero(2, "caja", 0, 1.3, 1.5); N.pon("?"); return { async corre(o) { const v = pr(o)[0], n = num(v) ?? 0, fin = n < 0 ? 0 : Math.min(2, n); for (let i = 0; i <= fin; i++) { await muevea(M, g[i]!, s[i]![0], s[i]![1] + 0.28, 0.3, 0.3); suena("solapa"); if (i < fin || n < 0) await muevea(M, g[i]!, s[i]![0], s[i]![1], 0.24, 0.1); } N.pon(v); } }; },
};
/** Tres renglones: lo que llega, la clave repetida y lo que sale. */
export function tripe(M: Maquina, t: string, k: string, dir: 1 | -1, sale: (o: RunOutput[]) => unknown): Mec {
  const largo = t.length > 34, e = largo ? 0.9 : 0.94, ancho = largo ? 18 : 16, y = 3.62, P = 1.3, K = M.filas(bajo(t, k), 0, y - 0.4 * e, { paso: P, esc: e, ancho, estilo: "clave" }), R = M.filas(t, 0, y - 0.8 * e, { paso: P, esc: e, ancho, hueco: true }); M.filas(t, 0, y, { paso: P, esc: e, ancho, estilo: dir > 0 ? "claro" : "cifra" }); for (const [i, f] of R.f.entries()) { f.m.visible = t[i] !== " "; f.pon(" ", "hueco"); } for (const f of K.f) f.g.scale.setScalar(0.86);
  return { async corre(o) { const v = sale(o), w = vig(t, k, dir); for (const [i, f] of R.f.entries()) { f.pon(" ", "hueco"); f.m.visible = t[i] !== " "; } for (let i = 0; i < t.length; i++) { if (t[i] === " ") continue; void K.salta(i, 0.05, 0.14); const c = tx(v) ? v[i] : undefined; void R.voltea(i, c && /[A-Z]/.test(c) ? c : "?", c === w[i] ? (dir > 0 ? "cifra" : "claro") : "mal", 0.16); tac(); await esp(M, 0.06); } await esp(M, 0.2); } };
}
export { ALFABETO };
