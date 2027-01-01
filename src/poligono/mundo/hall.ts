// Primer piso y segundo: el hall de mármol con la calle mojada detrás del vidrio, las oficinas de las doce ventanas y la cabina del ascensor.
import { azar } from "../motor/base";
import { lluvia } from "../motor/motas";
import type { Obra, Op } from "../motor/obra";
import { arbolito, cajon, carton, citofono, crt, emergencia, fluorescente, frusto, guirnalda, lampara, mesa, silla, teclado, telefono } from "./cosas";
import type { DefCuarto } from "./cuarto";
import { ascensor, repisa } from "./sotano";

const S: Op = { seg: 2, s: false };
/** Edificios de noche con las ventanas prendidas. */
export function ciudad(o: Obra, z: number, y: number, x0: number, x1: number, g: number, semilla = 3, f = 0.85, alto: [number, number] = [5, 12]) { const q = azar(semilla); let x = x0; while (x < x1) { const w = 2.2 + q() * 3.2, h = alto[0] + q() * (alto[1] - alto[0]), d = z - q() * 5, t = ["noche1", "noche2", "noche3"][Math.floor(q() * 3)]; o.caja(x + w / 2, y, d, w, h, 2, { t, c: "#ffffff", c2: "#9a86c8", e: 4.2, g, f, s: false, seg: 7, caras: "ZXxY" }); x += w + q() * 0.4; } }
/** El hueco del ascensor con la cabina esperando. */
export function fondoCabina(o: Obra, x: number, z: number, ry: number, g: number) { o.con(x, 0, z, ry, () => { const a = 0.72, h = 2.3, d = -1.45, m: Op = { t: "madera", c: "#e8a868", c2: "#8a5228", seg: 0.5, e: 1.2, s: false }; o.quad([-a, 0, d], [a, 0, d], [a, h, d], [-a, h, d], m); o.quad([-a, 0, 0], [-a, 0, d], [-a, h, d], [-a, h, 0], m); o.quad([a, 0, d], [a, 0, 0], [a, h, 0], [a, h, d], m); o.quad([-a, 0.002, 0], [a, 0.002, 0], [a, 0.002, d], [-a, 0.002, d], { t: "tapete", c: "#b23a3a", s: false, seg: 0.6 }); o.quad([-a, h, d], [a, h, d], [a, h, 0], [-a, h, 0], { c: "#fff0c8", g, f: 1.3, s: false }); o.luz(g, [0, 1.9, -0.6], 1.1, 2.6, { libre: true }); }); }
function taxi(o: Obra, x: number, z: number, g: number) { o.parte("taxi", [x, 0, z], () => o.con(x, 0, z, 0, () => { const k: Op = { ...S, c: "#f4b81e", c2: "#c07a10", g, f: 0.25 }; o.caja(0, 0.28, 0, 2.5, 0.42, 1.1, k); frusto(o, -0.1, 0.94, 0, 1.55, 0.5, 1.15, 0.46, 1.04, { ...S, c: "#2a3550", c2: "#5a7aa8" }, 0); o.caja(-0.1, 1.18, 0, 1.2, 0.04, 1.0, k); o.caja(-0.1, 1.22, 0, 0.34, 0.12, 0.16, { ...S, c: "#fff6d0", g, f: 1 }); for (const a of [-0.8, 0.8]) for (const b of [-0.54, 0.54]) o.con(a, 0.24, b, 0, () => o.torno(0, 0, 0, [[-0.05, 0.24], [0.05, 0.24]], 9, { c: "#15161c", s: false }), 1, Math.PI / 2); for (const b of [-0.36, 0.36]) { o.caja(1.26, 0.42, b, 0.04, 0.12, 0.2, { ...S, c: "#fff3c0", g, f: 1.6 }); o.caja(-1.26, 0.42, b, 0.04, 0.12, 0.16, { ...S, c: "#ff3a2a", g, f: 1.1 }); } o.halo([1.34, 0.48, 0.3], 0.5, "#ffe9a0", g, 0.7); })); }

