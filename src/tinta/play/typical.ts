// Lo que diría alguien que mira por encima del hombro: los tropiezos de siempre, misión por misión.
// Solo se usa cuando la consulta ha corrido pero no contesta lo que se pedía.
import type { SqlTable } from "../../game/sandbox-sql";
import { tokens } from "./plan";

export function typical(id: string, code: string, t: SqlTable | null): string | null {
  const T = tokens(code), has = (...w: string[]) => w.every((q) => T.some((x) => x.u === q)), n = t?.rows.length ?? 0, cols = t?.columns.length ?? 0, none = "*Ninguna*. ¿Está escrito igual que en la tarjeta, mayúsculas incluidas?";
  switch (id) {
    case "lc1": return has("*") ? "Salen *todas* las casillas. Pide solo las dos, con una coma en medio." : cols === 1 && !has(",") ? "Falta la *coma*. Sin ella cree que una columna es el apodo de la otra." : null;
    case "lc2": return !has("WHERE") ? "Ha impreso *el avión entero*. Dile cuál con WHERE." : !n ? none : !has("*") ? "Quieren la tarjeta *entera*: con el asterisco salen todas las casillas." : null;
    case "lc3": return has("OR") ? "Con OR basta con *una* de las dos. Tú necesitas las dos a la vez." : !has("WHERE") ? "Están *los diez*. Falta poner las condiciones." : !n ? none : !has("AND") ? "Vas por la mitad: falta *la otra condición*." : null;
    case "lc4": return !has("ORDER") ? "¿La última según quién? Ordénalas primero por *hora*." : !has("DESC") ? "Esa es la *primera*. De la más tarde a la más temprana es DESC." : !has("LIMIT") ? "Bien ordenadas. Ahora quédate con *una*." : null;
    case "lc5": return !has("DISTINCT") ? "Reno sale *cuatro* veces. Pídelas sin repetir." : null;
    case "lc7": return !has("GROUP") ? "Una sola fila: lo ha contado *todo junto*. Dile por qué columna agrupar." : null;
    case "lc8": return !has("GROUP") ? "Primero los *montones*: GROUP BY ciudad. Luego se mira cuáles se quedan." : !has("HAVING") ? "Salen las seis. Falta mirar *los montones* y tirar los pequeños." : has(">") && !has(">=") && /\D3\b/.test(code) ? "«Tres o más» *incluye* el tres. Con > se queda fuera." : null;
    case "lc9": return has("JOIN") && !has("ON") ? "Sin ON, cada turno se engancha con *los ocho* empleados. Cuarenta parejas y casi todas mentira." : !has("JOIN") ? "Eso es media historia. La otra mitad está en *la otra caja*." : null;
    case "lc10": return /=\s*null/i.test(code) ? "Nada es igual a NULL, *ni otro NULL*. Por los huecos se pregunta con IS NULL." : has("JOIN") && !has("LEFT") ? "JOIN tira a quien no tiene pareja. Y son *justo los que buscas*." : has("LEFT") && !has("WHERE") ? "Están los ocho. Quédate con los que tienen *el hueco* al lado." : null;
    case "lc11": return has("UPDATE") && !has("WHERE") ? "Has cambiado *las quince*. Grady hizo lo mismo en agosto y acabó en octubre." : has("SELECT") ? "Eso la mira, pero *no la cambia*. Hay que perforarla de nuevo." : null;
    case "lc12": return !has("GROUP") ? "Todos en *el mismo montón*. Hace falta uno por empleado." : !has("ORDER") || !has("DESC") ? "Está bien contado. Ahora, *de más a menos*." : null;
  }
  return null;
}
