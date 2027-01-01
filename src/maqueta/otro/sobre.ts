// El sobre de Hannover: un rincón de la mesa de Sam, con la factura del primer día y tres monedas que la cierran.
import * as THREE from "three";
import { plate, rbox, rcyl, rnd, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Shot } from "../game/contracts";
import { V } from "../game/camera";
import { taller } from "../set/taller";

export interface Sobre { scene: THREE.Scene; planos: [Shot, Shot]; /** Deja caer la moneda i; k va de 0 a 1. */ moneda(i: number, k: number): void; update(dt: number, t: number): void; dispose(): void }

export function sobre(env: THREE.Texture | null): Sobre {
  const scene = new THREE.Scene(), t = taller(), { k, dyn, mat, image } = t; scene.environment = env; scene.environmentIntensity = 0.16; scene.background = new THREE.Color("#0c0808");
  const veta = T.wood(); veta.wrapS = veta.wrapT = THREE.RepeatWrapping; veta.repeat.set(1.6, 1.2);
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 2.4), new THREE.MeshStandardMaterial({ map: veta, color: "#b07a4c", bumpMap: veta, bumpScale: 0.6, roughness: 0.5 })); mesa.position.y = -0.04; mesa.receiveShadow = true; dyn.add(mesa);

  // la factura del primer día: lo que faltaba, rodeado en rojo
  image(T.canvasTex(620, 800, (c) => {
    c.fillStyle = "#f3ead2"; c.fillRect(0, 0, 620, 800); c.fillStyle = "#2c2a33"; c.textBaseline = "middle"; c.font = `800 46px ${T.SERIF}`; c.fillText("Factura", 48, 80); c.font = `600 27px ${T.MONO}`; c.fillText("Agosto de 1986", 48, 134); c.strokeStyle = "#b3a688"; c.lineWidth = 2;
    ["Facturado   $2387.50", "Pagado      $2386.75"].forEach((l, i) => { c.font = `600 34px ${T.MONO}`; c.fillText(l, 48, 232 + i * 78); c.beginPath(); c.moveTo(48, 268 + i * 78); c.lineTo(572, 268 + i * 78); c.stroke(); });
    c.font = `600 34px ${T.MONO}`; c.fillText("Falta       $   0.75", 48, 404); c.strokeStyle = "#c22c1f"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= 44; i++) { const a = -2.4 + (i / 44) * 6.7, r = 1 + i * 0.0022; c.lineTo(432 + Math.cos(a) * 142 * r, 402 + Math.sin(a) * 48 * r); } c.stroke();
    c.fillStyle = "#c9bd9f"; for (let i = 0; i < 4; i++) c.fillRect(48, 630 + i * 36, 330 + ((i * 97) % 170), 10);
  }), 0.62, 0.8, [0.36, 0.003, -0.02], [-Math.PI / 2, 0, -0.14]);

  // el sobre, abierto por arriba y con el matasellos
  const papel = T.canvasTex(1024, 660, (c) => {
    c.fillStyle = "#e9ddc0"; c.fillRect(0, 0, 1024, 660); c.globalAlpha = 0.05; for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? "#5a3a14" : "#fff"; c.fillRect(rnd(0, 1024), rnd(0, 660), rnd(2, 26), 1.5); } c.globalAlpha = 1;
    for (let i = 0, n = 26; i < n; i++) { c.fillStyle = ["#b9382c", "#e9ddc0", "#2f5f93", "#e9ddc0"][i % 4]; for (const y of [0, 628]) { c.beginPath(); c.moveTo((i * 1024) / n, y); c.lineTo(((i + 1) * 1024) / n, y); c.lineTo(((i + 1) * 1024) / n - 16, y + 32); c.lineTo((i * 1024) / n - 16, y + 32); c.fill(); } }
    // sello: la torre del ayuntamiento, con su borde dentado
    c.save(); c.translate(842, 158); c.rotate(0.03); c.fillStyle = "#fbf5e6"; c.fillRect(-84, -98, 168, 196); c.fillStyle = "#e9ddc0"; for (let i = 0; i <= 9; i++) for (const s of [-1, 1]) { c.beginPath(); c.arc(-84 + i * 18.7, s * 98, 6.5, 0, 7); c.fill(); } for (let i = 0; i <= 11; i++) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 84, -98 + i * 17.8, 6.5, 0, 7); c.fill(); }
    c.fillStyle = "#3f7a6c"; c.fillRect(-68, -82, 136, 164); c.fillStyle = "#f0d99a"; c.beginPath(); c.arc(34, -44, 20, 0, 7); c.fill(); c.fillStyle = "#1f3d3a"; c.beginPath(); c.moveTo(-58, 58); c.lineTo(-58, 6); c.lineTo(-24, 6); c.lineTo(-24, -14); c.quadraticCurveTo(-24, -52, -4, -58); c.lineTo(-4, -74); c.lineTo(4, -74); c.lineTo(4, -58); c.quadraticCurveTo(24, -52, 24, -14); c.lineTo(24, 6); c.lineTo(58, 6); c.lineTo(58, 58); c.fill(); c.fillStyle = "#f0d99a"; for (const x of [-46, -34, 34, 46]) for (const y of [18, 36]) c.fillRect(x - 3, y, 7, 11); for (const x of [-10, 4]) c.fillRect(x, 20, 7, 14);
    c.fillStyle = "#fbf5e6"; c.font = `800 25px ${T.SERIF}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText("80", -60, -62); c.restore();
    // matasellos
    c.save(); c.translate(704, 176); c.rotate(-0.12); c.strokeStyle = c.fillStyle = "rgba(34,30,44,.82)"; c.lineWidth = 6; for (const r of [84, 56]) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 21px ${T.MONO}`; c.fillText("9.6.87", 0, 0); [..."HANNOVER"].forEach((l, i) => { const a = -Math.PI / 2 + (i - 3.5) * 0.34; c.save(); c.translate(Math.cos(a) * 70, Math.sin(a) * 70); c.rotate(a + Math.PI / 2); c.fillText(l, 0, 0); c.restore(); }); for (let i = 0; i < 5; i++) { c.beginPath(); for (let x = 0; x <= 190; x += 10) c.lineTo(94 + x, -42 + i * 21 + Math.sin(x * 0.06 + i * 0.4) * 5); c.stroke(); } c.restore();
    c.fillStyle = "#26335c"; c.textAlign = "left"; c.font = `italic 600 50px ${T.SERIF}`; ["Sam, el astrónomo", "Laboratorio de Berkeley", "California"].forEach((l, i) => c.fillText(l, 110, 372 + i * 72));
  });
  const sob = new THREE.Group(); dyn.add(sob); { const cu = new THREE.Mesh(rbox(0.86, 0.012, 0.55, 0.005), new THREE.MeshStandardMaterial({ color: "#dccfae", roughness: 0.9 })); cu.castShadow = cu.receiveShadow = true; cu.position.y = 0.008; sob.add(cu); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.545), new THREE.MeshStandardMaterial({ map: papel, roughness: 0.88 })); f.rotation.x = -Math.PI / 2; f.position.y = 0.0146; f.receiveShadow = true; sob.add(f);
    const so = new THREE.Mesh(plate([[-0.42, 0], [0.42, 0], [0.06, 0.2], [-0.06, 0.2]].map(([x, y]) => [x, y] as [number, number]), 0.003, 0.0008), new THREE.MeshStandardMaterial({ color: "#d2c39f", roughness: 0.9, side: THREE.DoubleSide })); so.position.set(0, 0.012, -0.274); so.rotation.x = -Math.PI / 2 + 0.34; so.castShadow = so.receiveShadow = true; sob.add(so); } sob.position.set(-0.42, 0, -0.06); sob.rotation.y = 0.17;

  // lo de siempre de Sam: la taza, el lápiz con el que rodeó la resta
  t.mug([-0.86, 0, -0.62], "#2f4f76"); k.at({ p: [0.86, 0.018, 0.24], r: [0, 0.9, 0] }, () => { k.add(rcyl(0.016, 0.016, 0.42, 0.003, 6), mat.pintura, "#c22c1f", { p: [0, 0, -0.2], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.015, 0.003, 0.06, 0.001, 6), mat.madera, "#e3c08c", { p: [0, 0, 0.22], r: [Math.PI / 2, 0, 0] }); k.add(rcyl(0.0165, 0.0165, 0.05, 0.002, 14), mat.metal, "#c9a24a", { p: [0, 0, -0.25], r: [Math.PI / 2, 0, 0] }); });
  // caen en fila justo debajo de lo que faltaba, sin tapar ninguna cifra
  const en = (px: number, py: number): V3 => { const x = (px - 310) / 1000, y = (400 - py) / 1000, c = Math.cos(-0.14), s = Math.sin(-0.14); return [0.36 + x * c - y * s, 0.01, -0.02 - (x * s + y * c)]; }, ruta: V3[] = [en(262, 528), en(392, 538), en(520, 526)];
  const cara = T.canvasTex(256, 256, (c) => { const g = c.createRadialGradient(100, 90, 20, 128, 128, 128); g.addColorStop(0, "#f2eee2"); g.addColorStop(1, "#a9a496"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); c.strokeStyle = "#77725f"; c.lineWidth = 7; c.beginPath(); c.arc(128, 128, 110, 0, 7); c.stroke(); c.fillStyle = "#4d4a40"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 124px ${T.SERIF}`; c.fillText("25", 128, 124); c.font = `800 24px ${T.SERIF}`; c.fillText("CENTAVOS", 128, 198); });
  const mon = ruta.map((p, i) => { const g = new THREE.Group(), b = new THREE.Mesh(rcyl(0.058, 0.058, 0.011, 0.003, 40), new THREE.MeshStandardMaterial({ color: "#c9c4b6", metalness: 0.85, roughness: 0.34 })), f = new THREE.Mesh(new THREE.CircleGeometry(0.0545, 36), new THREE.MeshStandardMaterial({ map: cara, metalness: 0.35, roughness: 0.42 })); b.castShadow = b.receiveShadow = true; f.rotation.x = -Math.PI / 2; f.position.y = 0.0114; g.add(b, f); g.visible = false; g.position.set(...p); g.rotation.y = [0.3, -0.5, 1.1][i]; dyn.add(g); return g; });

  const lam = new THREE.SpotLight("#ffc98a", 9, 7, 0.62, 0.9, 0.9); lam.position.set(-1.5, 2.1, 0.5); lam.target.position.set(0.05, 0, -0.1); lam.castShadow = true; lam.shadow.mapSize.set(1024, 1024); lam.shadow.normalBias = 0.006; lam.shadow.bias = -0.0003; lam.shadow.radius = 4; scene.add(lam, lam.target); scene.add(new THREE.HemisphereLight("#8fa0d8", "#3a2012", 0.5)); const sol = new THREE.DirectionalLight("#ffe2b8", 0.9); sol.position.set(3, 4, 2); scene.add(sol);
  scene.add(k.build(), dyn);
  const S = (pos: V3, look: V3, fov: number): Shot => ({ pos: V(...pos), look: V(...look), fov, focus: V(...look), aperture: 0.6 });
  return {
    scene, planos: [S([-0.5, 1.75, 1.5], [-0.24, 0.02, -0.05], 30), S([0.22, 1.5, 1.05], [0.16, 0.02, -0.06], 30)],
    moneda(i, q) { const m = mon[i], p = ruta[i], e = 1 - q; m.visible = true; const rebota = q < 0.62 ? 1 - (q / 0.62) ** 2 : 0.13 * Math.sin(((q - 0.62) / 0.38) * Math.PI); m.position.set(p[0] - e * 0.16, p[1] + rebota * 0.5, p[2] + e * 0.1); m.rotation.set(q < 0.62 ? (1 - q / 0.62) * 5 : rebota * 1.6, [0.3, -0.5, 1.1][i] + e * 2, 0); },
    update() {},
    dispose() { scene.traverse((o) => { if ((o as THREE.Light).isLight) (o as THREE.Light).dispose(); const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture && v !== env) v.dispose(); x.dispose(); } }); },
  };
}
