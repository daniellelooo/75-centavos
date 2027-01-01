// Los personajes: una sola malla esculpida por figura (tools/maqueta/esculpir), con huesos, y la cara
// pintada en un lienzo que cambia con el ánimo. La pose que toca la persiguen resortes (cuerpo.ts), con los
// pies clavados al suelo, para que el movimiento tenga peso.
import * as THREE from "three";
import { campana, ciclo, clamp, doblar, Pie, pisada, Resorte, Resorte3, suave, Trazo, type Andar } from "./cuerpo";
import { rnd, tube, turned, type V3 } from "../engine/build";
import { canvasTex, checks, noruego, redraw, type Ctx } from "../engine/textures";

export type Mentor = "margarita" | "gus" | "rochy";
export interface Molde { /** solo el gato: [x, y, z, padre] de cada hueso */ huesos?: number[][]; n: number; i: number; tono: string; sx: number; rz: number; lx: number; pesado: boolean; falda: boolean; trenza: V3 | null; cejas: V3 | null; hombro: number; cadera: number; rodilla: number; cuello: number }
export const moldes = new Map<string, { m: Molde; g: THREE.BufferGeometry }>();

/** Trae las figuras esculpidas; hay que esperarla antes de crear ninguna Figure. */
export async function cargarFiguras(quien: string[] = ["sam", "ruth", "kessler", "margarita", "gus", "rochy"]): Promise<void> {
  await Promise.all(quien.filter((w) => !moldes.has(w)).map(async (w) => {
    const r = await fetch(`${import.meta.env.BASE_URL}maqueta/figuras/${w}.fig`); if (!r.ok) throw new Error(`No se pudo cargar la figura ${w}`);
    const b = await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(), h = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h))) as Molde, o = 4 + h, end = o + m.n * 32;
    const g = new THREE.BufferGeometry(), i8 = new THREE.InterleavedBuffer(new Int8Array(b, o, m.n * 32), 32), u8 = new THREE.InterleavedBuffer(new Uint8Array(b, o, m.n * 32), 32), i16 = new THREE.InterleavedBuffer(new Int16Array(b, o, m.n * 16), 16);
    const at = (d: THREE.InterleavedBuffer, n: number, k: number, norm: boolean) => new THREE.InterleavedBufferAttribute(d, n, k, norm);
    g.setAttribute("position", at(i16, 3, 0, true)); g.setAttribute("normal", at(i8, 3, 8, true)); g.setAttribute("color", at(u8, 3, 12, true)); g.setAttribute("uv", at(i16, 2, 8, true));
    g.setAttribute("skinIndex", at(u8, 4, 20, false)); g.setAttribute("skinWeight", at(u8, 4, 24, true)); g.setAttribute("datos", at(u8, 3, 28, false));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, end, m.i), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.75, 0), 1.1); g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.9, 0, -0.9), new THREE.Vector3(0.9, 1.7, 0.9));
    moldes.set(w, { m, g });
  }));
}

