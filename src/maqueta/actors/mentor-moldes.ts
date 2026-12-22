// Los mentores: Margarita, Gus y Rochy. Mismo esqueleto y mismas manos que los demás (figure.ts);
// aquí solo está lo que los hace ser ellos. Rasgos y colores de tools/art/portraits.py.
import * as THREE from "three";
import { loft, plate, rbox, tube, turned, type V3 } from "../engine/build";
import { canvasTex } from "../engine/textures";

export type Mentor = "margarita" | "gus" | "rochy";
/** Herramientas de figure.ts para tallar pelo y ropa. */
export interface Tallado {
  add(parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p?: V3, r?: V3): THREE.Mesh;
  at(a: number, e: number, k: number): V3;
  paint(color: string, o?: THREE.MeshPhysicalMaterialParameters): THREE.MeshPhysicalMaterial;
  lock(points: V3[], width: number, thick: number, tip?: number, seg?: number): THREE.BufferGeometry;
  hairCap(hairline: (a: number) => number, thick: number, grooves: number, part?: number): THREE.BufferGeometry;
  strap(points: V3[], widths: number[], thick: number, seg?: number): THREE.BufferGeometry;
  drape(on: THREE.Mesh, path: [x: number, v: number, side: "f" | "t" | "b"][], lift: number): V3[];
  headShape(f: (d: THREE.Vector3) => number): THREE.BufferGeometry;
  glasses(color: string, e: number, w: number, h: number, r: number): void;
  collar(m: THREE.Material, w: number, z: number): void;
  /** Ceja de bulto que se mueve con el ánimo. */
  brow(s: 1 | -1, fill: (g: THREE.Group) => void): void;
  skin: THREE.Material;
}
export interface Molde {
  box: number; sx: number; tone: string; inner: string;
  ear: number; earX: number; nose: V3; ala: boolean;
  /** Cuánto hay que apartar las manos del cuerpo por la barriga. */
  barriga: number; hand: number; neck: number; legX: number; pesado: boolean;
  manga: { color: string; w: number; larga: boolean; borde: string; tela?: () => THREE.Texture };
  reloj: string | null; pantalon: { color: string; w: number } | null; medias: string; zapato: string; cordon: string; taza: string;
  pelo(H: THREE.Group, t: Tallado): void;
  tronco(torso: THREE.Group, t: Tallado): void;
}

