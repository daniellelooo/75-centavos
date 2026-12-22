// Acto 1: guardar, restar, rellenar, decidir y repetir.
import * as THREE from "three";
import { rbox, rcyl, tube, turned } from "../../engine/build";
import { SERIF } from "../../engine/textures";
import { stageOf } from "../../../game/stage";
import type { Vignette } from "../contracts";
import { AZUL, data, first, fit, LATON, mesa, PAPEL, ROJO, TINTA, VERDE } from "./a-mesa";

/** Variables: una caja con nombre que guarda el valor. */
export const m1: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m1").effect!, W = 0.62, D = 0.4, H = 0.3;
  const box = m.kit((k) => {
    k.add(rbox(W, 0.02, D, 0.006), m.mat.madera, "#8a5a38", { p: [0, 0.012, 0] });
    for (const s of [-1, 1]) { k.add(rbox(W, H, 0.022, 0.006), m.mat.madera, "#b98452", { p: [0, H / 2, (s * D) / 2] }); k.add(rbox(0.022, H, D, 0.006), m.mat.madera, "#a87544", { p: [(s * W) / 2, H / 2, 0] }); }
    for (const x of [-1, 1]) k.add(rbox(0.05, H + 0.006, 0.05, 0.008), m.mat.metal, LATON, { p: [x * (W / 2 - 0.004), H / 2, D / 2 - 0.004] });
  }, [-0.25, 0, 0.08]);
  const lid = m.kit((k) => { k.add(rbox(W + 0.03, 0.035, D + 0.03, 0.012), m.mat.madera, "#8a5a38", { p: [0, 0, D / 2] }); k.add(tube([[-0.06, 0.018, D * 0.8], [-0.05, 0.05, D * 0.8], [0.05, 0.05, D * 0.8], [0.06, 0.018, D * 0.8]], 0.009, 14), m.mat.metal, LATON); }, [0, H + 0.015, -D / 2], box);
  lid.rotation.x = -1.95;
  const tag = m.card("facturado", 0.5, 0.13, [0, 0.62, D / 2 + 0.02], { bg: "#f0dc8a", border: ROJO }, box, 0.014); tag.visible = false;
  const val = m.card(first(c, "2387.5"), 0.46, 0.2, [-0.25, 0.6, 0.08], { border: AZUL });
  val.visible = false;
  const print = m.printer();
  m.stand("sam", -1.35, -0.35); m.stand("ruth", 1.4, -0.4, "piensa");
  await c.cut(m.shot([-0.12, 0.36, 0.1], 3.4), 0); await c.wait(450);
  tag.visible = true; await m.move(tag, [0, 0.08, D / 2 + 0.02], 0.4); c.snd.chincheta(); void m.pop(tag); await c.wait(300);
  val.visible = true; void m.pop(val); await c.wait(350); await m.move(val, [-0.25, 0.03, 0.08], 0.6); c.snd.papel(); await c.wait(150);
  await c.tween(0.45, (k) => (lid.rotation.x = -1.95 * (1 - k * k))); c.snd.puerta?.(); await c.wait(350);
  // la caja recuerda: se abre y el valor sigue ahí
  void c.cut(m.shot([0.12, 0.32, 0.05], 3.3, 0.1), 1.0); await c.tween(0.4, (k) => (lid.rotation.x = -1.95 * k)); void m.move(val, [-0.25, 0.27, 0.0], 0.5);
  await print(fx.print!); await m.barks(fx.barks);
});

