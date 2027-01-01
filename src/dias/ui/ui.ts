// Todo lo que va por encima del dibujo: diálogos, cartel del día, portada, opciones y libreta.
import { h, boton, suena } from "../pc/escritorio";
import type { Persona } from "../gente/persona";
import "./ui.css";

/** Divide las esperas; las pruebas automáticas lo suben. */
export const PRISA = { k: 1 };
export const espera = (s: number) => new Promise<void>((r) => setTimeout(r, (s * 1000) / PRISA.k));
const NOMBRES: Record<string, string> = { wes: "Wes", kraus: "Kraus", dot: "Dot", grant: "Grant", lena: "Lena", moka: "moka", prensa: "Una periodista" };
/** Ajustes de quien juega. */
export const AJUSTES = { volumen: 0.7, musica: 0.5, letra: 1, ...(() => { try { return JSON.parse(localStorage.getItem("eternal.dias.ajustes") ?? "{}") as object; } catch { return {}; } })() };
export const guardaAjustes = () => { try { localStorage.setItem("eternal.dias.ajustes", JSON.stringify(AJUSTES)); } catch { /* sin almacenamiento */ } };

export const ICO = { ajustes: '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1550" stroke-width="3" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h2M12 17h8"/><circle cx="16" cy="7" r="2.6"/><circle cx="9" cy="17" r="2.6"/></svg>', libreta: '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1550" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h13v18H6zM3 7h5M3 12h5M3 17h5M11 8h5M11 13h4"/></svg>', silla: '<svg viewBox="0 0 24 24" fill="none" stroke="#2a1550" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20V5M5 11l7-7 7 7"/></svg>' };

