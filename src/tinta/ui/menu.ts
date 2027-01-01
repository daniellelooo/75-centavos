// Lo que se abre encima de la página: pausa, libreta y opciones. Se dibuja con las mismas tintas que el cómic.
import { at, cold, fill, hot, ink, K, line, onHot, outline, PAPER, poly, slab, stroke, type Ctx, type P } from "../ink";
import { CONTENT } from "../../stories/la-consulta/content";
import { MISSIONS, onPhase, own, story } from "../game";
import { layout, text, word } from "../letters";
import { saveSettings, settings, type TextSpeed } from "../settings";
import { sound } from "../sound";
import { block, hot as button, overlay, redraw, skipScene, tabs, top, under, VH, VW, type Scene } from "../stage";
import { Keys } from "./keys";
import { clueText } from "./pistas";

export class Sheet implements Scene {
  edge: string; keys = new Keys(top);
  constructor(private paint: (c: Ctx) => void, edge = K) { this.edge = edge; }
  draw(c: Ctx) { this.paint(c); this.keys.draw(c); }
}
/** Rótulo grande con su sombra de color. */
export function title(c: Ctx, t: string, x: number, y: number, size: number, col = PAPER, shade = hot()) { for (const [d, k] of [[size * 0.055, shade], [0, col]] as const) word(c, t, x + d, y + d, { size, color: k, weight: 0.2, seed: 5 }); }
const print = (c: Ctx, t: string, x: number, y: number, size: number, col = K) => { c.font = `700 ${size}px "Courier Prime"`; c.fillStyle = col; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(t, x, y); };

let opened = false, back: Element | null = null;
export const menuOpen = () => opened;
/** Abre una hoja encima de todo y deja lo de abajo quieto. */
export function open(make: () => void) { if (!opened) { opened = true; back = document.activeElement; block(true); sound.muffle(true); } sound.sfx("papel"); make(); }
export function close() { if (!opened) return; opened = false; overlay(null); block(false); sound.muffle(false); sound.sfx("papel"); home()?.focus({ preventScroll: true }); }
/** Adónde vuelve el cursor: a lo que se tocaba o, si se abrió con la pestaña o sin nada elegido, al papel. */
const home = () => { const b = back as HTMLElement | null, lost = !b || b === document.body || !b.isConnected || tabs.contains(b); return lost ? document.querySelector<HTMLElement>(".cm-content[contenteditable=true]") ?? b : b; };

const actNow = () => { const n = Math.min(story.data.done, MISSIONS.length - 1); return CONTENT.acts[MISSIONS[n].act - 1]; };
function progress(c: Ctx, x: number, y: number) { MISSIONS.forEach((m, i) => { const X = x + i * 53 + (m.act - 1) * 12, on = i < story.data.done; poly(c, on ? PAPER : K, [[X + 7, y], [X + 46, y], [X + 46, y + 25], [X, y + 25], [X, y + 7]]); c.strokeStyle = on ? K : PAPER; c.lineWidth = 2.5; c.stroke(new Path2D(`M${X + 7} ${y}H${X + 46}V${y + 25}H${X}V${y + 7}Z`)); if (on) { c.fillStyle = K; for (let j = 0; j < 7; j++) c.fillRect(X + 7 + j * 5, y + 7 + ((i * 7 + j * 5) % 4) * 4, 2.6, 3.6); } }); }

function pause() {
  const a = actNow(), s = new Sheet((c) => {
    c.fillStyle = K; c.fillRect(-400, -400, VW + 800, VH + 800); fill(c, hot(), [[-400, -400, 1], [820, -400, 1], [610, 1210, 1], [-400, 1210, 1]]);
    at(c, 62, 196, 0.45, () => { poly(c, K, [[24, 30], [VW + 24, 30], [VW + 24, VH + 30], [24, VH + 30]]); c.save(); c.beginPath(); c.rect(0, 0, VW, VH); c.clip(); under(c); c.restore(); outline(c, [[0, 0, 1], [VW, 0, 1], [VW, VH, 1], [0, VH, 1]], 12); }, -0.04);
    title(c, "PAUSA", 826, 62, 132); print(c, story.data.finished ? "HISTORIA COMPLETADA" : `ACTO ${a.n} · ${a.title.toUpperCase()}`, 832, 250, 22, PAPER); progress(c, 62, 632); print(c, `${story.data.done} de ${MISSIONS.length} consultas resueltas`, 62, 690, 20, onHot());
    print(c, "Espacio o Intro: seguir · Esc: pausa", 832, 752, 19, PAPER);
  }); overlay(s);
  const k = (t: string, i: number, f: () => void, col?: () => string) => s.keys.add(t, 832, 288 + i * 84, 500, 60, f, { size: 30, col }); k("SEGUIR LEYENDO", 0, close, () => hot()).el.focus({ preventScroll: true }); k("LIBRETA", 1, () => open(notebook)); k("OPCIONES", 2, () => open(() => options(pause))); k("SALIR A LA PORTADA", 3, () => { story.write(); location.href = location.pathname; });
}

