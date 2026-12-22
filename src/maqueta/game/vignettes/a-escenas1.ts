// Acto 1: guardar, restar, rellenar, decidir y repetir.
import * as THREE from "three";
import { rbox, rcyl, tube, turned } from "../../engine/build";
import { SERIF } from "../../engine/textures";
import { stageOf } from "../../../game/stage";
import type { Vignette } from "../contracts";
import { AZUL, data, first, fit, LATON, mesa, ROJO, TINTA, VERDE } from "./a-mesa";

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
  const print = m.printer([0.42, 0.03, -0.02], 0.5);
  await c.cut(m.shot([0.02, 0.34, 0.1], 3.0, -0.22, 0.34), 0); await c.wait(350);
  tag.visible = true; await m.move(tag, [0, 0.08, D / 2 + 0.02], 0.4); c.snd.chincheta(); void m.pop(tag); await c.wait(300);
  val.visible = true; void m.pop(val); await c.wait(350); await m.move(val, [-0.25, 0.03, 0.08], 0.6); c.snd.papel(); await c.wait(150);
  await c.tween(0.45, (k) => (lid.rotation.x = -1.95 * (1 - k * k))); c.snd.puerta?.(); await c.wait(350);
  // la caja recuerda: se abre y el valor sigue ahí
  void c.cut(m.shot([0.08, 0.28, 0.05], 2.7, -0.1, 0.3), 1.0); await c.tween(0.4, (k) => (lid.rotation.x = -1.95 * k)); void m.move(val, [-0.25, 0.27, 0.0], 0.5);
  await print(fx.print!); await m.barks(fx.barks);
}, [-2.75, 0.585, 3.1], false);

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
  const print = m.printer(); 
  await c.cut(m.shot([-0.22, 0.33, 0], 3.1, 0.1, 0.2), 0); await c.wait(300);
  a.visible = true; await m.move(a, [0, -0.375, 0], 0.4); c.snd.chincheta(); want = 0.3; await c.wait(300);
  b.visible = true; await m.move(b, [0, -0.375, 0], 0.4); c.snd.chincheta(); want = 0.055; await c.wait(400);
  // falta el mismo peso: tres monedas de 25
  for (let i = 0; i < 3; i++) {
    const q = m.kit((k) => { k.add(rcyl(0.05, 0.05, 0.014, 0.004, 32), m.mat.pintura, "#a39d8c", { r: [Math.PI / 2, 0, 0] }); }, [-0.1 + i * 0.1, 0.2, 0.12], pans[1]);
    m.sheet(0.074, 0.074, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "#cfc8b4"; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill(); x.fillStyle = TINTA; fit(x, "25", w / 2, h * 0.54, w * 0.8, h * 0.6, SERIF, 800); }, [0, 0, 0.0155], q, { transparent: true });
    q.rotation.x = -0.25; await m.move(q, [-0.1 + i * 0.1, -0.325, 0.115], 0.2); c.snd.tecla(); want = 0.055 * (1 - (i + 1) / 3); await c.wait(60);
  }
  await c.wait(200); const dif = m.card(`${first(c, "0.75")}`, 0.3, 0.17, [G, 0.65, 0], { border: ROJO, ink: ROJO }); void m.pop(dif); c.snd.bien();
  void c.cut(m.shot([0.12, 0.35, 0], 3.7, 0.1, 0.2), 0.8); await print(fx.print!); await m.barks(fx.barks); off();
});

