// Taller de las escenas de los actos 4 a 6: la mesa de trabajo, rótulos, luces, el papel que
// imprime y la forma de colocar a la gente. Cada escena monta aquí su mecanismo.
import * as THREE from "three";
import { stageOf } from "../../../game/stage";
import { Kit, rbox, rcyl, tube, turned, type V3 } from "../../engine/build";
import { canvasTex, MONO, redraw, SERIF, wood } from "../../engine/textures";
import type { Ctx, Shot, Vignette, Who } from "../contracts";

export { Kit, rbox, rcyl, tube, turned, THREE, type V3 };
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
let veta: THREE.Texture | null = null;
/** Parte un texto en dos renglones parecidos, para que la letra salga grande. */
export function dos(t: string): string {
  const w = t.split(" "); if (w.length < 2) return t;
  let best = t, len = Infinity;
  for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(" "), b = w.slice(i).join(" "), m = Math.max(a.length, b.length); if (m < len) { len = m; best = `${a}\n${b}`; } }
  return best;
}
/** Materiales de una escena (se liberan con ella). */
export const materials = () => {
  veta ??= wood();
  return {
    pintura: std({ roughness: 0.45 }), mate: std({ roughness: 0.9 }), metal: std({ roughness: 0.32, metalness: 0.85 }),
    madera: std({ roughness: 0.6, map: veta, bumpMap: veta, bumpScale: 0.6 }),
    vidrio: new THREE.MeshPhysicalMaterial({ color: "#dff1f5", transparent: true, opacity: 0.2, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }),
  };
};
export type Mats = ReturnType<typeof materials>;

export interface LabelStyle { bg?: string; fg?: string; mono?: boolean; border?: string; size?: number }
/** Rótulo pintado. `set` cambia el texto; la letra encoge hasta caber. */
export interface Label { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>; set(text: string, o?: LabelStyle): void }
export interface Lamp { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; set(color: string | null): void }

export class Bench {
  readonly mat = materials();
  /** Encima de la mesa: x de -1.1 a 1.1, z de -0.5 a 0.5, y desde el tablero. */
  readonly top = new THREE.Group();
  private texs: THREE.Texture[] = [];
  private back: (() => void)[] = [];
  private lejos = 1.56;
  private readonly noche: boolean;
  constructor(readonly c: Ctx, readonly at: V3 = [-0.3, 0.72, 0.35], readonly giro = 0) {
    for (const w of ["sam", "ruth", "kessler"] as Who[]) {
      const f = c.figs[w], p = f.position.clone(), h = f.heading, g = f.gesture;
      this.back.push(() => { f.position.copy(p); f.heading = f.root.rotation.y = h; f.gesture = g; f.lookAt = null; f.mood = "normal"; f.speaking = false; });
    }
    this.noche = c.mission.phase === "noche";
    // de noche se acerca la lámpara de pie: mover una luz no obliga a recompilar los materiales
    const luz = c.world.warm.find((l) => l instanceof THREE.PointLight);
    if (this.noche && luz) { const p = luz.position.clone(), q = luz.color.clone(); luz.position.set(at[0] + 0.4, at[1] + 1.5, at[2] + 1.9); luz.color.multiplyScalar(2.3); this.back.push(() => { luz.position.copy(p); luz.color.copy(q); }); }
    this.top.position.set(...at); this.top.rotation.y = giro; c.add(this.top);
  }
  close() { this.back.forEach((f) => f()); this.texs.forEach((t) => t.dispose()); }
  onClose(f: () => void) { this.back.push(f); }
  /** Trae la lámpara de la mesa de Ruth a un punto de la escena para que alumbre lo importante. */
  foco(x: number, y: number, z: number, fuerza: number) {
    const l = this.c.world.warm.filter((q) => q instanceof THREE.PointLight)[1]; if (!l) return;
    const p = l.position.clone(), q = l.color.clone(); l.position.copy(this.p(x, y, z)); l.color.set("#ffe0b8").multiplyScalar(fuerza); this.back.push(() => { l.position.copy(p); l.color.copy(q); });
  }

