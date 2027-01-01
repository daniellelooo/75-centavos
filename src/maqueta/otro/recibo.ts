// El recibo: la factura del primer día, por fin saldada, con la foto del sótano sujeta con un clip y Byte dormido al lado.
import * as THREE from "three";
import { rbox, rcyl, rnd, tube, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Shot } from "../game/contracts";
import { V } from "../game/camera";
import type { Cuenta } from "../game/cuenta";
import { marcaDeSello, monedas, selloMadera } from "../set/objetos";
import { taller } from "../set/taller";
import { trio } from "../set/trasera";

export interface Recibo {
  scene: THREE.Scene; planos: { cerca: Shot; mesa: Shot; /** El papel solo, para guardarlo en vertical. */ imagen: Shot };
  /** La foto cae sobre el papel (0 a 1) y luego se va revelando (0 a 1). */
  cae(k: number): void; revela(k: number): void;
  /** El sello baja, marca y se va; `k` de 0 a 1, con el golpe en 0,45. */
  sella(k: number): void; firma(nombre: string): void; update(dt: number, t: number): void; dispose(): void;
}
/** Papel de 1000 x 1420 puntos; 1250 puntos por unidad. */
const PW = 1000, PH = 1420, U = 1250, W = PW / U, H = PH / U, GIRO = -0.028;
const en = (px: number, py: number, y = 0.012): V3 => { const x = (px - PW / 2) / U, z = (py - PH / 2) / U, c = Math.cos(-GIRO), s = Math.sin(-GIRO); return [x * c - z * s, y, x * s + z * c]; };

