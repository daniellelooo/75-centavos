// La consulta, novela gráfica de tinta. Punto de entrada.
import "./tinta.css";
import { mountMobileGate } from "../shared/mobile-gate";
import { auto, onPhase, story } from "./game";
import { sound } from "./sound";
import { AUTO, boot, cost, fps, params, tune } from "./stage";
import { applySettings, mountTabs } from "./ui/menu";

await Promise.all(["400 20px 'Courier Prime'", "700 20px 'Courier Prime'"].map((f) => document.fonts.load(f)));
Object.assign(window, { tintaFps: () => fps.now, tintaComp: () => fps.comp, tintaCost: cost, tintaTune: tune }); boot(); applySettings(); mountMobileGate("La consulta");
// el texto para buscadores no se ve: que el tabulador no se pare en su enlace
for (const a of document.querySelectorAll<HTMLElement>(".seo-copy a")) a.tabIndex = -1;
// los careos y las deducciones llevan contrabajo y chasquidos; donde hay que pensar, el tema baja
onPhase.add((p) => { if (["careo", "pruebas", "sospecha", "tablero"].includes(p)) sound.music("careo"); else if (["buscar", "predecir", "mapa", "anagrama"].includes(p)) sound.music("trabajo"); });
const page = params.get("pagina");
if (page) { const { prueba } = await import("./scenes/prueba"); await prueba(page); }
else {
  const { tell } = await import("./story"), { cover, backCover } = await import("./ui/portada"); mountTabs();
  // con sesión, si la partida de la cuenta va por delante, se sigue desde esa
  if (!AUTO) await Promise.race([story.connect(), new Promise((r) => setTimeout(r, 1500))]).catch(() => undefined);
  let from = params.get("paso") ?? "";
  for (;;) { if (from === "fin") await backCover(); else if (await (from ? tell(from) : cover().then((id) => tell(id, true)))) { await backCover(); auto.done = true; } from = ""; if (AUTO) break; }
}
