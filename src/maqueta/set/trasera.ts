// Lo que se ve detrás de una mesa del sótano cuando la cámara se acerca: pared, tuberías, los armarios de la VAX
// y la ventana alta con la noche que toca. Y la gente que se sienta a esa mesa, que es siempre la misma.
import * as THREE from "three";
import { Figure } from "../actors/figure";
import { rbox, rnd, tube } from "../engine/build";
import * as T from "../engine/textures";
import { gato } from "./gato";
import type { Taller } from "./taller";

/** Devuelve las luces de los armarios, para que parpadeen. */
export function trasera({ k, dyn, mat, glow }: Taller, act: number): THREE.Mesh[] {
  k.add(rbox(9, 3.4, 0.1, 0.01), mat.yeso, "#4d6f5c", { p: [0, 1.7, -2.1] }); k.add(rbox(9, 1.0, 0.06, 0.01), mat.madera, "#5b3822", { p: [0, 0.5, -2.02] }); k.add(rbox(9, 0.06, 0.1, 0.015), mat.madera, "#734a2d", { p: [0, 1.02, -2.0] });
  for (const [y, r, c] of [[2.02, 0.05, "#8b5a3c"], [1.88, 0.035, "#9aa0a0"]] as [number, number, string][]) k.add(tube([[-4.5, y, -1.9], [0, y, -1.9], [4.5, y, -1.9]], r, 6, 14), mat.metal, c);
  const luces: THREE.Mesh[] = [];
  for (const [x, c] of [[-2.05, "#c8c1ad"], [-1.3, "#c8c1ad"], [1.75, "#c8c1ad"], [2.5, "#c8c1ad"]] as [number, string][]) { // los armarios de la VAX, al fondo
    k.add(rbox(0.7, 1.62, 0.6, 0.03), mat.pintura, c, { p: [x, 0.81, -1.6] }); k.add(rbox(0.62, 0.5, 0.02, 0.01), mat.plastico, "#25303a", { p: [x, 1.24, -1.29] }); k.add(rbox(0.62, 0.05, 0.02, 0.005), mat.pintura, "#9a4a2c", { p: [x, 0.94, -1.29] });
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.016, 10), glow(i % 4 ? "#ff8a2a" : "#7dff9a", 1.1)); m.position.set(x - 0.24 + (i % 5) * 0.12, 1.16 + Math.floor(i / 5) * 0.14, -1.27); dyn.add(m); luces.push(m); }
  }
  // ventana alta del sótano, con la noche que toca
  k.add(rbox(1.16, 0.5, 0.06, 0.02), mat.madera, "#d8ccb0", { p: [0.28, 1.72, -2.02] }); { const cielo = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 0.38), new THREE.MeshBasicMaterial({ map: T.canvasTex(256, 96, (c) => { const g = c.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, "#15254f"); g.addColorStop(1, act === 3 ? "#7e93c4" : "#31508c"); c.fillStyle = g; c.fillRect(0, 0, 256, 96); c.fillStyle = act === 3 ? "#f2f6ff" : "#b8c8ee"; for (let i = 0; i < (act === 5 ? 90 : act === 3 ? 60 : 24); i++) { const x = rnd(0, 256), y = rnd(0, 96); if (act === 5) c.fillRect(x, y, 1.4, rnd(6, 16)); else { c.beginPath(); c.arc(x, y, act === 3 ? rnd(1, 2.6) : rnd(0.5, 1.2), 0, 7); c.fill(); } } if (act === 3) c.fillRect(0, 74, 256, 22); }) })); cielo.position.set(0.28, 1.72, -1.985); dyn.add(cielo); } k.add(rbox(0.035, 0.4, 0.03, 0.006), mat.madera, "#d8ccb0", { p: [0.28, 1.72, -1.97] });
  return luces;
}

let gente: { sam: Figure; ruth: Figure; byte: ReturnType<typeof gato> } | null = null;
/** Sam, Ruth y Byte para las escenas de mesa. Hay que haber llamado antes a `cargarFiguras`. */
export const trio = () => (gente ??= { sam: new Figure("sam"), ruth: new Figure("ruth"), byte: gato() });
