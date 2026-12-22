// El corcho: las pistas del acto, clavadas en orden y unidas con hilo rojo.
import * as THREE from "three";
import { rbox, rnd, tube, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Taller } from "./taller";

export const CORK: V3 = [-3.0, 2.12, -4.44];
const W = 0.74, H = 0.55;
const SITIOS: [number, number, number][] = [[-0.78, 0.33, 0.03], [0.0, 0.35, -0.025], [0.78, 0.32, 0.022], [0.42, -0.33, -0.03], [-0.42, -0.32, 0.026]];
const PAPEL = ["#fbf3df", "#f6e08f", "#dcebf0", "#f9e2cf", "#e4efd4"];
interface Clue { title: string; text: string }

function nota(c: Clue, i: number): THREE.CanvasTexture {
  return T.canvasTex(816, 600, (g) => {
    g.fillStyle = PAPEL[i % 5]; g.fillRect(0, 0, 816, 600);
    const s = g.createLinearGradient(0, 0, 816, 600); s.addColorStop(0, "rgba(255,255,255,.25)"); s.addColorStop(1, "rgba(120,80,30,.14)"); g.fillStyle = s; g.fillRect(0, 0, 816, 600);
    if (i % 2 === 0) { g.strokeStyle = "rgba(60,90,140,.2)"; g.lineWidth = 3; for (let y = 210; y < 590; y += 74) { g.beginPath(); g.moveTo(0, y); g.lineTo(816, y); g.stroke(); } }
    g.fillStyle = "#8c2a1e"; g.textBaseline = "alphabetic"; let px = 100; do { g.font = `800 ${px}px ${T.SERIF}`; px -= 3; } while (g.measureText(c.title).width > 716);
    g.fillText(c.title, 50, 172); g.fillStyle = "#2b2230";
    let fs = 74, lines: string[] = [];
    for (; fs > 32; fs -= 3) { g.font = `600 ${fs}px ${T.SERIF}`; lines = [""]; for (const w of c.text.split(" ")) { const q = lines[lines.length - 1]; if (g.measureText(`${q} ${w}`).width > 716) lines.push(w); else lines[lines.length - 1] = q ? `${q} ${w}` : w; } if (lines.length * fs * 1.24 < 380) break; }
    lines.forEach((l, j) => g.fillText(l, 50, 200 + fs + j * fs * 1.24));
  });
}

