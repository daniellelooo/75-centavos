// Objetos sueltos que salen en más de una escena de mesa: el sello de madera y las monedas de veinticinco.
import * as THREE from "three";
import { Kit, rbox, rcyl, turned } from "../engine/build";
import * as T from "../engine/textures";
import type { taller } from "./taller";

type Mat = ReturnType<typeof taller>["mat"];
/** El sello: goma, taco y puño torneado. Mide unos 0,3 de ancho y se apoya en y = 0. */
export function selloMadera(mat: Mat): THREE.Group {
  const g = new THREE.Group(), k = new Kit(); k.add(rbox(0.3, 0.016, 0.088, 0.004), mat.mate, "#7d1f18", { p: [0, 0.008, 0] }); k.add(rbox(0.316, 0.034, 0.104, 0.01), mat.madera, "#a46a3a", { p: [0, 0.033, 0] });
  k.add(turned([[0, 0], [0.034, 0], [0.03, 0.012], [0.016, 0.03], [0.015, 0.06], [0.026, 0.085], [0.034, 0.11], [0.032, 0.135], [0.02, 0.152], [0, 0.156]], 26), mat.madera, "#5b2f1a", { p: [0, 0.05, 0] }); k.add(turned([[0.0355, 0], [0.037, 0.004], [0.0355, 0.012]], 26), mat.metal, "#a87a2c", { p: [0, 0.049, 0] });
  g.add(k.build()); return g;
}
/** La marca que deja un sello rectangular, con la tinta comida por sitios. */
export const marcaDeSello = (texto: string, w = 660, h = 190) => T.canvasTex(w, h, (c) => {
  c.strokeStyle = c.fillStyle = "#b8231a"; c.lineWidth = 13; c.strokeRect(14, 14, w - 28, h - 28); c.lineWidth = 4; c.strokeRect(32, 32, w - 64, h - 64); c.font = `900 ${h * 0.55}px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(texto, w / 2, h * 0.53, w - 100);
  c.globalCompositeOperation = "destination-out"; for (let i = 0; i < 520; i++) { c.globalAlpha = 0.25 + Math.random() * 0.6; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 0.8 + Math.random() * 3.4, 0, 7); c.fill(); }
});
/** Monedas de veinticinco centavos: comparten cara. */
export function monedas(n: number): THREE.Group[] {
  const cara = T.canvasTex(256, 256, (c) => { const g = c.createRadialGradient(100, 90, 20, 128, 128, 128); g.addColorStop(0, "#f2eee2"); g.addColorStop(1, "#a9a496"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#77725f"; c.lineWidth = 7; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.stroke(); c.fillStyle = "#4d4a40"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 124px ${T.SERIF}`; c.fillText("25", 128, 124); c.font = `800 24px ${T.SERIF}`; c.fillText("CENTAVOS", 128, 198); });
  return Array.from({ length: n }, (_, i) => { const g = new THREE.Group(), b = new THREE.Mesh(rcyl(0.058, 0.058, 0.011, 0.003, 40), new THREE.MeshStandardMaterial({ color: "#c9c4b6", metalness: 0.85, roughness: 0.34 })), f = new THREE.Mesh(new THREE.CircleGeometry(0.0545, 36), new THREE.MeshStandardMaterial({ map: cara, metalness: 0.35, roughness: 0.42 })); b.castShadow = b.receiveShadow = true; f.rotation.x = -Math.PI / 2; f.position.y = 0.0114; g.add(b, f); g.rotation.y = [0.3, -0.5, 1.1][i % 3]; return g; });
}
/** La taza roja desportillada: esmalte crema por dentro y un mordisco en el borde que deja ver el barro. */
export function tazaRota(mat: Mat): THREE.Group {
  // muchos anillos cerca del borde: el corte sale limpio y el barro se queda en el canto
  const alto = 0.122, P: [number, number][] = [[0, 0], [0.05, 0], [0.056, 0.009], [0.058, 0.05]]; for (let y = 0.076; y < 0.118; y += 0.004) P.push([0.058, y]);
  P.push([0.0555, alto]); const fuera = P.length; for (let y = 0.117; y > 0.074; y -= 0.004) P.push([0.051, y]); P.push([0.05, 0.05], [0.046, 0.02], [0, 0.015]);
  const N = 120, g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), N), p = g.attributes.position, col = new Float32Array(p.count * 3), rojo = new THREE.Color("#b3241c"), crema = new THREE.Color("#efe3c9"), barro = new THREE.Color("#cfa878");
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, d = Math.abs(Math.atan2(Math.sin(a - 0.34), Math.cos(a - 0.34)) + 0.05) / 0.42, borde = d < 1 ? alto - 0.037 * (1 - d) ** 0.55 * (0.8 + 0.2 * Math.sin(a * 21)) : 9;
    for (let j = 0; j < P.length; j++) { const v = i * P.length + j, corta = p.getY(v) > borde; if (corta) p.setY(v, borde); (corta ? barro : j >= fuera ? crema : rojo).toArray(col, v * 3); }
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const o = new THREE.Group(), m = new THREE.Mesh(g, mat.loza), k = new Kit(); m.castShadow = m.receiveShadow = true;
  k.add(new THREE.TorusGeometry(0.032, 0.0095, 12, 28), mat.loza, "#b3241c", { p: [0.063, 0.062, -0.03], r: [0, 0.45, 0] });
  o.add(m, k.build()); o.scale.setScalar(1.22); return o;
}
