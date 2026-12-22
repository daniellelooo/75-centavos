// El carrito de pruebas: una mesa con ruedas en medio del sótano donde cada programa se ve funcionar.
// Aquí están las piezas comunes; cada misión monta encima la suya.
import * as THREE from "three";
import { Kit, rbox, rcyl, tube, type V3 } from "../../engine/build";
import { canvasTex, MONO, redraw, SERIF, wood, type Ctx as C2D } from "../../engine/textures";
import type { Ctx, Shot, Vignette, Who } from "../contracts";

export const TINTA = "#2c2a33", ROJO = "#b5332c", PAPEL = "#f7efdc", LATON = "#c79a45", VERDE = "#2f5a4a", AZUL = "#26365f";
const TOP = 0.76;

/** Escribe un texto centrado, tan grande como quepa. */
export function fit(c: C2D, text: string, x: number, y: number, maxW: number, size: number, font = MONO, weight = 600) {
  c.textAlign = "center"; c.textBaseline = "middle"; c.font = `${weight} ${size}px ${font}`;
  const w = c.measureText(text).width; if (w > maxW) c.font = `${weight} ${Math.floor((size * maxW) / w)}px ${font}`;
  c.fillText(text, x, y);
}
export interface Look { bg?: string; ink?: string; font?: string; border?: string; size?: number }
export interface Counter { g: THREE.Group; set(v: string | number): void }

