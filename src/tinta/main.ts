// La consulta, novela gráfica de tinta. Punto de entrada.
import "./tinta.css";
import { boot, params } from "./stage";

await Promise.all(["400 20px 'Courier Prime'", "700 20px 'Courier Prime'"].map((f) => document.fonts.load(f)));
boot();
if (params.get("pagina")) { const { prueba } = await import("./scenes/prueba"); await prueba(params.get("pagina")!); }
else { const { tell } = await import("./story"); await tell(params.get("paso") ?? "prologo"); }