/** Textos: la plantilla escrita a tiza deja un hueco y el valor de la variable encaja en él. */
export const m3: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m3").effect!, name = String(data(c).cuenta ?? "hunter"), out = first(c, `Cuenta sin dueño: ${name}`), at = out.lastIndexOf(name), pre = at > 0 ? out.slice(0, at).trim() : "Cuenta sin dueño:", W = 2.16, H = 1.18, hx = 0.62, hy = 0.1;
  const draw = (n: number, full: boolean) => (x: CanvasRenderingContext2D, w: number, h: number) => {
    const u = w / W; x.fillStyle = "#22352f"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(235,240,230,.05)"; for (let i = 0; i < 26; i++) x.fillRect((i * 97) % w, (i * 53) % h, 220, 9);
    x.fillStyle = "#f4f0e2"; x.textAlign = "left"; x.textBaseline = "middle"; let z = 0.155 * u; x.font = `600 ${z}px ${SERIF}`; const max = 1.26 * u, tw = x.measureText(pre).width; if (tw > max) { z *= max / tw; x.font = `600 ${z}px ${SERIF}`; }
    x.fillText(pre.slice(0, n), 0.09 * u, h / 2 - hy * u);
    if (n >= pre.length) { x.strokeStyle = "#f3cf72"; x.lineWidth = 0.014 * u; x.setLineDash([0.05 * u, 0.03 * u]); x.strokeRect(w / 2 + (hx - 0.31) * u, h / 2 - (hy + 0.13) * u, 0.62 * u, 0.26 * u); x.setLineDash([]); if (!full) { x.fillStyle = "#f3cf72"; fit(x, "${cuenta}", w / 2 + hx * u, h / 2 - hy * u, 0.54 * u, 0.1 * u); } }
    if (full) { x.strokeStyle = "#f4f0e2"; x.lineWidth = 0.013 * u; x.beginPath(); x.moveTo(0.1 * u, h / 2 + 0.13 * u); x.bezierCurveTo(0.7 * u, h / 2 + 0.09 * u, 1.4 * u, h / 2 + 0.17 * u, 2.02 * u, h / 2 + 0.11 * u); x.stroke(); }
  };
  const board = m.sheet(W, H, draw(0, false), [0, 0, 0.006]), chalk = m.kit((k) => k.add(rcyl(0.016, 0.014, 0.11, 0.004, 12), m.mat.mate, "#fbf7ea"), [-1, hy, 0.03]); chalk.rotation.set(0.9, 0, -0.6);
  // el valor espera sujeto con un imán en la esquina, con el nombre de su variable
  m.card("cuenta", 0.36, 0.11, [-0.72, -0.3, 0.02], { bg: "#f0dc8a" }, m.g, 0.012); const tile = m.card(name, 0.56, 0.2, [-0.72, -0.52, 0.03], { bg: ROJO, ink: "#fff6e0" }, m.g, 0.014);
  const print = m.printer([0.66, -0.825, 0.32], 0.56);
  await c.cut(m.shot([0, -0.08, 0], 3.35, 0.12, 0.02, 0.5), 0); await c.wait(200);
  let n = 0; await c.tween(0.9, (k) => { const q = Math.round(k * pre.length); if (q === n) return; n = q; m.repaint(board, draw(n, false)); chalk.position.x = -0.98 + 1.2 * k; chalk.position.y = hy + (q % 2 ? 0.03 : -0.02); if (q % 3 === 0) c.snd.tecla(); });
  void m.move(chalk, [0.95, -0.5, 0.05], 0.4); await c.wait(300);
  await m.move(tile, [-0.4, -0.2, 0.3], 0.35); c.snd.papel(); await m.move(tile, [hx, hy - 0.1, 0.2], 0.45); await m.move(tile, [hx, hy - 0.1, 0.02], 0.16); c.snd.chincheta(); m.repaint(board, draw(pre.length, true)); void m.pop(tile, 0.08); await c.wait(350);
  void c.cut(m.shot([0.04, -0.24, 0], 3.9, 0.08, 0.05, 0.5), 0.6); await print(fx.print!); await c.wait(200);
  m.final = { l: [0.1, -2.7], r: [3.05, -2.6], look: [1.55, 1.3, -3.9], dist: 7.2, yaw: 0.0, pitch: 0.1 }; await m.barks(fx.barks);
}, [1.55, 2.02, -4.41], false);

