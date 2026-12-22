// La mesa del Atlántico: continentes en capas de madera, mar de resina, centrales y la línea de teléfono.
import * as THREE from "three";
import { Kit, rbox, rcyl, rnd, tube, type V3 } from "../engine/build";
import { canvasTex, SERIF, wood } from "../engine/textures";
import { FINALES, HOLES, LAND, type LL } from "../game/finales";
import { ACTS } from "../../game/missions";
import type { P2 } from "../game/contracts";
import { at, noise, relief, type Layer } from "./relief";
import { station, type Kind, type Mats, type Station } from "./stations";

const BOX: [number, number, number, number] = [-7.45, -3.55, 7.45, 3.85];

const SPOTS: LL[] = [[-121, 41.8], [-107.5, 34.4], [-81, 39.6], [-38, 49], [10, 51.4]];

interface Look {
  /** Luz principal (la lámpara o la luna sobre la mesa) y la del este, que en Alemania ya amanece. */
  key: [string, number, V3]; east: [string, number]; hemi: [string, string, number]; env: number;
  sea: [string, string]; land: string[]; side: string; snow: number;
  weather: "" | "niebla" | "nieve" | "lluvia"; clouds: string; cloudN: number;
}
const LOOKS: Record<number, Look> = {
  1: { key: ["#9db8ff", 2.3, [-7, 12, 5]], east: ["#ff9a4a", 1.5], hemi: ["#5b78c0", "#3a2a22", 0.6], env: 0.2, sea: ["#0c2748", "#2b6a8c"], land: ["#c79d68", "#d9b27c", "#e6c794", "#f0dab2"], side: "#7d5230", snow: 0, weather: "", clouds: "#dfe6f5", cloudN: 4 },
  2: { key: ["#a5cfd0", 1.9, [-5, 12, 6]], east: ["#ffae6a", 1.1], hemi: ["#5f8f93", "#2c2a26", 0.75], env: 0.22, sea: ["#0d3338", "#3b7f7c"], land: ["#b58f5c", "#c9a56c", "#d8bb85", "#e8d3a6"], side: "#6d4a2c", snow: 0, weather: "niebla", clouds: "#c5d6d4", cloudN: 3 },
  3: { key: ["#b4c8ff", 2.5, [-6, 12, 5]], east: ["#ff8f5a", 1.4], hemi: ["#6c82c4", "#2e2a34", 0.7], env: 0.24, sea: ["#13244a", "#40669c"], land: ["#a98560", "#bd9a72", "#d0b38f", "#e8dccb"], side: "#5f4330", snow: 0.55, weather: "nieve", clouds: "#dbe3f2", cloudN: 4 },
  4: { key: ["#c3d2ee", 2.2, [-5, 12, 6]], east: ["#ff5a3c", 1.9], hemi: ["#7c8db4", "#332a2e", 0.75], env: 0.24, sea: ["#19283f", "#56708f"], land: ["#9c8468", "#b19a7e", "#cbb9a2", "#efe9e0"], side: "#554033", snow: 1, weather: "nieve", clouds: "#b9c2d2", cloudN: 5 },
  5: { key: ["#8fa6d8", 1.5, [-6, 12, 5]], east: ["#ffb45e", 3.0], hemi: ["#4d5f8c", "#33261e", 0.6], env: 0.2, sea: ["#0a1b30", "#2c5570"], land: ["#a07c50", "#b48f60", "#c7a677", "#dcc29a"], side: "#5a3d26", snow: 0.12, weather: "lluvia", clouds: "#59617a", cloudN: 7 },
  6: { key: ["#ffdcae", 2.7, [6, 11, 5]], east: ["#ffc27a", 2.6], hemi: ["#a8c0e6", "#5a3f2a", 0.75], env: 0.3, sea: ["#1c5478", "#5fb0b8"], land: ["#d2a86e", "#e0bb82", "#ecd09c", "#f7e6c0"], side: "#8a5a34", snow: 0, weather: "", clouds: "#ffeeda", cloudN: 6 },
};

export interface Node { label: string; log: string; kind: number; pos: THREE.Vector3; st: Station; tip: THREE.Vector3; inset: boolean; sat: boolean }
export interface Wire { curve: THREE.CatmullRomCurve3; set(p: number): void; color(c: string, k?: number): void }
export interface Table {
  scene: THREE.Scene; nodes: Node[]; wires: Wire[]; look: Look;
  /** Punto por donde va la llamada ahora mismo. */
  head: THREE.Vector3; headOn: boolean;
  /** Central iluminada por el foco. */
  spot(i: number, color?: string, power?: number): void;
  /** Tensión de 0 a 1: la mesa se oscurece y se enrojece. */
  tension: number;
  flash: number;
  police(): void;
  update(dt: number, t: number): void;
  dispose(): void;
}

