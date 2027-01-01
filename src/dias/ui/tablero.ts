// El corcho: recortes que se clavan donde toca. Se arrastran, o se tocan y después se toca el sitio; con teclado, igual.
import { pinta, POSTURA, type Quien } from "../gente/reparto";
import { boton, h, suena } from "../pc/escritorio";
import type { UI } from "./ui";

export const TABLERO_W = 1196, TABLERO_H = 780;
export interface Tira { id: string; texto: string; codigo?: boolean; /** zona correcta */ va: string }
export interface Zona { id: string; titulo: string; cara?: Quien | "?"; pie?: string }
export interface Acertijo { titulo: string; tiras: Tira[]; zonas: Zona[]; /** qué decir cuando una tira no va ahí */ mal: (t: Tira, z: Zona) => string; /** solo se usa una zona: se elige a alguien y se le clavan las pruebas */ culpable?: string }

/** Retrato del mismo muñeco que se asoma. */
export const PINTA = { pelo: "#19b3a6" };
export function retrato(q: Quien | "?", lado = 240): HTMLCanvasElement {
  const cv = document.createElement("canvas"); cv.width = cv.height = lado; const c = cv.getContext("2d")!; if (q === "?") { c.fillStyle = "#6a3fb0"; c.fillRect(0, 0, lado, lado); c.fillStyle = "#fff1d6"; c.font = `${lado * 0.8}px Chango`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", lado / 2, lado * 0.54); return cv; }
  const g = document.createElement("canvas"); g.width = g.height = 1000; pinta(g.getContext("2d")!, q, { ...POSTURA, pelo: PINTA.pelo, animo: q === "grant" ? "alegre" : "normal" }, "atras"); const y = q === "dot" ? 330 : 130; c.fillStyle = { wes: "#8fe0cf", kraus: "#ffc79c", dot: "#b9a0ef", grant: "#8fdcf2" }[q]; c.fillRect(0, 0, lado, lado); c.drawImage(g, 190, y, 620, 620, 0, 0, lado, lado); return cv;
}

export class Tablero {
  readonly el = h("section", "tablero");
  constructor() { this.el.hidden = true; }
  /** Monta el acertijo y termina cuando todo está en su sitio. Devuelve cuántas veces falló. */
  juega(a: Acertijo, ui: UI): Promise<number> {
    this.el.replaceChildren(); this.el.hidden = false; this.el.setAttribute("aria-label", a.titulo); const pila = h("div", "ta-l"), der = h("div", `ta-d${a.zonas.length > 2 ? " cuatro" : ""}`); this.el.append(h("h2", "", a.titulo), pila, der);
    let sel: HTMLButtonElement | null = null, fallos = 0, puestas = 0, arrastrando = false; const zonas = new Map<HTMLElement, Zona>(), tiras = new Map<HTMLElement, Tira>();
    return new Promise((ok) => {
      const marca = (b: HTMLButtonElement | null) => { sel?.classList.remove("sel"); sel = b; b?.classList.add("sel"); };
      const clava = (b: HTMLButtonElement, z: HTMLElement) => {
        const t = tiras.get(b)!, Z = zonas.get(z)!; if (t.va !== Z.id) { fallos++; suena.fn("mal"); ui.piensa(a.mal(t, Z), 5); b.animate([{ transform: "none" }, { transform: "translateX(-9px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 260 }); return; }
        suena.fn("pincho"); b.style.transform = ""; b.classList.add("bien"); b.classList.remove("sel"); b.disabled = true; z.querySelector(".dentro")!.append(b); b.animate([{ transform: "scale(1.15) rotate(-2deg)" }, { transform: "none" }], { duration: 180 }); sel = null; puestas++; if (puestas === a.tiras.filter((x) => x.va).length) { suena.fn("bien"); setTimeout(() => ok(fallos), 900); }
      };
      for (const t of [...a.tiras].sort((x, y) => (x.texto.length * 7) % 11 - (y.texto.length * 7) % 11)) {
        const b = boton(t.texto, `tira${t.codigo ? " cod" : ""}`, () => { if (arrastrando) return; suena.fn("tic"); marca(sel === b ? null : b); }); tiras.set(b, t); pila.append(b);
        b.addEventListener("pointerdown", (e) => {
          if (b.disabled) return; const x0 = e.clientX, y0 = e.clientY, k = this.el.getBoundingClientRect().width / TABLERO_W || 1; let va = false; b.setPointerCapture(e.pointerId); arrastrando = false;
          const bajo = (m: PointerEvent) => { b.style.pointerEvents = "none"; const n = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>(".ta-z") ?? null; b.style.pointerEvents = ""; return n; };
          const mv = (m: PointerEvent) => { if (!va && Math.hypot(m.clientX - x0, m.clientY - y0) < 7) return; if (!va) { va = arrastrando = true; suena.fn("papel"); marca(null); b.style.zIndex = "9"; b.style.cursor = "grabbing"; } b.style.transform = `translate(${(m.clientX - x0) / k}px,${(m.clientY - y0) / k}px) rotate(-1.5deg)`; const z = bajo(m); der.querySelectorAll(".sobre").forEach((n) => n !== z && n.classList.remove("sobre")); z?.classList.add("sobre"); };
          const up = (m: PointerEvent) => { b.removeEventListener("pointermove", mv); b.removeEventListener("pointerup", up); b.removeEventListener("pointercancel", up); if (!va) return; const z = bajo(m); der.querySelectorAll(".sobre").forEach((n) => n.classList.remove("sobre")); b.style.zIndex = b.style.cursor = ""; if (z) clava(b, z); if (!b.disabled) b.style.transform = ""; setTimeout(() => (arrastrando = false), 30); };
          b.addEventListener("pointermove", mv); b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
        });
      }
      for (const z of a.zonas) { const d = h("div", "ta-z"); d.tabIndex = 0; d.setAttribute("role", "button"); d.setAttribute("aria-label", `Clavar en: ${z.titulo}`); if (z.cara) d.append(retrato(z.cara, 176)); const t = h("h3", "", z.titulo); if (z.pie) t.append(h("span", "", z.pie)); d.append(t, h("div", "dentro")); zonas.set(d, z); const fn = () => { if (sel) clava(sel, d); else ui.piensa("Primero toca un recorte y después dónde va.", 2.6); }; d.addEventListener("click", fn); d.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } }); der.append(d); }
    });
  }
  quita() { this.el.hidden = true; this.el.replaceChildren(); }
}
