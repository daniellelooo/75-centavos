// Sótano: la sala de cómputo. Aquí empieza la noche.
import type { DefCuarto } from "./cuarto";
import { arbolito, cajon, carton, citofono, crt, emergencia, extintor, fluorescente, greca, guirnalda, impresora, lampara, mesa, rack, radiograbadora, reloj, silla, teclado, telefono, tazaObra } from "./cosas";

/** amb, fluorescente, emergencia, pantallas, navidad cálida, navidad fría, lámpara verde, pilotos */
export const LUZ = { amb: 0, fluo: 1, emer: 2, pant: 3, nav: 4, nav2: 5, lamp: 6, pilo: 7 } as const;
export const COMPUTO: DefCuarto = {
  id: "computo", nombre: "Sala de cómputo", reflejo: true, limite: [-4.6, -3.4, 4.6, 3.4], rim: [0.1, 0.2, 0.2],
  grupos: [[[0.22, 0.46, 0.5], 1], [[0.8, 1.0, 0.86], 1], [[1, 0.2, 0.1], 0], [[0.24, 1, 0.62], 1], [[1, 0.44, 0.2], 1], [[0.3, 0.72, 1], 1], [[1, 0.72, 0.36], 1], [[1, 0.6, 0.3], 1]],
  niebla: [[0.012, 0.045, 0.055], 6, 17, 0.9],
  camaras: [
    { id: "ancha", p: [3.3, 2.72, 5.9], a: [-0.95, 0.72, -0.9], f: 39, z: [-4.6, -3.4, 0.9, 3.4] },
    { id: "puerta", p: [-1.5, 2.55, 5.6], a: [2.75, 0.85, -0.9], f: 37, z: [0.9, -3.4, 4.6, 3.4] },
  ],
  arma(o) {
    const L = LUZ, X = 4.6, Z = 3.4, H = 2.95; o.luz(L.amb, [0, 2, 0], 0.5, 99, { libre: true });
    o.piso(-X, -Z, X, Z + 2.8, { t: "baldosa", b: 0.34, c: "#c6d6cc" }); o.cielo(-X, -Z, X, Z, H, { t: "techo", e: 1.2, c: "#a9bdb4" });
    const arr = { t: "pared", c: "#d9dcc0", c2: "#c3c9ac", seg: 0.45 }, aba = { t: "bloque", c: "#3f8f8a", c2: "#235f60", seg: 0.45 }, filo = { c: "#e0b24a", seg: 1, s: false };
    const puerta: [number, number, number, number][] = [[1.9, 2.95, 0, 2.15]];
    for (const [a, b, c, d, hue] of [[-X, -Z, X, -Z, []], [X, -Z, X, Z, puerta], [X, Z, -X, Z, []], [-X, Z + 2.8, -X, -Z, []]] as [number, number, number, number, [number, number, number, number][]][]) { o.muro(a, b, c, d, 0, 1.12, aba, hue); o.muro(a, b, c, d, 1.12, 1.17, filo, hue); o.muro(a, b, c, d, 1.17, H, arr, hue); }
    // columna y tubos
    o.tubo([-X + 0.22, 2.62, -Z], [-X + 0.22, 2.62, Z], 0.1, 8, { t: "metal", c: "#b5522f" }); o.tubo([-X + 0.48, 2.7, -Z], [-X + 0.48, 2.7, Z], 0.06, 7, { t: "metal", c: "#8fa39b" }); o.tubo([-X + 0.14, 0, 2.15], [-X + 0.14, 2.6, 2.15], 0.08, 7, { t: "metal", c: "#b5522f" }); for (const z of [-2.2, 0, 2.15]) o.caja(-X + 0.22, 2.5, z, 0.26, 0.24, 0.05, { c: "#7c8f88", s: false, seg: 1 }); o.caja(-0.6, 2.62, -2.72, 7.6, 0.05, 0.34, { t: "rejilla", c: "#8fa39b", e: 0.6 }); for (const x of [-3.6, -1.6, 0.4, 2.4]) o.caja(x, 2.67, -2.72, 0.03, 0.3, 0.03, { c: "#5d6b66", s: false }); for (let i = 0; i < 4; i++) o.tubo([-4.2, 2.69 + (i % 2) * 0.02, -2.84 + i * 0.07], [3.1, 2.69 + (i % 2) * 0.02, -2.84 + i * 0.07], 0.018, 4, { c: ["#1f2a30", "#c4281f", "#e0b24a", "#2f7f86"][i] });
    // computador grande
    rack(o, -4.0, -2.98, 0, "cinta", L.pant); rack(o, -3.12, -2.98, 0, "cinta", L.pant); rack(o, -2.24, -2.98, 0, "luces", L.pant); rack(o, -1.36, -2.98, 0, "luces", L.pant, "#2a7279"); rack(o, -0.48, -2.98, 0, "cinta", L.pant); for (const x of [-3.9, -2.2, -0.9]) o.luz(L.pant, [x, 1.1, -2.1], 0.34, 2.6);
    guirnalda(o, [[-4.5, 2.2, -2.6], [-2.7, 2.24, -2.58], [-0.9, 2.2, -2.58], [0.9, 2.3, -3.2], [2.7, 2.22, -3.25], [4.5, 2.3, -3.25]], 7, [L.nav, L.nav2], 0.16); for (const [x, g] of [[-3.6, L.nav], [-1.8, L.nav2], [0.2, L.nav], [1.9, L.nav2], [3.6, L.nav]] as const) o.luz(g, [x, 2.05, -2.35], 0.5, 2.5);
    // impresora, archivadores con árbol y radio
    impresora(o, 1.05, -2.95, 0, L.pilo); cajon(o, 2.35, -3.06, 0, 3); arbolito(o, 3.3, 1.32, -3.05, 0.92, [L.nav, L.nav2]); o.luz(L.nav, [3.3, 1.9, -2.6], 0.55, 2.2); radiograbadora(o, 2.45, 1.32, -3.02, 0.12); o.quad([1.55, 1.5, -3.39], [1.95, 1.5, -3.39], [1.95, 1.98, -3.39], [1.55, 1.98, -3.39], { t: "calendario", lleno: true, s: false }); reloj(o, 1.06, 2.2, -3.4, 0);
    // mesa del operador: el terminal queda de frente al cuarto
    mesa(o, -0.75, 0.0, Math.PI, 1.9, 0.82); crt(o, -0.72, 0.765, 0.06, 0, { g: L.pant, e: 1.12, sinPantalla: true }); teclado(o, -0.7, 0.765, 0.34, 0); lampara(o, -1.45, 0.765, 0.08, 0.5, L.lamp); o.luz(L.lamp, [-1.4, 1.02, 0.14], 1.35, 2.5); o.halo([-1.43, 1.02, 0.12], 0.3, "#ffffff", L.lamp, 0.5); telefono(o, 0.02, 0.765, 0.05, -0.3); o.luz(L.pant, [-0.72, 1.06, 0.62], 0.6, 2.0); silla(o, -0.95, 0.98, 2.7);
    for (const [x, z, r] of [[-0.25, 0.28, 0.2], [-1.15, 0.3, -0.1], [-1.1, 0.25, 0.3]]) o.con(x, 0.766, z, r, () => o.caja(0, 0, 0, 0.21, 0.012, 0.28, { c: "#f6f4e8", s: false, seg: 1, por: { Y: { t: "papel", uv: [0, 0, 0.7, 0.9] } } }));
    // segundo escritorio
    mesa(o, 1.95, 0.15, Math.PI, 1.5, 0.78); crt(o, 1.85, 0.765, 0.02, 0.28, { g: L.pant, f: 0.9 }); teclado(o, 1.9, 0.765, 0.33, 0.1); silla(o, 1.9, 0.95, 3.4, "#1f6f6a"); o.luz(L.pant, [1.9, 1.05, 0.5], 0.42, 1.7); carton(o, 2.45, 0.765, -0.02, 0.2, 0.3, 0.2, 0.24);
    // el inventario: monitores por contar
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) for (const k of [0, 1]) { if (i > 1 && k) continue; crt(o, -4.18 + k * 0.5 + (i % 2) * 0.02, i * 0.43, -1.35 + j * 0.52 + i * 0.26, Math.PI / 2 + ((i * 7 + j * 3 + k) % 3 - 1) * 0.07, { c: ["#d8cfb2", "#cfc9b6", "#e0d6b6", "#c8c0a4"][(i + j + k) % 4], sello: true }); } o.choca(-3.9, -0.57, 1.1, 2.1);
    carton(o, -4.08, 0, 1.35, Math.PI / 2, 0.7, 0.52, 0.62, "nebula"); carton(o, -4.1, 0.52, 1.4, Math.PI / 2 + 0.12, 0.6, 0.42, 0.52, "nebula"); carton(o, -3.35, 0, 1.55, 1.2, 0.5, 0.36, 0.4, "cajaBanco"); carton(o, -4.15, 0, 2.75, Math.PI / 2, 0.6, 0.45, 0.55, "cajaBanco"); carton(o, -3.5, 0, 2.95, Math.PI / 2 - 0.3, 0.56, 0.4, 0.5, "nebula");
    // la taza que venía en la caja, todavía sobre el periódico
    o.parte("tazaN", [0, 0, 0], () => o.con(-4.06, 0.945, 1.43, 0.99, () => { for (const [a, b, r, h] of [[0.17, 0.13, 0.2, 0.004], [0.13, 0.16, 1.1, 0.02], [0.12, 0.1, 2.3, 0.032]]) o.con(0, 0, 0, r, () => o.quad([-a, h, b], [a, h * 0.3, b * 0.8], [a * 0.8, h, -b], [-a * 0.9, h * 1.6, -b * 0.9], { t: "papel", uv: [0, 0, 1, 0.8], c: "#e6e0cc", c2: "#c8c0a8", s: false, seg: 0.06 })); o.con(0, 0.022, 0, 0, () => tazaObra(o), 1.25); }));
    // rincón del café y puerta
    greca(o, 3.9, 2.35, -Math.PI / 2, L.pilo); o.luz(L.pilo, [3.6, 1.1, 2.2], 0.5, 1.6); extintor(o, 4.48, 0.75, 0.95, -Math.PI / 2); emergencia(o, 4.58, 2.52, -0.98, -Math.PI / 2, L.emer); citofono(o, 4.58, 1.3, 0.56, -Math.PI / 2, L.pilo); o.quad([4.585, 1.4, 1.5], [4.585, 1.4, 2.1], [4.585, 2.1, 2.1], [4.585, 2.1, 1.5], { t: "afiche", lleno: true, s: false, seg: 1 });
    o.parte("hoja", [4.62, 0, -1.5], () => o.caja(4.64, 0.01, -0.98, 0.07, 2.13, 1.04, { c: "#7fa3a2", seg: 0.5, s: false, por: { x: { t: "puerta", lleno: true, c: "#ffffff", c2: "#a8b6b4" } } })); for (const z of [-1.53, -0.43]) o.caja(4.58, 0, z, 0.1, 2.2, 0.07, { c: "#e0b24a", seg: 0.6, s: false }); o.caja(4.58, 2.14, -0.98, 0.1, 0.07, 1.17, { c: "#e0b24a", seg: 0.6, s: false });
    // luces del techo
    for (const x of [-2.9, 0.1, 3.1]) fluorescente(o, x, H, -0.5, 0, L.fluo); fluorescente(o, -1.4, H, 1.9, 0, L.fluo, 0.7); fluorescente(o, 1.7, H, 1.9, 0, L.fluo, 0.7);
  },
};
