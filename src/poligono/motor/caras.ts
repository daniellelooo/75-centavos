// Las caras: redondas, pintadas a 128 puntos y con una expresión para cada cosa. Se pintan grandes y se reducen.
import * as THREE from "three";

export type Gesto = "normal" | "alegre" | "risa" | "serio" | "sorpresa" | "preocupado" | "dormido" | "pilla" | "tierno";
export interface Rasgos {
  piel: string; sombra: string; rubor: string; iris: string; ceja: string; cejaG?: number; cejaL?: number; labio?: string; pestanas?: boolean;
  lentes?: { tipo: "cuadrado" | "redondo" | "gato"; c: string }; arrugas?: 0 | 1 | 2; pecas?: boolean; barba?: string; lunar?: boolean; sep?: number; ojoY?: number; ojo?: [number, number]; bocaY?: number; bocaW?: number;
}
const TAB: Record<Gesto, { cy: number; ct: number; ab: number; cach: number; cerr?: "feliz" | "sueno"; iris?: number; boca: "sonrie" | "recta" | "o" | "triste" | "grande" | "punto" | "lado"; rub?: number }> = {
  normal: { cy: 0, ct: 0, ab: 1, cach: 0, boca: "sonrie" }, alegre: { cy: -3, ct: 0.5, ab: 1, cach: 2.5, boca: "grande", rub: 1.3 }, risa: { cy: -4, ct: 1, ab: 0, cach: 0, cerr: "feliz", boca: "grande", rub: 1.5 },
  serio: { cy: 2.5, ct: -2.6, ab: 0.8, cach: 0, boca: "recta", rub: 0.7 }, sorpresa: { cy: -7, ct: 0.5, ab: 1.16, cach: 0, iris: 0.76, boca: "o" }, preocupado: { cy: -2, ct: 4.2, ab: 1, cach: 0, boca: "triste", rub: 0.8 },
  dormido: { cy: 0, ct: 1, ab: 0, cach: 0, cerr: "sueno", boca: "punto" }, pilla: { cy: -2, ct: -1, ab: 0.9, cach: 2, boca: "lado", rub: 1.3 }, tierno: { cy: -3, ct: 3, ab: 1, cach: 2, boca: "sonrie", rub: 1.5 },
};

