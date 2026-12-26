// La portada es un edificio de juguete partido por la mitad: un nivel por piso, el ascensor de Byte
// a un lado y el día que avanza al subir, de la mañana de la calle a la medianoche de la azotea.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Font, type FontData } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import { cargarFiguras, Figure, type Gesture, type Mentor, type Mood, type Otro } from "../maqueta/actors/figure";
import { Kit, loft, rbox, rcyl, rnd, tube, turned, type V3 } from "../maqueta/engine/build";
import * as T from "../maqueta/engine/textures";
import { gato } from "../maqueta/set/gato";
import { taller } from "../maqueta/set/taller";
import letras from "./letras.json";

type Quien = "sam" | "ruth" | "kessler" | Mentor | Otro;
export type Parada = "calle" | "sotano" | "terminal" | "p1" | "p2" | "p3" | "p4" | "azotea";

const W = 7.2, D = 4.4, H = 3.1, P = 3.45, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2, SHAFT = 1.75;
export const FONDO: Record<Parada, string> = { calle: "#4fc6ff", sotano: "#4a2160", terminal: "#4a2160", p1: "#4fc6ff", p2: "#ffc62e", p3: "#ff7d5c", p4: "#1f1a66", azotea: "#120f45" };
const PARED = ["#17a589", "#ff6fae", "#1d9fc4", "#c9452f", "#5a45c9"]; // sótano, 1995, 1974, 1941, 1999
const CREMA = "#fff4e2", TINTA = "#1b1036", AMARILLO = "#ffcc1a", ROJO = "#ff4d38";
/** Qué se ve en cada parada: centro, alto y ancho que tienen que caber, giro y altura de la cámara. */
const VISTA: Record<Parada, { c: V3; h: number; w: number; yaw: number; pitch: number }> = {
  calle: { c: [-0.6, 7.7, 0], h: 24.6, w: 12, yaw: 0.24, pitch: 0.07 },
  sotano: { c: [-0.5, -P + 1.45, 0], h: 8.2, w: 10.6, yaw: 0.2, pitch: 0.12 },
  terminal: { c: [1.0, -P + 1.3, -0.6], h: 3.9, w: 4.7, yaw: 0.16, pitch: 0.1 },
  p1: { c: [-0.5, 1.45, 0], h: 8.2, w: 10.6, yaw: 0.2, pitch: 0.12 },
  p2: { c: [-0.5, P + 1.45, 0], h: 8.2, w: 10.6, yaw: 0.2, pitch: 0.12 },
  p3: { c: [-0.5, 2 * P + 1.45, 0], h: 8.2, w: 10.6, yaw: 0.2, pitch: 0.12 },
  p4: { c: [-0.5, 3 * P + 1.45, 0], h: 8.2, w: 10.6, yaw: 0.2, pitch: 0.12 },
  azotea: { c: [-0.4, 4 * P + 2.5, 0], h: 9.4, w: 11, yaw: 0.18, pitch: 0.05 },
};
const PISO: Record<Parada, number> = { calle: 0, sotano: -1, terminal: -1, p1: 0, p2: 1, p3: 2, p4: 3, azotea: 4 };

