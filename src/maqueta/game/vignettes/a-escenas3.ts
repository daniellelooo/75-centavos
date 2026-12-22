// Acto 3: objetos, listas de objetos, filter, map y acumuladores.
import * as THREE from "three";
import { rbox, rcyl, tube, type V3 } from "../../engine/build";
import { MONO, SERIF } from "../../engine/textures";
import { stageOf } from "../../../game/stage";
import type { Vignette } from "../contracts";
import { AZUL, data, first, fit, LATON, list, mesa, PAPEL, registros, ROJO, TINTA, VERDE, type Mesa, type Registro } from "./a-mesa";

/** Objetos: un archivador de verdad con un cajón por propiedad; pedir conexion.cuenta abre solo ese. */
export const m11: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m11").effect!, props: [string, string][] = [["cuenta", first(c, "hunter")], ["hora", "3"], ["minutos", "47"]], Y = [0.98, 0.61, 0.24], T = 1.195, out = 0.3;
  const box = props.map(([name], i) => {
    m.kit((k) => k.add(rbox(0.44, 0.32, 0.006, 0.002), m.mat.mate, "#191c18", { p: [0, Y[i], 0.004] }));
    const d = m.kit((k) => {
      k.add(rbox(0.48, 0.355, 0.03, 0.012), m.mat.pintura, "#9aa68b", { p: [0, 0, 0] }); k.add(tube([[-0.09, -0.1, 0.012], [-0.08, -0.1, 0.045], [0.08, -0.1, 0.045], [0.09, -0.1, 0.012]], 0.01, 16), m.mat.metal, "#e2dccb");
      k.add(rbox(0.42, 0.012, out, 0.003), m.mat.pintura, "#6f7a63", { p: [0, -0.15, -out / 2] }); for (const s of [-1, 1]) k.add(rbox(0.012, 0.2, out, 0.003), m.mat.pintura, "#7f8a72", { p: [s * 0.21, -0.05, -out / 2] });
    }, [0, Y[i], 0.026]);
    m.sheet(0.4, 0.14, (x, w, h) => { x.fillStyle = PAPEL; x.fillRect(0, 0, w, h); x.strokeStyle = "#8b867a"; x.lineWidth = h * 0.08; x.strokeRect(0, 0, w, h); x.fillStyle = TINTA; fit(x, name, w / 2, h * 0.52, w * 0.86, h * 0.68); }, [0, 0.06, 0.0165], d); return d;
  });
  const open = (i: number, o: number, s: number) => { const z = box[i].position.z, b = 0.026 + o * out; c.snd.silla?.(); return c.tween(s, (k) => (box[i].position.z = z + (b - z) * k)); };
  m.card("conexion", 0.5, 0.14, [0, T, -0.05], { bg: TINTA, ink: "#ffd98f" });
  const cards = props.map(([, v], i) => m.card(v, 0.33, 0.15, [0.56, T + (2 - i) * 0.152, -0.02], { border: [ROJO, AZUL, VERDE][i] }, m.g, 0.02));
  await c.cut(m.shot([0.36, 0.82, 0], 3.5, -0.3, 0.2, 0.5), 0); await c.wait(300);
  for (let i = 0; i < 3; i++) { void open(i, 1, 0.2); await m.move(cards[i], [0, Y[i] + 0.2, 0.17], 0.34, 0.12); c.snd.papel(); await m.move(cards[i], [0, Y[i] - 0.13, 0.17], 0.16); void c.tween(0.18, (k) => (cards[i].position.z = 0.17 - out * k)); await open(i, 0, 0.18); cards[i].visible = false; }
  await c.wait(150); // conexion.cuenta: solo se abre ese cajón
  const ask = m.card("conexion.cuenta", 0.72, 0.15, [0.56, T, 0], { bg: TINTA, ink: "#ffd98f" }); void m.pop(ask); c.snd.tecla(); await c.wait(400);
  cards[0].visible = true; void c.tween(0.24, (k) => (cards[0].position.z = 0.17 - out * (1 - k))); await open(0, 1, 0.24); await m.move(cards[0], [0.56, T + 0.15, 0], 0.5, 0.14); c.snd.bien(); void m.pop(cards[0]);
  const print = m.printer([-0.62, T, -0.08], 0.5); void c.cut(m.shot([0.05, 1.0, 0], 3.6, -0.22, 0.16, 0.5), 0.5); await print(fx.print!); await c.wait(150);
  m.final = { l: [-0.25, -2.6], r: [2.75, -2.45], look: [1.25, 1.15, -3.6], dist: 6.9, yaw: -0.04, pitch: 0.14 }; await m.barks(fx.barks);
}, [1.27, 0, -3.822], false);

