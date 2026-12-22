// Texturas procedurales: todo se pinta al cargar, no hay archivos de imagen.
import * as THREE from "three";

let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
export const rr = (a: number, b: number) => a + rnd() * (b - a);

const P = new Float32Array(65536).map(() => rnd());
const at = (x: number, y: number) => P[(((y & 255) << 8) | (x & 255)) & 65535];
/** Ruido de valor que se repite cada `p` celdas. */
function vnoise(x: number, y: number, px: number, py: number): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const m = (a: number, n: number) => ((a % n) + n) % n;
  const x0 = m(xi, px), x1 = m(xi + 1, px), y0 = m(yi, py), y1 = m(yi + 1, py);
  return (at(x0, y0) * (1 - u) + at(x1, y0) * u) * (1 - v) + (at(x0, y1) * (1 - u) + at(x1, y1) * u) * v;
}
/** fbm repetible; u y v en 0..1. */
export function fbm(u: number, v: number, fx: number, fy: number, oct = 4): number {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(u * fx + i * 17, v * fy + i * 31, fx, fy);
    n += a; a *= 0.5; fx *= 2; fy *= 2;
  }
  return s / n;
}

export type Ctx = CanvasRenderingContext2D;
export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return [c, c.getContext("2d", { willReadFrequently: false })!];
}
export function texture(c: HTMLCanvasElement, o: { srgb?: boolean; repeat?: [number, number] } = {}): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  return t;
}
function pixels(w: number, h: number, f: (u: number, v: number, x: number, y: number) => [number, number, number]): [HTMLCanvasElement, Ctx] {
  const [c, g] = canvas(w, h);
  const d = g.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const p = f(x / w, y / h, x, y);
    d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return [c, g];
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const gray = (v: number): [number, number, number] => [v, v, v];

/** Mesa de roble gastada: veta, arañazos y cercos de café. */
export function wood(): { map: THREE.Texture; rough: THREE.Texture } {
  const W = 1400, H = 700;
  const [c, g] = pixels(W, H, (u, v) => {
    const warp = fbm(u, v, 3, 5, 3) * 0.09;
    const ring = Math.abs(((v + warp) * 9 + fbm(u, v, 2, 3, 2) * 2) % 1 - 0.5) * 2;
    const fiber = fbm(u, v, 6, 170, 3);
    const t = 0.3 + ring * 0.24 + (fiber - 0.5) * 0.42;
    return [mix(66, 142, t), mix(45, 102, t), mix(29, 66, t)];
  });
  const [r, q] = pixels(W, H, (u, v) => gray(95 + fbm(u, v, 8, 8, 4) * 90 + (fbm(u, v, 6, 170, 2) - 0.5) * 50));
  for (let i = 0; i < 150; i++) {
    const x = rr(0, W), y = rr(0, H), l = rr(10, 170), a = rr(-0.5, 0.5) + (rnd() < 0.2 ? 1.2 : 0);
    const k = rr(0.05, 0.28);
    for (const [k2, col] of [[g, `rgba(${rnd() < 0.6 ? "225,180,125" : "25,12,5"},${k})`], [q, `rgba(255,255,255,${k * 1.8})`]] as [Ctx, string][]) {
      k2.strokeStyle = col; k2.lineWidth = rr(0.5, 1.4);
      k2.beginPath(); k2.moveTo(x, y); k2.quadraticCurveTo(x + (Math.cos(a) * l) / 2, y + (Math.sin(a) * l) / 2 + rr(-5, 5), x + Math.cos(a) * l, y + Math.sin(a) * l); k2.stroke();
    }
  }
  for (const [x, y, a] of [[1130, 560, 0.35], [1168, 540, 0.22], [250, 590, 0.2]]) {
    g.strokeStyle = `rgba(28,12,4,${a})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 31, 0.4, 6); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 34, 0, 5); g.stroke();
  }
  return { map: texture(c), rough: texture(r, { srgb: false }) };
}

/** Bloque de cemento pintado (1.6 x 1.6 m). */
export function block(): { map: THREE.Texture; bump: THREE.Texture } {
  const S = 768;
  const mort = (u: number, v: number) => {
    const row = Math.floor(v * 8), x = (u * 4 + (row % 2) * 0.5) % 1, y = (v * 8) % 1;
    const dx = Math.min(x, 1 - x) * 0.4, dy = Math.min(y, 1 - y) * 0.2;
    return Math.min(1, Math.min(dx, dy) / 0.009);
  };
  const [c] = pixels(S, S, (u, v) => {
    const m = mort(u, v), n = fbm(u, v, 5, 5, 5), st = fbm(u, v, 14, 2, 3);
    const k = (0.7 + n * 0.42 - (st > 0.62 ? (st - 0.62) * 1.1 : 0)) * mix(0.66, 1, m) * 205;
    return [k, k * 0.985, k * 0.95];
  });
  const [b] = pixels(S, S, (u, v) => gray(mort(u, v) * 170 + fbm(u, v, 60, 60, 3) * 80));
  return { map: texture(c, { repeat: [1, 1] }), bump: texture(b, { srgb: false, repeat: [1, 1] }) };
}

/** Losetas de vinilo enceradas (1.2 x 1.2 m). */
export function floor(): { map: THREE.Texture; rough: THREE.Texture } {
  const S = 768;
  const tone = Array.from({ length: 16 }, () => rr(0.88, 1.08));
  const joint = (u: number, v: number) => Math.min(1, Math.min(Math.min((u * 4) % 1, 1 - ((u * 4) % 1)), Math.min((v * 4) % 1, 1 - ((v * 4) % 1))) / 0.012);
  const [c] = pixels(S, S, (u, v) => {
    const i = Math.floor(u * 4), j = Math.floor(v * 4), chk = (i + j) % 2;
    const n = fbm(u, v, 24, 24, 4), sp = rnd() > 0.985 ? 0.72 : 1;
    const k = tone[i * 4 + j] * (0.8 + n * 0.4) * sp * mix(0.45, 1, joint(u, v));
    return chk ? [112 * k, 104 * k, 88 * k] : [66 * k, 72 * k, 68 * k];
  });
  const [r] = pixels(S, S, (u, v) => gray(50 + fbm(u, v, 6, 6, 5) * 135 + (1 - joint(u, v)) * 90));
  return { map: texture(c, { repeat: [1, 1] }), rough: texture(r, { srgb: false, repeat: [1, 1] }) };
}

/** Grano fino para plástico y pintura al horno. */
export function grain(freq = 90, lo = 110, hi = 160): THREE.Texture {
  const [c] = pixels(256, 256, (u, v) => gray(mix(lo, hi, fbm(u, v, freq, freq, 2))));
  return texture(c, { srgb: false, repeat: [3, 3] });
}
/** Plástico que fue beige y amarilleó. */
export function yellowed(): THREE.Texture {
  const [c] = pixels(512, 512, (u, v) => {
    const n = fbm(u, v, 3, 3, 4), k = 1;
    return [mix(200, 214, n) * k, mix(186, 188, n) * k, mix(154, 132, n) * k];
  });
  return texture(c, { repeat: [1, 1] });
}

export const HAND = `"Bradley Hand", "Segoe Print", "Noteworthy", "Comic Sans MS", cursive`;
export const TYPE = `"American Typewriter", "Courier New", Courier, serif`;

export function paperBase(w: number, h: number, tint = "#ece3cd"): [HTMLCanvasElement, Ctx] {
  const [c, g] = canvas(w, h);
  g.fillStyle = tint; g.fillRect(0, 0, w, h);
  for (let i = 0; i < (w * h) / 500; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? "90,60,20" : "255,255,255"},${rr(0.02, 0.08)})`; g.fillRect(rr(0, w), rr(0, h), rr(1, 5), 1); }
  const e = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.72);
  e.addColorStop(0, "rgba(120,80,30,0)"); e.addColorStop(1, "rgba(120,80,30,0.22)");
  g.fillStyle = e; g.fillRect(0, 0, w, h);
  return [c, g];
}
export function wrap(g: Ctx, text: string, x: number, y: number, w: number, lh: number): number {
  let line = "";
  for (const word of text.split(" ")) {
    if (g.measureText(line + word).width > w && line) { g.fillText(line.trimEnd(), x, y); y += lh; line = ""; }
    line += word + " ";
  }
  g.fillText(line.trimEnd(), x, y);
  return y + lh;
}

