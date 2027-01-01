// La línea de «Las llaves», sin dibujo: letras que pasan una a una por el contacto y salen limpias o sucias
// según lo que se agite en ese momento. Aquí se decide qué se llevó el intruso y cuánto sospecha.

export interface Registro { /** Lo que va escrito en la cinta. */ texto: string; /** El tramo que no debe llegarle entero, o null si da igual. */ tramo: [number, number] | null }
export interface Letra { c: string; /** Sitio en la cinta, en metros. */ x: number; reg: number; paso: 0 | 1; sucia: boolean; /** Con qué se ve al ensuciarse. */ raro: string; giro: number }
export type Suceso = { tipo: "letra"; sucia: boolean } | { tipo: "salvo" | "fuga" | "manchado" | "limpio"; reg: number } | { tipo: "fin" | "corte" };

export const ANCHO = 0.056, HUECO = 0.42, LIMITE = 3;
const RAROS = "#%&?*+=~^|/\\<>{}[]@$!";

export class Cinta {
  readonly letras: Letra[] = [];
  /** Dónde empieza y acaba cada registro. */
  readonly tramos: { x0: number; x1: number; estado: "" | "salvo" | "fuga" | "manchado" | "limpio" }[] = [];
  /** Cuánta cinta ha pasado ya por el contacto. */
  s = 0;
  sospecha = 0;
  fin = false; corte = false;
  readonly fugas: number[] = [];
  salvos = 0;
  private sig = 0;
  private final: number;

  constructor(readonly regs: Registro[], entrada = 1.5, private azar: () => number = Math.random) {
    let x = entrada;
    regs.forEach((r, i) => {
      this.tramos.push({ x0: x, x1: x + r.texto.length * ANCHO, estado: "" });
      for (const c of r.texto) { this.letras.push({ c, x: x + ANCHO / 2, reg: i, paso: 0, sucia: false, raro: RAROS[Math.floor(azar() * RAROS.length)], giro: azar() - 0.5 }); x += ANCHO; }
      x += HUECO;
    });
    this.final = x + 0.1;
  }

  /** Adelanta la cinta `m` metros con ese ruido en la línea (0 a 1). */
  avanza(m: number, ruido: number): Suceso[] {
    const out: Suceso[] = []; if (this.fin || this.corte) return out; this.s += m;
    while (this.sig < this.letras.length && this.letras[this.sig].x <= this.s) {
      const l = this.letras[this.sig++]; l.paso = 1; l.sucia = l.c !== " " && this.azar() < (ruido - 0.25) / 0.35; if (l.c !== " ") out.push({ tipo: "letra", sucia: l.sucia });
      if (this.letras[this.sig]?.reg !== l.reg) { const e = this.cierra(l.reg); out.push(e); if (this.sospecha >= LIMITE) { this.corte = true; out.push({ tipo: "corte" }); return out; } }
    }
    if (this.s >= this.final) { this.fin = true; out.push({ tipo: "fin" }); }
    return out;
  }
  /** Parte sucia de un registro, de 0 a 1, contando solo el tramo que importa. */
  private sucio(reg: number): number {
    const t = this.regs[reg].tramo ?? [0, this.regs[reg].texto.length], ls = this.letras.filter((l) => l.reg === reg).slice(t[0], t[1]).filter((l) => l.c !== " "); return ls.filter((l) => l.sucia).length / Math.max(1, ls.length);
  }
  private cierra(reg: number): Suceso {
    const k = this.sucio(reg), t = this.tramos[reg];
    if (this.regs[reg].tramo) { if (k >= 0.5) { this.salvos++; t.estado = "salvo"; } else { this.fugas.push(reg); t.estado = "fuga"; } }
    else if (k > 0.2) { this.sospecha = Math.min(LIMITE, this.sospecha + (k > 0.5 ? 1 : 0.6)); t.estado = "manchado"; }
    else t.estado = "limpio";
    return { tipo: t.estado, reg } as Suceso;
  }
  /** Lo que sospecharía ya si este registro acabara como va: para que la aguja no salte de golpe. */
  get asoma(): number {
    const l = this.letras[Math.max(0, this.sig - 1)]; if (!l || !this.sig || this.tramos[l.reg].estado || this.regs[l.reg].tramo) return this.sospecha;
    const k = this.letras.filter((q) => q.reg === l.reg && q.sucia).length / this.regs[l.reg].texto.length; return Math.min(LIMITE, this.sospecha + Math.min(1, k * 1.5));
  }
  /** ¿Lo que pasa ahora mismo por el contacto hay que ensuciarlo? Lo usan la ayuda y el piloto automático. */
  toca(margen = 0.03): boolean {
    return this.regs.some((r, i) => r.tramo && this.s + margen >= this.tramos[i].x0 + r.tramo[0] * ANCHO && this.s - margen * 0.3 <= this.tramos[i].x0 + r.tramo[1] * ANCHO);
  }
  /** El registro que está pasando o el próximo en pasar. */
  get actual(): number { const i = this.tramos.findIndex((t) => this.s < t.x1); return i < 0 ? this.regs.length - 1 : i; }
}