const hoja = (m: Mesa, r: Registro, w = 0.22, h = 0.26, p: V3 = [0, 0, 0], parent?: THREE.Object3D, corta = false) => {
  const bad = r.cuenta === "hunter", g = new THREE.Group();
  m.kit((k) => { k.add(rbox(w, h, 0.012, 0.005), m.mat.mate, bad ? "#f3d6c8" : PAPEL, { p: [0, h / 2, 0] }); }, [0, 0, 0], g);
  m.sheet(w * 0.96, h * 0.96, (x, W, H) => {
    const top = corta ? 0.5 : 0.34; x.fillStyle = PAPEL; x.fillRect(0, 0, W, H); x.fillStyle = bad ? ROJO : AZUL; x.fillRect(0, 0, W, H * top); x.fillStyle = "#fff6e0"; fit(x, r.cuenta, W / 2, H * top * 0.53, W * 0.92, H * 0.3);
    x.fillStyle = TINTA; if (corta) { fit(x, `${String(r.hora).padStart(2, "0")}:00`, W / 2, H * 0.76, W * 0.86, H * 0.3); return; }
    const [a, ...b] = r.comando.split(/ |(?=\.)/); fit(x, `${String(r.hora).padStart(2, "0")}:00`, W / 2, H * 0.47, W * 0.8, H * 0.17); fit(x, a, W / 2, H * (b.length ? 0.66 : 0.74), W * 0.92, H * 0.15); if (b.length) fit(x, b.join(" "), W / 2, H * 0.83, W * 0.92, H * 0.15);
  }, [0, h / 2, 0.0075], g);
  g.position.set(...p); (parent ?? m.g).add(g); return g;
};

/** Contar en una lista de objetos: las fichas en fila por el suelo, y la lupa mira la cuenta de cada una. */
export const m12: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m12").effect!, rs = registros(c).slice(0, 7), S = 0.47, x0 = -0.3 - ((rs.length - 1) * S) / 2, X = (i: number) => x0 + i * S;
  const hs = rs.map((r, i) => { const h = hoja(m, r, 0.43, 0.58, [X(i), 0.012, 0.29]); h.rotation.x = -Math.PI / 2; h.rotation.z = Math.sin(i * 5.1) * 0.03; return h; });
  const lens = m.kit((k) => { k.add(new THREE.TorusGeometry(0.2, 0.022, 12, 40), m.mat.metal, LATON, { r: [-Math.PI / 2, 0, 0] }); k.add(rcyl(0.022, 0.032, 0.32, 0.008, 16), m.mat.madera, "#5d2f1c", { p: [0.14, 0, 0.16], r: [Math.PI / 2, 0, -0.72] }); }, [X(0) - 0.35, 0.16, 0.42]);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.19, 36), m.glass("#e4f4f0", 0.12)); gl.rotation.x = -Math.PI / 2; lens.add(gl);
  const n = m.counter("veces", 0, [1.72, 0, 0.12], 0.44); n.g.rotation.x = -0.75; n.g.scale.setScalar(1.2); n.g.userData.s0 = 1.2;
  await c.cut(m.shot([0.02, 0, 0.04], 5.5, 0.02, 1.02, 0.35), 0); await c.wait(400); let v = 0;
  for (let i = 0; i < rs.length; i++) {
    await m.move(lens, [X(i), 0.16, -0.17], 0.24); c.snd.tecla(); if (rs[i].cuenta !== "hunter") { await c.wait(70); continue; }
    n.set(++v); c.snd.chincheta(); void m.move(hs[i], [X(i), 0.12, 0.05], 0.26); void m.move(lens, [X(i), 0.26, -0.38], 0.26); await c.wait(330);
  }
  void m.move(lens, [1.2, 0.03, 0.62], 0.4, 0.1); const got = Number(first(c, String(v))); if (Number.isFinite(got)) n.set(got); await c.wait(250);
  const print = m.printer([1.72, 0, -0.42], 0.6); void c.cut(m.shot([0.05, 0.05, 0], 5.6, 0.04, 0.72, 0.35), 0.6); await print(fx.print!); await c.wait(150);
  m.final = { l: [-2.75, -1.45], r: [0.2, -1.8], look: [-1.0, 0.72, -0.9], dist: 6.0, yaw: 0.05, pitch: 0.3 }; await m.barks(fx.barks);
}, [-1.0, 0.004, -0.55], false);

