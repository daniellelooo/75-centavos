// La obra común de las tres casas de los mentores: peana, jardín a ras de suelo, dos paredes con ventanas,
// escritorio con la terminal (en el mismo sitio que la del sótano), luces de tarde y polvo.
// Lo que hace distinta a cada casa está en casa-margarita, casa-gus y casa-rochy.
import * as THREE from "three";
import { Kit, loft, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Mark, Spot } from "../game/contracts";
import { SCREEN, type Box2, type World } from "./basement";
import { fichero, SITIO_FICHERO } from "./fichero";
import { jardin } from "./jardin";
import { LOOKS, luzDe } from "./looks";
import { taller } from "./taller";

export type Place = Pick<World, "spots" | "solid" | "marks" | "act" | "chair" | "cat" | "state" | "dustMat" | "fichero" | "update" | "dispose">;
export interface Ventana { x: number; w: number; y0: number; y1: number; persiana?: boolean }
export interface Obra {
  placa: string;
  /** Hasta dónde llega el cuarto por la derecha; de ahí al borde de la peana es calle o jardín. */
  x1: number;
  suelo: THREE.Texture;
  /** Textura de la pared, sus metros por repetición y el color del remate cortado. */
  pared: { tex: THREE.Texture; m: number; color: string; corte: string; rugoso?: number };
  marco: string; ventanas: Ventana[];
  mesa: { color: string; pata: string; w: number; cx: number };
  silla: string; flexo: string; carcasa?: [string, string];
  /** Cuánto pesa la luz de la calle: el garaje y el cuarto de Rochy son más oscuros. */
  dia: number;
}

