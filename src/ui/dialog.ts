import { CHAR, CHAR_NAMES } from "../config";
import type { Line, Speaker } from "../game/missions";
import type { Mood } from "../game/types";
import { sfx } from "../audio/sfx";
import { el, esc, ui } from "./dom";
import { momentTwist } from "./moments";

const NAMES: Record<Speaker, string> = { ...CHAR_NAMES, narrador: "", sistema: "TERMINAL" };

let open = false;
export const isDialogOpen = () => open;

const MOODS: Mood[] = ["normal", "sorpresa", "serio", "alegre"];
/** Retratos grandes (tools/art/portraits.py): 6 expresiones x 4 cuadros, 48x56 px. */
const HD_MOODS: Mood[] = ["normal", "alegre", "sorpresa", "serio", "preocupado", "risa"];
const HD_FRAMES = ["base", "hablaA", "hablaB", "parpadeo"] as const;
type HdFrame = (typeof HD_FRAMES)[number];
const HD_W = 48;
const HD_H = 56;
const HD_SCALE = 2;

/** Estilo de fondo para un cuadro del retrato grande. */
export function bustStyle(who: Speaker, mood: Mood = "normal", frame: HdFrame = "base", scale = HD_SCALE): string | null {
  if (!(who in CHAR)) return null;
  const row = CHAR[who as keyof typeof CHAR];
  const col = Math.max(0, HD_MOODS.indexOf(mood)) * HD_FRAMES.length + HD_FRAMES.indexOf(frame);
  const cols = HD_MOODS.length * HD_FRAMES.length;
  const rows = Object.keys(CHAR).length;
  return [
    `background-size: calc(${HD_W * cols * scale} * var(--u)) calc(${HD_H * rows * scale} * var(--u))`,
    `background-position: calc(${-col * HD_W * scale} * var(--u)) calc(${-row * HD_H * scale} * var(--u))`,
  ].join(";");
}

export function portraitStyle(who: Speaker, mood: Mood = "normal"): string | null {
  if (!(who in CHAR)) return null;
  const s = 2; // escala del retrato en píxeles de arte
  const m = mood === "risa" ? "alegre" : mood === "preocupado" ? "serio" : mood;
  const col = Math.max(0, MOODS.indexOf(m));
  return [
    `background-size: calc(${64 * s} * var(--u)) calc(${20 * Object.keys(CHAR).length * s} * var(--u))`,
    `background-position: calc(${4 - col * 16 * s} * var(--u)) calc(${-(CHAR[who as keyof typeof CHAR] * 20 * s)} * var(--u))`,
  ].join(";");
}

/** Muestra una secuencia de líneas. Resuelve cuando el jugador las pasa todas.
 *  `onLine` avisa de cada línea que aparece (la escena pone la burbuja de emoción). */
export function playDialog(lines: Line[], onLine?: (line: Line) => void): Promise<void> {
  return new Promise((resolve) => {
    open = true;
    const box = el("div", "dialog pixel-frame");
    const portrait = el("div", "bust");
    const body = el("div", "body");
    const name = el("div", "name");
    const text = el("div", "text");
    const more = el("div", "more");
    body.append(name, text);
    box.append(portrait, body, more);
    ui.append(box);

    let i = 0;
    let typing = false;
    let who: Speaker = "narrador";
    let mood: Mood = "normal";
    let mouthStep = 0;
    let inMoment = false;
    const MOUTH: HdFrame[] = ["hablaA", "hablaB", "hablaA", "base"];
    const frame = (f: HdFrame) => {
      const st = bustStyle(who, mood, f);
      if (st) portrait.setAttribute("style", st);
    };
    // parpadeo cada pocos segundos, solo con la boca cerrada
    let blinkT = 0;
    const blink = () => {
      blinkT = window.setTimeout(() => {
        if (!typing && open) {
          frame("parpadeo");
          window.setTimeout(() => !typing && frame("base"), 130);
        }
        blink();
      }, 1800 + Math.random() * 3200);
    };
    blink();
    let full = "";
    let timer = 0;

    const show = async () => {
      const line = lines[i];
      if (line.giro) {
        inMoment = true;
        box.classList.add("hidden");
        await momentTwist(line.who in CHAR ? (line.who as keyof typeof CHAR) : null, line.mood ?? "sorpresa", line.giro);
        box.classList.remove("hidden");
        inMoment = false;
      }
      box.classList.toggle("narrator", line.who === "narrador");
      box.classList.toggle("system", line.who === "sistema");
      name.textContent = NAMES[line.who];
      const changed = line.who !== who;
      const moodChanged = (line.mood ?? "normal") !== mood;
      who = line.who;
      mood = line.mood ?? "normal";
      const has = who in CHAR;
      box.classList.toggle("has-bust", has);
      portrait.className = has ? "bust" : "bust none";
      if (has) {
        frame("base");
        // quien entra a hablar se desliza; quien cambia de cara da un saltito
        if (changed || moodChanged) {
          portrait.classList.remove("enter", "pop");
          void portrait.offsetWidth;
          portrait.classList.add(changed ? "enter" : "pop");
        }
      }
      onLine?.(line);
      full = line.text;
      let n = 0;
      typing = true;
      more.classList.add("hidden");
      clearInterval(timer);
      timer = window.setInterval(() => {
        n += 1;
        text.innerHTML = esc(full.slice(0, n));
        if (n % 3 === 0 && full[n - 1] !== " ") sfx("blip");
        if (n % 3 === 0) frame(MOUTH[mouthStep++ % MOUTH.length]);
        if (n >= full.length) finishTyping();
      }, 22);
    };

    const finishTyping = () => {
      clearInterval(timer);
      typing = false;
      if (who in CHAR) frame("base");
      text.innerHTML = esc(full);
      more.classList.remove("hidden");
    };

    const advance = () => {
      if (inMoment) return;
      if (typing) return finishTyping();
      i += 1;
      if (i >= lines.length) {
        cleanup();
        resolve();
      } else {
        sfx("select");
        void show();
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (["Space", "Enter", "KeyE", "KeyZ"].includes(e.code)) {
        e.preventDefault();
        e.stopPropagation();
        advance();
      }
    };
    const cleanup = () => {
      clearInterval(timer);
      clearTimeout(blinkT);
      window.removeEventListener("keydown", onKey, true);
      box.remove();
      open = false;
    };

    box.addEventListener("click", advance);
    window.addEventListener("keydown", onKey, true);
    void show();
  });
}
