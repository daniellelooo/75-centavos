// Las figuritas: cabeza tallada, pelo por mechones, cara pintada en una lámina y ropa por secciones.
// Se animan a saltos de pose, como una maqueta filmada fotograma a fotograma.
import * as THREE from "three";
import { loft, plate, rbox, rnd, tube, turned, type V3 } from "../engine/build";
import { canvasTex, checks, redraw, type Ctx } from "../engine/textures";

const HEAD_Y = 0.36; // centro de la cabeza respecto al cuello
const paint = (color: string, o: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.38, ...o });

/** Punto de la superficie de la cabeza en una dirección. */
function skull(d: THREE.Vector3, k = 1, jaw = 1): THREE.Vector3 {
  const n = 2.35;
  const r = 1 / Math.pow(Math.abs(d.x) ** n + Math.abs(d.y) ** n + Math.abs(d.z) ** n, 1 / n);
  const p = d.clone().multiplyScalar(r);
  const low = Math.max(0, -p.y);
  p.x *= 1 - 0.2 * low * low * jaw;
  p.z *= p.z > 0 ? 1 - 0.1 * low * jaw : 1 - 0.18 * low;
  const cheek = Math.exp(-((p.y + 0.3) ** 2) * 9) * Math.exp(-((Math.abs(p.x) - 0.55) ** 2) * 9) * (p.z > 0 ? 1 : 0);
  p.multiplyScalar(1 + cheek * 0.035);
  return p.multiply(new THREE.Vector3(0.335, 0.325, 0.315)).multiplyScalar(k);
}

function headGeo(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 56, 42), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = skull(v); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals();
  return g;
}

/** Lámina de la cara: la misma cabeza, un pelo más grande, con la pintura proyectada de frente. */
function faceGeo(): THREE.BufferGeometry {
  const N = 40, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const u = i / N, v = j / N, a = (u - 0.5) * 2.1, b = (v - 0.5) * 1.75;
    const q = skull(new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), 1.007);
    pos.push(q.x, q.y, q.z); uv.push(0.5 + q.x / 0.62, 0.5 + q.y / 0.62);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Casquete de pelo con surcos tallados. hairline(ángulo) da la altura donde empieza (0 = frente). */
function hairCap(hairline: (a: number) => number, thick: number, grooves: number, part = 0): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 128, 60), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const a = Math.atan2(v.x, v.z), h = hairline(a);
    const t = THREE.MathUtils.smoothstep(v.y, h - 0.05, h + 0.14);
    let k = THREE.MathUtils.lerp(0.93, 1 + thick, t);
    const away = Math.min(1, (1 - Math.abs(v.y)) * 3);
    k += t * away * 0.013 * Math.sin(a * grooves + v.y * 5) + t * away * 0.006 * Math.sin(a * grooves * 2.7 + v.y * 9);
    if (part) k -= t * 0.07 * Math.exp(-((v.x / 0.05) ** 2)) * (v.z > -0.5 ? 1 : 0) * (v.y > 0 ? 1 : 0);
    const q = skull(v, k, 0.3);
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Un mechón: cinta gruesa que sigue una curva, ancha en medio y en punta al final. */
function lock(points: V3[], width: number, thick: number, tip = 0.12, seg = 16): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)));
  const R = 10, pos: number[] = [], idx: number[] = [], uv: number[] = [];
  for (let j = 0; j <= seg; j++) {
    const t = j / seg, c = curve.getPoint(t), T = curve.getTangent(t);
    const N = c.clone().setY(c.y * 0.6).normalize(); N.addScaledVector(T, -N.dot(T)).normalize();
    const B = new THREE.Vector3().crossVectors(T, N);
    const w = width * (t < 0.55 ? 0.72 + 0.28 * Math.sin((t / 0.55) * Math.PI / 2) : tip + (1 - tip) * Math.cos(((t - 0.55) / 0.45) * Math.PI / 2));
    const th = thick * Math.min(1, 0.12 + t * 5) * (t < 0.7 ? 1 : 0.35 + 0.65 * Math.cos(((t - 0.7) / 0.3) * Math.PI / 2));
    for (let i = 0; i <= R; i++) {
      const a = (i / R) * Math.PI * 2;
      const q = c.clone().addScaledVector(B, Math.cos(a) * w).addScaledVector(N, Math.sin(a) * th);
      pos.push(q.x, q.y, q.z); uv.push(i / R, t);
    }
  }
  const W = R + 1;
  for (let j = 0; j < seg; j++) for (let i = 0; i < R; i++) { const a = j * W + i; idx.push(a, a + W + 1, a + 1, a, a + W, a + W + 1); }
  const last = seg * W;
  for (let i = 1; i < R - 1; i++) idx.push(last, last + i + 1, last + i, 0, i, i + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/** Tirabuzón. */
function ringlet(x: number, y: number, z: number, len: number, r: number, thick: number, turns: number, dir: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [], n = 60;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * turns * Math.PI * 2 * dir, k = r * (0.75 + 0.35 * Math.sin(t * Math.PI)) * (1 - 0.35 * t);
    pts.push(new THREE.Vector3(x + Math.cos(a) * k, y - t * len, z + Math.sin(a) * k));
  }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 84, thick, 9, false);
  const p = g.getAttribute("position") as THREE.BufferAttribute, W = 10;
  for (let j = 0; j <= 84; j++) {
    const t = j / 84, k = Math.min(1, 0.5 + t * 4) * (t > 0.8 ? Math.max(0.12, Math.cos(((t - 0.8) / 0.2) * 1.45)) : 1);
    const c = new THREE.Vector3(); for (let i = 0; i < W - 1; i++) c.add(new THREE.Vector3().fromBufferAttribute(p, j * W + i)); c.divideScalar(W - 1);
    for (let i = 0; i < W; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, j * W + i).sub(c).multiplyScalar(k).add(c); p.setXYZ(j * W + i, v.x, v.y, v.z); }
  }
  g.computeVertexNormals();
  return g;
}

