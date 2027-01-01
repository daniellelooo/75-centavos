// El corazón: un cuadro tras otro, la gente, el cuarto de ahora, la cámara, el jugador que camina y lo que puede tocar.
import * as THREE from "three";
import { citofono as porCitofono, son } from "../audio";
import type { Gesto } from "../motor/caras";
import { G, angulo, entre, suave, type V3 } from "../motor/base";
import { Consola, type Vista, type Zona } from "../motor/consola";
import { Persona } from "../motor/gente";
import { despejado } from "../motor/obra";
import { ELENCO } from "../motor/vestuario";
import { Cuarto, type DefCuarto } from "../mundo/cuarto";
import type { StoryState } from "../../story/state";
import { AJUSTES, PRISA, Ui, h, teclas } from "../ui/ui";

export interface Punto { id: string; n: string; /** dónde flota la marca */ p: V3; /** dónde se para quien lo usa */ pisa?: [number, number]; mira?: V3; si?: () => boolean; /** lleva a lo siguiente */ meta?: () => boolean; r?: number; haz: () => Promise<unknown> | unknown }
export interface Toma { p: V3; a: V3; f: number }
export type Linea = [quien: string, texto: string, gesto?: Gesto | "", o?: { pose?: string; cam?: "amplia" | "dos" | "igual" | Toma; a?: string; quien?: string; /** lo que tiene en las manos desde esta línea; null se lo quita */ lleva?: string | null }];
export interface Lugar { puntos(j: Juego): Punto[]; estado?(j: Juego, c: Cuarto): void; toca?(j: Juego, c: Cuarto, dt: number, t: number): void; piso: string; tema?: string | ((j: Juego) => string) }
const V = (p: V3) => new THREE.Vector3(...p);