  /** La mesa con ruedas donde se monta el invento. */
  table(w = 2.3, d = 1.06) {
    const k = new Kit(), m = this.mat, y = -this.at[1]; this.lejos = Math.max(1.56, w / 2 + 0.33);
    k.add(rbox(w, 0.06, d, 0.02), m.madera, "#a8713f", { p: [0, -0.03, 0] });
    k.add(rbox(w - 0.16, 0.09, d - 0.16, 0.01), m.madera, "#7b4c2a", { p: [0, -0.1, 0] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (w / 2 - 0.12), z = sz * (d / 2 - 0.12);
      k.add(rbox(0.065, -y - 0.14, 0.065, 0.012), m.madera, "#7b4c2a", { p: [x, y / 2, z] });
      k.add(rcyl(0.045, 0.045, 0.035, 0.01, 18), m.pintura, "#26221f", { p: [x - 0.017, y + 0.045, z], r: [0, 0, -Math.PI / 2] });
    }
    k.add(rbox(w - 0.26, 0.03, d - 0.26, 0.01), m.madera, "#8c5a33", { p: [0, y + 0.22, 0] });
    this.top.add(k.build()); return this;
  }
  /** Construye una pieza con el taller y la deja en su sitio. */
  make(fn: (k: Kit, m: Mats) => void, p: V3 = [0, 0, 0], parent: THREE.Object3D = this.top) {
    const k = new Kit(); fn(k, this.mat); const g = k.build(); g.position.set(...p); parent.add(g); return g;
  }
  label(text: string, w: number, h: number, p: V3, o: LabelStyle = {}, parent: THREE.Object3D = this.top, r: V3 = [0, 0, 0]): Label {
    const W = Math.round(Math.min(1024, Math.max(128, w * 1100))), H = Math.round((W * h) / w); let st = { ...o };
    const draw = (c: CanvasRenderingContext2D, t: string) => {
      const { bg = "#fbf3df", fg = "#2c2a33", mono = true, border, size = 0.62 } = st, ls = t.split("\n");
      c.clearRect(0, 0, W, H); c.fillStyle = bg; c.fillRect(0, 0, W, H);
      if (border) { c.strokeStyle = border; c.lineWidth = H * 0.05; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1); }
      let s = (H / ls.length) * size; const font = () => (c.font = `${mono ? 600 : 800} ${s}px ${mono ? MONO : SERIF}`); font();
      const widest = Math.max(...ls.map((l) => c.measureText(l).width)); if (widest > W * 0.88) { s *= (W * 0.88) / widest; font(); }
      c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; ls.forEach((l, i) => c.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * s * 1.35 + s * 0.05));
    };
    const tex = canvasTex(W, H, (c) => draw(c, text)); this.texs.push(tex);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }));
    if (this.noche) { const m = mesh.material; m.emissive.set("#ffffff"); m.emissiveMap = tex; m.emissiveIntensity = 0.22; }
    mesh.position.set(...p); mesh.rotation.set(...r); mesh.receiveShadow = true; parent.add(mesh);
    return { mesh, set: (t, q) => { st = { ...st, ...q }; redraw(tex, (c) => draw(c, t)); } };
  }
  /** Pantallita ámbar con marco. */
  screen(text: string, w: number, h: number, p: V3, parent: THREE.Object3D = this.top): Label {
    this.make((k, m) => { k.add(rbox(w + 0.06, h + 0.06, 0.05, 0.02), m.pintura, "#d8cdb2"); k.add(rbox(w + 0.015, h + 0.015, 0.01, 0.004), m.pintura, "#2a1a10", { p: [0, 0, 0.023] }); }, p, parent);
    const l = this.label(text, w, h, [p[0], p[1], p[2] + 0.03], { bg: "#1b0c03", fg: "#ffc04a" }, parent), m = l.mesh.material;
    m.emissive.set("#ffffff"); m.emissiveMap = m.map; m.emissiveIntensity = 1.1; return l;
  }
  lamp(p: V3, r = 0.03, parent: THREE.Object3D = this.top): Lamp {
    const mt = new THREE.MeshStandardMaterial({ color: "#4a4038", roughness: 0.25, emissive: "#000000" }), mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), mt);
    mesh.position.set(...p); parent.add(mesh);
    return { mesh, set: (c) => { mt.emissive.set(c ?? "#000000"); mt.emissiveIntensity = c ? 3.2 : 0; mt.color.set(c ?? "#4a4038"); } };
  }
  /** La sumadora de mesa: saca una tira con lo que imprimió el programa. */
  printer(p: V3 = [0.86, 0, 0.18], ry = -0.18) {
    const g = new THREE.Group(); g.position.set(...p); g.rotation.y = ry; g.scale.setScalar(1.12); this.top.add(g);
    this.make((k, m) => {
      k.add(rbox(0.46, 0.13, 0.27, 0.035, 3), m.pintura, "#d8cdb2", { p: [0, 0.065, 0] }); k.add(rbox(0.42, 0.075, 0.12, 0.03, 3), m.pintura, "#c4b796", { p: [0, 0.15, -0.055] });
      k.add(rbox(0.4, 0.012, 0.02, 0.004), m.metal, "#8b867a", { p: [0, 0.19, -0.045] }); k.add(rcyl(0.022, 0.022, 0.05), m.pintura, "#26221f", { p: [0.23, 0.15, -0.055], r: [0, 0, -Math.PI / 2] });
      for (let i = 0; i < 9; i++) k.add(rbox(0.032, 0.016, 0.026, 0.006), m.pintura, i % 4 === 3 ? "#b5332c" : "#5b544a", { p: [-0.15 + (i % 5) * 0.075, 0.135, 0.05 + Math.floor(i / 5) * 0.045] });
    }, [0, 0, 0], g);
    const strip = this.label("", 0.38, 0.2, [0, 0.1, -0.055], { fg: "#2c2a33", bg: "#fbf7ea", size: 0.36 }, g); strip.mesh.scale.y = 0.001; strip.mesh.castShadow = true;
    return async (text = stageOf(this.c.mission.id).effect?.print ?? "") => {
      const ls = text.includes(" · ") ? text.split(" · ") : text.length > 13 ? dos(text).split("\n") : [text];
      strip.set(ls.join("\n"), { size: ls.length > 1 ? 0.66 : 0.4 });
      let last = -1; await this.c.tween(0.75, (k) => { strip.mesh.scale.y = Math.max(0.001, k); strip.mesh.position.y = 0.19 + k * 0.1; const n = Math.floor(k * 7); if (n !== last) { last = n; this.c.snd.matriz(); } });
    };
  }
  /** Coloca a alguien en un punto del cuarto, mirando a otro, al instante. */
  put(who: Who, x: number, z: number, tx = this.p(0, 0, 0.9).x, tz = this.p(0, 0, 0.9).z, look: V3 | null = [this.at[0], this.at[1] + 0.25, this.at[2]]) {
    const f = this.c.figs[who]; if (!f.root.visible) return;
    f.position.set(x, 0, z); f.heading = f.root.rotation.y = Math.atan2(tx - x, tz - z); f.sitting = f.typing = false; f.gesture = ""; f.walking = 0; f.lookAt = look ? V(...look) : null;
  }
  /** Los de la escena, a los lados de la mesa; quien no participa, fuera de cuadro. */
  crew(left: Who | null = "sam", right: Who | null = "ruth") {
    const [x, , z] = this.at; if (left) this.put(left, x - this.lejos, z - 0.3); if (right) this.put(right, x + this.lejos, z - 0.3);
    for (const w of ["sam", "ruth", "kessler"] as Who[]) if (w !== left && w !== right) this.put(w, w === "kessler" ? 5.6 : -5, 2.2);
  }
  /** Punto de la mesa en coordenadas del cuarto. */
  p(x: number, y: number, z: number) { return V(x, y, z).multiplyScalar(this.top.scale.x).applyAxisAngle(V(0, 1, 0), this.giro).add(V(...this.at)); }
  /** Plano sobre la mesa: a qué punto mira, desde qué lado, distancia y ángulo. */
  shot(x: number, y: number, z: number, from: V3, fov = 22, aperture = 0.6): Shot { const l = this.p(x, y, z); return { pos: l.clone().add(V(...from).applyAxisAngle(V(0, 1, 0), this.giro)), look: l, fov: (fov * 1.13 * this.lejos) / 1.56, focus: l, aperture }; }
  /** Corte a un plano y, desde ahí, viaje lento a otro. */
  async travel(a: Shot, z: Shot, secs: number) { void this.c.cut(a, 0); await this.c.wait(70); void this.c.cut(z, secs); }
  /** Comentarios que ya define la misión, dichos por quien toca. */
  async barks(ms = 1800) {
    for (const [who, text] of stageOf(this.c.mission.id).effect?.barks ?? []) {
      const f = this.c.figs[who as Who]; if (!f?.root.visible) continue;
      const h = f.heading, l = f.lookAt; const d = this.p(0, 0, 2.6).sub(f.position).applyAxisAngle(V(0, 1, 0), -this.giro); f.heading = this.giro + Math.atan2(d.x, d.z) * 0.6; f.lookAt = this.p(0, 0.6, 5); f.mood = "alegre"; f.speaking = true; void this.c.wait(900).then(() => (f.speaking = false));
      await this.c.bark(who as Who, text, ms); f.mood = "normal"; f.heading = h; f.lookAt = l;
    }
  }
}
/** Envuelve una escena para que siempre devuelva a la gente a su sitio y suelte sus texturas. */
export const act = (at: V3 | undefined, fn: (c: Ctx, b: Bench) => Promise<void>, giro = 0): Vignette => async (c) => { const b = new Bench(c, at, giro); try { await fn(c, b); } finally { b.close(); } };

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Salto en arco de un punto a otro. */
export const hop = (c: Ctx, o: THREE.Object3D, to: V3, secs = 0.45, up = 0.18) => { const a = o.position.clone(); return c.tween(secs, (k) => o.position.set(mix(a.x, to[0], k), mix(a.y, to[1], k) + Math.sin(k * Math.PI) * up, mix(a.z, to[2], k))); };
export const slide = (c: Ctx, o: THREE.Object3D, to: V3, secs = 0.45) => hop(c, o, to, secs, 0);
export const grow = (c: Ctx, o: THREE.Object3D, from: number, to: number, secs = 0.25) => c.tween(secs, (k) => o.scale.setScalar(Math.max(0.001, mix(from, to, k) + Math.sin(k * Math.PI) * 0.12)));
/** Llave de código { modelada en tubo; s = 1 abre, -1 cierra. */
export const brace = (h: number, s: 1 | -1, r = 0.02) => tube([[0.09 * s, h, 0], [0.02 * s, h * 0.97, 0], [0, h * 0.85, 0], [0, h * 0.62, 0], [-0.07 * s, h * 0.5, 0], [0, h * 0.38, 0], [0, h * 0.15, 0], [0.02 * s, h * 0.03, 0], [0.09 * s, 0, 0]], r, 48, 10);