/** Operaciones: una balanza; lo que sobra en un plato es la resta. */
export const m2: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m2").effect!, d = data(c), num = (v: unknown, o: number) => (typeof v === "number" ? v : o), A = num(d.facturado, 2387.5), B = num(d.pagado, 2386.75), X = 0.42, HY = 0.6, G = -0.25;
  m.kit((k) => { k.add(rcyl(0.17, 0.13, 0.05), m.mat.madera, "#5d3821"); k.add(turned([[0.04, 0.05], [0.022, 0.1], [0.018, 0.5], [0.034, 0.56], [0.018, 0.62], [0, 0.66]]), m.mat.metal, LATON); }, [G, 0, 0]);
  const beam = m.kit((k) => { k.add(tube([[-X, 0, 0], [-0.2, 0.035, 0], [0, 0.02, 0], [0.2, 0.035, 0], [X, 0, 0]], 0.014, 30, 10), m.mat.metal, LATON); k.add(rbox(0.012, 0.16, 0.012, 0.004), m.mat.metal, "#e8c57a", { p: [0, -0.09, 0.03] }); }, [G, HY, 0]);
  const pans = [-1, 1].map((s) => m.kit((k) => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; k.add(tube([[0, 0, 0], [Math.cos(a) * 0.15, -0.36, Math.sin(a) * 0.15]], 0.004, 4, 5), m.mat.metal, "#e8c57a"); }
    k.add(turned([[0, -0.395], [0.12, -0.385], [0.17, -0.36], [0.176, -0.356], [0.165, -0.366], [0.1, -0.375], [0, -0.38]], 32), m.mat.metal, LATON);
  }, [G + s * X, HY, 0]));
  const block = (t: string, bg: string, s: number) => m.card([t, ""], 0.27, 0.24, [0, 0.5, 0], { bg, ink: "#fff6e0" }, pans[s], 0.11);
  const a = block(String(A), AZUL, 0), b = block(String(B), VERDE, 1); a.visible = b.visible = false;
  const names = [m.card("facturado", 0.34, 0.09, [G - X, 0, 0.27], { bg: "#f0dc8a" }), m.card("pagado", 0.28, 0.09, [G + X, 0, 0.27], { bg: "#f0dc8a" })]; names.forEach((n) => (n.rotation.x = -0.25));
  let tilt = 0, want = 0; const off = c.tick((dt, t) => { tilt += (want + (c.calm ? 0 : Math.sin(t * 7) * 0.012 * Math.min(1, Math.abs(want - tilt) * 14)) - tilt) * Math.min(1, dt * 5); beam.rotation.z = tilt; pans.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(G + Math.cos(tilt) * X * s, HY + Math.sin(tilt) * X * s, 0); }); });
  const print = m.printer(); m.stand("sam", -1.4, -0.35); m.stand("ruth", 1.42, -0.4);
  await c.cut(m.shot([-0.22, 0.33, 0], 3.1, 0.1, 0.2), 0); await c.wait(300);
  a.visible = true; await m.move(a, [0, -0.375, 0], 0.4); c.snd.chincheta(); want = 0.3; await c.wait(500);
  b.visible = true; await m.move(b, [0, -0.375, 0], 0.4); c.snd.chincheta(); want = 0.055; await c.wait(700);
  // falta el mismo peso: tres monedas de 25
  for (let i = 0; i < 3; i++) {
    const q = m.kit((k) => { k.add(rcyl(0.05, 0.05, 0.014, 0.004, 32), m.mat.pintura, "#a39d8c", { r: [Math.PI / 2, 0, 0] }); }, [-0.1 + i * 0.1, 0.2, 0.12], pans[1]);
    m.sheet(0.074, 0.074, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "#cfc8b4"; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = TINTA; fit(x, "25", w / 2, h * 0.54, w * 0.8, h * 0.6, SERIF, 800); }, [0, 0, 0.0155], q, { transparent: true });
    q.rotation.x = -0.25; await m.move(q, [-0.1 + i * 0.1, -0.325, 0.115], 0.3); c.snd.tecla(); want = 0.055 * (1 - (i + 1) / 3); await c.wait(150);
  }
  await c.wait(350); const dif = m.card(`${first(c, "0.75")}`, 0.3, 0.17, [G, 0.65, 0], { border: ROJO, ink: ROJO }); void m.pop(dif); c.snd.bien();
  void c.cut(m.shot([0.12, 0.35, 0], 3.7, 0.1, 0.2), 0.8); await print(fx.print!); await m.barks(fx.barks); off();
});