interface Row { label: string; items: string[]; get: () => number; set: (i: number) => void; level?: boolean }
const ROWS: Row[] = [
  { label: "MÚSICA", items: [...Array(11)].map((_, i) => String(i)), level: true, get: () => Math.round(settings.music * 10), set: (i) => { settings.music = i / 10; } },
  { label: "EFECTOS", items: [...Array(11)].map((_, i) => String(i)), level: true, get: () => Math.round(settings.fx * 10), set: (i) => { settings.fx = i / 10; } },
  { label: "TEXTO", items: ["LENTO", "NORMAL", "DE GOLPE"], get: () => ["lenta", "normal", "ya"].indexOf(settings.speed), set: (i) => { settings.speed = (["lenta", "normal", "ya"] as TextSpeed[])[i]; } },
  { label: "LETRA", items: ["NORMAL", "GRANDE", "ENORME"], get: () => [1, 1.14, 1.28].findIndex((v) => Math.abs(v - settings.size) < 0.05), set: (i) => { settings.size = [1, 1.14, 1.28][i]; applySettings(); } },
  { label: "MOVIMIENTO", items: ["VIVO", "CALMADO"], get: () => (settings.calm ? 1 : 0), set: (i) => { settings.calm = i === 1; } },
  { label: "TARJETAS", items: ["CAEN", "DIRECTO"], get: () => (settings.cards ? 0 : 1), set: (i) => { settings.cards = i === 0; } },
];
/** Lo que vive fuera del lienzo también cambia de tamaño. */
export const applySettings = () => { document.documentElement.style.setProperty("--t", String(settings.size)); window.dispatchEvent(new Event("tinta:letra")); };
/** Las opciones son una tarjeta perforada enorme: elegir es perforar. */
export function options(ret: () => void) {
  const X = 520, Y = 204, DY = 84, place = (r: Row, i: number): [number, number, number, number] => (r.level ? [X + i * 66, 0, 58, 58] : [X + i * 242, 0, 228, 58]);
  const s = new Sheet((c) => {
    c.fillStyle = cold(); c.fillRect(-400, -400, VW + 800, VH + 800); fill(c, K, [[900, -400, 1], [VW + 400, -400, 1], [VW + 400, VH + 400, 1], [1180, VH + 400, 1]]); poly(c, K, [[150, 62], [1394, 58], [1398, 766], [98, 770], [96, 118]]); const b: P[] = [[132, 44, 1], [1376, 40, 1], [1380, 746, 1], [80, 750, 1], [78, 100, 1]]; fill(c, PAPER, b); outline(c, b, 9);
    title(c, "OPCIONES", 150, 72, 84, K, hot()); print(c, "ELEGIR ES PERFORAR", 1060, 120, 20); line(c, K, 5, 110, 178, 1350, 175, 3);
    ROWS.forEach((r, j) => { const y = Y + j * DY, v = r.get(); word(c, r.label, 128, y + 14, { size: 32, weight: 0.17 }); if (j) { c.fillStyle = ink(0, 0.1, 0.16); c.fillRect(120, y - 14, 1222, 3); }
      r.items.forEach((t, i) => { const [x] = place(r, i), on = r.level ? (v === 0 ? i === 0 : i > 0 && i <= v) : i === v; if (on) { c.fillStyle = K; c.fillRect(x + 12, y + 4, 24, 46); } else { c.strokeStyle = K; c.lineWidth = 3; c.strokeRect(x + 13, y + 5, 22, 44); if (r.level) print(c, t, x + (t.length > 1 ? 13 : 18), y + 33, 18, cold(1, 0.15)); } if (!r.level) word(c, t, x + 50, y + 16, { size: 26, weight: on ? 0.2 : 0.13 }); }); });
  }, K); overlay(s);
  ROWS.forEach((r, j) => { const y = Y + j * DY, bs: HTMLButtonElement[] = []; r.items.forEach((t, i) => { const [x, , w, h] = place(r, i), b = button(x, y - 2, w, h, r.level ? `${r.label} ${t} de 10` : `${r.label}: ${t}`, () => { r.set(i); saveSettings(); sound.levels(); sound.sfx("perfora"); bs.forEach((q, k) => { q.setAttribute("aria-pressed", String(k === i)); q.tabIndex = k === i ? 0 : -1; }); redraw(); }, "punto", top); b.setAttribute("aria-pressed", String(i === r.get())); b.tabIndex = i === r.get() ? 0 : -1; b.addEventListener("keydown", (e) => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); const q = bs[Math.max(0, Math.min(bs.length - 1, i + d))]; q.focus(); q.click(); }); bs.push(b); }); });
  s.keys.add("LISTO", 1100, 696, 240, 46, () => { if (ret === close) close(); else open(ret); }, { size: 26, col: () => hot() }).el.focus({ preventScroll: true });
}

