// La azotea con toda la ciudad delante, la fachada de la portada y la puerta que se abre sobre negro.
import { azar } from "../motor/base";
import { lluvia } from "../motor/motas";
import type { Obra, Op } from "../motor/obra";
import { carton, emergencia, frusto, guirnalda, lampara, mesa, radiograbadora, silla, teclado, crt } from "./cosas";
import type { DefCuarto } from "./cuarto";
import { cerro, ciudad } from "./hall";

const S: Op = { seg: 2, s: false };
export const LZ = { amb: 0, neon: 1, emer: 2, pant: 3, nav: 4, lamp: 5, cielo: 6, vol: 7 } as const;
const estrellas = (o: Obra, n: number, z: number, x0: number, x1: number, y0: number, y1: number, g: number, sem: number) => { const q = azar(sem); for (let i = 0; i < n; i++) { const x = x0 + q() * (x1 - x0), y = y0 + q() * (y1 - y0), r = 0.05 + q() * 0.07; o.quad([x - r, y - r, z], [x + r, y - r, z], [x + r, y + r, z], [x - r, y + r, z], { c: q() < 0.3 ? "#ffd8f0" : "#e8ecff", g, f: 0.6 + q() * 0.7, s: false, seg: 9 }); } };
export const AZOTEA: DefCuarto = {
  id: "azotea", nombre: "Azotea", reflejo: true, limite: [-6.4, -3.9, 6.4, 3.4],
  grupos: [[[0.5, 0.34, 0.76], 1], [[1, 0.36, 0.5], 1], [[1, 0.3, 0.2], 0], [[0.5, 1, 0.8], 1], [[1, 0.62, 0.3], 1], [[1, 0.76, 0.46], 1], [[1, 0.7, 0.9], 1], [[1, 1, 1], 0]],
  niebla: [[0.16, 0.06, 0.26], 14, 90, 0.5],
  camaras: [
    { id: "ancha", p: [1.6, 2.75, 7.6], a: [-0.7, 1.55, -3], f: 45, z: [-6.5, -4, 2.6, 3.5] },
    { id: "puerta", p: [-1.2, 2.6, 6.8], a: [4.2, 1.35, -1.8], f: 43, z: [2.6, -4, 6.5, 3.5] },
  ],
  arma(o) {
    const L = LZ, X = 6.5, Z = 4; o.luz(L.amb, [0, 3, 0], 0.5, 99, { libre: true }); o.luz(L.vol, [-2, 9, -6], 1.3, 30, { libre: true }); o.luz(L.cielo, [-4, 5, -5], 0.55, 15, { libre: true }); o.piso(-X, -Z, X, Z + 4.2, { t: "lona", c: "#a890d0", b: 0.24, e: 2.2, seg: 0.6 });
    // cielo, cerros y ciudad
    o.quad([-80, -14, -70], [80, -14, -70], [80, 10, -70], [-80, 10, -70], { c: "#7a2f7c", c2: "#f08a6a", s: false, seg: 12, g: L.cielo, f: 1 }); o.quad([-80, 10, -70], [80, 10, -70], [80, 54, -70], [-80, 54, -70], { c: "#140f3a", c2: "#7a2f7c", s: false, seg: 14, g: L.cielo, f: 1 }); estrellas(o, 90, -66, -48, 48, 9, 36, L.cielo, 4); cerro(o, -56, -9, -7, L.cielo, 1.7); cerro(o, -60, -12, 26, L.cielo, 1.3);
    ciudad(o, -15, -16, -26, 26, L.cielo, 31, 0.9, [11, 16]); ciudad(o, -24, -16, -34, 34, L.cielo, 8, 0.78, [14, 21]); ciudad(o, -36, -16, -46, 46, L.cielo, 17, 0.62, [16, 25]);
    // la ciudad también queda a los lados y atrás: los primeros planos miran para todas partes
    for (const [r, sem, L0] of [[Math.PI / 2, 21, 30], [-Math.PI / 2, 44, 30], [Math.PI, 63, 38]] as const) o.con(0, 0, 0, r, () => { const a = r === Math.PI ? -6 : 0; o.quad([-L0 * 2.4, -14, -64], [L0 * 2.4, -14, -64], [L0 * 2.4, 12, -64], [-L0 * 2.4, 12, -64], { c: "#4a2470", c2: "#c2607a", s: false, seg: 16, g: L.cielo, f: 0.9 }); o.quad([-L0 * 2.4, 12, -64], [L0 * 2.4, 12, -64], [L0 * 2.4, 50, -64], [-L0 * 2.4, 50, -64], { c: "#140f3a", c2: "#4a2470", s: false, seg: 18, g: L.cielo, f: 0.9 }); estrellas(o, 46, -60, -44, 44, 10, 34, L.cielo, sem); ciudad(o, -19 + a, -16, -L0, L0, L.cielo, sem, 0.85, [12, 17]); ciudad(o, -30 + a, -16, -L0 - 6, L0 + 6, L.cielo, sem + 5, 0.68, [15, 24]); });
    // baranda
    const m: Op = { t: "fachada", c: "#b898d8", c2: "#7a5ca0", seg: 0.6 }; o.caja(0, 0, -Z - 0.15, 2 * X, 0.92, 0.3, m); o.caja(-X - 0.15, 0, 2, 0.3, 0.92, 12.6, m); o.caja(X + 0.15, 0, 2, 0.3, 0.92, 12.6, m); o.caja(0, 0, 8.3, 2 * X + 0.6, 0.92, 0.3, m); for (const [x, z, w, d] of [[0, -Z - 0.15, 2 * X + 0.6, 0.44], [0, 8.3, 2 * X + 0.6, 0.44], [-X - 0.15, 2, 0.44, 12.6], [X + 0.15, 2, 0.44, 12.6]]) o.caja(x, 0.92, z, w, 0.07, d, { ...S, c: "#e0c8f4", seg: 0.8 });
    // letrero del banco visto por detrás
    for (const x of [-5.6, -3.9, -2.2]) { o.tubo([x, 0.9, -4.15], [x, 3.5, -4.15], 0.04, 5, { c: "#3a2a58" }); o.tubo([x, 0.95, -3.4], [x, 2.5, -4.12], 0.025, 4, { c: "#3a2a58" }); } for (const y of [1.5, 2.45, 3.4]) o.tubo([-6.1, y, -4.15], [-1.7, y, -4.15], 0.03, 5, { c: "#3a2a58" }); o.luz(L.neon, [-3.9, 2.2, -3.5], 1.25, 6.5, { libre: true });
    // antena de microondas
    o.con(1.6, 0, -2.7, 0, () => { const k: Op = { c: "#d8c0ec", c2: "#8a6cb0", s: false, seg: 0.6 }; o.caja(0, 0, 0, 1.1, 0.2, 1.1, { t: "cemento", c: "#a890c8", seg: 0.5 }); for (const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [0.4, 0.4], [-0.4, 0.4]]) o.tubo([a, 0.2, b], [a * 0.25, 4.4, b * 0.25], 0.028, 5, k); for (let i = 0; i < 5; i++) { const y = 0.5 + i * 0.8, r = 0.4 - i * 0.065, r2 = 0.4 - (i + 1) * 0.065; for (const [a, b, c, d] of [[-1, 1, 1, 1], [1, 1, -1, 1], [-1, -1, 1, -1], [1, 1, 1, -1]]) o.tubo([a * r, y, b * r], [c * r2, y + 0.8, d * r2], 0.014, 4, k); } o.choca(0, 0, 1.15, 1.15); });
    o.parte("plato", [1.6, 2.7, -2.45], () => o.con(1.6, 2.7, -2.45, 0.35, () => { o.torno(0, 0, 0, [[0, 0.04], [0.02, 0.3], [0.1, 0.56], [0.2, 0.72]], 14, { c: "#f4e8ff", c2: "#a88cc8", s: false, tapas: false }); o.torno(0, 0.19, 0, [[0, 0.72], [-0.1, 0.56], [-0.17, 0.3], [-0.19, 0.04]], 14, { c: "#c8a8e8", s: false, tapas: false }); o.tubo([0, 0, 0], [0, 0.42, 0], 0.02, 5, { c: "#f4e8ff" }); o.torno(0, 0.4, 0, [[0, 0.05], [0.07, 0.03]], 7, { c: "#ff9a80", s: false }); }, 1, Math.PI / 2 - 0.16)); o.torno(1.6, 4.4, -2.7, [[0, 0.04], [0.1, 0.05], [0.16, 0.02]], 7, { c: "#ff8a80", g: L.emer, f: 2, s: false }); o.halo([1.6, 4.5, -2.7], 0.5, "#ff5a4a", L.emer, 0.9);
    // caseta de la escalera
    o.caja(5.4, 0, -2.5, 2.1, 2.7, 2.2, { t: "fachada", c: "#a888c8", c2: "#6a4e90", seg: 0.5 }); o.choca(5.4, -2.5, 2.15, 2.25); o.caja(5.4, 2.7, -2.5, 2.3, 0.1, 2.4, { ...S, c: "#e0c8f4", seg: 0.7 }); o.caja(4.34, 0, -2.4, 0.04, 2.05, 0.98, { c: "#7a98b8", s: false, seg: 0.5, por: { x: { t: "puerta", lleno: true, c: "#e8d8ff", c2: "#a890c8" } } }); emergencia(o, 4.33, 2.5, -2.4, -Math.PI / 2, L.lamp, 1.4, 5);
    // tanque de agua
    o.con(-5.3, 0, 1.6, 0, () => { for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) o.caja(a, 0, b, 0.08, 0.7, 0.08, { ...S, c: "#3a2a58" }); o.torno(0, 0.7, 0, [[0, 0.66], [0.3, 0.72], [0.7, 0.72], [1.15, 0.66], [1.3, 0.3], [1.36, 0.16]], 14, { c: "#4a86c8", c2: "#2a4a88" }); o.choca(0, 0, 1.3, 1.3); });
    // mesa con radio y terminal
    mesa(o, -1.0, -3.1, 0, 1.9, 0.74, "#c8a0e0", false); crt(o, -0.75, 0.765, -3.16, 0, { g: L.pant, sinPantalla: true, e: 1.05 }); teclado(o, -0.75, 0.765, -2.86, 0); radiograbadora(o, -1.55, 0.765, -3.12, 0.16); lampara(o, -0.15, 0.765, -3.2, -0.5, L.lamp, "#c2406a"); o.luz(L.lamp, [-0.2, 1.05, -3.05], 1.3, 3); o.halo([-0.18, 1.03, -3.08], 0.34, "#ffd890", L.lamp, 0.6); o.luz(L.pant, [-0.75, 1.1, -2.5], 0.55, 2.2); silla(o, -3.2, -2.3, 0.7, "#c2406a"); silla(o, -4.1, -1.3, 1.2, "#2f8a8a"); carton(o, 3.1, 0, -3.3, 0.3, 0.6, 0.45, 0.5, "cajaBanco");
    // el buñuelo con un fósforo por vela: aparece a las doce
    // ropa vieja y luces de colores colgadas
    o.tubo([-6.3, 0.9, 3.0], [-6.3, 2.9, 3.0], 0.03, 5, { c: "#3a2a58" }); o.tubo([4.5, 2.7, -3.4], [4.5, 3.3, -3.4], 0.03, 5, { c: "#3a2a58" }); guirnalda(o, [[-6.3, 2.85, 3.0], [-4.1, 2.9, -3.9], [-0.9, 3.1, -4.1], [1.6, 3.3, -2.7], [4.5, 3.25, -3.4]], 9, [L.nav, L.cielo, L.lamp], 0.3); o.luz(L.nav, [-4.6, 2.5, -0.6], 0.9, 5, { libre: true }); o.luz(L.nav, [0.2, 2.7, -3.0], 0.9, 4.6, { libre: true }); o.luz(L.nav, [3.2, 2.9, -2.4], 0.7, 4.2, { libre: true });
    frusto(o, 3.5, 0, 0.9, 0.5, 0.3, 0.4, 0.3, 0.5, { ...S, c: "#8a6cb0" }, 0.1);
  },
};
// ---------------------------------------------------------------- la portada
export const LT = { amb: 0, calle: 1, emer: 2, neon: 3, nav: 4, vent: 5, cielo: 6, reloj: 7 } as const;
export const FACHADA: DefCuarto = {
  id: "fachada", nombre: "Calle", reflejo: true, limite: [-9, -9, 9, 9], grupos: [[[0.3, 0.36, 0.66], 1], [[1, 0.6, 0.26], 1], [[1, 0.3, 0.2], 0], [[1, 0.36, 0.5], 1], [[1, 0.56, 0.26], 1], [[1, 0.78, 0.44], 1], [[0.8, 0.7, 1], 1], [[1, 0.9, 0.66], 1]],
  niebla: [[0.05, 0.05, 0.15], 12, 52, 0.62], camaras: [{ id: "calle", p: [-4.6, 1.5, 15.5], a: [1.6, 5.2, 0], f: 43, z: [-99, -99, 99, 99] }],
  arma(o) {
    const L = LT, g: Op = { t: "fachada", c: "#a8b4dc", c2: "#6a76a8", seg: 0.9, e: 2.6 }; o.luz(L.amb, [0, 3, 0], 0.5, 99, { libre: true }); o.piso(-22, 2.2, 22, 22, { t: "asfalto", c: "#7a86c0", b: 0.55, seg: 1.4, s: false }, -0.02); o.piso(-22, 0, 22, 2.2, { t: "cemento", c: "#8f98c4", b: 0.3, seg: 1, s: false }); o.caja(0, -0.08, 2.24, 44, 0.1, 0.2, { ...S, c: "#b0b8d8", seg: 3 });
    o.quad([-60, -2, -30], [60, -2, -30], [60, 44, -30], [-60, 44, -30], { c: "#0e1030", c2: "#6a3a6a", s: false, seg: 12, g: L.cielo, f: 0.9 }); ciudad(o, -4, 0, -24, -6.6, L.vent, 6, 0.7, [6, 11]); ciudad(o, -3, 0, 7.4, 24, L.vent, 14, 0.7, [5, 10]);
    const hue: [number, number, number, number][] = [[4.9, 8.1, 0, 3]], X = 6.5, H = 12.6; for (let i = 0; i < 12; i++) hue.push([0.55 + i * 1.0, 1.35 + i * 1.0, 4.2, 5.7]); for (const y of [7.1, 9.5]) for (let i = 0; i < 6; i++) if (!(i > 1 && i < 4)) hue.push([0.8 + i * 2, 2.3 + i * 2, y, y + 1.3]); o.muro(-X, 0, X, 0, 0, H, g, hue); o.muro(X, 0, X, -5, 0, H, g); o.muro(-X, -5, -X, 0, 0, H, g);
    for (let i = 0; i < 12; i++) { const x = -X + 0.95 + i, on = [1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1][i]; o.quad([x - 0.4, 4.2, -0.18], [x + 0.4, 4.2, -0.18], [x + 0.4, 5.7, -0.18], [x - 0.4, 5.7, -0.18], { c: on ? "#ffe2a0" : "#3a3a6a", c2: on ? "#f0a050" : "#1f2048", g: L.vent, f: on ? 0.9 : 0.1, s: false }); for (let k = 0; k < 8; k++) o.caja(x, 4.24 + k * 0.185, -0.1, 0.78, 0.05, 0.02, { ...S, c: "#4a3a5a" }); } for (const y of [7.1, 9.5]) for (const i of [0, 1, 4, 5]) { const x = -X + 1.55 + i * 2, on = (i * 3 + y) % 2 < 1; o.quad([x - 0.75, y, -0.18], [x + 0.75, y, -0.18], [x + 0.75, y + 1.3, -0.18], [x - 0.75, y + 1.3, -0.18], { c: on ? "#ffd090" : "#2f3262", c2: on ? "#e8905a" : "#191b40", g: L.vent, f: on ? 0.75 : 0.1, s: false }); o.caja(x, y, -0.1, 0.06, 1.3, 0.06, { ...S, c: "#4a4a78" }); }
    for (const x of [-6.5, -2.15, 2.15, 6.5]) o.caja(x, 0, 0.1, 0.5, H, 0.34, { ...g, s: false }); for (const y of [3.55, 6.3, 12.3]) o.caja(0, y, 0.16, 13.4, 0.26, 0.5, { ...g, c: "#c8d0f0", s: false });
    // reloj grande, puerta y letrero
    o.con(0, 9.35, 0.24, 0, () => { o.torno(0, 0, 0, [[0, 1.5], [0.12, 1.55], [0.16, 1.4]], 26, { t: "dorado", c: "#ffffff", s: false }); }, 1, Math.PI / 2); o.quad([-1.38, 7.97, 0.43], [1.38, 7.97, 0.43], [1.38, 10.73, 0.43], [-1.38, 10.73, 0.43], { t: "esfera", lleno: true, s: false, g: L.reloj, f: 0.85, seg: 9 }); o.parte("relojH", [0, 9.35, 0.48], () => o.caja(0, 9.3, 0.48, 0.13, 0.78, 0.03, { ...S, c: "#1a1a2a" })); o.parte("relojM", [0, 9.35, 0.52], () => o.caja(0, 9.3, 0.52, 0.09, 1.16, 0.03, { ...S, c: "#c4281f" })); o.halo([0, 9.35, 0.9], 2.5, "#ffe8b0", L.reloj, 0.35); o.luz(L.reloj, [0, 9.3, 1.9], 1.4, 6);
    o.quad([-1.6, 0, -0.1], [1.6, 0, -0.1], [1.6, 3, -0.1], [-1.6, 3, -0.1], { c: "#ffe0a0", c2: "#d88a48", g: L.vent, f: 0.95, s: false }); for (const x of [-1.6, -0.8, 0, 0.8, 1.6]) o.caja(x, 0, 0, 0.08, 3, 0.1, { ...S, t: "dorado", c: "#ffffff", seg: 0.8 }); for (const y of [1.0, 2.3, 2.95]) o.caja(0, y, 0, 3.3, 0.08, 0.1, { ...S, t: "dorado", c: "#ffffff", seg: 0.8 }); o.caja(0, 3.1, 0.7, 4.2, 0.14, 1.5, { ...S, c: "#8a2a3a", seg: 0.8 }); o.luz(L.vent, [0, 2.0, 1.6], 1.6, 6.5); o.luz(L.neon, [0, 3.9, 1.3], 0.9, 6);
    guirnalda(o, [[-6.3, 3.5, 0.5], [-2.2, 3.5, 0.5], [2.2, 3.5, 0.5], [6.3, 3.5, 0.5]], 10, [L.nav, L.cielo], 0.2); for (const x of [-4.2, 4.2]) o.luz(L.nav, [x, 3.1, 1.1], 0.7, 4);
    for (const x of [-7.6, 7.2]) { o.tubo([x, 0, 2.5], [x, 5.4, 2.5], 0.07, 6, { c: "#2a3152" }); o.tubo([x, 5.4, 2.5], [x, 5.7, 3.5], 0.045, 5, { c: "#2a3152" }); o.caja(x, 5.6, 3.7, 0.26, 0.12, 0.5, { ...S, c: "#ffb45a", g: L.calle, f: 2 }); o.halo([x, 5.56, 3.8], 1.7, "#ffb050", L.calle, 0.75); o.luz(L.calle, [x, 5.3, 3.8], 2.5, 12); o.cono([x, 5.56, 3.7], 0.24, 2.8, 5.5, "#ffb050", L.calle, 0.09); }
  },
  listo(c) { const l = lluvia(-13, 13, 0, 13, 1, 13, 620, [0.42, 0.5, 0.78], 0.5, 11); c.pon(l); c.datos.lluvia = l; },
};
// ---------------------------------------------------------------- la puerta sobre negro
export const TRANSITO: DefCuarto = {
  id: "transito", nombre: "", limite: [-9, -9, 9, 9], grupos: [[[0.3, 0.3, 0.34], 1], [[1, 0.94, 0.84], 1]], niebla: [[0, 0, 0], 4, 12, 1], camaras: [{ id: "f", p: [0, 1.25, 3.4], a: [0, 1.1, 0], f: 40, z: [-99, -99, 99, 99] }],
  arma(o) {
    o.luz(0, [0, 2, 0], 0.4, 99, { libre: true }); o.luz(1, [0.6, 2.2, 2.4], 1.3, 5, { libre: true }); const P = (n: string, x: number, fn: () => void) => o.parte(n, [x, 0, 0], fn);
    const marco = (n: string, k: Op) => P(n, 0, () => { for (const s of [-1, 1]) o.caja(s * 0.62, 0, -0.02, 0.16, 2.24, 0.16, k); o.caja(0, 2.16, -0.02, 1.4, 0.16, 0.16, k); });
    marco("mMetal", { ...S, c: "#e0b24a", seg: 0.5 }); P("metal", -0.53, () => o.caja(0, 0.01, 0, 1.06, 2.14, 0.07, { c: "#7fa3a2", seg: 0.5, s: false, por: { Z: { t: "puerta", lleno: true, c: "#ffffff", c2: "#a8b6b4" } } }));
    marco("mVidrio", { ...S, t: "dorado", c: "#ffffff", seg: 0.5 }); P("vidrio1", -0.53, () => { const k: Op = { t: "madera", c: "#b8743c", c2: "#7a4622", seg: 0.5, s: false }; for (const s of [-1, 1]) o.caja(s * 0.45, 0.01, 0, 0.16, 2.14, 0.07, k); for (const [y, h] of [[0.01, 0.9], [1.95, 0.2]]) o.caja(0, y, 0, 0.9, h, 0.07, k); o.caja(0, 0.91, 0, 0.76, 1.04, 0.02, { c: "#9ab8e8", c2: "#4a5a9a", s: false, seg: 0.5, t: "lluviaV" }); o.torno(0.4, 0.98, 0.05, [[0, 0.03], [0.06, 0.035]], 7, { t: "dorado", c: "#ffffff", s: false }); });
    marco("mAsc", { ...S, t: "dorado", c: "#ffffff", seg: 0.5 }); for (const s of [-1, 1]) P(s < 0 ? "ascI" : "ascD", s * 0.27, () => { o.caja(s * 0.27, 0.01, 0, 0.54, 2.14, 0.05, { t: "acero", c: "#e8eef4", c2: "#9aa4b4", seg: 0.5, s: false }); o.caja(s * 0.27, 0.3, 0.03, 0.36, 1.5, 0.01, { t: "acero", c: "#b4bece", seg: 0.5, s: false }); });
  },
};
