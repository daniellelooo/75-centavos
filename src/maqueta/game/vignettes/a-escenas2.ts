// Acto 2: listas y funciones.
import * as THREE from "three";
import { rbox, rcyl, tube, turned, type V3 } from "../../engine/build";
import { MONO, SERIF } from "../../engine/textures";
import { stageOf } from "../../../game/stage";
import type { Vignette } from "../contracts";
import { AZUL, data, first, fit, LATON, list, mesa, PAPEL, ROJO, TINTA, VERDE, type Mesa } from "./a-mesa";

/** Arrays: un casillero numerado desde el 0; los nombres entran en orden. */
export const m6: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m6").effect!, names = ["hunter", "quasar", "nadir"], S = 0.42, W = names.length * S, H = 0.34, D = 0.24, CX = -0.42;
  m.kit((k) => { k.add(rbox(2.3, 0.035, 0.3, 0.01), m.mat.madera, "#6b4228", { p: [0, -0.018, 0.02] }); for (const x of [-0.95, 0, 0.95]) k.add(tube([[x, -0.03, 0.14], [x, -0.12, 0.04], [x, -0.24, -0.1]], 0.013, 14), m.mat.metal, LATON); });
  const rack = m.kit((k) => {
    k.add(rbox(W + 0.04, H, 0.02, 0.005), m.mat.madera, "#5a3822", { p: [0, H / 2, -D / 2] }); k.add(rbox(W + 0.09, 0.035, D + 0.05, 0.01), m.mat.madera, "#8a5a38", { p: [0, H + 0.015, 0] }); k.add(rbox(W + 0.06, 0.085, 0.024, 0.006), m.mat.madera, "#b98452", { p: [0, 0.042, D / 2] });
    for (let i = 0; i <= names.length; i++) k.add(rbox(0.026, H, D, 0.007), m.mat.madera, "#a87544", { p: [-W / 2 + i * S, H / 2, 0] });
  }, [CX, 0, 0]);
  names.forEach((_, i) => m.sheet(0.1, 0.07, (x, w, h) => { x.fillStyle = "#f0dc8a"; x.fillRect(0, 0, w, h); x.fillStyle = "#2b1c10"; fit(x, String(i), w / 2, h * 0.54, w, h * 0.86, SERIF, 800); }, [-W / 2 + (i + 0.5) * S, 0.043, D / 2 + 0.0135], rack));
  const len = m.counter("length", 0, [0.44, 0, 0.02], 0.34), print = m.printer([0.88, 0, 0], 0.4), col = [ROJO, AZUL, VERDE];
  const cards = names.map((n, i) => { const g = m.card(n, 0.36, 0.21, [CX - W / 2 + (i + 0.5) * S, 0.62, 0.55], { border: col[i], ink: col[i] }); g.visible = false; return g; });
  await c.cut(m.shot([0.02, 0.17, 0], 3.1, 0.1, 0.16), 0); await c.wait(450);
  for (let i = 0; i < cards.length; i++) { const x = CX - W / 2 + (i + 0.5) * S; cards[i].visible = true; await m.move(cards[i], [x, 0.095, 0.3], 0.4); await m.move(cards[i], [x, 0.09, 0.02], 0.2); c.snd.chincheta(); len.set(i + 1); await c.wait(260); }
  const got = Number(first(c, "3")); if (Number.isFinite(got)) len.set(got); await c.wait(250); await print(fx.print!); await c.wait(300);
  m.final = { r: [-5.55, -2.45], look: [-6.2, 1.2, -1.1], dist: 5.4, yaw: 0.05, pitch: 0.14 }; await m.barks(fx.barks);
}, [-6.78, 1.12, -0.62], false, Math.PI / 2);

