// El formulario F-31: un informe con casillas en blanco que se llena con lo que hay en la libreta.
import { son } from "../audio";
import { PRISA, boton, h, limpio, teclas } from "../ui/ui";
import { PISTAS } from "../historia/pistas";
import type { Partida } from "./partida";

export interface Informe { id: string; titulo: string; /** con {0}, {1}... donde van las casillas */ texto: string; bien: string[]; fichas: string[]; /** apuntes que ayudan, casilla por casilla */ mira: string[]; /** se puede firmar equivocado */ libre?: boolean }
export const INFORMES: Record<string, Informe> = {
  a: { id: "a", titulo: "¿Por qué se cerró el edificio?", texto: "A las seis, el reloj de pruebas marcó {0}. La rutina de {1} le sumó {2}, como siempre, y el edificio creyó que estaba en {3}. Por eso cerró las puertas. A las {4}, la de verdad, pasará lo mismo en {5}.", bien: ["el año 00", "Wilson", "1900", "1900", "doce de la noche", "cuarenta sucursales"], fichas: ["el año 00", "el año 99", "Wilson", "Camilo", "1900", "1900", "2000", "doce de la noche", "cuarenta sucursales", "la greca"], mira: ["hoja", "nota84", "nota84", "hoja", "", ""] },
  b: { id: "b", titulo: "¿Quién está en el piso 4?", texto: "En el cuarto piso hay {0}. Lleva el pase y el turno 00, que en realidad es el {1}. Anda con {2}. Nació en {3}, y {4} lo puso en el 2000.", bien: ["una persona mayor", "turno 100", "un bastón", "1900", "mi regla"], fichas: ["un bebé", "una persona mayor", "un ladrón", "nadie, es un error", "turno 100", "turno 1", "un bastón", "un remo", "1900", "2000", "mi regla", "don Hernando"], mira: ["tejido", "turno00", "mimica", "alcancia", "menor"], libre: true },
};
/** Devuelve true si todo quedó bien. */
export function informe(j: Partida, I: Informe): Promise<boolean> {
  return new Promise((ok) => {
    const P = j.ui.panel("doc banda f31", undefined, true); P.el.classList.remove("panel"); const clave = `f31.${I.id}`, r: (string | null)[] = JSON.parse(j.ex[clave] ?? "null") as (string | null)[] ?? I.bien.map(() => null); let sel = Math.max(0, r.indexOf(null)), intentos = 0, mal: number[] = [];
    const partes = I.texto.split(/\{\d\}/); P.el.innerHTML = `<h2>INFORME DE INCIDENTE · F-31</h2><p style="font-size:18px;margin-bottom:6px"><b>${limpio(I.titulo)}</b> Escoge una casilla y después la palabra que va ahí.</p>`; const T = h("div", "texto"), B = h("div", "banco"), D = h("div", "dice"), F = h("div", "pie"); D.setAttribute("role", "status"); P.el.append(T, B, D, F);
    const pinta = () => {
      T.replaceChildren(); partes.forEach((t, i) => { T.append(t); if (i < I.bien.length) { const b = h("button", `hueco${r[i] ? "" : " vacio"}${sel === i ? " sel" : ""}${mal.includes(i) ? " mal" : ""}`, limpio(r[i] ?? "casilla")); b.type = "button"; b.setAttribute("aria-label", `Casilla ${i + 1}: ${r[i] ?? "vacía"}`); b.addEventListener("click", () => { son("cursor"); if (sel === i && r[i]) r[i] = null; sel = i; mal = mal.filter((x) => x !== i); pinta(); }); T.append(b); } });
      const usadas = [...r]; B.replaceChildren(...I.fichas.map((f) => { const k = usadas.indexOf(f), b = h("button", "ficha", limpio(f)); b.type = "button"; if (k >= 0) { usadas[k] = null; b.disabled = true; } b.addEventListener("click", () => { son("tic"); r[sel] = f; mal = mal.filter((x) => x !== sel); const s = r.indexOf(null); if (s >= 0) sel = s; j.ex[clave] = JSON.stringify(r); pinta(); }); return b; })); bF.disabled = r.includes(null);
    };
    const fin = (bien: boolean) => { q(); P.cierra(); j.guarda(); ok(bien); };
    const firma = () => { mal = I.bien.map((b, i) => (r[i] === b ? -1 : i)).filter((i) => i >= 0); if (!mal.length) { son("sello"); fin(true); return; } intentos++; son("mal"); const a = PISTAS[I.mira[mal[0]]]; D.textContent = `${mal.length === 1 ? "Hay una casilla que no cuadra" : `Hay ${mal.length} casillas que no cuadran`} con la libreta.${intentos > 1 && a ? ` Mira «${a.t}».` : ""}`; if (I.libre && intentos >= 1 && !F.querySelector(".asi")) F.prepend(boton("Firmar así", "asi", () => fin(false))); pinta(); };
    const bF = boton("Firmar", "oro", firma), bL = boton("Ver la libreta", "", () => j.ui.alMenu("libreta")); F.append(bL, bF); const q = teclas((e) => { if (e.key === "Escape") return true; return false; }); pinta(); (T.querySelector("button") as HTMLButtonElement).focus({ preventScroll: true }); if (PRISA.k > 3) setTimeout(() => { I.bien.forEach((b, i) => (r[i] = b)); fin(true); }, 40);
  });
}
