// Acto 5: el molde de los nodos, el télex, la cadena de saltos, la ficha que hereda y la cola de señuelos.
import type { Vignette } from "../contracts";
import { act, grow, hop, rbox, rcyl, slide, THREE, tube, turned, type V3 } from "./b-taller";
import { cable, card, counter, crate, CREMA, flip, HUMO, LATON, LUZ, node, ROJO } from "./b-piezas";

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
const m23: Vignette = act(undefined, async (c, b) => {
  b.table(2.7).crew("sam", "ruth");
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
  const luces = puntas.map((p) => b.lamp(p, 0.026)), cartel = b.screen("saltos: 0", 1.5, 0.13, [0, 0.12, 0.41]);
  b.make((k, m) => k.add(rbox(1.4, 0.05, 0.12, 0.01), m.madera, "#7b4c2a", { p: [0, 0.025, 0] }), [0, 0, 0.4]);
  await b.travel(b.shot(-0.45, 0.36, 0, [-0.1, 1.0, 4.3], 17), b.shot(0, 0.32, 0, [0.2, 1.05, 5.4], 18), 3.4); await c.wait(250);
  c.tick((_, t) => (sat.rotation.y = Math.sin(t) * 0.3));
  const pulso = b.lamp([0, 0, 0], 0.034); pulso.set("#fff0a0"); pulso.mesh.visible = false;
  for (let i = 0; i < 6; i++) {
    if (i) {
      const a = puntas[i - 1], z = puntas[i], alto = i === 2 || i === 3 ? 0.06 : 0.12, pts: V3[] = [0, 0.25, 0.5, 0.75, 1].map((k) => [a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k + Math.sin(k * Math.PI) * alto, -0.03]);
      const hilo = b.make((k, m) => k.add(tube(pts, 0.011, 40, 8), m.pintura, ROJO)), mesh = hilo.children[0] as THREE.Mesh, nn = mesh.geometry.getAttribute("position").count; pulso.mesh.visible = true;
      await c.tween(0.36, (k) => { mesh.geometry.setDrawRange(0, Math.floor((nn * k) / 48) * 48); pulso.mesh.position.set(a[0] + (z[0] - a[0]) * k, a[1] + (z[1] - a[1]) * k + Math.sin(k * Math.PI) * alto, -0.03); }); mesh.geometry.setDrawRange(0, Infinity);
    }
    luces[i].set(i === 5 ? LUZ.si : LUZ.espera); c.snd.chincheta(); cartel.set(`saltos: ${i + 1} · último: ${sitios[i]}`);
    b.label(sitios[i], 0.4, 0.088, [xs[i], -0.052, 0.545], { bg: CREMA, size: 0.85 }); await c.wait(230);
  }
  c.snd.bien(); await c.wait(900);
  void c.cut(b.shot(-0.75, 0.45, 0, [0.4, 1.0, 6.4], 17), 0.6); await b.barks();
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
const m25: Vignette = act(undefined, async (c, b) => {
  b.table(2.6).crew("sam", "ruth");
  const cx = [-0.28, -0.62, -0.96], archivos = ["misiles.txt", "satelites.txt", "radares.txt"];
  crate(b, 1.14, 0.1, 0.42, [-0.64, 0, 0], "#8c5a33", 0.09); b.label("pendientes", 0.5, 0.075, [-0.64, 0.045, 0.216], { bg: CREMA, size: 0.82 });
  const cola = archivos.map((t, i) => { const g = card(b, t.replace(".", "\n."), 0.32, 0.32, [cx[i], 0.03, 0], { bg: "#e2bd78", size: 0.46 }); g.rotation.y = 0.16; return g; });
  const serv = counter(b, "servidos", "0", [0.2, 0, 0.34], 0.26, 0.15);
  // el edificio de Hannover, con una sola ventana encendida
  b.make((k, m) => {
    k.add(rbox(0.56, 0.72, 0.36, 0.015), m.pintura, "#8d6a58", { p: [0, 0.36, 0] }); k.add(rbox(0.62, 0.05, 0.42, 0.01), m.mate, "#4c3a34", { p: [0, 0.74, 0] }); k.add(rbox(0.09, 0.14, 0.09, 0.01), m.mate, "#6d4638", { p: [0.16, 0.83, 0] });
    for (const x of [-0.17, 0.17]) for (const y of [0.24, 0.5]) k.add(rbox(0.13, 0.15, 0.012, 0.004), m.pintura, "#2a2c3a", { p: [x, y, 0.181] }); k.add(rbox(0.12, 0.2, 0.014, 0.004), m.pintura, "#3b2a22", { p: [0, 0.1, 0.181] });
  }, [0.92, 0, -0.1]);
  b.label("Hannover", 0.46, 0.09, [0.92, 0.65, 0.085], { bg: CREMA, size: 0.8 });
  const vent = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.15), new THREE.MeshStandardMaterial({ color: "#3a2208", emissive: "#ffb347", emissiveIntensity: 2.4 })); vent.position.set(0.75, 0.5, 0.09); b.top.add(vent);
  const mitad = (a: V3[]) => cable(b, a, ROJO, 0.014), izq = new THREE.Group(), der = new THREE.Group(); b.top.add(izq, der);
  izq.add(mitad([[0.0, 0.03, -0.12], [0.14, 0.24, -0.06], [0.3, 0.32, 0.0]])); der.position.set(0.63, 0.36, 0.0); der.add(mitad([[-0.33, -0.04, 0], [-0.16, 0.0, 0], [0.02, 0.02, 0]]));
  const linea = b.lamp([0.92, 0.95, -0.1], 0.04); linea.set(LUZ.si); b.onClose(() => (c.world.state.alarm = 0));
  void c.cut(b.shot(0.0, 0.36, 0, [0.15, 1.05, 5.2], 18.5), 0); await c.wait(300);
  for (let i = 0; i < 3; i++) {
    const g = cola[i]; c.snd.papel(); void flip(b, serv.value, String(i + 1), undefined, 0.2);
    const va = hop(c, g, [0.72, 0.36, 0.14], 0.6, 0.16), enc = c.tween(0.6, (k) => g.scale.setScalar(1 - k * 0.75));
    await Promise.all([va, enc, ...cola.slice(i + 1).map((h, j) => c.wait(140).then(() => slide(c, h, [cx[j], 0.03, 0], 0.35)))]); g.visible = false; c.snd.tecla(); await c.wait(170);
    if (i === 1) { void c.cut(b.shot(0.5, 0.42, 0, [0.0, 0.85, 5.7], 20), 1.4); void b.barks(1700); await c.wait(1000); }
  }
  await c.wait(350);
  // la cortan en origen
  c.snd.giro(); c.snd.alarma(); c.world.state.alarm = 1; linea.set(LUZ.no); vent.material.emissiveIntensity = 0;
  const chispa = b.lamp([0.3, 0.32, 0], 0.05); chispa.set("#fff6c8"); await Promise.all([c.tween(0.3, (k) => chispa.mesh.scale.setScalar(Math.max(0.001, (1 - k) * 1.5))), c.tween(0.45, (k) => { izq.rotation.z = -k * 0.75; der.rotation.z = k * 1.35; })]);
  c.world.state.alarm = 0; const imprime = b.printer([-0.62, 0, 0.4], 0.05); await imprime(); await c.wait(700);
});

export const ACTO5 = { m21, m22, m23, m24, m25 };
