// La casa de Margarita, en Elmwood: tablas, papel verde salvia, el piano, los libros y el té.
import * as THREE from "three";
import { loft, plate, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import { casa, type Place } from "./casa-base";

const papel = () => T.canvasTex(512, 512, (c) => {
  c.fillStyle = "#7fa287"; c.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 128) { c.fillStyle = "#74987d"; c.fillRect(x, 0, 64, 512); c.fillStyle = "#93b399"; c.fillRect(x + 62, 0, 3, 512); c.fillRect(x + 126, 0, 3, 512); }
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { // ramitas entre las rayas
    c.save(); c.translate(x * 128 + 96, y * 128 + (x % 2) * 64 + 32); c.strokeStyle = "#a9c7a8"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 26); c.quadraticCurveTo(5, 0, 0, -20); c.stroke();
    c.fillStyle = "#b9d3b4"; for (const [a, b, r] of [[-8, 12, -0.7], [9, 4, 0.7], [-7, -6, -0.6], [0, -24, 0]]) { c.save(); c.translate(a, b); c.rotate(r); c.beginPath(); c.ellipse(0, 0, 4.5, 10, 0, 0, 7); c.fill(); c.restore(); } c.fillStyle = "#e6c98f"; c.beginPath(); c.arc(0, -36, 4, 0, 7); c.fill(); c.restore();
  }
});
const tablas = () => T.canvasTex(2048, 1536, (c) => {
  for (let y = 0, f = 0; y < 1536; y += 64, f++) for (let x = -((f * 211) % 420); x < 2048;) {
    const w = rnd(330, 520), l = rnd(35, 43); c.fillStyle = `hsl(${rnd(22, 28)} 44% ${l}%)`; c.fillRect(x, y, w, 64);
    c.save(); c.beginPath(); c.rect(x, y, w, 64); c.clip(); for (let i = 0; i < 16; i++) { c.strokeStyle = rnd() < 0.7 ? "rgba(60,28,12,.25)" : "rgba(255,214,160,.16)"; c.lineWidth = rnd(0.8, 2.6); const q = y + rnd(0, 64), k = rnd(0.004, 0.012), a = rnd(1, 5); c.beginPath(); for (let p = x; p <= x + w; p += 24) c.lineTo(p, q + Math.sin(p * k + i) * a); c.stroke(); }
    c.restore(); c.fillStyle = "rgba(40,18,8,.6)"; c.fillRect(x, y, 3, 64); c.fillRect(x, y + 61, w, 3); c.fillStyle = "rgba(255,220,170,.16)"; c.fillRect(x + 3, y, w, 2); c.fillStyle = "rgba(40,18,8,.7)"; for (const q of [12, 52]) { c.beginPath(); c.arc(x + 14, y + q, 2.6, 0, 7); c.fill(); } x += w;
  }
});

