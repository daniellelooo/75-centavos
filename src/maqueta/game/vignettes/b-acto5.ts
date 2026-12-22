// Acto 5: el molde de los nodos, el télex, la cadena de saltos, la ficha que hereda y la cola de señuelos.
import type { Vignette } from "../contracts";
import { act, grow, hop, rbox, rcyl, slide, THREE, tube, turned, type V3 } from "./b-taller";
import { cable, card, counter, CREMA, flip, HUMO, LATON, LUZ, node, ROJO } from "./b-piezas";

/** La prensa: un solo molde, y cada golpe deja un nodo idéntico con sus propios datos. */
const m21: Vignette = act(undefined, async (c, b) => {
  b.table(2.5).crew("sam", "kessler");
  b.make((k, m) => {
    k.add(rbox(0.7, 0.07, 0.5, 0.02, 3), m.pintura, HUMO, { p: [0, 0.035, 0] }); for (const x of [-0.29, 0.29]) k.add(rcyl(0.03, 0.03, 0.92, 0.006), m.metal, "#c8c4ba", { p: [x, 0.05, -0.12] });
    k.add(rbox(0.74, 0.14, 0.32, 0.03, 3), m.pintura, ROJO, { p: [0, 1.02, -0.1] });
  }, [-0.82, 0, -0.08]);
  b.label("class Nodo", 0.56, 0.1, [-0.82, 1.02, 0.065], { bg: CREMA, size: 0.8 });
  const cabeza = b.make((k, m) => { k.add(rbox(0.66, 0.1, 0.34, 0.02, 3), m.pintura, "#8b867a", { p: [0, 0.18, -0.02] }); k.add(rbox(0.46, 0.13, 0.26, 0.012), m.metal, "#c8c4ba", { p: [0, 0.07, 0] }); k.add(rcyl(0.045, 0.045, 0.4, 0.01), m.metal, "#c8c4ba", { p: [0, 0.2, -0.06] }); }, [-0.82, 0.62, -0.05]);
  void c.cut(b.shot(0.02, 0.48, 0, [0.35, 1.0, 5.3], 19), 0); await c.wait(350);
  const datos: [string, string][] = [["LBL", "Berkeley"], ["Tymnet", "Oakland"], ["Datex-P", "Bremen"]], hechos: ReturnType<typeof node>[] = [];
  for (let i = 0; i < 3; i++) {
    const taco = b.make((k, m) => k.add(rbox(0.4, 0.16, 0.2, 0.03, 3), m.metal, LATON, { p: [0, 0.08, 0] }), [-0.82, 0.07, -0.05]); c.snd.tecla();
    await c.tween(0.22, (k) => { cabeza.position.y = 0.62 - k * k * 0.42; taco.scale.y = 1 - k * 0.3; }); c.snd.puerta(); taco.visible = false;
    const n = node(b, [-0.82, 0.07, -0.05]); hechos.push(n); await c.tween(0.24, (k) => (cabeza.position.y = 0.2 + k * 0.42));
    await hop(c, n.g, [0.82 - i * 0.54, 0, i === 1 ? -0.04 : 0.04], 0.42, 0.12); await Promise.all([flip(b, n.nombre, datos[i][0], undefined, 0.2), c.wait(110).then(() => flip(b, n.ciudad, datos[i][1], undefined, 0.2))]);
  }
  const p = b.screen("", 1.02, 0.17, [0.28, 0.72, -0.34]); b.make((k, m) => k.add(rbox(0.06, 0.62, 0.05, 0.01), m.madera, "#5d3820", { p: [0, 0.31, 0] }), [0.28, 0, -0.38]);
  const luz = b.lamp([0.95, 0.475, -0.03], 0.034); luz.set(LUZ.si); c.snd.bien(); p.set("lbl.ciudad: Berkeley"); await c.wait(800);
  void c.cut(b.shot(0.75, 0.5, 0, [-0.4, 0.9, 6.4], 17.5), 0.6); await b.barks();
});