/** Textos: una plantilla con un hueco y el valor de la variable que encaja en él. */
export const m3: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m3").effect!, name = String(data(c).cuenta ?? "hunter"), out = first(c, `Cuenta sin dueño: ${name}`), at = out.lastIndexOf(name), pre = at > 0 ? out.slice(0, at).trim() : "Cuenta sin dueño:";
  const W = 1.2, H = 0.3, stand = m.kit((k) => {
    k.add(rbox(W + 0.08, 0.04, 0.24, 0.012), m.mat.madera, "#6b4228", { p: [0, 0.02, 0] }); k.add(rbox(W, 0.03, 0.03, 0.008), m.mat.metal, LATON, { p: [0, 0.052, 0.045] });
    // la plantilla, con la ventana recortada
    const hx = W * 0.27, hw = 0.42, hh = 0.17, col = PAPEL, L = W / 2 + hx - hw / 2, R = W / 2 - hx - hw / 2;
    k.add(rbox(L, H, 0.024, 0.004), m.mat.mate, col, { p: [-W / 2 + L / 2, 0.06 + H / 2, 0] }); k.add(rbox(R, H, 0.024, 0.004), m.mat.mate, col, { p: [W / 2 - R / 2, 0.06 + H / 2, 0] });
    for (const s of [-1, 1]) k.add(rbox(hw + 0.02, (H - hh) / 2, 0.024, 0.004), m.mat.mate, col, { p: [hx, 0.06 + H / 2 + s * (hh / 2 + (H - hh) / 4), 0] });
    for (const s of [-1, 1]) { k.add(rbox(hw + 0.04, 0.014, 0.034, 0.004), m.mat.pintura, ROJO, { p: [hx, 0.06 + H / 2 + (s * hh) / 2, 0] }); k.add(rbox(0.014, hh, 0.034, 0.004), m.mat.pintura, ROJO, { p: [hx + (s * hw) / 2, 0.06 + H / 2, 0] }); }
  }, [-0.3, 0, -0.1]);
  m.sheet(0.68, 0.2, (x, w, h) => { x.fillStyle = PAPEL; x.fillRect(0, 0, w, h); x.fillStyle = TINTA; fit(x, pre, w / 2, h / 2, w * 0.96, h * 0.5); }, [-W / 2 + 0.35 + 0.02, 0.06 + H / 2, 0.0135], stand);
  const hole = m.sheet(0.42, 0.17, (x, w, h) => { x.fillStyle = "#3b2c22"; x.fillRect(0, 0, w, h); x.fillStyle = "#e9c77e"; fit(x, "${cuenta}", w / 2, h / 2, w * 0.86, h * 0.5); }, [W * 0.27, 0.06 + H / 2, -0.014], stand);
  // el valor sale de su caja
  m.kit((k) => { k.add(rbox(0.5, 0.05, 0.2, 0.012), m.mat.madera, "#8a5a38", { p: [0, 0.025, 0] }); for (const s of [-1, 1]) k.add(rbox(0.5, 0.12, 0.018, 0.005), m.mat.madera, "#b98452", { p: [0, 0.06, s * 0.1] }); }, [-0.5, 0, 0.28]);
  m.card("cuenta", 0.3, 0.085, [-0.5, 0.012, 0.395], { bg: "#f0dc8a" });
  const tile = m.card(name, 0.4, 0.155, [-0.5, 0.06, 0.28], { bg: ROJO, ink: "#fff6e0" }, m.g, 0.02);
  const print = m.printer([0.68, 0, 0.12], 0.5); m.stand("sam", -1.45, -0.4); m.stand("ruth", 1.45, -0.42, "piensa");
  await c.cut(m.shot([-0.22, 0.26, 0.05], 2.9, 0.12, 0.26), 0); await c.wait(700);
  await m.move(tile, [-0.5, 0.45, 0.28], 0.45); c.snd.papel(); const hx = -0.3 + W * 0.27;
  await m.move(tile, [hx, 0.42, 0.2], 0.55, 0.05); await c.wait(120);
  await m.move(tile, [hx, 0.06 + H / 2 - 0.0775, -0.096], 0.35); hole.visible = false; c.snd.chincheta(); void m.pop(stand, 0.05); await c.wait(550);
  void c.cut(m.shot([0.08, 0.3, 0], 3.5, 0.12, 0.24), 0.8); await print(fx.print!); await m.barks(fx.barks);
});