/** Recorrer y push: la cinta pasa las horas y un brazo empuja a la bandeja las menores que 6. */
export const m7: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m7").effect!, hs = list<number>(data(c).horas, [3, 14, 2, 23, 4, 5, 11, 1]).slice(0, 10).map(Number), P = -0.2, Z = -0.14, Y = 0.115;
  m.kit((k) => {
    k.add(rbox(1.9, 0.035, 0.22, 0.016), m.mat.mate, "#34302e", { p: [0, 0.095, Z] });
    for (const s of [-1, 1]) k.add(rbox(1.92, 0.05, 0.02, 0.008), m.mat.pintura, "#c9a24a", { p: [0, 0.085, Z + s * 0.12] });
    for (let i = 0; i < 9; i++) k.add(rcyl(0.022, 0.022, 0.21, 0.004, 14), m.mat.metal, "#a9a294", { p: [-0.88 + i * 0.22, 0.055, Z - 0.105], r: [Math.PI / 2, 0, 0] });
    for (const x of [-0.85, 0, 0.85]) for (const s of [-1, 1]) k.add(rbox(0.03, 0.07, 0.03, 0.006), m.mat.pintura, "#3f4b46", { p: [x, 0.035, Z + s * 0.1] });
    k.add(rbox(0.16, 0.2, 0.09, 0.02), m.mat.pintura, VERDE, { p: [P, 0.1, Z - 0.22] });
  });
  const arm = m.kit((k) => { k.add(rcyl(0.014, 0.014, 0.26, 0.004, 12), m.mat.metal, "#d8d4c8", { p: [0, 0, -0.26], r: [Math.PI / 2, 0, 0] }); k.add(rbox(0.16, 0.12, 0.02, 0.008), m.mat.pintura, ROJO); }, [P, 0.18, Z - 0.13]);
  const tray = m.kit((k) => { k.add(rbox(0.94, 0.02, 0.24, 0.006), m.mat.madera, "#8a5a38", { p: [0, 0.01, 0] }); for (const s of [-1, 1]) { k.add(rbox(0.94, 0.045, 0.018, 0.005), m.mat.madera, "#b98452", { p: [0, 0.03, s * 0.12] }); k.add(rbox(0.018, 0.045, 0.24, 0.005), m.mat.madera, "#b98452", { p: [s * 0.47, 0.03, 0] }); } }, [P, 0, 0.19]);
  m.card("horas[i] < 6", 0.44, 0.1, [P, 0.27, Z - 0.24], { bg: TINTA, ink: "#ffd98f" });
  m.kit((k) => k.add(rcyl(0.012, 0.012, 0.1, 0.002, 10), m.mat.metal, "#b8b1a0", { p: [P, 0.19, Z - 0.24] }));
  m.card("madrugada", 0.42, 0.09, [0, -0.012, 0.135], { bg: "#f0dc8a" }, tray, 0.014);
  const cards = hs.map((h, i) => m.card(String(h), 0.15, 0.16, [P - 0.42 - i * 0.24, Y, Z], { border: h < 6 ? ROJO : AZUL, font: SERIF }, m.g, 0.03)), shade = () => cards.forEach((g) => (g.visible = Math.abs(g.position.x) < 0.95));
  shade(); await c.cut(m.shot([-0.08, 0.14, 0], 2.9, 0.06, 0.42), 0); await c.wait(300);
  let n = 0; const slot = (i: number): V3 => [P - 0.36 + i * 0.18, 0.02, 0.17], gone = new Set<number>();
  for (let i = 0; i < hs.length; i++) {
    const from = cards.map((g) => g.position.x), d = (i === 0 ? 0.42 : 0.24); c.snd.giro?.();
    await c.tween(0.17, (k) => { cards.forEach((g, j) => { if (!gone.has(j)) g.position.x = from[j] + d * k; }); shade(); });
    if (!(hs[i] < 6) || n > 4) continue;
    gone.add(i); const to = slot(n++); await c.tween(0.09, (k) => { arm.position.z = Z - 0.13 + 0.13 * k; });
    c.snd.chincheta(); await Promise.all([m.move(cards[i], to, 0.2, 0.07), c.tween(0.16, (k) => (arm.position.z = Z - 0.13 * k))]);
  }
  { const from = cards.map((g) => g.position.x); await c.tween(0.25, (k) => { cards.forEach((g, j) => { if (!gone.has(j)) g.position.x = from[j] + 0.5 * k; }); shade(); }); }
  cards.forEach((g, j) => { if (!gone.has(j)) g.visible = false; });
  const print = m.printer([0.6, 0, 0.22], 0.54); void c.cut(m.shot([0.06, 0.2, 0], 3.4, 0.08, 0.34), 0.7); await print(fx.print!); await m.barks(fx.barks);
});