export const LH = { amb: 0, oro: 1, emer: 2, pant: 3, nav: 4, nav2: 5, calle: 6, pilo: 7 } as const;
export const HALL: DefCuarto = {
  id: "hall", nombre: "Hall principal", reflejo: true, limite: [-6.9, -4.3, 6.9, 4.4],
  grupos: [[[0.34, 0.42, 0.78], 1], [[1, 0.8, 0.5], 1], [[1, 0.26, 0.14], 0], [[0.34, 0.9, 1], 1], [[1, 0.56, 0.24], 1], [[0.36, 0.6, 1], 1], [[1, 0.6, 0.26], 1], [[1, 0.7, 0.34], 1]],
  niebla: [[0.03, 0.045, 0.13], 10, 34, 0.62],
  camaras: [
    { id: "puerta", p: [3.4, 3.3, 7.9], a: [-2.3, 1.15, -1.7], f: 41, z: [-6.9, -4.4, 1.7, 4.5] },
    { id: "cajas", p: [-2.9, 3.1, 6.9], a: [3.7, 1.05, -1.5], f: 41, z: [1.7, -4.4, 6.9, 4.5] },
  ],
  arma(o) {
    const L = LH, X = 7, Z = 4.5, H = 4.6; o.luz(L.amb, [0, 2, 0], 0.5, 99, { libre: true });
    for (const [a, b, c, d] of [[-X, -Z, -1.15, Z + 2], [1.15, -Z, X, Z + 2], [-1.15, -Z, 1.15, -4.3]]) o.piso(a, b, c, d, { t: "marmolPiso", b: 0.4, e: 2.4, c: "#e6ecff" }); o.piso(-1.3, -4.4, 1.3, 6.5, { c: "#3a0f18", s: false, seg: 2 }, -0.05); o.cielo(-X, -Z, X, Z + 1, H, { t: "cemento", c: "#5a68a0" }); o.quad([-1.15, 0, 6.5], [1.15, 0, 6.5], [1.15, 0, -4.3], [-1.15, 0, -4.3], { t: "alfombra", uv: [0, 0, 1, 5], seg: 0.5, s: false });
    const aba: Op = { t: "marmolOscuro", c: "#c4d4ff", c2: "#7a8cc8", seg: 0.5, b: 0 }, arr: Op = { t: "pared", c: "#5d74bd", c2: "#40549a", seg: 0.6 }, filo: Op = { t: "dorado", c: "#ffffff", seg: 1, s: false };
    const W: [number, number, number, number, [number, number, number, number][]][] = [[-X, -Z, X, -Z, [[5.4, 8.6, 0, 3], [0.71, 2.09, 0, 2.1]]], [X, -Z, X, Z, []], [-X, Z + 1, -X, -Z, [[1.9, 3.2, 0, 2.3], [5.6, 6.9, 0, 2.4]]]];
    for (const [a, b, c, d, hue] of W) { o.muro(a, b, c, d, 0, 2.95, aba, hue); o.muro(a, b, c, d, 2.95, 3.06, filo, hue); o.muro(a, b, c, d, 3.06, H, arr, hue); o.muro(a, b, c, d, 0, 0.14, { c: "#0e1838", s: false }, hue.map((h) => [h[0], h[1], 0, 9])); }
    for (const x of [-6.7, -2.0, 2.0, 6.7]) { o.caja(x, 0, -4.4, 0.42, H - 0.3, 0.3, { t: "marmolOscuro", c: "#dbe6ff", c2: "#8a9cd4", seg: 0.5, s: false }); o.caja(x, H - 0.62, -4.36, 0.54, 0.2, 0.42, filo); o.caja(x, 0, -4.36, 0.54, 0.2, 0.42, filo); }
    // puertas de vidrio y la calle
    for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) o.caja(x, 0, -4.5, 0.07, 2.98, 0.1, { ...filo, seg: 0.6 }); for (const y of [0, 1.02, 2.28, 2.94]) o.caja(0, y, -4.5, 3.26, 0.07, 0.1, { ...filo, seg: 0.6 }); for (const x of [-0.12, 0.12]) o.tubo([x, 0.95, -4.4], [x, 1.5, -4.4], 0.022, 6, { t: "dorado", c: "#ffffff" }); o.vidrio([-1.6, 0, -4.48], [1.6, 0, -4.48], [1.6, 3, -4.48], [-1.6, 3, -4.48], { t: "lluviaV", c: "#8fb4ff", seg: 0.8 }, 0.13); o.choca(0, -4.5, 3.4, 0.2);
    o.piso(-9, -6.6, 9, -4.5, { t: "cemento", c: "#7d86b0", b: 0.25, s: false, seg: 0.8 }); o.piso(-16, -13, 16, -6.6, { t: "asfalto", c: "#7a86c0", b: 0.5, s: false, seg: 1.2 }, -0.02); o.caja(0, -0.1, -6.62, 18, 0.12, 0.16, { ...S, c: "#9aa3c0" }); ciudad(o, -13.4, -0.1, -15, 15, L.calle, 11, 0.7, [5, 9]); o.quad([-30, -1, -24], [30, -1, -24], [30, 18, -24], [-30, 18, -24], { c: "#141a44", c2: "#5a3a6a", s: false, seg: 8, g: L.calle, f: 0.5 });
    for (let i = 0; i < 7; i++) o.caja(-12 + i * 3.9, 0, -12.35, 2.4, 2.1, 0.1, { ...S, c: ["#3f5a8a", "#8a3a4a", "#3f7a6a", "#a8703a"][i % 4], c2: "#1a1f3a", g: L.calle, f: 0.15 });
    for (const x of [-3.0, 4.4]) { o.tubo([x, 0, -6.4], [x, 4.3, -6.4], 0.05, 6, { c: "#2a3152" }); o.tubo([x, 4.3, -6.4], [x + 0.7, 4.5, -6.4], 0.035, 5, { c: "#2a3152" }); o.caja(x + 0.85, 4.4, -6.4, 0.4, 0.1, 0.2, { ...S, c: "#ffb45a", g: L.calle, f: 2 }); o.halo([x + 0.85, 4.38, -6.3], 1.1, "#ffb050", L.calle, 0.75); o.luz(L.calle, [x + 0.85, 4.2, -6.1], 2.3, 8.5); o.cono([x + 0.85, 4.38, -6.4], 0.2, 2.2, 4.3, "#ffb050", L.calle, 0.09); } o.luz(L.calle, [0, 2.4, -4.9], 1.0, 5.4); taxi(o, 3.1, -7.9, L.calle);
    // ascensor, letrero de febreros y consola
    ascensor(o, -5.6, -4.44, 0, "asc"); fondoCabina(o, -5.6, -4.52, 0, L.pilo); o.caja(-5.6, 2.16, -4.32, 0.62, 0.2, 0.03, { ...S, c: "#1b1d20" }); repisa(o, -3.9, -4.5, 0, L.pant); o.caja(-3.9, 1.5, -4.47, 1.46, 1.02, 0.06, filo);
    // cajero
    o.caja(-2.75, 0, -4.2, 0.78, 1.86, 0.62, { c: "#dfe3ea", c2: "#8a94b0", seg: 0.45, por: { Z: { t: "cajeroF", lleno: true, c: "#ffffff" } } }); o.caja(-2.86, 1.04, -3.885, 0.4, 0.28, 0.01, { ...S, c: "#0c1420" }); o.caja(-2.75, 1.86, -4.2, 0.82, 0.24, 0.66, { ...S, c: "#1f4f9a", g: L.pant, f: 0.35 }); o.luz(L.pant, [-2.75, 1.3, -3.4], 0.75, 2.2); o.choca(-2.75, -4.2, 0.8, 0.64);
    // árbol y pesebre
    arbolito(o, 3.25, 0, -3.55, 2.55, [L.nav, L.nav2]); o.choca(3.25, -3.55, 1.1, 1.1); o.luz(L.nav, [3.1, 1.7, -2.6], 1.25, 4.4); o.luz(L.nav2, [3.5, 2.6, -2.7], 0.7, 3.6); o.halo([3.25, 2.95, -3.5], 0.7, "#ffd76a", L.nav, 0.9);
    o.con(2.95, 0, -2.25, 0, () => { o.caja(0, 0, 0, 1.9, 0.46, 0.8, { t: "madera", c: "#b0703c", c2: "#6a3c1c", seg: 0.5 }); o.caja(0, 0.46, 0, 1.9, 0.05, 0.8, { ...S, t: "musgo", c: "#ffffff", e: 1 }); for (const [x, z, w, h, k] of [[-0.68, -0.18, 0.3, 0.22, "#f2e2c0"], [-0.34, -0.25, 0.22, 0.28, "#e8c8a0"], [0.72, -0.2, 0.3, 0.2, "#f4ead0"]] as const) { o.caja(x, 0.51, z, w, h, 0.2, { ...S, c: k }); for (const s of [1, -1]) o.quad([x - (w / 2 + 0.03) * s, 0.51 + h, z + 0.13 * s], [x + (w / 2 + 0.03) * s, 0.51 + h, z + 0.13 * s], [x + (w / 2 + 0.03) * s, 0.62 + h, z], [x - (w / 2 + 0.03) * s, 0.62 + h, z], { ...S, c: "#c0452a" }); o.caja(x + 0.03, 0.56, z + 0.102, 0.06, 0.08, 0.005, { ...S, c: "#ffd76a", g: L.nav, f: 1.3 }); } const mu = (x: number, z: number, k: string, e = 1) => { o.torno(x, 0.51, z, [[0, 0.05 * e], [0.12 * e, 0.035 * e]], 7, { c: k, s: false }); o.torno(x, 0.51 + 0.12 * e, z, [[0, 0.028 * e], [0.03 * e, 0.036 * e], [0.065 * e, 0.02 * e]], 7, { c: "#e0a878", s: false }); }; mu(0.1, 0.02, "#3a6ac0"); mu(0.36, 0.04, "#8a5a2a", 1.08); o.caja(0.23, 0.51, 0.12, 0.13, 0.05, 0.07, { ...S, c: "#d9b060" }); mu(-0.2, 0.2, "#8a2a8a", 0.95); mu(-0.36, 0.18, "#c03a2a", 1); mu(-0.52, 0.16, "#2a8a6a", 0.95); for (const [x, z] of [[0.6, 0.16], [0.76, 0.1], [0.68, 0.26]]) { o.caja(x, 0.55, z, 0.1, 0.06, 0.06, { ...S, c: "#f6f2e6" }); o.caja(x - 0.06, 0.58, z, 0.04, 0.045, 0.045, { ...S, c: "#3a3030" }); } o.choca(0, 0, 1.95, 0.85); });
    // cajas de atención
    o.caja(5.55, 0, 0.9, 0.56, 1.08, 5.4, { t: "taquilla", c: "#ffffff", c2: "#a88c84", seg: 0.5, por: { x: { t: "taquilla", uv: [0, 0, 5, 1] } } }); o.caja(5.5, 1.08, 0.9, 0.74, 0.06, 5.5, { t: "marmolOscuro", c: "#dbe6ff", seg: 0.7, s: false }); o.choca(5.55, 0.9, 0.7, 5.5); o.caja(5.5, 2.16, 0.9, 0.2, 0.46, 5.5, { t: "taquilla", c: "#ffffff", seg: 0.6, s: false, por: { x: { t: "liso", c: "#1c2c60" } } }); o.caja(5.5, 2.12, 0.9, 0.24, 0.05, 5.5, filo); for (let i = 0; i <= 33; i++) { const z = -1.8 + i * 0.164, v = [-0.9, 0.9, 2.7].some((c) => Math.abs(z - c) < 0.3); o.tubo([5.45, v ? 1.62 : 1.14, z], [5.45, 2.14, z], 0.013, 4, { t: "dorado", c: "#ffffff", seg: 0.5 }); } for (const z of [-0.9, 0.9, 2.7]) { o.caja(5.45, 1.58, z, 0.05, 0.05, 0.74, filo); crt(o, 5.95, 1.0, z + 0.1, -Math.PI / 2 - 0.2, { g: L.pant, e: 0.85 }); lampara(o, 5.42, 1.14, z - 0.5, -1.2, L.oro, "#1f6a5a"); } o.luz(L.oro, [4.9, 2.0, 0.9], 0.9, 4); o.luz(L.pant, [5.2, 1.4, 1.2], 0.35, 2.4);
    for (const z of [-0.9, 2.7]) { for (const x of [4.1, 4.75]) o.torno(x, 0, z - 0.8, [[0, 0.13], [0.03, 0.12], [0.05, 0.025], [0.9, 0.025], [0.93, 0.05], [0.98, 0.04]], 8, { t: "dorado", c: "#ffffff", s: false }); o.tubo([4.1, 0.86, z - 0.8], [4.75, 0.86, z - 0.8], 0.022, 5, { c: "#a81f2c" }); }
    // turnos y su terminal
    repisa(o, 4.35, -4.5, 0, L.pant); o.caja(4.9, 2.34, -4.46, 1.86, 0.84, 0.08, filo);
    // banca, buzón nocturno, timbre y escaleras
    o.con(-6.45, 0, -1.9, Math.PI / 2, () => { o.caja(0, 0.38, 0, 1.3, 0.08, 0.46, { t: "madera", c: "#c08048", seg: 0.5 }); o.caja(0, 0.46, -0.2, 1.3, 0.5, 0.05, { t: "madera", c: "#b07040", seg: 0.5, s: false }); for (const a of [-0.58, 0.58]) o.caja(a, 0, 0, 0.07, 0.38, 0.42, { ...S, c: "#d9a441" }); o.choca(0, 0, 1.34, 0.5); }); o.caja(1.98, 0.96, -4.18, 0.5, 0.52, 0.16, { ...filo, seg: 0.5, por: { Z: { t: "buzonF", lleno: true, c: "#ffffff" } } }); o.caja(1.98, 1.19, -4.085, 0.4, 0.03, 0.04, { ...S, c: "#ffe3a0" });
    for (let i = 0; i < 6; i++) o.caja(-7.15 - i * 0.28, -0.2 * (i + 1), 2.95, 0.28, 0.2, 1.3, { t: "cemento", c: "#a08a94", s: false, seg: 0.6 }); for (let i = 0; i < 10; i++) o.caja(-7.15 - i * 0.28, 0, -0.75, 0.28, 0.19 * (i + 1), 1.3, { t: "marmolOscuro", c: "#c4d0f4", c2: "#5a6aa4", s: false, seg: 0.6 }); for (const [z, y] of [[2.95, 2.3], [-0.75, 2.4]] as const) { o.caja(-6.98, y, z, 0.06, 0.1, 1.44, filo); for (const s of [-0.69, 0.69]) o.caja(-6.98, 0, z + s, 0.06, y, 0.09, filo); } o.quad([-10, -0.1, 0], [-10, -0.1, -1.5], [-10, 4, -1.5], [-10, 4, 0], { ...S, c: "#2a3a7a" }); o.quad([-9, -1.5, 3.7], [-9, -1.5, 2.2], [-9, 2.4, 2.2], [-9, 2.4, 3.7], { ...S, c: "#3a1a24" });
    // araña de luces y guirnaldas
    o.con(0, 3.62, 0.3, 0, () => { o.tubo([0, 0, 0], [0, 1, 0], 0.02, 5, { t: "dorado", c: "#ffffff" }); o.torno(0, 0.02, 0, [[0, 0.06], [0.1, 0.16], [0.2, 0.05]], 8, { t: "dorado", c: "#ffffff", s: false }); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72; o.tubo([0, 0.06, 0], [x, 0, z], 0.018, 4, { t: "dorado", c: "#ffffff" }); o.torno(x, 0, z, [[0, 0.05], [0.03, 0.055], [0.05, 0.02], [0.14, 0.022]], 6, { cols: ["#d9a441", "#d9a441", "#fff3d0", "#fff3d0"], s: false }); o.torno(x, 0.15, z, [[0, 0.018], [0.05, 0.03], [0.1, 0.004]], 5, { c: "#fff2c0", g: L.oro, f: 2, s: false }); o.halo([x, 0.21, z], 0.2, "#ffd890", L.oro, 0.8); } }); o.luz(L.oro, [0, 3.5, 0.3], 1.55, 9); o.luz(L.oro, [-4.4, 3.2, -1.6], 0.8, 5); o.luz(L.oro, [4.2, 3.4, 0.6], 0.5, 4.6);
    guirnalda(o, [[-4.6, 3.3, -4.3], [-2.0, 3.45, -4.2], [0, 3.3, -4.2], [2.0, 3.45, -4.2], [4.6, 3.5, -4.3], [6.8, 3.3, -4.3]], 7, [L.nav, L.nav2, L.nav], 0.2); for (const x of [-3.2, 0, 2.2]) o.luz(x ? L.nav2 : L.nav, [x, 3.1, -3.8], 0.55, 2.8);
    citofono(o, -4.72, 1.28, -4.49, 0, L.pilo); emergencia(o, -6.95, 2.72, 1.3, Math.PI / 2, L.emer, 2.1, 9); emergencia(o, 2.5, 3.2, -4.45, 0, L.emer, 1.9, 8); telefono(o, 5.35, 1.14, 1.9, -1.2, "#1f4f9a"); cajon(o, 6.6, -3.0, -Math.PI / 2, 1, "#8a9ac0");
    o.caja(-4.72, 0, -3.95, 0.2, 0.9, 0.2, { ...S, c: "#3a4468" }); frusto(o, -4.72, 1.0, -3.95, 0.3, 0.3, 0.3, 0.02, 0.36, { ...S, c: "#e8ecf8" }, 0);
  },
  listo(c) { const l = lluvia(-8, 8, 0, 6, -12, -4.9, 420); c.pon(l); c.datos.lluvia = l; },
};