export function casaMargarita(scene: THREE.Scene, act: number): Place {
  const V1 = { x: 3.25, w: 1.9, y0: 1.2, y1: 2.95 }, V2 = { x: -0.55, w: 1.5, y0: 1.2, y1: 2.95 };
  const c = casa(scene, act, {
    placa: "Casa de Margarita, Elmwood", x1: 5.1, suelo: tablas(), pared: { tex: papel(), m: 1.7, color: "#ffffff", corte: "#e9e0cd" }, marco: "#f4ecd8", ventanas: [V1, V2],
    mesa: { color: "#b9804e", pata: "#8a5a36", w: 2.6, cx: -3.0 }, silla: "madera", flexo: "#3f7a6a", dia: 1,
  });
  const { k, mat, dyn, image, mug, books, papers, X1, block, spot, lampara, planta, libros, cuadro, doble, ticks } = c;
  // zócalo alto de madera clara, con cuarterones
  for (const [y, h, d, col] of [[1.02, 0.08, 0.1, "#f4ecd8"], [0.09, 0.18, 0.08, "#f4ecd8"], [0.55, 0.86, 0.03, "#c08a5a"]] as [number, number, number, string][]) { k.add(rbox(X1 + 7, h, d, 0.015), mat.madera, col, { p: [(X1 - 7) / 2, y, -4.48] }); k.add(rbox(d, h, 9, 0.015), mat.madera, col, { p: [-6.98, y, 0] }); }
  for (let x = -6.6; x < X1 - 0.3; x += 0.78) k.add(rbox(0.62, 0.62, 0.05, 0.03, 3), mat.madera, "#b27a4a", { p: [x, 0.57, -4.475] }); for (let z = -4.0; z < 4.4; z += 0.78) k.add(rbox(0.05, 0.62, 0.62, 0.03, 3), mat.madera, "#b27a4a", { p: [-6.975, 0.57, z] });
  k.add(rbox(X1 + 7, 0.11, 0.1, 0.02), mat.madera, "#f4ecd8", { p: [(X1 - 7) / 2, 3.52, -4.46] }); k.add(rbox(0.1, 0.11, 9, 0.02), mat.madera, "#f4ecd8", { p: [-6.96, 3.52, 0] });
  c.puerta(3.45, "#efe4cb", "#f7f0de");
  // cortinas de flores recogidas a los lados
  const flores = T.canvasTex(256, 256, (q) => { q.fillStyle = "#f7ecd2"; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 18; i++) { const x = (i * 97) % 256, y = (i * 61) % 256; q.fillStyle = ["#d9788e", "#e8a23c", "#8a5cb0"][i % 3]; for (let a = 0; a < 5; a++) { q.beginPath(); q.arc(x + Math.cos(a * 1.257) * 8, y + Math.sin(a * 1.257) * 8, 6, 0, 7); q.fill(); } q.fillStyle = "#fff3c4"; q.beginPath(); q.arc(x, y, 4, 0, 7); q.fill(); q.fillStyle = "#7da06a"; q.fillRect(x + 14, y + 6, 10, 4); } }); flores.wrapS = flores.wrapT = THREE.RepeatWrapping;
  const telas: THREE.Mesh[] = [];
  for (const { x, w, y1 } of [V1, V2]) {
    k.add(rcyl(0.016, 0.016, w + 0.7, 0.004, 10), mat.metal, "#c79a45", { p: [x + w / 2 + 0.35, y1 + 0.14, -4.28], r: [0, 0, Math.PI / 2] }); for (const s of [-1, 1]) k.add(new THREE.SphereGeometry(0.035, 12, 10), mat.metal, "#c79a45", { p: [x + s * (w / 2 + 0.36), y1 + 0.14, -4.28] });
    for (const s of [-1, 1]) {
      const g = new THREE.PlaneGeometry(0.52, 2.05, 26, 20), p = g.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.26, v = (1.025 - p.getY(i)) / 2.05, talle = 1 - 0.42 * Math.exp(-((v - 0.6) ** 2) * 26); p.setX(i, s * 0.24 * (1 - talle) + u * 0.26 * talle); p.setZ(i, Math.sin(u * 13) * 0.035 * talle); }
      g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: flores, side: THREE.DoubleSide, roughness: 0.95, emissive: "#6a5030", emissiveIntensity: 0.18 })); m.position.set(x + s * (w / 2 + 0.06), y1 - 0.9, -4.27); m.castShadow = m.receiveShadow = true; dyn.add(m); telas.push(m);
      k.add(rbox(0.3, 0.05, 0.1, 0.02), mat.mate, "#8a5cb0", { p: [x + s * (w / 2 + 0.17), y1 - 1.1, -4.26] });
    }
  }
  ticks.push((_, t) => telas.forEach((m, i) => (m.rotation.x = Math.sin(t * 0.7 + i) * 0.006)));

  // ================================================================ escritorio
  for (const x of [-4.2, -1.8]) for (const z of [-3.36, -2.52]) k.add(turned([[0.03, 0], [0.026, 0.06], [0.045, 0.16], [0.03, 0.26], [0.05, 0.42], [0.04, 0.6]], 18), mat.madera, "#8a5a36", { p: [x, 0, z] });
  k.add(rbox(0.7, 0.15, 0.03, 0.012), mat.madera, "#b9804e", { p: [-2.2, 0.585, -2.49] }); k.add(new THREE.SphereGeometry(0.02, 12, 10), mat.metal, "#d9a63a", { p: [-2.2, 0.585, -2.46] });
  mug([-3.62, 0.715, -2.62], "#e7a7b8"); papers([-2.35, 0.72, -2.66], 7); books([-1.98, 0.715, -3.15], 4, 0.2);
  k.add(rbox(0.2, 0.012, 0.28, 0.004), mat.mate, "#8a5cb0", { p: [-2.4, 0.778, -2.65], r: [0, 0.25, 0] }); planta([-1.88, 0.715, -2.72], 0.42, 9, "#d9788e");
  k.add(rbox(1.5, 0.045, 0.95, 0.02), mat.mate, "#c9b28a", { p: [-3.05, 0.02, -1.75] }); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) k.add(rcyl(0.007, 0.007, 0.07, 0.001, 5), mat.mate, "#e9dcc0", { p: [-3.05 + s * 0.75, 0.018, -2.18 + i * 0.057], r: [0, 0, -s * 1.5] });
  // sobre el escritorio: una terminal de 1971 dibujada y el diploma
  cuadro([-3.45, 2.42, -4.45], 0.62, 0.46, "#8a5a36", (q, w, h) => { q.fillStyle = "#f7efdc"; q.fillRect(0, 0, w, h); q.fillStyle = "#3a3040"; q.textAlign = "center"; q.font = `600 30px ${T.SERIF}`; q.fillText("Berkeley, 1971", w / 2, h - 26); q.fillStyle = "#c9b99a"; q.fillRect(40, 34, w - 80, h - 104); q.fillStyle = "#f3d1b0"; for (const x of [150, 262]) { q.beginPath(); q.arc(x, 128, 30, 0, 7); q.fill(); } q.fillStyle = "#e4e0ea"; q.beginPath(); q.arc(150, 116, 34, 3.1, 6.3); q.fill(); q.fillStyle = "#c5542a"; q.beginPath(); q.arc(262, 116, 34, 3.1, 6.3); q.fill(); q.fillStyle = "#8a5cb0"; q.fillRect(112, 158, 76, 60); q.fillStyle = "#1d6a5c"; q.fillRect(224, 158, 76, 60); });
  cuadro([-2.6, 2.5, -4.45], 0.5, 0.66, "#c79a45", (q, w, h) => { q.fillStyle = "#e9c46a"; q.fillRect(0, 0, w, h); q.fillStyle = "#e2875a"; q.beginPath(); q.arc(w * 0.62, h * 0.36, 70, 0, 7); q.fill(); q.fillStyle = "#5d8a72"; q.beginPath(); q.moveTo(0, h * 0.66); q.quadraticCurveTo(w * 0.4, h * 0.44, w, h * 0.7); q.lineTo(w, h); q.lineTo(0, h); q.fill(); q.fillStyle = "#3f6a5c"; q.beginPath(); q.moveTo(0, h * 0.86); q.quadraticCurveTo(w * 0.6, h * 0.62, w, h * 0.9); q.lineTo(w, h); q.lineTo(0, h); q.fill(); });
  c.reloj([-2.02, 2.72, -4.45], "#8a5a36");

  // ================================================================ piano vertical
  const PX = 1.2; // entre las dos ventanas
  k.at({ p: [PX, 0, -4.05] }, () => {
    const n = "#4a2418", b = "#5d2f1f";
    k.add(rbox(1.62, 1.32, 0.42, 0.025, 3), mat.loza, n, { p: [0, 0.7, -0.16] }); k.add(rbox(1.72, 0.06, 0.52, 0.02, 3), mat.loza, b, { p: [0, 1.38, -0.14] });
    for (const s of [-1, 1]) { k.add(rbox(0.09, 0.9, 0.74, 0.03, 3), mat.loza, n, { p: [s * 0.8, 0.46, 0.06] }); k.add(rbox(0.1, 0.1, 0.74, 0.03, 3), mat.loza, b, { p: [s * 0.8, 0.86, 0.1] }); k.add(rbox(0.54, 0.42, 0.02, 0.02), mat.loza, b, { p: [s * 0.36, 1.1, 0.056] }); k.add(rbox(0.6, 0.38, 0.02, 0.02), mat.loza, b, { p: [s * 0.36, 0.34, 0.056] }); }
    k.add(rbox(1.54, 0.09, 0.4, 0.015), mat.loza, n, { p: [0, 0.7, 0.24] }); k.add(rbox(1.5, 0.018, 0.27, 0.006), mat.mate, "#1a1014", { p: [0, 0.746, 0.27] });
    for (let i = 0; i < 36; i++) k.add(rbox(0.0385, 0.026, 0.23, 0.005, 1), mat.loza, "#fbf4e2", { p: [-0.7 + i * 0.04, 0.765, 0.29] });
    for (let i = 0; i < 35; i++) if (![2, 6].includes(i % 7)) k.add(rbox(0.021, 0.03, 0.145, 0.006, 1), mat.loza, "#1c1720", { p: [-0.68 + i * 0.04, 0.79, 0.245] });
    k.add(rbox(1.5, 0.012, 0.03, 0.004), mat.mate, "#8c2f3a", { p: [0, 0.785, 0.16] }); k.add(rbox(0.9, 0.03, 0.1, 0.01), mat.loza, b, { p: [0, 0.96, 0.1] });
    for (const x of [-0.09, 0.09]) k.add(rbox(0.06, 0.025, 0.13, 0.012), mat.metal, "#d9a63a", { p: [x, 0.08, 0.11] });
    // encima: metrónomo, jarrón y un retrato
    k.add(loft([{ y: 0, rx: 0.085, rz: 0.075, n: 5 }, { y: 0.24, rx: 0.045, rz: 0.04, n: 5 }, { y: 0.25, rx: 0.001, rz: 0.001 }], 8, 20), mat.madera, "#a9713f", { p: [0.56, 1.41, -0.12] }); k.add(rbox(0.006, 0.2, 0.006, 0.002, 1), mat.metal, "#d9a63a", { p: [0.575, 1.55, -0.045], r: [0.1, 0, -0.28] });
    k.add(turned([[0, 0], [0.05, 0], [0.085, 0.09], [0.05, 0.19], [0.06, 0.22], [0.05, 0.22], [0.04, 0.19]], 24), mat.loza, "#5f8fb0", { p: [-0.55, 1.41, -0.14] });
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.045, y = 1.86 + (i % 4) * 0.05; k.add(tube([[-0.55, 1.6, -0.14], [-0.55 + Math.cos(a) * r * 0.5, 1.74, -0.14 + Math.sin(a) * r * 0.5], [-0.55 + Math.cos(a) * r, y, -0.14 + Math.sin(a) * r]], 0.006, 7, 5), mat.mate, "#4f7f45"); for (let j = 0; j < 6; j++) k.add(new THREE.SphereGeometry(0.02, 8, 6), mat.mate, ["#e8839c", "#f2c641", "#fff3d9"][i % 3], { p: [-0.55 + Math.cos(a) * r + Math.cos(j * 1.05) * 0.024, y, -0.14 + Math.sin(a) * r + Math.sin(j * 1.05) * 0.024] }); k.add(new THREE.SphereGeometry(0.016, 8, 6), mat.mate, "#c98a2b", { p: [-0.55 + Math.cos(a) * r, y + 0.012, -0.14 + Math.sin(a) * r] }); }
  });
  const partitura = T.canvasTex(512, 340, (q) => { q.fillStyle = "#fbf5e4"; q.fillRect(0, 0, 512, 340); q.fillStyle = "rgba(120,90,50,.18)"; q.fillRect(252, 0, 8, 340); q.strokeStyle = "#4a4048"; q.fillStyle = "#2c2430"; q.lineWidth = 1.5; for (const x of [22, 276]) for (let s = 0; s < 4; s++) { for (let l = 0; l < 5; l++) { q.beginPath(); q.moveTo(x, 44 + s * 74 + l * 8); q.lineTo(x + 214, 44 + s * 74 + l * 8); q.stroke(); } for (let i = 0; i < 9; i++) { const nx = x + 26 + i * 21, ny = 46 + s * 74 + ((i * 5 + s * 3) % 9) * 4; q.beginPath(); q.ellipse(nx, ny, 5, 3.8, -0.4, 0, 7); q.fill(); q.fillRect(nx + 4, ny - 24, 1.8, 24); } } });
  image(partitura, 0.56, 0.37, [PX, 1.16, -3.93], [-0.14, 0, 0], { side: THREE.DoubleSide });
  k.at({ p: [PX, 0, -3.1] }, () => { k.add(rcyl(0.21, 0.21, 0.075, 0.03, 32), mat.mate, "#8c2f3a", { p: [0, 0.47, 0] }); k.add(rcyl(0.19, 0.2, 0.04, 0.01, 30), mat.madera, "#4a2418", { p: [0, 0.43, 0] }); k.add(rcyl(0.024, 0.024, 0.3), mat.metal, "#c79a45", { p: [0, 0.16, 0] }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.add(tube([[0, 0.2, 0], [Math.cos(a) * 0.12, 0.14, Math.sin(a) * 0.12], [Math.cos(a) * 0.22, 0.02, Math.sin(a) * 0.22]], 0.022, 10), mat.madera, "#4a2418"); } });
  block(PX, -4.05, 1.8, 0.95); block(PX, -3.1, 0.42, 0.42);
  lampara([PX + 0.05, 1.86, -4.0], 2.2, 3.4, "#ffc27a", 0);

  // ================================================================ estanterías de la pared izquierda
  const col = ["#8c2f24", "#24506b", "#c4893a", "#3d5d45", "#5b3a5e", "#d9c49a", "#7a3b52", "#39708a"];
  k.at({ p: [-6.72, 0, -2.4], r: [0, Math.PI / 2, 0] }, () => {
    k.add(rbox(3.1, 2.55, 0.04, 0.01), mat.madera, "#7a4e2f", { p: [0, 1.28, -0.2] }); for (const x of [-1.55, -0.52, 0.52, 1.55]) k.add(rbox(0.05, 2.6, 0.4, 0.012), mat.madera, "#a9713f", { p: [x, 1.3, 0] });
    for (let s = 0; s < 6; s++) k.add(rbox(3.12, 0.045, 0.42, 0.012), mat.madera, "#b57c48", { p: [0, 0.1 + s * 0.49, 0] }); k.add(rbox(3.26, 0.07, 0.48, 0.02), mat.madera, "#a9713f", { p: [0, 2.6, 0] });
    for (let e = 0; e < 3; e++) for (let s = 0; s < 5; s++) { const x = -1.51 + e * 1.035, y = 0.125 + s * 0.49; if (e === 1 && s === 3) { k.add(turned([[0, 0], [0.08, 0], [0.1, 0.1], [0.06, 0.2], [0.075, 0.23]], 22), mat.loza, "#8a5cb0", { p: [x + 0.25, y, 0.02] }); books([x + 0.7, y, 0], 4); } else if (e === 2 && s === 1) { k.add(rbox(0.5, 0.26, 0.26, 0.02), mat.mate, "#c39a68", { p: [x + 0.32, y + 0.13, 0.02] }); k.add(rbox(0.16, 0.08, 0.01, 0.003), mat.mate, "#f5ecd6", { p: [x + 0.32, y + 0.15, 0.155] }); libros([x + 0.62, y, 0.02], 0.34, 0.38, col); } else libros([x + 0.02, y, 0.03], e === 1 && s === 2 ? 0.5 : 0.97, 0.4, s === 4 ? ["#e9dfc8", "#d9c49a", "#c9b78f", "#b9a67c"] : col, 0.06); }
    ([["FORTRAN", "#24506b", "#f7e9c0"], ["COBOL", "#8c2f24", "#f7e9c0"], ["CHOPIN", "#e9dfc8", "#5b3a5e"], ["CHRISTIE", "#17141c", "#e2b23a"]] as const).forEach(([t, fondo, tinta], i) => { // los que Sam reconoce
      const x = 0.105 + i * 0.106, y = 1.305; k.add(rbox(0.1, 0.4, 0.24, 0.006), mat.pintura, fondo, { p: [x, y, 0.04] });
      image(T.canvasTex(72, 300, (q) => { q.fillStyle = fondo; q.fillRect(0, 0, 72, 300); q.fillStyle = tinta; q.fillRect(0, 14, 72, 5); q.fillRect(0, 281, 72, 5); q.translate(36, 150); q.rotate(-Math.PI / 2); q.font = `700 46px ${T.SERIF}`; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(t, 0, 2, 246); }), 0.09, 0.385, [-6.5585, y, -2.4 - x], [0, Math.PI / 2, 0]);
    });
    planta([1.15, 2.63, 0], 0.7, 12, "#efe6cf", "helecho"); books([-1.1, 2.63, 0], 3, 1.4);
  });
  block(-6.72, -2.4, 0.6, 3.3);
  // aparador con tocadiscos y fotos
  k.at({ p: [-6.66, 0, 0.95], r: [0, Math.PI / 2, 0] }, () => {
    k.add(rbox(1.9, 0.58, 0.5, 0.02), mat.madera, "#a26b41", { p: [0, 0.46, 0] }); k.add(rbox(2.0, 0.05, 0.56, 0.015), mat.madera, "#b9804e", { p: [0, 0.77, 0] }); for (const x of [-0.85, 0.85]) for (const z of [-0.2, 0.2]) k.add(rcyl(0.022, 0.032, 0.18), mat.madera, "#6b4228", { p: [x, 0, z] });
    for (let i = 0; i < 3; i++) { k.add(rbox(0.58, 0.48, 0.02, 0.015), mat.madera, "#94603a", { p: [-0.62 + i * 0.62, 0.46, 0.255] }); k.add(new THREE.SphereGeometry(0.02, 12, 10), mat.metal, "#d9a63a", { p: [-0.62 + i * 0.62, 0.6, 0.275] }); }
    k.add(rbox(0.56, 0.12, 0.42, 0.02), mat.madera, "#6b3f25", { p: [-0.5, 0.86, 0] }); k.add(rcyl(0.165, 0.165, 0.014, 0.004, 40), mat.plastico, "#17141c", { p: [-0.55, 0.92, 0] }); k.add(rcyl(0.055, 0.055, 0.016, 0.003, 24), mat.mate, "#c0392b", { p: [-0.55, 0.92, 0] }); k.add(tube([[-0.3, 0.96, -0.14], [-0.31, 0.965, 0.03], [-0.42, 0.945, 0.08]], 0.008, 8), mat.metal, "#d5cfc0");
    for (const [x, c1, c2] of [[0.15, "#c5542a", "#f0bd9c"], [0.45, "#3a2a24", "#d9a273"], [0.76, "#dcdce6", "#f3cba8"]] as [number, string, string][]) { k.add(rbox(0.22, 0.28, 0.025, 0.01), mat.metal, "#d9b25a", { p: [x, 0.93, -0.05], r: [-0.18, 0, 0] }); k.add(rbox(0.17, 0.23, 0.01, 0.003), mat.mate, "#9fc0bf", { p: [x, 0.932, -0.034], r: [-0.18, 0, 0] }); k.add(rcyl(0.045, 0.045, 0.012, 0.003, 20), mat.mate, c2, { p: [x, 0.945, -0.03], r: [Math.PI / 2 - 0.18, 0, 0] }); k.add(rbox(0.11, 0.045, 0.012, 0.014), mat.mate, c1, { p: [x, 0.985, -0.034], r: [-0.18, 0, 0] }); k.add(rbox(0.12, 0.06, 0.012, 0.014), mat.mate, "#8a5cb0", { p: [x, 0.858, -0.016], r: [-0.18, 0, 0] }); }
  });
  block(-6.66, 0.95, 0.7, 2.1);
  cuadro([-6.965, 2.15, 0.42], 0.6, 0.8, "#8a5a36", (q, w, h) => { q.fillStyle = "#dfe9e4"; q.fillRect(0, 0, w, h); q.strokeStyle = "#5d8a5a"; q.lineWidth = 6; for (let i = 0; i < 7; i++) { q.beginPath(); q.moveTo(w / 2, h - 60); q.quadraticCurveTo(w / 2 + (i - 3) * 20, h * 0.55, w / 2 + (i - 3) * 38, 90 + Math.abs(i - 3) * 26); q.stroke(); q.fillStyle = ["#8a5cb0", "#d9788e", "#e8a23c"][i % 3]; q.beginPath(); q.ellipse(w / 2 + (i - 3) * 38, 84 + Math.abs(i - 3) * 26, 17, 27, (i - 3) * 0.2, 0, 7); q.fill(); } q.fillStyle = "#b05f3c"; q.fillRect(w / 2 - 44, h - 90, 88, 62); }, true);
  cuadro([-6.965, 2.2, 1.35], 0.74, 0.54, "#c79a45", (q, w, h) => { q.fillStyle = "#9cc3d0"; q.fillRect(0, 0, w, h); q.fillStyle = "#f4ecd8"; q.beginPath(); q.arc(90, 80, 34, 0, 7); q.fill(); q.fillStyle = "#4f7f9a"; q.fillRect(0, h * 0.55, w, h); q.strokeStyle = "#b23a24"; q.lineWidth = 9; q.beginPath(); q.moveTo(0, h * 0.5); q.lineTo(w, h * 0.5); for (const x of [120, 290]) { q.moveTo(x, h * 0.75); q.lineTo(x, 60); } q.stroke(); q.lineWidth = 4; q.beginPath(); q.moveTo(0, 130); q.quadraticCurveTo(60, 130, 120, 62); q.quadraticCurveTo(205, 220, 290, 62); q.quadraticCurveTo(350, 130, w, 140); q.stroke(); }, true);

  // ================================================================ rincón del té
  const alfombra = T.canvasTex(1024, 1024, (q) => { q.clearRect(0, 0, 1024, 1024); for (const [r, cc] of [[510, "#efe0bf"], [488, "#8a5cb0"], [440, "#efe0bf"], [424, "#c96f8a"], [330, "#efe0bf"], [316, "#5f8a72"], [200, "#efe0bf"], [186, "#d9a24a"], [90, "#8a5cb0"]] as [number, string][]) { q.fillStyle = cc; q.beginPath(); q.arc(512, 512, r, 0, 7); q.fill(); } for (let i = 0; i < 24; i++) { const a = i * 0.2618; q.save(); q.translate(512 + Math.cos(a) * 378, 512 + Math.sin(a) * 378); q.rotate(a); q.fillStyle = "#f7ecd2"; q.beginPath(); q.ellipse(0, 0, 30, 15, 0, 0, 7); q.fill(); q.restore(); } q.strokeStyle = "rgba(60,30,40,.13)"; q.lineWidth = 2; for (let r = 10; r < 510; r += 9) { q.beginPath(); q.arc(512, 512, r, 0, 7); q.stroke(); } });
  image(alfombra, 3.7, 3.7, [2.55, 0.012, 1.55], [-Math.PI / 2, 0, 0], { transparent: true });
  const sillon = (x: number, z: number, ry: number) => {
    k.at({ p: [x, 0, z], r: [0, ry, 0] }, () => {
      const a = "#c8602f", b = "#d9733c"; k.add(rbox(0.92, 0.26, 0.82, 0.08, 5), mat.mate, a, { p: [0, 0.27, 0] }); k.add(rbox(0.62, 0.17, 0.66, 0.08, 6), mat.mate, b, { p: [0, 0.45, 0.06] });
      k.add(loft([{ y: 0, rx: 0.42, rz: 0.1, n: 4 }, { y: 0.4, rx: 0.43, rz: 0.11, n: 4 }, { y: 0.72, rx: 0.38, rz: 0.1, n: 3.4 }, { y: 0.84, rx: 0.24, rz: 0.06, n: 3 }, { y: 0.86, rx: 0.01, rz: 0.01 }], 22, 34), mat.mate, a, { p: [0, 0.34, -0.33], r: [-0.14, 0, 0] });
      for (const s of [-1, 1]) { k.add(rbox(0.17, 0.38, 0.78, 0.08, 6), mat.mate, a, { p: [s * 0.42, 0.44, 0.02] }); for (const q of [-0.32, 0.32]) k.add(rcyl(0.02, 0.032, 0.15), mat.madera, "#5d3821", { p: [s * 0.36, 0, q] }); }
      for (const [px, py] of [[-0.17, 0.92], [0.17, 0.92], [0, 0.76], [-0.17, 0.62], [0.17, 0.62]]) k.add(new THREE.SphereGeometry(0.017, 8, 6), mat.mate, "#a34a20", { p: [px, py, -0.22 - (py - 0.5) * 0.16] });
      k.add(rbox(0.36, 0.36, 0.12, 0.055, 5), mat.mate, "#8a5cb0", { p: [-0.1, 0.66, -0.12], r: [-0.35, 0.2, 0.25] });
    }); block(x, z, 0.95, 0.95);
  };
  sillon(1.35, 1.25, 1.15); sillon(3.7, 1.05, -0.95);
  k.at({ p: [2.55, 0, 1.55] }, () => { // velador con mantelito, tetera y galletas
    k.add(rcyl(0.5, 0.5, 0.045, 0.015, 40), mat.madera, "#a9713f", { p: [0, 0.55, 0] }); k.add(turned([[0.05, 0.1], [0.035, 0.2], [0.07, 0.32], [0.035, 0.42], [0.1, 0.55]], 22), mat.madera, "#8a5a36"); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.3; k.add(tube([[0, 0.16, 0], [Math.cos(a) * 0.2, 0.12, Math.sin(a) * 0.2], [Math.cos(a) * 0.32, 0.02, Math.sin(a) * 0.32]], 0.026, 10), mat.madera, "#8a5a36"); }
    k.add(rcyl(0.36, 0.36, 0.006, 0.002, 40), mat.mate, "#c9bfa8", { p: [0, 0.596, 0] }); for (let i = 0; i < 22; i++) { const a = i * 0.2856; k.add(rcyl(0.035, 0.035, 0.005, 0.001, 12), mat.mate, "#c9bfa8", { p: [Math.cos(a) * 0.36, 0.596, Math.sin(a) * 0.36] }); }
    k.at({ p: [-0.05, 0.605, -0.05], r: [0, -0.6, 0] }, () => { const p = "#cdc8bc"; k.add(turned([[0, 0], [0.07, 0], [0.115, 0.05], [0.125, 0.1], [0.09, 0.165], [0.06, 0.18], [0.055, 0.19], [0.03, 0.205], [0, 0.21]], 30), mat.loza, p); k.add(new THREE.SphereGeometry(0.018, 12, 10), mat.loza, "#8a5cb0", { p: [0, 0.222, 0] }); k.add(tube([[0.11, 0.07, 0], [0.17, 0.1, 0], [0.205, 0.17, 0]], 0.019, 10, 10), mat.loza, p); k.add(tube([[-0.1, 0.15, 0], [-0.17, 0.15, 0], [-0.18, 0.08, 0], [-0.115, 0.055, 0]], 0.012, 14, 8), mat.loza, p); k.add(new THREE.TorusGeometry(0.124, 0.006, 8, 30), mat.loza, "#8a5cb0", { p: [0, 0.095, 0], r: [Math.PI / 2, 0, 0] }); });
    for (const [x, z] of [[0.25, 0.15], [-0.28, 0.18]]) { k.add(turned([[0, 0], [0.05, 0], [0.085, 0.012], [0.082, 0.016], [0, 0.008]], 24), mat.loza, "#cdc8bc", { p: [x, 0.6, z] }); k.add(turned([[0, 0.008], [0.028, 0.008], [0.05, 0.06], [0.046, 0.06], [0.03, 0.02], [0, 0.02]], 24), mat.loza, "#cdc8bc", { p: [x, 0.605, z] }); k.add(new THREE.CircleGeometry(0.043, 18), mat.loza, "#c98a2b", { p: [x, 0.655, z], r: [-Math.PI / 2, 0, 0] }); }
    k.add(turned([[0, 0], [0.06, 0], [0.12, 0.018], [0.115, 0.022], [0, 0.01]], 26), mat.loza, "#9fc0bf", { p: [0.18, 0.6, -0.2] }); for (let i = 0; i < 6; i++) k.add(rcyl(0.034, 0.036, 0.014, 0.005, 14), mat.mate, i % 2 ? "#c98a4a" : "#b8763a", { p: [0.18 + Math.cos(i * 1.2) * 0.055, 0.616 + (i > 4 ? 0.014 : 0), -0.2 + Math.sin(i * 1.2) * 0.055] });
  }); block(2.55, 1.55, 0.9, 0.9);
  // vapor de la taza
  const vapor = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy;gl_Position=projectionMatrix*c;}", fragmentShader: "varying vec2 u;uniform float t;void main(){float x=u.x-.5+sin(u.y*7.-t*1.6)*.12*u.y;float a=smoothstep(.16,.0,abs(x))*smoothstep(0.,.2,u.y)*smoothstep(1.,.35,u.y);gl_FragColor=vec4(1.,.97,.9,a*.34);}" });
  for (const [x, y, z, w, h] of [[2.8, 0.83, 1.7, 0.15, 0.32], [2.27, 0.83, 1.73, 0.15, 0.32], [2.64, 1.0, 1.64, 0.18, 0.4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), vapor); m.position.set(x, y, z); m.renderOrder = 6; dyn.add(m); } ticks.push((_, t) => (vapor.uniforms.t.value = t));
  // cesta de punto y lámpara de pie
  k.at({ p: [0.72, 0, 1.95] }, () => { for (let i = 0; i < 9; i++) k.add(new THREE.TorusGeometry(0.15 + Math.sin((i / 8) * 3) * 0.035, 0.016, 7, 26), mat.mate, i % 2 ? "#b98a4e" : "#a5783f", { p: [0, 0.02 + i * 0.026, 0], r: [Math.PI / 2, 0, 0] }); for (const [x, y, z, cc] of [[-0.06, 0.25, 0.03, "#8a5cb0"], [0.08, 0.25, -0.03, "#e8a23c"], [0.02, 0.29, 0.07, "#c96f8a"]] as [number, number, number, string][]) k.add(new THREE.SphereGeometry(0.085, 18, 14), mat.mate, cc, { p: [x, y, z] }); for (const s of [-1, 1]) k.add(rcyl(0.007, 0.004, 0.36, 0.001, 8), mat.madera, "#d9b27a", { p: [0.02, 0.24, 0.05], r: [0.3, 0, s * 0.4] }); }); block(0.72, 1.95, 0.35, 0.35);
  k.at({ p: [4.45, 0, 0.15] }, () => { k.add(rcyl(0.18, 0.15, 0.04), mat.metal, "#c79a45"); k.add(rcyl(0.017, 0.017, 1.55), mat.metal, "#c79a45", { p: [0, 0.03, 0] }); const pant = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9, emissive: "#ffa050", emissiveIntensity: 0.6 }); k.add(turned([[0.33, 0], [0.31, 0.1], [0.24, 0.24], [0.15, 0.33]], 30), pant, "#f6e3c0", { p: [0, 1.42, 0] }); for (let i = 0; i < 26; i++) { const a = i * 0.2417; k.add(rcyl(0.006, 0.006, 0.07, 0.001, 5), mat.mate, "#c96f8a", { p: [Math.cos(a) * 0.33, 1.355, Math.sin(a) * 0.33] }); } }); lampara([4.45, 1.55, 0.15], 4.2, 5); block(4.45, 0.15, 0.4, 0.4);
  // plantas
  planta([4.5, 0, -3.85], 1.25, 15, "#b05f3c"); block(4.5, -3.85, 0.5, 0.5); planta([2.55, 1.21, -4.33], 0.44, 9, "#5f8fb0"); planta([3.9, 1.21, -4.33], 0.4, 10, "#d9a24a", "helecho"); planta([-0.95, 1.21, -4.33], 0.42, 9, "#efe6cf"); planta([-0.2, 1.21, -4.33], 0.38, 1, "#b05f3c", "cactus");
  planta([-6.45, 0, 2.45], 0.95, 13, "#8a5cb0"); block(-6.45, 2.45, 0.42, 0.42); planta([4.35, 0, 3.75], 1.0, 14, "#5f8fb0", "helecho"); block(4.35, 3.75, 0.5, 0.5);
  // felpudo, paraguas y zapatillas junto a la puerta
  k.add(rbox(0.62, 0.03, 0.95, 0.012), mat.mate, "#a5783f", { p: [-6.4, 0.016, 3.45] }); k.add(turned([[0, 0], [0.11, 0], [0.13, 0.42], [0.115, 0.42], [0.1, 0.03]], 22), doble, "#5f8a72", { p: [-6.68, 0, 4.2] }); for (const [r, cc] of [[0.12, "#8c2f3a"], [-0.1, "#24506b"]] as [number, string][]) { k.add(loft([{ y: 0.05, rx: 0.012, rz: 0.012 }, { y: 0.5, rx: 0.045, rz: 0.045 }, { y: 0.72, rx: 0.02, rz: 0.02 }], 10, 12), mat.mate, cc, { p: [-6.68, 0, 4.2], r: [r, 0, r] }); k.add(tube([[0, 0.7, 0], [0, 0.88, 0], [0.04, 0.93, 0], [0.08, 0.88, 0]], 0.012, 12), mat.madera, "#a9713f", { p: [-6.68, 0, 4.2], r: [r, 0, r] }); } block(-6.68, 4.2, 0.35, 0.35);
  // lámpara de techo cortada: solo el cable y la tulipa
  // ================================================================ jardincito de la derecha
  c.hierba(2600, X1 + 0.36, 7.33, -4.84, 4.84, (x, z) => Math.hypot(x - 6.3 - Math.sin(z) * 0.2, 0) > 0.36);
  for (let z = -4.4; z < 4.8; z += 0.82) k.add(rcyl(0.32, 0.34, 0.05, 0.02, 12), mat.pintura, act === 4 ? "#d3dce6" : ["#8b8f8c", "#9a9d97", "#7f8481"][Math.abs(Math.round(z * 3)) % 3], { p: [6.3 + Math.sin(z) * 0.2, -0.01, z], r: [0, z, 0], s: [1, 1, 0.8] });
  for (let i = 0; i < 26; i++) { const z = -4.4 + i * 0.35, x = 5.75 + rnd(-0.08, 0.08); if (act === 3 || act === 4) { k.add(new THREE.SphereGeometry(rnd(0.1, 0.17), 12, 8), mat.mate, act === 4 ? "#eef4fb" : "#4c5a44", { p: [x, 0.05, z], s: [1, 0.75, 1] }); continue; } k.add(new THREE.IcosahedronGeometry(rnd(0.1, 0.16), 2), mat.mate, "#41703a", { p: [x, 0.08, z], s: [1, 0.8, 1] }); for (let j = 0; j < 5; j++) k.add(new THREE.SphereGeometry(0.033, 8, 6), mat.mate, ["#e8839c", "#8a5cb0", "#f2c641", "#fff3d9"][(i + (j % 2)) % 4], { p: [x + rnd(-0.12, 0.12), 0.18 + rnd(0, 0.07), z + rnd(-0.12, 0.12)] }); }
  k.at({ p: [6.95, 0, 2.6], r: [0, -0.6, 0] }, () => { k.add(loft([{ y: 0, rx: 0.12, rz: 0.1 }, { y: 0.24, rx: 0.13, rz: 0.11 }, { y: 0.27, rx: 0.06, rz: 0.05 }], 10, 24), mat.metal, "#5f8fb0"); k.add(tube([[0.12, 0.06, 0], [0.24, 0.18, 0], [0.31, 0.3, 0]], 0.02, 10), mat.metal, "#5f8fb0"); k.add(turned([[0.02, 0], [0.05, 0.05], [0, 0.05]], 16), mat.metal, "#5f8fb0", { p: [0.3, 0.29, 0], r: [0, 0, -0.7] }); k.add(tube([[-0.11, 0.05, 0], [-0.22, 0.2, 0], [-0.05, 0.34, 0], [0.06, 0.26, 0]], 0.012, 16), mat.metal, "#5f8fb0"); });
  void plate; const look: V3 = [PX, 0.95, -3.9];

  spot("piano", "Piano", [PX - 0.75, -3.0], look, [PX, 0.75, -4.0], [1.8, 1.5, 0.9], [3.3, 2.05, -1.05], [PX + 0.02, 0.95, -3.8], 27);
  spot("books", "Estantería", [-5.95, -1.7], [-6.8, 1.4, -2.4], [-6.72, 1.3, -2.4], [0.6, 2.6, 3.2], [-4.0, 1.9, 0.5], [-6.55, 1.35, -2.35], 30);
  spot("tea", "Té", [2.45, 2.45], [2.55, 0.7, 1.55], [2.55, 0.6, 1.55], [1.0, 0.7, 1.0], [4.55, 1.75, 3.7], [2.5, 0.68, 1.6], 21);
  return c.fin({ mentor: { p: [-0.6, -0.6], heading: 0.2 }, puerta: { p: [-6.15, 3.45], heading: 1.57 } });
}
