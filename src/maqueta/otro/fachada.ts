// El edificio de Hannover, de noche y con una sola ventana encendida. La misma maqueta en cinco noches distintas:
// agosto, la primera nevada, Nochevieja, febrero y el amanecer de la redada.
import * as THREE from "three";
import { plate, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Figure } from "../actors/figure";
import { taller } from "../set/taller";

export type Noche = "verano" | "nevada" | "nochevieja" | "ventisca" | "alba";
interface Aire { nieve: number; copos: number; viento: number; cielo: [string, string, string]; luna: [string, number]; hemi: [string, string, number]; placa: string; env: number }
const AIRE: Record<Noche, Aire> = {
  verano: { nieve: 0, copos: 0, viento: 0.2, cielo: ["#0a1028", "#31335e", "#1f2038"], luna: ["#8fa6ff", 3.4], hemi: ["#5a66b0", "#2a201c", 0.5], placa: "???", env: 0.1 },
  nevada: { nieve: 0.7, copos: 700, viento: 0.35, cielo: ["#0b142c", "#2c4468", "#1c2a42"], luna: ["#a9c6ff", 3.6], hemi: ["#6f8ccc", "#242026", 0.55], placa: "Alemania Occidental, noviembre de 1986", env: 0.1 },
  nochevieja: { nieve: 0.9, copos: 420, viento: 0.2, cielo: ["#090f26", "#2b3a66", "#1a2442"], luna: ["#a9c0ff", 3.2], hemi: ["#6a80c8", "#221e28", 0.5], placa: "Hannover, 31 de diciembre de 1986", env: 0.1 },
  ventisca: { nieve: 1, copos: 2600, viento: 1.5, cielo: ["#111a2c", "#40536e", "#26344a"], luna: ["#bcd2f4", 2.4], hemi: ["#8ba3cf", "#24222a", 0.66], placa: "Hannover, febrero de 1987", env: 0.12 },
  alba: { nieve: 0.5, copos: 0, viento: 0.15, cielo: ["#3a5484", "#e2a48c", "#4c5a78"], luna: ["#ffc2a0", 2.1], hemi: ["#93abdf", "#3a3038", 0.95], placa: "Hannover, marzo de 1987", env: 0.16 },
};
/** Su ventana: la buhardilla de la izquierda. */
export const VENTANA = new THREE.Vector3(-3.3, 10.45, 0.2);
const ALTO = 8.9, PISO = 2.8, BAJO = 3.3, FUGA = 1.95 / 3.2; // de la cornisa a la cubierta, y cuánto retrocede el faldón por metro

export interface Fachada {
  scene: THREE.Scene;
  /** La única luz de la fachada: 1 encendida, 0 apagada. */
  luz: number;
  /** Un cohete detrás de los tejados. */
  cohete(): void;
  /** El último tranvía, vacío. */
  tranvia(): void;
  update(dt: number, t: number): void;
  dispose(): void;
}