/** Decisiones: cada hora llega a la compuerta; solo las de madrugada van por el lado de la campana. */
export const m4: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m4").effect!, hs = [...new Set(c.mission.cases.map((_, i) => data(c, i).hora).filter((h): h is number => typeof h === "number"))].slice(0, 4), hours = hs.length > 1 ? hs : [3, 14, 6];
  const rail = (pts: [number, number, number][], col: string) => m.kit((k) => { for (const s of [-1, 1]) k.add(tube(pts.map(([x, y, z]) => [x, y, z + s * 0.05]), 0.009, 24, 6), m.mat.metal, col); });
  const N = 0.02, IN: [number, number, number][] = [[-0.95, N, 0], [-0.5, N, 0], [-0.22, N, 0]], UP: [number, number, number][] = [[-0.2, N, 0], [0, N, -0.06], [0.24, N, -0.2], [0.64, N, -0.22]], DN: [number, number, number][] = [[-0.2, N, 0], [0, N, 0.06], [0.2, N, 0.21], [0.85, N, 0.25]];
  rail(IN, "#b8b1a0"); rail(UP, "#c0584a"); rail(DN, "#7fa08e");
  m.kit((k) => {
    for (const s of [-1, 1]) k.add(rbox(0.05, 0.42, 0.05, 0.01), m.mat.pintura, "#d9a63a", { p: [-0.3, 0.21, s * 0.15] });
    k.add(rbox(0.07, 0.05, 0.4, 0.012), m.mat.pintura, "#d9a63a", { p: [-0.3, 0.44, 0] });
  });
  m.card("hora < 6", 0.46, 0.14, [-0.3, 0.46, 0.03], { bg: TINTA, ink: "#ffd98f" });
  const sw = m.kit((k) => k.add(rbox(0.2, 0.05, 0.016, 0.006), m.mat.pintura, ROJO, { p: [0.1, 0.03, 0] }), [-0.19, 0, 0]);
  // campana de latón
  const bell = m.kit((k) => { k.add(turned([[0.105, 0], [0.09, 0.03], [0.07, 0.09], [0.035, 0.125], [0, 0.13]]), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.85, roughness: 0.25, side: THREE.DoubleSide }), "#e2b04a", { p: [0, -0.13, 0] }); k.add(new THREE.SphereGeometry(0.02, 12, 10), m.mat.metal, "#8b867a", { p: [0, -0.14, 0] }); }, [0.6, 0.4, -0.24]);
  m.kit((k) => { k.add(tube([[0.78, 0, -0.24], [0.78, 0.38, -0.24], [0.7, 0.45, -0.24], [0.6, 0.41, -0.24]], 0.014, 24), m.mat.metal, "#28322f"); k.add(rcyl(0.07, 0.05, 0.025), m.mat.metal, "#28322f", { p: [0.78, 0, -0.24] }); });
  const lampOn = m.bulb([0.6, 0.46, -0.24], 0.035);
  m.card("ALERTA", 0.3, 0.1, [0.12, 0, -0.38], { bg: ROJO, ink: "#fff6e0" }); const nor = m.card("normal", 0.28, 0.095, [0.62, 0.01, 0.4], { bg: VERDE, ink: "#fff6e0" }); nor.rotation.x = -0.9;
  m.stand("sam", -1.45, -0.3); m.stand("ruth", 1.45, -0.45);
  await c.cut(m.shot([-0.12, 0.2, 0], 3.2, 0.05, 0.42), 0); await c.wait(250);
  let nU = 0, nD = 0; const run = (pts: [number, number, number][], o: THREE.Object3D, secs: number, to = 1) => { const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return c.tween(secs, (k) => o.position.copy(cv.getPoint(k * to))); };
  for (const h of hours) {
    const o = m.card(`${String(h).padStart(2, "0")}:00`, 0.2, 0.15, IN[0], { border: h < 6 ? ROJO : AZUL }, m.g, 0.04); await run(IN, o, 0.42); c.snd.tecla();
    const night = h < 6; await c.tween(0.14, (k) => (sw.rotation.y += ((night ? 0.5 : -0.5) - sw.rotation.y) * k));
    await run(night ? UP : DN, o, 0.42, night ? 1 - nU++ * 0.22 : 1 - nD++ * 0.24);
    if (night) { c.world.state.alarm = 1; lampOn("#ff5a3c"); c.snd.alarma?.(); await c.tween(0.55, (k) => (bell.rotation.z = Math.sin(k * 30) * 0.4 * (1 - k))); c.world.state.alarm = 0; lampOn(null); }
    else await c.wait(140);
  }
  const print = m.printer([-0.62, 0, -0.27], 0.5); void c.cut(m.shot([-0.1, 0.24, -0.05], 3.6, 0.02, 0.28), 0.7); await print(fx.print!); await m.barks(fx.barks);
});

