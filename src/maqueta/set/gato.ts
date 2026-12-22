// El gato: enroscado o sentado, y en un sitio distinto según la misión.
import * as THREE from "three";
import { tube, type V3 } from "../engine/build";
import * as T from "../engine/textures";

export type Pose = "enroscado" | "sentado";
export interface SitioGato { p: V3; ry: number; pose: Pose }

export function gato() {
  const cat = new THREE.Group(), curl = new THREE.Group(), sit = new THREE.Group(), catBody = new THREE.Group();
  const tex = T.canvasTex(256, 128, (c) => { c.fillStyle = "#d9822f"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#a4521a"; c.lineWidth = 9; for (let i = 0; i < 13; i++) { c.beginPath(); c.moveTo(i * 20 + 6, 0); c.quadraticCurveTo(i * 20 + 14, 40, i * 20 + 6, 84); c.stroke(); } });
  const M = (color: string, map?: THREE.Texture) => new THREE.MeshStandardMaterial({ color, map: map ?? null, roughness: 0.95 });
  const fur = M("#ffffff", tex), plain = M("#d9822f"), cream = M("#f3dcb4"), nose = M("#c9665c"), dark = new THREE.MeshStandardMaterial({ color: "#1d1712", roughness: 0.2 });
  const add = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 = [1, 1, 1]) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); x.scale.set(...s); x.castShadow = x.receiveShadow = true; to.add(x); return x; };
  const S = (r: number) => new THREE.SphereGeometry(r, 22, 16);

  // enroscado: un arco grueso que da casi la vuelta, más alto en las ancas
  const back: V3[] = []; for (let i = 0; i <= 14; i++) { const a = 0.35 + (i / 14) * 4.3; back.push([Math.cos(a) * 0.15, 0.1, -Math.sin(a) * 0.125]); }
  const g = tube(back, 0.125, 44, 18), bp = g.getAttribute("position") as THREE.BufferAttribute, curve = new THREE.CatmullRomCurve3(back.map((q) => new THREE.Vector3(...q))), v = new THREE.Vector3();
  for (let j = 0; j <= 44; j++) { const q = j / 44, w = 0.62 + 0.55 * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62), c0 = curve.getPointAt(q); for (let i = 0; i < 19; i++) { v.fromBufferAttribute(bp, j * 19 + i).sub(c0).multiplyScalar(w * (q > 0.96 ? 0.6 : 1)).add(c0); bp.setXYZ(j * 19 + i, v.x, Math.max(0.004, v.y), v.z); } }
  g.computeVertexNormals(); add(catBody, g, fur); add(catBody, S(0.13), plain, [-0.07, 0.1, 0.1], [0, 0.4, 0], [1, 0.85, 0.9]); curl.add(catBody);
  const ears: THREE.Mesh[] = [];
  const cabeza = (to: THREE.Object3D, abiertos: boolean) => {
    const h = new THREE.Group(); add(h, S(0.105), plain, [0, 0, 0], [0, 0, 0], [1.1, 0.88, 0.95]);
    for (const s of [-1, 1]) { ears.push(add(h, new THREE.ConeGeometry(0.044, 0.09, 4), plain, [s * 0.062, 0.095, -0.005], [0, 0.78, -s * 0.22])); if (abiertos) { add(h, S(0.017), M("#c9b04a"), [s * 0.042, 0.018, 0.088]); add(h, S(0.0105), dark, [s * 0.043, 0.018, 0.1], [0, 0, 0], [0.6, 1.2, 0.8]); } }
    add(h, S(0.045), cream, [0, -0.028, 0.076], [0, 0, 0], [1.1, 0.8, 0.9]); add(h, S(0.012), nose, [0, -0.008, 0.116]); to.add(h); return h;
  };
  const h1 = cabeza(curl, false); h1.position.set(0.21, 0.1, 0.13); h1.rotation.set(0, 0.7, -0.12);
  const cola: V3[] = []; for (let i = 0; i <= 12; i++) { const a = 2.7 - i * 0.24; cola.push([Math.cos(a) * 0.29, 0.055, Math.sin(a) * 0.245]); }
  add(curl, tube(cola, 0.047, 30, 12), plain); add(curl, S(0.05), cream, cola[12]);

  // sentado, mirando al frente (+z)
  add(sit, S(0.15), fur, [0, 0.13, -0.05], [0, Math.PI / 2, 0], [1.05, 0.92, 0.95]); add(sit, S(0.105), fur, [0, 0.27, 0.03], [0.25, 0, 0], [0.95, 1.5, 0.95]);
  add(sit, S(0.075), cream, [0, 0.27, 0.085], [0.15, 0, 0], [0.85, 1.35, 0.7]);
  for (const s of [-1, 1]) { add(sit, new THREE.CapsuleGeometry(0.032, 0.2, 6, 12), plain, [s * 0.052, 0.13, 0.115]); add(sit, S(0.038), cream, [s * 0.052, 0.025, 0.14], [0, 0, 0], [1, 0.65, 1.3]); add(sit, S(0.085), plain, [s * 0.115, 0.085, 0.02], [0, 0, 0], [0.65, 0.95, 1.2]); }
  const h2 = cabeza(sit, true); h2.position.set(0, 0.47, 0.07);
  const tail = new THREE.Group(); tail.position.set(0.02, 0.05, -0.17); const tp: V3[] = [[0, 0, 0], [0.1, 0, -0.06], [0.22, 0.0, 0.0], [0.27, 0.02, 0.12], [0.24, 0.05, 0.21]];
  add(tail, tube(tp, 0.034, 24, 10), plain); add(tail, S(0.037), cream, tp[4]); sit.add(tail);
  cat.add(curl, sit); cat.scale.setScalar(1.15);
  let t0 = 0;
  return {
    cat,
    put({ p, ry, pose }: SitioGato) { cat.position.set(...p); cat.rotation.y = ry; curl.visible = pose === "enroscado"; sit.visible = !curl.visible; },
    update(dt: number, t: number) {
      t0 += dt; const br = Math.sin(t * 1.5); catBody.scale.set(1 + br * 0.012, 1 + br * 0.05, 1 + br * 0.012);
      const tic = (o: number) => Math.max(0, Math.sin(t * 0.37 + o) - 0.985) * 66 * Math.sin(t * 30);
      ears.forEach((e, i) => (e.rotation.x = tic(i * 1.7) * 0.3));
      const mira = Math.sin(t * 0.23) * 0.5 + Math.sin(t * 0.71 + 1) * 0.35; h2.rotation.y += (Math.round(mira * 2.2) * 0.42 - h2.rotation.y) * Math.min(1, dt * 5); h2.rotation.x = Math.sin(t * 0.31) > 0.8 ? 0.35 : 0.02;
      h1.rotation.x = Math.sin(t * 0.17) > 0.93 ? -0.25 : 0; tail.rotation.y = Math.sin(t * 1.3) * 0.22 * (0.4 + 0.6 * Math.max(0, Math.sin(t * 0.4)));
    },
  };
}
