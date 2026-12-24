// Los personajes: una sola malla esculpida por figura (tools/maqueta/esculpir), con huesos, y la cara
// pintada en un lienzo que cambia con el ánimo. Se animan a saltos de pose, como una maqueta filmada
// fotograma a fotograma.
import * as THREE from "three";
import { rnd, tube, turned, type V3 } from "../engine/build";
import { canvasTex, checks, redraw, type Ctx } from "../engine/textures";

export type Mentor = "margarita" | "gus" | "rochy";
interface Molde { n: number; i: number; tono: string; sx: number; rz: number; lx: number; pesado: boolean; falda: boolean; trenza: V3 | null; cejas: V3 | null; hombro: number; cadera: number; rodilla: number; cuello: number }
const moldes = new Map<string, { m: Molde; g: THREE.BufferGeometry }>();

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
function material(cara: THREE.Texture, tela: THREE.Texture | null): THREE.MeshStandardMaterial {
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
export type Otro = "lena" | "wes" | "nora" | "pat" | "iris" | "penrose" | "camilo" | "beatriz";
interface Face { iris: string; luz: string; brow: string; browW: number; lash: boolean; blush: string; lip: string; freckles?: boolean; old?: boolean; suave?: boolean; barba?: boolean; /** párpado en reposo, inclinación del ojo, ancho y boca propia: el carácter */ lid?: number; cae?: number; ancho?: number; boca?: "duda" | "lista" | "seca" | "dulce" | "bigote" | "ladeada"; mouthY: number; eye: number; tono?: string }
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
}
const REST: Pose = { legL: 0, legR: 0, kneeL: 0, kneeR: 0, armLx: 0.05, armRx: 0.05, armLy: 0, armRy: 0, armLz: 0.16, armRz: 0.16, elbL: -0.22, elbR: -0.22, yaw: 0, pitch: 0, tilt: 0, lean: 0, twist: 0, roll: 0, bob: 0, shift: 0 };
export type Gesture = "" | "senala" | "piensa" | "celebra" | "papel" | "brazos" | "telefono" | "mira-reloj" | "cafe" | "asombro" | "cruzado" | "saluda" | "encoge" | "rasca" | "espalda" | "tirantes" | "silencio";

