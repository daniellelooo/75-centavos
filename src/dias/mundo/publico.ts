// La prensa: cuarenta personas que caben en diez. Se asoman por detrás de los tabiques, murmuran, disparan flashes y dicen «oh».
import * as THREE from "three";
import { Pluma, sombra, type P } from "../gente/pluma";
import { calcomania, type Lienzo } from "./dibujo";

interface Cara { x: number; z: number; piel: string; ropa: string; pelo: string; corte: "casco" | "punta" | "calvo" | "moño" | "rizo" | "gorra" | "largo"; lleva: "camara" | "libreta" | "micro" | "" ; gafas?: boolean; bigote?: boolean }
const GENTE: Cara[] = [
  { x: -1.5, z: -1.5, piel: "#f2bd94", ropa: "#3f7fe0", pelo: "#5a2e1c", corte: "casco", lleva: "libreta", gafas: true }, { x: -1.08, z: -1.08, piel: "#8a5636", ropa: "#ffc23c", pelo: "#1d1536", corte: "rizo", lleva: "camara" },
  { x: -0.66, z: -1.55, piel: "#ffd0ae", ropa: "#e2483f", pelo: "#ffb43c", corte: "largo", lleva: "micro" }, { x: 0.72, z: -1.5, piel: "#c98a5e", ropa: "#5cb85a", pelo: "#3a2350", corte: "gorra", lleva: "camara" },
  { x: 1.12, z: -1.06, piel: "#ffd7bd", ropa: "#8fe0cf", pelo: "#b9b0cf", corte: "moño", lleva: "libreta", gafas: true }, { x: 1.55, z: -1.52, piel: "#e0a27a", ropa: "#ff9fb4", pelo: "#7b3f1e", corte: "calvo", lleva: "", bigote: true }, { x: 0.16, z: -1.95, piel: "#ffcfa8", ropa: "#6a3fb0", pelo: "#d9822b", corte: "punta", lleva: "camara", gafas: true }, { x: -0.2, z: -1.98, piel: "#9c6743", ropa: "#17a99e", pelo: "#241247", corte: "casco", lleva: "libreta" },
];
function pinta(c: CanvasRenderingContext2D, f: Cara, oh: boolean, baja: boolean) {
  c.setTransform(0.512, 0, 0, 0.512, 0, 0); c.clearRect(0, 0, 1000, 1000); const p = new Pluma(c); p.nueva(); p.w = 15;
  p.forma([[250, 1020, 1], [262, 830], [380, 752], [620, 752], [738, 830], [750, 1020, 1]], f.ropa, { dentro: (x) => { x.fillStyle = sombra(f.ropa); x.fillRect(610, 700, 200, 400); } }); p.forma([[440, 690, 1], [560, 690, 1], [566, 790], [500, 812], [434, 790]], sombra(f.piel));
  const casco = (A: P[]) => p.forma(A, f.pelo); if (f.corte === "largo") casco([[300, 700], [268, 420], [380, 262], [620, 262], [732, 420], [704, 700], [610, 740], [390, 740]]); if (f.corte === "moño") p.ovalo(500, 232, 82, 70, f.pelo); if (f.corte === "rizo") for (const [x, y, r] of [[330, 420, 96], [400, 308, 104], [520, 268, 108], [630, 320, 100], [682, 430, 90]]) p.ovalo(x, y, r, r, f.pelo);
  for (const s of [-1, 1]) p.ovalo(500 + s * 184, 520, 32, 42, f.piel); p.forma([[326, 470], [372, 346], [500, 306], [628, 346], [674, 470], [650, 610], [560, 700], [440, 700], [350, 610]], f.piel, { dentro: (x) => { x.fillStyle = sombra(f.piel); x.beginPath(); x.ellipse(660, 560, 74, 210, 0.2, 0, 7); x.fill(); } });
  if (f.corte === "casco" || f.corte === "largo") casco([[310, 470], [330, 320], [500, 250], [670, 320], [692, 470], [640, 410], [520, 388], [420, 420], [352, 400]]); if (f.corte === "punta") casco([[316, 430], [300, 300, 1], [388, 330, 1], [410, 214, 1], [492, 300, 1], [560, 196, 1], [600, 310, 1], [700, 280, 1], [684, 436], [600, 380], [420, 380]]); if (f.corte === "moño") casco([[314, 462], [350, 322], [500, 268], [650, 322], [686, 462], [590, 372], [410, 372]]); if (f.corte === "rizo") p.mancha([[350, 410], [420, 350], [580, 350], [650, 410], [590, 372], [410, 372]], f.pelo);
  if (f.corte === "gorra") { p.forma([[318, 420], [330, 300], [500, 232], [670, 300], [682, 420], [500, 390]], f.pelo); p.forma([[300, 424, 1], [500, 382], [700, 424, 1], [640, 462], [360, 462]], sombra(f.pelo)); } if (f.corte === "calvo") for (const s of [-1, 1]) p.forma([[500 + s * 190, 420], [500 + s * 205, 520], [500 + s * 158, 500], [500 + s * 160, 430]], f.pelo);
  const ey = 500; for (const s of [-1, 1]) { const x = 500 + s * 68; if (baja) p.linea([[x - 40, ey + 6], [x, ey + 22], [x + 40, ey + 6]], 13); else { p.ovalo(x, ey, 46, oh ? 58 : 48, "#fffdf4", 11); p.ovalo(x, ey + 4, oh ? 13 : 20, oh ? 13 : 20, "#2a1550", 0); } p.linea([[x - 40, ey - (oh ? 96 : 74)], [x, ey - (oh ? 112 : 84)], [x + 40, ey - (oh ? 96 : 74)]], 17, f.corte === "moño" ? "#7d7399" : f.pelo === "#ffb43c" ? "#b56a1b" : "#2a1550", 0.5); }
  if (f.gafas) { for (const s of [-1, 1]) p.ovalo(500 + s * 70, ey, 62, 62, null, 12); p.linea([[486, ey - 6], [514, ey - 6]], 12, "#2a1550", 1); } p.linea([[500, 540], [522, 582], [492, 590]], 11, "#2a1550", 0.3);
  if (f.bigote) p.forma([[412, 622], [450, 596], [500, 608], [550, 596], [588, 622], [540, 640], [500, 626], [460, 640]], f.pelo); if (oh) p.ovalo(500, 648, 34, 44, "#7c1f3e", 11); else p.linea([[446, 636], [500, 656], [554, 636]], 13);
  const mano = (x: number, y: number) => p.ovalo(x, y, 54, 48, f.piel);
  if (f.lleva === "camara") { const y = baja ? 830 : 560; if (!baja) for (const s of [-1, 1]) p.forma([[500 + s * 230, 1000, 1], [500 + s * 250, 800], [500 + s * 170, 620], [500 + s * 110, 640], [500 + s * 150, 820], [500 + s * 130, 1000, 1]], f.ropa); p.forma([[340, y - 78, 1], [660, y - 78, 1], [660, y + 92, 1], [340, y + 92, 1]], "#3b3358"); p.forma([[430, y - 122, 1], [570, y - 122, 1], [590, y - 78, 1], [410, y - 78, 1]], "#8c77bd"); p.ovalo(500, y + 12, 78, 78, "#8fdcf2"); p.ovalo(500, y + 12, 38, 38, "#2a1550", 9); mano(346, y + 20); mano(654, y + 20); }
  if (f.lleva === "libreta") { p.con(330, 860, -0.12, () => { p.forma([[-96, -96, 1], [96, -96, 1], [96, 110, 1], [-96, 110, 1]], "#fffdf4"); for (let i = 0; i < 4; i++) p.linea([[-64, -48 + i * 38], [60 - i * 16, -48 + i * 38]], 9, "#8d7bbd", 1); }); mano(252, 900); p.con(446, 800, 0.5, () => p.forma([[-12, -70, 1], [12, -70, 1], [12, 60, 1], [0, 84, 1], [-12, 60, 1]], "#ffc23c")); mano(470, 850); }
  if (f.lleva === "micro") { p.con(700, 740, 0.35, () => { p.forma([[-22, -40, 1], [22, -40, 1], [18, 150, 1], [-18, 150, 1]], "#3b3358"); p.ovalo(0, -74, 50, 56, "#b9a0ef"); }); mano(728, 830); }
}
export class Publico {
  private filas: { m: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; f: Cara; estados: THREE.CanvasTexture[]; y: number; fase: number }[] = [];
  private k = 0; private meta = 0; private oh = 0;
  /** 0 a 1: luz del último flash, para la capa blanca. */
  flash = 0;
  constructor(L: Lienzo) {
    for (const [i, f] of GENTE.entries()) {
      const estados = [[false, false], [true, false], [false, true]].map(([a, b]) => { const cv = document.createElement("canvas"); cv.width = cv.height = 512; pinta(cv.getContext("2d")!, f, a, b); const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = true; t.anisotropy = 4; return t; }), s = 0.8;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), calcomania(estados[2], { z: 0.01 })); m.position.set(f.x, 0, f.z); m.renderOrder = -10 - Math.round(-f.z * 10); m.visible = false; L.planos.add(m); this.filas.push({ m, f, estados, y: 1.34 + (-f.z - 1) * 0.11, fase: i * 1.37 });
    }
  }
  entra() { this.meta = 1; } sale() { this.meta = 0; } exclama(seg = 2.2) { this.oh = seg; }
  tinte(c: string) { for (const q of this.filas) (q.m.material.uniforms.tinte.value as THREE.Color).set(c); }
  toca(dt: number, t: number) {
    this.k += (this.meta - this.k) * (1 - Math.exp(-dt * 3.4)); this.oh -= dt; this.flash *= Math.exp(-dt * 9);
    for (const q of this.filas) { const v = Math.max(0, Math.min(1, this.k * 1.5 - (q.fase % 1) * 0.5)); q.m.visible = v > 0.02; if (!q.m.visible) continue; const salto = this.oh > 0 ? Math.abs(Math.sin(t * 9 + q.fase)) * 0.018 : 0; q.m.position.y = q.y - 0.72 * (1 - v) + Math.sin(t * 1.3 + q.fase * 2) * 0.006 + salto; const e = q.estados[this.oh > 0 ? 1 : Math.sin(t * 0.37 + q.fase * 3) > 0.2 && q.f.lleva === "camara" ? 0 : q.f.lleva === "libreta" ? 2 : 0]; if (q.m.material.uniforms.tM.value !== e) q.m.material.uniforms.tM.value = e; }
  }
}