export type Mood = "normal" | "sorpresa" | "serio" | "alegre" | "preocupado" | "risa";
interface Face { iris: string; brow: string; browW: number; lash: boolean; blush: string }

function paintFace(c: Ctx, f: Face, mood: Mood, blink: boolean, mouth: number) {
  c.clearRect(0, 0, 512, 512);
  const eyeY = 268, dx = 82, tall = mood === "sorpresa" ? 1.14 : mood === "serio" ? 0.86 : 1;
  for (const s of [-1, 1]) {
    c.save(); c.translate(256 + s * dx, eyeY);
    const g = c.createRadialGradient(s * 34, 78, 2, s * 34, 78, 46);
    g.addColorStop(0, f.blush); g.addColorStop(1, "rgba(220,90,70,0)");
    c.fillStyle = g; c.fillRect(-60, 20, 160, 120);
    c.strokeStyle = "#2a1712"; c.lineCap = "round";
    if (blink || mood === "alegre") {
      c.lineWidth = 9; c.beginPath();
      if (mood === "alegre") c.arc(0, 16, 26, Math.PI * 1.14, Math.PI * 1.86); else c.arc(0, -10, 28, Math.PI * 0.18, Math.PI * 0.82);
      c.stroke();
    } else {
      c.scale(1, tall);
      c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(0, 0, 30, 37, 0, 0, 7); c.fill();
      c.save(); c.clip();
      c.fillStyle = f.iris; c.beginPath(); c.ellipse(-s * 3, 3, 23, 31, 0, 0, 7); c.fill();
      c.fillStyle = "#1b0f0d"; c.beginPath(); c.ellipse(-s * 3, 3, 13, 19, 0, 0, 7); c.fill();
      c.fillStyle = "rgba(60,25,15,.28)"; c.fillRect(-40, -44, 80, 24);
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(6, -11, 8, 10, 0, 0, 7); c.fill();
      c.globalAlpha = 0.6; c.beginPath(); c.arc(-9, 17, 4.5, 0, 7); c.fill(); c.restore();
      c.lineWidth = 9; c.beginPath(); c.ellipse(0, 2, 31, 38, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      if (f.lash) { c.lineWidth = 6; c.beginPath(); c.moveTo(s * 27, -14); c.lineTo(s * 41, -23); c.stroke(); }
    }
    c.restore();
    c.save(); c.translate(256 + s * dx, eyeY - 60 - (mood === "sorpresa" ? 14 : mood === "serio" ? -8 : 0));
    c.rotate(s * (mood === "serio" ? 0.24 : mood === "sorpresa" ? -0.1 : -0.02));
    c.strokeStyle = f.brow; c.lineCap = "round"; c.lineWidth = f.browW;
    c.beginPath(); c.moveTo(-26, 4); c.quadraticCurveTo(0, -9, 27, 3); c.stroke(); c.restore();
  }
  c.save(); c.translate(256, 374); c.strokeStyle = "#7a2f26"; c.fillStyle = "#6b1f1f"; c.lineCap = "round"; c.lineWidth = 7;
  if (mouth > 0.1) {
    c.beginPath(); c.ellipse(0, 0, 17 + mouth * 5, 6 + mouth * 15, 0, 0, 7); c.fill();
    c.fillStyle = "#d9695c"; c.beginPath(); c.ellipse(0, mouth * 11, 11, 5, 0, 0, 7); c.fill();
  } else {
    c.beginPath();
    if (mood === "alegre") c.arc(0, -20, 34, 0.45, Math.PI - 0.45);
    else if (mood === "serio") { c.moveTo(-17, 3); c.lineTo(17, 0); }
    else if (mood === "sorpresa") c.ellipse(0, 0, 9, 12, 0, 0, 7);
    else { c.moveTo(-20, -4); c.quadraticCurveTo(2, 9, 23, -7); }
    c.stroke();
  }
  c.restore();
}

export interface Pose {
  legL: number; legR: number; armLx: number; armRx: number; armLz: number; armRz: number;
  elbL: number; elbR: number; yaw: number; pitch: number; tilt: number; lean: number; twist: number; bob: number;
}
const REST: Pose = { legL: 0, legR: 0, armLx: 0.05, armRx: 0.05, armLz: 0.16, armRz: 0.16, elbL: -0.22, elbR: -0.22, yaw: 0, pitch: 0, tilt: 0, lean: 0, twist: 0, bob: 0 };

export class Figure {
  readonly root = new THREE.Group();
  private body = new THREE.Group();
  private head = new THREE.Group();
  private arm: Record<"L" | "R", { up: THREE.Group; low: THREE.Group; hand: THREE.Group }>;
  private leg: Record<"L" | "R", THREE.Group>;
  private tex: THREE.CanvasTexture;
  private pose: Pose = { ...REST };
  private face: Face;
  private lastFace = "";
  private acc = 0;
  private t = rnd(0, 9);
  private nextBlink = 2;
  mood: Mood = "normal";
  speaking = false;
  walking = 0;
  sitting = false;
  typing = false;
  gesture: "" | "senala" | "piensa" | "celebra" | "papel" | "brazos" | "telefono" = "";
  lookAt: THREE.Vector3 | null = null;
  heading = 0;

  constructor(readonly who: "sam" | "ruth" | "kessler") {
    const sam = who !== "ruth"; // Kessler: de momento, el molde de Sam
    const skin = paint(sam ? "#eab38b" : "#f0bd9c", { roughness: 0.58, sheen: 0.3, sheenColor: new THREE.Color("#ff9d7a") });
    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => {
      const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = x.receiveShadow = true; parent.add(x); return x;
    };
    this.root.add(this.body);

    // ---- cabeza
    this.head.position.y = 0.87;
    this.body.add(this.head);
    const H = new THREE.Group(); H.position.y = HEAD_Y - 0.06; this.head.add(H);
    add(H, headGeo(), skin);
    for (const s of [-1, 1]) add(H, loft([{ y: -0.06, rx: 0.01, rz: 0.01 }, { y: -0.03, rx: 0.022, rz: 0.03 }, { y: 0.02, rx: 0.026, rz: 0.042 }, { y: 0.055, rx: 0.02, rz: 0.03 }, { y: 0.07, rx: 0.002, rz: 0.004 }], 12, 14), skin, [s * 0.335, -0.035, -0.01], [0.15, 0, -s * 0.16]);
    const nose = new THREE.SphereGeometry(0.03, 16, 12); nose.scale(0.9, 0.78, 1);
    add(H, nose, skin, [0, -0.055, 0.312]);
    this.face = sam
      ? { iris: "#7a4a22", brow: "#1d2045", browW: 13, lash: false, blush: "rgba(222,92,66,.34)" }
      : { iris: "#4f7f58", brow: "#9c3517", browW: 9, lash: true, blush: "rgba(228,84,74,.42)" };
    this.tex = canvasTex(512, 512, (c) => paintFace(c, this.face, "normal", false, 0));
    const fm = paint("#ffffff", { map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, clearcoat: 0.6 });
    add(H, faceGeo(), fm).castShadow = false;

    if (sam) {
      const hair = paint("#262b5c", { roughness: 0.55, clearcoat: 0.22, side: THREE.DoubleSide });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 1.05 ? 0.3 : f < 1.8 ? 0.02 : -0.5; }, 0.13, 17), hair);
      // flequillo recto en mechones, con el corte algo desigual
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4, a = u * 1.02, out = (r: number, y: number): V3 => [Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 0.97];
        const end = 0.068 + (i % 2) * 0.017 + Math.abs(u) * -0.02 + (i === 5 ? 0.016 : 0);
        add(H, lock([out(0.17, 0.352), out(0.3, 0.29), out(0.361, 0.185), out(0.368, end)], 0.052, 0.024, 0.45), hair);
      }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const a = s * (1.2 + k * 0.26), o = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r * 0.97];
        add(H, lock([o(0.26, 0.3), o(0.365, 0.19), o(0.392, 0.05), o(0.375, -0.1 - k * 0.035)], 0.058, 0.028, 0.3), hair);
      }
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k - 3) * 0.33, o = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r * 0.97];
        add(H, lock([o(0.3, 0.24), o(0.39, 0.08), o(0.388, -0.1), o(0.33, -0.235 + (k % 2) * 0.02)], 0.07, 0.03, 0.35), hair);
      }
      add(H, lock([[-0.04, 0.335, 0.0], [0.04, 0.362, -0.07], [0.13, 0.333, -0.17], [0.17, 0.26, -0.25]], 0.05, 0.02, 0.35), hair);
    } else {
      const hair = paint("#c43d17", { roughness: 0.4, clearcoat: 0.5, side: THREE.DoubleSide });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 0.75 ? 0.62 - f * 0.18 : f < 1.7 ? 0.2 : -0.6; }, 0.14, 15, 1), hair);
      // raya en medio: dos cortinas que caen hacia las sienes
      for (const s of [-1, 1]) {
        add(H, lock([[s * 0.02, 0.365, 0.13], [s * 0.1, 0.33, 0.25], [s * 0.23, 0.2, 0.295], [s * 0.34, 0.03, 0.17]], 0.056, 0.032, 0.4), hair);
        add(H, lock([[s * 0.03, 0.39, 0.05], [s * 0.16, 0.345, 0.17], [s * 0.3, 0.2, 0.2], [s * 0.385, 0.0, 0.09]], 0.066, 0.034, 0.4), hair);
        add(H, lock([[s * 0.05, 0.4, -0.06], [s * 0.24, 0.32, 0.03], [s * 0.38, 0.14, 0.03], [s * 0.405, -0.08, 0.0]], 0.075, 0.034, 0.5), hair);
        add(H, ringlet(s * 0.345, 0.04, 0.13, 0.42, 0.04, 0.036, 3.1, s), hair);
        add(H, ringlet(s * 0.4, 0.03, 0.03, 0.5, 0.045, 0.04, 3.4, -s), hair);
        add(H, ringlet(s * 0.375, 0.02, -0.1, 0.5, 0.048, 0.043, 3.2, s), hair);
        add(H, ringlet(s * 0.27, -0.02, -0.24, 0.48, 0.05, 0.046, 3, -s), hair);
        add(H, ringlet(s * 0.1, -0.05, -0.32, 0.48, 0.05, 0.048, 3, s), hair);
      }
      // gafas de pasta ámbar
      const frame = paint("#e9a51c", { roughness: 0.25, clearcoat: 1 });
      const glass = new THREE.MeshPhysicalMaterial({ color: "#ffeec2", transparent: true, opacity: 0.13, roughness: 0.05, depthWrite: false });
      for (const s of [-1, 1]) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2, e = 2 / 2.9, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * 0.079, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * 0.07;
          pts.push(new THREE.Vector3(x, y, -Math.abs(s * 0.1 + x) * 0.18));
        }
        add(H, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.0105, 8, true), frame, [s * 0.1, -0.018, 0.352]);
        add(H, new THREE.CircleGeometry(0.075, 28), glass, [s * 0.1, -0.018, 0.336], [0, s * 0.18, 0]).castShadow = false;
        add(H, tube([[s * 0.178, 0.004, 0.322], [s * 0.3, 0.0, 0.2], [s * 0.338, 0.0, 0.02]], 0.0085, 14), frame);
      }
      add(H, tube([[-0.026, -0.004, 0.351], [0, 0.007, 0.356], [0.026, -0.004, 0.351]], 0.01, 8), frame);
    }

    // ---- tronco
    const torso = new THREE.Group(); this.body.add(torso);
    add(torso, turned([[0.075, 0.8], [0.068, 0.86], [0.075, 0.93]], 20), skin);
    if (sam) {
      const cloth = paint("#7a5232", { roughness: 0.85, clearcoat: 0.08, sheen: 0.5, sheenColor: new THREE.Color("#d9a877") });
      const dark = paint("#5e3d24", { roughness: 0.85, clearcoat: 0.08 }), shirt = paint("#f3eee2", { roughness: 0.7 }), red = paint("#a3232c", { roughness: 0.45 });
      add(torso, loft([{ y: 0.34, rx: 0.001, rz: 0.001, n: 2.6 }, { y: 0.342, rx: 0.19, rz: 0.14, n: 2.6 }, { y: 0.37, rx: 0.2, rz: 0.15, n: 2.6 }, { y: 0.52, rx: 0.187, rz: 0.142, n: 2.5 }, { y: 0.66, rx: 0.2, rz: 0.146, n: 2.5 }, { y: 0.78, rx: 0.198, rz: 0.132, n: 2.5 }, { y: 0.84, rx: 0.135, rz: 0.1, n: 2.2 }, { y: 0.862, rx: 0.075, rz: 0.075 }], 34), cloth);
      add(torso, plate([[-0.066, 0.852], [0.066, 0.852], [0.012, 0.56], [-0.012, 0.56]], 0.012), shirt, [0, 0, 0.132], [0.02, 0, 0]);
      add(torso, plate([[-0.02, 0.84], [0.02, 0.84], [0.013, 0.8], [0.03, 0.62], [0, 0.575], [-0.03, 0.62], [-0.013, 0.8]], 0.01, 0.005), red, [0, 0, 0.148], [0.02, 0, 0]);
      for (const s of [-1, 1]) {
        add(torso, plate(([[0.05, 0.868], [0.105, 0.82], [0.118, 0.745], [0.09, 0.742], [0.014, 0.54], [0.022, 0.62]] as [number, number][]).map(([x, y]) => [x * s, y]), 0.012, 0.005), dark, [0, 0, 0.142], [0.02, 0, 0]);
        add(torso, plate(([[0.004, 0.865], [0.07, 0.87], [0.06, 0.805]] as [number, number][]).map(([x, y]) => [x * s, y]), 0.01, 0.005), shirt, [0, 0, 0.154]);
        add(torso, rbox(0.085, 0.03, 0.014, 0.006), dark, [s * 0.115, 0.485, 0.14], [0, s * 0.2, 0]);
      }
      for (const y of [0.5, 0.44]) add(torso, turned([[0, 0], [0.013, 0], [0.013, 0.006], [0, 0.009]], 14), dark, [0.004, y, 0.145], [Math.PI / 2, 0, 0]);
      add(torso, plate([[0.09, 0.71], [0.128, 0.71], [0.115, 0.745], [0.1, 0.73]], 0.006, 0.003), shirt, [0.012, -0.012, 0.142], [0, 0.2, 0]);
    } else {
      const tx = checks(), dress = paint("#ffffff", { map: tx, roughness: 0.8, clearcoat: 0.08 }), blouse = paint("#f5ecda", { roughness: 0.75, clearcoat: 0.1 });
      add(torso, loft([{ y: 0.55, rx: 0.12, rz: 0.09 }, { y: 0.66, rx: 0.15, rz: 0.11, n: 2.3 }, { y: 0.705, rx: 0.158, rz: 0.118, n: 2.4 }, { y: 0.77, rx: 0.168, rz: 0.118, n: 2.4 }, { y: 0.83, rx: 0.12, rz: 0.092 }, { y: 0.862, rx: 0.072, rz: 0.07 }], 22), blouse);
      add(torso, loft([{ y: 0.225, rx: 0.2, rz: 0.17 }, { y: 0.215, rx: 0.238, rz: 0.2 }, { y: 0.23, rx: 0.243, rz: 0.204 }, { y: 0.36, rx: 0.197, rz: 0.163 }, { y: 0.49, rx: 0.151, rz: 0.121 }, { y: 0.54, rx: 0.148, rz: 0.119 }, { y: 0.66, rx: 0.166, rz: 0.131, n: 2.3 }, { y: 0.705, rx: 0.163, rz: 0.128, n: 2.4 }, { y: 0.708, rx: 0.14, rz: 0.1, n: 2.4 }], 40, 48), dress);
      add(torso, loft([{ y: 0.498, rx: 0.156, rz: 0.127 }, { y: 0.504, rx: 0.162, rz: 0.133 }, { y: 0.526, rx: 0.162, rz: 0.133 }, { y: 0.532, rx: 0.156, rz: 0.127 }], 8), paint("#5c2f1b", { roughness: 0.4 }));
      add(torso, rbox(0.042, 0.04, 0.012, 0.006), paint("#d9a63a", { metalness: 0.8, roughness: 0.3 }), [0, 0.515, 0.135]);
      for (const s of [-1, 1]) {
        add(torso, tube([[s * 0.085, 0.69, 0.128], [s * 0.093, 0.79, 0.112], [s * 0.088, 0.85, 0.03], [s * 0.085, 0.8, -0.1], [s * 0.08, 0.69, -0.128]], 0.017, 22, 8), dress);
        add(torso, plate(([[0.003, 0.862], [0.06, 0.868], [0.078, 0.82], [0.038, 0.8]] as [number, number][]).map(([x, y]) => [x * s, y]), 0.01, 0.006), blouse, [0, 0, 0.094], [-0.25, s * 0.2, 0]);
      }
      // bolígrafo prendido en el peto
      add(torso, rbox(0.012, 0.075, 0.012, 0.004), paint("#b5332c"), [0.075, 0.69, 0.136]);
    }

    // ---- brazos
    const mk = (s: 1 | -1) => {
      const up = new THREE.Group(), low = new THREE.Group(), hand = new THREE.Group();
      up.position.set(s * (sam ? 0.196 : 0.168), 0.782, 0); low.position.y = -0.185; hand.position.y = -0.18;
      this.body.add(up); up.add(low); low.add(hand);
      if (sam) {
        const cloth = paint("#7a5232", { roughness: 0.85, clearcoat: 0.08, sheen: 0.5, sheenColor: new THREE.Color("#d9a877") });
        add(up, loft([{ y: 0.05, rx: 0.002, rz: 0.002 }, { y: 0.038, rx: 0.048, rz: 0.054 }, { y: -0.02, rx: 0.068, rz: 0.072 }, { y: -0.12, rx: 0.06, rz: 0.064 }, { y: -0.19, rx: 0.056, rz: 0.06 }, { y: -0.225, rx: 0.03, rz: 0.035 }], 20, 22), cloth);
        add(low, loft([{ y: 0.04, rx: 0.03, rz: 0.035 }, { y: 0.01, rx: 0.055, rz: 0.058 }, { y: -0.1, rx: 0.053, rz: 0.055 }, { y: -0.163, rx: 0.057, rz: 0.059 }, { y: -0.17, rx: 0.045, rz: 0.047 }], 18, 22), cloth);
        add(low, turned([[0.03, -0.187], [0.046, -0.185], [0.047, -0.16]], 20), paint("#f3eee2"));
      } else {
        const blouse = paint("#f5ecda", { roughness: 0.75, clearcoat: 0.1 });
        add(up, loft([{ y: 0.05, rx: 0.002, rz: 0.002 }, { y: 0.035, rx: 0.05, rz: 0.055 }, { y: -0.03, rx: 0.077, rz: 0.08 }, { y: -0.085, rx: 0.07, rz: 0.073 }, { y: -0.108, rx: 0.05, rz: 0.052 }, { y: -0.12, rx: 0.053, rz: 0.055 }, { y: -0.122, rx: 0.03, rz: 0.03 }], 26, 22), blouse);
        add(up, loft([{ y: -0.1, rx: 0.039, rz: 0.04 }, { y: -0.18, rx: 0.036, rz: 0.038 }, { y: -0.21, rx: 0.02, rz: 0.022 }], 12, 18), skin);
        add(low, loft([{ y: 0.03, rx: 0.02, rz: 0.022 }, { y: 0.0, rx: 0.037, rz: 0.038 }, { y: -0.08, rx: 0.036, rz: 0.037 }, { y: -0.175, rx: 0.028, rz: 0.03 }], 16, 18), skin);
        if (s < 0) add(low, turned([[0.03, -0.165], [0.034, -0.16], [0.034, -0.145], [0.03, -0.14]], 18), paint("#d9a63a", { metalness: 0.8, roughness: 0.3 }));
      }
      // mano: palma, pulgar y surcos de los dedos
      add(hand, loft([{ y: 0.02, rx: 0.026, rz: 0.03 }, { y: -0.02, rx: 0.031, rz: 0.043, n: 2.4 }, { y: -0.055, rx: 0.03, rz: 0.046, n: 2.6 }, { y: -0.09, rx: 0.024, rz: 0.038, n: 2.4 }, { y: -0.104, rx: 0.004, rz: 0.012 }], 16, 18), skin);
      add(hand, loft([{ y: 0.0, rx: 0.006, rz: 0.006 }, { y: -0.012, rx: 0.016, rz: 0.016 }, { y: -0.045, rx: 0.014, rz: 0.014 }, { y: -0.058, rx: 0.003, rz: 0.003 }], 10, 12), skin, [-s * 0.008, -0.012, 0.04], [-0.45, 0, 0]);
      const seam = paint(sam ? "#b9795a" : "#c9866c", { roughness: 0.8 });
      for (const k of [-1, 0, 1]) add(hand, rbox(0.004, 0.036, 0.004, 0.0015, 1), seam, [s * 0.0285, -0.074, k * 0.0185]);
      return { up, low, hand };
    };
    this.arm = { L: mk(1), R: mk(-1) };

    // ---- piernas
    const mkLeg = (s: 1 | -1) => {
      const g = new THREE.Group(); g.position.set(s * (sam ? 0.092 : 0.075), 0.38, 0); this.root.add(g);
      if (sam) {
        add(g, loft([{ y: 0.05, rx: 0.05, rz: 0.06 }, { y: 0.0, rx: 0.088, rz: 0.1, n: 2.3 }, { y: -0.15, rx: 0.077, rz: 0.085, n: 2.3 }, { y: -0.29, rx: 0.079, rz: 0.088, n: 2.3 }, { y: -0.318, rx: 0.08, rz: 0.09, n: 2.3 }, { y: -0.319, rx: 0.05, rz: 0.05 }], 22, 24), paint("#33354a", { roughness: 0.85, clearcoat: 0.08 }));
      } else {
        add(g, loft([{ y: 0.0, rx: 0.05, rz: 0.055 }, { y: -0.15, rx: 0.047, rz: 0.053 }, { y: -0.23, rx: 0.041, rz: 0.046 }, { y: -0.34, rx: 0.036, rz: 0.04 }], 14, 20), skin);
        add(g, loft([{ y: -0.2, rx: 0.046, rz: 0.051 }, { y: -0.205, rx: 0.053, rz: 0.058 }, { y: -0.235, rx: 0.053, rz: 0.058 }, { y: -0.245, rx: 0.046, rz: 0.052 }, { y: -0.35, rx: 0.043, rz: 0.048 }], 18, 20), paint("#f2e7cf", { roughness: 0.8 }));
      }
      const shoe = paint(sam ? "#3a2116" : "#6d2f1c", { roughness: 0.28, clearcoat: 0.9 });
      const sg = loft([{ y: 0.0, rx: 0.066, rz: 0.106, cz: 0.036, n: 2.5 }, { y: 0.022, rx: 0.07, rz: 0.112, cz: 0.038, n: 2.5 }, { y: 0.05, rx: 0.063, rz: 0.1, cz: 0.034, n: 2.3 }, { y: 0.075, rx: 0.05, rz: 0.066, cz: 0.01 }, { y: 0.092, rx: 0.044, rz: 0.05, cz: -0.004 }], 18, 26);
      add(g, sg, shoe, [0, -0.366, 0]);
      add(g, loft([{ y: 0, rx: 0.001, rz: 0.001, cz: 0.038, n: 2.5 }, { y: 0.001, rx: 0.07, rz: 0.114, cz: 0.038, n: 2.5 }, { y: 0.018, rx: 0.073, rz: 0.117, cz: 0.038, n: 2.5 }, { y: 0.02, rx: 0.05, rz: 0.08, cz: 0.038, n: 2.5 }], 10, 26), paint("#1f1512"), [0, -0.38, 0]);
      return g;
    };
    this.leg = { L: mkLeg(1), R: mkLeg(-1) };
  }

  get position() { return this.root.position; }

  update(dt: number) {
    this.t += dt; this.acc += dt;
    // el giro es continuo; las poses van a 14 por segundo
    let d = this.heading - this.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.root.rotation.y += d * Math.min(1, dt * 11);
    if (this.acc < 1 / 14) return;
    const step = this.acc; this.acc = 0;
    const t = this.t, g: Pose = { ...REST };
    const br = Math.sin(t * 1.9);
    g.bob = br * 0.004; g.armLz += br * 0.012; g.armRz += br * 0.012;
    if (this.walking > 0.05) {
      const w = Math.sin(t * 10.5), k = this.walking;
      g.legL = w * 0.62 * k; g.legR = -w * 0.62 * k; g.armLx = -w * 0.6 * k; g.armRx = w * 0.6 * k;
      g.elbL = g.elbR = -0.55; g.bob = Math.abs(Math.cos(t * 10.5)) * 0.035 * k; g.lean = 0.07 * k; g.twist = w * 0.08; g.tilt = w * 0.035;
    } else {
      g.tilt = Math.sin(t * 0.7) * 0.025; g.yaw = Math.sin(t * 0.43) * 0.1;
      if (this.speaking) {
        const s = Math.sin(t * 5.2), q = Math.sin(t * 3.1 + 1);
        g.armRx = -0.75 + s * 0.22; g.elbR = -1.15 + q * 0.3; g.armRz = 0.3; g.pitch = s * 0.05; g.tilt = q * 0.06;
      }
      if (this.gesture === "senala") { g.armRx = -1.45; g.elbR = -0.1; g.armRz = 0.12; }
      if (this.gesture === "piensa") { g.armRx = -1.05; g.elbR = -1.95; g.armRz = -0.15; g.armLx = -0.45; g.elbL = -1.5; g.armLz = -0.12; g.tilt = 0.1; g.pitch = 0.08; }
      if (this.gesture === "brazos") { g.armRz = 0.62; g.elbR = -0.2; g.armLz = 0.62; g.elbL = -0.2; g.armLx = g.armRx = 0.25; }
      if (this.gesture === "celebra") { const j = Math.abs(Math.sin(t * 7)); g.armLx = g.armRx = -2.6; g.armLz = g.armRz = 0.5; g.elbL = g.elbR = -0.3; g.bob = j * 0.09; }
      if (this.gesture === "papel") { g.armLx = g.armRx = -0.85; g.elbL = g.elbR = -0.9; g.armLz = g.armRz = -0.08; g.pitch = 0.24; }
    }
    if (this.sitting) { g.legL = g.legR = -1.42; g.lean = 0.05; }
    if (this.typing) { g.armLx = -0.72 + Math.sin(t * 13) * 0.05; g.armRx = -0.72 + Math.sin(t * 15 + 1) * 0.05; g.elbL = g.elbR = -0.95; g.armLz = g.armRz = -0.02; g.pitch = 0.06; }
    if (this.lookAt) {
      const v = this.lookAt.clone().sub(this.root.position), a = Math.atan2(v.x, v.z) - this.root.rotation.y;
      g.yaw = THREE.MathUtils.clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1, 1);
      g.pitch += THREE.MathUtils.clamp(-(v.y - 1.2) * 0.25, -0.35, 0.3);
    }
    const k = 1 - Math.exp(-step * 13), P = this.pose;
    for (const key of Object.keys(P) as (keyof Pose)[]) P[key] += (g[key] - P[key]) * k;
    const sit = this.sitting ? 0.12 : 0;
    this.body.position.y = P.bob + sit; this.body.rotation.set(P.lean, P.twist, 0);
    this.leg.L.position.y = this.leg.R.position.y = 0.38 + sit + P.bob * 0.4;
    this.head.rotation.set(P.pitch, P.yaw - P.twist, P.tilt);
    this.leg.L.rotation.x = P.legL; this.leg.R.rotation.x = P.legR;
    this.arm.L.up.rotation.set(P.armLx, 0, P.armLz); this.arm.R.up.rotation.set(P.armRx, 0, -P.armRz);
    this.arm.L.low.rotation.x = P.elbL; this.arm.R.low.rotation.x = P.elbR;
    // cara
    let blink = false;
    if (t > this.nextBlink) { blink = true; if (t > this.nextBlink + 0.13) this.nextBlink = t + rnd(1.8, 4.6); }
    const mouth = this.speaking ? [0, 0.4, 0.9, 0.3, 0.7, 0][Math.floor(t * 11) % 6] : 0;
    const id = `${this.mood}${blink}${mouth}`;
    if (id !== this.lastFace) { this.lastFace = id; redraw(this.tex, (c) => paintFace(c, this.face, this.mood, blink, mouth)); }
  }

  /** Pone un objeto en la mano derecha. */
  hold(o: THREE.Object3D) { this.arm.R.hand.add(o); }
}
