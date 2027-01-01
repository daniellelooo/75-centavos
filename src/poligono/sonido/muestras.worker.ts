// Calcula las muestras aparte, para que la imagen no dé un salto cuando suena algo por primera vez.
import { AMB, EFECTOS, INS, emisora, maquina, nivela, silaba, type M } from "./muestras";
const hace = (k: string): M | null => {
  const [t, n, x, y] = k.split(":"); if (t === "i") { const i = INS[n]; return i ? nivela(i.m(), 0.25, !i.lazo) : null; } if (t === "a") return AMB[n] ? nivela(AMB[n](), 0.2, false) : null; if (t === "e") { const e = EFECTOS[n]; return e ? nivela(e.m(), 0.2 * (e.v ?? 1)) : null; }
  if (t === "v") return nivela(silaba(+n, x, +y), 0.16); if (t === "m") return nivela(maquina(+n), 0.1); if (t === "r") return nivela(emisora(+n), 0.16, false); return null;
};
self.onmessage = (e: MessageEvent<string>) => { const a = hace(e.data); self.postMessage([e.data, a], { transfer: a ? [a.buffer as ArrayBuffer] : [] }); };
