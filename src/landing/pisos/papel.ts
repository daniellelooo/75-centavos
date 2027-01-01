// El piso de Código Cuervo: su propio libro de papel, abierto en el suelo. Al llegar la cámara se cierra y se vuelve a
// levantar la biblioteca, con cada pieza en su bisagra. El libro vive a su tamaño y es la cámara la que se acomoda a él.
import "@fontsource/cabin/latin-700.css"; import "@fontsource/bowlby-one/latin-400.css";
import * as THREE from "three";
import { biblioteca } from "../../cuervo/escenas/biblioteca";
import { GENTE } from "../../cuervo/gente";
import { CAL, Carton } from "../../cuervo/papel/carton";
import { Muneco } from "../../cuervo/papel/muneco";
import { PAG } from "../../cuervo/papel/pliego";
import { DENSO, hoja, recorta, textura } from "../../cuervo/papel/tijera";
import { azar, caja, patron, plano, T, texto } from "../../cuervo/papel/tinta";
import { D, H, W, X0, Z0, Z1 } from "../medidas";
import type { Piso } from "./piso";

const E = 0.62, HOJAS = 0.4, TAPA = 0.09, Y0 = -HOJAS - TAPA, FRASE = "Me dijeron que era por un crucigrama.", CIERRA = 0.55, ABRE = 2;
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2), limita = (x: number) => Math.max(0, Math.min(1, x));

