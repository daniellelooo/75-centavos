// El piso de Medianoche, hecho con la consola del juego: el cuarto se pinta en una imagen chiquita con la cámara del edificio,
// pasa a color de 15 bits con tramado y se amplía en cuadros enteros, con su profundidad para que losas y pilares lo tapen.
import "@fontsource/play/700.css"; import "@fontsource/vt323";
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { G } from "../../poligono/motor/base";
import { Persona } from "../../poligono/motor/gente";
import { cuadro } from "../../poligono/motor/obra";
import { armaPila } from "../../poligono/motor/pintura";
import { ELENCO } from "../../poligono/motor/vestuario";
import { arbolito, cajon, carton, crt, extintor, fluorescente, guirnalda, lampara, mesa, rack, silla, teclado, telefono } from "../../poligono/mundo/cosas";
import { Cuarto, type DefCuarto } from "../../poligono/mundo/cuarto";
import { D, H, W, X0, X1, Z0, Z1 } from "../medidas";
import type { Piso } from "./piso";

const L = { amb: 0, fluo: 1, emer: 2, pant: 3, nav: 4, nav2: 5, lamp: 6, pilo: 7 } as const, FRASE = ["¿Y si a las doce el banco", "cree que es 1900?"];

const CUARTO: DefCuarto = {
  id: "portada", nombre: "Banco Cafetero del Sur", reflejo: true, limite: [X0, Z0, X1, Z1], rim: [0.1, 0.2, 0.2], camaras: [], niebla: [[0, 0, 0], 900, 1000, 0],
  grupos: [[[0.3, 0.5, 0.56], 1], [[0.86, 1, 0.88], 1], [[1, 0.2, 0.1], 0], [[0.24, 1, 0.62], 1], [[1, 0.44, 0.2], 1], [[0.3, 0.72, 1], 1], [[1, 0.72, 0.36], 1], [[1, 0.6, 0.3], 1]],
  arma(o) {
    o.luz(L.amb, [0, 2, 0], 0.62, 99, { libre: true }); o.piso(X0, Z0, X1, Z1, { t: "baldosa", b: 0.34, c: "#c6d6cc" }, 0.014); o.cielo(X0, Z0, X1, Z1, H - 0.01, { t: "techo", e: 1.2, c: "#a9bdb4" });
    const arr = { t: "pared", c: "#a9b79a", c2: "#b9c2a2", seg: 0.45 }, aba = { t: "bloque", c: "#3f8f8a", c2: "#235f60", seg: 0.45 }, filo = { c: "#e0b24a", seg: 1, s: false };
    for (const [a, b, c, d] of [[X0, Z0 + 0.015, X1, Z0 + 0.015], [X0 + 0.005, Z1 - 1.75, X0 + 0.005, Z0]]) { o.muro(a, b, c, d, 0, 1.12, aba); o.muro(a, b, c, d, 1.12, 1.17, filo); o.muro(a, b, c, d, 1.17, H, arr); }
    o.caja(X0 - 0.12, 0, Z0 + (D - 1.75) / 2, 0.235, H, D - 1.75, { t: "metal", c: "#2c5a5e" }); o.caja(X0 - 0.12, 2.25, Z1 - 0.875, 0.235, H - 2.25, 1.74, { t: "metal", c: "#2c5a5e" }); o.caja(X0 + 0.02, 0, Z1 - 1.75, 0.06, 2.25, 0.08, filo); o.caja(X0 + 0.02, 2.25, Z1 - 0.9, 0.06, 0.07, 1.78, filo);
    o.caja(0, 2.72, Z0 + 0.5, W - 0.3, 0.05, 0.3, { t: "rejilla", c: "#8fa39b", e: 0.6 }); for (const x of [-3, -1, 1, 3]) o.caja(x, 2.77, Z0 + 0.5, 0.03, 0.33, 0.03, { c: "#5d6b66", s: false });
    // el computador grande
    for (const [i, t] of (["cinta", "luces", "cinta", "luces"] as const).entries()) rack(o, -3.1 + i * 0.89, Z0 + 0.45, 0, t, L.pant, i % 2 ? "#2a7279" : undefined); for (const x of [-2.9, -1.2]) o.luz(L.pant, [x, 1.1, -0.9], 0.34, 2.6);
    guirnalda(o, [[-3.5, 2.45, Z0 + 0.86], [-1.7, 2.5, Z0 + 0.86], [0.1, 2.45, Z0 + 0.7], [1.9, 2.55, Z0 + 0.1], [3.55, 2.5, Z0 + 0.1]], 7, [L.nav, L.nav2], 0.17); for (const [x, g] of [[-2.8, L.nav], [-1, L.nav2], [0.9, L.nav], [2.8, L.nav2]] as const) o.luz(g, [x, 2.1, -1.2], 0.55, 2.5);
    // el reloj de números rojos
    o.caja(1.5, 1.52, Z0 + 0.06, 1.5, 0.66, 0.1, { c: "#1d2427", seg: 0.5 }); o.luz(L.pilo, [1.5, 1.7, Z0 + 0.7], 0.5, 1.8);
    // el terminal
    mesa(o, 0.95, -0.72, Math.PI, 1.7, 0.78); crt(o, 1.05, 0.765, -0.72, 0.08, { g: L.pant, e: 1.12 }); teclado(o, 1.03, 0.765, -0.42, 0.05); lampara(o, 0.32, 0.765, -0.66, 0.5, L.lamp); o.luz(L.lamp, [0.37, 1.02, -0.6], 1.35, 2.4); o.halo([0.34, 1.02, -0.62], 0.3, "#ffffff", L.lamp, 0.5); telefono(o, 1.6, 0.765, -0.66, -0.3); o.luz(L.pant, [1.05, 1.06, -0.1], 0.6, 2); silla(o, 0.35, 0.22, 2.5);
    // los monitores por revisar, el árbol y las cajas
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) crt(o, 2.35 + j * 0.5 + i * 0.25, i * 0.43, Z0 + 0.46 + (j % 2) * 0.06, ((i * 7 + j * 3) % 3 - 1) * 0.1, { c: ["#d8cfb2", "#cfc9b6", "#e0d6b6"][(i + j) % 3], sello: true });
    cajon(o, 3.1, -0.55, -Math.PI / 2, 2); arbolito(o, 3.1, 1.32, -0.3, 1, [L.nav, L.nav2]); o.luz(L.nav, [2.7, 1.8, -0.1], 0.55, 2.2); carton(o, 3.1, 0, 0.75, 0.2, 0.62, 0.46, 0.54, "nebula"); carton(o, 3.15, 0.46, 0.78, -0.1, 0.5, 0.36, 0.44, "cajaBanco"); carton(o, -3.15, 0, -0.95, 0.1, 0.6, 0.45, 0.5, "nebula"); extintor(o, X0 + 0.14, 0.75, 0.1, Math.PI / 2);
    for (const x of [-2.1, 0.2, 2.5]) fluorescente(o, x, H - 0.02, 0.1, 0, L.fluo, 0.66, 5); for (const x of [-0.9, 1.5]) fluorescente(o, x, H - 0.02, 1.6, 0, L.fluo, 0.6, 5);
  },
};