/** Con comillas normales sale el símbolo tal cual; con la plantilla, el dato del nodo entra en su hueco. */
const m22: Vignette = act(undefined, async (c, b) => {
  b.table(2.5).crew("sam", "ruth");
  const n = node(b, [-0.86, 0, 0], "Datex-P", "Bremen"); n.g.scale.setScalar(1.1);
  b.make((k, m) => {
    k.add(rbox(0.92, 0.2, 0.52, 0.05, 3), m.pintura, "#7d8a70", { p: [0, 0.1, 0] }); k.add(rbox(0.88, 0.2, 0.26, 0.05, 3), m.pintura, "#6b7860", { p: [0, 0.28, -0.12] });
    k.add(rcyl(0.05, 0.05, 0.84, 0.01), m.pintura, HUMO, { p: [0.42, 0.4, -0.12], r: [0, 0, Math.PI / 2] });
    for (let f = 0; f < 3; f++) for (let i = 0; i < 10; i++) k.add(rcyl(0.024, 0.02, 0.026, 0.005, 14), m.pintura, f === 2 && i > 7 ? ROJO : CREMA, { p: [-0.31 + i * 0.068 + (f % 2) * 0.03, 0.2 - f * 0.004, 0.06 + f * 0.065] });
  }, [0.62, 0, 0.02]);
  const papel = b.label("", 0.74, 0.3, [0.62, 0.4, -0.1], { bg: "#fbf7ea", size: 0.4 }); papel.mesh.scale.y = 0.001;
  const escribir = async (t: string, secs: number) => { papel.set(t); let q = 0; await c.tween(secs, (k) => { papel.mesh.scale.y = Math.max(0.001, k); papel.mesh.position.y = 0.4 + k * 0.15; if (k > q) { q += 0.16; c.snd.matriz(); } }); };
  void c.cut(b.shot(0, 0.34, 0, [0.2, 1.1, 5.2], 18.5), 0); await c.wait(250);
  await escribir("${this.nombre}\n(${this.ciudad})", 0.55); c.snd.mal(); await c.wait(550);
  c.snd.papel(); await c.tween(0.35, (k) => { papel.mesh.position.set(0.62 + k * 0.6, 0.55 + Math.sin(k * 3) * 0.2, -0.1 - k * 0.2); papel.mesh.rotation.z = -k * 3; papel.mesh.scale.setScalar(Math.max(0.001, 1 - k)); }); papel.mesh.rotation.z = 0; papel.mesh.scale.set(1, 0.001, 1); papel.mesh.position.set(0.62, 0.4, -0.1);
  // la plantilla: dos huecos y los paréntesis ya impresos
  const pl = b.make((k, m) => { k.add(rbox(0.86, 0.17, 0.02, 0.01), m.metal, LATON, { p: [0, 0.085, 0] }); for (const x of [-0.23, 0.22]) k.add(rbox(x < 0 ? 0.35 : 0.3, 0.115, 0.01, 0.004), m.pintura, HUMO, { p: [x, 0.085, 0.008] }); }, [-0.26, 0, 0.36]);
  for (const [t, x] of [["(", 0.045], [")", 0.4]] as [string, number][]) b.label(t, 0.045, 0.13, [x, 0.085, 0.0125], { bg: LATON, fg: "#3a220c", size: 0.95 }, pl);
  void grow(c, pl, 0.01, 1, 0.25); await c.wait(300);
  const vuela = async (l: typeof n.nombre, x: number, w: number, copia: string) => { const f = b.label(copia, w, 0.1, [-0.86, l.mesh.position.y * 1.1, 0.1], { bg: "#f2d9a0", size: 0.78 }); await hop(c, f.mesh, [-0.26 + x, 0.085, 0.378], 0.42, 0.22); c.snd.chincheta(); return f; };
  await vuela(n.nombre, -0.23, 0.33, "Datex-P"); await vuela(n.ciudad, 0.22, 0.28, "Bremen"); await c.wait(150);
  await escribir("Datex-P (Bremen)", 0.75); c.snd.bien(); void c.cut(b.shot(0.55, 0.36, 0, [-0.1, 0.6, 3.7], 17), 0.6); await c.wait(900);
  void c.cut(b.shot(0.75, 0.45, 0, [-0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** agregar(): la llamada avanza salto a salto; el contador lleva el total y la bandera marca el último. */
const m23: Vignette = act([0.3, 0.02, 0.75], async (c, b) => {
  // en la alfombra, a lo ancho del cuarto: el hilo termina a los pies de Sam, en Berkeley
  b.top.scale.setScalar(1.5); b.put("ruth", -1.75, -0.35, -0.6, 1.6, [0.2, 0.5, 0.7]); b.put("sam", 2.35, -0.35, 1.2, 1.6, [1.6, 0.5, 0.7]); b.put("kessler", 5.6, 2.2);
  const gato = c.world.cat, gp = gato.position.clone(); if (gp.y < 0.1 && gp.x > -2.2 && gp.x < 2.8 && gp.z > -0.2 && gp.z < 2.4) { gato.position.set(3.05, gp.y, 0.75); b.onClose(() => gato.position.copy(gp)); }
  const sitios = ["Hannover", "Bremen", "satélite", "costa este", "Oakland", "Berkeley"], xs = sitios.map((_, i) => -1.08 + i * 0.432);
  b.make((k, m) => { // tierra, mar y tierra
    k.add(rbox(0.86, 0.06, 0.66, 0.03, 3), m.mate, "#8fa36a", { p: [-0.87, 0.03, -0.1] }); k.add(rbox(0.52, 0.035, 0.66, 0.01), m.pintura, "#4f8794", { p: [-0.18, 0.0175, -0.1] }); k.add(rbox(1.26, 0.06, 0.66, 0.03, 3), m.mate, "#b89a62", { p: [0.68, 0.03, -0.1] });
    const casa = (x: number, w: number, h: number, col: string, techo: string) => { k.add(rbox(w, h, 0.18, 0.01), m.pintura, col, { p: [x, 0.06 + h / 2, -0.16] }); k.add(new THREE.CylinderGeometry(0.0001, w * 0.78, 0.1, 4, 1), m.mate, techo, { p: [x, 0.11 + h, -0.16], r: [0, Math.PI / 4, 0] }); for (const s of [-1, 1]) k.add(rbox(0.036, 0.05, 0.01, 0.003), m.pintura, "#ffdf9a", { p: [x + s * w * 0.25, 0.06 + h * 0.6, -0.068] }); };
    casa(xs[0], 0.2, 0.24, "#c98b6a", "#7a3b2a"); casa(xs[1], 0.18, 0.16, CREMA, "#4c5a62"); casa(xs[4], 0.18, 0.16, "#7fa3a0", "#5d3820"); casa(xs[5], 0.22, 0.24, "#d9b36c", ROJO);
    for (const h of [0.2, 0.32, 0.26]) k.add(rbox(0.075, h, 0.1, 0.006), m.pintura, "#76808a", { p: [xs[3] + (h - 0.26) * 1.4, 0.06 + h / 2, -0.18] });
    k.add(rcyl(0.01, 0.008, 0.52, 0.002, 10), m.metal, "#c8c4ba", { p: [xs[2], 0.03, -0.16] });
  });
  const sat = b.make((k, m) => { k.add(rbox(0.1, 0.09, 0.09, 0.012), m.metal, LATON); for (const s of [-1, 1]) k.add(rbox(0.15, 0.075, 0.008, 0.002), m.pintura, "#34548a", { p: [s * 0.14, 0, 0] }); k.add(turned([[0.0, 0], [0.04, 0.012], [0.06, 0.04]], 20), m.metal, "#e8e4da", { p: [0, -0.05, 0.03], r: [Math.PI, 0, 0] }); }, [xs[2], 0.58, -0.16]);
  const y = [0.44, 0.36, 0.7, 0.48, 0.36, 0.46], puntas = xs.map((x, i): V3 => [x, y[i], -0.03]);
  const luces = puntas.map((p) => b.lamp(p, 0.026)), cartel = b.screen("saltos: 0", 1.5, 0.14, [0, 0.12, 0.92]);
  b.make((k, m) => k.add(rbox(1.4, 0.05, 0.12, 0.01), m.madera, "#7b4c2a", { p: [0, 0.025, 0] }), [0, 0, 0.9]);
  await b.travel(b.shot(-0.45, 0.28, 0, [-0.9, 2.6, 4.2], 18), b.shot(0.02, 0.29, 0, [0.3, 2.4, 5.8], 24), 3.4); await c.wait(250);
  c.tick((_, t) => (sat.rotation.y = Math.sin(t) * 0.3));
  const pulso = b.lamp([0, 0, 0], 0.034); pulso.set("#fff0a0"); pulso.mesh.visible = false;
  for (let i = 0; i < 6; i++) {
    if (i) {
      const a = puntas[i - 1], z = puntas[i], alto = i === 2 || i === 3 ? 0.06 : 0.12, pts: V3[] = [0, 0.25, 0.5, 0.75, 1].map((k) => [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k + Math.sin(k * Math.PI) * alto, -0.03]);
      const hilo = b.make((k, m) => k.add(tube(pts, 0.011, 40, 8), m.pintura, ROJO)), mesh = hilo.children[0] as THREE.Mesh, nn = mesh.geometry.getAttribute("position").count; pulso.mesh.visible = true;
      await c.tween(0.36, (k) => { mesh.geometry.setDrawRange(0, Math.floor((nn * k) / 48) * 48); pulso.mesh.position.set(a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k + Math.sin(k * Math.PI) * alto, -0.03); }); mesh.geometry.setDrawRange(0, Infinity);
    }
    luces[i].set(i === 5 ? LUZ.si : LUZ.espera); c.snd.chincheta(); cartel.set(`saltos: ${i + 1} · último: ${sitios[i]}`);
    b.label(sitios[i], 0.4, 0.088, [xs[i], 0.045, 0.34], { bg: CREMA, size: 0.85 }, b.top, [-0.75, 0, 0]); await c.wait(230);
  }
  c.snd.bien(); await c.wait(900);
  void c.cut(b.shot(0.2, 0.42, 0, [-0.5, 1.9, 5.8], 23.5), 0.6); await b.barks();
});

/** La ficha de Usuario llega hecha; Intruso encaja detrás y añade lo suyo. */
const m24: Vignette = act(undefined, async (c, b) => {
  b.table().crew("sam", "kessler");
  const atril = b.make((k, m) => { k.add(rbox(1.72, 0.05, 0.3, 0.012), m.madera, "#7b4c2a", { p: [0, 0.025, 0.04] }); k.add(rbox(1.72, 0.05, 0.03, 0.008), m.madera, "#8c5a33", { p: [0, 0.07, 0.16] }); k.add(rbox(1.6, 0.6, 0.03, 0.01), m.madera, "#8c5a33", { p: [0, 0.33, -0.09], r: [-0.22, 0, 0] }); }, [-0.1, 0, -0.12]);
  const pieza = (color: string, w: number, tab: string, lengua: boolean) => {
    const g = new THREE.Group(); g.rotation.x = -0.22; atril.add(g);
    b.make((k, m) => { k.add(rbox(w, 0.52, 0.03, 0.012), m.mate, color, { p: [0, 0.26, 0] }); k.add(rbox(w * 0.56, 0.12, 0.03, 0.012), m.mate, color, { p: [-w * 0.18, 0.55, 0] }); if (lengua) for (const y of [0.14, 0.38]) { k.add(rbox(0.1, 0.055, 0.026, 0.006), m.mate, color, { p: [-w / 2 - 0.03, y, 0] }); k.add(rcyl(0.045, 0.045, 0.026, 0.006), m.mate, color, { p: [-w / 2 - 0.08, y, -0.013], r: [Math.PI / 2, 0, 0] }); } }, [0, 0, 0], g);
    b.label(tab, w * 0.52, 0.09, [-w * 0.18, 0.555, 0.0165], { bg: color, fg: TAB, size: 0.8 }, g); return g;
  };
  const TAB = "#3a220c", U = pieza("#e2bd78", 0.78, "Usuario", false), I = pieza("#d98a72", 0.72, "Intruso", true);
  const campo = (g: THREE.Object3D, n: string, v: string, w: number) => { b.label(n, w, 0.1, [0, 0.4, 0.0165], { bg: "#fbf3df", fg: "#7a6a55", size: 0.75 }, g); return b.label(v, w, 0.2, [0, 0.21, 0.0165], { bg: "#fbf3df", size: 0.6 }, g); };
  campo(U, "nombre", "E. Vogel", 0.66); const alias = campo(I, "alias", "hunter", 0.54);
  U.position.set(-0.4, 0.95, 0.06); I.position.set(1.4, 0.075, 0.075); I.visible = false;
  void c.cut(b.shot(-0.02, 0.34, 0, [0.2, 0.85, 5.1], 18), 0);
  await slide(c, U, [-0.4, 0.06, 0.06], 0.4); c.snd.papel(); await c.wait(500);
  I.visible = true; await slide(c, I, [0.56, 0.06, 0.075], 0.55); await slide(c, I, [0.375, 0.06, 0.075], 0.2); c.snd.chincheta(); c.snd.puerta(); await c.wait(550);
  const sello = b.make((k, m) => { k.add(rbox(0.34, 0.06, 0.16, 0.015), m.madera, "#5d3820", { p: [0, 0.03, 0] }); k.add(turned([[0.05, 0.06], [0.03, 0.11], [0.03, 0.17], [0.06, 0.24], [0.045, 0.3], [0, 0.31]], 24), m.pintura, ROJO); }, [0.28, 0.95, 0.3]); sello.rotation.x = 1.3;
  await slide(c, sello, [0.28, 0.33, 0.12], 0.28); c.snd.puerta(); alias.set("HUNTER", { fg: ROJO, size: 0.72 }); await c.wait(120); await slide(c, sello, [0.75, 1.3, 0.5], 0.35); sello.visible = false;
  c.snd.matriz(); b.make((k, m) => k.add(rbox(1.2, 0.05, 0.12, 0.01), m.madera, "#7b4c2a", { p: [0, 0.025, 0] }), [-0.1, 0, 0.36]); b.screen("E. Vogel alias HUNTER", 1.2, 0.14, [-0.1, 0.125, 0.37]); c.snd.bien(); await c.wait(500);
  void c.cut(b.shot(0.75, 0.45, 0, [-0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** La cola: sale el primero, los demás avanzan. Al otro lado de la línea alguien lee... hasta que la cortan. */
const m25: Vignette = act([5.2, 0, -2.3], async (c, b) => {
  b.put("sam", 3.95, -2.98, 5.2, -0.4, [5.4, 0.9, -2.2]); b.put("ruth", 6.7, -2.55, 5.6, -0.4, [5.3, 0.8, -2.0]); b.put("kessler", -5, 2.2); b.foco(0.35, 1.6, 1.6, 2);
  const cx = [-0.62, -0.97, -1.32], B0 = 0.42, archivos = ["misiles.txt", "satelites.txt", "radares.txt"];
  // la cola, delante de la VAX
  b.make((k, m) => { k.add(rbox(1.16, 0.05, 0.46, 0.012), m.madera, "#a8713f", { p: [0, B0 - 0.025, 0] }); k.add(rbox(1.16, 0.11, 0.03, 0.01), m.madera, "#8c5a33", { p: [0, B0 - 0.1, 0.2] }); for (const x of [-0.52, 0.52]) for (const z of [-0.17, 0.17]) k.add(rbox(0.055, B0 - 0.05, 0.055, 0.01), m.madera, "#7b4c2a", { p: [x, (B0 - 0.05) / 2, z] }); }, [-0.97, 0, 0]);
  b.label("pendientes", 0.56, 0.1, [-0.97, B0 - 0.1, 0.217], { bg: CREMA, size: 0.82 });
  const cola = archivos.map((t, i) => { const g = card(b, t.replace(".", "\n."), 0.33, 0.32, [cx[i], B0 + 0.12, -0.8], { bg: "#e2bd78", size: 0.46 }); g.rotation.y = 0.12; g.visible = false; return g; });
  b.make((k, m) => k.add(rbox(0.46, 0.66, 0.3, 0.02), m.madera, "#7b4c2a", { p: [0, 0.33, 0] }), [-0.02, 0, -0.55]);
  const serv = counter(b, "servidos", "0", [-0.02, 0.66, -0.55], 0.32, 0.2);
  // el edificio de Hannover, con una sola ventana encendida
  const casa = b.make((k, m) => {
    k.add(rbox(0.96, 1.3, 0.5, 0.02), m.pintura, "#b98468", { p: [0, 0.65, 0] }); k.add(rbox(1.0, 0.1, 0.54, 0.012), m.mate, "#8a5f4c", { p: [0, 0.05, 0] }); k.add(rbox(1.06, 0.07, 0.6, 0.012), m.mate, "#5a4540", { p: [0, 1.33, 0] }); k.add(rbox(0.14, 0.2, 0.14, 0.01), m.mate, "#8a5f4c", { p: [0.3, 1.45, -0.05] });
    for (const x of [-0.29, 0.29]) for (const y of [0.45, 0.86]) { k.add(rbox(0.25, 0.27, 0.014, 0.004), m.pintura, "#efe3c8", { p: [x, y, 0.25] }); k.add(rbox(0.21, 0.23, 0.014, 0.003), m.pintura, "#2a2c3a", { p: [x, y, 0.255] }); }
    k.add(rbox(0.2, 0.42, 0.016, 0.004), m.pintura, "#5d3324", { p: [0, 0.23, 0.254] });
  }, [0.68, 0, -0.38]);
  b.label("Hannover", 0.72, 0.15, [0, 1.16, 0.258], { bg: CREMA, size: 0.82 }, casa);
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.23), new THREE.MeshStandardMaterial({ color: "#3a2208", emissive: "#ffb347", emissiveIntensity: 2.4 })); vent.position.set(-0.29, 0.86, 0.265); casa.add(vent);
  // la línea, en primer término: dos postes y el tramo que se va a cortar entre ellos
  const Z = 0.62, P = [-0.34, 0.74], H = 0.66;
  b.make((k, m) => { for (const x of P) { k.add(rcyl(0.024, 0.02, H + 0.03, 0.005), m.madera, "#7b4c2a", { p: [x, 0, Z] }); k.add(rcyl(0.09, 0.08, 0.035, 0.01), m.madera, "#5d3820", { p: [x, 0, Z] }); k.add(rbox(0.3, 0.035, 0.035, 0.008), m.madera, "#5d3820", { p: [x, H - 0.05, Z - 0.01] }); for (const s of [-0.12, 0, 0.12]) k.add(turned([[0.022, 0], [0.026, 0.02], [0.016, 0.035], [0.02, 0.05], [0, 0.06]], 16), m.pintura, "#e8f0ec", { p: [x + s, H - (s ? 0.035 : -0.02), Z] }); } });
  cable(b, [[-0.62, 0.03, -0.1], [-0.5, 0.03, 0.4], [-0.38, 0.2, Z - 0.02], [P[0], H, Z]], ROJO, 0.019); cable(b, [[P[1], H, Z], [0.8, 0.52, 0.35], [0.86, 0.3, 0.05], [0.88, 0.28, -0.14]], ROJO, 0.019);
  const tramo = (x: number, s: number) => { const g = new THREE.Group(); g.position.set(x, H, Z); b.top.add(g); b.make((k, m) => { k.add(tube([[0, 0, 0], [s * 0.18, -0.045, 0], [s * 0.36, -0.07, 0], [s * 0.53, -0.075, 0]], 0.019, 40, 10), m.pintura, ROJO); }, [0, 0, 0], g); b.make((k, m) => { for (const q of [-0.014, 0, 0.014]) k.add(tube([[s * 0.52, -0.075, 0], [s * 0.545, -0.075 + q * 0.6, 0], [s * 0.57, -0.075 + q * 1.8, q]], 0.005, 8, 6), m.metal, LATON); }, [0, 0, 0], g).visible = false; return g; }, izq = tramo(P[0], 1), der = tramo(P[1], -1);
  const linea = b.lamp([-0.32, 1.42, 0], 0.05, casa); linea.set(LUZ.si); b.onClose(() => (c.world.state.alarm = 0));
  const plano = b.shot(-0.12, 0.72, 0, [0.25, 0.85, 3.5], 30);
  await b.travel(b.shot(-0.5, 0.75, -0.2, [0.3, 0.75, 3.0], 27), plano, 1.6);
  c.snd.papel(); await Promise.all(cola.map((g, i) => c.wait(i * 110).then(() => { g.visible = true; return hop(c, g, [cx[i], B0, 0], 0.45, 0.12); }))); await c.wait(200);
  for (let i = 0; i < 3; i++) {
    const g = cola[i]; c.snd.papel(); void flip(b, serv.value, String(i + 1), undefined, 0.2);
    await Promise.all([hop(c, g, [0.39, 0.8, -0.1], 0.6, 0.25), c.tween(0.6, (k) => g.scale.setScalar(1 - k * 0.72)), ...cola.slice(i + 1).map((h, j) => c.wait(140).then(() => slide(c, h, [cx[j], B0, 0], 0.35)))]); g.visible = false; c.snd.tecla(); await c.wait(120);
    if (i === 1) { void b.barks(1500); await c.wait(900); }
  }
  void c.cut(b.shot(0.2, 0.62, 0.3, [0.1, 0.45, 2.6], 27.5), 0.6); await c.wait(750);
  // la cortan en origen
  c.snd.giro(); c.snd.alarma(); c.world.state.alarm = 1; linea.set(LUZ.no); vent.material.emissiveIntensity = 0;
  for (const g of [izq, der]) g.children.forEach((h) => (h.visible = true)); // asoma el cobre
  const chispa = b.lamp([(P[0] + P[1]) / 2, H - 0.06, Z], 0.075); chispa.set("#fff6c8"); const M = new THREE.Vector3((P[0] + P[1]) / 2, H - 0.06, Z), brasas = Array.from({ length: 12 }, (_, i) => { const l = b.lamp([M.x, M.y, M.z], 0.014); l.set("#ffd070"); return { m: l.mesh, a: (i / 12) * Math.PI * 2, v: 0.35 + (i % 3) * 0.16 }; });
  await Promise.all([
    c.tween(0.35, (k) => chispa.mesh.scale.setScalar(Math.max(0.001, (1 - k) * 1.6))),
    c.tween(0.7, (k) => brasas.forEach((q) => { q.m.position.set(M.x + Math.cos(q.a) * q.v * k, Math.max(0.02, M.y + Math.sin(q.a) * q.v * k - 0.75 * k * k), M.z + 0.1 * k); q.m.scale.setScalar(Math.max(0.001, 1 - k)); })),
    c.tween(0.55, (k) => { const g = k < 0.7 ? (k / 0.7) * 1.05 : 1.05 - Math.sin(((k - 0.7) / 0.3) * Math.PI) * 0.16; izq.rotation.z = -g; der.rotation.z = g; }),
  ]); await c.wait(450);
  c.world.state.alarm = 0; void c.cut(plano, 0.7); const imprime = b.printer([-0.97, B0, 0.02], 0.08); await imprime(); await c.wait(600);
});

export const ACTO5 = { m21, m22, m23, m24, m25 };