/** Poses en las que no se puede girar a la persona. */
const CLAVADO = /sentado|duerme|teclea|apoya|sueno|senala/;
export class Juego {
  readonly c: Consola; readonly ui = new Ui(); readonly cam = new THREE.PerspectiveCamera(40, 1.6, 0.06, 90); readonly camT = new THREE.PerspectiveCamera(40, 1.4, 0.06, 90); readonly camP = new THREE.PerspectiveCamera(30, 1.2, 0.06, 40);
  readonly gente = Object.fromEntries(Object.entries(ELENCO).map(([k, f]) => [k, new Persona(f)])) as Record<"camilo" | "beatriz" | "wilson" | "hernando" | "rosalba", Persona>;
  readonly yo = this.gente.camilo; private salas = new Map<string, Cuarto>(); private cola: [Cuarto, Generator<void>][] = []; sala!: Cuarto; modo: "libre" | "escena" | "taller" | "fuera" = "fuera";
  toma: Toma | null = null; private ult: Toma | null = null; lugares: Record<string, Lugar> = {}; defs: Record<string, DefCuarto> = {};
  /** ventana del taller */ zona: (() => Zona) | null = null; tomaT: Toma | null = null;
  /** citófono: quién habla desde otro cuarto */ remoto: Record<string, { sala: string; toma: Toma }> = {}; private pip: { c: Cuarto; q: Persona; el: HTMLElement; t: [number, number, number] } | null = null;
  /** otra escena entera, como la puerta que se abre */ otra: Vista | null = null; /** algo que se mira de cerca, en su propio recuadro */ lamina: (() => Vista | null) | null = null;
  private tiempos: { t: number; ok: () => void }[] = []; private pasos: { t: number; d: number; f: (k: number) => void; ok: () => void }[] = []; readonly cada = new Set<(dt: number, t: number) => void>(); private esperas: { f: () => boolean; ok: () => void }[] = [];
  private tec = new Set<string>(); private base = 0; private baseDe = ""; private bot = new Map<string, { b: HTMLButtonElement; p: Punto }>(); cerca: Punto | null = null; private yendo = 0;
  meta = ""; /** lo que toca hacer ahora, según vaya la cosa */ metaDe: (() => string) | null = null; minutos = 17 * 60 + 55; limiteMin = 17 * 60 + 58; private reloj = 0; banderas: Set<string>; pistas: string[]; alPista: (id: string) => void = () => {}; ant = performance.now(); cuadros = 0; temblor = 0;
  constructor(lienzo: HTMLCanvasElement, readonly st: StoryState) {
    this.c = new Consola(lienzo); const x = st.data.extra ?? {}; this.banderas = new Set(JSON.parse(x.ban ?? "[]") as string[]); this.pistas = JSON.parse(x.pis ?? "[]") as string[]; window.addEventListener("resize", () => this.c.mide());
    this.yo.alPisar = () => son(/oficinas|cabina/.test(this.sala?.d.id ?? "") ? "paso2" : "paso", this.yo.vel > 2.2 ? 1 : 0.7); this.entradas(lienzo); requestAnimationFrame(this.bucle);
  }
  // ---- memoria
  get ex(): Record<string, string> { return (this.st.data.extra ??= {}); }
  ya(f: string) { return this.banderas.has(f); }
  marca(f: string) { if (!this.banderas.has(f)) { this.banderas.add(f); this.guarda(); } }
  guarda() { this.ex.ban = JSON.stringify([...this.banderas]); this.ex.pis = JSON.stringify(this.pistas); if (this.sala && this.modo !== "fuera") this.ex.sala = this.sala.d.id; this.st.write(); }
  apunta(id: string) { if (this.pistas.includes(id)) return; this.pistas.push(id); this.guarda(); this.alPista(id); }
  /** La partida cambió por fuera: llegó de la cuenta o se empezó de nuevo. */
  relee() { const x = this.ex; this.banderas = new Set(JSON.parse(x.ban ?? "[]") as string[]); this.pistas = JSON.parse(x.pis ?? "[]") as string[]; }
  get hechas() { return this.st.data.done; }
  // ---- cuartos
  trae(id: string): Cuarto { let c = this.salas.get(id); if (!c) { c = new Cuarto(this.defs[id]); this.salas.set(id, c); } if (!c.hecho) { const i = this.cola.findIndex((q) => q[0] === c); if (i >= 0) { const g = this.cola.splice(i, 1)[0][1]; for (const _ of g) void _; } else c.armaYa(); } return c; }
  listo(id: string) { return !!this.salas.get(id)?.hecho; }
  prepara(...ids: string[]) { for (const id of ids) { if (!this.defs[id] || this.salas.get(id)?.hecho) continue; let c = this.salas.get(id); if (!c) { c = new Cuarto(this.defs[id]); this.salas.set(id, c); } if (!this.cola.some((q) => q[0] === c)) this.cola.push([c, c.arma(4)]); } }
  /** Lleva a alguien a este cuarto, venga de donde venga. */
  lleva(q: keyof Juego["gente"], sala: string, x: number, z: number, r = 0, pose = "quieto", g: Gesto = "normal") { const c = this.trae(sala), p = this.gente[q]; for (const o of this.salas.values()) if (o !== c) o.sale(p); c.entra(p.pon(x, z, r)); p.para(); p.vel = 0; p.ponPose(pose, g); p.mira(null); return p; }
  fuera(...q: (keyof Juego["gente"])[]) { for (const k of q) { this.gente[k].toma(null); for (const o of this.salas.values()) o.sale(this.gente[k]); } }
  /** Gira lo que alguien lleva para que su frente dé a un punto. */
  deFrente(p: Persona, a: V3) { const c = p.cosa; if (!c) return; const w = c.getWorldPosition(new THREE.Vector3()); p.sostiene([c.position.x, c.position.y, c.position.z], angulo(Math.atan2(a[0] - w.x, a[2] - w.z) - p.raiz.rotation.y - p.h.tor.rotation.y)); }
  /** Uno entrega y el otro recibe: se ven las dos manos y la cosa pasa de una a otra. */
  async pasa(de: Persona, a: Persona, id: string, o: { lado?: number; d?: number; queda?: boolean } = {}) {
    const dx = a.pos.x - de.pos.x, dz = a.pos.z - de.pos.z, L = Math.hypot(dx, dz) || 1, rd = Math.atan2(dx, dz); de.rumbo = de.raiz.rotation.y = rd; a.rumbo = a.raiz.rotation.y = rd + Math.PI; de.mira(a.cabeza()); a.mira(de.cabeza()); const quieto = a.trae && a.trae !== "linterna" ? a.trae : ""; if (quieto) a.toma(null); if (de.trae !== id) de.toma(id);
    const ini = de.donde(id), y = Math.min(de.h.tor.localToWorld(new THREE.Vector3(...ini)).y, a.h.tor.localToWorld(new THREE.Vector3(...a.donde(id))).y), M = new THREE.Vector3((de.pos.x + a.pos.x) / 2, y, (de.pos.z + a.pos.z) / 2), [lx, lz] = this.sala.d.fondo ?? [0, -1], D = o.d ?? 0.86, libre = (q: number) => despejado([M.x - (dz / L) * q * D, y + 0.2, M.z + (dx / L) * q * D], [M.x, M.y, M.z], this.sala.h), s0 = Math.sign(dz * lx - dx * lz) || 1, s = o.lado ?? (libre(s0) ? s0 : -s0), cam: V3 = [M.x - (dz / L) * s * D, y + 0.2, M.z + (dx / L) * s * D]; this.corta({ p: cam, a: [M.x, y + 0.045, M.z], f: 40 }); for (const [p, b] of [[de, rd], [a, rd + Math.PI]] as const) p.rumbo = p.raiz.rotation.y = b + entre(angulo(Math.atan2(cam[0] - p.pos.x, cam[2] - p.pos.z) - b), -0.32, 0.32);
    const A = de.h.tor.worldToLocal(M.clone()), B = a.h.tor.worldToLocal(M.clone()), G = (p: Persona) => angulo(Math.atan2(cam[0] - M.x, cam[2] - M.z) - p.raiz.rotation.y - p.h.tor.rotation.y) * 0.8, mez = (x: V3, v: THREE.Vector3, k: number): V3 => [x[0] + (v.x - x[0]) * k, x[1] + (v.y - x[1]) * k, x[2] + (v.z - x[2]) * k]; de.sostiene(ini, G(de)); await this.espera(0.45); await this.tween(0.6, (k) => de.sostiene(mez(ini, A, k)));
    const fin = a.donde(id); a.toma(id, { en: [B.x, B.y, B.z], giro: G(a) }); a.cosa!.visible = false; await this.espera(0.3); a.cosa!.visible = true; de.toma(null); son("papel", 0.5); await this.tween(0.65, (k) => a.sostiene(mez(fin, B, 1 - k))); await this.espera(0.5); if (!o.queda) a.toma(null); this.junto = [de, a];
  }
  /** los que se acaban de entregar algo: en el corte siguiente se apartan */ private junto: [Persona, Persona] | null = null;
  get lugar() { return this.lugares[this.sala.d.id]; }
  /** Pone a la gente y las luces de un cuarto sin transición. */
  ponSala(id: string, x?: number, z?: number, r?: number) { const c = this.trae(id); this.sala?.sale(this.yo); this.sala = c; if (x !== undefined) { c.entra(this.yo.pon(x, z!, r ?? this.yo.rumbo)); } this.corta(null); this.ult = null; this.lugares[id]?.estado?.(this, c); this.base = NaN; for (const p of c.gente) { c.alumbra(p, 9); } this.relojes(); this.puntosYa(); return c; }
  relojes() { const c = this.sala; if (!c?.hecho) return; const m = this.minutos, H = c.parte("relojH"), M = c.parte("relojM"); if (H) H.rotation.z = -((m / 60) % 12) * (Math.PI / 6); if (M) M.rotation.z = -(m % 60) * (Math.PI / 30); }
  hora(h1: number, m1: number, hasta?: [number, number]) { this.minutos = Math.max(this.minutos, h1 * 60 + m1); this.limiteMin = hasta ? hasta[0] * 60 + hasta[1] : this.minutos; this.relojes(); }
  get horaTxt() { const m = Math.floor(this.minutos) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; }
  // ---- tiempo
  espera(s: number) { return new Promise<void>((ok) => this.tiempos.push({ t: s, ok })); }
  /** Va de 0 a 1 en s segundos. */
  tween(s: number, f: (k: number) => void, curva = suave) { f(0); return new Promise<void>((ok) => this.pasos.push({ t: 0, d: Math.max(0.001, s), f: (k) => f(curva(k)), ok })); }
  /** Espera a que se cumpla algo mientras el jugador anda libre. */
  hasta(f: () => boolean) { return new Promise<void>((ok) => this.esperas.push({ f, ok })); }
  async negro(v: number, s = 0.35) { const a = this.c.negro; if (a === v) return; await this.tween(s, (k) => { this.c.negro = a + (v - a) * k; }); }
  // ---- cámara
  corta(t: Toma | null) { this.idos.clear(); this.toma = t; }
  private idos = new Set<Persona>(); private caras = new WeakSet<Toma>();
  /** ¿Se atraviesa alguien entre el lente y lo que la toma quiere enseñar? */
  private estorba(p: Persona, t: Toma) { const dx = t.a[0] - t.p[0], dz = t.a[2] - t.p[2], l = Math.hypot(dx, dz) || 1, w = Math.tan((t.f * Math.PI) / 360) * (innerWidth / innerHeight), x = p.pos.x - t.p[0], z = p.pos.z - t.p[2], q = (x * dx + z * dz) / l, s = Math.abs(x * dz - z * dx) / l; return q > -0.1 && q < 1.95 && q < l - 0.3 && s < q * w + p.ficha.m.R * 1.5; }
  /** Cuando una toma enseña algo, quien se atraviese cerca se quita de en medio hasta el corte siguiente. */
  private limpia(t: Toma | null, menos: Persona | null = null) { if (t && !this.caras.has(t)) for (const p of this.sala.gente) if (p !== menos && this.estorba(p, t)) this.idos.add(p); }
  /** Comentar de espaldas no se ve bien: mejor lo que está mirando, y su voz. */
  private deEspaldas(p: Persona, t: Toma | null) { return !!t && Math.abs(angulo(Math.atan2(t.p[0] - p.pos.x, t.p[2] - p.pos.z) - p.rumbo)) > 1.9; }
  async mueve(t: Toma, s: number) { const a = this.toma ?? this.ult ?? t, L = (x: V3, y: V3, k: number) => x.map((v, i) => v + (y[i] - v) * k) as V3; if (AJUSTES.quieto) { this.toma = t; await this.espera(s * 0.3); return; } await this.tween(s, (k) => { this.toma = { p: L(a.p, t.p, k), a: L(a.a, t.a, k), f: a.f + (t.f - a.f) * k }; }); }
  pon(c: THREE.PerspectiveCamera, t: Toma) { c.position.set(...t.p); if (this.temblor > 0 && c === this.cam && !AJUSTES.quieto) { c.position.x += (Math.random() - 0.5) * this.temblor; c.position.y += (Math.random() - 0.5) * this.temblor; } c.lookAt(...t.a); if (c.fov !== t.f) { c.fov = t.f; c.updateProjectionMatrix(); } }
  /** Busca desde dónde se ve bien una cara: sin muebles ni gente delante y sin saltarse el eje entre los dos que hablan. */
  primerPlano(q: Persona, con?: Persona | null, o: { f?: number; d?: number } = {}): Toma {
    const c = q.cabeza(), dir = con && con !== q ? Math.atan2(con.pos.x - q.pos.x, con.pos.z - q.pos.z) : q.rumbo, giro = entre(angulo(dir - q.rumbo), -0.8, 0.8), base = q.rumbo + giro * 0.75, eje = con ? [con.pos.z - q.pos.z, -(con.pos.x - q.pos.x)] : [0, 0], otros = this.sala.gente.filter((p) => p !== q), [lx, lz] = this.sala.d.fondo ?? [0, -1], borde = Math.tan(((o.f ?? 36) * Math.PI) / 360) * (innerWidth / innerHeight), oreja = q.enOreja;
    const lleva = q.trae && q.trae !== "linterna" ? 1 : 0, ideal = lleva ? 1.7 : 1.42, sd = -(eje[0] * lx + eje[1] * lz) / (Math.hypot(eje[0], eje[1]) || 1), lado = Math.abs(sd) > 0.25 ? Math.sign(sd) : (con && q.ficha.id > con.ficha.id ? -1 : 1) * this.lado; const L: { n: number; t: Toma }[] = []; for (const d of lleva ? [1.6, 1.8, 2.05] : [1.24, 1.42, 1.66, 2.0]) for (const a of [-1.12, -0.95, -0.7, -0.5, -0.34, -0.2, 0.2, 0.34, 0.5, 0.7, 0.95, 1.12]) for (const y of [0.03, 0.2, -0.1]) {
      const D = d * (o.d ?? 1), p: V3 = [c.x + Math.sin(base + a) * D, Math.max(0.3, c.y + y), c.z + Math.cos(base + a) * D]; const gi = Math.abs(Math.abs(a) - 0.36); let n = -gi * 1.2 - gi * gi * 2.4 - Math.abs(d - ideal) * 1.1 - Math.abs(y - 0.03) * 1.6;
      if (!despejado(p, [c.x, c.y, c.z], this.sala.h)) n -= 9; if (!despejado(p, [c.x, c.y - 0.3, c.z], this.sala.h)) n -= 2.5;
      for (const r of otros) { const ax = c.x - p[0], az = c.z - p[2], L = Math.hypot(ax, az), t = ((r.pos.x - p[0]) * ax + (r.pos.z - p[2]) * az) / (L * L), dx = r.pos.x - (p[0] + ax * t), dz = r.pos.z - (p[2] + az * t); if (t > -0.25 && t < 0.92) n -= Math.max(0, 0.52 - Math.hypot(dx, dz)) * 14;
        // una cabeza cerca y partida por el borde estorba: o entera o por fuera
        const zc = ((r.pos.x - p[0]) * ax + (r.pos.z - p[2]) * az) / L, xc = Math.abs((r.pos.x - p[0]) * az - (r.pos.z - p[2]) * ax) / L, R = r.ficha.m.R * 1.4; if (zc > 0.1) { const v = entre((zc * borde - xc + R) / (2 * R), 0, 1); n -= entre((2 - zc) * 1.35, 0.1, 1.7) * Math.min(1, 4.4 * v * (1 - v)); } }
      const vx = c.x - p[0], vz = c.z - p[2], vl = Math.hypot(vx, vz) || 1; n += ((vx * lx + vz * lz) / vl) * 0.45; if (oreja) n += Math.sin(base + a - q.rumbo) < 0 ? 0.7 : -0.7;
      if (con) n += Math.sign((p[0] - c.x) * eje[0] + (p[2] - c.z) * eje[1]) * lado * 0.5; L.push({ n, t: { p, a: [c.x, c.y - (lleva ? 0.155 : 0.085) * D, c.z], f: o.f ?? (lleva ? 40 : 36) } });
    } return this.despejada(L, [q]);
  }
  private rayo = new THREE.Raycaster();
  /** Lo que puede tapar una cara en un cuarto, menos la propia cabeza. */
  private solidos(s: Cuarto, q: Persona) { const L: THREE.Object3D[] = []; s.esc.updateMatrixWorld(); s.esc.traverseVisible((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (!(o as THREE.Mesh).isMesh || !m || m.transparent || !m.depthWrite) return; for (let x: THREE.Object3D | null = o; x; x = x.parent) if (x === q.h.cab) return; L.push(o); }); return L; }
  /** Cuántos puntos de la cara (boca, ojos, barbilla) quedan tapados desde ahí. */
  private tapado(p: V3, q: Persona, L: THREE.Object3D[]) { const c = q.cabeza(), R = q.ficha.m.R, o = new THREE.Vector3(...p), h = Math.hypot(c.x - o.x, c.z - o.z) || 1, fx = (o.x - c.x) / h, fz = (o.z - c.z) / h; let n = 0; for (const [x, y] of [[0, -0.48], [0.42, 0.1], [-0.42, 0.1], [0, -0.82]]) { const v = new THREE.Vector3(c.x + (fx * 0.86 - fz * x) * R, c.y + y * R, c.z + (fz * 0.86 + fx * x) * R).sub(o), l = v.length(); this.rayo.set(o, v.normalize()); this.rayo.near = 0.04; this.rayo.far = l - 0.05; if (this.rayo.intersectObjects(L, false).length) n++; } return n; }
  /** La mejor toma en la que de verdad se ven las caras: lo comprueba con rayos, de la más bonita a la menos. */
  private despejada(L: { n: number; t: Toma }[], q: Persona[]): Toma { L.sort((a, b) => b.n - a.n); const S = q.map((x) => this.solidos(this.sala, x)); let m = L[0].t, nota = -1e9; for (const { n, t } of L.slice(0, 26)) { if (n <= nota) break; const k = q.reduce((s, x, i) => s + this.tapado(t.p, x, S[i]), 0), v = n - k * 2 - (k ? 0 : this.vacio(t, S[0]) * 0.55); if (v > nota) { nota = v; m = t; } } this.caras.add(m); return m; }
  /** Cuántas esquinas del cuadro dan al vacío, por fuera de las paredes. */
  private vacio(t: Toma, L: THREE.Object3D[]) { const o = new THREE.Vector3(...t.p), f = new THREE.Vector3(...t.a).sub(o).normalize(), r = new THREE.Vector3(-f.z, 0, f.x).normalize(), u = new THREE.Vector3().crossVectors(r, f), y = Math.tan((t.f * Math.PI) / 360), x = (y * innerWidth) / innerHeight; let n = 0; for (const [a, b] of [[-0.9, 0.86], [0.9, 0.86], [-0.9, 0.1], [0.9, 0.1]]) { this.rayo.set(o, f.clone().addScaledVector(r, a * x).addScaledVector(u, b * y).normalize()); this.rayo.near = 0.02; this.rayo.far = 400; if (!this.rayo.intersectObjects(L, false).length) n++; } return n; }
  /** Nadie habla de cara a la pared: durante el corte se voltea lo justo para que quepa una cámara delante. */
  private deCara(p: Persona) {
    if (CLAVADO.test(p.pose)) return; const c = p.cabeza(), [x0, z0, x1, z1] = this.sala.d.limite, m = 0.3; for (const g of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.6, -2.6, Math.PI]) for (const a of [0.36, -0.36]) { const r = p.rumbo + g, x = c.x + Math.sin(r + a) * 1.42, z = c.z + Math.cos(r + a) * 1.42; if (x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m && [0, -0.3].every((y) => despejado([x, c.y + y, z], [c.x, c.y + y, c.z], this.sala.h))) { p.rumbo = p.raiz.rotation.y = r; return; } }
  }
  /** Al comentar algo en voz alta mira hacia nosotros, sin darle del todo la espalda a lo que estaba viendo. */
  private haciaCamara(p: Persona, c: V3, ya: boolean) { if (CLAVADO.test(p.pose)) return; const r = Math.atan2(c[0] - p.pos.x, c[2] - p.pos.z), d = angulo(p.rumbo - r); if (Math.abs(d) > 0.8) { p.rumbo = r + Math.sign(d) * 0.8; if (ya) p.raiz.rotation.y = p.rumbo; } }
  /** Si dos que van a hablar están encima el uno del otro, uno se aparta durante el corte: así cabe la cámara entre los dos. */
  aparta(a: Persona | null, b: Persona | null = this.yo, r = 1.3) {
    if (!a || !b || a === b || Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) > 1.05) return; const clavado = (p: Persona) => /sentado|duerme/.test(p.pose) || p.pos.y > 0.05; const q = a === this.yo ? (clavado(b) ? a : b) : clavado(a) ? b : a, o = q === a ? b : a; if (clavado(q)) return;
    const g = Math.atan2(q.pos.x - o.pos.x, q.pos.z - o.pos.z); for (const d of [r, r - 0.2]) for (const k of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, Math.PI]) { const x = o.pos.x + Math.sin(g + k) * d, z = o.pos.z + Math.cos(g + k) * d; if (!this.sala.libre(x, z, 0.28) || !despejado([o.pos.x, 1.2, o.pos.z], [x, 1.2, z], this.sala.h) || this.sala.gente.some((p) => p !== q && p !== o && Math.hypot(p.pos.x - x, p.pos.z - z) < 0.7)) continue; q.pon(x, z, Math.atan2(o.pos.x - x, o.pos.z - z)); o.rumbo = Math.atan2(x - o.pos.x, z - o.pos.z); return; }
  }
  lado = 1; /** quién tiene la palabra */ habla: Persona | null = null;
  /** Dos que hablan, de cuerpo medio. */
  planoDos(a: Persona, b: Persona): Toma {
    const A = a.cabeza(), B = b.cabeza(), m: V3 = [(A.x + B.x) / 2, (A.y + B.y) / 2 - 0.22, (A.z + B.z) / 2], dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz) || 1, D = 1.35 + L * 1.15, C: { n: number; t: Toma }[] = [];
    for (const s of [1, -1]) for (const g of [-0.5, -0.2, 0, 0.2, 0.5]) for (const y of [0.25, 0.55]) { const n = [-dz / L * s, dx / L * s], ca = Math.cos(g), sa = Math.sin(g), x = n[0] * ca - n[1] * sa, z = n[0] * sa + n[1] * ca, p: V3 = [m[0] + x * D, m[1] + y, m[2] + z * D]; let q = -Math.abs(g) - y * 0.3; for (const P of [A, B]) if (!despejado(p, [P.x, P.y, P.z], this.sala.h)) q -= 5; if (!despejado(p, m, this.sala.h)) q -= 1; for (const r of this.sala.gente) { if (r === a || r === b) continue; const ax = m[0] - p[0], az = m[2] - p[2], LL = ax * ax + az * az, t = ((r.pos.x - p[0]) * ax + (r.pos.z - p[2]) * az) / LL; if (t > 0 && t < 0.9 && Math.hypot(r.pos.x - p[0] - ax * t, r.pos.z - p[2] - az * t) < 0.6) q -= 3; } const ec = this.ult; if (ec) q += (Math.sign((ec.p[0] - m[0]) * x + (ec.p[2] - m[2]) * z)) * 0.4; C.push({ n: q, t: { p, a: m, f: 36 } }); } return this.despejada(C, [a, b]);
  }
  // ---- hablar
  /** Conversación: corta a la cara de quien habla; si está en otro cuarto, aparece por el citófono. */
  async di(ls: Linea[], o: { con?: string; deja?: boolean } = {}) {
    const antes = this.modo; this.modo = "escena"; this.ui.verHud(false); let previo = "";
    const aqui = (q: string) => this.gente[q as "camilo"] && this.sala.gente.includes(this.gente[q as "camilo"]) ? this.gente[q as "camilo"] : null; const hablan = [...new Set(ls.map((l) => l[0]))].map(aqui).filter((p): p is Persona => !!p);
    if (this.junto && ls[0][3]?.cam !== "igual") { this.aparta(...this.junto, 1.5); this.junto = null; } else if (antes === "libre" && ls[0][3]?.cam !== "igual") this.aparta(hablan.find((p) => p !== this.yo) ?? null);
    for (let i = 0; i < ls.length; i++) {
      const [q, t, g, x] = ls[i], P = aqui(q), rem = !P && this.remoto[q] && this.gente[q as "camilo"] ? this.gente[q as "camilo"] : null, otro = (x?.a ? aqui(x.a) : null) ?? (o.con && o.con !== q ? aqui(o.con) : null) ?? hablan.find((p) => p !== P && p.ficha.id !== "camilo" && q === "camilo") ?? hablan.find((p) => p !== P) ?? (P === this.yo ? null : this.yo);
      let oye = false; for (const p of Object.values(this.gente)) { p.hablando = false; const si = p === P || p === rem; p.claro = si ? 0.8 : 0.5; p.tope = si ? 0.98 : 1.1; }
      this.habla = P ?? rem; if (P) { if (g !== undefined) P.gesto = g || "normal"; if (x?.pose) P.ponPose(x.pose); if (x?.lleva !== undefined) P.toma(x.lleva); const op = otro && otro !== P ? otro : null; if (op) { P.mira(op.cabeza()); op.mira(P.cabeza()); if (Math.abs(angulo(Math.atan2(op.pos.x - P.pos.x, op.pos.z - P.pos.z) - P.rumbo)) > 1.1 && !/sentado|duerme|teclea/.test(P.pose)) P.rumbo = Math.atan2(op.pos.x - P.pos.x, op.pos.z - P.pos.z); } const cam = x?.cam, solo = P === this.yo && !op; if (cam && typeof cam === "object") { this.corta(cam); if (solo) this.haciaCamara(P, cam.p, true); this.limpia(cam, solo || this.deEspaldas(P, cam) ? null : P); } else if (cam === "igual") this.limpia(this.toma, solo || this.deEspaldas(P, this.toma) ? null : P); else if (cam === "amplia") { this.corta(null); if (solo) this.haciaCamara(P, this.sala.camara(P.pos.x, P.pos.z).p, false); } else if (cam === "dos" && op) this.corta(this.planoDos(P, op)); else if (previo !== q || !this.toma) { if (solo) this.deCara(P); this.corta(this.primerPlano(P, op)); } if (P.muestra && this.toma) this.deFrente(P, this.toma.p); }
      else if (rem) { if (g !== undefined) rem.gesto = g || "normal"; if (x?.pose) rem.ponPose(x.pose); const cam = x?.cam; if (cam && typeof cam === "object") { this.corta(cam); this.limpia(cam); } else if (cam === "igual") this.limpia(this.toma); else if (cam === "amplia") this.corta(null); else if ((previo !== "oye" || !this.toma)) { this.deCara(this.yo); this.corta(this.primerPlano(this.yo, null)); oye = true; } }
      else if (x?.cam && typeof x.cam === "object") { this.corta(x.cam); this.limpia(x.cam); } else if (x?.cam === "igual") this.limpia(this.toma); else if (x?.cam === "amplia") this.corta(null);
      this.citofono(rem ? q : null); const quien = x?.quien ?? q; await this.ui.linea(quien, t, { alHablar: (si) => { const p = P ?? rem; if (p) p.hablando = si; } }); previo = P ? q : oye ? "oye" : "";
    }
    this.citofono(null); this.habla = null; for (const p of Object.values(this.gente)) { p.hablando = false; p.claro = 0.44; p.tope = 1.25; p.mira(null); } if (!o.deja) { this.corta(null); if (antes === "libre") { this.modo = "libre"; this.ui.verHud(true); } } else this.modo = antes === "libre" ? "escena" : antes;
  }
  citofono(q: string | null) {
    porCitofono(!!q); if (!q) { this.pip?.el.remove(); this.pip = null; return; } const r = this.remoto[q]; if (!r) return; if (this.pip?.el.dataset.q === q) { this.pip.t = this.deCerca(this.pip.q, this.pip.c); return; } this.pip?.el.remove(); const c = this.trae(r.sala), P = this.gente[q as "camilo"]; if (!c.gente.includes(P)) c.entra(P); const el = h("div", "cito ven"); el.dataset.q = q; const alto = innerHeight, w = Math.round(Math.min(360, innerWidth * 0.26)), hh = Math.round(w * 0.78), caja = (alto <= 760 ? 172 : 212) * (AJUSTES.letra > 1 ? 1.12 : 1); el.style.cssText = `left:${Math.round((innerWidth - Math.min(1000, innerWidth - 60)) / 2)}px;top:${Math.round(alto - caja - hh - 30)}px;width:${w}px;height:${hh}px`; el.append(h("div", "rotulo", "Citófono")); this.ui.capa.append(el); son("cito"); this.pip = { c, q: P, el, t: this.deCerca(P, c) };
  }
  /** Encierra una escena: sin letreros y sin que el jugador se mueva. */
  async escena(f: () => Promise<unknown>) { const a = this.modo; this.modo = "escena"; this.ui.verHud(false); this.para(); try { await f(); } finally { this.corta(null); for (const p of Object.values(this.gente)) p.mira(null); this.modo = a === "fuera" ? "libre" : a; if (this.modo === "libre") this.ui.verHud(true); this.puntosYa(); } }
  libre() { this.corta(null); this.modo = "libre"; this.ui.verHud(true); this.puntosYa(); }
  /** Se hace una sola vez en toda la partida. */
  async una(f: string, fn: () => Promise<unknown>) { if (this.ya(f)) return; await fn(); this.marca(f); }
  para() { this.tec.clear(); this.yo.para(); this.yo.vel = 0; this.yendo++; }
  /** Lleva a alguien a un punto del cuarto sin atravesar nada. */
  ve(p: Persona, x: number, z: number, r?: number, paso = 1.5) { const R = this.sala.ruta(p.pos.x, p.pos.z, x, z, 0.2); return p.anda(R.length ? R : [new THREE.Vector3(x, 0, z)], paso * Math.max(1, PRISA.k * 0.7)).then(() => { if (r !== undefined) p.rumbo = r; }); }
  // ---- jugador
  private entradas(l: HTMLCanvasElement) {
    const K: Record<string, string> = { ArrowUp: "N", ArrowDown: "S", ArrowLeft: "O", ArrowRight: "E", w: "N", s: "S", a: "O", d: "E" };
    teclas((e) => { if (this.modo !== "libre" || e.metaKey || e.ctrlKey || e.altKey) return false; const k = K[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) { if (!e.repeat) { this.tec.add(k); this.yendo++; if (this.yo.ruta.length) this.yo.para(); } return true; } if (e.key === "Shift") { this.tec.add("corre"); return false; } const enB = (document.activeElement as HTMLElement | null)?.classList.contains("pt"); if ((e.key === "e" || e.key === "E" || ((e.key === "Enter" || e.key === " ") && !enB && document.activeElement?.tagName !== "BUTTON")) && !e.repeat) { if (this.cerca) void this.usa(this.cerca); return true; } if (e.key === "Escape" || e.key === "m" || e.key === "M") { this.ui.alMenu(); return true; } if (e.key === "l" || e.key === "L") { this.ui.alMenu("libreta"); return true; } return false; });
    window.addEventListener("keyup", (e) => { const k = K[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (k) this.tec.delete(k); if (e.key === "Shift") this.tec.delete("corre"); }); window.addEventListener("blur", () => this.tec.clear());
    l.addEventListener("pointerdown", (e) => { if (this.modo !== "libre" || e.button) return; const q = this.c.aRayo(e.clientX, e.clientY), r = new THREE.Raycaster(); r.setFromCamera(q, this.cam); const p = new THREE.Vector3(); if (!r.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), p)) return; const y = this.yo.pos, R = this.sala.ruta(y.x, y.z, p.x, p.z); if (R.length) { this.yendo++; void this.yo.anda(R, e.detail > 1 || AJUSTES.correr ? 3.1 : 2.1); } });
  }
  async usa(p: Punto) {
    if (this.modo !== "libre") return; const y = this.yo, [x, z] = p.pisa ?? [p.p[0], p.p[2]], d = Math.hypot(x - y.pos.x, z - y.pos.z); this.tec.clear(); const n = ++this.yendo;
    if (d > 0.3 && p.r !== 0) { const R = this.sala.ruta(y.pos.x, y.pos.z, x, z, 0.22); if (R.length) await y.anda(R, d > 3.4 ? 3 : 2.1); if (n !== this.yendo) return; } y.vel = 0; const m = p.mira ?? p.p; y.rumbo = Math.atan2(m[0] - y.pos.x, m[2] - y.pos.z); son("usa");
    await this.escena(async () => { await p.haz(); });
  }
  private mueveYo(dt: number) {
    const y = this.yo; if (this.modo !== "libre") return; const k = [...this.tec].filter((q) => q !== "corre").sort().join(""); if (!k) { if (!y.ruta.length) { y.vel = Math.max(0, y.vel - dt * 14); if (y.vel < 0.1) y.vel = 0; } this.baseDe = ""; return; }
    if (this.baseDe !== k) { this.baseDe = k; const d = new THREE.Vector3(); this.cam.getWorldDirection(d); this.base = Math.atan2(d.x, d.z); }
    const fx = (k.includes("E") ? 1 : 0) - (k.includes("O") ? 1 : 0), fz = (k.includes("N") ? 1 : 0) - (k.includes("S") ? 1 : 0); if (!fx && !fz) { y.vel = 0; return; } const a = this.base + Math.atan2(-fx, fz), v = this.tec.has("corre") !== AJUSTES.correr ? 3.2 : 1.9; y.vel += (v - y.vel) * Math.min(1, dt * 9); y.rumbo = a; const q = y.vel * dt, dx = Math.sin(a) * q, dz = Math.cos(a) * q, s = this.sala, ok = (x: number, z: number) => s.libre(x, z, 0.22) && !s.gente.some((p) => p !== y && p.raiz.visible && Math.hypot(p.pos.x - x, p.pos.z - z) < 0.42 && Math.hypot(p.pos.x - x, p.pos.z - z) < Math.hypot(p.pos.x - y.pos.x, p.pos.z - y.pos.z));
    if (ok(y.pos.x + dx, y.pos.z + dz)) { y.pos.x += dx; y.pos.z += dz; } else if (ok(y.pos.x + dx, y.pos.z)) y.pos.x += dx; else if (ok(y.pos.x, y.pos.z + dz)) y.pos.z += dz; else y.vel = Math.min(y.vel, 0.2);
  }
  /** Vuelve a preguntar qué se puede tocar en este cuarto. */
  puntosYa() { if (!this.sala || !this.lugares[this.sala.d.id]) return; const L = this.lugar.puntos(this), ids = new Set(L.map((p) => p.id)); for (const [id, o] of this.bot) if (!ids.has(id)) { o.b.remove(); this.bot.delete(id); } for (const p of L) { const v = this.bot.get(p.id); if (v) { v.p = p; continue; } const b = h("button", "pt"); b.type = "button"; b.append(h("span"), h("i")); b.addEventListener("click", () => { const q = this.bot.get(p.id); if (q) void this.usa(q.p); }); this.ui.pts.append(b); this.bot.set(p.id, { b, p }); } }
  private ponPuntos() {
    if (this.modo !== "libre") { this.cerca = null; return; } const y = this.yo.pos; let m: Punto | null = null, md = 1.45; const L = [...this.bot.values()].map(({ b, p }) => { const si = p.si?.() ?? true, [x, z] = p.pisa ?? [p.p[0], p.p[2]], d = Math.hypot(x - y.x, z - y.z), meta = p.meta?.() ?? false; if (si && d < (p.r ?? md) && d < md) { md = d; m = p; } return { b, p, si, d, meta }; }); this.cerca = m;
    for (const { b, p, si, d, meta } of L) { const q = si && (d < 3.6 || meta) ? this.c.aPagina(V(p.p), this.cam) : null, ve = !!q && q.ve; b.classList.toggle("oculto", !ve); if (!ve) continue; b.classList.toggle("meta", meta); const c = p === m; b.classList.toggle("cerca", c); const s = b.firstElementChild as HTMLElement, tx = (c ? "<em>E</em>" : "") + p.n; if (s.innerHTML !== tx) s.innerHTML = tx; const mw = 30 + (c ? s.offsetWidth / 2 : 0); b.style.transform = `translate(${Math.round(entre(q!.x, mw, innerWidth - mw))}px,${Math.round(Math.max(96, q!.y))}px) translate(-50%,-100%)`; }
  }
  /** La cámara del citófono: la cara de frente, un poco desde arriba. */
  /** Giro, altura y distancia de la camarita del citófono: la primera desde donde se ve la cara entera. */
  private deCerca(p: Persona, s: Cuarto): [number, number, number] {
    const c = p.cabeza(), L = this.solidos(s, p); let m: [number, number, number] = [0.16, 0.1, 1.16], nota = 9;
    for (const d of [1.16, 0.96, 0.78]) for (const y of [0.1, 0.22, 0]) for (const g of [0.16, -0.16, 0.36, -0.36]) { const r = p.raiz.rotation.y + g, k = this.tapado([c.x + Math.sin(r) * d, c.y + y, c.z + Math.cos(r) * d], p, L); if (!k) return [g, y, d]; if (k < nota) { nota = k; m = [g, y, d]; } } return m;
  }
  /** Alguien parado entre la cámara y lo que se quiere mostrar. */
  private tapa(p: Persona, T: Toma) { const ax = T.a[0] - T.p[0], az = T.a[2] - T.p[2], L = Math.hypot(ax, az) || 0.001, bx = p.pos.x - T.p[0], bz = p.pos.z - T.p[2], s = (bx * ax + bz * az) / (L * L), d = Math.hypot(bx - ax * s, bz - az * s); return Math.hypot(p.pos.x - T.a[0], p.pos.z - T.a[2]) > 0.45 && (Math.hypot(bx, bz) < 0.52 || (s > 0 && s < 0.62 && d < 0.34)); }
  // ---- el cuadro
  private bucle = () => {
    requestAnimationFrame(this.bucle); const ya = performance.now(), cr = Math.min(0.05, (ya - this.ant) / 1000), dt = cr * Math.min(4, PRISA.k), t = (G.uT.value += cr); this.ant = ya; this.cuadros++;
    if (this.cola.length) { const fin = ya + (this.c.negro >= 1 || this.otra ? 22 : 0); do { if (this.cola[0][1].next().done) this.cola.shift(); } while (this.cola.length && performance.now() < fin); }
    for (const x of [...this.tiempos]) { x.t -= cr * PRISA.k; if (x.t <= 0) { this.tiempos.splice(this.tiempos.indexOf(x), 1); x.ok(); } } for (const x of [...this.pasos]) { x.t += cr * PRISA.k; const k = Math.min(1, x.t / x.d); x.f(k); if (k >= 1) { this.pasos.splice(this.pasos.indexOf(x), 1); x.ok(); } }
    if (!this.sala) { if (this.otra) this.c.pinta([this.otra]); return; } this.mueveYo(dt); for (const f of this.cada) f(dt, t);
    if (this.modo === "libre" && this.minutos < this.limiteMin) { const a = Math.floor(this.minutos); this.minutos = Math.min(this.limiteMin, this.minutos + dt / 11); if (Math.floor(this.minutos) !== a) this.relojes(); }
    const S = new Set<Cuarto>([this.sala]); if (this.pip) S.add(this.pip.c); for (const s of S) { s.toca(dt, t); this.lugares[s.d.id]?.toca?.(this, s, dt, t); for (const p of s.gente) { p.paso2(dt, t); s.alumbra(p, dt); } }
    if (this.modo === "libre") for (const x of [...this.esperas]) if (x.f()) { this.esperas.splice(this.esperas.indexOf(x), 1); x.ok(); }
    const k = this.sala.camara(this.yo.pos.x, this.yo.pos.z), T = this.toma ?? { p: k.p, a: k.a, f: k.f }; this.ult = T; this.pon(this.cam, T); { const t = this.zona && this.tomaT; for (const p of this.sala.gente) p.raiz.visible = t ? !this.estorba(p, t) : !(this.idos.has(p) || (this.toma && this.tapa(p, T))); }
    const vis: Vista[] = [], vista = (c: Cuarto, cam: THREE.PerspectiveCamera, z: Zona | null = null): Vista => ({ esc: c.esc, cam, zona: z, espejo: c.d.reflejo ? c.raiz : null, antes: () => { c.activa(t); this.linterna(c === this.sala); } });
    if (this.otra) vis.push(this.otra); else if (this.zona && this.tomaT) { this.pon(this.camT, this.tomaT); vis.push(vista(this.sala, this.camT, this.zona())); } else { vis.push(vista(this.sala, this.cam)); if (this.pip) { const b = this.pip.el.getBoundingClientRect(); { const { q, t } = this.pip, c = q.cabeza(), r = q.raiz.rotation.y + t[0]; this.pon(this.camP, { p: [c.x + Math.sin(r) * t[2], c.y + t[1], c.z + Math.cos(r) * t[2]], a: [c.x, c.y - 0.035, c.z], f: 38 }); } vis.push(vista(this.pip.c, this.camP, { x: b.left + 5, y: b.top + 5, w: b.width - 10, h: b.height - 10 })); } }
    const la = this.lamina?.(); if (la) vis.push(la); this.c.pinta(vis); this.ponPuntos(); this.reloj += cr; if (this.reloj > 0.12) { this.reloj = 0; this.ui.pinta(this.horaTxt, this.lugar?.piso ?? "", this.metaDe?.() ?? this.meta); }
  };
  /** La linterna sale del pecho de Camilo y alumbra hacia donde camina. */
  luzMano = 0; private lin = new THREE.Vector3(); private ld = new THREE.Vector3(0, 0, 1);
  private linterna(si: boolean) { const y = this.yo, q = si && this.luzMano > 0.25; if (q && !y.trae) y.toma("linterna"); else if (!q && y.trae === "linterna") y.toma(null); if (!si || this.luzMano <= 0) { G.uLintC.value.set(0, 0, 0); return; } const r = y.raiz.rotation.y; this.lin.set(y.pos.x + Math.sin(r) * 0.3, y.pos.y + 1.05, y.pos.z + Math.cos(r) * 0.3); G.uLintP.value.copy(this.lin); this.ld.lerp(new THREE.Vector3(Math.sin(r), -0.2, Math.cos(r)).normalize(), 0.3).normalize(); G.uLintD.value.copy(this.ld); G.uLintC.value.set(1.5, 1.36, 1.05).multiplyScalar(this.luzMano * (this.toma ? 0.7 : 1)); }
}