const FIN = /* glsl */`
uniform sampler2D tI, tZ, tD; uniform vec3 caja, marco; uniform float cerca, golpe, sesgo;
void main() {
  vec2 q = gl_FragCoord.xy - caja.xy; ivec2 p = ivec2(floor(q / caja.z)), m = textureSize(tI, 0); if (p.x < 0 || p.y < 0 || p.x >= m.x || p.y >= m.y) discard;
  if (marco.z > 0.) { ivec2 a = ivec2(floor((q - marco.xy) / marco.z)), n = textureSize(tD, 0); if (a.x >= 0 && a.y >= 0 && a.x < n.x && a.y < n.y) { vec4 d = texelFetch(tD, a, 0); if (d.a > .5) { gl_FragDepth = cerca; gl_FragColor = vec4(d.rgb, 1.); return; } } }
  float z = texelFetch(tZ, p, 0).r; if (z >= 1.) discard; gl_FragDepth = z - sesgo;
  vec3 c = texelFetch(tI, p, 0).rgb; c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.16); c = clamp(c * golpe, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .42) * 1.06;
  int b[16] = int[16](-4, 0, -3, 1, 2, -2, 3, -1, -3, 1, -4, 0, 3, -1, 2, -2); vec3 n = floor(clamp(c * 255. + float(b[(p.x & 3) + (p.y & 3) * 4]) * 1.15 + 2., 0., 255.) / 8.); gl_FragColor = vec4(n / 31., 1.);
}`;

