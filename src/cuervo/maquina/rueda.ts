// La rueda de César: dos discos y un remache. Fuera, lo que llega; dentro, lo que dice. Se gira con la mano.
import * as THREE from "three";
import type { Carton } from "../papel/carton";
import type { Libro } from "../papel/libro";
import { recorta, type Ctx } from "../papel/tijera";
import { caja, disco, plano, raya, T, texto, patron } from "../papel/tinta";
import type { Toque } from "../papel/pliego";

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", P = Math.PI * 2 / 26;
const corona = (c: Ctx, R: number, r: number, px: number, t: string, al: string, tinta: string) => { for (let i = 0; i < 26; i++) { const a = i * P; c.save(); c.rotate(a); const d = `M${-R * Math.sin(P / 2)} ${-R * Math.cos(P / 2)}A${R} ${R} 0 0 1 ${R * Math.sin(P / 2)} ${-R * Math.cos(P / 2)}L${r * Math.sin(P / 2)} ${-r * Math.cos(P / 2)}A${r} ${r} 0 0 0 ${-r * Math.sin(P / 2)} ${-r * Math.cos(P / 2)}Z`; plano(c, d, i % 2 ? t : al); texto(c, ABC[i]!, 0, -(R + r) / 2 + px * 0.36, px, tinta, { peso: 700 }); c.restore(); } };
export class Rueda {
  readonly g = new THREE.Group(); readonly dentro = new THREE.Group(); ang = 0; private meta = 0; alGirar: ((salto: number) => void) | null = null; suelta: ((salto: number) => void) | null = null; manual = false; readonly toque: Toque; private ult = 0;
  constructor(readonly c: Carton, readonly L: Libro) {
    const fuera = c.malla(recorta([-152, -152, 152, 152], (x) => { disco(x, 0, 0, 150, T.tinta); corona(x, 147, 113, 21, T.nieve, T.hielo, T.tinta); disco(x, 0, 0, 113, T.noche); raya(x, "M0 -152L0 -140", T.tinta, 2); }, { k: 3.4, margen: 2.4, grosor: 0.03, tol: 0.1 }), { grano: 0.08 });
    const d = c.malla(recorta([-112, -112, 112, 112], (x) => { disco(x, 0, 0, 110, T.vino); corona(x, 107, 75, 20, T.rojo, "#b62522", "#fff3ec"); disco(x, 0, 0, 75, T.mostaza); x.save(); x.beginPath(); x.arc(0, 0, 75, 0, 7); x.clip(); x.globalAlpha = 0.6; x.fillStyle = patron(x, "lapiz", T.ocre, 0, 1.6); x.fillRect(-80, 0, 160, 80); x.restore(); raya(x, "M0 -62A62 62 0 1 1 -1 -62", T.ocre, 2); plano(x, "M-34 14C-22 -4 -14 -26 6 -30C18 -32 24 -24 24 -18L40 -12L24 -8C22 8 10 20 -6 22L-10 34L-14 22Z", T.noche); disco(x, 15, -20, 2.6, T.nieve); raya(x, "M-20 12C-10 8 0 0 6 -10", T.pizarra, 2); }, { k: 3.4, margen: 2.4, grosor: 0.03, tol: 0.1 }), { grano: 0.08 });
    d.position.z = 0.055; this.dentro.add(d); const clavo = c.malla(recorta([-12, -12, 12, 12], (x) => { disco(x, 0, 0, 11, T.ocre); disco(x, 0, -0.5, 9.6, T.mostaza); disco(x, -3, -3.4, 3, "#fbe6a6"); }, { k: 6, margen: 0, grosor: 0.05 }), { grano: 0 }); clavo.position.z = 0.1;
    const marco = c.malla(recorta([-23, -160, 23, -70], (x) => { caja(x, -22, -158, 44, 88, T.noche, 4); x.save(); x.globalCompositeOperation = "destination-out"; caja(x, -15, -151, 30, 74, "#000", 2); x.restore(); }, { k: 4, margen: 1.6, grosor: 0.02 }), { grano: 0 }); marco.position.z = 0.1; this.g.add(fuera, this.dentro, clavo, marco);
    this.toque = { nombre: "Gira la rueda", clic: () => {}, activo: () => this.manual, coge: (e) => this.coge(e) };
  }
  get salto(): number { return ((Math.round(this.ang / P) % 26) + 26) % 26; }
  /** El disco de dentro gira: la letra i de dentro queda bajo la i + salto de fuera. */
  private pinta(): void { this.dentro.rotation.z = -this.ang; this.c.sucio = 2; const s = this.salto; if (s !== this.ult) { this.ult = s; this.alGirar?.(s); } }
  private coge(e: PointerEvent): void {
    const o = this.L.pantalla(this.g.getWorldPosition(new THREE.Vector3())), A = (q: PointerEvent) => Math.atan2(q.clientY - o.y, q.clientX - o.x); let a = A(e); this.L.lienzo.style.cursor = "grabbing";
    const mueve = (q: PointerEvent) => { const b = A(q); let d = b - a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; a = b; this.ang += d; this.pinta(); }, fin = () => { removeEventListener("pointermove", mueve); removeEventListener("pointerup", fin); this.L.lienzo.style.cursor = ""; const de = this.ang, r = Math.round(de / P) * P; void this.L.tween(0.16, (k) => { this.ang = de + (r - de) * k; this.pinta(); }).then(() => this.suelta?.(this.salto)); };
    addEventListener("pointermove", mueve); addEventListener("pointerup", fin);
  }
  /** La gira el código, por el camino más corto hacia delante. */
  async va(s: number, d = 0.9): Promise<void> { const de = this.ang; let r = s * P; while (r < de - 1e-3) r += Math.PI * 2; if (r - de > Math.PI * 1.9) r -= Math.PI * 2; this.meta = r; await this.L.tween(d, (k) => { this.ang = de + (this.meta - de) * k; this.pinta(); }); this.ang = ((s % 26) + 26) % 26 * P; this.pinta(); }
  async da(n: number, d = 0.12): Promise<void> { const de = this.ang; await this.L.tween(d, (k) => { this.ang = de + n * P * k; this.pinta(); }); }
}