/** Decisiones: pasan las horas por la ventana y el reloj; solo de madrugada se enciende ALERTA y suena la campana. */
export const m4: Vignette = mesa(async (m, c) => {
  const fx = stageOf("m4").effect!, hs = [...new Set(c.mission.cases.map((_, i) => data(c, i).hora).filter((h): h is number => typeof h === "number"))].slice(0, 4), hours = hs.length > 1 ? hs : [3, 14, 6];
  // cielo detrás del cristal: noche con luna o día con sol
  const plain = (col: string) => new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), sky = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.1), plain("#13204a")), stars = new THREE.Group(), WX = -0.8, WY = 0.765; sky.position.set(WX, WY, -1.29); m.g.add(sky, stars);
  for (let i = 0; i < 34; i++) { const q = new THREE.Mesh(new THREE.CircleGeometry(i % 5 ? 0.006 : 0.011, 8), plain("#f7efcf")); q.position.set(WX - 0.8 + ((i * 0.377) % 1.6), WY - 0.42 + ((i * 0.263) % 0.84), -1.28); stars.add(q); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(0.13, 36), plain("#f6e9bd")), bite = new THREE.Mesh(new THREE.CircleGeometry(0.115, 36), plain("#13204a")), sun = new THREE.Mesh(new THREE.CircleGeometry(0.15, 36), plain("#ffd45a")); bite.position.set(0.06, 0.03, 0.002); moon.add(bite); m.g.add(moon, sun); moon.position.set(WX, WY - 0.9, -1.275); sun.position.set(WX, WY - 0.9, -1.27);
  const NIGHT = new THREE.Color("#13204a"), DAY = new THREE.Color("#8fc8ea"), DAWN = new THREE.Color("#f0a46a");
  // reloj de láminas con la condición encima
  const clock = m.kit((k) => { k.add(rbox(0.72, 0.4, 0.2, 0.04, 4), m.mat.pintura, "#e4d8bd", { p: [0, 0.2, 0] }); k.add(rbox(0.62, 0.3, 0.02, 0.01), m.mat.mate, "#1c1a19", { p: [0, 0.2, 0.096] }); }, [-0.1, 0, 0.12]);
  const face = (h: number) => (x: CanvasRenderingContext2D, w: number, H: number) => { x.fillStyle = "#23211f"; x.fillRect(0, 0, w, H); x.fillStyle = "#fff6e0"; fit(x, `${String(h).padStart(2, "0")}:00`, w / 2, H * 0.53, w * 0.9, H * 0.82, SERIF, 800); x.fillStyle = "#0d0c0b"; x.fillRect(0, H * 0.49, w, H * 0.02); };
  const flap = m.sheet(0.58, 0.26, face(hours[0]), [0, 0.2, 0.108], clock); m.card("hora < 6", 0.6, 0.16, [-0.1, 0.4, 0.12], { bg: TINTA, ink: "#ffd98f" });
  // dos rótulos luminosos: o uno u otro
  const lamp = (t: string, y: number, col: string) => { m.kit((k) => k.add(rbox(0.68, 0.22, 0.12, 0.03), m.mat.pintura, "#2b2f33", { p: [0, 0, 0] }), [0.68, y, 0.12]); const f = m.sheet(0.61, 0.165, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = "#fff6e0"; fit(x, t, w / 2, h * 0.54, w * 0.88, h * 0.72); }, [0.68, y, 0.182]); const set = (on: boolean) => { f.material.color.setScalar(on ? 1.25 : 0.2); f.material.emissive.set(on ? col : "#000000"); f.material.emissiveIntensity = on ? 0.7 : 0; }; set(false); return set; };
  const alerta = lamp("ALERTA", 0.35, "#c5372c"), normal = lamp("normal", 0.115, "#2f7d5b");
  const bell = m.kit((k) => { k.add(new THREE.SphereGeometry(0.11, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m.mat.metal, "#e2b04a"); k.add(rcyl(0.12, 0.12, 0.018, 0.005, 30), m.mat.metal, "#c79a45", { p: [0, -0.012, 0] }); k.add(new THREE.SphereGeometry(0.018, 12, 10), m.mat.metal, "#8b867a", { p: [0, 0.118, 0] }); }, [0.68, 0.475, 0.12]);
  await c.cut(m.shot([-0.18, 0.44, -0.3], 3.7, -0.05, 0.06, 0.35), 0);
  let first0 = true;
  for (const h of hours) {
    const night = h < 6, dawn = !night && h < 9, to = night ? NIGHT : dawn ? DAWN : DAY, from = sky.material.color.clone(), disc = night ? moon : sun, other = night ? sun : moon, oy = other.position.y;
    alerta(false); normal(false); c.snd.tecla(); if (!first0) await c.tween(0.1, (k) => (flap.scale.y = Math.max(0.02, 1 - k))); m.repaint(flap, face(h)); first0 = false; void c.tween(0.14, (k) => (flap.scale.y = Math.max(0.02, k)));
    disc.position.x = WX - 0.45; const sx = night ? -0.25 : dawn ? -0.4 : 0.05, sy = night ? 0.12 : dawn ? -0.27 : 0.16;
    await c.tween(0.55, (k) => { sky.material.color.copy(from).lerp(to, k); bite.material.color.copy(sky.material.color); stars.visible = night ? k > 0.6 : k < 0.3; disc.position.set(WX + sx - 0.25 * (1 - k), WY - 0.8 + (0.8 + sy) * k, disc.position.z); other.position.y = oy + (WY - 0.9 - oy) * k; });
    if (night) { alerta(true); c.world.state.alarm = 1; c.snd.alarma?.(); await c.tween(0.5, (k) => { bell.rotation.z = Math.sin(k * 34) * 0.2 * (1 - k); }); c.world.state.alarm = 0; await c.wait(80); }
    else { normal(true); await c.wait(420); }
  }
  const print = m.printer([1.36, 0, 0.1], 0.5); void c.cut(m.shot([0.42, 0.42, -0.2], 4.1, 0, 0.06, 0.4), 0.5); await print(fx.print!); await c.wait(150);
  m.final = { r: [5.75, -2.35], look: [4.5, 1.5, -3.2], dist: 6.6, yaw: 0.02, pitch: 0.16 }; await m.barks(fx.barks);
}, [4.35, 1.975, -3.6], false);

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
