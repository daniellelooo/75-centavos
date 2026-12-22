// Ruth nunca se ve de frente y a plena luz. Se la reconoce por la silueta contra el
// pasillo, el reflejo en la pantalla apagada y la mano que deja una nota.
import * as THREE from "three";
import { canvas, rr, texture, fbm, type Ctx } from "./tex";
import { capsule, mesh, smin, type V } from "./sdf";

/** Rizos: una masa de anillos pequeños que baja desde la sien. */
function curls(g: Ctx, x: number, y: number, len: number, w: number, side: number, paint: (r: number) => void) {
  for (let i = 0; i < 46; i++) {
    const t = i / 45, sw = Math.sin(t * Math.PI * 0.9 + 0.25);
    const r = rr(0.26, 0.42) * w * (0.75 + sw * 0.4);
    g.beginPath();
    g.ellipse(x + side * (sw * w * 0.5) + rr(-0.42, 0.42) * w, y + t * len + rr(-5, 5), r, r * 0.84, rr(-0.6, 0.6), 0, 7);
    paint(r);
  }
}

/** Figura entera a contraluz: brazos cruzados, el peso en una pierna, apoyada en el marco. */
export function silhouette(blur: number): THREE.Texture {
  const W = 760, H = 1240;
  const [c, g] = canvas(W, H), [s, q] = canvas(W, H);
  q.fillStyle = "#000"; q.strokeStyle = "#000"; q.lineJoin = q.lineCap = "round";
  const f = () => q.fill();
  const path = (pts: number[][]) => { q.beginPath(); q.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) { if (p.length === 6) q.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]); else q.lineTo(p[0], p[1]); } q.closePath(); };
  // cabeza ladeada: cráneo, barbilla y cuello
  q.save(); q.translate(384, 168); q.rotate(0.07);
  q.beginPath(); q.ellipse(0, -14, 60, 63, 0, 0, 7); f();
  path([[-50, -10], [-50, 30, -30, 62, 0, 70], [30, 62, 50, 30, 50, -10]]); f();
  // pelo: melena rizada con raya al medio, abierta hasta los hombros
  q.scale(0.84, 0.93);
  path([[0, -88], [22, -100, 60, -84, 74, -52], [96, -20, 98, 40, 104, 84], [112, 130, 96, 158, 66, 160], [24, 150, 10, 110, 0, 70], [0, 70], [-10, 110, -24, 150, -66, 160], [-96, 158, -112, 130, -104, 84], [-98, 40, -96, -20, -74, -52], [-60, -84, -22, -100, 0, -88]]); f();
  for (let i = 0; i < 64; i++) { const sd = i % 2 ? 1 : -1, t = (i >> 1) / 31, y = -80 + t * 236, x = sd * (t < 0.2 ? 30 + t * 230 : 78 + Math.sin(t * 2.9) * 22); q.beginPath(); q.ellipse(x + rr(-5, 5), y + rr(-5, 5), rr(9, 19), rr(9, 16), rr(-1, 1), 0, 7); f(); }
  for (let i = 0; i < 90; i++) { const sd = i % 2 ? 1 : -1, y = rr(-70, 160), x = sd * (y < 0 ? 70 + (y + 70) * 0.35 : 98 + Math.sin((y / 160) * 3) * 12) + rr(-8, 8); q.lineWidth = rr(1, 2.4); q.beginPath(); q.arc(x, y, rr(5, 15), rr(0, 6), rr(1.5, 4) + 3); q.stroke(); }
  q.restore();
  path([[360, 214], [362, 250, 350, 268, 326, 278], [448, 278], [416, 268, 408, 250, 410, 214]]); f();
  // tronco con blusa amplia; los codos asoman a los lados
  path([[350, 258],
    [318, 268, 288, 272, 274, 300], [256, 336, 240, 392, 236, 432], [234, 456, 252, 470, 276, 468],
    [300, 480, 306, 500, 304, 520], [296, 560, 284, 600, 280, 640], [272, 720, 264, 790, 262, 862],
    [510, 852], [506, 780, 496, 710, 482, 640], [474, 598, 462, 560, 458, 522], [458, 500, 466, 482, 486, 470],
    [520, 474, 538, 458, 534, 430], [530, 388, 516, 334, 496, 298], [480, 272, 452, 268, 420, 258]]); f();
  // piernas: una recta, la otra cruzada por delante
  path([[318, 850], [320, 930, 326, 1000, 336, 1062], [338, 1086, 334, 1104, 320, 1118], [322, 1130], [372, 1130], [376, 1110, 370, 1090, 370, 1062], [382, 990, 392, 920, 392, 850]]); f();
  path([[388, 850], [384, 930, 378, 1000, 372, 1056], [366, 1078, 372, 1094, 392, 1110], [404, 1124, 436, 1132, 442, 1126], [444, 1112, 416, 1090, 408, 1060], [428, 990, 452, 920, 456, 850]]); f();
  if (blur) { g.filter = `blur(${blur}px)`; g.drawImage(s, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-atop"; g.fillStyle = "#07080b"; g.fillRect(0, 0, W, H); return texture(c); }
  g.drawImage(s, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "#090a0c"; g.fillRect(0, 0, W, H);
  // apenas un rebote de la lámpara: pliegues de la blusa, brazos cruzados y peto
  g.filter = "blur(7px)"; g.lineCap = "round";
  const lit = (col: string, w: number, p: number[]) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); g.stroke(); };
  lit("rgba(120,98,74,.6)", 28, [252, 436, 310, 462, 400, 452, 462, 416]); lit("rgba(105,86,66,.5)", 24, [520, 430, 470, 462, 390, 440, 330, 414]);
  lit("rgba(96,80,62,.42)", 26, [292, 312, 270, 350, 262, 390, 256, 420]); lit("rgba(96,80,62,.34)", 22, [488, 312, 506, 350, 514, 390, 518, 420]);
  lit("rgba(0,0,0,.8)", 7, [262, 462, 330, 484, 420, 470, 500, 458]); lit("rgba(0,0,0,.7)", 6, [340, 426, 390, 440, 430, 442, 470, 436]);
  g.lineWidth = 3; for (let i = 0; i < 90; i++) { const sd = i % 2 ? 1 : -1, y = rr(110, 320); g.strokeStyle = `rgba(150,64,28,${rr(0.12, 0.4)})`; g.beginPath(); g.arc(384 + sd * rr(46, 82), y, rr(6, 16), rr(0, 6), rr(1, 3) + 6); g.stroke(); }
  g.fillStyle = "rgba(118,72,48,.34)"; g.beginPath(); g.ellipse(384, 190, 33, 44, 0.07, 0, 7); g.fill();
  g.filter = "none";
  // de las gafas solo se ve un destello
  g.strokeStyle = "rgba(255,190,110,.13)"; g.lineWidth = 2; for (const x of [363, 401]) { g.beginPath(); g.arc(x, 180 + (x - 383) * 0.07, 17, 0, 7); g.stroke(); }
  g.save(); g.beginPath(); g.arc(363, 179, 16, 0, 7); g.clip(); g.fillStyle = "rgba(255,205,140,.42)"; g.beginPath(); g.moveTo(350, 170); g.lineTo(366, 162); g.lineTo(352, 192); g.fill(); g.restore();
  // la luz del pasillo se cuela por el borde
  const [e, k] = canvas(W, H);
  k.fillStyle = "#fff"; k.fillRect(0, 0, W, H); k.globalCompositeOperation = "destination-out"; k.filter = "blur(6px)"; k.drawImage(s, 0, 0); k.filter = "none";
  k.globalCompositeOperation = "source-in"; const gr = k.createLinearGradient(0, 60, 0, 420); gr.addColorStop(0, "#ff7a2c"); gr.addColorStop(0.55, "#f0702e"); gr.addColorStop(0.68, "#b9d2c4"); gr.addColorStop(1, "rgba(150,185,168,.25)"); k.fillStyle = gr; k.fillRect(0, 0, W, H);
  g.drawImage(e, 0, 0);
  return texture(c);
}