const franela = () => canvasTex(256, 256, (c) => {
  c.fillStyle = "#c23b30"; c.fillRect(0, 0, 256, 256);
  c.fillStyle = "rgba(44,26,42,.84)"; c.fillRect(0, 28, 256, 62); c.fillRect(0, 156, 256, 62);
  c.fillStyle = "rgba(60,20,34,.5)"; c.fillRect(34, 0, 44, 256); c.fillRect(162, 0, 44, 256);
  c.fillStyle = "rgba(250,220,176,.5)"; for (const k of [16, 144]) { c.fillRect(k, 0, 5, 256); c.fillRect(0, k - 6, 256, 5); }
});
/** Un único material por figura: piel, pelo y tela se distinguen por los datos de cada vértice. */
export function material(cara: THREE.Texture, tela: THREE.Texture | null): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0 }); m.userData.figura = true;
  if (tela) tela.wrapS = tela.wrapT = THREE.RepeatWrapping;
  m.onBeforeCompile = (s) => {
    s.uniforms.tCara = { value: cara }; s.uniforms.tTela = { value: tela ?? cara };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 datos;varying vec3 vD;varying vec2 vU;").replace("#include <begin_vertex>", "vec3 transformed=position*2.;vD=vec3(datos.x,datos.yz/255.);vU=uv*8.;").replace("#include <color_vertex>", "vColor=vec4(pow(color.rgb,vec3(2.2)),1.);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D tCara,tTela;varying vec3 vD;varying vec2 vU;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        if(vD.x>1.5)diffuseColor.rgb=texture2D(tTela,vU).rgb;else if(vD.x>.001)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tCara,vU).rgb,vD.x);
        diffuseColor.rgb*=mix(vec3(.62,.42,.40),vec3(1.),vD.z);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=vD.y;")
      // borde aterciopelado: la luz que ya llega se recoge un poco más de canto
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        {float f=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6);reflectedLight.directDiffuse*=1.+f*.75;reflectedLight.indirectDiffuse*=(1.+f*1.5)*mix(.55,1.,vD.z);reflectedLight.indirectSpecular*=vD.z;}`);
  };
  return m;
}
const paint = (color: string, roughness = 0.4) => new THREE.MeshStandardMaterial({ color, roughness });

export type Mood = "normal" | "sorpresa" | "serio" | "alegre" | "preocupado" | "risa";
type Who = "sam" | "ruth" | "kessler";
/** Los de las otras historias, que salen en la portada. */
export type Otro = "lena" | "wes" | "nora" | "pat" | "iris" | "penrose" | "camilo" | "beatriz" | "kraus" | "dot" | "grant" | "vogel" | "comisaria";
interface Face { iris: string; luz: string; brow: string; browW: number; lash: boolean; blush: string; lip: string; freckles?: boolean; old?: boolean; suave?: boolean; barba?: boolean; ojeras?: boolean; /** párpado en reposo, inclinación del ojo, ancho y boca propia: el carácter */ lid?: number; cae?: number; ancho?: number; boca?: "duda" | "lista" | "seca" | "dulce" | "bigote" | "ladeada"; mouthY: number; eye: number; tono?: string }
const FACES: Record<Who | Mentor | Otro, Face> = {
  sam: { iris: "#5a351d", luz: "#b87a42", brow: "#2a2850", browW: 12, lash: false, blush: "rgba(226,92,62,.34)", lip: "#8a3a2c", mouthY: 388, eye: 1.12, lid: 6, cae: 0.1, boca: "duda" },
  ruth: { iris: "#1f6a4e", luz: "#6fc598", brow: "#a8411c", browW: 9, lash: true, blush: "rgba(236,84,74,.42)", lip: "#b23f38", freckles: true, mouthY: 386, eye: 1.2, lid: 0, cae: -0.1, ancho: 1.06, boca: "lista" },
  kessler: { iris: "#35527e", luz: "#86aad2", brow: "", browW: 0, lash: false, blush: "rgba(224,88,60,.38)", lip: "#8c4234", old: true, mouthY: 416, eye: 0.86, lid: 21, cae: 0.12, boca: "seca" },
  margarita: { iris: "#573783", luz: "#a987d6", brow: "#a3a3b8", browW: 10, lash: true, blush: "rgba(232,92,82,.36)", lip: "#b0433e", suave: true, mouthY: 387, eye: 1.06, lid: 8, cae: 0.06, ancho: 1.04, boca: "dulce" },
  gus: { iris: "#47632f", luz: "#9cb673", brow: "", browW: 0, lash: false, blush: "rgba(222,78,48,.4)", lip: "#8c4234", old: true, mouthY: 393, eye: 0.9, lid: 13, cae: 0.04, boca: "bigote" },
  rochy: { iris: "#4b2e18", luz: "#a9743f", brow: "#4f331f", browW: 14, lash: false, blush: "rgba(232,96,64,.38)", lip: "#94453a", barba: true, mouthY: 392, eye: 1.08, lid: 25, cae: 0.05, ancho: 1.08, boca: "ladeada" },
  lena: { iris: "#2f6a55", luz: "#7cc4a4", brow: "#4a2f1e", browW: 10, lash: true, blush: "rgba(236,92,74,.42)", lip: "#b23f38", lid: 0, cae: -0.06, ancho: 1.06, boca: "lista", mouthY: 387, eye: 1.18 },
  wes: { iris: "#4a3480", luz: "#9c84dc", brow: "#1b8378", browW: 13, lash: false, blush: "rgba(232,92,70,.34)", lip: "#94453a", lid: 8, cae: -0.12, boca: "ladeada", mouthY: 388, eye: 1.05 },
  nora: { iris: "#6a4220", luz: "#c08a4c", brow: "#8a4626", browW: 9, lash: true, blush: "rgba(236,92,74,.4)", lip: "#b5483c", lid: 4, cae: 0.05, ancho: 1.03, boca: "dulce", mouthY: 387, eye: 1.12 },
  pat: { iris: "#2c2a44", luz: "#6d6a9c", brow: "#2a2638", browW: 9, lash: true, blush: "rgba(232,92,82,.36)", lip: "#b4504a", lid: 16, cae: -0.06, ancho: 1.08, boca: "ladeada", mouthY: 387, eye: 1.1 },
  iris: { iris: "#3c6236", luz: "#8fbc78", brow: "#4a2f1e", browW: 10, lash: true, blush: "rgba(236,92,74,.38)", lip: "#a8443a", lid: 7, cae: -0.08, boca: "lista", mouthY: 387, eye: 1.1 },
  penrose: { iris: "#40577e", luz: "#8fb0d8", brow: "#94794e", browW: 12, lash: false, blush: "rgba(232,92,70,.34)", lip: "#94453a", lid: 5, cae: 0.12, boca: "duda", mouthY: 390, eye: 1.02 },
  camilo: { iris: "#3a2214", luz: "#99663c", brow: "#241d2c", browW: 14, lash: false, blush: "rgba(206,72,46,.36)", lip: "#7e3426", lid: 0, cae: 0.02, boca: "duda", mouthY: 388, eye: 1.12 },
  beatriz: { iris: "#4e301e", luz: "#a87448", brow: "#4a2c20", browW: 11, lash: true, blush: "rgba(232,86,74,.42)", lip: "#c02f3c", suave: true, lid: 12, cae: -0.04, ancho: 1.05, boca: "dulce", mouthY: 389, eye: 1.0 },
  kraus: { iris: "#3d2a18", luz: "#b98748", brow: "#4a2b1a", browW: 15, lash: false, blush: "rgba(230,92,58,.44)", lip: "#94453a", lid: 0, cae: -0.1, ancho: 1.04, boca: "lista", mouthY: 389, eye: 1.04 },
  dot: { iris: "#4c5b6a", luz: "#a9bccb", brow: "#56515e", browW: 9, lash: false, blush: "rgba(224,88,72,.3)", lip: "#a04a44", suave: true, lid: 21, cae: 0.05, ancho: 1.02, boca: "seca", mouthY: 391, eye: 1.0 },
  vogel: { iris: "#3f5f78", luz: "#a5c8d8", brow: "#7a5a33", browW: 11, lash: false, blush: "rgba(226,100,84,.34)", lip: "#934a3e", ojeras: true, lid: 11, cae: 0.13, ancho: 1.03, boca: "duda", mouthY: 388, eye: 1.13 },
  comisaria: { iris: "#4b5a4a", luz: "#a9bd9a", brow: "#6f6a70", browW: 11, lash: true, blush: "rgba(222,92,74,.28)", lip: "#9c443c", ojeras: true, lid: 15, cae: 0.02, ancho: 1.02, boca: "seca", mouthY: 390, eye: 1.02 },
  grant: { iris: "#3f6a84", luz: "#a8cfe0", brow: "#a0743a", browW: 10, lash: false, blush: "rgba(232,104,80,.26)", lip: "#a85a4c", lid: 12, cae: -0.05, boca: "ladeada", mouthY: 389, eye: 0.96 },
};
/** Formas de la boca al hablar: cerrada, entreabierta, a, e, o. */
type Mouth = 0 | 1 | 2 | 3 | 4;

/** Cejas por ánimo: [giro hacia el centro (positivo = ceño), altura]. */
const BROWS: Record<Mood, [number, number]> = { normal: [0.02, 0], sorpresa: [-0.1, 15], serio: [0.3, -9], alegre: [-0.1, 6], preocupado: [-0.42, 5], risa: [-0.16, 10] };

function paintFace(c: Ctx, f: Face, mood: Mood, blink: boolean, mouth: Mouth, gaze: number) {
  const S = c.canvas.width / 512; c.setTransform(S, 0, 0, S, 0, 0); c.fillStyle = f.tono ?? "#f0b68c"; c.fillRect(0, 0, 512, 512);
  const eyeY = 286, dx = 91, tall = mood === "sorpresa" ? 1.16 : mood === "preocupado" ? 1.04 : 1, ink = f.old ? "#4a2a20" : "#2a1712";
  c.lineCap = c.lineJoin = "round";
  if (f.old) { // arrugas de la frente, bolsas y pliegues junto a la boca
    c.strokeStyle = "rgba(196,104,74,.62)"; c.lineWidth = 6; const up = mood === "sorpresa" || mood === "preocupado" ? 1 : 0;
    for (let i = 0; i < 2 + up; i++) for (const s of [-1, 1]) { const y = 168 - i * 25; c.beginPath(); c.moveTo(256 + s * 14, y + 2); c.quadraticCurveTo(256 + s * 42, y - 7 - up * 4, 256 + s * (76 - i * 14), y + 3); c.stroke(); }
    if (mood === "serio") for (const s of [-1, 1]) { c.lineWidth = 5; c.beginPath(); c.moveTo(256 + s * 10, 212); c.lineTo(256 + s * 8, 236); c.stroke(); }
    c.strokeStyle = "rgba(190,98,70,.5)"; c.lineWidth = 5;
    for (const s of [-1, 1]) { c.beginPath(); c.arc(256 + s * dx, eyeY + 20, 34, 0.7, Math.PI - 0.7); c.stroke(); c.beginPath(); c.moveTo(256 + s * 88, 372); c.quadraticCurveTo(256 + s * 112, 394, 256 + s * 100, 424); c.stroke(); }
  }
  if (f.suave) for (const s of [-1, 1]) { // edad sin dureza: patas de gallo, ojeras y el pliegue de la sonrisa
    c.strokeStyle = "rgba(196,112,82,.36)"; c.lineWidth = 3.5; for (const a of [-0.35, 0.05, 0.45]) { c.beginPath(); c.moveTo(256 + s * (dx + 46), eyeY + 6 + a * 18); c.lineTo(256 + s * (dx + 60), eyeY + 6 + a * 46); c.stroke(); }
    c.beginPath(); c.arc(256 + s * dx, eyeY + 26, 34, 0.85, Math.PI - 0.85); c.stroke(); c.beginPath(); c.moveTo(256 + s * 56, 356); c.quadraticCurveTo(256 + s * 72, 372, 256 + s * 66, 394); c.stroke();
  }
  if (f.ojeras) for (const s of [-1, 1]) { // noches sin dormir
    const n = c.createRadialGradient(256 + s * dx, eyeY + 42, 8, 256 + s * dx, eyeY + 42, 62); n.addColorStop(0, "rgba(122,62,92,.42)"); n.addColorStop(1, "rgba(122,62,92,0)"); c.fillStyle = n; c.fillRect(256 + s * dx - 70, eyeY - 10, 140, 120);
    c.strokeStyle = "rgba(140,74,84,.5)"; c.lineWidth = 4; c.beginPath(); c.arc(256 + s * dx, eyeY + 24, 38, 0.75, Math.PI - 0.75); c.stroke();
  }
  if (f.barba) { // barba de tres días y papada
    const n = c.createRadialGradient(256, 396, 40, 256, 396, 150); n.addColorStop(0, "rgba(120,84,62,.2)"); n.addColorStop(1, "rgba(120,84,62,0)"); c.fillStyle = n; c.fillRect(90, 330, 332, 182);
    c.fillStyle = "rgba(96,62,44,.5)"; for (let i = 0; i < 130; i++) { const a = (i * 2.39996) % 6.283, q = Math.sqrt((i + 6) / 136), x = 256 + Math.cos(a) * q * 128, y = 420 + Math.sin(a) * q * 60; if (Math.hypot((x - 256) / 46, (y - 392) / 26) < 1) continue; c.beginPath(); c.arc(x, y, 2.1, 0, 7); c.fill(); }
    c.strokeStyle = "rgba(200,112,76,.55)"; c.lineWidth = 6; c.beginPath(); c.moveTo(200, 452); c.quadraticCurveTo(256, 472, 312, 452); c.stroke();
  }
  for (const s of [-1, 1]) {
    c.save(); c.translate(256 + s * dx, eyeY);
    const warm = mood === "alegre" || mood === "risa" ? 1 : 0.72, g = c.createRadialGradient(s * 34, 74, 2, s * 34, 74, 56);
    g.addColorStop(0, f.blush); g.addColorStop(1, "rgba(220,90,70,0)"); c.globalAlpha = warm; c.fillStyle = g; c.fillRect(-100, 10, 200, 140); c.globalAlpha = 1;
    if (f.freckles) { c.fillStyle = "rgba(176,82,44,.55)"; for (const [x, y, r] of [[14, 60, 3.4], [30, 70, 3], [44, 58, 3.2], [24, 84, 2.6], [2, 72, 2.6]]) { c.beginPath(); c.arc(s * x, y, r, 0, 7); c.fill(); } }
    c.strokeStyle = ink; c.rotate(s * (f.cae ?? 0)); c.scale(f.eye * (f.ancho ?? 1), f.eye);
    if (mood === "risa") { c.lineWidth = 10; c.beginPath(); c.arc(0, 22, 34, Math.PI * 1.13, Math.PI * 1.87); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(s * 34, 8); c.lineTo(s * 46, 0); c.stroke(); }
    else if (blink) { c.lineWidth = 9; c.beginPath(); c.arc(0, -12, 34, Math.PI * 0.16, Math.PI * 0.84); c.stroke(); }
    else {
      c.scale(1, tall);
      // cuánto baja el párpado de arriba y cuánto sube el de abajo
      const own = f.lid ?? 3, lid = mood === "sorpresa" ? 0 : mood === "serio" ? Math.max(own, 21) : mood === "preocupado" ? own * 0.6 + 3 : own, low = mood === "alegre" ? 20 : 0;
      const pup = mood === "sorpresa" ? 0.8 : 1, px = -s * 2 + gaze * 8, py = mood === "preocupado" ? 5 : 3, W = 36, H = 45;
      const forma = () => { c.beginPath(); c.moveTo(-W, 4); c.bezierCurveTo(-W, -H * 0.86 + lid, -W * 0.5, -H + lid, 0, -H + lid); c.bezierCurveTo(W * 0.5, -H + lid, W, -H * 0.86 + lid, W, 4); c.bezierCurveTo(W, H * 0.8 - low, W * 0.55, H - low * 1.6, 0, H - low * 1.6); c.bezierCurveTo(-W * 0.55, H - low * 1.6, -W, H * 0.8 - low, -W, 4); c.closePath(); };
      c.save(); forma(); c.clip();
      c.fillStyle = "#fffaf2"; c.fillRect(-50, -60, 100, 120);
      const rx = 27 * pup, ry = 37 * pup, ig = c.createLinearGradient(0, py - ry, 0, py + ry); ig.addColorStop(0, "#1b0f14"); ig.addColorStop(0.42, f.iris); ig.addColorStop(1, f.luz);
      c.fillStyle = ig; c.beginPath(); c.ellipse(px, py, rx, ry, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(24,12,16,.75)"; c.lineWidth = 4; c.stroke();
      c.fillStyle = "#140b10"; c.beginPath(); c.ellipse(px, py - 1, 13.5 * pup, 20 * pup, 0, 0, 7); c.fill();
      c.fillStyle = "rgba(58,26,34,.26)"; c.fillRect(-50, -60, 100, 60 - H + lid + 17); // sombra del párpado
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(px + 10, py - 14, 9.5, 11.5, 0.2, 0, 7); c.fill(); c.globalAlpha = 0.8; c.beginPath(); c.arc(px - 10, py + 17, 5, 0, 7); c.fill(); c.globalAlpha = 1;
      c.restore();
      // pestaña de arriba: una línea que engorda en el centro y se afila en las puntas
      c.fillStyle = c.strokeStyle = ink; const top = -H + lid, g2 = f.old ? 8 : 10;
      c.beginPath(); c.moveTo(-W - 3, 2); c.bezierCurveTo(-W - 3, -H * 0.9 + lid, -W * 0.55, top - g2 * 0.7, 0, top - g2 * 0.7); c.bezierCurveTo(W * 0.55, top - g2 * 0.7, W + 3, -H * 0.9 + lid, W + 3, 2); c.bezierCurveTo(W - 3, -H * 0.72 + lid, W * 0.5, top + g2 * 0.5, 0, top + g2 * 0.5); c.bezierCurveTo(-W * 0.5, top + g2 * 0.5, -W + 3, -H * 0.72 + lid, -W - 3, 2); c.closePath(); c.fill();
      c.lineWidth = low ? 5 : 3; c.globalAlpha = low ? 1 : 0.45; c.beginPath(); c.moveTo(-W * 0.62, H * 0.8 - low * 1.5); c.quadraticCurveTo(0, H + 3 - low * 1.75, W * 0.62, H * 0.8 - low * 1.5); c.stroke(); c.globalAlpha = 1;
      if (f.lash) { c.lineWidth = 6; for (const [x, y, u, v] of [[33, -16, 47, -25], [27, -30, 37, -42]]) { c.beginPath(); c.moveTo(s * x, y + lid); c.lineTo(s * u, y + lid + v - y); c.stroke(); } }
    }
    c.restore();
    if (f.browW) {
      const [turn, lift] = BROWS[mood]; c.save(); c.translate(256 + s * dx, eyeY - 72 - lift); c.rotate(-s * turn); c.fillStyle = f.brow; const h = f.browW, ar = mood === "serio" ? 3 : 10;
      c.beginPath(); c.moveTo(-s * 28, h * 0.5); c.quadraticCurveTo(-s * 30, -h * 0.6, -s * 20, -h * 0.7 - ar * 0.4); c.quadraticCurveTo(s * 6, -ar - h, s * 34, 5); c.quadraticCurveTo(s * 6, -ar + h * 0.5, -s * 28, h * 0.5); c.fill(); c.restore();
    }
  }
  if (mood === "preocupado") { // gota de sudor
    c.save(); c.translate(...((f.old ? [388, 176] : [408, 338]) as [number, number])); c.fillStyle = "#a9dcf2"; c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(14, 0, 14, 16, 0, 16); c.bezierCurveTo(-14, 16, -14, 0, 0, -20); c.fill(); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(-4, 5, 3, 5, 0, 0, 7); c.fill(); c.restore();
  }
  // ---- boca
  const up = mood === "alegre" || mood === "risa" ? 1 : mood === "preocupado" ? -0.8 : mood === "serio" ? -0.25 : 0.35;
  c.save(); c.translate(256, f.mouthY); c.strokeStyle = f.lip; c.lineWidth = 7;
  c.scale(f.old ? 1.12 : 1.24, f.old ? 0.98 : 1.2);
  const open = (w: number, h: number, teeth: boolean) => { // comisuras arriba o abajo según el ánimo
    const y = -up * 7; c.beginPath(); c.moveTo(-w, y); c.quadraticCurveTo(0, y + up * 7 - 3, w, y); c.bezierCurveTo(w * 0.9, h * 1.25 + y, -w * 0.9, h * 1.25 + y, -w, y); c.closePath();
    c.fillStyle = "#5c1a1c"; c.fill(); c.save(); c.clip();
    if (teeth) { c.fillStyle = "#fff8ec"; c.fillRect(-w, y - 9, w * 2, 9 + Math.min(10, h * 0.42)); }
    c.fillStyle = "#dd6f62"; c.beginPath(); c.ellipse(0, y + h * 1.0, w * 0.6, h * 0.36, 0, 0, 7); c.fill(); c.restore(); c.lineWidth = 5; c.stroke();
  };
  const round = (w: number, h: number) => { c.fillStyle = "#5c1a1c"; c.beginPath(); c.ellipse(0, 2, w, h, 0, 0, 7); c.fill(); c.lineWidth = 5; c.stroke(); };
  if (mouth === 1) open(17, 11, false);
  else if (mouth === 2) open(mood === "risa" ? 36 : 25, mood === "risa" ? 36 : 29, true);
  else if (mouth === 3) open(mood === "risa" ? 36 : 29, 16, true);
  else if (mouth === 4) round(12, 15);
  else if (mood === "risa") open(38, 30, true);
  else if (mood === "sorpresa") round(10, 13);
  else {
    c.beginPath();
    if (mood === "alegre") { c.moveTo(-31, -9); c.quadraticCurveTo(0, 23, 31, -9); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-36, -8); c.lineTo(-27, -13); c.moveTo(36, -8); c.lineTo(27, -13); }
    else if (mood === "serio") { c.moveTo(-19, 4); c.quadraticCurveTo(0, -1, 19, 4); }
    else if (mood === "preocupado") { c.moveTo(-20, 7); c.quadraticCurveTo(-11, -6, -1, 2); c.quadraticCurveTo(9, 9, 20, 0); }
    else if (f.boca === "lista") { c.moveTo(-24, -6); c.quadraticCurveTo(4, 17, 28, -9); c.moveTo(31, -13); c.lineTo(26, -4); }
    else if (f.boca === "seca") { c.moveTo(-20, 5); c.quadraticCurveTo(0, -4, 20, 5); }
    else if (f.boca === "dulce") { c.moveTo(-23, -5); c.quadraticCurveTo(0, 15, 23, -5); c.moveTo(-28, -6); c.lineTo(-20, -9); c.moveTo(28, -6); c.lineTo(20, -9); }
    else if (f.boca === "ladeada") { c.moveTo(-22, 5); c.quadraticCurveTo(8, 9, 30, -9); c.moveTo(34, -13); c.lineTo(28, -3); }
    else if (f.boca === "duda") { c.moveTo(-22, 2); c.quadraticCurveTo(-8, -5, 2, 1); c.quadraticCurveTo(12, 6, 24, -4); }
    else { c.moveTo(-20, -3); c.quadraticCurveTo(2, 10, 23, -6); }
    c.stroke();
  }
  c.restore();
}

export interface Pose {
  legL: number; legR: number; kneeL: number; kneeR: number; armLx: number; armRx: number; armLy: number; armRy: number; armLz: number; armRz: number;
  elbL: number; elbR: number; yaw: number; pitch: number; tilt: number; lean: number; twist: number; roll: number; bob: number; shift: number;
  /** hombros arriba, palma hacia arriba y punta del pie que zapatea */
  hombros: number; palmL: number; palmR: number; toque: number;
  /** lo que se mueve la mano sobre su sitio: hacia fuera, arriba y adelante */
  masL: V3; masR: V3;
}
const REST: Pose = { legL: 0, legR: 0, kneeL: 0, kneeR: 0, armLx: 0.05, armRx: 0.05, armLy: 0, armRy: 0, armLz: 0.16, armRz: 0.16, elbL: -0.22, elbR: -0.22, yaw: 0, pitch: 0, tilt: 0, lean: 0, twist: 0, roll: 0, bob: 0, shift: 0, hombros: 0, palmL: 0, palmR: 0, toque: 0, masL: [0, 0, 0], masR: [0, 0, 0] };
export type Gesture = "" | "senala" | "piensa" | "celebra" | "papel" | "brazos" | "telefono" | "mira-reloj" | "cafe" | "asombro" | "cruzado" | "saluda" | "encoge" | "rasca" | "espalda" | "tirantes" | "silencio";

const LR = ["L", "R"] as const, PELVIS = 0.4, PECHO = 0.56, CAD = 0.38, TOBILLO = 0.075, MUSLO = 0.17, TIBIA = 0.135;
/** Rapidez del resorte de cada parte, todos sin rebote: la cabeza va primero, el tronco la sigue. */
const RITMO = { yaw: 1.5, pitch: 1.7, tilt: 1.3, lean: 1.35, twist: 1.3, roll: 0.95, bob: 3, shift: 0.95, hombros: 2.4, palmL: 1.7, palmR: 1.7, toque: 6 } as const satisfies Partial<Record<keyof Pose, number>>;
const SUELTOS = Object.keys(RITMO) as (keyof typeof RITMO)[];
const v3 = () => new THREE.Vector3(), q4 = () => new THREE.Quaternion(), EU = new THREE.Euler(), QA = q4(), QB = q4(), QC = q4(), QP = q4(), A0 = v3(), B0 = v3(), D0 = v3(), E0 = v3(), H0 = v3(), N0 = v3(), P0 = v3(), V0 = v3();
const ANDAR: Andar = { ritmo: 1, cadera: 1, brazos: 1, rebote: 1, codo: 1, tronco: 1 };
/** Cómo anda cada quien; los que no salen aquí andan normal. */
const PASOS: Partial<Record<string, Partial<Andar>>> = {
  sam: { cadera: 0.85, brazos: 0.9, codo: 1.15, tronco: 1.15 }, ruth: { ritmo: 1.1, cadera: 1.2, brazos: 1.15, rebote: 1.2 }, kessler: { ritmo: 0.93, cadera: 1.5, brazos: 0.6, rebote: 0.7, codo: 0.7, tronco: 0.4 },
  margarita: { ritmo: 1.05, cadera: 1.15, brazos: 0.55, rebote: 0.7, tronco: 1.2 }, gus: { ritmo: 0.92, cadera: 1.35, brazos: 0.95, tronco: 0.5 }, rochy: { ritmo: 0.9, cadera: 1.6, brazos: 0.75, rebote: 0.85, codo: 0.6, tronco: 0.7 },
};

const UPPER = 0.185, LOWER = 0.24; // del hombro al codo y del codo a la palma
/** Busca los giros del brazo que ponen la palma en un punto del cuerpo (x hacia fuera de ese brazo). */
function reach(shoulder: number, target: V3, low: boolean): [x: number, y: number, z: number, elbow: number] {
  const q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), goal = new THREE.Vector3(...target);
  const cost = (p: number[]) => {
    q.setFromEuler(e.set(p[0], p[1], p[2])); a.set(0, -UPPER, 0).applyQuaternion(q).add(b.set(shoulder, 0.782, 0));
    const el = a.clone(); b.set(0, -LOWER * Math.cos(p[3]), -LOWER * Math.sin(p[3])).applyQuaternion(q); a.add(b);
    const into = Math.max(0, 1 - (el.x / 0.25) ** 2 - (el.z / 0.18) ** 2);
    return a.distanceToSquared(goal) * 60 + into * 0.5 + Math.max(0, el.y - (low ? 0.5 : target[1] > 0.84 ? 0.74 : 0.63)) * (low || target[1] > 0.84 ? 0.6 : 1.5) + p[1] ** 2 * 0.012 + Math.max(0, -el.x + 0.12) * 0.8;
  };
  let best = [0, 0, 0, 0], bc = 1e9;
  for (const s of [[-0.6, 0, 0.3, -1.2], [-1.5, -0.6, 0.4, -1.6], [0.4, 0.3, 0.3, -0.9], [-1.2, 0.6, 0.6, -2]]) {
    const p = [...s]; let c = cost(p);
    for (let step = 0.5; step > 0.004; step *= 0.6) for (let it = 0; it < 6; it++) for (let i = 0; i < 4; i++) for (const d of [-step, step]) {
      const old = p[i]; p[i] = THREE.MathUtils.clamp(old + d, i === 3 ? -2.45 : -3, i === 3 ? -0.05 : 3); const n = cost(p); if (n < c) c = n; else p[i] = old;
    }
    if (c < bc) { bc = c; best = p; }
  }
  return best as [number, number, number, number];
}

/** Pelo peinado de la trenza, atado a la cabeza pero con caída propia. */
interface Braid { g: THREE.Object3D; ax: number; az: number; vx: number; vz: number }

/** Talla de cada uno: [ancho, alto]. */
const TALLA: Record<Who | Mentor | Otro, [number, number]> = { lena: [0.95, 0.94], wes: [0.98, 1.06], nora: [0.96, 1.02], pat: [0.95, 0.98], iris: [0.95, 0.96], penrose: [0.97, 1.1], camilo: [0.97, 1.0], beatriz: [1.0, 0.97], kraus: [1.04, 1.0], dot: [0.97, 0.93], grant: [0.98, 1.09], vogel: [0.97, 1.03], comisaria: [0.98, 1.07], sam: [0.97, 1.05], ruth: [0.95, 0.95], kessler: [1.02, 0.97], margarita: [0.91, 0.89], gus: [1.1, 1.08], rochy: [1.03, 0.99] };

export class Figure {
  readonly root = new THREE.Group();
  private body = new THREE.Bone();
  private chest = new THREE.Bone();
  private head = new THREE.Bone();
  private arm: Record<"L" | "R", { up: THREE.Bone; low: THREE.Bone; hand: THREE.Bone }>;
  private leg: Record<"L" | "R", { up: THREE.Bone; low: THREE.Bone; foot: THREE.Bone }>;
  private browY = 0;
  private tex: THREE.CanvasTexture;
  private res = Object.fromEntries(SUELTOS.map((k) => [k, new Resorte()])) as Record<(typeof SUELTOS)[number], Resorte>;
  private brazo = { L: { t: new Trazo(6), arco: new THREE.Vector3(), abre: 0, n: new THREE.Vector3(), mas: new Resorte3(), h: new THREE.Vector3(), e: new THREE.Vector3(), v: new THREE.Vector3() }, R: { t: new Trazo(6), arco: new THREE.Vector3(), abre: 0, n: new THREE.Vector3(), mas: new Resorte3(), h: new THREE.Vector3(), e: new THREE.Vector3(), v: new THREE.Vector3() } };
  private salto = new Resorte();
  private vuelta = new Resorte();
  private entra = new Resorte();
  /** Recién colocado en una escena: la pose ya está hecha, sin transición. */
  private corte = true;
  private gesto: Gesture = "";
  private gt = 0;
  private desfase = rnd(0, 0.16);
  private asiento = new Resorte();
  private pie = { L: new Pie(), R: new Pie() };
  /** Cada pie respecto al cuerpo: x, altura, z, punta y giro. */
  private pieLocal: Record<"L" | "R", number[]> = { L: [0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0] };
  private sobra: Record<"L" | "R", number[]> = { L: [0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0] };
  /** Dónde pisó cada pie al andar: ahí se queda hasta que se levanta. */
  private huella = { L: { x: 0, z: 0, g: 0, pisa: false }, R: { x: 0, z: 0, g: 0, pisa: false } };
  private suelta: Record<"L" | "R", number[]> = { L: [0, 0, 0], R: [0, 0, 0] };
  private marcha = { anda: false, f: 0, e: 0, corre: 0, cos: 0, sen: 0, sube: 0 };
  private antes = { x: 1e9, z: 0, r: 0 };
  private andar: Andar;
  private lx: number;
  private rapido = 0;
  private vel = 0;
  private want = 0;
  private peso = Math.random() < 0.5 ? 0.7 : -0.7;
  private nextPeso = 0;
  private mira = [0, 0];
  private nextMira = 0;
  private nextTic = 0;
  private tecla = [0, 0];
  private mano = [0, 0];
  private nextTecla = 0;
  private golpe = 0;
  private golpeT = -9;
  private golpeF = 1;
  private nextGolpe = 0;
  /** Cuántas veces ha pisado: para el sonido de los pasos. */
  pisadas = 0;
  private face: Face;
  private lastFace = "";
  private t = rnd(0, 9);
  private nextBlink = this.t + rnd(0.8, 3.5);
  private sx: number;
  private mold: Who | Mentor | Otro;
  private heavy: boolean;
  private belly: number;
  private solved = new Map<string, [number, number, number, number]>();
  private brows: THREE.Object3D[] = [];
  private braids: Braid[] = [];
  private handset: THREE.Object3D;
  private mug: THREE.Object3D;
  private beat = 0;
  private beatEnd = 0;
  private spoke = false;
  private gaze = 0;
  private nextGaze = 1;
  private still = 0;
  mood: Mood = "normal";
  speaking = false;
  walking = 0;
  sitting = false;
  typing = false;
  gesture: Gesture = "";
  lookAt: THREE.Vector3 | null = null;
  /** Punto del mundo que persigue la mano derecha (lo que lleva colgado de ella). */
  agarra: THREE.Vector3 | null = null;
  private agarre = 0;
  private llega = new THREE.Vector3();
  heading = 0;

  constructor(readonly who: Who | Mentor | Otro) {
    const M = moldes.get(who); if (!M) throw new Error(`Falta cargar la figura ${who}`); const m = M.m;
    this.root.scale.set(TALLA[who][0], TALLA[who][1], TALLA[who][0]);
    this.mold = who; this.sx = m.sx; this.lx = m.lx; this.andar = { ...ANDAR, ...PASOS[who] }; this.nextTic = this.t + rnd(8, 30); this.heavy = m.pesado; this.belly = m.rz - 0.145; this.face = { ...FACES[who], tono: m.tono };
    const bone = (parent: THREE.Object3D, x: number, y: number, z: number) => { const b = new THREE.Bone(); b.position.set(x, y, z); parent.add(b); return b; };
    // ---- huesos, en el mismo orden que tools/maqueta/esculpir/disenos.mjs
    this.root.add(this.body); this.body.position.y = PELVIS; this.body.add(this.chest); this.chest.position.y = PECHO - PELVIS; this.chest.add(this.head); this.head.position.y = m.cuello - PECHO;
    const mk = (s: 1 | -1) => { const up = bone(this.chest, s * m.sx, m.hombro - PECHO, 0), low = bone(up, 0, -UPPER, 0), hand = bone(low, 0, -0.18, 0); return { up, low, hand }; };
    const lg = (s: 1 | -1) => { const up = bone(this.root, s * m.lx, m.cadera, 0), low = bone(up, 0, m.rodilla - m.cadera, 0), foot = bone(low, 0, TOBILLO - m.rodilla, 0); return { up, low, foot }; };
    this.arm = { L: mk(1), R: mk(-1) }; this.leg = { L: lg(1), R: lg(-1) };
    const t = m.trenza ?? [0, 1, 0], c = m.cejas ?? [0, 1, 0], tr = [1, -1].map((s) => bone(this.head, s * t[0], t[1] - m.cuello, t[2])), ce = [1, -1].map((s) => bone(this.head, s * c[0], c[1] - m.cuello, c[2]));
    if (m.trenza) this.braids = tr.map((g) => ({ g, ax: 0, az: 0, vx: 0, vz: 0 })).reverse();
    if (m.cejas) { this.brows = [ce[1], ce[0]]; this.browY = c[1] - m.cuello; }
    this.tex = canvasTex(512, 512, (x) => paintFace(x, this.face, "normal", false, 0, 0));
    const mesh = new THREE.SkinnedMesh(M.g, material(this.tex, who === "ruth" ? checks() : who === "gus" ? franela() : who === "vogel" ? noruego() : null)); mesh.castShadow = mesh.receiveShadow = true;
    this.root.add(mesh); this.root.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton([this.body, this.head, this.arm.L.up, this.arm.L.low, this.arm.L.hand, this.arm.R.up, this.arm.R.low, this.arm.R.hand, this.leg.L.up, this.leg.L.low, this.leg.R.up, this.leg.R.low, ...tr, ...ce, this.chest, this.leg.L.foot, this.leg.R.foot]));
    mesh.boundingSphere = M.g.boundingSphere; mesh.boundingBox = M.g.boundingBox;

    // ---- utilería: auricular (va con la cabeza) y taza (va con la mano)
    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, q: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(g, q); x.position.set(...p); x.rotation.set(...r); x.castShadow = true; parent.add(x); return x; };
    const bake = paint("#8a2320", 0.25), hs = new THREE.Group();
    add(hs, tube([[0, 0.085, 0], [0.03, 0.06, 0], [0.036, 0, 0], [0.03, -0.06, 0], [0, -0.085, 0]], 0.0175, 22, 10), bake);
    for (const e of [-1, 1]) add(hs, turned([[0, 0], [0.03, 0], [0.034, 0.012], [0.026, 0.03], [0, 0.034]], 20), bake, [-0.022, e * 0.086, 0], [0, 0, -Math.PI / 2]);
    const hold = new THREE.Group(); hold.add(hs); hold.scale.setScalar(1.1); hold.position.set(this.heavy ? -0.325 : -0.3, 0.215, who === "ruth" ? 0.1 : 0.06); hold.rotation.set(0.42, Math.PI, -0.1); hold.visible = false; this.head.add(hold); this.handset = hold;
    const mug = new THREE.Group(), clay = paint({ sam: "#2f6f8f", ruth: "#e2b23a", kessler: "#a8322a", margarita: "#efe6cf", gus: "#3f5a46", rochy: "#fed018" }[who as Who | Mentor] ?? "#efe6cf", 0.25); clay.side = THREE.DoubleSide;
    add(mug, turned([[0, -0.045], [0.034, -0.045], [0.038, -0.038], [0.038, 0.045], [0.034, 0.045], [0.033, -0.036]], 24), clay); add(mug, tube([[0.036, 0.026, 0], [0.066, 0.02, 0], [0.066, -0.018, 0], [0.036, -0.026, 0]], 0.0075, 14, 8), clay);
    add(mug, new THREE.CircleGeometry(0.034, 22), paint("#3a1d10", 0.2), [0, 0.03, 0], [-Math.PI / 2, 0, 0]); mug.position.set(0.056, -0.056, 0.012); mug.scale.setScalar(1.2); mug.visible = false; this.arm.R.hand.add(mug); this.mug = mug;
  }

  get position() { return this.root.position; }

  /** Lleva la palma a un punto del cuerpo: x hacia fuera de ese brazo, z hacia delante. */
  private to(g: Pose, side: "L" | "R", x: number, y: number, z: number, low = false) {
    if (Math.abs(z) > 0.15 && y < 0.8) { z += Math.sign(z) * this.belly; if (x > 0.15) x += this.belly * 0.7; }
    if (y >= 0.85) { y = 0.89 + (y - 0.87) * 0.9; z -= Math.sign(z) * 0.045; x *= 0.84; } // a la altura de la cabeza
    const id = `${x},${y},${z}`; let a = this.solved.get(id); if (!a) this.solved.set(id, (a = reach(this.sx, [x, y, z], low)));
    if (side === "L") { g.armLx = a[0]; g.armLy = a[1]; g.armLz = a[2]; g.elbL = a[3]; } else { g.armRx = a[0]; g.armRy = a[1]; g.armRz = a[2]; g.elbR = a[3]; }
  }
  private palma(g: Pose, a = 0.9, side?: "L" | "R") { if (side !== "R") g.palmL = a; if (side !== "L") g.palmR = a; }

  /** Sin nada que hacer: cada quien está de pie a su manera. */
  private idle(g: Pose, t: number) {
    if (this.mold === "kessler") { this.to(g, "L", -0.02, 0.5, -0.24); this.to(g, "R", 0.02, 0.47, -0.25); g.lean = -0.03; g.bob += Math.max(0, Math.sin(t * 0.8)) * 0.004; }
    else if (this.mold === "margarita") { this.to(g, "L", 0.02, 0.56, 0.21); this.to(g, "R", 0.0, 0.54, 0.23); g.tilt += 0.03; }
    else if (this.mold === "gus" && Math.sin(t * 0.21) > -0.1) { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); g.lean = -0.04; }
    else if (this.mold === "rochy") { g.lean = 0.09; g.pitch += 0.02; g.tilt += 0.09; g.roll += 0.05; g.shift += 0.02; g.armLz += 0.1; this.to(g, "R", 0.27, 0.5, 0.12); }
    else if (this.mold === "ruth") { g.tilt -= 0.07; g.roll -= 0.045; g.shift -= 0.018; g.lean = -0.02; if (Math.sin(t * 0.23) > -0.4) this.to(g, "L", 0.2, 0.52, 0.09); }
    else if (this.mold === "sam") { g.tilt += 0.08; g.pitch += 0.03; g.roll += 0.035; g.shift += 0.015; g.lean = 0.03; if (Math.sin(t * 0.19) > -0.3) this.to(g, "R", 0.13, 0.44, 0.12); }
  }

  /** Al hablar: un gesto por idea, sostenido, y la cabeza y el pecho marcan los acentos con las manos detrás. */
  private talkHands(g: Pose, t: number) {
    if (!this.spoke) { this.beat = Math.floor(Math.random() * 5); this.beatEnd = t + rnd(2.4, 3.4); this.nextGolpe = t + 0.35; }
    else if (t > this.beatEnd) { this.beat = this.beat < 5 && Math.random() < 0.4 ? 5 : (this.beat + 1 + Math.floor(Math.random() * 3)) % 5; this.beatEnd = t + (this.beat === 5 ? rnd(1.4, 2.2) : rnd(2.6, 3.8)); this.nextGolpe = t + 0.55; }
    if (t > this.nextGolpe) { this.golpeT = t; this.golpeF = rnd(0.6, 1); this.nextGolpe = t + rnd(1.3, 2.3); }
    const k = (this.golpe = campana((t - this.golpeT) / 0.62) * this.golpeF), late = campana((t - this.golpeT - 0.07) / 0.66) * this.golpeF, b = this.beat, A = b % 2 ? "L" : "R", B = b % 2 ? "R" : "L", lado = A === "L" ? 1 : -1, kes = this.mold === "kessler";
    g.pitch = g.pitch * 0.4 + k * 0.1; g.tilt = g.tilt * 0.5 + (b === 5 ? 0 : lado * -0.05); g.yaw += b === 5 ? 0 : lado * 0.06; g.twist = b === 5 ? 0 : lado * -0.06; g.lean += 0.015 + k * 0.03;
    if (b === 5 || this.agarra) return; // con algo en la mano habla solo con la cabeza
    const free = (side: "L" | "R") => { if (kes) this.to(g, side, 0.0, 0.48, -0.24); }, marca = (side?: "L" | "R", x = 0.012, y = -0.03, z = 0.022) => { if (side !== "R") g.masL = [late * x, late * y, late * z]; if (side !== "L") g.masR = [late * x, late * y, late * z]; };
    const abiertas = () => { this.to(g, "L", 0.27, 0.66, 0.24); this.to(g, "R", 0.27, 0.66, 0.24); this.palma(g, 0.85); marca(); }, una = (y = 0.72) => { this.to(g, A, 0.23, y, 0.28); this.palma(g, 0.7, A); marca(A); free(B); }, juntas = () => { this.to(g, "L", 0.02, 0.6, 0.25); this.to(g, "R", 0.02, 0.585, 0.25); marca(undefined, 0.02, -0.012, 0.02); }, tirantes = () => { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); };
    switch (this.mood) {
      case "serio": if (b < 3) { this.to(g, A, 0.14, 0.84, 0.29); marca(A, 0, -0.05, 0.02); free(B); } else if (kes) tirantes(); else { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); } g.lean += 0.03; break;
      case "preocupado": g.hombros += 0.008; if (b < 2) { this.to(g, A, 0.0, 0.7, 0.24); marca(A, 0, 0.01, 0.01); free(B); } else juntas(); g.pitch += 0.08; break;
      case "sorpresa": this.to(g, "L", 0.27, 0.8, 0.24); this.to(g, "R", 0.27, 0.8, 0.24); this.palma(g, 0.4); marca(); g.hombros += 0.014; g.lean -= 0.07; break;
      case "alegre": if (b < 3) { this.to(g, "L", 0.31, 0.7, 0.22); this.to(g, "R", 0.31, 0.7, 0.22); this.palma(g); marca(undefined, 0.02, 0.03, 0.01); } else una(0.8); break;
      case "risa": { const j = Math.sin(t * 7) * 0.5 + 0.5; this.to(g, A, 0.02, 0.56, 0.27); free(B); g.hombros += j * 0.012; g.lean = (b % 2 ? -0.07 : 0.07) + j * 0.012; g.pitch = (b % 2 ? -0.1 : 0.08) + j * 0.02; break; }
      default: if (b === 0) abiertas(); else if (b === 3) { this.to(g, A, -0.02, 0.68, 0.24); marca(A, 0, 0.012, 0.012); free(B); } else if (b === 4) (kes ? tirantes : juntas)(); else una();
    }
    if (kes) { g.pitch *= 0.7; g.tilt *= 0.6; }
  }

  private act(g: Pose, t: number) {
    const e = this.gesture;
    if (e === "senala") { g.armRx = -1.45; g.elbR = -0.1; g.armRz = 0.12; g.lean = 0.04; }
    if (e === "piensa") { this.to(g, "R", 0.06, 0.86, 0.29, true); this.to(g, "L", -0.08, 0.6, 0.23); { const u = (this.gt % 4.2) - 1.6; g.masR = [0, -0.012 * (campana(u / 0.42) + campana((u - 0.42) / 0.42)), 0.01 * (campana(u / 0.42) + campana((u - 0.42) / 0.42))]; } g.tilt = 0.1; g.pitch = 0.06; }
    if (e === "brazos") { this.to(g, "L", 0.2, 0.53, 0.09); this.to(g, "R", 0.2, 0.53, 0.09); g.lean = -0.03; }
    if (e === "celebra") { this.to(g, "L", 0.42, 1.12, 0.08); this.to(g, "R", 0.42, 1.12, 0.08); g.pitch = -0.08; g.shift = g.roll = 0; }
    if (e === "papel") { g.armLx = g.armRx = -0.85; g.elbL = g.elbR = -0.9; g.armLz = g.armRz = -0.08; g.pitch = 0.24; }
    if (e === "telefono") { this.to(g, "R", 0.425, 1.03, 0.1); if (!this.speaking) this.to(g, "L", -0.02, 0.6, 0.23); g.tilt = -0.09 + Math.sin(t * 0.9) * 0.02; g.pitch = 0.05; }
    if (e === "mira-reloj") { this.to(g, "L", -0.01, 0.75, 0.3); g.pitch = 0.32; g.yaw = 0.05; }
    if (e === "cafe") { const k = (this.gt % 5.5) / 5.5, sip = k > 0.55 && k < 0.8; if (sip) this.to(g, "R", 0.06, 0.9, 0.33, true); else this.to(g, "R", 0.08, 0.7, 0.29); g.pitch = sip ? -0.12 : 0.04; }
    if (e === "asombro") { g.hombros += 0.014; this.to(g, "L", 0.22, 0.92, 0.32); this.to(g, "R", 0.22, 0.92, 0.32); g.lean = -0.08; g.pitch = -0.05; }
    if (e === "cruzado") { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); g.lean = -0.04; }
    if (e === "saluda") { this.to(g, "R", 0.5, 1.0, 0.16); { const u = this.gt % 3.2, k = suave(0.35, 0.7, u) * (1 - suave(2, 2.5, u)); g.masR = [Math.sin((u - 0.35) * 10.5) * 0.06 * k, -Math.abs(Math.sin((u - 0.35) * 10.5)) * 0.012 * k, 0]; } g.tilt = -0.08; g.roll += 0.02; g.palmR = 0.5; }
    if (e === "encoge") { this.to(g, "L", 0.31, 0.64, 0.2); this.to(g, "R", 0.31, 0.64, 0.2); g.tilt = 0.14; g.hombros += 0.026; this.palma(g, 1.1); }
    if (e === "rasca") { this.to(g, "R", 0.2, 1.13, -0.27); g.masR = this.rascado(this.gt); g.tilt = -0.1; g.pitch = 0.1; }
    if (e === "espalda") { this.to(g, "L", -0.02, 0.5, -0.24); this.to(g, "R", 0.02, 0.47, -0.25); g.lean = -0.03; }
    if (e === "tirantes") { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); g.lean = -0.06; }
    if (e === "silencio") { this.to(g, "R", 0.03, 0.9, 0.31, true); g.lean = 0.07; }
  }

  private rascado(u: number): V3 { const k = suave(0.7, 0.95, u) * (1 - suave(1.7, 2, u)); return [0, Math.sin((u - 0.7) * 15) * 0.014 * k, 0]; }
  /** Movimientos pequeños de cada quien cuando lleva rato parado. */
  private mania(g: Pose, t: number) {
    if (this.still < 6 || t < this.nextTic) { if (this.still < 6) this.nextTic = Math.max(this.nextTic, t + 4); return; }
    const u = t - this.nextTic, fin = 2.8; if (u > fin) { this.nextTic = t + rnd(18, 36); return; }
    switch (this.mold) {
      case "sam": case "camilo": this.to(g, "R", 0.27, 1.12, 0.12); g.masR = [0, campana((u - 0.9) / 0.6) * 0.016, 0]; g.pitch += 0.08; break; // se acomoda las gafas por la patilla
      case "ruth": case "iris": g.toque = Math.max(0, Math.sin((u - 0.5) * 8)) * 0.28 * suave(0.5, 0.7, u) * (1 - suave(2.2, 2.5, u)); this.to(g, "L", 0.2, 0.52, 0.09); this.to(g, "R", 0.2, 0.52, 0.09); g.tilt += 0.06; break; // zapatea
      case "kessler": this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); g.lean = -0.07; g.bob += Math.sin(Math.min(1, u / 1.4) * Math.PI) * 0.012; break; // tirantes
      case "gus": this.to(g, "R", 0.2, 1.13, -0.27); g.masR = this.rascado(u); g.tilt -= 0.12; g.pitch += 0.08; break; // se rasca
      case "rochy": { const k = suave(0, 0.8, u) * (1 - suave(1.6, 2.2, u)); g.lean -= 0.12 * k; g.pitch -= 0.16 * k; this.to(g, "L", 0.42, 0.86, -0.12); this.to(g, "R", 0.42, 0.86, -0.12); g.hombros += 0.02 * k; break; } // se estira
      default: this.to(g, "R", 0.1, 0.6, 0.24); this.to(g, "L", 0.06, 0.57, 0.23); g.yaw += u < 1.1 ? 0.35 : -0.25; // junta las manos y mira alrededor
    }
  }

  /** La pose que tocaría ahora mismo; los resortes de sim() la persiguen. */
  private objetivo(t: number, anda: boolean): Pose {
    const g: Pose = { ...REST }, sopla = Math.sin(t * 1.75);
    g.masL = [sopla * 0.003, sopla * 0.0035, 0]; g.masR = [sopla * 0.003, sopla * 0.0035, 0]; g.hombros = sopla * 0.0028; g.lean = -sopla * 0.006;
    if (anda) {
      const { corre } = this.marcha; g.lean = (0.035 + corre * 0.1) * this.andar.tronco; g.pitch = -0.02; g.masL = [0, 0, 0]; g.masR = [0, 0, 0];
      if (this.mood === "preocupado") g.pitch += 0.06;
      return g;
    }
    // de pie: el peso descansa en una pierna y cada tanto pasa a la otra
    if (t > this.nextPeso) { this.nextPeso = t + rnd(8, 14); this.peso = (this.peso > 0 ? -1 : 1) * rnd(0.45, 1); }
    if (t > this.nextMira) { this.nextMira = t + rnd(3.5, 8); const q = Math.random(); this.mira = q < 0.45 ? [0, 0] : [rnd(-0.42, 0.42), rnd(-0.07, 0.1)]; }
    g.shift = this.peso * 0.017; g.roll = this.peso * 0.034; g.tilt = this.peso * 0.022;
    const quieta = this.speaking || this.gesture ? 0.35 : 1; g.yaw = this.mira[0] * quieta; g.pitch = this.mira[1] * quieta;
    if (!this.sitting) this.idle(g, t);
    if (this.speaking && !this.sitting) this.talkHands(g, t);
    else if (!this.gesture && !this.sitting) {
      if (this.mood === "sorpresa") { g.lean = -0.07; g.hombros += 0.012; this.to(g, "R", 0.18, 0.78, 0.28); }
      else if (this.mood === "risa") { const j = Math.sin(t * 7) * 0.5 + 0.5; g.hombros += j * 0.011; g.lean += j * 0.012; g.pitch -= 0.05 - j * 0.02; }
      else if (this.mood === "normal" && !this.lookAt) this.mania(g, t);
    }
    if (this.gesture) this.act(g, t);
    if (this.mood === "preocupado") { g.pitch += 0.05; g.lean += 0.03; g.hombros += 0.006; }
    if (this.sitting) { g.lean = 0.06 - sopla * 0.006; g.shift = g.roll = 0; }
    if (this.typing) {
      if (t > this.nextTecla) { this.nextTecla = t + (Math.random() < 0.12 ? rnd(0.5, 1.1) : rnd(0.09, 0.19)); this.tecla[Math.random() < 0.5 ? 0 : 1] = 1; this.mano = [rnd(-0.03, 0.03), rnd(-0.03, 0.03)]; }
      g.masL = [this.mano[0] * 0.3, 0, 0]; g.masR = [this.mano[1] * 0.3, 0, 0]; g.armLx = g.armRx = -0.72; g.elbL = g.elbR = -0.95; g.armLz = g.armRz = -0.02; g.pitch = 0.07; g.yaw *= 0.3; this.palma(g, -1.15);
    }
    return g;
  }

  /** El brazo al andar, según en qué punto del paso va. */
  private braceo(punto: (x: number, y: number, z: number, el: number, k: "L" | "R") => unknown, k: "L" | "R") {
    const { cos, corre } = this.marcha, A = this.andar, c = k === "L" ? cos : -cos, f = A.brazos * (0.32 + corre * 0.34), atras = suave(-1, 1, -c);
    punto(c * f, -0.18 * corre, 0.15 + corre * 0.06, -(0.34 + corre * 0.75) * A.codo - atras * (0.12 + 0.2 * corre), k);
  }

  /** Lleva los pies: ciclo de paso si avanza, clavados y con pasitos de ajuste si está de pie. */
  private camina(dt: number, anda: boolean, sx: number, sz: number) {
    const m = this.marcha, R = this.root, giro = R.rotation.y, c = Math.cos(giro), s = Math.sin(giro), A = this.andar;
    m.e = clamp(this.entra.paso(anda ? 1 : 0, dt, 2.3, 1), 0, 1);
    const mundo = (x: number, z: number, h = giro): [number, number] => { const C = Math.cos(h), S = Math.sin(h); return [R.position.x + (x * C * sx + z * S * sz), R.position.z + (-x * S * sx + z * C * sz)]; };
    const local = (x: number, z: number): [number, number] => { const a = x - R.position.x, b = z - R.position.z; return [(a * c - b * s) / sx, (a * s + b * c) / sz]; };
    if (anda) {
      const q = ciclo(this.vel, A.ritmo);
      if (!m.anda) { const l = local(this.pie.L.x, this.pie.L.z)[1], r = local(this.pie.R.x, this.pie.R.z)[1]; m.f = l < r ? q.apoyo * 0.92 : q.apoyo * 0.92 + 0.5; for (const k of LR) { const [x, z] = local(this.pie[k].x, this.pie[k].z); this.sobra[k] = [x, z, this.pie[k].y, this.pie[k].punta, 1]; this.huella[k].pisa = false; } }
      const antes = m.f; m.f += dt / q.dura; m.corre += (q.corre - m.corre) * (1 - Math.exp(-dt * 8)); if (Math.floor(antes * 2) !== Math.floor(m.f * 2)) this.pisadas++;
      const w = m.f - (q.apoyo - 0.5) / 2; m.cos = Math.cos(w * Math.PI * 2); m.sen = Math.sin(w * Math.PI * 2); m.sube = Math.cos((m.f - q.apoyo / 2) * Math.PI * 4);
      for (const k of LR) {
        const d = k === "L" ? 1 : -1, [z, y, p] = pisada(m.f + (d < 0 ? 0.5 : 0), q.apoyo, q.largo, 0.045 + m.corre * 0.05), o = this.sobra[k], x = d * this.lx * (1 - m.corre * 0.3); o[4] *= Math.exp(-dt * 14);
        const e = o[4], F = this.pieLocal[k]; F[0] = x + (o[0] - x) * e; F[1] = y + (o[2] - y) * e; F[2] = z + 0.012 + (o[1] - z) * e; F[3] = p + (o[3] - p) * e; F[4] = d * 0.05 + (o[5] ?? 0) * e;
        const f0 = m.f + (d < 0 ? 0.5 : 0), pisa = f0 - Math.floor(f0) < q.apoyo && e < 0.35, U = this.huella[k];
        if (pisa && !U.pisa) { [U.x, U.z] = mundo(F[0], F[2]); U.g = giro + F[4]; }
        if (pisa) { const [lx, lz] = local(U.x, U.z), dg = Math.atan2(Math.sin(U.g - giro), Math.cos(U.g - giro)), lejos = suave(0.12, 0.34, Math.hypot(lx - F[0], lz - F[2])); F[0] += (lx - F[0]) * (1 - lejos); F[2] += (lz - F[2]) * (1 - lejos); F[4] = clamp(dg, -0.7, 0.7); }
        else if (U.pisa) { const [lx, lz] = this.suelta[k]; this.sobra[k] = [lx, lz, F[1], F[3], 1, this.suelta[k][2] - d * 0.05]; F[0] = lx; F[2] = lz; F[4] = this.suelta[k][2]; }
        U.pisa = pisa; this.suelta[k] = [F[0], F[2], F[4]];
      }
    } else {
      const ancho = this.lx + 0.008 + (this.heavy ? 0.01 : 0);
      if (m.anda) for (const k of LR) { const F = this.pieLocal[k], P = this.pie[k]; const [x, z] = mundo(F[0], F[2]); P.planta(x, z, giro + F[4]); P.y = F[1]; P.punta = F[3]; const d = k === "L" ? 1 : -1, [nx, nz] = mundo(d * ancho, 0, this.heading); P.da(nx, nz, this.heading + d * 0.12, F[1] > 0.012 ? 0.2 : 0.3); }
      for (const k of LR) {
        const P = this.pie[k], otro = this.pie[k === "L" ? "R" : "L"], d = k === "L" ? 1 : -1, [nx, nz] = mundo(d * ancho, 0, this.heading), dg = Math.atan2(Math.sin(this.heading + d * 0.12 - P.giro), Math.cos(this.heading + d * 0.12 - P.giro)), lejos = Math.hypot(nx - P.x, nz - P.z);
        if (lejos > 0.45) P.planta(nx, nz, this.heading + d * 0.12);
        else if (!P.aire && !otro.aire && (Math.abs(dg) > 0.3 || lejos > 0.055)) { P.da(nx, nz, this.heading + d * 0.12, 0.22); }
        P.paso(dt); const [x, z] = local(P.x, P.z), F = this.pieLocal[k]; F[0] = x; F[1] = P.y; F[2] = z; F[3] = P.punta; F[4] = Math.atan2(Math.sin(P.giro - giro), Math.cos(P.giro - giro));
      }
    }
    m.anda = anda;
  }

  update(dt: number) {
    if (dt <= 0) return; dt = Math.min(dt, 0.12); const R = this.root, dx = R.position.x - this.antes.x, dz = R.position.z - this.antes.z, d = Math.hypot(dx, dz);
    // si lo han puesto en otro sitio o girado de golpe, los pies aparecen allí con él
    if (d > 0.6 || Math.abs(Math.atan2(Math.sin(R.rotation.y - this.antes.r), Math.cos(R.rotation.y - this.antes.r))) > 0.02) { this.planta(); this.rapido = 0; } else this.rapido = d / dt / R.scale.x;
    this.antes.x = R.position.x; this.antes.z = R.position.z;
    const n = Math.ceil(dt / 0.021); for (let i = 0; i < n; i++) this.sim(dt / n);
    this.antes.r = R.rotation.y; this.arma(); this.cara();
  }
  /** Pone los dos pies en su sitio, sin pasos. */
  private planta() {
    const R = this.root, h = R.rotation.y; this.marcha.anda = false; this.marcha.e = this.entra.y = this.entra.v = this.vuelta.v = 0; this.vel = 0; this.corte = true;
    for (const k of LR) { const d = k === "L" ? 1 : -1, x = d * (this.lx + 0.008) * R.scale.x; this.pie[k].planta(R.position.x + x * Math.cos(h), R.position.z - x * Math.sin(h), h + d * 0.12); }
  }

  private sim(dt: number) {
    const t = (this.t += dt), R = this.root, S = this.res, anda = this.walking > 0.3 && this.rapido > 0.12 && !this.sitting;
    const va = anda ? this.rapido : 0, acel = va - this.vel; this.vel += acel * (1 - Math.exp(-dt * 24)); if (anda) this.still = 0; else this.still += dt;
    // giro: al andar enseguida; parado, con arranque y frenada
    const falta = Math.atan2(Math.sin(this.heading - R.rotation.y), Math.cos(this.heading - R.rotation.y));
const gira = this.vuelta; if (anda) { gira.v += (clamp(falta * 10, -9, 9) - gira.v) * (1 - Math.exp(-dt * 16)); R.rotation.y += gira.v * dt; } else { gira.y = 0; R.rotation.y += gira.paso(falta, dt, 1.55, 1); gira.y = 0; }
    this.camina(dt, anda, R.scale.x, R.scale.z);

    if (this.gesto !== this.gesture) { this.gesto = this.gesture; this.gt = -this.desfase; } this.gt += dt;
    const g = this.objetivo(t, anda); this.spoke = this.speaking; this.want = 0;
    if (this.lookAt) {
      const v = D0.copy(this.lookAt).sub(R.position), a = Math.atan2(v.x, v.z) - R.rotation.y, y = Math.atan2(Math.sin(a), Math.cos(a));
      g.yaw = clamp(y * 0.85, -1, 1); this.want = clamp((y - S.yaw.y) * 2.5, -1, 1); g.pitch += clamp(-(v.y - 1.2) * 0.25, -0.35, 0.3);
    } else if (Math.abs(g.yaw - S.yaw.y) > 0.22) this.want = Math.sign(g.yaw - S.yaw.y) * 0.8; // los ojos llegan antes que la cabeza
    if (Math.abs(g.yaw - S.yaw.y) > 0.5 && t > this.nextBlink - 1.2) this.nextBlink = Math.min(this.nextBlink, t);
    g.lean += clamp(acel * 0.12, -0.1, 0.12); // arranca echándose adelante, frena echándose atrás
    g.roll += clamp(-this.vuelta.v * this.vel * 0.012, -0.16, 0.16);
    for (const k of SUELTOS) if (this.corte) { S[k].y = g[k]; S[k].v = 0; } else S[k].paso(g[k], dt, RITMO[k], 1);

    // brazos: la mano va de una pose a otra en un trazo que rodea el cuerpo, y encima lleva el braceo o el acento
    const a = 0.158 + this.belly * 0.6, b = 0.13 + this.belly, m = this.marcha;
    const punto = (x: number, y: number, z: number, el: number, k: "L" | "R") => { QA.setFromEuler(EU.set(x, y, z)); E0.set(0, -UPPER, 0).applyQuaternion(QA); H0.set(0, -LOWER * Math.cos(el), -LOWER * Math.sin(el)).applyQuaternion(QA).add(E0); E0.x += this.sx; H0.x += this.sx; E0.y += 0.782; H0.y += 0.782; return k; };
    for (const k of LR) {
      const B = this.brazo[k], l = k === "L", T = B.t, antes = P0.copy(B.h);
      if (anda) punto(REST.armLx, 0, REST.armLz, REST.elbL, k); else punto(l ? g.armLx : g.armRx, l ? g.armLy : g.armRy, l ? g.armLz : g.armRz, l ? g.elbL : g.elbR, k);
      let an = Math.atan2(H0.x / a, H0.z / b); if (an < -Math.PI / 2) an += Math.PI * 2; const ra = Math.hypot(H0.x / a, H0.z / b);
      if (this.corte) { T.fija([an, ra, H0.y, E0.x, E0.y, E0.z]); B.mas.y.set(0, 0, 0); B.mas.v.set(0, 0, 0); }
      else if (Math.abs(T.fin[0] - an) * ra * 0.14 + Math.abs(T.fin[1] - ra) * 0.14 + Math.abs(T.fin[2] - H0.y) > 0.006) {
        const lejos = Math.hypot((T.y[0] - an) * 0.15 * (ra + T.y[1]) * 0.5, (T.y[1] - ra) * 0.145, T.y[2] - H0.y), prisa = this.gesture === "celebra" ? 0.68 : this.gesture === "asombro" ? 0.7 : this.speaking ? 0.95 : 1.08;
        // si el camino roza el hombro, se abre por delante y por fuera
        B.arco.set(0, 0, 0); let cerca = 0.27;
        for (let i = 1; i < 10; i++) { const u = i / 10, q = T.y[0] + (an - T.y[0]) * u, w = T.y[1] + (ra - T.y[1]) * u; V0.set(Math.sin(q) * w * a - this.sx, T.y[2] + (H0.y - T.y[2]) * u - 0.782, Math.cos(q) * w * b); const d = V0.length(); if (d < cerca) { cerca = d; B.arco.copy(V0).multiplyScalar(0.5).add(N0.set(0.07, 0, 0.15)).setLength((0.27 - d) * 1.25); } }
        B.abre = B.arco.length() * 0.7 + clamp(Math.abs(T.y[0] - an) - 0.9, 0, 1) * 0.18;
        T.va([an, ra, H0.y, E0.x, E0.y, E0.z], (0.3 + Math.min(0.55, lejos * 0.8)) * prisa * (l ? 1.07 : 1));
      }
      T.paso(dt); const [q0, q1, q2, q3, q4_, q5] = T.y; B.h.set(Math.sin(q0) * q1 * a, q2, Math.cos(q0) * q1 * b); B.e.set(q3, q4_, q5);
      if (m.e > 0.001) { const w = m.e * m.e * (3 - 2 * m.e); this.braceo(punto, k); B.h.lerp(H0, w); B.e.lerp(E0, w); }
      // de abajo arriba, la mano pasa por delante del hombro
      V0.set(...(l ? g.masL : g.masR)); { const k = campana(1 - T.falta); V0.addScaledVector(B.arco, k); B.e.x += B.abre * 0.2 * k; B.e.y -= B.abre * 0.4 * k; B.e.z -= B.abre * k; }
      if (this.corte) B.mas.y.copy(V0); else B.mas.paso(V0, dt, 5, 1); B.h.add(B.mas.y);
      if (B.h.y >= 0.86) { D0.set(0, 1.13, 0); const hay = B.h.distanceTo(D0); if (hay < 0.3 && !T.listo) B.h.sub(D0).multiplyScalar(1 + (0.3 / Math.max(0.05, hay) - 1) * suave(0.86, 0.95, B.h.y) * Math.sin(Math.PI * T.falta)).add(D0); }
      // hacia dónde apunta el codo: cambia poco a poco, aunque el brazo pase estirado
      V0.set(this.sx, 0.782, 0); D0.copy(B.h).sub(V0).normalize(); V0.subVectors(B.e, V0); V0.addScaledVector(D0, -V0.dot(D0)); if (this.corte) B.n.copy(V0); else B.n.lerp(V0, 1 - Math.exp(-dt * 18));
      if (this.corte) B.v.set(0, 0, 0); else B.v.lerp(V0.copy(B.h).sub(antes).divideScalar(dt), 1 - Math.exp(-dt * 20));
      this.tecla[l ? 0 : 1] *= Math.exp(-dt * 16);
    }
    this.agarre += ((this.agarra ? 1 : 0) - this.agarre) * (1 - Math.exp(-dt * 7));
    this.corte = false;
    this.salto.paso(this.gesture === "celebra" && !this.sitting ? 1 : 0, dt, 3, 1); this.asiento.paso(this.sitting ? 1 : 0, dt, 2.6, 1);

    // trenzas: péndulo con freno, que nota los giros de cabeza, los pasos y los saltos
    if (this.braids.length) {
      const turn = clamp(S.yaw.v + this.vuelta.v, -7, 7), sube = clamp(S.bob.v * 12, -3, 3) + this.marcha.sube * this.marcha.e * 7;
      for (const [i, b] of this.braids.entries()) {
        const s = i ? 1 : -1; b.vz += (-b.az * 90 - b.vz * 7.5 + (turn * -0.6 + s * sube) * 1.6) * dt; b.vx += (-b.ax * 90 - b.vx * 7.5 - s * turn * 3 + this.marcha.e * this.vel * 4) * dt;
        b.az = clamp(b.az + b.vz * dt, -0.34, 0.34); b.ax = clamp(b.ax + b.vx * dt, -0.4, 0.4);
      }
    }
  }

  /** Pasa el estado de los resortes a los huesos. */
  private arma() {
    const S = this.res, m = this.marcha, A = this.andar, e = m.e, J = this.salto.y, gc = Math.max(0, this.gt - 0.12) % 3, u = gc < 1.44 ? (gc / 0.72) % 1 : 0, sit = this.asiento.y;
    // salto de celebrar: se agacha, sube y cae
    const agacha = u < 0.26 ? Math.sin((u / 0.26) * Math.PI) : u > 0.72 ? Math.sin(((u - 0.72) / 0.28) * Math.PI) * 0.8 : 0, w = clamp((u - 0.24) / 0.5, 0, 1), aire = 4 * w * (1 - w) * 0.1 * J;
    const lean = S.lean.y, roll = S.roll.y + m.sen * 0.045 * A.cadera * e, twist = S.twist.y, shift = S.shift.y + m.sen * 0.012 * A.cadera * e;
    const bob = S.bob.y + (m.sube * (0.009 - m.corre * 0.03) - 0.006 - m.corre * 0.012) * A.rebote * e - agacha * 0.045 * J + aire;
    const cad = -m.cos * (0.13 + m.corre * 0.08) * A.cadera * e, y = PELVIS + bob - 0.005 + sit * 0.12;
    this.body.position.set(shift, y, -lean * 0.07); this.body.rotation.set(lean * 0.4 + sit * 0.0, cad + twist * 0.35, roll);
    const pecho = -roll * 1.35 - m.sen * 0.01 * e; this.chest.rotation.set(lean * 0.75 + agacha * 0.12 * J, -cad * 1.75 + twist * 0.75 + S.yaw.y * 0.12, pecho);
    this.head.rotation.set(S.pitch.y - lean * 0.75 + Math.abs(m.cos) * 0.02 * e - agacha * 0.08 * J - (aire > 0.01 ? 0.08 * J : 0), S.yaw.y * 0.88 + cad * 0.75 - twist, S.tilt.y - (roll + pecho) * 0.8, "YXZ");

    this.body.updateMatrix(); QP.copy(this.body.quaternion);
    for (const k of LR) {
      const d = k === "L" ? 1 : -1, L = this.leg[k], F = this.pieLocal[k], c = A0.set(d * this.lx, CAD - PELVIS, 0).applyQuaternion(QP).add(this.body.position);
      // el pie gira sobre la punta o sobre el talón
      const p = F[3] + (k === "R" ? S.toque.y * -1 : 0) + aire * 4, eje = p > 0 ? 0.072 : -0.045, sp = Math.sin(p), cp = Math.cos(p), sg = Math.sin(F[4]), cg = Math.cos(F[4]), ay = cp * TOBILLO + sp * eje, az = eje + sp * TOBILLO - cp * eje;
      B0.set(F[0] + sg * az, F[1] + aire + ay, F[2] + cg * az);
      N0.set(sg * 0.5 + d * 0.04, 0, 1); const [dobla, largo] = doblar(c, B0, N0, MUSLO, TIBIA, false, 1.16, L.up.quaternion);
      if (sit > 0.01) { QB.setFromEuler(EU.set(-1.42, d * 0.05, 0)); L.up.quaternion.slerp(QB, Math.min(1, sit)); }
      L.up.position.copy(c); const kn = dobla + (1.3 - dobla) * Math.min(1, sit), es = 1 + (largo - 1) * (1 - Math.min(1, sit)); L.low.rotation.set(kn, 0, 0); L.low.position.y = -MUSLO * es; L.foot.position.y = -TIBIA * es;
      QB.copy(L.up.quaternion).multiply(L.low.quaternion).invert(); QC.setFromEuler(EU.set(p, F[4], 0, "YXZ")); EU.order = "XYZ"; L.foot.quaternion.copy(QB.multiply(QC)); if (sit > 0.01) L.foot.quaternion.slerp(QC.setFromEuler(EU.set(0.12, 0, 0)), Math.min(1, sit));
    }
    for (const k of LR) {
      const d = k === "L" ? 1 : -1, a = this.arm[k], B = this.brazo[k], sube = S.hombros.y; A0.set(this.sx, 0.782 + sube, 0); H0.copy(B.h); E0.copy(B.n); E0.z -= 0.012; E0.x += 0.004;
      if (k === "R" && this.agarre > 0.001) { this.root.updateWorldMatrix(true, false); if (this.agarra) this.llega.copy(this.agarra); const q = this.root.worldToLocal(V0.copy(this.llega)); H0.lerp(q.set(-q.x, q.y, q.z), this.agarre); E0.lerp(N0.set(0.22, -1, -0.1), this.agarre); }
      if (J > 0.01) { const baja = campana((u - 0.02) / 0.4) + campana((u - 0.66) / 0.34) * 0.7; H0.y -= baja * 0.09 * J; H0.x += baja * 0.03 * J; H0.z += baja * 0.03 * J; }
      const [dobla, largo] = doblar(A0, H0, E0, UPPER, LOWER, true, 1.04, QA);
      a.up.quaternion.set(QA.x, QA.y * d, QA.z * d, QA.w); a.up.position.y = 0.782 - PECHO + sube; a.low.rotation.set(dobla, 0, 0); a.low.position.y = -UPPER * largo;
      // la muñeca se queda un poco atrás respecto a la mano
      QB.copy(QA).multiply(QC.setFromEuler(EU.set(dobla, 0, 0))).invert(); V0.copy(B.v).applyQuaternion(QB); const T = this.tecla[k === "L" ? 0 : 1], palma = k === "L" ? S.palmL.y : S.palmR.y;
      a.hand.rotation.set(clamp(V0.z * 0.14, -0.3, 0.3) + (this.typing ? 0.25 - T * 0.5 : 0), palma * d, clamp(-V0.x * 0.12, -0.25, 0.25) * d, "YXZ");
    }
    { const T = this.brazo.R.t, k = suave(0.42, 0.12, T.falta); for (const [o, si, s0] of [[this.handset, this.gesture === "telefono", 1.1], [this.mug, this.gesture === "cafe", 1.2]] as const) { const crece = si ? Math.max(o.visible ? o.scale.x / s0 : 0, k) : 0; o.visible = crece > 0.02; if (o.visible) o.scale.setScalar(s0 * crece); } }
    if (this.mug.visible) { // la taza siempre derecha, salvo al beber
      this.root.updateMatrixWorld(true); const q = this.arm.R.hand.getWorldQuaternion(new THREE.Quaternion()).invert(), r = this.root.getWorldQuaternion(new THREE.Quaternion());
      this.mug.quaternion.copy(q.multiply(r).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.7 * suave(-0.02, -0.1, S.pitch.y), 0.9, 0))));
    }
    for (const [i, b] of this.braids.entries()) { const s = i ? 1 : -1; b.g.rotation.set(-S.pitch.y + b.ax - 0.1, 0, -S.tilt.y + b.az - s * 0.07); }
  }

  private cara() {
    const t = this.t; let blink = false;
    if (t > this.nextBlink) { blink = true; if (t > this.nextBlink + 0.13) this.nextBlink = t + (Math.random() < 0.18 ? 0.25 : 1.8 + Math.random() * 3); }
    if (t > this.nextGaze) { this.nextGaze = t + 0.9 + Math.random() * 2.6; this.gaze = Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? -0.5 : 0.5; }
    const look = Math.round((this.want || this.gaze) * 2) / 2, mouth = (this.speaking ? [1, 2, 0, 3, 1, 4, 3, 0, 2, 1, 4, 2, 0, 3][Math.floor(t * 8) % 14] : 0) as Mouth;
    const id = `${this.mood}${blink}${mouth}${look}`;
    if (id !== this.lastFace) { this.lastFace = id; redraw(this.tex, (c) => paintFace(c, this.face, this.mood, blink, mouth, look)); }
    for (const [i, b] of this.brows.entries()) { const s = i ? 1 : -1, [turn, up] = BROWS[this.mood], k = this.speaking ? this.golpe * 0.004 : 0; b.rotation.z += (s * turn * 0.8 - b.rotation.z) * 0.2; b.position.y += (this.browY + up * 0.0011 + k - b.position.y) * 0.25; }
  }

  /** Pone un objeto en la mano derecha. */
  hold(o: THREE.Object3D) { this.arm.R.hand.add(o); }
}
