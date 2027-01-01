// La oficina montada: render, cámara, sol, horas del día y la gente que se asoma.
import * as THREE from "three";
import { Camara, sitio, type Sitio } from "./camara";
import { cubiculo, HOJA, PANTALLA } from "./cubiculo";
import { Lienzo, LUZ, pintura } from "./dibujo";
import type { Cielo } from "./estampados";
import { Persona } from "../gente/persona";
import type { Quien } from "../gente/reparto";

export type Hora = "manana" | "tarde" | "ocaso" | "noche" | "apagon" | "alba";
interface Tono { claro: string; oscuro: string; tinte: string; gente: string; tinta: string; lejos: string; sol: [number, number, number]; cielo: Cielo; tubos: boolean; /** resplandores: [x, y, z, radio, color, fuerza] */ focos: [number, number, number, number, string, number][] }
const CRT: [number, number, number] = [-0.13, 1.02, 0.34];
const TONOS: Record<Hora, Tono> = {
  manana: { claro: "#ffffff", oscuro: "#b79be0", tinte: "#000000", gente: "#ffffff", tinta: "#2a1550", lejos: "#6d4fa6", sol: [1.7, 2.8, 3.2], cielo: "manana", tubos: true, focos: [] },
  tarde: { claro: "#fff4da", oscuro: "#b590d6", tinte: "#000000", gente: "#fff8ea", tinta: "#2a1550", lejos: "#744ba0", sol: [-1.9, 2.4, 3.0], cielo: "tarde", tubos: true, focos: [] },
  ocaso: { claro: "#ffd0a2", oscuro: "#9a62bc", tinte: "#000000", gente: "#ffd9ba", tinta: "#2a1048", lejos: "#7a3f92", sol: [3.3, 1.5, 2.3], cielo: "ocaso", tubos: true, focos: [] },
  noche: { claro: "#6a5cc4", oscuro: "#3a2a82", tinte: "#000000", gente: "#a9b4ee", tinta: "#150a34", lejos: "#22155a", sol: [-2.4, 3.0, 1.6], cielo: "noche", tubos: false, focos: [[...CRT, 0.95, "#b8f4e4", 0.95], [-0.95, 1.0, -0.2, 0.5, "#ff9a78", 0.9], [-4, 1.7, -5.1, 1.9, "#7ff0d4", 0.75]] },
  apagon: { claro: "#3a2f80", oscuro: "#1d1250", tinte: "#000000", gente: "#8fd8b8", tinta: "#0b0426", lejos: "#160b42", sol: [-2.4, 3.0, 1.6], cielo: "tormenta", tubos: false, focos: [[...CRT, 0.8, "#86f5b0", 0.9]] },
  alba: { claro: "#ffe2d2", oscuro: "#8c79cc", tinte: "#000000", gente: "#ffeadf", tinta: "#241250", lejos: "#64509e", sol: [2.9, 1.9, 2.6], cielo: "alba", tubos: false, focos: [[...CRT, 0.7, "#e4fff2", 0.5]] },
};
/** Sitios desde los que mira Lena. El del PC depende de la forma de la ventana. */
export const SITIOS = {
  silla: sitio([0, 1.25, 1.08], [-0.01, 1.13, -0.6], 48, 0.55, 0.2),
  charla: sitio([0, 1.37, 0.7], [0, 1.53, -0.95], 45, 0.2, 0.07),
  /** La portada: el PC a la derecha y sitio para el título. */
  portada: sitio([-0.3, 1.3, 1.3], [-0.4, 1.29, -0.6], 48, 0.16, 0.05),
  corcho: sitio([-0.4, 1.085, 0.225], [-1.24, 1.07, 0.22], 43, 0, 0),
  atras: sitio([0, 1.62, 0.1], [0.2, 1.7, -5], 46, 0.3, 0.1),
};
/** De pie ante la pantalla: el cristal a la izquierda y la hoja del manual a la derecha. */
export function sitioPC(a: number): Sitio {
  const g = Math.min(0.905, (a - 0.045) / 1.93), fov = 30, H = PANTALLA.h / g, W = H * a, d = H / 2 / Math.tan((fov * Math.PI) / 360), x = PANTALLA.c[0] - PANTALLA.w / 2 - W * 0.011 + W / 2;
  return { ...sitio([x, PANTALLA.c[1] + H * 0.002, PANTALLA.c[2] + d], [x, PANTALLA.c[1] + H * 0.002, PANTALLA.c[2]], fov), gira: 0, alza: 0 };
}

