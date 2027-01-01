// Qué función levanta cada página.
import type { Carton } from "../papel/carton";
import { biblioteca } from "./biblioteca";
import { llegada, nevada } from "./llegada";
import type { Hoja } from "./tipos";

type Arma = (c: Carton, o: { n: number; v: string }) => Promise<Hoja>;
export const HOJAS: Record<string, Arma> = {
  llegada: async (c, o) => { const alba = o.v === "alba", a = await llegada(c, { n: o.n, alba }); nevada(c, a.pl, 70); return { id: "", pl: a.pl, amb: alba ? "manana" : "noche", tema: alba ? "fin" : "noche", cosas: a.cosas, hace: a.hace }; },
  biblioteca: async (c, o) => { const dia = o.v.startsWith("dia"), b = await biblioteca(c, { n: o.n, dia, v: o.v }); return { id: "", pl: b.pl, amb: dia ? "manana" : "lampara", tema: "casa", cosas: b.cosas, hace: b.hace }; },
};
