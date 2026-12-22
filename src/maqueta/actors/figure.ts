// Las figuritas: cabeza tallada, pelo por mechones, cara pintada en una lámina y ropa por secciones.
// Los rasgos salen de los retratos del juego (tools/art/portraits.py) y la ropa, de sus figuras.
// Se animan a saltos de pose, como una maqueta filmada fotograma a fotograma.
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { loft, plate, rbox, rnd, tube, turned, type V3 } from "../engine/build";
import { canvasTex, checks, redraw, type Ctx } from "../engine/textures";
import { MENTORES, type Mentor, type Molde, type Tallado } from "./mentor-moldes";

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

/** La cabeza de cada quien: form > 0 mandíbula cuadrada y cráneo alto; form < 0 barbilla afilada. */
function form(d: THREE.Vector3, k: number, f: number): THREE.Vector3 {
  const q = skull(d, k, 1 - Math.max(0, f)), b = Math.max(0, -d.y), t = Math.max(0, d.y);
  if (f > 0) { q.x *= 1 + f * (0.16 * b - 0.12 * t * t); q.y *= 1 + f * (0.09 * t + 0.02 * b); } else q.x *= 1 + f * 0.5 * b * b;
  return q;
}
/** Punto pegado a la cabeza: azimut (0 = frente), elevación y distancia (1 = piel). */
const stick = (f: number) => (a: number, e: number, k: number): V3 => { const q = form(new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), k, f); return [q.x, q.y, q.z]; };

function headGeo(f = 0): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 44, 32), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = form(v, 1, f); p.setXYZ(i, q.x, q.y, q.z); }
  g.computeVertexNormals();
  return g;
}

/** Lámina de la cara: la misma cabeza, un pelo más grande, con la pintura proyectada de frente. */
function faceGeo(f = 0): THREE.BufferGeometry {
  const N = 26, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const u = i / N, v = j / N, a = (u - 0.5) * 2.1, b = (v - 0.5) * 1.75;
    const q = form(new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)), 1.007, f);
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
function hairCap(hairline: (a: number) => number, thick: number, grooves: number, part = 0, f = 0): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 96, 44), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const a = Math.atan2(v.x, v.z), h = hairline(a);
    const t = THREE.MathUtils.smoothstep(v.y, h - 0.05, h + 0.14);
    let k = THREE.MathUtils.lerp(0.93, 1 + thick, t);
    const away = Math.min(1, (1 - Math.abs(v.y)) * 3);
    k += t * away * 0.013 * Math.sin(a * grooves + v.y * 5) + t * away * 0.006 * Math.sin(a * grooves * 2.7 + v.y * 9);
    if (part) k -= t * 0.07 * Math.exp(-((v.x / 0.05) ** 2)) * (v.z > -0.5 ? 1 : 0) * (v.y > 0 ? 1 : 0);
    const q = form(v, k, f);
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Un mechón: cinta gruesa que sigue una curva, ancha en medio y en punta al final. */
function lock(points: V3[], width: number, thick: number, tip = 0.12, seg = 11): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)));
  const R = 8, pos: number[] = [], idx: number[] = [], uv: number[] = [];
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

/** Cinta plana que cae por delante o por detrás del cuerpo: corbatas, tirantes, ribetes. */
function strap(points: V3[], widths: number[], thick: number, seg = 26): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q))), R = 12, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= seg; j++) {
    const t = j / seg, c = curve.getPoint(t), T = curve.getTangent(t), B = new THREE.Vector3(1, 0, 0).addScaledVector(T, -T.x).normalize(), N = new THREE.Vector3().crossVectors(B, T);
    const f = t * (widths.length - 1), i0 = Math.min(Math.floor(f), widths.length - 2), w = THREE.MathUtils.lerp(widths[i0], widths[i0 + 1], f - i0);
    for (let i = 0; i <= R; i++) {
      const a = (i / R) * Math.PI * 2, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.4 * w, z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.6 * thick;
      const q = c.clone().addScaledVector(B, x).addScaledVector(N, z); pos.push(q.x, q.y, q.z); uv.push(i / R, t);
    }
  }
  const W = R + 1;
  for (let j = 0; j < seg; j++) for (let i = 0; i < R; i++) { const a = j * W + i; idx.push(a, a + W + 1, a + 1, a, a + W, a + W + 1); }
  for (let i = 1; i < R - 1; i++) { const l = seg * W; idx.push(l, l + i + 1, l + i, 0, i, i + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/** Apoya un recorrido sobre la ropa ya modelada: f = por delante (v es y), t = por encima (v es z), b = por detrás. */
function drape(on: THREE.Mesh, path: [x: number, v: number, side: "f" | "t" | "b"][], lift: number): V3[] {
  const ray = new THREE.Raycaster(); on.updateMatrixWorld();
  return path.map(([x, v, side]) => {
    if (side === "t") ray.set(new THREE.Vector3(x, 2, v), new THREE.Vector3(0, -1, 0)); else ray.set(new THREE.Vector3(x, v, side === "f" ? 2 : -2), new THREE.Vector3(0, 0, side === "f" ? -1 : 1));
    const h = ray.intersectObject(on)[0]?.point ?? new THREE.Vector3(x, v, 0);
    return side === "t" ? [x, h.y + lift, v] : [x, v, h.z + (side === "f" ? lift : -lift)];
  });
}

/** Un cabo de trenza: tres de estos, con la fase cambiada, se cruzan de verdad. */
function strand(phase: number, len: number, turns: number, wide: number, thick: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [], n = 54;
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * Math.PI * 2 + phase, k = 0.86 + 0.24 * Math.sin(t * Math.PI) - t * 0.16; pts.push(new THREE.Vector3(Math.sin(a) * wide * k, -t * len, Math.sin(a * 2) * wide * 0.42 * k)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, thick, 7, false);
}

/** Montura de gafas: e = 2 redonda, más alta más cuadrada. */
function rim(cx: number, e: number, w: number, h: number, r: number): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2, k = 2 / e, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** k * w, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** k * h;
    pts.push(new THREE.Vector3(x, y, -Math.abs(cx + x) * 0.18));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 44, r, 7, true);
}

/** Junta las piezas quietas de un grupo que comparten pintura: menos llamadas de dibujo. */
function fuse(g: THREE.Group): void {
  const by = new Map<THREE.Material, THREE.Mesh[]>();
  for (const o of g.children) if (o instanceof THREE.Mesh && o.castShadow && !o.userData.suelta) { const l = by.get(o.material as THREE.Material); if (l) l.push(o); else by.set(o.material as THREE.Material, [o]); }
  for (const [m, list] of by) {
    if (list.length < 2) continue;
    const parts = list.map((o) => { const q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const k of Object.keys(q.attributes)) if (!["position", "normal", "uv"].includes(k)) q.deleteAttribute(k); o.updateMatrix(); q.applyMatrix4(o.matrix); o.removeFromParent(); o.geometry.dispose(); return q; });
    const x = new THREE.Mesh(mergeGeometries(parts, false)!, m); x.castShadow = x.receiveShadow = true; g.add(x);
  }
}

export type Mood = "normal" | "sorpresa" | "serio" | "alegre" | "preocupado" | "risa";
type Who = "sam" | "ruth" | "kessler";
interface Face { iris: string; brow: string; browW: number; lash: boolean; blush: string; lip: string; freckles?: boolean; old?: boolean; suave?: boolean; barba?: boolean; mouthY: number; eye: number }
const FACES: Record<Who | Mentor, Face> = {
  sam: { iris: "#6b4226", brow: "#23204a", browW: 12, lash: false, blush: "rgba(222,92,66,.26)", lip: "#8a3a2c", mouthY: 372, eye: 1 },
  ruth: { iris: "#3a7a62", brow: "#9c3517", browW: 9, lash: true, blush: "rgba(228,84,74,.36)", lip: "#a63c32", freckles: true, mouthY: 372, eye: 1.03 },
  kessler: { iris: "#4a6590", brow: "", browW: 0, lash: false, blush: "rgba(224,88,60,.34)", lip: "#8c4234", old: true, mouthY: 404, eye: 0.88 },
  margarita: { iris: "#6d4a94", brow: "#a9a9ba", browW: 11, lash: true, blush: "rgba(228,92,78,.32)", lip: "#a8443a", suave: true, mouthY: 372, eye: 0.97 },
  gus: { iris: "#55703f", brow: "", browW: 0, lash: false, blush: "rgba(220,80,50,.34)", lip: "#8c4234", old: true, mouthY: 378, eye: 0.88 },
  rochy: { iris: "#5c3b22", brow: "#4a3020", browW: 13, lash: false, blush: "rgba(228,96,64,.32)", lip: "#94453a", barba: true, mouthY: 378, eye: 0.95 },
};
/** Formas de la boca al hablar: cerrada, entreabierta, a, e, o. */
type Mouth = 0 | 1 | 2 | 3 | 4;

/** Cejas por ánimo: [giro hacia el centro (positivo = ceño), altura]. */
const BROWS: Record<Mood, [number, number]> = { normal: [0.02, 0], sorpresa: [-0.1, 17], serio: [0.3, -9], alegre: [-0.1, 7], preocupado: [-0.42, 5], risa: [-0.16, 11] };