/** filter: todo cae en el tamiz; solo se quedan las fichas de hunter. */
export const m13: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m13").effect!, rs = registros(c).slice(0, 7), X = -0.26, Y = 0.42, W = 0.96, D = 0.5;
  m.kit((k) => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.add(rcyl(0.018, 0.018, Y, 0.004, 12), m.mat.metal, "#b8b1a0", { p: [X + x * (W / 2 + 0.03), 0, z * (D / 2 - 0.02)] });
    k.add(rbox(W, 0.02, D, 0.006), m.mat.mate, "#6f5a48", { p: [X, 0.01, 0] }); for (const s of [-1, 1]) { k.add(rbox(W, 0.09, 0.02, 0.006), m.mat.mate, "#8a705a", { p: [X, 0.045, s * D / 2] }); k.add(rbox(0.02, 0.09, D, 0.006), m.mat.mate, "#8a705a", { p: [X + (s * W) / 2, 0.045, 0] }); }
  });
  const sieve = m.kit((k) => {
    for (const s of [-1, 1]) { k.add(rbox(W + 0.06, 0.1, 0.03, 0.008), m.mat.madera, "#b98452", { p: [0, 0.03, (s * D) / 2] }); k.add(rbox(0.03, 0.1, D, 0.008), m.mat.madera, "#a87544", { p: [(s * W) / 2, 0.03, 0] }); }
    for (let i = 1; i < 14; i++) k.add(rcyl(0.004, 0.004, D, 0.001, 6), m.mat.metal, "#d8d4c8", { p: [-W / 2 + (i * W) / 14, 0, -D / 2], r: [Math.PI / 2, 0, 0] }); for (let i = 1; i < 7; i++) k.add(rcyl(0.004, 0.004, W, 0.001, 6), m.mat.metal, "#d8d4c8", { p: [W / 2, 0, -D / 2 + (i * D) / 7], r: [0, 0, Math.PI / 2] });
  }, [X, Y, 0]);
  m.card('cuenta === "hunter"', 0.72, 0.1, [0, -0.02, D / 2 + 0.024], { bg: TINTA, ink: "#ffd98f" }, sieve, 0.016);
  const n = m.counter("deHunter", 0, [0.66, 0, 0.14], 0.42), slot = (i: number): V3 => [-0.33 + (i % 4) * 0.22, 0.03, i < 4 ? 0.06 : -0.13];
  const hs = rs.map((r, i) => { const h = hoja(m, r, 0.205, 0.2, [slot(i)[0], 0.75, slot(i)[2]], sieve, true); h.visible = false; return h; });
  await c.cut(m.shot([-0.06, 0.38, 0], 3.3, 0.14, 0.32), 0); await c.wait(250);
  await Promise.all(hs.map(async (h, i) => { await c.wait(i * 130); h.visible = true; await m.move(h, slot(i), 0.36, 0, [-0.35, 0, 0]); c.snd.papel(); })); await c.wait(350);
  // se sacude: lo que no cumple, cae
  c.snd.silla?.(); await c.tween(0.5, (k) => { sieve.position.x = X + Math.sin(k * 26) * 0.02; }); sieve.position.x = X; let low = 0;
  await Promise.all(hs.map((h, i) => { if (rs[i].cuenta === "hunter") return Promise.resolve(); const z = (low++ % 2) * 0.12 - 0.06; return m.move(h, [slot(i)[0], -Y + 0.03 + low * 0.013, z], 0.42, 0, [-1.5, 0, 0.25 - low * 0.15]).then(() => c.snd.papel()); }));
  const kept = hs.filter((_, i) => rs[i].cuenta === "hunter"); await Promise.all(kept.map((h, i) => m.move(h, [-0.26 + i * 0.26, 0.03, 0.05], 0.35, 0.04, [-0.12, 0, 0])));
  const got = Number(first(c, String(kept.length))); n.set(Number.isFinite(got) ? got : kept.length); c.snd.bien(); await c.wait(450);
  const print = m.printer([0.62, 0, -0.24], 0.56); void c.cut(m.shot([0.02, 0.36, 0], 3.6, 0.1, 0.3), 0.7); await print(fx.print!); await m.barks(fx.barks);
});