/** Retrato en penumbra para el reflejo del cristal: luz de lámpara desde la izquierda. */
export function reflection(): THREE.Texture {
  const [o, h] = canvas(640, 640), [c, g] = canvas(640, 640);
  const grad = (x: number, y: number, r: number, a: string, b: string) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, a); k.addColorStop(1, b); return k; };
  // blusa y peto verde de cuadros
  g.fillStyle = grad(200, 520, 330, "#b3a283", "#231f1a");
  g.beginPath(); g.moveTo(110, 640); g.bezierCurveTo(120, 500, 180, 470, 270, 442); g.lineTo(372, 442); g.bezierCurveTo(470, 470, 520, 510, 530, 640); g.fill();
  g.save(); g.beginPath(); g.moveTo(232, 640); g.lineTo(222, 474); g.lineTo(262, 460); g.quadraticCurveTo(322, 580, 384, 460); g.lineTo(424, 474); g.lineTo(416, 640); g.clip();
  g.fillStyle = grad(230, 520, 260, "#2f6a52", "#0b1a15"); g.fillRect(200, 440, 240, 200);
  g.fillStyle = "rgba(0,0,0,.28)"; for (let i = 0; i < 14; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) g.fillRect(200 + i * 18, 440 + j * 18, 18, 18);
  g.restore();
  // pelo detrás
  const strand = (dark: boolean) => () => { g.fillStyle = dark ? "#471607" : "#7b2b10"; g.fill(); };
  g.fillStyle = "#5b1d0a"; g.beginPath(); g.ellipse(320, 236, 126, 134, 0, 0, 7); g.fill();
  // cuello y cara
  g.fillStyle = grad(270, 430, 110, "#8f5a3c", "#3a2015"); g.beginPath(); g.moveTo(276, 370); g.lineTo(268, 462); g.quadraticCurveTo(320, 500, 374, 462); g.lineTo(364, 370); g.fill();
  const face = g.createLinearGradient(222, 0, 420, 0); face.addColorStop(0, "#d99a6c"); face.addColorStop(0.42, "#b0704a"); face.addColorStop(0.8, "#45271a"); face.addColorStop(1, "#24140d");
  g.fillStyle = face; g.beginPath(); g.moveTo(232, 236); g.bezierCurveTo(228, 330, 256, 392, 320, 412); g.bezierCurveTo(384, 392, 412, 330, 408, 236); g.bezierCurveTo(400, 150, 240, 150, 232, 236); g.fill();
  // nariz, boca, cejas
  g.fillStyle = "rgba(60,26,12,.5)"; g.beginPath(); g.moveTo(322, 262); g.quadraticCurveTo(344, 318, 338, 326); g.quadraticCurveTo(324, 334, 312, 326); g.quadraticCurveTo(326, 312, 322, 262); g.fill();
  g.strokeStyle = "#5e2118"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(292, 362); g.quadraticCurveTo(322, 372, 350, 358); g.stroke();
  g.fillStyle = "rgba(150,60,44,.55)"; g.beginPath(); g.ellipse(321, 368, 23, 6, -0.04, 0, 7); g.fill();
  g.strokeStyle = "#5a2210"; g.lineWidth = 6; g.beginPath(); g.moveTo(246, 226); g.quadraticCurveTo(270, 212, 298, 224); g.moveTo(342, 224); g.quadraticCurveTo(372, 212, 394, 228); g.stroke();
  // nacimiento del pelo: raya al medio y dos ondas que tapan las sienes
  for (const s of [-1, 1]) {
    const w = g.createLinearGradient(320, 120, 320 + s * 120, 250); w.addColorStop(0, s < 0 ? "#a2421a" : "#5c200c"); w.addColorStop(1, s < 0 ? "#6e2810" : "#30110a"); g.fillStyle = w;
    g.beginPath(); g.moveTo(320, 104); g.bezierCurveTo(320 + s * 74, 100, 320 + s * 136, 150, 320 + s * 128, 290); g.bezierCurveTo(320 + s * 104, 300, 320 + s * 92, 262, 320 + s * 88, 232); g.bezierCurveTo(320 + s * 72, 200, 320 + s * 30, 206, 320, 170); g.fill();
    for (let i = 0; i < 34; i++) { const k = i / 34; g.strokeStyle = s < 0 ? `rgba(236,136,70,${rr(0.1, 0.42)})` : `rgba(150,66,30,${rr(0.08, 0.3)})`; g.lineWidth = rr(1.2, 2.6); g.beginPath(); g.moveTo(320 + s * 2, 112 + k * 52); g.bezierCurveTo(320 + s * (50 - k * 14), 108 + k * 82, 320 + s * (128 - k * 36), 150 + k * 52, 320 + s * (126 - k * 34), 280 - k * 34); g.stroke(); }
  }
  for (const s of [-1, 1]) {
    curls(g, 320 + s * 96, 240, 250, 62, s, strand(true));
    curls(g, 320 + s * 98, 246, 236, 48, s, strand(false));
    for (let i = 0; i < 60; i++) { const y = 246 + rr(0, 240); g.strokeStyle = s < 0 ? `rgba(240,140,70,${rr(0.2, 0.75)})` : `rgba(190,90,40,${rr(0.08, 0.3)})`; g.lineWidth = 2.4; g.beginPath(); const r = rr(9, 21); g.arc(320 + s * 112 + rr(-32, 32), y, r, rr(2.4, 3.6), rr(4.4, 5.6)); g.stroke(); }
  }
  // gafas redondas: el brillo tapa los ojos
  for (const [x, a] of [[270, 0.95], [368, 0.5]] as [number, number][]) {
    g.fillStyle = "rgba(22,12,8,.42)"; g.beginPath(); g.arc(x, 260, 37, 0, 7); g.fill();
    const l = g.createLinearGradient(x - 30, 232, x + 26, 290); l.addColorStop(0, `rgba(255,226,170,${a})`); l.addColorStop(0.48, `rgba(255,190,110,${a * 0.42})`); l.addColorStop(0.52, "rgba(255,190,110,.04)"); l.addColorStop(1, "rgba(255,190,110,.1)");
    g.fillStyle = l; g.beginPath(); g.arc(x, 260, 34, 0, 7); g.fill();
    g.strokeStyle = "#a87a34"; g.lineWidth = 3.6; g.beginPath(); g.arc(x, 260, 37, 0, 7); g.stroke();
  }
  g.beginPath(); g.moveTo(306, 254); g.quadraticCurveTo(319, 246, 332, 254); g.stroke();
  h.filter = "blur(4px) saturate(.8)"; h.drawImage(c, 0, 0); h.filter = "none";
  h.globalCompositeOperation = "destination-in"; const m = h.createRadialGradient(320, 300, 160, 320, 320, 330); m.addColorStop(0, "#fff"); m.addColorStop(1, "rgba(255,255,255,0)"); h.fillStyle = m; h.fillRect(0, 0, 640, 640);
  return texture(o);
}