/** La libreta de taquigrafía: pistas a la izquierda, consultas resueltas a la derecha. */
export function notebook() {
  let pick = Math.max(0, story.data.done - 1); const done = MISSIONS.slice(0, story.data.done), RX = 764, RY = 138, RH = 30, z = own.clues.length > 9 ? 20 : 22, LH = layout("A", 500, { size: z }).lh;
  const s = new Sheet((c) => {
    c.fillStyle = hot(); c.fillRect(-400, -400, VW + 800, VH + 800); fill(c, K, [[-400, 560, 1], [VW + 400, 380, 1], [VW + 400, VH + 400, 1], [-400, VH + 400, 1]]); poly(c, K, [[66, 52], [1400, 48], [1404, 786], [62, 788]]); slab(c, PAPER, [[48, 34], [1382, 30], [1384, 766], [46, 768]], 8);
    c.fillStyle = cold(0.3); for (let y = 124 + z + 5; y < 752; y += LH) c.fillRect(60, y, 620, 2); for (let y = RY + 7; y < 752; y += RH) c.fillRect(748, y, 620, 2); c.fillStyle = hot(); c.fillRect(92, 40, 2.5, 720); for (let i = 0; i < 19; i++) { const y = 62 + i * 38; c.fillStyle = K; c.beginPath(); c.arc(692, y, 6, 0, 7); c.arc(738, y, 6, 0, 7); c.fill(); stroke(c, K, 9, [[692, y], [704, y - 12], [726, y - 12], [738, y]], "firme", i); stroke(c, PAPER, 3, [[694, y - 1], [705, y - 11], [725, y - 11], [736, y - 1]], "firme", i); }
    title(c, "PISTAS", 112, 46, 56, K, hot()); title(c, "CONSULTAS", 764, 46, 56, K, hot()); let y = 124; if (!own.clues.length) text(c, "Todavía nada. Toca lo que te llame la atención: aquí se apunta todo.", 112, y, 540, { size: 24, weight: 0.13 }, "l"); for (const id of own.clues) { stroke(c, hot(), 7, [[104, y + 9], [120, y + 8]], "firme", y); y += text(c, clueText(id), 132, y, 536, { size: z, weight: 0.13 }, "l").lines.length * LH; }
    if (!done.length) text(c, "Aquí se guardan tus consultas, tal como las escribiste.", RX, 124, 560, { size: 24, weight: 0.13 }, "l");
    done.forEach((m, i) => { const yy = RY + i * RH; if (i === pick) { c.fillStyle = K; c.fillRect(RX - 8, yy - 21, 612, RH - 2); } print(c, `${String(i + 1).padStart(2, " ")} ${m.title}`, RX, yy, 20, i === pick ? PAPER : K); });
    if (done[pick]) { const code = (story.data.drafts[done[pick].id] ?? done[pick].sql!.solution).split("\n"), h = code.length * 23 + 26, y0 = 700 - h; poly(c, K, [[RX + 6, y0 + 8], [RX + 612, y0 + 8], [RX + 612, 708], [RX + 6, 708]]); slab(c, PAPER, [[RX - 4, y0], [RX + 602, y0], [RX + 602, 700], [RX - 4, 700]], 5, 3); c.fillStyle = cold(0.13); c.fillRect(RX, y0 + 4, 598, 26); code.forEach((l, i) => print(c, l.slice(0, 49), RX + 14, y0 + 29 + i * 23, 19)); }
  }, K); overlay(s); done.forEach((m, i) => { button(RX - 8, RY + i * RH - 21, 612, RH - 2, `Consulta ${i + 1}: ${m.title}`, () => { pick = i; sound.sfx("papel"); redraw(); }, "punto", top); });
  s.keys.add("VOLVER", 1132, 716, 220, 42, () => open(pause), { size: 24, col: () => hot() }).el.focus({ preventScroll: true });
}

/** Pestañas que asoman arriba al mover el ratón: pausa y, en las páginas de historia, saltar. */
export function mountTabs() {
  tabs.className = "pestanas-fijas"; const mk = (t: string, label: string, f: () => void) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", label); b.addEventListener("click", (e) => { e.stopPropagation(); f(); }); tabs.append(b); return b; };
  const sk = mk("SALTAR ESCENA", "Saltar esta escena", () => { sound.sfx("papel"); skipScene(); }), ps = mk("PAUSA", "Pausa, libreta y opciones (Escape)", () => open(pause)); let hide = 0; const wake = () => { tabs.classList.add("asoma"); clearTimeout(hide); hide = window.setTimeout(() => { if (!tabs.matches(":hover, :focus-within")) tabs.classList.remove("asoma"); }, 2600); };
  window.addEventListener("pointermove", wake); tabs.addEventListener("focusin", wake); onPhase.add((p) => { const cover = p === "portada"; tabs.hidden = cover; sk.hidden = p !== "historia"; }); void ps;
  window.addEventListener("keydown", (e) => { if (e.key !== "Escape") return; /* en el papel, la primera solo saca el cursor (así el tabulador llega a los botones) y asoma la pestaña */ if (e.defaultPrevented) { wake(); return; } if (opened) { e.preventDefault(); close(); return; } if (tabs.hidden || document.activeElement?.closest(".cm-editor")) return; e.preventDefault(); open(pause); });
}
