// Acto 6: el despertador, la promesa que llega por el tubo, las puertas de una en una, la red del catch y todas a la vez.
import type { Vignette } from "../contracts";
import { act, grow, hop, mix, rbox, rcyl, slide, THREE, tube, turned, V, type V3 } from "./b-taller";
import { AZUL, cable, card, counter, CREMA, door, flip, HUMO, LATON, LUZ, numero, ROJO } from "./b-piezas";

/** La primera orden se queda en el despertador; la segunda no espera y llega antes a la bandeja. */
const m26: Vignette = act([0, 0, -4.2], async (c, b) => {
  const [ya, luego] = c.logs.length >= 2 ? c.logs.map((s) => String(s).slice(0, 18)) : ["conectando", "listo"];
  b.put("sam", -1.85, -3.15, -0.6, -1.6, [0, 2.4, -4.2]); b.put("ruth", 1.35, -3.2, 0.4, -1.6, [0, 2.2, -4.2]); b.put("kessler", 5.6, 2.2);
  // el reloj de la pared, con campanas: el setTimeout se cuelga debajo y espera su vuelta
  const cx = 0.02, cy = 2.95, campanas = b.make((k, m) => {
    k.add(new THREE.TorusGeometry(0.285, 0.024, 12, 48), m.metal, LATON); for (const s of [-1, 1]) k.add(turned([[0.1, 0], [0.095, 0.05], [0.058, 0.09], [0, 0.1]], 24), m.metal, LATON, { p: [s * 0.18, 0.25, 0], r: [0, 0, -s * 0.6] });
  }, [cx, cy, -0.2]);
  const martillo = b.make((k, m) => { k.add(rcyl(0.009, 0.009, 0.13, 0.002), m.metal, "#c8c4ba"); k.add(new THREE.SphereGeometry(0.028, 14, 10), m.metal, "#c8c4ba", { p: [0, 0.14, 0] }); }, [0, 0.27, 0], campanas);
  const aguja = b.make((k, m) => { k.add(rbox(0.028, 0.23, 0.008, 0.003), m.pintura, ROJO, { p: [0, 0.095, 0] }); k.add(rcyl(0.026, 0.026, 0.012, 0.004), m.metal, LATON, { p: [0, 0, 0], r: [Math.PI / 2, 0, 0] }); }, [0, 0, 0.02], campanas);
  // el programa: dos órdenes, una encima de la otra
  b.make((k, m) => { k.add(rbox(0.74, 0.8, 0.04, 0.012), m.madera, "#8c5a33", { p: [0, 1.0, 0] }); for (const s of [-1, 1]) k.add(rbox(0.05, 1.42, 0.05, 0.01), m.madera, "#7b4c2a", { p: [s * 0.3, 0.71, -0.04] }); }, [-1.0, 0, 0.65]);
  b.make((k, m) => { k.add(rbox(1.16, 0.8, 0.42, 0.02), m.madera, "#7b4c2a", { p: [0, 0.4, 0] }); k.add(rbox(1.24, 0.04, 0.48, 0.01), m.madera, "#a8713f", { p: [0, 0.82, 0] }); }, [0.12, 0, 0.55]);
  const pantalla = b.screen(" ", 1.04, 0.5, [0.12, 1.13, 0.55]); b.label("pantalla", 0.6, 0.13, [0.12, 0.62, 0.765], { bg: CREMA, size: 0.8 });
  const uno = card(b, `setTimeout\n${luego}`, 0.6, 0.31, [-1.0, 1.05, 0.69], { bg: "#f2d9a0", size: 0.74 }), dosC = card(b, ya, 0.6, 0.2, [-1.0, 0.72, 0.69], { size: 0.8 });
  uno.visible = dosC.visible = false; await b.travel(b.shot(-0.3, 1.6, 0, [0.3, 0.2, 5.0], 28), b.shot(-0.2, 1.83, 0, [0.4, 0.05, 5.2], 29), 2.0); await c.wait(200);
  uno.visible = true; c.snd.papel(); await grow(c, uno, 0.01, 1, 0.2); dosC.visible = true; c.snd.papel(); await grow(c, dosC, 0.01, 1, 0.2); await c.wait(550);
  c.snd.papel(); await hop(c, uno, [cx, 2.32, -0.2], 0.55, 0.15); let q = 0; c.snd.chincheta();
  const suena = c.tween(2.1, (k) => { aguja.rotation.z = -k * Math.PI * 2; if (k > q) { q += 0.085; c.snd.tecla(); } });
  await c.wait(300); await Promise.all([hop(c, dosC, [0.12, 1.05, 0.62], 0.55, 0.2), c.tween(0.55, (k) => dosC.scale.setScalar(1 - k * 0.5))]); dosC.visible = false; pantalla.set(`${ya}\n `, { size: 0.62 }); c.snd.chincheta();
  await suena; c.snd.timbre(); const parar = c.tick((_, t) => { martillo.rotation.z = Math.sin(t * 60) * 0.5; campanas.rotation.z = Math.sin(t * 47) * 0.03; }); await c.wait(500);
  uno.label.set(luego, { size: 0.5 }); await Promise.all([hop(c, uno, [0.12, 1.05, 0.62], 0.55, 0.1), c.tween(0.55, (k) => uno.scale.setScalar(1 - k * 0.5))]); uno.visible = false; parar(); campanas.rotation.z = martillo.rotation.z = 0;
  pantalla.set(`${ya}\n${luego}`, { size: 0.62 }); c.snd.bien(); await c.wait(350);
  void c.cut(b.shot(0.25, 1.35, 0.3, [0.0, 0.3, 4.6], 22), 0.7); await c.wait(500); await b.barks();
});

