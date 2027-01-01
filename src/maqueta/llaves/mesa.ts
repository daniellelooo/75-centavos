// La mesa de escucha: el pupitre de madera que Sam armó para la línea 14. La cinta cruza de lado a lado, pasa
// por el contacto y ahí cuelgan las llaves. Detrás, Sam, Ruth y Byte miran lo mismo que el jugador.
import * as THREE from "three";
import { Figure } from "../actors/figure";
import { plate, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Shot } from "../game/contracts";
import { V } from "../game/camera";
import { gato } from "../set/gato";
import { taller } from "../set/taller";
import { ANCHO, type Cinta } from "./cinta";

/** Dónde está el contacto a lo ancho del pupitre y a qué altura pasa la cinta. */
const X = -0.3, Y = 0.36, LADO = 1.03, S = 1000, INC = 0.436;

export interface Mesa {
  scene: THREE.Scene; sam: Figure; ruth: Figure;
  planos: Record<"todo" | "caras" | "llaves", () => Shot>;
  /** Dibuja el trozo de cinta que se ve; `marca` rodea con lápiz rojo el registro que hay que mirar. */
  cinta(c: Cinta, marca?: number | null): void;
  /** Mueve las llaves: ruido de 0 a 1 y dónde está la mano respecto al contacto. */
  llaves(dt: number, t: number, ruido: number, mano: number): void;
  monitor(lineas: string[], cursor: boolean): void;
  /** Sin ellas, Sam tiene las manos libres. */
  conLlaves: boolean;
  /** Sospecha, de 0 a 1. */
  aguja: number;
  update(dt: number, t: number): void; dispose(): void;
}

let gente: { sam: Figure; ruth: Figure; byte: ReturnType<typeof gato> } | null = null;