export function corcho({ k, mat, dyn, image }: Taller, act: number) {
  k.add(rbox(2.52, 1.48, 0.06, 0.02), mat.madera, "#6b4228", { p: CORK });
  image(T.canvasTex(768, 440, (c) => { c.fillStyle = "#b98452"; c.fillRect(0, 0, 768, 440); for (let i = 0; i < 9000; i++) { c.fillStyle = ["#8f6038", "#d8a673", "#7a4f2c"][i % 3]; c.globalAlpha = 0.45; c.fillRect(rnd(0, 768), rnd(0, 440), rnd(1, 5), rnd(1, 5)); } c.globalAlpha = 1; }), 2.38, 1.34, [CORK[0], CORK[1], -4.405]);
  // recortes viejos en las esquinas de abajo: los del acto anterior
  const viejo = (x: number, y: number, r: number, draw: (c: T.Ctx) => void, w = 0.24, h = 0.28) => { const m = image(T.canvasTex(240, 280, draw), w, h, [CORK[0] + x, CORK[1] + y, -4.395], [0, 0, r]); m.castShadow = true; };
  viejo(-1.02, -0.36, 0.08, (c) => { c.fillStyle = "#f5f0e4"; c.fillRect(0, 0, 240, 280); const g = c.createLinearGradient(0, 10, 0, 210); g.addColorStop(0, "#26344e"); g.addColorStop(1, "#c98a5a"); c.fillStyle = g; c.fillRect(14, 14, 212, 200); c.fillStyle = "#1c2330"; c.beginPath(); c.arc(120, 190, 62, Math.PI, 0); c.fill(); c.fillRect(58, 188, 124, 26); c.fillStyle = "#e9c98a"; c.fillRect(112, 130, 14, 60); });
  viejo(1.03, -0.36, -0.07, (c) => { c.fillStyle = act > 2 ? "#dfe9d6" : "#f0dc8a"; c.fillRect(0, 0, 240, 280); c.fillStyle = "#6b6458"; for (let i = 0; i < 8; i++) c.fillRect(24, 40 + i * 28, 90 + ((i * 47) % 90), 9); });

  const root = new THREE.Group(); dyn.add(root);
  const pinGeo = new THREE.SphereGeometry(0.03, 16, 12), pinMat = new THREE.MeshPhysicalMaterial({ color: "#c0261f", roughness: 0.2, clearcoat: 1 }), hilo = new THREE.MeshStandardMaterial({ color: "#c0261f", roughness: 0.7 });
  const notas = new Map<string, { m: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>; pin: THREE.Vector3; i: number; g: THREE.Group }>();
  let lit: string | null = null;
  const anims = new Set<(dt: number) => void>();
  const thread = (a: THREE.Vector3, b: THREE.Vector3) => { 
    // de una fila a otra pasa por detrás de los papeles, para no tachar el texto
    const z = Math.abs(a.y - b.y) > 0.3 ? -4.399 : -4.337, m = new THREE.Mesh(tube([[a.x, a.y, z], [(a.x + b.x) / 2, (a.y + b.y) / 2 - 0.012, z], [b.x, b.y, z]], 0.0075, 18, 6), hilo); m.castShadow = true; root.add(m); return m; };
  function add(c: Clue) {
    const i = notas.size % 5, [x, y, r] = SITIOS[i], tex = nota(c, i), geo = new THREE.PlaneGeometry(W, H, 6, 6), p = geo.getAttribute("position") as THREE.BufferAttribute;
    // el papel se despega un poco por abajo
    for (let j = 0; j < p.count; j++) { const v = 0.5 - p.getY(j) / H; p.setZ(j, v * v * 0.045 + Math.abs(p.getX(j) / W) * v * 0.02); } geo.computeVertexNormals();
    const g = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.06 }));
    m.castShadow = m.receiveShadow = true; g.add(m); const pin = new THREE.Mesh(pinGeo, pinMat); pin.position.set(0, H * 0.455, 0.04); pin.castShadow = true; g.add(pin);
    g.position.set(CORK[0] + x, CORK[1] + y, -4.392); g.rotation.z = r; root.add(g); g.updateMatrixWorld();
    const w = pin.getWorldPosition(new THREE.Vector3()), prev = [...notas.values()].find((n) => n.i === notas.size - 1);
    const n = { m, g, pin: w, i: notas.size }; notas.set(c.title, n); return { n, prev };
  }
  const clear = () => { for (const o of [...root.children]) { o.traverse((x) => { const m = x as THREE.Mesh; if (m.geometry && m.geometry !== pinGeo) m.geometry.dispose(); const q = m.material as THREE.MeshStandardMaterial; if (q?.map) { q.map.dispose(); q.dispose(); } }); root.remove(o); } notas.clear(); anims.clear(); lit = null; };
  return {
    set(list: Clue[]) { if (list.length === notas.size && list.every((c) => notas.has(c.title))) return; clear(); for (const c of list) { const { n, prev } = add(c); if (prev) thread(prev.pin, n.pin); } },
    pin(c: Clue): Promise<void> {
      if (notas.has(c.title)) return Promise.resolve();
      if (notas.size >= 5) clear();
      const { n, prev } = add(c), z = n.g.position.z, rz = n.g.rotation.z; let t = 0, str: THREE.Mesh | null = null;
      return new Promise((res) => { const f = (dt: number) => {
        t += dt; const a = Math.min(1, t / 0.26), b = Math.min(1, Math.max(0, t - 0.4) / 0.45), e = 1 - (1 - a) ** 3, golpe = t > 0.26 ? Math.exp(-(t - 0.26) * 9) * Math.sin((t - 0.26) * 38) * 0.05 : 0;
        n.g.position.z = z + (1 - e) * 1.1; n.g.scale.setScalar(1 + (1 - e) * 0.5); n.g.rotation.z = rz + (1 - e) * 0.5 + golpe;
        if (prev && b > 0) { str ??= thread(prev.pin, n.pin); const c0 = str.geometry.index!.count; str.geometry.setDrawRange(0, Math.floor((c0 * b) / 6) * 6); }
        if (t > 0.9) { anims.delete(f); res(); }
      }; f(0); anims.add(f); });
    },
    where: (title: string) => { const n = notas.get(title); return n ? n.g.position.clone() : null; },
    light(title: string | null) { lit = title; },
    update(dt: number, t: number) { for (const f of [...anims]) f(dt); for (const [k2, n] of notas) { const on = lit === k2, q = n.m.material, tgt = on ? 0.62 + Math.sin(t * 4) * 0.06 : 0.06; q.emissiveIntensity += (tgt - q.emissiveIntensity) * Math.min(1, dt * 8); q.color.setScalar(lit && !on ? 0.55 : 1); if (!anims.size) n.g.scale.setScalar(1 + (on ? 0.07 : 0)); n.g.position.z += anims.size ? 0 : ((on ? -4.33 : -4.392) - n.g.position.z) * Math.min(1, dt * 8); } },
    dispose() { clear(); pinGeo.dispose(); },
  };
}