/** Un lienzo de puntos gordos. */
const puntos = (w: number, h: number) => { const e = document.createElement("canvas"); e.width = w; e.height = h; const t = new THREE.CanvasTexture(e); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; return { t, c: e.getContext("2d")!, w, h }; };

export async function poligono(r: THREE.WebGLRenderer, y: number): Promise<Piso> {
  await Promise.all(["700 20px Play", "20px VT323"].map((f) => document.fonts.load(f))); armaPila();
  const cuarto = new Cuarto(CUARTO), turno = () => new Promise<void>((ok) => requestAnimationFrame(() => ok())); for (const _ of cuarto.arma(5)) { void _; await turno(); }
  const s = cuarto.esc; s.position.y = y;
  const quien = async (k: string, x: number, z: number, giro: number) => { await turno(); const p = new Persona(ELENCO[k]); p.pon(x, z, giro); p.raiz.scale.multiplyScalar(1.3); cuarto.entra(p); return p.fija(); };
  const camilo = await quien("camilo", 0.1, 1.15, 0.05), beatriz = await quien("beatriz", -1.35, 1.0, 0.5), wilson = await quien("wilson", 2.15, 1.05, -0.25); camilo.gesto = "preocupado"; wilson.gesto = "alegre";

  const hora = puntos(168, 68), dice = puntos(186, 44); let dos = false, letras = -1;
  const pintaHora = () => { const { c } = hora; c.fillStyle = "#12080a"; c.fillRect(0, 0, 168, 68); c.textBaseline = "alphabetic"; c.textAlign = "center"; c.fillStyle = "#ff4a2e"; c.font = "62px VT323"; c.fillText(dos ? "23:41" : "23 41", 84, 41); c.fillStyle = "#ffb13d"; c.font = "30px VT323"; c.fillText("31/12/99", 84, 63); hora.t.needsUpdate = true; };
  const pintaDice = (n: number) => { const { c, w, h } = dice; c.clearRect(0, 0, w, h); if (n >= 0) { c.fillStyle = "#f4f0dc"; c.fillRect(1, 0, w - 2, h); c.fillRect(0, 1, w, h - 2); c.fillStyle = "#10265c"; c.fillRect(2, 2, w - 4, h - 4); c.fillStyle = "#1b3c86"; c.fillRect(2, 2, w - 4, 9); c.textBaseline = "alphabetic"; c.font = "16px VT323"; c.fillStyle = "#ffd94f"; c.fillText("Camilo", 8, 14); c.fillStyle = "#ffffff"; c.fillText(FRASE[0].slice(0, n), 8, 26); if (n > FRASE[0].length) c.fillText(FRASE[1].slice(0, n - FRASE[0].length), 8, 38); } dice.t.needsUpdate = true; };
  hora.t.minFilter = hora.t.magFilter = THREE.LinearFilter; const reloj = cuadro(hora.t, 1.4, 0.56, 1.25); reloj.position.set(1.5, 1.85, Z0 + 0.118); cuarto.pon(reloj); pintaHora(); pintaDice(-1);

  const rt = (z: boolean) => { const t = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); if (z) t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); return t; }, A = rt(true), B = rt(false);
  const u = { tI: { value: A.texture }, tZ: { value: A.depthTexture }, tD: { value: dice.t }, caja: { value: new THREE.Vector3() }, marco: { value: new THREE.Vector3() }, cerca: { value: 0 }, golpe: { value: 1 }, sesgo: { value: 0 } };
  const q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: u, depthFunc: THREE.LessEqualDepth, vertexShader: "void main(){gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: FIN })), c2 = new THREE.PerspectiveCamera(), recorte = new THREE.Matrix4(), v = new THREE.Vector3(), res = new THREE.Vector2(); c2.matrixAutoUpdate = false; c2.matrixWorldAutoUpdate = false;
  const caras: THREE.ShaderMaterial[] = []; for (const p of [camilo, beatriz, wilson]) p.raiz.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.uniforms?.tM && !caras.includes(m)) caras.push(m); });
  let desde = -1, cerca = false;
  return {
    y, s, sombra: false,
    llega() { desde = 0; cuarto.luz(L.fluo, 1, 0.3, 0.9); },
    saluda(si) { wilson.ponPose(si ? "saluda" : "quieto", si ? "risa" : "alegre"); },
    toca(dt, t) {
      G.uT.value = t; cuarto.toca(dt, t); for (const p of cuarto.gente) { p.paso2(dt, t); cuarto.alumbra(p, dt); } const a = Math.floor(t) % 2 === 0; if (a !== dos) { dos = a; pintaHora(); }
      if (desde >= 0) { desde += dt; const n = Math.min(FRASE.join("").length, Math.floor(Math.max(0, desde - 0.5) * 24)); camilo.hablando = desde > 0.5 && n < FRASE.join("").length; if (n !== letras) pintaDice(letras = n); }
      for (const m of caras) { const x = m.uniforms.tM.value as THREE.Texture; if (x.minFilter !== THREE.LinearMipmapLinearFilter) { x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.needsUpdate = true; } }
      beatriz.mira(camilo.cabeza(v.clone()));
    },
    pinta(cam, caja, pxu) {
      r.getDrawingBufferSize(res); cerca = pxu > 90 * r.getPixelRatio(); const k = Math.min(7, Math.max(2, Math.round(pxu / 50))), w = Math.ceil(caja.z / k), h = Math.ceil(caja.w / k); if (A.width !== w || A.height !== h) { A.setSize(w, h); B.setSize(w, h); }
      // el mismo encuadre del edificio, recortado a este piso
      const x0 = (caja.x / res.x) * 2 - 1, x1 = ((caja.x + w * k) / res.x) * 2 - 1, y0 = (caja.y / res.y) * 2 - 1, y1 = ((caja.y + h * k) / res.y) * 2 - 1, sx = 2 / (x1 - x0), sy = 2 / (y1 - y0);
      c2.projectionMatrix.multiplyMatrices(recorte.set(sx, 0, 0, (-(x0 + x1) * sx) / 2, 0, sy, 0, (-(y0 + y1) * sy) / 2, 0, 0, 1, 0, 0, 0, 0, 1), cam.projectionMatrix); c2.projectionMatrixInverse.copy(c2.projectionMatrix).invert(); c2.matrixWorld.copy(cam.matrixWorld); c2.matrixWorldInverse.copy(cam.matrixWorldInverse);
      G.uRes.value.set(w, h); cuarto.activa(G.uT.value); r.setClearColor("#000000", 1); G.uHayR.value = 0; G.uReflejo.value = null;
      if (cerca) { r.setRenderTarget(B); r.clear(); G.uEspejo.value = -1; cuarto.raiz.scale.y = -1; s.updateMatrixWorld(true); r.render(s, c2); cuarto.raiz.scale.y = 1; G.uEspejo.value = 1; s.updateMatrixWorld(true); G.uHayR.value = 1; G.uReflejo.value = B.texture; }
      r.setRenderTarget(A); r.clear(); r.render(s, c2); r.setRenderTarget(null);
      u.caja.value.set(caja.x, caja.y, k); const kd = Math.max(1, Math.round(pxu / 73)); v.set(0, y, 0).project(cam); const lejos = v.z; v.set(0, y, 0.2).project(cam); u.sesgo.value = (lejos - v.z) / 2; v.set(-1.15, y + 2.3, Z1 + 0.1).project(cam); u.cerca.value = v.z * 0.5 + 0.5; u.marco.value.set(Math.round(((v.x + 1) / 2) * res.x - caja.x - (dice.w * kd) / 2), Math.round(((v.y + 1) / 2) * res.y - caja.y), cerca && letras >= 0 ? kd : 0);
      const d = r.getPixelRatio(); r.setScissorTest(true); r.setScissor(caja.x / d, caja.y / d, caja.z / d, caja.w / d); q.render(r); r.setScissorTest(false);
    },
  };
}
