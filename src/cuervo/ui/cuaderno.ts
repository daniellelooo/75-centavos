// La hoja de código: el encargo, la idea nueva, las pistas, el editor y lo que contesta la máquina.
import { relato } from "../../maqueta/ui/relato";
import { grabar, type OpcionesPasos } from "../../shared/pasos";
import { suena } from "../audio";
import type { Veredicto } from "../corrige";
import { GENTE, SENAS, type Quien } from "../gente";
import { colorea, Editor } from "./editor";
import { boton, formato, h, papel } from "./ui";

export interface Trabajo {
  id: string; rotulo: string; titulo: string; de: Quien; texto: string; idea?: { titulo: string; cuerpo: string; ejemplo: string }; hecho: string[]; pistas: string[]; inicial: string; codigo: string; n: number; pasos?: OpcionesPasos; usadas: number; verIdea?: boolean;
  /** Lo corre, mueve la máquina y devuelve el veredicto. `antes` enseña lo impreso sin esperar al papel. */ prueba(c: string, antes: (v: Veredicto) => void): Promise<Veredicto>; guarda(c: string): void; pidio(n: number): void; seguir?: string;
}
type Hojilla = "idea" | "encargo" | "pistas";
export class Cuaderno {
  readonly el = papel(h("section", "cuad")); readonly ed = new Editor(); private cab = h("header"); private tabs = h("nav", "cu-t"); private cuerpo = h("div", "cu-c"); private sal = h("div", "cu-o"); private bCorre: HTMLButtonElement; private bPasos: HTMLButtonElement; private t: Trabajo | null = null; private ok: ((c: string) => void) | null = null; private corriendo = false; private fallos = 0; private vez = 0; resuelto = false;
  constructor(raiz: HTMLElement) {
    this.el.setAttribute("aria-label", "Hoja de código"); const bar = h("div", "cu-b"); this.bCorre = boton("Probar en la máquina", "rojo corre", () => void this.corre()); this.bCorre.title = "Ctrl + Enter"; this.bPasos = boton("Paso a paso", "", () => void this.pasos()); bar.append(this.bCorre, this.bPasos, boton("De cero", "", () => { if (this.t) { this.ed.pon(this.t.inicial); this.vacia(); this.ed.enfoca(); } }));
    this.el.append(this.cab, this.tabs, this.cuerpo, this.ed.el, bar, this.sal); this.ed.alCorrer = () => void this.corre(); this.ed.alCambiar = (c) => this.t?.guarda(c); raiz.append(this.el); this.el.inert = true;
  }
  get ancho(): number { return Math.min(0.58, (this.el.offsetWidth + 26) / innerWidth); }
  abre(t: Trabajo): Promise<string> {
    this.t = t; this.fallos = 0; this.resuelto = false; this.vez++; const s = SENAS[t.de], r = papel(h("span", "ro rojo")), d = papel(h("span", "de")); r.append(h("span", "", formato(t.rotulo))); d.append(h("span", "", `de ${t.de === "abney" ? "la señora Abney" : GENTE[t.de].nombre}`)); d.style.setProperty("--c", s.color); d.style.color = s.tinta; this.cab.replaceChildren(r, h("h2", "", formato(t.titulo)), d); this.ed.prepara(t.n, t.codigo); this.vacia(); this.ve(t.idea && t.verIdea ? "idea" : "encargo"); this.ocupa(false); this.el.inert = false; this.el.classList.add("ve"); suena("hoja"); this.ed.vista.requestMeasure();
    return new Promise((ok) => { this.ok = ok; });
  }
  cierra(): void { this.el.classList.remove("ve"); this.el.inert = true; this.vez++; this.t = null; (document.activeElement as HTMLElement | null)?.blur?.(); }
  private ve(q: Hojilla): void {
    const t = this.t!, o: [Hojilla, string][] = [...(t.idea ? [["idea", "La idea"] as [Hojilla, string]] : []), ["encargo", "El encargo"], ["pistas", `Pistas ${t.usadas} de ${t.pistas.length}`]]; this.tabs.replaceChildren(...o.map(([k, n]) => { const b = h("button", k === q ? "aqui" : ""); b.type = "button"; b.textContent = n; b.addEventListener("click", () => { suena("solapa"); this.ve(k); }); return b; }));
    const c = this.cuerpo; c.scrollTop = 0; c.className = `cu-c ${q}`;
    if (q === "idea") { c.replaceChildren(h("h3", "", formato(t.idea!.titulo)), h("p", "", formato(t.idea!.cuerpo)), colorea(t.idea!.ejemplo)); const b = boton("Entendido, al encargo", "pino", () => { this.ve("encargo"); this.ed.enfoca(); }); c.append(b); }
    else if (q === "encargo") { c.replaceChildren(h("p", "", formato(t.texto))); if (t.hecho.length) { const d = h("p", "hecho", "La máquina ya trae: "); d.append(...t.hecho.flatMap((x, i) => [i ? " " : "", h("code", "", formato(x))])); c.append(d); } }
    else { c.replaceChildren(...t.pistas.slice(0, t.usadas).map((p, i) => { const x = h("div", "pi"); x.append(h("b", "", `${i + 1}`), i === t.pistas.length - 1 ? colorea(p) : h("p", "", formato(p).replace(/\n/g, "<br>"))); return x; })); if (!t.usadas) c.append(h("p", "", "Hay una pista para arrancar, otra para seguir y la última es la solución entera.")); if (t.usadas < t.pistas.length) c.append(boton(t.usadas === t.pistas.length - 1 ? "Ver la solución" : t.usadas ? "Otra pista" : "Dame una pista", "", () => { t.usadas++; t.pidio(t.usadas); this.ve("pistas"); c.scrollTop = c.scrollHeight; })); else c.append(boton("Copiarla en el editor", "", () => { this.ed.pon(t.pistas.at(-1)!); this.ve("encargo"); this.ed.enfoca(); })); }
  }
  private ocupa(si: boolean): void { this.corriendo = si; this.bCorre.disabled = this.bPasos.disabled = si; this.bCorre.querySelector("span")!.textContent = si ? "Probando" : "Probar en la máquina"; }
  private vacia(): void { this.sal.replaceChildren(h("p", "vacio", "Aquí sale lo que tu código muestre con <code>console.log</code> y lo que le falta.")); this.ed.marca(null); }
  private impreso(v: Veredicto): HTMLElement { const l = h("div", "lg"); if (!v.logs.length && !v.error && !v.bien) l.append(h("div", "nada", "Tu código no mostró nada.")); for (const x of v.logs.slice(0, 40)) { const d = h("div"); d.textContent = x; l.append(d); } if (v.logs.length > 40) l.append(h("div", "nada", `y ${v.logs.length - 40} líneas más`)); if (v.error) { const d = h("div", "mal"); d.textContent = v.error; l.append(d); } return l; }
  async corre(): Promise<void> {
    const t = this.t; if (!t || this.corriendo || this.resuelto) return; const vez = this.vez; this.ocupa(true); this.ed.marca(null); suena("rueda"); if (this.cuerpo.classList.contains("idea")) this.ve("encargo"); this.sal.replaceChildren(h("p", "vacio", "La máquina lo está leyendo..."));
    const v = await t.prueba(this.ed.codigo(), (x) => { if (vez === this.vez) this.sal.replaceChildren(this.impreso(x)); }); if (vez !== this.vez) return; this.ocupa(false); const m = h("div", `ver ${v.bien ? "bien" : "mal"}`), r = papel(h("b", v.bien ? "pino" : "rojo")); r.append(h("span", "", v.bien ? "Bien" : "Todavía no")); const p = h("p"); p.innerHTML = formato(v.texto); m.append(r, p); m.setAttribute("role", "status"); this.sal.replaceChildren(this.impreso(v), m); if (v.linea) this.ed.marca(v.linea);
    if (v.bien) { this.resuelto = true; suena("bien"); this.bCorre.disabled = this.bPasos.disabled = true; const b = boton(t.seguir ?? "Seguir", "pino sigue", () => { const c = this.ed.codigo(), f = this.ok; this.ok = null; f?.(c); }); m.append(b); b.focus({ preventScroll: true }); } else { suena("mal"); if (++this.fallos === 3 && !t.usadas) m.append(h("p", "nota", "Si te atascas, en la pestaña Pistas hay una para arrancar.")); } this.sal.scrollTop = this.sal.scrollHeight;
  }
  /** Repite el programa línea a línea y enseña qué guarda cada variable. */
  private async pasos(): Promise<void> {
    const t = this.t; if (!t || this.corriendo) return; this.bPasos.disabled = true; const cod = this.ed.codigo(), vez = this.vez, g = await grabar(cod, { ...t.pasos, maximo: 400 }).catch(() => ({ momentos: [], salida: [], error: "No se pudo grabar.", lineaError: undefined })); if (vez !== this.vez) return; this.bPasos.disabled = false;
    if (!g.momentos.length) { this.sal.replaceChildren(h("p", "vacio", g.error ? `No hay pasos que mostrar: ${formato(g.error)}` : "Todavía no hay nada que correr.")); if (g.lineaError) this.ed.marca(g.lineaError); return; }
    let i = 0, auto = 0; const P = h("div", "pasos"), cab = h("div", "pa-h"), nota = h("div", "pa-n"), vars = h("div", "pa-v"), cuenta = h("span");
    const pinta = () => { const m = g.momentos[i]!; this.ed.marca(m.linea, "cm-paso"); cuenta.textContent = `Paso ${i + 1} de ${g.momentos.length}`; if (i === g.momentos.length - 1 && g.error) nota.textContent = `Aquí se rompió: ${g.error}`; else nota.innerHTML = relato(g, i, cod.split("\n")[m.linea - 1] ?? ""); vars.replaceChildren(...m.cajones.filter((c) => c.ambito !== "máquina").slice(-12).map((c) => { const b = h("b", c.nuevo || c.cambio ? "cambio" : ""), u = h("u"); u.textContent = c.nombre; b.append(u, c.valor); return b; })); if (!vars.childElementCount) vars.append(h("span", "", "Todavía no se ha guardado nada.")); };
    const para = () => { clearInterval(auto); auto = 0; rep.querySelector("span")!.textContent = "Reproducir"; }, va = (d: number) => { const n = Math.max(0, Math.min(g.momentos.length - 1, i + d)); if (n !== i) { i = n; suena("rueda"); pinta(); } else if (auto) para(); };
    const rep = boton("Reproducir", "", () => { if (auto) para(); else { if (i === g.momentos.length - 1) i = -1; auto = window.setInterval(() => { if (!P.isConnected) { clearInterval(auto); return; } va(1); }, 750); rep.querySelector("span")!.textContent = "Pausa"; va(1); } });
    cab.append(boton("Atrás", "", () => va(-1)), boton("Siguiente", "", () => va(1)), rep, cuenta, boton("Salir", "", () => { para(); this.vacia(); this.ed.enfoca(); })); P.append(cab, nota, vars); this.sal.replaceChildren(P); pinta(); (cab.children[1] as HTMLButtonElement).focus({ preventScroll: true });
  }
}