/** `el` es la figura que se ve por la ventana, siempre de espaldas. La escena no la tira: es de quien la trajo. */
export function fachada(noche: Noche, env: THREE.Texture | null, el: Figure | null = null): Fachada {
  const A = AIRE[noche], scene = new THREE.Scene(), tt = taller(), { k, dyn, mat, image, glow, bulb } = tt, nieva = A.nieve > 0;
  scene.environment = env; scene.environmentIntensity = A.env; scene.background = new THREE.Color(A.cielo[1]);

  // ---------------------------------------------------------------- la nieve se posa sola en todo lo que mira hacia arriba
  const nivel = { value: A.nieve };
  const nevado = <M extends THREE.MeshStandardMaterial>(m: M, calzada = false): M => {
    if (!nieva) return m;
    m.customProgramCacheKey = () => `nieve${calzada}`;
    m.onBeforeCompile = (s) => {
      s.uniforms.nivel = nivel;
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vNN,vNP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvNP=(modelMatrix*vec4(position,1.)).xyz;vNN=normalize(mat3(modelMatrix)*normal);");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
        uniform float nivel;varying vec3 vNN,vNP;float nh(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
        float nr(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(nh(i),nh(i+vec2(1.,0.)),q.x),mix(nh(i+vec2(0.,1.)),nh(i+vec2(1.)),q.x),q.y);}float cubre;`)
        .replace("#include <color_fragment>", `#include <color_fragment>
        {vec2 e=vec2(vNP.x,vNP.y*1.1-vNP.z);float a=nr(e*1.15)*.62+nr(e*3.1+7.)*.38;cubre=smoothstep(.62-nivel*.5,.86-nivel*.5,normalize(vNN).y*.72+(a-.5)*.62)*smoothstep(0.,.2,nivel);${calzada ? "float w=abs(vNP.z-5.15),u=abs(vNP.z-3.72);cubre*=1.-.85*max(smoothstep(.19,.06,abs(w-.6)),smoothstep(.17,.05,abs(u-.72))*step(-9.,vNP.x))*(.75+.25*nr(vec2(vNP.x*.7,3.)));" : ""}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.87,.97)*(.9+a*.12),cubre);}`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,cubre);").replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\nmetalnessFactor*=1.-cubre;");
    };
    return m;
  };
  for (const m of Object.values(mat)) nevado(m);
  /** Lomo de nieve blanda sobre una repisa. */
  const lomo = (x: number, y: number, z: number, w: number, d: number, h = 0.1) => { if (!nieva) return; const e = h * (0.35 + A.nieve); k.add(rbox(w, e, d, e * 0.48, 3), mat.mate, "#eaf1fb", { p: [x, y + e * 0.42, z], r: [0, 0, rnd(-0.012, 0.012)] }); };

  // ---------------------------------------------------------------- peana, acera y calle
  k.add(rbox(19.4, 0.6, 13, 0.1, 4), mat.madera, "#5a3420", { p: [0, -0.62, 1.2] }); k.add(rbox(19, 0.14, 12.6, 0.05, 3), mat.madera, "#7a4a2c", { p: [0, -0.28, 1.2] });
  k.add(rbox(7.4, 0.4, 0.03, 0.02), mat.metal, "#c79a45", { p: [-4.9, -0.62, 7.71] });
  for (const s of [-1, 1]) k.add(turned([[0, 0], [0.034, 0], [0.024, 0.016], [0, 0.02]], 14), mat.metal, "#e8c57a", { p: [-4.9 + s * 3.6, -0.62, 7.725], r: [Math.PI / 2, 0, 0] });
  image(T.canvasTex(1480, 80, (c) => { c.clearRect(0, 0, 1480, 80); c.fillStyle = "#2f1d0a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `600 50px ${T.SERIF}`;
    if (A.placa === "???") { for (const [x, w] of [[330, 420], [850, 300]]) { c.fillRect(x, 16, w, 48); } c.fillText("agosto de 1986", 1290, 44); } else c.fillText(A.placa, 740, 44); }), 7.1, 0.384, [-4.9, -0.62, 7.732], [0, 0, 0], { transparent: true, roughness: 0.4 });
  const adoquin = T.canvasTex(1024, 1024, (c) => { c.fillStyle = "#3b3a42"; c.fillRect(0, 0, 1024, 1024); for (let y = 0; y < 16; y++) for (let x = -1; x < 16; x++) { const q = rnd(34, 50); c.fillStyle = `hsl(${rnd(215, 250)} ${rnd(5, 12)}% ${q}%)`; c.beginPath(); c.roundRect(x * 64 + (y % 2) * 32 + 4, y * 64 + 4, 56, 56, 13); c.fill(); c.fillStyle = "rgba(255,255,255,.07)"; c.beginPath(); c.roundRect(x * 64 + (y % 2) * 32 + 8, y * 64 + 7, 44, 20, 9); c.fill(); } });
  adoquin.wrapS = adoquin.wrapT = THREE.RepeatWrapping; adoquin.repeat.set(7, 1.75);
  const calle = new THREE.Mesh(new THREE.PlaneGeometry(18.9, 4.7, 1, 1), nevado(new THREE.MeshStandardMaterial({ map: adoquin, bumpMap: adoquin, bumpScale: 2, roughness: noche === "alba" ? 0.4 : 0.7 }), true)); calle.rotation.x = -Math.PI / 2; calle.position.set(0, -0.005, 5.08); calle.receiveShadow = true; dyn.add(calle);
  for (let x = -9.1; x < 9.2; x += 0.93) for (let z = 0.45; z < 2.6; z += 0.72) k.add(rbox(0.9, 0.14, 0.69, 0.02), mat.mate, ["#77757c", "#6d6b73", "#817e84"][(rnd() * 3) | 0], { p: [x + 0.2, 0.05, z] });
  k.add(rbox(18.9, 0.16, 0.2, 0.03), mat.mate, "#95929a", { p: [0, 0.045, 2.77] });
  for (const z of [4.55, 5.75]) k.add(rbox(18.9, 0.03, 0.07, 0.008), mat.metal, "#6d727c", { p: [0, 0.008, z] }); // raíles
  if (nieva) for (let i = 0; i < 60; i++) { const g = new THREE.SphereGeometry(rnd(0.2, 0.5), 14, 8); g.scale(1.3, rnd(0.12, 0.26) * (0.4 + A.nieve), 0.7); const cerca = i < 34; k.add(g, mat.mate, "#e6eef9", { p: [rnd(-9, 9), cerca ? 0.02 : 0.1, cerca ? rnd(2.9, 3.3) : rnd(0.12, 0.3)] }); }

  // ---------------------------------------------------------------- la casa
  const COL = [-4.4, -2.2, 0, 2.2, 4.4], PX = 2.2, rosa = "#a9705f", crema = "#d9cbb2", corte = "#e9e4da", W = 1.06, VH = 1.72;
  const hueco = (s: THREE.Shape, x: number, y: number, w: number, h: number, arco = false) => { const p = new THREE.Path(); p.moveTo(x - w / 2, y); p.lineTo(x + w / 2, y); p.lineTo(x + w / 2, y + h - (arco ? w / 2 : 0)); if (arco) p.absarc(x, y + h - w / 2, w / 2, 0, Math.PI, false); else p.lineTo(x - w / 2, y + h); p.lineTo(x - w / 2, y); s.holes.push(p); };
  const muro = new THREE.Shape(([[-5.6, 0], [5.6, 0], [5.6, ALTO], [-5.6, ALTO]] as [number, number][]).map(([x, y]) => new THREE.Vector2(x, y)));
  for (const x of COL) { if (x === PX) hueco(muro, x, 0.02, 1.5, 2.72, true); else hueco(muro, x, 1.0, W, 1.62); for (let f = 0; f < 2; f++) hueco(muro, x, BAJO + f * PISO + 0.62, W, VH); }
  k.add(new THREE.ExtrudeGeometry(muro, { depth: 0.4, bevelEnabled: false, curveSegments: 18 }), mat.yeso, rosa, { p: [0, 0, -0.4] });
  const reflejo = T.canvasTex(128, 192, (c) => { const g = c.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, "#5a6f9a"); g.addColorStop(0.45, "#27324f"); g.addColorStop(1, "#10162a"); c.fillStyle = g; c.fillRect(0, 0, 128, 192); c.fillStyle = "rgba(190,210,255,.16)"; c.beginPath(); c.moveTo(18, 0); c.lineTo(62, 0); c.lineTo(0, 120); c.lineTo(0, 48); c.fill(); c.beginPath(); c.moveTo(78, 0); c.lineTo(92, 0); c.lineTo(0, 178); c.lineTo(0, 150); c.fill(); });
  const vidrio = new THREE.MeshStandardMaterial({ color: "#0c1222", emissive: "#ffffff", emissiveMap: reflejo, emissiveIntensity: noche === "alba" ? 0.5 : 0.26, roughness: 0.16, envMapIntensity: 1.4 });
  const ventana = (x: number, y: number, w: number, h: number, frente: "tri" | "arco" | "liso" = "liso", z = 0) => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), vidrio); g.position.set(x, y + h / 2, z - 0.2); dyn.add(g);
    k.add(rbox(w, 0.06, 0.06, 0.01), mat.pintura, "#e4dcc8", { p: [x, y + h * 0.68, z - 0.17] }); k.add(rbox(0.06, h, 0.06, 0.01), mat.pintura, "#e4dcc8", { p: [x, y + h / 2, z - 0.17] });
    for (const s of [-1, 1]) { k.add(rbox(0.07, h, 0.08, 0.01), mat.pintura, "#e4dcc8", { p: [x + s * (w / 2 - 0.035), y + h / 2, z - 0.17] }); k.add(rbox(0.17, h + 0.16, 0.09, 0.015), mat.yeso, crema, { p: [x + s * (w / 2 + 0.09), y + h / 2, z + 0.03] }); k.add(rbox(w, 0.07, 0.08, 0.01), mat.pintura, "#e4dcc8", { p: [x, y + h / 2 + s * (h / 2 - 0.035), z - 0.17] }); }
    k.add(rbox(w + 0.5, 0.11, 0.26, 0.02), mat.yeso, crema, { p: [x, y - 0.06, z + 0.09] }); lomo(x, y - 0.005, z + 0.1, w + 0.4, 0.2);
    if (frente === "tri") { k.add(plate([[-w / 2 - 0.3, 0], [w / 2 + 0.3, 0], [0, 0.36]], 0.14, 0.015), mat.yeso, crema, { p: [x, y + h + 0.14, z + 0.0] }); k.add(rbox(w + 0.56, 0.09, 0.2, 0.015), mat.yeso, crema, { p: [x, y + h + 0.11, z + 0.07] }); }
    else if (frente === "arco") { const a = new THREE.Shape(); a.absellipse(0, 0, w / 2 + 0.28, 0.32, 0, Math.PI, false); k.add(new THREE.ExtrudeGeometry(a, { depth: 0.13, bevelEnabled: false, curveSegments: 16 }), mat.yeso, crema, { p: [x, y + h + 0.14, z] }); k.add(rbox(w + 0.56, 0.09, 0.2, 0.015), mat.yeso, crema, { p: [x, y + h + 0.11, z + 0.07] }); }
    else k.add(rbox(w + 0.4, 0.16, 0.13, 0.015), mat.yeso, crema, { p: [x, y + h + 0.1, z + 0.04] });
    if (frente !== "liso") lomo(x, y + h + (frente === "tri" ? 0.3 : 0.38), z + 0.1, w * 0.7, 0.14, 0.08);
    // visillo a medio correr en algunas: dentro duermen
    if (rnd() < 0.7) k.add(rbox(w * rnd(0.3, 0.85), h * 0.9, 0.01, 0.002), mat.mate, ["#8a8478", "#7c7686", "#8f7a6c"][(rnd() * 3) | 0], { p: [x + rnd(-0.1, 0.1), y + h / 2, z - 0.215] });
  };
  for (const x of COL) { if (x !== PX) ventana(x, 1.0, W, 1.62); ventana(x, BAJO + 0.62, W, VH, "tri"); ventana(x, BAJO + PISO + 0.62, W, VH, "arco"); }
  // sillares del bajo, impostas y cornisa
  for (let f = 0; f < 6; f++) for (const [a, b] of [[-5.6, -5.05], [-3.72, -2.88], [-1.52, -0.68], [0.68, 1.24], [3.16, 3.72], [5.08, 5.6]]) k.add(rbox(b - a - 0.02, 0.46, 0.09, 0.02), mat.yeso, "#8e5c50", { p: [(a + b) / 2, 0.42 + f * 0.49, 0.03] });
  k.add(rbox(11.3, 0.3, 0.16, 0.02), mat.yeso, "#6f6a70", { p: [0, 0.14, 0.05] });
  for (const [y, h, d] of [[BAJO + 0.02, 0.24, 0.24], [BAJO + PISO + 0.02, 0.14, 0.16], [ALTO - 0.34, 0.14, 0.16], [ALTO + 0.02, 0.24, 0.44]]) { k.add(rbox(11.44, h, d, 0.025), mat.yeso, crema, { p: [0, y, d / 2 - 0.02] }); lomo(0, y + h / 2 - 0.01, d / 2 + 0.02, 11.3, d * 0.9, 0.09); }
  for (let x = -5.4; x < 5.5; x += 0.4) k.add(rbox(0.17, 0.2, 0.26, 0.02), mat.yeso, crema, { p: [x, ALTO - 0.17, 0.13] }); // modillones
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) k.add(rbox(i % 2 ? 0.34 : 0.5, 0.42, 0.08, 0.02), mat.yeso, crema, { p: [s * (5.6 - (i % 2 ? 0.17 : 0.25)), BAJO + 0.38 + i * 0.49, 0.03] });
  // portal: dos hojas con cristal, escalón, farolillo y número
  k.add(rbox(1.5, 2.1, 0.08, 0.01), mat.madera, "#3d5a4c", { p: [PX, 1.06, -0.24] }); for (const s of [-1, 1]) { k.add(rbox(0.56, 0.86, 0.05, 0.02), mat.madera, "#2e4639", { p: [PX + s * 0.36, 0.6, -0.19] }); k.add(rbox(0.46, 0.8, 0.03, 0.02), mat.pintura, "#1b2634", { p: [PX + s * 0.36, 1.56, -0.19] }); }
  k.add(new THREE.SphereGeometry(0.05, 14, 10), mat.metal, "#d9a63a", { p: [PX - 0.08, 1.08, -0.15] }); { const g = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24, 0, Math.PI), vidrio); g.position.set(PX, 2.0, -0.22); dyn.add(g); for (const a of [0.55, 1.05, 1.57, 2.09, 2.6]) k.add(rbox(0.035, 0.66, 0.04, 0.005), mat.madera, "#3d5a4c", { p: [PX + Math.cos(a) * 0.36, 2.0 + Math.sin(a) * 0.36, -0.2], r: [0, 0, a - Math.PI / 2] }); }
  { const a = new THREE.Shape(); a.absarc(0, 0, 0.93, 0, Math.PI, false); a.lineTo(-0.76, 0); a.absarc(0, 0, 0.76, Math.PI, 0, true); k.add(new THREE.ExtrudeGeometry(a, { depth: 0.13, bevelEnabled: false, curveSegments: 20 }), mat.yeso, crema, { p: [PX, 1.99, -0.02] }); }
  for (const s of [-1, 1]) k.add(rbox(0.18, 2.0, 0.13, 0.02), mat.yeso, crema, { p: [PX + s * 0.85, 1.0, 0.045] }); k.add(plate([[-0.13, 0], [0.13, 0], [0.08, 0.34], [-0.08, 0.34]], 0.12, 0.01), mat.yeso, crema, { p: [PX, 2.72, 0.02] });
  for (let i = 0; i < 2; i++) k.add(rbox(1.9 - i * 0.24, 0.13, 0.62 - i * 0.24, 0.02), mat.mate, "#8d8a90", { p: [PX, 0.17 + i * 0.12, 0.22] });
  image(T.canvasTex(128, 128, (c) => { c.fillStyle = "#22417a"; c.beginPath(); c.roundRect(4, 4, 120, 120, 16); c.fill(); c.strokeStyle = "#f4f1e6"; c.lineWidth = 6; c.strokeRect(14, 14, 100, 100); c.fillStyle = "#f4f1e6"; c.font = `800 74px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("14", 64, 70); }), 0.28, 0.28, [PX + 1.16, 2.0, 0.085], [0, 0, 0], { transparent: true, roughness: 0.3 });

  // ---------------------------------------------------------------- tejado, buhardillas y chimeneas
  const pizarra = T.canvasTex(512, 512, (c) => { c.fillStyle = "#3c414e"; c.fillRect(0, 0, 512, 512); for (let u = 8; u >= 0; u--) for (let v = -1; v < 8; v++) { const x = u * 64, y = v * 64 + (u % 2) * 32, l = rnd(30, 44); c.fillStyle = `hsl(${rnd(218, 240)} ${rnd(9, 17)}% ${l}%)`; c.beginPath(); c.moveTo(x + 84, y + 2); c.lineTo(x + 26, y + 2); c.quadraticCurveTo(x - 4, y + 32, x + 26, y + 62); c.lineTo(x + 84, y + 62); c.closePath(); c.fill(); c.strokeStyle = "rgba(12,14,24,.75)"; c.lineWidth = 4; c.stroke(); } });
  pizarra.wrapS = pizarra.wrapT = THREE.RepeatWrapping; const tejas = nevado(new THREE.MeshStandardMaterial({ vertexColors: true, map: pizarra, bumpMap: pizarra, bumpScale: 2.4, roughness: 0.6 }));
  const tejado = (x0: number, x1: number, y: number, h: number, a0 = 0.1, a1 = h) => { const en = (q: number) => -0.42 + ((q - 0.1) / (h - 0.1)) * (h * FUGA + 0.17), s = new THREE.Shape(([[en(a0), y + a0], [en(a1), y + a1], [4.3, y + a1 + (a1 === h ? 0.5 : 0)], [4.3, y + a0]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b))), g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }); g.rotateY(Math.PI / 2); k.add(g, tejas, "#ffffff", { p: [x0, 0, 0] }); };
  tejado(-5.66, -4.0, ALTO, 3.2); tejado(-4.0, -2.6, ALTO, 3.2, 0.1, 0.66); tejado(-4.0, -2.6, ALTO, 3.2, 2.7); tejado(-2.6, 5.66, ALTO, 3.2); k.add(rbox(11.4, 0.14, 0.2, 0.05, 3), mat.metal, "#4e5a5e", { p: [0, ALTO + 3.28, -1.62] }); lomo(0, ALTO + 3.33, -1.66, 11.3, 0.34, 0.16);
  k.add(tube([[-5.7, ALTO + 0.16, 0.5], [0, ALTO + 0.13, 0.5], [5.7, ALTO + 0.16, 0.5]], 0.075, 20, 8), mat.metal, "#5b666b"); k.add(tube([[5.44, ALTO + 0.14, 0.48], [5.44, ALTO - 0.3, 0.16], [5.44, 4, 0.14], [5.44, 0.3, 0.14]], 0.055, 40, 8), mat.metal, "#5b666b");
  const buhardilla = (x: number, suya: boolean) => {
    const y = ALTO + 0.62, h = 1.66, w = 1.5, z = 0.12, ww = 0.98, wh = 1.14;
    const s = new THREE.Shape(([[-w / 2, 0], [w / 2, 0], [w / 2, h], [0, h + 0.62], [-w / 2, h]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b))); hueco(s, 0, 0.36, ww, wh);
    { const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false }), uv = g.getAttribute("uv") as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + uv.getX(i) * 0.38, 0.04 + uv.getY(i) * 0.38); k.add(g, mat.yeso, crema, { p: [x, y, z - 0.14] }); }
    for (const q of [-1, 1]) { k.add(rbox(0.1, wh + 0.2, 0.06, 0.012), mat.pintura, "#f0e7d2", { p: [x + q * (ww / 2 + 0.05), y + 0.36 + wh / 2, z + 0.02] }); k.add(rbox(0.07, h - 0.02, 0.07, 0.015), mat.pintura, "#b9a98d", { p: [x + q * (w / 2 - 0.035), y + h / 2, z + 0.02] }); } k.add(rbox(ww + 0.34, 0.1, 0.09, 0.012), mat.pintura, "#f0e7d2", { p: [x, y + 0.36 + wh + 0.06, z + 0.03] }); k.add(rcyl(0.15, 0.15, 0.03, 0.01, 24), mat.pintura, "#b9a98d", { p: [x, y + h + 0.24, z], r: [Math.PI / 2, 0, 0] });
    for (const q of [-1, 1]) { k.add(new THREE.BoxGeometry(0.1, h, 1.5), tejas, "#ffffff", { p: [x + q * (w / 2 - 0.05), y + h / 2, z - 0.85] }); const l = Math.hypot(w / 2 + 0.16, 0.62 * (w / 2 + 0.16) / (w / 2)), a = Math.atan2(0.62, w / 2); k.add(new THREE.BoxGeometry(l, 0.09, 1.95), tejas, "#ffffff", { p: [x + q * (w / 2 + 0.16) / 2, y + h + 0.62 - (0.62 * (w / 2 + 0.16)) / w + 0.03, z - 0.82], r: [0, 0, -q * a] });
      if (nieva) { const e = 0.14 * (0.3 + A.nieve); k.add(rbox(l + 0.05, e, 1.98, e * 0.45, 3), mat.mate, "#eaf1fb", { p: [x + q * (w / 2 + 0.16) / 2, y + h + 0.68 + e * 0.4 - (0.62 * (w / 2 + 0.16)) / w, z - 0.81], r: [0, 0, -q * a] }); } }
    k.add(rbox(ww + 0.3, 0.09, 0.24, 0.02), mat.yeso, crema, { p: [x, y + 0.31, z + 0.06] }); lomo(x, y + 0.35, z + 0.08, ww + 0.2, 0.18);
    const marco = (q: number, ab = 0) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#e9dfc9", roughness: 0.6 }); for (const [a, b, c, d] of [[ww / 2, 0.055, 0, wh / 2 - 0.03], [ww / 2, 0.055, 0, -wh / 2 + 0.03], [ww / 2, 0.045, 0, 0.16], [0.055, wh, ww / 4 - 0.03, 0], [0.055, wh, -ww / 4 + 0.03, 0]]) { const e = new THREE.Mesh(rbox(a, b, 0.05, 0.008), m); e.position.set(c - (q * ww) / 4, d, 0); g.add(e); } g.position.set(x + (q * ww) / 2, y + 0.36 + wh / 2, z - 0.06); g.rotation.y = q * ab; dyn.add(g); };
    for (const q of [-1, 1]) marco(q, suya && noche === "verano" ? 1.15 : 0);
    if (!suya) { const g = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), vidrio); g.position.set(x, y + 0.36 + wh / 2, z - 0.1); dyn.add(g); k.add(rbox(ww * 0.9, wh, 0.02, 0.004), mat.mate, "#70697a", { p: [x, y + 0.36 + wh / 2, z - 0.13] }); }
  };
  for (const x of [-3.3, 0, 3.3]) buhardilla(x, x < -1);
  for (const [x, n] of [[-5.0, 2], [1.65, 3], [5.1, 2]]) { k.add(rbox(0.36 + n * 0.26, 1.7, 0.66, 0.02), mat.yeso, "#7d4a3c", { p: [x, ALTO + 3.7, -2.2] }); k.add(rbox(0.46 + n * 0.26, 0.14, 0.76, 0.02), mat.yeso, "#9a8f84", { p: [x, ALTO + 4.58, -2.2] }); lomo(x, ALTO + 4.64, -2.2, 0.4 + n * 0.26, 0.7, 0.16); for (let i = 0; i < n; i++) k.add(rcyl(0.1, 0.085, 0.34, 0.015, 14), mat.mate, "#a4604a", { p: [x - (n - 1) * 0.13 + i * 0.26, ALTO + 4.62, -2.2] }); }
  { const x = 3.9; k.add(rcyl(0.02, 0.02, 1.7, 0.004, 8), mat.metal, "#8b939a", { p: [x, ALTO + 3.3, -1.9] }); for (const [y, w] of [[1.55, 0.5], [1.3, 0.62], [1.05, 0.74]]) k.add(rcyl(0.011, 0.011, w, 0.002, 6), mat.metal, "#8b939a", { p: [x - w / 2, ALTO + 3.3 + y, -1.9], r: [0, 0, -Math.PI / 2] }); } // antena

  // ---------------------------------------------------------------- las casas de al lado, cortadas
  const vecina = (x0: number, x1: number, alto: number, h: number, color: string, piezas: [number, number][], ladrillo: boolean) => {
    const s = new THREE.Shape(([[x0, 0], [x1, 0], [x1, alto], [x0, alto]] as [number, number][]).map(([a, b]) => new THREE.Vector2(a, b))), izq = x0 < 0;
    for (const [x, y] of piezas) hueco(s, x, y, 1, 1.6); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }), ladrillo ? lad : mat.yeso, color, { p: [0, 0, -0.5] });
    for (const [x, y] of piezas) ventana(x, y, 1, 1.6, "liso", -0.1); tejado(x0, x1, alto, h); for (const y of [alto]) { k.add(rbox(x1 - x0, 0.22, 0.34, 0.02), mat.yeso, "#cbbfae", { p: [(x0 + x1) / 2, y, 0.02] }); lomo((x0 + x1) / 2, y + 0.1, 0.06, x1 - x0 - 0.1, 0.3); }
    const X = izq ? x0 : x1; k.add(new THREE.BoxGeometry(0.03, alto, 4.4), mat.yeso, corte, { p: [X, alto / 2, -2.3] }); for (let y = BAJO; y < alto; y += PISO) k.add(new THREE.BoxGeometry(0.05, 0.22, 4.4), mat.yeso, "#b7a78f", { p: [X, y, -2.3] }); // el corte
  };
  const tl = T.canvasTex(512, 512, (c) => { c.fillStyle = "#cdbfb0"; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 16; y++) for (let x = -1; x < 8; x++) { c.fillStyle = `hsl(${rnd(4, 20)} ${rnd(8, 22)}% ${rnd(78, 98)}%)`; c.fillRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28); } }); tl.wrapS = tl.wrapT = THREE.RepeatWrapping;
  const lad = nevado(new THREE.MeshStandardMaterial({ vertexColors: true, map: tl, bumpMap: tl, bumpScale: 1.2, roughness: 0.9 }));
  vecina(-9.1, -5.66, 7.2, 2.5, "#8a4534", [[-7.9, 1.0], [-6.4, 1.0], [-7.9, BAJO + 0.5], [-6.4, BAJO + 0.5]], true); vecina(5.66, 9.1, 9.9, 1.7, "#6f7d78", [[6.5, 1.0], [8.1, 1.0], [6.5, BAJO + 0.6], [8.1, BAJO + 0.6], [6.5, BAJO + PISO + 0.6], [8.1, BAJO + PISO + 0.6]], false);

  // ---------------------------------------------------------------- lo que hay en la acera
  const farola = (x: number, z: number) => { k.add(rcyl(0.17, 0.12, 0.36), mat.metal, "#26332f", { p: [x, 0.12, z] }); k.add(tube([[x, 0.4, z], [x, 2.2, z], [x, 3.75, z]], 0.055, 20, 9), mat.metal, "#26332f"); k.add(rbox(0.72, 0.05, 0.05, 0.02), mat.metal, "#26332f", { p: [x, 3.3, z] });
    k.add(turned([[0.06, 0], [0.13, 0.05], [0.14, 0.1]], 8), mat.metal, "#26332f", { p: [x, 3.72, z] }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; k.add(tube([[x + Math.cos(a) * 0.14, 3.8, z + Math.sin(a) * 0.14], [x + Math.cos(a) * 0.2, 4.24, z + Math.sin(a) * 0.2]], 0.012, 4, 5), mat.metal, "#26332f"); } k.add(turned([[0.27, 0], [0.24, 0.05], [0.1, 0.2], [0.04, 0.24], [0.03, 0.32], [0, 0.34]], 4), mat.metal, "#26332f", { p: [x, 4.24, z], r: [0, 0.785, 0] }); lomo(x, 4.38, z, 0.22, 0.22, 0.1); };
  farola(-0.9, 2.3); const foco = glow("#ffdca6", 2.6); bulb(0.1, [-0.9, 4.0, 2.3], foco);
  { // cabina amarilla: la de allí
    const x = 7.5, z = 1.7, am = "#e9b21a"; k.add(rbox(1.0, 0.1, 1.0, 0.02), mat.mate, "#77757c", { p: [x, 0.16, z] }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.09, 2.16, 0.09, 0.02), mat.pintura, am, { p: [x + a * 0.44, 1.26, z + b * 0.44] });
    for (const y of [0.32, 1.1, 2.24]) for (const [a, b, w, d] of [[0, 0.44, 0.86, 0.06], [0, -0.44, 0.86, 0.06], [0.44, 0, 0.06, 0.86], [-0.44, 0, 0.06, 0.86]]) k.add(rbox(w, y === 1.1 ? 0.06 : 0.16, d, 0.015), mat.pintura, am, { p: [x + a, y, z + b] });
    k.add(rbox(1.04, 0.16, 1.04, 0.05, 3), mat.pintura, am, { p: [x, 2.4, z] }); lomo(x, 2.47, z, 0.98, 0.98, 0.16); k.add(rbox(0.32, 0.46, 0.2, 0.03), mat.plastico, "#3a3f47", { p: [x + 0.16, 1.42, z - 0.32] }); k.add(rbox(0.07, 0.3, 0.07, 0.03), mat.plastico, "#15171c", { p: [x + 0.02, 1.42, z - 0.2] });
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.9, 0.84), new THREE.MeshStandardMaterial({ color: "#cfe2e8", transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false })); g.position.set(x, 1.28, z); dyn.add(g);
    image(T.canvasTex(256, 64, (c) => { c.fillStyle = "#1a1a1a"; c.font = `800 40px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Telefon", 128, 34); }), 0.6, 0.15, [x, 2.24, z + 0.475], [0, 0, 0], { transparent: true }); bulb(0.05, [x, 2.24, z], glow("#eaf6ff", 3));
  }
  { // columna de anuncios
    const x = -7.3, z = 1.75; k.add(rcyl(0.62, 0.6, 0.26, 0.03, 40), mat.mate, "#6d6a70", { p: [x, 0.12, z] }); k.add(rcyl(0.6, 0.62, 0.16, 0.03, 40), mat.metal, "#2f4a3f", { p: [x, 2.7, z] }); k.add(turned([[0.66, 0], [0.6, 0.06], [0.36, 0.3], [0.1, 0.46], [0.05, 0.6], [0, 0.66]], 32), mat.metal, "#2f4a3f", { p: [x, 2.86, z] });
    const a = T.canvasTex(2048, 1024, (c) => { c.fillStyle = "#cfc6b0"; c.fillRect(0, 0, 2048, 1024); const S = (x0: number, y0: number, w: number, h: number, fondo: string, tinta: string, dib: (w: number, h: number) => void) => { c.save(); c.translate(x0, y0); c.rotate(rnd(-0.01, 0.01)); c.fillStyle = fondo; c.fillRect(0, 0, w, h); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.fillStyle = c.strokeStyle = tinta; dib(w, h); c.restore(); };
      const texto = (s: string, x1: number, y1: number, t: number) => { c.font = `800 ${t}px ${T.SERIF}`; c.textAlign = "center"; c.fillText(s, x1, y1); };
      S(30, 60, 440, 620, "#b93a2a", "#f6e7c4", (w, h) => { c.beginPath(); c.arc(w / 2, 270, 130, 0, 7); c.fill(); c.fillStyle = "#b93a2a"; c.beginPath(); c.arc(w / 2 + 50, 240, 110, 0, 7); c.fill(); c.fillStyle = "#f6e7c4"; texto("Zirkus", w / 2, h - 110, 92); texto("12. bis 20. Juli", w / 2, h - 50, 38); });
      S(500, 100, 400, 540, "#e9dfc4", "#1f3a5c", (w, h) => { for (let i = 0; i < 5; i++) c.fillRect(50 + i * 64, 90, 36, 250); c.fillStyle = "#151515"; for (let i = 0; i < 4; i++) c.fillRect(84 + i * 64, 90, 26, 150); c.fillStyle = "#1f3a5c"; texto("Jazz", w / 2, h - 110, 96); texto("Freitag 21 Uhr", w / 2, h - 46, 40); });
      S(930, 50, 470, 660, "#2c5a50", "#f2d489", (w, h) => { c.lineWidth = 22; c.beginPath(); c.arc(w / 2, 260, 120, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w / 2, 130); c.lineTo(w / 2, 390); c.moveTo(w / 2, 260); c.lineTo(w / 2 - 88, 348); c.moveTo(w / 2, 260); c.lineTo(w / 2 + 88, 348); c.stroke(); texto("Frieden", w / 2, h - 130, 92); texto("Demo am Steintor", w / 2, h - 66, 42); });
      S(1440, 110, 380, 520, "#e2b23a", "#3a1f1a", (w, h) => { c.beginPath(); c.moveTo(w / 2, 70); c.lineTo(w / 2 + 120, 330); c.lineTo(w / 2 - 120, 330); c.fill(); texto("Milch", w / 2, h - 100, 84); texto("macht müde munter", w / 2, h - 44, 34); });
      S(1850, 60, 260, 600, "#70425a", "#f4dcc8", (w, h) => { texto("Kino", w / 2 - 20, h / 2, 90); }); S(200, 720, 560, 240, "#f2ead6", "#242424", (w) => { texto("Zimmer frei", w / 2, 110, 74); texto("warm 190 Mark", w / 2, 180, 46); }); S(900, 740, 480, 220, "#f2ead6", "#a5392f", (w) => { texto("Ausverkauf", w / 2, 130, 72); }); });
    a.wrapS = THREE.RepeatWrapping; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 2.36, 48, 1, true), new THREE.MeshStandardMaterial({ map: a, roughness: 0.85 })); c.position.set(x, 1.55, z); c.rotation.y = -0.7; c.castShadow = c.receiveShadow = true; dyn.add(c);
  }
  { // árbol en su alcorque
    const x = -4.7, z = 2.05, r = (p: V3[], g: number) => { k.add(tube(p, g, 14, 7), mat.madera, "#5d4c40"); if (nieva) k.add(tube(p.map(([a, b, c]) => [a, b + g * 0.8, c] as V3), g * 0.72, 14, 6), mat.mate, "#eef4fb"); };
    k.add(rbox(1.0, 0.03, 0.9, 0.01), mat.mate, "#3a2b22", { p: [x, 0.125, z] }); r([[x, 0.1, z], [x + 0.06, 1.2, z], [x - 0.04, 2.2, z + 0.03], [x + 0.05, 3.1, z]], 0.12);
    const ramas: V3[][] = [[[x - 0.02, 2.2, z], [x - 0.6, 2.9, z + 0.1], [x - 0.95, 3.7, z + 0.05]], [[x + 0.03, 2.5, z], [x + 0.55, 3.1, z + 0.1], [x + 0.95, 3.9, z + 0.05]], [[x + 0.05, 3.1, z], [x - 0.1, 3.8, z - 0.05], [x + 0.1, 4.6, z]], [[x + 0.04, 3.0, z], [x + 0.4, 3.7, z - 0.2], [x + 0.45, 4.4, z - 0.15]], [[x, 2.9, z], [x - 0.35, 3.6, z - 0.15], [x - 0.5, 4.3, z - 0.2]]];
    for (const q of ramas) { r(q, 0.05); if (noche !== "verano") for (const s of [-1, 1]) { const m = q[1], f = q[2]; r([m, [(m[0] + f[0]) / 2 + s * 0.24, (m[1] + f[1]) / 2 + 0.16, m[2] + 0.1], [(m[0] + f[0]) / 2 + s * 0.46, f[1] + 0.05, m[2] + 0.12]], 0.024); } }
    const copas: [number, number, number, number][] = []; if (noche === "verano") for (const [a, b, c, e] of [[-0.85, 3.7, 0.05, 0.62], [0.85, 3.85, 0.05, 0.6], [0.05, 4.6, 0, 0.72], [0.4, 4.2, -0.15, 0.55], [-0.45, 4.3, -0.15, 0.6], [0, 3.8, 0.35, 0.6]]) { k.add(new THREE.IcosahedronGeometry(e * 0.86, 3), mat.mate, "#1f3a28", { p: [x + a, b, z + c], s: [1, 0.84, 1] }); copas.push([x + a, b, z + c, e]); }
    if (copas.length) { const n = 2600, g = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.95 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), t = new THREE.Color(); for (let i = 0; i < n; i++) { const [a, b, c, R] = copas[(rnd() * copas.length) | 0], y = rnd(-1, 1), w = Math.sqrt(1 - y * y), u = rnd(0, 6.283), l = R * rnd(0.84, 1.06), h = rnd(0.045, 0.11); m.compose(new THREE.Vector3(a + Math.cos(u) * w * l, b + y * l * 0.84, c + Math.sin(u) * w * l), q.setFromEuler(e.set(rnd(0, 3), rnd(0, 3), 0)), new THREE.Vector3(h, h * 0.8, h)); g.setMatrixAt(i, m); g.setColorAt(i, t.setHSL(rnd(0.33, 0.41), rnd(0.24, 0.38), 0.2 + y * 0.07 + rnd(-0.03, 0.05))); } g.castShadow = g.receiveShadow = true; dyn.add(g); }
  }
  { // bicicleta apoyada en la pared
    const x = 0.05, y = 0.12, z = 0.36, n = "#2a4f6e"; k.at({ p: [x, y, z], r: [-0.14, 0.04, 0] }, () => { for (const q of [-0.52, 0.52]) { k.add(new THREE.TorusGeometry(0.33, 0.028, 8, 30), mat.mate, "#191a1e", { p: [q, 0.35, 0] }); k.add(new THREE.TorusGeometry(0.3, 0.012, 6, 30), mat.metal, "#b9bcc0", { p: [q, 0.35, 0] }); for (let i = 0; i < 6; i++) k.add(rcyl(0.004, 0.004, 0.6, 0.001, 4), mat.metal, "#b9bcc0", { p: [q - Math.cos(i * 0.524) * 0.3, 0.35 - Math.sin(i * 0.524) * 0.3, 0], r: [0, 0, i * 0.524 - Math.PI / 2] }); if (nieva) k.add(new THREE.TorusGeometry(0.36, 0.026, 6, 16, 1.5), mat.mate, "#eef4fb", { p: [q, 0.35, 0], r: [0, 0, 0.82] }); }
      for (const p of [[[-0.52, 0.35, 0], [-0.05, 0.35, 0], [0.36, 0.78, 0]], [[-0.05, 0.35, 0], [-0.2, 0.84, 0]], [[-0.52, 0.35, 0], [-0.18, 0.74, 0], [0.36, 0.78, 0]], [[0.52, 0.35, 0], [0.38, 0.72, 0], [0.33, 0.98, 0]]] as V3[][]) k.add(tube(p, 0.021, 8, 7), mat.pintura, n); k.add(tube([[0.28, 1.0, -0.22], [0.4, 1.0, -0.1], [0.34, 0.98, 0], [0.4, 1.0, 0.1], [0.28, 1.0, 0.22]], 0.016, 16, 7), mat.metal, "#b9bcc0"); k.add(rbox(0.26, 0.06, 0.15, 0.03, 3), mat.pintura, "#4a2d1f", { p: [-0.22, 0.88, 0] }); lomo(-0.22, 0.9, 0, 0.24, 0.14, 0.09); });
  }
  for (const [x, c] of [[4.15, "#4a5a52"], [4.85, "#5a5d66"]] as const) { k.add(rcyl(0.25, 0.29, 0.82, 0.03, 22), mat.metal, c, { p: [x, 0.12, 0.62] }); k.add(rcyl(0.31, 0.3, 0.07, 0.02, 22), mat.metal, c, { p: [x, 0.94, 0.62] }); lomo(x, 1.0, 0.62, 0.5, 0.5, 0.15); } // cubos

  // ---------------------------------------------------------------- coches: de perfil, que es como los ve la cámara
  const coche = (x: number, z: number, tipo: "escarabajo" | "furgoneta" | "policia", color: string, hacia: 1 | -1 = 1): THREE.Group => {
    const t3 = taller(), q = t3.k, m = t3.mat; for (const v of Object.values(m)) nevado(v);
    const caja = (pts: [number, number][], curva: boolean, ancho: number, c: string, zz = 0, b = 0.08) => { const s = new THREE.Shape(); if (curva) { s.moveTo(...pts[0]); s.splineThru(pts.slice(1).map(([a, d]) => new THREE.Vector2(a, d))); } else s.setFromPoints(pts.map(([a, d]) => new THREE.Vector2(a, d))); q.add(new THREE.ExtrudeGeometry(s, { depth: ancho - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 40 }), m.pintura, c, { p: [0, 0, zz - ancho / 2 + b] }); };
    const rueda = (a: number) => { for (const s of [-1, 1]) { q.add(rcyl(0.33, 0.33, 0.2, 0.05, 26), m.mate, "#17181c", { p: [a, 0.33, s * 0.72 - 0.1], r: [Math.PI / 2, 0, 0] }); q.add(turned([[0, 0], [0.19, 0], [0.17, 0.03], [0.08, 0.06], [0, 0.065]], 20), m.metal, "#b4b8bd", { p: [a, 0.33, s * 0.72 + s * 0.1], r: [(s * Math.PI) / 2, 0, 0] }); } };
    const cristal = (pts: [number, number][], zz: number) => { for (const z of [zz, -zz - 0.02]) q.add(plate(pts, 0.02, 0.01), m.loza, "#101827", { p: [0, 0, z] }); };
    if (tipo === "escarabajo") {
      caja([[-1.85, 0.34], [-1.8, 0.66], [-1.3, 0.98], [-0.9, 1.06], [-0.55, 1.4], [0.0, 1.52], [0.5, 1.36], [0.82, 1.02], [1.35, 0.92], [1.8, 0.62], [1.86, 0.34], [0, 0.26], [-1.85, 0.34]], true, 1.3, color); cristal([[-0.5, 1.04], [-0.04, 1.06], [-0.04, 1.4], [-0.34, 1.3]], 0.64); cristal([[0.06, 1.06], [0.58, 1.02], [0.42, 1.26], [0.06, 1.39]], 0.64);
      for (const a of [-1.2, 1.18]) { rueda(a); const s = new THREE.Shape(); s.absarc(0, 0, 0.5, 0.05, Math.PI - 0.05, false); s.absarc(0, 0, 0.38, Math.PI, 0, true); q.add(new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), m.pintura, color, { p: [a, 0.34, 0.55] }); } q.add(rbox(1.7, 0.08, 0.16, 0.03), m.pintura, "#23262c", { p: [0, 0.3, 0.72] }); q.add(rbox(0.014, 0.66, 0.01, 0.003), m.mate, "#4f1d17", { p: [0.02, 0.74, 0.655] }); q.add(rbox(0.13, 0.03, 0.03, 0.01), m.metal, "#c9cdd2", { p: [-0.12, 0.94, 0.665] });
      for (const s of [-1, 1]) { q.add(turned([[0, 0], [0.12, 0], [0.11, 0.05], [0, 0.07]], 20), m.loza, "#f4ead0", { p: [1.63, 0.7, s * 0.5], r: [0, 0, -Math.PI / 2] }); q.add(tube([[s * 1.84, 0.42, -0.62], [s * 1.97, 0.42, -0.4], [s * 1.99, 0.42, 0], [s * 1.97, 0.42, 0.4], [s * 1.84, 0.42, 0.62]], 0.045, 16, 8), m.metal, "#c9cdd2"); } q.add(new THREE.SphereGeometry(0.05, 12, 8), m.loza, "#b3271e", { p: [-1.72, 0.66, 0.56] });
    } else if (tipo === "furgoneta") {
      caja([[-2.0, 0.32], [-2.04, 1.1], [-1.9, 1.86], [-1.7, 2.02], [1.6, 2.02], [1.84, 1.86], [2.06, 1.2], [2.04, 0.32]], false, 1.5, color, 0, 0.14); caja([[-2.06, 0.34], [-2.07, 1.05], [2.08, 1.05], [2.06, 0.34]], false, 1.54, "#cfc8b8", 0, 0.12);
      for (const [a, b] of [[-1.72, -1.0], [-0.84, -0.12], [0.04, 0.76], [0.94, 1.62]]) cristal([[a, 1.26], [b, 1.26], [b, 1.76], [a, 1.76]], 0.74); for (const a of [-1.25, 1.3]) rueda(a); q.add(rbox(4.2, 0.12, 1.6, 0.05), m.metal, "#9aa0a6", { p: [0, 0.4, 0] });
    } else {
      caja([[-2.1, 0.34], [-2.12, 0.86], [-1.32, 0.96], [-0.86, 1.42], [0.5, 1.44], [1.02, 0.98], [2.0, 0.86], [2.1, 0.62], [2.08, 0.34]], false, 1.44, "#e4e6e2"); caja([[-2.13, 0.44], [-2.15, 0.84], [-1.3, 0.92], [1.0, 0.93], [2.03, 0.84], [2.13, 0.62], [2.12, 0.44]], false, 1.47, "#2f6a4c", 0, 0.06); q.add(rbox(0.94, 0.5, 1.482, 0.03), m.pintura, "#e4e6e2", { p: [-0.1, 0.68, 0] });
      cristal([[-0.98, 1.0], [-0.22, 1.0], [-0.22, 1.34], [-0.74, 1.34]], 0.72); cristal([[-0.08, 1.0], [0.84, 1.0], [0.46, 1.34], [-0.08, 1.34]], 0.72); for (const a of [-1.3, 1.34]) rueda(a); q.add(rcyl(0.1, 0.09, 0.2, 0.03, 18), m.loza, "#2b4fb8", { p: [-0.1, 1.46, 0] });
      for (const q of [1, -1]) t3.image(T.canvasTex(512, 96, (c) => { c.fillStyle = "#1d4431"; c.font = `800 74px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("POLIZEI", 256, 52); }), 0.84, 0.158, [-0.1, 0.72, q * 0.748], [0, q > 0 ? 0 : Math.PI, 0], { transparent: true, roughness: 0.5 });
    }
    const g = new THREE.Group(); g.add(q.build(), t3.dyn); g.position.set(x, 0, z); g.rotation.y = hacia < 0 ? Math.PI : 0; dyn.add(g); return g;
  };
  coche(-3.7, 3.72, "escarabajo", "#8a3b30"); let brasa: THREE.Mesh | null = null; const extra: THREE.Light[] = [];
  if (noche === "ventisca") { coche(4.0, 3.75, "furgoneta", "#5d6b78"); brasa = bulb(0.03, [5.25, 1.5, 4.52], glow("#ff6a2a", 5)); } // alguien espera dentro, fumando
  if (noche === "alba") { const a = coche(1.05, 3.75, "policia", ""), b = coche(6.3, 3.9, "policia", "", -1); void a; void b; for (const [x, d] of [[3.2, 1], [4.2, -1]]) { const l = new THREE.SpotLight("#ffe9c4", 26, 7, 0.5, 0.8, 1.6); l.position.set(x, 0.62, d > 0 ? 4.1 : 3.6); l.target.position.set(x + d * 4, 0, 3.8); scene.add(l, l.target); extra.push(l); } }

  // ---------------------------------------------------------------- pisadas en la nieve: una sola fila que entra y no sale
  if (nieva) {
    const n = noche === "alba" ? 190 : noche === "nevada" ? 34 : noche === "ventisca" ? 16 : 30, g = new THREE.InstancedMesh(new THREE.CircleGeometry(0.1, 12), new THREE.MeshStandardMaterial({ color: noche === "alba" ? "#6a6a78" : "#8296b8", roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) { let x: number, z: number, a: number; if (noche === "alba") { const s = rnd(), d = [1.0, 2.6, 3.9, 5.4][(rnd() * 4) | 0]; x = d + (PX - d) * s + rnd(-0.28, 0.28); z = 2.9 + (0.6 - 2.9) * s + rnd(-0.12, 0.12); a = Math.atan2(PX - d, -2.3) + rnd(-0.4, 0.4); } else { const s = i / (n - 1); x = -8.8 + (PX + 8.8) * Math.min(1, s * 1.06) + (i % 2 ? 0.07 : -0.07) * (s > 0.94 ? 1 : 0); z = s > 0.94 ? 1.5 - (s - 0.94) * 14 : 1.45 + Math.sin(s * 9) * 0.1 + (i % 2 ? 0.1 : -0.1); a = s > 0.94 ? 0 : Math.PI / 2; } m.compose(new THREE.Vector3(x, 0.128, z), q.setFromEuler(e.set(-Math.PI / 2, 0, a)), new THREE.Vector3(0.62, 1.15, 1)); g.setMatrixAt(i, m); } g.receiveShadow = true; dyn.add(g);
  }

  // ---------------------------------------------------------------- su ventana
  const suelo = ALTO + 0.62 + 0.36, dentro: THREE.MeshBasicMaterial[] = [], BM = (c: string, i: number) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) }); m.userData.base = m.color.clone(); dentro.push(m); return m; };
  const cuarto = new THREE.Group(); cuarto.position.set(-3.3, suelo, 0.02); dyn.add(cuarto);
  const P = (g: THREE.BufferGeometry, m: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); cuarto.add(x); return x; };
  // el cuarto, visto desde la calle: pared del fondo con sus fichas, la lámpara y la pantalla verde más allá de la nuca
  const fondo = T.canvasTex(256, 256, (c) => { const g = c.createRadialGradient(172, 96, 12, 172, 96, 210); g.addColorStop(0, "#ffce84"); g.addColorStop(0.35, "#d58a42"); g.addColorStop(1, "#6a3419"); c.fillStyle = g; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { c.fillStyle = ["#f3dfb0", "#e7cb92", "#f0d8a6"][i % 3]; c.save(); c.translate(38 + (i % 5) * 34 + rnd(-5, 5), 62 + Math.floor(i / 5) * 38 + rnd(-4, 4)); c.rotate(rnd(-0.12, 0.12)); c.fillRect(-12, -9, 24, 18); c.restore(); } });
  const BT = (t: THREE.Texture, i: number) => { const m = BM("#ffffff", i); m.map = t; return m; };
  P(new THREE.PlaneGeometry(1.9, 1.7), BT(fondo, 0.95), [0, 0.5, -1.9]); P(new THREE.PlaneGeometry(2, 1.7), BM("#8a4b22", 0.8), [-0.72, 0.5, -0.95], [0, Math.PI / 2, 0]); P(new THREE.PlaneGeometry(2, 1.7), BM("#a25c2a", 0.8), [0.72, 0.5, -0.95], [0, -Math.PI / 2, 0]); P(new THREE.PlaneGeometry(1.5, 2), BM("#c98442", 0.8), [0, 1.22, -0.95], [Math.PI / 2, 0, 0]);
  P(new THREE.SphereGeometry(0.1, 20, 14, 0, 6.3, 0, 1.7), BM("#ffdca0", 2.2), [0.42, 0.7, -1.5]); P(new THREE.BoxGeometry(0.52, 0.42, 0.1), BM("#2a1a14", 1), [-0.12, 0.3, -1.62]);
  const verdeM = BM("#58f090", 0.9); P(new THREE.PlaneGeometry(0.42, 0.31), verdeM, [-0.12, 0.31, -1.565]); P(new THREE.BoxGeometry(1.44, 0.05, 0.5), BM("#5a3218", 1), [0, 0.07, -1.6]);
  if (el) { el.root.removeFromParent(); el.position.set(-0.1, -0.68, -0.72); el.heading = el.root.rotation.y = Math.PI - 0.28; el.sitting = el.typing = true; el.root.visible = true; cuarto.add(el.root); }
  if (noche !== "verano") P(new THREE.PlaneGeometry(0.97, 1.13), new THREE.MeshStandardMaterial({ color: "#ffe6c4", transparent: true, opacity: 0.07, roughness: 0.2, depthWrite: false }), [0, 0.57, 0.02]);
  const cortina = P(new THREE.PlaneGeometry(0.34, 1.08, 10, 8), BM("#c98a52", 0.75), [0.36, 0.57, -0.05]), cg = cortina.geometry.getAttribute("position") as THREE.BufferAttribute, c0 = cg.array.slice();
  const suLuz = new THREE.PointLight("#ffab55", 2.6, 3.2, 1.4); suLuz.position.set(-2.95, suelo + 0.78, -1.1); scene.add(suLuz);
  const derrame = new THREE.PointLight("#ffae5c", 1.5, 2.6, 1.6); derrame.position.set(-3.3, suelo + 0.25, 0.62); scene.add(derrame);

  // ---------------------------------------------------------------- luces, cielo y mesa
  const luna = new THREE.DirectionalLight(A.luna[0], A.luna[1]); luna.position.set(noche === "alba" ? -14 : 9, 15, 13); luna.castShadow = true; luna.shadow.mapSize.set(2048, 2048); luna.shadow.normalBias = 0.03; luna.shadow.bias = -0.0003; luna.shadow.radius = 4; Object.assign(luna.shadow.camera, { left: -13, right: 13, top: 13, bottom: -8, near: 2, far: 45 }); scene.add(luna);
  const hemi = new THREE.HemisphereLight(A.hemi[0], A.hemi[1], A.hemi[2]); scene.add(hemi);
  const lampara = new THREE.PointLight("#ffcd8e", noche === "alba" ? 5 : 11, 9, 1.7); lampara.position.set(-0.9, 3.95, 2.5); scene.add(lampara);
  const laton = new THREE.PointLight("#ffd9a0", 3.2, 4.5, 1.5); laton.position.set(-4.9, -0.1, 9.4); scene.add(laton);
  const cabina = new THREE.PointLight("#e2f2ff", 3.4, 4, 1.8); cabina.position.set(7.5, 2.1, 1.9); scene.add(cabina);
  const dome = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color(A.cielo[0]) }, b: { value: new THREE.Color(A.cielo[1]) }, n: { value: noche === "alba" ? 0.12 : noche === "ventisca" ? 0 : 1 }, f: { value: new THREE.Color(0, 0, 0) } },
    vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}",
    fragmentShader: `varying vec3 d;uniform vec3 a,b,f;uniform float n;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(b,a,smoothstep(0.,.5,y));vec2 g=e.xz/(e.y+.6)*70.;c+=n*step(.9935,h(floor(g)))*smoothstep(.5,.1,length(fract(g)-.5))*smoothstep(.02,.3,y)*.8;c+=f*smoothstep(.75,.0,y);gl_FragColor=vec4(c,1.);}` });
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), dome); cielo.frustumCulled = false; cielo.renderOrder = -10; dyn.add(cielo);
  const mesa = new THREE.Mesh(new THREE.CircleGeometry(80, 64), new THREE.ShaderMaterial({ uniforms: { c: { value: new THREE.Color(A.cielo[2]) }, b: { value: new THREE.Color(A.cielo[1]) }, f: { value: dome.uniforms.f.value } }, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 p;uniform vec3 c,b,f;void main(){float r=length(p);vec2 q=abs(p)-vec2(9.7,6.5);float d=length(max(q,0.))+min(max(q.x,q.y),0.);vec3 o=mix(c,b+f,smoothstep(16.,60.,r));o*=mix(1.,.3,exp(-max(d,0.)*.5));gl_FragColor=vec4(o,1.);}" })); mesa.rotation.x = -Math.PI / 2; mesa.position.set(0, -0.92, 1.2); dyn.add(mesa);

  // copos
  const copos = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, v: { value: A.viento } },
    vertexShader: "attribute float s;uniform float t,v;varying float a;void main(){vec3 p=position;float f=fract(s*9.1+t*(.045+s*.03)*(1.+v*.9));p.y=.1+(1.-f)*15.;p.x=mod(p.x+10.+f*v*9.+sin(t*.8+s*50.)*.35,20.)-10.;p.z+=cos(t*.6+s*30.)*.25;a=smoothstep(0.,.06,f)*smoothstep(1.,.97,f);vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.7,(46.+s*62.)/-m.z*(projectionMatrix[1][1]/4.6))*step(.02,a);gl_Position=projectionMatrix*m;}",
    fragmentShader: "varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5*a)discard;gl_FragColor=vec4(mix(vec3(.84,.9,1.),vec3(.42,.52,.72),smoothstep(.15,.5,d)),1.);}" });
  if (A.copos) { const p = new Float32Array(A.copos * 3), s = new Float32Array(A.copos); for (let i = 0; i < A.copos; i++) { p.set([rnd(-10, 10), 0, rnd(-1, 7.4)], i * 3); s[i] = rnd(); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 1)); const m = new THREE.Points(g, copos); m.frustumCulled = false; dyn.add(m); }

  // polillas en la farola, solo en agosto
  const pol = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(15), 3)), new THREE.PointsMaterial({ color: "#ffe9c0", size: 0.075 })); pol.frustumCulled = false; pol.visible = noche === "verano"; dyn.add(pol);

  // cohetes: cuatro ramilletes que se reutilizan
  const N = 90, dirs = new Float32Array(N * 3), az = new Float32Array(N); for (let i = 0; i < N; i++) { const y = 1 - (2 * (i + 0.5)) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); az[i] = rnd(); }
  const ram = noche === "nochevieja" ? [...Array(4)].map(() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(dirs, 3)); g.setAttribute("s", new THREE.BufferAttribute(az, 1)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, o: { value: new THREE.Vector3() }, c: { value: new THREE.Color() }, r: { value: 2 } },
    vertexShader: "attribute float s;uniform float k,r;uniform vec3 o;varying float a;void main(){float e=1.-pow(1.-k,3.);vec3 p=o+position*r*e*(.82+s*.25);p.y-=k*k*1.3;a=(1.-smoothstep(.55,1.,k))*(.6+.4*sin(k*60.+s*40.)*step(.5,k));vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=(150.-k*70.)/-m.z*(projectionMatrix[1][1]/4.6);gl_Position=projectionMatrix*m;}", fragmentShader: "uniform vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4((c+smoothstep(.2,.0,d))*smoothstep(.5,.05,d)*a*1.7,1.);}" }), q = new THREE.Points(g, m); q.frustumCulled = false; q.visible = false; dyn.add(q); return { q, m, k: 1 }; }) : [];
  let turno = 0; const destello = new THREE.Color(0, 0, 0), tono = new THREE.Color();

  // el último tranvía
  const tren = new THREE.Group(); tren.visible = false; tren.position.set(-26, 0, 5.15); dyn.add(tren);
  if (noche === "verano" || noche === "ventisca") {
    const t4 = taller(), q = t4.k, m = t4.mat, verde = "#3f7a55", crema4 = "#e9dfc6";
    const dentroT = T.canvasTex(1024, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#fff0c4"); g.addColorStop(0.5, "#eebc70"); g.addColorStop(1, "#a86e38"); c.fillStyle = g; c.fillRect(0, 0, 1024, 128); c.fillStyle = "#fff8de"; c.fillRect(0, 8, 1024, 9); for (let i = 0; i < 16; i++) { c.fillStyle = "#6b3d26"; c.beginPath(); c.roundRect(14 + i * 64, 78, 34, 60, 9); c.fill(); c.strokeStyle = "#c99a4e"; c.lineWidth = 3; c.beginPath(); c.moveTo(56 + i * 64, 14); c.lineTo(56 + i * 64, 128); c.stroke(); } });
    const ven = new THREE.MeshBasicMaterial({ map: dentroT, color: new THREE.Color(0.95, 0.95, 0.95) }), faro = glow("#fff2cf", 5);
    for (const [o, cabeza] of [[0, false], [7.3, true]] as const) {
      q.add(rbox(6.9, 1.0, 1.9, 0.3, 5), m.pintura, verde, { p: [o, 0.95, 0] }); q.add(rbox(6.9, 1.5, 1.9, 0.34, 5), m.pintura, crema4, { p: [o, 1.98, 0] }); q.add(rbox(6.94, 0.07, 1.94, 0.03, 2), m.pintura, "#c9a24a", { p: [o, 1.38, 0] }); q.add(rbox(6.3, 0.22, 1.5, 0.1, 3), m.pintura, "#7b8386", { p: [o, 2.8, 0] }); q.add(rbox(6.2, 0.34, 1.5, 0.05), m.mate, "#1c1e22", { p: [o, 0.32, 0] });
      const w = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 0.72), ven); w.position.set(o - 0.1, 1.98, 0.957); tren.add(w); for (let i = 0; i <= 8; i++) q.add(rbox(0.09, 0.8, 0.05, 0.02), m.pintura, crema4, { p: [o - 2.85 + i * 0.6875, 1.98, 0.955] }); for (const y of [1.6, 2.36]) q.add(rbox(5.6, 0.07, 0.05, 0.02), m.pintura, crema4, { p: [o - 0.1, y, 0.955] });
      for (const a of [-1.9, 1.1]) { q.add(rbox(0.62, 1.6, 0.05, 0.03), m.pintura, "#35684a", { p: [o + a, 1.3, 0.962] }); q.add(rbox(0.02, 1.5, 0.06, 0.005), m.mate, "#1d3a2a", { p: [o + a, 1.3, 0.966] }); const v = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.62), ven); v.position.set(o + a, 1.72, 0.99); tren.add(v); }
      for (const a of [-2.2, -1.5, 1.5, 2.2]) q.add(rcyl(0.25, 0.25, 0.12, 0.03, 20), m.metal, "#3a3d44", { p: [o + a, 0.26, 0.66], r: [Math.PI / 2, 0, 0] });
      if (cabeza) { const x = o + 3.45; const p = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.78), new THREE.MeshStandardMaterial({ color: "#1a2233", roughness: 0.12, emissive: "#6b4a22", emissiveIntensity: 0.5 })); p.position.set(x + 0.004, 1.94, 0); p.rotation.y = Math.PI / 2; tren.add(p); for (const z of [-0.55, 0.55]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), faro); b.position.set(x - 0.02, 0.98, z); b.scale.x = 0.4; tren.add(b); } q.add(rbox(0.16, 0.14, 1.5, 0.04), m.metal, "#9aa0a6", { p: [x, 0.52, 0] });
        const n = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: T.canvasTex(128, 64, (c) => { c.fillStyle = "#171310"; c.fillRect(0, 0, 128, 64); c.fillStyle = "#ffdf9a"; c.font = `800 50px ${T.SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("11", 64, 36); }) })); n.position.set(o + 2.55, 2.46, 0.99); tren.add(n); } else { q.add(rbox(0.42, 1.5, 1.4, 0.05), m.mate, "#22242a", { p: [o + 3.62, 1.5, 0] }); }
    }
    q.add(tube([[7.0, 2.9, 0], [7.5, 3.4, 0], [7.0, 3.92, 0]], 0.03, 2, 6), m.metal, "#4a4f55"); q.add(tube([[7.9, 2.9, 0], [7.5, 3.4, 0], [7.9, 3.92, 0]], 0.03, 2, 6), m.metal, "#4a4f55"); q.add(rbox(1.1, 0.05, 1.1, 0.02), m.metal, "#4a4f55", { p: [7.45, 3.94, 0] });
    const l = new THREE.PointLight("#ffd693", 5, 5, 1.7); l.position.set(4, 1.3, 2.1); tren.add(l); const d = new THREE.SpotLight("#fff0cc", 30, 12, 0.42, 0.8, 1.4); d.position.set(10.9, 1.0, 0); d.target.position.set(17, 0, 0.2); tren.add(d, d.target); tren.add(q.build(), t4.dyn);
  }
  let viaje = -1;

  scene.add(k.build(), dyn);
  const F: Fachada = {
    scene, luz: 1,
    cohete() { const r = ram[turno++ % ram.length]; if (!r) return; r.k = 0; r.q.visible = true; tono.setHSL([0.02, 0.1, 0.38, 0.56, 0.86][(Math.random() * 5) | 0], 0.95, 0.56); r.m.uniforms.c.value.copy(tono); r.m.uniforms.o.value.set((Math.random() < 0.5 ? -1 : 1) * (6.5 + Math.random() * 7.5), 12.6 + Math.random() * 2.6, -9); r.m.uniforms.r.value = 2 + Math.random() * 1.5; destello.copy(tono); },
    tranvia() { if (tren.children.length) { viaje = 0; tren.visible = true; } },
    update(dt, t) {
      copos.uniforms.t.value = t; for (const r of ram) if (r.q.visible) { r.k += dt / 2.1; r.m.uniforms.k.value = Math.min(1, r.k); if (r.k >= 1) r.q.visible = false; }
      destello.multiplyScalar(Math.exp(-dt * 2.2)); dome.uniforms.f.value.copy(destello).multiplyScalar(0.34); hemi.color.set(A.hemi[0]).add(tono.copy(destello).multiplyScalar(1.5)); hemi.intensity = A.hemi[2] * (1 + destello.r + destello.g + destello.b);
      const e = F.luz * (1 + Math.sin(t * 2.3) * 0.012); for (const m of dentro) m.color.copy(m.userData.base as THREE.Color).multiplyScalar(Math.max(0.012, e)); suLuz.intensity = 2.6 * e; derrame.intensity = 1.5 * e; verdeM.color.multiplyScalar(0.85 + Math.sin(t * 9) * 0.15);
      el?.update(dt); if (brasa) brasa.scale.setScalar(0.7 + Math.max(0, Math.sin(t * 0.9)) ** 6 * 0.9);
      if (pol.visible) { const q = pol.geometry.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < 5; i++) { const a = t * (1.3 + i * 0.37) + i * 2, R = 0.3 + 0.16 * Math.sin(t * 1.7 + i * 3); q.setXYZ(i, -0.9 + Math.cos(a) * R, 4.0 + Math.sin(t * 2.3 + i * 1.9) * 0.22, 2.3 + Math.sin(a) * R); } q.needsUpdate = true; }
      const v = noche === "verano" ? 1 : 0.15; for (let i = 0; i < cg.count; i++) { const x = c0[i * 3], y = c0[i * 3 + 1]; cg.setXYZ(i, x + Math.sin(t * 0.8 + y * 2) * 0.05 * v * (0.54 - y), y, Math.sin(x * 34) * 0.03 + Math.sin(t * 1.3 + y * 3 + x * 5) * 0.07 * v * (0.54 - y)); } cg.needsUpdate = true;
      if (viaje >= 0) { viaje += dt; tren.position.x = -26 + viaje * 6.2; if (tren.position.x > 30) { viaje = -1; tren.visible = false; } }
    },
    dispose() { el?.root.removeFromParent(); scene.traverse((o) => { if ((o as THREE.Light).isLight) (o as THREE.Light).dispose(); const m = o as THREE.Mesh; m.geometry?.dispose(); for (const x of [m.material].flat()) if (x) { for (const v of Object.values(x)) if (v instanceof THREE.Texture && v !== env) v.dispose(); x.dispose(); } }); },
  };
  return F;
}
