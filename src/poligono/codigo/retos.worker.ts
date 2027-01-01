import { runSandboxed } from "../../game/sandbox";
import { RETOS } from "./retos";
const yo = self as unknown as Worker;
yo.onmessage = (e: MessageEvent<{ id: string; codigo: string; mas: Record<string, unknown> }>) => { const r = RETOS[e.data.id]; yo.postMessage(runSandboxed({ code: e.data.codigo, globals: { ...r.globals(), ...e.data.mas }, capture: r.capture ?? [], probe: r.probe })); };
yo.postMessage("listo");
