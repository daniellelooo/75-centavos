// Piezas que comparten las escenas de los actos 4 a 6: puertas, nodos, cajas, fichas y plaquitas que voltean.
import { Bench, rbox, rcyl, THREE, tube, turned, type Label, type LabelStyle, type V3 } from "./b-taller";

export { dos } from "./b-taller";
export const LATON = "#c9973f", ROJO = "#b5332c", VERDE = "#3f8f5a", CREMA = "#e9dfc6", TINTA = "#2c2a33", AZUL = "#2f6f73", HUMO = "#26221f";
export const LUZ = { si: "#54e08a", no: "#ff4a32", espera: "#ffb13b" };

/** Tarjeta de cartulina con canto, de pie sobre su borde inferior. */
export function card(b: Bench, text: string, w: number, h: number, p: V3, o: LabelStyle = {}, parent: THREE.Object3D = b.top) {
  const g = b.make((k, m) => k.add(rbox(w + 0.016, h + 0.016, 0.014, 0.006), m.mate, o.border ?? "#cbb98f", { p: [0, h / 2, 0] }), p, parent);
  return Object.assign(g, { label: b.label(text, w, h, [0, h / 2, 0.0085], o, g) });
}
/** Voltea una plaquita y cambia lo que dice. */
export async function flip(b: Bench, l: Label, text: string, o?: LabelStyle, secs = 0.22) {
  let hecho = false; b.c.snd.tecla();
  await b.c.tween(secs, (k) => { if (k >= 0.5 && !hecho) { hecho = true; l.set(text, o); } l.mesh.scale.y = Math.max(0.03, Math.abs(1 - 2 * k)); });
}
/** Contador de plaquitas en un mueblecito, con su nombre grabado. */
export function counter(b: Bench, name: string, value: string, p: V3, w = 0.42, h = 0.24, parent: THREE.Object3D = b.top) {
  const g = b.make((k, m) => {
    k.add(rbox(w + 0.09, h + 0.2, 0.2, 0.03, 3), m.madera, "#7b4c2a", { p: [0, (h + 0.2) / 2, 0] });
    k.add(rbox(w + 0.03, h + 0.03, 0.02, 0.008), m.metal, LATON, { p: [0, h / 2 + 0.14, 0.098] });
    k.add(rbox(w + 0.13, 0.03, 0.24, 0.01), m.madera, "#5d3820", { p: [0, 0.015, 0] });
  }, p, parent);
  b.label(name, w * 0.9, 0.095, [0, 0.077, 0.103], { bg: "#c9973f", fg: "#3a220c", size: 0.8 }, g);
  return Object.assign(g, { value: b.label(value, w, h, [0, h / 2 + 0.14, 0.112], { bg: "#211d1b", fg: "#fff1cf", size: 0.8 }, g) });
}
/** Puerta con marco, hoja que gira y luz detrás. */
export function door(b: Bench, name: string, p: V3, w: number, h: number, ry = 0, color = AZUL) {
  const e = h * 0.05, g = b.make((k, m) => {
    for (const s of [-1, 1]) k.add(rbox(e * 1.6, h + e, e * 2.4, 0.008), m.madera, "#7b4c2a", { p: [s * (w / 2 + e * 0.8), (h + e) / 2, 0] });
    k.add(rbox(w + e * 4.6, e * 1.8, e * 3, 0.008), m.madera, "#8c5a33", { p: [0, h + e * 0.9, 0] });
    k.add(rbox(w + e * 4.6, e * 0.7, e * 4, 0.006), m.madera, "#5d3820", { p: [0, e * 0.35, 0] });
  }, p); g.rotation.y = ry;
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: "#2a1408", emissive: "#ff9a3c", emissiveIntensity: 0.05 }));
  glow.position.set(0, h / 2 + e * 0.35, -e); g.add(glow);
  const leaf = new THREE.Group(); leaf.position.set(-w / 2, e * 0.7, 0); g.add(leaf);
  b.make((k, m) => {
    k.add(rbox(w * 0.98, h * 0.97, e * 0.8, 0.006), m.pintura, color, { p: [w / 2, h * 0.485, 0] });
    for (const y of [0.27, 0.71]) k.add(rbox(w * 0.68, h * 0.34, e * 0.4, 0.006), m.pintura, new THREE.Color(color).multiplyScalar(0.78).getStyle(), { p: [w / 2, h * y, e * 0.3] });
    k.add(new THREE.SphereGeometry(h * 0.032, 16, 12), m.metal, LATON, { p: [w * 0.87, h * 0.48, e * 0.8] });
  }, [0, 0, 0], leaf);
  const lamp = b.lamp([0, h + e * 3.1, 0], h * 0.055, g);
  b.label(name, Math.min(w * 1.68, w + 0.17), Math.max(0.085, h * 0.13), [0, -h * 0.1 - 0.012, 0.162], { bg: CREMA, size: 0.72 }, g);
  return { g, leaf, lamp, glow: (k: number) => (glow.material.emissiveIntensity = 0.05 + k * 2.2), swing: (k: number) => (leaf.rotation.y = -k * 1.25) };
}
export type Door = ReturnType<typeof door>;

