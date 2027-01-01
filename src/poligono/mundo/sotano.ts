// Sótano, segunda parte: el pasillo de baldosa roja y el archivo rodante.
import type { DefCuarto } from "./cuarto";
import { carton, citofono, crt, emergencia, extintor, fluorescente, frusto, guirnalda, lampara, mesa, silla, teclado } from "./cosas";
import type { Obra, Op } from "../motor/obra";
import type { V3 } from "../motor/base";

const S: Op = { seg: 2, s: false };
/** Terminal en una repisa de pared. Devuelve dónde queda el vidrio. */
export function repisa(o: Obra, x: number, z: number, ry: number, g: number, y = 0.98) { o.con(x, 0, z, ry, () => { o.caja(0, y - 0.04, 0.24, 0.62, 0.04, 0.52, { t: "metal", c: "#8a9a9a", seg: 0.4, s: false }); for (const a of [-0.26, 0.26]) o.caja(a, y - 0.34, 0.06, 0.03, 0.3, 0.08, { ...S, c: "#5a6868" }); crt(o, 0, y, 0.18, 0, { g, sinPantalla: true, e: 0.95 }); teclado(o, 0, y, 0.43, 0); o.luz(g, [0, y + 0.24, 0.75], 0.5, 1.9); o.choca(0, 0.25, 0.7, 0.6); }); }
/** Reja de ascensor con dos hojas que se corren. */
export function ascensor(o: Obra, x: number, z: number, ry: number, n: string, h = 2.1) {
  o.con(x, 0, z, ry, () => { o.caja(-0.76, 0, 0.03, 0.14, h + 0.16, 0.14, { t: "dorado", c: "#ffffff", seg: 0.6, s: false }); o.caja(0.76, 0, 0.03, 0.14, h + 0.16, 0.14, { t: "dorado", c: "#ffffff", seg: 0.6, s: false }); o.caja(0, h, 0.03, 1.66, 0.34, 0.14, { t: "dorado", c: "#ffffff", seg: 0.6, s: false }); for (const s of [-1, 1]) o.parte(`${n}${s < 0 ? "I" : "D"}`, [s * 0.345, 0, 0], () => { o.caja(s * 0.345, 0.01, 0.0, 0.69, h - 0.01, 0.05, { t: "acero", c: "#dfe6ec", c2: "#8a94a2", seg: 0.5, s: false }); o.caja(s * 0.345, 0.3, 0.03, 0.46, 1.4, 0.01, { t: "acero", c: "#aab4c2", seg: 0.5, s: false }); o.caja(s * 0.03, 0, 0.03, 0.03, h, 0.012, { ...S, c: "#3a4250" }); }); o.caja(0.98, 1.02, 0.02, 0.13, 0.24, 0.04, { t: "dorado", c: "#ffffff", seg: 1, s: false }); });
}
export const LP = { amb: 0, a: 1, emer: 2, pant: 3, b: 4, c: 5, gas: 6, pilo: 7 } as const;
export const PASILLO: DefCuarto = {
  id: "pasillo", nombre: "Pasillo del sótano", reflejo: true, limite: [-6.9, -1.42, 6.9, 1.42],
  grupos: [[[0.62, 0.4, 0.34], 1], [[1, 0.86, 0.66], 1], [[1, 0.24, 0.12], 0], [[0.3, 1, 0.66], 1], [[1, 0.86, 0.66], 1], [[1, 0.86, 0.66], 1], [[1, 0.3, 0.62], 1], [[1, 0.62, 0.3], 1]],
  niebla: [[0.07, 0.025, 0.03], 6, 18, 0.85],
  camaras: [
    { id: "reloj", p: [-1.5, 2.3, 3.5], a: [-4.55, 1.0, -0.7], f: 45, z: [-6.9, -1.5, -2.9, 1.5] },
    { id: "medio", p: [3.0, 2.3, 3.9], a: [-0.75, 1.0, -0.5], f: 42, z: [-2.9, -1.5, 2.5, 1.5] },
    { id: "pases", p: [1.55, 2.25, 3.4], a: [5.05, 1.0, -0.6], f: 45, z: [2.5, -1.5, 6.9, 1.5] },
  ],
  arma(o) {
    const L = LP, X = 7, Z = 1.5, H = 2.7; o.luz(L.amb, [0, 2, 0], 0.5, 99, { libre: true });
    o.piso(-X, -Z, X, Z + 2.4, { t: "hidraulica", b: 0.3, e: 1.6, c: "#ffffff" }); o.cielo(-X, -Z, X, Z + 1, H, { t: "cemento", c: "#9a8a80" });
    const arr = { t: "pared", c: "#f0dcc0", c2: "#d9bd9c", seg: 0.45 }, aba = { t: "liso", c: "#a8442f", c2: "#6e2a22", seg: 0.45 }, filo = { c: "#3a1c18", seg: 1, s: false }, H2: [number, number, number, number][] = [[7.55, 8.95, 0, 2.15], [4.1, 5.5, 0, 2.1]];
    for (const [a, b, c, d, hue] of [[-X, -Z, X, -Z, H2], [X, -Z, X, Z, [[0.35, 1.9, 0, 2.3]]], [X, Z, -X, Z, []], [-X, Z + 1, -X, -Z, [[1.95, 2.95, 0, 2.1]]]] as [number, number, number, number, [number, number, number, number][]][]) { o.muro(a, b, c, d, 0, 1.2, aba, hue); o.muro(a, b, c, d, 1.2, 1.25, filo, hue); o.muro(a, b, c, d, 1.25, H, arr, hue); }
    // tubos del techo
    for (const [z, r, k] of [[-1.3, 0.09, "#c86a2e"], [-1.08, 0.05, "#d9c9a0"], [-0.92, 0.05, "#d9c9a0"]] as const) o.tubo([-X, H - 0.18, z], [X, H - 0.18, z], r, 7, { t: "metal", c: k, seg: 0.8 }); for (const x of [-5, -1.6, 1.9, 5.4]) o.caja(x, H - 0.3, -1.14, 0.06, 0.3, 0.6, { ...S, c: "#5a4038" });
    // puerta de la sala de cómputo
    o.parte("hojaC", [-7.02, 0, 1.05], () => o.caja(-7.03, 0.01, 0.55, 0.06, 2.08, 1.0, { c: "#7fa3a2", seg: 0.5, s: false, por: { X: { t: "puerta", lleno: true, c: "#ffffff", c2: "#a8b6b4" } } })); for (const z of [0.02, 1.08]) o.caja(-6.97, 0, z, 0.08, 2.14, 0.07, { ...S, c: "#e0b24a", seg: 0.6 }); o.caja(-6.97, 2.1, 0.55, 0.08, 0.07, 1.13, { ...S, c: "#e0b24a", seg: 0.6 });
    // reloj maestro en su mueble
    o.caja(-4.3, 0, -1.32, 1.56, 0.94, 0.34, { t: "madera", c: "#d9a878", c2: "#7a4a2a", seg: 0.4, e: 1 }); o.caja(-4.3, 1.28, -1.4, 1.46, 1.02, 0.18, { t: "madera", c: "#c99868", c2: "#8a5a34", seg: 0.4, e: 1 }); o.torno(-4.3, 2.3, -1.4, [[0, 0.5, 0.1], [0.1, 0.42, 0.09], [0.2, 0.1, 0.06], [0.28, 0.05]], 12, { t: "madera", c: "#c99868", s: false }); crt(o, -4.62, 0.94, -1.24, 0.12, { g: L.pant, sinPantalla: true, e: 0.82 }); teclado(o, -4.12, 0.94, -1.2, 0); o.luz(L.pant, [-4.5, 1.2, -0.7], 0.55, 2.2); o.choca(-4.3, -1.28, 1.6, 0.5);
    // ascensor del sótano
    ascensor(o, -2.2, -1.46, 0, "asc"); o.caja(-2.2, 2.12, -1.38, 0.5, 0.16, 0.02, { ...S, c: "#1b1d20" }); o.caja(-1.22, 1.12, -1.41, 0.05, 0.05, 0.03, { ...S, c: "#ffb04a", g: L.pilo, f: 1.2 });
    // gaseosas
    o.caja(-0.25, 0, -1.16, 0.84, 1.86, 0.66, { c: "#b3165a", c2: "#6a0c36", seg: 0.5, por: { Z: { t: "gaseosa", lleno: true, c: "#ffffff", g: L.gas, f: 0.75 } } }); o.choca(-0.25, -1.16, 0.86, 0.66); o.luz(L.gas, [-0.25, 1.1, -0.45], 0.9, 2.6);
    // reja del archivo
    o.caja(1.25, 2.16, -1.44, 1.56, 0.3, 0.12, { ...S, c: "#3a4a4c", seg: 0.6 }); o.quad([0.3, 0, -3.4], [2.2, 0, -3.4], [2.2, 2.4, -3.4], [0.3, 2.4, -3.4], { t: "cajas", c: "#a88858", c2: "#4a3624", s: false, seg: 0.6 }); o.piso(0.3, -3.4, 2.2, -1.5, { t: "cemento", c: "#8a6a44", s: false }); o.luz(L.b, [1.25, 2.1, -2.4], 0.9, 2.6, { libre: true }); o.parte("reja", [1.25, 0, -1.48], () => { for (let i = 0; i < 9; i++) o.caja(0.58 + i * 0.1675, 0.02, -1.5, 0.03, 2.12, 0.03, { ...S, c: "#aab4ae", seg: 0.7 }); for (const y of [0.1, 1.05, 2.05]) o.caja(1.25, y, -1.49, 1.4, 0.05, 0.03, { ...S, c: "#8a948e" }); });
    // aseo: balde, trapero y aviso
    o.torno(2.62, 0, -1.1, [[0, 0.14], [0.3, 0.19], [0.32, 0.2]], 10, { c: "#3a8ac0", s: false }); o.tubo([2.66, 0.1, -1.1], [2.86, 1.45, -1.42], 0.016, 5, { c: "#d9b070" }); o.con(3.15, 0, -0.95, 0.5, () => { for (const s of [1, -1]) o.quad([-0.17 * s, 0, 0.16 * s], [0.17 * s, 0, 0.16 * s], [0.13 * s, 0.56, 0.01 * s], [-0.13 * s, 0.56, 0.01 * s], { t: "aviso", lleno: true, s: false }); }); o.choca(2.75, -1.1, 0.5, 0.5);
    // pases y torniquete
    repisa(o, 3.95, -1.5, 0, L.pant); o.caja(5.05, 1.02, -1.46, 1.28, 0.94, 0.06, { ...S, c: "#26383a", seg: 0.5 }); o.caja(5.05, 1.98, -1.42, 1.34, 0.06, 0.14, { ...S, c: "#e0b24a" });
    for (const [a, b] of [[-1.5, -0.42], [0.86, 1.5]]) { for (const y of [0.45, 0.98]) o.tubo([5.95, y, a], [5.95, y, b], 0.022, 6, { t: "cepillado", c: "#dfe6e6" }); for (const q of [a + 0.05, b - 0.03]) o.tubo([5.95, 0, q], [5.95, 1.0, q], 0.026, 6, { t: "cepillado", c: "#dfe6e6" }); o.choca(5.95, (a + b) / 2, 0.1, b - a); }
    o.caja(5.95, 0, 0.62, 0.86, 0.98, 0.3, { t: "acero", c: "#dfe6ec", c2: "#77818e", seg: 0.4 }); o.caja(5.7, 0.985, 0.62, 0.16, 0.02, 0.14, { ...S, c: "#ff5a3c", g: L.pilo, f: 1 }); o.choca(5.95, 0.62, 0.86, 0.3); o.parte("torniquete", [5.95, 0.84, 0.42], () => { for (let i = 0; i < 3; i++) { const a = (i / 3) * 6.2832 + Math.PI / 2, d: V3 = [Math.cos(a) * 0.5, Math.sin(a) * 0.5, -0.46]; o.tubo([5.95, 0.84, 0.44], [5.95 + d[0] * 0.75, 0.84 + d[1] * 0.75, 0.44 + d[2]], 0.02, 6, { t: "cepillado", c: "#ffffff" }); } });
    // escalera que sube
    for (let i = 0; i < 9; i++) o.caja(7.1 + i * 0.3, 0, -0.38, 0.3, 0.18 * (i + 1), 1.55, { t: "cemento", c: "#c9b09a", c2: "#6e5a4e", seg: 0.5, s: false }); o.quad([7, 0, -1.16], [9.8, 0, -1.16], [9.8, 4, -1.16], [7, 4, -1.16], { ...arr, seg: 0.6 }); o.caja(7.06, 2.32, -0.38, 0.05, 0.34, 0.8, { ...S, c: "#0f7a46", por: { x: { t: "salida", lleno: true, c: "#ffffff", g: L.pilo, f: 0.6 } } }); o.luz(L.pilo, [6.6, 2.2, -0.4], 0.5, 2.6);
    citofono(o, 2.1, 1.3, -1.5, 0, L.pilo); citofono(o, -3.1, 1.3, -1.5, 0, L.pilo); extintor(o, -5.55, 0.7, -1.4, 0); o.quad([-6.5, 1.35, -1.49], [-5.95, 1.35, -1.49], [-5.95, 2.1, -1.49], [-6.5, 2.1, -1.49], { ...S, t: "afiche", lleno: true }); emergencia(o, -5.7, 2.3, -1.5, 0, L.emer, 1.9, 6); emergencia(o, 0.65, 2.42, -1.5, 0, L.emer, 1.9, 6); emergencia(o, 6.45, 2.4, -1.5, 0, L.emer, 1.9, 6);
    guirnalda(o, [[-6.9, 2.3, -1.44], [-5.1, 2.35, -1.44]], 6, [L.gas, L.pilo], 0.12);
    for (const [x, g] of [[-5.6, L.a], [-3.1, L.a], [-0.4, L.b], [2.2, L.b], [4.9, L.c]] as const) fluorescente(o, x, H, 0.1, 0, g, 1.2, 4.6);
    carton(o, 6.55, 0, 1.1, 0.3, 0.5, 0.4, 0.4, "cajaBanco", false);
  },
};

