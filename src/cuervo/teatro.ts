// La compañía: quién está en la página, quién habla, hacia dónde se mira y qué encuadra la cámara. Los guiones son texto
// plano: «hale/serio>saluda: Firme aquí.» habla; «* finch entra 3 -1» es una acotación.
import * as THREE from "three";
import { agacha, suena, tema, type Sonido } from "./audio";
import { pideHaz, type Hoja } from "./escenas/tipos";
import { GENTE, type Quien } from "./gente";
import { aire } from "./papel/aire";
import type { NombreAmbiente } from "./papel/carton";
import { TOMAS, type Libro, type Toma } from "./papel/libro";
import { Muneco, type Animo } from "./papel/muneco";
import type { Ui } from "./ui/ui";

export type Sitio = [x: number, dir?: 1 | -1, pose?: string, z?: number];
export type Reparto = Partial<Record<Quien, Sitio>>;
export const LINEA = /^(\w*)(?:\/(\w+))?(?:>(\w+))?:\s+(.+)$/;
const NUDOS: Record<string, string[]> = { penrose: ["bebe", "piensa"], hale: ["atras", "piensa"], tilly: ["escucha", "encoge"], iris: ["piensa", "encoge"], abney: ["jarras", "encoge"], finch: ["atras", "encoge"] };
export class Teatro {
  en = new Map<Quien, Muneco>(); hoja: Hoja | null = null; private copias = new Map<Quien, Muneco[]>(); private posado: Muneco | null = null; private foco = NaN; private base = new Map<Quien, string>(); private ocio = 18; /** Lo que cada uno lleva en la mano, para todas sus copias. */ readonly prendas: Partial<Record<Quien, Record<string, boolean>>> = {}; habla: Quien | null = null; /** La máquina está delante: la cámara no se mueve. */ fija = false;
  constructor(readonly L: Libro, readonly ui: Ui) { L.tarea((dt) => { this.vida(dt); return true; }); }
  private copia(q: Quien): Muneco { const c = this.copias.get(q) ?? []; if (!c.length) this.copias.set(q, c); let m = c.find((x) => !x.pl || x.pl !== this.hoja?.pl); if (!m) { m = new Muneco(this.L.c, GENTE[q]); c.push(m); } return m; }
  private viste1(q: Quien, m: Muneco): void { for (const [n, si] of Object.entries(this.prendas[q] ?? {})) if (m.mallas[n]) m.mallas[n]!.visible = si; }
  prenda(q: Quien, n: string, si: boolean): void { (this.prendas[q] ??= {})[n] = si; for (const m of this.copias.get(q) ?? []) this.viste1(q, m); this.L.c.sucio = 2; }
  /** Recorta a todos con calma mientras se mira la portada. */
  async ensaya(): Promise<void> { for (const q of Object.keys(GENTE) as Quien[]) { const c: Muneco[] = []; this.copias.set(q, c); for (let i = 0; i < 2; i++) { c.push(new Muneco(this.L.c, GENTE[q])); await aire(4); } await this.L.calienta(c[0]!.g); } }
  /** Coloca a la gente en una página que todavía no se ha abierto. */
  viste(h: Hoja, r: Reparto): Map<Quien, Muneco> { const n = new Map<Quien, Muneco>(); for (const [q, s] of Object.entries(r) as [Quien, Sitio][]) { const m = this.copia(q); m.entra(h.pl, s[0], s[3] ?? 1.5, { dir: s[1] ?? 1 }); m.siente("normal"); m.posa(s[2] ?? "reposo", 0); m.ojea(s[1] ?? 1, 0); this.viste1(q, m); n.set(q, m); } return n; }
  estrena(h: Hoja, n: Map<Quien, Muneco>, r: Reparto): void { for (const m of this.en.values()) m.sal(); this.en = n; this.hoja = h; this.base.clear(); for (const [q, s] of Object.entries(r) as [Quien, Sitio][]) this.base.set(q, s[2] ?? "reposo"); this.posado = null; this.foco = NaN; }
  /** En la misma página: unos se deslizan, otros se levantan y otros se tumban. */
  async coloca(r: Reparto): Promise<void> { const p: Promise<void>[] = []; for (const q of [...this.en.keys()]) if (!r[q]) p.push(this.sale(q)); for (const [q, s] of Object.entries(r) as [Quien, Sitio][]) { const m = this.en.get(q); if (!m) p.push(this.entra(q, s[0], s[1] ?? 1, s[2], s[3])); else { this.base.set(q, s[2] ?? "reposo"); p.push(m.ve(this.L, s[0], s[3]).then(() => { m.gira(s[1] ?? 1); m.posa(s[2] ?? "reposo"); })); } } await Promise.all(p); this.foco = NaN; }
  async entra(q: Quien, x: number, dir: 1 | -1 = 1, pose = "reposo", z = 1.5): Promise<void> { const h = this.hoja; if (!h || this.en.has(q)) return; const m = this.copia(q); m.entra(h.pl, x, z, { dir, alza: 0 }); m.siente("normal"); m.posa(pose, 0); this.viste1(q, m); this.base.set(q, pose); this.en.set(q, m); this.foco = NaN; suena("solapa"); await m.alza(this.L, true, 0.7); }
  async sale(q: Quien): Promise<void> { const m = this.en.get(q); if (!m) return; this.en.delete(q); this.foco = NaN; suena("baja"); await m.alza(this.L, false, 0.5); m.sal(); }
  private medio(): { c: number; w: number } { const x = [...this.en.values()].map((m) => m.pie!.x); if (!x.length) return { c: 0, w: 4 }; const a = Math.min(...x), b = Math.max(...x); return { c: (a + b) / 2, w: b - a }; }
  /** Plano de conversación: los que están, un poco más cerca de quien habla. */
  encuadre(q?: Quien | null): Toma { if (this.hoja?.charla) return this.hoja.charla; const { c, w } = this.medio(), m = q ? this.en.get(q) : undefined, K = (0.249 * innerWidth) / innerHeight, D = Math.max(9.4, Math.min(13.4, 7.9 + w * 0.9), (w / 2 + 1.05) / K + 1.2), tope = Math.max(0, (D - 1.2) * K - w / 2 - 1.05), x = Math.max(-2.5, Math.min(2.5, c + Math.max(-tope, Math.min(tope, ((m?.pie!.x ?? c) - c) * 0.4)))); return { de: [x * 0.92, 1.06 + D * 0.315, D * 0.95 + 0.3], a: [x, 0.98, 0.3], fov: 28 }; }
  async mira(q?: Quien | null, d = 0.9): Promise<void> { if (this.fija) return; const t = this.encuadre(q), x = t.a[0]; if (Math.abs(x - this.foco) < 0.34) return; const larga = Number.isNaN(this.foco); this.foco = x; await this.L.va(t, larga ? 1.3 : d); }
  general(d = 1.1): Promise<void> { this.foco = NaN; return this.L.va(this.hoja?.toma ?? TOMAS.general, d); }
  async di(q: Quien | null, t: string, o: { animo?: Animo; pose?: string } = {}): Promise<void> {
    const m = q ? this.en.get(q) : undefined; this.habla = q; this.ocio = 24; agacha(true); if (this.posado && this.posado !== m) { const k = [...this.en].find(([, v]) => v === this.posado)?.[0]; this.posado.posa(k ? (this.base.get(k) ?? "reposo") : "reposo"); this.posado = null; }
    if (q && m) { m.siente(o.animo ?? "normal"); if (o.pose) { m.posa(o.pose); this.posado = m; } const otros = [...this.en].filter(([k]) => k !== q), x0 = m.pie!.x; let cerca: Muneco | null = null; for (const [, v] of otros) { const dx = x0 - v.pie!.x; v.ojea(Math.sign(dx) * 0.85, 0); if (dx * v.dir < 0) v.gira(dx > 0 ? 1 : -1); if (!cerca || Math.abs(v.pie!.x - x0) < Math.abs(cerca.pie!.x - x0)) cerca = v; } if (cerca) { const d = cerca.pie!.x - x0; m.ojea(Math.sign(d) * 0.6, 0); if (d * m.dir < 0 && !otros.some(([, v]) => (v.pie!.x - x0) * m.dir > 0)) m.gira(d > 0 ? 1 : -1); } void this.mira(q); if (!this.fija) this.L.alumbra(m.punto(0.78).add(new THREE.Vector3(0, 0.2, 0.85))); } else if (!q && !this.fija && Number.isNaN(this.foco)) void this.general(1.4);
    await this.ui.linea(q, t, { letra: (l) => m?.silaba(l), fin: () => m?.calla() }); this.habla = null;
  }
  calla(): void { this.ui.calla(); this.L.alumbra(null); agacha(false); this.posado?.posa("reposo"); this.posado = null; for (const m of this.en.values()) m.siente("normal"); }
  /** Un guion entero. Al acabar, la tira se guarda salvo que siga otra cosa. */
  async dice(g: string, o: { sigue?: boolean } = {}): Promise<void> { for (const l0 of g.split("\n")) { const l = l0.trim(); if (!l) continue; if (l[0] === "*") { await this.acota(l.slice(1).trim()); continue; } const m = LINEA.exec(l); if (!m) throw new Error(`Guion: ${l}`); await this.di((m[1] || null) as Quien | null, m[4]!, { animo: m[2] as Animo | undefined, pose: m[3] }); } if (!o.sigue) this.calla(); }
  async lineas(ls: { who: string; text: string; mood?: string }[]): Promise<void> { for (const l of ls) await this.di(l.who === "narrador" ? null : (l.who as Quien), l.text, { animo: l.mood as Animo | undefined }); this.calla(); }
  private async acota(t: string): Promise<void> {
    const sigue = t[0] === "&", [a, b, c, d] = (sigue ? t.slice(1).trim() : t).split(/\s+/) as [string, string?, string?, string?], f = async (): Promise<void> => {
      if (a === "espera") { this.ui.calla(); await this.L.tween(Number(b), () => {}); } else if (a === "suena") suena(b as Sonido); else if (a === "tema") tema(b === "nada" ? null : b!); else if (a === "luz") this.L.c.ambiente(b as NombreAmbiente); else if (a === "general") await this.general(b ? Number(b) : 1.1); else if (a === "haz") await pideHaz(this.hoja!, b!, ...[c, d].filter((x) => x !== undefined));
      else if (a in GENTE) { const q = a as Quien, m = this.en.get(q); if (b === "entra") await this.entra(q, Number(c), (d ? Number(d) : 1) as 1 | -1); else if (b === "sale") await this.sale(q); else if (b === "saca" || b === "guarda") this.prenda(q, c!, b === "saca"); else if (!m) return; else if (b === "ve") { await m.ve(this.L, Number(c)); if (d) m.gira(Number(d) as 1 | -1); this.foco = NaN; } else if (b === "gira") m.gira(Number(c) as 1 | -1); else if (b === "posa") { m.posa(c!); this.base.set(q, c!); } else if (b === "siente") m.siente(c as Animo); else if (b === "mira") { const o = this.en.get(c as Quien); if (o) m.ojea(Math.sign(o.pie!.x - m.pie!.x), 0); else m.ojea(0, c === "abajo" ? 1 : c === "arriba" ? -1 : 0); } } else throw new Error(`Acotación: ${t}`);
    }; if (sigue) void f(); else await f();
  }
  /** Cada medio minuto, alguien hace algo suyo y vuelve a lo que estaba. */
  private vida(dt: number): void { if (this.habla || !this.en.size || this.L.phi !== 0) return; this.ocio -= dt; if (this.ocio > 0) return; this.ocio = 24 + Math.random() * 26; const ks = [...this.en.keys()], q = ks[Math.floor(Math.random() * ks.length)]!, m = this.en.get(q)!, n = NUDOS[q]!; m.posa(n[Math.floor(Math.random() * n.length)]!, 0.6); let t = 0; this.L.tarea((d) => { t += d; if (this.habla || t > 2.6) { if (!this.habla) m.posa(this.base.get(q) ?? "reposo", 0.6); return false; } return true; }); }
  punto(q: Quien): THREE.Vector3 | null { return this.en.get(q)?.punto(0.5) ?? null; }
}
