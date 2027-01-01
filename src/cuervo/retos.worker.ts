import { runSandboxed } from "../game/sandbox";
import { RETOS } from "./retos";
self.onmessage = (e: MessageEvent<{ id: string; codigo: string; mas: Record<string, unknown> }>) => { self.postMessage("listo"); const r = RETOS[e.data.id]!; self.postMessage(runSandboxed({ code: e.data.codigo, globals: { ...r.globals(), ...e.data.mas }, capture: r.capture ?? [], probe: r.probe })); };
