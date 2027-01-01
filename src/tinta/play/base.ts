// Lo común a las páginas que se tocan: fondo fijo en caché, bustos con globo, teclas y una tira de viñetas encima.
import { cold, K, once, PAPER, type Ctx, type P, type ThemeName, type XY } from "../ink";
import type { Mood, Pose } from "../cast/face";
import type { Who } from "../cast/people";
import { caption, captionSize, layout } from "../letters";
import { capFill, capInk, fitSize, Page, rect, textSize, type PanelDef } from "../page";
import { settings } from "../settings";
import { block, clearLayer, layer, redraw, show, view, VH, VW, type Scene, type Turn } from "../stage";
import { Keys } from "../ui/keys";
import { Bust } from "./bust";

export class Table implements Scene {
  edge: string; keys = new Keys(); busts: Bust[] = []; over: Page | null = null;
  private bg: HTMLCanvasElement | null = null; private z = 0;
  constructor(private paint: (c: Ctx) => void, private top?: (c: Ctx, t: number) => void, public live = false, edge = PAPER) { this.edge = edge; }
  /** El fondo ha cambiado: se vuelve a pintar. */
  stale() { if (this.bg) this.bg.width = 1; this.bg = null; redraw(); }
  step(t: number) { let d = this.live && !settings.calm; for (const b of this.busts) if (b.step(t)) d = true; if (this.over?.step(t)) d = true; return d; }
  draw(c: Ctx, t: number) {
    if (!this.bg || this.z !== view.z) { this.z = view.z; this.bg = once(VW, VH, view.z, this.paint); }
    c.fillStyle = this.edge; c.fillRect(-400, -400, VW + 800, VH + 800); c.drawImage(this.bg, 0, 0, VW, VH); this.top?.(c, t); for (const b of this.busts) b.draw(c); this.keys.draw(c); this.over?.draw(c, t);
  }
  leave() { if (this.bg) this.bg.width = 1; this.bg = null; for (const b of this.busts) b.free(); this.over?.leave(); }
  /** Una tira de viñetas encima de la página, mientras lo de debajo no se puede tocar. */
  async strip(defs: PanelDef[]) { const p = new Page(defs, { over: true }); this.over = p; layer.classList.add("quieta"); block(false); await p.play(); block(true); this.over = null; p.leave(); layer.classList.remove("quieta"); redraw(); }
}
/** Entra en una página que se toca; devuelve cómo salir de ella. */
export async function enter(make: () => Table, theme: ThemeName, kind: Turn = "hoja"): Promise<() => void> { await show(make, { kind, theme }); block(true); return () => { block(false); clearLayer(); }; }

/** Cartela con la orden de la página. Devuelve su tamaño. */
export function order(c: Ctx, t: string, x: number, y: number, max = 620, k = 1.12): XY { const n = layout(t, max, { size: textSize(k) / settings.size }).lines.length, size = fitSize(k, (s) => layout(t, max, { size: s }).lines.length <= n), o = { size, color: capInk(), weight: 0.15 }; caption(c, t, x, y, max, o, capFill()); return captionSize(layout(t, max, o), size); }
/** Viñeta con busto para las tiras: fondo plano y cuña negra. */
export function talk(x: number, y: number, w: number, h: number, who: Who, text: string, o: { mood?: Mood; alt?: Partial<Pose>; bg?: () => string; flip?: boolean; k?: number } = {}): PanelDef {
  const k = o.k ?? h / 430; return { q: rect(x, y, w, h), set: (c, W, H) => { c.fillStyle = (o.bg ?? cold)(); c.fillRect(0, 0, W, H); const f = o.flip ? [[0, 0, 1], [W * 0.34, 0, 1], [W * 0.2, H, 1], [0, H, 1]] : [[W * 0.66, 0, 1], [W, 0, 1], [W, H, 1], [W * 0.82, H, 1]]; c.fillStyle = K; const p = new Path2D(); (f as P[]).forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); c.fill(p); }, cast: [{ who, x: o.flip ? w - 170 * k : 170 * k, y: h * 0.5, k, flip: o.flip, pose: o.alt }], from: "der", lines: [{ who, text, mood: o.mood ?? "habla", pose: o.alt ? { [who]: o.alt } : undefined, max: Math.max(150, w - 330 * k) }] };
}
