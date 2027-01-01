import { grabarAqui, type Encargo } from "./pasos-motor";
import type { OpcionesPasos } from "./pasos";

const yo = self as unknown as Worker;
yo.onmessage = async (e: MessageEvent<OpcionesPasos & { codigo: string }>) => {
  const o: Encargo & OpcionesPasos = { ...e.data };
  if (o.mision) {
    const { id, historia, caso = 0 } = o.mision; let m;
    if (historia) { const r = await import("../stories/registry"); if (r.isStoryId(historia)) m = (await r.loadContent[historia]()).missions.find((x) => x.id === id); }
    else m = (await import("../game/missions")).findMission(id);
    const g = m?.cases[caso]?.globals() ?? {};
    if (m?.sandbox === "dom") o.html ??= String(g.__html); else o.globals = { ...g, ...o.globals };
    o.async ??= m?.async;
  }
  yo.postMessage(await grabarAqui(o));
};
yo.postMessage("listo");