export function invoice(doc: { title: string; body: string }): THREE.Texture {
  const [c, g] = paperBase(660, 880);
  g.fillStyle = "#2b2118"; g.textBaseline = "alphabetic";
  g.font = `600 46px ${TYPE}`;
  let y = wrap(g, doc.title, 52, 128, 560, 54);
  g.fillRect(52, y - 18, 556, 3); y += 40;
  g.font = `34px ${TYPE}`;
  const [l1, l2] = doc.body.split("\n");
  y = wrap(g, l1, 52, y, 556, 44) + 16;
  g.fillStyle = "rgba(43,33,24,.5)";
  for (let i = 0; i < 6; i++) { g.fillRect(52, y + i * 38, rr(190, 330), 7); g.fillRect(500, y + i * 38, 108, 7); }
  y += 268;
  g.fillStyle = "#2b2118"; g.fillRect(52, y - 6, 556, 3);
  g.font = `700 40px ${TYPE}`; g.fillText(l2.split(" ")[0], 52, y + 66);
  g.font = `700 74px ${TYPE}`; const total = l2.split(" ").pop()!;
  g.textAlign = "right"; g.fillText(total, 612, y + 78);
  g.strokeStyle = "rgba(168,34,28,.8)"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.moveTo(290, y + 104); g.bezierCurveTo(400, y + 92, 500, y + 112, 618, y + 98); g.stroke();
  return texture(c);
}