// ---------------------------------------------------------------- segundo piso
export const LO = { amb: 0, tubo: 1, emer: 2, pant: 3, nav: 4, lamp: 5, calle: 6, pilo: 7 } as const;
export const VX = (i: number) => -5.25 + i * 0.955;
export const OFICINAS: DefCuarto = {
  id: "oficinas", nombre: "Segundo piso", limite: [-5.9, -2.8, 5.9, 2.9],
  grupos: [[[0.5, 0.36, 0.72], 1], [[0.94, 0.82, 1], 1], [[1, 0.24, 0.16], 0], [[0.4, 1, 0.8], 1], [[1, 0.5, 0.3], 1], [[1, 0.72, 0.4], 1], [[1, 0.6, 0.34], 1], [[1, 0.6, 0.3], 1]],
  niebla: [[0.1, 0.045, 0.15], 9, 40, 0.6],
  camaras: [
    { id: "ascensor", p: [0.9, 2.5, 5.3], a: [-3.2, 1.05, -0.9], f: 43, z: [-5.9, -2.9, 0, 3] },
    { id: "escritorios", p: [-1.1, 2.5, 5.3], a: [2.9, 1.05, -0.9], f: 43, z: [0, -2.9, 5.9, 3] },
  ],
  arma(o) {
    const L = LO, X = 6, Z = 3, H = 2.9; o.luz(L.amb, [0, 2, 0], 0.5, 99, { libre: true }); o.piso(-X, -Z, X, Z + 2.5, { t: "tapeteV", c: "#ffffff", e: 2 }); o.cielo(-X, -Z, X, Z + 1, H, { t: "techo", c: "#a48cc4", e: 1.3 });
    const w: Op = { t: "pared", c: "#c9a8d8", c2: "#9a78b4", seg: 0.5 }, z0: Op = { c: "#5a3a78", c2: "#42285c", seg: 0.5 }, hv = Array.from({ length: 12 }, (_, i) => [VX(i) - 0.4 + X, VX(i) + 0.4 + X, 0.95, 2.4] as [number, number, number, number]);
    for (const [a, b, c, d, hue] of [[-X, -Z, X, -Z, hv], [X, -Z, X, Z + 1, [[3.9, 5.2, 0, 2.3]]], [-X, Z + 1, -X, -Z, [[4.51, 5.89, 0, 2.1]]]] as [number, number, number, number, [number, number, number, number][]][]) { o.muro(a, b, c, d, 0, 0.8, z0, hue.filter((h) => h[2] === 0)); o.muro(a, b, c, d, 0.8, H, w, hue); }
    // marcos de las doce ventanas, repisa y la ciudad
    for (let i = 0; i < 12; i++) { const x = VX(i); for (const s of [-0.42, 0.42]) o.caja(x + s, 0.92, -2.97, 0.05, 1.52, 0.1, { ...S, c: "#f0d8f4", seg: 0.8 }); o.caja(x, 2.4, -2.97, 0.88, 0.05, 0.1, { ...S, c: "#f0d8f4" }); o.vidrio([x - 0.4, 0.95, -3.1], [x + 0.4, 0.95, -3.1], [x + 0.4, 2.4, -3.1], [x - 0.4, 2.4, -3.1], { c: "#a8b8ff", t: "lluviaV" }, 0.1); } o.caja(0, 0.88, -2.9, 11.6, 0.05, 0.24, { t: "madera", c: "#d8a0c0", seg: 0.7, s: false });
    o.quad([-34, -6, -30], [34, -6, -30], [34, 20, -30], [-34, 20, -30], { c: "#241a58", c2: "#c8587a", s: false, seg: 6, g: L.calle, f: 0.8 }); ciudad(o, -12, -6, -18, 18, L.calle, 21, 0.85, [7, 11]); ciudad(o, -20, -6, -26, 26, L.calle, 5, 0.6, [10, 16]); cerro(o, -27, -4, 9, L.calle); for (const x of [-3.6, 0.2, 3.8]) o.luz(L.calle, [x, 1.9, -2.5], 0.9, 3.6, { libre: true });
    // ascensor en la pared izquierda, con su placa y su consola
    ascensor(o, -5.94, -1.2, Math.PI / 2, "asc"); fondoCabina(o, -6.02, -1.2, Math.PI / 2, L.pilo); repisa(o, -6, 0.75, Math.PI / 2, L.pant); o.caja(-5.95, 1.56, 0.75, 0.05, 0.62, 1.22, { ...S, c: "#e0b24a" }); o.caja(-5.93, 2.16, -1.2, 0.05, 0.24, 0.9, { ...S, c: "#1b1d20" });
    // tablero de fusibles
    o.caja(5.9, 1.05, -0.35, 0.1, 0.95, 0.72, { t: "metal", c: "#aab2c8", c2: "#5c6480", seg: 0.5, s: false }); o.caja(5.84, 1.9, -0.35, 0.03, 0.05, 0.3, { ...S, c: "#ffb04a", g: L.pilo, f: 1.4 }); o.caja(5.84, 1.1, -0.35, 0.02, 0.82, 0.58, { ...S, c: "#3c4460" });
    // escritorios con divisiones
    for (const [x, z, r, k] of [[-2.9, 0.5, 0.05, "#7c2f6a"], [0.4, 0.55, -0.05, "#2f5f8a"], [3.3, 0.45, 0.04, "#8a4a2a"]] as const) { mesa(o, x, z, Math.PI, 1.5, 0.76, "#e8c8b0"); crt(o, x - 0.1, 0.765, z + 0.02, 0.1 + r, { g: L.pant, f: 0.8 }); teclado(o, x - 0.06, 0.765, z + 0.32, 0.05); silla(o, x - 0.1, z + 0.98, 3 + r * 6, k); o.caja(x, 0, z - 0.5, 1.9, 1.24, 0.06, { t: "panelOf", c: "#ffffff", c2: "#a898c0", seg: 0.5 }); o.choca(x, z - 0.5, 1.9, 0.1); lampara(o, x + 0.55, 0.765, z + 0.05, -0.7, L.lamp, "#8a2f5a"); o.luz(L.lamp, [x + 0.5, 1.02, z + 0.12], 1.2, 2.5); o.luz(L.pant, [x - 0.1, 1.05, z + 0.5], 0.4, 1.8); o.halo([x + 0.53, 1.02, z + 0.1], 0.28, "#ffffff", L.lamp, 0.5); } carton(o, 1.55, 0, 1.9, 0.4, 0.5, 0.38, 0.44, "cajaBanco"); cajon(o, -5.62, 2.45, Math.PI / 2, 1, "#a898c8"); telefono(o, 0.95, 0.765, 0.5, -0.4, "#c2406a");
    // terminal de la fachada, cartel de nudillos, escalera
    repisa(o, 6, -2.1, -Math.PI / 2, L.pant); for (let i = 0; i < 9; i++) o.caja(7.15 + i * 0.28, 0, 1.55, 0.28, 0.18 * (i + 1), 1.3, { t: "cemento", c: "#b8a0c8", c2: "#5a4870", s: false, seg: 0.6 }); for (let i = 0; i < 5; i++) o.caja(6.16 + i * 0.28, -0.2 * i - 0.2, 1.55, 0.28, 0.2, 1.3, { t: "cemento", c: "#9a84ac", s: false, seg: 0.6 }); for (const s of [-0.69, 0.69]) o.caja(5.98, 0, 1.55 + s, 0.07, 2.3, 0.09, { ...S, c: "#e0b24a" }); o.caja(5.98, 2.3, 1.55, 0.07, 0.1, 1.47, { ...S, c: "#e0b24a" }); o.quad([8.5, -1.5, 0.8], [8.5, -1.5, 2.4], [8.5, 3, 2.4], [8.5, 3, 0.8], { ...S, c: "#3a2450" });
    guirnalda(o, [[-5.9, 2.66, -2.85], [-3, 2.72, -2.85], [0, 2.66, -2.85], [3, 2.72, -2.85], [5.9, 2.66, -2.85]], 7, [L.nav, L.lamp], 0.1); for (const x of [-4, 0, 4]) o.luz(L.nav, [x, 2.5, -2.4], 0.5, 2.6); arbolito(o, -5.6, 1.32, 2.45, 0.62, [L.nav, L.lamp]);
    for (const x of [-4, -0.2, 3.6]) fluorescente(o, x, H, 0.4, 0, L.tubo, 1.05, 4.6); emergencia(o, -5.95, 2.5, 2.3, Math.PI / 2, L.emer, 1.9, 8); emergencia(o, 5.95, 2.66, 0.5, -Math.PI / 2, L.emer, 1.9, 8); citofono(o, -6, 1.3, -2.35, Math.PI / 2, L.pilo);
  },
  listo(c) { const l = lluvia(-9, 9, -4, 6, -11, -3.4, 300); c.pon(l); c.datos.lluvia = l; },
};
/** Un cerro oscuro con una iglesia blanca prendida en la punta. */
export function cerro(o: Obra, z: number, y: number, x: number, g: number, e = 1) {
  const k: Op = { c: "#2c1a48", s: false, g, f: 0.5 }, P: [number, number][] = [[-22, 0], [-15, 4.6], [-10.5, 3.6], [-6, 8.4], [-2.4, 9.6], [0, 12.4], [2.6, 10.2], [6.5, 7.2], [10, 8.6], [16, 3.4], [22, 0]];
  for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; o.quad([x + a * e, y, z], [x + c * e, y, z], [x + c * e, y + d * e, z], [x + a * e, y + b * e, z], { ...k, c2: "#4a2c5e", seg: 9 }); } o.caja(x, y + 12.2 * e, z + 0.2, 0.9 * e, 0.62 * e, 0.2, { c: "#fff6e0", g, f: 1.5, s: false, seg: 3 }); o.caja(x - 0.34 * e, y + 12.7 * e, z + 0.2, 0.3 * e, 0.62 * e, 0.2, { c: "#fff6e0", g, f: 1.5, s: false, seg: 3 }); o.halo([x, y + 12.7 * e, z + 0.6], 1.7 * e, "#ffe9c0", g, 0.7);
}