export class UI {
  readonly el = h("div", "ui");
  private caja = h("div", "dialogo");
  private nombre = h("div", "di-n");
  private texto = h("p", "di-t");
  private opciones = h("div", "di-o");
  private flecha = h("i", "di-s");
  readonly mandos = h("nav", "mandos");
  private cartel = h("div", "dia");
  private globo = h("div", "globo");
  private avanza: (() => void) | null = null;
  readonly bSilla: HTMLButtonElement;
  readonly bLibreta: HTMLButtonElement;
  alAjustes: () => void = () => {};
  alLibreta: () => void = () => {};
  alSilla: () => void = () => {};
  constructor() {
    this.caja.append(this.nombre, this.texto, this.opciones, this.flecha); this.caja.hidden = this.cartel.hidden = this.globo.hidden = true; this.caja.setAttribute("role", "dialog"); this.caja.setAttribute("aria-live", "polite");
    const b = (i: keyof typeof ICO, t: string, fn: () => void) => { const k = h("button", "", ICO[i]); k.type = "button"; k.title = t; k.setAttribute("aria-label", t); k.addEventListener("click", () => { suena.fn("tic"); fn(); k.blur(); }); this.mandos.append(k); return k; };
    this.bSilla = b("silla", "Levantar la vista", () => this.alSilla()); this.bLibreta = b("libreta", "Libreta de pistas", () => this.alLibreta()); b("ajustes", "Opciones", () => this.alAjustes());
    this.el.append(this.caja, this.mandos, this.cartel, this.globo); document.body.append(this.el);
    this.caja.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest(".di-o")) this.avanza?.(); });
    window.addEventListener("keydown", (e) => { if (!this.avanza || document.querySelector(".velo")) return; if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") { e.preventDefault(); this.avanza(); } });
  }
  get hablando() { return !this.caja.hidden; }
  /** Una frase con su voz y su boca; espera a que se lea. */
  async dice(quien: string, texto: string, p?: Persona): Promise<void> {
    this.caja.hidden = false; this.globo.hidden = true; this.opciones.replaceChildren(); this.caja.className = `dialogo ${quien}`; this.nombre.className = `di-n ${quien}`; this.nombre.textContent = NOMBRES[quien] ?? quien; this.nombre.hidden = quien === "narrador"; this.flecha.hidden = true;
    const ya = h("span"), falta = h("span", "falta"); falta.textContent = texto; this.texto.replaceChildren(ya, falta); const vel = 40, dur = p?.habla(texto, vel) ?? texto.length / vel; let fin = false;
    await new Promise<void>((ok) => {
      const t0 = performance.now(); let n = 0; const paso = () => { if (fin) return; const k = Math.min(texto.length, Math.floor(((performance.now() - t0) / 1000) * vel)); if (k > n) { for (let i = n; i < k; i++) if (i % 3 === 0 && /\p{L}/u.test(texto[i])) suena.fn(`voz:${quien}:${texto[i]}`); n = k; ya.textContent = texto.slice(0, n); falta.textContent = texto.slice(n); } if (n >= texto.length) { fin = true; ok(); } else requestAnimationFrame(paso); }; requestAnimationFrame(paso); void dur;
      this.avanza = () => { if (fin) return; fin = true; ya.textContent = texto; falta.textContent = ""; ok(); };
    });
    p?.calla(); this.flecha.hidden = false; await new Promise<void>((ok) => { this.avanza = () => { suena.fn("pasa"); ok(); }; }); this.avanza = null;
  }
  /** Lena contesta: devuelve cuál eligió. */
  elige(ops: string[], quien = "lena"): Promise<number> {
    this.caja.hidden = false; this.caja.className = `dialogo ${quien}`; this.nombre.className = `di-n ${quien}`; this.nombre.hidden = false; this.nombre.textContent = NOMBRES[quien]; this.texto.replaceChildren(); this.texto.style.minHeight = "0"; this.flecha.hidden = true;
    return new Promise((ok) => { const fin = (i: number) => { window.removeEventListener("keydown", tecla); this.texto.style.minHeight = ""; this.opciones.replaceChildren(); this.caja.hidden = true; suena.fn("pasa"); ok(i); }, tecla = (e: KeyboardEvent) => { const i = +e.key - 1; if (i >= 0 && i < ops.length) fin(i); }; window.addEventListener("keydown", tecla); this.opciones.replaceChildren(...ops.map((t, i) => { const b = boton("", "", () => fin(i)); b.append(h("b", "", String(i + 1)), t); return b; })); (this.opciones.firstChild as HTMLButtonElement).focus({ preventScroll: true }); });
  }
  calla() { this.caja.hidden = true; this.avanza = null; }
  /** Pensamiento suelto de Lena; se va solo. */
  piensa(t: string, seg = 3.4) { this.globo.textContent = t; this.globo.hidden = false; this.globo.animate([{ transform: "translate(-50%,16px) scale(.9)" }, { transform: "translate(-50%,0)" }], { duration: 180, easing: "cubic-bezier(.3,1.6,.5,1)" }); const mio = t; setTimeout(() => { if (this.globo.textContent === mio) this.globo.hidden = true; }, seg * 1000); }
  /** «Faltan 9»: cartel de dibujos animados entre un día y otro. */
  async dia(n: number, abajo: string, color: string, titulo = n === 0 ? "Hoy es" : n === 1 ? "Falta" : "Faltan"): Promise<void> {
    const c = this.cartel; c.style.setProperty("--f", color); c.innerHTML = `<svg class="fondo" viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice"><g fill="rgba(255,255,255,.14)">${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, b = a + Math.PI / 12; return `<path d="M80 45L${80 + Math.cos(a) * 130} ${45 + Math.sin(a) * 130}L${80 + Math.cos(b) * 130} ${45 + Math.sin(b) * 130}z"/>`; }).join("")}</g><g fill="none" stroke="#2a1550" stroke-width="1.5" stroke-linecap="round">${[[14, 16, 0], [140, 20, 40], [20, 74, -30], [138, 70, 15], [60, 10, 20], [104, 82, -12]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-8 0q2.6-4 5.2 0t5.2 0 5.2 0"/>`).join("")}</g></svg><div class="dia-c"><small>${titulo}</small><b>${n === 0 ? "la demo" : n}</b><span>${abajo}</span></div>`;
    if (n === 0) (c.querySelector("b") as HTMLElement).style.fontSize = "clamp(70px,13vw,200px)";
    c.hidden = false; suena.fn("cartel"); c.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }], { duration: 420, easing: "ease-out" }); c.querySelector(".dia-c")!.animate([{ transform: "scale(.5) rotate(-5deg)" }, { transform: "scale(1.06) rotate(1deg)", offset: 0.7 }, { transform: "none" }], { duration: 520, easing: "ease-out" });
    await new Promise<void>((ok) => { const fin = () => { clearTimeout(t); c.removeEventListener("click", fin); window.removeEventListener("keydown", tecla); ok(); }, tecla = (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); fin(); } }, t = setTimeout(fin, 2300); setTimeout(() => { c.addEventListener("click", fin); window.addEventListener("keydown", tecla); }, 500); });
  }
  async quitaDia() { const c = this.cartel; if (c.hidden) return; await c.animate([{ clipPath: "circle(75% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }], { duration: 380, easing: "ease-in", fill: "forwards" }).finished.catch(() => {}); c.hidden = true; c.getAnimations().forEach((a) => a.cancel()); }
  portada(hay: boolean, sub: string): Promise<"sigue" | "nueva"> {
    const p = h("main", "portada", `<h1 class="po-t"><span>Diez</span><span>días</span></h1><p class="po-s">${sub}</p>`), b = h("div", "po-b"); this.mandos.hidden = true;
    return new Promise((ok) => { const fin = async (q: "sigue" | "nueva") => { suena.fn("empieza"); await p.animate([{ transform: "none" }, { transform: "translateX(-70vw)" }], { duration: 380, easing: "cubic-bezier(.6,-.3,.9,.6)", fill: "forwards" }).finished.catch(() => {}); p.remove(); this.mandos.hidden = false; ok(q); }; if (hay) b.append(boton("Seguir", "boton", () => void fin("sigue")), boton("Empezar de cero", "boton seg", async () => { if (await this.pregunta("¿Empezar de cero?", "Se borra lo que llevas en esta historia.", "Borrar y empezar", "Mejor no")) void fin("nueva"); })); else b.append(boton("Empezar", "boton", () => void fin("nueva"))); b.append(Object.assign(h("a", "boton seg"), { href: "/", textContent: "Más historias" })); p.append(b); this.el.append(p); p.animate([{ transform: "translateX(-60vw)" }, { transform: "translateX(14px)", offset: 0.75 }, { transform: "none" }], { duration: 620, easing: "ease-out" }); (b.firstChild as HTMLButtonElement).focus({ preventScroll: true }); });
  }
  panel(html: string, alCerrar?: () => void): { el: HTMLElement; cierra: () => void } {
    const v = h("div", "velo"), p = h("div", "panel", html), antes = document.activeElement as HTMLElement | null; p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); v.append(p); this.el.append(v); p.animate([{ transform: "scale(.86) rotate(-1.5deg)" }, { transform: "none" }], { duration: 200, easing: "cubic-bezier(.3,1.6,.5,1)" });
    const cierra = () => { if (!v.isConnected) return; v.remove(); window.removeEventListener("keydown", tecla, true); alCerrar?.(); antes?.focus?.({ preventScroll: true }); }, tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cierra(); } else if (e.key === "Tab") { const f = [...p.querySelectorAll<HTMLElement>("button,input,a[href]")]; if (!f.length) return; const i = f.indexOf(document.activeElement as HTMLElement), n = (i + (e.shiftKey ? -1 : 1) + f.length) % f.length; e.preventDefault(); f[n].focus(); } };
    window.addEventListener("keydown", tecla, true); v.addEventListener("pointerdown", (e) => { if (e.target === v) cierra(); }); setTimeout(() => p.querySelector<HTMLElement>("button,input")?.focus({ preventScroll: true }), 30); return { el: p, cierra };
  }
  pregunta(t: string, d: string, si: string, no: string): Promise<boolean> { return new Promise((ok) => { let r = false; const P = this.panel(`<h2>${t}</h2><p>${d}</p>`, () => ok(r)), f = h("div", "fila"); f.append(boton(si, "boton seg", () => { r = true; P.cierra(); }), boton(no, "boton", () => P.cierra())); P.el.append(f); }); }
}