export async function papel(r: THREE.WebGLRenderer, y: number): Promise<Piso> {
  // Aquí el libro se ve a la tercera parte que en el juego: con la mitad de los puntos sobra.
  Object.assign(CAL, { nb: 6, nf: 9, tb: 4, tf: 6, mapa: 1024, techo: 256 }); DENSO.k = 0.5;
  await Promise.all(["700 20px Cabin", "400 20px 'Bowlby One'"].map((f) => document.fonts.load(f)));
  const c = new Carton(), s = new THREE.Scene(), lisa = (k: string) => { const b = hoja(4, 4), x = b.getContext("2d")!; x.fillStyle = k; x.fillRect(0, 0, 4, 4); return textura(b); }, n = (k: string) => Number(`0x${k.slice(1)}`);
  const bloque = (w: number, h: number, f: number, x: number, yy: number, z: number, k: string, tex?: THREE.Texture) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, f), c.material(tex ?? lisa(k), { papel: n(k), dorso: n(k), grano: tex ? 0 : 0.16 })); m.position.set(x, yy, z); m.layers.enable(1); s.add(m); return m; };
  const lamina = (w: number, h: number, b: HTMLCanvasElement) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), c.material(textura(b), { grano: 0.2 })); s.add(m); return m; };

  // El cuarto: tablas oscuras, pared de noche con estrellas recortadas y el tabique del ascensor.
  const w = W / E, d = D / E, h = H / E, k = 70, su = hoja(w * k, d * k), x = su.getContext("2d")!, q = azar(9);
  for (let j = 0, i = 0; j < su.height; i++) { const a = 62 + q() * 26; caja(x, 0, j, su.width, a, ["#2c3a6b", "#324277", "#283462", "#364780"][i % 4]!); x.save(); x.beginPath(); x.rect(0, j, su.width, a); x.clip(); x.globalAlpha = 0.5; x.fillStyle = patron(x, "seco", "#141d3c", 0, 1.3); x.fillRect(0, j, su.width, a); x.restore(); caja(x, 0, j + a - 2, su.width, 2, "#111935"); caja(x, q() * su.width, j, 2, a, "#111935"); j += a; }
  const piso = lamina(w, d, su); piso.rotation.x = -Math.PI / 2; piso.position.set(0, Y0 - 0.005, 0);
  const pa = hoja(w * k, h * k), z = pa.getContext("2d")!; caja(z, 0, 0, pa.width, pa.height, "#1f2f63"); z.fillStyle = patron(z, "puntos", "#3a5290", 0, 1.3); z.globalAlpha = 0.5; z.fillRect(0, 0, pa.width, pa.height); z.globalAlpha = 1;
  for (let i = 0; i < 46; i++) { const a = q() * pa.width, b = q() * pa.height * 0.86, e = 4 + q() * 8; plano(z, `M${a} ${b - e}L${a + e * 0.28} ${b - e * 0.28}L${a + e} ${b}L${a + e * 0.28} ${b + e * 0.28}L${a} ${b + e}L${a - e * 0.28} ${b + e * 0.28}L${a - e} ${b}L${a - e * 0.28} ${b - e * 0.28}Z`, i % 5 ? T.hielo : T.mostaza); }
  const arr = Y0 + h / 2; lamina(w, h, pa).position.set(0, arr, Z0 / E + 0.03);
  bloque(0.235 / E, h, (D - 1.75) / E, (X0 - 0.12) / E, arr, (Z0 + (D - 1.75) / 2) / E, "#2b3f7d"); bloque(0.235 / E, (H - 2.25) / E, 1.74 / E, (X0 - 0.12) / E, Y0 + (H - (H - 2.25) / 2) / E, (Z1 - 0.875) / E, "#2b3f7d");

  // El libro: tapas, lomo y los dos bloques de hojas.
  const canto = hoja(520, 40), y2 = canto.getContext("2d")!; caja(y2, 0, 0, 520, 40, "#dfe8f0"); for (let i = 2; i < 40; i += 3.4) caja(y2, 0, i, 520, 1, q() > 0.3 ? "#a9b8ca" : "#7d90a8"); const ct = textura(canto);
  for (const l of [-1, 1]) { bloque(PAG.w, HOJAS - 0.012, PAG.d, (l * PAG.w) / 2, -HOJAS / 2 - 0.006, 0, "#dfe8f0", ct); bloque(PAG.w + 0.2, TAPA, PAG.d + 0.36, l * (PAG.w / 2 + 0.1), -HOJAS - TAPA / 2, 0, "#2f4f94"); }
  const filo = new THREE.Mesh(new THREE.BoxGeometry(PAG.w, 0.012, PAG.d).translate(PAG.w / 2, 0, 0), c.material(undefined, { grano: 0 })); filo.layers.enable(1); filo.visible = false; s.add(filo);

  const { pl } = await biblioteca(c, { n: 6 }); s.add(pl.g);
  const iris = new Muneco(c, GENTE.iris).entra(pl, -0.75, 1.75, { dir: 1 }), penrose = new Muneco(c, GENTE.penrose).entra(pl, 1.75, 1.75, { dir: -1 }); iris.ojea(0.8, -0.2); penrose.ojea(-0.8, 0.2); iris.siente("normal");
  const globo = new THREE.Group(), lin = ["Me dijeron que era", "por un crucigrama."]; globo.add(c.malla(recorta([-176, -128, 176, 6], (g) => { plano(g, "M-166 -40C-172 -72 -170 -104 -158 -116C-80 -126 80 -126 158 -117C171 -100 172 -60 164 -40C120 -31 -20 -30 -62 -31C-74 -14 -88 -2 -106 4C-100 -10 -99 -22 -101 -32C-126 -33 -150 -34 -166 -40Z", T.nieve); lin.forEach((l, i) => texto(g, l, 0, -81 + i * 35, 33, T.tinta, { peso: 700 })); }, { k: 5, margen: 3.4, grosor: 0.03, papel: "#1b3163" }), { brillo: 0.5, grano: 0.04 }));
  globo.position.set(0.42, 2.52, 2.5); globo.visible = false; s.add(globo);

  c.pon({ dir: [-3.6, 8.2, 7.4], luz: 0xfff6ea, fuerza: 1.26, cielo: 0xb0c4e4, suelo: 0xc3cbe0, amb: 0.55, foco: 9.4 }); c.lampara(0, new THREE.Vector3(3.3, 0.9, 0.2), 0xff9d52, 0.7, 3.4);
  const hojaEn = (phi: number) => { pl.g.matrix.makeRotationZ(phi / 2); pl.g.matrixWorldNeedsUpdate = true; pl.abre(Math.PI - phi); filo.visible = phi > 0.01; filo.rotation.z = phi; }; hojaEn(0);

  const M = new THREE.Matrix4().makeTranslation(0, y - Y0 * E + 0.012, 0).multiply(new THREE.Matrix4().makeScale(E, E, E)), c2 = new THREE.PerspectiveCamera(), res = new THREE.Vector2(), vista = new THREE.Vector2(); c2.matrixAutoUpdate = c2.matrixWorldAutoUpdate = false; s.matrixWorldAutoUpdate = false; s.updateMatrixWorld(true);
  let desde = -1, cerca = false, resto = 0, letra = 0, turno = 14, hace = 0; const abierto = CIERRA + 0.12 + ABRE;
  return {
    y, s, sombra: false,
    llega() { desde = 0; letra = 0; globo.visible = false; iris.calla(); iris.posa("reposo"); penrose.posa("reposo"); },
    saluda(si) { if (desde < 0 || desde > abierto + 3) { iris.posa(si ? "alza" : "reposo"); iris.siente(si ? "alegre" : "normal"); penrose.posa(si ? "alza" : "reposo"); } },
    toca(dt0, t) {
      // Desde la calle se mueve a saltos, como el papel; de cerca, a cada cuadro.
      resto += dt0; if (!cerca && desde < 0 && resto < 0.08) return; const dt = Math.min(0.1, resto); resto = 0;
      if (desde >= 0 && desde < abierto + 3) {
        const antes = desde; desde += dt; if (antes < abierto) hojaEn(desde < CIERRA + 0.12 ? suave(limita(desde / CIERRA)) * 2.62 : 2.62 * (1 - suave(limita((desde - CIERRA - 0.12) / ABRE))));
        const a = desde - abierto - 0.1; if (a > 0) { if (!globo.visible) { globo.visible = true; iris.posa("explica"); } const u = Math.min(1, a / 0.34) - 1; globo.scale.setScalar(Math.max(0.001, 1 + 2.6 * u * u * u + 1.6 * u * u)); c.sucio = 2; const i = Math.floor(a * 17); if (i > letra && letra < FRASE.length) { letra = i; iris.silaba(FRASE[Math.min(i, FRASE.length - 1)]!); } }
        if (antes < abierto + 2.3 && desde >= abierto + 2.3) { iris.calla(); iris.posa("reposo"); penrose.posa("sirve"); penrose.siente("alegre"); hace = 2.6; }
      } else if (desde >= 0) { turno -= dt; if (turno < 0) { turno = 24 + Math.random() * 16; hace = 2.6; penrose.posa("sirve"); iris.posa("piensa"); } }
      if (hace > 0) { hace -= dt; if (hace <= 0) { penrose.posa("reposo"); iris.posa("reposo"); } }
      for (const f of pl.vivos) f(dt, t);
    },
    pinta(cam, marco, pxu) {
      r.getDrawingBufferSize(res); if (!res.equals(vista)) { vista.copy(res); c.mide(res.x, res.y); } const e = r.getPixelRatio(); cerca = pxu > 60 * e;
      c2.projectionMatrix.copy(cam.projectionMatrix); c2.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c2.matrixWorldInverse.multiplyMatrices(cam.matrixWorldInverse, M); c2.matrixWorld.copy(c2.matrixWorldInverse).invert(); s.updateMatrixWorld();
      c.sombras(r, s); c.penumbra(r, s, c2, marco); r.setScissorTest(true); r.setScissor(marco.x / e, marco.y / e, marco.z / e, marco.w / e); r.render(s, c2); r.setScissorTest(false);
    },
  };
}