export function mesa(act: number, env: THREE.Texture | null, nota: { titulo: string; codigo: string[] }): Mesa {
  const scene = new THREE.Scene(), tt = taller(), { k, dyn, mat, glow, mug } = tt; scene.environment = env; scene.environmentIntensity = 0.2; scene.background = new THREE.Color("#0a0d12");
  const pan = new THREE.Group(); pan.position.set(0, 0.22, 0.12); pan.rotation.x = -INC; scene.add(pan);
  const sobre = (tex: THREE.Texture, w: number, h: number, p: V3, rz = 0, o: THREE.MeshStandardMaterialParameters = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, ...o })); m.position.set(...p); m.rotation.z = rz; m.receiveShadow = true; pan.add(m); return m; };

  // ---------------------------------------------------------------- banco y fondo del sótano
  k.add(rbox(3.9, 0.07, 1.15, 0.02), mat.madera, "#8a5a34", { p: [0, 0.185, -0.12] }); k.add(rbox(3.8, 0.3, 0.05, 0.012), mat.madera, "#6b4226", { p: [0, 0.0, 0.4] });
  k.add(rbox(9, 3.4, 0.1, 0.01), mat.yeso, "#4d6f5c", { p: [0, 1.7, -2.1] }); k.add(rbox(9, 1.0, 0.06, 0.01), mat.madera, "#5b3822", { p: [0, 0.5, -2.02] }); k.add(rbox(9, 0.06, 0.1, 0.015), mat.madera, "#734a2d", { p: [0, 1.02, -2.0] });
  for (const [y, r, c] of [[2.02, 0.05, "#8b5a3c"], [1.88, 0.035, "#9aa0a0"]] as [number, number, string][]) k.add(tube([[-4.5, y, -1.9], [0, y, -1.9], [4.5, y, -1.9]], r, 6, 14), mat.metal, c);
  const luces: THREE.Mesh[] = [];
  for (const [x, c] of [[-2.05, "#c8c1ad"], [-1.3, "#c8c1ad"], [1.75, "#c8c1ad"], [2.5, "#c8c1ad"]] as [number, string][]) { // los armarios de la VAX, al fondo
    k.add(rbox(0.7, 1.62, 0.6, 0.03), mat.pintura, c, { p: [x, 0.81, -1.6] }); k.add(rbox(0.62, 0.5, 0.02, 0.01), mat.plastico, "#25303a", { p: [x, 1.24, -1.29] }); k.add(rbox(0.62, 0.05, 0.02, 0.005), mat.pintura, "#9a4a2c", { p: [x, 0.94, -1.29] });
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.016, 10), glow(i % 4 ? "#ff8a2a" : "#7dff9a", 1.1)); m.position.set(x - 0.24 + (i % 5) * 0.12, 1.16 + Math.floor(i / 5) * 0.14, -1.27); dyn.add(m); luces.push(m); }
  }
  // ventana alta del sótano, con la noche que toca
  k.add(rbox(1.16, 0.5, 0.06, 0.02), mat.madera, "#d8ccb0", { p: [0.28, 1.72, -2.02] }); { const cielo = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.38), new THREE.MeshBasicMaterial({ map: T.canvasTex(256, 96, (c) => { const g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, "#15254f"); g.addColorStop(1, act === 3 ? "#7e93c4" : "#31508c"); c.fillStyle = g; c.fillRect(0, 0, 256, 96); c.fillStyle = act === 3 ? "#f2f6ff" : "#b8c8ee"; for (let i = 0; i < (act === 5 ? 90 : act === 3 ? 60 : 24); i++) { const x = rnd(0, 256), y = rnd(0, 96); if (act === 5) c.fillRect(x, y, 1.4, rnd(6, 16)); else { c.beginPath(); c.arc(x, y, act === 3 ? rnd(1, 2.6) : rnd(0.5, 1.2), 0, 7); c.fill(); } } if (act === 3) c.fillRect(0, 74, 256, 22); }) })); cielo.position.set(0.28, 1.72, -1.985); dyn.add(cielo); } k.add(rbox(0.035, 0.4, 0.03, 0.006), mat.madera, "#d8ccb0", { p: [0.28, 1.72, -1.97] });

  // ---------------------------------------------------------------- pupitre: todo lo de aquí va en su plano inclinado
  const P: V3 = [0, 0.22, 0.12];
  k.at({ p: P, r: [-INC, 0, 0] }, () => {
    k.add(rbox(2.9, 0.71, 0.05, 0.018), mat.madera, "#a06a3e", { p: [0, 0.35, -0.027] });
    for (const y of [0.0, 0.7]) k.add(rbox(2.98, 0.05, 0.085, 0.02), mat.madera, "#5f381f", { p: [0, y, -0.012] }); for (const x of [-1.465, 1.465]) k.add(rbox(0.05, 0.7, 0.085, 0.02), mat.madera, "#5f381f", { p: [x, 0.35, -0.012] });
    // calle de la cinta: chapa esmaltada, rodillos y ranuras
    k.add(rbox(2.34, 0.205, 0.014, 0.006), mat.pintura, "#2c4038", { p: [0, Y, 0.003] }); for (const x of [-1.14, 1.14]) for (const y of [-0.085, 0.085]) k.add(turned([[0, 0], [0.011, 0], [0.009, 0.006], [0, 0.008]], 14), mat.metal, "#d9b25e", { p: [x, Y + y, 0.01], r: [Math.PI / 2, 0, 0] });
    for (const s of [-1, 1]) { k.add(rbox(0.018, 0.15, 0.006, 0.002), mat.mate, "#0c0a0b", { p: [s * (LADO + 0.055), Y, 0.011] }); for (const y of [-0.078, 0.07]) k.add(rcyl(0.036, 0.036, 0.012, 0.004, 22), mat.metal, "#c9a24a", { p: [s * LADO, Y + y, 0.024] }); }
    // el contacto: marco de latón sobre la cinta, vástago y regleta de baquelita con los hilos pelados
    for (const x of [-0.046, 0.046]) k.add(rbox(0.013, 0.19, 0.018, 0.005), mat.metal, "#a87a2c", { p: [X + x, Y, 0.05] }); for (const y of [-0.088, 0.088]) k.add(rbox(0.105, 0.016, 0.02, 0.006), mat.metal, "#a87a2c", { p: [X, Y + y, 0.05] }); k.add(rbox(0.024, 0.06, 0.016, 0.004), mat.metal, "#a87a2c", { p: [X, Y + 0.12, 0.045] });
    k.add(rbox(0.36, 0.11, 0.036, 0.012), mat.mate, "#1d1618", { p: [X, 0.548, 0.018] });
    for (const x of [-0.12, 0.12]) { k.add(rcyl(0.011, 0.011, 0.07, 0.003, 14), mat.metal, "#a87a2c", { p: [X + x, 0.548, 0.03], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.026, 0.026, 0.02, 0.005, 10), mat.metal, "#a87a2c", { p: [X + x, 0.548, 0.046], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.022, 0.022, 0.013, 0.004, 10), mat.metal, "#c48d33", { p: [X + x, 0.548, 0.074], r: [Math.PI / 2, 0, 0] }); }
    for (const [d, q] of [[0.016, 0.004], [0, -0.008], [-0.016, -0.002]]) k.add(tube([[X - 0.12, 0.548 + d, 0.069], [X, 0.548 + d * 1.4 + q, 0.074], [X + 0.12, 0.548 + d, 0.069]], 0.0032, 14, 7), mat.metal, "#e08a52");
    // los dos cables: uno va a la calle y otro a los aparatos, sujetos con grapas
    k.add(tube([[X - 0.13, 0.548, 0.04], [X - 0.24, 0.57, 0.026], [X - 0.4, 0.615, 0.022], [X - 0.62, 0.62, 0.022], [-1.3, 0.62, 0.022], [-1.47, 0.63, 0.02]], 0.0105, 46, 9), mat.plastico, "#23252e"); k.add(tube([[X + 0.13, 0.548, 0.04], [X + 0.22, 0.57, 0.024], [0.06, 0.6, 0.022], [0.24, 0.565, 0.022], [0.33, 0.555, 0.02]], 0.0105, 34, 9), mat.plastico, "#a8322a");
    for (const [x, y] of [[-0.86, 0.62], [-1.16, 0.62], [0.06, 0.6]]) k.add(rbox(0.03, 0.036, 0.018, 0.006), mat.pintura, "#8d7a52", { p: [x, y, 0.024] });
    // osciloscopio y vúmetro
    k.add(turned([[0.078, 0], [0.106, 0], [0.104, 0.02], [0.09, 0.03], [0.078, 0.022]], 40), mat.metal, "#b8b2a4", { p: [0.45, 0.562, 0.0], r: [Math.PI / 2, 0, 0] });
    k.add(rbox(0.56, 0.215, 0.05, 0.022), mat.plastico, "#2a2c33", { p: [0.98, 0.562, 0.016] }); for (const x of [0.64, 1.34]) k.add(turned([[0, 0], [0.024, 0], [0.022, 0.02], [0.012, 0.026], [0, 0.026]], 18), mat.metal, "#c9a24a", { p: [x, 0.648, 0.004], r: [Math.PI / 2, 0, 0] });
    for (const [x, y] of [[-1.155, 0.215], [-0.168, 0.226]]) k.add(turned([[0, 0], [0.015, 0], [0.013, 0.007], [0.004, 0.011], [0, 0.011]], 18), mat.metal, "#c9a24a", { p: [x, y, 0.009], r: [Math.PI / 2, 0, 0] }); // chinchetas de la nota
  });
  // rótulos y papeles
  const rotulo = (txt: string, w: number, h: number, p: V3) => sobre(T.canvasTex(Math.round(w * 1400), Math.round(h * 1400), (c) => { const W = w * 1400, H = h * 1400; c.fillStyle = "#3f0f0b"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(0, 0, W, 6); c.fillRect(0, H - 6, W, 6); c.fillStyle = "#f4ead2"; c.font = `700 ${H * 0.62}px ${T.MONO}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, W / 2, H * 0.54); }), w, h, p, -0.01, { roughness: 0.5 });
  rotulo("LÍNEA 14", 0.29, 0.06, [-0.98, 0.532, 0.006]);
  sobre(T.canvasTex(1160, 250, (c) => { // la nota con la regla del acto
    c.fillStyle = "#f1e7cc"; c.fillRect(0, 0, 1160, 250); c.fillStyle = "rgba(90,70,40,.10)"; for (let y = 64; y < 250; y += 46) c.fillRect(0, y, 1160, 2); c.textBaseline = "middle"; c.fillStyle = "#b3271e"; c.font = `800 42px ${T.SERIF}`; c.fillText(nota.titulo, 62, 38);
    const n = nota.codigo.length, f = n > 2 ? 46 : 54, paso = n > 2 ? 50 : 70, y0 = n > 2 ? 92 : 112; nota.codigo.forEach((l, i) => { let x = 62; c.font = `700 ${f}px ${T.MONO}`; for (const m of l.match(/"[^"]*"|\w+|\s+|[^\w\s"]+/g) ?? []) { c.fillStyle = m[0] === '"' ? "#2e7048" : /^(return|function|class|const)$/.test(m) ? "#7a3a8a" : /^\d/.test(m) ? "#a85a12" : /^(\|\||===|>=|=>)$/.test(m) ? "#b3271e" : "#22305c"; c.fillText(m, x, y0 + i * paso); x += c.measureText(m).width; } });
  }), 1.02, 0.22, [-0.66, 0.125, 0.008], 0.012);
  sobre(T.canvasTex(1000, 150, (c) => { c.fillStyle = "#e3d6ae"; c.beginPath(); c.moveTo(6, 4); for (let y = 4; y <= 146; y += 12) c.lineTo(994 - ((y / 12) % 2) * 9, y); c.lineTo(6, 146); for (let y = 146; y >= 4; y -= 12) c.lineTo(4 + ((y / 12) % 2) * 9, y); c.fill(); c.fillStyle = "#2a2733"; c.font = `italic 700 50px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Agitar: ratón o barra espaciadora", 500, 78); }), 0.86, 0.129, [0.72, 0.145, 0.007], -0.014, { transparent: true });

  // ---------------------------------------------------------------- cinta
  const lienzo = T.canvasTex(LADO * 2 * S, 132, () => {}), lc = lienzo.image.getContext("2d") as T.Ctx; lienzo.generateMipmaps = false; lienzo.minFilter = THREE.LinearFilter;
  const cintaMat = new THREE.MeshStandardMaterial({ map: lienzo, roughness: 0.92, color: "#e9e4d6" }), blanco = new THREE.MeshStandardMaterial({ color: "#d9ceb0", roughness: 0.92 });
  const tira = new THREE.Mesh(new THREE.PlaneGeometry(LADO * 2, 0.132), cintaMat); tira.position.set(0, Y, 0.036); tira.receiveShadow = true; pan.add(tira);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0305, 0.0305, 0.132, 18, 1, true, s > 0 ? 0 : -Math.PI / 2, Math.PI / 2), blanco); c.position.set(s * LADO, Y, 0.0055); pan.add(c); }
  const cinta = (c: Cinta, marca: number | null = null) => {
    const px = (x: number) => (X + x - c.s + LADO) * S, W = LADO * 2 * S; lc.setTransform(1, 0, 0, 1, 0, 0); lc.fillStyle = "#efe6cc"; lc.fillRect(0, 0, W, 132);
    lc.fillStyle = "#cfc3a0"; for (let i = Math.floor((c.s - 2) / 0.04); i * 0.04 < c.s + 2; i++) { const x = px(i * 0.04); lc.beginPath(); lc.arc(x, 9, 4, 0, 7); lc.arc(x, 123, 4, 0, 7); lc.fill(); }
    lc.textAlign = "center"; lc.textBaseline = "middle"; lc.font = `600 91px ${T.MONO}`;
    for (const l of c.letras) { const x = px(l.x); if (x < -60 || x > W + 60 || l.c === " ") continue; if (!l.sucia) { lc.fillStyle = l.paso ? "#1b1824" : "#5a6080"; lc.fillText(l.c, x, 67); continue; } lc.save(); lc.translate(x + l.giro * 10, 67 + l.giro * 16); lc.rotate(l.giro * 0.5); lc.fillStyle = "#1b1824"; lc.fillText(l.raro, 0, 0); lc.globalAlpha = 0.5; lc.fillText(l.c, l.giro * 14, -3); lc.fillRect(-28, -6 + l.giro * 50, 56, 7); lc.restore(); }
    c.tramos.forEach((t, i) => {
      const tr = c.regs[i].tramo, a = px(t.x0 + (tr?.[0] ?? 0) * ANCHO), b = px(t.x0 + (tr?.[1] ?? c.regs[i].texto.length) * ANCHO); if (b < -200 || a > W + 200) return; lc.lineCap = "round"; lc.lineJoin = "round";
      if (i === marca && !t.estado) { lc.strokeStyle = "#c22c1f"; lc.lineWidth = 7; lc.beginPath(); for (let n = 0; n <= 40; n++) { const q = -2.6 + (n / 40) * 6.7, g = 1 + n * 0.002; lc.lineTo((a + b) / 2 + Math.cos(q) * ((b - a) / 2 + 26) * g, 67 + Math.sin(q) * 53 * g); } lc.stroke(); }
      if (t.estado === "fuga") { lc.strokeStyle = "#c22c1f"; lc.lineWidth = 8; lc.beginPath(); for (let x = a; x <= b; x += 12) lc.lineTo(x, 114 + Math.sin(x * 0.09) * 5); lc.stroke(); }
      if (t.estado === "salvo") { const x = b + 42; lc.strokeStyle = "#2f7a4c"; lc.lineWidth = 13; lc.beginPath(); lc.moveTo(x - 24, 66); lc.lineTo(x - 6, 88); lc.lineTo(x + 30, 38); lc.stroke(); }
      if (t.estado === "manchado") { lc.fillStyle = "#c22c1f"; lc.font = `800 96px ${T.SERIF}`; lc.fillText("?", b + 46, 70); lc.font = `600 91px ${T.MONO}`; }
    });
    lienzo.needsUpdate = true; raya.offset.x = -c.s * 6;
  };
  // rodillos de goma con una raya en espiral: se ve que giran
  const raya = T.canvasTex(64, 64, (c) => { c.fillStyle = "#1e1c20"; c.fillRect(0, 0, 64, 64); c.strokeStyle = "#8d8576"; c.lineWidth = 9; for (const o of [-64, 0, 64]) { c.beginPath(); c.moveTo(o, 64); c.lineTo(o + 64, 0); c.stroke(); } }); raya.wrapS = raya.wrapT = THREE.RepeatWrapping; raya.repeat.set(2, 1);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.034, 24), new THREE.MeshStandardMaterial({ map: raya, roughness: 0.7 })); r.position.set(s * LADO, Y + 0.1, 0.024); pan.add(r); }

  // ---------------------------------------------------------------- aparatos
  const osc = T.canvasTex(220, 220, () => {}), oc = osc.image.getContext("2d") as T.Ctx; { const m = new THREE.Mesh(new THREE.CircleGeometry(0.086, 40), new THREE.MeshStandardMaterial({ color: "#05140d", emissive: "#ffffff", emissiveMap: osc, emissiveIntensity: 0.72, roughness: 0.15 })); m.position.set(0.45, 0.562, 0.012); pan.add(m); }
  const onda = (t: number, ruido: number) => { oc.fillStyle = "#03160d"; oc.fillRect(0, 0, 220, 220); oc.strokeStyle = "#12452c"; oc.lineWidth = 2; for (let i = 1; i < 6; i++) { oc.beginPath(); oc.moveTo(i * 36.6, 0); oc.lineTo(i * 36.6, 220); oc.moveTo(0, i * 36.6); oc.lineTo(220, i * 36.6); oc.stroke(); } oc.strokeStyle = "#8dffb8"; oc.lineWidth = 6; oc.lineJoin = "round"; oc.beginPath(); for (let x = 0; x <= 220; x += 4) { const b = Math.sin(x * 0.075 - t * 9) + Math.sin(x * 0.031 - t * 3.7) * 0.6 > 0 ? 1 : -1; oc.lineTo(x, 110 - b * 34 * (1 - ruido * 0.5) + (Math.random() - 0.5) * (4 + ruido * 150)); } oc.stroke(); osc.needsUpdate = true; };
  sobre(T.canvasTex(900, 320, (c) => { // vúmetro: la leyenda la cambió Ruth
    c.fillStyle = "#f0e4bf"; c.fillRect(0, 0, 900, 320); const cx = 450, cy = 420, R = 330; c.lineWidth = 34; for (const [a, b, q] of [[-0.86, -0.2, "#4d8a5a"], [-0.2, 0.36, "#d9a13a"], [0.36, 0.86, "#b9382c"]] as [number, number, string][]) { c.strokeStyle = q; c.beginPath(); c.arc(cx, cy, R, -Math.PI / 2 + a, -Math.PI / 2 + b); c.stroke(); } c.strokeStyle = "#2a2733"; for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 - 0.86 + (i / 12) * 1.72, g = i % 4 ? 24 : 44; c.lineWidth = i % 4 ? 4 : 7; c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26)); c.lineTo(cx + Math.cos(a) * (R - 26 - g), cy + Math.sin(a) * (R - 26 - g)); c.stroke(); }
    c.fillStyle = "#e9dcae"; c.save(); c.translate(450, 236); c.rotate(-0.015); c.fillRect(-200, -38, 400, 74); c.fillStyle = "#2a2733"; c.font = `italic 800 66px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("sospecha", 0, 0); c.restore();
  }), 0.5, 0.178, [0.98, 0.562, 0.0425]);
  const aguja = new THREE.Group(), pal = new THREE.Mesh(rbox(0.0075, 0.165, 0.004, 0.0015), new THREE.MeshStandardMaterial({ color: "#1b1824", roughness: 0.5 })); pal.position.y = 0.115; pal.castShadow = true; aguja.add(pal); aguja.position.set(0.98, 0.562 - 0.144, 0.05); pan.add(aguja);
  { const g = new THREE.Mesh(rbox(0.56, 0.034, 0.016, 0.006), new THREE.MeshStandardMaterial({ color: "#2a2c33", roughness: 0.45 })); g.position.set(0.98, 0.462, 0.048); pan.add(g); }

  // monitor: lo que teclea él, letra a letra
  const tubo = T.canvasTex(400, 300, (c) => T.paintScreen(c, 400, 300, [""], false));
  k.at({ p: [-1.06, 0.84, -0.42], r: [-0.06, 0.2, 0] }, () => {
    k.add(rbox(0.72, 0.1, 0.5, 0.03), mat.plastico, "#a99a7c", { p: [0, 0.03, 0] }); k.add(rbox(0.7, 0.56, 0.3, 0.05), mat.plastico, "#d3c5a3", { p: [0, 0.37, 0.05] }); k.add(rbox(0.52, 0.44, 0.3, 0.07), mat.plastico, "#c3b492", { p: [0, 0.36, -0.16] }); k.add(rbox(0.6, 0.45, 0.03, 0.025), mat.plastico, "#3a332c", { p: [0, 0.39, 0.196] });
    for (const x of [0.22, 0.28]) k.add(rcyl(0.014, 0.014, 0.02, 0.004, 14), mat.plastico, "#5a4f40", { p: [x, 0.12, 0.2], r: [Math.PI / 2, 0, 0] });
  });
  const crt = new THREE.Group(); crt.position.set(-1.06, 0.84, -0.42); crt.rotation.set(-0.06, 0.2, 0); scene.add(crt); { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.4125), new THREE.MeshStandardMaterial({ color: "#160a02", emissive: "#ffffff", emissiveMap: tubo, emissiveIntensity: 0.85, roughness: 1 })); m.position.set(0, 0.392, 0.2135); crt.add(m); const p = new THREE.Mesh(new THREE.SphereGeometry(0.01, 12, 8), glow("#ff5a2a", 1.6)); p.position.set(-0.28, 0.12, 0.205); crt.add(p); }
  k.add(rbox(0.8, 0.64, 0.5, 0.02), mat.madera, "#5f3a22", { p: [-1.06, 0.53, -0.48] });
  // lo que sostiene a Byte: dos tomos de listados sobre un archivador
  k.add(rbox(0.66, 0.62, 0.46, 0.02), mat.pintura, "#55685c", { p: [1.13, 0.53, -0.5] }); tt.listado([1.13, 0.84, -0.48], 0.07, 0.05);
  mug([-1.68, 0.22, 0.2], "#2f4f76"); mug([1.66, 0.22, 0.16], "#e2b23a"); k.at({ p: [1.58, 0.232, 0.36], r: [0, 0.5, 0] }, () => { k.add(rcyl(0.01, 0.01, 0.2, 0.002, 6), mat.pintura, "#d9a13a", { r: [0, 0, Math.PI / 2] }); });

  // ---------------------------------------------------------------- llaves
  const acero = new THREE.MeshStandardMaterial({ color: "#a4abb2", metalness: 0.85, roughness: 0.4 }), laton = new THREE.MeshStandardMaterial({ color: "#b98a35", metalness: 0.85, roughness: 0.42 }), cobre = new THREE.MeshStandardMaterial({ color: "#c4703c", metalness: 0.9, roughness: 0.34 }), hierro = new THREE.MeshStandardMaterial({ color: "#5d6069", metalness: 0.8, roughness: 0.45 });
  const aro = new THREE.Group(); pan.add(aro); { const m = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0058, 10, 48), acero); m.castShadow = true; aro.add(m); }
  const pieza = (g: THREE.Group, geo: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(geo, m); x.position.set(...p); x.rotation.set(...r); x.castShadow = true; g.add(x); };
  const antigua = (m: THREE.Material, l: number) => { const g = new THREE.Group(); for (const [x, y] of [[0, -0.026], [-0.021, -0.052], [0.021, -0.052]]) pieza(g, new THREE.TorusGeometry(0.0165, 0.0058, 9, 24), m, [x, y, 0]); pieza(g, rcyl(0.0125, 0.0125, 0.012, 0.004, 18), m, [0, -0.082, 0]); pieza(g, rcyl(0.0072, 0.0082, l, 0.003, 16), m, [0, -0.076 - l, 0]); for (const [y, w] of [[0.012, 0.036], [0.029, 0.026], [0.043, 0.036]]) pieza(g, rbox(w, 0.011, 0.0075, 0.002), m, [w / 2 + 0.004, -0.076 - l + y, 0]); return g; };
  const plana = (m: THREE.Material, l: number, cab: string) => { const g = new THREE.Group(), s = new THREE.Shape(); if (cab === "redonda") s.absarc(0, -0.034, 0.034, 0, Math.PI * 2, false); else { s.moveTo(-0.022, -0.004); s.lineTo(0.022, -0.004); s.lineTo(0.036, -0.03); s.lineTo(0.022, -0.06); s.lineTo(-0.022, -0.06); s.lineTo(-0.036, -0.03); } const h = new THREE.Path(); h.absarc(0, -0.016, 0.0095, 0, Math.PI * 2, true); s.holes.push(h); pieza(g, new THREE.ExtrudeGeometry(s, { depth: 0.005, bevelEnabled: true, bevelSize: 0.0016, bevelThickness: 0.0016, bevelSegments: 2, curveSegments: 20 }), m, [0, 0, -0.0025]);
    const b: [number, number][] = [[-0.011, -0.055], [0.011, -0.055]], n = 7; for (let i = 0; i <= n; i++) b.push([0.011 - (i % 2 ? 0.0085 : 0.0015), -0.072 - (i / n) * (l - 0.02)]); b.push([0, -0.066 - l], [-0.011, -0.056 - l]); pieza(g, plate(b, 0.0035, 0.001), m, [0, 0, -0.0018]); return g; };
  const casca = () => { const g = new THREE.Group(); pieza(g, new THREE.TorusGeometry(0.0085, 0.003, 8, 18), laton, [0, -0.008, 0]); pieza(g, new THREE.SphereGeometry(0.0265, 24, 16), laton, [0, -0.04, 0]); pieza(g, new THREE.TorusGeometry(0.0268, 0.0028, 8, 32), cobre, [0, -0.04, 0], [Math.PI / 2, 0, 0]); const neg = new THREE.MeshStandardMaterial({ color: "#1a0f08" }); pieza(g, rbox(0.034, 0.005, 0.02, 0.002), neg, [0, -0.0565, 0.0145], [0.55, 0, 0]); pieza(g, new THREE.SphereGeometry(0.0052, 10, 8), neg, [-0.0165, -0.054, 0.0165]); pieza(g, new THREE.SphereGeometry(0.0052, 10, 8), neg, [0.0165, -0.054, 0.0165]); return g; }; // el cascabel de Byte
  const colg = ([[antigua(hierro, 0.1), -0.62, 62, 0.014], [plana(laton, 0.082, "redonda"), -0.2, 84, 0.004], [antigua(laton, 0.084), 0.16, 70, 0.02], [plana(acero, 0.074, "hexagono"), 0.5, 92, 0.008], [casca(), 0.95, 120, 0.012]] as [THREE.Group, number, number, number][]).map(([g, a, dureza, z]) => { g.position.set(Math.sin(a) * 0.056, -Math.cos(a) * 0.056, z); aro.add(g); return { g, a0: a * 0.16, a: a * 0.16, v: 0, dureza, f: rnd(0.8, 1.2) }; });
  // chispas: unas pocas cuentas de luz junto a los bornes, y una bombilla que las hace notar en las caras
  const chispa = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.006), glow("#ffe9a8", 1.5)); m.visible = false; pan.add(m); return { m, vx: 0, vy: 0, vida: 0 }; }), arco = new THREE.PointLight("#ffe2a0", 0, 1.9, 1.3); arco.position.set(X, 0.56, 0.16); pan.add(arco);
  let px0 = X, vx0 = 0, prox = 0, golpe = 0; const P0 = new THREE.Vector3();
  const llaves = (dt: number, t: number, ruido: number, mano: number) => {
    const vib = ruido * 0.062 * Math.sin(t * 41) + ruido * 0.02 * Math.sin(t * 67), x = X + mano * 0.17 + vib, y = 0.79 - Math.min(1, ruido * 1.6) * 0.052 + ruido * 0.011 * Math.sin(t * 53);
    const vx = (x - px0) / Math.max(dt, 1e-3), ax = THREE.MathUtils.clamp((vx - vx0) / Math.max(dt, 1e-3), -90, 90); px0 = x; vx0 = vx; aro.position.set(x, y, 0.064); aro.rotation.z += (THREE.MathUtils.clamp(-vx * 0.16, -0.4, 0.4) - aro.rotation.z) * Math.min(1, dt * 16);
    for (const q of colg) { q.v += (-(q.a - q.a0) * q.dureza - q.v * 7 - ax * 1.15 * q.f) * dt; q.a = THREE.MathUtils.clamp(q.a + q.v * dt, -0.85, 0.85); q.g.rotation.z = q.a; q.g.rotation.x = Math.abs(q.v) * -0.012; q.g.rotation.y = q.a * 0.8 * q.f; }
    golpe = Math.max(0, golpe - dt * 9); if (ruido > 0.35 && t > prox) { prox = t + rnd(0.03, 0.09); golpe = 1; const c = chispa.find((q) => q.vida <= 0); if (c) { c.vida = rnd(0.1, 0.24); c.m.visible = true; c.m.position.set(X + (Math.random() < 0.5 ? -0.12 : 0.12) * rnd(0, 1.05), 0.548 + rnd(-0.015, 0.02), 0.092); c.vx = rnd(-0.5, 0.5); c.vy = rnd(0.05, 0.6); } }
    for (const c of chispa) if (c.vida > 0) { c.vida -= dt; c.vy -= dt * 2.4; c.m.position.x += c.vx * dt; c.m.position.y += c.vy * dt; c.m.scale.setScalar(Math.max(0.01, c.vida * 6)); if (c.vida <= 0) c.m.visible = false; } arco.intensity = golpe * ruido * 0.2;
    aro.visible = M.conLlaves; sam.agarra = M.conLlaves ? pan.localToWorld(P0.set(x, y + 0.058, 0.05)) : null; byte.sigue(!M.conLlaves ? null : [THREE.MathUtils.clamp((x - 1.1) * 0.62, -0.95, 0), 0.1]); verRuido = ruido;
  };

  // ---------------------------------------------------------------- gente
  gente ??= { sam: new Figure("sam"), ruth: new Figure("ruth"), byte: gato() }; const { sam, ruth, byte } = gente, mirar = V(X + 0.15, 0.5, 0);
  for (const [f, x, z, h] of [[sam, 0.02, -0.58, -0.05], [ruth, 0.6, -0.58, -0.24]] as [Figure, number, number, number][]) { f.position.set(x, f === ruth ? 0.075 : 0, z); f.heading = f.root.rotation.y = h; Object.assign(f, { gesture: "", mood: "normal", lookAt: null, speaking: false, walking: 0, sitting: false, typing: false, agarra: null }); scene.add(f.root); } sam.lookAt = ruth.lookAt = mirar;
  byte.put({ p: [1.16, 0.915, -0.47], ry: -0.25, pose: "sentado" }); byte.sigue(null); scene.add(byte.cat);

  // ---------------------------------------------------------------- luz
  const flexo = new THREE.SpotLight("#ffd9a6", 17, 6, 0.62, 0.85, 1.1); flexo.position.set(-1.35, 2.35, 1.9); flexo.target.position.set(0.1, 0.5, -0.05); flexo.castShadow = true; flexo.shadow.mapSize.set(1536, 1536); flexo.shadow.bias = -0.0004; flexo.shadow.normalBias = 0.008; flexo.shadow.radius = 4; scene.add(flexo, flexo.target);
  const cara = new THREE.SpotLight("#ffcf9a", 5.5, 5, 0.5, 0.9, 1.1); cara.position.set(1.5, 1.9, 1.7); cara.target.position.set(0.3, 1.05, -0.4); scene.add(cara, cara.target); const borde = new THREE.DirectionalLight("#8fb0ff", 1.5); borde.position.set(1.6, 2.6, -2.2); scene.add(borde);
  const ambar = new THREE.PointLight("#ffab4a", 0.7, 1.7, 1.4); ambar.position.set(-0.86, 1.2, 0.02); scene.add(ambar); scene.add(new THREE.HemisphereLight("#8ea4d8", "#3a2414", 0.5)); const fondo = new THREE.PointLight("#ffb870", 3.2, 4.2, 1.2); fondo.position.set(-0.4, 2.1, -1.2); scene.add(fondo);
  scene.add(k.build(), dyn); let verRuido = 0, tOnda = 0;
  const lejos = () => Math.max(1, 1.74 / (innerWidth / innerHeight)), plano = (p: V3, m: V3, fov: number, ap: number) => () => { const q = lejos(); return { pos: V(m[0] + (p[0] - m[0]) * q, m[1] + (p[1] - m[1]) * q, m[2] + (p[2] - m[2]) * q), look: V(...m), fov, focus: V(m[0], 0.55, -0.02), aperture: ap } as Shot; };
  const M: Mesa = {
    scene, sam, ruth, conLlaves: true, aguja: 0, cinta, llaves,
    planos: { todo: plano([0.02, 1.2, 3.42], [0.02, 0.79, 0], 25.5, 0.32), caras: () => ({ ...plano([0.34, 1.2, 2.5], [0.22, 1.02, -0.3], 24, 0.5)(), focus: V(0.25, 1.1, -0.3) }), llaves: () => ({ ...plano([-0.14, 1.26, 2.35], [-0.03, 0.9, -0.1], 25, 0.45)(), focus: V(-0.3, 0.85, -0.05) }) },
    monitor: (l, cur) => T.redraw(tubo, (c) => T.paintScreen(c, 400, 300, l.slice(-7), cur)),
    update(dt, t) {
      sam.position.z += ((M.conLlaves ? -0.42 : -0.58) - sam.position.z) * Math.min(1, dt * 4);
      aguja.rotation.z += (0.86 - M.aguja * 1.72 + Math.sin(t * 19) * 0.008 * (0.4 + M.aguja) - aguja.rotation.z) * Math.min(1, dt * 6); if (t > tOnda) { tOnda = t + 0.033; onda(t, verRuido); } luces.forEach((m, i) => (m.visible = Math.sin(t * (1.3 + (i % 7) * 0.5) + i * 2.1) > -0.35)); ambar.intensity = 0.7 + Math.sin(t * 27) * 0.02;
      sam.update(dt); ruth.update(dt); byte.update(dt, t);
    },
    dispose() {
      sam.agarra = ruth.lookAt = sam.lookAt = null; byte.sigue(null); for (const o of [sam.root, ruth.root, byte.cat]) o.removeFromParent();
      scene.traverse((o) => { if ((o as THREE.Light).isLight) (o as THREE.Light).dispose(); const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture && v !== env) v.dispose(); x.dispose(); } });
    },
  };
  return M;
}
