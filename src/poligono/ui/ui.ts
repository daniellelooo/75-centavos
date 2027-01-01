// Ventanas, diálogos, letreros y avisos. Todo lo que se lee va aquí, nítido, encima de la imagen de consola.
import { son, voz } from "../audio";

export const h = <K extends keyof HTMLElementTagNameMap>(t: K, c = "", x?: string): HTMLElementTagNameMap[K] => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.innerHTML = x; return e; };
export const limpio = (t: string) => t.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
/** Texto con `código` y **fuerza**. */
export const rico = (t: string) => limpio(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
export const boton = (t: string, c: string, fn: () => void) => { const b = h("button", `btn ${c}`, t); b.type = "button"; b.addEventListener("click", () => { son("tic"); fn(); }); return b; };
export const PRISA = { k: 1 };
/** Espera de reloj de pared, para lo que no depende del mundo. */
export const pausa = (s: number) => new Promise<void>((r) => setTimeout(r, (s * 1000) / PRISA.k));

export interface Ajustes { musica: number; volumen: number; texto: number; letra: number; quieto: boolean; lineas: boolean; correr: boolean }
const CLAVE = "eternal.poligono.ajustes.v1";
export const AJUSTES: Ajustes = { musica: 0.6, volumen: 0.8, texto: 1, letra: 1, quieto: matchMedia("(prefers-reduced-motion: reduce)").matches, lineas: false, correr: false, ...(() => { try { return JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Ajustes>; } catch { return {}; } })() };
export const guardaAjustes = () => { try { localStorage.setItem(CLAVE, JSON.stringify(AJUSTES)); } catch { /* sin espacio */ } };

/** Quien esté arriba de la lista recibe las teclas. Devuelve true si la usó. */
const oyentes: ((e: KeyboardEvent) => boolean | void)[] = [];
export const teclas = (fn: (e: KeyboardEvent) => boolean | void) => { oyentes.push(fn); return () => { const i = oyentes.indexOf(fn); if (i >= 0) oyentes.splice(i, 1); }; };
window.addEventListener("keydown", (e) => { for (let i = oyentes.length - 1; i >= 0; i--) if (oyentes[i](e)) { e.preventDefault(); e.stopPropagation(); return; } }, true);
const avanza = (e: KeyboardEvent) => e.key === " " || e.key === "Enter" || e.key === "ArrowRight";

export const NOMBRES: Record<string, string> = { camilo: "Camilo", beatriz: "Doña Beatriz", wilson: "Wilson", hernando: "Don Hernando", rosalba: "Doña Rosalba", genaro: "GENARO" };

export class Ui {
  readonly capa = h("div"); readonly pts = h("div", "pts"); readonly hud = h("div", "hud"); readonly hud2 = h("div", "hud2");
  private hora = h("b"); private piso = h("span"); private meta = h("div", "meta ven chica"); private bLib!: HTMLButtonElement;
  alMenu: (hoja?: string) => void = () => {}; hablando = false; rapido = false;
  constructor() {
    this.capa.id = "capa"; document.body.append(this.capa); const r = h("div", "hora ven chica"); r.append(this.hora, this.piso); this.hud.append(r, this.meta);
    this.bLib = boton("<i>L</i> Libreta", "", () => this.alMenu("libreta")); const m = boton("<i>Esc</i> Menú", "", () => this.alMenu()); this.hud2.append(this.bLib, m); this.capa.append(this.pts, this.hud, this.hud2); this.verHud(false);
  }
  verHud(si: boolean) { this.hud.classList.toggle("oculto", !si); this.hud2.classList.toggle("oculto", !si); this.pts.classList.toggle("oculto", !si); }
  pinta(hora: string, piso: string, meta: string) { if (this.hora.textContent !== hora) this.hora.textContent = hora; if (this.piso.textContent !== piso) this.piso.textContent = piso; if (this.meta.dataset.t !== meta) { this.meta.dataset.t = meta; this.meta.innerHTML = `<span>${rico(meta)}</span>`; this.meta.classList.toggle("oculto", !meta); } }
  libretaNueva(si: boolean) { this.bLib.classList.toggle("nuevo", si); }

  /** Una línea hablada. Se escribe letra por letra; con Espacio se completa y con otro Espacio se pasa. */
  linea(quien: string, texto: string, o: { alHablar?: (si: boolean) => void; sin?: boolean } = {}): Promise<void> {
    return new Promise((ok) => {
      const gen = quien === "genaro", nar = quien === "narrador", D = h("div", `dia ven${gen ? " genaro" : nar ? " narra" : ""}`), p = h("p"), s = h("div", "sigue", '<span class="tecla">Espacio</span>'); D.setAttribute("role", "dialog"); D.setAttribute("aria-live", "polite");
      if (!nar) D.append(h("div", `quien ven chica${gen ? " genaro" : ""}`, NOMBRES[quien] ?? quien)); D.append(p, s); const le: HTMLElement[] = [];
      for (const trozo of texto.split(/(`[^`]+`)/)) { if (!trozo) continue; const cod = trozo.startsWith("`"), caja = cod ? h("code") : p; if (cod) p.append(caja); for (const c of cod ? trozo.slice(1, -1) : trozo) { const e = h("span", "falta"); e.textContent = c; caja.append(e); le.push(e); } }
      this.capa.append(D); this.hablando = true; o.alHablar?.(!nar); let i = 0, ac = 0, ant = performance.now(), vivo = true, sil = 0; const vel = (gen ? 62 : 46) * AJUSTES.texto * PRISA.k;
      const acaba = () => { for (; i < le.length; i++) le[i].className = ""; D.classList.add("lista"); o.alHablar?.(false); };
      const paso = (t: number) => { if (!vivo) return; if (i < le.length) { ac += ((t - ant) / 1000) * vel; while (ac >= 1 && i < le.length) { le[i].className = ""; const c = le[i].textContent!; ac -= /[.!?…]/.test(c) && i < le.length - 1 ? 9 : /[,:;]/.test(c) ? 4 : 1; if (/[a-záéíóúüñ0-9]/i.test(c) && ++sil % (gen ? 2 : 3) === 0) voz(quien, c); i++; } if (i >= le.length) acaba(); } ant = t; requestAnimationFrame(paso); }; requestAnimationFrame(paso);
      const fin = () => { if (!vivo) return; if (i < le.length) { acaba(); return; } vivo = false; quita(); this.hablando = false; son("pasa"); D.remove(); ok(); };
      const quita = teclas((e) => { if (avanza(e) && !e.repeat) { fin(); return true; } return e.key === "Escape" ? true : false; }); D.addEventListener("click", () => { if (!getSelection()?.toString()) fin(); }); if (PRISA.k > 3) { acaba(); setTimeout(fin, 30); }
    });
  }
  /** Con lado "der" la lista se va a la derecha, para no tapar lo que se está mirando. */
  opciones(ops: string[], preg = "", lado = ""): Promise<number> {
    return new Promise((ok) => {
      const C = h("div", `ops ${lado}`); if (preg) C.append(h("div", "ven", `<p style="padding:10px 16px;font-size:20px">${rico(preg)}</p>`)); const bs = ops.map((t, i) => { const b = boton(`<b>${i + 1}</b> ${rico(t)}`, "", () => elige(i)); C.append(b); return b; }); this.capa.append(C); this.hablando = true; bs[0].focus({ preventScroll: true });
      const elige = (i: number) => { quita(); C.remove(); this.hablando = false; ok(i); };
      const quita = teclas((e) => { const n = +e.key; if (n >= 1 && n <= ops.length) { son("tic"); elige(n - 1); return true; } const k = bs.indexOf(document.activeElement as HTMLButtonElement); if (e.key === "ArrowDown" || e.key === "ArrowUp") { bs[(k + (e.key === "ArrowDown" ? 1 : bs.length - 1) + bs.length) % bs.length].focus(); son("cursor"); return true; } return false; });
    });
  }
  /** Ventana al frente con el fondo apagado. Esc la cierra. */
  panel(c = "ven alta", alCerrar?: () => void, fijo = false) {
    const V = h("div", "velo"), P = h("div", `panel ${c}`), antes = document.activeElement as HTMLElement | null; P.setAttribute("role", "dialog"); P.setAttribute("aria-modal", "true"); V.append(P); this.capa.append(V); let abierta = true;
    const cierra = () => { if (!abierta) return; abierta = false; quita(); V.remove(); antes?.focus?.({ preventScroll: true }); alCerrar?.(); }; const quita = teclas((e) => { if (e.key === "Escape") { if (!fijo) { son("atras"); cierra(); } return true; } if (e.key === "Tab") { const f = [...P.querySelectorAll<HTMLElement>("button:not([disabled]),a,input,[tabindex='0']")]; if (!f.length) return true; const i = f.indexOf(document.activeElement as HTMLElement); if (e.shiftKey && i <= 0) { f[f.length - 1].focus(); return true; } if (!e.shiftKey && (i < 0 || i === f.length - 1)) { f[0].focus(); return true; } } return false; });
    V.addEventListener("pointerdown", (e) => { if (e.target === V && !fijo) cierra(); }); return { el: P, velo: V, cierra };
  }
  /** Un papel que se lee de cerca. */
  doc(html: string, c = "banda", bot = "Dejarlo donde estaba"): Promise<void> {
    return new Promise((ok) => { this.hablando = true; const P = this.panel(`doc ${c}`, () => { this.hablando = false; ok(); }); P.el.classList.remove("panel"); P.el.innerHTML = html; const f = h("div", "pie"), b = boton(bot, "", () => P.cierra()); f.append(b); P.el.append(f); son("papel"); b.focus({ preventScroll: true }); const q = teclas((e) => { if (!P.el.isConnected) { q(); return false; } if (e.key === " " && !e.repeat) { q(); P.cierra(); return true; } return false; }); if (PRISA.k > 3) setTimeout(() => P.cierra(), 30); });
  }
  aviso(t: string, seg = 3.2) { for (const a of this.capa.querySelectorAll(".aviso")) a.remove(); const a = h("div", "aviso ven chica", rico(t)); a.setAttribute("role", "status"); this.capa.append(a); setTimeout(() => a.remove(), (seg * 1000) / Math.min(4, PRISA.k)); return a; }
  async acto(t: string, f: string, seg = 2.6) { const A = h("div", "acto", `<b>${t}</b><span>${f}</span>`); this.capa.append(A); son("campana"); await new Promise<void>((ok) => { const fin = () => { q(); clearTimeout(r); ok(); }, r = setTimeout(fin, (seg * 1000) / PRISA.k), q = teclas((e) => { if (avanza(e) && !e.repeat) { fin(); return true; } return false; }); A.addEventListener("click", fin); }); return A; }
}
