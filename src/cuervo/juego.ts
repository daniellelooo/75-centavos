// El juego: pasa las páginas, guarda la partida y junta la compañía, la máquina y la hoja de código.
import * as THREE from "three";
import { CONTENT, descesar } from "../stories/codigo-cuervo/content";
import { StoryState } from "../story/state";
import { suena, tema, vol, volumen } from "./audio";
import { corrige, corrigeReto, RETOS, type Veredicto } from "./corrige";
import { HOJAS } from "./escenas/hojas";
import { pideHaz, type Hoja } from "./escenas/tipos";
import { HECHOS } from "./hechos";
import { ARMA, type Mec } from "./maquina/corridas";
import { Maquina } from "./maquina/maquina";
import { Mesa } from "./mesa";
import { Libro, TOMAS } from "./papel/libro";
import { PREDICE } from "./retos";
import { Teatro, type Reparto } from "./teatro";
import { Cuaderno, type Trabajo } from "./ui/cuaderno";
import { CRUCIS, juegaCrucigrama } from "./ui/crucigrama";
import { cuadernoHechos } from "./ui/papeles";
import { colorea } from "./ui/editor";
import { boton, formato, h, papel, Ui } from "./ui/ui";

export interface Paso { id: string; /** Nombre en el índice. */ titulo?: string; acto: 1 | 2 | 3; hoja: string; mision?: string; va(j: Juego): Promise<void> }
export interface Opciones { total: number; musica: number; mudo: boolean; velocidad: Ui["velocidad"]; quieto: boolean }
const OP = "eternal.codigo-cuervo.opciones";
export class Juego {
  readonly S = new StoryState("codigo-cuervo"); readonly L: Libro; readonly ui: Ui; readonly T: Teatro; readonly M: Maquina; readonly cu: Cuaderno; readonly mesa: Mesa; pasos: Paso[] = []; i = 0; /** Volver a leer no cambia la partida. */ relee = false; fase = "portada"; op: Opciones = { total: 0.8, musica: 0.55, mudo: false, velocidad: "normal", quieto: false };
  private ade: { id: string; n: number; p: Promise<Hoja> } | null = null; private acto = 0; private turno = 0; /** Para las pruebas: lo que se espera del jugador. */ pista: Record<string, unknown> = {}; /** A qué barco se avisó en esta lectura. */ aviso = ""; /** Las hojas pasan sin esperar a nadie (para medir y grabar). */ sola = false;
  constructor(lienzo: HTMLCanvasElement) {
    this.L = new Libro(lienzo); this.ui = new Ui(lienzo); this.T = new Teatro(this.L, this.ui); this.M = new Maquina(this.L.c, this.L); this.cu = new Cuaderno(this.ui.raiz); this.mesa = new Mesa(this); this.L.alSobre = (t, x, y) => this.ui.nombra(t?.nombre ?? null, x, y); try { Object.assign(this.op, JSON.parse(localStorage.getItem(OP) ?? "{}")); } catch { /* sin opciones guardadas */ } this.aplica();
  }
  aplica(guarda = false): void { Object.assign(vol, { total: this.op.total, musica: this.op.musica, mudo: this.op.mudo }); volumen(); this.ui.velocidad = this.op.velocidad; this.L.cabeza = this.op.quieto ? 0 : 1; document.documentElement.classList.toggle("quieto", this.op.quieto); if (guarda) try { localStorage.setItem(OP, JSON.stringify(this.op)); } catch { /* se juega igual */ } }
  x(k: string): string { return this.S.data.extra?.[k] ?? ""; }
  pone(k: string, v: string): void { if (this.relee) return; (this.S.data.extra ??= {})[k] = v; this.S.write(); }
  private lista(k: string): string[] { return this.x(k).split(",").filter(Boolean); }
  tuvo(k: string, v: string): boolean { return this.lista(k).includes(v); }
  suma(k: string, v: string): boolean { const l = this.lista(k); if (l.includes(v)) return false; this.pone(k, [...l, v].join(",")); return true; }
  // ---------- El libro ----------
  /** El número de página de cada hoja, contando las que hay antes. */
  private folio(i: number): number { let n = 1; for (let k = 1; k <= i; k++) if (this.pasos[k]!.hoja !== this.pasos[k - 1]!.hoja) n++; return n; }
  private monta(id: string, n: number): { id: string; n: number; p: Promise<Hoja> } { const [e, v] = id.split(":") as [string, string?]; return { id, n, p: (async () => { const q = await (HOJAS[e] ?? HOJAS.biblioteca)!(this.L.c, { n, v: v ?? "" }); q.id = id; await this.L.calienta(q.pl.g); return q; })() }; }
  /** Va recortando la página que viene mientras se lee esta. */
  adelanta(): void { const k = this.pasos.findIndex((p, j) => j > this.i && p.hoja !== this.T.hoja?.id); if (k < 0) return; const id = this.pasos[k]!.hoja, n = this.folio(k); if (this.ade?.id === id) return; void this.ade?.p.then((q) => q.pl.suelta()); this.ade = this.monta(id, n); }
  async pagina(id: string, r: Reparto): Promise<Hoja> {
    const T = this.T, L = this.L; if (T.hoja?.id === id) { T.calla(); await T.coloca(r); void T.mira(null, 1); return T.hoja; }
    if (this.ade?.id !== id) { void this.ade?.p.then((q) => q.pl.suelta()); this.ade = this.monta(id, this.folio(this.i)); } T.calla(); const q = await this.ade.p; this.ade = null; const g = T.viste(q, r), vieja = T.hoja; L.prepara(q.pl); L.manos = false; this.ui.nombra(null);
    if (vieja && !this.sola) await this.espera(q); this.fase = "hoja"; suena("hoja"); const corta = !!this.x("vueltas"); let paso = false; L.alPasar = (phi) => { if (!paso && phi > 1.3) { paso = true; L.c.ambiente(q.amb); L.foco(q.luz ?? null); tema(q.tema); } }; if (corta) this.ui.libre = () => { L.ritmo = 3.6; }; if (!vieja) void L.va(q.toma ?? TOMAS.general, 2.6); await L.pasa(q.pl, vieja ? 2.5 : 3); L.alPasar = null; this.ui.libre = null; suena("cae"); if (!paso) { L.c.ambiente(q.amb); L.foco(q.luz ?? null); tema(q.tema); } T.estrena(q, g, r); L.manos = true; if (!corta) this.pone("vueltas", "1"); return q;
  }
  /** Espera a que se pase la hoja: con la mano, con la pestaña o con Espacio. */
  private async espera(q: Hoja): Promise<void> {
    const L = this.L; void this.T.general(0.9); this.fase = "pasar"; this.ui.suelta(); await new Promise<void>((ok) => { let ya = false; const va = () => { if (ya) return; ya = true; b.remove(); L.lienzo.removeEventListener("pointerdown", coge); L.lienzo.classList.remove("coge"); this.ui.libre = null; ok(); }, coge = (e: PointerEvent) => { if (!ya && e.clientX > innerWidth * 0.5) void L.agarra(e).then((s) => { if (s) va(); }); }; const b = this.ui.esquina("Pasar la página", va); this.ui.libre = va; L.lienzo.addEventListener("pointerdown", coge); L.lienzo.classList.add("coge"); }); void q;
  }
  /** Recorre los pasos desde donde se quedó. */
  async corre(desde: number): Promise<void> {
    const t = ++this.turno; for (this.i = desde; this.i < this.pasos.length; this.i++) { const p = this.pasos[this.i]!; this.pone("paso", p.id); this.fase = "escena"; if (p.acto !== this.acto) { this.acto = p.acto; this.mesa.capitulo(p.acto, this.ultimoCruci(p.acto)); } if (this.T.hoja?.id === p.hoja) this.adelanta(); await p.va(this); if (t !== this.turno) return; }
    this.S.data.finished = true; this.pone("paso", "fin"); this.S.write();
  }
  private ultimoCruci(a: number): keyof typeof CRUCIS | undefined { const k = (["uno", "dos", "tres"] as const)[a - 1]!; return this.tuvo("crucis", k) ? k : undefined; }
  /** La presentación de un acto: se ve una vez al entrar en él. */
  cartel(n: 1 | 2 | 3): void { const a = CONTENT.acts[n - 1]!; this.ui.rotulo(`Acto ${n}`, a.title, a.date); if (this.S.data.actIntro < n && !this.relee) { this.S.data.actIntro = n; this.S.data.introSeen = true; this.S.write(); } this.adelanta(); }
  dice(g: string): Promise<void> { this.fase = "dialogo"; return this.T.dice(g); }
  // ---------- Encargos ----------
  async mision(id: string): Promise<void> {
    const k = CONTENT.missions.findIndex((m) => m.id === id), m = CONTENT.missions[k]!, D = this.S.data; if (D.done > k && !this.relee) return; if (!D.briefed || this.relee) { this.fase = "dialogo"; await this.T.lineas(m.briefing); if (!this.relee) { D.briefed = true; this.S.write(); } }
    await this.trabaja({
      id, rotulo: `Encargo ${k + 1} de 12`, titulo: m.title, de: m.giver as Trabajo["de"], texto: m.task, idea: { titulo: m.lesson.title, cuerpo: m.lesson.body, ejemplo: m.lesson.example }, hecho: m.borrowed ?? [], pistas: m.hints, inicial: m.starter, codigo: D.drafts[id] ?? m.starter, n: k + 1, pasos: { mision: { id, historia: "codigo-cuervo" } }, usadas: D.hintsUsed[id] ?? 0, verIdea: !D.drafts[id] || D.drafts[id] === m.starter,
      prueba: this.probador(id, (c) => corrige(m, c)), guarda: (c) => { if (!this.relee) { D.drafts[id] = c; this.tarde(); } }, pidio: (n) => { D.hintsUsed[id] = n; this.S.write(); },
    }, id);
    if (!this.relee && D.done === k) { D.done = k + 1; D.briefed = false; this.S.write(); } suena("hecho"); this.fase = "dialogo"; await this.T.lineas(m.debrief);
  }
  private reloj = 0; private tarde(): void { clearTimeout(this.reloj); this.reloj = window.setTimeout(() => this.S.write(), 600); }
  private mec: Mec | null = null;
  private probador(id: string, f: (c: string) => Promise<Veredicto>): Trabajo["prueba"] { return (c, antes) => this.M.trabaja((async () => { const D = this.S.data; D.attempts[id] = (D.attempts[id] ?? 0) + 1; const v = await f(c); antes(v); if (v.parado || !v.outs[0]?.ok) await this.M.niega(); else await this.mec?.corre(v.outs, v.bien); return v; })()); }
  /** Levanta la máquina, abre la hoja de código y espera a que salga. */
  async trabaja(t: Trabajo, arma: string): Promise<string> {
    const { M, cu, T, L } = this; T.calla(); L.manos = false; T.fija = true; M.limpia(); this.mec = ARMA[arma]!(M); this.fase = "prepara"; void L.va(M.toma(cu.ancho), 1.35); await M.alza(true); const p = cu.abre(t); this.fase = "codigo"; this.pista = { id: t.id, solucion: t.pistas.at(-1) }; const c = await p; cu.cierra(); this.fase = "recoge"; void M.alza(false); T.fija = false; this.mec = null; await T.general(1); L.manos = true; return c;
  }
  async reto(id: string, codigo?: string): Promise<string> {
    const r = RETOS[id]!, D = this.S.data; if (this.tuvo("retos", id) && !this.relee) return D.drafts[id] ?? ""; const ini = codigo ?? r.codigo;
    const c = await this.trabaja({ id, rotulo: id === "falso" ? "Último encargo" : "Un arreglo", titulo: r.titulo, de: r.de, texto: r.texto, idea: r.idea, verIdea: !!r.idea, hecho: r.hecho ?? [], pistas: r.pistas, inicial: ini, codigo: D.drafts[id] ?? ini, n: Math.min(12, D.done + 1), pasos: { globals: {}, previo: PREVIO[id] }, usadas: D.hintsUsed[id] ?? 0, prueba: this.probador(id, (x) => corrigeReto(r, x)), guarda: (x) => { if (!this.relee) { D.drafts[id] = x; this.tarde(); } }, pidio: (n) => { D.hintsUsed[id] = n; this.S.write(); } }, id);
    this.suma("retos", id); suena("hecho"); return c;
  }
  /** ¿Qué dirá la máquina? */
  async predice(id: string): Promise<void> {
    const p = PREDICE[id]!; if (this.tuvo("retos", id) && !this.relee) return; this.T.calla(); this.fase = "predice"; this.pista = { bien: p.bien }; await new Promise<void>((ok) => {
      const P = this.ui.abre("pred", { fijo: true, titulo: "¿Qué dirá la máquina?", alCerrar: ok }), ops = h("div", "pred-o"); P.el.append(colorea(p.codigo), h("p", "", formato(p.q)), ops); const bs = p.op.map((t, i) => boton(t, "", () => { if (ops.dataset.ya) return; ops.dataset.ya = "1"; const b = i === p.bien; suena(b ? "bien" : "mal"); bs[p.bien]!.classList.add("pino"); if (!b) bs[i]!.classList.add("rojo"); for (const q of bs) q.disabled = true; P.el.append(h("p", "pred-r", formato(b ? p.si : p.no))); const s = boton("Seguir", "pino", () => P.cierra()); P.el.append(s); s.focus({ preventScroll: true }); })); ops.append(...bs); bs[0]!.focus({ preventScroll: true });
    }); this.suma("retos", id);
  }
  /** Devuelve los segundos que tardó, o 0 si ya estaba hecho. */
  async crucigrama(id: keyof typeof CRUCIS): Promise<number> { if (this.tuvo("crucis", id) && !this.relee) return 0; this.T.calla(); this.fase = "cruci"; this.pista = { id, filas: CRUCIS[id].filas }; const r = await juegaCrucigrama(this.ui, CRUCIS[id]); this.suma("crucis", id); this.mesa.capitulo(this.acto, id); suena("hecho"); return Math.max(1, Math.round(r.segundos)); }
  /** Un papel suelto que hay que atender. */
  async papel<R>(fase: string, f: () => Promise<R>, pista: Record<string, unknown> = {}): Promise<R> { this.T.calla(); this.fase = fase; this.pista = pista; const r = await f(); this.fase = "escena"; return r; }
  get hechos(): (keyof typeof HECHOS)[] { return this.lista("hechos").filter((k): k is keyof typeof HECHOS => k in HECHOS); }
  verHechos(): void { cuadernoHechos(this.ui, this.hechos); }
  hecho(id: keyof typeof HECHOS): void { if (!this.relee && this.suma("hechos", id)) { suena("lapiz"); this.ui.aviso(`Apuntado: ${HECHOS[id].corto}`); } }
  // ---------- Mirar, elegir, mover ----------
  /** Cada cosa lleva su etiqueta de papel. Se puede tocar la cosa o la etiqueta. */
  async busca(o: { titulo: string; cosas: Record<string, string | (() => Promise<void> | void)>; basta?: string[] }): Promise<void> {
    const q = this.T.hoja!, ks = Object.keys(o.cosas).filter((k) => q.cosas[k]), basta = (o.basta ?? ks).filter((k) => q.cosas[k]), visto = new Set<string>(), L = this.L; if (!basta.length) return; await this.T.general(1); const meta = papel(h("div", "meta")), mt = h("span"); meta.append(mt); this.ui.raiz.append(meta); const cuenta = () => { mt.textContent = basta.length > 1 ? `${o.titulo} (${basta.filter((k) => visto.has(k)).length} de ${basta.length})` : o.titulo; }; cuenta(); this.fase = "busca"; this.pista = { faltan: basta };
    let ocupado = false, fin = false; await new Promise<void>((ok) => {
      const tags = new Map<string, HTMLButtonElement>(), muestra = (si: boolean) => { for (const t of tags.values()) t.classList.toggle("ve", si); meta.classList.toggle("ve", si); L.manos = si; }, mira = async (k: string) => { if (ocupado || fin) return; ocupado = true; muestra(false); this.ui.nombra(null); suena("solapa"); visto.add(k); const f = o.cosas[k]!; if (typeof f === "string") await this.dice(f); else await f(); tags.get(k)!.classList.add("visto"); cuenta(); this.pista = { faltan: basta.filter((b) => !visto.has(b)) }; ocupado = false; if (basta.every((b) => visto.has(b))) { fin = true; muestra(false); for (const t of tags.values()) t.remove(); meta.remove(); ok(); return; } this.fase = "busca"; void this.T.general(0.9); muestra(true); };
      for (const k of ks) { const c = q.cosas[k]!, b = boton(c.nombre, "tag", () => void mira(k)); b.dataset.cosa = k; this.ui.raiz.append(b); tags.set(k, b); const hijo = c.o.children[0]; q.pl.toca(c.o, { nombre: c.nombre, clic: () => void mira(k), activo: () => !ocupado && !fin && !visto.has(k), sobre: (si) => { if (hijo) { hijo.scale.setScalar(si ? 1.035 : 1); L.c.sucio = 2; } } }); }
      const p = new THREE.Vector3(); L.tarea(() => { if (fin) return false; for (const [k, b] of tags) { const c = q.cosas[k]!; p.set(c.x ?? 0, c.y ?? 1, 0); c.o.updateWorldMatrix(true, false); p.applyMatrix4(c.o.matrixWorld); const s = L.pantalla(p); this.clava(b, s.x, s.y); } return true; }); muestra(true);
    }); L.manos = true;
  }
  /** Alguien pregunta y el jugador contesta. */
  async elige(linea: string, ops: string[], bien?: number): Promise<number> { const m = /^(\w*)(?:\/(\w+))?(?:>(\w+))?:\s+(.+)$/.exec(linea.trim())!; this.fase = "dialogo"; const q = (m[1] || null) as Parameters<Teatro["di"]>[0], ya = this.T.di(q, m[4]!, { animo: m[2] as never, pose: m[3] }); await ya; this.fase = "elige"; this.pista = { bien, ops }; const r = await this.ui.elige(ops); this.fase = "dialogo"; return r; }
  /** La rueda en la mano: se gira hasta que el texto se entienda. */
  async rueda(o: { texto: string; salto: number; lista?: string[]; aviso: string; esc?: number }): Promise<void> {
    const { M, L, T } = this, lis = o.lista ?? Array.from({ length: 26 }, (_, s) => descesar(o.texto, s)); T.calla(); T.fija = true; M.limpia(); const largo = o.texto.length > 12, F = M.filas(o.texto, 0, largo ? 3.62 : 3.5, { esc: o.esc ?? (largo ? 0.94 : 1.7) }), R = M.rueda(0, largo ? 1.24 : 1.66, largo ? 0.74 : 0.92, true), N = M.numero(2, "salto", 2.2, 1.5, 1.3); N.pon(0); void L.va(M.toma(0), 1.3); await M.alza(true); L.manos = true; const meta = papel(h("div", "meta ve")); meta.append(h("span", "", formato(o.aviso))); this.ui.raiz.append(meta); this.fase = "rueda"; this.pista = { salto: o.salto };
    await new Promise<void>((ok) => { let fin = false; const mira = (s: number) => { if (fin || s !== o.salto) return; fin = true; R.manual = false; window.removeEventListener("keydown", tecla); F.f.forEach((f, i) => { if (o.texto[i] !== " ") { f.pon(lis[s]![i]!, "claro"); void F.salta(i, 0.12, 0.3); } }); suena("bien"); void L.tween(1.5, () => {}).then(ok); }, tecla = (e: KeyboardEvent) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (!d || this.ui.abierto) return; e.preventDefault(); void R.da(d, 0.1).then(() => mira(R.salto)); }; R.alGirar = (s) => { if (fin) return; suena("rueda"); N.pon(s); F.f.forEach((f, i) => { if (o.texto[i] !== " ") f.pon(lis[s]?.[i] ?? "?", "cifra"); }); L.c.sucio = 2; }; R.suelta = mira; window.addEventListener("keydown", tecla); });
    meta.remove(); R.alGirar = R.suelta = null; T.fija = false; void M.alza(false); await T.general(1);
  }
  /** La máquina enseña algo sola, sin encargo de por medio. */
  async ensena(f: (M: Maquina) => Promise<void>): Promise<void> { const { M, L, T } = this; T.calla(); this.fase = "ensena"; T.fija = true; L.manos = false; M.limpia(); void L.va(M.toma(0), 1.2); await M.alza(true); await f(M); T.fija = false; void M.alza(false); await T.general(1); L.manos = true; }
  /** Una pieza que corre por su ranura: se arrastra con el ratón o se empuja desde su etiqueta. */
  async arrastra(o: { ruta: string[]; aviso: string }): Promise<number> {
    const q = this.T.hoja!, L = this.L, rs = o.ruta.map((r) => pideHaz(q, "ruta", r) as { o: THREE.Object3D; en(k: number): void; pt(k: number): THREE.Vector3; nombre: string } | undefined).filter((r) => !!r); if (!rs.length) return 0; this.T.calla(); await this.T.general(1); const meta = papel(h("div", "meta ve")); meta.append(h("span", "", formato(o.aviso))); this.ui.raiz.append(meta); this.fase = "arrastra"; this.pista = { rutas: rs.length };
    const r = await new Promise<number>((ok) => { let fin = false; const bs: HTMLButtonElement[] = [], acaba = (i: number) => { if (fin) return; fin = true; for (const b of bs) b.remove(); suena("solapa"); ok(i); }; rs.forEach((R, i) => {
      let k = 0; const vuelve = async (a: number) => { const b = k; suena("tira"); await L.tween(0.5, (t) => { k = b + (a - b) * t; R.en(k); L.c.sucio = 2; }); if (a === 1) acaba(i); }; const b = boton(R.nombre, "tag ve", () => void vuelve(1)); this.ui.raiz.append(b); bs.push(b);
      q.pl.toca(R.o, { nombre: `Arrastra: ${R.nombre}`, clic: () => {}, activo: () => !fin, coge: () => { const p = Array.from({ length: 41 }, (_, j) => L.pantalla(R.pt(j / 40))), mueve = (e: PointerEvent) => { let m = 1e9, n = 0; p.forEach((s, j) => { const d = (s.x - e.clientX) ** 2 + (s.y - e.clientY) ** 2; if (d < m) { m = d; n = j; } }); k = n / 40; R.en(k); L.c.sucio = 2; }, suelta = () => { window.removeEventListener("pointermove", mueve); window.removeEventListener("pointerup", suelta); void vuelve(k > 0.72 ? 1 : 0); }; window.addEventListener("pointermove", mueve); window.addEventListener("pointerup", suelta); } });
      L.tarea(() => { if (fin) return false; const s = L.pantalla(R.pt(k)); this.clava(b, s.x, s.y - 26); return true; });
    }); }); meta.remove(); return r;
  }
  /** Una tira arriba con lo que hay que hacer. */
  meta(t: string): HTMLElement { const m = papel(h("div", "meta ve")); m.append(h("span", "", formato(t))); this.ui.raiz.append(m); return m; }
  /** Una etiqueta clavada a una pieza de la mesa. */
  etiqueta(t: string, o: THREE.Object3D, alto: number, f: () => void): HTMLElement {
    const b = boton(t, "tag ve", f), p = new THREE.Vector3(); this.ui.raiz.append(b);
    this.L.tarea(() => {
      if (!b.isConnected) return false; o.updateWorldMatrix(true, false); p.set(0, alto, 0).applyMatrix4(o.matrixWorld); const s = this.L.pantalla(p); this.clava(b, s.x, s.y); return true;
    }); return b;
  }
  /** Clava una etiqueta con la punta de abajo en ese punto de la pantalla, sin tapar caras, sombreros, el cartel ni otras etiquetas. */
  private clava(b: HTMLElement, x: number, y: number): void { for (const k of this.puestas.keys()) if (!k.isConnected) this.puestas.delete(k); const w = b.offsetWidth, h = b.offsetHeight, q = this.aparta(b, Math.max(10, Math.min(innerWidth - w - 10, x - w / 2)), Math.max(70, y - h), w, h); b.style.transform = `translate(${Math.round(q[0])}px, ${Math.round(q[1])}px)`; }
  private puestas = new Map<HTMLElement, [number, number, number, number]>(); private corridas = new WeakMap<HTMLElement, [number, number]>();
  /** Lo que una etiqueta no puede tapar: la cabeza de cada uno, con su sombrero. */
  cabezas(): [number, number, number, number][] { return [...this.T.en.values()].filter((m) => m.pie).map((m) => { const a = this.L.pantalla(m.punto(1.03)), z = this.L.pantalla(m.punto(0.56)), r = Math.abs(z.y - a.y) * 0.56; return [a.x - r, a.y, a.x + r, z.y]; }); }
  /** Corre la etiqueta lo mínimo hasta que no pise una cabeza ni otra etiqueta. Si ya estaba corrida, se queda donde estaba. */
  private aparta(b: HTMLElement, x: number, y: number, w: number, h: number): [number, number] {
    const no = this.cabezas(), de = this.corridas.get(b) ?? [0, 0], x0 = x, y0 = y; for (const [k, r] of this.puestas) { if (k === b) break; if (k.classList.contains("ve")) no.push(r); } const m = this.ui.raiz.querySelector(".meta.ve")?.getBoundingClientRect(); if (m) no.push([m.left, m.top, m.right, m.bottom]);
    const libre = (u: number, v: number): boolean => !no.some((r) => u < r[2] + 4 && u + w > r[0] - 4 && v < r[3] + 4 && v + h > r[1] - 4);
    if (!libre(x, y)) { let menos = Infinity; const xs = [x0, ...no.flatMap((r) => [r[0] - 6 - w, r[2] + 6])], ys = [y0, ...no.flatMap((r) => [r[1] - 6 - h, r[3] + 6])]; for (const u of xs) for (const v of ys) { if (u < 4 || u + w > innerWidth - 4 || v < 52 || v + h > innerHeight - 4 || !libre(u, v)) continue; const d = Math.hypot(u - x0, v - y0) - (Math.hypot(u - x0 - de[0]!, v - y0 - de[1]!) < 14 ? 18 : 0); if (d < menos) { menos = d; x = u; y = v; } } }
    this.corridas.set(b, [x - x0, y - y0]);
    this.puestas.set(b, [x, y, x + w, y + h]); return [x, y];
  }
  suena(n: Parameters<typeof suena>[0]): void { suena(n); }
  haz(n: string, ...a: unknown[]): unknown { return pideHaz(this.T.hoja!, n, ...a); }
}
const PREVIO: Record<string, string> = { falso: 'const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"; const mensaje = "EL CONVOY PASARA POR LA ROCA NEGRA AL AMANECER"; const clave = "PINZON"; function saltos(c) { return [...c].map((x) => ALFABETO.indexOf(x)); } function moverLetra(l, s) { return ALFABETO[(ALFABETO.indexOf(l) + s) % 26]; }' };