const placaTex = (t: string) => T.canvasTex(1024, 96, (c) => { c.clearRect(0, 0, 1024, 96); c.fillStyle = "#2f1d0a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600 50px ${T.SERIF}`; c.fillText(t, 512, 50); });

export function casa(scene: THREE.Scene, act: number, o: Obra) {
  const L = LOOKS[act - 1], tt = taller(), { k, dyn, mat, image, glow, bulb } = tt, X1 = o.x1, H = 3.6;
  const spots: Spot[] = [], solid: Box2[] = [], ticks: ((dt: number, t: number) => void)[] = [];
  const block = (x: number, z: number, w: number, d: number) => solid.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]);
  solid.push([X1 - 0.02, -5, 8, 5]);

  // ---------------------------------------------------------------- peana, terreno y jardín
  k.add(rbox(18.2, 0.5, 14.4, 0.09, 4), mat.madera, "#5a3420", { p: [-1.1, -0.78, -1.6] });
  k.add(rbox(17.8, 0.1, 14, 0.04, 3), mat.madera, "#7a4a2c", { p: [-1.1, -0.5, -1.6] });
  k.add(rbox(4.3, 0.34, 0.03, 0.02), mat.metal, "#c79a45", { p: [4.4, -0.76, 5.61] });
  for (const s of [-1, 1]) k.add(turned([[0, 0], [0.028, 0], [0.02, 0.014], [0, 0.018]], 14), mat.metal, "#e8c57a", { p: [4.4 + s * 2.05, -0.76, 5.625], r: [Math.PI / 2, 0, 0] });
  image(placaTex(o.placa), 3.1, 0.29, [4.4, -0.76, 5.632], [0, 0, 0], { transparent: true, roughness: 0.4 });
  // el jardín del sótano está a la altura de la calle: aquí se baja hasta el suelo de la casa
  const t2 = taller(), fuera = jardin(act, t2); t2.dyn.add(t2.k.build()); t2.dyn.position.y = -2.19;
  for (const c of [...t2.dyn.children]) if (c instanceof THREE.Mesh && c.geometry instanceof THREE.CircleGeometry && c.geometry.parameters.radius > 50) dyn.add(c); // la mesa se queda donde estaba
  // el viento mete la lluvia y los copos por la pared: se apartan lo que llegan a volar
  t2.dyn.traverse((q) => { if (!(q instanceof THREE.LineSegments || q instanceof THREE.Points)) return; const p = q.geometry.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { if (p.getZ(i) > -4.9) p.setX(i, p.getX(i) - 0.72); else p.setZ(i, p.getZ(i) - 0.22); } });
  dyn.add(t2.dyn);
  k.add(new THREE.BoxGeometry(X1 + 7.7, 0.44, 9.7), mat.yeso, "#8c867b", { p: [(X1 + 0.35 - 7.35) / 2, -0.23, 0] });
  // franja de fuera, a la derecha
  { const w = 7.35 - X1 - 0.35, tex = T.strata(); tex.wrapS = THREE.RepeatWrapping; const g = new THREE.BoxGeometry(w, 0.45, 9.7), p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 6, 0.8 + p.getY(i) / 2.6); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.position.set(X1 + 0.35 + w / 2, -0.235, 0); m.receiveShadow = true; dyn.add(m); }
  k.add(rbox(0.3, 0.2, 9.5, 0.02), mat.yeso, "#b9b2a4", { p: [X1 + 0.17, 0.03, 0] }); // arranque del muro que se quitó para poder mirar

  // ---------------------------------------------------------------- suelo y paredes
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 + 7.02, 9.02), new THREE.MeshStandardMaterial({ map: o.suelo, roughness: 0.62 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((X1 - 7) / 2, 0.001, 0); floor.receiveShadow = true; dyn.add(floor);
  o.pared.tex.wrapS = o.pared.tex.wrapT = THREE.RepeatWrapping;
  const muro = new THREE.MeshStandardMaterial({ vertexColors: true, map: o.pared.tex, bumpMap: o.pared.tex, bumpScale: 0.7, roughness: o.pared.rugoso ?? 0.92 });
  const metros = (g: THREE.BufferGeometry) => { const p = g.getAttribute("position") as THREE.BufferAttribute, n = g.getAttribute("normal") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > 0.5 ? -p.getZ(i) : p.getX(i)) / o.pared.m, p.getY(i) / o.pared.m); return g; };
  const wall = new THREE.Shape([[-7.35, 0], [X1 + 0.35, 0], [X1 + 0.35, H], [-7.35, H]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (const { x, w, y0, y1 } of o.ventanas) wall.holes.push(new THREE.Path([[x - w / 2, y0], [x - w / 2, y1], [x + w / 2, y1], [x + w / 2, y0]].map(([a, b]) => new THREE.Vector2(a, b))));
  const wg = metros(new THREE.ExtrudeGeometry(wall, { depth: 0.35, bevelEnabled: false })); k.add(wg, muro, o.pared.color, { p: [0, 0, -4.85] });
  const lg = new THREE.BoxGeometry(0.35, H, 9.35); lg.translate(0, H / 2, 0); k.add(metros(lg), muro, o.pared.color, { p: [-7.175, 0, 0.175] });
  k.add(new THREE.BoxGeometry(X1 + 7.72, 0.05, 0.37), mat.yeso, o.pared.corte, { p: [(X1 - 7) / 2, H + 0.02, -4.675] }); k.add(new THREE.BoxGeometry(0.37, 0.05, 9.36), mat.yeso, o.pared.corte, { p: [-7.175, H + 0.02, 0.18] });
  k.add(new THREE.BoxGeometry(0.37, H, 0.012), mat.yeso, o.pared.corte, { p: [-7.175, H / 2, 4.857] }); k.add(new THREE.BoxGeometry(0.012, H, 0.37), mat.yeso, o.pared.corte, { p: [X1 + 0.357, H / 2, -4.675] });
  for (let y = 0.22; y < H; y += 0.42) { k.add(rbox(0.13, 0.05, 0.03, 0.006), mat.madera, "#c79a63", { p: [-7.175, y, 4.86] }); k.add(rbox(0.03, 0.05, 0.13, 0.006), mat.madera, "#c79a63", { p: [X1 + 0.36, y, -4.675] }); } // listones del tabique

  // ---------------------------------------------------------------- ventanas
  const glass = new THREE.MeshPhysicalMaterial({ color: "#a9c4dd", transparent: true, opacity: 0.14, roughness: 0.08, depthWrite: false });
  const mojado = L.clima === "lluvia" || L.clima === "tormenta", hielo = L.clima === "helada" || L.clima === "nieve", vs = "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}";
  const gotas = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 } }, vertexShader: vs,
    fragmentShader: `varying vec2 u;uniform float t;float h(float n){return fract(sin(n*91.7)*4731.3);}void main(){float a=0.;for(int i=0;i<3;i++){float k=22.+float(i)*13.;float c=floor(u.x*k);float s=h(c+float(i)*7.);float y=fract(u.y*.8+t*(.1+s*.3)+s*9.);float x=abs(fract(u.x*k)-.5+sin(u.y*18.+s*30.)*.12);a+=smoothstep(.24,.0,x)*smoothstep(.66,1.,y)*step(.5,s);}gl_FragColor=vec4(vec3(.66,.8,1.),a*.42);}` });
  const escarcha = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: vs,
    fragmentShader: `varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),q.x),q.y);}void main(){vec2 c=abs(fract(u*2.)-.5)*2.;float e=max(c.x,c.y)*.75+length(c)*.3+n(u*vec2(22.,20.))*.28+n(u*vec2(70.,60.))*.16;gl_FragColor=vec4(.86,.93,1.,smoothstep(.86,1.3,e)*.75);}` });
  for (const { x, w, y0, y1, persiana } of o.ventanas) {
    const cy = (y0 + y1) / 2, h = y1 - y0, c = o.marco;
    for (const s of [-1, 1]) { k.add(rbox(0.09, h + 0.2, 0.14, 0.015), mat.madera, c, { p: [x + s * (w / 2 + 0.03), cy, -4.5] }); k.add(rbox(w + 0.24, 0.09, 0.14, 0.015), mat.madera, c, { p: [x, cy + s * (h / 2 + 0.03), -4.5] }); }
    k.add(rbox(0.045, h, 0.07, 0.01), mat.madera, c, { p: [x, cy, -4.6] }); k.add(rbox(w, 0.055, 0.08, 0.01), mat.madera, c, { p: [x, cy, -4.6] }); k.add(rbox(w + 0.36, 0.06, 0.3, 0.02), mat.madera, c, { p: [x, y0 - 0.06, -4.4] });
    if (hielo) k.add(rbox(w + 0.1, act === 4 ? 0.12 : 0.03, 0.16, 0.014, 3), mat.mate, "#f2f7fc", { p: [x, y0 + 0.02, -4.76] });
    for (const m of [glass, ...(mojado ? [gotas] : []), ...(hielo ? [escarcha] : [])]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); g.position.set(x, cy, m === glass ? -4.62 : -4.61); dyn.add(g); }
    if (persiana) { // láminas casi cerradas, con una torcida
      k.add(rbox(w + 0.12, 0.09, 0.09, 0.015), mat.metal, "#d5d0c4", { p: [x, y1 + 0.02, -4.4] }); const n = Math.floor(h / 0.075);
      for (let i = 0; i < n; i++) k.add(rbox(w + 0.06, 0.072, 0.008, 0.003, 1), mat.pintura, i % 2 ? "#cfc8ba" : "#c6bfb1", { p: [x, y1 - 0.06 - i * 0.075, -4.4], r: [i > n - 5 ? 1.25 : 0.72, 0, i === 9 ? 0.05 : i === 10 ? -0.03 : 0] });
      for (const s of [-0.34, 0.34]) k.add(rcyl(0.004, 0.004, h, 0.001, 5), mat.mate, "#e9e4d8", { p: [x + s * w, y0, -4.36] }); k.add(rcyl(0.005, 0.005, 0.8, 0.001, 6), mat.mate, "#e9e4d8", { p: [x + w / 2 - 0.05, y1 - 0.85, -4.33] }); k.add(rcyl(0.016, 0.01, 0.05), mat.madera, "#b98a5a", { p: [x + w / 2 - 0.05, y1 - 0.9, -4.33] });
    }
  }

  // ---------------------------------------------------------------- terminal, teclado y silla
  const [clara, media] = o.carcasa ?? ["#d8ccb0", "#c2b596"];
  /** Monitor de fósforo con su teclado: el de los ejercicios va donde el del sótano. */
  const monitor = () => {
    k.add(rcyl(0.24, 0.17, 0.07), mat.plastico, media, { p: [0, 0, -0.08] });
    k.add(loft([{ y: -0.3, rx: 0.26, rz: 0.2, n: 7 }, { y: -0.28, rx: 0.3, rz: 0.23, n: 7 }, { y: 0, rx: 0.38, rz: 0.3, n: 9 }, { y: 0.05, rx: 0.385, rz: 0.305, n: 9 }], 14, 48), mat.plastico, media, { p: [0, 0.375, -0.08], r: [Math.PI / 2, 0, 0] });
    const W = 0.8, Q = 0.63, sw = SCREEN.w + 0.02, sh = SCREEN.h + 0.02;
    for (const s of [-1, 1]) { k.add(rbox(W, (Q - sh) / 2 + 0.012, 0.1, 0.03, 4), mat.plastico, clara, { p: [0, 0.385 + s * (Q / 2 - (Q - sh) / 4 + 0.006), 0.02] }); k.add(rbox((W - sw) / 2 + 0.004, Q, 0.1, 0.03, 4), mat.plastico, clara, { p: [s * (W / 2 - (W - sw) / 4), 0.385, 0.02] }); }
    k.add(rbox(W - 0.06, Q - 0.06, 0.02, 0.005), mat.mate, "#0d0906", { p: [0, 0.385, -0.015] }); k.add(rbox(0.13, 0.026, 0.01, 0.004), mat.metal, "#8c2f24", { p: [-0.28, 0.105, 0.072] });
    for (let i = 0; i < 6; i++) k.add(rbox(0.5, 0.008, 0.02, 0.003, 1), mat.plastico, "#8f8468", { p: [0, 0.69, -0.12 - i * 0.03] });
    for (const x of [0.22, 0.28]) k.add(rcyl(0.018, 0.016, 0.018, 0.004), mat.plastico, "#4a4438", { p: [x, 0.105, 0.068], r: [Math.PI / 2, 0, 0] });
  };
  const teclado = () => {
    k.add(rbox(0.72, 0.05, 0.27, 0.018, 3), mat.plastico, media, { p: [0, 0.032, 0], r: [0.07, 0, 0] });
    for (let r = 0; r < 4; r++) for (let c = 0; c < 16; c++) k.add(rbox(0.036, 0.022, 0.04, 0.007, 1), mat.plastico, c < 1 || c > 12 ? "#7c7462" : "#efe6cf", { p: [-0.305 + c * 0.0415 + r * 0.004, 0.065 - r * 0.0032, -0.085 + r * 0.047], r: [0.07, 0, 0] });
    k.add(rbox(0.3, 0.022, 0.04, 0.008, 1), mat.plastico, "#efe6cf", { p: [-0.03, 0.05, 0.103], r: [0.07, 0, 0] });
  };
  const curva = () => { const g = new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 20, 14), p = g.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setZ(i, 0.022 * (1 - (p.getX(i) / 0.3) ** 2 * 0.5 - (p.getY(i) / 0.222) ** 2 * 0.5)); g.computeVertexNormals(); return g; };
  const crt = (tex: THREE.Texture, p: V3, ry = 0) => { const m = new THREE.Mesh(curva(), new THREE.MeshPhysicalMaterial({ color: "#050302", emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 1.7, roughness: 0.55, clearcoat: 0, specularIntensity: 0.35 })); m.position.set(...p); m.rotation.y = ry; dyn.add(m); return m; };
  const { w: mw, cx } = o.mesa;
  k.at({ p: [cx, 0, -2.95] }, () => {
    k.add(rbox(mw, 0.07, 1.02, 0.025, 3), mat.madera, o.mesa.color, { p: [0, 0.68, 0] }); k.add(rbox(mw - 0.1, 0.09, 0.9, 0.01), mat.madera, o.mesa.pata, { p: [0, 0.6, 0] });
  });
  k.at({ p: [SCREEN.x, 0.715, -2.95] }, monitor); k.at({ p: [SCREEN.x, 0.715, -2.63] }, teclado);
  block(cx, -3.1, mw + 0.1, 1.45); const fich = fichero(tt, SITIO_FICHERO);
  const scrTex = T.canvasTex(720, 533, (c) => T.paintScreen(c, 720, 533, [">"], true)), scr = crt(scrTex, [SCREEN.x, SCREEN.y - 0.035, SCREEN.z - 0.022]);
  const chair = new THREE.Group(), ck = new Kit();
  if (o.silla === "madera") { // silla de cocina con cojín
    ck.add(rbox(0.46, 0.045, 0.44, 0.02, 3), mat.madera, "#a9713f", { p: [0, 0.42, 0] }); ck.add(rbox(0.42, 0.055, 0.4, 0.027, 4), mat.mate, "#c96f8a", { p: [0, 0.465, 0] });
    for (const a of [-1, 1]) { ck.add(tube([[a * 0.19, 0.42, -0.17], [a * 0.215, 0, -0.2]], 0.02, 5), mat.madera, "#8a5a30"); ck.add(tube([[a * 0.215, 0, 0.23], [a * 0.19, 0.42, 0.18], [a * 0.19, 0.7, 0.22], [a * 0.18, 0.93, 0.27]], 0.02, 14), mat.madera, "#8a5a30"); ck.add(tube([[a * 0.07, 0.44, 0.19], [a * 0.075, 0.88, 0.255]], 0.012, 6), mat.madera, "#a9713f"); }
    for (const [y, h, z] of [[0.9, 0.09, 0.26], [0.2, 0.025, 0.21]]) ck.add(rbox(0.4, h, 0.028, 0.012), mat.madera, "#a9713f", { p: [0, y, z] });
  } else {
    ck.add(loft([{ y: 0, rx: 0.19, rz: 0.18, n: 3 }, { y: 0.015, rx: 0.23, rz: 0.22, n: 3 }, { y: 0.06, rx: 0.235, rz: 0.225, n: 3 }, { y: 0.085, rx: 0.2, rz: 0.19, n: 3 }, { y: 0.088, rx: 0.001, rz: 0.001 }], 14, 32), mat.mate, o.silla, { p: [0, 0.4, 0] });
    ck.add(loft([{ y: 0, rx: 0.15, rz: 0.02, n: 3 }, { y: 0.03, rx: 0.19, rz: 0.035, n: 3 }, { y: 0.2, rx: 0.2, rz: 0.035, cz: 0.02, n: 3 }, { y: 0.27, rx: 0.17, rz: 0.03, cz: 0.03, n: 3 }, { y: 0.285, rx: 0.02, rz: 0.004, cz: 0.03 }], 16, 28), mat.mate, o.silla, { p: [0, 0.6, 0.24] });
    ck.add(tube([[0, 0.38, 0.05], [0, 0.4, 0.26], [0, 0.56, 0.3], [0, 0.74, 0.3]], 0.016, 14), mat.metal, "#a7a294"); ck.add(rcyl(0.026, 0.03, 0.32), mat.metal, "#a7a294", { p: [0, 0.1, 0] });
    for (let i = 0; i < 5; i++) { const a = i * 1.2566; ck.add(tube([[0, 0.12, 0], [Math.cos(a) * 0.14, 0.095, Math.sin(a) * 0.14], [Math.cos(a) * 0.25, 0.06, Math.sin(a) * 0.25]], 0.017, 8), mat.metal, "#8b867a"); ck.add(new THREE.SphereGeometry(0.03, 12, 10), mat.pintura, "#241d18", { p: [Math.cos(a) * 0.25, 0.03, Math.sin(a) * 0.25] }); }
  }
  chair.add(ck.build()); chair.position.set(SCREEN.x, 0, -1.82); chair.rotation.y = 0.5; dyn.add(chair);
  // flexo
  const lh: V3 = [-3.78, 1.42, -2.72], doble = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, side: THREE.DoubleSide });
  k.add(rcyl(0.13, 0.11, 0.045), mat.pintura, o.flexo, { p: [-4.08, 0.715, -3.22] });
  k.add(tube([[-4.08, 0.75, -3.22], [-4.14, 1.0, -3.25], [-4.2, 1.24, -3.28]], 0.014, 8), mat.metal, "#c9c2b0"); k.add(tube([[-4.2, 1.24, -3.28], [-4.02, 1.42, -3.02], [-3.84, 1.55, -2.78]], 0.014, 10), mat.metal, "#c9c2b0");
  k.add(new THREE.SphereGeometry(0.03, 14, 10), mat.pintura, o.flexo, { p: [-4.2, 1.24, -3.28] }); k.add(turned([[0.155, 0], [0.15, 0.03], [0.09, 0.13], [0.045, 0.19], [0.035, 0.23], [0, 0.235]]), doble, o.flexo, { p: lh, r: [-0.3, 0, -0.25] });
  bulb(0.055, [lh[0], lh[1] + 0.04, lh[2]], glow("#ffd08a", 4.5));

  // ---------------------------------------------------------------- luces: las 17:30 de ese mes
  const z = luzDe(act, "dia", "17:30"), sombra = (l: THREE.DirectionalLight | THREE.SpotLight, n: number, b: number) => { l.castShadow = true; l.shadow.mapSize.set(n, n); l.shadow.normalBias = b; l.shadow.bias = -0.0002; l.shadow.radius = 4; };
  const hemi = new THREE.HemisphereLight(z.hemi.sky, z.hemi.ground, z.hemi.i * o.dia); scene.add(hemi);
  // más baja que en el sótano: la ventana es de cuerpo entero y el sol de la tarde barre el suelo
  const sol = new THREE.DirectionalLight(z.dir.color, z.dir.i * (0.5 + o.dia * 0.5)); sol.position.set(9, 8.2, -11); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 34 }); sombra(sol, 2048, 0.03); sol.shadow.camera.layers.enable(1); scene.add(sol, sol.target);
  const tapa = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  for (const [w, h, d, x, y, q] of [[X1 + 7.8, 0.1, 9.8, (X1 - 7) / 2, H + 0.12, 0], [0.1, H, 9.8, X1 + 0.3, H / 2, 0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tapa); m.position.set(x, y, q); m.castShadow = true; m.layers.set(1); dyn.add(m); }
  const vitrina = new THREE.SpotLight(z.key.color, z.key.i * o.dia, 34, 0.5, 0.8, 1.6); vitrina.position.set(8.5, 13.5, 9); vitrina.target.position.set(-1.2, 0, -0.6); sombra(vitrina, 2048, 0.025); vitrina.shadow.camera.near = 6; scene.add(vitrina, vitrina.target);
  const flexo = new THREE.SpotLight("#ffb765", 21, 6, 0.95, 0.7, 1.7); flexo.position.set(...lh); flexo.target.position.set(-3.25, 0.6, -2.2); sombra(flexo, 1024, 0.01); flexo.shadow.camera.near = 0.12; scene.add(flexo, flexo.target);
  const crtLight = new THREE.PointLight("#ff9a2e", 2.0, 3.6, 1.7); crtLight.position.set(SCREEN.x, 1.14, -2.35); scene.add(crtLight);
  /** Lámpara de la casa: bombilla visible más su luz, sin sombra. */
  const lampara = (p: V3, i: number, dist = 5, color = "#ffb163", r = 0.055) => { if (r) bulb(r, p, glow("#ffd08a", 4)); const l = new THREE.PointLight(color, i, dist, 1.6); l.position.set(p[0], p[1] - 0.12, p[2] + 0.12); scene.add(l); return l; };

  // haces de sol con polvo
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new THREE.Color(z.haz.color).multiplyScalar(z.haz.i * 0.62) } },
    vertexShader: "varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 u;varying vec3 w;uniform float t;uniform vec3 c;void main(){float n=.75+.25*sin(w.x*3.+t*.3+w.y*2.)*sin(w.z*2.3-t*.2);float e=smoothstep(0.,.3,u.x)*smoothstep(1.,.7,u.x);gl_FragColor=vec4(c*.07*n*e*(1.-u.y)*smoothstep(0.,.06,u.y),1.);}",
  });
  const dir = sol.position.clone().negate().normalize();
  for (const { x, w, y0, y1, persiana } of o.ventanas) for (let i = 0; i < 6; i++) {
    if (persiana && i > 1) break;
    const y = y0 + 0.08 + (i / 5) * (y1 - y0 - 0.16), len = y / -dir.y, a = x - w / 2, b = x + w / 2, q = -4.5, g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([a, y, q, b, y, q, b + dir.x * len, 0.02, q + dir.z * len, a + dir.x * len, 0.02, q + dir.z * len], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(g, beamMat); m.renderOrder = 5; m.frustumCulled = false; dyn.add(m);
  }
  const ND = 420, dp = new Float32Array(ND * 3), ds = new Float32Array(ND); for (let i = 0; i < ND; i++) { dp.set([rnd(-6.8, X1 - 0.2), rnd(0.2, 3.4), rnd(-4.3, 4.3)], i * 3); ds[i] = rnd(0, 100); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3)); dg.setAttribute("s", new THREE.BufferAttribute(ds, 1));
  const dustMat: World["dustMat"] = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, px: { value: 1 }, q: { value: z.polvo } },
    vertexShader: "attribute float s;uniform float t,px;varying float a;void main(){vec3 p=position+vec3(sin(t*.13+s)*.5,sin(t*.17+s*2.)*.35,cos(t*.11+s)*.5);a=.25+.75*pow(.5+.5*sin(t*.6+s*3.),3.);vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=px*34./-v.z;gl_Position=projectionMatrix*v;}",
    fragmentShader: "varying float a;uniform float q;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.86,.66)*smoothstep(.5,.0,d)*a*.5*q,1.);}",
  }) as World["dustMat"];
  dyn.add(new THREE.Points(dg, dustMat));
  scene.environmentIntensity = z.env * (0.5 + o.dia * 0.5); scene.background = new THREE.Color(z.cielo[1]); fuera.light(z);

  // ---------------------------------------------------------------- piezas que se repiten entre casas
  /** Puerta de madera en la pared izquierda. */
  const puerta = (zz: number, hoja: string, marco: string) => {
    k.add(rbox(0.1, 2.35, 1.2, 0.02), mat.madera, marco, { p: [-6.97, 1.17, zz] }); k.add(rbox(0.12, 2.2, 1.0, 0.02), mat.madera, hoja, { p: [-6.95, 1.1, zz] });
    for (const [y, h] of [[0.5, 0.62], [1.5, 1.0]]) for (const s of [-1, 1]) k.add(rbox(0.14, h, 0.36, 0.03), mat.madera, marco, { p: [-6.947, y, zz + s * 0.23] });
    k.add(new THREE.SphereGeometry(0.045, 16, 12), mat.metal, "#d9a63a", { p: [-6.84, 1.06, zz - 0.4] });
  };
  /** Planta de hojas anchas en su maceta. */
  const planta = (p: V3, e: number, hojas: number, maceta: string, tipo: "ancha" | "helecho" | "cactus" = "ancha") => k.at({ p, s: e }, () => {
    k.add(turned([[0, 0], [0.15, 0], [0.19, 0.3], [0.215, 0.3], [0.215, 0.36], [0.18, 0.36], [0.175, 0.3], [0, 0.3]], 26), mat.pintura, maceta); k.add(new THREE.CircleGeometry(0.175, 20), mat.mate, "#3a2618", { p: [0, 0.325, 0], r: [-Math.PI / 2, 0, 0] });
    if (tipo === "cactus") { k.add(loft([{ y: 0.3, rx: 0.07, rz: 0.07 }, { y: 0.5, rx: 0.1, rz: 0.1 }, { y: 0.85, rx: 0.095, rz: 0.095 }, { y: 1.0, rx: 0.01, rz: 0.01 }], 18, 20), mat.mate, "#4f8a4a"); for (const s of [-1, 1]) k.add(tube([[0, 0.55 + s * 0.05, 0], [s * 0.17, 0.58 + s * 0.05, 0], [s * 0.19, 0.78 + s * 0.05, 0]], 0.045, 12, 10), mat.mate, "#5a9654"); return; }
    for (let i = 0; i < hojas; i++) {
      const a = i * 2.4, q = i / hojas, alto = tipo === "helecho" ? 0.35 + q * 0.3 : 0.45 + q * 0.75, fuera = (tipo === "helecho" ? 0.5 : 0.36) * (1.15 - q * 0.7), px = Math.cos(a), pz = Math.sin(a), c = ["#3f7a42", "#4f8f4a", "#35683a", "#5fa055"][i % 4];
      k.add(tube([[px * 0.03, 0.31, pz * 0.03], [px * fuera * 0.4, 0.31 + alto * 0.7, pz * fuera * 0.4], [px * fuera, 0.31 + alto * (tipo === "helecho" ? 0.75 : 1), pz * fuera]], 0.009, 8, 5), mat.mate, "#4b6a38");
      if (tipo === "helecho") for (let j = 2; j < 9; j++) { const t = j / 9, ww = 0.1 * Math.sin(t * 3) + 0.02; k.add(loft([{ y: -ww, rx: 0.001, rz: 0.002 }, { y: 0, rx: 0.02, rz: 0.004 }, { y: ww, rx: 0.001, rz: 0.002 }], 5, 6), mat.mate, c, { p: [px * fuera * t, 0.31 + alto * (t < 0.4 ? t * 1.75 : 0.7 + (t - 0.4) * 0.09), pz * fuera * t], r: [Math.PI / 2, 0, a] }); }
      else k.add(loft([{ y: 0, rx: 0.006, rz: 0.004 }, { y: 0.1, rx: 0.085, rz: 0.007, cz: 0.01 }, { y: 0.22, rx: 0.085, rz: 0.007, cz: 0.035 }, { y: 0.36, rx: 0.002, rz: 0.002, cz: 0.1 }], 12, 12), mat.pintura, c, { p: [px * fuera, 0.31 + alto - 0.02, pz * fuera], r: [0.7 + (1 - q) * 0.75, Math.PI / 2 - a, 0] });
    }
  });
  /** Fila de libros de canto a lo largo de x. */
  const libros = (p: V3, largo: number, alto: number, colores: string[], hueco = 0.12) => { let x = 0; while (x < largo - 0.05) { const w = rnd(0.028, 0.062), h = alto * rnd(0.72, 0.98), q = rnd() < 0.08 ? 0.16 : 0; if (rnd() < hueco) { x += w * 1.6; continue; } k.add(rbox(w, h, 0.2, 0.006), mat.pintura, colores[(rnd() * colores.length) | 0], { p: [p[0] + x + w / 2, p[1] + h / 2, p[2]], r: [0, 0, q] }); if (h > alto * 0.8) k.add(rbox(w * 0.72, 0.018, 0.202, 0.002, 1), mat.metal, "#d9b25a", { p: [p[0] + x + w / 2, p[1] + h * 0.8, p[2]], r: [0, 0, q] }); x += w + q * 0.25 + 0.003; } };
  /** Lámina en su marco, en la pared del fondo o en la izquierda. */
  const cuadro = (p: V3, w: number, h: number, marco: string, draw: (c: T.Ctx, w: number, h: number) => void, izq = false) => { const E = Math.round(420 / Math.max(w, h)), cw = Math.round(w * E), ch = Math.round(h * E); k.at({ p, r: [0, izq ? Math.PI / 2 : 0, 0] }, () => { for (const s of [-1, 1]) { k.add(rbox(w + 0.1, 0.055, 0.05, 0.012), mat.madera, marco, { p: [0, s * (h / 2 + 0.02), 0] }); k.add(rbox(0.055, h + 0.1, 0.05, 0.012), mat.madera, marco, { p: [s * (w / 2 + 0.02), 0, 0] }); } }); image(T.canvasTex(cw, ch, (c) => draw(c, cw, ch)), w, h, izq ? [p[0] + 0.012, p[1], p[2]] : [p[0], p[1], p[2] + 0.012], [0, izq ? Math.PI / 2 : 0, 0]); };
  /** Reloj de pared parado a las cinco y media. */
  const reloj = (p: V3, marco: string) => { k.add(rcyl(0.25, 0.25, 0.07, 0.02, 36), mat.madera, marco, { p: [p[0], p[1], p[2] - 0.05], r: [Math.PI / 2, 0, 0] }); image(T.canvasTex(256, 256, (c) => { c.fillStyle = "#f7efdb"; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.strokeStyle = "#2c2a33"; c.lineCap = "round"; for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 6); c.lineWidth = i % 3 ? 5 : 11; c.beginPath(); c.moveTo(0, -112); c.lineTo(0, -92); c.stroke(); c.restore(); } for (const [a, l, w] of [[5.5 / 12, 56, 11], [0.5, 86, 7]]) { c.lineWidth = w; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a * 6.283) * l, 128 - Math.cos(a * 6.283) * l); c.stroke(); } }), 0.41, 0.41, [p[0], p[1], p[2] + 0.025], [0, 0, 0], { transparent: true }); };
  /** Hierba suelta para la franja de fuera. */
  const hierba = (n: number, x0: number, x1: number, z0: number, z1: number, libre: (x: number, z: number) => boolean = () => true) => {
    const b = new THREE.ConeGeometry(0.016, 0.16, 4, 1); b.translate(0, 0.07, 0); const g = new THREE.InstancedMesh(b, new THREE.MeshStandardMaterial({ roughness: 0.9 }), n), mx = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), [hh, ss, li] = L.hierba;
    for (let i = 0; i < n; i++) { const x = rnd(x0, x1), zz = rnd(z0, z1); mx.compose(new THREE.Vector3(x, libre(x, zz) ? -0.03 : -0.4, zz), q.setFromEuler(new THREE.Euler(rnd(-0.4, 0.4), rnd(0, 6), rnd(-0.4, 0.4))), new THREE.Vector3(1.1, rnd(0.6, 1.4) * (act === 4 ? 0.6 : 1), 1.1)); g.setMatrixAt(i, mx); g.setColorAt(i, c.setHSL(hh + rnd(-0.045, 0.045), ss + rnd(-0.08, 0.08), li * rnd(0.75, 1.2))); }
    g.receiveShadow = true; dyn.add(g);
    k.add(new THREE.BoxGeometry(x1 - x0, 0.02, z1 - z0), mat.mate, act === 4 ? "#dfe9f4" : act === 3 ? "#5d624f" : act === 2 ? "#5a5228" : "#3a5524", { p: [(x0 + x1) / 2, -0.012, (z0 + z1) / 2] });
  };
  const spot = (id: string, label: string, stand: [number, number], look: V3, p: V3, sz: V3, cpos: V3, clook: V3, fov = 26) => spots.push({ id, label, stand, look, box: { p, s: sz }, close: { pos: cpos, look: clook, fov } });
  spot("terminal", "Sentarse a la terminal", [-3.05, -1.78], [-3.05, 1.1, -3], [-3.2, 0.75, -2.9], [1.5, 1.5, 1.1], [-0.75, 1.75, -3.65], [-3.0, 1.0, -2.35], 26);
  const cat = new THREE.Group(); cat.position.set(99, 0, 99); // Byte vive en el laboratorio

  return {
    ...tt, act, L, X1, spots, block, spot, ticks, monitor, teclado, crt, lampara, puerta, planta, libros, cuadro, reloj, hierba, doble, luz: z,
    /** Cierra la obra: funde las piezas y devuelve lo que el director espera de un decorado. */
    fin(marks: Record<string, Mark>): Place {
      scene.add(k.build(), dyn);
      const state: World["state"] = { alarm: 0, print: -1, printLen: 0.3, ring: 0, vax: 1, screen: [">"], calOpen: 0, calTarget: 0, billTaken: false, flicker: 0, dive: 0, offHook: false, flash: 0, cerca: 0 };
      let scrT = 0, cur = false, last = "", flash = 0, prox = 5;
      const dirI = sol.intensity, hemiI = hemi.intensity;
      return {
        spots, solid, marks: { samInicio: { p: [-0.7, 2.55], heading: 0.2 }, ...marks }, act, chair, cat: cat as unknown as World["cat"], state, dustMat, fichero: fich,
        dispose() { scene.traverse((q) => { if ((q as THREE.Light).isLight || (q as THREE.InstancedMesh).isInstancedMesh) (q as THREE.Light).dispose(); const m = q as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture) v.dispose(); x.dispose(); } }); scene.clear(); },
        update(dt, t) {
          gotas.uniforms.t.value = beamMat.uniforms.t.value = dustMat.uniforms.t.value = t;
          if (L.clima === "tormenta") { prox -= dt; if (prox < 0) { prox = 7 + Math.random() * 9; flash = 0.6; } } flash *= Math.exp(-dt * 9); state.flash = flash; sol.intensity = dirI + flash * 14; hemi.intensity = hemiI + flash;
          fuera.update(t, flash); for (const f of ticks) f(dt, t);
          scrT += dt; if (scrT > 0.5) { scrT = 0; cur = !cur; } const id = state.screen.join("\n") + cur; if (id !== last) { last = id; T.redraw(scrTex, (c, w, h) => T.paintScreen(c, w, h, state.screen, cur)); }
          fich.update(dt); crtLight.position.set(SCREEN.x + fich.activo * 0.5, 1.14 + fich.activo * 0.06, -2.35 + fich.activo * 0.2);
          crtLight.intensity = (2.0 + Math.sin(t * 31) * 0.05) * (1 - state.dive) + state.alarm * 1.2 + fich.activo * 0.3; flexo.intensity = 21 * (1 - state.dive * 0.62) * (1 - state.cerca * 0.7); scr.material.specularIntensity = 0.35 * (1 - state.dive);
        },
      };
    },
  };
}
export type Casa = ReturnType<typeof casa>;