/** La máquina de una función: entrada, engranajes y salida. */
function machine(m: Mesa, name: string, p: V3) {
  const g = m.kit((k) => {
    k.add(rbox(0.72, 0.42, 0.38, 0.05, 4), m.mat.pintura, "#3f7a6b", { p: [0, 0.25, 0] }); k.add(rbox(0.78, 0.05, 0.44, 0.015), m.mat.pintura, "#26443d", { p: [0, 0.025, 0] });
    k.add(turned([[0.07, 0], [0.075, 0.05], [0.2, 0.15], [0.21, 0.152], [0.19, 0.145], [0.06, 0.05], [0.05, 0]], 30), m.mat.metal, LATON, { p: [-0.16, 0.455, 0] });
    k.add(rbox(0.04, 0.2, 0.3, 0.012), m.mat.metal, LATON, { p: [0.37, 0.17, 0] }); k.add(rbox(0.02, 0.15, 0.25, 0.004), m.mat.mate, "#171412", { p: [0.386, 0.17, 0] });
    k.add(rbox(0.3, 0.018, 0.27, 0.006), m.mat.metal, "#b8b1a0", { p: [0.52, 0.06, 0], r: [0, 0, -0.14] });
    for (const x of [-0.31, 0.31]) for (const y of [0.1, 0.41]) k.add(new THREE.SphereGeometry(0.012, 10, 8), m.mat.metal, "#e8c57a", { p: [x, y, 0.19] });
  }, p);
  m.sheet(0.52, 0.12, (x, w, h) => { x.fillStyle = "#f3e6c4"; x.fillRect(0, 0, w, h); x.fillStyle = TINTA; fit(x, name, w / 2, h * 0.52, w * 0.92, h * 0.62, MONO, 600); }, [0, 0.36, 0.1925], g);
  const gear = (r: number, n: number, col: string, q: V3) => { const o = m.kit((k) => { k.add(rcyl(r, r, 0.025, 0.004, 30), m.mat.metal, col, { r: [Math.PI / 2, 0, 0] }); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; k.add(rbox(0.024, 0.03, 0.024, 0.004), m.mat.metal, col, { p: [Math.cos(a) * r, Math.sin(a) * r, 0.0125], r: [0, 0, a - Math.PI / 2] }); } k.add(rcyl(r * 0.25, r * 0.25, 0.036, 0.004, 14), m.mat.metal, "#5a4a30", { r: [Math.PI / 2, 0, 0] }); }, q, g); return o; };
  const a = gear(0.075, 12, "#d9a94e", [-0.1, 0.17, 0.19]), b = gear(0.05, 8, "#c9c2b0", [0.045, 0.145, 0.19]), lamp = m.bulb([0.2, 0.17, 0.2], 0.035, g);
  let on = false; const off = m.c.tick((dt) => { if (on) { a.rotation.z += dt * 5; b.rotation.z -= dt * 7.5; } });
  return { g, lamp, off, run: async (ms: number) => { on = true; m.c.snd.giro?.(); await Promise.all([m.c.wait(ms), m.c.tween(ms / 1000, (k) => g.scale.set(1 + Math.sin(k * 20) * 0.012, 1 - Math.sin(k * 20) * 0.012, 1))]); g.scale.setScalar(1); on = false; } };
}

