// Qué función levanta cada página.
import type { Carton } from "../papel/carton";
import { biblioteca } from "./biblioteca";
import { llegada, nevada } from "./llegada";
import { cocina } from "./cocina";
import { mapas } from "./mapas";
import { palomar } from "./palomar";
import { pasillo } from "./pasillo";
import { radio } from "./radio";
import { refugio } from "./refugio";
import type { Hoja } from "./tipos";

type Arma = (c: Carton, o: { n: number; v: string }) => Promise<Hoja>;
export const HOJAS: Record<string, Arma> = {
  cocina: async (c, o) => ({ id: "", ...(await cocina(c, o)), amb: "manana", tema: "casa", luz: { p: [3.1, 1.2, 0.6], color: 0xffa55a, fuerza: 0.55, radio: 3.2 }, hace: {} }),
  mapas: async (c, o) => ({ id: "", ...(await mapas(c, { n: o.n, dos: o.v === "dos" })), amb: "lampara", tema: "casa", luz: { p: [0, 3.9, -0.9], fuerza: 0.5, radio: 5 } }),
  pasillo: async (c, o) => ({ id: "", ...(await pasillo(c, o)), amb: "noche", tema: "noche", luz: { p: [2.3, 2.1, -0.9], color: 0xffbf6b, fuerza: 1.0, radio: 4 } }),
  palomar: async (c, o) => ({ id: "", ...(await palomar(c, o)), amb: "manana", tema: "casa", luz: { p: [0.2, 1.4, -0.9], color: 0xffc58f, fuerza: 0.5, radio: 3.4 }, hace: {} }),
  refugio: async (c, o) => ({ id: "", ...(await refugio(c, o)), amb: "alarma", tema: "noche", luz: { p: [0, 2.3, 0.2], color: 0xffc26e, fuerza: 1.05, radio: 5.4 } }),
  radio: async (c, o) => ({ id: "", ...(await radio(c, o)), amb: "lampara", tema: "casa", luz: { p: [1.1, 1.9, 0.9], fuerza: 0.7, radio: 3.6 }, hace: {} }),
  llegada: async (c, o) => { const alba = o.v === "alba", a = await llegada(c, { n: o.n, alba }); nevada(c, a.pl, 70); return { id: "", pl: a.pl, amb: alba ? "manana" : "noche", tema: alba ? "fin" : "noche", cosas: a.cosas, hace: a.hace }; },
  biblioteca: async (c, o) => { const dia = o.v.startsWith("dia"), b = await biblioteca(c, { n: o.n, dia, v: o.v }); return { id: "", pl: b.pl, amb: dia ? "manana" : "lampara", tema: "casa", cosas: b.cosas, hace: b.hace }; },
};