export class Mesa {
  /** Todo cuelga de aquí: y = 0 es el tablero del carrito; x a la derecha; z hacia la cámara. */
  readonly g = new THREE.Group();
  private tex: THREE.Texture[] = [];
  readonly mat;
  /** De noche el cuarto queda en penumbra: las piezas se aclaran para que se lea lo que pasa. */
  private lift: THREE.Color;
  constructor(readonly c: Ctx, readonly at: V3 = [-0.15, TOP, -0.75], cart = true) {
    this.lift = c.mission.phase === "noche" ? new THREE.Color(2.3, 2.05, 1.75) : new THREE.Color(1, 1, 1);
    const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, color: this.lift, ...o });
    const w = this.keep(wood());
    this.mat = { pintura: M({ roughness: 0.5 }), mate: M({ roughness: 0.92 }), metal: M({ roughness: 0.34, metalness: 0.85 }), madera: M({ roughness: 0.6, map: w, bumpMap: w, bumpScale: 0.6 }) };
    this.g.position.set(...at); c.add(this.g);
    if (cart) this.kit((k) => {
      k.add(rbox(2.0, 0.05, 0.86, 0.02), this.mat.madera, "#a26b41", { p: [0, -0.025, 0] });
      k.add(rbox(1.88, 0.035, 0.74, 0.015), this.mat.madera, "#7a4a2c", { p: [0, -0.5, 0] });
      for (const x of [-0.92, 0.92]) for (const z of [-0.36, 0.36]) {
        k.add(rcyl(0.018, 0.018, 0.62, 0.004, 12), this.mat.metal, "#b8b1a0", { p: [x, -0.67, z] });
        k.add(rcyl(0.05, 0.05, 0.03, 0.01, 20), this.mat.pintura, "#26221f", { p: [x - 0.015, -0.71, z], r: [0, 0, -Math.PI / 2] });
      }
      k.add(tube([[1.0, -0.05, -0.34], [1.1, 0.03, -0.3], [1.1, 0.03, 0.3], [1.0, -0.05, 0.34]], 0.016, 24), this.mat.metal, LATON);
      for (const [x, d] of [[-0.6, 0.4], [-0.1, 0.5], [0.5, 0.36]]) k.add(rbox(d, 0.2, 0.44, 0.02), this.mat.mate, x < 0 ? "#b08a5a" : "#6f7f78", { p: [x, -0.38, 0] });
    });
  }
  keep<T extends THREE.Texture>(t: T): T { this.tex.push(t); return t; }
  dispose() { setTimeout(() => this.tex.forEach((t) => t.dispose()), 900); }
  /** Una pieza modelada, colgada del carrito o de otra pieza. */
  kit(fn: (k: Kit) => void, p: V3 = [0, 0, 0], parent: THREE.Object3D = this.g): THREE.Group {
    const k = new Kit(); fn(k); const o = k.build(); o.position.set(...p); parent.add(o); return o;
  }
  /** Lámina con texto (o con lo que se dibuje). */
  sheet(w: number, h: number, draw: (c: C2D, w: number, h: number) => void, p: V3 = [0, 0, 0], parent: THREE.Object3D = this.g, o: THREE.MeshStandardMaterialParameters = {}): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial> {
    const s = Math.min(1100, 1400 / Math.max(w, h)), W = Math.round(w * s), H = Math.round(h * s);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: this.keep(canvasTex(W, H, (c) => draw(c, W, H))), roughness: 0.85, color: this.lift, ...o }));
    m.position.set(...p); m.receiveShadow = true; parent.add(m); return m;
  }
  repaint(m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>, draw: (c: C2D, w: number, h: number) => void) { redraw(m.material.map as THREE.CanvasTexture, draw); }
  /** Ficha gruesa de pie, apoyada en su canto de abajo. */
  card(text: string | string[], w: number, h: number, p: V3 = [0, 0, 0], l: Look = {}, parent: THREE.Object3D = this.g, depth = 0.03): THREE.Group {
    const g = new THREE.Group(), lines = [text].flat(), bg = l.bg ?? PAPEL;
    this.kit((k) => k.add(rbox(w, h, depth, 0.012), this.mat.mate, bg, { p: [0, h / 2, 0] }), [0, 0, 0], g);
    this.sheet(w * 0.95, h * 0.92, (c, W, H) => {
      c.fillStyle = bg; c.fillRect(0, 0, W, H); if (l.border) { c.strokeStyle = l.border; c.lineWidth = H * 0.05; c.strokeRect(H * 0.05, H * 0.05, W - H * 0.1, H - H * 0.1); }
      c.fillStyle = l.ink ?? TINTA; const sz = l.size ? l.size * (H / (h * 0.92)) : (H / lines.length) * 0.62;
      lines.forEach((t, i) => fit(c, t, W / 2, (H * (i + 0.5)) / lines.length + sz * 0.05, W * (l.border ? 0.8 : 0.88), sz, l.font ?? MONO));
    }, [0, h / 2, depth / 2 + 0.0015], g);
    g.position.set(...p); parent.add(g); return g;
  }
  /** Rótulo de latón o de cartón con un número que cambia. */
  counter(label: string, first: string | number, p: V3, w = 0.42, parent: THREE.Object3D = this.g): Counter {
    const g = new THREE.Group(), h = 0.27; g.position.set(...p); parent.add(g);
    this.kit((k) => { k.add(rbox(w, h, 0.07, 0.025), this.mat.pintura, VERDE, { p: [0, h / 2, 0] }); k.add(rbox(w + 0.05, 0.03, 0.14, 0.01), this.mat.metal, LATON, { p: [0, 0.015, 0] }); }, [0, 0, 0], g);
    const draw = (v: string | number) => (c: C2D, W: number, H: number) => { c.fillStyle = "#16261f"; c.fillRect(0, 0, W, H); c.fillStyle = "#e9d9ae"; fit(c, label, W / 2, H * 0.2, W * 0.9, H * 0.24); c.fillStyle = "#fff6e0"; fit(c, String(v), W / 2, H * 0.67, W * 0.9, H * 0.58, SERIF, 800); };
    const m = this.sheet(w - 0.05, h - 0.05, draw(first), [0, h / 2 + 0.005, 0.037], g);
    return { g, set: (v) => { this.repaint(m, draw(v)); this.pop(g); } };
  }
  /** Saltito de "esto acaba de cambiar". */
  pop(o: THREE.Object3D, k = 0.14, secs = 0.22) { const s = o.userData.s0 ?? (o.userData.s0 = o.scale.x); return this.c.tween(secs, (t) => o.scale.setScalar(s * (1 + Math.sin(t * Math.PI) * k))); }
  /** Lleva una pieza a otro sitio por el aire, con un arco. */
  move(o: THREE.Object3D, to: V3, secs = 0.4, arc = 0, rot?: V3): Promise<void> {
    const a = o.position.clone(), b = new THREE.Vector3(...to), r0 = o.rotation.clone();
    return this.c.tween(secs, (k) => {
      o.position.lerpVectors(a, b, k); o.position.y += Math.sin(k * Math.PI) * arc;
      if (rot) o.rotation.set(r0.x + (rot[0] - r0.x) * k, r0.y + (rot[1] - r0.y) * k, r0.z + (rot[2] - r0.z) * k);
    });
  }
  bulb(p: V3, r: number, parent: THREE.Object3D = this.g): (color: string | null) => void {
    const m = new THREE.MeshStandardMaterial({ color: "#3a3431", roughness: 0.25, emissive: "#000000" }), b = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), m);
    b.position.set(...p); parent.add(b);
    return (color) => { m.emissive.set(color ?? "#000000"); m.emissiveIntensity = color ? 3.2 : 0; m.color.set(color ?? "#3a3431"); };
  }
  /** La impresora de tira del carrito. Devuelve cómo hacer que saque el resultado. */
  printer(p: V3 = [0.62, 0, -0.17], w = 0.56): (text: string) => Promise<void> {
    const g = this.kit((k) => {
      k.add(rbox(w + 0.1, 0.13, 0.26, 0.035, 4), this.mat.pintura, "#e4d8bd", { p: [0, 0.065, 0] });
      k.add(rbox(w + 0.02, 0.02, 0.06, 0.008), this.mat.pintura, "#2b2624", { p: [0, 0.128, -0.02] });
      k.add(rcyl(0.026, 0.026, 0.05, 0.006, 18), this.mat.pintura, "#2b2624", { p: [w / 2 + 0.05, 0.08, 0.02], r: [0, 0, -Math.PI / 2] });
      for (let i = 0; i < 3; i++) k.add(rbox(0.045, 0.014, 0.03, 0.005), this.mat.pintura, [ROJO, "#d9a63a", "#4e7a3f"][i], { p: [-w / 2 + 0.05 + i * 0.06, 0.133, 0.08] });
    }, p);
    g.scale.setScalar(0.01); void this.c.tween(0.3, (k) => g.scale.setScalar(Math.max(0.01, k)));
    const H = 0.27; let sh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
    return async (text) => {
      const parts = text.length > 17 && / [·/] /.test(text) ? text.split(/ [·/] /) : [text];
      sh = this.sheet(w - 0.02, H, (c, W, Hh) => {
        c.fillStyle = "#f6f1e2"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#cfe3cd"; for (let i = 0; i < 2; i++) c.fillRect(W * 0.05, Hh * (0.02 + i * 0.5), W * 0.9, Hh * 0.25);
        c.fillStyle = "#8c8574"; for (let y = 0.08; y < 1; y += 0.14) for (const x of [0.024, 0.976]) { c.beginPath(); c.arc(W * x, Hh * y, W * 0.009, 0, 7); c.fill(); }
        c.fillStyle = TINTA; parts.forEach((t, i) => fit(c, t, W / 2, Hh * (parts.length === 1 ? 0.42 : (i + 0.55) / (parts.length + 0.45)), W * 0.87, Hh * (parts.length > 2 ? 0.24 : 0.3)));
      }, [0, 0.13, -0.02], g, { side: THREE.DoubleSide });
      const map = sh.material.map!; map.wrapT = THREE.ClampToEdgeWrapping; sh.castShadow = true; sh.rotation.x = -0.12;
      await this.c.tween(0.95, (k) => { const q = Math.max(0.03, Math.ceil(k * 9) / 9); if (q !== sh.userData.q) { sh.userData.q = q; if (k < 1) this.c.snd.matriz(); sh.scale.y = q; sh.position.y = 0.125 + (H * q) / 2; map.repeat.y = q; map.offset.y = 1 - q; } });
      this.c.snd.papel();
    };
  }
  /** Coloca una figura de golpe (en un corte), mirando a un punto del carrito. */
  stand(who: Who, x: number, z: number, gesture: Ctx["figs"]["sam"]["gesture"] = "") {
    const f = this.c.figs[who],  [ax, , az] = this.at;
    f.position.set(ax + x, 0, az + z); f.heading = Math.atan2(-x * 0.75, 1.0 - z); f.root.rotation.y = f.heading; f.gesture = gesture; f.sitting = f.typing = false; f.mood = "normal"; f.lookAt = this.w([0, 0.2, 0.1]);
  }
  /** Reparte a los que estén en el cuarto alrededor del carrito, sin tapar nada. */
  crowd(g: Partial<Record<Who, Ctx["figs"]["sam"]["gesture"]>> = {}) {
    this.stand("sam", -1.42, -0.38, g.sam); // Kessler se queda con el sitio de la derecha y Ruth pasa detrás
    const k = this.c.figs.kessler.root.visible; this.stand("ruth", k ? 0.72 : 1.44, k ? -1.2 : -0.42, g.ruth); if (k) this.stand("kessler", 1.46, -0.42, g.kessler);
  }
  /** Alarma del cuarto: se enciende y se apaga sola. */
  async alarm(ms = 700) { this.c.world.state.alarm = 1; this.c.snd.alarma?.(); await this.c.wait(ms); this.c.world.state.alarm = 0; }
  /** Material de vidrio. */
  glass(color = "#cfe6e0", opacity = 0.26) { return new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false }); }
  w(p: V3): THREE.Vector3 { return new THREE.Vector3(p[0] + this.at[0], p[1] + this.at[1], p[2] + this.at[2]); }
  /** Plano del carrito: a dónde mira (en sus coordenadas), distancia, giro y altura en radianes. */
  shot(look: V3, dist: number, yaw = 0.18, pitch = 0.3, aperture = 0.7): Shot {
    const l = this.w(look);
    return { pos: l.clone().add(new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist)), look: l, focus: this.w([look[0], look[1], look[2]]), fov: 24, aperture };
  }
  /** Los comentarios de la misión, sobre quien los dice, con el carrito y las caras en cuadro. */
  async barks(list: [string, string][] | undefined, look: V3 = [0.12, 0.36, 0]) {
    if (!list?.length) return;
    void this.c.cut(this.shot(look, 6.1, 0.1, 0.17, 0.5), 0.9); await this.c.wait(750);
    for (const [who, text] of list) {
      const f = this.c.figs[who as Who]; if (!f?.root.visible) continue;
      f.mood = "alegre"; f.lookAt = null; f.speaking = true; const b = this.c.bark(who as Who, text, 1750); await this.c.wait(900); f.speaking = false; await b; f.mood = "normal";
    }
  }
}