export const LA = { amb: 0, bomb: 1, emer: 2, pant: 3, led: 4, lamp: 5, nav: 6, pilo: 7 } as const;
/** Estantes rodantes: cuatro cuerpos largos, uno detrás de otro. Por el hueco del primero se asoma Wilson. */
export const ESTANTES = [-0.55, -1.55, -2.1, -2.65];
export const ARCHIVO: DefCuarto = {
  id: "archivo", nombre: "Archivo", limite: [-4.9, -3.1, 4.9, 3.1],
  grupos: [[[0.62, 0.48, 0.3], 1], [[1, 0.78, 0.44], 1], [[1, 0.24, 0.12], 0], [[0.3, 1, 0.66], 1], [[1, 0.66, 0.2], 1], [[1, 0.8, 0.5], 1], [[1, 0.44, 0.24], 1], [[1, 0.6, 0.3], 1]],
  niebla: [[0.09, 0.06, 0.03], 6, 17, 0.85],
  camaras: [
    { id: "estantes", p: [3.1, 2.55, 5.1], a: [-0.75, 1.24, -0.8], f: 42, z: [-4.9, -3.1, 1.9, 3.1] },
    { id: "consola", p: [-0.6, 2.35, 4.4], a: [2.75, 0.95, -0.9], f: 40, z: [1.9, -3.1, 4.4, 3.1] },
  ],
  arma(o) {
    const L = LA, X = 5, Z = 3.2, H = 3; o.luz(L.amb, [0, 2, 0], 0.5, 99, { libre: true }); o.piso(-X, -Z, X, Z + 2, { t: "cemento", c: "#d9b98a", e: 3 }); o.cielo(-X, -Z, X, Z + 1, H, { t: "cemento", c: "#8a6a44" });
    const w = { t: "pared", c: "#dcb474", c2: "#a87c48", seg: 0.5 }, z0 = { t: "liso", c: "#7a4a2a", c2: "#553018", seg: 0.5 }; for (const [a, b, c, d, hue] of [[-X, -Z, X, -Z, []], [X, -Z, X, Z, [[3.9, 5.1, 0, 2.15]]], [X, Z, -X, Z, []], [-X, Z + 2, -X, -Z, []]] as [number, number, number, number, [number, number, number, number][]][]) { o.muro(a, b, c, d, 0, 0.9, z0, hue); o.muro(a, b, c, d, 0.9, H, w, hue); }
    // rieles y estantes
    for (const x of [-3.2, -0.2]) o.caja(x, 0.002, -1.2, 0.07, 0.02, 4.0, { ...S, c: "#6d7678", seg: 0.6 });
    ESTANTES.forEach((z, i) => o.parte(`e${i}`, [-1.7, 0, z], () => {
      const t: Op = { t: "cajas", c: "#ffffff", c2: "#b9a488", seg: 0.5, e: 1.25, s: false }, W = 4.3, x0 = -1.7 - W / 2, d = 0.46; if (i === 0) { o.quad([x0, 0.06, z + d / 2], [x0 + 2.35, 0.06, z + d / 2], [x0 + 2.35, 2.3, z + d / 2], [x0, 2.3, z + d / 2], t); o.quad([x0 + 2.95, 0.06, z + d / 2], [x0 + W, 0.06, z + d / 2], [x0 + W, 2.3, z + d / 2], [x0 + 2.95, 2.3, z + d / 2], t); o.quad([x0 + 2.35, 0.06, z + d / 2], [x0 + 2.95, 0.06, z + d / 2], [x0 + 2.95, 1.24, z + d / 2], [x0 + 2.35, 1.24, z + d / 2], t); o.quad([x0 + 2.35, 1.86, z + d / 2], [x0 + 2.95, 1.86, z + d / 2], [x0 + 2.95, 2.3, z + d / 2], [x0 + 2.35, 2.3, z + d / 2], t); for (const [q, r] of [[2.35, 1], [2.95, -1]] as const) o.quad(r > 0 ? [x0 + q, 1.24, z + d / 2] : [x0 + q, 1.24, z - d / 2], r > 0 ? [x0 + q, 1.24, z - d / 2] : [x0 + q, 1.24, z + d / 2], r > 0 ? [x0 + q, 1.86, z - d / 2] : [x0 + q, 1.86, z + d / 2], r > 0 ? [x0 + q, 1.86, z + d / 2] : [x0 + q, 1.86, z - d / 2], { ...S, c: "#5a3a22" }); o.quad([x0 + 2.35, 1.24, z + d / 2], [x0 + 2.95, 1.24, z + d / 2], [x0 + 2.95, 1.24, z - d / 2], [x0 + 2.35, 1.24, z - d / 2], { ...S, c: "#8a948e" }); } else o.quad([x0, 0.06, z + d / 2], [x0 + W, 0.06, z + d / 2], [x0 + W, 2.3, z + d / 2], [x0, 2.3, z + d / 2], t);
      for (const s of [1, -1]) o.caja(-1.7 + (s * W) / 2, 0.04, z, 0.06, 2.3, d + 0.04, { t: "metal", c: "#c9b070", c2: "#7a6434", seg: 0.5, s: false }); o.caja(-1.7, 2.3, z, W + 0.1, 0.05, d + 0.04, { t: "metal", c: "#c9b070", seg: 0.8, s: false }); o.caja(-1.7, 0.02, z, W, 0.05, d, { ...S, c: "#4a4234" }); o.torno(-1.7 + W / 2 + 0.06, 1.05, z, [[-0.01, 0.15], [0.01, 0.15]], 12, { c: "#2b2f30", s: false }); o.quad([-1.7 + W / 2 + 0.034, 1.5, z + 0.18], [-1.7 + W / 2 + 0.034, 1.5, z - 0.18], [-1.7 + W / 2 + 0.034, 1.8, z - 0.18], [-1.7 + W / 2 + 0.034, 1.8, z + 0.18], { ...S, c: "#f2efe0", t: "papel", uv: [0.1, 0.1, 0.6, 0.5] });
    })); o.choca(-1.7, -1.6, 4.5, 2.7);
    // viga del letrero
    for (const x of [-3.5, 0.1]) o.tubo([x, 2.62, -0.1], [x, H, -0.1], 0.02, 5, { c: "#5a5a50" }); o.caja(-1.7, 2.42, -0.14, 3.9, 0.42, 0.08, { ...S, c: "#2a2018", seg: 0.8 });
    for (const z of [0.68, 1.92]) o.caja(4.98, 0, z, 0.1, 2.2, 0.08, { ...S, c: "#c9b070", seg: 0.6 }); o.caja(4.98, 2.14, 1.3, 0.1, 0.08, 1.32, { ...S, c: "#c9b070" }); o.quad([5.9, 0, 0.4], [5.9, 0, 2.2], [5.9, 2.3, 2.2], [5.9, 2.3, 0.4], { ...S, c: "#7a3424", c2: "#3a1a16" });
    // mesa de la consola
    mesa(o, 2.9, -1.45, 0, 1.7, 0.8, "#ffffff", false); crt(o, 2.75, 0.765, -1.5, 0, { g: L.pant, sinPantalla: true, e: 1.05 }); teclado(o, 2.75, 0.765, -1.2, 0); lampara(o, 3.5, 0.765, -1.5, -0.4, L.lamp, "#b3381e"); o.luz(L.lamp, [3.45, 1.02, -1.42], 1.3, 2.6); o.halo([3.48, 1.03, -1.44], 0.3, "#ffffff", L.lamp, 0.5); o.luz(L.pant, [2.75, 1.05, -0.9], 0.55, 2); silla(o, 2.5, -0.45, 2.9, "#7a4a1e");
    // ficheros con gavetas de tarjetas
    for (let i = 0; i < 3; i++) o.caja(-4.66, 0, 0.3 + i * 0.92, 0.6, 1.5, 0.88, { t: "madera", c: "#b98a58", c2: "#6e4828", seg: 0.5, por: { X: { t: "fichero", lleno: true, c: "#ffffff", c2: "#b9a080" } } }); o.choca(-4.66, 1.22, 0.62, 2.76); carton(o, -4.6, 1.5, 0.3, 1.57, 0.5, 0.3, 0.4, "cajaBanco"); carton(o, -4.62, 1.5, 1.35, 1.5, 0.6, 0.36, 0.44, "cajaBanco"); carton(o, -3.9, 0, 2.75, 0.4, 0.6, 0.44, 0.5, "cajaBanco"); carton(o, -3.85, 0.44, 2.72, 0.2, 0.5, 0.36, 0.42, "cajaBanco"); carton(o, 1.1, 0, -2.7, 0.1, 0.56, 0.42, 0.5, "cajaBanco"); carton(o, 1.15, 0.42, -2.72, -0.1, 0.5, 0.36, 0.42, "cajaBanco");
    // carrito con tarjetas
    o.con(0.95, 0, 1.55, 0.5, () => { o.caja(0, 0.16, 0, 0.9, 0.03, 0.5, { t: "metal", c: "#a8b0a4", seg: 0.5, s: false }); o.caja(0, 0.62, 0, 0.9, 0.03, 0.5, { t: "metal", c: "#a8b0a4", seg: 0.5 }); for (const a of [-0.42, 0.42]) for (const b of [-0.22, 0.22]) o.caja(a, 0, b, 0.03, 0.66, 0.03, { ...S, c: "#6d7678" }); for (let i = 0; i < 4; i++) o.caja(-0.3 + i * 0.2, 0.65, 0, 0.17, 0.12 + (i % 2) * 0.05, 0.3, { ...S, c: "#efdfae", por: { Z: { t: "tarjeta", uv: [0, 0, 1, 0.5], c: "#ffffff" } } }); o.choca(0, 0, 0.9, 0.5); });
    o.quad([0.6, 1.35, -3.19], [1.7, 1.35, -3.19], [1.7, 2.15, -3.19], [0.6, 2.15, -3.19], { ...S, t: "calendario", lleno: true }); citofono(o, 3.9, 1.3, -3.2, 0, L.pilo); extintor(o, 4.4, 0.7, -3.1, 0); emergencia(o, 4.1, 2.5, -3.2, 0, L.emer, 1.9, 7); emergencia(o, -4.98, 2.5, 1.6, Math.PI / 2, L.emer, 1.9, 7);
    guirnalda(o, [[1.2, 2.6, -3.15], [3.0, 2.64, -3.15], [4.9, 2.6, -3.15]], 6, [L.nav, L.lamp], 0.13);
    for (const [x, z] of [[-2.9, 1.5], [0.6, 1.5], [3.2, 0.9]]) { o.tubo([x, 2.3, z], [x, H, z], 0.008, 4, { c: "#1b1d20" }); o.torno(x, 2.28, z, [[0, 0.2], [0.05, 0.16], [0.12, 0.03]], 10, { c: "#3f5a44", s: false, tapas: false }); o.torno(x, 2.2, z, [[0, 0.012], [0.03, 0.045], [0.08, 0.03]], 7, { c: "#fff2c8", s: false, g: L.bomb, f: 1.8 }); o.halo([x, 2.23, z], 0.46, "#ffffff", L.bomb, 0.6); o.luz(L.bomb, [x, 2.16, z], 1.35, 5); o.cono([x, 2.26, z], 0.18, 1.15, 2.2, "#ffdfa0", L.bomb, 0.06); }
    frusto(o, -0.1, 0.06, 2.9, 0.4, 0.1, 0.34, 0.1, 0.3, { ...S, c: "#8a5a34" });
  },
};
