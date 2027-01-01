// Páginas sueltas para revisar el dibujo y las piezas: /la-consulta/?pagina=mesa&caso=lc2&q=SELECT...
import { CONTENT } from "../../stories/la-consulta/content";
import { Mesa } from "../play/mesa";
import { trace } from "../play/trace";
import { params, show } from "../stage";
import type { ThemeName } from "../ink";

export async function prueba(que: string) {
  const theme = (params.get("tema") ?? "uno") as ThemeName;
  if (que === "social" || que === "lamina") { const { cartel } = await import("./cartel"); return cartel(que); }
  if (que === "muestra") { const { muestra } = await import("./muestra"); return muestra(); }
  if (que === "consulta") { const { query } = await import("../play/consulta"); const t = await query(params.get("caso") ?? "lc1", { theme, head: "14 OCT 1974" }); console.log("fin", JSON.stringify(t.rows[0])); return; }
  if (que === "mesa") {
    const m = CONTENT.missions.find((x) => x.id === (params.get("caso") ?? "lc2"))!, q = params.get("q") ?? m.hints[m.hints.length - 1], t = await trace(q, String(m.cases[0].globals().__setup));
    if (!t) { console.error("sin mesa para", q); return; }
    let mesa!: Mesa; await show(() => (mesa = new Mesa(t, +(params.get("v") ?? 1))), { kind: "corte", theme }); await mesa.play(); (window as unknown as { fin: boolean }).fin = true;
  }
}