function paintFace(c: Ctx, f: Face, mood: Mood, blink: boolean, mouth: Mouth, gaze: number) {
  const S = c.canvas.width / 512; c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, 512, 512);
  const eyeY = 268, dx = 82, tall = mood === "sorpresa" ? 1.16 : mood === "preocupado" ? 1.04 : 1, ink = f.old ? "#4a2a20" : "#2a1712";
  c.lineCap = c.lineJoin = "round";
  if (f.old) { // arrugas de la frente, bolsas y pliegues junto a la boca
    c.strokeStyle = "rgba(196,104,74,.62)"; c.lineWidth = 6; const up = mood === "sorpresa" || mood === "preocupado" ? 1 : 0;
    for (let i = 0; i < 2 + up; i++) for (const s of [-1, 1]) { const y = 146 - i * 24; c.beginPath(); c.moveTo(256 + s * 14, y + 2); c.quadraticCurveTo(256 + s * 42, y - 7 - up * 4, 256 + s * (76 - i * 14), y + 3); c.stroke(); }
    if (mood === "serio") for (const s of [-1, 1]) { c.lineWidth = 5; c.beginPath(); c.moveTo(256 + s * 9, 200); c.lineTo(256 + s * 7, 226); c.stroke(); }
    c.strokeStyle = "rgba(190,98,70,.5)"; c.lineWidth = 5;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * dx, eyeY + 14, 30, 0.7, Math.PI - 0.7); c.stroke(); c.beginPath(); c.moveTo(256 + s * 64, 344); c.quadraticCurveTo(256 + s * 92, 372, 256 + s * 82, 408); c.stroke(); }
  }
  if (f.suave) for (const s of [-1, 1]) { // edad sin dureza: patas de gallo, ojeras y el pliegue de la sonrisa
    c.strokeStyle = "rgba(196,112,82,.5)"; c.lineWidth = 4; for (const a of [-0.35, 0.05, 0.45]) { c.beginPath(); c.moveTo(256 + s * (dx + 40), eyeY + 6 + a * 18); c.lineTo(256 + s * (dx + 54), eyeY + 6 + a * 46); c.stroke(); }
    c.beginPath(); c.arc(256 + s * dx, eyeY + 20, 30, 0.85, Math.PI - 0.85); c.stroke(); c.beginPath(); c.moveTo(256 + s * 48, 338); c.quadraticCurveTo(256 + s * 66, 356, 256 + s * 60, 380); c.stroke();
  }
  if (f.barba) { // barba de tres días y papada
    const n = c.createRadialGradient(256, 372, 40, 256, 372, 150); n.addColorStop(0, "rgba(120,84,62,.2)"); n.addColorStop(1, "rgba(120,84,62,0)"); c.fillStyle = n; c.fillRect(100, 320, 312, 170);
    c.fillStyle = "rgba(96,62,44,.5)"; for (let i = 0; i < 130; i++) { const a = (i * 2.39996) % 6.283, q = Math.sqrt((i + 6) / 136), x = 256 + Math.cos(a) * q * 128, y = 402 + Math.sin(a) * q * 60; if (Math.hypot((x - 256) / 46, (y - 378) / 26) < 1) continue; c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.fill(); }
    c.strokeStyle = "rgba(200,112,76,.55)"; c.lineWidth = 6; c.beginPath(); c.moveTo(196, 438); c.quadraticCurveTo(256, 462, 316, 438); c.stroke();
  }
  for (const s of [-1, 1]) {
    c.save(); c.translate(256 + s * dx, eyeY);
    const warm = mood === "alegre" || mood === "risa" ? 1 : 0.72, g = c.createRadialGradient(s * 32, 76, 2, s * 32, 76, 48);
    g.addColorStop(0, f.blush); g.addColorStop(1, "rgba(220,90,70,0)"); c.globalAlpha = warm; c.fillStyle = g; c.fillRect(-80, 20, 180, 120); c.globalAlpha = 1;
    if (f.freckles) { c.fillStyle = "rgba(176,82,44,.55)"; for (const [x, y, r] of [[14, 60, 3.4], [30, 70, 3], [44, 58, 3.2], [24, 84, 2.6], [2, 72, 2.6]]) { c.beginPath(); c.arc(s * x, y, r, 0, 7); c.fill(); } }
    c.strokeStyle = ink; c.scale(f.eye, f.eye);
    if (mood === "risa") { c.lineWidth = 10; c.beginPath(); c.arc(0, 20, 29, Math.PI * 1.13, Math.PI * 1.87); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(s * 30, 8); c.lineTo(s * 42, 0); c.stroke(); }
    else if (blink) { c.lineWidth = 9; c.beginPath(); c.arc(0, -10, 29, Math.PI * 0.18, Math.PI * 0.82); c.stroke(); }
    else {
      c.scale(1, tall);
      // cuánto baja el párpado de arriba y cuánto sube el de abajo
      const lid = f.old ? (mood === "sorpresa" ? 2 : mood === "serio" ? 17 : 11) : mood === "serio" ? 14 : mood === "preocupado" ? 5 : 0, low = mood === "alegre" ? 17 : 0;
      const pup = mood === "sorpresa" ? 0.78 : 1, px = -s * 3 + gaze * 7, py = mood === "preocupado" ? 6 : 2;
      c.save(); c.beginPath(); c.ellipse(0, 0, 30, 37, 0, 0, 7); c.clip();
      c.fillStyle = "#fffaf0"; c.fillRect(-40, -44, 80, 88);
      c.fillStyle = f.iris; c.beginPath(); c.ellipse(px, py, 22 * pup, 30 * pup, 0, 0, 7); c.fill();
      const ig = c.createLinearGradient(0, py - 30, 0, py + 30); ig.addColorStop(0, "rgba(20,8,10,.5)"); ig.addColorStop(0.6, "rgba(255,220,160,.0)"); ig.addColorStop(1, "rgba(255,226,170,.38)");
      c.fillStyle = ig; c.beginPath(); c.ellipse(px, py, 22 * pup, 30 * pup, 0, 0, 7); c.fill();
      c.fillStyle = "#170c0c"; c.beginPath(); c.ellipse(px, py, 12 * pup, 18 * pup, 0, 0, 7); c.fill();
      c.fillStyle = "rgba(60,25,15,.24)"; c.fillRect(-40, -44, 80, 20 + lid);
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(px + 9, py - 12, 7.5, 9.5, 0, 0, 7); c.fill(); c.globalAlpha = 0.65; c.beginPath(); c.arc(px - 7, py + 14, 4.5, 0, 7); c.fill(); c.globalAlpha = 1;
      c.globalCompositeOperation = "destination-out"; if (lid) c.fillRect(-40, -44, 80, 7 + lid);
      if (low) { c.beginPath(); c.ellipse(0, 56, 46, 37 - (17 - low), 0, 0, 7); c.fill(); }
      c.restore();
      const top = -37 + lid; c.lineWidth = f.old ? 8 : 9; c.beginPath();
      if (lid > 8) { c.moveTo(-29, top + 7); c.quadraticCurveTo(0, top - 1, 29, top + 7); } else c.ellipse(0, 2 + lid, 31, 38, 0, Math.PI * 1.1, Math.PI * 1.9);
      c.stroke();
      if (low) { c.lineWidth = 5; c.beginPath(); c.ellipse(0, 56, 40, 36, 0, Math.PI * 1.22, Math.PI * 1.78); c.stroke(); }
      if (f.lash) { c.lineWidth = 6; c.beginPath(); c.moveTo(s * 27, -14 + lid * 0.6); c.lineTo(s * 41, -23 + lid * 0.6); c.stroke(); }
    }
    c.restore();
    if (f.browW) {
      const [turn, lift] = BROWS[mood]; c.save(); c.translate(256 + s * dx, eyeY - 60 - lift); c.rotate(-s * turn); c.strokeStyle = f.brow; c.lineWidth = f.browW;
      c.beginPath(); c.moveTo(-27, 4); c.quadraticCurveTo(0, mood === "serio" ? -2 : -9, 28, 3); c.stroke(); c.restore();
    }
  }
  if (mood === "preocupado") { // gota de sudor
    c.save(); c.translate(...((f.old ? [388, 176] : [408, 338]) as [number, number])); c.fillStyle = "#a9dcf2"; c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(14, 0, 14, 16, 0, 16); c.bezierCurveTo(-14, 16, -14, 0, 0, -20); c.fill(); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(-4, 5, 3, 5, 0, 0, 7); c.fill(); c.restore();
  }
  // ---- boca
  const up = mood === "alegre" || mood === "risa" ? 1 : mood === "preocupado" ? -0.8 : mood === "serio" ? -0.25 : 0.35;
  c.save(); c.translate(256, f.mouthY); c.strokeStyle = f.lip; c.lineWidth = 7;
  c.scale(f.old ? 1.12 : 1.24, f.old ? 0.98 : 1.2);
  const open = (w: number, h: number, teeth: boolean) => { // comisuras arriba o abajo según el ánimo
    const y = -up * 7; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + up * 7 - 3, w, y); c.bezierCurveTo(w * 0.9, h * 1.25 + y, -w * 0.9, h * 1.25 + y, -w, y); c.closePath();
    c.fillStyle = "#5c1a1c"; c.fill(); c.save(); c.clip();
    if (teeth) { c.fillStyle = "#fff8ec"; c.fillRect(-w, y - 9, w * 2, 9 + Math.min(10, h * 0.42)); }
    c.fillStyle = "#dd6f62"; c.beginPath(); c.ellipse(0, y + h * 1.0, w * 0.6, h * 0.36, 0, 0, 7); c.fill(); c.restore(); c.lineWidth = 5; c.stroke();
  };
  const round = (w: number, h: number) => { c.fillStyle = "#5c1a1c"; c.beginPath(); c.ellipse(0, 2, w, h, 0, 0, 7); c.fill(); c.lineWidth = 5; c.stroke(); };
  if (mouth === 1) open(17, 11, false);
  else if (mouth === 2) open(mood === "risa" ? 36 : 25, mood === "risa" ? 36 : 29, true);
  else if (mouth === 3) open(mood === "risa" ? 36 : 29, 16, true);
  else if (mouth === 4) round(12, 15);
  else if (mood === "risa") open(38, 30, true);
  else if (mood === "sorpresa") round(10, 13);
  else {
    c.beginPath();
    if (mood === "alegre") { c.moveTo(-31, -9); c.quadraticCurveTo(0, 23, 31, -9); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-36, -8); c.lineTo(-27, -13); c.moveTo(36, -8); c.lineTo(27, -13); }
    else if (mood === "serio") { c.moveTo(-19, 4); c.quadraticCurveTo(0, -1, 19, 4); }
    else if (mood === "preocupado") { c.moveTo(-20, 7); c.quadraticCurveTo(-11, -6, -1, 2); c.quadraticCurveTo(9, 9, 20, 0); }
    else { c.moveTo(-20, -3); c.quadraticCurveTo(2, 10, 23, -6); }
    c.stroke();
  }
  c.restore();
}