/** Funciones: entra una cuenta, sale true o false; con true suena la alarma. */
export const m8: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m8").effect!, X = -0.12, mc = machine(m, "esSospechosa()", [X, 0, 0]);
  const asks: [string, boolean][] = [["hunter", true], ["ruth", false]];
  const wait = asks.map(([n], i) => m.card(n, 0.28, 0.13, [-0.55 - i * 0.3, 0, 0.33], { border: AZUL }));
  await c.cut(m.shot([-0.02, 0.33, 0], 3.3, 0.14, 0.24), 0); await c.wait(250);
  for (let i = 0; i < asks.length; i++) {
    const [, bad] = asks[i], q = wait[i]; await m.move(q, [X - 0.16, 0.74, 0], 0.34, 0.12);
    await c.tween(0.2, (k) => { q.position.y = 0.74 - 0.36 * k; q.scale.setScalar(1 - 0.55 * k); }); q.visible = false; c.snd.papel();
    await mc.run(380); const out = m.card(String(bad), 0.27, 0.14, [X + 0.42, 0.1, 0], { bg: bad ? ROJO : VERDE, ink: "#fff6e0" });
    mc.lamp(bad ? "#ff4a30" : "#59d08a"); if (!bad) c.snd.bien(); await Promise.all([m.move(out, [0.42 + i * 0.32, 0.0, 0.34], 0.4, 0.05), bad ? m.alarm(600) : c.wait(420)]); mc.lamp(null);
  }
  mc.off(); const print = m.printer([0.6, 0, -0.27], 0.56); void c.cut(m.shot([0, 0.32, 0], 3.7, 0.1, 0.28), 0.7); await print(fx.print!); await m.barks(fx.barks);
});

/** Parámetros: cuatro valores entran en sus cuatro ranuras y el reloj mide lo que hay entre las dos horas. */
export const m9: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m9").effect!, V = [2, 51, 3, 40], keys = ["h1", "m1", "h2", "m2"], total = Number(first(c, "49")), T = Number.isFinite(total) ? total : 49, CX = -0.42, CY = 0.42, R = 0.3;
  const clock = m.kit((k) => {
    k.add(rcyl(R + 0.05, R + 0.05, 0.08, 0.02, 48), m.mat.madera, "#8a5a38", { p: [0, 0, -0.08], r: [Math.PI / 2, 0, 0] }); k.add(new THREE.TorusGeometry(R + 0.018, 0.016, 12, 48), m.mat.metal, LATON);
    k.add(rbox(0.5, 0.06, 0.2, 0.02), m.mat.madera, "#6b4228", { p: [0, -CY + 0.03, -0.04] }); k.add(rbox(0.1, 0.12, 0.08, 0.02), m.mat.madera, "#6b4228", { p: [0, -R - 0.06, -0.05] });
  }, [CX, CY, 0]);
  const face = (from: number, to: number) => (x: CanvasRenderingContext2D, w: number, h: number) => {
    const r = w / 2; x.clearRect(0, 0, w, h); x.fillStyle = "#faf3e2"; x.beginPath(); x.arc(r, r, r, 0, 7); x.fill();
    if (to > from) { x.fillStyle = "#e2a03c"; x.beginPath(); x.moveTo(r, r); x.arc(r, r, r * 0.8, (from / 60) * Math.PI * 2 - Math.PI / 2, (to / 60) * Math.PI * 2 - Math.PI / 2); x.fill(); }
    x.fillStyle = TINTA; for (let i = 0; i < 60; i++) { x.save(); x.translate(r, r); x.rotate((i * Math.PI) / 30); x.fillRect(-r * 0.008, -r * 0.96, r * (i % 5 ? 0.012 : 0.026), r * (i % 5 ? 0.05 : 0.09)); x.restore(); }
    for (let i = 1; i <= 12; i++) { const a = (i * Math.PI) / 6; fit(x, String(i), r + Math.sin(a) * r * 0.72, r - Math.cos(a) * r * 0.72, r * 0.3, r * 0.2, SERIF, 700); }
  };
  const dial = m.sheet(R * 2, R * 2, face(0, 0), [0, 0, 0.004], clock, { transparent: true, alphaTest: 0.5 });
  const hand = (l: number, w: number, z: number) => m.kit((k) => { k.add(rbox(w, l, 0.01, 0.004), m.mat.pintura, "#2a2622", { p: [0, l / 2 - 0.03, 0] }); k.add(rcyl(0.02, 0.02, 0.014, 0.003, 16), m.mat.metal, LATON, { r: [Math.PI / 2, 0, 0] }); }, [0, 0, z], clock);
  const hh = hand(0.17, 0.022, 0.02), mh = hand(0.27, 0.014, 0.034), show = (min: number) => { hh.rotation.z = -(min / 720) * Math.PI * 2; mh.rotation.z = -(min / 60) * Math.PI * 2; };
  const A = V[0] * 60 + V[1], sx = (i: number) => 0.13 + i * 0.22; show(A);
  m.kit((k) => { k.add(rbox(0.94, 0.05, 0.16, 0.014), m.mat.pintura, VERDE, { p: [0, 0.025, 0] }); for (let i = 0; i < 4; i++) k.add(rbox(0.19, 0.012, 0.05, 0.004), m.mat.mate, "#14201b", { p: [sx(i) - 0.46, 0.048, -0.01] }); }, [0.46, 0, 0.3]);
  keys.forEach((n, i) => m.sheet(0.1, 0.042, (x, w, h) => { x.fillStyle = "#f0dc8a"; x.fillRect(0, 0, w, h); x.fillStyle = TINTA; fit(x, n, w / 2, h * 0.54, w * 0.9, h * 0.8); }, [sx(i), 0.026, 0.3815]));
  const cards = V.map((v, i) => { const q = m.card(String(v), 0.18, 0.17, [sx(i), 0.75, 0.29], { border: i < 2 ? AZUL : ROJO, font: SERIF }, m.g, 0.024); q.visible = false; return q; });
  m.kit((k) => k.add(rbox(0.46, 0.13, 0.2, 0.015), m.mat.madera, "#6b4228", { p: [0.24, 0.065, -0.2] })); const n = m.counter("minutos", 0, [0.24, 0.13, -0.2], 0.4);
  await c.cut(m.shot([-0.02, 0.33, 0.05], 3.2, 0.06, 0.26), 0); await c.wait(300);
  for (const q of cards) { q.visible = true; await m.move(q, [q.position.x, 0.042, 0.29], 0.2); c.snd.tecla(); await c.wait(40); }
  await c.wait(200); let last = -1;
  await c.tween(1.4, (k) => { const v = Math.round(T * k); show(A + T * k); if (v === last) return; last = v; m.repaint(dial, face(V[1], V[1] + T * k)); n.set(v); if (v % 7 === 0) c.snd.tecla(); });
  n.set(T); c.snd.bien(); await c.wait(250);
  const print = m.printer([0.74, 0.0, -0.24], 0.42); void c.cut(m.shot([0.02, 0.33, 0], 3.6, 0.08, 0.26), 0.7); await print(fx.print!); await m.barks(fx.barks);
});

