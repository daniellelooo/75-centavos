// El cubículo de Lena y la oficina que asoma por encima: todo lo que se ve desde la silla.
import * as THREE from "three";
import { bloque, Cajon, plancha, plate, rcyl, tube, turned, type V3 } from "./piezas";
import { materia } from "./dibujo";
import { alfombrilla, COL, corcho, lienzo, moqueta, paisaje, tela, vaso, type Ctx } from "./estampados";

/** Medidas que comparten la cámara y el PC. */
export const PANTALLA = { c: [-0.13, 1.045, -0.02] as V3, w: 0.4, h: 0.3 };
/** La hoja del manual, colgada tapando el marco derecho. */
export const HOJA = { c: [0.1655, 1.045, -0.003] as V3, w: 0.175, h: 0.3 };
export const TABIQUE = { y: 1.3, z: -0.64 };

const letra = (c: Ctx, t: string, x: number, y: number, f: string, col: string, a: CanvasTextAlign = "center") => { c.font = f; c.fillStyle = col; c.textAlign = a; c.textBaseline = "middle"; c.fillText(t, x, y); };

export function cubiculo() {
  const P = materia(), grupo = new THREE.Group(), K = new Cajon(P, 0.007), L = new Cajon(P, 0.02), T = new Cajon(P, 0.012); // K: lo de cerca; L: la oficina; T: carteles
  const mTela = materia({ mapa: tela() }), mMoqueta = materia({ mapa: moqueta() }), mCorcho = materia({ mapa: corcho() }), mVaso = materia({ mapa: vaso() }), mAlf = materia({ mapa: alfombrilla() }), luz = materia({ propia: 1 });
  const caja = (w: number, h: number, d: number, col: string, p: V3, o: Parameters<typeof bloque>[3] = {}, r: V3 = [0, 0, 0], brillo = 0) => K.mas(bloque(w, h, d, o), col, { p, r }, { brillo });
  const escala = (g: THREE.BufferGeometry, u: number, v: number) => { const a = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; };

  // ---- tabiques: tela con marco de plástico redondo
  const tabique = (w: number, h: number, p: V3, ry: number) => K.en({ p, r: [0, ry, 0] }, () => {
    K.mas(bloque(w, h, 0.05, { r: 0.012 }), COL.turquesa2, { p: [0, h / 2, 0] }); K.mas(escala(plancha(w - 0.07, h - 0.09, 12, 8), w * 1.5, h * 1.5), COL.turquesa, { p: [0, h / 2 - 0.01, 0.045] }, { m: mTela });
    K.mas(bloque(w + 0.03, 0.045, 0.085, { r: 0.02 }), COL.morado, { p: [0, h + 0.012, 0] });
  });
  tabique(2.9, TABIQUE.y, [0, 0, TABIQUE.z], 0); tabique(2.3, 1.52, [-1.3, 0, 0.5], Math.PI / 2); tabique(1.3, 1.16, [1.34, 0, 0.03], -Math.PI / 2);
  for (const [x, z, h] of [[-1.3, -0.64, 1.56], [1.34, -0.64, 1.36]]) K.mas(rcyl(0.045, 0.045, h, 0.02, 14), COL.morado2, { p: [x, 0, z] });
  // ---- mesa
  K.mas(bloque(2.78, 0.05, 0.86, { r: 0.022 }), COL.durazno, { p: [0, 0.72, -0.17] }); K.mas(bloque(2.8, 0.028, 0.02, { r: 0.008 }), COL.coral, { p: [0, 0.72, 0.268] });
  for (const s of [-1, 1]) caja(0.42, 0.66, 0.62, COL.lila, [s * 1.12, 0.35, -0.2], { r: 0.03 });
  for (const s of [-1, 1]) for (const y of [0.56, 0.34, 0.13]) { caja(0.36, 0.18, 0.03, "#cdbaf5", [s * 1.12, y, 0.125], { r: 0.02 }); K.mas(bloque(0.1, 0.022, 0.025, { r: 0.01 }), COL.mostaza, { p: [s * 1.12, y + 0.04, 0.15] }); }

  // ---- monitor: gordo, más ancho arriba, con la panza atrás
  const [mx, my, mz] = PANTALLA.c;
  K.en({ p: [mx, my, mz] }, () => {
    K.mas(bloque(0.46, 0.4, 0.4, { cono: -0.05, conoZ: 0.02, panza: 0.05, r: 0.05 }), COL.beis2, { p: [0, 0.005, -0.26] });
    K.junto(() => { // marco con el hueco de la pantalla
      const W = 0.285, H = 0.236, a = 0.208, b = 0.157, s = new THREE.Shape(), g = (q: THREE.Path, w: number, h: number, r: number, k = 0) => { q.moveTo(-w + r, -h); q.lineTo(w - r, -h); q.quadraticCurveTo(w, -h, w + k, -h + r); q.lineTo(w + k, h - r); q.quadraticCurveTo(w + k, h, w - r, h); q.lineTo(-w + r, h); q.quadraticCurveTo(-w - k, h, -w - k, h - r); q.lineTo(-w - k, -h + r); q.quadraticCurveTo(-w, -h, -w + r, -h); };
      g(s, W, H, 0.05, 0.004); const o = new THREE.Path(); g(o, a, b, 0.018); s.holes.push(o); K.mas(new THREE.ExtrudeGeometry(s, { depth: 0.075, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 }), COL.beis, { p: [0, -0.012, -0.085] });
    });
    K.mas(bloque(0.44, 0.335, 0.02, { r: 0.02 }), "#123f49", { p: [0, 0, -0.03] }, { brillo: 0 });
    for (const [i, c] of [COL.turquesa, COL.mostaza, COL.coral].entries()) K.mas(bloque(0.02, 0.016, 0.014, { r: 0.006 }), c, { p: [0.15 + i * 0.03, -0.203, 0.005] });
    K.mas(bloque(0.085, 0.022, 0.008, { r: 0.004 }), COL.morado, { p: [-0.19, -0.204, 0.004] });
    K.mas(rcyl(0.13, 0.08, 0.05, 0.02, 20), COL.beis2, { p: [0, -0.3, -0.17] });
  });
  // pinza para papeles, al lado de la pantalla
  K.en({ p: [HOJA.c[0], HOJA.c[1], HOJA.c[2]] }, () => { K.mas(bloque(HOJA.w, HOJA.h, 0.006, { r: 0.002 }), COL.crema, { p: [0, 0, -0.006] }); K.mas(bloque(0.07, 0.03, 0.03, { cono: 0.15, r: 0.008 }), COL.coral, { p: [0, HOJA.h / 2 + 0.006, 0] }); K.mas(bloque(0.02, 0.05, 0.1, { r: 0.006 }), COL.beis2, { p: [-0.02, HOJA.h / 2 + 0.008, -0.05] }); });
  // torre tumbada que hace de base
  K.mas(bloque(0.6, 0.075, 0.46, { r: 0.016, cono: -0.01 }), COL.beis, { p: [mx, 0.782 - 0.0, mz - 0.2] }); K.mas(bloque(0.15, 0.018, 0.012, { r: 0.005 }), COL.tinta, { p: [mx + 0.17, 0.79, mz + 0.033] }); K.mas(bloque(0.03, 0.016, 0.014, { r: 0.006 }), COL.coral, { p: [mx - 0.24, 0.79, mz + 0.033] });
  // ---- teclado y ratón
  K.en({ p: [mx - 0.01, 0.757, 0.15], r: [0.1, 0.02, 0] }, () => {
    K.mas(bloque(0.52, 0.026, 0.17, { r: 0.012 }), COL.beis, {});
    K.junto(() => { for (let f = 0; f < 5; f++) for (let c = 0; c < 15; c++) { const esp = f === 4 && c > 3 && c < 10; if (esp && c !== 6) continue; K.mas(bloque(esp ? 0.19 : 0.027, 0.014, 0.024, { cono: 0.12, r: 0.004 }), (c * 7 + f) % 23 === 0 ? COL.coral : f === 0 && c === 0 ? COL.turquesa : "#fff8e6", { p: [-0.232 + c * 0.0325 + (esp ? 0.016 : 0), 0.018, -0.062 + f * 0.031] }); } });
  });
  K.mas(escala(plancha(0.25, 0.21), 1, 1), "#ffffff", { p: [0.33, 0.749, 0.13], r: [-Math.PI / 2, 0, -0.12] }, { m: mAlf });
  K.mas(turned([[0, 0], [0.032, 0], [0.036, 0.012], [0.03, 0.026], [0.014, 0.034], [0, 0.035]], 18), COL.beis, { p: [0.33, 0.75, 0.12], r: [0, 0.2, 0], s: [0.95, 1, 1.5] }); K.mas(tube([[0.33, 0.765, 0.07], [0.34, 0.77, -0.02], [0.26, 0.765, -0.12], [0.2, 0.78, -0.3]], 0.005, 20, 6), COL.beis2);
  // ---- taza de bolígrafos, vaso de garabatos, lámpara de lava, teléfono, cactus
  K.en({ p: [-0.62, 0.745, -0.02] }, () => { K.mas(rcyl(0.04, 0.046, 0.1, 0.008, 18), COL.morado); for (const [x, z, c, a] of [[-0.012, 0, COL.mostaza, -0.2], [0.014, 0.01, COL.coral, 0.16], [0.004, -0.016, COL.turquesa, 0.04]] as [number, number, string, number][]) K.mas(rcyl(0.007, 0.007, 0.17, 0.003, 8), c, { p: [x, 0.05, z], r: [0, 0, a] }); });
  K.en({ p: [0.56, 0.745, 0.12] }, () => { K.mas(new THREE.CylinderGeometry(0.046, 0.034, 0.12, 22, 1, true), "#ffffff", { p: [0, 0.06, 0] }, { m: mVaso }); K.mas(new THREE.TorusGeometry(0.046, 0.005, 6, 22), "#ffffff", { p: [0, 0.12, 0], r: [Math.PI / 2, 0, 0] }); K.mas(new THREE.CircleGeometry(0.043, 20), "#5a2e1c", { p: [0, 0.108, 0], r: [-Math.PI / 2, 0, 0] }); });
  K.en({ p: [0.94, 0.745, -0.16], r: [0, -0.3, 0] }, () => { // teléfono de oficina
    K.mas(bloque(0.24, 0.05, 0.2, { conoZ: 0.12, cono: 0.08, r: 0.02 }), COL.morado, { p: [0, 0.028, 0] }); K.junto(() => { for (let i = 0; i < 12; i++) K.mas(bloque(0.022, 0.012, 0.02, { r: 0.005 }), COL.crema, { p: [0.022 + (i % 3) * 0.032, 0.056, -0.05 + Math.floor(i / 3) * 0.03] }); });
    K.junto(() => { K.mas(bloque(0.05, 0.035, 0.22, { panza: -0.1, r: 0.016 }), COL.morado2, { p: [-0.07, 0.085, 0] }); for (const z of [-0.085, 0.085]) K.mas(bloque(0.062, 0.04, 0.06, { r: 0.018 }), COL.morado2, { p: [-0.07, 0.066, z] }); });
  });
  const lava = new THREE.Group(); { // la lámpara de lava se mueve aparte
    const q = new Cajon(P, 0); q.mas(turned([[0, 0], [0.065, 0], [0.072, 0.01], [0.04, 0.1], [0.046, 0.11], [0, 0.112]], 22), COL.mostaza, {}, { brillo: 1 }); q.mas(turned([[0, 0.33], [0.036, 0.33], [0.024, 0.385], [0, 0.39]], 20), COL.mostaza, {}, { brillo: 1 }); lava.add(q.hecho());
    const v = new Cajon(luz, 0); v.mas(turned([[0.044, 0.112], [0.056, 0.18], [0.05, 0.26], [0.036, 0.33]], 22), "#ff9d8c"); lava.add(v.hecho(false)); lava.position.set(-0.95, 0.745, -0.3); grupo.add(lava);
    for (let i = 0; i < 4; i++) { const b = new Cajon(luz, 0); b.mas(new THREE.SphereGeometry(0.022 - i * 0.003, 12, 10), "#e3352f"); const g = b.hecho(false); g.userData.f = i * 1.7; lava.add(g); }
  }
  K.en({ p: [0.78, 0.745, -0.42] }, () => { K.mas(rcyl(0.045, 0.06, 0.085, 0.012, 16), COL.coral); K.junto(() => { K.mas(bloque(0.075, 0.17, 0.07, { panza: 0.12, r: 0.034 }), COL.verde, { p: [0, 0.16, 0] }); K.mas(tube([[0.03, 0.14, 0], [0.075, 0.145, 0], [0.08, 0.2, 0]], 0.02, 10, 10), COL.verde); K.mas(tube([[-0.03, 0.17, 0], [-0.07, 0.175, 0], [-0.074, 0.215, 0]], 0.017, 10, 10), COL.verde); }); K.mas(new THREE.IcosahedronGeometry(0.02, 1), COL.rosa, { p: [0.005, 0.252, 0.01] }); });
  // ---- torre de discos y cajas de disquetes
  K.en({ p: [0.66, 0.745, -0.38], r: [0, 0.2, 0] }, () => { const c = [COL.azul, COL.mostaza, COL.crema, COL.coral, COL.turquesa, COL.lila]; for (let i = 0; i < 6; i++) K.mas(bloque(0.14, 0.017, 0.125, { r: 0.004 }), c[i], { p: [Math.sin(i * 2.1) * 0.006, 0.01 + i * 0.0185, 0], r: [0, Math.sin(i * 1.3) * 0.13, 0] }); });
  // ---- corcho del tabique izquierdo
  K.en({ p: [-1.25, 1.07, 0.22], r: [0, Math.PI / 2, 0] }, () => { K.mas(bloque(0.98, 0.66, 0.02, { r: 0.012 }), COL.madera2, {}); K.mas(plancha(0.92, 0.6), "#ffffff", { p: [0, 0, 0.021] }, { m: mCorcho }); });
  // ---- ventilador de pinza en el tabique
  const aspas = new THREE.Group(); { K.en({ p: [1.06, 1.345, -0.64] }, () => { K.mas(bloque(0.06, 0.08, 0.1, { r: 0.02 }), COL.coral, { p: [0, 0.0, 0] }); K.mas(rcyl(0.012, 0.012, 0.07, 0.004, 8), COL.coral2, { p: [0, 0.03, 0.01] }); K.mas(new THREE.TorusGeometry(0.11, 0.008, 8, 30), COL.coral, { p: [0, 0.2, 0.05] }); K.mas(bloque(0.07, 0.07, 0.07, { r: 0.03 }), COL.coral2, { p: [0, 0.2, 0] }); });
    const a = new Cajon(P, 0); for (let i = 0; i < 3; i++) a.mas(bloque(0.05, 0.095, 0.006, { cono: -0.35, r: 0.003 }), COL.crema, { p: [Math.sin((i * 2 * Math.PI) / 3) * 0.055, Math.cos((i * 2 * Math.PI) / 3) * 0.055, 0], r: [0, 0.5, (-i * 2 * Math.PI) / 3] }); a.mas(rcyl(0.018, 0.018, 0.02, 0.006, 12), COL.mostaza, { p: [0, 0, 0], r: [Math.PI / 2, 0, 0] }); aspas.add(a.hecho()); aspas.position.set(1.06, 1.545, -0.585); grupo.add(aspas); }

  // ================= la oficina de atrás
  L.mas(escala(plancha(16, 14, 2, 2), 8, 7), "#ffffff", { p: [0, 0, -2], r: [-Math.PI / 2, 0, 0] }, { m: mMoqueta, recto: true });
  const fz = -5.6, H = 3.0;
  L.mas(plancha(12, H, 24, 8), COL.durazno, { p: [0, H / 2, fz] }, { recto: true }); for (const [y, h, c] of [[1.62, 0.16, COL.coral], [1.44, 0.1, COL.mostaza], [1.31, 0.06, COL.morado]] as [number, number, string][]) L.mas(bloque(5.3, h, 0.02, { r: 0.004 }), c, { p: [-0.9, y, fz + 0.012] });
  // paredes de los lados: cierran la oficina cuando la cámara gira
  for (const k of [-1, 1]) { L.mas(plancha(11, H, 12, 6), COL.durazno, { p: [k * 6, H / 2, -0.2], r: [0, -k * Math.PI / 2, 0] }, { recto: true }); for (const [y, h, c] of [[1.62, 0.16, COL.coral], [1.44, 0.1, COL.mostaza], [1.31, 0.06, COL.morado]] as [number, number, string][]) L.mas(bloque(0.02, h, 9, { r: 0.004 }), c, { p: [k * 5.985, y, -1.2] }); }
  const afiche = (fondo: string, a: string, b: string, tinta: string) => lienzo(384, 512, (c) => { c.fillStyle = fondo; c.fillRect(0, 0, 384, 512); c.fillStyle = tinta; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(192, 210); c.arc(192, 210, 420, (i / 9) * Math.PI * 2, (i / 9) * Math.PI * 2 + 0.34); c.fill(); } c.fillStyle = COL.crema; c.beginPath(); c.arc(192, 205, 104, 0, Math.PI * 2); c.fill(); letra(c, a, 192, 208, "118px 'Chango'", COL.morado2); letra(c, b, 192, 442, "56px 'Righteous'", COL.crema); });
  L.mas(plancha(1.5, 2, 1, 1), "#ffffff", { p: [-5.96, 1.9, -3.4], r: [0, Math.PI / 2, 0] }, { m: materia({ mapa: afiche(COL.turquesa, "@", "ten correo", "#3cc2b4") }), recto: true }); L.mas(plancha(1.5, 2, 1, 1), "#ffffff", { p: [5.96, 1.9, -3.2], r: [0, -Math.PI / 2, 0] }, { m: materia({ mapa: afiche(COL.coral, "56k", "pronto", "#ff8a78") }), recto: true });
  L.mas(plancha(13, 9, 2, 2), "#efe6ff", { p: [0, H, -2.4], r: [Math.PI / 2, 0, 0] }, { recto: true }); // techo de placas
  for (let i = -4; i <= 4; i++) L.mas(bloque(0.03, 0.02, 8, { r: 0.005 }), "#cbbcf0", { p: [i * 1.2, H - 0.008, -2.4] }); for (let i = 0; i < 7; i++) L.mas(bloque(11, 0.02, 0.03, { r: 0.005 }), "#cbbcf0", { p: [0, H - 0.008, -5.2 + i * 1.2] });
  const tubos = new Cajon(luz, 0); for (const [x, z] of [[-1.8, -2.2], [1.8, -2.2], [-1.8, -4.1], [1.8, -4.1], [0, -0.6]]) { L.mas(bloque(1.1, 0.05, 0.5, { r: 0.01 }), "#ffffff", { p: [x, H - 0.03, z] }); tubos.mas(plancha(0.96, 0.38, 1, 1), "#fffde8", { p: [x, H - 0.061, z], r: [Math.PI / 2, 0, 0] }); } const gTubos = tubos.hecho(false); grupo.add(gTubos);
  // ventanal con el paisaje y persiana recogida
  const cielo = lienzo(1024, 640, () => {}); paisaje(cielo, "manana"); const mCielo = materia({ mapa: cielo, propia: 1 });
  L.mas(plancha(3.1, 1.75, 1, 1), "#ffffff", { p: [3.35, 1.72, fz + 0.02] }, { m: mCielo, recto: true }); L.junto(() => { for (const [x, y, w, h] of [[3.35, 2.63, 3.3, 0.1], [3.35, 0.81, 3.3, 0.1], [1.75, 1.72, 0.1, 1.9], [4.95, 1.72, 0.1, 1.9], [3.35, 1.72, 0.06, 1.8]]) L.mas(bloque(w, h, 0.09, { r: 0.015 }), COL.crema, { p: [x, y, fz + 0.06] }); }); for (let i = 0; i < 5; i++) L.mas(bloque(3.14, 0.035, 0.07, { r: 0.01 }), i % 2 ? "#ffe3b4" : COL.crema, { p: [3.35, 2.54 - i * 0.042, fz + 0.1] });
  // el cuarto de servidores, a la izquierda: puerta con ventana y luz propia
  L.mas(bloque(1.15, 2.3, 0.08, { r: 0.02 }), COL.morado2, { p: [-4.0, 1.15, fz + 0.04] }); L.mas(bloque(0.95, 2.16, 0.06, { r: 0.02 }), COL.morado, { p: [-4.0, 1.09, fz + 0.08] }); L.mas(bloque(0.05, 0.16, 0.06, { r: 0.02 }), COL.mostaza, { p: [-3.62, 1.05, fz + 0.14] });
  const ojo = new Cajon(luz, 0); ojo.mas(bloque(0.5, 0.62, 0.02, { r: 0.06 }), "#58f0c8", { p: [-4.0, 1.66, fz + 0.115] }); const gOjo = ojo.hecho(false); grupo.add(gOjo);
  const cartel = lienzo(512, 128, (c) => { c.fillStyle = COL.crema; c.fillRect(0, 0, 512, 128); letra(c, "SERVIDORES", 256, 48, "700 58px 'Righteous'", COL.morado2); letra(c, "no abrir, hace frío", 256, 98, "30px 'Patrick Hand'", COL.coral2); }); L.mas(plancha(0.92, 0.23, 1, 1), "#ffffff", { p: [-4.0, 2.46, fz + 0.05] }, { m: materia({ mapa: cartel }) });
  // rótulo de la empresa: planeta con anillo y NÉBULA en letras gordas
  const rotulo = lienzo(1024, 420, () => {}); const pintaRotulo = () => { const c = (rotulo.image as HTMLCanvasElement).getContext("2d")!; c.clearRect(0, 0, 1024, 420); c.lineJoin = "round"; c.font = "190px 'Chango'"; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = 26; c.strokeStyle = COL.tinta; c.strokeText("Nébula", 540, 250); c.fillStyle = COL.turquesa; c.fillText("Nébula", 548, 262); c.fillStyle = COL.crema; c.fillText("Nébula", 540, 250); c.save(); c.translate(150, 120); c.rotate(-0.35); c.fillStyle = COL.coral; c.strokeStyle = COL.tinta; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, 74, 0, 7); c.fill(); c.stroke(); c.fillStyle = COL.mostaza; c.beginPath(); c.arc(-20, -22, 20, 0, 7); c.fill(); c.lineWidth = 34; c.beginPath(); c.ellipse(0, 6, 128, 34, 0, -0.25, Math.PI + 0.25); c.stroke(); c.lineWidth = 15; c.strokeStyle = COL.mostaza; c.stroke(); c.restore(); rotulo.needsUpdate = true; }; pintaRotulo();
  void document.fonts.load("190px 'Chango'").then(pintaRotulo);
  T.mas(plancha(2.9, 1.19, 1, 1), "#ffffff", { p: [-0.9, 2.3, fz + 0.05] }, { m: materia({ mapa: rotulo }), recto: true });
  // otros cubículos: tapas de tabique, monitores, plantas, un globo
  const otro = (x: number, z: number, w: number, c: string, h = 1.28) => { L.mas(bloque(w, h, 0.07, { r: 0.02 }), c, { p: [x, h / 2, z] }); L.mas(bloque(w + 0.05, 0.05, 0.11, { r: 0.02 }), COL.crema, { p: [x, h + 0.01, z] }); };
  otro(-2.6, -2.3, 2.1, COL.lila); otro(2.5, -2.3, 2.2, COL.rosa); otro(-1.4, -3.8, 2.2, COL.mostaza, 1.34); otro(1.5, -3.8, 2.0, COL.menta, 1.34); otro(-3.9, -3.3, 1.4, COL.coral, 1.3);
  for (const [x, z, s] of [[-2.9, -2.55, 1], [2.2, -2.6, 1], [1.2, -4.1, 1]]) { L.mas(bloque(0.52, 0.46, 0.3, { r: 0.05, panza: 0.03 }), COL.beis, { p: [x, 1.36, z], s }); }
  L.en({ p: [3.6, 0, -3.3] }, () => { L.mas(rcyl(0.17, 0.23, 0.42, 0.03, 18), COL.coral); L.junto(() => { for (let i = 0; i < 11; i++) { const a = i * 2.4, e = 0.5 + (i % 4) * 0.16, q = new THREE.SphereGeometry(1, 10, 6); q.scale(0.1, 0.34 + (i % 3) * 0.05, 0.022); q.translate(0, 0.32, 0); L.mas(q, i % 2 ? COL.verde : COL.verde2, { p: [Math.sin(a) * 0.05, 0.42 + (i % 4) * 0.22, Math.cos(a) * 0.05], r: [Math.cos(a) * e, 0, -Math.sin(a) * e] }); } }); });
  const reloj = lienzo(256, 256, () => {}), pintaReloj = (h: number, m: number) => { const c = (reloj.image as HTMLCanvasElement).getContext("2d")!; c.fillStyle = COL.crema; c.fillRect(0, 0, 256, 256); c.strokeStyle = COL.tinta; c.lineCap = "round"; for (let i = 0; i < 12; i++) { c.lineWidth = i % 3 ? 7 : 13; const a = (i / 12) * Math.PI * 2; c.beginPath(); c.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); c.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); c.stroke(); } for (const [a, l, g, q] of [[((h % 12) + m / 60) / 12, 58, 18, COL.tinta], [m / 60, 88, 12, COL.coral2]] as [number, number, number, string][]) { c.strokeStyle = q; c.lineWidth = g; c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.sin(a * Math.PI * 2) * l, 128 - Math.cos(a * Math.PI * 2) * l); c.stroke(); } c.fillStyle = COL.tinta; c.beginPath(); c.arc(128, 128, 13, 0, 7); c.fill(); reloj.needsUpdate = true; }; pintaReloj(9, 10);
  L.mas(rcyl(0.27, 0.25, 0.07, 0.02, 30), COL.morado, { p: [1.05, 2.3, fz + 0.01], r: [Math.PI / 2, 0, 0] }); { const g = new THREE.CircleGeometry(0.22, 30); L.mas(g, "#ffffff", { p: [1.05, 2.3, fz + 0.09] }, { m: materia({ mapa: reloj }) }); }

  grupo.add(K.hecho(), L.hecho(false), T.hecho(false));
  return {
    grupo, lava, aspas, gTubos, gOjo, pintaReloj, mate: P, luz,
    cielo: (q: Parameters<typeof paisaje>[1]) => paisaje(cielo, q),
    tablero: { p: [-1.235, 1.07, 0.22] as V3, w: 0.92, h: 0.6 },
    mueve(t: number, dt: number, aire: boolean) {
      lava.children.forEach((b) => { if (b.userData.f === undefined) return; const k = (t * 0.07 + b.userData.f * 0.31) % 1, y = 0.13 + 0.17 * (k < 0.5 ? k * 2 : 2 - k * 2); b.position.set(Math.sin(t * 0.3 + b.userData.f) * 0.016, y, Math.cos(t * 0.23 + b.userData.f) * 0.012); const e = 1 + 0.25 * Math.sin(t * 0.8 + b.userData.f); b.scale.set(1 / Math.sqrt(e), e, 1 / Math.sqrt(e)); });
      if (aire) aspas.rotation.z -= dt * 13;
    },
  };
}
void plate;