/** Nodo de la red: base de latón, antena y dos casillas para sus datos. */
export function node(b: Bench, p: V3, nombre = "", ciudad = "") {
  const g = b.make((k, m) => {
    k.add(rbox(0.44, 0.05, 0.24, 0.02, 3), m.metal, LATON, { p: [0, 0.025, 0] }); k.add(rbox(0.4, 0.27, 0.13, 0.03, 3), m.pintura, AZUL, { p: [0, 0.18, 0] });
    k.add(rcyl(0.012, 0.007, 0.13, 0.003, 12), m.metal, LATON, { p: [0.13, 0.31, 0] }); k.add(new THREE.SphereGeometry(0.02, 14, 12), m.pintura, ROJO, { p: [0.13, 0.45, 0] });
  }, p);
  const st = { bg: CREMA, size: 0.72 };
  return { g, nombre: b.label(nombre, 0.35, 0.11, [0, 0.245, 0.07], st, g), ciudad: b.label(ciudad, 0.35, 0.1, [0, 0.12, 0.07], { ...st, bg: "#f2d9a0" }, g) };
}
/** Cajón abierto por delante y por arriba. */
export const crate = (b: Bench, w: number, h: number, d: number, p: V3, color = "#a8713f", front = 0.07) => b.make((k, m) => {
  const t = 0.028; k.add(rbox(w, t, d, 0.008), m.madera, color, { p: [0, t / 2, 0] }); k.add(rbox(w, h, t, 0.008), m.madera, color, { p: [0, h / 2, -d / 2 + t / 2] });
  for (const s of [-1, 1]) k.add(rbox(t, h, d, 0.008), m.madera, color, { p: [s * (w / 2 - t / 2), h / 2, 0] });
  k.add(rbox(w, front, t, 0.008), m.madera, color, { p: [0, front / 2, d / 2 - t / 2] });
}, p);
/** Campana de vidrio sobre peana. */
export function dome(b: Bench, r: number, h: number, p: V3) {
  const g = b.make((k, m) => { k.add(rcyl(r * 1.16, r * 1.1, 0.05, 0.015, 40), m.madera, "#5d3820"); k.add(rcyl(r * 1.02, r * 1.02, 0.015, 0.004, 40), m.metal, LATON, { p: [0, 0.05, 0] }); }, p);
  const v = new THREE.Mesh(turned([[r, 0.06], [r, h * 0.62], [r * 0.93, h * 0.78], [r * 0.7, h * 0.93], [r * 0.35, h * 0.99], [0, h]], 44), b.mat.vidrio); v.renderOrder = 3; g.add(v);
  b.make((k, m) => k.add(new THREE.SphereGeometry(0.022, 16, 12), m.metal, LATON), [0, h + 0.015, 0], g);
  return g;
}
export const cable = (b: Bench, pts: V3[], color = HUMO, r = 0.012) => b.make((k, m) => k.add(tube(pts, r, 40, 10), m.pintura, color));
/** Último número que imprimió el programa, o el de reserva. */
export const numero = (logs: string[], d: number) => { for (let i = logs.length - 1; i >= 0; i--) { const m = /-?\d+/.exec(String(logs[i])); if (m) return +m[0]; } return d; };