const franela = (x: number, y: number) => {
  const t = canvasTex(256, 256, (c) => {
    c.fillStyle = "#b8392f"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "rgba(40,24,38,.86)"; c.fillRect(0, 60, 256, 62); c.fillRect(0, 188, 256, 62);
    c.fillStyle = "rgba(60,20,34,.5)"; c.fillRect(34, 0, 44, 256); c.fillRect(162, 0, 44, 256);
    c.fillStyle = "rgba(246,214,170,.42)"; for (const k of [20, 148]) { c.fillRect(k, 0, 5, 256); c.fillRect(0, k, 256, 5); }
    c.globalAlpha = 0.07; for (let i = 0; i < 256; i += 3) { c.fillStyle = i % 2 ? "#000" : "#fff"; c.fillRect(0, i, 256, 1.5); c.fillRect(i, 0, 1.5, 256); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t;
};
const boton = () => turned([[0, 0], [0.0095, 0], [0.0095, 0.004], [0, 0.006]], 12);

export const MENTORES: Record<Mentor, Molde> = {
  margarita: {
    box: -0.5, sx: 0.172, tone: "#f3cba8", inner: "#dc9c7c", ear: 0.9, earX: 0.33, nose: [0.9, 0.78, 1.05], ala: false,
    barriga: 0, hand: 0.92, neck: 0, legX: 0.072, pesado: false,
    manga: { color: "#8a5cb0", w: 0.94, larga: true, borde: "#6d4594" },
    reloj: null, pantalon: null, medias: "#d9c3b4", zapato: "#5a3550", cordon: "#d9a63a", taza: "#efe6cf",
    pelo(H, { add, at, paint, lock, hairCap }) {
      const plata = paint("#dcdce6", { roughness: 0.46, clearcoat: 0.3, side: THREE.DoubleSide }), sombra = paint("#bcbccb", { roughness: 0.5, clearcoat: 0.25, side: THREE.DoubleSide }), oro = paint("#f4c02a", { metalness: 0.75, roughness: 0.25 });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 1.0 ? 0.32 : f < 1.5 ? 0.02 : -0.78; }, 0.14, 19), plata);
      // flequillo recto, algo dentado
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4, a = u * 0.98, o = (r: number, y: number): V3 => [Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 0.97];
        add(H, lock([o(0.16, 0.362), o(0.3, 0.3), o(0.364, 0.2), o(0.369, 0.118 + (i % 2) * 0.016 - Math.abs(u) * 0.02)], 0.055, 0.024, 0.7), i % 4 === 1 ? sombra : plata);
      }
      // melena: dos cortinas por delante de los hombros y una capa larga por la espalda
      for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
        const a = s * (1.12 + k * 0.23), o = (r: number, y: number, z = 0): V3 => [Math.sin(a) * r, y, Math.cos(a) * r * 0.97 + z];
        add(H, lock([o(0.24, 0.33), o(0.375, 0.2), o(0.396, 0.0), o(0.376, -0.2), o(0.352, -0.37, 0.015), o(0.318, -0.53 - (k % 2) * 0.035, 0.03)], 0.062, 0.03, 0.42, 16), k % 3 === 2 ? sombra : plata);
      }
      for (const capa of [0, 1]) for (let k = 0; k < 9 - capa; k++) {
        const a = Math.PI + (k - 4 + capa * 0.5) * 0.3, o = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r * 0.94];
        add(H, lock([o(0.26, 0.29), o(0.39, 0.12), o(0.4 - capa * 0.02, -0.12), o(0.35 - capa * 0.03, -0.34), o(0.3 - capa * 0.02, -0.52), o(0.285, -0.66 - (k % 2) * 0.035 + capa * 0.04)], 0.074, 0.034, 0.4, 16), (k + capa) % 3 === 1 ? sombra : plata);
      }
      for (const s of [-1, 1]) add(H, new THREE.SphereGeometry(0.0165, 14, 10), oro, at(s * 0.98, -0.42, 1.045));
    },
    tronco(torso, { add, paint, drape, strap }) {
      const lana = paint("#8a5cb0", { roughness: 0.9, clearcoat: 0, sheen: 0.7, sheenColor: new THREE.Color("#e3bdf5") }), canto = paint("#6d4594", { roughness: 0.9, clearcoat: 0 }), blusa = paint("#f4ecd8", { roughness: 0.72, clearcoat: 0.1 }), falda = paint("#4b3a63", { roughness: 0.85, clearcoat: 0.05 }), oro = paint("#d9a63a", { metalness: 0.8, roughness: 0.28 }), nacar = paint("#fff4dc", { roughness: 0.25, clearcoat: 1 });
      const f = add(torso, loft([{ y: 0.16, rx: 0.17, rz: 0.14 }, { y: 0.15, rx: 0.214, rz: 0.182 }, { y: 0.17, rx: 0.219, rz: 0.187 }, { y: 0.29, rx: 0.186, rz: 0.15 }, { y: 0.335, rx: 0.17, rz: 0.134 }, { y: 0.4, rx: 0.14, rz: 0.11 }], 24, 56), falda), p = f.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const k = 1 + 0.028 * Math.sin(Math.atan2(p.getX(i), p.getZ(i)) * 14) * Math.min(1, (0.44 - p.getY(i)) * 5); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } f.geometry.computeVertexNormals(); // tablas de la falda
      const cuerpo = add(torso, loft([{ y: 0.315, rx: 0.16, rz: 0.126, n: 2.4 }, { y: 0.318, rx: 0.19, rz: 0.155, n: 2.4 }, { y: 0.38, rx: 0.183, rz: 0.148, n: 2.4 }, { y: 0.52, rx: 0.168, rz: 0.134, n: 2.4 }, { y: 0.68, rx: 0.176, rz: 0.134, n: 2.4 }, { y: 0.78, rx: 0.18, rz: 0.124, n: 2.4 }, { y: 0.832, rx: 0.128, rz: 0.096, n: 2.2 }, { y: 0.858, rx: 0.075, rz: 0.074 }], 32, 44), lana);
      const pico = add(torso, plate([[-0.066, 0.858], [0.066, 0.858], [0.05, 0.77], [0.008, 0.63], [-0.008, 0.63], [-0.05, 0.77]], 0.01), blusa, [0, -0.002, 0.139], [-0.045, 0, 0]);
      for (const s of [-1, 1]) add(torso, tube([[s * 0.092, 0.862, 0.035], [s * 0.082, 0.834, 0.102], [s * 0.058, 0.765, 0.139], [s * 0.022, 0.675, 0.146], [s * 0.004, 0.61, 0.145]], 0.0125, 26, 8), canto);
      add(torso, strap(drape(cuerpo, [0.62, 0.54, 0.46, 0.39, 0.34].map((y) => [0, y, "f"]), 0.004), [0.018, 0.018], 0.006), canto);
      for (let i = 0; i < 4; i++) { const q = drape(cuerpo, [[0, 0.58 - i * 0.066, "f"]], 0.009)[0]; add(torso, boton(), nacar, q, [Math.PI / 2, 0, 0]); }
      for (const s of [-1, 1]) { const q = drape(cuerpo, [[s * 0.1, 0.425, "f"]], 0)[0]; add(torso, rbox(0.07, 0.062, 0.012, 0.006), lana, q, [0, s * 0.5, 0]); add(torso, rbox(0.074, 0.014, 0.016, 0.005), canto, [q[0], q[1] + 0.03, q[2]], [0, s * 0.5, 0]); }
      const c = drape(pico, [[0.044, 0.835, "f"], [0.03, 0.795, "f"], [0, 0.765, "f"], [-0.03, 0.795, "f"], [-0.044, 0.835, "f"]], 0.004); add(torso, tube(c, 0.0034, 26, 6), oro); add(torso, new THREE.SphereGeometry(0.0115, 14, 10), oro, [0, 0.758, c[2][2] + 0.004]);
    },
  },

  gus: {
    box: 0.8, sx: 0.208, tone: "#e3a67e", inner: "#c67a58", ear: 1.3, earX: 0.366, nose: [1.4, 1.05, 1.4], ala: true,
    barriga: 0.02, hand: 1.14, neck: 0.014, legX: 0.1, pesado: true,
    manga: { color: "#ffffff", w: 1.14, larga: false, borde: "#8f2c28", tela: () => franela(3, 2) },
    reloj: "#cfcabb", pantalon: { color: "#7a6746", w: 1.14 }, medias: "", zapato: "#5c3a20", cordon: "#d8b06a", taza: "#3f5a46",
    pelo(H, { add, at, paint, lock, hairCap, headShape, brow }) {
      const cana = paint("#a89c88", { roughness: 0.62, clearcoat: 0.12, side: THREE.DoubleSide }), oscuro = paint("#877a67", { roughness: 0.66, clearcoat: 0.1, side: THREE.DoubleSide });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 1.0 ? 0.42 : f < 1.4 ? 0.12 : f < 1.75 ? 0.1 : -0.55; }, 0.08, 21), cana);
      // pelo corto peinado hacia un lado
      for (let i = 0; i < 8; i++) { const u = (i - 3.5) / 3.5, a = u * 0.98; add(H, lock([at(a * 0.5 - 0.35, 1.15, 1.06), at(a * 0.8 - 0.14, 0.86, 1.1), at(a, 0.6, 1.1), at(a + 0.1, 0.42 + (i % 2) * 0.03, 1.045)], 0.056, 0.022, 0.5), i % 3 === 1 ? oscuro : cana); }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(H, lock([at(s * (1.12 + k * 0.1), 0.42, 1.06), at(s * (1.16 + k * 0.09), 0.16, 1.07), at(s * (1.18 + k * 0.08), -0.14, 1.06), at(s * (1.16 + k * 0.06), -0.42, 1.07)], 0.04, 0.02, 0.6), k % 2 ? oscuro : cana);
      for (let k = 0; k < 9; k++) { const a = Math.PI + (k - 4) * 0.32; add(H, lock([at(a, 0.5, 1.07), at(a, 0.1, 1.09), at(a, -0.3, 1.07), at(a, -0.62 + (k % 2) * 0.05, 1.0)], 0.06, 0.022, 0.4), k % 2 ? oscuro : cana); }
      // barba cerrada: volumen con hueco para la boca y mechones por encima
      add(H, headShape((d) => {
        const a = Math.abs(Math.atan2(d.x, d.z)), linea = a < 0.55 ? -0.3 : a < 1.25 ? -0.3 + (a - 0.55) * 0.42 : 0.0, dentro = THREE.MathUtils.smoothstep(linea - d.y, -0.02, 0.1) * (1 - THREE.MathUtils.smoothstep(a, 1.32, 1.6));
        const boca = THREE.MathUtils.smoothstep(Math.hypot(d.x / 0.25, (d.y + 0.415) / 0.13), 0.86, 1.25), menton = Math.exp(-((d.y + 0.72) ** 2) * 9) * Math.exp(-(a ** 2) * 1.6);
        return 0.95 + dentro * boca * (0.105 + menton * 0.1) + dentro * boca * 0.008 * Math.sin(a * 26 + d.y * 9);
      }), cana);
      for (const s of [-1, 1]) {
        for (let k = 0; k < 7; k++) { const a = s * (0.12 + k * 0.17), e = -0.62 + k * 0.05; add(H, lock([at(a * 0.95, e + 0.02, 1.09), at(a * 1.02, e - 0.2, 1.17 - k * 0.006), at(a * 0.96, e - 0.42, 1.18 - k * 0.008), at(a * 0.8, e - 0.62, 1.12)], 0.046, 0.022, 0.4), k % 2 ? oscuro : cana); }
        for (let k = 0; k < 4; k++) { const a = s * (0.62 + k * 0.17); add(H, lock([at(a, -0.3 + k * 0.05, 1.07), at(a * 1.0, -0.48, 1.12), at(a * 0.95, -0.7, 1.13)], 0.042, 0.02, 0.4), k % 2 ? cana : oscuro); }
        // bigote que se junta con la barba
        for (let k = 0; k < 4; k++) add(H, lock([[s * (0.006 + k * 0.018), -0.094, 0.326 - k * 0.004], [s * (0.034 + k * 0.024), -0.104, 0.332 - k * 0.008], [s * (0.07 + k * 0.018), -0.128 - k * 0.006, 0.314 - k * 0.012]], 0.021, 0.016, 0.45, 12), k % 2 ? oscuro : cana);
        brow(s as 1 | -1, (g) => { for (let k = 0; k < 4; k++) add(g, lock([[s * (-0.058 + k * 0.024), -0.002, 0.012], [s * (-0.034 + k * 0.026), 0.009, 0.014 - k * 0.005], [s * (0.0 + k * 0.026), 0.009 - k * 0.004, 0.005 - k * 0.012]], 0.0165, 0.012, 0.35, 10), k % 2 ? cana : oscuro); });
      }
    },
    tronco(torso, { add, paint, drape, strap, collar, skin }) {
      const tela = paint("#ffffff", { map: franela(9, 5), roughness: 0.92, clearcoat: 0, sheen: 0.5, sheenColor: new THREE.Color("#ffb39a") }), roja = paint("#a83229", { roughness: 0.9, clearcoat: 0 }), caqui = paint("#7a6746", { roughness: 0.88, clearcoat: 0.04 }), cuero = paint("#4a2c18", { roughness: 0.5 }), laton = paint("#d9a63a", { metalness: 0.8, roughness: 0.3 }), hueso = paint("#fff4dc", { roughness: 0.3, clearcoat: 1 }), blanca = paint("#f3efe2", { roughness: 0.8, clearcoat: 0.05 });
      const camisa = add(torso, loft([{ y: 0.43, rx: 0.17, rz: 0.14, n: 2.4 }, { y: 0.462, rx: 0.211, rz: 0.178, cz: 0.01, n: 2.35 }, { y: 0.55, rx: 0.215, rz: 0.183, cz: 0.013, n: 2.35 }, { y: 0.67, rx: 0.218, rz: 0.168, cz: 0.006, n: 2.45 }, { y: 0.78, rx: 0.215, rz: 0.14, n: 2.55 }, { y: 0.84, rx: 0.148, rz: 0.108, n: 2.2 }, { y: 0.864, rx: 0.09, rz: 0.09 }], 34, 48), tela);
      add(torso, loft([{ y: 0.3, rx: 0.1, rz: 0.08, n: 2.5 }, { y: 0.315, rx: 0.18, rz: 0.11, n: 2.5 }, { y: 0.37, rx: 0.202, rz: 0.134, n: 2.4 }, { y: 0.43, rx: 0.21, rz: 0.166, cz: 0.007, n: 2.4 }, { y: 0.462, rx: 0.212, rz: 0.178, cz: 0.01, n: 2.35 }, { y: 0.466, rx: 0.19, rz: 0.15, cz: 0.01, n: 2.35 }], 22, 44), caqui);
      add(torso, loft([{ y: 0.44, rx: 0.205, rz: 0.17, cz: 0.01, n: 2.35 }, { y: 0.443, rx: 0.219, rz: 0.184, cz: 0.01, n: 2.35 }, { y: 0.476, rx: 0.22, rz: 0.186, cz: 0.011, n: 2.35 }, { y: 0.479, rx: 0.205, rz: 0.17, cz: 0.01, n: 2.35 }], 8, 44), cuero);
      add(torso, rbox(0.056, 0.044, 0.014, 0.007), laton, [0, 0.459, 0.196]); add(torso, rbox(0.034, 0.022, 0.016, 0.004), cuero, [0, 0.459, 0.197]);
      add(torso, plate([[-0.05, 0.868], [0.05, 0.868], [0.0, 0.775]], 0.008), blanca, [0, 0, 0.122], [-0.16, 0, 0]); add(torso, turned([[0.07, 0.845], [0.076, 0.9]], 24), skin);
      add(torso, strap(drape(camisa, [0.77, 0.7, 0.62, 0.55, 0.49].map((y) => [0, y, "f"]), 0.003), [0.021, 0.021], 0.005), roja);
      for (let i = 0; i < 4; i++) add(torso, boton(), hueso, drape(camisa, [[0, 0.745 - i * 0.075, "f"]], 0.007)[0], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) { const q = drape(camisa, [[s * 0.112, 0.675, "f"]], 0.001)[0]; add(torso, rbox(0.078, 0.076, 0.01, 0.006), tela, q, [0, s * 0.3, 0]); add(torso, rbox(0.082, 0.024, 0.014, 0.006), roja, [q[0], q[1] + 0.034, q[2] + 0.002], [0, s * 0.3, 0]); }
      add(torso, rbox(0.01, 0.07, 0.01, 0.004), paint("#e2b23a"), [0.128, 0.72, 0.158], [0, 0, -0.08]); // lápiz en el bolsillo
      collar(roja, 0.1, 0.114);
    },
  },

  rochy: {
    box: 0.42, sx: 0.226, tone: "#efc198", inner: "#d18f68", ear: 1.12, earX: 0.35, nose: [1.12, 0.9, 1.1], ala: false,
    barriga: 0.055, hand: 1.08, neck: 0.012, legX: 0.108, pesado: true,
    manga: { color: "#4f7a46", w: 1.24, larga: false, borde: "#3a5c34" },
    reloj: "#2a2734", pantalon: { color: "#40517c", w: 1.24 }, medias: "", zapato: "#e8dfcc", cordon: "#b5332c", taza: "#fed018",
    pelo(H, { add, at, paint, lock, hairCap, glasses }) {
      const pelo = paint("#6b4a30", { roughness: 0.55, clearcoat: 0.18, side: THREE.DoubleSide }), luz = paint("#80593a", { roughness: 0.55, clearcoat: 0.18, side: THREE.DoubleSide });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 1.05 ? 0.34 : f < 1.55 ? 0.02 : f < 1.8 ? 0.06 : -0.5; }, 0.12, 13), pelo);
      // flequillo revuelto: cada mechón va por su lado
      for (let i = 0; i < 8; i++) { const u = (i - 3.5) / 3.5, a = u * 1.0, d = [0.16, -0.1, 0.2, 0.05, -0.18, 0.14, -0.06, -0.16][i]; add(H, lock([at(a * 0.6, 1.1, 1.08), at(a * 0.9, 0.78, 1.15), at(a + d * 0.5, 0.5, 1.15), at(a + d, 0.29 + (i % 3) * 0.045, 1.09)], 0.062, 0.027, 0.3), i % 3 === 0 ? luz : pelo); }
      // puntas tiesas de quien no se ha peinado desde el martes
      for (const [a, e, l, t] of [[0.25, 1.2, 0.15, 0.05], [-0.9, 1.05, 0.12, -0.06], [1.3, 0.9, 0.13, 0.05], [2.4, 1.0, 0.15, 0.06], [-2.2, 1.05, 0.13, -0.05], [3.1, 0.75, 0.12, 0.04], [-1.5, 0.75, 0.1, -0.04], [0.1, 0.92, 0.12, -0.06]] as const) {
        const p = at(a, e, 1.07), d = new THREE.Vector3(...p).normalize(), r = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.setY(d.y + 0.25).normalize()));
        add(H, loft([{ y: -0.03, rx: 0.062, rz: 0.05 }, { y: l * 0.35, rx: 0.047, rz: 0.036, cx: t * 0.15 }, { y: l * 0.75, rx: 0.024, rz: 0.018, cx: t * 0.55 }, { y: l, rx: 0.002, rz: 0.002, cx: t }], 12, 14), a > 0 ? luz : pelo, p, [r.x, r.y, r.z]);
      }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(H, lock([at(s * (1.14 + k * 0.14), 0.6, 1.09), at(s * (1.18 + k * 0.13), 0.28, 1.12), at(s * (1.2 + k * 0.12), 0.0 - (k ? 0 : 0.12), 1.07)], 0.05, 0.026, 0.3), k % 2 ? luz : pelo);
      for (let k = 0; k < 8; k++) { const a = Math.PI + (k - 3.5) * 0.36; add(H, lock([at(a, 0.62, 1.09), at(a + 0.05, 0.2, 1.14), at(a, -0.22, 1.12), at(a + (k % 2 ? 0.14 : -0.1), -0.56 - (k % 3) * 0.05, 1.08)], 0.07, 0.03, 0.25), k % 3 ? pelo : luz); }
      glasses("#3e3a5c", 5.5, 0.082, 0.066, 0.0115);
    },
    tronco(torso, { add, paint, drape, skin }) {
      const punto = paint("#4f7a46", { roughness: 0.93, clearcoat: 0, sheen: 0.4, sheenColor: new THREE.Color("#b8e0a0") }), oscuro = paint("#3a5c34", { roughness: 0.93, clearcoat: 0 }), vaquero = paint("#40517c", { roughness: 0.9, clearcoat: 0.03 }), logo = paint("#fed018", { roughness: 0.5 }), sombra = paint("#d89a10", { roughness: 0.5 });
      add(torso, loft([{ y: 0.29, rx: 0.11, rz: 0.09, n: 2.5 }, { y: 0.305, rx: 0.2, rz: 0.14, n: 2.5 }, { y: 0.37, rx: 0.226, rz: 0.172, n: 2.35 }, { y: 0.43, rx: 0.228, rz: 0.19, n: 2.3 }], 16, 44), vaquero);
      const camiseta = add(torso, loft([{ y: 0.372, rx: 0.2, rz: 0.17, cz: 0.01, n: 2.3 }, { y: 0.374, rx: 0.243, rz: 0.216, cz: 0.016, n: 2.25 }, { y: 0.44, rx: 0.253, rz: 0.234, cz: 0.024, n: 2.2 }, { y: 0.53, rx: 0.25, rz: 0.232, cz: 0.024, n: 2.2 }, { y: 0.65, rx: 0.236, rz: 0.196, cz: 0.012, n: 2.3 }, { y: 0.77, rx: 0.228, rz: 0.15, n: 2.45 }, { y: 0.832, rx: 0.16, rz: 0.114, n: 2.2 }, { y: 0.856, rx: 0.096, rz: 0.094 }], 36, 48), punto);
      add(torso, loft([{ y: 0.37, rx: 0.236, rz: 0.21, cz: 0.016, n: 2.25 }, { y: 0.371, rx: 0.247, rz: 0.221, cz: 0.017, n: 2.25 }, { y: 0.39, rx: 0.251, rz: 0.226, cz: 0.019, n: 2.25 }, { y: 0.392, rx: 0.24, rz: 0.21, cz: 0.017, n: 2.25 }], 6, 44), oscuro);
      add(torso, new THREE.TorusGeometry(0.093, 0.0115, 10, 34), oscuro, [0, 0.853, 0.002], [Math.PI / 2 + 0.06, 0, 0]); add(torso, turned([[0.082, 0.84], [0.08, 0.9]], 24), skin);
      const q = drape(camiseta, [[0, 0.705, "f"], [0, 0.65, "f"]], 0.003), inc = -Math.atan2(q[1][2] - q[0][2], 0.055), cx = (q[0][2] + q[1][2]) / 2;
      add(torso, rbox(0.112, 0.064, 0.009, 0.004), logo, [0, 0.681, cx], [inc, 0, 0]); add(torso, rbox(0.112, 0.013, 0.0095, 0.003), sombra, [0, 0.643, cx + 0.0125], [inc, 0, 0]);
      for (const s of [-1, 1]) add(torso, new THREE.CircleGeometry(0.0085, 14), oscuro, [s * 0.026, 0.684, cx + 0.0055], [inc, 0, 0]);
    },
  },
};
