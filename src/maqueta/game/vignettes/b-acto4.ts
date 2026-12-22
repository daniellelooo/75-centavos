// Acto 4: alcance, closures, filtros a medida y la bóveda.
import type { Vignette } from "../contracts";
import { act, brace, grow, hop, rbox, rcyl, slide, THREE } from "./b-taller";
import { AZUL, card, counter, crate, CREMA, dome, dos, flip, HUMO, LATON, LUZ, numero, ROJO } from "./b-piezas";

/** Dentro de las llaves todo nace y muere en cada vuelta; `total`, fuera, se queda y crece. */
const m16: Vignette = act(undefined, async (c, b) => {
  b.table().crew("sam", "ruth");
  const datos = (c.mission.cases[0]?.globals().llamadas as number[] | undefined) ?? [12, 30, 7], fin = numero(c.logs, datos.reduce((a, n) => a + n, 0));
  crate(b, 0.78, 0.4, 0.46, [-0.12, 0, 0], "#c08a4e");
  b.make((k, m) => { k.add(brace(0.62, 1, 0.026), m.metal, LATON, { p: [-0.62, 0, 0.14] }); k.add(brace(0.62, -1, 0.026), m.metal, LATON, { p: [0.38, 0, 0.14] }); });
  const vuelta = b.label("for", 0.34, 0.1, [-0.12, 0.445, -0.2], { bg: CREMA, size: 0.85 });
  const total = counter(b, "total", "0", [0.8, 0, 0.02], 0.4, 0.24);
  const pila = datos.map((n, i) => card(b, String(n), 0.24, 0.2, [-0.92 + i * 0.03, 0, 0.12 - i * 0.12], { bg: "#fbf3df", size: 0.8 }));
  const bola = b.make((k, m) => k.add(new THREE.SphereGeometry(0.045, 20, 16), m.metal, LATON)); bola.visible = false;
  void c.cut(b.shot(0, 0.24, 0, [0.35, 1.35, 5.2], 17.5), 0); await c.wait(450);
  let suma = 0;
  for (let i = 0; i < datos.length; i++) {
    vuelta.set(`i = ${i}`); c.snd.papel(); await hop(c, pila[i], [-0.12, 0.03, 0.05], 0.38, 0.4);
    bola.visible = true; bola.position.set(-0.12, 0.2, 0.1); suma += datos[i];
    await hop(c, bola, [0.8, 0.3, 0.12], 0.42, 0.42); bola.visible = false;
    await Promise.all([flip(b, total.value, String(i === datos.length - 1 ? fin : suma)), c.tween(0.24, (k) => { pila[i].scale.setScalar(Math.max(0.001, 1 - k)); pila[i].rotation.z = k * 1.2; })]);
    pila[i].visible = false;
  }
  vuelta.mesh.visible = false; const imprime = b.printer([-0.82, 0, 0.34], 0.1); await imprime(`total: ${fin} min`); await c.wait(300);
  void c.cut(b.shot(0.75, 0.42, 0, [-0.3, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** Dos campanas de vidrio: el botón está fuera, la cuenta dentro, y cada una lleva la suya. */
const m17: Vignette = act(undefined, async (c, b) => {
  b.table().crew("sam", "kessler");
  const canal = (n: string, x: number) => {
    dome(b, 0.29, 0.62, [x, 0, -0.1]); const v = counter(b, "cuenta", "0", [x, 0.066, -0.1], 0.26, 0.2); v.scale.setScalar(0.92);
    b.make((k, m) => { k.add(rcyl(0.1, 0.09, 0.05, 0.012), m.pintura, HUMO); k.add(rcyl(0.062, 0.062, 0.03, 0.008), m.metal, LATON, { p: [0, 0.05, 0] }); }, [x, 0, 0.33]);
    b.label(`canal ${n}`, 0.34, 0.1, [x, 0.045, 0.462], { bg: CREMA, size: 0.75 });
    const boton = b.make((k, m) => k.add(rcyl(0.046, 0.042, 0.055, 0.014), m.pintura, ROJO), [x, 0.065, 0.33]);
    let cuenta = 0;
    return async () => { c.snd.tecla(); await c.tween(0.1, (k) => (boton.position.y = 0.065 - k * 0.035)); cuenta++; await Promise.all([flip(b, v.value, String(cuenta), undefined, 0.2), c.tween(0.16, (k) => (boton.position.y = 0.03 + k * 0.035))]); };
  };
  const A = canal("A", -0.62), B = canal("B", 0.18), imprime = b.printer([0.84, 0, 0.1]);
  void c.cut(b.shot(-0.05, 0.28, 0, [0.5, 1.5, 5.0], 17.5), 0); await c.wait(500);
  for (const f of [A, A, B, A, B]) { await f(); await c.wait(190); }
  await imprime(); await c.wait(300);
  void c.cut(b.shot(0.75, 0.45, 0, [-0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** Una fábrica: entra una palabra y sale un filtro que la recuerda. */
const m18: Vignette = act([1.2, 0, -3.8], async (c, b) => {
  b.put("sam", -0.28, -3.2, 0.6, -1.6, [1.0, 1.1, -3.6]); b.put("ruth", 3.12, -3.0, 1.8, -1.3, [1.6, 1.1, -3.6]); b.put("kessler", 5.6, 2.2);
  const maquina = b.make((k, m) => {
    k.add(rbox(0.52, 0.42, 0.44, 0.04, 3), m.pintura, AZUL, { p: [0, 0.21, 0] }); k.add(rbox(0.44, 0.1, 0.34, 0.03, 3), m.pintura, "#3d8488", { p: [0, 0.46, 0] });
    k.add(rbox(0.36, 0.02, 0.06, 0.005), m.pintura, HUMO, { p: [0, 0.505, 0] });
    for (const x of [-0.2, 0.2]) for (const y of [0.06, 0.36]) k.add(new THREE.SphereGeometry(0.014, 10, 8), m.metal, LATON, { p: [x, y, 0.22] });
  }, [1.13, 1.19, -0.3]);
  b.label("crearFiltro", 0.46, 0.125, [0, 0.17, 0.226], { bg: CREMA, size: 0.74 }, maquina);
  const volante = b.make((k, m) => { k.add(new THREE.TorusGeometry(0.085, 0.014, 10, 28), m.metal, LATON); for (let i = 0; i < 3; i++) k.add(rbox(0.012, 0.16, 0.012, 0.003), m.metal, LATON, { r: [0, 0, (i * Math.PI) / 3] }); }, [0, 0.335, 0.25], maquina); volante.scale.setScalar(0.72);
  // dos cajones de verdad del archivador: cada uno espera su filtro
  const cajon = (x: number) => {
    const g = b.make((k, m) => {
      k.add(rbox(0.48, 0.35, 0.035, 0.012), m.pintura, "#a9b496", { p: [0, 0, 0] }); k.add(rbox(0.16, 0.024, 0.035, 0.008), m.metal, "#d5cfc0", { p: [0, -0.11, 0.03] });
      for (const s of [-1, 1]) k.add(rbox(0.018, 0.24, 0.42, 0.005), m.pintura, "#6f7a62", { p: [s * 0.215, -0.03, -0.22] }); k.add(rbox(0.43, 0.018, 0.42, 0.005), m.pintura, "#5d6752", { p: [0, -0.14, -0.22] });
    }, [x, 0.98, 0.03]);
    return { g, x, luz: b.lamp([0.19, 0.125, 0.03], 0.03, g), abrir: (k: number) => (g.position.z = 0.03 + k * 0.4) };
  };
  const izq = cajon(-0.48), der = cajon(0.62);
  b.make((k, m) => { k.add(rbox(0.66, 0.05, 0.42, 0.012), m.madera, "#a8713f", { p: [0, 0.475, 0] }); for (const x of [-0.27, 0.27]) for (const z of [-0.15, 0.15]) k.add(rbox(0.05, 0.45, 0.05, 0.01), m.madera, "#7b4c2a", { p: [x, 0.225, z] }); }, [1.36, 0, 0.62]);
  const imprime = b.printer([1.36, 0.5, 0.62], -0.12);
  const fabricar = async (palabra: string, d: typeof izq) => {
    const ficha = card(b, palabra, 0.36, 0.15, [1.13, 1.86, -0.3], { bg: "#f2d9a0", size: 0.85 }); c.snd.papel(); await c.wait(260); await slide(c, ficha, [1.13, 1.52, -0.3], 0.4); ficha.visible = false;
    c.snd.giro(); await c.tween(0.35, (k) => { volante.rotation.z = -k * 6; maquina.scale.y = 1 - Math.sin(k * Math.PI * 3) * 0.035; });
    const placa = b.make((k, m) => k.add(rbox(0.4, 0.17, 0.02, 0.008), m.metal, LATON), [0.8, 1.35, -0.02]);
    b.label(palabra, 0.36, 0.13, [0, 0, 0.0125], { bg: "#f2d9a0", size: 0.85 }, placa);
    await hop(c, placa, [d.x, 0.99, 0.064], 0.42, 0.12); d.g.attach(placa); c.snd.chincheta();
  };
  await b.travel(b.shot(0.3, 1.2, 0, [0.4, 0.6, 4.6], 20), b.shot(0.22, 1.02, 0, [0.15, 0.7, 5.0], 23.5), 2.6);
  await fabricar("pago", izq); await fabricar("Berlin", der);
  const probar = async (texto: string, d: typeof izq, si: boolean) => {
    void c.tween(0.35, (k) => d.abrir(k)); c.snd.silla();
    const t = card(b, dos(texto), 0.4, 0.21, [d.x - 0.12, 1.5, 0.5], { bg: "#ead9b0", size: 0.78 }); await grow(c, t, 0.01, 1, 0.25); await c.wait(450);
    // por encima del cajón: la placa con la palabra queda siempre a la vista
    if (si) { await hop(c, t, [d.x, 1.13, 0.2], 0.4, 0.08); d.luz.set(LUZ.si); c.snd.bien(); }
    else {
      await hop(c, t, [d.x, 1.2, 0.3], 0.35, 0.06); d.luz.set(LUZ.no); c.snd.mal();
      await Promise.all([c.tween(0.18, (k) => d.abrir(1 - k)), c.tween(0.5, (k) => { t.position.set(d.x - k * 0.54, 1.2 - k * k * 1.18, 0.3 + Math.sin(k * Math.PI) * 0.25 - k * 0.12); t.rotation.set(-Math.sin(k * Math.PI) * 1.1 - k * 0.3, 0, k * 0.08); })]); c.snd.papel();
    }
  };
  await Promise.all([probar("primer pago recibido", izq, true), c.wait(500).then(() => probar("pago enviado", der, false)), c.wait(300).then(() => imprime())]); await c.wait(500);
  void c.cut(b.shot(0.6, 1.0, 0, [-0.3, 0.7, 5.0], 21), 0.6); await b.barks();
});

/** La cinta: cada mensaje pasa bajo el arco y solo los que dicen "pago" caen en la bandeja. */
const m19: Vignette = act(undefined, async (c, b) => {
  b.table(2.5).crew("sam", "ruth"); b.put("ruth", 1.36, -0.25);
  const ms = (c.mission.cases[0]?.globals().mensajes as string[] | undefined) ?? [], n = numero(c.logs, ms.filter((m) => m.includes("pago")).length);
  b.make((k, m) => {
    k.add(rbox(2.12, 0.05, 0.3, 0.024, 3), m.mate, "#38332f", { p: [-0.09, 0.16, -0.2] }); for (const z of [-0.37, -0.03]) k.add(rbox(2.16, 0.08, 0.025, 0.01), m.metal, "#8b867a", { p: [-0.09, 0.15, z] });
    for (let i = 0; i < 5; i++) for (const z of [-0.36, -0.04]) k.add(rcyl(0.018, 0.018, 0.12, 0.003), m.metal, "#8b867a", { p: [-1.05 + i * 0.47, 0, z] });
    for (const x of [-0.29, 0.29]) k.add(rbox(0.06, 0.62, 0.1, 0.015), m.pintura, ROJO, { p: [x, 0.31, -0.2] }); k.add(rbox(0.64, 0.17, 0.12, 0.02, 3), m.pintura, ROJO, { p: [0, 0.66, -0.2] });
  });
  b.label('crearFiltro("pago")', 0.6, 0.12, [0, 0.66, -0.135], { bg: "#f2d9a0", size: 0.72 }); const luz = b.lamp([0, 0.785, -0.2], 0.038);
  const marcas = b.make((k, m) => { for (let i = 0; i < 9; i++) k.add(rbox(0.012, 0.004, 0.27, 0.001), m.mate, "#6a625a", { p: [i * 0.24 - 0.96, 0.186, -0.2] }); });
  crate(b, 0.98, 0.12, 0.26, [0, 0, 0.32], "#c08a4e", 0.1); b.label("pagos", 0.3, 0.075, [0, 0.05, 0.456], { bg: CREMA, size: 0.85 });
  const cuenta = counter(b, "length", "0", [0.86, 0, 0.32], 0.24, 0.16);
  void c.cut(b.shot(0.02, 0.36, 0, [0.35, 1.25, 5.2], 18), 0); await c.wait(250);
  const parar = c.tick((dt) => (marcas.position.x = (marcas.position.x + dt * 0.75) % 0.24)); let van = 0;
  await Promise.all(ms.map(async (texto, i) => {
    await c.wait(i * 760); const t = card(b, dos(texto), 0.44, 0.24, [-1.18, 0.19, -0.2], { size: 0.72 }); t.rotation.x = -0.12; void grow(c, t, 0.01, 1, 0.15);
    await slide(c, t, [0, 0.19, -0.2], 0.95);
    if (texto.includes("pago")) { luz.set(LUZ.si); c.snd.bien(); const k = van++; await hop(c, t, [-0.24 + k * 0.48, 0.035, 0.3 + (k > 1 ? 0.04 : 0)], 0.36, 0.12); c.snd.papel(); await flip(b, cuenta.value, String(van >= n ? n : van)); luz.set(null); }
    else { c.snd.tecla(); await slide(c, t, [0.9, 0.19, -0.2], 0.75); await c.tween(0.25, (k) => { t.position.y = 0.19 - k * 0.8; t.rotation.z = -k * 1.5; }); t.visible = false; }
  }));
  parar(); const imprime = b.printer([-0.86, 0, 0.34], 0.12); void c.cut(b.shot(0, 0.24, 0.1, [0.1, 0.95, 4.3], 17), 0.6); await imprime(`pagos: ${n}`); await c.wait(250);
  void c.cut(b.shot(-0.75, 0.45, 0, [0.4, 1.0, 6.4], 17), 0.6); await b.barks();
});

/** La caja fuerte: tres intentos, tres luces rojas y los cerrojos caen para siempre. */
const m20: Vignette = act([0.35, 0, -0.35], async (c, b) => {
  b.crew("sam", "ruth");
  b.make((k, m) => {
    k.add(rbox(1.2, 1.3, 0.8, 0.05, 3), m.pintura, "#3a4a4c", { p: [0, 0.72, -0.1] }); k.add(rbox(1.0, 1.06, 0.03, 0.02), m.pintura, "#26302f", { p: [0, 0.7, 0.3] });
    for (const x of [-0.45, 0.45]) for (const z of [-0.4, 0.2]) k.add(rcyl(0.07, 0.06, 0.08, 0.01), m.metal, "#8b867a", { p: [x, 0, z] });
    k.add(rbox(0.94, 1.0, 0.07, 0.03, 3), m.pintura, "#53676a", { p: [0, 0.7, 0.33] }); k.add(rbox(0.8, 0.86, 0.02, 0.02), m.pintura, "#465a5d", { p: [0, 0.7, 0.365] });
    for (const y of [0.4, 1.0]) k.add(rcyl(0.035, 0.035, 0.2, 0.01), m.metal, LATON, { p: [-0.5, y - 0.1, 0.35] });
    for (const s of [-1, 1]) for (const y of [0.5, 0.9]) k.add(rbox(0.12, 0.15, 0.13, 0.02), m.metal, "#8b867a", { p: [s * 0.55, y, 0.38] });
  });
  const rueda = b.make((k, m) => { k.add(new THREE.TorusGeometry(0.16, 0.018, 12, 40), m.metal, LATON); for (let i = 0; i < 3; i++) k.add(rcyl(0.012, 0.012, 0.32, 0.003), m.metal, LATON, { p: [Math.sin((i * Math.PI) / 3) * 0.16, -Math.cos((i * Math.PI) / 3) * 0.16, 0], r: [0, 0, (i * Math.PI) / 3] }); k.add(new THREE.SphereGeometry(0.035, 16, 12), m.metal, LATON); }, [0, 0.7, 0.43]);
  const pant = b.screen("abrir(...)", 0.62, 0.16, [0, 1.5, 0.12]), luces = [-0.2, 0, 0.2].map((x) => b.lamp([x, 1.09, 0.39], 0.036));
  const cerrojos = [0.5, 0.9].map((y, i) => b.make((k, m) => { k.add(rcyl(0.045, 0.045, 1.24, 0.012, 24), m.metal, "#c8c4ba", { p: [0.62, 0, 0], r: [0, 0, Math.PI / 2] }); }, [(i ? 1 : -1) * 1.5, y, 0.44])); cerrojos.forEach((g) => (g.visible = false));
  b.onClose(() => (c.world.state.alarm = 0));
  await b.travel(b.shot(0, 0.86, 0.3, [0.9, 0.6, 5.6], 19), b.shot(0, 0.86, 0.3, [0.3, 0.35, 4.7], 19), 3); await c.wait(350);
  for (let i = 0; i < 3; i++) {
    pant.set(`intento ${i + 1}`, { fg: "#ffc04a" }); const r0 = rueda.rotation.z; let q = 0;
    await c.tween(0.5, (k) => { rueda.rotation.z = r0 + (i % 2 ? -1 : 1) * k * 2.2; if (k > q) { q += 0.2; c.snd.tecla(); } });
    pant.set("false", { fg: "#ff6a4a" }); luces[i].set(LUZ.no); c.snd.mal(); await c.tween(0.24, (k) => (rueda.position.x = Math.sin(k * Math.PI * 5) * 0.012 * (1 - k))); await c.wait(120);
  }
  cerrojos.forEach((g) => (g.visible = true)); c.snd.giro();
  await Promise.all(cerrojos.map((g, i) => c.tween(0.32, (k) => (g.position.x = (i ? 1 : -1) * 1.5 * (1 - k)))));
  c.snd.puerta(); c.snd.alarma(); c.world.state.alarm = 1; pant.set("BOVEDA\nBLOQUEADA", { fg: "#ff6a4a", size: 0.72 }); await c.wait(900); c.world.state.alarm = 0;
  void c.cut(b.shot(0, 0.95, 0, [0.2, 0.7, 6.8], 21), 0.6); await b.barks(1500);
});

export const ACTO4 = { m16, m17, m18, m19, m20 };
