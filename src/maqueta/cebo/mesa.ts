// La mesa de Ruth vista desde arriba: el listado de anoche, ocho carpetas de manila, un tampón y un sello de madera.
// Byte ocupa el noveno hueco. Detrás, el mismo sótano de siempre.
import * as THREE from "three";
import type { Figure } from "../actors/figure";
import { Kit, plate, rbox, rcyl, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import { V } from "../game/camera";
import type { Shot } from "../game/contracts";
import { taller } from "../set/taller";
import { trasera, trio } from "../set/trasera";
import { ANOCHE, BYTE, CARPETAS } from "./datos";

/** Altura del tablero, tamaño de cada carpeta y reparto de la rejilla. */
const Y = 0.5, W = 0.475, D = 0.335, COL = 0.525, FIL = 0.39, X0 = -0.3, Z0 = -0.385;
const sitio = (i: number): [number, number] => [X0 + (i % 3) * COL, Z0 + Math.floor(i / 3) * FIL];
const PAPEL: V3 = [-0.99, Y + 0.019, -0.02], TAMPON: V3 = [1.18, Y, -0.36];

export interface MesaCebo {
  scene: THREE.Scene; sam: Figure; ruth: Figure; byte: ReturnType<typeof trio>["byte"];
  planos: Record<"todo" | "caras" | "mesa" | "papel", () => Shot>;
  /** Qué hay debajo de ese punto de la mesa: una carpeta, el gato (8) o nada. */
  que(p: THREE.Vector3): number | null;
  /** La carpeta bajo la mano. */
  foco: number | null;
  /** El sello: dónde lo lleva la mano, o null si descansa en el tampón. */
  mano: THREE.Vector3 | null;
  selladas: Set<number>;
  /** Baja el sello sobre una carpeta; `toca` suena en el momento del golpe. */
  sella(i: number, toca: () => void): Promise<void>;
  /** Centro de un hueco, a la altura del tablero. */
  centro(i: number): THREE.Vector3;
  /** Lo que Ruth va apuntando a lápiz rojo debajo del listado, letra a letra. */
  apunta(texto: string): void;
  update(dt: number, t: number): void; dispose(): void;
}

export function mesaCebo(act: number, env: THREE.Texture | null): MesaCebo {
  const scene = new THREE.Scene(), tt = taller(), { k, dyn, mat, mug } = tt; scene.environment = env; scene.environmentIntensity = 0.22; scene.background = new THREE.Color("#0a0d12");
  const luces = trasera(tt, act);
  // ---------------------------------------------------------------- mesa
  k.add(rbox(3.1, 0.06, 1.42, 0.022), mat.madera, "#8a5632", { p: [0, Y - 0.03, 0] }); k.add(rbox(3.0, 0.16, 0.05, 0.012), mat.madera, "#6b4226", { p: [0, Y - 0.13, 0.64] });
  for (const x of [-1.42, 1.42]) for (const z of [-0.6, 0.6]) k.add(rcyl(0.035, 0.05, Y - 0.06, 0.01, 16), mat.madera, "#5f381f", { p: [x, 0, z] });
  k.add(rbox(9, 0.06, 5, 0.01), mat.mate, "#3b3f45", { p: [0, -0.03, 0.4] });
  // carpeta de escritorio verde con cantoneras de cuero
  k.add(rbox(1.78, 0.012, 1.26, 0.005), mat.mate, "#2f5a45", { p: [0.225, Y + 0.006, 0.0] }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(plate([[0, 0], [-sx * 0.15, 0], [0, sz * 0.15]], 0.006, 0.002), mat.pintura, "#6b2f1f", { p: [0.225 + sx * 0.892, Y + 0.012, sz * 0.632], r: [-Math.PI / 2, 0, 0] });
  const echado = (tex: THREE.Texture, w: number, d: number, p: V3, ry = 0, o: THREE.MeshStandardMaterialParameters = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, ...o })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(...p); m.receiveShadow = true; return m; };

  // ---------------------------------------------------------------- el listado de anoche
  let lapiz = ""; const LW = 1110, LH = 1660, hoja = T.canvasTex(LW, LH, () => {});
  const pintaHoja = (c: T.Ctx) => {
    c.fillStyle = "#f4ecd6"; c.fillRect(0, 0, LW, LH); for (let i = 0; i < 12; i += 2) { c.fillStyle = "#d5e6cd"; c.fillRect(74, 214 + i * 112, LW - 148, 112); }
    c.fillStyle = "#1a1310"; for (let y = 40; y < LH; y += 78) for (const x of [34, LW - 34]) { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); } c.strokeStyle = "rgba(90,80,60,.35)"; c.lineWidth = 2; c.setLineDash([8, 8]); for (const x of [68, LW - 68]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, LH); c.stroke(); } c.setLineDash([]);
    c.textBaseline = "middle"; c.fillStyle = "#211d2b"; c.textAlign = "left"; c.font = `800 78px ${T.SERIF}`; c.fillText("quasar, anoche", 100, 112); c.font = `600 66px ${T.MONO}`;
    ANOCHE.forEach(([n, m], i) => { const y = 272 + i * 112; c.textAlign = "left"; c.fillText(n, 100, y); c.textAlign = "right"; c.fillText(`${m} min`, LW - 100, y); });
    if (!lapiz) return; c.textAlign = "left"; c.fillStyle = "#c22c1f"; c.font = `italic 800 84px ${T.SERIF}`; lapiz.split("\n").forEach((l, i) => c.fillText(l, 108, 1122 + i * 128));
  };
  T.redraw(hoja, pintaHoja); const listado = echado(hoja, 0.68, 1.017, PAPEL, 0.022); dyn.add(listado); k.add(rbox(0.68, 0.0175, 1.017, 0.002), mat.mate, "#e8dec4", { p: [PAPEL[0], Y + 0.009, PAPEL[2]], r: [0, 0.022, 0] });

  // ---------------------------------------------------------------- carpetas
  const sello = T.canvasTex(660, 190, (c) => {
    c.strokeStyle = c.fillStyle = "#b8231a"; c.lineWidth = 13; c.strokeRect(14, 14, 632, 162); c.lineWidth = 4; c.strokeRect(32, 32, 596, 126); c.font = `900 104px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SECRETO", 330, 101, 560);
    c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 520; i++) { c.globalAlpha = 0.25 + Math.random() * 0.6; c.beginPath(); c.arc(Math.random() * 660, Math.random() * 190, 0.8 + Math.random() * 3.4, 0, 7); c.fill(); }
  });
  const carpetas = CARPETAS.map((f, i) => {
    const g = new THREE.Group(), kk = new Kit(), ry = [0.03, -0.035, 0.02, -0.025, 0.045, -0.02, 0.028, -0.03][i], [x, z] = sitio(i);
    // tapa de atrás con pestaña, hojas que asoman y tapa de delante
    const a = W / 2, b = D / 2, t = -a + 0.03 + (i % 3) * 0.12; kk.add(plate([[-a, -b], [a, -b], [a, b], [t + 0.15, b], [t + 0.135, b + 0.03], [t + 0.015, b + 0.03], [t, b], [-a, b]], 0.005, 0.002), mat.mate, f.color, { r: [-Math.PI / 2, 0, 0] });
    for (let n = 0; n < 3; n++) kk.add(rbox(W - 0.03, 0.003, D - 0.012, 0.001), mat.mate, n % 2 ? "#f3ead4" : "#fbf5e6", { p: [0.006 * n, 0.008 + n * 0.0034, 0.004 - n * 0.006], r: [0, 0.008 * (n - 1), 0] });
    kk.add(rbox(W, 0.005, D - 0.014, 0.002), mat.mate, f.color, { p: [0, 0.021, 0.007] });
    g.add(kk.build());
    const et = echado(T.canvasTex(840, 330, (c) => {
      c.fillStyle = "#fbf5e4"; c.fillRect(0, 0, 840, 330); c.fillStyle = "#a5271d"; c.fillRect(0, 0, 840, 14); c.fillRect(0, 316, 840, 14); c.fillStyle = "#1d1a26"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 84px ${T.MONO}`;
      const r: string[] = []; for (const p of f.titulo.split(" ")) { const u = r[r.length - 1]; if (u && `${u} ${p}`.length <= 16 && !u.endsWith(".")) r[r.length - 1] = `${u} ${p}`; else r.push(p); } r.forEach((l, n) => c.fillText(l, 420, 168 + (n - (r.length - 1) / 2) * 104, 800));
    }), 0.43, 0.169, [0, 0.0242, -0.062]); g.add(et);
    const marca = echado(sello, 0.3, 0.0864, [0.055, 0.0246, 0.096], 0.09, { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); marca.visible = false; g.add(marca);
    g.position.set(x, Y + 0.014, z); g.rotation.y = ry; scene.add(g); return { g, marca, x, z, ry, sube: 0, golpe: 0 };
  });

  // ---------------------------------------------------------------- lo que hay alrededor
  k.at({ p: TAMPON, r: [0, -0.12, 0] }, () => { k.add(rbox(0.27, 0.024, 0.17, 0.008), mat.metal, "#6b6f78", { p: [0, 0.012, 0] }); k.add(rbox(0.235, 0.012, 0.135, 0.005), mat.mate, "#8c1d17", { p: [0, 0.026, 0] }); k.add(rbox(0.27, 0.018, 0.17, 0.008), mat.metal, "#7a7f89", { p: [0, 0.07, -0.118], r: [1.25, 0, 0] }); });
  mug([1.215, Y, 0.06], "#2f4f76"); k.at({ p: [1.2, Y + 0.011, 0.38], r: [0, 1.15, 0] }, () => { k.add(rcyl(0.0105, 0.0105, 0.26, 0.002, 6), mat.pintura, "#c22c1f", { r: [0, 0, Math.PI / 2] }); k.add(rcyl(0.0105, 0.001, 0.035, 0.001, 6), mat.madera, "#e3c292", { p: [-0.26, 0, 0], r: [0, 0, Math.PI / 2] }); });
  // el sello: goma, taco y puño torneado
  const est = new THREE.Group(), ke = new Kit(); ke.add(rbox(0.3, 0.016, 0.088, 0.004), mat.mate, "#7d1f18", { p: [0, 0.008, 0] }); ke.add(rbox(0.316, 0.034, 0.104, 0.01), mat.madera, "#a46a3a", { p: [0, 0.033, 0] }); ke.add(turned([[0, 0], [0.034, 0], [0.03, 0.012], [0.016, 0.03], [0.015, 0.06], [0.026, 0.085], [0.034, 0.11], [0.032, 0.135], [0.02, 0.152], [0, 0.156]], 26), mat.madera, "#5b2f1a", { p: [0, 0.05, 0] }); ke.add(turned([[0.0355, 0], [0.037, 0.004], [0.0355, 0.012]], 26), mat.metal, "#a87a2c", { p: [0, 0.049, 0] });
  est.add(ke.build()); est.position.set(TAMPON[0], Y + 0.034, TAMPON[2]); scene.add(est);

  // ---------------------------------------------------------------- gente
  const { sam, ruth, byte } = trio();
  for (const [f, x, z, h] of [[sam, -0.42, -1.02, 0.1], [ruth, 0.42, -1.02, -0.1]] as [Figure, number, number, number][]) { f.position.set(x, f === ruth ? 0.075 : 0, z); f.heading = f.root.rotation.y = h; Object.assign(f, { gesture: "", mood: "normal", lookAt: null, speaking: false, walking: 0, sitting: false, typing: false, agarra: null }); scene.add(f.root); f.root.visible = true; }
  { const [x, z] = sitio(BYTE); byte.cat.scale.multiplyScalar(0.72); byte.put({ p: [x + 0.015, Y + 0.012, z + 0.0], ry: 0.35, pose: "enroscado" }); byte.sigue(null); scene.add(byte.cat); }

  // ---------------------------------------------------------------- luz
  const flexo = new THREE.SpotLight("#ffdcae", 7.6, 7, 0.6, 0.8, 1.1); flexo.position.set(-1.25, 3.1, 1.0); flexo.target.position.set(0.1, Y, -0.1); flexo.castShadow = true; flexo.shadow.mapSize.set(1536, 1536); flexo.shadow.bias = -0.0004; flexo.shadow.normalBias = 0.008; flexo.shadow.radius = 4; scene.add(flexo, flexo.target);
  const cara = new THREE.SpotLight("#ffcf9a", 4.4, 6, 0.5, 0.9, 1.1); cara.position.set(1.3, 2.0, 1.6); cara.target.position.set(0, 1.1, -1); scene.add(cara, cara.target); const borde = new THREE.DirectionalLight("#8fb0ff", 1.2); borde.position.set(1.6, 2.6, -2.2); scene.add(borde);
  scene.add(new THREE.HemisphereLight("#a9b8dc", "#4a3422", 0.5)); const fondo = new THREE.PointLight("#ffb870", 3.2, 4.2, 1.2); fondo.position.set(-0.4, 2.1, -1.3); scene.add(fondo);
  scene.add(k.build(), dyn);

  const lejos = () => Math.max(1, 1.74 / (innerWidth / innerHeight)), plano = (p: V3, m: V3, fov: number, ap: number, foco: V3 = m) => () => { const q = lejos(); return { pos: V(m[0] + (p[0] - m[0]) * q, m[1] + (p[1] - m[1]) * q, m[2] + (p[2] - m[2]) * q), look: V(...m), fov, focus: V(...foco), aperture: ap } as Shot; };
  let baja: { i: number; k: number; toco: boolean; toca(): void; ok(): void } | null = null; const P = new THREE.Vector3(), casa = new THREE.Vector3(TAMPON[0], Y + 0.034, TAMPON[2]), vel = new THREE.Vector3();
  const destino = (i: number) => { const c = carpetas[i]; return c.g.localToWorld(P.set(0.055, 0.025, 0.096)); };
  const M: MesaCebo = {
    scene, sam, ruth, byte, foco: null, mano: null, selladas: new Set(),
    planos: { mesa: plano([-0.05, Y + 2.68, 1.5], [-0.05, Y, 0.06], 28, 0.12), todo: plano([0.1, 1.72, 3.5], [0.0, 0.8, -0.35], 26.5, 0.35, [0, 0.9, -0.9]), caras: plano([0.12, 1.34, 1.75], [0.0, 1.08, -1.0], 27, 0.55, [0, 1.1, -0.95]), papel: plano([-0.8, Y + 1.72, 0.95], [-0.8, Y, 0.06], 28, 0.12) },
    centro: (i) => { const [x, z] = sitio(i); return V(x, Y + 0.03, z); },
    que(p) { for (let i = 0; i <= BYTE; i++) { const [x, z] = sitio(i); if (Math.abs(p.x - x) < W / 2 && Math.abs(p.z - z) < D / 2 + 0.01) return i; } return null; },
    sella: (i, toca) => new Promise((ok) => { baja = { i, k: 0, toco: false, toca, ok }; }),
    apunta(t) { if (t === lapiz) return; lapiz = t; T.redraw(hoja, pintaHoja); },
    update(dt, t) {
      carpetas.forEach((c, i) => { const on = M.foco === i && !M.selladas.has(i); c.sube += ((on ? 1 : 0) - c.sube) * Math.min(1, dt * 14); c.golpe = Math.max(0, c.golpe - dt * 5); c.g.position.y = Y + 0.014 + c.sube * 0.028 - c.golpe * 0.004; c.g.rotation.y = c.ry * (1 - c.sube) + Math.sin(c.golpe * 9) * c.golpe * 0.02; c.g.rotation.x = -c.sube * 0.035; });
      if (baja) { // arriba, golpe seco, un instante apretando y fuera
        const b = baja, d = destino(b.i).clone(); b.k += dt; const alto = b.k < 0.13 ? 0.17 * (b.k / 0.13) + 0.05 : b.k < 0.2 ? 0.22 * (1 - (b.k - 0.13) / 0.07) ** 2 : b.k < 0.31 ? 0 : 0.2 * Math.min(1, (b.k - 0.31) / 0.2);
        est.position.x += (d.x - est.position.x) * Math.min(1, dt * 26); est.position.z += (d.z - est.position.z) * Math.min(1, dt * 26); if (b.k > 0.13) { est.position.x = d.x; est.position.z = d.z; } est.position.y = d.y + alto; est.rotation.set(0, 0.09 * Math.min(1, b.k / 0.13), 0);
        if (b.k >= 0.2 && !b.toco) { b.toco = true; const c = carpetas[b.i]; c.marca.visible = true; c.marca.rotation.z = 0.09 + (b.i % 3) * 0.03 - 0.03; c.golpe = 1; M.selladas.add(b.i); b.toca(); } if (b.k >= 0.55) { baja = null; b.ok(); }
      } else { // sigue a la mano un poco por detrás, ladeado por lo rápido que va
        const q = M.mano ? P.set(M.mano.x + 0.17, Y + 0.13 + Math.sin(t * 1.7) * 0.004, M.mano.z + 0.15) : casa, v = vel.copy(est.position); est.position.lerp(q, 1 - Math.exp(-dt * (M.mano ? 15 : 6))); v.subVectors(est.position, v).divideScalar(Math.max(dt, 1e-3));
        const lx = THREE.MathUtils.clamp(-v.x * 0.11, -0.3, 0.3), lz = THREE.MathUtils.clamp(v.z * 0.11, -0.3, 0.3); est.rotation.z += (lx - est.rotation.z) * Math.min(1, dt * 12); est.rotation.x += (lz - est.rotation.x) * Math.min(1, dt * 12); est.rotation.y += ((M.mano ? -0.2 : -0.12) - est.rotation.y) * Math.min(1, dt * 8);
      }
      luces.forEach((m, i) => (m.visible = Math.sin(t * (1.3 + (i % 7) * 0.5) + i * 2.1) > -0.35)); sam.update(dt); ruth.update(dt); byte.update(dt, t);
    },
    dispose() {
      ruth.lookAt = sam.lookAt = null; byte.cat.scale.divideScalar(0.72); for (const o of [sam.root, ruth.root, byte.cat]) o.removeFromParent();
      scene.traverse((o) => { if ((o as THREE.Light).isLight) (o as THREE.Light).dispose(); const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture && v !== env) v.dispose(); x.dispose(); } });
    },
  };
  return M;
}
