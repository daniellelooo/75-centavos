// El sótano de Berkeley como maqueta: dos paredes, el terreno cortado detrás, la peana y todo el atrezo.
import * as THREE from "three";
import { Kit, loft, plate, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Mark, Mission, Spot } from "../game/contracts";

export type Box2 = [x0: number, z0: number, x1: number, z1: number];

export const ROOM = { x0: -7, x1: 7, z0: -4.5, z1: 4.5, h: 3.6 };
export const SCREEN = { x: -3.05, y: 1.135, z: -2.878, w: 0.6, h: 0.444 };

export function buildWorld(scene: THREE.Scene, act = 1) {
  const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const woodTex = T.wood(), plasterTex = T.plaster();
  const mat = {
    pintura: M({ roughness: 0.55 }),
    mate: M({ roughness: 0.92 }),
    madera: M({ roughness: 0.6, map: woodTex, bumpMap: woodTex, bumpScale: 0.6 }),
    metal: M({ roughness: 0.34, metalness: 0.85 }),
    plastico: M({ roughness: 0.42 }),
    yeso: M({ roughness: 0.95, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.8 }),
    loza: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, clearcoat: 1 }),
  };
  const k = new Kit(), dyn = new THREE.Group();
  const spots: Spot[] = [], solid: Box2[] = [];
  const block = (x: number, z: number, w: number, d: number) => solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  const image = (tex: THREE.Texture, w: number, h: number, p: V3, r: V3 = [0, 0, 0], o: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, ...o }));
    m.position.set(...p); m.rotation.set(...r); m.receiveShadow = true; dyn.add(m); return m;
  };

  // ================================================================ peana y terreno
  k.add(rbox(18.2, 0.5, 14.4, 0.09, 4), mat.madera, "#5a3420", { p: [-1.1, -0.78, -1.6] });
  k.add(rbox(17.8, 0.1, 14, 0.04, 3), mat.madera, "#7a4a2c", { p: [-1.1, -0.5, -1.6] });
  k.add(rbox(3.5, 0.34, 0.03, 0.02), mat.metal, "#c79a45", { p: [4.4, -0.76, 5.61] });
  for (const s of [-1, 1]) k.add(turned([[0, 0], [0.028, 0], [0.02, 0.014], [0, 0.018]], 14), mat.metal, "#e8c57a", { p: [4.4 + s * 1.66, -0.76, 5.625], r: [Math.PI / 2, 0, 0] });
  image(T.canvasTex(1024, 96, (c) => {
    c.clearRect(0, 0, 1024, 96); c.fillStyle = "#2f1d0a"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `600 50px ${T.SERIF}`; c.fillText("Berkeley, agosto de 1986", 512, 50);
  }), 3.1, 0.29, [4.4, -0.76, 5.632], [0, 0, 0], { transparent: true, roughness: 0.4 });
  const table = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ map: T.canvasTex(1024, 1024, (c) => {
    const g = c.createRadialGradient(512, 512, 70, 512, 512, 330); g.addColorStop(0, "#2a1a17"); g.addColorStop(0.45, "#1c1218"); g.addColorStop(1, "#0b090f");
    c.fillStyle = g; c.fillRect(0, 0, 1024, 1024);
  }) }));
  table.rotation.x = -Math.PI / 2; table.position.set(-1, -1.03, -1.6); dyn.add(table);

  const strataTex = T.strata(); strataTex.wrapS = THREE.RepeatWrapping;
  const earth = new THREE.MeshStandardMaterial({ map: strataTex, bumpMap: strataTex, bumpScale: 4, roughness: 1 });
  const soil = (x0: number, x1: number, z0: number, z1: number) => {
    const g = new THREE.BoxGeometry(x1 - x0, 2.6, z1 - z0, 24, 6, 24);
    g.translate((x0 + x1) / 2, 0.85, (z0 + z1) / 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 6, (p.getY(i) + 0.45) / 2.6);
    const m = new THREE.Mesh(g, earth); m.castShadow = m.receiveShadow = true; dyn.add(m);
  };
  soil(-9.7, 7.35, -8.4, -4.85); soil(-9.7, -7.35, -4.85, 4.85);
  // hierba
  const blade = new THREE.ConeGeometry(0.016, 0.16, 4, 1); blade.translate(0, 0.07, 0);
  const NG = 15000, grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ roughness: 0.9 }), NG), mx = new THREE.Matrix4(), col = new THREE.Color();
  for (let i = 0; i < NG; i++) {
    const back = i < NG * 0.74;
    const x = back ? rnd(-9.68, 7.33) : rnd(-9.68, -7.37), z = back ? rnd(-8.38, -4.87) : rnd(-4.87, 4.83);
    const path = back && Math.abs(z + 7.1 + Math.sin(x * 0.4) * 0.12) < 0.42;
    mx.compose(new THREE.Vector3(x, path ? 1.9 : 2.14, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(-0.4, 0.4), rnd(0, 6), rnd(-0.4, 0.4))), new THREE.Vector3(1.1, rnd(0.6, 1.5), 1.1));
    grass.setMatrixAt(i, mx); grass.setColorAt(i, col.setHSL(rnd(0.21, 0.32), rnd(0.3, 0.5), rnd(0.14, 0.3)));
  }
  grass.receiveShadow = true; dyn.add(grass);
  k.add(new THREE.BoxGeometry(17, 0.02, 3.5), mat.mate, "#2c3b1e", { p: [-1.18, 2.15, -6.62] });
  k.add(new THREE.BoxGeometry(2.3, 0.02, 9.7), mat.mate, "#2c3b1e", { p: [-8.52, 2.15, 0] });
  for (let x = -9.3; x < 7; x += 0.72) k.add(rbox(rnd(0.6, 0.68), 0.06, rnd(0.7, 0.8), 0.02), mat.pintura, ["#5a6068", "#666c72", "#50565f"][(rnd() * 3) | 0], { p: [x, 2.17, -7.1 + Math.sin(x * 0.4) * 0.12], r: [0, rnd(-0.05, 0.05), 0] });
  // árbol y arbustos
  const leaves = (x: number, y: number, z: number, r: number, c: string) => {
    const g = new THREE.IcosahedronGeometry(r, 3), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.1 * Math.sin(v.x * 21 + x) * Math.sin(v.y * 23) * Math.cos(v.z * 19 + z)); p.setXYZ(i, v.x, v.y * 0.82, v.z); }
    g.computeVertexNormals(); k.add(g, mat.mate, c, { p: [x, y, z] });
  };
  k.add(tube([[-8.4, 2, -6.9], [-8.3, 3, -6.85], [-8.5, 4, -6.7], [-8.35, 4.9, -6.6]], 0.15, 20, 9), mat.madera, "#8d735a");
  k.add(tube([[-8.45, 3.6, -6.75], [-7.9, 4.2, -6.5], [-7.6, 4.7, -6.4]], 0.07, 12, 7), mat.madera, "#8d735a");
  for (const [x, y, z, r] of [[-8.4, 5.2, -6.6, 0.95], [-7.6, 4.95, -6.3, 0.72], [-9.1, 4.75, -6.5, 0.66], [-8.2, 4.6, -5.8, 0.6], [-8.3, 5.75, -6.9, 0.6]]) leaves(x, y, z, r, ["#3c5a35", "#466a3c", "#345032"][(rnd() * 3) | 0]);
  for (const [x, z, r] of [[-6.2, -5.7, 0.34], [-1.7, -5.6, 0.36], [-1.2, -5.8, 0.26], [5.4, -5.8, 0.4], [6.2, -5.7, 0.3], [-8.6, 2.3, 0.44], [-8.9, 3.1, 0.34]]) leaves(x, 2.3, z, r, "#3b5b36");
  // farola
  k.add(rcyl(0.13, 0.09, 0.25), mat.metal, "#28322f", { p: [1.35, 2.15, -6.35] });
  k.add(tube([[1.35, 2.3, -6.35], [1.35, 4.2, -6.35], [1.35, 4.75, -6.3], [1.2, 4.95, -6.1], [1.05, 4.93, -5.95]], 0.04, 30, 8), mat.metal, "#28322f");
  k.add(turned([[0.2, 0], [0.19, 0.05], [0.08, 0.15], [0.03, 0.2], [0, 0.2]]), mat.metal, "#28322f", { p: [1.03, 4.8, -5.93] });
  const glow = (color: string, i: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i) });
  const bulb = (r: number, p: V3, m: THREE.Material) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); b.position.set(...p); dyn.add(b); return b; };
  bulb(0.085, [1.03, 4.79, -5.93], glow("#cfe2ff", 7));
  const street = new THREE.PointLight("#b9d2ff", 14, 9, 1.8); street.position.set(1.03, 4.6, -5.9); scene.add(street);
  // valla
  for (let x = -9.4; x < 7.2; x += 0.42) k.add(plate([[-0.06, 0], [0.06, 0], [0.06, 0.62], [0, 0.7], [-0.06, 0.62]], 0.03, 0.006), mat.madera, "#a99e8c", { p: [x, 2.12, -8.22], r: [0, 0, rnd(-0.03, 0.03)] });
  for (const y of [2.32, 2.62]) k.add(rbox(16.8, 0.06, 0.03, 0.01), mat.madera, "#978b78", { p: [-1.2, y, -8.25] });

  // ================================================================ suelo y paredes
  k.add(new THREE.BoxGeometry(14.7, 0.44, 9.7), mat.yeso, "#8c867b", { p: [0, -0.23, -0.0] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14.02, 9.02), new THREE.MeshStandardMaterial({ map: T.lino(), roughness: 0.42, metalness: 0.02 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0.001; floor.receiveShadow = true; dyn.add(floor);
  const WIN: [number, number][] = [[-5.35, 1.7], [3.55, 1.7]];
  const wy0 = 2.28, wy1 = 3.2;
  const wall = new THREE.Shape([[-7.35, 0], [7.35, 0], [7.35, 3.6], [-7.35, 3.6]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const [x, w] of WIN) wall.holes.push(new THREE.Path([[x - w / 2, wy0], [x - w / 2, wy1], [x + w / 2, wy1], [x + w / 2, wy0]].map(([a, b]) => new THREE.Vector2(a, b))));
  const wg = new THREE.ExtrudeGeometry(wall, { depth: 0.35, bevelEnabled: false });
  const wuv = wg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < wuv.count; i++) wuv.setXY(i, wuv.getX(i) / 4, wuv.getY(i) / 4);
  k.add(wg, mat.yeso, "#7f9b85", { p: [0, 0, -4.85] });
  const lg = new THREE.BoxGeometry(0.35, 3.6, 9.35); const luv = lg.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < luv.count; i++) luv.setXY(i, luv.getX(i) * 2.4, luv.getY(i) * 0.9);
  k.add(lg, mat.yeso, "#7f9b85", { p: [-7.175, 1.8, 0.175] });
  // corte de obra: el remate de la pared deja ver el ladrillo
  k.add(new THREE.BoxGeometry(14.72, 0.05, 0.37), mat.yeso, "#cfc8b9", { p: [0, 3.62, -4.675] });
  k.add(new THREE.BoxGeometry(0.37, 0.05, 9.36), mat.yeso, "#cfc8b9", { p: [-7.175, 3.62, 0.18] });
  for (let y = 0; y < 22; y++) for (const u of [0, 1]) {
    const c = ["#8f4a35", "#a25a41", "#7e4030", "#96523c"][(rnd() * 4) | 0];
    k.add(rbox(0.165, 0.135, 0.05, 0.012), mat.mate, c, { p: [-7.26 + u * 0.175, 0.09 + y * 0.162, 4.86] });
    k.add(rbox(0.05, 0.135, 0.165, 0.012), mat.mate, c, { p: [7.36, 0.09 + y * 0.162, -4.76 + u * 0.175] });
  }
  // friso de madera, zócalo y moldura
  for (let x = -6.93; x < 7; x += 0.28) k.add(rbox(0.265, 1.1, 0.04, 0.014), mat.madera, ["#8a5a38", "#825334", "#91603d"][(rnd() * 3) | 0], { p: [x, 0.62, -4.48] });
  for (let z = -4.3; z < 4.5; z += 0.28) k.add(rbox(0.04, 1.1, 0.265, 0.014), mat.madera, ["#8a5a38", "#825334", "#91603d"][(rnd() * 3) | 0], { p: [-6.98, 0.62, z] });
  for (const [y, h, d, c] of [[1.2, 0.09, 0.12, "#6b4228"], [0.08, 0.16, 0.09, "#5d3821"]] as [number, number, number, string][]) {
    k.add(rbox(14, h, d, 0.02), mat.madera, c, { p: [0, y, -4.46] }); k.add(rbox(d, h, 9, 0.02), mat.madera, c, { p: [-6.96, y, 0] });
  }
  // ventanas altas de sótano
  const glass = new THREE.MeshPhysicalMaterial({ color: "#a9c4dd", transparent: true, opacity: 0.16, roughness: 0.08, depthWrite: false });
  const rainGlass = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 u;uniform float t;float h(float n){return fract(sin(n*91.7)*4731.3);}
      void main(){float a=0.;for(int i=0;i<3;i++){float k=26.+float(i)*17.;float c=floor(u.x*k);float s=h(c+float(i)*7.);float y=fract(u.y+t*(.12+s*.35)+s*9.);
      float x=abs(fract(u.x*k)-.5+sin(u.y*18.+s*30.)*.12);a+=smoothstep(.26,.0,x)*smoothstep(.62,1.,y)*step(.45,s);}
      gl_FragColor=vec4(vec3(.62,.78,1.)*1.1,a*.5);}`,
  });
  for (const [x, w] of WIN) {
    const cy = (wy0 + wy1) / 2, h = wy1 - wy0;
    for (const s of [-1, 1]) { k.add(rbox(0.07, h + 0.12, 0.14, 0.015), mat.madera, "#e9dfc8", { p: [x + (s * w) / 2, cy, -4.55] }); k.add(rbox(w + 0.12, 0.07, 0.14, 0.015), mat.madera, "#e9dfc8", { p: [x, cy + (s * h) / 2, -4.55] }); }
    k.add(rbox(0.045, h, 0.07, 0.01), mat.madera, "#e9dfc8", { p: [x, cy, -4.6] }); k.add(rbox(w, 0.04, 0.07, 0.01), mat.madera, "#e9dfc8", { p: [x, cy, -4.6] });
    k.add(rbox(w + 0.3, 0.06, 0.3, 0.02), mat.madera, "#e9dfc8", { p: [x, wy0 - 0.06, -4.42] });
    for (const m of [glass, rainGlass]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.position.set(x, cy, m === glass ? -4.62 : -4.61); dyn.add(g); }
  }
  // macetas en el alféizar
  k.add(rcyl(0.07, 0.09, 0.14), mat.pintura, "#b05f3c", { p: [-5.85, 2.25, -4.36] });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; k.add(tube([[-5.85, 2.38, -4.36], [-5.85 + Math.cos(a) * 0.08, 2.52, -4.36 + Math.sin(a) * 0.06], [-5.85 + Math.cos(a) * 0.18, 2.5 + (i % 3) * 0.05, -4.36 + Math.sin(a) * 0.12]], 0.014, 8, 5), mat.pintura, "#4e7a3f"); }
  // tuberías
  for (const [y, r, c] of [[3.42, 0.055, "#8a3b2c"], [3.28, 0.035, "#9a9384"]] as [number, number, string][]) {
    k.add(tube([[6.95, y, -4.32], [0, y, -4.32], [-6.6, y, -4.32], [-6.82, y, -4.1], [-6.82, y, 0], [-6.82, y, 4.4]], r, 90, 10), mat.pintura, c);
    for (const x of [-4.1, -1.9, 0.6, 2.2, 5.4]) k.add(rcyl(r + 0.016, r + 0.016, 0.07, 0.01), mat.metal, "#6f6a60", { p: [x, y, -4.32], r: [0, 0, Math.PI / 2] });
  }
  k.add(new THREE.TorusGeometry(0.1, 0.018, 8, 24), mat.pintura, "#c0392b", { p: [2.2, 3.42, -4.18] });

  // ================================================================ escritorio de Sam
  const desk = (w: number, top: string) => {
    k.add(rbox(w, 0.07, 1.02, 0.025, 3), mat.madera, top, { p: [0, 0.68, 0] });
    k.add(rbox(w - 0.1, 0.09, 0.9, 0.01), mat.madera, "#5d3a24", { p: [0, 0.6, 0] });
    for (const s of [-1, 1]) {
      if (s === 1) {
        k.add(rbox(0.52, 0.56, 0.88, 0.02), mat.pintura, "#6d7a70", { p: [w / 2 - 0.32, 0.32, 0] });
        for (let i = 0; i < 3; i++) { k.add(rbox(0.46, 0.155, 0.03, 0.012), mat.pintura, "#7d8b80", { p: [w / 2 - 0.32, 0.5 - i * 0.175, 0.445] }); k.add(rbox(0.15, 0.022, 0.03, 0.008), mat.metal, "#d5cfc0", { p: [w / 2 - 0.32, 0.51 - i * 0.175, 0.468] }); }
      } else for (const z of [-0.42, 0.42]) k.add(rcyl(0.022, 0.034, 0.65), mat.metal, "#8b867a", { p: [-w / 2 + 0.1, 0, z] });
    }
  };
  const terminal = (small = false) => {
    const c = "#d8ccb0", d = "#c2b596";
    k.add(rcyl(0.24, 0.17, 0.07), mat.plastico, d, { p: [0, 0, -0.08] });
    k.add(loft([{ y: -0.3, rx: 0.26, rz: 0.2, n: 7 }, { y: -0.28, rx: 0.3, rz: 0.23, n: 7 }, { y: 0, rx: 0.38, rz: 0.3, n: 9 }, { y: 0.05, rx: 0.385, rz: 0.305, n: 9 }], 14, 48), mat.plastico, d, { p: [0, 0.375, -0.08], r: [Math.PI / 2, 0, 0] });
    // marco: cuatro listones alrededor del cristal
    const W = 0.8, H = 0.63, sw = SCREEN.w + 0.02, sh = SCREEN.h + 0.02;
    for (const s of [-1, 1]) k.add(rbox(W, (H - sh) / 2 + 0.012, 0.1, 0.03, 4), mat.plastico, c, { p: [0, 0.385 + s * (H / 2 - (H - sh) / 4 + 0.006), 0.02] });
    k.add(rbox(W - 0.06, H - 0.06, 0.02, 0.005), mat.mate, "#0d0906", { p: [0, 0.385, -0.015] });
    for (const s of [-1, 1]) k.add(rbox((W - sw) / 2 + 0.004, H, 0.1, 0.03, 4), mat.plastico, c, { p: [s * (W / 2 - (W - sw) / 4), 0.385, 0.02] });
    k.add(rbox(0.13, 0.026, 0.01, 0.004), mat.metal, "#8c2f24", { p: [-0.28, 0.105, 0.072] });
    for (let i = 0; i < 6; i++) k.add(rbox(0.5, 0.008, 0.02, 0.003, 1), mat.plastico, "#8f8468", { p: [0, 0.69, -0.12 - i * 0.03] });
    if (!small) for (const x of [0.22, 0.28]) k.add(rcyl(0.018, 0.016, 0.018, 0.004), mat.plastico, "#4a4438", { p: [x, 0.105, 0.068], r: [Math.PI / 2, 0, 0] });
  };
  const keyboard = () => {
    k.add(rbox(0.72, 0.05, 0.27, 0.018, 3), mat.plastico, "#cdbf9f", { p: [0, 0.032, 0], r: [0.07, 0, 0] });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) k.add(rbox(0.036, 0.022, 0.04, 0.007, 1), mat.plastico, c < 1 || c > 12 ? "#7c7462" : "#efe6cf", { p: [-0.305 + c * 0.0415 + r * 0.006, 0.065 - r * 0.0032, -0.085 + r * 0.047], r: [0.07, 0, 0] });
    k.add(rbox(0.3, 0.022, 0.04, 0.008, 1), mat.plastico, "#efe6cf", { p: [-0.03, 0.05, 0.103], r: [0.07, 0, 0] });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) k.add(rbox(0.036, 0.022, 0.04, 0.007, 1), mat.plastico, "#7c7462", { p: [0.29 + c * 0.0415, 0.065 - r * 0.0032, -0.085 + r * 0.047], r: [0.07, 0, 0] });
  };
  const mug = (p: V3, c: string) => k.at({ p }, () => {
    k.add(turned([[0, 0], [0.05, 0], [0.055, 0.01], [0.057, 0.115], [0.052, 0.12], [0.047, 0.112], [0.046, 0.09], [0, 0.09]], 24), mat.loza, c);
    k.add(new THREE.TorusGeometry(0.032, 0.009, 8, 18), mat.loza, c, { p: [0.066, 0.06, 0] });
    k.add(new THREE.CircleGeometry(0.046, 20), mat.loza, "#2a150b", { p: [0, 0.095, 0], r: [-Math.PI / 2, 0, 0] });
  });
  const papers = (p: V3, n: number, w = 0.26, d = 0.34) => { for (let i = 0; i < n; i++) k.add(rbox(w, 0.006, d, 0.001, 1), mat.mate, ["#f3ead4", "#efe4c8", "#f8f2e2"][i % 3], { p: [p[0] + rnd(-0.015, 0.015), p[1] + i * 0.007, p[2] + rnd(-0.015, 0.015)], r: [0, rnd(-0.14, 0.14), 0] }); };
  const books = (p: V3, n: number, ry = 0) => k.at({ p, r: [0, ry, 0] }, () => { let y = 0; for (let i = 0; i < n; i++) { const h = rnd(0.035, 0.065); k.add(rbox(rnd(0.26, 0.32), h, rnd(0.2, 0.24), 0.008), mat.pintura, ["#8c2f24", "#24506b", "#c4893a", "#3d5d45", "#5b3a5e"][(rnd() * 5) | 0], { p: [0, y + h / 2, 0], r: [0, rnd(-0.2, 0.2), 0] }); y += h; } });

  k.at({ p: [-3.0, 0, -2.95] }, () => {
    desk(2.6, "#a26b41");
    k.at({ p: [-0.05, 0.715, -0.0] }, () => { terminal(); });
    k.at({ p: [-0.05, 0.715, 0.32] }, keyboard);
    mug([-0.62, 0.715, 0.3], "#d6e0da"); papers([0.62, 0.72, 0.24], 6); books([1.02, 0.715, -0.25], 4, 0.2);
    k.add(rcyl(0.042, 0.045, 0.12), mat.pintura, "#24506b", { p: [-0.62, 0.715, -0.02] });
    for (let i = 0; i < 5; i++) k.add(rcyl(0.007, 0.007, 0.2, 0.002, 7), mat.pintura, ["#e2b23a", "#b5332c", "#e2b23a", "#2c2a33", "#4e7a3f"][i], { p: [-0.62 + rnd(-0.02, 0.02), 0.74, -0.02 + rnd(-0.02, 0.02)], r: [rnd(-0.2, 0.2), 0, rnd(-0.2, 0.2)] });
  });
  block(-3.0, -3.1, 2.7, 1.45);
  // lámpara de brazo
  const lampHead: V3 = [-3.78, 1.42, -2.72];
  k.at({ p: [-4.08, 0.715, -3.22] }, () => { k.add(rcyl(0.13, 0.11, 0.045), mat.pintura, "#b23a24"); });
  k.add(tube([[-4.08, 0.75, -3.22], [-4.14, 1.0, -3.25], [-4.2, 1.24, -3.28]], 0.014, 8), mat.metal, "#c9c2b0");
  k.add(tube([[-4.2, 1.24, -3.28], [-4.02, 1.42, -3.02], [-3.84, 1.55, -2.78]], 0.014, 10), mat.metal, "#c9c2b0");
  k.add(new THREE.SphereGeometry(0.03, 14, 10), mat.pintura, "#b23a24", { p: [-4.2, 1.24, -3.28] });
  k.add(turned([[0.155, 0], [0.15, 0.03], [0.09, 0.13], [0.045, 0.19], [0.035, 0.23], [0, 0.235]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, side: THREE.DoubleSide }), "#b23a24", { p: lampHead, r: [-0.3, 0, -0.25] });
  const lampGlow = glow("#ffd08a", 5); bulb(0.055, [lampHead[0], lampHead[1] + 0.04, lampHead[2]], lampGlow);
  // teléfono con cable rizado
  const handset = new THREE.Group();
  k.at({ p: [-2.05, 0.715, -2.62], r: [0, -0.25, 0] }, () => {
    k.add(loft([{ y: 0, rx: 0.14, rz: 0.12, n: 4 }, { y: 0.03, rx: 0.14, rz: 0.12, n: 4 }, { y: 0.075, rx: 0.1, rz: 0.085, cz: -0.02, n: 3.5 }, { y: 0.1, rx: 0.08, rz: 0.05, cz: -0.035, n: 3 }, { y: 0.101, rx: 0.001, rz: 0.001, cz: -0.035 }], 18, 32), mat.loza, "#7a1f1d");
    k.add(rcyl(0.062, 0.058, 0.012, 0.004), mat.loza, "#efe6cf", { p: [0, 0.056, 0.036], r: [0.62, 0, 0] });
    for (let i = 0; i < 10; i++) { const a = i * 0.56; k.add(new THREE.CircleGeometry(0.009, 10), mat.mate, "#40201c", { p: [Math.cos(a) * 0.043, 0.067 - Math.sin(a) * 0.025, 0.043 + Math.sin(a) * 0.035], r: [-0.95, 0, 0] }); }
  });
  const hk = new Kit();
  hk.add(tube([[-0.13, -0.01, 0], [-0.1, 0.025, 0], [0, 0.035, 0], [0.1, 0.025, 0], [0.13, -0.01, 0]], 0.02, 20, 10), mat.loza, "#7a1f1d");
  for (const s of [-1, 1]) hk.add(rcyl(0.034, 0.038, 0.035, 0.008), mat.loza, "#7a1f1d", { p: [s * 0.125, -0.035, 0] });
  handset.add(hk.build()); handset.position.set(-2.04, 0.835, -2.655); handset.rotation.y = -0.25; dyn.add(handset);
  { const pts: V3[] = []; for (let i = 0; i <= 70; i++) { const t = i / 70, a = i * 0.95; pts.push([-2.2 - Math.sin(t * 3.1) * 0.1 + Math.cos(a) * 0.014, 0.735 + Math.sin(a) * 0.012, -2.65 + t * 0.2]); } k.add(tube(pts, 0.005, 240, 5), mat.loza, "#7a1f1d"); }
  // silla giratoria (aparte: se aparta y gira)
  const chair = new THREE.Group(), ck = new Kit();
  ck.add(loft([{ y: 0, rx: 0.19, rz: 0.18, n: 3 }, { y: 0.015, rx: 0.23, rz: 0.22, n: 3 }, { y: 0.06, rx: 0.235, rz: 0.225, n: 3 }, { y: 0.085, rx: 0.2, rz: 0.19, n: 3 }, { y: 0.088, rx: 0.001, rz: 0.001 }], 14, 32), mat.mate, "#9c5a2e", { p: [0, 0.4, 0] });
  ck.add(loft([{ y: 0, rx: 0.15, rz: 0.02, n: 3 }, { y: 0.03, rx: 0.19, rz: 0.035, n: 3 }, { y: 0.2, rx: 0.2, rz: 0.035, cz: 0.02, n: 3 }, { y: 0.27, rx: 0.17, rz: 0.03, cz: 0.03, n: 3 }, { y: 0.285, rx: 0.02, rz: 0.004, cz: 0.03 }], 16, 28), mat.mate, "#9c5a2e", { p: [0, 0.6, 0.24] });
  ck.add(tube([[0, 0.38, 0.05], [0, 0.4, 0.26], [0, 0.56, 0.3], [0, 0.74, 0.3]], 0.016, 14), mat.metal, "#a7a294");
  ck.add(rcyl(0.026, 0.03, 0.32), mat.metal, "#a7a294", { p: [0, 0.1, 0] });
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; ck.add(tube([[0, 0.12, 0], [Math.cos(a) * 0.14, 0.095, Math.sin(a) * 0.14], [Math.cos(a) * 0.25, 0.06, Math.sin(a) * 0.25]], 0.017, 8), mat.metal, "#8b867a"); ck.add(new THREE.SphereGeometry(0.03, 12, 10), mat.pintura, "#241d18", { p: [Math.cos(a) * 0.25, 0.03, Math.sin(a) * 0.25] }); }
  chair.add(ck.build()); chair.position.set(-3.05, 0, -1.82); chair.rotation.y = 0.5; dyn.add(chair);
  // papelera y bolas de papel
  k.add(turned([[0, 0], [0.13, 0], [0.17, 0.34], [0.18, 0.35], [0.165, 0.34], [0.125, 0.02]], 26), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.6, side: THREE.DoubleSide }), "#59645c", { p: [-1.3, 0, -2.55] });
  for (const [x, y, z] of [[-1.32, 0.34, -2.53], [-1.23, 0.32, -2.6], [-1.02, 0.05, -2.2], [-1.55, 0.05, -2.12]]) k.add(new THREE.IcosahedronGeometry(0.058, 0), mat.mate, "#f1e8d2", { p: [x, y, z], r: [rnd(0, 3), rnd(0, 3), 0] });
  block(-1.3, -2.55, 0.36, 0.36);

  // ================================================================ pared del fondo
  // corcho con hilo rojo
  const cork: V3 = [-3.0, 2.12, -4.44];
  k.add(rbox(2.4, 1.36, 0.06, 0.02), mat.madera, "#6b4228", { p: cork });
  image(T.canvasTex(768, 420, (c) => { c.fillStyle = "#b98452"; c.fillRect(0, 0, 768, 420); for (let i = 0; i < 9000; i++) { c.fillStyle = ["#8f6038", "#d8a673", "#7a4f2c"][i % 3]; c.globalAlpha = 0.45; c.fillRect(rnd(0, 768), rnd(0, 420), rnd(1, 4), rnd(1, 4)); } }), 2.24, 1.2, [cork[0], cork[1], cork[2] + 0.034]);
  const pin = (x: number, y: number) => k.add(new THREE.SphereGeometry(0.026, 12, 10), mat.loza, "#c0261f", { p: [x, y, -4.355] });
  const note = (x: number, y: number, w: number, h: number, r: number, c: string, lines = 4) => {
    k.at({ p: [x, y, -4.392], r: [0, 0, r] }, () => {
      k.add(rbox(w, h, 0.008, 0.002, 1), mat.mate, c);
      for (let i = 0; i < lines; i++) k.add(new THREE.PlaneGeometry(w * rnd(0.45, 0.75), 0.012), mat.mate, "#6b6458", { p: [-w * 0.05, h * 0.24 - i * h * 0.17, 0.006] });
    });
    pin(x, y + h * 0.4);
  };
  note(-3.85, 2.42, 0.3, 0.38, 0.06, "#f5ecd6"); note(-3.32, 1.86, 0.34, 0.26, -0.05, "#f0dc8a", 3); note(-2.2, 2.45, 0.32, 0.24, 0.04, "#d7e4ea", 3); note(-2.35, 1.82, 0.26, 0.34, -0.07, "#f5ecd6");
  image(T.canvasTex(256, 192, (c) => { c.fillStyle = "#f5f0e4"; c.fillRect(0, 0, 256, 192); const g = c.createLinearGradient(0, 0, 0, 150); g.addColorStop(0, "#26344e"); g.addColorStop(1, "#c98a5a"); c.fillStyle = g; c.fillRect(12, 12, 232, 140); c.fillStyle = "#151a26"; c.beginPath(); c.moveTo(12, 152); c.lineTo(80, 100); c.lineTo(130, 120); c.lineTo(190, 86); c.lineTo(244, 152); c.fill(); }), 0.44, 0.33, [-3.42, 2.42, -4.386], [0, 0, -0.04]); pin(-3.42, 2.55);
  const thread = (a: [number, number], b: [number, number]) => k.add(tube([[a[0], a[1], -4.35], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.04, -4.345], [b[0], b[1], -4.35]], 0.0065, 14, 5), mat.mate, "#c0261f");
  thread([-3.85, 2.57], [-3.42, 2.55]); thread([-3.42, 2.55], [-2.2, 2.55]); thread([-3.42, 2.55], [-3.32, 1.96]); thread([-3.32, 1.96], [-2.35, 1.96]);
  // la pista nueva, que se clava al resolver
  const clue = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshStandardMaterial({ map: T.invoice(), roughness: 0.9 }));
  clue.position.set(-2.8, 2.14, -4.38); clue.rotation.z = 0.05; clue.castShadow = true; clue.visible = false; dyn.add(clue);

  // calendario y factura escondida detrás
  const cal = new THREE.Group(); cal.position.set(-1.02, 2.6, -4.42);
  const calPage = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.99), new THREE.MeshStandardMaterial({ map: T.calendar(), roughness: 0.85, side: THREE.DoubleSide }));
  calPage.position.set(0, -0.5, 0.012); calPage.castShadow = calPage.receiveShadow = true; cal.add(calPage); dyn.add(cal);
  k.add(rbox(0.7, 0.05, 0.05, 0.012), mat.metal, "#b8b1a0", { p: [-1.02, 2.61, -4.42] });
  const bill = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map: T.invoice(), roughness: 0.85, side: THREE.DoubleSide }));
  bill.position.set(-0.86, 1.74, -4.425); bill.rotation.z = -0.07; bill.castShadow = true; dyn.add(bill);

  // reloj
  k.add(rcyl(0.27, 0.27, 0.07, 0.02, 36), mat.madera, "#5d3821", { p: [0.02, 2.95, -4.5], r: [Math.PI / 2, 0, 0] });
  image(T.canvasTex(256, 256, (c) => { c.fillStyle = "#f7efdb"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = "#2c2a33"; for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 6); c.lineWidth = i % 3 ? 5 : 11; c.beginPath(); c.moveTo(0, -112); c.lineTo(0, -92); c.stroke(); c.restore(); } }), 0.44, 0.44, [0.02, 2.95, -4.425], [0, 0, 0], { transparent: true });
  const hand = (w: number, h: number, c: string, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: c })); m.geometry.translate(0, h * 0.42, 0); m.position.set(0.02, 2.95, z); dyn.add(m); return m; };
  hand(0.026, 0.12, "#2c2a33", -4.42).rotation.z = -(9.25 / 12) * Math.PI * 2; hand(0.018, 0.18, "#2c2a33", -4.418).rotation.z = -(15 / 60) * Math.PI * 2;
  const secs = hand(0.008, 0.2, "#c0261f", -4.416);

  // pizarra
  k.add(rbox(2.3, 1.32, 0.06, 0.02), mat.madera, "#8a5a38", { p: [1.55, 2.02, -4.45] });
  image(T.chalk(), 2.16, 1.18, [1.55, 2.02, -4.416]);
  k.add(rbox(2.2, 0.04, 0.13, 0.012), mat.madera, "#8a5a38", { p: [1.55, 1.38, -4.38] });
  for (const [x, c] of [[1.1, "#f7f2e6"], [1.24, "#f3cf72"], [1.9, "#f7f2e6"]] as [number, string][]) k.add(rcyl(0.012, 0.012, 0.09, 0.003, 10), mat.mate, c, { p: [x, 1.412, -4.36], r: [0, 0.3, Math.PI / 2] });
  k.add(rbox(0.16, 0.05, 0.07, 0.01), mat.mate, "#4b4f63", { p: [2.2, 1.425, -4.37] });
  // telescopio
  k.at({ p: [2.7, 0, -3.55], r: [0, 0.7, 0] }, () => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; k.add(tube([[0, 0.92, 0], [Math.cos(a) * 0.36, 0.01, Math.sin(a) * 0.36]], 0.022, 6), mat.madera, "#8a5a38"); }
    k.add(rcyl(0.07, 0.06, 0.12), mat.metal, "#c79a45", { p: [0, 0.88, 0] });
    k.at({ p: [0, 1.06, 0], r: [0.72, 0, 0] }, () => {
      k.add(turned([[0, -0.42], [0.032, -0.42], [0.032, -0.32], [0.052, -0.31], [0.055, 0.36], [0.075, 0.38], [0.078, 0.56], [0.066, 0.56], [0.06, 0.5], [0, 0.49]], 26), mat.pintura, "#ece4d0");
      for (const y of [-0.3, 0.02, 0.37]) k.add(rcyl(0.062, 0.062, 0.03, 0.006), mat.metal, "#c79a45", { p: [0, y, 0] });
    });
  });
  block(2.7, -3.55, 0.7, 0.7);

  // ================================================================ la VAX
  const leds: THREE.Matrix4[] = [], ledCol: string[] = [], reels: THREE.Object3D[] = [];
  const VX = 5.35, VZ = -3.72;
  for (let i = 0; i < 3; i++) k.at({ p: [VX + (i - 1) * 1.02, 0, VZ] }, () => {
    k.add(rbox(0.98, 1.95, 1.0, 0.035, 3), mat.pintura, "#d9d2c0", { p: [0, 1.0, 0] });
    k.add(rbox(0.98, 0.12, 1.01, 0.02), mat.pintura, "#2d2f38", { p: [0, 0.07, 0] });
    k.add(rbox(0.9, 0.17, 0.03, 0.01), mat.pintura, "#2a5f86", { p: [0, 1.84, 0.5] });
    if (i === 1) {
      k.add(rbox(0.86, 0.78, 0.04, 0.015), mat.pintura, "#22242c", { p: [0, 1.32, 0.5] });
      for (let r = 0; r < 9; r++) for (let c = 0; c < 14; c++) { leds.push(new THREE.Matrix4().makeTranslation(VX - 0.36 + c * 0.055, 1.02 + r * 0.073, VZ + 0.528)); ledCol.push(r === 8 && c % 5 === 0 ? "#ff5a3c" : "#ffa526"); }
      for (let s = 0; s < 8; s++) k.add(rbox(0.035, 0.07, 0.03, 0.008), mat.plastico, s % 3 ? "#e9dfc8" : "#b5332c", { p: [-0.33 + s * 0.095, 0.82, 0.52], r: [0.35, 0, 0] });
      for (let s = 0; s < 12; s++) k.add(rbox(0.8, 0.018, 0.02, 0.004, 1), mat.pintura, "#a59d8a", { p: [0, 0.22 + s * 0.042, 0.5] });
    } else {
      k.add(rbox(0.86, 1.18, 0.03, 0.02), mat.pintura, "#33363f", { p: [0, 1.12, 0.495] });
      k.add(rbox(0.86, 0.3, 0.03, 0.012), mat.pintura, "#c4bba5", { p: [0, 0.34, 0.5] });
      for (const [x, y, r] of [[-0.19, 1.38, 0.22], [0.19, 0.92, 0.22]]) {
        const g = new THREE.Group(), rk = new Kit();
        rk.add(rcyl(r, r, 0.03, 0.008, 40), mat.plastico, "#e8dcc0", { r: [Math.PI / 2, 0, 0] });
        rk.add(rcyl(r * 0.78, r * 0.78, 0.036, 0.004, 40), mat.plastico, "#4a2b1b", { r: [Math.PI / 2, 0, 0] });
        rk.add(rcyl(r * 0.36, r * 0.36, 0.045, 0.01, 30), mat.plastico, "#e8dcc0", { r: [Math.PI / 2, 0, 0] });
        for (let q = 0; q < 3; q++) rk.add(rbox(r * 0.2, r * 1.5, 0.012, 0.004), mat.plastico, "#e8dcc0", { p: [0, 0, 0.034], r: [0, 0, q * 1.047] });
        rk.add(rcyl(0.03, 0.026, 0.07, 0.008), mat.metal, "#b8b1a0", { r: [Math.PI / 2, 0, 0] });
        g.add(rk.build()); g.position.set(VX + (i - 1) * 1.02 + x, y, VZ + 0.515); dyn.add(g); reels.push(g);
      }
      k.add(tube([[-0.38, 1.28, 0.52], [-0.33, 1.02, 0.52], [-0.05, 0.86, 0.52], [0.02, 0.8, 0.52]], 0.006, 16, 5), mat.plastico, "#4a2b1b");
      for (const [x, y] of [[-0.3, 0.98], [0.32, 1.35], [0.32, 1.52]]) k.add(rcyl(0.03, 0.03, 0.05, 0.006), mat.metal, "#b8b1a0", { p: [x, y, 0.505], r: [Math.PI / 2, 0, 0] });
    }
  });
  block(VX, VZ, 3.15, 1.15);
  const ledMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), new THREE.MeshBasicMaterial({ toneMapped: true }), leds.length);
  leds.forEach((m, i) => { ledMesh.setMatrixAt(i, m); ledMesh.setColorAt(i, col.set(ledCol[i])); }); dyn.add(ledMesh);
  const vaxLight = new THREE.PointLight("#ff9e3a", 1.6, 3.4, 1.8); vaxLight.position.set(VX, 1.35, VZ + 1.0); scene.add(vaxLight);

  // ================================================================ impresora
  const PR: V3 = [3.55, 0, -0.55];
  k.at({ p: PR, r: [0, -0.12, 0] }, () => {
    for (const x of [-0.42, 0.42]) for (const z of [-0.26, 0.26]) k.add(rcyl(0.02, 0.02, 0.6), mat.metal, "#8b867a", { p: [x, 0, z] });
    k.add(rbox(1.0, 0.05, 0.66, 0.015), mat.madera, "#8a5a38", { p: [0, 0.6, 0] }); k.add(rbox(0.94, 0.03, 0.6, 0.01), mat.madera, "#8a5a38", { p: [0, 0.18, 0] });
    for (let i = 0; i < 16; i++) k.add(rbox(0.56, 0.012, 0.4, 0.002, 1), mat.mate, i % 2 ? "#dfe9d6" : "#f5efdf", { p: [0, 0.2 + i * 0.0125, rnd(-0.008, 0.008)] });
    k.add(loft([{ y: 0, rx: 0.42, rz: 0.27, n: 8 }, { y: 0.02, rx: 0.44, rz: 0.29, n: 8 }, { y: 0.14, rx: 0.44, rz: 0.29, n: 8 }, { y: 0.24, rx: 0.42, rz: 0.22, cz: -0.05, n: 7 }, { y: 0.26, rx: 0.4, rz: 0.19, cz: -0.06, n: 7 }, { y: 0.262, rx: 0.001, rz: 0.001, cz: -0.06 }], 24, 48), mat.plastico, "#d5c8aa", { p: [0, 0.625, 0] });
    k.add(rbox(0.66, 0.015, 0.06, 0.005), mat.plastico, "#3a342b", { p: [0, 0.888, -0.06] });
    k.add(rcyl(0.026, 0.026, 0.8, 0.005), mat.plastico, "#2b2620", { p: [-0.4, 0.87, 0.06], r: [0, 0, -Math.PI / 2] });
    for (const s of [-1, 1]) k.add(rcyl(0.045, 0.045, 0.04, 0.008), mat.plastico, "#2b2620", { p: [s * 0.45 - (s < 0 ? 0.03 : 0.01), 0.8, 0], r: [0, 0, -Math.PI / 2] });
    for (let i = 0; i < 3; i++) k.add(rbox(0.05, 0.012, 0.03, 0.004), mat.plastico, ["#b5332c", "#4e7a3f", "#7c7462"][i], { p: [0.22 + i * 0.065, 0.8, 0.27], r: [0.5, 0, 0] });
  });
  block(PR[0], PR[2], 1.1, 0.8);
  const sheetTex = T.greenbar(), PN = 26, PW = 0.58;
  const sheetGeo = new THREE.PlaneGeometry(PW, 1, 1, PN);
  const sheet = new THREE.Mesh(sheetGeo, new THREE.MeshStandardMaterial({ map: sheetTex, roughness: 0.9, side: THREE.DoubleSide }));
  sheet.position.set(PR[0] + 0.007, 0.89, PR[2] - 0.06); sheet.rotation.y = -0.12; sheet.castShadow = sheet.receiveShadow = true; dyn.add(sheet);
  /** Hoja que sube de la impresora: lo que ha salido hasta ahora. */
  const setSheet = (len: number) => {
    const p = sheetGeo.getAttribute("position") as THREE.BufferAttribute, uv = sheetGeo.getAttribute("uv") as THREE.BufferAttribute;
    for (let j = 0; j <= PN; j++) {
      const t = 1 - j / PN, s = t * len, bend = Math.max(0, s - 0.34);
      for (let i = 0; i < 2; i++) { p.setXYZ(j * 2 + i, (i - 0.5) * PW, s - bend * bend * 0.5, -s * 0.16 - bend * bend * 0.62); uv.setXY(j * 2 + i, i, 1 - (len - s) / 0.87); }
    }
    p.needsUpdate = uv.needsUpdate = true; sheetGeo.computeVertexNormals();
  };
  setSheet(0.3);

  // ================================================================ pared izquierda y mesa de Ruth
  // cintas
  k.at({ p: [-6.62, 0, -2.75] }, () => {
    k.add(rbox(0.6, 2.0, 0.05, 0.012), mat.madera, "#6b4228", { p: [0, 1.0, -0.82] }); k.add(rbox(0.6, 2.0, 0.05, 0.012), mat.madera, "#6b4228", { p: [0, 1.0, 0.82] }); k.add(rbox(0.04, 2, 1.6, 0.01), mat.madera, "#533220", { p: [-0.28, 1.0, 0] });
    for (let s = 0; s < 4; s++) {
      const y = 0.1 + s * 0.6; k.add(rbox(0.58, 0.045, 1.62, 0.01), mat.madera, "#7a4c2e", { p: [0, y, 0] });
      if (s < 3) for (let i = 0; i < 17; i++) {
        if (rnd() < 0.1) continue;
        k.at({ p: [0.02, y + 0.235, -0.73 + i * 0.09], r: [Math.PI / 2 + rnd(-0.03, 0.03), 0, 0] }, () => {
          k.add(rcyl(0.205, 0.205, 0.06, 0.012, 26), mat.plastico, ["#c8bfa8", "#2f4858", "#8c2f24", "#d9a63a", "#c8bfa8", "#3d5d45"][(rnd() * 6) | 0], { p: [0, -0.03, 0] });
        });
        k.add(rbox(0.012, 0.09, 0.05, 0.003, 1), mat.mate, "#f5ecd6", { p: [0.232, y + 0.235, -0.73 + i * 0.09] });
      }
    }
    books([0, 1.93, -0.45], 3, 1.5); k.add(rbox(0.42, 0.26, 0.5, 0.02), mat.mate, "#b48a5a", { p: [0, 2.055, 0.35] }); k.add(rbox(0.43, 0.012, 0.07, 0.003, 1), mat.mate, "#d9c49a", { p: [0, 2.19, 0.35] });
  });
  block(-6.62, -2.75, 0.75, 1.75);
  // póster de Halley
  image(T.poster(), 0.86, 1.2, [-6.985, 2.16, -0.95], [0, Math.PI / 2, 0]);
  for (const [y, z] of [[2.72, -1.34], [2.72, -0.56], [1.6, -1.34], [1.6, -0.56]]) k.add(rbox(0.006, 0.05, 0.1, 0.002, 1), mat.mate, "#e9dfb8", { p: [-6.98, y, z], r: [rnd(-0.6, 0.6), 0, 0] });
  // mesa de Ruth, de lado a la pared
  k.at({ p: [-5.85, 0, 1.15], r: [0, Math.PI / 2, 0] }, () => {
    desk(2.3, "#8f5b37");
    k.at({ p: [0.2, 0.715, -0.1] }, () => terminal(true));
    k.at({ p: [0.2, 0.715, 0.28] }, keyboard);
    mug([-0.42, 0.715, 0.3], "#e2b23a"); papers([-0.75, 0.72, 0.1], 11); papers([0.86, 0.72, 0.2], 4); books([-0.75, 0.715, -0.32], 5);
    k.add(rcyl(0.09, 0.12, 0.17), mat.pintura, "#e9dfc8", { p: [0.88, 0.715, -0.25] });
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.1 + (i % 4) * 0.045; k.add(loft([{ y: 0, rx: 0.004, rz: 0.004 }, { y: 0.1, rx: 0.035, rz: 0.006 }, { y: 0.2, rx: 0.026, rz: 0.005, cz: 0.03 }, { y: 0.26, rx: 0.001, rz: 0.001, cz: 0.07 }], 8, 10), mat.pintura, i % 2 ? "#3f6f46" : "#5a8a4c", { p: [0.88 + Math.sin(a) * r * 0.3, 0.86, -0.25 + Math.cos(a) * r * 0.3], r: [0.25 + (i % 4) * 0.24, a, 0], s: 1.05 }); }
  });
  block(-5.95, 1.15, 1.25, 2.4);
  // flexo verde de latón sobre la mesa de Ruth
  k.at({ p: [-6.05, 0.715, 0.35] }, () => {
    k.add(rcyl(0.11, 0.09, 0.04), mat.metal, "#c79a45"); k.add(tube([[0, 0.03, 0], [0, 0.42, 0]], 0.013, 6), mat.metal, "#c79a45");
    k.add(new THREE.CylinderGeometry(0.1, 0.1, 0.42, 24, 1, true, 0, Math.PI), new THREE.MeshPhysicalMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.2, clearcoat: 1, emissive: "#0b4a2c", emissiveIntensity: 0.9 }), "#1d7a4a", { p: [0.02, 0.4, 0], r: [Math.PI / 2, 0, Math.PI / 2] });
  });
  // puerta
  k.add(rbox(0.1, 2.35, 1.2, 0.02), mat.madera, "#5d3821", { p: [-6.97, 1.17, 3.35] }); k.add(rbox(0.12, 2.2, 1.0, 0.02), mat.madera, "#9a6238", { p: [-6.95, 1.1, 3.35] });
  k.add(rbox(0.13, 0.62, 0.62, 0.015), mat.pintura, "#c5d3d0", { p: [-6.945, 1.7, 3.35] }); for (const y of [0.42, 0.95]) k.add(rbox(0.14, 0.4, 0.74, 0.03), mat.madera, "#8a5530", { p: [-6.945, y, 3.35] });
  k.add(new THREE.SphereGeometry(0.045, 16, 12), mat.metal, "#d9a63a", { p: [-6.84, 1.18, 2.96] });
  // perchero con gabardina
  k.at({ p: [-6.35, 0, 2.72] }, () => {
    k.add(rcyl(0.2, 0.16, 0.05), mat.madera, "#5d3821"); k.add(rcyl(0.026, 0.022, 1.7), mat.madera, "#5d3821", { p: [0, 0.03, 0] });
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5; k.add(tube([[0, 1.62, 0], [Math.cos(a) * 0.13, 1.6, Math.sin(a) * 0.13], [Math.cos(a) * 0.17, 1.72, Math.sin(a) * 0.17]], 0.013, 8), mat.madera, "#5d3821"); }
    k.add(loft([{ y: 0.72, rx: 0.17, rz: 0.13, cx: 0.09 }, { y: 0.75, rx: 0.19, rz: 0.15, cx: 0.09 }, { y: 1.1, rx: 0.14, rz: 0.12, cx: 0.09 }, { y: 1.45, rx: 0.11, rz: 0.13, cx: 0.09 }, { y: 1.62, rx: 0.03, rz: 0.04, cx: 0.09 }], 22, 30), mat.mate, "#b99a6a");
    k.add(turned([[0.16, 0], [0.165, 0.012], [0.1, 0.03], [0.095, 0.1], [0.06, 0.12], [0, 0.11]]), mat.mate, "#4b3a2c", { p: [0, 1.72, 0] });
  });
  block(-6.35, 2.72, 0.5, 0.5);

  // ================================================================ alfombra, gato, rincón del café, cajas
  const rug = image(T.rug(), 4.3, 2.6, [0.5, 0.022, 1.45], [-Math.PI / 2, 0, 0.05], { roughness: 1 }); rug.castShadow = false;
  k.add(rbox(4.34, 0.018, 2.64, 0.008), mat.mate, "#5b2019", { p: [0.5, 0.01, 1.45], r: [0, 0.05, 0] });
  for (let i = 0; i < 46; i++) for (const s of [-1, 1]) k.add(rbox(0.12, 0.01, 0.016, 0.004, 1), mat.mate, "#e6d3a4", { p: [0.5 + s * 2.21, 0.01, 1.45 + s * -0.1 - 1.26 + i * 0.056], r: [0, rnd(-0.3, 0.3), 0] });
  // gato enroscado
  const cat = new THREE.Group(), catBody = new THREE.Group();
  const catTex = T.canvasTex(256, 128, (c) => { c.fillStyle = "#d9822f"; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#a4521a"; c.lineWidth = 9; for (let i = 0; i < 13; i++) { c.beginPath(); c.moveTo(i * 20 + 6, 0); c.quadraticCurveTo(i * 20 + 14, 40, i * 20 + 6, 84); c.stroke(); } });
  const fur = new THREE.MeshStandardMaterial({ map: catTex, roughness: 0.95 }), plain = new THREE.MeshStandardMaterial({ color: "#d9822f", roughness: 0.95 }), cream = new THREE.MeshStandardMaterial({ color: "#f3dcb4", roughness: 0.95 });
  const cm = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], to: THREE.Object3D = cat) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = x.receiveShadow = true; to.add(x); return x; };
  // lomo: un arco grueso que da casi la vuelta, más alto en las ancas
  const back: V3[] = []; for (let i = 0; i <= 14; i++) { const a = 0.35 + (i / 14) * 4.3; back.push([Math.cos(a) * 0.15, 0.1, -Math.sin(a) * 0.125]); }
  const bodyGeo = tube(back, 0.125, 44, 18), bp = bodyGeo.getAttribute("position") as THREE.BufferAttribute;
  for (let j = 0; j <= 44; j++) { const q = j / 44, w = 0.62 + 0.55 * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62); const c0 = new THREE.CatmullRomCurve3(back.map((q2) => new THREE.Vector3(...q2))).getPointAt(q); for (let i = 0; i < 19; i++) { const v = new THREE.Vector3().fromBufferAttribute(bp, j * 19 + i).sub(c0).multiplyScalar(w * (q > 0.96 ? 0.6 : 1)).add(c0); bp.setXYZ(j * 19 + i, v.x, Math.max(0.004, v.y), v.z); } }
  bodyGeo.computeVertexNormals(); cm(bodyGeo, fur, [0, 0, 0], [0, 0, 0], catBody);
  const hip = new THREE.SphereGeometry(0.13, 20, 14); hip.scale(1, 0.85, 0.9); cm(hip, plain, [-0.07, 0.1, 0.1], [0, 0.4, 0], catBody); cat.add(catBody);
  const catHead = new THREE.SphereGeometry(0.105, 24, 18); catHead.scale(1.1, 0.86, 0.95); cm(catHead, plain, [0.21, 0.1, 0.13], [0, 0.7, -0.12]);
  for (const s of [-1, 1]) cm(new THREE.ConeGeometry(0.042, 0.085, 4), plain, [0.21 + s * 0.05, 0.2, 0.13 - s * 0.045], [0, 0.7, -s * 0.2]);
  cm(new THREE.SphereGeometry(0.044, 14, 10), cream, [0.27, 0.08, 0.2]); cm(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshStandardMaterial({ color: "#c9665c" }), [0.297, 0.095, 0.232]);
  const tailPts: V3[] = []; for (let i = 0; i <= 12; i++) { const a = 2.7 - i * 0.24; tailPts.push([Math.cos(a) * 0.29, 0.055, Math.sin(a) * 0.245]); }
  cm(tube(tailPts, 0.047, 30, 12), plain); cm(new THREE.SphereGeometry(0.05, 14, 10), cream, tailPts[12]);
  cat.position.set(1.7, 0.03, 1.15); cat.rotation.y = -0.3; cat.scale.setScalar(1.15); dyn.add(cat); block(1.72, 1.17, 0.6, 0.5);
  // café
  k.at({ p: [6.3, 0, 0.55], r: [0, -Math.PI / 2, 0] }, () => {
    k.add(rbox(1.5, 0.8, 0.66, 0.02), mat.pintura, "#58766c", { p: [0, 0.42, 0] }); k.add(rbox(1.58, 0.05, 0.72, 0.015), mat.madera, "#c08a55", { p: [0, 0.84, 0] });
    for (const s of [-1, 1]) { k.add(rbox(0.68, 0.62, 0.03, 0.02), mat.pintura, "#67887c", { p: [s * 0.37, 0.43, 0.335] }); k.add(new THREE.SphereGeometry(0.02, 12, 10), mat.metal, "#d9a63a", { p: [s * 0.08, 0.5, 0.37] }); }
    k.add(rbox(0.3, 0.05, 0.28, 0.015), mat.plastico, "#26221f", { p: [-0.4, 0.89, 0] }); k.add(rbox(0.28, 0.42, 0.1, 0.02), mat.plastico, "#26221f", { p: [-0.4, 1.08, -0.1] }); k.add(rbox(0.29, 0.13, 0.28, 0.02), mat.plastico, "#26221f", { p: [-0.4, 1.27, 0] });
    k.add(turned([[0, 0], [0.085, 0], [0.1, 0.05], [0.09, 0.13], [0.06, 0.17], [0.065, 0.185], [0, 0.185]]), mat.loza, "#4a2614", { p: [-0.4, 0.915, 0.02] });
    mug([0.05, 0.865, 0.1], "#b5332c"); mug([0.2, 0.865, -0.05], "#24506b"); mug([0.36, 0.865, 0.12], "#f1e8d2");
    k.add(rcyl(0.07, 0.07, 0.2), mat.pintura, "#d9a63a", { p: [0.58, 0.865, -0.1] });
  });
  block(6.3, 0.55, 0.85, 1.7);
  // cajas de listados
  k.at({ p: [6.15, 0, 3.4], r: [0, 0.15, 0] }, () => {
    k.add(rbox(0.8, 0.46, 0.6, 0.015), mat.mate, "#b48a5a", { p: [0, 0.23, 0] }); k.add(rbox(0.7, 0.4, 0.55, 0.015), mat.mate, "#c39a68", { p: [0.02, 0.66, 0.01], r: [0, 0.16, 0] });
    for (const [y, r] of [[0.463, 0], [0.863, 0.16]]) k.add(rbox(0.72, 0.006, 0.08, 0.002, 1), mat.mate, "#dcc598", { p: [0.02, y, 0], r: [0, r, 0] });
    papers([-0.72, 0.01, 0.15], 9);
  });
  block(5.95, 3.4, 1.4, 0.8);
  // archivadores bajo la pizarra
  for (let i = 0; i < 4; i++) k.at({ p: [0.72 + i * 0.55, 0, -4.14] }, () => {
    k.add(rbox(0.52, 1.18, 0.6, 0.018), mat.pintura, "#7f8a72", { p: [0, 0.6, 0] });
    for (let j = 0; j < 3; j++) { k.add(rbox(0.46, 0.34, 0.03, 0.012), mat.pintura, "#8f9a80", { p: [0, 0.24 + j * 0.37, 0.3] }); k.add(rbox(0.14, 0.022, 0.03, 0.008), mat.metal, "#d5cfc0", { p: [0, 0.2 + j * 0.37, 0.328] }); k.add(rbox(0.15, 0.06, 0.012, 0.003), mat.mate, "#f5ecd6", { p: [0, 0.31 + j * 0.37, 0.318] }); }
  });
  block(1.55, -4.14, 2.3, 0.65); books([0.75, 1.19, -4.12], 3, 0.3); papers([1.9, 1.195, -4.1], 5); mug([1.35, 1.19, -4.0], "#d6e0da");
  // sillón de cuero con su lámpara de pie
  k.at({ p: [3.55, 0, 2.75], r: [0, -2.35, 0] }, () => {
    const cu = "#7c3f25", cu2 = "#8d4a2c";
    k.add(rbox(1.0, 0.24, 0.86, 0.06, 4), mat.plastico, cu, { p: [0, 0.24, 0] }); k.add(rbox(0.66, 0.17, 0.7, 0.07, 5), mat.plastico, cu2, { p: [0, 0.42, 0.07] });
    k.add(rbox(0.86, 0.78, 0.22, 0.1, 6), mat.plastico, cu, { p: [0, 0.68, -0.36], r: [-0.16, 0, 0] }); k.add(rbox(0.62, 0.5, 0.14, 0.06, 5), mat.plastico, cu2, { p: [0, 0.72, -0.25], r: [-0.16, 0, 0] });
    for (const s of [-1, 1]) { k.add(rbox(0.2, 0.4, 0.84, 0.09, 6), mat.plastico, cu, { p: [s * 0.45, 0.44, 0.02] }); for (const z of [-0.32, 0.34]) k.add(rcyl(0.022, 0.034, 0.13), mat.madera, "#3a2116", { p: [s * 0.4, 0, z] }); }
    for (const [x, y] of [[-0.16, 0.8], [0.16, 0.8], [0, 0.66], [-0.16, 0.54], [0.16, 0.54]]) k.add(new THREE.SphereGeometry(0.014, 8, 6), mat.metal, "#c79a45", { p: [x, y, -0.19 - (0.8 - y) * -0.16] });
    k.add(rbox(0.42, 0.34, 0.11, 0.05, 5), mat.mate, "#d0a34a", { p: [0.1, 0.62, -0.08], r: [-0.4, 0.2, 0.2] });
  });
  block(3.55, 2.75, 1.05, 1.05);
  k.at({ p: [4.55, 0, 2.95] }, () => {
    k.add(rcyl(0.19, 0.16, 0.04), mat.metal, "#c79a45"); k.add(rcyl(0.017, 0.017, 1.62), mat.metal, "#c79a45", { p: [0, 0.03, 0] });
    k.add(new THREE.CylinderGeometry(0.17, 0.31, 0.36, 30, 1, true), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, emissive: "#ff9d45", emissiveIntensity: 0.85 }), "#f2d9a6", { p: [0, 1.66, 0] });
    for (const [y, r] of [[1.48, 0.31], [1.84, 0.17]]) k.add(new THREE.TorusGeometry(r, 0.009, 6, 36), mat.mate, "#8c2f24", { p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
  });
  bulb(0.06, [4.55, 1.62, 2.95], lampGlow); block(4.55, 2.95, 0.4, 0.4);
  books([2.72, 0, 3.35], 6, 0.6); mug([2.72, 0.33, 3.35], "#f1e8d2"); block(2.72, 3.35, 0.4, 0.4);
  // mesa baja con carta celeste, a la izquierda
  k.at({ p: [-2.75, 0, 3.15], r: [0, 0.1, 0] }, () => {
    k.add(rbox(1.9, 0.06, 1.0, 0.02), mat.madera, "#a26b41", { p: [0, 0.55, 0] }); for (const x of [-0.85, 0.85]) for (const z of [-0.4, 0.4]) k.add(rcyl(0.022, 0.035, 0.53), mat.madera, "#6b4228", { p: [x, 0, z] });
    k.add(rcyl(0.035, 0.035, 0.9, 0.006, 16), mat.mate, "#e8dcc0", { p: [0.86, 0.615, 0.33], r: [0, 0.08, Math.PI / 2] });
    books([-0.72, 0.58, -0.22], 3, 0.4); mug([0.72, 0.58, -0.3], "#24506b");
    k.add(rcyl(0.05, 0.11, 0.03), mat.metal, "#c79a45", { p: [0.55, 0.58, 0.02] });
  });
  image(T.canvasTex(900, 600, (c) => {
    c.fillStyle = "#1b2f55"; c.fillRect(0, 0, 900, 600); c.strokeStyle = "rgba(200,220,255,.4)"; c.lineWidth = 2;
    for (let r = 60; r < 290; r += 55) { c.beginPath(); c.arc(450, 300, r, 0, 7); c.stroke(); } for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(450, 300); c.lineTo(450 + Math.cos(i * 0.5236) * 280, 300 + Math.sin(i * 0.5236) * 280); c.stroke(); }
    c.fillStyle = "#fff4d0"; let px = 450, py = 300; for (let i = 0; i < 130; i++) { const a = rnd(0, 6.28), r = Math.sqrt(rnd()) * 270, x = 450 + Math.cos(a) * r, y = 300 + Math.sin(a) * r; c.beginPath(); c.arc(x, y, rnd(1.5, 6), 0, 7); c.fill(); if (Math.hypot(x - px, y - py) < 120) { c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke(); } px = x; py = y; }
    c.strokeStyle = "#e8a23c"; c.lineWidth = 6; c.strokeRect(14, 14, 872, 572);
  }), 1.05, 0.7, [-2.83, 0.588, 3.17], [-Math.PI / 2, 0, 0.16]);
  block(-2.75, 3.15, 2.0, 1.15);
  // cables por el suelo
  k.add(tube([[4.4, 0.02, -3.2], [3.8, 0.02, -2.6], [4.4, 0.02, -1.8], [3.9, 0.02, -1.1], [3.7, 0.3, -0.85]], 0.022, 50, 7), mat.pintura, "#26221f");
  k.add(tube([[4.1, 0.02, -3.0], [2.4, 0.02, -2.7], [0.8, 0.02, -3.2], [-0.8, 0.02, -3.0], [-1.7, 0.02, -3.6], [-2.8, 0.4, -3.6]], 0.02, 70, 7), mat.pintura, "#3a3f4b");
  k.add(tube([[4.1, 0.02, -2.9], [2.2, 0.02, -2.45], [0.6, 0.02, -2.95], [-0.8, 0.02, -2.75], [-1.75, 0.02, -3.4], [-2.8, 0.4, -3.6]], 0.015, 70, 7), mat.pintura, "#8c2f24");

  // ================================================================ pantallas
  const curved = () => { const g = new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 20, 14), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * (1 - (p.getX(i) / 0.3) ** 2 * 0.5 - (p.getY(i) / 0.222) ** 2 * 0.5)); g.computeVertexNormals(); return g; };
  const crt = (tex: THREE.Texture) => { const m = new THREE.MeshPhysicalMaterial({ color: "#050302", emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 1.7, roughness: 0.55, clearcoat: 0, specularIntensity: 0.35 }); return new THREE.Mesh(curved(), m); };
  const scrTex = T.canvasTex(720, 533, (c) => T.paintScreen(c, 720, 533, [">"], true));
  const scr = crt(scrTex); scr.position.set(SCREEN.x, SCREEN.y - 0.035, SCREEN.z - 0.022); dyn.add(scr);
  const ruthScr = crt(T.canvasTex(720, 533, (c) => T.paintScreen(c, 720, 533, ["USUARIOS         agosto", "", "ruth        12.4 s", "kessler      3.1 s", "becario3    40.7 s", "", ">"], true)));
  ruthScr.position.set(-5.892, 1.1, 0.95); ruthScr.rotation.y = Math.PI / 2; dyn.add(ruthScr);

  // ================================================================ luces
  const shadow = (l: THREE.DirectionalLight | THREE.SpotLight, size: number, bias = 0.02) => { l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.normalBias = bias; l.shadow.bias = -0.0002; l.shadow.radius = 4; };
  scene.add(new THREE.HemisphereLight("#6f8bc4", "#4a3222", 0.55));
  const moon = new THREE.DirectionalLight("#8fb4ff", 5.2); moon.position.set(-6.5, 10, -13); moon.target.position.set(0, 0, 0);
  Object.assign(moon.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 }); shadow(moon, 2048, 0.03); scene.add(moon, moon.target);
  // la luna solo entra por las ventanas: un techo que no se ve pero da sombra
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14.8, 0.1, 9.8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); roof.position.set(0, 3.72, 0); roof.castShadow = true; dyn.add(roof); roof.layers.set(1);
  moon.shadow.camera.layers.enable(1);
  const vitrina = new THREE.SpotLight("#ffcf9a", 330, 34, 0.5, 0.8, 1.6); vitrina.position.set(8.5, 13.5, 9.5); vitrina.target.position.set(-0.5, 0, -0.6); shadow(vitrina, 2048, 0.025); vitrina.shadow.camera.near = 6; scene.add(vitrina, vitrina.target);
  const flexo = new THREE.SpotLight("#ffb765", 26, 6, 0.95, 0.7, 1.7); flexo.position.set(...lampHead); flexo.target.position.set(-3.25, 0.6, -2.2); shadow(flexo, 1024, 0.01); flexo.shadow.camera.near = 0.12; scene.add(flexo, flexo.target);
  const crtLight = new THREE.PointLight("#ff9a2e", 2.4, 3.6, 1.7); crtLight.position.set(SCREEN.x, 1.14, -2.35); scene.add(crtLight);
  const ruthLight = new THREE.PointLight("#ffc47a", 3.4, 4.2, 1.6); ruthLight.position.set(-5.75, 1.25, 0.35); scene.add(ruthLight);
  const ruthCrt = new THREE.PointLight("#ff9a2e", 1.1, 2.6, 1.7); ruthCrt.position.set(-5.35, 1.15, 0.95); scene.add(ruthCrt);
  // apliques de pared
  const sconce = (x: number) => {
    k.add(rcyl(0.075, 0.075, 0.03), mat.metal, "#28322f", { p: [x, 3.08, -4.49], r: [Math.PI / 2, 0, 0] });
    k.add(tube([[x, 3.08, -4.47], [x, 3.3, -4.2], [x, 3.34, -3.95], [x, 3.2, -3.82]], 0.018, 18), mat.metal, "#28322f");
    k.add(turned([[0.2, 0], [0.19, 0.04], [0.09, 0.12], [0.04, 0.18], [0, 0.18]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, side: THREE.DoubleSide }), "#2f5a4a", { p: [x, 3.05, -3.82], r: [0.12, 0, 0] });
    bulb(0.06, [x, 3.07, -3.82], lampGlow);
    const l = new THREE.SpotLight("#ffbd74", 17, 7, 0.95, 0.9, 1.6); l.position.set(x, 3.0, -3.8); l.target.position.set(x, 1.0, -4.0); scene.add(l, l.target); return l;
  };
  const wallLights = [sconce(-1.75), sconce(0.55)];
  const floorLamp = new THREE.PointLight("#ffb163", 7, 5.5, 1.6); floorLamp.position.set(4.35, 1.45, 2.75); scene.add(floorLamp);
  const warm = [flexo, floorLamp, ruthLight, ...wallLights], warmBase = warm.map((l) => l.intensity);

  // haces de luna con polvo
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: "varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 u;varying vec3 w;uniform float t;void main(){float n=.75+.25*sin(w.x*3.+t*.3+w.y*2.)*sin(w.z*2.3-t*.2);float e=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x);gl_FragColor=vec4(vec3(.38,.56,1.)*.085*n*e*(1.-u.y)*smoothstep(0.,.06,u.y),1.);}",
  });
  const dir = new THREE.Vector3(6.5, -10, 13).normalize();
  for (const [x, w] of WIN) for (let i = 0; i < 6; i++) {
    const y = wy0 + 0.08 + (i / 5) * (wy1 - wy0 - 0.16), len = y / -dir.y, g = new THREE.BufferGeometry(), a = x - w / 2, b = x + w / 2, z = -4.5;
    g.setAttribute("position", new THREE.Float32BufferAttribute([a, y, z, b, y, z, b + dir.x * len, 0.02, z + dir.z * len, a + dir.x * len, 0.02, z + dir.z * len], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(g, beamMat); m.renderOrder = 5; dyn.add(m);
  }
  const ND = 520, dp = new Float32Array(ND * 3), ds = new Float32Array(ND);
  for (let i = 0; i < ND; i++) { dp.set([rnd(-6.8, 6.8), rnd(0.2, 3.5), rnd(-4.3, 4.3)], i * 3); ds[i] = rnd(0, 100); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3)); dg.setAttribute("s", new THREE.BufferAttribute(ds, 1));
  const dustMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 } },
    vertexShader: "attribute float s;uniform float t,px;varying float a;void main(){vec3 p=position+vec3(sin(t*.13+s)*.5,sin(t*.17+s*2.)*.35,cos(t*.11+s)*.5);a=.25+.75*pow(.5+.5*sin(t*.6+s*3.),3.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*34./-v.z;gl_Position=projectionMatrix*v;}",
    fragmentShader: "varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.66)*smoothstep(.5,.0,d)*a*.55,1.);}",
  });
  dyn.add(new THREE.Points(dg, dustMat));
  // lluvia sobre el jardín
  const NR = 1500, rp = new Float32Array(NR * 6), rs = new Float32Array(NR * 2), re = new Float32Array(NR * 2);
  for (let i = 0; i < NR; i++) { const back = i < NR * 0.72, x = back ? rnd(-9.6, 7.3) : rnd(-9.6, -7.4), z = back ? rnd(-8.3, -4.9) : rnd(-4.9, 4.8), s = rnd(0, 1); rp.set([x, 0, z, x, 0, z], i * 6); rs.set([s, s], i * 2); re.set([0, 1], i * 2); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3)); rg.setAttribute("s", new THREE.BufferAttribute(rs, 1)); rg.setAttribute("e", new THREE.BufferAttribute(re, 1));
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: "attribute float s,e;uniform float t;varying float a;void main(){float f=fract(s*7.3+t*(1.25+s*.4));float y=6.6-f*4.45;vec3 p=position;p.y=max(2.16,y+e*.24);p.x+=f*.18;a=smoothstep(0.,.35,f)*(.35+.65*e);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
    fragmentShader: "varying float a;void main(){gl_FragColor=vec4(.68,.8,1.,a*.36);}",
  });
  const rain = new THREE.LineSegments(rg, rainMat); rain.frustumCulled = false; dyn.add(rain);

  // ================================================================ lo que se puede tocar
  const spot = (id: string, label: string, stand: [number, number], look: V3, p: V3, sz: V3, cpos: V3, clook: V3, fov = 24) =>
    spots.push({ id, label, stand, look, box: { p, s: sz }, close: { pos: cpos, look: clook, fov } });
  spot("terminal", "Sentarse a la terminal", [-3.05, -1.78], [-3.05, 1.1, -3], [-3.2, 0.75, -2.9], [1.7, 1.5, 1.1], [-1.2, 2.3, 1.4], [-3.05, 1.0, -2.9]);
  spot("calendar", "Mirar el calendario", [-1.02, -3.75], [-1.02, 2.2, -4.5], [-1.0, 2.05, -4.4], [0.8, 1.3, 0.3], [1.9, 2.75, 1.6], [-1.05, 1.62, -4.2]);
  spot("chalk", "Mirar la pizarra", [1.45, -3.35], [1.5, 2, -4.5], [1.55, 2.02, -4.4], [2.3, 1.4, 0.3], [2.6, 2.6, 2.4], [1.55, 1.8, -4.3]);
  spot("printer", "Mirar la impresora", [3.4, 0.3], [3.55, 0.8, -0.6], [3.55, 0.7, -0.55], [1.1, 1.4, 0.8], [4.75, 2.35, 3.0], [3.3, 1.02, -0.6], 26);
  spot("tapes", "Mirar las cintas", [-5.85, -2.6], [-6.8, 1.1, -2.7], [-6.6, 1.1, -2.75], [0.8, 2.2, 1.8], [-1.6, 2.4, 0.4], [-6.3, 1.1, -2.7]);
  spot("poster", "Mirar el póster", [-6.4, -0.95], [-7, 2, -0.95], [-6.95, 2.1, -0.95], [0.2, 1.3, 1], [-2.2, 2.4, 1.6], [-6.8, 1.8, -0.95]);
  spot("ruth-terminal", "Mirar la mesa de Ruth", [-4.95, 2.0], [-5.9, 0.9, 1.3], [-5.9, 0.75, 1.15], [1.1, 1.5, 2.4], [-2.2, 2.2, 3.6], [-5.7, 0.95, 1.1]);
  spot("phone", "Contestar el teléfono", [-1.75, -1.95], [-2.05, 0.8, -2.62], [-2.05, 0.85, -2.65], [0.5, 0.5, 0.5], [-0.2, 1.9, 0.6], [-2.0, 0.95, -2.5], 20);
  spot("filing", "Mirar el archivador", [0.95, -3.4], [0.95, 0.7, -4.2], [1.55, 0.6, -4.14], [2.3, 1.2, 0.65], [3.0, 2.0, 0.6], [1.3, 0.8, -4.0]);
  spot("cork", "Mirar el corcho", [-4.55, -3.55], [-3.0, 2.1, -4.5], [-3.0, 2.12, -4.4], [2.4, 1.36, 0.2], [-2.4, 2.35, 0.4], [-3.0, 2.05, -4.4]);
  spot("vax", "Mirar la VAX", [3.9, -2.3], [VX, 1.1, VZ], [VX, 1, VZ], [3.15, 2, 1.15], [2.0, 2.3, 1.9], [VX - 0.3, 1.0, VZ]);
  spot("window", "Mirar por la ventana", [2.7, -2.75], [WIN[1][0], 3, -4.5], [WIN[1][0], (wy0 + wy1) / 2, -4.45], [WIN[1][1], wy1 - wy0, 0.3], [2.4, 1.9, 1.2], [WIN[1][0], 2.6, -4.5]);
  const marks: Record<string, Mark> = {
    samInicio: { p: [-0.7, 2.55], heading: 0.2 },
    samNoche: { p: [-1.2, 0.4], heading: -2.6 },
    ruth: { p: [-4.4, 0.75], heading: -1.2, gesture: "piensa" },
    ruthNoche: { p: [-1.75, -1.35], heading: -1.0 },
    kessler: { p: [0.75, -1.5], heading: 0.35, gesture: "" },
    puerta: { p: [-6.35, 3.7], heading: 1.57 },
  };

  scene.add(k.build(), dyn);

  const state = { alarm: 0, print: -1, printLen: 0.3, ring: 0, vax: 1, screen: [">"] as string[], calOpen: 0, calTarget: 0, billTaken: false, flicker: 0, dive: 0, offHook: false };
  let ledT = 0, scrT = 0, cur = false, lastScreen = "";

  return {
    spots, solid, marks, act, chair, cat, sheet, clue, bill, crtLight, rainMat, dustMat, state, warm,
    screenMesh: scr,
    setPrint(lines: string[]) { T.redraw(sheetTex, (c, w, h) => T.paintGreenbar(c, w, h, lines, true)); },
    /** Pone el cuarto como toca en esa misión: hora, luz, papeles que ya hay. `done` son las misiones resueltas. */
    setMission(_m: Mission, _done: number) { state.billTaken = _m.id !== "m1"; },
    /** Clava la pista de la misión en el corcho, con su texto. */
    async pinClue(_c: { title: string; text: string }) { clue.visible = true; },
    dispose() { scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose(); x.dispose(); } }); scene.clear(); },
    update(dt: number, t: number) {
      rainGlass.uniforms.t.value = beamMat.uniforms.t.value = dustMat.uniforms.t.value = rainMat.uniforms.t.value = t;
      reels.forEach((r, i) => (r.rotation.z -= dt * state.vax * (i % 2 ? 1.5 : 2.1) * (Math.sin(t * 0.6 + i * 2) > -0.4 ? 1 : 0.05)));
      ledT += dt * state.vax;
      if (ledT > 0.11) { ledT = 0; for (let i = 0; i < leds.length; i++) if (Math.random() < 0.14) ledMesh.setColorAt(i, col.set(ledCol[i]).multiplyScalar(Math.random() < 0.4 ? 3 : 0.07)); ledMesh.instanceColor!.needsUpdate = true; }
      scrT += dt; if (scrT > 0.5) { scrT = 0; cur = !cur; }
      const id = state.screen.join("\n") + cur;
      if (id !== lastScreen) { lastScreen = id; T.redraw(scrTex, (c, w, h) => T.paintScreen(c, w, h, state.screen, cur)); }
      state.flicker = Math.max(0, state.flicker - dt);
      warm.forEach((l, i) => (l.intensity = warmBase[i] * (state.flicker > 0 ? 0.35 + 0.65 * Math.round(Math.random()) : 1)));
      crtLight.intensity = (2.4 + Math.sin(t * 31) * 0.06) * (1 - state.dive) + state.alarm * 1.2;
      flexo.intensity = flexo.intensity * (1 - state.dive * 0.62);
      const g = scr.material; g.specularIntensity = 0.35 * (1 - state.dive);
      const br = Math.sin(t * 1.5); catBody.scale.set(1 + br * 0.012, 1 + br * 0.05, 1 + br * 0.012);
      secs.rotation.z = -Math.floor(t) * (Math.PI / 30);
      if (state.print >= 0) { state.print += dt; const tgt = Math.min(0.86, 0.12 + Math.floor(state.print * 9) * 0.045); if (tgt !== state.printLen) { state.printLen = tgt; setSheet(tgt); } }
      if (state.ring > 0) { handset.position.y = 0.835 + Math.abs(Math.sin(t * 42)) * 0.02 * state.ring; handset.rotation.z = Math.sin(t * 47) * 0.07 * state.ring; } else { handset.position.y = 0.835; handset.rotation.z = 0; }
      state.calOpen += (state.calTarget - state.calOpen) * Math.min(1, dt * 7); cal.rotation.x = -state.calOpen * 1.15;
      bill.visible = !state.billTaken;
    },
  };
}
export type World = ReturnType<typeof buildWorld>;
