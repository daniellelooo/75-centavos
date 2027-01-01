// El conteo de hasta dónde llega la gente. POST suma uno a una casilla (juego, misión, día) y no guarda nada de quien avisa.
// GET devuelve los totales, solo a las cuentas de CIFRAS_DE (ids de Clerk separados por comas).
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, sql, userIdOf } from "./_lib.js";

const MISIONES: Record<string, number> = { "75-centavos": 30, "diez-dias": 12, "la-consulta": 12, "codigo-cuervo": 12, medianoche: 12 };
/** ¿Es una casilla que existe? Con esto nadie puede llenar la tabla de basura. */
export function casilla(juego: string, hito: string): boolean {
  const n = MISIONES[juego]; if (!n) return false; if (["telefono", "empieza", "fin"].includes(hito)) return true;
  const m = /^m([1-9]\d?)$/.exec(hito); return !!m && +m[1] <= n;
}
/** El día en Colombia (UTC-5 todo el año). */
export const diaDe = (ms: number): string => new Date(ms - 5 * 3600e3).toISOString().slice(0, 10);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "POST") {
    // solo desde el propio sitio, y solo el publicado: las vistas previas comparten la base
    if (req.headers["sec-fetch-site"] && req.headers["sec-fetch-site"] !== "same-origin") return json(res, 403, { error: "desde otro sitio" });
    let b: { j?: unknown; h?: unknown }; try { b = (typeof req.body === "string" ? JSON.parse(req.body) : req.body) ?? {}; } catch { return json(res, 400, { error: "no se entiende" }); }
    const juego = String(b.j ?? ""), hito = String(b.h ?? ""); if (!casilla(juego, hito)) return json(res, 400, { error: "casilla desconocida" });
    if (process.env.VERCEL_ENV === "production") await sql`insert into pasos (dia, juego, hito, n) values (${diaDe(Date.now())}, ${juego}, ${hito}, 1) on conflict (dia, juego, hito) do update set n = pasos.n + 1`;
    res.status(204).end(); return;
  }
  if (req.method !== "GET") return json(res, 405, { error: "método no permitido" });
  const yo = await userIdOf(req); if (!yo) return json(res, 401, { error: "sin sesión" });
  if (!(process.env.CIFRAS_DE ?? "").split(",").map((s) => s.trim()).filter(Boolean).includes(yo)) return json(res, 403, { error: "estas cifras no son de esta cuenta", id: yo });
  const dias = Math.max(0, Math.min(3650, Math.floor(Number(req.query.dias)) || 0)), desde = dias ? diaDe(Date.now() - (dias - 1) * 864e5) : "2000-01-01";
  const filas = await sql`select juego, hito, sum(n)::int as n from pasos where dia >= ${desde} group by juego, hito`;
  return json(res, 200, { filas });
}