export function note(text: string): THREE.Texture {
  const [c, g] = paperBase(720, 620, "#e9d98f");
  g.fillStyle = "#25324f"; g.font = `700 53px ${HAND}`;
  wrap(g, text.replace(/`/g, ""), 48, 100, 630, 76);
  return texture(c);
}

export function calendar(): THREE.Texture {
  const [c, g] = paperBase(640, 860, "#eee8d8");
  const sky = g.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#1c2f4c"); sky.addColorStop(0.7, "#b0653f"); sky.addColorStop(1, "#d99a58");
  g.fillStyle = sky; g.fillRect(24, 24, 592, 310);
  g.fillStyle = "#141a26"; g.beginPath(); g.moveTo(24, 334); g.lineTo(24, 250); g.bezierCurveTo(150, 200, 230, 285, 340, 236); g.bezierCurveTo(440, 200, 520, 262, 616, 226); g.lineTo(616, 334); g.fill();
  g.beginPath(); g.arc(392, 226, 34, Math.PI, 0); g.fill(); g.fillRect(358, 222, 68, 20);
  g.fillStyle = "#9c2a20"; g.font = `700 54px ${TYPE}`; g.fillText("Agosto 1986", 30, 402);
  g.fillStyle = "#2a241c"; g.font = `600 34px ${TYPE}`; g.textAlign = "center";
  // el 1 de agosto de 1986 fue viernes
  for (let d = 1; d <= 31; d++) { const k = d + 4, x = 68 + (k % 7 === 0 ? 6 : (k % 7) - 1) * 84, y = 470 + Math.floor((k - 1) / 7) * 66; g.fillText(String(d), x, y); if (d === 29) { g.strokeStyle = "#b02a20"; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y - 12, 38, 30, -0.2, 0.3, 6.5); g.stroke(); } }
  return texture(c);
}

export function chalkboard(): THREE.Texture {
  const [c, g] = pixels(1200, 640, (u, v) => { const n = fbm(u, v, 5, 4, 5), s = fbm(u, v, 2, 18, 3), k = 0.7 + n * 0.6 + (s - 0.5) * 0.35; return [30 * k, 52 * k, 44 * k]; });
  g.strokeStyle = "rgba(230,232,220,.72)"; g.fillStyle = "rgba(230,232,220,.8)"; g.lineCap = "round";
  g.lineWidth = 3; g.beginPath(); g.arc(360, 320, 30, 0, 7); g.stroke();
  for (const [rx, ry, a] of [[95, 60, 0], [170, 108, -0.08], [255, 160, -0.12]]) { g.setLineDash(rx > 200 ? [14, 9] : []); g.beginPath(); g.ellipse(360, 320, rx, ry, a, 0, 7); g.stroke(); }
  g.setLineDash([]); g.beginPath(); g.ellipse(560, 300, 330, 90, -0.35, 0, 7); g.stroke();
  g.beginPath(); g.arc(838, 176, 9, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) { g.globalAlpha = 0.5; g.beginPath(); g.moveTo(846, 172); g.lineTo(930 + i * 9, 96 + i * 13); g.stroke(); }
  g.globalAlpha = 0.85; g.font = `44px ${HAND}`;
  ["r = a(1 - e²) / (1 + e cos θ)", "T² = k a³"].forEach((t, i) => g.fillText(t, 640, 470 + i * 72));
  g.globalAlpha = 1;
  return texture(c);
}

export function poster(): THREE.Texture {
  const [c, g] = canvas(600, 840);
  const s = g.createLinearGradient(0, 0, 0, 840); s.addColorStop(0, "#0d1630"); s.addColorStop(1, "#27426a"); g.fillStyle = s; g.fillRect(0, 0, 600, 840);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,245,220,${rr(0.2, 0.95)})`; const r = rr(0.6, 2); g.fillRect(rr(0, 600), rr(0, 620), r, r); }
  const t = g.createLinearGradient(110, 90, 420, 420); t.addColorStop(0, "rgba(255,240,200,0)"); t.addColorStop(1, "rgba(255,240,200,.9)");
  g.fillStyle = t; g.beginPath(); g.moveTo(426, 420); g.lineTo(60, 110); g.lineTo(150, 50); g.closePath(); g.fill();
  g.fillStyle = "#fff6dc"; g.beginPath(); g.arc(424, 414, 17, 0, 7); g.fill();
  g.fillStyle = "#0a0f1c"; g.beginPath(); g.moveTo(0, 700); g.bezierCurveTo(170, 620, 350, 720, 600, 640); g.lineTo(600, 840); g.lineTo(0, 840); g.fill();
  g.fillStyle = "#f0e2b8"; g.font = `700 66px ${TYPE}`; g.fillText("Halley 1986", 62, 786);
  return texture(c);
}

export function cork(): THREE.Texture {
  const [c, g] = pixels(800, 520, (u, v) => { const n = fbm(u, v, 60, 40, 3), k = 0.62 + n * 0.7; return [150 * k, 102 * k, 58 * k]; });
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 8; g.shadowOffsetY = 4;
  for (const [x, y, w, h, a, col] of [[70, 60, 150, 190, -0.05, "#e6dcc4"], [290, 90, 190, 130, 0.04, "#d9cfae"], [560, 60, 160, 210, 0.03, "#e9e2d0"], [140, 320, 200, 130, 0.03, "#e3cf7e"], [450, 320, 150, 140, -0.06, "#dcd4be"]] as [number, number, number, number, number, string][]) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = col; g.fillRect(0, 0, w, h);
    g.shadowColor = "transparent"; g.fillStyle = "rgba(40,30,20,.45)"; for (let i = 0; i < h / 24 - 2; i++) g.fillRect(14, 24 + i * 22, rr(w * 0.4, w - 30), 4);
    g.fillStyle = "#a02a22"; g.beginPath(); g.arc(w / 2, 9, 7, 0, 7); g.fill(); g.restore();
  }
  return texture(c);
}