export interface Pose {
  legL: number; legR: number; armLx: number; armRx: number; armLy: number; armRy: number; armLz: number; armRz: number;
  elbL: number; elbR: number; yaw: number; pitch: number; tilt: number; lean: number; twist: number; roll: number; bob: number; shift: number;
}
const REST: Pose = { legL: 0, legR: 0, armLx: 0.05, armRx: 0.05, armLy: 0, armRy: 0, armLz: 0.16, armRz: 0.16, elbL: -0.22, elbR: -0.22, yaw: 0, pitch: 0, tilt: 0, lean: 0, twist: 0, roll: 0, bob: 0, shift: 0 };
export type Gesture = "" | "senala" | "piensa" | "celebra" | "papel" | "brazos" | "telefono" | "mira-reloj" | "cafe" | "asombro" | "cruzado" | "saluda" | "encoge" | "rasca" | "espalda" | "tirantes" | "silencio";

const UPPER = 0.185, LOWER = 0.24; // del hombro al codo y del codo a la palma
/** Busca los giros del brazo que ponen la palma en un punto del cuerpo (x hacia fuera de ese brazo). */
function reach(shoulder: number, target: V3, low: boolean): [x: number, y: number, z: number, elbow: number] {
  const q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), goal = new THREE.Vector3(...target);
  const cost = (p: number[]) => {
    q.setFromEuler(e.set(p[0], p[1], p[2])); a.set(0, -UPPER, 0).applyQuaternion(q).add(b.set(shoulder, 0.782, 0));
    const el = a.clone(); b.set(0, -LOWER * Math.cos(p[3]), -LOWER * Math.sin(p[3])).applyQuaternion(q); a.add(b);
    const into = Math.max(0, 1 - (el.x / 0.25) ** 2 - (el.z / 0.18) ** 2);
    return a.distanceToSquared(goal) * 60 + into * 0.5 + Math.max(0, el.y - (low ? 0.5 : 0.74)) * 0.6 + p[1] ** 2 * 0.012 + Math.max(0, -el.x + 0.12) * 0.8;
  };
  let best = [0, 0, 0, 0], bc = 1e9;
  for (const s of [[-0.6, 0, 0.3, -1.2], [-1.5, -0.6, 0.4, -1.6], [0.4, 0.3, 0.3, -0.9], [-1.2, 0.6, 0.6, -2]]) {
    const p = [...s]; let c = cost(p);
    for (let step = 0.5; step > 0.004; step *= 0.6) for (let it = 0; it < 6; it++) for (let i = 0; i < 4; i++) for (const d of [-step, step]) {
      const old = p[i]; p[i] = THREE.MathUtils.clamp(old + d, i === 3 ? -2.45 : -3, i === 3 ? -0.05 : 3); const n = cost(p); if (n < c) c = n; else p[i] = old;
    }
    if (c < bc) { bc = c; best = p; }
  }
  return best as [number, number, number, number];
}

