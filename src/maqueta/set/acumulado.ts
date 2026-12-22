// Lo que cambia en el cuarto de un acto a otro: lo que se amontona y lo que trae cada estación.
import * as THREE from "three";
import { loft, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Luz } from "./looks";
import type { Taller } from "./taller";

/** Mapa del Atlántico pintado a mano, con chinchetas en los dos sitios que ya se conocen. */
const mapa = () => T.canvasTex(1200, 720, (c) => {
  c.fillStyle = "#a9c8cc"; c.fillRect(0, 0, 1200, 720); c.strokeStyle = "rgba(40,80,100,.22)"; c.lineWidth = 2;
  for (let x = 60; x < 1200; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 720); c.stroke(); } for (let y = 40; y < 720; y += 80) { c.beginPath(); c.moveTo(0, y); c.lineTo(1200, y); c.stroke(); }
  const tierra = (col: string, p: number[][]) => { c.fillStyle = col; c.strokeStyle = "#5f5238"; c.lineWidth = 4; c.lineJoin = "round"; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.stroke(); };
  tierra("#e3c988", [[60, 90], [150, 60], [260, 80], [330, 60], [420, 90], [470, 150], [540, 190], [500, 230], [450, 240], [430, 290], [400, 330], [385, 385], [360, 370], [310, 380], [290, 430], [330, 460], [370, 490], [350, 500], [280, 470], [210, 410], [170, 340], [130, 290], [110, 220], [70, 160]]);
  tierra("#e9d9a4", [[520, 50], [620, 30], [660, 70], [610, 130], [560, 140]]);
  tierra("#cfd79a", [[380, 500], [450, 490], [520, 540], [570, 590], [540, 660], [500, 720], [420, 720], [400, 620], [360, 560]]);
  tierra("#e6b98a", [[830, 330], [790, 290], [800, 250], [850, 240], [845, 200], [890, 190], [900, 140], [950, 90], [1000, 70], [1020, 120], [1000, 170], [1060, 160], [1200, 120], [1200, 300], [1120, 290], [1080, 330], [1040, 290], [1020, 330], [960, 280], [900, 300]]);
  tierra("#e6b98a", [[800, 200], [790, 150], [820, 130], [840, 190]]); tierra("#dcc07a", [[800, 360], [920, 340], [1000, 380], [1090, 380], [1150, 500], [1100, 580], [1060, 720], [960, 720], [940, 580], [820, 550], [770, 460]]);
  for (const [x, y] of [[126, 262], [420, 268]]) { c.fillStyle = "#b5231b"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.strokeStyle = "#b5231b"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 27, 0, 7); c.stroke(); }
  c.strokeStyle = "#6b4228"; c.lineWidth = 16; c.strokeRect(8, 8, 1184, 704); c.strokeStyle = "rgba(90,60,30,.2)"; c.lineWidth = 3; for (const x of [400, 800]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 720); c.stroke(); }
});

