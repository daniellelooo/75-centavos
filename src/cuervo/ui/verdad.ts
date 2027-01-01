// La ficha con lo que pasó de verdad. Todo comprobado en fuentes públicas antes de escribirlo.
import { h, boton, type Ui } from "./ui";
export const VERDAD: [string, string][] = [];
export function verdad(ui: Ui): Promise<void> { return new Promise((ok) => { const P = ui.abre("verdad", { fijo: true, titulo: "Lo que pasó de verdad", alCerrar: ok }), l = h("div", "lis"); for (const [t, x] of VERDAD) { const d = h("div"); d.append(h("h3", "", t), h("p", "", x)); l.append(d); } const b = boton("Cerrar el libro", "rojo", () => P.cierra()), f = h("div", "fila"); f.append(b); P.el.append(l, f); b.focus({ preventScroll: true }); }); }