export function pintaCara(c: CanvasRenderingContext2D, r: Rasgos, g: Gesto, parp: number, boca: number) {
  const T = TAB[g], [ex, ey] = r.ojo ?? [10, 12.5], sx = r.sep ?? 21, oy = r.ojoY ?? 63, by = r.bocaY ?? 93, bw = r.bocaW ?? 12; c.save(); c.scale(4, 4); c.lineCap = "round"; c.lineJoin = "round";
  c.fillStyle = r.piel; c.fillRect(0, 0, 128, 128);
  const gr = c.createRadialGradient(56, 46, 10, 64, 64, 74); gr.addColorStop(0, "rgba(255,255,255,.13)"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, r.sombra); c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  if (r.barba) { const b = c.createRadialGradient(64, 100, 6, 64, 98, 42); b.addColorStop(0, r.barba); b.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = b; c.fillRect(14, 74, 100, 54); }
  for (const s of [-1, 1]) { const x = 64 + s * (sx + 11), y = oy + 17, b = c.createRadialGradient(x, y, 1, x, y, 13); b.addColorStop(0, r.rubor); b.addColorStop(1, r.rubor.replace(/[\d.]+\)$/, "0)")); c.globalAlpha = Math.min(1, 0.75 * (T.rub ?? 1)); c.fillStyle = b; c.fillRect(x - 14, y - 14, 28, 28); c.globalAlpha = 1; }
  if (r.pecas) { c.fillStyle = "rgba(128,62,30,.5)"; for (const [x, y] of [[-30, 15], [-25, 18], [-33, 20], [-27, 23], [30, 15], [25, 18], [33, 20], [27, 23]]) { c.beginPath(); c.arc(64 + x, oy + y, 1, 0, 7); c.fill(); } }
  const linea = (k: string, w: number, f: () => void) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); f(); c.stroke(); };
  if (r.arrugas) { const k = "rgba(120,62,38,.42)"; for (const s of [-1, 1]) { linea(k, 1.3, () => { c.moveTo(64 + s * 15, by - 15); c.quadraticCurveTo(64 + s * 23, by - 8, 64 + s * 20, by + 3); }); if (r.arrugas > 1) { linea(k, 1, () => { c.moveTo(64 + s * (sx + 13), oy - 2); c.lineTo(64 + s * (sx + 20), oy - 6); }); linea(k, 1, () => { c.moveTo(64 + s * (sx + 13), oy + 3); c.lineTo(64 + s * (sx + 21), oy + 3); }); linea(k, 1.1, () => { c.moveTo(64 + s * (sx - 8), oy + 16); c.quadraticCurveTo(64 + s * sx, oy + 20, 64 + s * (sx + 10), oy + 15); }); } } if (r.arrugas > 1) for (const y of [28, 35]) linea("rgba(120,62,38,.26)", 1.1, () => { c.moveTo(44, y + 2); c.quadraticCurveTo(64, y - 3, 84, y + 2); }); }
  // ojos
  const TINTA = "#1d1216";
  for (const s of [-1, 1]) {
    const x = 64 + s * sx, cerrado = T.cerr ?? (parp > 0.75 || (g === "pilla" && s > 0) ? "feliz" : null), ab = T.ab * (1 - parp * 0.55);
    if (cerrado) { const d = cerrado === "feliz" ? -1 : 1; linea(TINTA, 3, () => { c.moveTo(x - ex * 0.95, oy + (d < 0 ? 3 : 0)); c.quadraticCurveTo(x, oy + (d < 0 ? -7 : 8), x + ex * 0.95, oy + (d < 0 ? 3 : 0)); }); if (r.pestanas) linea(TINTA, 1.8, () => { c.moveTo(x + s * ex * 0.95, oy + (d < 0 ? 3 : 0)); c.lineTo(x + s * (ex + 4.5), oy + (d < 0 ? 0 : 3)); }); }
    else {
      const h = ey * ab; c.save(); c.beginPath(); c.ellipse(x, oy, ex, h, 0, 0, 7); c.fillStyle = "#fffdf7"; c.fill(); c.clip();
      const ir = Math.min(ex * 0.82, h * 0.86) * (T.iris ?? 1), ix = x - s * 1.4, iy = oy + 0.6; c.fillStyle = r.iris; c.beginPath(); c.ellipse(ix, iy, ir, ir * 1.14, 0, 0, 7); c.fill(); c.fillStyle = "#120b0e"; c.beginPath(); c.ellipse(ix, iy - 0.4, ir * 0.62, ir * 0.76, 0, 0, 7); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.ellipse(ix - 2.6, iy - ir * 0.52, 2.9, 3.3, 0, 0, 7); c.fill(); c.globalAlpha = 0.8; c.beginPath(); c.arc(ix + 2.7, iy + ir * 0.5, 1.4, 0, 7); c.fill(); c.globalAlpha = 1;
      c.fillStyle = "rgba(60,30,40,.2)"; c.fillRect(x - ex, oy - h, ex * 2, 3.6); if (T.cach) { c.fillStyle = r.piel; c.beginPath(); c.ellipse(x, oy + h + 9 - T.cach, ex + 5, 10, 0, 0, 7); c.fill(); } c.restore();
      linea(TINTA, 3.1, () => { c.ellipse(x, oy, ex, h, 0, Math.PI * 1.06, Math.PI * 1.94); }); linea("rgba(70,34,36,.6)", 1.2, () => { c.ellipse(x, oy + (T.cach ? -T.cach * 0.9 : 0), ex, h, 0, Math.PI * 0.2, Math.PI * 0.8); });
      if (r.pestanas) for (const a of [0.02, 0.3]) linea(TINTA, 2, () => { const t = s > 0 ? -a : Math.PI + a, px = x + Math.cos(t) * ex, py = oy + Math.sin(t) * h - 2; c.moveTo(px, py); c.lineTo(px + s * 4.5, py - 3); });
    }
    // cejas: el lado de adentro sube con preocupación y baja con seriedad
    const cy = oy - ey - 6.5 + T.cy, L = r.cejaL ?? 11; linea(r.ceja, r.cejaG ?? 3.6, () => { c.moveTo(x - s * (L - 1), cy - T.ct * 0.8 + 1); c.quadraticCurveTo(x + s * 2, cy - 3.4, x + s * L, cy + T.ct * 0.7 + 1.5); });
  }
  // nariz: una sombra corta; el bulto lo pone la figura
  linea("rgba(120,54,34,.4)", 1.8, () => { c.moveTo(60, oy + 17); c.quadraticCurveTo(64, oy + 19.5, 68, oy + 17); });
  if (r.lunar) { c.fillStyle = "#4b2318"; c.beginPath(); c.arc(64 + 19, by - 7, 1.6, 0, 7); c.fill(); }
  // boca
  const LB = r.labio ?? "#8c3b34", labio = r.labio ? 3.6 : 2.7;
  const abierta = (w: number, h: number, y = by, plano = 0.22) => { c.save(); c.beginPath(); c.moveTo(64 - w, y - h * plano); c.quadraticCurveTo(64, y - h * plano - 1.5, 64 + w, y - h * plano); c.bezierCurveTo(64 + w, y + h, 64 - w, y + h, 64 - w, y - h * plano); c.fillStyle = "#5a1620"; c.fill(); c.clip(); c.fillStyle = "#fffaf2"; c.fillRect(64 - w, y - h * plano - 3, w * 2, 3 + h * 0.34); c.fillStyle = "#e0606a"; c.beginPath(); c.ellipse(64, y + h * 0.78, w * 0.62, h * 0.42, 0, 0, 7); c.fill(); c.restore(); linea(LB, r.labio ? 2.8 : 2, () => { c.moveTo(64 - w, y - h * plano); c.quadraticCurveTo(64, y - h * plano - 1.5, 64 + w, y - h * plano); c.bezierCurveTo(64 + w, y + h, 64 - w, y + h, 64 - w, y - h * plano); }); };
  const ovalo = (w: number, h: number) => { c.fillStyle = "#5a1620"; c.beginPath(); c.ellipse(64, by, w, h, 0, 0, 7); c.fill(); c.save(); c.clip(); c.fillStyle = "#e0606a"; c.beginPath(); c.ellipse(64, by + h * 0.8, w * 0.8, h * 0.5, 0, 0, 7); c.fill(); c.restore(); linea(LB, r.labio ? 2.8 : 2, () => c.ellipse(64, by, w, h, 0, 0, 7)); };
  const B = T.boca;
  if (B === "grande") { if (boca || g === "risa") abierta(bw + 3, g === "risa" ? 15 + boca * 2 : 8 + boca * 4); else linea(LB, labio, () => { c.moveTo(64 - bw - 3, by - 3); c.quadraticCurveTo(64, by + 9, 64 + bw + 3, by - 3); }); }
  else if (B === "o") ovalo(5 + boca * 0.8, 6 + boca * 2.4); else if (B === "punto") { if (boca) ovalo(3.6, 4.4); else linea(LB, labio, () => { c.moveTo(60, by); c.quadraticCurveTo(64, by + 2.5, 68, by); }); }
  else if (boca) { if (B === "triste") { c.save(); c.translate(0, 2); ovalo(bw * 0.66, 3 + boca * 2.6); c.restore(); } else if (B === "recta") ovalo(bw * 0.7, 2.2 + boca * 2); else abierta(bw * 0.86, 5 + boca * 4); }
  else linea(LB, labio, () => { if (B === "sonrie") { c.moveTo(64 - bw, by - 1.5); c.quadraticCurveTo(64, by + 6, 64 + bw, by - 1.5); } else if (B === "recta") { c.moveTo(64 - bw * 0.8, by + 1); c.lineTo(64 + bw * 0.8, by + 1); } else if (B === "triste") { c.moveTo(64 - bw * 0.8, by + 4); c.quadraticCurveTo(64, by - 4, 64 + bw * 0.8, by + 4); } else { c.moveTo(64 - bw * 0.8, by + 2); c.quadraticCurveTo(64 + 4, by + 6, 64 + bw + 3, by - 4); } });
  if (r.lentes) {
    const k = r.lentes.c, t = r.lentes.tipo, w = ex + (t === "redondo" ? 2.6 : 4.4), h = ey + (t === "redondo" ? 1.6 : 1.4);
    for (const s of [-1, 1]) { const x = 64 + s * sx; c.fillStyle = "rgba(210,240,255,.16)"; linea(k, t === "cuadrado" ? 3.4 : 2.6, () => { if (t === "cuadrado") c.roundRect(x - w, oy - h, w * 2, h * 2, 5); else if (t === "redondo") c.ellipse(x, oy, w, h + 1, 0, 0, 7); else { c.moveTo(x - s * w, oy - h * 0.55); c.quadraticCurveTo(x, oy - h * 1.05, x + s * (w + 5), oy - h * 1.15); c.quadraticCurveTo(x + s * (w + 3), oy + h, x, oy + h); c.quadraticCurveTo(x - s * w, oy + h, x - s * w, oy - h * 0.55); } }); c.fill(); linea("rgba(255,255,255,.5)", 1.6, () => { c.moveTo(x - w * 0.55, oy + h * 0.1); c.lineTo(x - w * 0.05, oy - h * 0.62); }); linea(k, 2.6, () => { c.moveTo(x + s * w, oy - 3); c.lineTo(64 + s * 63, oy - 6); }); }
    linea(k, 2.8, () => { c.moveTo(64 - sx + w, oy - 2); c.quadraticCurveTo(64, oy - 6, 64 + sx - w, oy - 2); });
  }
  c.restore();
}

/** Guarda cada cara pintada: la segunda vez sale del cajón. */
export class Caretas {
  private m = new Map<string, THREE.CanvasTexture>(); constructor(readonly r: Rasgos) {}
  da(g: Gesto, parp: number, boca: number) {
    const k = `${g}${parp}${boca}`; let t = this.m.get(k); if (t) return t;
    const a = document.createElement("canvas"), b = document.createElement("canvas"); a.width = a.height = 512; b.width = b.height = 128; pintaCara(a.getContext("2d")!, this.r, g, parp, boca);
    const c = b.getContext("2d", { willReadFrequently: true })!; c.imageSmoothingQuality = "high"; c.drawImage(a, 0, 0, 128, 128); const d = c.getImageData(0, 0, 128, 128); for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] = Math.round(d.data[i] / 8.23) * 8.23; c.putImageData(d, 0, 0);
    t = new THREE.CanvasTexture(b); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.generateMipmaps = true; t.colorSpace = THREE.NoColorSpace; this.m.set(k, t); return t;
  }
}