const UPPER = 0.185, LOWER = 0.24; // del hombro al codo y del codo a la palma
/** Busca los giros del brazo que ponen la palma en un punto del cuerpo (x hacia fuera de ese brazo). */
function reach(shoulder: number, target: V3, low: boolean): [x: number, y: number, z: number, elbow: number] {
  const q = new THREE.Quaternion(), e = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), goal = new THREE.Vector3(...target);
  const cost = (p: number[]) => {
    q.setFromEuler(e.set(p[0], p[1], p[2])); a.set(0, -UPPER, 0).applyQuaternion(q).add(b.set(shoulder, 0.782, 0));
    const el = a.clone(); b.set(0, -LOWER * Math.cos(p[3]), -LOWER * Math.sin(p[3])).applyQuaternion(q); a.add(b);
    const into = Math.max(0, 1 - (el.x / 0.25) ** 2 - (el.z / 0.18) ** 2);
    return a.distanceToSquared(goal) * 60 + into * 0.5 + Math.max(0, el.y - (low ? 0.5 : 0.74)) * 0.6 + p[1] ** 2 * 0.012 + Math.max(0, -el.x + 0.12) * 0.8;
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
const TALLA: Record<Who | Mentor | Otro, [number, number]> = { lena: [0.95, 0.94], wes: [0.98, 1.06], nora: [0.96, 1.02], pat: [0.95, 0.98], iris: [0.95, 0.96], penrose: [0.97, 1.1], camilo: [0.97, 1.0], beatriz: [1.0, 0.97], sam: [0.97, 1.05], ruth: [0.95, 0.95], kessler: [1.02, 0.97], margarita: [0.91, 0.89], gus: [1.1, 1.08], rochy: [1.03, 0.99] };

export class Figure {
  readonly root = new THREE.Group();
  private body = new THREE.Bone();
  private head = new THREE.Bone();
  private arm: Record<"L" | "R", { up: THREE.Bone; low: THREE.Bone; hand: THREE.Bone }>;
  private leg: Record<"L" | "R", { up: THREE.Bone; low: THREE.Bone }>;
  private browY = 0;
  private tex: THREE.CanvasTexture;
  private pose: Pose = { ...REST };
  private face: Face;
  private lastFace = "";
  private acc = 0;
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
  heading = 0;

  constructor(readonly who: Who | Mentor | Otro) {
    const M = moldes.get(who); if (!M) throw new Error(`Falta cargar la figura ${who}`); const m = M.m;
    this.root.scale.set(TALLA[who][0], TALLA[who][1], TALLA[who][0]);
    this.mold = who; this.sx = m.sx; this.heavy = m.pesado; this.belly = m.rz - 0.145; this.face = { ...FACES[who], tono: m.tono };
    const bone = (parent: THREE.Object3D, x: number, y: number, z: number) => { const b = new THREE.Bone(); b.position.set(x, y, z); parent.add(b); return b; };
    // ---- huesos, en el mismo orden que tools/maqueta/esculpir/disenos.mjs
    this.root.add(this.body); this.body.add(this.head); this.head.position.y = m.cuello;
    const mk = (s: 1 | -1) => { const up = bone(this.body, s * m.sx, m.hombro, 0), low = bone(up, 0, -UPPER, 0), hand = bone(low, 0, -0.18, 0); return { up, low, hand }; };
    const lg = (s: 1 | -1) => { const up = bone(this.root, s * m.lx, m.cadera, 0), low = bone(up, 0, m.rodilla - m.cadera, 0); return { up, low }; };
    this.arm = { L: mk(1), R: mk(-1) }; this.leg = { L: lg(1), R: lg(-1) };
    const t = m.trenza ?? [0, 1, 0], c = m.cejas ?? [0, 1, 0], tr = [1, -1].map((s) => bone(this.head, s * t[0], t[1] - m.cuello, t[2])), ce = [1, -1].map((s) => bone(this.head, s * c[0], c[1] - m.cuello, c[2]));
    if (m.trenza) this.braids = tr.map((g) => ({ g, ax: 0, az: 0, vx: 0, vz: 0 })).reverse();
    if (m.cejas) { this.brows = [ce[1], ce[0]]; this.browY = c[1] - m.cuello; }
    this.tex = canvasTex(512, 512, (x) => paintFace(x, this.face, "normal", false, 0, 0));
    const mesh = new THREE.SkinnedMesh(M.g, material(this.tex, who === "ruth" ? checks() : who === "gus" ? franela() : null)); mesh.castShadow = mesh.receiveShadow = true;
    this.root.add(mesh); this.root.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton([this.body, this.head, this.arm.L.up, this.arm.L.low, this.arm.L.hand, this.arm.R.up, this.arm.R.low, this.arm.R.hand, this.leg.L.up, this.leg.L.low, this.leg.R.up, this.leg.R.low, ...tr, ...ce]));
    mesh.boundingSphere = M.g.boundingSphere; mesh.boundingBox = M.g.boundingBox;

    // ---- utilería: auricular (va con la cabeza) y taza (va con la mano)
    const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, q: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(g, q); x.position.set(...p); x.rotation.set(...r); x.castShadow = true; parent.add(x); return x; };
    const bake = paint("#8a2320", 0.25), hs = new THREE.Group();
    add(hs, tube([[0, 0.085, 0], [0.03, 0.06, 0], [0.036, 0, 0], [0.03, -0.06, 0], [0, -0.085, 0]], 0.0175, 22, 10), bake);
    for (const e of [-1, 1]) add(hs, turned([[0, 0], [0.03, 0], [0.034, 0.012], [0.026, 0.03], [0, 0.034]], 20), bake, [-0.022, e * 0.086, 0], [0, 0, -Math.PI / 2]);
    const hold = new THREE.Group(); hold.add(hs); hold.scale.setScalar(1.1); hold.position.set(this.heavy ? -0.325 : -0.318, 0.215, who === "ruth" ? 0.1 : 0.06); hold.rotation.set(0.42, Math.PI, -0.1); hold.visible = false; this.head.add(hold); this.handset = hold;
    const mug = new THREE.Group(), clay = paint({ sam: "#2f6f8f", ruth: "#e2b23a", kessler: "#a8322a", margarita: "#efe6cf", gus: "#3f5a46", rochy: "#fed018" }[who as Who | Mentor] ?? "#efe6cf", 0.25); clay.side = THREE.DoubleSide;
    add(mug, turned([[0, -0.045], [0.034, -0.045], [0.038, -0.038], [0.038, 0.045], [0.034, 0.045], [0.033, -0.036]], 24), clay); add(mug, tube([[0.036, 0.026, 0], [0.066, 0.02, 0], [0.066, -0.018, 0], [0.036, -0.026, 0]], 0.0075, 14, 8), clay);
    add(mug, new THREE.CircleGeometry(0.034, 22), paint("#3a1d10", 0.2), [0, 0.03, 0], [-Math.PI / 2, 0, 0]); mug.position.set(0.056, -0.056, 0.012); mug.scale.setScalar(1.2); mug.visible = false; this.arm.R.hand.add(mug); this.mug = mug;
  }

  get position() { return this.root.position; }

  /** Lleva la palma a un punto del cuerpo: x hacia fuera de ese brazo, z hacia delante. */
  private to(g: Pose, side: "L" | "R", x: number, y: number, z: number, wobble = 0, w2 = 0, low = false) {
    if (Math.abs(z) > 0.15 && y < 0.8) { z += Math.sign(z) * this.belly; if (x > 0.15) x += this.belly * 0.7; }
    if (y >= 0.85) { y = 0.89 + (y - 0.87) * 0.9; z -= Math.sign(z) * 0.045; x *= 0.84; } // a la altura de la cabeza
    const id = `${x},${y},${z}`; let a = this.solved.get(id); if (!a) this.solved.set(id, (a = reach(this.sx, [x, y, z], low)));
    if (side === "L") { g.armLx = a[0] + wobble; g.armLy = a[1]; g.armLz = a[2]; g.elbL = a[3] + w2; } else { g.armRx = a[0] + wobble; g.armRy = a[1]; g.armRz = a[2]; g.elbR = a[3] + w2; }
  }

  /** Sin nada que hacer: cada quien está de pie a su manera. */
  private idle(g: Pose, t: number) {
    if (this.mold === "kessler") { this.to(g, "L", -0.02, 0.5, -0.24); this.to(g, "R", 0.02, 0.47, -0.25); g.lean = -0.03; g.bob += Math.max(0, Math.sin(t * 0.8)) * 0.004; }
    else if (this.mold === "margarita") { this.to(g, "L", 0.02, 0.56, 0.21); this.to(g, "R", 0.0, 0.54, 0.23); g.tilt += 0.03; }
    else if (this.mold === "gus" && Math.sin(t * 0.21) > -0.1) { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); g.lean = -0.04; }
    else if (this.mold === "rochy") { g.lean = 0.09; g.pitch += 0.02; g.tilt += 0.09; g.roll += 0.05; g.shift += 0.02; g.armLz += 0.1; this.to(g, "R", 0.27, 0.5, 0.12); }
    else if (this.mold === "ruth") { g.tilt -= 0.07; g.roll -= 0.045; g.shift -= 0.018; g.lean = -0.02; if (Math.sin(t * 0.23) > -0.4) this.to(g, "L", 0.2, 0.52, 0.09); }
    else if (this.mold === "sam") { g.tilt += 0.08; g.pitch += 0.03; g.roll += 0.035; g.shift += 0.015; g.lean = 0.03; if (Math.sin(t * 0.19) > -0.3) this.to(g, "R", 0.13, 0.44, 0.12); }
  }

  /** Manos al hablar: cada par de segundos cambia de gesto, según el ánimo y la persona. */
  private talkHands(g: Pose, t: number) {
    if (!this.spoke || t > this.beatEnd) { this.beat = (this.beat + 1 + Math.floor(Math.random() * 3)) % 5; this.beatEnd = t + 1.3 + Math.random() * 1.2; }
    const s = Math.sin(t * 5.2) * 0.14, q = Math.sin(t * 3.4 + 1) * 0.16, b = this.beat, A = b % 2 ? "L" : "R", B = b % 2 ? "R" : "L", kes = this.mold === "kessler";
    g.pitch = s * 0.3; g.tilt = q * 0.3; g.twist = (A === "L" ? 1 : -1) * 0.05;
    const free = (side: "L" | "R") => { if (kes) this.to(g, side, 0.0, 0.48, -0.24); };
    switch (this.mood) {
      case "serio": if (b < 3) { this.to(g, A, 0.12, 0.9, 0.29, s * 0.7, 0); free(B); } else if (kes) { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); } else { this.to(g, "L", -0.1, 0.63, 0.23); this.to(g, "R", -0.07, 0.68, 0.24); } g.lean = 0.05; break;
      case "preocupado": if (b < 2) { this.to(g, A, 0.12, 0.98, -0.2, 0, q * 0.4); free(B); } else { this.to(g, "L", -0.02, 0.66, 0.27, s * 0.5); this.to(g, "R", -0.01, 0.62, 0.25, s * 0.5); } g.pitch += 0.1; break;
      case "sorpresa": this.to(g, "L", 0.27, 0.82, 0.24, s * 0.4); this.to(g, "R", 0.27, 0.86, 0.22, -s * 0.4); g.lean = -0.07; break;
      case "alegre": if (b < 3) { this.to(g, "L", 0.33, 0.7, 0.24, s, q); this.to(g, "R", 0.33, 0.72, 0.24, -s, q); } else { this.to(g, A, 0.2, 0.86, 0.28, s, q); free(B); } g.bob += Math.abs(s) * 0.06; break;
      case "risa": this.to(g, A, 0.02, 0.56, 0.27); if (b > 2) this.to(g, B, 0.04, 0.9, 0.35); else free(B); g.bob += Math.abs(Math.sin(t * 11)) * 0.013; g.lean = b % 2 ? -0.1 : 0.09; g.pitch = -0.1; break;
      default: if (b === 0) { this.to(g, "L", 0.27, 0.68, 0.27, s, q); this.to(g, "R", 0.27, 0.68, 0.27, -s, q); } else if (b === 3) { this.to(g, A, -0.03, 0.7, 0.24, 0, s * 0.4); free(B); } else if (b === 4 && kes) { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); } else { this.to(g, A, 0.21, 0.74, 0.3, s, q); free(B); }
    }
    if (kes) { g.pitch *= 0.6; g.tilt *= 0.5; }
  }

  private act(g: Pose, t: number) {
    const e = this.gesture;
    if (e === "senala") { g.armRx = -1.45; g.elbR = -0.1; g.armRz = 0.12; g.lean = 0.04; }
    if (e === "piensa") { this.to(g, "R", 0.06, 0.86, 0.29, 0, Math.sin(t * 2.2) * 0.04, true); this.to(g, "L", -0.08, 0.6, 0.23); g.tilt = 0.1; g.pitch = 0.06; }
    if (e === "brazos") { this.to(g, "L", 0.2, 0.53, 0.09); this.to(g, "R", 0.2, 0.53, 0.09); g.lean = -0.03; }
    if (e === "celebra") { const j = Math.abs(Math.sin(t * 7)); this.to(g, "L", 0.5, 1.03, 0.1, 0, -j * 0.3); this.to(g, "R", 0.5, 1.03, 0.1, 0, -j * 0.3); g.bob = j * 0.09; g.pitch = -0.1; }
    if (e === "papel") { g.armLx = g.armRx = -0.85; g.elbL = g.elbR = -0.9; g.armLz = g.armRz = -0.08; g.pitch = 0.24; }
    if (e === "telefono") { this.to(g, "R", 0.425, 1.03, 0.1); if (!this.speaking) this.to(g, "L", -0.02, 0.6, 0.23); g.tilt = -0.09 + Math.sin(t * 0.9) * 0.02; g.pitch = 0.05; }
    if (e === "mira-reloj") { this.to(g, "L", -0.01, 0.75, 0.3); g.pitch = 0.32; g.yaw = 0.05; }
    if (e === "cafe") { const k = (t % 5.5) / 5.5, sip = k > 0.55 && k < 0.8; if (sip) this.to(g, "R", 0.06, 0.9, 0.33, 0, 0, true); else this.to(g, "R", 0.08, 0.7, 0.29); g.pitch = sip ? -0.12 : 0.04; }
    if (e === "asombro") { this.to(g, "L", 0.22, 0.92, 0.32); this.to(g, "R", 0.22, 0.92, 0.32); g.lean = -0.08; g.pitch = -0.05; }
    if (e === "cruzado") { this.to(g, "L", -0.1, 0.62, 0.23); this.to(g, "R", -0.07, 0.68, 0.245); g.lean = -0.04; }
    if (e === "saluda") { this.to(g, "R", 0.42, 1.08, 0.1, 0, Math.sin(t * 9) * 0.22); g.tilt = -0.07; }
    if (e === "encoge") { this.to(g, "L", 0.34, 0.72, 0.2); this.to(g, "R", 0.34, 0.72, 0.2); g.tilt = 0.14; g.bob += 0.012; }
    if (e === "rasca") { this.to(g, "R", 0.2, 1.13, -0.27, 0, Math.sin(t * 12) * 0.07); g.tilt = -0.1; g.pitch = 0.1; }
    if (e === "espalda") { this.to(g, "L", -0.02, 0.5, -0.24); this.to(g, "R", 0.02, 0.47, -0.25); g.lean = -0.03; }
    if (e === "tirantes") { this.to(g, "L", 0.12, 0.64, 0.23); this.to(g, "R", 0.12, 0.64, 0.23); g.lean = -0.06; g.bob += Math.max(0, Math.sin(t * 1.6)) * 0.008; }
    if (e === "silencio") { this.to(g, "R", 0.03, 0.9, 0.31, 0, 0, true); g.lean = 0.07; }
  }

  update(dt: number) {
    this.t += dt; this.acc += dt;
    // el giro es continuo; las poses van a 14 por segundo
    let d = this.heading - this.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.root.rotation.y += d * Math.min(1, dt * 11);
    if (this.acc < 1 / 14) return;
    const step = this.acc; this.acc = 0;
    const t = this.t, g: Pose = { ...REST }, kes = this.heavy;
    g.bob = Math.sin(t * 1.9) * 0.004; g.armLz += Math.sin(t * 1.9) * 0.012; g.armRz += Math.sin(t * 1.9) * 0.012;
    let lift = 0;
    if (this.walking > 0.05) {
      // el peso cae en cada paso: baja al apoyar, sube al pasar la pierna y el tronco compensa
      const f = kes || this.mold === "margarita" ? 8.6 : this.mold === "ruth" ? 11.4 : 10.2, w = Math.sin(t * f), k = this.walking, sw = kes ? 0.36 : 0.58;
      g.legL = w * 0.6 * k; g.legR = -w * 0.6 * k; g.armLx = -w * sw * k; g.armRx = w * sw * k; lift = -Math.cos(t * f) * 0.03 * k;
      g.kneeL = Math.max(0, -Math.cos(t * f)) * 0.95 * k; g.kneeR = Math.max(0, Math.cos(t * f)) * 0.95 * k;
      g.elbL = -0.5 - Math.max(0, w) * 0.3; g.elbR = -0.5 - Math.max(0, -w) * 0.3; g.bob = (Math.abs(Math.cos(t * f)) * 0.042 - 0.014) * k; g.lean = (kes ? 0.03 : 0.085) * k;
      g.twist = w * 0.1; g.roll = Math.cos(t * f) * (kes ? 0.055 : 0.035) * k; g.shift = -Math.cos(t * f) * (kes ? 0.018 : 0.01) * k; g.tilt = -g.roll * 0.7; g.pitch = -0.03 + Math.abs(w) * 0.03;
      this.still = 0;
    } else {
      this.still += step;
      g.tilt = Math.sin(t * 0.7) * 0.025; g.yaw = Math.sin(t * 0.43) * 0.1; g.shift = Math.sin(t * 0.31) * 0.012; g.roll = -Math.sin(t * 0.31) * 0.018;
      if (!this.sitting) this.idle(g, t);
      if (this.speaking && !this.sitting) this.talkHands(g, t);
      else if (!this.speaking && !this.gesture && !this.sitting) {
        if (this.mood === "sorpresa") { g.lean = -0.06; this.to(g, "R", 0.18, 0.78, 0.28); }
        if (this.mood === "risa") g.bob += Math.abs(Math.sin(t * 11)) * 0.012;
      }
      if (this.gesture) this.act(g, t);
    }
    this.spoke = this.speaking;
    if (this.mood === "preocupado") { g.pitch += 0.05; g.lean += 0.03; }
    if (this.sitting) { g.legL = g.legR = -1.42; g.kneeL = g.kneeR = 1.3; g.lean = 0.05; g.shift = g.roll = 0; }
    if (this.typing) { g.armLy = g.armRy = 0; g.armLx = -0.72 + Math.sin(t * 13) * 0.05; g.armRx = -0.72 + Math.sin(t * 15 + 1) * 0.05; g.elbL = g.elbR = -0.95; g.armLz = g.armRz = -0.02; g.pitch = 0.06; }
    let want = 0;
    if (this.lookAt) {
      const v = this.lookAt.clone().sub(this.root.position), a = Math.atan2(v.x, v.z) - this.root.rotation.y, y = Math.atan2(Math.sin(a), Math.cos(a));
      g.yaw = THREE.MathUtils.clamp(y * 0.85, -1, 1); want = THREE.MathUtils.clamp((y - g.yaw) * 3, -1, 1);
      g.pitch += THREE.MathUtils.clamp(-(v.y - 1.2) * 0.25, -0.35, 0.3);
    }
    const k = 1 - Math.exp(-step * (this.walking > 0.05 ? 17 : 11)), P = this.pose, was = P.yaw + this.root.rotation.y;
    for (const key of Object.keys(P) as (keyof Pose)[]) P[key] += (g[key] - P[key]) * k;
    const sit = this.sitting ? 0.12 : 0;
    this.body.position.set(P.shift, P.bob + sit, 0); this.body.rotation.set(P.lean, P.twist, P.roll);
    this.leg.L.up.position.y = 0.38 + sit + P.bob * 0.4 + Math.max(0, lift); this.leg.R.up.position.y = 0.38 + sit + P.bob * 0.4 + Math.max(0, -lift);
    this.head.rotation.set(P.pitch - P.lean * 0.6, P.yaw - P.twist, P.tilt - P.roll * 0.6);
    this.leg.L.up.rotation.x = P.legL; this.leg.R.up.rotation.x = P.legR; this.leg.L.low.rotation.x = P.kneeL; this.leg.R.low.rotation.x = P.kneeR;
    this.arm.L.up.rotation.set(P.armLx, P.armLy, P.armLz); this.arm.R.up.rotation.set(P.armRx, -P.armRy, -P.armRz);
    this.arm.L.low.rotation.x = P.elbL; this.arm.R.low.rotation.x = P.elbR;
    this.handset.visible = this.gesture === "telefono";
    this.mug.visible = this.gesture === "cafe";
    if (this.mug.visible) { // la taza siempre derecha, salvo al beber
      this.root.updateMatrixWorld(true); const q = this.arm.R.hand.getWorldQuaternion(new THREE.Quaternion()).invert(), r = this.root.getWorldQuaternion(new THREE.Quaternion());
      this.mug.quaternion.copy(q.multiply(r).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(P.pitch < -0.05 ? -0.7 : 0, 0.9, 0))));
    }
    // trenzas: péndulo con freno, que nota los giros de cabeza y los pasos
    if (this.braids.length) {
      const turn = THREE.MathUtils.clamp((P.yaw + this.root.rotation.y - was) / step, -6, 6);
      for (const [i, b] of this.braids.entries()) {
        const s = i ? 1 : -1; b.vz += (-b.az * 90 - b.vz * 9 + (this.walking > 0.05 ? Math.sin(t * 11.4) * 6 : 0)) * step; b.vx += (-b.ax * 90 - b.vx * 9 - s * turn * 2.2) * step;
        b.az = THREE.MathUtils.clamp(b.az + b.vz * step, -0.3, 0.3); b.ax = THREE.MathUtils.clamp(b.ax + b.vx * step, -0.35, 0.35);
        b.g.rotation.set(-P.pitch + b.ax - 0.1, 0, -P.tilt + b.az - s * 0.07);
      }
    }
    // cara
    let blink = false;
    if (t > this.nextBlink) { blink = true; if (t > this.nextBlink + 0.13) this.nextBlink = t + (Math.random() < 0.18 ? 0.25 : 1.8 + Math.random() * 3); }
    if (t > this.nextGaze) { this.nextGaze = t + 0.9 + Math.random() * 2.6; this.gaze = Math.random() < 0.55 ? 0 : Math.random() < 0.5 ? -0.5 : 0.5; }
    const look = Math.round((want || this.gaze) * 2) / 2, mouth = (this.speaking ? [1, 2, 0, 3, 1, 4, 3, 0, 2, 1, 4, 2, 0, 3][Math.floor(t * 9.5) % 14] : 0) as Mouth;
    const id = `${this.mood}${blink}${mouth}${look}`;
    if (id !== this.lastFace) { this.lastFace = id; redraw(this.tex, (c) => paintFace(c, this.face, this.mood, blink, mouth, look)); }
    for (const [i, b] of this.brows.entries()) { const s = i ? 1 : -1, [turn, up] = BROWS[this.mood]; b.rotation.z += (s * turn * 0.8 - b.rotation.z) * 0.5; b.position.y += (this.browY + up * 0.0011 - b.position.y) * 0.5; }
  }

  /** Pone un objeto en la mano derecha. */
  hold(o: THREE.Object3D) { this.arm.R.hand.add(o); }
}
