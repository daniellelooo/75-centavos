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
