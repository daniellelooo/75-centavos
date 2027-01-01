// Teclas de la máquina y botones del cómic: se dibujan en la plancha (así llevan trama y grano) y encima va un botón
// de verdad, transparente, para el ratón, el teclado y los lectores de pantalla.
import { closed, fill, ink, K, onHot, outline, PAPER, type Ctx, type P } from "../ink";
import { text, layout, wordWidth } from "../letters";
import { sound } from "../sound";
import { hot as button, redraw } from "../stage";

export interface KeyOpts { col?: () => string; ink?: () => string; size?: number; mono?: boolean; hint?: string; off?: boolean; /** sin tapa: solo el rótulo sobre papel */ flat?: boolean }
export interface Key { x: number; y: number; w: number; h: number; label: string; o: KeyOpts; el: HTMLButtonElement; down: number; hide: boolean }

/** Tapa de tecla: papel o color, contorno grueso y canto negro debajo. */
export function keycap(c: Ctx, x: number, y: number, w: number, h: number, label: string, o: { col: string; ink: string; size: number; mono?: boolean; down?: boolean; on?: boolean }) {
  const r = Math.min(13, h * 0.3), box = (q: number, dy: number): P[] => { const X = x - q, Y = y + dy - q, W = w + q * 2, H = h + q * 2, k = r * 0.29; return [[X + r, Y, 1], [X + W - r, Y - 1, 1], [X + W - k, Y + k], [X + W, Y + r, 1], [X + W + 1, Y + H - r, 1], [X + W - k, Y + H - k], [X + W - r, Y + H, 1], [X + r, Y + H + 1, 1], [X + k, Y + H - k], [X, Y + H - r, 1], [X - 1, Y + r, 1], [X + k, Y + k]]; };
  fill(c, K, box(2, 7)); const d = o.down ? 6 : 0, face = box(0, d); fill(c, o.col, face); outline(c, face, 6, K, w % 7, [-0.5, -0.83], 0.7); if (o.on) { c.strokeStyle = o.ink; c.lineWidth = 3; c.stroke(closed(box(-7, d))); }
  if (o.mono) { c.font = `700 ${o.size}px "Courier Prime"`; c.fillStyle = o.ink; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, x + w / 2, y + d + h / 2 + 1); c.textAlign = "left"; c.textBaseline = "alphabetic"; return; }
  const z = Math.min(o.size, (o.size * (w - 22)) / Math.max(1, wordWidth(label, { size: o.size }))), b = layout(label, 900, { size: z }); text(c, label, x + w / 2, y + d + h / 2 - b.h / 2 - z * 0.02, 900, { size: z, color: o.ink, weight: 0.17 });
}
/** Juego de teclas de una escena. */
export class Keys {
  list: Key[] = [];
  constructor(private host?: HTMLElement) {}
  add(label: string, x: number, y: number, w: number, h: number, f: () => void, o: KeyOpts = {}): Key {
    const el = button(x, y, w, h, o.hint ?? label, () => { if (k.el.disabled) return; k.down = performance.now(); sound.sfx("tecla"); redraw(); setTimeout(redraw, 130); f(); }, "punto tecla", this.host); const k: Key = { x, y, w, h, label, o, el, down: -1e9, hide: false }; if (o.off) el.disabled = true;
    for (const e of ["pointerenter", "pointerleave", "focus", "blur"]) el.addEventListener(e, () => { redraw(); }); this.list.push(k); return k;
  }
  set(k: Key, v: { label?: string; off?: boolean; hide?: boolean }) { if (v.label !== undefined) { k.label = v.label; k.el.setAttribute("aria-label", v.label); } if (v.off !== undefined) k.el.disabled = v.off; if (v.hide !== undefined) { k.hide = v.hide; k.el.hidden = v.hide; } redraw(); }
  draw(c: Ctx) {
    for (const k of this.list) { if (k.hide) continue; const on = !k.el.disabled && k.el.matches(":hover, :focus-visible"), down = performance.now() - k.down < 120, col = k.o.col?.() ?? PAPER, tint = k.o.ink?.() ?? (k.o.col ? onHot() : K); c.globalAlpha = 1; keycap(c, k.x, k.y, k.w, k.h, k.label, { col: k.el.disabled ? PAPER : col, ink: k.el.disabled ? ink(0, 0.42, 0.42) : tint, size: k.o.size ?? 20, mono: k.o.mono, down, on }); }
  }
  clear() { for (const k of this.list) k.el.remove(); this.list = []; }
}
