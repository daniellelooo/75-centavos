// Lo que el jugador lleva en cada historia, leído de este navegador: para "Seguir jugando", el directorio y el perfil.
export type Historia = "75-centavos" | "diez-dias" | "la-consulta" | "codigo-cuervo" | "medianoche";
export interface Partida { id: Historia; titulo: string; enlace: string; hechas: number; total: number; acabada: boolean; /** Ya empezó y le falta. */ enMarcha: boolean; taza: boolean; horas: number }

const DATOS: [Historia, string, string, number][] = [["75-centavos", "75 Centavos", "/75-centavos/", 30], ["diez-dias", "Diez días", "/diez-dias/", 12], ["la-consulta", "La consulta", "/la-consulta/", 12], ["codigo-cuervo", "Código Cuervo", "/codigo-cuervo/", 12], ["medianoche", "Medianoche", "/medianoche/", 12]];
const lee = <T>(k: string, si: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? "null") as T) ?? si; } catch { return si; } };

/** La taza roja desportillada: hay una escondida en cada historia. */
export const tazas = () => new Set(lee<string[]>("eternal.tazas.v1", []));

export function partidas(): Partida[] {
  const t = tazas();
  return DATOS.map(([id, titulo, enlace, total]) => {
    const p = lee<{ done?: number; introSeen?: boolean; finished?: boolean; playMs?: number }>(id === "75-centavos" ? "75centavos.save.v1" : `eternal.${id}.v1`, {}), hechas = Math.min(total, p.done ?? 0), acabada = !!p.finished || hechas >= total;
    return { id, titulo, enlace, hechas, total, acabada, enMarcha: !acabada && (hechas > 0 || !!p.introSeen), taza: t.has(id), horas: (p.playMs ?? 0) / 3.6e6 };
  });
}