/** map: de cada ficha de hunter, la cuchilla deja solo el comando. */
export const m14: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m14").effect!, rs = registros(c), good = rs.filter((r) => r.cuenta === "hunter").slice(0, 4), rest = rs.filter((r) => r.cuenta !== "hunter").slice(0, 4), w = 0.42, S = 0.5, x0 = -0.3 - ((good.length - 1) * S) / 2;
  const row = (r: Registro, i: number) => {
    const g = new THREE.Group(); m.g.add(g); g.position.set(x0 + i * S, 0.02, -0.12); g.rotation.x = -0.14;
    const strip = (t: string, y: number, hh: number, bg: string, ink: string) => { const s = new THREE.Group(); s.position.y = y; g.add(s); m.kit((k) => k.add(rbox(w, hh, 0.016, 0.004), m.mat.mate, bg, { p: [0, hh / 2, 0] }), [0, 0, 0], s); m.sheet(w * 0.97, hh * 0.92, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = ink; fit(x, t, W / 2, H * 0.53, W * 0.92, H * 0.68); }, [0, hh / 2, 0.0095], s); return s; };
    return { g, top: strip(r.cuenta, 0.25, 0.11, ROJO, "#fff6e0"), hora: strip(`${String(r.hora).padStart(2, "0")}:00 · ${r.minutos} min`, 0.13, 0.115, PAPEL, TINTA), cmd: strip(r.comando, 0, 0.125, "#f4dd8c", TINTA) };
  };
  const rows = good.map(row), junk = rest.map((r, i) => hoja(m, r, 0.26, 0.22, [-0.85 + i * 0.36, 0.0, 0.37], undefined, true));
  const blade = m.kit((k) => { k.add(rbox(w + 0.06, 0.05, 0.05, 0.012), m.mat.pintura, VERDE, { p: [0, 0.06, 0] }); k.add(rbox(w + 0.02, 0.05, 0.008, 0.002), m.mat.metal, "#e6e2d6", { p: [0, 0.015, 0] }); for (const s of [-1, 1]) k.add(tube([[s * 0.1, 0.08, 0], [s * 0.09, 0.14, 0], [0, 0.16, 0]], 0.012, 12), m.mat.madera, "#5d2f1c"); }, [x0, 0.62, 0.02]);
  m.kit((k) => { k.add(rbox(1.5, 0.03, 0.12, 0.01), m.mat.madera, "#6b4228", { p: [0, 0.015, 0] }); }, [-0.3, 0, 0.24]);
  await c.cut(m.shot([-0.1, 0.24, 0.02], 3.1, 0.06, 0.32), 0); await c.wait(450);
  // filter: fuera los que no son
  await Promise.all(junk.map(async (j, i) => { await c.wait(i * 70); await m.move(j, [j.position.x + 0.1, -0.55, 0.62], 0.42, 0.16, [-1.2, 0.4, 0]); j.visible = false; })); c.snd.papel();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i]; await m.move(blade, [x0 + i * S, 0.4, 0.02], 0.2); await m.move(blade, [x0 + i * S, 0.135, 0.02], 0.12); c.snd.chincheta(); void m.move(blade, [x0 + i * S, 0.5, 0.02], 0.2);
    void Promise.all([m.move(r.top, [0, 0.12, -0.3], 0.35, 0.1, [-1.4, 0, 0]), m.move(r.hora, [0, 0.0, -0.3], 0.35, 0.1, [-1.4, 0, 0])]).then(() => { r.top.visible = r.hora.visible = false; });
    await m.move(r.cmd, [0, 0.02, 0.36], 0.32, 0.05); c.snd.papel();
  }
  void m.move(blade, [0.78, 0.0, 0.1], 0.4); m.sheet(0.4, 0.07, (x, W, H) => { x.fillStyle = "#f0dc8a"; x.fillRect(0, 0, W, H); x.fillStyle = TINTA; fit(x, "busquedas", W / 2, H * 0.54, W * 0.9, H * 0.76, MONO); }, [-0.3, 0.03, 0.312]); await c.wait(450);
  const print = m.printer([0.2, 0, -0.26], 0.56); void c.cut(m.shot([-0.02, 0.24, 0], 3.5, 0.06, 0.3), 0.7); await print(fx.print!); await m.barks(fx.barks);
});