/** Primero se tiene una promesa, vacía; la respuesta viene después por el tubo y .then la abre. */
const m27: Vignette = act([-4.6, 0, 2.7], async (c, b) => {
  const dato = String(c.logs.find((l) => /:/.test(l)) ?? "Bremen: true").slice(0, 20), s = b.p(-1.05, 0, -0.35), r = b.p(1.2, 0, -0.35), ojo = b.p(0, 1.2, 0), alto = b.p(-0.3, 2.4, -0.6), fr = b.p(0, 0, 1.6);
  b.put("sam", s.x, s.z, fr.x, fr.z, [alto.x, alto.y, alto.z]); b.put("ruth", r.x, r.z, fr.x, fr.z, [ojo.x, ojo.y, ojo.z]); b.put("kessler", 5.6, 2.2);
  // el tubo entra por encima de la puerta de la calle y baja del techo hasta el receptor
  const via: V3[] = [[-0.65, 2.95, -2.38], [-0.62, 3.0, -1.7], [-0.4, 3.02, -0.9], [0.05, 2.9, -0.3], [0.3, 2.45, -0.05], [0.32, 1.9, 0], [0.32, 1.3, 0]], curva = new THREE.CatmullRomCurve3(via.map((p) => V(...p)));
  const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 110, 0.11, 22), b.mat.vidrio); tubo.renderOrder = 3; b.top.add(tubo);
  b.make((k, m) => {
    k.add(rcyl(0.2, 0.2, 0.05, 0.012, 32), m.metal, LATON, { p: [-0.65, 2.95, -2.39], r: [Math.PI / 2, 0, 0] });
    for (const u of [0.18, 0.36, 0.54, 0.72, 0.86]) { const p = curva.getPoint(u), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), curva.getTangent(u))); k.add(new THREE.TorusGeometry(0.115, 0.015, 10, 32), m.metal, LATON, { p: [p.x, p.y, p.z], r: [e.x, e.y, e.z] }); }
    k.add(new THREE.TorusGeometry(0.12, 0.024, 10, 32), m.metal, LATON, { p: via[6], r: [Math.PI / 2, 0, 0] });
    k.add(rbox(1.2, 0.72, 0.5, 0.03, 3), m.pintura, AZUL, { p: [0, 0.36, 0] }); k.add(rbox(1.28, 0.05, 0.56, 0.012), m.madera, "#a8713f", { p: [0, 0.745, 0] }); k.add(rcyl(0.2, 0.17, 0.05, 0.012, 32), m.metal, LATON, { p: [0.32, 0.77, 0] });
    for (const x of [0.14, 0.5]) k.add(rcyl(0.014, 0.014, 0.52, 0.003), m.metal, LATON, { p: [x, 0.77, -0.1] });
  });
  b.label("Bremen", 0.74, 0.18, [-0.65, 2.62, -2.36], { bg: CREMA, size: 0.82 }); b.label(".then", 0.56, 0.17, [0, 0.45, 0.256], { bg: LATON, fg: "#3a220c", size: 0.85 });
  const luz = b.lamp([0.56, 0.8, 0.14], 0.042), vale = card(b, "promesa", 0.52, 0.22, [0.32, 0.8, 0.1], { bg: "#f2d9a0", size: 0.76 });
  vale.visible = false; await b.travel(b.shot(-0.1, 2.1, -0.6, [0.6, -0.5, 4.6], 28, 0.25), b.shot(0.05, 1.65, -0.2, [0.45, 0.05, 4.7], 32, 0.25), 2.2); await c.wait(500);
  c.snd.timbre(); vale.visible = true; await grow(c, vale, 0.01, 1, 0.2); await hop(c, vale, [-0.28, 0.77, 0.12], 0.4, 0.14); c.snd.papel();
  const parar = c.tick((_, t) => luz.set(Math.sin(t * 5) > 0 ? LUZ.espera : null)); await c.wait(1400);
  const cap = new THREE.Group(); b.top.add(cap); b.make((k, m) => { k.add(rcyl(0.075, 0.075, 0.22, 0.02), m.metal, "#c8c4ba", { p: [0, -0.11, 0] }); for (const y of [-0.1, 0.07]) k.add(rcyl(0.088, 0.088, 0.034, 0.01), m.pintura, ROJO, { p: [0, y, 0] }); }, [0, 0, 0], cap); const Y = V(0, 1, 0);
  c.snd.giro(); await c.tween(1.25, (k) => { cap.position.copy(curva.getPoint(k)); cap.quaternion.setFromUnitVectors(Y, curva.getTangent(k)); });
  cap.quaternion.identity(); await slide(c, cap, [0.32, 0.93, 0], 0.16); c.snd.puerta(); parar(); luz.set(LUZ.si); void c.cut(b.shot(0.05, 1.15, 0, [0.5, 0.35, 3.9], 25), 0.7);
  const papel = card(b, dato, 0.82, 0.27, [-0.2, 0.77, 0.0], { size: 0.6 }); await Promise.all([grow(c, papel, 0.01, 1, 0.3), c.tween(0.3, (k) => { vale.rotation.x = -k * 1.5; vale.position.z = 0.12 + k * 0.1; })]); c.snd.bien(); await c.wait(1100); await b.barks();
}, Math.PI / 2);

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
  b.put("sam", -1.46, 0.0, -0.6, 0.5, [-0.7, 0.8, 0.3]); b.put("ruth", 2.62, -0.75, 1.2, 0.6, [0.6, 0.7, -0.8]); b.foco(0.2, 1.7, 1.5, 4); b.put("kessler", 5.6, 2.2);
  const ds = nodos.slice(0, 5).map((nombre, i, a) => { const q = (i - (a.length - 1) / 2) * 0.34, x = Math.sin(q) * R, z = -0.35 + (1 - Math.cos(q)) * R, d = door(b, nombre, [x, 0.15, z], 0.38, 0.92, -q); b.make((k, m) => k.add(rbox(0.6, 0.15, 0.3, 0.012), m.madera, "#7b4c2a", { p: [0, 0.075, 0] }), [x, 0, z]).rotation.y = -q; return { ...d, x, z, abierta: ABIERTAS.has(nombre) }; });
  ds.forEach((d) => { d.swing(d.abierta ? 0.28 : 0); d.glow(d.abierta ? 0.5 : 0); });
  // el cuadro de mando, a mano de Sam
  const mando: V3 = [-1.56, 0, 0.95];
  b.make((k, m) => { k.add(rbox(0.52, 0.5, 0.32, 0.03, 3), m.pintura, AZUL, { p: [0, 0.25, 0] }); k.add(rbox(0.46, 0.03, 0.26, 0.01), m.metal, "#8b867a", { p: [0, 0.51, 0] }); }, mando); b.label("Promise.all", 0.47, 0.13, [mando[0], 0.34, mando[2] + 0.165], { bg: CREMA, size: 0.72 });
  const pal = b.make((k, m) => { k.add(rcyl(0.018, 0.018, 0.26, 0.005), m.metal, "#c8c4ba"); k.add(new THREE.SphereGeometry(0.05, 18, 14), m.pintura, ROJO, { p: [0, 0.28, 0] }); }, [mando[0], 0.52, mando[2]]); pal.rotation.z = 0.6;
  // cada cable llega por el costado de su puerta, sin pisar el nombre
  const vias = ds.map((d) => { const u = (x: number, z: number): V3 => { const w = V(x, 0, z).applyAxisAngle(V(0, 1, 0), d.g.rotation.y); return [d.x + w.x, 0.02, d.z + w.z]; }, pts: V3[] = [[mando[0] + 0.26, 0.03, mando[2] - 0.02], [mix(mando[0], d.x, 0.5) + 0.05, 0.025, 0.74], u(-0.36, 0.42), u(-0.34, 0.1), u(-0.33, -0.08)]; cable(b, pts, HUMO, 0.016); const p = b.lamp([0, 0, 0], 0.045); p.mesh.visible = false; return { cur: new THREE.CatmullRomCurve3(pts.map((q) => V(...q))), p }; });
  b.make((k, m) => k.add(rbox(0.56, 0.22, 0.32, 0.015), m.madera, "#7b4c2a", { p: [0, 0.11, 0] }), [1.62, 0, 0.9]); const total = counter(b, "abiertos", "?", [1.62, 0.22, 0.9], 0.42, 0.24); b.onClose(() => (c.world.state.alarm = 0));
  const letrero = b.screen("PUERTAS TRASERAS: ?", 1.7, 0.32, [0, 1.52, -0.62]); b.make((k, m) => { for (const x of [-0.7, 0.7]) k.add(rcyl(0.02, 0.02, 1.4, 0.004), m.metal, "#8b867a", { p: [x, 0, -0.67] }); });
  await b.travel(b.shot(0, 0.72, -0.3, [0.3, 1.75, 6.9], 21.5), b.shot(0, 0.76, 0.2, [0.1, 1.45, 5.9], 22.5, 0.25), 3.5); await c.wait(600);
  s.gesture = "senala"; await c.tween(0.25, (k) => (pal.rotation.z = mix(0.6, -0.6, k))); c.snd.puerta();
  const todas = (f: (k: number, i: number) => void, secs: number) => c.tween(secs, (k) => ds.forEach((_, i) => f(k, i)));
  vias.forEach((v) => { v.p.mesh.visible = true; v.p.set("#fff0a0"); }); await todas((k, i) => vias[i].p.mesh.position.copy(vias[i].cur.getPoint(k)), 0.8); vias.forEach((v) => (v.p.mesh.visible = false)); s.gesture = "";
  c.snd.alarma(); c.world.state.alarm = 1; ds.forEach((d) => d.lamp.set(d.abierta ? LUZ.no : LUZ.si)); await todas((k, i) => { if (ds[i].abierta) { ds[i].swing(mix(0.28, 1, k)); ds[i].glow(mix(0.5, 1, k)); } }, 0.35);
  await flip(b, total.value, String(n)); letrero.set(`PUERTAS TRASERAS: ${n}\nCERRANDO`, { fg: "#ff6a4a", size: 0.7 }); await c.wait(900);
  await todas((k, i) => { if (ds[i].abierta) { ds[i].swing(1 - k * k); ds[i].glow(1 - k); } }, 0.3); c.snd.puerta(); c.world.state.alarm = 0; ds.forEach((d) => d.lamp.set(LUZ.si)); c.snd.bien(); await c.wait(500);
  // la vuelta: el verde regresa por los cinco cables a la vez y el cuarto entero lo celebra
  vias.forEach((v) => { v.p.mesh.visible = true; v.p.set(LUZ.si); }); void c.cut(b.shot(0.15, 0.9, 0.1, [0.1, 1.35, 6.5], 23, 0.2), 1.2); await todas((k, i) => vias[i].p.mesh.position.copy(vias[i].cur.getPoint(1 - k)), 0.6); vias.forEach((v) => (v.p.mesh.visible = false));
  const N = 150, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.045, 0.03), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), N), col = ["#f2d9a0", ROJO, LATON, "#54e08a", CREMA, "#4f8794"], o = new THREE.Object3D(); conf.frustumCulled = false; b.top.add(conf);
  const azar = (i: number, q: number) => { const v = Math.sin(i * 12.9898 + q * 78.233) * 43758.5453; return v - Math.floor(v); }; for (let i = 0; i < N; i++) conf.setColorAt(i, new THREE.Color(col[i % col.length]));
  let t = 0; const cae = (dt: number) => { t += dt; for (let i = 0; i < N; i++) { const lado = i % 2 ? 1 : -1, x0 = lado * 1.0, y = 1.75 + (1.6 + azar(i, 1) * 1.5) * t - 1.9 * t * t, suelo = 0.012 + azar(i, 2) * 0.01, en = y <= suelo && t > 0.5; o.position.set(x0 + (azar(i, 3) - 0.5) * 2.6 * Math.min(t, 1.7), Math.max(suelo, y), -0.55 + azar(i, 4) * 1.7 * Math.min(1, t)); o.rotation.set(en ? -Math.PI / 2 : t * 6 * azar(i, 5), en ? 0 : t * 4, azar(i, 6) * 6); o.updateMatrix(); conf.setMatrixAt(i, o.matrix); } conf.instanceMatrix.needsUpdate = true; };
  cae(c.calm ? 9 : 0); if (!c.calm) c.tick((dt) => cae(dt)); c.snd.bien(); s.gesture = "celebra"; c.figs.ruth.mood = "alegre"; await b.barks(2000); await c.wait(300);
});

export const ACTO6 = { m26, m27, m28, m29, m30 };
