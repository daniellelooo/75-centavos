// Acto 6: el despertador, la promesa que llega por el tubo, las puertas de una en una, la red del catch y todas a la vez.
import type { Vignette } from "../contracts";
import { act, grow, hop, mix, rbox, rcyl, slide, THREE, tube, turned, V, type V3 } from "./b-taller";
import { AZUL, cable, card, counter, crate, CREMA, door, flip, HUMO, LATON, LUZ, numero, ROJO } from "./b-piezas";

/** La primera orden se queda en el despertador; la segunda no espera y llega antes a la bandeja. */
const m26: Vignette = act(undefined, async (c, b) => {
  b.table(2.5).crew("sam", "ruth");
  const [ya, luego] = c.logs.length >= 2 ? c.logs.map((s) => String(s).slice(0, 18)) : ["conectando", "listo"];
  const R = 0.27, reloj = b.make((k, m) => {
    k.add(rcyl(R, R, 0.18, 0.03, 44), m.pintura, ROJO, { p: [0, R + 0.06, -0.09], r: [Math.PI / 2, 0, 0] }); k.add(new THREE.TorusGeometry(R * 0.95, 0.02, 12, 44), m.metal, LATON, { p: [0, R + 0.06, 0.09] });
    for (const s of [-1, 1]) { k.add(turned([[0.095, 0], [0.09, 0.05], [0.055, 0.09], [0, 0.1]], 24), m.metal, LATON, { p: [s * 0.15, R * 2 + 0.02, 0], r: [0, 0, -s * 0.5] }); k.add(rcyl(0.022, 0.014, 0.11, 0.004), m.metal, LATON, { p: [s * 0.17, 0, 0], r: [0, 0, -s * 0.3] }); }
  }, [-0.62, 0, -0.12]);
  const cara = b.label("", 0.46, 0.46, [0, R + 0.06, 0.094], {}, reloj); cara.mesh.geometry.dispose(); cara.mesh.geometry = new THREE.CircleGeometry(R * 0.9, 44) as unknown as THREE.PlaneGeometry;
  b.make((k, m) => { for (let i = 0; i < 12; i++) k.add(rbox(0.012, i % 3 ? 0.03 : 0.055, 0.004, 0.001), m.mate, HUMO, { p: [Math.sin((i * Math.PI) / 6) * 0.2, R + 0.06 + Math.cos((i * Math.PI) / 6) * 0.2, 0.097], r: [0, 0, (-i * Math.PI) / 6] }); k.add(rcyl(0.018, 0.018, 0.02, 0.004), m.metal, LATON, { p: [0, R + 0.06, 0.095], r: [Math.PI / 2, 0, 0] }); }, [0, 0, 0], reloj);
  const aguja = b.make((k, m) => k.add(rbox(0.018, 0.19, 0.006, 0.002), m.pintura, ROJO, { p: [0, 0.08, 0] }), [0, R + 0.06, 0.106], reloj);
  const martillo = b.make((k, m) => { k.add(rcyl(0.008, 0.008, 0.12, 0.002), m.metal, "#c8c4ba"); k.add(new THREE.SphereGeometry(0.024, 14, 10), m.metal, "#c8c4ba", { p: [0, 0.13, 0] }); }, [0, R * 2 + 0.03, 0], reloj);
  crate(b, 0.86, 0.34, 0.34, [0.5, 0, -0.08], "#a8713f", 0.06); b.label("pantalla", 0.4, 0.085, [0.5, 0.045, 0.094], { bg: CREMA, size: 0.78 });
  const uno = card(b, `setTimeout\n${luego}`, 0.42, 0.22, [-1.0, 0, 0.36], { bg: "#f2d9a0", size: 0.72 }), dosC = card(b, ya, 0.42, 0.15, [-0.42, 0, 0.36], { size: 0.8 });
  uno.visible = dosC.visible = false; void c.cut(b.shot(-0.08, 0.36, 0, [0.25, 1.05, 5.2], 18), 0); await c.wait(250);
  uno.visible = true; await grow(c, uno, 0.01, 1, 0.2); dosC.visible = true; await grow(c, dosC, 0.01, 1, 0.2); await c.wait(550);
  c.snd.papel(); await hop(c, uno, [-0.62, 0.03, 0.12], 0.42, 0.12); let q = 0; c.snd.tecla();
  const suena = c.tween(2.0, (k) => { aguja.rotation.z = -k * Math.PI * 2; if (k > q) { q += 0.085; c.snd.tecla(); } });
  await c.wait(250); await hop(c, dosC, [0.5, 0.17, -0.02], 0.55, 0.36); c.snd.chincheta(); void grow(c, dosC, 1, 1.2, 0.2);
  await suena; c.snd.timbre(); const parar = c.tick((_, t) => { martillo.rotation.z = Math.sin(t * 60) * 0.5; reloj.rotation.z = Math.sin(t * 47) * 0.025; }); await c.wait(450);
  uno.label.set(luego, { bg: "#fbf3df", size: 0.55 }); await hop(c, uno, [0.5, 0.1, 0.03], 0.5, 0.4); parar(); reloj.rotation.z = martillo.rotation.z = 0; await slide(c, dosC, [0.5, 0.32, -0.06], 0.15); c.snd.bien(); await c.wait(500);
  const imprime = b.printer([-0.1, 0, 0.36], 0.05); await imprime(); await c.wait(200);
  void c.cut(b.shot(0.75, 0.45, 0, [-0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** Primero se tiene una promesa, vacía; la respuesta viene después por el tubo y .then la abre. */
const m27: Vignette = act(undefined, async (c, b) => {
  b.table(2.5).crew("sam", "ruth");
  const dato = String(c.logs.find((l) => /:/.test(l)) ?? "Bremen: true").slice(0, 20);
  const via: V3[] = [[-0.92, 0.36, -0.22], [-0.9, 0.72, -0.22], [-0.62, 0.95, -0.2], [-0.1, 0.98, -0.15], [0.36, 0.9, -0.08], [0.52, 0.66, -0.02], [0.52, 0.42, 0]], curva = new THREE.CatmullRomCurve3(via.map((p) => V(...p)));
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.082, 20), b.mat.vidrio); tubo.renderOrder = 3; b.top.add(tubo);
  b.make((k, m) => {
    k.add(rbox(0.5, 0.34, 0.36, 0.03, 3), m.pintura, "#8d6a58", { p: [-0.92, 0.17, -0.22] }); for (const p of [via[0], via[6]]) k.add(new THREE.TorusGeometry(0.088, 0.018, 10, 32), m.metal, LATON, { p, r: [Math.PI / 2, 0, 0] });
    for (const u of [0.3, 0.52, 0.72]) { const p = curva.getPoint(u), t = curva.getTangent(u); k.add(new THREE.TorusGeometry(0.086, 0.012, 10, 32), m.metal, LATON, { p: [p.x, p.y, p.z], r: [0, Math.PI / 2 - Math.atan2(t.z, t.x), 0] }); }
    k.add(rcyl(0.022, 0.018, 0.88, 0.004), m.metal, LATON, { p: [-0.1, 0, -0.22] }); k.add(rcyl(0.1, 0.08, 0.03, 0.01), m.metal, LATON, { p: [-0.1, 0, -0.22] });
    k.add(rbox(0.52, 0.08, 0.36, 0.02, 3), m.madera, "#7b4c2a", { p: [0.52, 0.04, 0.02] });
  });
  b.label("Bremen", 0.4, 0.11, [-0.92, 0.18, -0.036], { bg: CREMA, size: 0.8 }); b.label(".then", 0.32, 0.075, [0.52, 0.04, 0.203], { bg: LATON, fg: "#3a220c", size: 0.85 });
  const luz = b.lamp([0.76, 0.12, 0.1], 0.036), vale = card(b, "promesa", 0.42, 0.17, [-0.86, 0.02, 0.24], { bg: "#f2d9a0", size: 0.72 });
  void c.cut(b.shot(-0.08, 0.46, 0, [0.35, 0.95, 5.3], 19), 0); vale.visible = false; await c.wait(400);
  c.snd.timbre(); vale.visible = true; await hop(c, vale, [0.02, 0, 0.32], 0.5, 0.18); c.snd.papel();
  const parar = c.tick((_, t) => luz.set(Math.sin(t * 5) > 0 ? LUZ.espera : null)); await c.wait(1500);
  const cap = new THREE.Group(); b.top.add(cap); b.make((k, m) => { k.add(rcyl(0.055, 0.055, 0.17, 0.02), m.metal, "#c8c4ba", { p: [0, -0.085, 0] }); for (const y of [-0.075, 0.055]) k.add(rcyl(0.064, 0.064, 0.026, 0.008), m.pintura, ROJO, { p: [0, y, 0] }); }, [0, 0, 0], cap); const Y = V(0, 1, 0);
  c.snd.giro(); await c.tween(0.95, (k) => { cap.position.copy(curva.getPoint(k)); cap.quaternion.setFromUnitVectors(Y, curva.getTangent(k)); });
  cap.quaternion.identity(); await slide(c, cap, [0.52, 0.17, 0.02], 0.16); c.snd.puerta(); parar(); luz.set(LUZ.si);
  const papel = card(b, dato, 0.62, 0.2, [0.52, 0.27, 0.12], { size: 0.6 }); await Promise.all([grow(c, papel, 0.01, 1, 0.3), c.tween(0.3, (k) => (vale.rotation.x = -k * 1.5))]); c.snd.bien();
  void c.cut(b.shot(0.45, 0.4, 0, [0, 0.6, 4.0], 17), 0.6); await c.wait(1100);
  void c.cut(b.shot(-0.75, 0.45, 0, [0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

const RUTA = ["LBL", "Tymnet", "CostaEste", "Bremen", "Hannover"], ABIERTAS = new Set(["Tymnet", "Bremen", "Pentagono"]);
/** await: el farol llama a una puerta, espera su respuesta y solo entonces va a la siguiente. */
const m28: Vignette = act(undefined, async (c, b) => {
  b.table(2.7).crew("sam", "kessler");
  const xs = RUTA.map((_, i) => -1.04 + i * 0.45), ds = RUTA.map((n, i) => door(b, n, [xs[i], 0.12, -0.2], 0.25, 0.46));
  b.make((k, m) => { k.add(rbox(2.4, 0.12, 0.3, 0.015), m.madera, "#8c5a33", { p: [-0.14, 0.06, -0.24] }); for (const z of [0.07, 0.17]) k.add(rcyl(0.009, 0.009, 2.3, 0.002, 10), m.metal, "#c8c4ba", { p: [1.0, 0.03, z], r: [0, 0, Math.PI / 2] }); });
  const carro = b.make((k, m) => {
    k.add(rbox(0.17, 0.045, 0.15, 0.012), m.pintura, ROJO, { p: [0, 0.07, 0] }); for (const x of [-0.055, 0.055]) for (const z of [-0.05, 0.05]) k.add(rcyl(0.026, 0.026, 0.02, 0.005, 16), m.metal, LATON, { p: [x, 0.04, z - 0.01], r: [Math.PI / 2, 0, 0] });
    k.add(rcyl(0.01, 0.01, 0.12, 0.002), m.metal, LATON, { p: [0, 0.09, 0] }); k.add(rcyl(0.05, 0.02, 0.03, 0.006), m.metal, LATON, { p: [0, 0.275, 0] });
  }, [-1.3, 0, 0.12]); const farol = b.lamp([0, 0.24, 0], 0.036, carro);
  b.label("await", 0.24, 0.07, [0, 0.065, 0.082], { bg: CREMA, size: 0.85 }, carro);
  const lista = b.screen("abiertos:", 1.5, 0.15, [-0.14, 0.9, -0.3]); b.make((k, m) => { for (const x of [-0.74, 0.46]) k.add(rcyl(0.016, 0.016, 0.72, 0.004), m.metal, "#8b867a", { p: [x, 0.12, -0.36] }); });
  await b.travel(b.shot(-0.3, 0.45, 0, [0, 0.95, 4.7], 17), b.shot(-0.02, 0.45, 0, [0.2, 0.95, 5.2], 18), 4); await c.wait(250); const ab: string[] = [];
  for (let i = 0; i < 5; i++) {
    c.snd.tecla(); await slide(c, carro, [xs[i], 0, 0.12], 0.28); farol.set(LUZ.espera); c.snd.chincheta(); await c.wait(430); const si = ABIERTAS.has(RUTA[i]);
    farol.set(si ? LUZ.no : LUZ.si); ds[i].lamp.set(si ? LUZ.no : LUZ.si);
    if (si) { ab.push(RUTA[i]); c.snd.puerta(); lista.set(`abiertos: ${ab.join(", ")}`); await c.tween(0.3, (k) => { ds[i].swing(k); ds[i].glow(k); }); } else { c.snd.tecla(); await c.wait(90); } farol.set(null);
  }
  c.snd.bien(); await slide(c, carro, [1.06, 0, 0.12], 0.35); await c.wait(350);
  void c.cut(b.shot(0.75, 0.45, 0, [-0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** try/catch: la bola cae donde el satélite no contesta, la red la recoge y el recorrido sigue. */
const m29: Vignette = act(undefined, async (c, b) => {
  b.table(2.7).crew("sam", "ruth");
  const riel = (a: V3, z: V3) => b.make((k, m) => { for (const d of [-0.028, 0.028]) k.add(tube([a, z].map((p): V3 => [p[0], p[1], p[2] + d]), 0.009, 4, 8), m.metal, LATON); for (const p of [a, z]) { k.add(rcyl(0.014, 0.012, p[1] - 0.01, 0.003), m.metal, "#8b867a", { p: [p[0], 0, p[2]] }); k.add(rbox(0.03, 0.012, 0.09, 0.003), m.metal, LATON, { p: [p[0], p[1] - 0.012, p[2]] }); } });
  const Z = 0.08; riel([-1.2, 0.72, Z], [-0.3, 0.56, Z]); riel([0.36, 0.34, Z], [1.12, 0.2, Z]);
  // la red roja
  b.make((k, m) => {
    k.add(new THREE.TorusGeometry(0.2, 0.014, 10, 36), m.pintura, ROJO, { p: [0.03, 0.3, Z], r: [Math.PI / 2 - 0.0, 0.12, 0] }); for (const x of [-0.17, 0.23]) k.add(rcyl(0.012, 0.012, 0.29, 0.003), m.pintura, ROJO, { p: [x, 0, Z] });
    for (let i = 0; i < 12; i++) { const q = (i * Math.PI) / 6; k.add(tube([[0.03 + Math.cos(q) * 0.2, 0.3, Z + Math.sin(q) * 0.2], [0.03 + Math.cos(q + 0.2) * 0.16, 0.2, Z + Math.sin(q + 0.2) * 0.16], [0.03 + Math.cos(q + 0.4) * 0.05, 0.14, Z + Math.sin(q + 0.4) * 0.05]], 0.0045, 10, 5), m.mate, CREMA); } for (const [r, y] of [[0.17, 0.23], [0.115, 0.17], [0.05, 0.14]]) k.add(new THREE.TorusGeometry(r, 0.0045, 6, 30), m.mate, CREMA, { p: [0.03, y, Z], r: [Math.PI / 2, 0, 0] });
  });
  b.label("catch", 0.3, 0.09, [0.03, 0.05, Z + 0.22], { bg: ROJO, fg: "#fff1cf", size: 0.85 }); b.make((k, m) => k.add(rbox(0.32, 0.1, 0.03, 0.008), m.madera, "#7b4c2a", { p: [0, 0.05, 0] }), [0.03, 0, Z + 0.2]);
  const poste = (n: string, x: number, h: number) => { b.make((k, m) => { k.add(rcyl(0.02, 0.016, h, 0.004), m.metal, "#8b867a"); k.add(rcyl(0.09, 0.07, 0.025, 0.008), m.madera, "#5d3820"); k.add(rbox(0.52, 0.29, 0.03, 0.012), m.madera, "#7b4c2a", { p: [0, h + 0.1, 0] }); }, [x, 0, -0.3]); b.label(n, 0.47, 0.11, [x, h + 0.175, -0.28], { bg: CREMA, size: 0.8 }); const v = b.label("...", 0.47, 0.12, [x, h + 0.04, -0.28], { bg: "#211d1b", fg: "#fff1cf", size: 0.7 }); return { v, luz: b.lamp([x, h + 0.29, -0.3], 0.032) }; };
  const P = [poste("Bremen", -0.76, 0.86), poste("Satelite", 0.03, 0.72), poste("LBL", 0.74, 0.56)];
  const bola = b.make((k, m) => k.add(new THREE.SphereGeometry(0.046, 24, 18), m.metal, "#e8e4da"), [-1.2, 0.775, Z]);
  const rueda = (a: V3, z: V3, s: number) => c.tween(s, (k) => { bola.position.set(mix(a[0], z[0], k), mix(a[1], z[1], k), Z); bola.rotation.z = -k * 14; });
  void c.cut(b.shot(-0.05, 0.52, 0, [0.2, 0.85, 5.3], 19), 0); await c.wait(400);
  c.snd.tecla(); await rueda([-1.2, 0.775, Z], [-0.76, 0.697, Z], 0.55); P[0].luz.set(LUZ.si); c.snd.chincheta(); void flip(b, P[0].v, "true");
  await rueda([-0.76, 0.697, Z], [-0.3, 0.615, Z], 0.42); P[1].luz.set(LUZ.espera);
  await c.tween(0.42, (k) => { const q = Math.sqrt(k); bola.position.set(mix(-0.3, 0.03, q), 0.615 - k * k * 0.42, Z); }); c.snd.mal(); P[1].luz.set(LUZ.no);
  void c.cut(b.shot(0.05, 0.46, 0, [0.1, 0.6, 3.9], 17), 0.6); await c.tween(0.35, (k) => (bola.position.y = 0.195 + Math.sin(k * Math.PI) * 0.05)); await flip(b, P[1].v, "sin respuesta", { fg: "#ff9a7a" }); await c.wait(600);
  void c.cut(b.shot(0.2, 0.46, 0, [0.2, 0.85, 5.1], 19), 0.8); await hop(c, bola, [0.36, 0.395, Z], 0.42, 0.2); await rueda([0.36, 0.395, Z], [0.74, 0.325, Z], 0.42); P[2].luz.set(LUZ.si); c.snd.chincheta(); void flip(b, P[2].v, "false");
  await rueda([0.74, 0.325, Z], [1.12, 0.255, Z], 0.4); c.snd.bien(); const imprime = b.printer([-0.74, 0, 0.36], 0.08); await imprime(); await c.wait(250);
  void c.cut(b.shot(0.75, 0.5, 0, [-0.4, 1.0, 6.4], 18), 0.6); await b.barks();
});

/** Promise.all: una sola palanca, cinco preguntas que salen a la vez, y las puertas abiertas se cierran juntas. */
const m30: Vignette = act([0.6, 0, -0.55], async (c, b) => {
  const nodos = (c.mission.cases[0]?.globals().nodos as string[] | undefined) ?? ["Tymnet", "Bremen", "Pentagono", "LBL", "Hannover"], n = numero(c.logs, 3), R = 2.0, s = c.figs.sam;
  b.put("sam", -1.46, 0.0, -0.6, 0.5, [-0.7, 0.8, 0.3]); b.put("ruth", 2.42, -0.3, 1.2, 0.6, [0.6, 0.7, -0.8]); b.put("kessler", 5.6, 2.2);
  const ds = nodos.slice(0, 5).map((nombre, i, a) => { const q = (i - (a.length - 1) / 2) * 0.34, x = Math.sin(q) * R, z = -0.35 + (1 - Math.cos(q)) * R, d = door(b, nombre, [x, 0.15, z], 0.38, 0.92, -q); b.make((k, m) => k.add(rbox(0.6, 0.15, 0.3, 0.012), m.madera, "#7b4c2a", { p: [0, 0.075, 0] }), [x, 0, z]).rotation.y = -q; return { ...d, x, z, abierta: ABIERTAS.has(nombre) }; });
  ds.forEach((d) => { d.swing(d.abierta ? 0.28 : 0); d.glow(d.abierta ? 0.5 : 0); });
  // el cuadro de mando, a mano de Sam
  const mando: V3 = [-1.56, 0, 0.95];
  b.make((k, m) => { k.add(rbox(0.52, 0.5, 0.32, 0.03, 3), m.pintura, AZUL, { p: [0, 0.25, 0] }); k.add(rbox(0.46, 0.03, 0.26, 0.01), m.metal, "#8b867a", { p: [0, 0.51, 0] }); }, mando); b.label("Promise.all", 0.47, 0.13, [mando[0], 0.34, mando[2] + 0.165], { bg: CREMA, size: 0.72 });
  const pal = b.make((k, m) => { k.add(rcyl(0.018, 0.018, 0.26, 0.005), m.metal, "#c8c4ba"); k.add(new THREE.SphereGeometry(0.05, 18, 14), m.pintura, ROJO, { p: [0, 0.28, 0] }); }, [mando[0], 0.52, mando[2]]); pal.rotation.z = 0.6;
  const vias = ds.map((d) => { const pts: V3[] = [[mando[0] + 0.26, 0.03, mando[2] - 0.02], [mix(mando[0], d.x, 0.45) + 0.12, 0.025, 0.62], [d.x, 0.02, d.z + 0.36], [d.x, 0.018, d.z + 0.2]]; cable(b, pts, HUMO, 0.016); const p = b.lamp([0, 0, 0], 0.045); p.mesh.visible = false; return { cur: new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), p }; });
  const total = counter(b, "abiertos", "?", [0.42, 0, 1.3], 0.4, 0.2); b.onClose(() => (c.world.state.alarm = 0));
  const letrero = b.screen("PUERTAS TRASERAS: ?", 1.7, 0.32, [0, 1.52, -0.62]); b.make((k, m) => { for (const x of [-0.7, 0.7]) k.add(rcyl(0.02, 0.02, 1.4, 0.004), m.metal, "#8b867a", { p: [x, 0, -0.67] }); });
  await b.travel(b.shot(0, 0.72, -0.3, [0.3, 1.75, 6.9], 21.5), b.shot(0, 0.76, -0.3, [0.1, 1.5, 6.3], 21.5), 3.5); await c.wait(600);
  s.gesture = "senala"; await c.tween(0.25, (k) => (pal.rotation.z = mix(0.6, -0.6, k))); c.snd.puerta();
  const todas = (f: (k: number, i: number) => void, secs: number) => c.tween(secs, (k) => ds.forEach((_, i) => f(k, i)));
  vias.forEach((v) => { v.p.mesh.visible = true; v.p.set("#fff0a0"); }); await todas((k, i) => vias[i].p.mesh.position.copy(vias[i].cur.getPoint(k)), 0.8); vias.forEach((v) => (v.p.mesh.visible = false)); s.gesture = "";
  c.snd.alarma(); c.world.state.alarm = 1; ds.forEach((d) => d.lamp.set(d.abierta ? LUZ.no : LUZ.si)); await todas((k, i) => { if (ds[i].abierta) { ds[i].swing(mix(0.28, 1, k)); ds[i].glow(mix(0.5, 1, k)); } }, 0.35);
  await flip(b, total.value, String(n)); letrero.set(`PUERTAS TRASERAS: ${n}\nCERRANDO`, { fg: "#ff6a4a", size: 0.7 }); await c.wait(900);
  await todas((k, i) => { if (ds[i].abierta) { ds[i].swing(1 - k * k); ds[i].glow(1 - k); } }, 0.3); c.snd.puerta(); c.world.state.alarm = 0; ds.forEach((d) => d.lamp.set(LUZ.si)); c.snd.bien(); await c.wait(500);
  s.gesture = "celebra"; void c.cut(b.shot(0.3, 0.8, -0.3, [0.1, 1.5, 7.1], 21.5), 0.7); await b.barks(1700);
});

export const ACTO6 = { m26, m27, m28, m29, m30 };
