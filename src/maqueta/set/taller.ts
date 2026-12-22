// Lo que comparten las piezas del decorado: pinturas, láminas y objetos pequeños que se repiten.
import * as THREE from "three";
import { Kit, plate, rbox, rcyl, rnd, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";

export function taller() {
  const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
  const woodTex = T.wood(), plasterTex = T.plaster();
  const mat = {
    pintura: M({ roughness: 0.55 }), mate: M({ roughness: 0.92 }),
    madera: M({ roughness: 0.6, map: woodTex, bumpMap: woodTex, bumpScale: 0.6 }),
    metal: M({ roughness: 0.34, metalness: 0.85 }), plastico: M({ roughness: 0.42 }),
    yeso: M({ roughness: 0.95, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.8 }),
    loza: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.2, clearcoat: 1 }),
  };
  const k = new Kit(), dyn = new THREE.Group();
  const image = (tex: THREE.Texture, w: number, h: number, p: V3, r: V3 = [0, 0, 0], o: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, ...o }));
    m.position.set(...p); m.rotation.set(...r); m.receiveShadow = true; dyn.add(m); return m;
  };
  const glow = (color: string, i: number) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i) }); m.userData.base = m.color.clone(); return m; };
  const bulb = (r: number, p: V3, m: THREE.Material) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); b.position.set(...p); dyn.add(b); return b; };
  const mug = (p: V3, c: string) => k.at({ p, r: [0, rnd(0, 6), 0] }, () => {
    k.add(turned([[0, 0], [0.05, 0], [0.055, 0.01], [0.057, 0.115], [0.052, 0.12], [0.047, 0.112], [0.046, 0.09], [0, 0.09]], 24), mat.loza, c);
    k.add(new THREE.TorusGeometry(0.032, 0.009, 8, 18), mat.loza, c, { p: [0.066, 0.06, 0] });
    k.add(new THREE.CircleGeometry(0.046, 20), mat.loza, "#2a150b", { p: [0, 0.095, 0], r: [-Math.PI / 2, 0, 0] });
  });
  /** Vaso de cartón del café de la máquina. */
  const vaso = (p: V3, tumbado = false) => k.at({ p: tumbado ? [p[0], p[1] + 0.04, p[2]] : p, r: tumbado ? [Math.PI / 2, 0, rnd(0, 6)] : [0, 0, 0] }, () => {
    k.add(turned([[0, 0], [0.034, 0], [0.045, 0.1], [0.048, 0.104], [0.043, 0.1], [0.036, 0.02], [0, 0.02]], 18), mat.mate, "#f1ead9");
    k.add(turned([[0.0375, 0.028], [0.0425, 0.075]], 18), mat.mate, "#a65a34");
  });
  const papers = (p: V3, n: number, w = 0.26, d = 0.34) => { for (let i = 0; i < n; i++) k.add(rbox(w, 0.006, d, 0.001, 1), mat.mate, ["#f3ead4", "#efe4c8", "#f8f2e2"][i % 3], { p: [p[0] + rnd(-0.015, 0.015), p[1] + i * 0.007, p[2] + rnd(-0.015, 0.015)], r: [0, rnd(-0.14, 0.14), 0] }); };
  /** Listado de papel continuo, apilado en zigzag. */
  const listado = (p: V3, h: number, ry = 0) => k.at({ p, r: [0, ry, 0] }, () => { const n = Math.round(h / 0.014); for (let i = 0; i < n; i++) k.add(rbox(0.5 + rnd(-0.006, 0.006), 0.0135, 0.34, 0.002, 1), mat.mate, Math.floor(i / 2) % 2 ? "#a9c4a2" : "#e6dcc2", { p: [rnd(-0.008, 0.008) + Math.sin(i * 0.3) * 0.014 + (i % 9 === 0 ? 0.02 : 0), 0.007 + i * 0.014, rnd(-0.006, 0.006)] }); });
  const books = (p: V3, n: number, ry = 0) => k.at({ p, r: [0, ry, 0] }, () => { let y = 0; for (let i = 0; i < n; i++) { const h = rnd(0.035, 0.065); k.add(rbox(rnd(0.26, 0.32), h, rnd(0.2, 0.24), 0.008), mat.pintura, ["#8c2f24", "#24506b", "#c4893a", "#3d5d45", "#5b3a5e"][(rnd() * 5) | 0], { p: [0, y + h / 2, 0], r: [0, rnd(-0.2, 0.2), 0] }); y += h; } });
  const caja = (p: V3, w: number, h: number, d: number, ry = 0, abierta = false) => k.at({ p, r: [0, ry, 0] }, () => {
    k.add(rbox(w, h, d, 0.014), mat.mate, ["#b48a5a", "#c39a68", "#a97d4e"][(rnd() * 3) | 0], { p: [0, h / 2, 0] });
    if (abierta) { k.add(rbox(w * 0.9, 0.02, d * 0.9, 0.004), mat.mate, "#5e452c", { p: [0, h, 0] }); for (const s of [-1, 1]) k.add(rbox(w * 0.98, 0.012, d * 0.42, 0.003), mat.mate, "#c39a68", { p: [0, h + 0.05, s * d * 0.66], r: [-s * 0.55, 0, 0] }); for (let i = 0; i < 5; i++) k.add(rbox(w * 0.74, 0.16, 0.012, 0.002, 1), mat.mate, i % 2 ? "#f3ead4" : "#d6e6d0", { p: [0, h + 0.03, -d * 0.3 + i * d * 0.14], r: [rnd(-0.1, 0.1), 0, 0] }); }
    else k.add(rbox(w * 0.92, 0.006, 0.08, 0.002, 1), mat.mate, "#dcc598", { p: [0, h + 0.002, 0] });
    k.add(rbox(w * 0.36, h * 0.3, 0.008, 0.002, 1), mat.mate, "#f3ead4", { p: [0, h * 0.55, d / 2 + 0.002] });
    for (let i = 0; i < 2; i++) k.add(rbox(w * 0.24, 0.012, 0.01, 0.002, 1), mat.mate, "#4a4438", { p: [0, h * 0.6 - i * 0.045, d / 2 + 0.004] });
  });
  return { k, dyn, mat, image, glow, bulb, mug, vaso, papers, listado, books, caja, plate, rcyl };
}
export type Taller = ReturnType<typeof taller>;