export function recibo(env: THREE.Texture | null, datos: Cuenta, foto: HTMLCanvasElement): Recibo {
  const scene = new THREE.Scene(), t = taller(), { k, dyn, mat } = t; scene.environment = env; scene.environmentIntensity = 0.16; scene.background = new THREE.Color("#0c0808");
  const veta = T.wood(); veta.wrapS = veta.wrapT = THREE.RepeatWrapping; veta.repeat.set(1.6, 1.2);
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 3), new THREE.MeshStandardMaterial({ map: veta, color: "#a8713f", bumpMap: veta, bumpScale: 0.6, roughness: 0.5 })); mesa.position.y = -0.04; mesa.receiveShadow = true; dyn.add(mesa);

  // ---------------------------------------------------------------- el papel
  let nombre = ""; const hoja = T.canvasTex(PW, PH, () => {});
  const pinta = (c: T.Ctx) => {
    const L = 74, R = PW - 74, tinta = "#2a2731", tenue = "#6d6455"; c.fillStyle = "#f3ead2"; c.fillRect(0, 0, PW, PH); c.globalAlpha = 0.05; for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? "#5a3a14" : "#fff"; c.fillRect((i * 373) % PW, (i * 211) % PH, 4 + ((i * 7) % 22), 1.5); } c.globalAlpha = 1;
    c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = tinta; c.font = `800 94px ${T.SERIF}`; c.fillText("Recibo", L - 3, 128); c.font = `600 38px ${T.MONO}`; c.fillText("N.º 0075", L, 226); c.fillStyle = tenue; c.font = `600 38px ${T.SERIF}`; ["Laboratorio", "de Berkeley,", "junio de 1987"].forEach((l, i) => c.fillText(l, L, 312 + i * 52));
    const raya = (y: number, g = 2) => { c.strokeStyle = "#b3a688"; c.lineWidth = g; c.beginPath(); c.moveTo(L, y); c.lineTo(R, y); c.stroke(); };
    const fila = (a: string, b: string, y: number) => { c.font = `500 38px ${T.MONO}`; c.fillStyle = tenue; c.textAlign = "left"; c.fillText(a, L, y); const w = c.measureText(a).width; c.font = `700 38px ${T.MONO}`; c.fillStyle = tinta; c.textAlign = "right"; c.fillText(b, R, y, R - L - w - 24); };
    let y = 556; raya(y - 46, 3); for (const [a, b] of datos.filas) { fila(a, b, y); y += 62; } raya(y - 20); y += 36; for (const [a, b] of datos.elegido) { fila(a, b, y); y += 62; } if (datos.elegido.length) { raya(y - 20); y += 36; }
    y += 14; c.textAlign = "left"; c.fillStyle = tinta; c.font = `800 62px ${T.SERIF}`; c.fillText("Falta", L, y); c.textAlign = "right"; c.font = `700 62px ${T.MONO}`; c.fillText("$0.00", R, y);
    // la firma, con pluma azul
    c.textAlign = "center"; c.strokeStyle = "#8d8168"; c.lineWidth = 2; c.beginPath(); c.moveTo(430, 1272); c.lineTo(R, 1272); c.stroke(); if (nombre) { c.save(); c.translate((430 + R) / 2, 1232); c.rotate(-0.035); c.fillStyle = "#26335c"; c.font = `italic 700 76px ${T.SERIF}`; c.fillText(nombre, 0, 0, R - 440); c.restore(); }
    c.fillStyle = tenue; c.font = `600 32px ${T.SERIF}`; c.fillText(datos.rango, (430 + R) / 2, 1304, R - 430); c.font = `500 30px ${T.MONO}`; c.fillText("75-centavos.vercel.app", PW / 2, 1374);
  };
  T.redraw(hoja, pinta);
  const papel = new THREE.Group(); papel.rotation.y = GIRO; dyn.add(papel);
  for (const [i, c] of [[0, "#cdbf9d"], [1, "#e6dbbd"]] as [number, string][]) { const b = new THREE.Mesh(rbox(W, 0.004, H, 0.001), new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })); b.position.set(i ? 0 : 0.012, 0.002 + i * 0.0042, i ? 0 : 0.008); b.rotation.y = i ? 0 : 0.016; b.castShadow = b.receiveShadow = true; papel.add(b); }
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.002, H - 0.002), new THREE.MeshStandardMaterial({ map: hoja, roughness: 0.93 })); cara.rotation.x = -Math.PI / 2; cara.position.y = 0.0088; cara.receiveShadow = true; papel.add(cara);

  // ---------------------------------------------------------------- la foto, con su clip
  const imagen = new THREE.CanvasTexture(foto); imagen.colorSpace = THREE.SRGBColorSpace; imagen.anisotropy = 8; const FW = 0.43, FH = 0.5, F = 0.376, rev = new THREE.MeshStandardMaterial({ map: imagen, emissiveMap: imagen, emissive: "#ffffff", emissiveIntensity: 0, color: "#1d1a14", roughness: 0.32 });
  const pol = new THREE.Group(), marco = new THREE.Mesh(rbox(FW, 0.006, FH, 0.002), new THREE.MeshStandardMaterial({ color: "#f6f1e4", roughness: 0.55 })), img = new THREE.Mesh(new THREE.PlaneGeometry(F, F), rev); marco.castShadow = marco.receiveShadow = true; marco.position.y = 0.003; img.rotation.x = -Math.PI / 2; img.position.set(0, 0.0066, -0.033); img.receiveShadow = true; pol.add(marco, img);
  { const pie = new THREE.Mesh(new THREE.PlaneGeometry(F, 0.062), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: T.canvasTex(760, 126, (c) => { c.clearRect(0, 0, 760, 126); c.fillStyle = "#26335c"; c.font = `italic 700 66px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("El sótano, 1987", 380, 66); }) })); pie.rotation.x = -Math.PI / 2; pie.position.set(0, 0.0068, 0.2); pol.add(pie); }
  const clip = new THREE.Mesh(tube([[0.022, 0, 0.075], [0.022, 0, -0.03], [0.011, 0, -0.045], [-0.011, 0, -0.045], [-0.022, 0, -0.03], [-0.022, 0, 0.09], [-0.011, 0, 0.105], [0.0, 0, 0.105], [0.011, 0, 0.092], [0.011, 0, -0.012], [0, 0, -0.024], [-0.011, 0, -0.012], [-0.011, 0, 0.06]].map(([x, y, z]) => [x, y, z] as V3), 0.0036, 72, 8), new THREE.MeshStandardMaterial({ color: "#c3c7cf", metalness: 0.9, roughness: 0.28 })); clip.castShadow = true; clip.position.set(-0.05, 0.0105, -FH / 2 + 0.008); pol.add(clip);
  const FOTO = en(738, 214); pol.rotation.y = -0.055; dyn.add(pol); pol.visible = false;

  // ---------------------------------------------------------------- el sello, las monedas y lo de siempre
  const marca = new THREE.Mesh(new THREE.PlaneGeometry(0.262, 0.084), new THREE.MeshStandardMaterial({ map: marcaDeSello("CUADRA", 600, 192), transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 })); marca.rotation.set(-Math.PI / 2, 0, 0.13); { const p = en(246, 1224, 0.0096); marca.position.set(...p); } marca.visible = false; dyn.add(marca);
  const est = selloMadera(mat); est.visible = false; est.rotation.y = 0.13; dyn.add(est);
  monedas(3).forEach((m, i) => { m.position.set(...([en(1022, 1180, 0.0088), en(1044, 1300, 0), en(1062, 1238, 0.0118)] as V3[])[i]); dyn.add(m); });
  t.mug([-0.92, 0, -0.42], "#2f4f76"); k.at({ p: [-0.62, 0.018, 0.1], r: [0, 0.34, 0] }, () => { k.add(rcyl(0.016, 0.016, 0.42, 0.003, 6), mat.pintura, "#c22c1f", { p: [0, 0, -0.2], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.015, 0.003, 0.06, 0.001, 6), mat.madera, "#e3c08c", { p: [0, 0, 0.22], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.0165, 0.0165, 0.05, 0.002, 14), mat.metal, "#c9a24a", { p: [0, 0, -0.25], r: [Math.PI / 2, 0, 0] }); });
  const { byte } = trio(); byte.cat.scale.multiplyScalar(1.5); byte.put({ p: [0.94, 0.0, 0.06], ry: 4.3, pose: "enroscado" }); byte.sigue(null); scene.add(byte.cat);

  const lam = new THREE.SpotLight("#ffcf96", 9.4, 8, 0.66, 0.9, 0.9); lam.position.set(-1.5, 2.3, -0.5); lam.target.position.set(0.1, 0, 0); lam.castShadow = true; lam.shadow.mapSize.set(2048, 2048); lam.shadow.normalBias = 0.005; lam.shadow.bias = -0.0003; lam.shadow.radius = 4; scene.add(lam, lam.target); scene.add(new THREE.HemisphereLight("#a9b6e0", "#3a2012", 0.62)); const sol = new THREE.DirectionalLight("#ffe2b8", 0.8); sol.position.set(3, 4, 2); scene.add(sol);
  scene.add(k.build(), dyn); void rnd;
  const S = (pos: V3, look: V3, fov: number, aperture = 0.35): Shot => ({ pos: V(...pos), look: V(...look), fov, focus: V(...look), aperture });
  return {
    scene, planos: { cerca: S([0.06, 1.7, 0.3], [0.08, 0.01, -0.28], 28, 0.5), mesa: S([-0.24, 2.9, 0.5], [-0.24, 0, 0.0], 25.4), imagen: S([0, 2.9, 0.36], [0, 0, -0.016], 26) },
    cae(q) { const e = (1 - q) ** 2; pol.visible = true; pol.position.set(FOTO[0] + e * 0.14, FOTO[1] + e * 0.55, FOTO[2] + e * 0.2); pol.rotation.set(e * 0.5, -0.055 - e * 0.5, -e * 0.3); },
    revela(q) { rev.color.set("#1d1a14").lerp(new THREE.Color("#ffffff"), q * q * (3 - 2 * q)); rev.emissiveIntensity = 0.2 * q; },
    sella(q) { const G = 0.45, p = en(246, 1224, 0.0096), alto = q < G ? 1 - (q / G) ** 2 : ((q - G) / (1 - G)) ** 2; est.visible = q > 0 && q < 1; est.position.set(p[0] - alto * 0.12, p[1] + alto * 0.95, p[2] + alto * 0.35); marca.visible = q >= G; },
    firma(n) { nombre = n; T.redraw(hoja, pinta); },
    update(dt, tt) { byte.update(dt, tt); },
    dispose() { scene.remove(byte.cat); byte.cat.scale.multiplyScalar(1 / 1.5); scene.traverse((o) => { if ((o as THREE.Light).isLight) (o as THREE.Light).dispose(); const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture && v !== env) v.dispose(); x.dispose(); } }); },
  };
}
