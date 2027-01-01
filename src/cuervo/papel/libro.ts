// El libro sobre la mesa: tapas de tela, bloques de hojas, la hoja que pasa (con su decorado cerrándose por un lado y
// el siguiente levantándose por el otro), la cámara y la mano del lector.
import * as THREE from "three";
import { aire } from "./aire";
import { Carton } from "./carton";
import { PAG, suave, type Pliego, type Toque } from "./pliego";
import { azar, caja, patron } from "./tinta";
import { hoja, textura } from "./tijera";

export interface Toma { de: [number, number, number]; a: [number, number, number]; fov?: number; /** Desplaza la imagen: fracción del ancho que ocupa el panel a la derecha. */ panel?: number }
interface LuzDe { p: [number, number, number]; color?: number; fuerza?: number; radio?: number }
export const TOMAS = {
  general: { de: [0, 8.15, 15.45], a: [0, 1.06, -0.3], fov: 30 }, cerrado: { de: [2.6, 9.6, 9.2], a: [2.6, -0.1, 0.1], fov: 30 }, charla: { de: [0, 4.9, 11.4], a: [0, 0.98, -0.2], fov: 28 },
} satisfies Record<string, Toma>;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), ALTO = 0.4, TAPA = 0.09;
export const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Libro {
  readonly r: THREE.WebGLRenderer; readonly s = new THREE.Scene(); readonly cam = new THREE.PerspectiveCamera(30, 1.6, 1, 60); readonly c = new Carton();
  actual: Pliego | null = null; private otro: Pliego | null = null; private tomos: Record<"izq" | "der", THREE.Group>; private canto: THREE.Mesh; private lomo: THREE.Mesh;
  private de = V(...TOMAS.cerrado.de); private a = V(...TOMAS.cerrado.a); private panel = 0; private viaje: { t: number; d: number; de0: THREE.Vector3; a0: THREE.Vector3; f0: number; p0: number; k: Required<Toma>; fin: () => void } | null = null;
  private raton = { x: 0, y: 0, sx: 0, sy: 0 }; private tareas = new Set<(dt: number) => boolean>(); cabeza = 1; t = 0; escala = 1; private lento = 0; private rayo = new THREE.Raycaster(); private sobre: Toque | null = null; manos = true; alPasar: ((phi: number) => void) | null = null;
  phi = 0; abierto = 0;
  constructor(readonly lienzo: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: !(import.meta.env.DEV && location.search.includes("sinaa")), powerPreference: "high-performance" }); this.r.setClearColor(0x080d1a); this.r.outputColorSpace = THREE.SRGBColorSpace; this.r.info.autoReset = false; this.r.autoClear = false; this.r.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id);
    this.mesa(); this.tomos = { izq: this.tomo(-1), der: this.tomo(1) }; this.canto = this.borde(); this.lomo = new THREE.Mesh(new THREE.BoxGeometry(2 * (ALTO + TAPA), TAPA, PAG.d + 0.36), this.c.material(this.tela("#162750"), { papel: 0x162750, grano: 0 })); this.lomo.layers.enable(1); this.s.add(this.lomo); this.tapas(0); this.canto.visible = false;
    addEventListener("resize", () => this.mide()); this.mide();
    window.addEventListener("pointermove", (e: PointerEvent) => { this.raton.x = (e.clientX / innerWidth) * 2 - 1; this.raton.y = (e.clientY / innerHeight) * 2 - 1; }); document.addEventListener("pointerleave", () => { this.raton.x = this.raton.y = 0; });
    lienzo.addEventListener("pointermove", (e) => this.pasea(e)); lienzo.addEventListener("pointerdown", (e) => { this.pasea(e); this.sobre?.coge?.(e); }); lienzo.addEventListener("click", (e) => { this.pasea(e); this.sobre?.clic(this.punto); });
  }
  private punto = V(); /** Lo que se puede tocar y no está en la página: la máquina y las cosas de la mesa. */ prisa = 1; readonly extras: { g: THREE.Object3D; toques: { o: THREE.Object3D; f: Toque }[] }[] = []; ritmo = 1; private pasando = false;
  mide(): void { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio, 2) * this.escala); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.c.sucio = 2; const t = this.r.getDrawingBufferSize(new THREE.Vector2()); this.c.mide(t.x, t.y); }
  private mesa(): void {
    const k = 1, n = 1800, b = hoja(n * k, n * k), c = b.getContext("2d")!, r = azar(9); c.fillStyle = "#243056"; c.fillRect(0, 0, n, n);
    for (let y = 0, i = 0; y < n; i++) { const h = 150 + r() * 60; caja(c, 0, y, n, h, ["#25315a", "#2a3762", "#212c52", "#2e3b68"][i % 4]!); c.save(); c.beginPath(); c.rect(0, y, n, h); c.clip(); c.fillStyle = patron(c, "seco", "#0c1124", 0, 2.4); c.globalAlpha = 0.9; c.fillRect(0, y, n, h); c.fillStyle = patron(c, "seco", "#3a4674", 0, 1.7); c.globalAlpha = 0.28; c.fillRect(0, y, n, h); c.restore(); caja(c, 0, y + h - 2.5, n, 2.5, "#0a0f20"); const x = r() * n; caja(c, x, y, 2.5, h, "#0a0f20"); y += h; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), this.c.material(textura(b), { grano: 0 })); m.rotation.x = -Math.PI / 2; m.position.set(0, -ALTO - TAPA - 0.005, 0); this.s.add(m);
  }
  private tela(k: string): THREE.CanvasTexture { const b = hoja(4, 4), c = b.getContext("2d")!; c.fillStyle = k; c.fillRect(0, 0, 4, 4); return textura(b); }
  private tomo(l: 1 | -1): THREE.Group {
    const g = new THREE.Group(), b = hoja(1040, 80), c = b.getContext("2d")!, r = azar(77); c.fillStyle = "#dfe8f0"; c.fillRect(0, 0, 1040, 80); for (let y = 1; y < 80; y += 3.4) { c.strokeStyle = r() > 0.25 ? "#9fb0c4" : "#6f829c"; c.lineWidth = 0.7 + r() * 0.8; c.globalAlpha = 0.5 + r() * 0.5; c.beginPath(); c.moveTo(0, y + r()); for (let x = 0; x <= 1040; x += 130) c.lineTo(x, y + r() * 1.2); c.stroke(); }
    const pag = new THREE.Mesh(new THREE.BoxGeometry(PAG.w, ALTO - 0.012, PAG.d), this.c.material(textura(b), { grano: 0, papel: 0xdfe8f0 })); pag.position.set((l * PAG.w) / 2, -ALTO / 2 - 0.006, 0);
    const tap = new THREE.Mesh(new THREE.BoxGeometry(PAG.w + 0.2, TAPA, PAG.d + 0.36), this.c.material(this.tela("#1f3566"), { papel: 0x1f3566, grano: 0 })); tap.position.set(l * (PAG.w / 2 + 0.1), -ALTO - TAPA / 2, 0);
    for (const m of [pag, tap]) m.layers.enable(1); g.add(pag, tap); this.s.add(g); return g;
  }
  /** Canto blanco de la hoja que se está pasando. */
  private borde(): THREE.Mesh { const g = new THREE.BoxGeometry(PAG.w, 0.01, PAG.d); g.translate(PAG.w / 2, 0, 0); const m = new THREE.Mesh(g, this.c.material(undefined, { grano: 0 })); m.layers.enable(1); this.s.add(m); return m; }
  /** La cubierta exterior, que dibuja la portada. */
  cubierta(b: HTMLCanvasElement): void { const g = new THREE.PlaneGeometry(PAG.w + 0.2, PAG.d + 0.36), m = new THREE.Mesh(g, this.c.material(textura(b), { grano: 0.3 })); g.rotateZ(Math.PI); m.rotation.x = Math.PI / 2; m.position.set(-PAG.w / 2 - 0.1, -ALTO - TAPA - 0.004, 0); this.tomos.izq.add(m); }
  /** f: 0 libro cerrado, 1 abierto. El tomo izquierdo gira con la tapa. */
  private tapas(f: number): void { this.abierto = f; this.tomos.izq.rotation.z = -(1 - f) * Math.PI; const a = ((1 - f) * Math.PI) / 2, L = ALTO + TAPA; this.lomo.position.set(-Math.cos(a) * L * 0.02 - 0.05 * Math.sin(a), -L + Math.sin(a) * L + TAPA * 0.4, 0); this.lomo.rotation.z = a; this.c.sucio = 2; }
  tarea(f: (dt: number) => boolean): void { this.tareas.add(f); }
  /** Interpolación suelta, con promesa. */
  tween(d: number, f: (k: number) => void, e: (t: number) => number = io): Promise<void> { return new Promise((ok) => { let t = 0; f(0); this.tarea((dt) => { t += dt; const k = d <= 0 ? 1 : Math.min(1, t / d); f(e(k)); if (k >= 1) { ok(); return false; } return true; }); }); }
  /** Pone la hoja en un ángulo: 0 a la derecha, π ya pasada. */
  hojaEn(phi: number): void {
    this.phi = phi; const v = this.actual, n = this.otro; if (!n) return; const cerr = 0.1;
    if (v) { v.g.matrix.makeRotationZ(phi / 2); v.g.matrixWorldNeedsUpdate = true; v.g.visible = Math.PI - phi > cerr; if (v.g.visible) v.abre(Math.PI - phi); } else this.tapas(phi / Math.PI);
    n.g.matrix.makeRotationZ(phi / 2 - Math.PI / 2); n.g.matrixWorldNeedsUpdate = true; n.g.visible = phi > cerr; if (n.g.visible) n.abre(phi); this.canto.visible = !!v && phi > 0.01 && phi < Math.PI - 0.01; this.canto.rotation.z = phi; this.alPasar?.(phi);
  }
  prepara(n: Pliego): void { this.otro = n; n.g.visible = false; this.s.add(n.g); }
  /** Pasa la hoja sola. La caída final la pone el aire: llega despacio y se asienta. `ritmo` la acorta. */
  async pasa(n: Pliego, d = 2.3): Promise<void> {
    if (this.otro !== n) this.prepara(n); const p0 = this.phi; this.pasando = true; const cur = (t: number) => { const a = t * t * (3 - 2 * t); return a * 0.35 + io(t) * 0.65; };
    await new Promise<void>((ok) => { let t = 0; this.tarea((dt) => { t += (dt * this.ritmo) / d; const k = Math.min(1, t); this.hojaEn(p0 + (Math.PI - p0) * (p0 > 0.3 ? 1 - (1 - k) ** 2.2 : cur(k))); if (k >= 1) { ok(); return false; } return true; }); }); this.pasando = false; this.ritmo = 1; this.asienta();
  }
  /** Con la mano: la hoja sigue al puntero. Devuelve true si se soltó pasada la mitad. */
  agarra(e: PointerEvent): Promise<boolean> {
    return new Promise((ok) => { let meta = 0, fin = false; const x0 = e.clientX, ancho = innerWidth * 0.62, mueve = (q: PointerEvent) => { meta = Math.max(0.02, Math.min(1, (x0 - q.clientX) / ancho)) * Math.PI; }, suelta = () => { fin = true; removeEventListener("pointermove", mueve); removeEventListener("pointerup", suelta); removeEventListener("pointercancel", suelta); };
      addEventListener("pointermove", mueve); addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta); let v = 0;
      this.tarea((dt) => { if (fin) { if (this.phi > 0.95) { ok(true); return false; } v = Math.max(0, this.phi - dt * 3.4); this.hojaEn(v); if (v <= 0.001) { this.hojaEn(0); this.otro!.g.visible = false; ok(false); return false; } return true; } v = this.phi + (meta - this.phi) * (1 - Math.exp(-dt * 11)); this.hojaEn(v); return true; }); });
  }
  get ocupado(): boolean { return this.pasando; }
  asienta(): void { const v = this.actual, n = this.otro; if (!n) return; this.actual = n; this.otro = null; this.canto.visible = false; n.g.matrix.identity(); n.g.matrixWorldNeedsUpdate = true; n.g.visible = true; n.abre(Math.PI); v?.suelta(); this.phi = 0; if (this.abierto < 1) this.tapas(1); }
  async cierra(d = 2.6): Promise<void> { const v = this.actual; if (!v) return; await this.tween(d, (k) => { const phi = (1 - k) * Math.PI; v.g.matrix.makeRotationZ(phi / 2 - Math.PI / 2); v.g.matrixWorldNeedsUpdate = true; v.g.visible = phi > 0.1; if (v.g.visible) v.abre(phi); this.tapas(1 - k); }); v.suelta(); this.actual = null; }
  va(k: Toma, d = 1.4): Promise<void> { const K: Required<Toma> = { fov: 30, panel: 0, ...k }; this.viaje?.fin(); return new Promise((ok) => { if (d <= 0) { this.de.set(...K.de); this.a.set(...K.a); this.cam.fov = K.fov; this.panel = K.panel; this.viaje = null; ok(); return; } this.viaje = { t: 0, d, de0: this.de.clone(), a0: this.a.clone(), f0: this.cam.fov, p0: this.panel, k: K, fin: ok }; }); }
  private pasea(e: PointerEvent | MouseEvent): void {
    const p = this.actual; let hit: Toque | null = null; if (this.manos && this.phi === 0) {
      this.rayo.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), this.cam); const vis = (o: THREE.Object3D | null): boolean => !o || (o.visible && vis(o.parent));
      const de = [...(p ? [{ g: p.g as THREE.Object3D, toques: p.toques }] : []), ...this.extras].filter((q) => vis(q.g)), g = this.rayo.intersectObjects(de.map((q) => q.g), true).find((x) => vis(x.object)); if (g) { let o: THREE.Object3D | null = g.object; while (o && !hit) { for (const q of de) { const t = q.toques.find((x) => x.o === o); if (t && (t.f.activo?.() ?? true)) { hit = t.f; break; } } o = o.parent; } this.punto.copy(g.point); }
    }
    if (hit !== this.sobre) { this.sobre?.sobre?.(false); hit?.sobre?.(true); this.sobre = hit; this.lienzo.style.cursor = hit ? (hit.coge ? "grab" : "pointer") : ""; this.alSobre?.(hit, e.clientX, e.clientY); } else if (hit) this.alSobre?.(hit, e.clientX, e.clientY);
  }
  alSobre: ((t: Toque | null, x: number, y: number) => void) | null = null;
  /** Proyecta un punto del mundo a píxeles de la ventana. */
  pantalla(p: THREE.Vector3): { x: number; y: number } { const q = p.clone().project(this.cam); return { x: (q.x * 0.5 + 0.5) * innerWidth, y: (-q.y * 0.5 + 0.5) * innerHeight }; }
  /** Un poco de luz cálida sobre quien habla. */ private cara = { p: V(0, 2, 2), k: 0, m: null as THREE.Vector3 | null };
  alumbra(p: THREE.Vector3 | null): void { if (p && this.cara.k < 0.02) this.cara.p.copy(p); this.cara.m = p; }
  /** La lámpara de cada página: se apaga la de antes y se enciende la nueva. */ private lam = { f: 0, hay: null as LuzDe | null, va: null as LuzDe | null };
  foco(l: LuzDe | null): void { this.lam.va = l; }
  /** Sube las texturas a la tarjeta antes de enseñar la página. */
  async calienta(o: THREE.Object3D): Promise<void> { const v = new Set<THREE.Texture>(); o.traverse((x) => { const t = ((x as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms?.uMapa?.value as THREE.Texture | undefined; if (t) v.add(t); }); for (const t of v) { this.r.initTexture(t); await aire(5); } }
  cuadro(dt: number): void { dt *= this.prisa;
    this.t += dt; { const c = this.cara, q = 1 - Math.exp(-dt * 5); c.k += ((c.m ? 1 : 0) - c.k) * q; if (c.m) c.p.lerp(c.m, q); this.c.lampara(1, c.k > 0.01 ? c.p : null, 0xffd3a0, 0.5 * this.c.cara * c.k, 3.2); const l = this.lam, igual = l.hay === l.va; l.f += ((igual ? (l.hay?.fuerza ?? 0.8) : 0) - l.f) * (1 - Math.exp(-dt * (igual ? 2.6 : 7))); if (!igual && l.f < 0.03) l.hay = l.va; this.c.lampara(0, l.hay && l.f > 0.01 ? V(...l.hay.p) : null, l.hay?.color ?? 0xffcf8a, l.f, l.hay?.radio ?? 4); } for (const f of [...this.tareas]) if (!f(dt)) this.tareas.delete(f); for (const p of [this.actual, this.otro]) if (p?.g.visible) for (const f of p.vivos) f(dt, this.t);
    const v = this.viaje; if (v) { v.t += dt; const k = io(Math.min(1, v.t / v.d)); this.de.lerpVectors(v.de0, V(...v.k.de), k); this.a.lerpVectors(v.a0, V(...v.k.a), k); this.cam.fov = v.f0 + (v.k.fov - v.f0) * k; this.panel = v.p0 + (v.k.panel - v.p0) * k; if (v.t >= v.d) { this.viaje = null; v.fin(); } }
    const m = this.raton, s = 1 - Math.exp(-dt * 4); m.sx += (m.x - m.sx) * s; m.sy += (m.y - m.sy) * s;
    const d = this.de.clone().sub(this.a), e = new THREE.Spherical().setFromVector3(d); e.theta += m.sx * 0.062 * this.cabeza; e.phi = Math.max(0.05, Math.min(1.5, e.phi + m.sy * 0.03 * this.cabeza)); this.cam.position.setFromSpherical(e).add(this.a); this.cam.lookAt(this.a);
    const w = innerWidth, h = innerHeight; if (this.panel > 0.001) this.cam.setViewOffset(w, h, (w * this.panel) / 2, 0, w, h); else if (this.cam.view?.enabled) this.cam.clearViewOffset(); this.cam.updateProjectionMatrix();
    this.c.paso(dt); const dist = this.cam.position.distanceTo(this.a), R = Math.max(2.4, Math.min(6.4, dist * 0.46)); this.c.enfoca(R > 6 ? V(0, 1, 0) : V(this.a.x, Math.max(0.8, this.a.y * 0.8), this.a.z - 0.2), R > 6 ? 6.4 : R + 0.6); this.r.info.reset(); this.c.sombras(this.r, this.s); this.c.penumbra(this.r, this.s, this.cam); this.r.setClearColor(0x080d1a); this.r.clear(); this.r.render(this.s, this.cam);
  }
  /** Si el equipo no llega a 50 cuadros, baja la resolución por escalones. */
  cuida(ms: number): void { this.lento = ms > 21 ? this.lento + 1 : Math.max(0, this.lento - 2); if (this.lento > 70 && this.escala > 0.55) { this.escala = Math.max(0.5, this.escala - 0.17); this.lento = 0; this.mide(); } }
  arranca(): void { let a = performance.now(); const f = (t: number) => { const ms = t - a; a = t; if (document.visibilityState === "visible") { this.cuadro(Math.min(0.05, ms / 1000)); if (ms < 250) this.cuida(ms); } requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
export { suave };