/** La mano: apunta hacia +x, la palma hacia abajo, los dedos sobre el papel. */
export function hand(): THREE.Group {
  const fingers: [V, V, V, V, number][] = [
    [[0.088, 0.024, -0.031], [0.13, 0.03, -0.035], [0.153, 0.02, -0.036], [0.169, 0.008, -0.036], 0.0084],
    [[0.092, 0.026, -0.009], [0.139, 0.033, -0.01], [0.165, 0.021, -0.01], [0.182, 0.008, -0.01], 0.0088],
    [[0.088, 0.025, 0.012], [0.131, 0.032, 0.014], [0.156, 0.021, 0.016], [0.172, 0.0085, 0.017], 0.0084],
    [[0.08, 0.021, 0.031], [0.112, 0.026, 0.037], [0.13, 0.018, 0.041], [0.143, 0.0085, 0.043], 0.0073],
  ];
  const thumb: [V, V, V] = [[0.03, 0.018, -0.036], [0.072, 0.014, -0.066], [0.106, 0.009, -0.07]];
  const nails: V[] = [...fingers.map((f): V => [f[3][0] + 0.001, f[3][1] + f[4] * 0.62, f[3][2]]), [0.107, 0.0165, -0.071]];
  const skin = (p: V) => {
    let d = capsule(p, [-0.13, 0.034, 0], [0.0, 0.025, 0], 0.029, 0.0215);
    d = Math.max(d, -9);
    for (const f of fingers) d = smin(d, capsule(p, [0.012, 0.022, f[0][2] * 0.55], f[0], 0.0155, 0.0112), 0.016);
    let e = 9;
    for (const f of fingers) {
      const k = f[4];
      let q = capsule(p, f[0], f[1], k * 1.12, k); q = smin(q, capsule(p, f[1], f[2], k, k * 0.92), 0.004); q = smin(q, capsule(p, f[2], f[3], k * 0.92, k * 0.76), 0.004);
      q = smin(q, Math.hypot(p[0] - f[1][0], p[1] - f[1][1] - 0.0012, p[2] - f[1][2]) - k * 0.98, 0.004);
      e = Math.min(e, q);
    }
    d = smin(d, e, 0.009);
    d = smin(d, capsule(p, thumb[0], thumb[1], 0.0155, 0.0105), 0.018);
    d = smin(d, capsule(p, thumb[1], thumb[2], 0.0104, 0.0078), 0.006);
    return d;
  };
  const g = new THREE.Group();
  const near = (p: V, q: V, r: number) => Math.max(0, 1 - Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / r);
  const geo = mesh(skin, [-0.12, -0.01, -0.09], [0.2, 0.075, 0.062], 0.0021, (p) => {
    let red = 0, nail = 0;
    for (const f of fingers) red = Math.max(red, near(p, f[1], 0.014) * 0.6, near(p, f[3], 0.016) * 0.7, near(p, f[0], 0.018) * 0.55);
    for (const n of nails) nail = Math.max(nail, near(p, n, 0.0078) > 0.18 && p[1] > n[1] - 0.0035 ? 1 : 0);
    const m = fbm(p[0] * 6 + 3, p[2] * 6 + 3, 30, 30, 2) * 0.08;
    return nail ? [0.62, 0.2, 0.15] : [0.74 - red * 0.03 - m, 0.44 - red * 0.12 - m, 0.31 - red * 0.12 - m];
  });
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.52, sheen: 0.4, sheenRoughness: 0.5, sheenColor: new THREE.Color("#ff7a4a") }));
  m.castShadow = m.receiveShadow = true; g.add(m);
  // puño y manga blanca con pliegues
  const cuff = mesh((p) => {
    const a = Math.atan2(p[1] - 0.034, p[2]), k = Math.sin(a * 3 + p[0] * 40) * 0.0022 + Math.sin(a * 5 - p[0] * 75) * 0.0014;
    const sleeve = capsule(p, [-0.52, 0.075, 0.0], [-0.115, 0.036, 0], 0.075, 0.041) + k;
    const band = Math.max(Math.hypot(p[1] - 0.034, p[2]) - 0.0345, Math.abs(p[0] + 0.075) - 0.02) - 0.003;
    return Math.max(Math.min(sleeve, band), p[0] + 0.052);
  }, [-0.5, -0.03, -0.1], [-0.045, 0.17, 0.1], 0.0052);
  const s = new THREE.Mesh(cuff, new THREE.MeshStandardMaterial({ color: "#d8d2c2", roughness: 0.95 }));
  s.castShadow = s.receiveShadow = true; g.add(s);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.002, 16), new THREE.MeshStandardMaterial({ color: "#e9e4d6", roughness: 0.3 })); b.position.set(-0.075, 0.0725, 0); g.add(b);
  return g;
}