export async function edificio(canvas: HTMLCanvasElement, alPulsar: (p: Parada) => void, alColor: (c: string) => void = () => {}, quieto = false) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(FONDO.calle);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const cam = new THREE.PerspectiveCamera(17, 1, 5, 220);
  const tt = taller(), { k, dyn, mat, image, glow, bulb, mug, papers, listado, books, caja, vaso } = tt;
  const plano = new THREE.MeshBasicMaterial({ vertexColors: true }); plano.userData.sinSombra = true;
  const tick: ((dt: number, t: number) => void)[] = [];
  const fuente = new Font(letras as unknown as FontData);
  const texto = (s: string, size: number, depth: number, bevel = 0.02) => { const g = new TextGeometry(s, { font: fuente, size, depth, curveSegments: 6, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 }); g.computeBoundingBox(); const b = g.boundingBox!; g.translate(-(b.min.x + b.max.x) / 2, 0, 0); return g; };

  const monitorTex = (c: T.Ctx, lineas: string[]) => { const { width: a, height: b } = c.canvas; c.fillStyle = "#1a1240"; c.fillRect(0, 0, a, b); c.fillStyle = "#7dffb0"; c.font = `600 38px ${T.MONO}`; c.textAlign = "left"; lineas.forEach((l, i) => c.fillText(l, 22, 58 + i * 58)); };
  // ---------------------------------------------------------------- piezas de mobiliario
  const pantalla = (lineas: string[], p: V3, w: number, h: number, ry = 0) => {
    const tex = T.canvasTex(400, Math.round((400 * h) / w), (c) => monitorTex(c, lineas));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); m.position.set(...p); m.rotation.y = ry; dyn.add(m); return tex;
  };
  /** Mesa con cajonera. */
  const mesa = (x: number, y: number, z: number, w: number, color: string, pata: string, d = 0.85) => k.at({ p: [x, y, z] }, () => {
    k.add(rbox(w, 0.08, d, 0.03, 3), mat.madera, color, { p: [0, 0.72, 0] });
    k.add(rbox(0.46, 0.62, d - 0.12, 0.02), mat.madera, pata, { p: [w / 2 - 0.28, 0.37, 0] });
    for (let i = 0; i < 3; i++) { k.add(rbox(0.4, 0.17, 0.03, 0.012), mat.madera, color, { p: [w / 2 - 0.28, 0.17 + i * 0.2, d / 2 - 0.05] }); k.add(rbox(0.12, 0.025, 0.03, 0.01), mat.metal, "#e8c57a", { p: [w / 2 - 0.28, 0.17 + i * 0.2, d / 2 - 0.03] }); }
    for (const s of [-1, 1]) k.add(rcyl(0.03, 0.035, 0.68), mat.madera, pata, { p: [-w / 2 + 0.09, 0, s * (d / 2 - 0.1)] });
  });
  /** Monitor con teclado; el origen es la tapa de la mesa. */
  const monitor = (x: number, y: number, z: number, lineas: string[], color = "#efe3c6", ry = 0, e = 1) => {
    let tex: THREE.CanvasTexture | null = null;
    k.at({ p: [x, y, z], r: [0, ry, 0], s: e }, () => {
      k.add(rcyl(0.22, 0.16, 0.07), mat.plastico, "#cbbd9b", { p: [0, 0, -0.05] });
      k.add(rbox(0.8, 0.64, 0.42, 0.06, 4), mat.plastico, color, { p: [0, 0.39, -0.06] }); k.add(rbox(0.6, 0.5, 0.3, 0.06, 3), mat.plastico, "#cbbd9b", { p: [0, 0.38, -0.3] });
      k.add(rbox(0.66, 0.5, 0.02, 0.04, 3), mat.mate, TINTA, { p: [0, 0.41, 0.152] }); k.add(rbox(0.72, 0.045, 0.25, 0.016, 2), mat.plastico, color, { p: [0, 0.03, 0.42] });
      for (let a = 0; a < 4; a++) for (let b = 0; b < 12; b++) k.add(rbox(0.045, 0.022, 0.04, 0.006, 1), mat.plastico, b > 9 ? "#9b8e72" : "#fffaf0", { p: [-0.29 + b * 0.0525, 0.06, 0.335 + a * 0.052] });
    });
    const q = new THREE.Vector3(0, 0.41, 0.165).multiplyScalar(e).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); tex = pantalla(lineas, [x + q.x, y + q.y, z + q.z], 0.61 * e, 0.45 * e, ry); return tex;
  };
  const silla = (x: number, y: number, z: number, color: string, ry = 0) => k.at({ p: [x, y, z], r: [0, ry, 0] }, () => {
    k.add(rbox(0.46, 0.09, 0.44, 0.04, 4), mat.mate, color, { p: [0, 0.45, 0] }); k.add(rbox(0.42, 0.42, 0.07, 0.035, 4), mat.mate, color, { p: [0, 0.84, 0.22] });
    k.add(tube([[0, 0.42, 0.1], [0, 0.5, 0.27], [0, 0.72, 0.27]], 0.018, 8), mat.metal, "#b8b4ac"); k.add(rcyl(0.028, 0.03, 0.36), mat.metal, "#b8b4ac", { p: [0, 0.08, 0] });
    for (let i = 0; i < 5; i++) { const a = i * 1.257; k.add(tube([[0, 0.13, 0], [Math.cos(a) * 0.24, 0.06, Math.sin(a) * 0.24]], 0.018, 4), mat.metal, "#8b867a"); k.add(new THREE.SphereGeometry(0.032, 10, 8), mat.pintura, TINTA, { p: [Math.cos(a) * 0.25, 0.03, Math.sin(a) * 0.25] }); }
  });
  const planta = (x: number, y: number, z: number, e: number, maceta: string) => k.at({ p: [x, y, z], s: e }, () => {
    k.add(turned([[0, 0], [0.15, 0], [0.2, 0.3], [0.22, 0.3], [0.22, 0.36], [0.17, 0.36], [0.16, 0.3], [0, 0.3]], 22), mat.pintura, maceta);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, f = 0.36 * (1.1 - i * 0.05), h = 0.4 + i * 0.075, cx = Math.cos(a), cz = Math.sin(a); k.add(tube([[0, 0.3, 0], [cx * f * 0.4, 0.3 + h * 0.7, cz * f * 0.4], [cx * f, 0.3 + h, cz * f]], 0.01, 6, 5), mat.mate, "#2f7d4a");
      k.add(loft([{ y: 0, rx: 0.006, rz: 0.004 }, { y: 0.1, rx: 0.09, rz: 0.008, cz: 0.01 }, { y: 0.22, rx: 0.09, rz: 0.008, cz: 0.035 }, { y: 0.38, rx: 0.002, rz: 0.002, cz: 0.1 }], 8, 10), mat.pintura, ["#2fa35c", "#43b86a", "#248a50"][i % 3], { p: [cx * f, 0.28 + h, cz * f], r: [1.1 - i * 0.05, Math.PI / 2 - a, 0] }); }
  });
  const reloj = (x: number, y: number, hora: number, min: number, marco: string, e = 1) => {
    k.add(rcyl(0.27 * e, 0.27 * e, 0.07, 0.02, 32), mat.pintura, marco, { p: [x, y, Z0 + 0.01], r: [Math.PI / 2, 0, 0] });
    image(T.canvasTex(256, 256, (c) => { c.fillStyle = "#fffaf0"; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill(); c.strokeStyle = TINTA; c.lineCap = "round"; for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 6); c.lineWidth = i % 3 ? 6 : 13; c.beginPath(); c.moveTo(0, -108); c.lineTo(0, i % 3 ? -94 : -84); c.stroke(); c.restore(); }
      for (const [a, l, w] of [[((hora % 12) + min / 60) / 12, 56, 15], [min / 60, 84, 10]]) { c.save(); c.translate(128, 128); c.rotate(a * Math.PI * 2); c.lineWidth = w; c.beginPath(); c.moveTo(0, 12); c.lineTo(0, -l); c.stroke(); c.restore(); } }), 0.46 * e, 0.46 * e, [x, y, Z0 + 0.09], [0, 0, 0], { transparent: true });
  };
  const ventana = (x: number, y: number, w: number, h: number, marco: string, cielo: string, dibuja?: (c: T.Ctx, w: number, h: number) => void) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: T.canvasTex(512, Math.round((512 * h) / w), (c) => { const hh = (512 * h) / w; c.fillStyle = cielo; c.fillRect(0, 0, 512, hh); dibuja?.(c, 512, hh); }) })); m.position.set(x, y, Z0 + 0.03); dyn.add(m);
    for (const s of [-1, 1]) { k.add(rbox(0.1, h + 0.2, 0.12, 0.025), mat.pintura, marco, { p: [x + s * (w / 2 + 0.03), y, Z0 + 0.05] }); k.add(rbox(w + 0.24, 0.1, 0.12, 0.025), mat.pintura, marco, { p: [x, y + s * (h / 2 + 0.03), Z0 + 0.05] }); }
    k.add(rbox(0.05, h, 0.07, 0.015), mat.pintura, marco, { p: [x, y, Z0 + 0.05] }); k.add(rbox(w + 0.36, 0.07, 0.26, 0.025), mat.pintura, marco, { p: [x, y - h / 2 - 0.08, Z0 + 0.12] });
  };
  const cartel = (x: number, y: number, w: number, h: number, dibuja: (c: T.Ctx, w: number, h: number) => void, marco: string | null = null) => {
    if (marco) k.add(rbox(w + 0.12, h + 0.12, 0.05, 0.02), mat.madera, marco, { p: [x, y, Z0 + 0.03] });
    image(T.canvasTex(400, Math.round((400 * h) / w), (c) => dibuja(c, 400, (400 * h) / w)), w, h, [x, y, Z0 + (marco ? 0.062 : 0.012)]);
  };
  const archivador = (x: number, y: number, z: number, color: string, n = 3) => k.at({ p: [x, y, z] }, () => { k.add(rbox(0.56, n * 0.42 + 0.06, 0.6, 0.03, 2), mat.pintura, color, { p: [0, n * 0.21 + 0.03, 0] }); for (let i = 0; i < n; i++) { k.add(rbox(0.48, 0.36, 0.03, 0.015), mat.pintura, color, { p: [0, 0.24 + i * 0.42, 0.31] }); k.add(rbox(0.16, 0.035, 0.05, 0.012), mat.metal, "#f0e6d0", { p: [0, 0.3 + i * 0.42, 0.335] }); } });
  /** Armario de cintas: dos carretes que giran y sus luces. */
  const cinta = (x: number, y: number, z: number, color: string, w = 0.86, h = 2.0) => {
    k.at({ p: [x, y, z] }, () => { k.add(rbox(w, h, 0.62, 0.04, 3), mat.pintura, color, { p: [0, h / 2, 0] }); k.add(rbox(w - 0.12, h * 0.56, 0.03, 0.03), mat.pintura, "#fff8ea", { p: [0, h * 0.66, 0.31] }); k.add(rbox(w - 0.18, h * 0.5, 0.02, 0.02), mat.plastico, "#33305a", { p: [0, h * 0.66, 0.326] }); for (let i = 0; i < 5; i++) k.add(rbox(w - 0.24, 0.02, 0.02, 0.006, 1), mat.mate, TINTA, { p: [0, 0.18 + i * 0.07, 0.315] }); });
    for (const s of [0, 1]) { const g = new THREE.Group(), q = new Kit(); q.add(rcyl(0.21, 0.21, 0.03, 0.01, 30), mat.plastico, "#6d3a24", { r: [Math.PI / 2, 0, 0] }); q.add(rcyl(0.09, 0.09, 0.04, 0.01, 20), mat.plastico, s ? ROJO : AMARILLO, { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) q.add(rbox(0.035, 0.15, 0.012, 0.005, 1), mat.plastico, "#fff8ea", { p: [Math.sin(i * 2.094) * 0.045, Math.cos(i * 2.094) * 0.045, 0.045], r: [0, 0, -i * 2.094] }); g.add(q.build(false)); g.position.set(x, y + h * (0.79 - s * 0.26), z + 0.34); dyn.add(g); const v = rnd(1.5, 3); tick.push((_, t) => { g.rotation.z = -(Math.sin(t * 0.4 + x) > -0.3 ? t : 0) * v; }); }
  };
  const servidor = (x: number, y: number, z: number, color: string, luz: string) => {
    k.add(rbox(0.86, 2.1, 0.62, 0.04, 3), mat.pintura, color, { p: [x, y + 1.05, z] }); for (let i = 0; i < 7; i++) k.add(rbox(0.72, 0.2, 0.03, 0.012), mat.plastico, i % 2 ? "#2b2856" : "#37336b", { p: [x, y + 0.3 + i * 0.25, z + 0.31] });
    const g = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial(), 28), m = new THREE.Matrix4(), a = new THREE.Color(luz), b = new THREE.Color("#4a466f"); for (let i = 0; i < 28; i++) { m.setPosition(x - 0.25 + (i % 4) * 0.09, y + 0.3 + Math.floor(i / 4) * 0.25, z + 0.34); g.setMatrixAt(i, m); g.setColorAt(i, a); } dyn.add(g);
    let w = 0; tick.push((dt) => { w -= dt; if (w > 0) return; w = 0.16; for (let i = 0; i < 28; i++) if (Math.random() < 0.2) g.setColorAt(i, Math.random() < 0.65 ? a : b); g.instanceColor!.needsUpdate = true; });
  };
  const lampara = (x: number, y: number, z: number, color: string) => { k.add(rcyl(0.012, 0.012, 0.55, 0.002, 6), mat.mate, TINTA, { p: [x, y + 0.2, z] }); k.add(turned([[0.3, 0], [0.29, 0.03], [0.15, 0.17], [0.05, 0.24], [0, 0.24]], 26), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide }), color, { p: [x, y, z] }); bulb(0.09, [x, y + 0.03, z], glow("#fff0c0", 1)); };

  // ---------------------------------------------------------------- obra: losas, paredes, hueco del ascensor
  const pisos = [-1, 0, 1, 2, 3], suelos = ["#e9b872", "#5b6ee0", "#f1e2bd", "#a8683a", "#cfd0ea"];
  for (const [i, n] of pisos.entries()) {
    const y = n * P, c = PARED[i];
    k.add(rbox(W + SHAFT + 0.7, P - H, D + 0.35, 0.05, 3), mat.pintura, CREMA, { p: [-SHAFT / 2, y - (P - H) / 2, 0] });
    k.add(new THREE.BoxGeometry(W, H, 0.12), mat.mate, c, { p: [0, y + H / 2, Z0 - 0.06] }); // fondo
    k.add(new THREE.BoxGeometry(0.24, H, D - 1.75), mat.mate, c, { p: [X0 - 0.12, y + H / 2, Z0 + (D - 1.75) / 2] }); // tabique del ascensor, con su puerta
    k.add(new THREE.BoxGeometry(0.24, H - 2.25, 1.75), mat.mate, c, { p: [X0 - 0.12, y + H - (H - 2.25) / 2, Z1 - 0.875] });
    for (const z of [Z1 - 0.06, Z1 - 1.7]) k.add(rbox(0.3, 2.28, 0.1, 0.025), mat.pintura, CREMA, { p: [X0 - 0.12, y + 1.14, z] });
    k.add(rbox(W, 0.16, 0.05, 0.015), mat.pintura, CREMA, { p: [0, y + 0.08, Z0 + 0.02] }); k.add(rbox(0.24, H, 0.3, 0.03), mat.pintura, CREMA, { p: [X1 + 0.12, y + H / 2, Z0 + 0.1] });
    k.add(new THREE.BoxGeometry(W, 0.02, D), i === 0 || i === 3 ? mat.madera : mat.mate, suelos[i], { p: [0, y + 0.012, 0] });
    k.add(new THREE.BoxGeometry(SHAFT, H, 0.12), mat.mate, n < 0 ? "#36174a" : "#2c2a63", { p: [X0 - 0.24 - SHAFT / 2, y + H / 2, Z0 + 1.2] });
    k.add(rbox(0.2, P, D + 0.1, 0.03), mat.pintura, CREMA, { p: [X0 - SHAFT - 0.32, y + H / 2 - 0.1, 0] });
    if (i === 1 || i === 4 || i === 2) for (let a = 0; a < 9; a++) for (let b = 0; b < 5; b++) if ((a + b) % 2) k.add(new THREE.BoxGeometry(W / 9, 0.006, D / 5), mat.mate, ["", "#4d5fd0", "#e2cf9f", "", "#bfc0e0"][i], { p: [X0 + (a + 0.5) * (W / 9), y + 0.024, Z0 + (b + 0.5) * (D / 5)] });
    k.add(rbox(0.05, P, 0.05, 0.01), mat.metal, "#9aa0c8", { p: [X0 - 0.24 - SHAFT / 2, y + H / 2, Z0 + 1.32] }); // guía de la cabina
  }
  const RT = 4 * P; // azotea
  k.add(rbox(W + SHAFT + 0.9, 0.35, D + 0.55, 0.06, 3), mat.pintura, CREMA, { p: [-SHAFT / 2, RT - 0.175, 0] }); k.add(new THREE.BoxGeometry(W + SHAFT + 0.4, 0.02, D), mat.mate, "#ff8c5a", { p: [-SHAFT / 2, RT + 0.01, 0] });
  k.add(rbox(W + SHAFT + 0.9, 0.4, 0.2, 0.05, 3), mat.pintura, CREMA, { p: [-SHAFT / 2, RT + 0.2, Z0 - 0.12] });

  // letrero de la azotea
  const letra = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 });
  const frente = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
  const letreros = [["ETERNAL", 1.42, 2.75, "#fff4e2"], ["GAMES", 2.02, 0.62, AMARILLO]] as const;
  for (const [s, e, y, c] of letreros) { k.add(texto(s, e, 0.42, 0.035), letra, ROJO, { p: [-SHAFT / 2 + 0.07, RT + 0.45 + y - 0.07, Z0 - 0.12] }); k.add(texto(s, e, 0.08, 0.02), frente, c, { p: [-SHAFT / 2, RT + 0.45 + y, Z0 + 0.32] }); }
  for (const x of [-3.7, -1.3, 1.1, 3]) { k.add(rcyl(0.05, 0.05, 4.2, 0.01, 8), mat.metal, "#8f93bd", { p: [x - 0.5, RT, Z0 - 0.35] }); k.add(tube([[x - 0.5, RT + 2.6, Z0 - 0.35], [x - 0.5, RT, Z0 - 1.2]], 0.035, 4), mat.metal, "#8f93bd"); }

  // cabina del ascensor con Byte de ascensorista
  const cabina = new THREE.Group(), ck = new Kit(), ax = X0 - 0.24 - SHAFT / 2;
  ck.add(rbox(1.5, 0.1, 1.9, 0.03), mat.pintura, ROJO, { p: [0, 0.05, 0] }); ck.add(rbox(1.5, 0.14, 1.9, 0.05), mat.pintura, ROJO, { p: [0, 2.42, 0] }); ck.add(rbox(1.5, 2.3, 0.08, 0.02), mat.pintura, AMARILLO, { p: [0, 1.22, -0.9] }); ck.add(rbox(0.08, 2.3, 0.3, 0.02), mat.pintura, AMARILLO, { p: [-0.71, 1.22, -0.75] });
  for (const x of [-0.7, 0.7]) ck.add(rbox(0.09, 2.36, 0.09, 0.02), mat.pintura, ROJO, { p: [x, 1.22, 0.88] }); for (let i = 0; i < 5; i++) ck.add(rcyl(0.05, 0.05, 0.04, 0.01, 14), mat.plastico, i === 2 ? "#fff" : ROJO, { p: [0.42, 0.95 + i * 0.16, -0.85], r: [Math.PI / 2, 0, 0] });
  ck.add(rbox(1.2, 0.08, 0.5, 0.03), mat.madera, "#b5713a", { p: [-0.08, 0.62, -0.45] }); for (const x of [-0.55, 0.4]) ck.add(rcyl(0.03, 0.03, 0.55), mat.madera, "#8a4f24", { p: [x, 0.08, -0.45] });
  cabina.add(ck.build()); const cable = new THREE.Mesh(new THREE.BoxGeometry(0.04, 30, 0.04), new THREE.MeshStandardMaterial({ color: "#b9bde0" })); cable.position.y = 17.5; const byte = gato(); byte.cat.scale.setScalar(0.94); byte.put({ p: [-0.08, 0.66, -0.35], ry: 0.25, pose: "sentado" }); cabina.add(byte.cat); cabina.position.set(ax, 0, 0.55); scene.add(cabina);
  scene.add(cable); cable.position.set(ax, 0, 0.55); tick.push((dt, t) => { byte.update(dt, t); cable.scale.y = Math.max(0.01, (RT - cabina.position.y - 2.4) / 30); cable.position.y = (RT + cabina.position.y + 2.4) / 2; });

  // ---------------------------------------------------------------- calle, tierra y cielo
  const tierra = new THREE.Shape([[-90, -60], [90, -60], [90, 0], [-90, 0]].map(([a, b]) => new THREE.Vector2(a, b))); tierra.holes.push(new THREE.Path([[X0 - SHAFT - 0.42, -P - 0.35], [X0 - SHAFT - 0.42, 0], [X1 + 0.24, 0], [X1 + 0.24, -P - 0.35]].map(([a, b]) => new THREE.Vector2(a, b))));
  const tm = new THREE.Mesh(new THREE.ShapeGeometry(tierra), new THREE.MeshBasicMaterial({ color: FONDO.sotano, toneMapped: false })); tm.position.z = Z1 - 0.02; scene.add(tm);
  k.add(new THREE.BoxGeometry(180, 0.3, 11), mat.mate, "#46c95f", { p: [0, -0.16, Z1 - 7.6] }); for (const x of [X1 + 30.26, X0 - SHAFT - 30.44]) k.add(new THREE.BoxGeometry(60, 0.36, 2.2), mat.mate, "#ffe9c2", { p: [x, -0.08, Z1 - 1.06] });
  // lo que hay enterrado: monedas, un hueso, piedras y un cable
  const enterrado = (g: THREE.BufferGeometry, c: string, x: number, y: number, r0: V3 = [0, 0, 0]) => k.add(g, mat.pintura, c, { p: [x, y, Z1 + 0.02], r: r0 });
  for (const [x, y, s] of [[4.7, -1.1, 0.3], [5.35, -1.55, -0.2], [4.95, -2.05, 0.5]]) { enterrado(rcyl(0.27, 0.27, 0.07, 0.02, 30), "#dfe3f5", x, y, [Math.PI / 2, 0, 0]); k.add(texto("25", 0.2, 0.03, 0.006), mat.pintura, "#8d92bd", { p: [x, y - 0.09, Z1 + 0.09], r: [0, 0, s * 0.3] }); }
  for (let i = 0; i < 26; i++) { const x = rnd(4.6, 15) * (i % 2 ? 1 : -1) - (i % 2 ? 0 : 1.4), y = rnd(-9, -0.8); if (x > 4 && x < 6 && y > -2.6) continue; enterrado(new THREE.IcosahedronGeometry(rnd(0.12, 0.34), 1).scale(1.3, 0.85, 0.3) as THREE.BufferGeometry, ["#6b3a86", "#5d2d77", "#7d4b98"][i % 3], x, y, [0, 0, rnd(0, 3)]); }
  k.at({ p: [5.6, -3.7, Z1 + 0.02], r: [0, 0, 0.5] }, () => { k.add(rbox(0.8, 0.13, 0.1, 0.05), mat.pintura, CREMA); for (const a of [-1, 1]) for (const b of [-1, 1]) k.add(new THREE.SphereGeometry(0.11, 14, 10), mat.pintura, CREMA, { p: [a * 0.42, b * 0.08, 0] }); });
  // pinos de tres capas con el borde en picos, como recortados en madera
  const capa = (r0: number, h0: number, n: number) => { const g = turned([[0.001, 0.1], [r0 * 0.55, 0.02], [r0, -0.06], [r0 * 0.96, 0.04], [r0 * 0.52, h0 * 0.5], [r0 * 0.16, h0 * 0.93], [0, h0]], n * 8), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = Math.hypot(x, z), m = 1 - 0.17 * (0.5 + 0.5 * Math.cos(Math.atan2(z, x) * n)) * (q / r0); p.setXYZ(i, x * m, p.getY(i) - (1 - m) * -0.5 * (q / r0), z * m); } g.computeVertexNormals(); return g; };
  const arbol = (x: number, z: number, e: number, c: string) => k.at({ p: [x, 0, z], s: e, r: [0, x, 0] }, () => { k.add(rcyl(0.17, 0.12, 0.9), mat.madera, "#9a5a2e"); for (const [y, r0, h, n, q] of [[0.75, 1.02, 1.25, 11, 0], [1.5, 0.8, 1.15, 10, 0.12], [2.2, 0.56, 1.15, 8, 0.24]]) k.add(capa(r0, h, n), mat.mate, "#" + new THREE.Color(c).lerp(new THREE.Color("#b6f27a"), q).getHexString(), { p: [0, y, 0], r: [0, y * 2, 0] }); });
  arbol(6.2, -2.4, 1.1, "#1fae58"); arbol(8.6, -4.6, 1.5, "#2fc268"); arbol(-7.4, -3.2, 0.85, "#1fae58"); arbol(-9.2, -5, 1.05, "#2fc268"); arbol(14, -5, 1.7, "#1fae58");
  const farola = (x: number) => { k.add(rcyl(0.07, 0.05, 2.7), mat.pintura, TINTA, { p: [x, 0.1, 0.9] }); k.add(turned([[0.24, 0], [0.28, 0.05], [0.1, 0.24], [0, 0.28]], 20), mat.pintura, TINTA, { p: [x, 2.95, 0.9] }); bulb(0.17, [x, 2.92, 0.9], glow("#fff0c0", 1)); }; farola(5.2); farola(-6.6);
  // la bici de Sam, apoyada en la farola
  k.at({ p: [6.6, 0.45, 1.2], r: [0.04, -0.12, 0] }, () => { const B = "#ff4d38"; for (const x of [-0.5, 0.5]) { k.add(new THREE.TorusGeometry(0.33, 0.035, 8, 30), mat.pintura, TINTA, { p: [x, 0, 0] }); for (let i = 0; i < 4; i++) k.add(rcyl(0.007, 0.007, 0.62, 0.001, 4), mat.metal, "#dfe3f5", { p: [x + Math.sin(i * 0.785) * 0.31, -Math.cos(i * 0.785) * 0.31, 0], r: [0, 0, i * 0.785] }); } for (const q of [[[-0.5, 0], [-0.1, 0.02]], [[-0.1, 0.02], [-0.2, 0.52]], [[-0.18, 0.42], [0.34, 0.46]], [[-0.1, 0.02], [0.34, 0.46]], [[-0.5, 0], [-0.18, 0.42]], [[0.5, 0], [0.3, 0.68]]] as [number, number][][]) k.add(tube(q.map(([a, b]) => [a, b, 0] as V3), 0.03, 3), mat.pintura, B); k.add(rbox(0.28, 0.07, 0.14, 0.03), mat.mate, TINTA, { p: [-0.21, 0.56, 0] }); k.add(tube([[0.24, 0.72, 0.22], [0.31, 0.69, 0], [0.24, 0.72, -0.22]], 0.022, 8), mat.metal, "#dfe3f5"); });
  // nubes de decorado: planchas recortadas de base plana, dos por nube
  const nubes = new THREE.Group(), nm = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 }), nm2 = new THREE.MeshStandardMaterial({ color: "#bfe9ff", roughness: 1, emissive: "#bfe9ff", emissiveIntensity: 0.2 });
  const recorte = (b: [number, number][]) => { const f = new THREE.Shape(); let x = -b.reduce((a, [q]) => a + q, 0) / 2; f.moveTo(x, 0); for (const [a, h] of b) { f.bezierCurveTo(x - a * 0.08, h, x + a * 1.08, h, x + a, h * 0.42); x += a; } f.lineTo(x + 0.1, 0); return new THREE.ExtrudeGeometry(f, { depth: 0.22, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2, curveSegments: 14 }); };
  const n1 = recorte([[0.85, 0.75], [1.25, 1.55], [0.95, 1.05], [0.6, 0.55]]), n2 = recorte([[0.7, 0.6], [0.95, 1.05], [1.3, 1.7], [0.8, 0.8]]);
  for (const [x, y, z, e] of [[8.4, 12.6, -7, 1.25], [-9.2, 9.4, -9, 1.35], [10.4, 6.4, -10, 1.4], [-10.6, 15.4, -10, 1.15], [13, 16.4, -14, 1.6]]) { const g = new THREE.Group(), a = new THREE.Mesh(n1, nm), b = new THREE.Mesh(n2, nm2); b.position.set(0.5, 0.12, -0.5); g.add(a, b); g.position.set(x, y, z); g.scale.setScalar(e); g.userData.x = x; nubes.add(g); } scene.add(nubes);
  tick.push((_, t) => nubes.children.forEach((n, i) => { n.position.x = n.userData.x + Math.sin(t * 0.09 + i * 2) * 0.9; }));
  const NE = 260, ep = new Float32Array(NE * 3); for (let i = 0; i < NE; i++) ep.set([rnd(-34, 34), rnd(P * 2.4, 34), -24], i * 3);
  const em = new THREE.PointsMaterial({ color: "#fff3c4", size: 2.6, sizeAttenuation: false, transparent: true, opacity: 0 }), eg = new THREE.BufferGeometry(); eg.setAttribute("position", new THREE.BufferAttribute(ep, 3)); scene.add(new THREE.Points(eg, em));

  // ================================================================ sótano, 1986
  let y = -P; const salidaSotano = { tex: null as THREE.CanvasTexture | null };
  mesa(1.7, y, Z0 + 0.62, 2.3, "#f0a24e", "#b5662a"); salidaSotano.tex = monitor(1.45, y + 0.76, Z0 + 0.5, ["factura 2387.50", "pagado  2386.75", "", "> -0.75"], "#efe3c6", 0, 1.12); mug([2.55, y + 0.76, Z0 + 0.85], ROJO); papers([0.72, y + 0.76, Z0 + 0.75], 8);
  silla(2.1, y, -0.15, ROJO, 0.5);
  cinta(-2.95, y, Z0 + 0.36, "#ff8a3c"); cinta(-2.02, y, Z0 + 0.36, "#ff8a3c"); servidor(-1.08, y, Z0 + 0.36, "#ff8a3c", "#ffe45c");
  cartel(0.25, y + 1.95, 0.95, 0.72, (c, w, h) => { c.fillStyle = "#1f5a4a"; c.fillRect(0, 0, w, h); c.strokeStyle = "#fff"; c.fillStyle = "#fff"; c.lineWidth = 5; c.font = `700 74px ${T.MONO}`; c.textAlign = "center"; c.fillText("0.75", w / 2, h * 0.45); c.beginPath(); c.ellipse(w / 2, h * 0.36, 118, 54, -0.05, 0, 7); c.stroke(); c.font = `600 34px ${T.MONO}`; c.fillText("¿quién?", w / 2, h * 0.8); }, "#b5713a");
  reloj(2.95, y + 2.35, 9, 10, ROJO, 0.9); listado([3.05, y, 0.1], 0.55, 0.3); caja([3.0, y, 1.1], 0.62, 0.42, 0.5, -0.2, true); lampara(0.4, y + 2.55, 0.2, AMARILLO); vaso([2.2, y + 0.76, Z0 + 0.9]);
  // alarma de los 75 centavos y monedas al resolver
  const monedas: THREE.Mesh[] = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(rcyl(0.12, 0.12, 0.035, 0.01, 22), new THREE.MeshStandardMaterial({ color: i % 3 ? "#ffd21f" : "#eef0ff", metalness: 0.55, roughness: 0.3 })); m.visible = false; scene.add(m); monedas.push(m); }
  let lluvia = -1; const caen = monedas.map(() => ({ v: new THREE.Vector3(), g: 0 }));

  // ================================================================ 1995, Nébula
  y = 0;
  mesa(-1.9, y, Z0 + 0.62, 1.8, "#ffd45c", "#e09a1a"); monitor(-2.1, y + 0.76, Z0 + 0.5, ["<h1>Hola</h1>", "", "boton.onclick"], "#dfe3f5"); mesa(1.9, y, Z0 + 0.62, 1.8, "#ffd45c", "#e09a1a"); const contador = monitor(1.75, y + 0.76, Z0 + 0.5, ["Visitante", "número", "  1041"], "#dfe3f5");
  servidor(3.1, y, Z0 + 0.36, "#3d4fd1", "#7dffb0"); ventana(0.05, y + 1.85, 1.35, 1.1, CREMA, "#7ad7ff", (c, w, h) => { c.fillStyle = "#2fc268"; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.7); c.quadraticCurveTo(w * 0.3, h * 0.4, w * 0.55, h * 0.72); c.quadraticCurveTo(w * 0.8, h * 0.5, w, h * 0.66); c.lineTo(w, h); c.fill(); c.fillStyle = "#fff"; for (const [a, b, q] of [[120, 90, 34], [160, 76, 44], [205, 92, 32]]) { c.beginPath(); c.arc(a, b, q, 0, 7); c.fill(); } });
  cartel(-2.95, y + 2.05, 0.7, 0.9, (c, w, h) => { c.fillStyle = "#2b2a8a"; c.fillRect(0, 0, w, h); c.fillStyle = AMARILLO; c.beginPath(); c.arc(w / 2, h * 0.42, 100, 0, 7); c.fill(); c.strokeStyle = "#ff6fae"; c.lineWidth = 22; c.beginPath(); c.ellipse(w / 2, h * 0.42, 172, 46, -0.35, 0, 7); c.stroke(); c.fillStyle = "#fff"; c.font = "400 58px Bungee"; c.textAlign = "center"; c.fillText("NÉBULA", w / 2, h * 0.88); });
  cartel(1.9, y + 2.35, 1.5, 0.5, (c, w, h) => { c.fillStyle = "#fff4e2"; c.fillRect(0, 0, w, h); c.fillStyle = ROJO; c.font = "400 76px Bungee"; c.textAlign = "center"; c.fillText("10 DÍAS", w / 2, h * 0.74); }, TINTA);
  k.add(loft([{ y: 0, rx: 0.42, rz: 0.4 }, { y: 0.06, rx: 0.52, rz: 0.48 }, { y: 0.26, rx: 0.5, rz: 0.46, cz: -0.03 }, { y: 0.42, rx: 0.34, rz: 0.28, cz: -0.16 }, { y: 0.5, rx: 0.05, rz: 0.04, cz: -0.2 }], 18, 28), mat.mate, "#ff8a1f", { p: [2.95, y, 1.0] }); planta(-0.85, y, Z0 + 0.35, 1.05, "#fff4e2"); books([2.6, y + 0.76, Z0 + 0.75], 3, 0.3); mug([-1.25, y + 0.76, Z0 + 0.85], "#1d9fc4"); lampara(-0.6, y + 2.55, 0.3, "#3d4fd1");
  k.add(rcyl(1.15, 1.15, 0.03, 0.01, 40), mat.mate, "#ffd45c", { p: [0.1, y + 0.02, 0.55] });

  // ================================================================ 1974, las tablas
  y = P;
  for (let i = 0; i < 4; i++) cinta(0.55 + i * 0.93, y, Z0 + 0.36, i % 2 ? "#ffb12e" : "#ff7a2e", 0.88);
  ventana(-0.85, y + 1.85, 1.05, 1.05, CREMA, "#ffd36b", (c, w, h) => { c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(w * 0.68, h * 0.38, 74, 0, 7); c.fill(); c.fillStyle = "#e88a2e"; for (let i = 0; i < 6; i++) c.fillRect(i * 90 - 10, h * (0.66 - ((i * 5) % 4) * 0.05), 82, h); });
  cartel(-2.4, y + 1.95, 1.65, 1.05, (c, w, h) => { c.fillStyle = "#1c5e55"; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = "#fff"; c.lineWidth = 4; c.font = `600 30px ${T.MONO}`; [["destino", "desde"], ["Denver", "89"], ["Honolulu", "185"], ["Reno", "49"]].forEach((f, i) => { c.fillText(f[0], 44, 58 + i * 52); c.fillText(f[1], 262, 58 + i * 52); c.strokeRect(28, 22 + i * 52, 206, 52); c.strokeRect(234, 22 + i * 52, 130, 52); }); }, "#b5713a");
  mesa(-2.35, y, Z0 + 0.62, 1.9, "#d98a45", "#8f4f22"); papers([-2.9, y + 0.76, Z0 + 0.6], 6); for (let i = 0; i < 9; i++) k.add(rbox(0.36, 0.17, 0.007, 0.002, 1), mat.mate, i % 3 ? "#ffe9b8" : "#ffc7a8", { p: [-2.2, y + 0.86, Z0 + 0.42 + i * 0.035], r: [-0.16, 0, 0] }); k.add(rbox(0.42, 0.1, 0.4, 0.02), mat.madera, "#8f4f22", { p: [-2.2, y + 0.8, Z0 + 0.56] }); planta(3.1, y, 0.9, 1.15, ROJO); lampara(-0.4, y + 2.55, 0.2, ROJO);
  // archivo de tarjetas de Pat
  k.at({ p: [1.75, y, 0.05] }, () => { k.add(rbox(1.5, 0.8, 0.6, 0.04, 3), mat.madera, "#c97a3c", { p: [0, 0.42, 0] }); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { k.add(rbox(0.31, 0.28, 0.03, 0.012), mat.madera, "#eaa55e", { p: [-0.53 + a * 0.355, 0.26 + b * 0.33, 0.3] }); k.add(rbox(0.1, 0.03, 0.04, 0.01), mat.metal, "#ffe08a", { p: [-0.53 + a * 0.355, 0.26 + b * 0.33, 0.32] }); } });
  mug([1.35, y + 0.82, 0.05], "#fff4e2"); listado([2.05, y + 0.82, 0.05], 0.12, 0.1);

  // ================================================================ 1941, Hawthorn Hall
  y = 2 * P;
  k.add(new THREE.BoxGeometry(W, 1.05, 0.05), mat.madera, "#7a3d1e", { p: [0, y + 0.53, Z0 + 0.03] }); for (let i = 0; i < 9; i++) k.add(rbox(0.62, 0.72, 0.04, 0.02), mat.madera, "#94502a", { p: [X0 + 0.4 + i * 0.8, y + 0.55, Z0 + 0.06] }); k.add(rbox(W, 0.08, 0.1, 0.02), mat.madera, "#b5713a", { p: [0, y + 1.08, Z0 + 0.06] });
  cartel(0.9, y + 1.98, 2.3, 1.25, (c, w, h) => { c.fillStyle = "#6fc6e8"; c.fillRect(0, 0, w, h); c.fillStyle = "#f3dca2"; c.beginPath(); c.moveTo(0, 0); c.lineTo(120, 0); c.quadraticCurveTo(70, 70, 96, h * 0.55); c.quadraticCurveTo(40, h * 0.8, 60, h); c.lineTo(0, h); c.fill(); c.beginPath(); c.moveTo(w, 20); c.lineTo(w - 60, 40); c.quadraticCurveTo(w - 110, 90, w - 50, 130); c.lineTo(w - 70, h); c.lineTo(w, h); c.fill(); c.strokeStyle = ROJO; c.lineWidth = 6; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(96, 150); c.quadraticCurveTo(200, 40, 330, 84); c.stroke(); c.fillStyle = ROJO; for (const [a, b] of [[96, 150], [178, 87], [252, 68], [330, 84]]) { c.beginPath(); c.arc(a, b, 10, 0, 7); c.fill(); } }, "#5d2f17");
  // radio de escucha
  mesa(-2.4, y, Z0 + 0.62, 1.75, "#a8602f", "#6b3517"); k.at({ p: [-2.4, y + 0.76, Z0 + 0.55] }, () => { k.add(rbox(1.25, 0.66, 0.44, 0.05, 3), mat.pintura, "#5f7a3c", { p: [0, 0.33, 0] }); k.add(rbox(1.12, 0.54, 0.03, 0.03), mat.plastico, "#2f3a24", { p: [0, 0.33, 0.215] }); for (const [x, q, c] of [[-0.36, 0.13, "#fff4e2"], [0, 0.13, "#fff4e2"]] as const) { k.add(rcyl(q, q, 0.03, 0.008, 24), mat.plastico, c, { p: [x, 0.42, 0.22], r: [Math.PI / 2, 0, 0] }); k.add(rbox(0.012, 0.1, 0.01, 0.003, 1), mat.mate, ROJO, { p: [x + 0.02, 0.45, 0.262], r: [0, 0, -0.5] }); } for (let i = 0; i < 5; i++) k.add(rcyl(0.04, 0.035, 0.05, 0.01, 14), mat.plastico, i % 2 ? AMARILLO : "#fff4e2", { p: [-0.44 + i * 0.16, 0.16, 0.22], r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 6; i++) k.add(rbox(0.26, 0.016, 0.02, 0.005, 1), mat.mate, "#96b06a", { p: [0.36, 0.28 + i * 0.045, 0.232] }); k.add(tube([[0.5, 0.64, -0.1], [0.52, 1.2, -0.1]], 0.012, 3), mat.metal, "#dfe3f5"); });
  { const m = glow("#ff5a3c", 1), l = bulb(0.04, [-1.88, y + 0.94, Z0 + 0.79], m); tick.push((_, t) => { l.visible = Math.sin(t * 6) * Math.sin(t * 2.3) > -0.2; }); }
  k.at({ p: [2.75, y, Z0 + 0.32] }, () => { k.add(rbox(1.2, 2.3, 0.44, 0.03), mat.madera, "#6b3517", { p: [0, 1.15, 0] }); for (let f = 0; f < 4; f++) { k.add(rbox(1.06, 0.46, 0.03, 0.01), mat.mate, "#3a1a0c", { p: [0, 0.38 + f * 0.54, 0.215] }); let x = -0.48; while (x < 0.42) { const w = rnd(0.05, 0.1), h = rnd(0.28, 0.42); k.add(rbox(w, h, 0.22, 0.01), mat.pintura, ["#1d9fc4", AMARILLO, "#5f7a3c", "#fff4e2", "#ff8a3c", "#5a45c9"][(rnd() * 6) | 0], { p: [x + w / 2, 0.16 + f * 0.54 + h / 2, 0.2] }); x += w + 0.006; } } });
  k.at({ p: [1.35, y, 0.35] }, () => { k.add(rcyl(0.62, 0.62, 0.07, 0.03, 36), mat.madera, "#c97a3c", { p: [0, 0.66, 0] }); k.add(rcyl(0.09, 0.07, 0.62), mat.madera, "#8f4f22", { p: [0, 0.05, 0] }); k.add(rcyl(0.34, 0.3, 0.06), mat.madera, "#8f4f22"); }); papers([1.2, y + 0.73, 0.35], 5); mug([1.72, y + 0.73, 0.25], "#fff4e2"); books([1.55, y + 0.73, 0.62], 2, 0.6);
  k.add(rbox(3.6, 0.03, 1.9, 0.01), mat.mate, "#2f7d62", { p: [-0.6, y + 0.03, 0.75] }); k.add(rbox(3.3, 0.032, 1.6, 0.01), mat.mate, "#f3c04e", { p: [-0.6, y + 0.034, 0.75] }); k.add(rbox(3.1, 0.034, 1.4, 0.01), mat.mate, "#2f7d62", { p: [-0.6, y + 0.038, 0.75] }); lampara(-0.6, y + 2.55, 0.2, "#2f7d62"); reloj(-1.02, y + 2.0, 4, 35, "#5d2f17", 0.9);

  // ================================================================ 1999, Banco Cafetero del Sur
  y = 3 * P;
  ventana(0.1, y + 1.75, 2.2, 1.35, CREMA, "#17134f", (c, w, h) => { for (let i = 0; i < 9; i++) { const a = i * 58 - 6, hh = h * (0.25 + ((i * 7) % 5) * 0.09); c.fillStyle = i % 2 ? "#2d2880" : "#38329a"; c.fillRect(a, h - hh, 54, hh); c.fillStyle = "#ffd96b"; for (let q = 0; q < 10; q++) if ((q * 7 + i * 3) % 4) c.fillRect(a + 9 + (q % 2) * 22, h - hh + 12 + Math.floor(q / 2) * 22, 12, 11); } for (const [a, b, q, col] of [[110, 80, 56, "#ff6fae"], [330, 62, 44, "#7dffb0"], [430, 110, 34, "#ffd21f"]] as const) { c.strokeStyle = col; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const z = (i * Math.PI) / 6; c.beginPath(); c.moveTo(a + Math.cos(z) * q * 0.35, b + Math.sin(z) * q * 0.35); c.lineTo(a + Math.cos(z) * q, b + Math.sin(z) * q); c.stroke(); } } });
  servidor(-3.05, y, Z0 + 0.36, "#ffcc1a", "#ff5a3c"); servidor(-2.1, y, Z0 + 0.36, "#ffcc1a", "#7dffb0"); mesa(2.15, y, Z0 + 0.62, 1.9, "#ff8fb8", "#c94a7e"); monitor(1.95, y + 0.76, Z0 + 0.5, ["31/12/99", "23:58", "", "01/01/00 ?"], "#dfe3f5"); reloj(2.15, y + 2.3, 11, 58, ROJO, 1.25); archivador(3.2, y, 0.05, "#1d9fc4", 2); mug([2.85, y + 0.76, Z0 + 0.85], ROJO);
  // arbolito
  k.at({ p: [3.0, y, 1.25] }, () => { k.add(rcyl(0.17, 0.2, 0.26), mat.pintura, ROJO); for (let i = 0; i < 4; i++) k.add(turned([[0.001, 0], [0.5 - i * 0.1, 0], [0.47 - i * 0.1, 0.05], [0.1 - i * 0.02, 0.42], [0, 0.44]], 22), mat.mate, i % 2 ? "#23a85c" : "#1c9450", { p: [0, 0.26 + i * 0.28, 0] }); });
  { const cs = [ROJO, AMARILLO, "#7ad7ff", "#ff6fae"].map((c) => glow(c, 1)); for (let i = 0; i < 18; i++) { const h = i / 18, a = i * 2.1, q = 0.48 * (1 - h * 0.84); bulb(0.042, [3.0 + Math.cos(a) * q, y + 0.36 + h * 1.0, 1.25 + Math.sin(a) * q], cs[i % 4]); } bulb(0.075, [3.0, y + 1.6, 1.25], cs[1]); for (let i = 0; i < 26; i++) { const x = X0 + 0.15 + i * 0.275; bulb(0.045, [x, y + 2.86 - Math.abs(Math.sin(i * 0.52)) * 0.18, Z0 + 0.12], cs[i % 4]); } tick.push((_, t) => cs.forEach((m, i) => m.color.copy(m.userData.base as THREE.Color).multiplyScalar(0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.6)))); }
  lampara(-0.6, y + 2.5, 0.4, AMARILLO); papers([-0.9, y + 0.02, 0.4], 2);

  // ================================================================ azotea: los tres mentores
  y = RT;
  k.add(rbox(1.5, 0.12, 0.55, 0.04, 3), mat.madera, "#ffcc1a", { p: [-2.9, y + 0.46, 0.55] }); for (const x of [-3.45, -2.35]) k.add(rbox(0.1, 0.42, 0.45, 0.02), mat.madera, "#e09a1a", { p: [x, y + 0.22, 0.55] }); planta(-4.75, y, 1.2, 1.1, "#1d9fc4"); planta(3.15, y, 1.1, 1.1, "#ff6fae");
  k.at({ p: [1.0, y, 0.35] }, () => { k.add(rcyl(0.42, 0.42, 0.06, 0.02, 30), mat.pintura, "#fff4e2", { p: [0, 0.62, 0] }); k.add(rcyl(0.05, 0.05, 0.6), mat.metal, "#8f93bd"); k.add(rcyl(0.26, 0.24, 0.05), mat.metal, "#8f93bd"); }); caja([1.0, y + 0.68, 0.35], 0.42, 0.06, 0.42, 0.2); mug([1.28, y + 0.68, 0.5], "#1d9fc4");
  { const cs = [AMARILLO, "#ff6fae", "#7ad7ff"].map((c) => glow(c, 1)); for (const [a, b] of [[-5.1, 3.5]]) { for (const x of [a, b]) k.add(rcyl(0.035, 0.03, 2.78), mat.pintura, TINTA, { p: [x, y, Z1 - 0.25] }); const pts: V3[] = []; for (let i = 0; i <= 18; i++) { const q = i / 18; pts.push([a + (b - a) * q, y + 2.75 - Math.sin(q * Math.PI) * 0.3, Z1 - 0.25]); if (i && i < 18) bulb(0.07, [pts[i][0], pts[i][1] - 0.07, pts[i][2]], cs[i % 3]); } k.add(tube(pts, 0.012, 24, 5), mat.mate, TINTA); } }

  // fuegos artificiales de la medianoche
  const NF = 6, NC = 110, fp = new Float32Array(NF * NC * 3), fc = new Float32Array(NF * NC * 3), fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fp, 3).setUsage(THREE.DynamicDrawUsage)); fg.setAttribute("color", new THREE.BufferAttribute(fc, 3).setUsage(THREE.DynamicDrawUsage));
  const fuegos = new THREE.Points(fg, new THREE.PointsMaterial({ size: 9, map: T.canvasTex(32, 32, (c) => { c.clearRect(0, 0, 32, 32); c.fillStyle = "#fff"; c.beginPath(); c.arc(16, 16, 14, 0, 7); c.fill(); }), sizeAttenuation: false, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); fuegos.frustumCulled = false; scene.add(fuegos);
  const cohete = [...Array(NF)].map((_, i) => ({ t: -i * 0.6, o: new THREE.Vector3(), c: new THREE.Color(), dir: [...Array(NC)].map(() => new THREE.Vector3().randomDirection().multiplyScalar(0.7 + Math.random() * 0.3)) }));

  scene.add(k.build(), dyn);

  // ---------------------------------------------------------------- gente
  const GENTE: [Quien, Parada, number, number, number, Gesture, Mood][] = [
    ["sam", "sotano", -0.55, 0.95, 0.35, "", "preocupado"], ["ruth", "sotano", 0.62, 0.3, 0.1, "senala", "alegre"], ["kessler", "sotano", -2.15, 0.75, 0.3, "tirantes", "serio"],
    ["lena", "p1", -0.35, 0.8, 0.2, "saluda", "alegre"], ["wes", "p1", 1.35, 0.55, -0.2, "", "alegre"],
    ["nora", "p2", -1.15, 0.75, 0.3, "", "alegre"], ["pat", "p2", 0.55, 0.95, -0.1, "papel", "normal"],
    ["iris", "p3", 0.1, 0.95, 0.25, "piensa", "normal"], ["penrose", "p3", -1.55, 0.6, 0.35, "", "preocupado"],
    ["camilo", "p4", 0.75, 0.75, 0.1, "mira-reloj", "preocupado"], ["beatriz", "p4", -0.9, 0.85, 0.25, "cafe", "normal"],
    ["margarita", "azotea", -1.4, 1.0, 0.25, "saluda", "alegre"], ["gus", "azotea", 0.05, 0.85, 0.1, "cruzado", "normal"], ["rochy", "azotea", 2.05, 0.95, -0.1, "", "alegre"],
  ];
  const figs: { f: Figure; p: Parada; g: Gesture; m: Mood }[] = [];
  const entra = async (l: typeof GENTE) => { await cargarFiguras(l.map((q) => q[0])); for (const [who, p, x, z, h, g, m] of l) { const f = new Figure(who); f.root.position.set(x, PISO[p] * P, z); f.root.scale.multiplyScalar(1.18); f.heading = f.root.rotation.y = h + 0.12; f.gesture = g; f.mood = m; scene.add(f.root); figs.push({ f, p, g, m }); for (let i = 0; i < 12; i++) f.update(0.1); } r.shadowMap.needsUpdate = true; };
  await entra(GENTE.slice(0, 5));

  // ---------------------------------------------------------------- luz
  const hemi = new THREE.HemisphereLight("#ffffff", "#ffd9b8", 1.15); scene.add(hemi);
  const sol = new THREE.DirectionalLight("#fff0d0", 2.7); sol.position.set(9, 21, 20); sol.target.position.set(-1, 6.5, 0); Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 14, bottom: -14, near: 1, far: 60 }); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); sol.shadow.normalBias = 0.03; sol.shadow.bias = -0.0004; sol.shadow.radius = 3; scene.add(sol, sol.target);
  const calida = new THREE.PointLight("#ffd9a0", 0, 8, 1.4); scene.add(calida);
  scene.environmentIntensity = 0.42;

  // ---------------------------------------------------------------- cámara y paradas
  let w = 1, h = 1, sx = 0, sy = 0, hueco = 1, alto = 1;
  const de = { a: "calle" as Parada, b: "calle" as Parada, k: 0 }, q = { c: new THREE.Vector3(), h: 27, w: 13, yaw: 0.3, pitch: 0.1, piso: 0, noche: 0 }, fondo = new THREE.Color(), fa = new THREE.Color(), puntero = { x: 0, y: 0, sx: 0, sy: 0 };
  /** El hueco libre de texto: dónde cae el centro del edificio (−1..1) y qué parte de la pantalla ocupa. */
  function resize() {
    w = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight; const movil = w < 900; r.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : w * h > 2.6e6 ? 1.25 : 1.6)); r.setSize(w, h, false);
    cam.aspect = w / h; const barra = (movil ? 66 : 92) / h; sy = barra; alto = 1 - barra; if (movil) { sx = 0; hueco = 0.96; } else { sx = 0.42; hueco = 0.545; } cam.updateProjectionMatrix();
  }
  const mezcla = (a: number, b: number, t: number) => a + (b - a) * t, suave = (t: number) => t * t * (3 - 2 * t), noche = (p: Parada) => (p === "p4" ? 0.75 : p === "azotea" ? 1 : 0);
  const v3 = new THREE.Vector3(), rayo = new THREE.Raycaster(), cajas = (Object.keys(PISO) as Parada[]).filter((p) => p !== "calle" && p !== "terminal").map((p) => ({ p, b: new THREE.Box3(new THREE.Vector3(X0 - SHAFT, PISO[p] * P, Z0), new THREE.Vector3(X1, PISO[p] * P + (p === "azotea" ? 4.5 : H), Z1)) }));
  const apunta = (e: PointerEvent | MouseEvent) => { const b = canvas.getBoundingClientRect(); rayo.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), cam); let mejor: Parada | null = null, d = 1e9; for (const c of cajas) { const i = rayo.ray.intersectBox(c.b, v3); if (i && i.distanceTo(cam.position) < d) { d = i.distanceTo(cam.position); mejor = c.p; } } return mejor; };
  let encima: Parada | null = null, ultima = 0, viva = true, color = "", fps = 60, primera = true;
  canvas.addEventListener("click", (e) => { apunta(e); if (rayo.ray.intersectsBox(byte.caja(new THREE.Box3()))) return byte.saluda(); const p = apunta(e); if (p) alPulsar(p); });
  addEventListener("pointermove", (e: PointerEvent) => { puntero.x = (e.clientX / innerWidth) * 2 - 1; puntero.y = (e.clientY / innerHeight) * 2 - 1; encima = e.target === canvas ? apunta(e) : null; canvas.style.cursor = encima ? "pointer" : ""; }, { passive: true });

  function cuadro(ms: number) {
    const dt = Math.min(0.05, (ms - ultima) / 1000 || 0.016), t = ms / 1000; ultima = ms; fps += (1 / dt - fps) * 0.05;
    const A = VISTA[de.a], B = VISTA[de.b], e = quieto ? Math.round(de.k) : suave(de.k), go = primera || quieto ? 1 : 1 - Math.exp(-dt * 9), N = mezcla(noche(de.a), noche(de.b), e);
    for (const i of [0, 1, 2] as const) v3.setComponent(i, mezcla(A.c[i], B.c[i], e)); q.c.lerp(v3, go);
    for (const x of ["h", "w", "yaw", "pitch"] as const) q[x] += (mezcla(A[x], B[x], e) - q[x]) * go; q.noche += (N - q.noche) * go;
    fondo.set(FONDO[de.a]).lerp(fa.set(FONDO[de.b]), e); (scene.background as THREE.Color).lerp(fondo, go); { const c = "#" + (scene.background as THREE.Color).getHexString(); if (c !== color) alColor((color = c)); } tm.material.color.set(FONDO.sotano);
    puntero.sx += (puntero.x - puntero.sx) * Math.min(1, dt * 4); puntero.sy += (puntero.y - puntero.sy) * Math.min(1, dt * 4);
    const tan = Math.tan((cam.fov * Math.PI) / 360), dist = Math.max(q.h / alto / 2 / tan, q.w / hueco / 2 / tan / cam.aspect), yaw = q.yaw + (quieto ? 0 : puntero.sx * 0.07), pit = q.pitch + (quieto ? 0 : puntero.sy * 0.025);
    cam.position.set(q.c.x + Math.sin(yaw) * Math.cos(pit) * dist, q.c.y + Math.sin(pit) * dist, q.c.z + Math.cos(yaw) * Math.cos(pit) * dist); cam.lookAt(q.c); cam.far = dist + 90; cam.near = Math.max(1, dist - 25);
    cam.setViewOffset(w, h, (-sx * w) / 2, (-sy * h) / 2, w, h);
    const piso = PISO[e > 0.5 ? de.b : de.a] * P, dy = piso - cabina.position.y; cabina.position.y += primera || quieto ? dy : Math.sign(dy) * Math.min(Math.abs(dy), dt * Math.max(1.2, Math.min(9, Math.abs(dy) * 3))); byte.sube = quieto || primera ? 0 : dy;
    sol.intensity = 2.7 - q.noche * 1.75; hemi.intensity = 1.15 - q.noche * 0.35; sol.color.set("#fff0d0").lerp(fa.set("#a9b4ff"), q.noche); calida.intensity = 26 * q.noche; calida.position.set(0.6, q.c.y + 0.9, 2.9); nubes.visible = q.noche < 0.6; nubes.position.y = q.noche * 26; em.opacity = q.noche; scene.environmentIntensity = 0.42 - q.noche * 0.16;
    for (const f of tick) f(dt, t);
    const lejos = q.h > 14; for (const { f, p, g, m } of figs) { const cerca = Math.abs(PISO[p] * P + 1.5 - q.c.y) < q.h * 0.72; f.root.visible = lejos || Math.abs(PISO[p] * P + 1.5 - q.c.y) < q.h * 1.1 + 2; if (!cerca && !lejos) continue; const s = encima === p && lejos; f.gesture = lluvia >= 0 && p === "sotano" ? "celebra" : s ? "saluda" : g; f.mood = lluvia >= 0 && p === "sotano" ? "risa" : m; f.update(dt); }
    if (lluvia >= 0) { lluvia += dt; monedas.forEach((o, i) => { const c = caen[i]; c.v.y -= 9 * dt; o.position.addScaledVector(c.v, dt); o.rotation.x += dt * 5; o.rotation.z += dt * 3; const s = -P + 0.05; if (o.position.y < s) { o.position.y = s; c.v.multiplyScalar(0.45); c.v.y = Math.abs(c.v.y) * 0.9; if (c.v.length() < 0.5) { c.v.set(0, 0, 0); o.rotation.set(0, i, 0); } } }); if (lluvia > 6) lluvia = -1; }
    fuegos.visible = q.noche > 0.4;
    if (fuegos.visible) { cohete.forEach((c, i) => { c.t += dt; if (c.t > 1.9) { c.t = -Math.random(); } if (c.t < 0) { for (let j = 0; j < NC; j++) fc.fill(0, (i * NC + j) * 3, (i * NC + j) * 3 + 3); c.o.set(rnd(-13, 9), RT + rnd(-2.5, 7.5), -9); c.c.set([AMARILLO, "#ff6fae", "#7ad7ff", "#7dffb0", ROJO][(Math.random() * 5) | 0]); return; } const R = 3 * (1 - Math.exp(-c.t * 3)), a = Math.max(0, 1 - c.t / 1.8) * q.noche; c.dir.forEach((d, j) => { const n = (i * NC + j) * 3; fp[n] = c.o.x + d.x * R; fp[n + 1] = c.o.y + d.y * R - c.t * c.t * 0.5; fp[n + 2] = c.o.z; fc[n] = c.c.r * a; fc[n + 1] = c.c.g * a; fc[n + 2] = c.c.b * a; }); }); fg.attributes.position.needsUpdate = fg.attributes.color.needsUpdate = true; }
    r.render(scene, cam); primera = false;
  }
  resize(); new ResizeObserver(resize).observe(canvas); r.shadowMap.needsUpdate = true; r.compile(scene, cam);
  const arranca = () => r.setAnimationLoop(viva && !document.hidden ? cuadro : null); document.addEventListener("visibilitychange", arranca); arranca();
  void entra(GENTE.slice(5, 11)).then(() => entra(GENTE.slice(11)));

  return {
    /** Entre qué dos paradas está la página, y cuánto lleva de una a otra. */
    va(a: Parada, b: Parada, k0: number) { de.a = a; de.b = b; de.k = k0; },
    /** La página tapa el edificio: no hace falta dibujar. */
    activa(v: boolean) { if (v !== viva) { viva = v; arranca(); } },
    resuelto() { lluvia = 0; monedas.forEach((o, i) => { o.visible = true; o.position.set(1.4 + rnd(-0.3, 0.3), -P + 1.7, -1.3); caen[i].v.set(rnd(-1.6, 1.9), rnd(2, 4.2), rnd(1.4, 3.4)); }); T.redraw(salidaSotano.tex!, (c) => monitorTex(c, ["factura 2387.50", "pagado  2386.75", "", "> 0.75"])); },
    visita(n: number) { T.redraw(contador!, (c) => monitorTex(c, ["Visitante", "número", "  " + n])); },
    fps: () => fps, llamadas: () => r.info.render,
    lista: () => figs.length === GENTE.length,
  };
}
export type Edificio = Awaited<ReturnType<typeof edificio>>;
