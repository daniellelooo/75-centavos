// Pega un trozo de página (el escritorio del PC, la hoja del atril) sobre un rectángulo del decorado en 3D.
// Así el PC está siempre vivo: se ve desde la silla en perspectiva y, al acercarse, es el mismo que se usa.
import * as THREE from "three";

type P2 = [number, number];
/** Matriz proyectiva que lleva el cuadrado unidad a cuatro puntos (arriba izquierda, arriba derecha, abajo derecha, abajo izquierda). */
function cuadrado([x0, y0]: P2, [x1, y1]: P2, [x2, y2]: P2, [x3, y3]: P2): number[] {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, h = (dx1 * sy - sx * dy1) / d;
  return [x1 - x0 + g * x1, y1 - y0 + g * y1, g, x3 - x0 + h * x3, y3 - y0 + h * y3, h, x0, y0, 1];
}

export class Ancla {
  private v = [0, 1, 2, 3].map(() => new THREE.Vector3());
  private ultimo = "";
  /** Esquinas en pantalla del último fotograma. */
  esquinas: P2[] = [[0, 0], [0, 0], [0, 0], [0, 0]];
  visible = true;
  /** w y h: medida de la página en píxeles propios; aw y ah: del rectángulo en el decorado, centrado en el objeto y en su plano XY. */
  constructor(readonly el: HTMLElement, readonly obj: THREE.Object3D, private w: number, private h: number, private aw: number, private ah: number) {
    Object.assign(el.style, { position: "fixed", left: "0", top: "0", width: `${w}px`, height: `${h}px`, transformOrigin: "0 0" });
  }
  /** Recoloca la página; `exacto` la deja recta y a escala redonda, para leer y escribir sin borrones. */
  toca(cam: THREE.PerspectiveCamera, W: number, H: number, exacto = false): void {
    const a = this.aw / 2, b = this.ah / 2, q = [[-a, b], [a, b], [a, -b], [-a, -b]];
    let fuera = !this.visible;
    this.esquinas = this.v.map((v, i) => { v.set(q[i][0], q[i][1], 0); this.obj.localToWorld(v).project(cam); if (v.z > 1 || v.z < -1) fuera = true; return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H] as P2; });
    const e = this.esquinas, xs = e.map((p) => p[0]), ys = e.map((p) => p[1]); if (Math.max(...xs) < -4 || Math.min(...xs) > W + 4 || Math.max(...ys) < -4 || Math.min(...ys) > H + 4) fuera = true;
    const cara = (e[1][0] - e[0][0]) * (e[3][1] - e[0][1]) - (e[1][1] - e[0][1]) * (e[3][0] - e[0][0]) > 0;
    let t = "";
    if (fuera || !cara) t = "no";
    else if (exacto) { const x = (e[0][0] + e[3][0]) / 2, y = (e[0][1] + e[1][1]) / 2, s = ((e[1][0] - e[0][0] + e[2][0] - e[3][0]) / 2) / this.w; t = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`; }
    else { const m = cuadrado(e[0], e[1], e[2], e[3]), i = this.w, j = this.h; t = `matrix3d(${[m[0] / i, m[1] / i, 0, m[2] / i, m[3] / j, m[4] / j, 0, m[5] / j, 0, 0, 1, 0, m[6], m[7], 0, 1].map((n) => +n.toFixed(8)).join()})`; }
    if (t === this.ultimo) return; this.ultimo = t;
    this.el.style.visibility = t === "no" ? "hidden" : "visible"; if (t !== "no") this.el.style.transform = t;
  }
}
