// Las centrales de la ruta, modeladas como edificios de maqueta ferroviaria. Miden medio palmo.
import * as THREE from "three";
import { Kit, plate, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";

export type Kind = "laboratorio" | "central" | "costa" | "satelite" | "alemania" | "bremen" | "bloque" | "berlin";
export type Glow = "apagada" | "ambar" | "roja" | "gris" | "verde";
const GLOW: Record<Glow, [string, number]> = { apagada: ["#5b4630", 0.5], ambar: ["#ffb347", 3.4], roja: ["#ff3a22", 4.2], gris: ["#5c6675", 0.45], verde: ["#62f08a", 3] };

export interface Mats { pintura: THREE.Material; mate: THREE.Material; madera: THREE.Material; metal: THREE.Material }
export interface Station {
  root: THREE.Group;
  /** Punta de la antena, donde se engancha la línea (en el mundo). */
  tip: THREE.Vector3;
  set(g: Glow): void;
  update(dt: number, t: number): void;
  /** Solo acto 6: la puerta trasera. 0 abierta, 1 cerrada. */
  door: { close: number; mesh: THREE.Group } | null;
}

export function station(kind: Kind, mats: Mats, o: { dark?: boolean; door?: boolean; snow?: number; base?: boolean } = {}): Station {
  const root = new THREE.Group(), k = new Kit(), spin: THREE.Object3D[] = [];
  const win = new THREE.MeshStandardMaterial({ vertexColors: true, color: "#1a1208", emissive: "#5b4630", emissiveIntensity: 0.5, roughness: 0.4 });
  const lamp = new THREE.MeshStandardMaterial({ vertexColors: true, color: "#201408", emissive: "#5b4630", emissiveIntensity: 0.5, roughness: 0.3 });
  const { pintura: P, mate: M, madera: W, metal: X } = mats, tint = (c: string) => (o.dark ? "#" + new THREE.Color(c).multiplyScalar(0.4).lerp(new THREE.Color("#3a4260"), 0.55).getHexString() : c);
  const box = (w: number, h: number, d: number, c: string, p: V3, m: THREE.Material = M, r = 0.008) => k.add(rbox(w, h, d, r), m, tint(c), { p: [p[0], p[1] + h / 2, p[2]] });
  const window_ = (x: number, y: number, z: number, w = 0.04, h = 0.055, ry = 0) => k.at({ p: [x, y, z], r: [0, ry, 0] }, () => { k.add(rbox(w + 0.016, h + 0.016, 0.01, 0.003, 1), M, tint("#efe6d2")); k.add(rbox(w, h, 0.014, 0.003, 1), win, "#ffffff"); });
  /** Tejado a dos aguas, con el caballete a lo largo de z. */
  const roof = (w: number, h: number, d: number, c: string, p: V3) => { k.add(plate([[-w / 2, 0], [w / 2, 0], [0, h]], d - 0.012, 0.006), M, tint(c), { p: [p[0], p[1], p[2] - d / 2 + 0.006] }); if (o.snow) k.add(plate([[-w / 2, 0.012], [0, h + 0.014], [w / 2, 0.012], [w / 2 - 0.02, 0.03], [0, h + 0.036], [-w / 2 + 0.02, 0.03]], d - 0.02, 0.006), M, "#f4f7fb", { p: [p[0], p[1], p[2] - d / 2 + 0.01] }); };
  const cap = (w: number, d: number, p: V3) => { if (o.snow) k.add(rbox(w, 0.026, d, 0.012), M, "#f4f7fb", { p: [p[0], p[1] + 0.01, p[2]] }); };
  const pine = (x: number, z: number, s = 1) => { if (!(o.door && z > 0.1 && Math.abs(x) < 0.3)) k.at({ p: [x, 0.02, z], s }, () => { k.add(rcyl(0.012, 0.01, 0.05), M, "#5a3a22"); for (let i = 0; i < 3; i++) k.add(turned([[0.075 - i * 0.017, 0], [0.066 - i * 0.017, 0.012], [0.006, 0.1]], 11), M, o.snow ? ["#5d7a63", "#a9bdb0", "#eef4f3"][i] : ["#2f5a3a", "#39694a", "#4a7d57"][i], { p: [0, 0.035 + i * 0.05, 0] }); }); };
  /** Parábola que mira hacia un ángulo. */
  const dish = (p: V3, r: number, ry: number, tiltX: number) => {
    const g = new THREE.Group(), q = new Kit(); q.at({ r: [Math.PI / 2 - tiltX, 0, 0] }, () => {
      const prof: [number, number][] = []; for (let i = 0; i <= 8; i++) { const a = (i / 8) * r; prof.push([a, (a * a) / (r * 2.4)]); } for (let i = 8; i >= 0; i--) { const a = (i / 8) * r; prof.push([a, (a * a) / (r * 2.4) - 0.008]); }
      q.add(turned(prof, 30), P, tint("#f1ebdd")); for (let i = 0; i < 3; i++) { const a = i * 2.094; q.add(tube([[Math.cos(a) * r * 0.8, r * 0.28, Math.sin(a) * r * 0.8], [0, r * 0.72, 0]], 0.004, 4, 5), X, "#c9c2b0"); } q.add(new THREE.SphereGeometry(r * 0.09, 12, 8), lamp, "#ffffff", { p: [0, r * 0.74, 0] });
    }); g.add(q.build()); g.position.set(...p); g.rotation.y = ry; root.add(g); spin.push(g);
    k.add(rcyl(0.022, 0.014, p[1] > 0.2 ? 0.1 : p[1]), X, "#a7a294", { p: [p[0], Math.max(0, p[1] - 0.1), p[2]] });
  };
  let tip: V3 = [0, 0.6, 0];

  if (o.base !== false && kind !== "satelite") { // peana de latón
    k.add(rcyl(0.47, 0.455, 0.045, 0.012, 48), W, "#6b4228", { p: [0, -0.035, 0] }); k.add(rcyl(0.45, 0.445, 0.02, 0.006, 48), M, o.dark ? "#4a516b" : o.snow ? "#e8eef2" : "#77885c", { p: [0, 0.002, 0] });
    k.add(new THREE.TorusGeometry(0.462, 0.0085, 8, 56), X, "#c79a45", { p: [0, 0.004, 0], r: [Math.PI / 2, 0, 0] });
  }
  if (kind === "laboratorio") {
    box(0.42, 0.17, 0.24, "#d9c8a4", [-0.08, 0.02, -0.06]); box(0.45, 0.02, 0.27, "#8c3b27", [-0.08, 0.19, -0.06]); cap(0.44, 0.26, [-0.08, 0.215, -0.06]);
    for (let i = 0; i < 5; i++) { window_(-0.24 + i * 0.08, 0.14, 0.063, 0.036, 0.05); window_(-0.24 + i * 0.08, 0.06, 0.063, 0.036, 0.032); }
    k.add(rcyl(0.115, 0.11, 0.2, 0.008, 36), M, tint("#efe6d2"), { p: [0.24, 0.02, 0] }); k.add(new THREE.SphereGeometry(0.115, 30, 16, 0, Math.PI * 2, 0, Math.PI / 2), P, tint("#f4f0e4"), { p: [0.24, 0.22, 0] });
    k.add(rbox(0.035, 0.12, 0.05, 0.006), win, "#ffffff", { p: [0.215, 0.29, 0.082], r: [-0.75, -0.2, 0] }); k.add(rcyl(0.024, 0.02, 0.1), X, "#c79a45", { p: [0.215, 0.27, 0.05], r: [0.75, 0, 0] });
    k.add(tube([[-0.2, 0.2, -0.08], [-0.2, 0.5, -0.08]], 0.007, 4, 6), X, "#c9c2b0"); tip = [-0.2, 0.52, -0.08];
    pine(0.02, 0.24, 1.1); pine(-0.32, 0.16, 0.9); pine(0.13, 0.31, 0.75); pine(-0.36, -0.1, 1.25); pine(0.35, -0.2, 1.05);
  } else if (kind === "central") { // casa de muñecas: sin fachada, con los bastidores a la vista
    box(0.56, 0.03, 0.34, "#8a8377", [0, 0.02, -0.04]); box(0.56, 0.34, 0.03, "#a24a32", [0, 0.05, -0.2]); box(0.03, 0.34, 0.33, "#a24a32", [-0.265, 0.05, -0.04]); box(0.03, 0.34, 0.33, "#a24a32", [0.265, 0.05, -0.04]);
    box(0.6, 0.035, 0.38, "#4b4a50", [0, 0.39, -0.04]); cap(0.58, 0.36, [0, 0.43, -0.04]); box(0.5, 0.012, 0.28, "#c9b98f", [0, 0.05, -0.04]);
    for (let i = 0; i < 4; i++) { const x = -0.18 + i * 0.12; box(0.1, 0.27, 0.09, ["#3f5a6b", "#46616f"][i % 2], [x, 0.06, -0.12], P); for (let r = 0; r < 6; r++) for (let q = 0; q < 4; q++) if (rnd() < 0.72) k.add(rbox(0.012, 0.012, 0.008, 0.003, 1), lamp, "#ffffff", { p: [x - 0.032 + q * 0.021, 0.095 + r * 0.041, -0.073] }); }
    for (let i = 0; i < 9; i++) { const a = rnd(-0.2, 0.2), b = rnd(-0.2, 0.2); k.add(tube([[a, rnd(0.12, 0.3), -0.068], [(a + b) / 2, rnd(0.08, 0.2), -0.02], [b, rnd(0.12, 0.3), -0.068]], 0.0035, 12, 5), P, ["#c0261f", "#e2b23a", "#2f5a8a"][i % 3]); }
    box(0.2, 0.09, 0.07, "#7a5232", [0.1, 0.06, 0.06], W); k.add(rcyl(0.02, 0.02, 0.05), M, "#7a3b2a", { p: [-0.05, 0.06, 0.06] });
    for (const s of [-1, 1]) for (const z of [-1, 1]) k.add(tube([[s * 0.06, 0.42, -0.04 + z * 0.06], [s * 0.012, 0.86, -0.04 + z * 0.012]], 0.0055, 4, 6), X, "#b5332c");
    for (let i = 0; i < 4; i++) { const y = 0.47 + i * 0.1, r = 0.055 - i * 0.012; k.add(tube([[-r, y, -0.04 - r], [r, y, -0.04 - r], [r, y, -0.04 + r], [-r, y, -0.04 + r], [-r, y, -0.04 - r]], 0.004, 20, 5), X, "#efe6d2"); }
    tip = [0, 0.88, -0.04]; k.add(new THREE.SphereGeometry(0.02, 14, 10), lamp, "#ffffff", { p: tip });
    pine(-0.36, 0.14, 0.85); pine(0.37, 0.12, 0.7);
  } else if (kind === "costa") {
    box(0.44, 0.03, 0.3, "#cfc7b6", [-0.06, 0.02, -0.04]); box(0.4, 0.19, 0.22, "#f1ebdd", [-0.06, 0.05, -0.06]); for (let i = 0; i < 6; i++) k.add(rcyl(0.014, 0.012, 0.17, 0.004, 12), M, tint("#fffaf0"), { p: [-0.21 + i * 0.06, 0.05, 0.075] });
    box(0.42, 0.03, 0.27, "#e4dcc9", [-0.06, 0.22, -0.04]); k.add(plate([[-0.19, 0], [0.19, 0], [0, 0.07]], 0.03), M, tint("#f1ebdd"), { p: [-0.06, 0.25, 0.06] }); for (let i = 0; i < 5; i++) window_(-0.18 + i * 0.06, 0.13, 0.052, 0.026, 0.09);
    k.add(rcyl(0.085, 0.08, 0.07, 0.008, 30), M, tint("#f1ebdd"), { p: [-0.06, 0.25, -0.07] }); k.add(turned([[0.088, 0], [0.084, 0.04], [0.06, 0.085], [0.02, 0.11], [0.012, 0.15], [0, 0.155]], 30), P, tint("#6fa08c"), { p: [-0.06, 0.32, -0.07] }); k.add(new THREE.SphereGeometry(0.014, 12, 8), lamp, "#ffffff", { p: [-0.06, 0.485, -0.07] });
    dish([0.27, 0.27, 0.04], 0.15, 0.95, 0.85); tip = [0.33, 0.37, 0.07]; box(0.1, 0.06, 0.1, "#a24a32", [0.27, 0.02, 0.04]); pine(-0.36, 0.14, 0.8); pine(0.08, 0.32, 0.75);
  } else if (kind === "satelite") {
    k.add(rbox(0.2, 0.22, 0.2, 0.02), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.32 }), "#e0ac4a"); for (const s of [-1, 1]) { k.add(tube([[s * 0.1, 0, 0], [s * 0.2, 0, 0]], 0.01, 3, 6), X, "#c9c2b0"); for (let i = 0; i < 3; i++) { k.add(rbox(0.15, 0.2, 0.012, 0.004), P, "#1f3f86", { p: [s * (0.27 + i * 0.16), 0, 0], r: [-0.35, 0, 0] }); for (const u of [-1, 0, 1]) k.add(rbox(0.004, 0.19, 0.015, 0.001, 1), X, "#9fb4dd", { p: [s * (0.27 + i * 0.16) + u * 0.045, 0, 0.001], r: [-0.35, 0, 0] }); } }
    for (const z of [-1, 1]) for (const x of [-1, 1]) k.add(new THREE.SphereGeometry(0.013, 10, 8), lamp, "#ffffff", { p: [x * 0.07, 0.07, z * 0.104] });
    dish([-0.03, -0.14, 0.05], 0.12, -1.25, -0.9); dish([0.06, -0.14, 0.05], 0.1, 1.25, -0.9); tip = [0, -0.2, 0.03]; k.add(tube([[0, 0.1, 0], [0, 0.16, 0]], 0.012, 3, 6), X, "#c79a45");
  } else if (kind === "alemania") {
    for (const [x, z, c, r] of [[-0.24, 0.06, "#f1e6cc", "#9c3f28"], [-0.04, -0.12, "#e9d6a8", "#7d3524"], [0.02, 0.18, "#f1e6cc", "#8c3b27"]] as [number, number, string, string][]) {
      box(0.17, 0.14, 0.17, c, [x, 0.02, z]); roof(0.2, 0.13, 0.19, r, [x, 0.16, z]); for (const u of [-1, 0, 1]) box(0.01, 0.14, 0.006, "#4b2c1a", [x + u * 0.075, 0.02, z + 0.088]); box(0.16, 0.01, 0.006, "#4b2c1a", [x, 0.09, z + 0.088]); for (const u of [-1, 1]) window_(x + u * 0.037, 0.125, z + 0.088, 0.03, 0.036);
    }
    k.add(turned([[0.045, 0], [0.026, 0.1], [0.018, 0.5], [0.012, 0.5], [0.012, 0.52]], 20), M, tint("#ded7c8"), { p: [0.26, 0.02, -0.08] }); k.add(turned([[0.02, 0], [0.075, 0.025], [0.08, 0.05], [0.05, 0.07], [0.02, 0.085]], 26), P, tint("#c9c2b0"), { p: [0.26, 0.45, -0.08] }); k.add(new THREE.TorusGeometry(0.077, 0.006, 6, 30), lamp, "#ffffff", { p: [0.26, 0.485, -0.08], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.008, 0.004, 0.24), X, "#b5332c", { p: [0.26, 0.53, -0.08] });
    tip = [0.26, 0.78, -0.08]; dish([0.22, 0.17, 0.2], 0.1, -0.95, 0.85); pine(-0.36, -0.12, 0.8);
  } else if (kind === "bremen") {
    for (let i = 0; i < 3; i++) { const x = -0.22 + i * 0.19, h = [0.2, 0.26, 0.19][i], c = ["#a24a32", "#8c3b27", "#b5614a"][i]; box(0.17, h, 0.24, c, [x, 0.02, -0.04]); roof(0.17, 0.12, 0.22, "#4b3a34", [x, h + 0.02, -0.05]); for (let s = 0; s < 4; s++) box(0.17 - s * 0.042, 0.034, 0.025, c, [x, h + 0.02 + s * 0.034, 0.072]); for (const u of [-1, 1]) for (let r = 0; r < 3; r++) window_(x + u * 0.038, 0.06 + r * 0.065, 0.083, 0.028, 0.04); }
    k.add(rbox(0.09, 0.42, 0.09, 0.006), M, tint("#a24a32"), { p: [0.32, 0.23, -0.1] }); k.add(turned([[0.066, 0], [0.05, 0.06], [0.015, 0.16], [0.004, 0.26]], 8), P, tint("#6fa08c"), { p: [0.32, 0.44, -0.1] }); window_(0.32, 0.36, -0.052, 0.034, 0.05); tip = [0.32, 0.7, -0.1]; pine(0.3, 0.2, 0.75); pine(-0.32, 0.22, 0.65);
  } else if (kind === "bloque") { // el apartamento
    box(0.34, 0.5, 0.24, "#b7ab95", [0, 0.02, -0.05]); box(0.36, 0.025, 0.26, "#5d5a58", [0, 0.52, -0.05]); cap(0.35, 0.25, [0, 0.55, -0.05]); const dim = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 });
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { const x = -0.12 + q * 0.08, y = 0.1 + r * 0.115, on = r === 3 && q === 2; if (on) window_(x, y, 0.073, 0.046, 0.06); else k.at({ p: [x, y, 0.073] }, () => { k.add(rbox(0.056, 0.07, 0.01, 0.003, 1), M, tint("#efe6d2")); k.add(rbox(0.044, 0.058, 0.014, 0.003, 1), dim, rnd() < 0.3 ? "#5d4a2e" : "#232a3a"); }); if (q > 1) box(0.066, 0.02, 0.035, "#8a8377", [x, y - 0.05, 0.09]); }
    box(0.05, 0.08, 0.012, "#4b2c1a", [-0.04, 0.02, 0.072]); k.add(tube([[-0.1, 0.54, -0.08], [-0.1, 0.72, -0.08]], 0.005, 3, 5), X, "#c9c2b0"); for (let i = 0; i < 4; i++) k.add(tube([[-0.15 + i * 0.008, 0.61 + i * 0.028, -0.08], [-0.05 - i * 0.008, 0.61 + i * 0.028, -0.08]], 0.0035, 3, 5), X, "#c9c2b0"); tip = [-0.1, 0.73, -0.08];
    if (!o.dark) { pine(0.32, 0.1, 0.8); pine(-0.3, 0.2, 0.7); } box(0.1, 0.045, 0.05, "#3f5a6b", [0.13, 0.03, 0.27], P, 0.014); box(0.055, 0.035, 0.044, "#232a3a", [0.125, 0.07, 0.27], P, 0.012);
  } else {
    for (const [x, z, h] of [[-0.24, 0.0, 0.3], [-0.05, -0.18, 0.38]] as V3[]) { box(0.16, h, 0.13, "#8f9193", [x, 0.02, z]); cap(0.15, 0.12, [x, h + 0.03, z]); for (let r = 0; r < 5; r++) for (let q = 0; q < 3; q++) if (rnd() < 0.6) window_(x - 0.045 + q * 0.045, 0.07 + r * 0.055, z + 0.068, 0.024, 0.026); }
    k.add(turned([[0.06, 0], [0.028, 0.08], [0.018, 0.52], [0.014, 0.53]], 22), M, "#d4d4d0", { p: [0.17, 0.02, -0.04] }); k.add(new THREE.SphereGeometry(0.075, 28, 18), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.95, roughness: 0.25 }), "#c5ccd2", { p: [0.17, 0.57, -0.04] }); k.add(new THREE.TorusGeometry(0.0755, 0.006, 6, 30), lamp, "#ffffff", { p: [0.17, 0.57, -0.04], r: [Math.PI / 2, 0, 0] });
    for (let i = 0; i < 3; i++) k.add(rcyl(0.01 - i * 0.003, 0.008 - i * 0.003, 0.1), M, i % 2 ? "#f1ebdd" : "#b5332c", { p: [0.17, 0.64 + i * 0.095, -0.04] }); tip = [0.17, 0.93, -0.04];
    for (let i = 0; i < 7; i++) box(0.085, 0.09, 0.02, "#b9b6ae", [-0.27 + i * 0.09, 0.02, 0.28 - Math.abs(i - 3) * 0.018]); // el muro
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4 - i; j++) k.add(rcyl(0.032, 0.032, 0.013, 0.003, 20), X, "#e2b23a", { p: [0.02 + i * 0.07, 0.02 + j * 0.0135, 0.17 + (i % 2) * 0.03], r: [0, 0, 0] }); // pagos
  }
  root.add(k.build());

  let door: Station["door"] = null;
  if (o.door && kind !== "satelite") { // la puerta trasera, abierta y con luz dentro
    const mesh = new THREE.Group(), dk = new Kit(); dk.add(rbox(0.13, 0.22, 0.014, 0.004), P, "#7a2a20", { p: [0.065, 0.11, 0] }); dk.add(new THREE.SphereGeometry(0.011, 10, 8), X, "#e2b23a", { p: [0.112, 0.1, 0.014] }); mesh.add(dk.build());
    const f = new Kit(); f.add(rbox(0.17, 0.25, 0.05, 0.006), W, "#5d3821", { p: [0, 0.125, 0] }); f.add(rbox(0.132, 0.222, 0.052, 0.003), win, "#ffffff", { p: [0, 0.112, 0.002] });
    const g = new THREE.Group(); g.add(f.build(), mesh); mesh.position.set(-0.066, 0, 0.032); g.position.set(0.02, 0.02, 0.2); g.scale.setScalar(1.45); root.add(g); door = { close: 0, mesh };
  }
  let state: Glow = "apagada"; const base = new THREE.Color();
  const st: Station = {
    root, tip: new THREE.Vector3(...tip), door,
    set(g) { state = g; for (const m of [win, lamp]) m.emissive.set(GLOW[g][0]); },
    update(dt, t) {
      base.set(GLOW[state][0]); const i = GLOW[state][1];
      win.emissiveIntensity = i * (state === "roja" ? 0.8 + 0.2 * Math.sin(t * 6) : 1); lamp.emissiveIntensity = i * (state === "ambar" ? 0.75 + 0.35 * Math.sin(t * 9) : 1);
      if (door) { const want = -1.9 * (1 - door.close); door.mesh.rotation.y += (want - door.mesh.rotation.y) * Math.min(1, dt * 14); }
    },
  };
  return st;
}
