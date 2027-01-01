import { runSandboxed } from "../../game/sandbox";
import { RETOS, SONDAS } from "./retos";
const yo = self as unknown as Worker;
yo.onmessage = (e: MessageEvent<{ id: string; codigo: string; sonda?: boolean }>) => { const { id, codigo, sonda } = e.data; if (sonda) { const q = SONDAS[id]; yo.postMessage(runSandboxed({ code: codigo, globals: q.globals(), capture: [], probe: q.probe })); return; } const r = RETOS[id]; yo.postMessage(runSandboxed({ code: codigo, globals: r.globals(), capture: r.capture ?? [], probe: r.probe })); };
yo.postMessage("listo");