/** Bucles: el dedo recorre los treinta días y clava una chincheta en cada noche con conexión. */
export const m5: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m5").effect!, d = data(c), f = d.huboConexion, had = (day: number) => { try { return typeof f === "function" && !!f(day); } catch { return false; } };
  const W = 0.86, H = 1.02, cell = (day: number): [number, number] => { const k = day + 3; return [(-3 + (k % 7)) * 0.114, 0.2 - Math.floor(k / 7) * 0.135]; };
  const page = new THREE.Group(); m.g.add(page);
  m.kit((k) => { k.add(rbox(W + 0.03, H + 0.03, 0.02, 0.006), m.mat.madera, "#5d3821"); k.add(rbox(W + 0.07, 0.05, 0.05, 0.012), m.mat.metal, "#b8b1a0", { p: [0, H / 2 + 0.01, 0.005] }); }, [0, 0, 0], page);
  m.sheet(W, H, (x, w, h) => {
    const s = w / W; x.fillStyle = "#d6cbb2"; x.fillRect(0, 0, w, h); x.fillStyle = ROJO; x.fillRect(0, 0, w, h * 0.17); x.fillStyle = "#fff6e6"; fit(x, "Agosto 1986", w / 2, h * 0.095, w * 0.8, h * 0.1, SERIF, 800);
    for (let i = 1; i <= 31; i++) { const [a, b] = cell(i); x.strokeStyle = "rgba(44,42,51,.22)"; x.lineWidth = 2; x.strokeRect(w / 2 + (a - 0.057) * s, h / 2 - (b + 0.0675) * s, 0.114 * s, 0.135 * s); x.fillStyle = (i + 3) % 7 >= 5 ? ROJO : TINTA; fit(x, String(i), w / 2 + (a - 0.01) * s, h / 2 - (b - 0.012) * s, 0.09 * s, 0.062 * s, SERIF, 600); }
  }, [0, 0, 0.012], page);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.007, 10, 30), new THREE.MeshStandardMaterial({ color: "#ffb52e", emissive: "#ff9a1e", emissiveIntensity: 1.6 })); page.add(ring);
  const n = m.counter("noches", 0, [0.74, -0.12, 0.06], 0.36);
  const s = c.figs.sam; s.position.set(-0.1, 0, -3.0); s.heading = -2.6; s.root.rotation.y = -2.6; s.gesture = "";
  await c.cut(m.shot([0.14, 0.02, 0], 3.0, 0.12, 0.02, 0.6), 0); await c.wait(350);
  let k = 0; const step = c.calm ? 0 : 0.085;
  for (let day = 1; day <= 30; day++) {
    const [x, y] = cell(day); ring.position.set(x - 0.01, y - 0.012, 0.03); if (step) await c.wait(step * 1000);
    if (!had(day)) continue;
    const pin = m.kit((q) => { q.add(new THREE.SphereGeometry(0.021, 14, 10), m.mat.pintura, "#d3281f", { p: [0, 0, 0.03] }); q.add(rcyl(0.004, 0.004, 0.03, 0.001, 6), m.mat.metal, "#c9c2b0", { r: [Math.PI / 2, 0, 0] }); }, [x + 0.034, y + 0.04, 0.35], page);
    void m.move(pin, [x + 0.034, y + 0.04, 0.012], 0.1).then(() => c.snd.chincheta()); n.set(++k); if (step) await c.wait(70);
  }
  ring.visible = false; const got = Number(first(c, String(k))); if (Number.isFinite(got) && got !== k) n.set(got);
  await c.wait(c.calm ? 1500 : 350);
  // el resultado sale en la repisa de al lado
  m.kit((q) => { q.add(rbox(0.72, 0.03, 0.34, 0.01), m.mat.madera, "#7a4a2c", { p: [0.84, -0.61, 0.13] }); for (const x of [0.56, 1.12]) q.add(tube([[x, -0.62, 0.27], [x, -0.7, 0.12], [x, -0.82, -0.02]], 0.012, 14), m.mat.metal, LATON); });
  const print = m.printer([0.84, -0.595, 0.15], 0.5); s.position.set(0.78, 0, -3.1); s.heading = s.root.rotation.y = -0.35; s.lookAt = m.w([0.7, -0.45, 0.1]);
  void c.cut(m.shot([0.72, -0.5, 0.3], 5.2, 0.02, 0.03, 0.4), 0.9); await print(fx.print!); await c.wait(250);
  s.lookAt = null; s.mood = "serio"; s.speaking = true; const b = c.bark("sam", fx.barks![0][1], 1900); await c.wait(900); s.speaking = false; await b; s.mood = "normal";
}, [-1.0, 2.12, -4.36], false);
