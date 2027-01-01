// Una persona de la oficina: aparece por encima del tabique, habla, gesticula y se va. El dibujo cambia a doces
// (como en la tele) y solo se mueve cuando hay motivo: respira, parpadea, mira a otro lado de vez en cuando.
import * as THREE from "three";
import { calcomania, type Lienzo } from "../mundo/dibujo";
import { TABIQUE } from "../mundo/cubiculo";
import { pinta, POSTURA, type Animo, type Boca, type Gesto, type Postura, type Quien } from "./reparto";

const PX = Math.min(2, devicePixelRatio) > 1.3 ? 1280 : 1000, PASO = 1 / 14, BORDE = TABIQUE.y + 0.034;
/** Tamaño en el decorado y cuánto pelo asoma al pasar por detrás. */
const TALLA: Record<Quien, [number, number]> = { wes: [0.84, 0.47], kraus: [0.88, 0.55], dot: [0.85, 0.5], grant: [0.89, 0.6] };
const BOCAS: Record<string, Boca> = { a: 2, á: 2, e: 3, é: 3, i: 3, í: 3, o: 4, ó: 4, u: 4, ú: 4 };
const rebote = (t: number) => { const c = 1.55, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const suave = (t: number) => t * t * (3 - 2 * t);

export class Persona {
  readonly q: Postura = { ...POSTURA };
  readonly grupo = new THREE.Group();
  private capas: { c: CanvasRenderingContext2D; t: THREE.CanvasTexture; m: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> }[];
  /** 0: escondida; 1: asomada. */
  private alto = 0;
  private manos = 0;
  private mov: { f: (k: number) => void; t: number; d: number; fin: () => void }[] = [];
  private reloj = 0;
  private frase: { bocas: Boca[]; t: number; d: number } | null = null;
  private parpadea = 2;
  private mirada = { t: 1, x: 0, y: 0, giro: 0 };
  private gestoObj: Gesto = "";
  private s: number;
  /** Hacia dónde mira cuando no habla: a otra persona (-1 izquierda, 1 derecha) o a Lena (0). */
  atiende = 0;
  sucio = true;
  constructor(readonly quien: Quien, lienzo: Pick<Lienzo, "planos"> | { planos: THREE.Object3D }, px = PX) {
    this.s = TALLA[quien][0];
    this.capas = ([-0.7, -0.592] as const).map((z, i) => {
      const cv = document.createElement("canvas"); cv.width = cv.height = px; const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = true; t.anisotropy = 4;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(this.s, this.s), calcomania(t, { z: i ? 0.03 : 0.012 })); m.position.z = z; m.renderOrder = i; this.grupo.add(m); return { c: cv.getContext("2d")!, t, m };
    });
    this.grupo.visible = false; lienzo.planos.add(this.grupo); this.coloca();
  }
  get x() { return this.grupo.position.x; }
  set x(v: number) { this.grupo.position.x = v; }
  get visible() { return this.alto > 0.02; }
  /** Centro de la cara, para que la cámara mire ahí. */
  cara(): THREE.Vector3 { return new THREE.Vector3(this.x, BORDE + this.s * (this.quien === "dot" ? 0.24 : 0.36), -0.7); }
  tinte(c: THREE.Color) { for (const k of this.capas) (k.m.material.uniforms.tinte.value as THREE.Color).copy(c); }

  private coloca() {
    const s = this.s, base = BORDE + s * 0.32; // el filo está en y = 820 de 1000
    this.capas[0].m.position.y = base - (1 - this.alto) * s * 0.84; this.capas[1].m.position.y = base + (1 - this.manos) * -0.02; this.capas[1].m.visible = this.manos > 0.05; this.capas[1].m.scale.y = 0.4 + 0.6 * this.manos;
    this.grupo.visible = this.alto > 0.001 || this.manos > 0.01;
  }
  private anima(d: number, f: (k: number) => void): Promise<void> { return new Promise((fin) => { this.mov.push({ f, t: 0, d, fin }); }); }
  /** Primero las manos, después la cabeza, con su rebote. */
  async asoma(x = this.x, rapido = false): Promise<void> {
    if (this.alto > 0.9 && Math.abs(x - this.x) < 0.02) return; if (this.visible) await this.baja();
    this.x = x; this.sucio = true; this.q.gesto = this.gestoObj = ""; const k = rapido ? 0.6 : 1, a = this.alto;
    void this.anima(0.14 * k, (t) => { this.manos = suave(t); }); await this.anima(0.12 * k, () => {});
    await this.anima(0.46 * k, (t) => { this.alto = a + (1 - a) * rebote(t); this.q.sube = Math.sin(t * Math.PI) * 0.5; this.sucio = true; }); this.q.sube = 0; this.alto = 1;
  }
  async baja(rapido = false): Promise<void> {
    if (!this.visible) return; this.calla(); this.gesto(""); const a = this.alto;
    await this.anima(rapido ? 0.16 : 0.26, (t) => { this.alto = a * (1 - t * t); }); this.alto = 0; await this.anima(0.12, (t) => { this.manos = 1 - t; }); this.manos = 0;
  }
  /** Asomada de una vez, sin animación. */
  ya(x: number) { this.x = x; this.alto = this.manos = 1; this.sucio = true; this.coloca(); }
  fuera() { this.mov.forEach((m) => m.fin()); this.mov = []; this.alto = this.manos = 0; this.coloca(); }
  /** Pasa por detrás del tabique: solo se le ve el pelo, subiendo y bajando al andar. */
  async pasa(de: number, a: number, vel = 0.75): Promise<void> {
    if (this.visible) return; this.x = de; this.q.giro = a > de ? 0.9 : -0.9; this.q.mx = a > de ? 0.8 : -0.8; this.sucio = true; const d = Math.abs(a - de) / vel, h = 1 - TALLA[this.quien][1];
    await this.anima(d, (t) => { this.x = de + (a - de) * t; this.alto = h + Math.abs(Math.sin(t * d * 4.6)) * 0.03; }); this.alto = 0; this.q.giro = this.q.mx = 0;
  }
  animo(a: Animo) { if (this.q.animo !== a) { this.q.animo = a; this.sucio = true; } }
  gesto(g: Gesto) {
    if (g === this.gestoObj) return; this.gestoObj = g; const viejo = this.q.gesto;
    void (async () => { if (viejo) await this.anima(0.14, (t) => { this.q.g = 1 - suave(t); this.sucio = true; }); if (this.gestoObj !== g) return; this.q.gesto = g; if (g) await this.anima(0.3, (t) => { this.q.g = rebote(t); this.sucio = true; }); this.sucio = true; })();
  }
  /** Mueve la boca al ritmo del texto. Devuelve cuántos segundos dura. */
  habla(texto: string, porSeg = 34): number {
    const b: Boca[] = []; for (const ch of texto.toLowerCase()) { const v = BOCAS[ch]; b.push(v ?? (/[mbp]/.test(ch) ? 0 : /[a-zñü]/.test(ch) ? 1 : 0)); }
    const d = texto.length / porSeg; this.frase = { bocas: b, t: 0, d }; return d;
  }
  calla() { if (this.frase) { this.frase = null; this.q.boca = 0; this.sucio = true; } }
  get hablando() { return !!this.frase; }

  toca(dt: number, t: number) {
    if (this.mov.length) { for (const m of this.mov.slice()) { m.t = Math.min(1, m.t + dt / m.d); m.f(m.t); if (m.t >= 1) { this.mov.splice(this.mov.indexOf(m), 1); m.fin(); } } this.coloca(); }
    if (!this.grupo.visible) return;
    this.reloj += dt; if (this.reloj < PASO) return; const e = this.reloj; this.reloj = 0; const q = this.q; q.t = t;
    // boca: una postura cada dos dibujos como mucho
    if (this.frase) { const f = this.frase; f.t += e; if (f.t >= f.d) this.calla(); else { const i = Math.floor((f.t / f.d) * f.bocas.length); let b = f.bocas[i]; for (let k = i; k > i - 3 && b === 1 && k >= 0; k--) if (f.bocas[k] > 1) b = f.bocas[k]; if (b !== q.boca) { q.boca = b; this.sucio = true; } q.ceja += ((b > 1 && Math.sin(f.t * 5.1) > 0.4 ? 0.7 : 0) - q.ceja) * 0.4; } }
    else if (Math.abs(q.ceja) > 0.02) { q.ceja *= 0.6; this.sucio = true; }
    // parpadeo de tres dibujos
    this.parpadea -= e; const p = this.parpadea < 0 ? (this.parpadea > -0.07 ? 0.45 : this.parpadea > -0.15 ? 0 : 0.55) : 1; if (this.parpadea < -0.22) this.parpadea = 2.6 + Math.random() * 4; if (p !== q.parpado) { q.parpado = p; this.sucio = true; }
    // mirada: a Lena si habla; si no, a quien habla, y de vez en cuando a otro sitio
    const m = this.mirada; m.t -= e; if (m.t < 0) { m.t = 2.4 + Math.random() * 4; const c = this.frase ? 0 : Math.random(); m.x = c > 0.72 ? (Math.random() - 0.5) * 1.3 : 0; m.y = c > 0.72 ? (Math.random() - 0.5) * 0.7 : 0.05; m.giro = this.frase ? (Math.random() - 0.5) * 0.5 : (Math.random() - 0.5) * 0.3; }
    if (this.alto > 0.95) { const ox = this.atiende ? this.atiende * 0.85 : m.x, og = this.atiende ? this.atiende * 0.7 : m.giro; for (const [k, v, r] of [["mx", ox, 0.5], ["my", m.y, 0.5], ["giro", og, 0.24], ["ladea", this.frase ? m.giro * 0.7 : 0, 0.2]] as const) { const d = v - q[k]; if (Math.abs(d) > 0.02) { q[k] += d * r; this.sucio = true; } } }
    const r = Math.round((Math.sin(t * 1.35 + this.s * 9) * 0.5 + 0.5) * 4) / 4; if (r !== q.respira) { q.respira = r; this.sucio = true; }
    if (q.animo === "alegre" && this.quien === "grant" && Math.sin(t * 2.2) > 0.6) this.sucio = true;
    if (!this.sucio) return; this.sucio = false;
    this.capas.forEach((k, i) => { if (i && this.manos < 0.05) return; pinta(k.c, this.quien, q, i ? "delante" : "atras"); k.t.needsUpdate = true; });
  }
}