const title = (s: string) => s === "???" ? "¿?" : s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());

export function buildTable(act: number, env: THREE.Texture | null): Table {
  const L = LOOKS[act], fin = FINALES[act], scene = new THREE.Scene(), winter = L.snow > 0.5;
  scene.background = new THREE.Color("#07060a"); scene.environment = env; scene.environmentIntensity = L.env;
  const woodTex = wood(), std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const mats: Mats = { pintura: std({ roughness: 0.5 }), mate: std({ roughness: 0.9 }), madera: std({ roughness: 0.55, map: woodTex, bumpMap: woodTex, bumpScale: 0.6 }), metal: std({ roughness: 0.32, metalness: 0.88 }) };
  const landMat = std({ roughness: 0.72, map: woodTex, bumpMap: woodTex, bumpScale: 0.5 });
  landMat.onBeforeCompile = (s) => { // nieve en harina sobre las láminas, más hacia el norte
    s.uniforms.sn = { value: L.snow };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec4 wq;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwq=vec4(position.x,normal.y,position.z,position.y);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 wq;uniform float sn;float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
{float n=nn(wq.xz*2.2)*.6+nn(wq.xz*7.)*.28+nn(wq.xz*31.)*.12;float a=smoothstep(.32,.62,sn*2.1-1.05-(wq.w>.325&&wq.z>1.5?-.6:wq.z)*.42*step(.01,sn)+(n-.5)*1.5);a=max(a,smoothstep(.0,.35,-2.35-wq.z+(n-.5)*.8));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.94,1.),a*mix(.25,.94,step(.6,wq.y)));}`);
  };
  const k = new Kit(), dyn = new THREE.Group(); scene.add(dyn);

  // ---------------------------------------------------------------- tierra
  const poly = (p: LL[][]) => p.map((q) => q.map(at));
  const layers: Layer[] = [
    { level: 0, y0: -0.05, y1: 0.09, top: L.land[0], side: L.side }, { level: 0.2, y0: 0.09, y1: 0.16, top: L.land[1], side: L.side },
    { level: 0.52, y0: 0.16, y1: 0.23, top: L.land[2], side: L.side }, { level: 0.95, y0: 0.23, y1: 0.31, top: L.land[3], side: L.side },
    { level: 1.35, y0: 0.31, y1: 0.41, top: L.land[3], side: L.side }, { level: 1.75, y0: 0.41, y1: 0.52, top: "#f6eedd", side: L.side },
  ];
  const ridge = (x: number, z: number, a: P2, b: P2, w: number, h: number) => { const ex = b[0] - a[0], ez = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez))), d = Math.hypot(x - a[0] - ex * q, z - a[1] - ez * q); return Math.max(0, 1 - d / w) * h * (0.55 + noise(x * 5, z * 5) * 0.9); };
  const land = relief({
    land: poly(LAND), holes: poly(HOLES), box: BOX, cell: 0.045, layers, rough: 0.16, mat: landMat, pads: SPOTS.filter((_, i) => i !== 3).map((q): [number, number, number, number] => { const [x, z] = at(q); return [x, z + 0.16, 0.66, 0.45]; }),
    extra: (x, z) => ridge(x, z, at([-123, 58]), at([-108, 34]), 0.55, 1.5) + ridge(x, z, at([-83, 35]), at([-72, 44]), 0.3, 0.5) + ridge(x, z, at([6, 45]), at([14, 47]), 0.28, 1.4) + ridge(x, z, at([-45, 80]), at([-42, 62]), 0.7, 0.9) + ridge(x, z, at([7, 60]), at([16, 68]), 0.3, 0.9),
  });
  dyn.add(land.mesh);

  // ---------------------------------------------------------------- mar
  const seaTex = canvasTex(2048, 1024, (c) => {
    const W = 512, H = 256, im = new ImageData(W, H), a = new THREE.Color(L.sea[0]), b = new THREE.Color(L.sea[1]), q = new THREE.Color();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = BOX[0] + ((i + 0.5) / W) * (BOX[2] - BOX[0]), z = BOX[1] + ((j + 0.5) / H) * (BOX[3] - BOX[1]), d = Math.max(0, -land.quick(x, z)), s = Math.floor(Math.max(0, 1 - d / 0.9) * 5) / 5;
      q.copy(a).lerp(b, s * s * 0.9 + noise(x * 1.5, z * 1.5) * 0.1).convertLinearToSRGB(); im.data.set([q.r * 255, q.g * 255, q.b * 255, 255], (j * W + i) * 4);
    }
    const t = document.createElement("canvas"); t.width = W; t.height = H; t.getContext("2d")!.putImageData(im, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(t, 0, 0, 2048, 1024);
    const px = (x: number, z: number): P2 => [((x - BOX[0]) / (BOX[2] - BOX[0])) * 2048, ((z - BOX[1]) / (BOX[3] - BOX[1])) * 1024];
    c.strokeStyle = "rgba(226,200,140,.3)"; c.lineWidth = 2;
    for (let lon = -130; lon <= 30; lon += 10) { const [x] = px(...at([lon, 0])); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1024); c.stroke(); }
    for (let lat = 20; lat <= 70; lat += 10) { const [, y] = px(...at([0, lat])); c.beginPath(); c.moveTo(0, y); c.lineTo(2048, y); c.stroke(); }
    c.save(); c.translate(...px(-0.55, 2.3)); c.fillStyle = c.strokeStyle = "rgba(233,204,140,.75)"; c.lineWidth = 3; for (const r of [96, 104]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); }
    for (let i = 0; i < 16; i++) { const l = i % 4 === 0 ? 130 : i % 2 === 0 ? 84 : 50; c.save(); c.rotate((i * Math.PI) / 8); c.beginPath(); c.moveTo(0, -l); c.lineTo(11, -14); c.lineTo(0, 0); c.fill(); c.globalAlpha = 0.55; c.beginPath(); c.moveTo(0, -l); c.lineTo(-11, -14); c.lineTo(0, 0); c.stroke(); c.restore(); } c.restore();
    c.font = `italic 500 50px ${SERIF}`; c.fillStyle = "rgba(233,204,140,.7)"; c.textAlign = "center"; c.save(); c.translate(...px(0.75, 0.62)); c.fillText("Atlántico Norte", 0, 0); c.restore();
  });
  const seaU = { t: { value: 0 }, k: { value: act === 5 ? 1.9 : 0.85 } };
  const seaMat = new THREE.MeshPhysicalMaterial({ map: seaTex, roughness: 0.24, clearcoat: 0.7, clearcoatRoughness: 0.16 });
  seaMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { ut: seaU.t, uk: seaU.k });
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 wp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 wp;uniform float ut,uk;").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      {vec2 q=wp.xz;q+=.22*vec2(sin(q.y*2.3+ut*.2),sin(q.x*1.9-ut*.17));vec2 w=vec2(cos(q.x*9.+q.y*4.+ut*.9)+.7*cos(q.x*17.-q.y*13.+ut*1.3)+.5*cos(q.x*31.+q.y*9.-ut*1.7),cos(q.y*11.-q.x*3.+ut*.8)+.7*cos(q.y*19.+q.x*15.-ut*1.1)+.5*cos(q.y*29.-q.x*12.+ut*1.6));float am=.035*uk*mix(1.,.3,smoothstep(6.,15.,length(cameraPosition-wp)))*(.35+.65*(.5+.5*sin(q.x*1.7+q.y*2.6+ut*.3)));normal=normalize(normal+(viewMatrix*vec4(w.x*am,0.,w.y*am,0.)).xyz);}`)
      .replace("#include <clearcoat_normal_fragment_maps>", "#include <clearcoat_normal_fragment_maps>\n#ifdef USE_CLEARCOAT\nclearcoatNormal=normal;\n#endif");
  };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(BOX[2] - BOX[0], BOX[3] - BOX[1]), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, (BOX[1] + BOX[3]) / 2); sea.receiveShadow = true; dyn.add(sea);

  // ---------------------------------------------------------------- mesa
  const zc = (BOX[1] + BOX[3]) / 2, W2 = 7.45, D2 = 3.7;
  k.add(rbox(16.6, 0.4, 9.1, 0.08, 3), mats.madera, "#4b2c1a", { p: [0, -0.42, zc] });
  for (const s of [-1, 1]) { k.add(rbox(16.6, 0.36, 0.72, 0.06, 3), mats.madera, "#7a4a2c", { p: [0, -0.06, zc + s * (D2 + 0.4)] }); k.add(rbox(0.72, 0.36, 7.5, 0.06, 3), mats.madera, "#7a4a2c", { p: [s * (W2 + 0.42), -0.06, zc] }); k.add(rbox(15.1, 0.03, 0.03, 0.01), mats.metal, "#c79a45", { p: [0, 0.115, zc + s * (D2 + 0.06)] }); k.add(rbox(0.03, 0.03, 7.4, 0.01), mats.metal, "#c79a45", { p: [s * (W2 + 0.06), 0.115, zc] }); for (const z of [-1, 1]) { k.add(rbox(0.8, 0.02, 0.76, 0.02), mats.metal, "#c79a45", { p: [s * (W2 + 0.44), 0.125, zc + z * (D2 + 0.42)] }); k.add(rcyl(0.05, 0.03, 0.03), mats.metal, "#e8c57a", { p: [s * (W2 + 0.44), 0.13, zc + z * (D2 + 0.42)] }); } }
  k.add(rbox(3.7, 0.02, 0.44, 0.02), mats.metal, "#d2a64e", { p: [-4.6, 0.125, zc + D2 + 0.42] });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 0.38), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, map: canvasTex(1024, 112, (c) => { c.clearRect(0, 0, 1024, 112); c.fillStyle = "#2f1d0a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600 62px ${SERIF}`; c.fillText(ACTS[act - 1].date, 512, 60); }) })); plaque.rotation.x = -Math.PI / 2; plaque.position.set(-4.6, 0.138, zc + D2 + 0.42); dyn.add(plaque);
  // compás de puntas, regla y lápiz sobre el marco
  k.at({ p: [-1.3, 0.14, zc + D2 + 0.42], r: [0, 0.1, 0] }, () => { for (const s of [-1, 1]) k.add(tube([[0, 0.02, 0], [0.7, 0.015, s * 0.13]], 0.016, 4, 7), mats.metal, "#c79a45"); k.add(rcyl(0.05, 0.05, 0.04), mats.metal, "#e8c57a", { p: [0, 0, 0] }); });
  k.add(rbox(1.9, 0.02, 0.17, 0.006), mats.madera, "#d9b27c", { p: [1.4, 0.135, zc + D2 + 0.45], r: [0, -0.04, 0] }); k.add(rcyl(0.025, 0.025, 0.8, 0.005, 7), mats.pintura, "#b5332c", { p: [3.0, 0.15, zc + D2 + 0.34], r: [0, 0.3, Math.PI / 2] });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 48), new THREE.MeshBasicMaterial({ map: canvasTex(1024, 1024, (c) => { const g = c.createRadialGradient(512, 512, 60, 512, 512, 330); g.addColorStop(0, "#2a1a17"); g.addColorStop(0.45, "#17101a"); g.addColorStop(1, "#07060a"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); }) })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.66; dyn.add(floor);

  // ---------------------------------------------------------------- lupa de Alemania: la misma madera, más grande
  const PX = 3.05, PZ = 1.62, PS = 0.0315, PY = 0.42, ins = (x: number, y: number): P2 => [PX + x * PS, PZ + y * PS];
  if (fin.inset) {
    k.add(rbox(4.2, 0.36, 2.55, 0.05, 3), mats.madera, "#5d3821", { p: [PX + 1.88, 0.16, PZ + 1.12] }); k.add(rbox(4.0, 0.03, 2.35, 0.02), mats.mate, "#24344d", { p: [PX + 1.88, 0.335, PZ + 1.12] });
    for (const s of [-1, 1]) { k.add(rbox(4.24, 0.07, 0.05, 0.015), mats.metal, "#c79a45", { p: [PX + 1.88, 0.35, PZ + 1.12 + s * 1.25] }); k.add(rbox(0.05, 0.07, 2.5, 0.015), mats.metal, "#c79a45", { p: [PX + 1.88 + s * 2.08, 0.35, PZ + 1.12] }); }
    const west: P2[] = [[18, 12], [44, 8], [62, 14], [84, 20], [90, 30], [88, 52], [70, 62], [44, 60], [24, 48], [14, 30]], east: P2[] = [[88, 14], [116, 10], [121, 30], [118, 54], [97, 58], [92, 40]];
    const sub = (p: P2[], c: string[], side: string) => relief({ land: [p.map(([x, y]) => ins(x, y))], box: [PX - 0.1, PZ - 0.1, PX + 3.86, PZ + 2.34], cell: 0.03, rough: 0.12, mat: landMat, layers: [{ level: 0, y0: 0.34, y1: PY - 0.03, top: c[0], side }, { level: 0.13, y0: PY - 0.03, y1: PY, top: c[1], side }] }).mesh;
    dyn.add(sub(west, [L.land[1], L.land[2]], L.side), sub(east, ["#8f4a3a", "#a35a46"], "#4d2219"));
  }

  // ---------------------------------------------------------------- centrales
  const nodes: Node[] = [], place = (label: string, log: string, kind: number, x: number, y: number, z: number, st: Station, inset = false, sat = false) => {
    st.root.position.set(x, y, z); scene.add(st.root); st.root.updateMatrixWorld(true); st.root.traverse((o) => { o.castShadow = true; o.receiveShadow = true; }); st.set("apagada");
    nodes.push({ label: title(label), log, kind, st, pos: V(x, y, z), tip: st.tip.clone().add(V(x, y, z)), inset, sat });
    if (label !== "SATÉLITE") { // banderín con el nombre
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.125), new THREE.MeshStandardMaterial({ roughness: 0.8, side: THREE.DoubleSide, map: canvasTex(620, 125, (c) => { c.fillStyle = "#f7eeda"; c.fillRect(0, 0, 620, 125); c.strokeStyle = "#a8322a"; c.lineWidth = 7; c.strokeRect(9, 9, 602, 107); c.fillStyle = "#2b2230"; c.textAlign = "center"; c.textBaseline = "middle"; const t = title(label); c.font = `800 ${t.length > 13 ? 56 : 66}px ${SERIF}`; c.fillText(t, 310, 66); }) }));
      f.position.set(x - 0.02, y + 0.1, z + 0.47); f.rotation.x = -0.3; f.castShadow = true; dyn.add(f); for (const s of [-1, 1]) k.add(rcyl(0.007, 0.007, 0.1, 0.002, 7), mats.metal, "#c79a45", { p: [x - 0.02 + s * 0.24, y, z + 0.46] });
    }
  };
  const o = { door: act === 6, snow: winter || act === 3 ? 1 : 0 };
  const kinds: Kind[] = ["laboratorio", "central", "costa", "satelite", "alemania"];
  fin.hops.forEach((h, i) => { const [x, z] = at(SPOTS[i]), sat = i === 3; place(h.label, h.log, h.kind, x, sat ? 1.75 : Math.max(0.09, land.ground(x, z)) + 0.03, z, station(h.label === "???" ? "bloque" : kinds[i], mats, { ...o, dark: h.label === "???", snow: sat ? 0 : o.snow }), false, sat); });
  for (const n of fin.inset?.nodes ?? []) { const [x, z] = ins(n.x, n.y); const kd: Kind = n.label === "BREMEN" ? "bremen" : n.label.startsWith("BERL") ? "berlin" : "bloque"; place(n.label, n.log, n.kind, x, PY + 0.03, z, station(kd, mats, { ...o, dark: n.label === "???" }), true); }

  // bosques diminutos sobre las láminas y barcos en el agua
  const free = (x: number, z: number) => nodes.every((n) => n.sat || n.inset || Math.hypot(n.pos.x - x, n.pos.z + 0.25 - z) > 0.78) && !(fin.inset && x > PX - 0.35 && z > PZ - 0.35);
  for (let i = 0, n = 0; i < 2600 && n < 230; i++) {
    const x = rnd(BOX[0] + 0.2, BOX[2] - 0.2), z = rnd(-2.6, 3.4), f = land.quick(x, z); if (f < 0.07 || f > 0.9 || noise(x * 2.6 + 3, z * 2.6) < 0.56 || !free(x, z)) continue;
    n++; const y = land.ground(x, z), h = rnd(0.07, 0.13), c = winter ? ["#7c9a8a", "#b9cbc4", "#e6eeee"][n % 3] : ["#3f6b45", "#56804f", "#7a9456"][n % 3];
    k.add(new THREE.ConeGeometry(h * 0.34, h, 7), mats.mate, c, { p: [x, y + h * 0.58, z], r: [0, rnd(0, 3), rnd(-0.05, 0.05)] });
  }
  const ships: THREE.Group[] = [];
  for (const [x, z, a] of [[0.9, 1.35, 0.25], [2.1, -0.75, 2.9], [-0.2, -0.35, -0.3]] as V3[]) {
    const q = new Kit(), g = new THREE.Group(), glow = std({ color: "#201408", emissive: "#ffc271", emissiveIntensity: act === 6 ? 0.4 : 2.6 });
    q.add(rbox(0.26, 0.05, 0.07, 0.02), mats.pintura, "#8c2f24", { p: [0, 0.02, 0] }); q.add(rbox(0.27, 0.016, 0.074, 0.008), mats.pintura, "#efe6d2", { p: [0, 0.047, 0] }); q.add(rbox(0.07, 0.05, 0.05, 0.008), mats.pintura, "#efe6d2", { p: [-0.07, 0.075, 0] }); q.add(rcyl(0.012, 0.012, 0.045), mats.mate, "#1c2330", { p: [-0.08, 0.1, 0] }); q.add(rbox(0.05, 0.012, 0.052, 0.003, 1), glow, "#ffffff", { p: [-0.06, 0.083, 0] });
    for (let i = 0; i < 3; i++) q.add(rbox(0.036, 0.026, 0.05, 0.004), mats.mate, ["#c79a45", "#3f5a6b", "#a24a32"][i], { p: [0.0 + i * 0.042, 0.065, 0] });
    g.add(q.build()); g.position.set(x, 0, z); g.rotation.y = a; g.userData = { x, z, a }; scene.add(g); ships.push(g);
  }

  // brazo de latón que sostiene el satélite
  const sat = nodes[3].pos;
  k.add(rcyl(0.16, 0.12, 0.08), mats.metal, "#c79a45", { p: [sat.x + 1.5, 0.1, BOX[1] - 0.4] }); k.add(tube([[sat.x + 1.5, 0.12, BOX[1] - 0.4], [sat.x + 1.5, 2.2, BOX[1] - 0.4], [sat.x + 1.2, 3.35, BOX[1] + 0.4], [sat.x + 0.4, 3.7, sat.z - 1], [sat.x, 3.62, sat.z]], 0.034, 50, 10), mats.metal, "#c79a45");
  k.add(new THREE.SphereGeometry(0.055, 16, 12), mats.metal, "#e8c57a", { p: [sat.x, 3.6, sat.z] }); const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 1.7, 5), new THREE.MeshBasicMaterial({ color: "#b9ab8c" })); thread.position.set(sat.x, 2.76, sat.z); dyn.add(thread);

  // ---------------------------------------------------------------- la línea
  const wires: Wire[] = [], wireMats: THREE.ShaderMaterial[] = [];
  const post = (x: number, z: number, base: number) => { k.add(rcyl(0.011, 0.008, 0.3, 0.002, 8), mats.madera, "#5a3a22", { p: [x, base, z] }); k.add(rbox(0.012, 0.012, 0.1, 0.003, 1), mats.madera, "#5a3a22", { p: [x, base + 0.265, z] }); k.add(rcyl(0.009, 0.007, 0.02, 0.002, 8), mats.pintura, "#d6e0da", { p: [x, base + 0.295, z] }); return base + 0.315; };
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1], b = nodes[i], air = a.sat || b.sat, pts: THREE.Vector3[] = [a.tip.clone()];
    if (air) for (const q of [0.33, 0.66]) { const p = a.tip.clone().lerp(b.tip, q); p.y += 0.18; pts.push(p); }
    else {
      const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z), n = Math.max(1, Math.round(d / 0.55) - 1), P: THREE.Vector3[] = [];
      for (let j = 1; j <= n; j++) { const q = 0.5 + ((j - (n + 1) / 2) / (n + 1)) * (d > 1.2 ? 1 - 0.55 / d : 0.4), x = a.pos.x + (b.pos.x - a.pos.x) * q, z = a.pos.z + (b.pos.z - a.pos.z) * q - (d > 2 ? Math.sin(q * 3.14) * 0.3 : 0); const onPlate = !!fin.inset && x > PX - 0.2 && z > PZ - 0.1; P.push(V(x, post(x, z, onPlate ? 0.35 : land.ground(x, z)), z)); }
      let prev = a.tip; for (const p of [...P, b.tip]) { const m = prev.clone().lerp(p, 0.5); m.y = Math.min(prev.y, p.y) + Math.abs(prev.y - p.y) * 0.3 - 0.035; pts.push(m, p.clone()); prev = p; }
    }
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal"), len = curve.getLength();
    const m = new THREE.ShaderMaterial({
      uniforms: { p: { value: 0 }, t: { value: 0 }, len: { value: len }, col: { value: new THREE.Color("#ffb347") }, k: { value: 1 }, air: { value: air ? 1 : 0 } },
      vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "varying vec2 u;uniform float p,t,len,k,air;uniform vec3 col;void main(){if(u.x>p)discard;float s=u.x*len;if(air>.5&&fract(s*7.-t*2.5)>.6)discard;float a=pow(fract(s*.8-t*1.6),10.);float h=p<1.?smoothstep(.1,0.,(p-u.x)*len):0.;gl_FragColor=vec4(col*k*(1.45+a*2.6+h*4.5),1.);}",
    });
    const g = new THREE.TubeGeometry(curve, Math.max(40, Math.round(len * 26)), air ? 0.011 : 0.0125, 7), w = new THREE.Mesh(g, m); w.frustumCulled = false; dyn.add(w); wireMats.push(m);
    wires.push({ curve, set: (p) => (m.uniforms.p.value = p), color: (c, kk = 1) => { m.uniforms.col.value.set(c); m.uniforms.k.value = kk; } });
  }

  // ---------------------------------------------------------------- nubes de algodón, niebla, lluvia y nieve
  const cotton = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), clouds: THREE.Group[] = [];
  const cloudAt: V3[] = [[-2.3, 2.1, -1.9], [2.4, 2.25, 0.9], [-6.2, 2.0, 0.1], [4.6, 2.2, -2.3], [-1.6, 1.9, 1.9], [6.7, 2.0, 0.4], [-4.2, 2.35, -2.6]];
  for (let i = 0; i < L.cloudN; i++) {
    const q = new Kit(), g = new THREE.Group(), s = rnd(0.75, 1.1);
    for (let j = 0; j < 11; j++) { const a = (j / 10 - 0.5) * 2, r = (0.13 + rnd(0, 0.09)) * (1.15 - Math.abs(a) * 0.6); q.add(new THREE.IcosahedronGeometry(r, 3), cotton, L.clouds, { p: [a * 0.48, rnd(-0.02, 0.09), rnd(-0.13, 0.13)], s: [1, 0.8, 1] }); }
    g.add(q.build()); g.scale.setScalar(s); g.position.set(...cloudAt[i]); g.userData.x = cloudAt[i][0]; const h = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 6, 4), new THREE.MeshBasicMaterial({ color: "#6d6658" })); h.position.y = 3.1; g.add(h); scene.add(g); clouds.push(g);
  }
  const fogU = { t: { value: 0 } };
  if (L.weather === "niebla") for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14.9, 7.4), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: fogU.t, s: { value: i * 7.3 } }, vertexShader: "varying vec2 u;varying float dd;void main(){u=uv;vec4 v=modelViewMatrix*vec4(position,1.);dd=-v.z;gl_Position=projectionMatrix*v;}",
      fragmentShader: "varying vec2 u;varying float dd;uniform float t,s;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 p=u*vec2(7.,3.5)+vec2(t*.09+s,s);float a=n(p)*.55+n(p*2.2+t*.05)*.3+n(p*4.5)*.15;vec2 e=smoothstep(0.,.12,u)*smoothstep(1.,.88,u);gl_FragColor=vec4(.62,.78,.77,smoothstep(.45,.8,a)*mix(.07,.32,smoothstep(3.5,11.,dd))*e.x*e.y);}" })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.3 + i * 0.13, zc); m.renderOrder = 3 + i; dyn.add(m);
  }
  const fallU = { t: { value: 0 }, px: { value: Math.min(devicePixelRatio, 2) } };
  if (L.weather === "nieve") {
    const N = act === 4 ? 1500 : 800, p = new Float32Array(N * 3), s = new Float32Array(N); for (let i = 0; i < N; i++) { p.set([rnd(-7.4, 7.4), 0, rnd(-3.5, 3.8)], i * 3); s[i] = rnd(0, 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: fallU, vertexShader: "attribute float s;uniform float t,px;void main(){float f=fract(s*7.1+t*(.055+s*.03));vec3 p=position;p.y=3.4*(1.-f)+.1;p.x+=sin(t*.6+s*40.)*.18;p.z+=cos(t*.5+s*30.)*.14;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*clamp((17.+s*10.)/-v.z,1.2,9.);gl_Position=projectionMatrix*v;}", fragmentShader: "void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.95,.97,1.),smoothstep(.5,.2,d)*.85);}" })); m.frustumCulled = false; dyn.add(m);
  }
  if (L.weather === "lluvia") {
    const N = 1100, p = new Float32Array(N * 6), s = new Float32Array(N * 2), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const x = rnd(-7.4, 4.2), z = rnd(-3.5, 3.8), q = rnd(0, 1); p.set([x, 0, z, x, 0, z], i * 6); s.set([q, q], i * 2); e.set([0, 1], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 1)); g.setAttribute("e", new THREE.BufferAttribute(e, 1));
    const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: fallU.t }, vertexShader: "attribute float s,e;uniform float t;varying float a;void main(){float f=fract(s*7.3+t*(.9+s*.3));vec3 p=position;p.y=max(.06,2.*(1.-f)+e*.16);p.x+=f*.12;a=smoothstep(0.,.2,f)*(.3+.7*e);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}", fragmentShader: "varying float a;void main(){gl_FragColor=vec4(.7,.82,1.,a*.33);}" })); m.frustumCulled = false; dyn.add(m);
  }

  // ---------------------------------------------------------------- policía (acto 5, redada)
  const cars: THREE.Group[] = [], sirens: THREE.MeshStandardMaterial[] = [];
  if (act === 5) for (let i = 0; i < 2; i++) {
    const q = new Kit(), g = new THREE.Group(), blue = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: "#2a62ff", emissiveIntensity: 0, color: "#10204a" }); sirens.push(blue);
    q.add(rbox(0.2, 0.05, 0.09, 0.016), mats.pintura, "#2f6b45", { p: [0, 0.045, 0] }); q.add(rbox(0.205, 0.022, 0.092, 0.008), mats.pintura, "#f1ebdd", { p: [0, 0.05, 0] }); q.add(rbox(0.11, 0.045, 0.08, 0.016), mats.pintura, "#f1ebdd", { p: [-0.01, 0.085, 0] }); q.add(rcyl(0.014, 0.012, 0.022), blue, "#ffffff", { p: [-0.01, 0.105, 0] });
    for (const x of [-1, 1]) for (const z of [-1, 1]) q.add(rcyl(0.021, 0.021, 0.018, 0.004, 14), mats.mate, "#15151a", { p: [x * 0.06, 0.022, z * 0.045 - 0.009], r: [Math.PI / 2, 0, 0] });
    g.add(q.build()); g.visible = false; scene.add(g); cars.push(g);
  }
  let raid = -1;

  scene.add(k.build());

  // ---------------------------------------------------------------- luces
  const hemi = new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]); scene.add(hemi);
  const key = new THREE.DirectionalLight(L.key[0], L.key[1]); key.position.set(...L.key[2]); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.02; key.shadow.bias = -0.0003; key.shadow.radius = 4; Object.assign(key.shadow.camera, { left: -9.5, right: 9.5, top: 7, bottom: -7, near: 2, far: 30 }); scene.add(key);
  const east = new THREE.SpotLight(L.east[0], L.east[1] * 90, 22, 0.55, 0.9, 1.6); east.position.set(12, 5.5, -2.5); east.target.position.set(4.5, 0, 0.6); scene.add(east, east.target);
  const foco = new THREE.SpotLight("#ffc98a", 0, 9, 0.24, 0.75, 1.5); foco.position.set(0, 4, 2); scene.add(foco, foco.target);
  const headL = new THREE.PointLight("#ffb347", 0, 2.4, 1.8); scene.add(headL);
  const red = new THREE.Color("#ff3a22"), keyC = new THREE.Color(L.key[0]);
  let fx = 0, fp = V(0, 0, 0), bolt = 3;

  const T: Table = {
    scene, nodes, wires, look: L, head: V(0, 0, 0), headOn: false, tension: 0, flash: 0,
    spot(i, c = "#ffc98a", power = 34) { const n = nodes[i]; if (!fx) fp.copy(n.pos); foco.userData.to = n.pos; foco.color.set(c); fx = power * (act === 6 ? 0.3 : L.snow > 0.9 ? (n.inset ? 0.22 : 0.4) : L.snow > 0.5 ? 0.6 : i === 2 ? 0.5 : 1); },
    police() { raid = 0; },
    update(dt, t) {
      seaU.t.value = fogU.t.value = fallU.t.value = t; for (const m of wireMats) m.uniforms.t.value = t;
      nodes.forEach((n) => n.st.update(dt, t));
      const s = nodes[3]; s.st.root.rotation.y = Math.sin(t * 0.35) * 0.16; s.st.root.position.y = s.pos.y + Math.sin(t * 0.8) * 0.02;
      ships.forEach((g, i) => { const u = g.userData, w = act === 5 ? 3 : 1, d = Math.sin(t * 0.05 + i * 2) * 0.35; g.position.set(u.x + Math.cos(u.a) * d, Math.sin(t * 1.3 + i) * 0.006 * w, u.z - Math.sin(u.a) * d); g.rotation.set(Math.sin(t * 1.1 + i) * 0.03 * w, u.a, Math.sin(t * 0.9 + i * 2) * 0.03 * w); });
      clouds.forEach((g, i) => { g.position.x = g.userData.x + Math.sin(t * 0.07 + i * 2) * 0.5; g.rotation.y = Math.sin(t * 0.1 + i) * 0.15; });
      if (foco.userData.to) fp.lerp(foco.userData.to, 1 - Math.exp(-dt * 4)); foco.position.set(fp.x - 0.9, fp.y + 3.1, fp.z + 1.9); foco.target.position.copy(fp); foco.intensity += (fx * (1 - T.tension * 0.35) - foco.intensity) * Math.min(1, dt * 5);
      headL.position.copy(T.head).add(HEAD); headL.intensity += ((T.headOn ? 1.5 : 0) - headL.intensity) * Math.min(1, dt * 8);
      if (act === 5) { bolt -= dt; if (bolt < 0) { bolt = rnd(3.5, 8); T.flash = Math.max(T.flash, 1); } }
      T.flash *= Math.exp(-dt * 6); const pulse = 0.5 + 0.5 * Math.sin(t * (3 + T.tension * 5));
      key.color.copy(keyC).lerp(red, T.tension * (0.3 + pulse * 0.25)); key.intensity = L.key[1] * (1 - T.tension * 0.45) + T.flash * 7; hemi.intensity = L.hemi[2] * (1 - T.tension * 0.4) + T.flash * 1.2;
      if (raid >= 0) { raid = Math.min(1, raid + dt * 0.75); const e = 1 - (1 - raid) ** 3, h = nodes[nodes.length - 1].pos; cars.forEach((g, i) => { g.visible = true; g.position.set(h.x + (i ? 1 : -1) * (1.3 - e * 0.76), h.y - 0.028, h.z + 0.34 + i * 0.08); g.rotation.y = i ? Math.PI - 0.15 : 0.15; sirens[i].emissiveIntensity = Math.sin(t * 13 + i * 3.1) > 0 ? 9 : 0.3; }); }
    },
    dispose() { scene.traverse((q) => { const m = q as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.CanvasTexture) v.dispose(); x.dispose(); } if (q instanceof THREE.DirectionalLight) q.shadow.dispose(); }); scene.clear(); },
  };
  return T;
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const HEAD = V(0, 0.22, 0.18);