/** Función dentro de un bucle: la prensa pone el nombre a cada carpeta y las cuelga de los anzuelos. */
export const m10: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m10").effect!, temas = list<string>(data(c).temas, ["misiles", "satelites", "presupuesto"]).slice(0, 3).map(String), PX = -0.6, LY = 0.74; m.brighter(1.5);
  m.kit((k) => {
    k.add(rbox(0.5, 0.05, 0.4, 0.015), m.mat.pintura, "#26443d", { p: [PX, 0.025, 0.02] }); for (const s of [-1, 1]) k.add(rcyl(0.02, 0.02, 0.62, 0.004, 14), m.mat.metal, "#c9c2b0", { p: [PX + s * 0.22, 0.04, -0.1] });
    k.add(rbox(0.54, 0.1, 0.16, 0.025), m.mat.pintura, "#3f7a6b", { p: [PX, 0.68, -0.1] });
    // la caña de la que cuelgan los cebos
    k.add(rcyl(0.022, 0.018, LY + 0.02, 0.005, 14), m.mat.madera, "#7a4a2c", { p: [-0.24, 0, -0.26] }); k.add(rcyl(0.022, 0.018, LY + 0.02, 0.005, 14), m.mat.madera, "#7a4a2c", { p: [0.95, 0, -0.26] });
    k.add(tube([[-0.24, LY, -0.26], [0.1, LY - 0.03, -0.26], [0.36, LY - 0.04, -0.26], [0.62, LY - 0.03, -0.26], [0.95, LY, -0.26]], 0.006, 30, 6), m.mat.mate, "#efe6d0");
  });
  m.sheet(0.5, 0.085, (x, w, h) => { x.fillStyle = "#f3e6c4"; x.fillRect(0, 0, w, h); x.fillStyle = TINTA; fit(x, "archivoFalso(tema)", w / 2, h * 0.52, w * 0.94, h * 0.66); }, [PX, 0.68, -0.018]);
  const head = m.kit((k) => { k.add(rcyl(0.03, 0.03, 0.2, 0.005, 16), m.mat.metal, LATON, { p: [0, 0.05, 0] }); k.add(rbox(0.42, 0.07, 0.24, 0.014), m.mat.pintura, ROJO, { p: [0, 0.02, 0.06] }); }, [PX, 0.47, -0.08]);
  const pile = temas.map((t, i) => {
    const g = new THREE.Group(); m.g.add(g); g.position.set(PX, 0.06, 0.05); g.rotation.x = -Math.PI / 2; g.visible = false;
    m.kit((k) => { k.add(rbox(0.36, 0.25, 0.018, 0.008), m.mat.mate, "#dcb469", { p: [0, 0, 0] }); k.add(rbox(0.13, 0.05, 0.012, 0.006), m.mat.mate, "#dcb469", { p: [-0.1, 0.135, 0] }); }, [0, 0, 0], g);
    const face = (txt: string, done: boolean) => (x: CanvasRenderingContext2D, w: number, h: number) => { x.fillStyle = done ? PAPEL : "#ead0a0"; x.fillRect(0, 0, w, h); x.fillStyle = done ? ROJO : TINTA; if (done) { fit(x, "SDINET-", w / 2, h * 0.27, w * 0.9, h * 0.3); fit(x, txt, w / 2, h * 0.67, w * 0.92, h * 0.3); } else fit(x, txt, w / 2, h / 2, w * 0.9, h * 0.3); };
    const lab = m.sheet(0.32, 0.16, face(t, false), [0, -0.01, 0.0105], g); return { g, stamp: () => m.repaint(lab, face(`${t}.txt`, true)), x: 0.0 + i * 0.36 };
  });
  await c.cut(m.shot([0.02, 0.36, 0], 3.2, 0.0, 0.14), 0); await c.wait(300);
  const hook = (x: number) => m.kit((k) => k.add(tube([[0, 0.1, 0], [0, 0.03, 0], [0.012, 0.0, 0.01], [0.03, 0.012, 0.01], [0.03, 0.035, 0.01]], 0.005, 18, 6), m.mat.metal, "#d8d4c8"), [x, LY - 0.13, -0.26]); pile.forEach((q) => hook(q.x));
  for (const q of pile) {
    q.g.visible = true; q.g.position.z = 0.5; await m.move(q.g, [PX, 0.06, 0.05], 0.24); await c.tween(0.16, (k) => (head.position.y = 0.47 - 0.4 * k)); c.snd.chincheta(); q.stamp(); await c.wait(70);
    await c.tween(0.18, (k) => (head.position.y = 0.07 + 0.4 * k)); await m.move(q.g, [q.x, LY - 0.27, -0.23], 0.42, 0.12, [0, 0, 0]); c.snd.papel(); void c.tween(0.6, (k) => (q.g.rotation.z = Math.sin(k * 12) * 0.12 * (1 - k)));
  }
  await c.wait(350); const print = m.printer([0.4, 0, 0.2], 0.62); void c.cut(m.shot([0.06, 0.34, 0], 3.5, 0.05, 0.1), 0.6); await print(fx.print!); await c.wait(150);
  m.final = { r: [6.7, -2.35], look: [5.5, 1.5, -3.2], dist: 6.6, yaw: -0.06, pitch: 0.16 }; await m.barks(fx.barks);
}, [5.62, 1.98, -3.75], false);