/** Monta el carrito, corre la escena y suelta las texturas al acabar. */
export const mesa = (fn: (m: Mesa, c: Ctx) => Promise<void>, at?: V3, cart = true): Vignette => async (c) => {
  const m = new Mesa(c, at, cart); try { await fn(m, c); } finally { c.world.state.alarm = 0; for (const f of Object.values(c.figs)) { f.lookAt = null; f.gesture = ""; f.speaking = false; } m.dispose(); }
};
/** Los datos con los que se probó el programa del jugador. */
export const data = (c: Ctx, i = 0): Record<string, unknown> => { try { return c.mission.cases[i]?.globals() ?? {}; } catch { return {}; } };
export const list = <T,>(v: unknown, or: T[]): T[] => (Array.isArray(v) && v.length ? (v as T[]) : or);
/** Lo primero que imprimió el jugador, o lo que se esperaba si vino vacío o no cabe en una ficha. */
export const first = (c: Ctx, or: string) => { const s = String(c.logs.find((l) => String(l).trim()) ?? "").trim(); return s && s.length <= 30 ? s : or; };
export interface Registro { cuenta: string; hora: number; comando: string; minutos: number }
/** Los registros de la noche, tal como los recibió el programa. */
export const registros = (c: Ctx): Registro[] => list<Registro>(data(c).registros, [{ cuenta: "ruth", hora: 9, comando: "mail", minutos: 12 }, { cuenta: "hunter", hora: 2, comando: "buscar nuclear", minutos: 18 }, { cuenta: "kessler", hora: 10, comando: "imprimir informe", minutos: 3 }, { cuenta: "hunter", hora: 3, comando: "buscar SDI", minutos: 25 }, { cuenta: "hunter", hora: 3, comando: "buscar NORAD", minutos: 31 }]).slice(0, 8);