export function acumulado(act: number, t: Taller, block: (x: number, z: number, w: number, d: number) => void) {
  const { k, dyn, mat, image, glow, vaso, papers, listado, books, caja } = t;
  const vivos: ((dt: number, t: number) => void)[] = [], luz: ((z: Luz) => void)[] = [];
  const desde = (n: number, f: () => void) => { if (act >= n) f(); }, solo = (n: number[], f: () => void) => { if (n.includes(act)) f(); };
  const pila = (x: number, z: number, h: number, ry: number) => { listado([x, 0, z], h, ry); block(x, z, 0.52, 0.4); };

  // ------------------------------------------------ montones que crecen
  pila(4.52, -0.72, 0.1 + act * 0.09, 0.12);
  desde(2, () => { listado([-2.4, 0.715, -3.2], 0.04 + act * 0.035, 0.05); caja([-5.4, 0, -4.05], 0.62, 0.42, 0.5, 0.06, act < 4); block(-5.4, -4.05, 0.66, 0.56); caja([4.32, 1.975, -3.8], 0.7, 0.34, 0.5, -0.12); papers([-5.75, 0.72, 0.45], 8); pila(0.14, -4.1, 0.1 + (act - 1) * 0.11, 0.06); });
  desde(3, () => {
    vaso([-3.93, 0.715, -2.6]); vaso([-4.12, 0.715, -2.68]); vaso([-4.02, 0.715, -2.85]); vaso([-3.78, 0.715, -3.3]); vaso([-1.86, 0.715, -2.95]);
    papers([-3.62, 0.72, -3.12], 7); pila(-2.15, 4.12, 0.32, 0.1); pila(1.3, 4.1, 0.46, -0.08); vaso([-5.5, 0.715, 1.95]); vaso([-5.62, 0.715, 2.08]); vaso([1.18, 1.19, -3.95]);
    vaso([6.28, 0.865, 0.02]); vaso([6.12, 0.865, 1.15], true); vaso([-3.4, 0.58, 3.35]); vaso([1.42, 0.46, 4.12]);
    for (let i = 0; i < 9; i++) k.add(new THREE.IcosahedronGeometry(0.056, 0), mat.mate, "#f1e8d2", { p: [-1.3 + rnd(-0.5, 0.7), 0.05, -2.2 + rnd(-0.1, 0.5)], r: [rnd(0, 3), rnd(0, 3), 0] });
    k.add(tube([[4.2, 0.02, -3.1], [3.0, 0.02, -2.0], [1.4, 0.02, -2.2], [0.3, 0.02, -1.6], [-1.2, 0.02, -1.95], [-1.75, 0.02, -2.5]], 0.018, 70, 7), mat.pintura, "#c99a3a");
  });
  desde(4, () => { caja([-5.42, 0.42, -4.06], 0.54, 0.36, 0.44, -0.12, true); caja([6.35, 1.975, -3.85], 0.62, 0.3, 0.46, 0.16); caja([5.15, 0, 4.1], 0.6, 0.4, 0.46, 0.1); block(5.15, 4.1, 0.64, 0.5); listado([1.9, 1.19, -4.12], 0.24, 0.1); books([-6.15, 0.715, 1.95], 5, 0.4); });
  desde(5, () => { pila(1.94, 4.12, 0.62, 0.13); listado([5.4, 1.975, -3.8], 0.26, 0.05); vaso([-3.1, 0.58, 3.5]); vaso([4.35, 1.975 + 0.34, -3.7]); papers([0.72, 1.37, -4.1], 9); });
  desde(6, () => { caja([5.13, 0.4, 4.1], 0.52, 0.32, 0.42, -0.14); });
  // notas pegadas al marco del monitor
  for (let i = 0; i < Math.min(6, act + 1); i++) k.add(rbox(0.07, 0.07, 0.002, 0.0005, 1), mat.mate, ["#f3d95a", "#f3d95a", "#f0a6b4", "#a9d8c0"][i % 4], { p: [-3.05 + (i % 2 ? 0.365 : -0.365), 1.345 - Math.floor(i / 2) * 0.1, -2.876], r: [0.05, 0, rnd(-0.12, 0.12)] });

  // ------------------------------------------------ pared de Ruth
  if (act < 5) {
    k.add(rbox(0.26, 0.04, 1.5, 0.01), mat.madera, "#8a5a38", { p: [-6.84, 1.95, 1.15] }); for (const z of [0.6, 1.7]) k.add(rbox(0.2, 0.14, 0.03, 0.01), mat.metal, "#28322f", { p: [-6.88, 1.86, z] });
    for (let i = 0; i < 6 + act; i++) { const h = rnd(0.28, 0.34); k.add(rbox(0.21, h, 0.075, 0.008), mat.pintura, ["#24506b", "#8c2f24", "#d9a63a", "#3d5d45", "#e9dfc8"][(rnd() * 5) | 0], { p: [-6.84, 1.97 + h / 2, 0.5 + i * 0.086], r: [i === 5 + act ? 0.14 : 0, 0, 0] }); k.add(rbox(0.004, 0.1, 0.045, 0.001, 1), mat.mate, "#f5ecd6", { p: [-6.733, 2.12, 0.5 + i * 0.086] }); }
  } else { image(mapa(), 2.1, 1.26, [-6.97, 2.2, 1.15], [0, Math.PI / 2, 0]); for (const z of [0.12, 2.18]) for (const y of [2.8, 1.6]) k.add(new THREE.SphereGeometry(0.022, 10, 8), mat.loza, "#c0261f", { p: [-6.955, y, z] }); image(mapa(), 1.15, 0.69, [-2.8, 0.592, 3.12], [-Math.PI / 2, 0, 0.1]); }

  // ------------------------------------------------ septiembre
  solo([2], () => {
    k.add(turned([[0, 0], [0.08, 0], [0.16, 0.06], [0.17, 0.075], [0.15, 0.065], [0, 0.02]]), mat.loza, "#e9dfc8", { p: [-2.35, 0.58, 3.4] });
    for (const [x, z, c] of [[0, 0, "#b5332c"], [0.07, 0.04, "#c9772e"], [-0.06, 0.05, "#b5332c"], [0.01, -0.07, "#8c2f24"]] as [number, number, string][]) k.add(new THREE.SphereGeometry(0.047, 16, 12), mat.loza, c, { p: [-2.35 + x, 0.66, 3.4 + z] });
    for (let i = 0; i < 26; i++) k.add(new THREE.CircleGeometry(rnd(0.03, 0.05), 5), mat.mate, ["#c4622a", "#d98a32", "#a8452a"][i % 3], { p: [-6.4 + rnd(0, 1.9) * rnd(), 0.012 + i * 0.0006, 3.35 + rnd(-0.7, 0.9)], r: [-1.57 + rnd(-0.12, 0.12), 0, rnd(0, 6)] });
  });
  // ------------------------------------------------ diciembre
  solo([3], () => {
    const col = ["#ff4a30", "#ffb52e", "#3fd07a", "#4d9bff", "#ff7ac0"], pts: V3[] = [], wire = (a: V3, b: V3) => { const n: V3[] = []; for (let i = 0; i <= 8; i++) { const u = i / 8; n.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * 0.2, a[2] + (b[2] - a[2]) * u]); } k.add(tube(n, 0.007, 24, 5), mat.pintura, "#1e3d2a"); for (let i = 0; i < 8; i++) pts.push([n[i][0], n[i][1] - 0.03, n[i][2]]); };
    for (let i = 0; i < 11; i++) wire([-6.72 + i * 1.22, 3.56, -4.17], [-6.72 + (i + 1) * 1.22, 3.56, -4.17]); for (let i = 0; i < 7; i++) wire([-6.72, 3.56, -4.17 + i * 1.22], [-6.72, 3.56, -4.17 + (i + 1) * 1.22]);
    // árbol pequeño sobre el archivador
    k.at({ p: [2.33, 1.19, -4.12] }, () => { k.add(rcyl(0.09, 0.11, 0.13), mat.pintura, "#8c2f24"); for (let i = 0; i < 5; i++) { const g = new THREE.ConeGeometry(0.29 - i * 0.05, 0.27, 14, 3), p = g.getAttribute("position") as THREE.BufferAttribute; for (let j = 0; j < p.count; j++) if (p.getY(j) < 0.12) p.setXYZ(j, p.getX(j) * rnd(0.84, 1.14), p.getY(j) + rnd(-0.03, 0.02), p.getZ(j) * rnd(0.84, 1.14)); g.computeVertexNormals(); k.add(g, mat.mate, i % 2 ? "#2f5d3a" : "#28512f", { p: [0, 0.24 + i * 0.125, 0], r: [0, i, 0] }); } });
    for (let i = 0; i < 26; i++) { const u = i / 26, a = i * 1.35, r = 0.275 * (1 - u * 0.86); pts.push([2.33 + Math.cos(a) * r, 1.36 + u * 0.62, -4.12 + Math.sin(a) * r]); }
    const estrella = glow("#ffd45a", 3); t.bulb(0.045, [2.33, 2.05, -4.12], estrella);
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.031, 10, 8), new THREE.MeshBasicMaterial(), pts.length), mx = new THREE.Matrix4(), c = new THREE.Color(); pts.forEach((p, i) => { m.setMatrixAt(i, mx.makeTranslation(...p)); m.setColorAt(i, c.set(col[i % 5]).multiplyScalar(3)); }); m.frustumCulled = false; dyn.add(m);
    let fuerza = 3, paso = 0; luz.push((z) => (fuerza = z.noche ? 4.2 : 2.4));
    vivos.push((dt, s) => { paso += dt; if (paso < 0.12) return; paso = 0; for (let i = 0; i < pts.length; i++) m.setColorAt(i, c.set(col[i % 5]).multiplyScalar(fuerza * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(s * 1.6 + (i % 5) * 1.26))))); m.instanceColor!.needsUpdate = true; });
    const l = new THREE.PointLight("#ff8a4a", 3, 3.4, 1.7); l.position.set(2.1, 1.75, -3.6); dyn.add(l); luz.push((z) => (l.intensity = z.noche ? 4 : 1.4));
    // corona en la puerta
    for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283; k.add(new THREE.IcosahedronGeometry(0.062, 1), mat.mate, i % 2 ? "#2f5d3a" : "#3b6d43", { p: [-6.85, 1.72 + Math.sin(a) * 0.19, 3.35 + Math.cos(a) * 0.19] }); if (i % 4 === 0) k.add(new THREE.SphereGeometry(0.024, 10, 8), mat.loza, "#c0261f", { p: [-6.79, 1.72 + Math.sin(a) * 0.19, 3.35 + Math.cos(a) * 0.19] }); }
  });
  // bufanda en el perchero
  solo([3, 4], () => { k.add(new THREE.TorusGeometry(0.1, 0.035, 10, 22), mat.mate, "#a8322a", { p: [-6.26, 1.56, 2.72], r: [1.45, 0, 0] }); for (const s of [0, 0.09]) k.add(rbox(0.035, 0.55 - s, 0.085, 0.015), mat.mate, "#a8322a", { p: [-6.13, 1.27 + s / 2, 2.68 + s] }); });
  // ------------------------------------------------ enero: estufa y botas
  solo([4], () => {
    k.at({ p: [-4.72, 0, 3.02], r: [0, 1.0, 0] }, () => { k.add(rbox(0.66, 0.44, 0.16, 0.03, 3), mat.pintura, "#b9ab8e", { p: [0, 0.3, 0] }); k.add(rbox(0.54, 0.3, 0.02, 0.01), mat.metal, "#3a342d", { p: [0, 0.31, 0.08] }); for (const x of [-0.24, 0.24]) k.add(rbox(0.05, 0.08, 0.26, 0.01), mat.metal, "#3a342d", { p: [x, 0.04, 0] }); });
    const g = new THREE.Group(), hot = glow("#ff5a1e", 3.4); g.position.set(-4.72, 0, 3.02); g.rotation.y = 1.0; for (const y of [0.24, 0.31, 0.38]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), hot); b.rotation.z = Math.PI / 2; b.position.set(0, y, 0.1); g.add(b); } dyn.add(g); block(-4.72, 3.02, 0.45, 0.6);
    const l = new THREE.PointLight("#ff6a2a", 3, 3, 1.6); l.position.set(-4.35, 0.4, 3.25); dyn.add(l); let f = 3; luz.push((z) => (f = z.noche ? 5 : 2.6)); vivos.push((_, s) => (l.intensity = f * (0.93 + Math.sin(s * 7) * 0.04 + Math.sin(s * 17) * 0.03)));
    for (const s of [0, 0.16]) { k.add(turned([[0, 0], [0.055, 0], [0.058, 0.06], [0.05, 0.12], [0.058, 0.27], [0.05, 0.27], [0.04, 0.14]]), mat.mate, "#5b3a24", { p: [-6.62, 0, 2.28 + s] }); k.add(rbox(0.2, 0.08, 0.1, 0.035, 4), mat.mate, "#5b3a24", { p: [-6.54, 0.042, 2.28 + s] }); }
  });
  // ------------------------------------------------ lluvia: paraguas apoyado
  solo([1, 5], () => k.at({ p: [-6.6, 0.02, 2.36], r: [0.12, 0, 0.14] }, () => { k.add(turned([[0.004, 0], [0.012, 0.12], [0.05, 0.34], [0.034, 0.66], [0.01, 0.72]], 9), mat.mate, act === 1 ? "#2b3d5c" : "#7a2a24"); k.add(tube([[0, 0.7, 0], [0, 0.86, 0], [0.03, 0.92, 0], [0.075, 0.9, 0], [0.08, 0.84, 0]], 0.012, 16), mat.madera, "#6b4228"); }));
  // ------------------------------------------------ marzo: el télex
  desde(5, () => {
    k.at({ p: [4.78, 0, 1.22], r: [0, -0.5, 0] }, () => {
      for (const x of [-0.32, 0.32]) for (const z of [-0.2, 0.2]) k.add(rcyl(0.02, 0.02, 0.62), mat.metal, "#6f6a60", { p: [x, 0, z] }); k.add(rbox(0.8, 0.04, 0.56, 0.012), mat.madera, "#6b4228", { p: [0, 0.63, 0] });
      k.add(loft([{ y: 0, rx: 0.33, rz: 0.24, n: 7 }, { y: 0.1, rx: 0.33, rz: 0.24, n: 7 }, { y: 0.24, rx: 0.3, rz: 0.13, cz: -0.09, n: 6 }, { y: 0.27, rx: 0.27, rz: 0.1, cz: -0.1, n: 5 }, { y: 0.272, rx: 0.001, rz: 0.001, cz: -0.1 }], 20, 40), mat.pintura, "#4f6a63", { p: [0, 0.65, 0] });
      for (let r = 0; r < 3; r++) for (let q = 0; q < 10; q++) k.add(rcyl(0.018, 0.015, 0.02, 0.005, 12), mat.plastico, "#efe6cf", { p: [-0.2 + q * 0.044 + r * 0.01, 0.768 - r * 0.004, 0.06 + r * 0.05] });
      k.add(rcyl(0.06, 0.06, 0.42, 0.01), mat.mate, "#f3e6b8", { p: [-0.21, 0.97, -0.12], r: [0, 0, -Math.PI / 2] }); k.add(tube([[0, 0.96, -0.06], [0, 1.02, 0.0], [0, 0.98, 0.1]], 0.002, 6), mat.metal, "#6f6a60");
      const p = new THREE.PlaneGeometry(0.36, 0.5, 1, 8), a = p.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { const v = 0.25 - a.getY(i); a.setXYZ(i, a.getX(i), 1.03 - v * v * 0.9, -0.12 + v * 0.42); } p.computeVertexNormals(); k.add(p, mat.mate, "#f3e6b8");
      for (let i = 0; i < 7; i++) k.add(rbox(0.12 + ((i * 37) % 12) / 100, 0.004, 0.006, 0.001, 1), mat.mate, "#4a4438", { p: [-0.06, 1.026 - (i * 0.034) ** 2 * 0.9, -0.1 + i * 0.0145] });
    }); block(4.78, 1.22, 0.85, 0.75);
    k.add(tube([[5.3, 0.02, -3.0], [5.2, 0.02, -1.4], [5.5, 0.02, -0.4], [5.0, 0.02, 0.5], [4.8, 0.3, 0.95]], 0.02, 50, 7), mat.pintura, "#26221f");
  });
  // ------------------------------------------------ junio: ventilador, flores
  solo([6], () => {
    k.at({ p: [2.35, 1.19, -4.08] }, () => { k.add(rcyl(0.11, 0.09, 0.03), mat.pintura, "#4f7f86"); k.add(rcyl(0.014, 0.014, 0.2), mat.metal, "#c9c2b0", { p: [0, 0.02, 0] }); k.add(rbox(0.09, 0.09, 0.14, 0.04, 4), mat.pintura, "#4f7f86", { p: [0, 0.28, -0.04] }); for (let i = 0; i < 4; i++) k.add(new THREE.TorusGeometry(0.17 - i * 0.045, 0.004, 5, 30), mat.metal, "#d5cfc0", { p: [0, 0.28, 0.09 + (i ? 0.012 : 0)] }); for (let i = 0; i < 8; i++) k.add(rbox(0.004, 0.17, 0.004, 0.001, 1), mat.metal, "#d5cfc0", { p: [Math.sin(i * 0.785) * 0.085, 0.28 + Math.cos(i * 0.785) * 0.085, 0.1], r: [0, 0, -i * 0.785] }); });
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.14, 40), new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, vertexShader: "varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 u;void main(){float a=atan(u.y,u.x);gl_FragColor=vec4(.75,.86,.84,.18+.4*smoothstep(.2,.9,cos(a*3.)));}" })); f.position.set(2.35, 1.47, -4.02); dyn.add(f); vivos.push((dt) => (f.rotation.z -= dt * 11));
    k.add(turned([[0, 0], [0.05, 0], [0.075, 0.08], [0.04, 0.17], [0.055, 0.2], [0.045, 0.19], [0, 0.1]]), mat.loza, "#2f6f86", { p: [-2.1, 0.58, 3.42] });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.05, e: V3 = [-2.1 + Math.cos(a) * r, 0.96 + (i % 4) * 0.045, 3.42 + Math.sin(a) * r]; k.add(tube([[-2.1, 0.72, 3.42], e], 0.006, 6, 5), mat.mate, "#4c8a3a"); k.add(new THREE.SphereGeometry(0.048, 12, 8), mat.mate, "#f2c641", { p: e, s: [1, 0.45, 1] }); k.add(new THREE.SphereGeometry(0.022, 10, 8), mat.mate, "#6b4228", { p: [e[0], e[1] + 0.017, e[2]] }); }
  });

  // ------------------------------------------------ vapor del café y polilla
  const vapor = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new THREE.Color("#ffe6cc") } },
    vertexShader: "varying vec2 u;void main(){u=uv;vec4 m=modelViewMatrix*vec4(0.,position.y,0.,1.);m.x+=position.x;gl_Position=projectionMatrix*m;}",
    fragmentShader: `varying vec2 u;uniform float t;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),q.x),q.y);}
      void main(){float x=(u.x-.5)+(n(vec2(u.y*2.4-t*.5,3.))-.5)*.62*u.y;float w=.1+u.y*.22;float a=smoothstep(w,0.,abs(x))*smoothstep(0.,.14,u.y)*smoothstep(1.,.35,u.y)*(.35+.75*n(vec2(x*7.,u.y*4.-t*.9)));gl_FragColor=vec4(c,a*.34);}`,
  });
  for (const [x, y, z, s] of [[-3.62, 0.82, -2.65, 1], [6.28, 1.1, 0.15, 1.3], [-5.55, 0.82, 1.57, 1]]) { const g = new THREE.PlaneGeometry(0.2 * s, 0.4 * s); g.translate(0, 0.2 * s, 0); const m = new THREE.Mesh(g, vapor); m.position.set(x, y, z); m.renderOrder = 6; dyn.add(m); }
  const pol = new THREE.Group(), alaG = new THREE.CircleGeometry(0.028, 8, 0, Math.PI), alaM = new THREE.MeshStandardMaterial({ color: "#e9d9b4", side: THREE.DoubleSide, roughness: 1 }), a1 = new THREE.Mesh(alaG, alaM), a2 = new THREE.Mesh(alaG, alaM); a1.rotation.x = a2.rotation.x = -1.57; pol.add(a1, a2); dyn.add(pol);
  luz.push((z) => { pol.visible = z.noche && act !== 4 && act !== 3; vapor.uniforms.c.value.set(z.noche ? "#ffd9b0" : "#fff6ea"); });
  vivos.push((_, s) => { vapor.uniforms.t.value = s; if (!pol.visible) return; const r = 0.2 + Math.sin(s * 1.3) * 0.07; pol.position.set(-3.78 + Math.cos(s * 3.1) * r, 1.42 + Math.sin(s * 4.3) * 0.12, -2.68 + Math.sin(s * 2.7) * r); pol.rotation.y = -s * 3; a1.rotation.y = Math.sin(s * 55) * 0.9; a2.rotation.y = Math.PI - Math.sin(s * 55) * 0.9; });
  return { light: (z: Luz) => luz.forEach((f) => f(z)), update: (dt: number, s: number) => vivos.forEach((f) => f(dt, s)) };
}