/** Pelo peinado de la trenza, atado a la cabeza pero con caída propia. */
interface Braid { g: THREE.Group; ax: number; az: number; vx: number; vz: number }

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
  private nextBlink = this.t + rnd(0.8, 3.5);
  private sx: number;
  private mold: Who | Mentor;
  private heavy: boolean;
  private belly: number;
  private solved = new Map<string, [number, number, number, number]>();
  private brows: THREE.Object3D[] = [];
  private braids: Braid[] = [];
  private handset: THREE.Object3D;
  private mug: THREE.Object3D;
  private beat = 0;
  private beatEnd = 0;
  private spoke = false;
  private gaze = 0;
  private nextGaze = 1;
  private still = 0;
  mood: Mood = "normal";
  speaking = false;
  walking = 0;
  sitting = false;
  typing = false;
  gesture: Gesture = "";
  lookAt: THREE.Vector3 | null = null;
  heading = 0;

  constructor(readonly who: Who | Mentor) {
    const mold = (this.mold = who), men: Molde | undefined = MENTORES[who as Mentor], sam = mold === "sam", ruth = mold === "ruth", kes = mold === "kessler", box = men?.box ?? (kes ? 0.9 : ruth ? -0.4 : -0.62), at = stick(box);
    this.sx = men?.sx ?? (sam ? 0.19 : ruth ? 0.168 : 0.205); this.heavy = kes || !!men?.pesado; this.belly = men?.barriga ?? 0;
    const tone = men?.tone ?? (sam ? "#efbb92" : ruth ? "#f4c5a6" : "#eab091");
    const skin = paint(tone, { roughness: 0.58, clearcoat: 0.22 });
    const inner = paint(men?.inner ?? (sam ? "#cf8a66" : ruth ? "#dc9678" : "#cf7f62"), { roughness: 0.7, clearcoat: 0.1 });
    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => {
      const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = x.receiveShadow = true; parent.add(x); return x;
    };
    this.root.add(this.body);

    // ---- cabeza
    this.head.position.y = 0.87; this.body.add(this.head);
    const H = new THREE.Group(); H.position.y = HEAD_Y - 0.06; this.head.add(H);
    add(H, headGeo(box), skin);
    const big = men?.ear ?? (kes ? 1.55 : 1);
    for (const s of [-1, 1]) {
      const ear: V3 = [s * (men?.earX ?? (kes ? 0.372 : 0.335)), kes ? -0.05 : -0.035, -0.01], tilt: V3 = [0.15, 0, -s * 0.16];
      add(H, loft([{ y: -0.06 * big, rx: 0.01, rz: 0.01 }, { y: -0.03 * big, rx: 0.022, rz: 0.03 * big }, { y: 0.02 * big, rx: 0.026, rz: 0.042 * big }, { y: 0.055 * big, rx: 0.02, rz: 0.03 * big }, { y: 0.07 * big, rx: 0.002, rz: 0.004 }], 14, 18), skin, ear, tilt);
      add(H, loft([{ y: -0.026 * big, rx: 0.003, rz: 0.004 }, { y: 0, rx: 0.008, rz: 0.017 * big }, { y: 0.03 * big, rx: 0.008, rz: 0.022 * big }, { y: 0.046 * big, rx: 0.002, rz: 0.004 }], 10, 14), inner, [ear[0] + s * 0.021, ear[1] + 0.004, ear[2] + 0.01], tilt);
    }
    const nose = new THREE.SphereGeometry(0.03, 18, 14); nose.scale(...(men?.nose ?? ((kes ? [1.45, 1.1, 1.35] : ruth ? [0.82, 0.72, 0.95] : [0.95, 0.8, 1.05]) as V3)));
    add(H, nose, skin, [0, kes ? -0.05 : -0.055, 0.312]);
    if (kes || men?.ala) for (const s of [-1, 1]) { const w = new THREE.SphereGeometry(0.018, 12, 10); add(H, w, skin, [s * 0.036, -0.06, 0.312]); }
    this.face = FACES[mold];
    this.tex = canvasTex(640, 640, (c) => paintFace(c, this.face, "normal", false, 0, 0));
    const fm = paint("#ffffff", { map: this.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, clearcoat: 0.45, roughness: 0.55 });
    add(H, faceGeo(box), fm).castShadow = false;
    const glasses = (color: string, e: number, w: number, h: number, r: number) => {
      const frame = paint(color, { roughness: 0.25, clearcoat: 1 }), glass = new THREE.MeshPhysicalMaterial({ color: "#fff4dc", transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false });
      for (const s of [-1, 1]) {
        add(H, rim(s * 0.1, e, w, h, r), frame, [s * 0.1, -0.018, 0.352]);
        add(H, new THREE.CircleGeometry(h * 1.04, 28), glass, [s * 0.1, -0.018, 0.336], [0, s * 0.18, 0]).castShadow = false;
        add(H, tube([[s * (0.1 + w - 0.001), 0.004, 0.322], [s * 0.3, 0.0, 0.2], [s * 0.338, 0.0, 0.02]], r * 0.82, 14), frame);
      }
      add(H, tube([[-0.1 + w - 0.005, -0.004, 0.351], [0, 0.008, 0.357], [0.1 - w + 0.005, -0.004, 0.351]], r * 0.95, 8), frame);
    };
    const torso = new THREE.Group(); this.body.add(torso);
    const collar = (m: THREE.Material, w: number, z: number) => { for (const s of [-1, 1]) add(torso, plate(([[0.006, 0.868], [w * 0.92, 0.878], [w, 0.828], [w * 0.5, 0.79], [0.012, 0.85]] as [number, number][]).map(([x, y]) => [x * s, y]), 0.012, 0.007), m, [0, 0, z], [-0.12, s * 0.22, 0]); };
    const brow = (s: 1 | -1, fill: (g: THREE.Group) => void) => { const b = new THREE.Group(); b.position.set(s * 0.098, 0.044, 0.318); b.scale.set(1.18, 1.35, 1.1); b.rotation.order = "ZXY"; fill(b); fuse(b); H.add(b); this.brows.push(b); };
    const headShape = (f: (d: THREE.Vector3) => number) => { const g = new THREE.SphereGeometry(1, 128, 88), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const q = form(v, f(v), box); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
    const tools: Tallado = { add, at, paint, lock, hairCap: (h, t, n, part) => hairCap(h, t, n, part, box), strap, drape, headShape, glasses, collar, brow, skin };

    if (men) men.pelo(H, tools);
    else if (sam) {
      const hair = paint("#2b2a4e", { roughness: 0.55, clearcoat: 0.2, side: THREE.DoubleSide });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 1.05 ? 0.3 : f < 1.8 ? 0.02 : f < 2.2 ? -0.22 : -0.42; }, 0.13, 17, 0, box), hair);
      // flequillo recto en mechones, con el corte algo desigual
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4, a = u * 1.02, out = (r: number, y: number): V3 => [Math.sin(a) * r * 1.02, y, Math.cos(a) * r * 0.97];
        const end = 0.09 + (i % 2) * 0.012 + Math.abs(u) * -0.034 + (i === 5 ? 0.012 : 0);
        add(H, lock([out(0.17, 0.352), out(0.3, 0.29), out(0.361, 0.19), out(0.368, end + 0.02)], 0.058, 0.024, 0.72), hair);
      }
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
        const a = s * (1.2 + k * 0.26), o = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r * 0.97];
        add(H, lock([o(0.26, 0.3), o(0.365, 0.19), o(0.392, 0.05), o(0.378, -0.1 - k * 0.03)], 0.058, 0.028, 0.45), hair);
      }
      for (let k = 0; k < 7; k++) {
        const a = Math.PI + (k - 3) * 0.33, o = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r * 0.97];
        add(H, lock([o(0.3, 0.24), o(0.39, 0.08), o(0.388, -0.1), o(0.33, -0.235 + (k % 2) * 0.02)], 0.07, 0.03, 0.35), hair);
      }
      add(H, lock([[-0.04, 0.335, 0.0], [0.04, 0.362, -0.07], [0.13, 0.333, -0.17], [0.17, 0.26, -0.25]], 0.05, 0.02, 0.35), hair);
      glasses("#1c1826", 2.15, 0.077, 0.072, 0.0092);
    } else if (ruth) {
      const hair = paint("#c5542a", { roughness: 0.5, clearcoat: 0.26, side: THREE.DoubleSide }), gold = paint("#f7c21a", { roughness: 0.4, clearcoat: 0.6 });
      add(H, hairCap((a) => { const f = Math.abs(a); return f < 1.0 ? 0.3 : f < 1.55 ? 0.06 : -0.72; }, 0.13, 15, 1, box), hair);
      // flequillo tupido con la raya en medio: cae hacia los lados y se junta sobre las cejas
      for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
        const a = s * (0.12 + i * 0.235), b = s * (0.05 + i * 0.2), end = 0.112 - i * 0.012 + (i % 2) * 0.012;
        add(H, lock([[s * 0.014 + Math.sin(b) * 0.1, 0.366, 0.1 - i * 0.02], [Math.sin((a + b) / 2) * 0.29, 0.303, Math.cos(a) * 0.28], [Math.sin(a) * 0.362, 0.205, Math.cos(a) * 0.352], [Math.sin(a) * 0.371, end, Math.cos(a) * 0.36]], 0.054, 0.025, 0.5), hair);
      }
      for (const s of [-1, 1]) {
        // de la raya a la goma de la trenza, peinado tirante por delante y por detrás de la oreja
        add(H, lock([[s * 0.03, 0.335, 0.0], [s * 0.235, 0.318, 0.08], [s * 0.372, 0.14, 0.11], [s * 0.372, -0.075, 0.05]], 0.066, 0.03, 0.55), hair);
        add(H, lock([[s * 0.03, 0.335, -0.09], [s * 0.255, 0.315, -0.03], [s * 0.398, 0.13, 0.0], [s * 0.382, -0.09, 0.02]], 0.074, 0.032, 0.55), hair);
        for (let k = 0; k < 4; k++) { const a = (x: number) => Math.PI - s * x; add(H, lock([at(a(-0.03), 0.82 - k * 0.4, 1.0), at(a(0.42), 0.6 - k * 0.32, 1.135), at(a(1.0), 0.28 - k * 0.17, 1.15), [s * 0.362, -0.085 - k * 0.006, 0.01]], 0.07, 0.03, 0.4), hair); }
        // trenza de tres cabos con goma arriba, goma abajo y pincel
        const g = new THREE.Group(); g.position.set(s * 0.372, -0.1, 0.03); H.add(g);
        const tie = (y: number, r: number) => { const q = new THREE.TorusGeometry(r, 0.017, 10, 22); q.rotateX(Math.PI / 2); add(g, q, gold, [0, y, 0]); };
        tie(0.0, 0.043);
        for (const f of [0, 2.094, 4.189]) add(g, strand(f, 0.36, 1.65 * s, 0.041, 0.036), hair, [0, -0.012, 0]);
        tie(-0.375, 0.036);
        for (let k = 0; k < 5; k++) { const a = k * 1.257, r = 0.026; add(g, lock([[Math.cos(a) * 0.012, -0.37, Math.sin(a) * 0.012], [Math.cos(a) * r, -0.41, Math.sin(a) * r], [Math.cos(a) * r * 0.8, -0.455 - (k % 2) * 0.012, Math.sin(a) * r * 0.8]], 0.026, 0.017, 0.15, 10), hair); }
        fuse(g); this.braids.push({ g, ax: 0, az: 0, vx: 0, vz: 0 });
      }
      glasses("#eaa81c", 2.9, 0.079, 0.07, 0.0105);
    } else {
      const hair = paint("#c3c3cc", { roughness: 0.62, clearcoat: 0.15, side: THREE.DoubleSide }), dark = paint("#a7a7b2", { roughness: 0.65, clearcoat: 0.12, side: THREE.DoubleSide });
      // corona de pelo gris: sienes y nuca, en dos vueltas de mechones peinados hacia atrás
      for (const s of [-1, 1]) {
        // patilla por delante de la oreja, mechón corto por encima y nuca llena
        for (let k = 0; k < 10; k++) {
          const a = s * (1.02 + k * 0.232), over = k === 2 || k === 3, end = k === 0 ? -0.36 : k === 1 ? -0.12 : over ? 0.08 : -0.62;
          for (const row of over || k < 2 ? [0] : [1, 0]) {
            const top = 0.42 + Math.min(k, 3) * 0.03 - row * 0.42, e = row ? -0.7 : k > 3 ? -0.2 : end;
            add(H, lock([at(a, top, 0.95), at(a + s * 0.03, top - (top - e) * 0.25, 1.0), at(a + s * 0.07, (top + e) / 2, row ? 1.02 : 1.035), at(a + s * 0.12, e + (k % 2) * 0.05, row ? 0.95 : 0.985)], 0.054, 0.024, 0.45), (k + row) % 2 ? dark : hair);
          }
        }
        // cejas de verdad: se mueven con el ánimo
        const b = new THREE.Group(); b.position.set(s * 0.098, 0.044, 0.318); b.scale.set(1.18, 1.35, 1.1); b.rotation.order = "ZXY";
        for (let k = 0; k < 4; k++) add(b, lock([[s * (-0.062 + k * 0.026), -0.004, 0.012], [s * (-0.036 + k * 0.028), 0.012, 0.016 - k * 0.005], [s * (0.0 + k * 0.028), 0.012 - k * 0.004, 0.006 - k * 0.012]], 0.019, 0.013, 0.3, 10), k % 2 ? hair : dark);
        fuse(b); H.add(b); this.brows.push(b);
        // bigote en cepillo, partido bajo la nariz
        for (let k = 0; k < 5; k++) add(H, lock([[s * (0.004 + k * 0.02), -0.088 - k * 0.002, 0.327 - k * 0.003], [s * (0.024 + k * 0.022), -0.106, 0.335 - k * 0.006], [s * (0.05 + k * 0.021), -0.136 + (k > 3 ? 0.004 : 0), 0.319 - k * 0.012]], 0.023, 0.017, 0.35, 12), k % 2 ? dark : hair);
      }
    }
    fuse(H);

    // ---- tronco
    add(torso, turned(kes || men?.neck ? [[0.09, 0.8], [0.084, 0.86], [0.095, 0.94]] : [[0.075, 0.8], [0.068, 0.86], [0.078, 0.94]], 24), skin);
    const cream = paint("#f4ecd8", { roughness: 0.72, clearcoat: 0.1 }), white = paint("#f3f2ea", { roughness: 0.7, clearcoat: 0.1 });
    const tie = (color: string, on: THREE.Mesh, bottom: number) => { const pts = drape(on, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [0, 0.825 - (0.825 - bottom) * t, "f"]), 0.007); const m = paint(color, { roughness: 0.42 }); add(torso, strap(pts, [0.016, 0.024, 0.032, 0.039, 0.002], 0.008), m); add(torso, rbox(0.046, 0.04, 0.026, 0.011), m, [pts[0][0], pts[0][1] - 0.002, pts[0][2] + 0.002], [-0.15, 0, 0]); };
    if (men) men.tronco(torso, tools);
    else if (sam) {
      // jersey de punto marrón con cuello de pico, sobre camisa crema
      const knit = paint("#665040", { roughness: 0.92, clearcoat: 0, sheen: 0.6, sheenColor: new THREE.Color("#d9a877") }), rib = paint("#4c3a2d", { roughness: 0.92, clearcoat: 0 });
      add(torso, loft([{ y: 0.35, rx: 0.17, rz: 0.13, n: 2.5 }, { y: 0.352, rx: 0.186, rz: 0.142, n: 2.5 }, { y: 0.39, rx: 0.184, rz: 0.14, n: 2.5 }, { y: 0.52, rx: 0.184, rz: 0.141, n: 2.5 }, { y: 0.66, rx: 0.198, rz: 0.146, n: 2.5 }, { y: 0.78, rx: 0.2, rz: 0.132, n: 2.5 }, { y: 0.835, rx: 0.14, rz: 0.1, n: 2.2 }, { y: 0.858, rx: 0.078, rz: 0.077 }], 34, 40), knit);
      add(torso, loft([{ y: 0.338, rx: 0.16, rz: 0.12, n: 2.5 }, { y: 0.34, rx: 0.187, rz: 0.144, n: 2.5 }, { y: 0.365, rx: 0.194, rz: 0.15, n: 2.5 }, { y: 0.388, rx: 0.187, rz: 0.143, n: 2.5 }], 8, 40), rib);
      const vest = add(torso, plate([[-0.07, 0.856], [0.07, 0.856], [0.052, 0.77], [0.01, 0.655], [-0.01, 0.655], [-0.052, 0.77]], 0.01), cream, [0, -0.002, 0.138], [-0.02, 0, 0]);
      for (const s of [-1, 1]) add(torso, tube([[s * 0.094, 0.862, 0.045], [s * 0.084, 0.832, 0.112], [s * 0.06, 0.765, 0.15], [s * 0.026, 0.69, 0.158], [0, 0.638, 0.157]], 0.0125, 24, 8), rib);
      tie("#8e2a2a", vest, 0.66);
      collar(cream, 0.088, 0.106);
    } else if (ruth) {
      const tx = checks(), dress = paint("#ffffff", { map: tx, roughness: 0.8, clearcoat: 0.08 });
      const blouse = add(torso, loft([{ y: 0.55, rx: 0.12, rz: 0.09 }, { y: 0.66, rx: 0.15, rz: 0.11, n: 2.3 }, { y: 0.705, rx: 0.158, rz: 0.118, n: 2.4 }, { y: 0.77, rx: 0.168, rz: 0.118, n: 2.4 }, { y: 0.83, rx: 0.12, rz: 0.092 }, { y: 0.862, rx: 0.072, rz: 0.07 }], 22), cream);
      add(torso, loft([{ y: 0.225, rx: 0.2, rz: 0.17 }, { y: 0.215, rx: 0.238, rz: 0.2 }, { y: 0.23, rx: 0.243, rz: 0.204 }, { y: 0.36, rx: 0.197, rz: 0.163 }, { y: 0.49, rx: 0.151, rz: 0.121 }, { y: 0.54, rx: 0.148, rz: 0.119 }, { y: 0.66, rx: 0.166, rz: 0.131, n: 2.3 }, { y: 0.705, rx: 0.163, rz: 0.128, n: 2.4 }, { y: 0.708, rx: 0.14, rz: 0.1, n: 2.4 }], 40, 48), dress);
      add(torso, loft([{ y: 0.498, rx: 0.156, rz: 0.127 }, { y: 0.504, rx: 0.162, rz: 0.133 }, { y: 0.526, rx: 0.162, rz: 0.133 }, { y: 0.532, rx: 0.156, rz: 0.127 }], 8), paint("#5c2f1b", { roughness: 0.4 }));
      const brass = paint("#d9a63a", { metalness: 0.8, roughness: 0.3 }); add(torso, rbox(0.042, 0.04, 0.012, 0.006), brass, [0, 0.515, 0.135]);
      for (const s of [-1, 1]) {
        add(torso, strap([[s * 0.085, 0.685, 0.128], ...drape(blouse, [[0.088, 0.725, "f"], [0.092, 0.775, "f"], [0.092, 0.03, "t"], [0.09, -0.03, "t"], [0.086, 0.775, "b"], [0.082, 0.725, "b"]].map(([x, v, k]) => [s * (x as number), v as number, k as "f"]), 0.006), [s * 0.08, 0.685, -0.124]], [0.021, 0.021], 0.008, 44), dress);
        add(torso, turned([[0, 0], [0.013, 0], [0.013, 0.005], [0, 0.009]], 16), brass, [s * 0.086, 0.692, 0.137], [Math.PI / 2, 0, 0]);
      }
      collar(cream, 0.08, 0.088);
      add(torso, rbox(0.012, 0.075, 0.012, 0.004), paint("#b5332c"), [0.045, 0.69, 0.139]); // bolígrafo en el peto
    } else {
      // camisa blanca con algo de barriga, tirantes marrones en Y y corbata roja
      const grey = paint("#5f5f6b", { roughness: 0.85, clearcoat: 0.06 }), leather = paint("#6e4c2c", { roughness: 0.5 }), brass = paint("#d9a63a", { metalness: 0.8, roughness: 0.3 }), pearl = paint("#dcdacb", { roughness: 0.3, clearcoat: 1 });
      const shirt = add(torso, loft([{ y: 0.42, rx: 0.17, rz: 0.14, n: 2.4 }, { y: 0.47, rx: 0.206, rz: 0.177, cz: 0.012, n: 2.3 }, { y: 0.55, rx: 0.214, rz: 0.188, cz: 0.016, n: 2.3 }, { y: 0.66, rx: 0.21, rz: 0.17, cz: 0.008, n: 2.4 }, { y: 0.78, rx: 0.207, rz: 0.138, n: 2.5 }, { y: 0.838, rx: 0.145, rz: 0.106, n: 2.2 }, { y: 0.862, rx: 0.088, rz: 0.088 }], 34, 44), white);
      add(torso, loft([{ y: 0.3, rx: 0.1, rz: 0.08, n: 2.5 }, { y: 0.315, rx: 0.176, rz: 0.108, n: 2.5 }, { y: 0.37, rx: 0.198, rz: 0.13, n: 2.4 }, { y: 0.42, rx: 0.206, rz: 0.16, cz: 0.006, n: 2.4 }, { y: 0.455, rx: 0.212, rz: 0.184, cz: 0.012, n: 2.3 }, { y: 0.482, rx: 0.212, rz: 0.185, cz: 0.013, n: 2.3 }, { y: 0.484, rx: 0.19, rz: 0.16, cz: 0.01, n: 2.3 }], 22, 44), grey);
      tie("#c83a3a", shirt, 0.505);
      for (const s of [-1, 1]) {
        add(torso, strap(drape(shirt, [[0.118, 0.49, "f"], [0.118, 0.56, "f"], [0.117, 0.63, "f"], [0.115, 0.7, "f"], [0.112, 0.77, "f"], [0.106, 0.04, "t"], [0.1, -0.03, "t"], [0.092, 0.78, "b"], [0.066, 0.73, "b"], [0.034, 0.68, "b"], [0.004, 0.63, "b"]].map(([x, v, k]) => [s * (x as number), v as number, k as "f"]), 0.004), [0.021, 0.021], 0.007, 60), leather);
        add(torso, rbox(0.044, 0.026, 0.012, 0.005), brass, [s * 0.118, 0.5, 0.187], [0.05, s * 0.3, 0]);
      }
      add(torso, strap(drape(shirt, [[0, 0.655, "b"], [0, 0.6, "b"], [0, 0.55, "b"], [0, 0.49, "b"]], 0.005), [0.022, 0.022], 0.007), leather); add(torso, plate([[-0.03, 0.665], [0.03, 0.665], [0.02, 0.61], [-0.02, 0.61]], 0.008), leather, [0, 0, -0.174]);
      add(torso, plate([[0.128, 0.7], [0.178, 0.7], [0.178, 0.652], [0.153, 0.64], [0.128, 0.652]], 0.004, 0.003), white, [0.0, 0, 0.128], [0, 0.42, 0]); // bolsillo
      for (const y of [0.6, 0.72]) add(torso, turned([[0, 0], [0.009, 0], [0.009, 0.004], [0, 0.006]], 12), pearl, [0.042, y, y > 0.65 ? 0.156 : 0.187], [Math.PI / 2, 0, 0]);
      collar(white, 0.1, 0.112);
    }
    fuse(torso);

    // ---- brazos
    const mk = (s: 1 | -1) => {
      const up = new THREE.Group(), low = new THREE.Group(), hand = new THREE.Group();
      up.position.set(s * this.sx, 0.782, 0); low.position.y = -UPPER; hand.position.y = -0.18;
      this.body.add(up); up.add(low); low.add(hand);
      if (men) {
        const { color, w, larga, borde, tela } = men.manga, cloth = paint(color, { roughness: 0.92, clearcoat: 0, sheen: 0.35, sheenColor: new THREE.Color(tela ? "#ffb39a" : color).lerp(new THREE.Color("#ffffff"), 0.25), ...(tela ? { map: tela() } : {}) }), edge = paint(borde, { roughness: 0.92, clearcoat: 0 });
        const fin = larga ? -0.19 : tela ? -0.17 : -0.125;
        add(up, loft([{ y: 0.05, rx: 0.002, rz: 0.002 }, { y: 0.036, rx: 0.044 * w, rz: 0.05 * w }, { y: -0.02, rx: 0.063 * w, rz: 0.067 * w }, { y: fin * 0.65, rx: 0.06 * w, rz: 0.063 * w }, { y: fin, rx: 0.057 * w, rz: 0.06 * w }, { y: fin - 0.012, rx: 0.03, rz: 0.035 }], 20, 22), cloth);
        if (larga) {
          add(up, new THREE.SphereGeometry(0.053 * w, 16, 12), cloth, [0, -0.19, 0]);
          add(low, loft([{ y: 0.04, rx: 0.03, rz: 0.035 }, { y: 0.01, rx: 0.053 * w, rz: 0.056 * w }, { y: -0.07, rx: 0.053 * w, rz: 0.055 * w }, { y: -0.13, rx: 0.05 * w, rz: 0.053 * w }, { y: -0.142, rx: 0.036, rz: 0.038 }], 18, 22), cloth);
          add(low, turned([[0.03, -0.18], [0.043 * w, -0.178], [0.047 * w, -0.17], [0.047 * w, -0.138], [0.04, -0.132]], 22), edge); add(low, turned([[0.028, -0.19], [0.038, -0.188], [0.039, -0.172], [0.03, -0.17]], 22), cream);
        } else { // remangado o de manga corta: antebrazo a la vista
          add(up, turned([[0.03, fin - 0.024], [0.059 * w, fin - 0.022], [0.0625 * w, fin - 0.01], [0.0625 * w, fin + 0.012], [0.055 * w, fin + 0.018]], 24), edge);
          const v = 0.78 + (w - 1) * 0.6; add(up, loft([{ y: fin + 0.02, rx: 0.05 * v, rz: 0.052 * v }, { y: -0.18, rx: 0.05 * v, rz: 0.052 * v }, { y: -0.215, rx: 0.028, rz: 0.03 }], 12, 18), skin);
          add(low, loft([{ y: 0.04, rx: 0.024, rz: 0.026 }, { y: 0.0, rx: 0.051 * v, rz: 0.054 * v }, { y: -0.07, rx: 0.052 * v, rz: 0.055 * v }, { y: -0.175, rx: 0.038 * v, rz: 0.04 * v }], 16, 18), skin);
        }
      } else if (!ruth) {
        const cloth = sam ? paint("#665040", { roughness: 0.92, clearcoat: 0, sheen: 0.5, sheenColor: new THREE.Color("#c99a70") }) : white, w = kes ? 1.12 : 1;
        add(up, loft([{ y: 0.05, rx: 0.002, rz: 0.002 }, { y: 0.036, rx: 0.044 * w, rz: 0.05 * w }, { y: -0.02, rx: 0.063 * w, rz: 0.067 * w }, { y: -0.12, rx: 0.058 * w, rz: 0.061 * w }, { y: -0.19, rx: 0.054 * w, rz: 0.057 * w }, { y: -0.225, rx: 0.03, rz: 0.035 }], 20, 22), cloth);
        add(low, loft([{ y: 0.04, rx: 0.03, rz: 0.035 }, { y: 0.01, rx: 0.053 * w, rz: 0.056 * w }, { y: -0.07, rx: 0.053 * w, rz: 0.055 * w }, { y: -0.13, rx: 0.05 * w, rz: 0.053 * w }, { y: -0.142, rx: 0.036, rz: 0.038 }], 18, 22), cloth);
        add(low, turned([[0.03, -0.18], [0.043 * w, -0.178], [0.046 * w, -0.17], [0.046 * w, -0.138], [0.04, -0.132]], 22), sam ? paint("#4c3a2d", { roughness: 0.92, clearcoat: 0 }) : cloth); if (sam) add(low, turned([[0.028, -0.19], [0.04, -0.188], [0.041, -0.172], [0.03, -0.17]], 22), cream);
        if (kes) add(low, turned([[0, 0], [0.007, 0], [0.007, 0.004], [0, 0.006]], 10), paint("#d9c9a4", { roughness: 0.3 }), [s * 0.045 * w, -0.156, 0], [0, 0, -s * Math.PI / 2]);
      } else {
        add(up, loft([{ y: 0.05, rx: 0.002, rz: 0.002 }, { y: 0.035, rx: 0.05, rz: 0.055 }, { y: -0.03, rx: 0.077, rz: 0.08 }, { y: -0.085, rx: 0.07, rz: 0.073 }, { y: -0.108, rx: 0.05, rz: 0.052 }, { y: -0.12, rx: 0.053, rz: 0.055 }, { y: -0.122, rx: 0.03, rz: 0.03 }], 26, 22), cream);
        add(up, loft([{ y: -0.1, rx: 0.039, rz: 0.04 }, { y: -0.18, rx: 0.036, rz: 0.038 }, { y: -0.21, rx: 0.02, rz: 0.022 }], 12, 18), skin);
        add(low, loft([{ y: 0.03, rx: 0.02, rz: 0.022 }, { y: 0.0, rx: 0.037, rz: 0.038 }, { y: -0.08, rx: 0.036, rz: 0.037 }, { y: -0.175, rx: 0.028, rz: 0.03 }], 16, 18), skin);
      }
      if (s > 0 && men?.reloj !== null) { // reloj de pulsera
        const steel = paint(men?.reloj ?? (kes ? "#d9b04a" : "#cfcabb"), { metalness: 0.8, roughness: 0.28 }), y = ruth ? -0.152 : -0.186, r = ruth ? 0.033 : 0.034;
        add(low, turned([[r - 0.004, y - 0.009], [r, y - 0.007], [r, y + 0.007], [r - 0.004, y + 0.009]], 20), paint("#4a2a1a", { roughness: 0.5 }));
        add(low, turned([[0, 0], [0.018, 0], [0.018, 0.007], [0.014, 0.009], [0, 0.009]], 20), steel, [r - 0.003, y, 0], [0, 0, -Math.PI / 2]);
        add(low, new THREE.CircleGeometry(0.0135, 18), paint("#fffdf2"), [r + 0.0068, y, 0], [0, Math.PI / 2, 0]);
      } else if (ruth) add(low, turned([[0.03, -0.165], [0.034, -0.16], [0.034, -0.145], [0.03, -0.14]], 18), paint("#d9a63a", { metalness: 0.8, roughness: 0.3 }));
      // mano: palma, cuatro dedos algo recogidos y pulgar
      const m = men?.hand ?? (kes ? 1.12 : ruth ? 0.93 : 1); hand.scale.setScalar(m);
      add(hand, loft([{ y: 0.024, rx: 0.022, rz: 0.026 }, { y: -0.012, rx: 0.026, rz: 0.038, n: 2.4 }, { y: -0.045, rx: 0.026, rz: 0.045, n: 2.7 }, { y: -0.064, rx: 0.02, rz: 0.041, n: 2.7 }, { y: -0.068, rx: 0.006, rz: 0.02 }], 16, 20), skin);
      for (let k = 0; k < 4; k++) {
        const z = 0.0315 - k * 0.021, l = [0.044, 0.05, 0.046, 0.037][k], c = -s;
        add(hand, tube([[0, -0.05, z], [c * 0.003, -0.05 - l * 0.55, z * 1.02], [c * 0.014, -0.05 - l, z]], 0.0117, 5, 7), skin);
        add(hand, new THREE.SphereGeometry(0.0117, 7, 5), skin, [c * 0.014, -0.05 - l, z]);
      }
      add(hand, tube([[-s * 0.006, -0.012, 0.03], [-s * 0.014, -0.034, 0.052], [-s * 0.018, -0.057, 0.056]], 0.0128, 5, 7), skin);
      add(hand, new THREE.SphereGeometry(0.0128, 7, 5), skin, [-s * 0.018, -0.057, 0.056]);
      for (const g of [up, low, hand]) fuse(g);
      return { up, low, hand };
    };
    this.arm = { L: mk(1), R: mk(-1) };

    // ---- utilería: auricular (va con la cabeza) y taza (va con la mano)
    const bake = paint("#7a1f1d", { roughness: 0.2, clearcoat: 1 }), hs = new THREE.Group();
    add(hs, tube([[0, 0.085, 0], [0.03, 0.06, 0], [0.036, 0, 0], [0.03, -0.06, 0], [0, -0.085, 0]], 0.0175, 22, 10), bake);
    for (const e of [-1, 1]) add(hs, turned([[0, 0], [0.03, 0], [0.034, 0.012], [0.026, 0.03], [0, 0.034]], 20), bake, [-0.022, e * 0.086, 0], [0, 0, -Math.PI / 2]);
    const hold = new THREE.Group(); hold.add(hs); hold.scale.setScalar(1.3); hold.position.set(this.heavy ? -0.425 : -0.43, -0.09, ruth ? 0.13 : 0.07); hold.rotation.set(0.42, Math.PI, -0.1); hold.visible = false; H.add(hold); this.handset = hold;
    const mug = new THREE.Group(), clay = paint(men?.taza ?? (sam ? "#2f6f8f" : ruth ? "#e2b23a" : "#a8322a"), { roughness: 0.2, clearcoat: 1, side: THREE.DoubleSide });
    add(mug, turned([[0, -0.045], [0.034, -0.045], [0.038, -0.038], [0.038, 0.045], [0.034, 0.045], [0.033, -0.036]], 24), clay); add(mug, tube([[0.036, 0.026, 0], [0.066, 0.02, 0], [0.066, -0.018, 0], [0.036, -0.026, 0]], 0.0075, 14, 8), clay);
    add(mug, new THREE.CircleGeometry(0.034, 22), paint("#3a1d10", { roughness: 0.15 }), [0, 0.03, 0], [-Math.PI / 2, 0, 0]); mug.position.set(0.056, -0.056, 0.012); mug.scale.setScalar(1.2); mug.visible = false; this.arm.R.hand.add(mug); this.mug = mug;

    // ---- piernas
    const mkLeg = (s: 1 | -1) => {
      const g = new THREE.Group(); g.position.set(s * (men?.legX ?? (ruth ? 0.075 : kes ? 0.1 : 0.092)), 0.38, 0); this.root.add(g);
      const falda = ruth || (men && !men.pantalon);
      if (!falda) {
        const w = men?.pantalon?.w ?? (kes ? 1.12 : 1), cloth = paint(men?.pantalon?.color ?? (kes ? "#5f5f6b" : "#33354a"), { roughness: 0.85, clearcoat: 0.08 });
        add(g, loft([{ y: 0.05, rx: 0.05, rz: 0.06 }, { y: 0.0, rx: 0.088 * w, rz: 0.1 * w, n: 2.3 }, { y: -0.15, rx: 0.077 * w, rz: 0.085 * w, n: 2.3 }, { y: -0.27, rx: 0.077 * w, rz: 0.086 * w, n: 2.3 }, { y: -0.284, rx: 0.077 * w, rz: 0.086 * w, n: 2.3 }], 20, 24), cloth);
        add(g, loft([{ y: -0.276, rx: 0.078 * w, rz: 0.087 * w, n: 2.3 }, { y: -0.282, rx: 0.084 * w, rz: 0.094 * w, n: 2.3 }, { y: -0.314, rx: 0.084 * w, rz: 0.094 * w, n: 2.3 }, { y: -0.319, rx: 0.05, rz: 0.05 }], 10, 24), cloth);
        if (!men) add(g, rbox(0.006, 0.26, 0.006, 0.003), cloth, [0, -0.14, 0.086 * w]); // raya planchada
      } else {
        add(g, loft([{ y: 0.0, rx: 0.05, rz: 0.055 }, { y: -0.15, rx: 0.047, rz: 0.053 }, { y: -0.23, rx: 0.041, rz: 0.046 }, { y: -0.34, rx: 0.036, rz: 0.04 }], 14, 20), men ? paint(men.medias, { roughness: 0.6 }) : skin);
        if (ruth) add(g, loft([{ y: -0.2, rx: 0.046, rz: 0.051 }, { y: -0.205, rx: 0.053, rz: 0.058 }, { y: -0.235, rx: 0.053, rz: 0.058 }, { y: -0.245, rx: 0.046, rz: 0.052 }, { y: -0.35, rx: 0.043, rz: 0.048 }], 18, 20), paint("#f2e7cf", { roughness: 0.8 }));
      }
      const shoe = paint(men?.zapato ?? (sam ? "#4a2a1a" : ruth ? "#6d2f1c" : "#1d1a24"), { roughness: 0.26, clearcoat: 0.9 });
      add(g, loft([{ y: 0.0, rx: 0.066, rz: 0.106, cz: 0.036, n: 2.5 }, { y: 0.022, rx: 0.07, rz: 0.112, cz: 0.038, n: 2.5 }, { y: 0.05, rx: 0.063, rz: 0.1, cz: 0.034, n: 2.3 }, { y: 0.075, rx: 0.05, rz: 0.066, cz: 0.01 }, { y: 0.092, rx: 0.044, rz: 0.05, cz: -0.004 }], 18, 26), shoe, [0, -0.366, 0]);
      add(g, loft([{ y: 0, rx: 0.001, rz: 0.001, cz: 0.038, n: 2.5 }, { y: 0.001, rx: 0.07, rz: 0.114, cz: 0.038, n: 2.5 }, { y: 0.018, rx: 0.073, rz: 0.117, cz: 0.038, n: 2.5 }, { y: 0.02, rx: 0.05, rz: 0.08, cz: 0.038, n: 2.5 }], 10, 26), paint("#1f1512"), [0, -0.38, 0]);
      const lace = paint(men?.cordon ?? (ruth ? "#e8c57a" : "#d8c9a8")); for (const z of falda ? [0.02] : [0.028, 0.046]) add(g, tube([[-0.034, -0.302, z], [0, -0.291 - (z - 0.02) * 0.35, z + 0.012], [0.034, -0.302, z]], falda ? 0.008 : 0.004, 10, 6), lace);
      fuse(g); return g;
    };
    this.leg = { L: mkLeg(1), R: mkLeg(-1) };
    this.root.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere!.radius < 0.075) o.castShadow = false; } }); // lo diminuto no gasta sombra
  }

  get position() { return this.root.position; }

  /** Lleva la palma a un punto del cuerpo: x hacia fuera de ese brazo, z hacia delante. */
  private to(g: Pose, side: "L" | "R", x: number, y: number, z: number, wobble = 0, w2 = 0, low = false) {
    if (this.belly && Math.abs(z) > 0.15 && y < 0.8) { z += Math.sign(z) * this.belly; if (x > 0.15) x += this.belly * 0.7; }
    const id = `${x},${y},${z}`; let a = this.solved.get(id); if (!a) this.solved.set(id, (a = reach(this.sx, [x, y, z], low)));
    if (side === "L") { g.armLx = a[0] + wobble; g.armLy = a[1]; g.armLz = a[2]; g.elbL = a[3] + w2; } else { g.armRx = a[0] + wobble; g.armRy = a[1]; g.armRz = a[2]; g.elbR = a[3] + w2; }
  }

  /** Sin nada que hacer: cada quien está de pie a su manera. */
  private idle(g: Pose, t: number) {
    if (this.mold === "kessler") { this.to(g, "L", -0.02, 0.5, -0.24); this.to(g, "R", 0.02, 0.47, -0.25); g.lean = -0.03; g.bob += Math.max(0, Math.sin(t * 0.8)) * 0.004; }
    else if (this.mold === "margarita") { this.to(g, "L", 0.02, 0.56, 0.21); this.to(g, "R", 0.0, 0.54, 0.23); g.tilt += 0.03; }
    else if (this.mold === "gus" && Math.sin(t * 0.21) > -0.1) { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); g.lean = -0.04; }
    else if (this.mold === "rochy") { g.lean = 0.05; g.pitch += 0.05; g.armLz += 0.1; g.armRz += 0.1; }
    else if (this.mold === "ruth" && Math.sin(t * 0.23) > -0.2) this.to(g, "L", 0.2, 0.52, 0.09);
  }

  /** Manos al hablar: cada par de segundos cambia de gesto, según el ánimo y la persona. */
  private talkHands(g: Pose, t: number) {
    if (!this.spoke || t > this.beatEnd) { this.beat = (this.beat + 1 + Math.floor(Math.random() * 3)) % 5; this.beatEnd = t + 1.3 + Math.random() * 1.2; }
    const s = Math.sin(t * 5.2) * 0.14, q = Math.sin(t * 3.4 + 1) * 0.16, b = this.beat, A = b % 2 ? "L" : "R", B = b % 2 ? "R" : "L", kes = this.mold === "kessler";
    g.pitch = s * 0.3; g.tilt = q * 0.3; g.twist = (A === "L" ? 1 : -1) * 0.05;
    const free = (side: "L" | "R") => { if (kes) this.to(g, side, 0.0, 0.48, -0.24); };
    switch (this.mood) {
      case "serio": if (b < 3) { this.to(g, A, 0.12, 0.9, 0.29, s * 0.7, 0); free(B); } else if (kes) { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); } else { this.to(g, "L", -0.1, 0.63, 0.23); this.to(g, "R", -0.07, 0.68, 0.24); } g.lean = 0.05; break;
      case "preocupado": if (b < 2) { this.to(g, A, 0.12, 0.98, -0.2, 0, q * 0.4); free(B); } else { this.to(g, "L", -0.02, 0.66, 0.27, s * 0.5); this.to(g, "R", -0.01, 0.62, 0.25, s * 0.5); } g.pitch += 0.1; break;
      case "sorpresa": this.to(g, "L", 0.27, 0.82, 0.24, s * 0.4); this.to(g, "R", 0.27, 0.86, 0.22, -s * 0.4); g.lean = -0.07; break;
      case "alegre": if (b < 3) { this.to(g, "L", 0.33, 0.7, 0.24, s, q); this.to(g, "R", 0.33, 0.72, 0.24, -s, q); } else { this.to(g, A, 0.2, 0.86, 0.28, s, q); free(B); } g.bob += Math.abs(s) * 0.06; break;
      case "risa": this.to(g, A, 0.02, 0.56, 0.27); if (b > 2) this.to(g, B, 0.04, 0.9, 0.35); else free(B); g.bob += Math.abs(Math.sin(t * 11)) * 0.013; g.lean = b % 2 ? -0.1 : 0.09; g.pitch = -0.1; break;
      default: if (b === 0) { this.to(g, "L", 0.27, 0.68, 0.27, s, q); this.to(g, "R", 0.27, 0.68, 0.27, -s, q); } else if (b === 3) { this.to(g, A, -0.03, 0.7, 0.24, 0, s * 0.4); free(B); } else if (b === 4 && kes) { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); } else { this.to(g, A, 0.21, 0.74, 0.3, s, q); free(B); }
    }
    if (kes) { g.pitch *= 0.6; g.tilt *= 0.5; }
  }

  private act(g: Pose, t: number) {
    const e = this.gesture;
    if (e === "senala") { g.armRx = -1.45; g.elbR = -0.1; g.armRz = 0.12; g.lean = 0.04; }
    if (e === "piensa") { this.to(g, "R", 0.06, 0.86, 0.29, 0, Math.sin(t * 2.2) * 0.04, true); this.to(g, "L", -0.08, 0.6, 0.23); g.tilt = 0.1; g.pitch = 0.06; }
    if (e === "brazos") { this.to(g, "L", 0.2, 0.53, 0.09); this.to(g, "R", 0.2, 0.53, 0.09); g.lean = -0.03; }
    if (e === "celebra") { const j = Math.abs(Math.sin(t * 7)); this.to(g, "L", 0.5, 1.03, 0.1, 0, -j * 0.3); this.to(g, "R", 0.5, 1.03, 0.1, 0, -j * 0.3); g.bob = j * 0.09; g.pitch = -0.1; }
    if (e === "papel") { g.armLx = g.armRx = -0.85; g.elbL = g.elbR = -0.9; g.armLz = g.armRz = -0.08; g.pitch = 0.24; }
    if (e === "telefono") { this.to(g, "R", 0.475, 1.055, this.mold === "ruth" ? 0.14 : 0.08); if (!this.speaking) this.to(g, "L", -0.02, 0.6, 0.23); g.tilt = -0.09 + Math.sin(t * 0.9) * 0.02; g.pitch = 0.05; }
    if (e === "mira-reloj") { this.to(g, "L", -0.01, 0.75, 0.3); g.pitch = 0.32; g.yaw = 0.05; }
    if (e === "cafe") { const k = (t % 5.5) / 5.5, sip = k > 0.55 && k < 0.8; if (sip) this.to(g, "R", 0.06, 0.9, 0.33, 0, 0, true); else this.to(g, "R", 0.08, 0.7, 0.29); g.pitch = sip ? -0.12 : 0.04; }
    if (e === "asombro") { this.to(g, "L", 0.22, 0.92, 0.32); this.to(g, "R", 0.22, 0.92, 0.32); g.lean = -0.08; g.pitch = -0.05; }
    if (e === "cruzado") { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); g.lean = -0.04; }
    if (e === "saluda") { this.to(g, "R", 0.42, 1.08, 0.1, 0, Math.sin(t * 9) * 0.22); g.tilt = -0.07; }
    if (e === "encoge") { this.to(g, "L", 0.34, 0.72, 0.2); this.to(g, "R", 0.34, 0.72, 0.2); g.tilt = 0.14; g.bob += 0.012; }
    if (e === "rasca") { this.to(g, "R", 0.2, 1.13, -0.27, 0, Math.sin(t * 12) * 0.07); g.tilt = -0.1; g.pitch = 0.1; }
    if (e === "espalda") { this.to(g, "L", -0.02, 0.5, -0.24); this.to(g, "R", 0.02, 0.47, -0.25); g.lean = -0.03; }
    if (e === "tirantes") { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); g.lean = -0.06; g.bob += Math.max(0, Math.sin(t * 1.6)) * 0.008; }
    if (e === "silencio") { this.to(g, "R", 0.03, 0.9, 0.31, 0, 0, true); g.lean = 0.07; }
  }

  update(dt: number) {
    this.t += dt; this.acc += dt;
    // el giro es continuo; las poses van a 14 por segundo
    let d = this.heading - this.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.root.rotation.y += d * Math.min(1, dt * 11);
    if (this.acc < 1 / 14) return;
    const step = this.acc; this.acc = 0;
    const t = this.t, g: Pose = { ...REST }, kes = this.heavy;
    g.bob = Math.sin(t * 1.9) * 0.004; g.armLz += Math.sin(t * 1.9) * 0.012; g.armRz += Math.sin(t * 1.9) * 0.012;
    let lift = 0;
    if (this.walking > 0.05) {
      // el peso cae en cada paso: baja al apoyar, sube al pasar la pierna y el tronco compensa
      const f = kes || this.mold === "margarita" ? 8.6 : this.mold === "ruth" ? 11.4 : 10.2, w = Math.sin(t * f), k = this.walking, sw = kes ? 0.36 : 0.58;
      g.legL = w * 0.6 * k; g.legR = -w * 0.6 * k; g.armLx = -w * sw * k; g.armRx = w * sw * k; lift = Math.cos(t * f) * 0.03 * k;
      g.elbL = -0.5 - Math.max(0, w) * 0.3; g.elbR = -0.5 - Math.max(0, -w) * 0.3; g.bob = (Math.abs(Math.cos(t * f)) * 0.042 - 0.014) * k; g.lean = (kes ? 0.03 : 0.085) * k;
      g.twist = w * 0.1; g.roll = Math.cos(t * f) * (kes ? 0.055 : 0.035) * k; g.shift = -Math.cos(t * f) * (kes ? 0.018 : 0.01) * k; g.tilt = -g.roll * 0.7; g.pitch = -0.03 + Math.abs(w) * 0.03;
      this.still = 0;
    } else {
      this.still += step;
      g.tilt = Math.sin(t * 0.7) * 0.025; g.yaw = Math.sin(t * 0.43) * 0.1; g.shift = Math.sin(t * 0.31) * 0.012; g.roll = -Math.sin(t * 0.31) * 0.018;
      if (!this.sitting) this.idle(g, t);
      if (this.speaking && !this.sitting) this.talkHands(g, t);
      else if (!this.speaking && !this.gesture && !this.sitting) {
        if (this.mood === "sorpresa") { g.lean = -0.06; this.to(g, "R", 0.18, 0.78, 0.28); }
        if (this.mood === "risa") g.bob += Math.abs(Math.sin(t * 11)) * 0.012;
      }
      if (this.gesture) this.act(g, t);
    }
    this.spoke = this.speaking;
    if (this.mood === "preocupado") { g.pitch += 0.05; g.lean += 0.03; }
    if (this.sitting) { g.legL = g.legR = -1.42; g.lean = 0.05; g.shift = g.roll = 0; }
    if (this.typing) { g.armLy = g.armRy = 0; g.armLx = -0.72 + Math.sin(t * 13) * 0.05; g.armRx = -0.72 + Math.sin(t * 15 + 1) * 0.05; g.elbL = g.elbR = -0.95; g.armLz = g.armRz = -0.02; g.pitch = 0.06; }
    let want = 0;
    if (this.lookAt) {
      const v = this.lookAt.clone().sub(this.root.position), a = Math.atan2(v.x, v.z) - this.root.rotation.y, y = Math.atan2(Math.sin(a), Math.cos(a));
      g.yaw = THREE.MathUtils.clamp(y * 0.85, -1, 1); want = THREE.MathUtils.clamp((y - g.yaw) * 3, -1, 1);
      g.pitch += THREE.MathUtils.clamp(-(v.y - 1.2) * 0.25, -0.35, 0.3);
    }
    const k = 1 - Math.exp(-step * (this.walking > 0.05 ? 17 : 11)), P = this.pose, was = P.yaw + this.root.rotation.y;
    for (const key of Object.keys(P) as (keyof Pose)[]) P[key] += (g[key] - P[key]) * k;
    const sit = this.sitting ? 0.12 : 0;
    this.body.position.set(P.shift, P.bob + sit, 0); this.body.rotation.set(P.lean, P.twist, P.roll);
    this.leg.L.position.y = 0.38 + sit + P.bob * 0.4 + Math.max(0, lift); this.leg.R.position.y = 0.38 + sit + P.bob * 0.4 + Math.max(0, -lift);
    this.head.rotation.set(P.pitch - P.lean * 0.6, P.yaw - P.twist, P.tilt - P.roll * 0.6);
    this.leg.L.rotation.x = P.legL; this.leg.R.rotation.x = P.legR;
    this.arm.L.up.rotation.set(P.armLx, P.armLy, P.armLz); this.arm.R.up.rotation.set(P.armRx, -P.armRy, -P.armRz);
    this.arm.L.low.rotation.x = P.elbL; this.arm.R.low.rotation.x = P.elbR;
    this.handset.visible = this.gesture === "telefono";
    this.mug.visible = this.gesture === "cafe";
    if (this.mug.visible) { // la taza siempre derecha, salvo al beber
      this.root.updateMatrixWorld(true); const q = this.arm.R.hand.getWorldQuaternion(new THREE.Quaternion()).invert(), r = this.root.getWorldQuaternion(new THREE.Quaternion());
      this.mug.quaternion.copy(q.multiply(r).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch < -0.05 ? -0.7 : 0, 0.9, 0))));
    }
    // trenzas: péndulo con freno, que nota los giros de cabeza y los pasos
    if (this.braids.length) {
      const turn = THREE.MathUtils.clamp((P.yaw + this.root.rotation.y - was) / step, -6, 6);
      for (const [i, b] of this.braids.entries()) {
        const s = i ? 1 : -1; b.vz += (-b.az * 90 - b.vz * 9 + (this.walking > 0.05 ? Math.sin(t * 11.4) * 6 : 0)) * step; b.vx += (-b.ax * 90 - b.vx * 9 - s * turn * 2.2) * step;
        b.az = THREE.MathUtils.clamp(b.az + b.vz * step, -0.3, 0.3); b.ax = THREE.MathUtils.clamp(b.ax + b.vx * step, -0.35, 0.35);
        b.g.rotation.set(-P.pitch + b.ax - 0.16, 0, -P.tilt + b.az - s * 0.07);
      }
    }
    // cara
    let blink = false;
    if (t > this.nextBlink) { blink = true; if (t > this.nextBlink + 0.13) this.nextBlink = t + (Math.random() < 0.18 ? 0.25 : 1.8 + Math.random() * 3); }
    if (t > this.nextGaze) { this.nextGaze = t + 0.9 + Math.random() * 2.6; this.gaze = Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? -0.5 : 0.5; }
    const look = Math.round((want || this.gaze) * 2) / 2, mouth = (this.speaking ? [1, 2, 0, 3, 1, 4, 3, 0, 2, 1, 4, 2, 0, 3][Math.floor(t * 9.5) % 14] : 0) as Mouth;
    const id = `${this.mood}${blink}${mouth}${look}`;
    if (id !== this.lastFace) { this.lastFace = id; redraw(this.tex, (c) => paintFace(c, this.face, this.mood, blink, mouth, look)); }
    for (const [i, b] of this.brows.entries()) { const s = i ? 1 : -1, [turn, up] = BROWS[this.mood]; b.rotation.z += (s * turn * 0.95 - b.rotation.z) * 0.5; b.position.y += (0.044 + up * 0.0013 - b.position.y) * 0.5; b.rotation.y = s * 0.3; }
  }

  /** Pone un objeto en la mano derecha. */
  hold(o: THREE.Object3D) { this.arm.R.hand.add(o); }
}
