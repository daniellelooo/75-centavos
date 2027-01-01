// Fichas de letra: cartoncitos con una letra impresa que se levantan, se voltean y se cambian. Con ellas la máquina
// enseña casi todo: mensajes, claves, números y resultados.
import * as THREE from "three";
import type { Carton } from "../papel/carton";
import { hoja, textura } from "../papel/tijera";
import { patron, T } from "../papel/tinta";

export type Estilo = "cifra" | "claro" | "clave" | "numero" | "hueco" | "mal" | "tenue";
const ES: Record<Estilo, [fondo: string, tinta: string, raya: string]> = { cifra: [T.nieve, T.tinta, "#b9cbdc"], claro: [T.rojo, "#fff6f0", "#7a1f2b"], clave: [T.mostaza, T.noche, "#a9721d"], numero: [T.hielo, T.tinta, "#6f9fc2"], hueco: ["#31425f", "#31425f", "#22304a"], mal: ["#3a2334", "#f2b9b0", "#22121e"], tenue: ["#dfe8f0", "#8795a8", "#b9cbdc"] };
const LETRAS = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyz,:.-?ÑÁÉÍÓÚ", CX = 72, CY = 90, COL = 28;
const geos = new Map<string, THREE.BufferGeometry>(); let atlas: THREE.CanvasTexture | null = null; const mats = new WeakMap<Carton, THREE.ShaderMaterial>();
const ESTILOS = Object.keys(ES) as Estilo[], FILAS = Math.ceil(LETRAS.length / COL);
function lamina(): THREE.CanvasTexture {
  if (atlas) return atlas; const b = hoja(COL * CX, FILAS * ESTILOS.length * CY), c = b.getContext("2d")!; c.textAlign = "center"; c.textBaseline = "alphabetic";
  ESTILOS.forEach((e, k) => { const [f, t, r] = ES[e]; for (let i = 0; i < LETRAS.length; i++) { const x = (i % COL) * CX, y = (k * FILAS + Math.floor(i / COL)) * CY; c.fillStyle = f; c.fillRect(x, y, CX, CY); c.save(); c.beginPath(); c.rect(x, y, CX, CY); c.clip(); c.globalAlpha = 0.3; c.fillStyle = patron(c, "lapiz", r, 0, 2.4); c.fillRect(x, y + CY * 0.62, CX, CY * 0.4); c.globalAlpha = 1; c.strokeStyle = "#f7fafc"; c.lineWidth = 9; c.strokeRect(x, y, CX, CY); const l = LETRAS[i]!; c.fillStyle = t; c.font = `700 ${/[a-z]/.test(l) ? 62 : 60}px Cabin`; if (e !== "hueco") c.fillText(l, x + CX / 2, y + CY * (/[a-z]/.test(l) ? 0.66 : 0.72)); c.restore(); } });
  atlas = textura(b); atlas.userData.comun = true; atlas.generateMipmaps = true; return atlas;
}
export const AF = 0.3, HF = 0.38;
function geo(l: string, e: Estilo): THREE.BufferGeometry {
  let i = LETRAS.indexOf(l); if (i < 0) i = LETRAS.indexOf("?"); const id = e + i, ya = geos.get(id); if (ya) return ya; const g = new THREE.BoxGeometry(AF * 0.94, HF * 0.95, 0.022), u = g.getAttribute("uv") as THREE.BufferAttribute, H = FILAS * ESTILOS.length, x = i % COL, y = ESTILOS.indexOf(e) * FILAS + Math.floor(i / COL), q = 0.03;
  // Cara de delante: vértices 16 a 19 en una caja de three.
  for (let v = 16; v < 20; v++) u.setXY(v, (x + q + u.getX(v) * (1 - 2 * q)) / COL, 1 - (y + 1 - q - u.getY(v) * (1 - 2 * q)) / H); geos.set(id, g); return g;
}
export class Ficha {
  readonly g = new THREE.Group(); readonly m: THREE.Mesh; letra = " "; estilo: Estilo = "hueco"; x = 0; y = 0; z = 0;
  constructor(c: Carton, l: string, e: Estilo) { let k = mats.get(c); if (!k) { k = c.material(lamina(), { grano: 0.06 }); mats.set(c, k); } this.m = new THREE.Mesh(geo(l, e), k); this.m.layers.enable(1); this.m.userData.comun = true; this.g.add(this.m); this.letra = l; this.estilo = e; }
  pon(l: string, e: Estilo = this.estilo): void { this.letra = l; this.estilo = e; this.m.geometry = geo(l, e); }
  en(x: number, y: number, z = 0): this { this.x = x; this.y = y; this.z = z; this.g.position.set(x, y, z); return this; }
}
export interface Mov { tween(d: number, f: (k: number) => void, e?: (t: number) => number): Promise<void> }
/** Un texto en filas de fichas, sin partir palabras. */
export class Filas {
  readonly g = new THREE.Group(); f: Ficha[] = []; readonly filas: number; readonly donde: [number, number][] = [];
  constructor(readonly c: Carton, readonly mv: Mov, t: string, o: { ancho?: number; estilo?: Estilo; esc?: number; paso?: number; hueco?: boolean } = {}) {
    const A = o.ancho ?? 16, pals = t.split(" "), filas: string[] = []; let fila = ""; for (const p of pals) { if (fila && fila.length + 1 + p.length > A) { filas.push(fila); fila = p; } else fila = fila ? `${fila} ${p}` : p; } filas.push(fila); this.filas = filas.length; const P = o.paso ?? 0.46; let k = 0; const total = t.length;
    filas.forEach((r, j) => { const n = r.length, x0 = (-(n - 1) * AF) / 2; for (let i = 0; i < n; i++) this.donde.push([x0 + i * AF, -j * P]); if (j < filas.length - 1) this.donde.push([x0 + n * AF, -j * P]); });
    for (; k < total; k++) { const l = t[k]!, [x, y] = this.donde[k]!, q = new Ficha(c, l, l === " " ? "hueco" : (o.estilo ?? "cifra")).en(x, y); q.m.visible = l !== " " || !!o.hueco; this.f.push(q); this.g.add(q.g); } if (o.esc) this.g.scale.setScalar(o.esc);
  }
  get alto(): number { return this.filas * 0.46; }
  async voltea(i: number, l: string, e: Estilo, d = 0.22): Promise<void> { const q = this.f[i]; if (!q) return; let ya = false; await this.mv.tween(d, (k) => { if (k > 0.5 && !ya) { ya = true; q.m.visible = l !== " "; q.pon(l, l === " " ? "hueco" : e); } q.g.rotation.x = (k < 0.5 ? k : k - 1) * Math.PI; q.g.position.z = q.z + Math.sin(k * Math.PI) * 0.2; this.c.sucio = 2; }, (t) => t); q.g.rotation.x = 0; q.g.position.z = q.z; }
  /** Voltea todas en cascada hacia un texto nuevo. */
  async escribe(t: string, e: Estilo, d = 0.022, alcaer?: (i: number) => void): Promise<void> { const ps: Promise<void>[] = []; for (let i = 0; i < this.f.length; i++) { const l = t[i] ?? " "; if (l === this.f[i]!.letra && (l === " " || this.f[i]!.estilo === e)) continue; ps.push(this.voltea(i, l, e)); if (l !== " ") alcaer?.(i); if (d > 0) await this.mv.tween(d, () => {}); } await Promise.all(ps); }
  async salta(i: number, h = 0.16, d = 0.2): Promise<void> { const q = this.f[i]; if (!q) return; await this.mv.tween(d, (k) => { const s = Math.sin(k * Math.PI); q.g.position.z = q.z + s * 0.26; q.g.position.y = q.y + s * h; this.c.sucio = 2; }, (t) => t); }
}
