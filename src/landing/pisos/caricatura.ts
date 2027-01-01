// El piso de Diez días, dibujado como el juego: pintura plana, línea de tinta y la gente asomada por encima del tabique.
import * as THREE from "three";
import "@fontsource/chango/latin-400.css";
import { Persona } from "../../dias/gente/persona";
import type { Lienzo } from "../../dias/mundo/dibujo";
import { LUZ, materia } from "../../dias/mundo/dibujo";
import { COL, lienzo, moqueta, nebula, paisaje, tela } from "../../dias/mundo/estampados";
import { TABIQUE } from "../../dias/mundo/cubiculo";
import { bloque, Cajon, plancha, rcyl, tube, turned, type V3 } from "../../dias/mundo/piezas";
import { D, H, W, X0, X1, Z0, Z1 } from "../medidas";
import type { Piso } from "./piso";

export function caricatura(L: Lienzo, y: number): Piso {
  const s = new THREE.Scene(), planos = new THREE.Scene(), g = new THREE.Group(), m = materia(), luz = materia({ propia: 1 }), K = new Cajon(m, 0.018), F = new Cajon(m, 0), Q = new Cajon(luz, 0.01);
  g.position.y = y; s.add(g);
  const caja = (w: number, h: number, d: number, c: string, p: V3, o: Parameters<typeof bloque>[3] = {}, r: V3 = [0, 0, 0]) => K.mas(bloque(w, h, d, o), c, { p, r });
  const uv = (q: THREE.BufferGeometry, u: number, v: number) => { const a = q.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return q; };
  const rep = (t: THREE.Texture) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

  // ---- paredes, suelo y el paso al ascensor
  F.mas(plancha(W, H), COL.durazno, { p: [0, H / 2, Z0 + 0.02] }); F.mas(uv(plancha(W, D), 2.5, 1.55), "#ffffff", { p: [0, 0.02, 0], r: [-Math.PI / 2, 0, 0] }, { m: materia({ mapa: rep(moqueta()) }) });
  F.mas(new THREE.BoxGeometry(0.24, H, D - 1.75), COL.durazno, { p: [X0 - 0.12, H / 2, Z0 + (D - 1.75) / 2] }); F.mas(new THREE.BoxGeometry(0.24, H - 2.25, 1.75), COL.durazno, { p: [X0 - 0.12, H - (H - 2.25) / 2, Z1 - 0.875] });
  for (const [a, h, c] of [[1.76, 0.2, COL.coral], [1.54, 0.12, COL.mostaza], [1.38, 0.07, COL.morado]] as [number, number, string][]) { K.mas(bloque(W - 0.04, h, 0.02, { r: 0.004 }), c, { p: [0, a, Z0 + 0.03] }); K.mas(bloque(0.02, h, D - 1.8, { r: 0.004 }), c, { p: [X0 + 0.01, a, Z0 + (D - 1.75) / 2] }); }
  K.mas(bloque(W - 0.04, 0.16, 0.05, { r: 0.015 }), COL.lila, { p: [0, 0.1, Z0 + 0.05] });

  // ---- al fondo: servidores, rótulo y ventanal con palmeras
  caja(1.16, 2.3, 0.08, COL.morado2, [-2.75, 1.15, Z0 + 0.08], { r: 0.02 }); caja(0.96, 2.16, 0.06, COL.morado, [-2.75, 1.09, Z0 + 0.12], { r: 0.02 }); caja(0.06, 0.18, 0.07, COL.mostaza, [-2.4, 1.05, Z0 + 0.18], { r: 0.02 }); Q.mas(bloque(0.52, 0.62, 0.02, { r: 0.05 }), "#58f0c8", { p: [-2.75, 1.66, Z0 + 0.16] });
  const letrero = lienzo(512, 128, () => {}), pinta = () => { const c = (letrero.image as HTMLCanvasElement).getContext("2d")!; c.fillStyle = COL.crema; c.fillRect(0, 0, 512, 128); c.fillStyle = COL.morado2; c.font = "56px 'Chango'"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Servidores", 256, 68); letrero.needsUpdate = true; }; pinta(); void document.fonts.load("56px 'Chango'").then(pinta);
  K.mas(plancha(1.02, 0.25, 1, 1), "#ffffff", { p: [-2.75, 2.56, Z0 + 0.07] }, { m: materia({ mapa: letrero }) });
  F.mas(plancha(2.15, 0.883, 1, 1), "#ffffff", { p: [-0.72, 2.4, Z0 + 0.1] }, { m: materia({ mapa: nebula() }) });
  const cielo = lienzo(1024, 640, () => {}); paisaje(cielo, "manana"); F.mas(plancha(1.9, 1.24, 1, 1), "#ffffff", { p: [2.35, 2.12, Z0 + 0.05] }, { m: materia({ mapa: cielo, propia: 1 }) });
  K.junto(() => { for (const [a, b, w, h] of [[2.35, 2.78, 2.1, 0.11], [2.35, 1.47, 2.16, 0.12], [1.36, 2.12, 0.11, 1.36], [3.34, 2.12, 0.11, 1.36], [2.35, 2.12, 0.06, 1.3]]) K.mas(bloque(w, h, 0.1, { r: 0.02 }), COL.crema, { p: [a, b, Z0 + 0.08] }); });
  for (let i = 0; i < 4; i++) caja(1.86, 0.045, 0.06, "#e9dcff", [2.35, 2.7 - i * 0.07, Z0 + 0.13], { r: 0.01 });
  // cubículos de detrás, con sus monitores
  for (const [x, w, c] of [[-0.75, 1.5, COL.lila], [1.0, 1.5, COL.rosa]] as [number, number, string][]) { caja(w, 1.3, 0.07, c, [x, 0.65, -1.35], { r: 0.02 }); caja(w + 0.05, 0.06, 0.12, COL.crema, [x, 1.31, -1.35], { r: 0.02 }); }

  // ---- el tabique y la mesa de Lena
  const ZT = -0.3, AT = 1.42, t0 = -1.45, t1 = X1 - 0.12, an = t1 - t0;
  K.mas(bloque(an, AT, 0.07, { r: 0.015 }), COL.turquesa2, { p: [(t0 + t1) / 2, AT / 2, ZT] }); F.mas(uv(plancha(an - 0.1, AT - 0.12, 16, 6), an * 1.05, AT * 1.05), COL.turquesa, { p: [(t0 + t1) / 2, AT / 2 - 0.01, ZT + 0.062] }, { m: materia({ mapa: rep(tela()) }) }); K.mas(bloque(an + 0.05, 0.07, 0.14, { r: 0.03 }), COL.morado, { p: [(t0 + t1) / 2, AT + 0.02, ZT] });
  for (const x of [t0, t1]) K.mas(rcyl(0.07, 0.07, AT + 0.1, 0.03, 14), COL.morado2, { p: [x, 0, ZT] });
  const MY = 0.76, MZ = 0.16; caja(3.5, 0.07, 0.86, COL.durazno, [1.5, MY, MZ], { r: 0.03 }); K.mas(bloque(3.52, 0.04, 0.03, { r: 0.01 }), COL.coral, { p: [1.5, MY, MZ + 0.44] });
  for (const x of [0.1, 2.9]) { caja(0.52, 0.7, 0.66, COL.lila, [x, 0.37, MZ], { r: 0.03 }); for (const q of [0.57, 0.35, 0.14]) { caja(0.44, 0.18, 0.03, "#d9cbfa", [x, q, MZ + 0.34], { r: 0.02 }); K.mas(bloque(0.13, 0.03, 0.03, { r: 0.012 }), COL.mostaza, { p: [x, q + 0.04, MZ + 0.37] }); } }
  // el PC, con su página de 1995
  const pagina = lienzo(512, 400, (c) => { c.fillStyle = "#c0c0c0"; c.fillRect(0, 0, 512, 400); c.fillStyle = "#3c1f9c"; c.fillRect(0, 0, 512, 34); c.fillStyle = "#ff9a2e"; c.beginPath(); c.arc(150, 110, 42, 0, 7); c.fill(); c.strokeStyle = "#111"; c.lineWidth = 7; c.beginPath(); c.moveTo(88, 138); c.lineTo(216, 84); c.stroke(); c.fillStyle = "#1a1ae0"; c.font = "700 58px monospace"; c.fillText("NÉBULA", 226, 132); c.fillStyle = "#111"; c.textAlign = "center"; c.font = "700 50px 'Times New Roman',serif"; c.fillText("Faltan 10", 256, 228); c.fillStyle = "#e23a2e"; c.fillRect(150, 282, 212, 62); c.fillStyle = "#fff"; c.font = "700 32px 'Times New Roman',serif"; c.fillText("Haz clic", 256, 324); });
  K.en({ p: [1.42, MY + 0.05, MZ - 0.05], r: [0, -0.16, 0] }, () => {
    K.mas(bloque(0.92, 0.12, 0.6, { r: 0.025 }), COL.beis, { p: [0, 0.06, 0] }); K.mas(bloque(0.26, 0.03, 0.02, { r: 0.008 }), COL.tinta, { p: [0.24, 0.07, 0.3] }); K.mas(bloque(0.05, 0.03, 0.02, { r: 0.01 }), COL.coral, { p: [-0.34, 0.07, 0.3] });
    K.mas(bloque(0.72, 0.62, 0.5, { cono: -0.05, conoZ: 0.04, panza: 0.05, r: 0.07 }), COL.beis2, { p: [0, 0.53, -0.12] }); K.mas(bloque(0.9, 0.74, 0.16, { cono: -0.03, r: 0.06 }), COL.beis, { p: [0, 0.54, 0.14] }); K.mas(bloque(0.7, 0.54, 0.03, { r: 0.03 }), "#123f49", { p: [0, 0.57, 0.215] }); K.mas(plancha(0.64, 0.49, 1, 1), "#ffffff", { p: [0, 0.57, 0.24] }, { m: materia({ mapa: pagina, propia: 1 }) });
    for (const [i, c] of [COL.turquesa, COL.mostaza, COL.coral].entries()) K.mas(bloque(0.04, 0.03, 0.02, { r: 0.01 }), c, { p: [0.24 + i * 0.06, 0.225, 0.23] });
  });
  K.en({ p: [1.34, MY + 0.06, MZ + 0.34], r: [0.08, -0.05, 0] }, () => { K.mas(bloque(0.86, 0.05, 0.2, { r: 0.02 }), COL.beis, {}); K.junto(() => { for (let a = 0; a < 3; a++) for (let b = 0; b < 11; b++) K.mas(bloque(0.062, 0.03, 0.05, { cono: 0.1, r: 0.01 }), (b * 7 + a) % 13 === 0 ? COL.coral : "#fffaf0", { p: [-0.37 + b * 0.074, 0.035, -0.06 + a * 0.06] }); }); });
  // lámpara de lava, cactus, teléfono, vaso de lápices, discos
  K.en({ p: [0.36, MY + 0.03, MZ - 0.16] }, () => { K.mas(turned([[0, 0], [0.12, 0], [0.13, 0.02], [0.075, 0.18], [0.085, 0.2], [0, 0.2]], 20), COL.mostaza); K.mas(turned([[0, 0.6], [0.066, 0.6], [0.045, 0.7], [0, 0.71]], 18), COL.mostaza); Q.en({ p: [0.36, MY + 0.03, MZ - 0.16] }, () => Q.mas(turned([[0.08, 0.2], [0.104, 0.33], [0.09, 0.48], [0.064, 0.6]], 20), "#ff9d8c")); });
  const gotas = [0, 1, 2].map((i) => { const c = new Cajon(luz, 0); c.mas(new THREE.SphereGeometry(0.045 - i * 0.008, 12, 10), "#e3352f"); const o = c.hecho(false); o.userData.f = i; g.add(o); return o; });
  K.en({ p: [2.42, MY + 0.03, MZ - 0.14] }, () => { K.mas(rcyl(0.09, 0.12, 0.17, 0.02, 16), COL.coral); K.junto(() => { K.mas(bloque(0.16, 0.36, 0.15, { panza: 0.12, r: 0.07 }), COL.verde, { p: [0, 0.34, 0] }); K.mas(tube([[0.06, 0.3, 0], [0.16, 0.31, 0], [0.17, 0.43, 0]], 0.042, 10, 10), COL.verde); K.mas(tube([[-0.06, 0.24, 0], [-0.15, 0.25, 0], [-0.16, 0.35, 0]], 0.038, 10, 10), COL.verde); }); K.mas(new THREE.SphereGeometry(0.045, 12, 8), COL.rosa, { p: [0, 0.55, 0] }); });
  K.en({ p: [2.86, MY + 0.04, MZ + 0.1], r: [0, -0.35, 0] }, () => { K.mas(bloque(0.34, 0.09, 0.3, { conoZ: 0.12, cono: 0.08, r: 0.03 }), COL.morado, { p: [0, 0.045, 0] }); K.junto(() => { K.mas(bloque(0.4, 0.06, 0.09, { panza: -0.1, r: 0.028 }), COL.coral, { p: [0, 0.15, -0.06] }); for (const q of [-0.15, 0.15]) K.mas(bloque(0.1, 0.07, 0.11, { r: 0.03 }), COL.coral, { p: [q, 0.12, -0.06] }); }); });
  K.en({ p: [0.02, MY + 0.03, MZ + 0.12] }, () => { const c = [COL.azul, COL.mostaza, COL.crema, COL.coral, COL.turquesa]; for (let i = 0; i < 5; i++) K.mas(bloque(0.3, 0.045, 0.26, { r: 0.01 }), c[i], { p: [Math.sin(i * 2.1) * 0.014, 0.03 + i * 0.048, 0], r: [0, Math.sin(i * 1.7) * 0.16, 0] }); });
  // silla, dispensador de agua, papelera y una planta que nadie riega
  K.en({ p: [1.72, 0, 1.02], r: [0, 0.35, 0] }, () => { K.mas(bloque(0.56, 0.12, 0.52, { r: 0.05 }), COL.coral, { p: [0, 0.5, 0] }); K.mas(bloque(0.52, 0.56, 0.1, { r: 0.05, cono: 0.06 }), COL.coral, { p: [0, 0.94, 0.27] }); K.mas(tube([[0, 0.46, 0.12], [0, 0.5, 0.34], [0, 0.8, 0.34]], 0.03, 10, 8), COL.morado2); K.mas(rcyl(0.04, 0.045, 0.36, 0.01, 12), COL.morado2, { p: [0, 0.1, 0] }); for (let i = 0; i < 5; i++) { const a = i * 1.257; K.mas(tube([[0, 0.14, 0], [Math.cos(a) * 0.3, 0.07, Math.sin(a) * 0.3]], 0.026, 4, 8), COL.morado2); K.mas(new THREE.SphereGeometry(0.045, 10, 8), COL.tinta, { p: [Math.cos(a) * 0.31, 0.045, Math.sin(a) * 0.31] }); } });
  K.en({ p: [-2.1, 0, -0.95] }, () => { K.mas(bloque(0.5, 1.02, 0.46, { r: 0.05 }), COL.crema, { p: [0, 0.52, 0] }); K.mas(bloque(0.36, 0.2, 0.06, { r: 0.03 }), COL.lila, { p: [0, 0.74, 0.22] }); for (const [x, c] of [[-0.08, COL.azul], [0.08, COL.coral]] as [number, string][]) K.mas(bloque(0.05, 0.09, 0.07, { r: 0.015 }), c, { p: [x, 0.76, 0.27] }); K.mas(turned([[0, 0], [0.08, 0], [0.1, 0.08], [0.21, 0.16], [0.21, 0.5], [0.16, 0.57], [0, 0.58]], 24), "#7fd4f5", { p: [0, 1.03, 0] }); });
  K.en({ p: [-1.95, 0, 1.0] }, () => { K.mas(turned([[0, 0], [0.16, 0], [0.22, 0.44], [0.24, 0.44], [0.24, 0.47], [0.2, 0.47], [0.2, 0.42], [0, 0.42]], 20), COL.azul); for (const [x, q, z] of [[0, 0.46, 0], [0.09, 0.44, 0.07], [-0.08, 0.45, 0.05]]) K.mas(new THREE.IcosahedronGeometry(0.1, 0), "#fffaf0", { p: [x, q, z], r: [x * 9, q, z * 9] }); K.mas(new THREE.IcosahedronGeometry(0.09, 0), "#fffaf0", { p: [0.46, 0.08, 0.2] }); });
  K.en({ p: [-3.02, 0, 0.2] }, () => { K.mas(turned([[0, 0], [0.2, 0], [0.27, 0.42], [0.3, 0.42], [0.3, 0.5], [0, 0.5]], 20), COL.mostaza); K.junto(() => { for (let i = 0; i < 11; i++) { const a = i * 2.4, e = 0.55 + (i % 4) * 0.16, q = new THREE.SphereGeometry(1, 10, 6); q.scale(0.13, 0.44 + (i % 3) * 0.06, 0.026); q.translate(0, 0.4, 0); K.mas(q, i % 2 ? COL.verde : COL.verde2, { p: [0, 0.46, 0], r: [Math.cos(a) * e, a, Math.sin(a) * e] }); } }); });

  g.add(K.hecho(), F.hecho(false), Q.hecho(false));
  const sol = new THREE.DirectionalLight("#fff", 1); sol.position.set(3.4, y + 6.4, 7.2); sol.target.position.set(0, y + 0.9, -0.2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -4.8, right: 4.8, top: 4, bottom: -4, near: 1, far: 16 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02; s.add(sol, sol.target);
  const haciaSol = sol.position.clone().sub(sol.target.position).normalize();

  // ---- la gente, asomada como en el juego
  const E = 1.6, gg = new THREE.Group(); gg.scale.setScalar(E); gg.position.set(0, y + AT + 0.05 - (TABIQUE.y + 0.034) * E, ZT - TABIQUE.z * E); planos.add(gg);
  const gente = { wes: new Persona("wes", { planos: gg }, 640), dot: new Persona("dot", { planos: gg }, 640), kraus: new Persona("kraus", { planos: gg }, 640) }, sitio = { wes: -0.52, dot: 0.3, kraus: 1.5 };
  const todos = Object.entries(gente) as [keyof typeof gente, Persona][]; for (const [n, p] of todos) { p.ya(sitio[n]); p.animo("alegre"); }
  let suelta = 0; const cerca = new THREE.Vector3();
  return {
    y, s, sombra: true,
    llega() { suelta = 3.2; gente.kraus.gesto("brazos"); gente.wes.gesto("senala"); gente.kraus.animo("risa"); },
    saluda(si) { if (si) { suelta = 0.3; gente.kraus.gesto("brazos"); } },
    toca(dt, t) {
      if (suelta > 0 && (suelta -= dt) <= 0) { gente.kraus.gesto(""); gente.wes.gesto(""); gente.kraus.animo("alegre"); }
      for (const [, p] of todos) p.toca(dt, t); for (const o of gotas) { const f = o.userData.f as number, k = (t * 0.06 + f * 0.33) % 1, a = 0.27 + 0.3 * (k < 0.5 ? k * 2 : 2 - k * 2); o.position.set(0.36 + Math.sin(t * 0.3 + f) * 0.026, MY + 0.03 + a, MZ - 0.13 + Math.cos(t * 0.23 + f) * 0.02); }
    },
    pinta(cam, caja, pxu) {
      const u = L.m.uniforms; LUZ.uSol.value.copy(haciaSol); LUZ.uZ.value.set(cerca.set(0, y + 1.4, Z1).applyMatrix4(cam.matrixWorldInverse).z * -1 - 1, 1); u.ancho.value = Math.min(4.6, Math.max(1.2, pxu * 0.0165)); u.pulso.value = 0.6;
      L.render(s, cam, { planos, caja });
    },
  };
}