export class Oficina {
  readonly r: THREE.WebGLRenderer;
  readonly s = new THREE.Scene();
  readonly L: Lienzo;
  readonly cam = new Camara();
  readonly cub = cubiculo();
  readonly gente: Record<Quien, Persona>;
  readonly vidrio = new THREE.Object3D();
  readonly hoja = new THREE.Object3D();
  readonly corcho = new THREE.Object3D();
  private sol = new THREE.DirectionalLight("#fff", 1);
  hora: Hora = "manana";
  private cruce: { t: number; d: number; a: Estado; b: Estado; fin: () => void } | null = null;
  private est: Estado = estado(TONOS.manana);
  private ventilador = true;
  /** Se llama en cada fotograma, después de mover la cámara y antes de pintar. */
  antes: (dt: number, t: number) => void = () => {};
  /** Fotogramas por segundo como mucho; delante del PC casi nada se mueve. */
  ritmo = 60;
  /** Solo para las pruebas: todo pasa más deprisa. */
  prisa = 1;
  W = 1; H = 1;
  constructor(canvas: HTMLCanvasElement) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" })); r.autoClear = false; r.shadowMap.enabled = true; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.L = new Lienzo(r); this.s.add(this.cub.grupo); const S = this.sol; S.castShadow = true; S.shadow.mapSize.set(2048, 2048); Object.assign(S.shadow.camera, { left: -2.2, right: 2.2, top: 2.2, bottom: -2.2, near: 0.4, far: 10 }); S.shadow.bias = -0.0006; S.shadow.normalBias = 0.012; S.target.position.set(0, 0.8, -0.3); this.s.add(S, S.target);
    this.vidrio.position.set(...PANTALLA.c); this.hoja.position.set(...HOJA.c); const t = this.cub.tablero; this.corcho.position.set(t.p[0] + 0.02, t.p[1], t.p[2]); this.corcho.rotation.y = Math.PI / 2; this.s.add(this.vidrio, this.hoja, this.corcho);
    this.gente = { wes: new Persona("wes", this.L), kraus: new Persona("kraus", this.L), dot: new Persona("dot", this.L), grant: new Persona("grant", this.L) };
    this.cam.actual = { ...SITIOS.silla, p: SITIOS.silla.p.clone() }; this.ambiente("manana", 0); this.tam(); addEventListener("resize", () => this.tam());
    let a = performance.now(), pend = 0; r.setAnimationLoop((ms) => { const dt = Math.min(0.06, (ms - a) / 1000); a = ms; pend += dt; if (this.ritmo < 50 && pend < 1 / this.ritmo - 0.004) return; const d = Math.min(0.1, pend) * this.prisa; pend = 0; this.toca(d, ms / 1000); });
  }
  tam() {
    const W = (this.W = innerWidth), H = (this.H = innerHeight), d = Math.min(devicePixelRatio || 1, Math.max(1, Math.min(2, 2200 / Math.max(W, 1)))); this.r.setPixelRatio(d); this.r.setSize(W, H); this.L.resize(Math.round(W * d), Math.round(H * d)); this.cam.tam(W, H);
  }
  get aspecto() { return this.W / this.H; }
  private aplica(e: Estado) {
    LUZ.uClaro.value.copy(e.claro); LUZ.uOscuro.value.copy(e.oscuro); const S = this.sol; S.position.copy(e.sol).add(S.target.position); LUZ.uSol.value.copy(e.sol).normalize(); (this.L.m.uniforms.tinta.value as THREE.Color).copy(e.tinta); (this.L.m.uniforms.lejos.value as THREE.Color).copy(e.lejos);
    for (let i = 0; i < 5; i++) { const f = e.focos[i]; LUZ.uFoco.value[i].copy(f.p); LUZ.uFocoC.value[i].copy(f.c); } for (const p of Object.values(this.gente ?? {})) p.tinte(e.gente);
  }
  /** Cambia la hora del día con un fundido de luz. */
  ambiente(h: Hora, seg = 1.6): Promise<void> {
    const T = TONOS[h]; this.hora = h; this.cruce?.fin(); this.cub.cielo(T.cielo); this.cub.gTubos.visible = T.tubos; const b = estado(T);
    if (seg <= 0) { this.est = b; this.aplica(b); return Promise.resolve(); }
    return new Promise((ok) => { this.cruce = { t: 0, d: seg, a: this.est, b, fin: () => { this.est = b; this.cruce = null; this.aplica(b); ok(); } }; });
  }
  aire(si: boolean) { this.ventilador = si; }
  /** Lo que se ve ahora mismo, como imagen. */
  foto(): string { this.L.render(this.s, this.cam.cam); return this.r.domElement.toDataURL("image/jpeg", 0.86); }
  private toca(dt: number, t: number) {
    const c = this.cruce; if (c) { c.t = Math.min(1, c.t + dt / c.d); this.aplica(entre(c.a, c.b, c.t * c.t * (3 - 2 * c.t))); if (c.t >= 1) c.fin(); }
    this.cub.mueve(t, dt, this.ventilador); for (const p of Object.values(this.gente)) p.toca(dt, t); this.cam.toca(dt, t); this.cam.cam.updateMatrixWorld(); this.antes(dt, t); this.L.render(this.s, this.cam.cam);
  }
}
interface Estado { claro: THREE.Color; oscuro: THREE.Color; gente: THREE.Color; tinta: THREE.Color; lejos: THREE.Color; sol: THREE.Vector3; focos: { p: THREE.Vector4; c: THREE.Vector4 }[] }
function estado(T: Tono): Estado {
  return { claro: pintura(T.claro), oscuro: pintura(T.oscuro), gente: pintura(T.gente), tinta: pintura(T.tinta), lejos: pintura(T.lejos), sol: new THREE.Vector3(...T.sol), focos: Array.from({ length: 5 }, (_, i) => { const f = T.focos[i], k = f ? pintura(f[4]) : null; return f ? { p: new THREE.Vector4(f[0], f[1], f[2], f[3]), c: new THREE.Vector4(k!.r, k!.g, k!.b, f[5]) } : { p: new THREE.Vector4(0, 1, 0, 0.001), c: new THREE.Vector4(1, 1, 1, 0) }; }) };
}
function entre(a: Estado, b: Estado, k: number): Estado {
  return { claro: a.claro.clone().lerp(b.claro, k), oscuro: a.oscuro.clone().lerp(b.oscuro, k), gente: a.gente.clone().lerp(b.gente, k), tinta: a.tinta.clone().lerp(b.tinta, k), lejos: a.lejos.clone().lerp(b.lejos, k), sol: a.sol.clone().lerp(b.sol, k), focos: a.focos.map((f, i) => { const g = b.focos[i], vacio = f.c.w === 0; return { p: vacio ? g.p : g.c.w === 0 ? f.p : f.p.clone().lerp(g.p, k), c: new THREE.Vector4(...(vacio ? [g.c.x, g.c.y, g.c.z, g.c.w * k] : g.c.w === 0 ? [f.c.x, f.c.y, f.c.z, f.c.w * (1 - k)] : f.c.clone().lerp(g.c, k).toArray()) as [number, number, number, number]) }; }) };
}
