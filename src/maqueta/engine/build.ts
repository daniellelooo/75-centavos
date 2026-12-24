// Taller de la maqueta: piezas con bisel, torneadas, perfiladas y tubos. Todo lo que no
// se mueve se funde por material, para que la escena entera sean unas pocas llamadas.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];

let seed = 7;
/** Azar con semilla: la maqueta sale siempre igual. */
export const rnd = (a = 0, b = 1) => {
  seed = (seed * 16807) % 2147483647;
  return a + ((seed - 1) / 2147483646) * (b - a);
};

/** Los cantos de menos de un centímetro y medio van con un solo corte: la normal ya los redondea. */
export const rbox = (w: number, h: number, d: number, r = 0.02, seg = r > 0.015 ? 2 : 1): THREE.BufferGeometry =>
  new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

/** Pieza torneada: pares [radio, altura] de abajo arriba. */
export const turned = (profile: [number, number][], seg = 28): THREE.BufferGeometry =>
  new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), seg);

/** Cilindro con los cantos redondeados, apoyado en y = 0. */
export function rcyl(rBottom: number, rTop: number, h: number, bevel = 0.015, seg = 28): THREE.BufferGeometry {
  const b = Math.min(bevel, h / 2.1, rBottom * 0.9, rTop * 0.9);
  const p: [number, number][] = [[0, 0], [rBottom - b, 0]];
  for (let i = 1; i <= 3; i++) p.push([rBottom - b + Math.sin((i / 3) * Math.PI / 2) * b, b - Math.cos((i / 3) * Math.PI / 2) * b]);
  for (let i = 0; i <= 3; i++) p.push([rTop - b + Math.cos((i / 3) * Math.PI / 2) * b, h - b + Math.sin((i / 3) * Math.PI / 2) * b]);
  p.push([0, h]);
  return turned(p, seg);
}

export function tube(points: V3[], r: number, seg = 24, radial = 7): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(c, seg, r, radial, false);
}

export interface Section { y: number; rx: number; rz: number; cx?: number; cz?: number; n?: number }

/** Volumen de secciones superelípticas: sirve para ropa, brazos, zapatos y carcasas. */
export function loft(sections: Section[], rings = 24, radial = 32): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const cr = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const at = (u: number): Required<Section> => {
    const f = u * (sections.length - 1), i = Math.min(Math.floor(f), sections.length - 2), t = f - i;
    const s = [i - 1, i, i + 1, i + 2].map((k) => sections[Math.min(Math.max(k, 0), sections.length - 1)]);
    const g = (k: keyof Section, d: number) => cr(s[0][k] ?? d, s[1][k] ?? d, s[2][k] ?? d, s[3][k] ?? d, t);
    return { y: g("y", 0), rx: Math.max(g("rx", 0), 0.0005), rz: Math.max(g("rz", 0), 0.0005), cx: g("cx", 0), cz: g("cz", 0), n: g("n", 2) };
  };
  for (let j = 0; j <= rings; j++) {
    const s = at(j / rings);
    for (let i = 0; i <= radial; i++) {
      const a = (i / radial) * Math.PI * 2, c = Math.cos(a), si = Math.sin(a), e = 2 / s.n;
      pos.push(s.cx + Math.sign(si) * Math.pow(Math.abs(si), e) * s.rx, s.y, s.cz + Math.sign(c) * Math.pow(Math.abs(c), e) * s.rz);
      uv.push(i / radial, j / rings);
    }
  }
  const w = radial + 1, down = sections[sections.length - 1].y < sections[0].y;
  for (let j = 0; j < rings; j++) for (let i = 0; i < radial; i++) {
    const a = j * w + i, b = a + 1, c = a + w, d = c + 1;
    if (down) idx.push(a, d, b, a, c, d); else idx.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  // coser las normales de la costura
  const n = g.getAttribute("normal") as THREE.BufferAttribute;
  for (let j = 0; j <= rings; j++) {
    const a = j * w, b = a + radial;
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

/** Lámina recortada con grosor y bisel, en el plano XY. */
export function plate(pts: [number, number][], depth: number, bevel = 0.006): THREE.BufferGeometry {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 });
}

export interface Place { p?: V3; r?: V3; s?: V3 | number }

const toMatrix = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }: Place) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
  );

/** Junta piezas por material, cada una con su color de pintura. */
export class Kit {
  private buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];

  /** Todo lo que se añada dentro va respecto a este sitio. */
  at(place: Place, fn: () => void): void {
    this.stack.push(this.stack[this.stack.length - 1].clone().multiply(toMatrix(place)));
    fn();
    this.stack.pop();
  }

  add(geo: THREE.BufferGeometry, mat: THREE.Material, color: string, place: Place = {}): void {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    if (!g.getAttribute("uv")) g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(g.getAttribute("position").count * 2), 2));
    g.applyMatrix4(this.stack[this.stack.length - 1].clone().multiply(toMatrix(place)));
    const c = new THREE.Color(color), n = g.getAttribute("position").count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    const list = this.buckets.get(mat);
    if (list) list.push(g); else this.buckets.set(mat, [g]);
  }

  build(cast = true): THREE.Group {
    const out = new THREE.Group();
    for (const [mat, list] of this.buckets) {
      const m = new THREE.Mesh(mergeGeometries(list, false)!, mat);
      m.castShadow = cast && !mat.userData.sinSombra;
      m.receiveShadow = true;
      out.add(m);
    }
    return out;
  }
}