// ---------------------------------------------------------------- la cabina
export const LC = { amb: 0, techo: 1, emer: 2, pant: 3, pilo: 7 } as const;
export const CABINA: DefCuarto = {
  id: "cabina", nombre: "Ascensor", limite: [-0.95, -0.8, 0.95, 0.9], grupos: [[[0.62, 0.46, 0.3], 1], [[1, 0.84, 0.54], 1], [[1, 0.28, 0.14], 0], [[0.5, 1, 0.7], 1], [[0, 0, 0], 0], [[0, 0, 0], 0], [[0, 0, 0], 0], [[1, 0.66, 0.3], 1]],
  niebla: [[0.1, 0.05, 0.02], 5, 14, 0.5], camaras: [{ id: "frente", p: [0.35, 1.75, 3.5], a: [0, 1.15, -0.2], f: 36, z: [-2, -2, 2, 2] }],
  arma(o) {
    const L = LC, a = 0.98, d = 0.9, H = 2.35; o.luz(L.amb, [0, 2, 0], 0.5, 99, { libre: true }); o.piso(-a, -d, a, d + 0.4, { t: "tapete", c: "#c24a3a", e: 1 }); o.cielo(-a, -d, a, d, H, { t: "madera", c: "#c08850" }); const m: Op = { t: "madera", c: "#e8a868", c2: "#9a5c30", seg: 0.35, e: 1.1 }; o.muro(-a, -d, a, -d, 0, H, m); o.muro(a, -d, a, d, 0, H, m); o.muro(-a, d, -a, -d, 0, H, m);
    o.quad([-0.7, 1.05, -d + 0.02], [0.7, 1.05, -d + 0.02], [0.7, 2.05, -d + 0.02], [-0.7, 2.05, -d + 0.02], { t: "acero", c: "#ffe8c8", c2: "#c09a78", seg: 0.5, s: false }); for (const y of [1.02, 2.05]) o.caja(0, y, -d + 0.03, 1.5, 0.04, 0.04, { t: "dorado", c: "#ffffff", s: false, seg: 0.6 }); o.tubo([-0.85, 0.9, -d + 0.1], [0.85, 0.9, -d + 0.1], 0.025, 6, { t: "dorado", c: "#ffffff" }); for (const [x, z0, z1] of [[a - 0.1, -d + 0.1, d - 0.2], [-a + 0.1, -d + 0.1, d - 0.2]]) o.tubo([x, 0.9, z0], [x, 0.9, z1], 0.025, 6, { t: "dorado", c: "#ffffff" });
    o.caja(a - 0.03, 1.02, 0.35, 0.04, 0.66, 0.3, { t: "dorado", c: "#ffffff", s: false, seg: 0.5 }); for (let i = 0; i < 6; i++) o.con(a - 0.055, 1.12 + (i >> 1) * 0.17, 0.28 + (i % 2) * 0.13, -Math.PI / 2, () => o.torno(0, 0, 0, [[0, 0.036], [0.012, 0.03]], 8, { c: "#fff6dc", g: L.pilo, f: i === 3 ? 1.5 : 0.2, s: false }), 1, Math.PI / 2); citofono(o, -a + 0.01, 1.2, 0.3, Math.PI / 2, L.pilo);
    o.torno(0, H - 0.05, -0.05, [[0, 0.3], [0.05, 0.34]], 12, { c: "#fff2c8", g: L.techo, f: 1.7, s: false }); o.luz(L.techo, [0, H - 0.35, 0.1], 1.5, 4); o.halo([0, H - 0.12, 0], 0.55, "#ffe6a8", L.techo, 0.5); o.caja(-0.75, H - 0.12, -d + 0.08, 0.16, 0.08, 0.08, { c: "#ff9a80", g: L.emer, f: 2, s: false }); o.luz(L.emer, [-0.5, H - 0.4, 0.2], 1.7, 4); o.halo([-0.75, H - 0.08, -d + 0.14], 0.4, "#ff6a40", L.emer, 0.9);
  },
};