/** Acumuladores: cada sesión vierte sus minutos en el mismo tubo y el total no deja de subir. */
export const m15: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m15").effect!, ss = list<{ cuenta: string; minutos: number }>(data(c).sesiones, [{ cuenta: "hunter", minutos: 31 }, { cuenta: "quasar", minutos: 44 }, { cuenta: "nadir", minutos: 22 }]).slice(0, 4), cols = ["#e2543a", "#e9a437", "#4aa3a0", "#8d6fb5"], HT = 0.64, U = HT / 110, R = 0.14, X = 0.22;
  const liquid = (r: number, col: string, parent: THREE.Object3D) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 32), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25, emissive: col, emissiveIntensity: 0.28 })); parent.add(o); return o; };
  const lvl = (o: THREE.Object3D, y: number, h: number) => { o.visible = h > 0.001; o.scale.y = Math.max(h, 0.001); o.position.y = y + h / 2; };
  m.kit((k) => { k.add(rcyl(R + 0.06, R + 0.04, 0.04, 0.01, 36), m.mat.madera, "#6b4228"); k.add(new THREE.TorusGeometry(R + 0.006, 0.009, 10, 36), m.mat.metal, LATON, { p: [0, 0.04 + HT, 0], r: [Math.PI / 2, 0, 0] }); }, [X, 0, 0]);
  const big = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.006, R + 0.006, HT, 36, 1, true), m.glass()); big.position.set(X, 0.04 + HT / 2, 0); big.renderOrder = 2; m.g.add(big);
  // regla con los minutos
  m.sheet(0.15, HT, (x, w, h) => { x.fillStyle = PAPEL; x.fillRect(0, 0, w, h); x.fillStyle = TINTA; for (let v = 0; v <= 100; v += 10) { const y = h - (v / 110) * h; x.fillRect(0, y - 2, w * (v % 30 ? 0.18 : 0.3), 4); if (v % 30 === 0 && v) { x.fillStyle = v === 90 ? ROJO : TINTA; fit(x, String(v), w * 0.65, y, w * 0.6, w * 0.34, SERIF, 800); x.fillStyle = TINTA; } } }, [X + R + 0.1, 0.04 + HT / 2, 0.01]);
  const jars = ss.map((s, i) => {
    const g = new THREE.Group(), h = s.minutos * U * (R * R) / (0.075 * 0.075) * 0.42, H = 0.31; m.g.add(g); g.position.set(-0.82 + i * 0.24, 0, 0.1);
    m.kit((k) => { k.add(rcyl(0.082, 0.082, 0.014, 0.004, 28), m.mat.metal, LATON); k.add(new THREE.TorusGeometry(0.08, 0.006, 8, 28), m.mat.metal, LATON, { p: [0, H, 0], r: [Math.PI / 2, 0, 0] }); }, [0, 0, 0], g);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, H, 28, 1, true), m.glass()); gl.position.y = H / 2; gl.renderOrder = 2; g.add(gl); const l = liquid(0.074, cols[i], g), f = Math.min(h, H - 0.04); lvl(l, 0.014, f);
    const tag = m.card([s.cuenta, `${s.minutos} min`], 0.21, 0.13, [-0.82 + i * 0.24, 0, 0.25], { border: cols[i] }, m.g, 0.014); tag.rotation.x = -0.2; return { g, l, f };
  });
  const n = m.counter("total", 0, [0.74, 0, 0.02], 0.4); await c.cut(m.shot([-0.04, 0.38, 0], 3.3, 0.08, 0.24), 0); await c.wait(400);
  let total = 0, base = 0.04;
  for (let i = 0; i < ss.length; i++) {
    const j = jars[i], home = j.g.position.toArray() as V3, add = ss[i].minutos, l = liquid(R - 0.006, cols[i], m.g); l.position.set(X, 0, 0); lvl(l, base, 0);
    await m.move(j.g, [X - 0.26, 0.74, 0], 0.4, 0.1); const flow = liquid(0.013, cols[i], m.g); flow.position.x = X - 0.03; c.snd.giro?.();
    await c.tween(0.62, (k) => { const tip = Math.min(1, k * 3); j.g.rotation.z = -1.75 * tip; lvl(j.l, 0.014, j.f * (1 - k)); const top = base + add * U * k; lvl(l, base, add * U * k); lvl(flow, top, tip < 1 || k > 0.95 ? 0 : 0.76 - top); const v = Math.round(total + add * k); if (v !== n.g.userData.v) { n.g.userData.v = v; n.set(v); } });
    flow.visible = false; base += add * U; total += add; n.set(total); c.snd.bien(); void c.tween(0.35, (k) => { j.g.rotation.z = -1.75 * (1 - k); }); void m.move(j.g, home, 0.45, 0.05); await c.wait(140);
  }
  const got = Number(first(c, String(total))); if (Number.isFinite(got)) n.set(got); await m.alarm(800);
  const print = m.printer([-0.42, 0, -0.28], 0.6); void c.cut(m.shot([0, 0.36, 0], 3.7, 0.1, 0.32), 0.7); await print(fx.print!); await m.barks(fx.barks);
});
