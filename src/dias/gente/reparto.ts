// El reparto de Diez días, dibujado a pluma: Wes, Kraus, Dot y Grant. Cada uno tiene su silueta, su cara y su manera de moverse.
// Todo va en un lienzo de 1000 x 1000 con el filo del tabique en y = 820: lo de abajo lo tapa el propio tabique.
import { Pluma, sombra, TINTA, type P } from "./pluma";

export type Quien = "wes" | "kraus" | "dot" | "grant";
export type Animo = "normal" | "alegre" | "risa" | "sorpresa" | "serio" | "preocupado" | "cansado";
export type Gesto = "" | "senala" | "brazos" | "piensa" | "taza" | "telefono" | "celebra" | "encoge" | "papel" | "silencio" | "linterna";
export type Boca = 0 | 1 | 2 | 3 | 4; // cerrada, entreabierta, a, e, o
/** La postura de un instante; los valores van de -1 a 1 salvo que se diga. */
export interface Postura { animo: Animo; boca: Boca; parpado: number; mx: number; my: number; giro: number; ladea: number; sube: number; respira: number; ceja: number; gesto: Gesto; g: number; pelo: string; /** segundos, para lo que se mueve solo */ t: number }
export const POSTURA: Postura = { animo: "normal", boca: 0, parpado: 1, mx: 0, my: 0, giro: 0, ladea: 0, sube: 0, respira: 0, ceja: 0, gesto: "", g: 0, pelo: "#19b3a6", t: 0 };

const BORDE = 820;
type Cara = { piel: string; ojo: number; sep: number; y: number; iris: string; blanco?: string; parpado: number; ceja: string; cejaW: number; cejaL: number; labio: string; bocaY: number; bocaW: number; nariz: (p: Pluma, x: number) => void };

/** Ojos de plato con pupila grande, párpado del color de la piel y una ceja con vida propia. */
function ojos(p: Pluma, f: Cara, q: Postura) {
  const k = q.giro * 26, abre = q.animo === "sorpresa" ? 1.16 : q.animo === "risa" ? 0 : 1, baja = Math.max(f.parpado, q.animo === "serio" ? 0.42 : q.animo === "cansado" ? 0.6 : q.animo === "preocupado" ? 0.12 : 0) * (q.animo === "sorpresa" || q.animo === "alegre" ? 0.3 : 1), cierra = 1 - q.parpado * (1 - baja);
  for (const s of [-1, 1]) {
    const x = s * f.sep + k, r = f.ojo * (1 - s * q.giro * 0.09), h = r * 1.13 * (abre || 1);
    if (q.animo === "risa") { p.linea([[x - r * 0.95, f.y + r * 0.3], [x, f.y - r * 0.62], [x + r * 0.95, f.y + r * 0.3]], 15, TINTA, 0.5); }
    else {
      const L: P[] = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; L.push([x + Math.cos(a) * r, f.y + Math.sin(a) * h]); }
      p.forma(L, f.blanco ?? "#fffdf4", { w: 11, dentro: (c) => {
        const ix = x + q.mx * r * 0.44 - s * r * 0.08, iy = f.y + q.my * r * 0.4 + r * 0.06, R = r * (q.animo === "sorpresa" ? 0.36 : 0.54);
        c.fillStyle = f.iris; c.beginPath(); c.arc(ix, iy, R, 0, 7); c.fill(); c.fillStyle = TINTA; c.beginPath(); c.arc(ix, iy, R * 0.66, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(ix + R * 0.3, iy - R * 0.34, R * 0.27, 0, 7); c.fill();
        if (cierra > 0.02) { const y = f.y - h + cierra * h * 2, inc = q.animo === "serio" ? s * -11 : q.animo === "preocupado" || q.animo === "cansado" ? s * 9 : 0; c.fillStyle = sombra(f.piel); c.beginPath(); c.moveTo(x - r - 9, y + inc); c.quadraticCurveTo(x, y + 9, x + r + 9, y - inc); c.lineTo(x + r + 9, f.y - h - 9); c.lineTo(x - r - 9, f.y - h - 9); c.fill(); c.strokeStyle = TINTA; c.lineWidth = 9; c.beginPath(); c.moveTo(x - r - 9, y + inc); c.quadraticCurveTo(x, y + 9, x + r + 9, y - inc); c.stroke(); }
      } });
      if (q.animo === "alegre") p.linea([[x - r * 0.8, f.y + h * 0.98], [x, f.y + h * 0.7], [x + r * 0.8, f.y + h * 0.98]], 9, TINTA, 0.3);
    }
    const B: Record<Animo, [number, number]> = { normal: [0, 0], alegre: [-14, -0.1], risa: [-20, -0.14], sorpresa: [-40, -0.08], serio: [14, 0.34], preocupado: [-14, -0.42], cansado: [6, -0.2] }, [dy, gi] = B[q.animo];
    p.con(x + s * 3, f.y - h - 25 + dy - q.ceja * 17, -s * gi, () => p.forma([[-f.cejaL * 1, 7], [-f.cejaL * 0.5, -f.cejaW * 0.7], [f.cejaL * 0.45, -f.cejaW * 0.62], [f.cejaL * 1.02, 8, 1], [f.cejaL * 0.4, f.cejaW * 0.5], [-f.cejaL * 0.5, f.cejaW * 0.5]], f.ceja, { w: 8 }));
  }
}
/** Bocas grandes, con dientes de una pieza y lengua. */
function boca(p: Pluma, f: Cara, q: Postura, o: { dientes?: (c: CanvasRenderingContext2D, w: number, h: number) => void; lado?: number } = {}) {
  const x = q.giro * 30 + (o.lado ?? 0), y = f.bocaY, w = f.bocaW, sonrie = q.animo === "alegre" || q.animo === "risa" ? 1 : q.animo === "serio" || q.animo === "cansado" ? -0.25 : q.animo === "preocupado" ? -0.7 : 0.55;
  const abierta = (W: number, H: number, e: number) => p.forma([[x - W, y - e * 15, 1], [x, y + e * 6 - (e < 0 ? 12 : 0)], [x + W, y - e * 15, 1], [x + W * 0.72, y + H * 0.72], [x, y + H], [x - W * 0.72, y + H * 0.72]], "#7c1f3e", { w: 12, dentro: (c) => { c.fillStyle = "#ff7f7a"; c.beginPath(); c.ellipse(x + W * 0.1, y + H * 1.02, W * 0.62, H * 0.42, 0, 0, 7); c.fill(); c.fillStyle = "#fffdf4"; c.beginPath(); c.moveTo(x - W, y - e * 15 - 40); c.lineTo(x + W, y - e * 15 - 40); c.lineTo(x + W, y - e * 15 + 8); c.quadraticCurveTo(x, 2 * (y + e * 6 + Math.min(24, 8 + H * 0.24)) - (y - e * 15 + 8), x - W, y - e * 15 + 8); c.fill(); o.dientes?.(c, W, H); } });
  const redonda = (a: number, b: number) => p.forma([[x - a, y + b * 0.4], [x, y - b * 0.5], [x + a, y + b * 0.4], [x, y + b * 1.3]], "#7c1f3e", { w: 12 });
  if (q.boca === 1) abierta(w * 0.5, 24, sonrie * 0.7); else if (q.boca === 2) abierta(w * 0.72, 66, sonrie); else if (q.boca === 3) abierta(w * 0.84, 36, sonrie); else if (q.boca === 4) redonda(25, 30);
  else if (q.animo === "risa") abierta(w * 0.96, 78, 1); else if (q.animo === "alegre") abierta(w * 0.94, 46, 1); else if (q.animo === "sorpresa") redonda(20, 26);
  else if (q.animo === "preocupado") p.linea([[x - w * 0.5, y + 10], [x - w * 0.22, y - 6], [x + w * 0.1, y + 9], [x + w * 0.46, y - 4]], 12, TINTA, 0.5);
  else if (q.animo === "serio" || q.animo === "cansado") p.linea([[x - w * 0.44, y + 8], [x, y], [x + w * 0.44, y + 9]], 13, TINTA, 0.5);
  else { p.linea([[x - w * 0.6, y - 9], [x - w * 0.1, y + 14], [x + w * 0.7, y - 19]], 13, TINTA, 0.4); p.linea([[x + w * 0.7 - 14, y - 27], [x + w * 0.7 + 13, y - 8]], 11, TINTA, 0.5); }
}
/** Brazo de una pieza que sale del hombro y acaba en la mano. */
function brazo(p: Pluma, A: [number, number], C: [number, number], M: [number, number], w: number, color: string, dentro?: (c: CanvasRenderingContext2D) => void) {
  const c = p.c, via = () => { c.beginPath(); c.moveTo(A[0], A[1]); c.quadraticCurveTo(C[0], C[1], M[0], M[1]); }; c.save(); c.lineCap = "butt"; c.lineJoin = "round";
  c.strokeStyle = TINTA; c.lineWidth = w + 13; via(); c.stroke(); c.strokeStyle = color; c.lineWidth = w - 12; via(); c.stroke();
  if (dentro) { const L: [number, number][] = []; for (let i = 0; i <= 10; i++) { const t = i / 10, u = 1 - t; L.push([u * u * A[0] + 2 * u * t * C[0] + t * t * M[0], u * u * A[1] + 2 * u * t * C[1] + t * t * M[1]]); } c.beginPath(); for (const q of L) { c.moveTo(q[0] + w / 2 - 8, q[1]); c.arc(q[0], q[1], w / 2 - 8, 0, 7); } c.clip(); dentro(c); }
  c.restore(); const dx = M[0] - C[0], dy = M[1] - C[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], h = w / 2; p.linea([[M[0] + n[0] * h, M[1] + n[1] * h], [M[0] + (dx / l) * 7, M[1] + (dy / l) * 7], [M[0] - n[0] * h, M[1] - n[1] * h]], 13, TINTA, 1);
}
/** Mano de guante: palma redonda, pulgar y tres dedos gordos. forma: puño, abierta, índice, agarra. */
function mano(p: Pluma, x: number, y: number, r: number, piel: string, forma: "abierta" | "indice" | "puno" | "agarra", s = 1, e = 1) {
  p.con(x, y, r, () => {
    const dedo = (a: number, l: number, w: number, ox = 0, oy = 0) => { const c = Math.cos(a), n = Math.sin(a), q = (u: number, v: number): P => [ox + c * u - n * v, oy + n * u + c * v]; p.forma([q(0, -w), q(l * 0.7, -w), q(l, -w * 0.55), q(l + w * 0.35, 0), q(l, w * 0.55), q(l * 0.7, w), q(0, w)], piel, { w: 11 }); };
    if (forma === "abierta") { for (const [a, l] of [[-2.15, 70], [-1.72, 84], [-1.28, 78]]) dedo(a, l, 19); dedo(-0.45, 58, 18, 10, 12); p.forma([[-42, 0], [-30, -36], [14, -40], [42, -10], [34, 32], [0, 44], [-34, 32]], piel); p.mancha([[-34, 2], [-22, -36], [12, -38], [36, -8], [28, 26], [0, 37], [-28, 26]], piel); }
    else if (forma === "indice") { dedo(-1.5, 104, 19, -12, -8); p.forma([[-42, 4], [-34, -36], [18, -38], [42, -8], [34, 34], [0, 44], [-34, 32]], piel); p.linea([[6, -30], [22, -12], [12, 6]], 10); p.linea([[-12, -26], [4, -8], [-4, 10]], 10); }
    else if (forma === "agarra") { p.forma([[-44, 6], [-40, -34], [-4, -46], [40, -32], [46, 6], [30, 34], [-28, 34]], piel); for (const q of [-15, 11]) p.linea([[q, -38], [q + 3, -14], [q, 8]], 10); }
    else { p.forma([[-42, 4], [-34, -38], [10, -44], [42, -18], [38, 28], [4, 42], [-34, 32]], piel); for (const q of [-16, 6, 26]) p.linea([[q, -36], [q + 3, -18]], 9); p.linea([[-34, 4], [-6, 12], [6, -4]], 11); }
  }, s * e, e);
}
const rayas = (c: CanvasRenderingContext2D, x: number, y: number, a: number, paso: number, w: number, col: string) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; for (let i = -14; i < 14; i++) c.fillRect(-400, i * paso, 800, w); c.restore(); };
const garabatos = (c: CanvasRenderingContext2D, x: number, y: number, cols: string[]) => { c.lineCap = "round"; for (let i = 0; i < 44; i++) { const a = i * 2.39996, r = 30 * Math.sqrt(i) + 8, px = x + Math.cos(a) * r * 1.2, py = y + Math.sin(a) * r; c.strokeStyle = cols[i % cols.length]; c.lineWidth = 9; c.beginPath(); for (let k = 0; k <= 12; k++) { const t = k / 12 - 0.5, u = t * 44, v = Math.sin(t * 13) * 8, w = a * 1.7; c.lineTo(px + Math.cos(w) * u - Math.sin(w) * v, py + Math.sin(w) * u + Math.cos(w) * v); } c.stroke(); } };

// ================================================================ WES: piña de pelo teñido, cascos al cuello y sueño atrasado
function wes(p: Pluma, q: Postura, capa: "atras" | "delante") {
  const piel = "#f7bd8c", bx = 500, by = BORDE + 40 - q.respira * 5, hx = bx + q.ladea * 24 + q.giro * 10, hy = 452 - q.sube * 26 - q.respira * 7, G = q.g;
  const camisa = "#ffc23c", dib = (c: CanvasRenderingContext2D) => { garabatos(c, bx, by - 60, ["#6a3fb0", "#ff6b57", "#17a99e"]); };
  if (capa === "delante") {
    if (q.gesto !== "brazos" && q.gesto !== "celebra") mano(p, bx - 205, BORDE - 2, -0.1, piel, "agarra", 1, 1.02);
    if (!["senala", "piensa", "taza", "papel", "celebra", "brazos", "encoge"].includes(q.gesto)) mano(p, bx + 205, BORDE - 2, 0.1, piel, "agarra", -1, 1.02);
    return;
  }
  // espalda y cuello
  p.forma([[bx - 62, 590], [bx - 52, 700], [bx + 52, 700], [bx + 60, 590]], piel, { dentro: (c) => { c.fillStyle = sombra(piel); c.fillRect(bx - 90, 600, 190, 62); } });
  p.forma([[bx - 86, 668, 1], [bx - 190, 706], [bx - 262, 800], [bx - 290, 1010, 1], [bx + 290, 1010, 1], [bx + 262, 800], [bx + 190, 706], [bx + 86, 668, 1], [bx, 730]], camisa, { dentro: (c) => { dib(c); c.fillStyle = "rgba(90,40,150,.26)"; c.beginPath(); c.moveTo(bx + 120, 640); c.quadraticCurveTo(bx + 150, 820, bx + 110, 1010); c.lineTo(bx + 320, 1010); c.lineTo(bx + 320, 640); c.fill(); } });
  p.forma([[bx - 74, 676, 1], [bx - 20, 740], [bx + 30, 738], [bx + 76, 676, 1], [bx + 62, 1010, 1], [bx - 60, 1010, 1]], "#fffaf0", { dentro: (c) => { c.fillStyle = TINTA; c.font = "italic 700 120px Georgia"; c.textAlign = "center"; c.fillText("f", bx + 2, 880); } });
  for (const s of [-1, 1]) p.forma([[bx + s * 70, 664, 1], [bx + s * 128, 690], [bx + s * 120, 786, 1], [bx + s * 60, 744]], camisa);
  // cascos al cuello
  p.linea([[bx - 104, 726], [bx - 96, 668], [bx, 640], [bx + 96, 668], [bx + 104, 726]], 24, "#4c2a8a", 1); for (const s of [-1, 1]) { p.ovalo(bx + s * 104, 752, 34, 48, "#ff6b57", 13, s * 0.2); p.ovalo(bx + s * 98, 754, 15, 25, "#ffc23c", 9, s * 0.2); }
  // cabeza
  p.con(hx, hy, q.ladea * 0.09 + q.giro * 0.03, () => {
    const k = q.giro * 22;
    // piña de pelo: por detrás
    const t = Math.sin(q.t * 1.3) * 3; p.forma([[-150, -20], [-176, -130], [-214, -208, 1], [-150, -206], [-166, -330, 1], [-82, -262], [-52, -392, 1], [6 + t, -284], [62 + t, -400, 1], [92, -268], [176, -340, 1], [156, -212], [224, -210, 1], [178, -128], [152, -20]].map(([x, y, z]) => (z ? [x + k * 0.3, y, 1] : [x + k * 0.3, y]) as P), q.pelo, { dentro: (c) => { c.fillStyle = "rgba(60,20,120,.24)"; c.beginPath(); c.moveTo(60, -420); c.quadraticCurveTo(70, -200, 30, 0); c.lineTo(260, 0); c.lineTo(260, -420); c.fill(); } });
    for (const [a, b] of [[[-96, -150], [-122, -246]], [[-36, -170], [-44, -300]], [[30, -170], [48, -306]], [[92, -150], [132, -246]]] as P[][]) p.linea([a, [(a[0] + b[0]) / 2 - 6, (a[1] + b[1]) / 2], b], 9);
    for (const s of [-1, 1]) { p.ovalo(s * 156 - k * 0.5, 22, 30, 42, piel, 13, s * 0.15); p.linea([[s * 164 - k * 0.5, 6], [s * 148 - k * 0.5, 22], [s * 160 - k * 0.5, 38]], 8); }
    p.ovalo(-164 - k * 0.5, 62, 13, 13, "#ffc23c", 8);
    p.forma([[-148, -60], [-96, -146], [0, -166], [96, -146], [148, -60], [150, 40], [112, 128], [46, 176], [-46, 176], [-112, 128], [-150, 40]], piel, { dentro: (c) => { c.fillStyle = "rgba(200,70,90,.16)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 92 + k, 70, 36, 24, 0, 0, 7); c.fill(); } c.fillStyle = sombra(piel); c.beginPath(); c.moveTo(110, -170); c.quadraticCurveTo(128, 60, 30, 190); c.lineTo(190, 190); c.lineTo(190, -170); c.fill(); c.fillStyle = q.pelo; c.beginPath(); c.moveTo(-170, -30); c.quadraticCurveTo(-120, -96, -60 + k, -118); c.lineTo(-20 + k, -150); c.lineTo(20 + k, -112); c.lineTo(60 + k, -146); c.quadraticCurveTo(120, -100, 170, -30); c.lineTo(170, -200); c.lineTo(-170, -200); c.fill(); } });
    const f: Cara = { piel, ojo: 47, sep: 52, y: -28, iris: "#8b6bd8", parpado: 0.4, ceja: q.pelo, cejaW: 19, cejaL: 44, labio: "", bocaY: 104, bocaW: 74, nariz: () => {} };
    ojos(p, f, q); boca(p, f, q, { lado: 4 });
    p.forma([[k - 20, 20], [k - 4, -2], [k + 22, 12], [k + 46, 44], [k + 18, 66], [k - 18, 58]], "#f2a273", { w: 11 }); p.mancha([[k - 9, 18], [k + 8, 10], [k + 20, 26], [k - 2, 32]], piel);
    p.forma([[k * 1.3 - 20, 156, 1], [k * 1.3 + 2, 166], [k * 1.3 + 24, 154, 1], [k * 1.3 + 12, 196], [k * 1.3 + 1, 216, 1], [k * 1.3 - 9, 196]], q.pelo, { w: 10 });
  });
  // brazos con gesto
  const manga = (A: [number, number], C: [number, number], M: [number, number], f: "abierta" | "indice" | "puno" | "agarra", r: number, s = 1) => { brazo(p, A, C, M, 104, camisa, (c) => garabatos(c, M[0], M[1], ["#6a3fb0", "#ff6b57", "#17a99e"])); mano(p, M[0] + Math.sin(r) * 40, M[1] - Math.cos(r) * 40, r, piel, f, s); };
  if (q.gesto === "senala") manga([bx + 232, 806], [bx + 330, 830 - G * 120], [bx + 322, 800 - G * 190], "indice", 0.25);
  else if (q.gesto === "piensa") manga([bx + 232, 812], [bx + 270, 850], [bx + 120 + 90 * (1 - G), 790 - G * 110], "puno", -0.35);
  else if (q.gesto === "celebra") { manga([bx + 232, 796], [bx + 340, 720], [bx + 300, 760 - G * 330], "puno", 0.2); manga([bx - 232, 796], [bx - 340, 720], [bx - 300, 760 - G * 330], "puno", -0.2, -1); }
  else if (q.gesto === "encoge") manga([bx + 232, 800], [bx + 330, 860], [bx + 330, 790 - G * 70], "abierta", 0.7);
  else if (q.gesto === "taza" || q.gesto === "papel") { const M: [number, number] = [bx + 262, 800 - G * 90]; if (q.gesto === "papel") p.con(M[0] + 30, M[1] - 120, 0.12, () => { p.forma([[-84, -104, 1], [84, -104, 1], [84, 104, 1], [-84, 104, 1]], "#fffdf4"); for (let i = 0; i < 5; i++) p.linea([[-58, -66 + i * 32], [56 - (i % 3) * 20, -66 + i * 32]], 9, "#8d7bbd", 1); }); manga([bx + 236, 806], [bx + 320, 880], M, "agarra", 0.1); if (q.gesto === "taza") taza(p, M[0] + 8, M[1] - 84, "#fffaf0", false); }
}
/** La taza roja desportillada (o cualquier otra). */
function taza(p: Pluma, x: number, y: number, color: string, rota: boolean) {
  p.forma([[x + 44, y - 26], [x + 92, y - 30], [x + 96, y + 26], [x + 44, y + 26]], color); p.forma([[x + 50, y - 10], [x + 74, y - 12], [x + 76, y + 12], [x + 50, y + 12]], "#2a1550", { w: 4 });
  p.forma([[x - 52, y - 56, 1], ...((rota ? [[x - 20, y - 54, 1], [x - 10, y - 34, 1], [x + 6, y - 40, 1], [x + 14, y - 55, 1]] : []) as P[]), [x + 52, y - 56, 1], [x + 46, y + 46], [x + 28, y + 56], [x - 28, y + 56], [x - 46, y + 46]], color, { dentro: (c) => { c.fillStyle = "rgba(60,10,110,.22)"; c.fillRect(x + 14, y - 80, 60, 160); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(x - 36, y - 40, 10, 62); } });
}

// ================================================================ KRAUS: tupé, sonrisa de anuncio, hombreras y corbata que se oye
function kraus(p: Pluma, q: Postura, capa: "atras" | "delante") {
  const piel = "#ffa983", saco = "#ffb52e", bx = 500, hx = bx + q.ladea * 18 + q.giro * 8, hy = 470 - q.sube * 22 - q.respira * 6, G = q.g;
  const anillo = (x: number, y: number) => { p.forma([[x - 14, y - 9], [x + 14, y - 9], [x + 14, y + 9], [x - 14, y + 9]], "#ffe27a", { w: 7 }); };
  if (capa === "delante") {
    if (q.gesto !== "brazos" && q.gesto !== "celebra") { mano(p, bx - 250, BORDE - 4, -0.06, piel, "agarra", 1, 1.16); anillo(bx - 264, BORDE - 24); }
    if (!["senala", "telefono", "celebra", "brazos", "papel", "piensa", "encoge"].includes(q.gesto)) mano(p, bx + 250, BORDE - 4, 0.06, piel, "agarra", -1, 1.16);
    return;
  }
  p.forma([[bx - 120, 640, 1], [bx - 330, 668], [bx - 388, 740], [bx - 392, 1010, 1], [bx + 392, 1010, 1], [bx + 388, 740], [bx + 330, 668], [bx + 120, 640, 1]], saco, { dentro: (c) => { c.fillStyle = "rgba(90,40,150,.28)"; c.beginPath(); c.moveTo(bx + 200, 600); c.quadraticCurveTo(bx + 240, 820, bx + 190, 1010); c.lineTo(bx + 420, 1010); c.lineTo(bx + 420, 600); c.fill(); } });
  p.forma([[bx - 112, 640, 1], [bx + 112, 640, 1], [bx + 70, 800], [bx, 980, 1], [bx - 70, 800]], "#fffaf0");
  p.forma([[bx - 32, 690, 1], [bx + 32, 690, 1], [bx + 24, 738, 1], [bx + 58, 900], [bx, 1000, 1], [bx - 58, 900], [bx - 24, 738, 1]], "#ff6b57", { dentro: (c) => { rayas(c, bx, 820, -0.6, 46, 20, "#17a99e"); c.fillStyle = "#ffc23c"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(bx - 26 + (i % 2) * 48, 770 + i * 44, 11, 0, 7); c.fill(); } } });
  for (const s of [-1, 1]) { p.forma([[bx + s * 108, 640, 1], [bx + s * 198, 690], [bx + s * 176, 756, 1], [bx + s * 206, 788, 1], [bx + s * 20, 1004, 1], [bx + s * 66, 800]], "#f09a1a"); p.forma([[bx + s * 20, 660, 1], [bx + s * 110, 632, 1], [bx + s * 124, 690, 1], [bx + s * 46, 724, 1]], "#ffffff", { w: 11 }); }
  p.forma([[bx + 214, 806, 1], [bx + 246, 772, 1], [bx + 264, 804, 1], [bx + 292, 776, 1], [bx + 300, 824, 1], [bx + 210, 830, 1]], "#17a99e", { w: 10 });
  p.con(hx, hy, q.ladea * 0.07 + q.giro * 0.025, () => {
    const k = q.giro * 24;
    for (const s of [-1, 1]) { p.ovalo(s * 204 - k * 0.5, 6, 34, 46, piel, 13, s * 0.12); p.linea([[s * 212 - k * 0.5, -12], [s * 192 - k * 0.5, 6], [s * 206 - k * 0.5, 24]], 9); }
    p.forma([[-186, -60], [-130, -164], [0, -192], [130, -164], [186, -60], [214, 60], [188, 150], [110, 212], [0, 226], [-110, 212], [-188, 150], [-214, 60]], piel, { dentro: (c) => { c.fillStyle = "rgba(226,40,60,.2)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 142 + k, 64, 46, 30, 0, 0, 7); c.fill(); } c.fillStyle = sombra(piel); c.beginPath(); c.moveTo(150, -200); c.quadraticCurveTo(190, 60, 60, 236); c.lineTo(260, 236); c.lineTo(260, -200); c.fill(); } });
    p.linea([[-64 + k * 0.6, 196], [0 + k * 0.6, 210], [70 + k * 0.6, 194]], 10, TINTA, 0.2);
    // tupé
    p.forma([[-192, -40], [-206, -120], [-176, -214], [-96, -262], [10, -270], [126, -300], [214, -262], [236, -184], [196, -142], [214, -92], [190, -38], [168, -92, 1], [96, -136], [0, -126], [-90, -134], [-160, -96, 1]], "#8c3b22", { dentro: (c) => { c.fillStyle = "rgba(50,10,110,.28)"; c.beginPath(); c.moveTo(-220, -150); c.quadraticCurveTo(0, -110, 240, -170); c.lineTo(240, 0); c.lineTo(-240, 0); c.fill(); c.fillStyle = "rgba(255,190,140,.55)"; c.beginPath(); c.ellipse(60, -258, 74, 11, -0.16, 0, 7); c.fill(); } });
    p.linea([[-150, -150], [-60, -206], [60, -214], [168, -236], [196, -206], [168, -186]], 11); p.linea([[-120, -128], [-20, -164], [90, -168]], 9);
    const f: Cara = { piel, ojo: 37, sep: 50, y: -34, iris: "#3d8b6c", parpado: 0.06, ceja: "#8c3b22", cejaW: 30, cejaL: 54, labio: "", bocaY: 92, bocaW: 124, nariz: () => {} };
    ojos(p, f, q);
    const dientes = (c: CanvasRenderingContext2D, w: number, h: number) => { c.strokeStyle = TINTA; c.lineWidth = 6; c.save(); c.globalCompositeOperation = "source-atop"; const x0 = q.giro * 30, y1 = 92 + 6 + Math.min(24, 8 + h * 0.24); c.fillStyle = "#ffc23c"; c.fillRect(x0 + w * 0.3, 60, w * 0.22, y1 - 66); for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(x0 + i * w * 0.26, 70); c.lineTo(x0 + i * w * 0.26, y1 - 4 - Math.abs(i) * 3); c.stroke(); } c.restore(); };
    if (q.animo === "normal" && q.boca === 0) { boca(p, f, { ...q, animo: "alegre" }, { dientes }); } else boca(p, f, q, { dientes });
    p.forma([[k - 26, 2], [k, -16], [k + 30, 4], [k + 48, 38], [k + 20, 60], [k - 22, 56], [k - 42, 34]], "#ff8d6b", { w: 12 }); p.mancha([[k - 14, 6], [k + 4, -4], [k + 20, 10], [k - 2, 22]], "#ffc1a4");
  });
  const manga = (A: [number, number], C: [number, number], M: [number, number], f: "abierta" | "indice" | "puno" | "agarra", r: number, s = 1) => { brazo(p, A, C, M, 128, saco); mano(p, M[0] + Math.sin(r) * 44, M[1] - Math.cos(r) * 44, r, piel, f, s, 1.14); };
  if (q.gesto === "senala") manga([bx + 322, 790], [bx + 430, 830], [bx + 384, 800 - G * 180], "indice", 0.15);
  else if (q.gesto === "celebra") { manga([bx + 322, 770], [bx + 440, 720], [bx + 360, 760 - G * 300], "abierta", 0.2); manga([bx - 322, 770], [bx - 440, 720], [bx - 360, 760 - G * 300], "abierta", -0.2, -1); }
  else if (q.gesto === "encoge" || q.gesto === "papel") manga([bx + 322, 790], [bx + 440, 850], [bx + 400, 800 - G * 90], "abierta", 0.5);
  else if (q.gesto === "piensa") manga([bx + 322, 800], [bx + 380, 900], [bx + 160 + 130 * (1 - G), 800 - G * 90], "puno", -0.5);
  else if (q.gesto === "telefono") { const M: [number, number] = [bx + 262 + 30 * (1 - G), 800 - G * 250]; manga([bx + 330, 800], [bx + 440, 760], M, "agarra", -0.3); p.con(M[0] - 34, M[1] - 96, 0.18, () => { p.linea([[26, -104], [32, -196]], 15, TINTA, 1); p.forma([[-34, -104, 1], [40, -104, 1], [44, 110, 1], [-38, 110, 1]], "#4b4664"); p.forma([[-20, -84, 1], [26, -84, 1], [26, -40, 1], [-20, -40, 1]], "#8fe0cf", { w: 8 }); for (let i = 0; i < 9; i++) p.mancha([[-16 + (i % 3) * 20, -14 + Math.floor(i / 3) * 22], [-6 + (i % 3) * 20, -20 + Math.floor(i / 3) * 22], [2 + (i % 3) * 20, -12 + Math.floor(i / 3) * 22], [-8 + (i % 3) * 20, -6 + Math.floor(i / 3) * 22]], "#fff1d6"); }); mano(p, M[0] - 13, M[1] - 42, -0.3, piel, "agarra", 1, 1.14); }
}

// ================================================================ DOT: diez noches sin dormir, moño con lápiz y la taza roja
function dot(p: Pluma, q: Postura, capa: "atras" | "delante") {
  const piel = "#d9976a", pelo = "#b3a5d8", punto = "#6a3fb0", bx = 500, hx = bx + q.ladea * 20 + q.giro * 8, hy = 590 - q.sube * 90 - q.respira * 6, G = q.g;
  if (capa === "delante") { mano(p, bx - 168, BORDE - 2, -0.08, piel, "agarra", 1, 0.9); if (!["taza", "senala", "silencio", "linterna", "piensa", "encoge"].includes(q.gesto)) mano(p, bx + 168, BORDE - 2, 0.08, piel, "agarra", -1, 0.9); return; }
  const dy = -q.sube * 90;
  p.forma([[bx - 70, 740 + dy, 1], [bx - 190, 782 + dy], [bx - 226, 870 + dy], [bx - 236, 1060, 1], [bx + 236, 1060, 1], [bx + 226, 870 + dy], [bx + 190, 782 + dy], [bx + 70, 740 + dy, 1]], punto, { dentro: (c) => { c.strokeStyle = "rgba(255,255,255,.17)"; c.lineWidth = 9; for (let i = -7; i < 8; i++) { c.beginPath(); c.moveTo(bx + i * 34, 700); c.lineTo(bx + i * 40, 1060); c.stroke(); } c.fillStyle = "rgba(40,10,90,.3)"; c.fillRect(bx + 120, 700, 160, 400); } });
  p.forma([[bx - 64, 744 + dy, 1], [bx + 64, 744 + dy, 1], [bx, 900 + dy, 1]], "#ffe9c4"); p.linea([[bx - 74, 742 + dy], [bx, 908 + dy]], 24, "#4c2a8a", 1); p.linea([[bx + 74, 742 + dy], [bx, 908 + dy]], 24, "#4c2a8a", 1); for (let i = 0; i < 2; i++) p.ovalo(bx, 940 + i * 60 + dy, 15, 15, "#ffc23c", 9);
  p.con(hx, hy, q.ladea * 0.08 + q.giro * 0.02, () => {
    const k = q.giro * 22, t = Math.sin(q.t * 0.9) * 2;
    // moño y lápiz
    p.forma([[-150, 30], [-196, -40], [-186, -136], [-120, -200], [0, -222], [120, -200], [186, -136], [196, -40], [150, 30]], pelo, { dentro: (c) => { c.fillStyle = "rgba(60,20,120,.24)"; c.beginPath(); c.moveTo(70, -240); c.quadraticCurveTo(130, -60, 90, 60); c.lineTo(230, 60); c.lineTo(230, -240); c.fill(); } });
    p.con(20 + t, -236, -0.35, () => { p.forma([[-150, -13, 1], [128, -13, 1], [128, 13, 1], [-150, 13, 1]], "#ffc23c", { w: 10 }); p.forma([[128, -13, 1], [156, -13], [162, 0], [156, 13], [128, 13, 1]], "#ff9fb4", { w: 10 }); p.forma([[-150, -13, 1], [-184, 0, 1], [-150, 13, 1]], "#ffe9c4", { w: 9 }); });
    p.forma([[-82 + t, -196], [-104 + t, -262], [-50 + t, -322], [34 + t, -324], [92 + t, -270], [76 + t, -200], [0 + t, -178]], pelo); p.linea([[-60 + t, -232], [-10 + t, -288], [52 + t, -262], [34 + t, -226]], 10); p.linea([[-28 + t, -214], [8 + t, -246]], 9); for (const [x, y, a] of [[-112, -284, -0.7], [104, -302, 0.6], [-20, -350, 0.1]]) p.linea([[x * 0.72 + t, y * 0.9], [x + Math.sin(a) * 20 + t, y - 12]], 9);
    for (const s of [-1, 1]) { p.ovalo(s * 158 - k * 0.5, 22, 26, 36, piel, 12, s * 0.12); }
    p.forma([[-150, -30], [-112, -122], [0, -150], [112, -122], [150, -30], [158, 50], [122, 126], [50, 166], [-50, 166], [-122, 126], [-158, 50]], piel, { dentro: (c) => { c.fillStyle = sombra(piel); c.beginPath(); c.moveTo(118, -160); c.quadraticCurveTo(140, 60, 40, 180); c.lineTo(200, 180); c.lineTo(200, -160); c.fill(); c.fillStyle = pelo; c.beginPath(); c.moveTo(-170, 10); c.quadraticCurveTo(-130, -70, -60, -96); c.quadraticCurveTo(-90, -60, -96, -40); c.quadraticCurveTo(-20, -110, 60, -104); c.quadraticCurveTo(40, -86, 40, -74); c.quadraticCurveTo(120, -80, 170, 10); c.lineTo(190, -190); c.lineTo(-190, -190); c.fill(); } });
    p.linea([[-62, -98], [-94, -62], [-98, -40]], 9); p.linea([[-96, -40], [-20, -106], [62, -104]], 10); p.linea([[62, -104], [44, -88], [40, -74]], 9); p.linea([[40, -74], [110, -76], [152, -14]], 10);
    p.forma([[-26, -190], [14, -196], [30, -120], [24, -102], [-6, -106], [-16, -140]], "#fffaf0", { w: 9 }); // mechón blanco
    // gafas de culo de botella: los ojos van dentro, enormes
    const f: Cara = { piel, ojo: 56, sep: 74, y: 8, iris: "#7f93ad", parpado: 0.46, ceja: "#8d7fb6", cejaW: 15, cejaL: 40, labio: "", bocaY: 116, bocaW: 52, nariz: () => {} };
    for (const s of [-1, 1]) { const x = s * f.sep + k; p.linea([[x - 44, f.y + 74], [x, f.y + 88], [x + 44, f.y + 74]], 10, "#a8644a", 0.2); }
    ojos(p, f, q);
    for (const s of [-1, 1]) { const x = s * f.sep + k; const A: P[] = []; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; A.push([x + Math.cos(a) * 73, f.y + Math.sin(a) * 75]); } p.forma(A, null, { w: 30 }); p.forma(A, null, { w: 30 }); const c = p.c; c.strokeStyle = "#ff6b57"; c.lineWidth = 15; c.beginPath(); c.ellipse(x, f.y, 73, 75, 0, 0, 7); c.stroke(); c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.arc(x, f.y, 52, 3.5, 4.1); c.stroke(); }
    p.linea([[k - 4, f.y - 6], [k + 4, f.y - 6]], 20, "#ff6b57", 1); for (const s of [-1, 1]) p.linea([[s * 146 + k, f.y - 10], [s * 168, f.y - 2]], 18, "#ff6b57", 1);
    p.forma([[k - 18, 44], [k, 32], [k + 22, 46], [k + 30, 68], [k + 4, 82], [k - 22, 72]], "#c98055", { w: 11 }); p.mancha([[k - 8, 48], [k + 4, 42], [k + 14, 52], [k, 60]], piel);
    boca(p, f, q);
  });
  const manga = (A: [number, number], C: [number, number], M: [number, number], f: "abierta" | "indice" | "puno" | "agarra", r: number) => { brazo(p, A, C, M, 96, punto); p.con(M[0], M[1], r, () => { p.forma([[-46, -14, 1], [46, -14, 1], [48, 22, 1], [-48, 22, 1]], "#ff6b57", { w: 11 }); p.linea([[-40, 4], [40, 4]], 7, "#fff1d6", 1); }); mano(p, M[0] + Math.sin(r) * 48, M[1] - Math.cos(r) * 48, r, piel, f, 1, 0.92); };
  const S: [number, number] = [bx + 196, 850 + dy];
  if (q.gesto === "taza") { const M: [number, number] = [bx + 226 - 74 * G * (q.boca || q.g < 1 ? 0.4 : 1), 850 + dy - G * 90]; brazo(p, S, [bx + 300, 920 + dy], M, 96, punto); taza(p, M[0] + 4, M[1] - 74, "#e2332e", true); mano(p, M[0] + 22, M[1] - 58, -0.1, piel, "agarra", 1, 0.86); }
  else if (q.gesto === "senala") manga(S, [bx + 300, 900 + dy], [bx + 280, 860 + dy - G * 130], "indice", 0.1);
  else if (q.gesto === "silencio") manga(S, [bx + 270, 930 + dy], [hx + 60 + 90 * (1 - G), hy + 236], "indice", -0.42);
  else if (q.gesto === "piensa") manga(S, [bx + 260, 940 + dy], [bx + 130 + 60 * (1 - G), 840 + dy - G * 40], "puno", -0.4);
  else if (q.gesto === "encoge") manga(S, [bx + 300, 940 + dy], [bx + 290, 860 + dy - G * 60], "abierta", 0.5);
  else if (q.gesto === "linterna") { const M: [number, number] = [bx + 236, 860 + dy - G * 60]; brazo(p, S, [bx + 300, 930 + dy], M, 96, punto); p.con(M[0] + 6, M[1] - 56, -0.5, () => { p.forma([[-30, -40, 1], [30, -40, 1], [26, 86, 1], [-26, 86, 1]], "#ffc23c"); p.forma([[-46, -96, 1], [46, -96, 1], [30, -40, 1], [-30, -40, 1]], "#ffc23c"); p.forma([[-46, -96, 1], [0, -112], [46, -96, 1], [0, -84]], "#fffbe0", { w: 9 }); }); mano(p, M[0] + 8, M[1] - 40, -0.5, piel, "agarra", 1, 0.92); }
}

// ================================================================ GRANT: el de los inversores. Ni un pelo fuera de sitio y una tarjeta de visitante
function grant(p: Pluma, q: Postura, capa: "atras" | "delante") {
  const piel = "#ffd3b3", traje = "#7f8fd0", bx = 500, hx = bx + q.ladea * 16 + q.giro * 10, hy = 408 - q.sube * 20 - q.respira * 5, G = q.g;
  if (capa === "delante") return; // nunca toca el tabique
  p.forma([[bx - 66, 540], [bx - 58, 670], [bx + 58, 670], [bx + 64, 540]], piel, { dentro: (c) => { c.fillStyle = sombra(piel); c.fillRect(bx - 90, 548, 190, 66); } });
  p.forma([[bx - 92, 634, 1], [bx - 236, 680], [bx - 286, 758], [bx - 300, 1010, 1], [bx + 300, 1010, 1], [bx + 286, 758], [bx + 236, 680], [bx + 92, 634, 1]], traje, { dentro: (c) => { c.fillStyle = "rgba(60,30,130,.32)"; c.beginPath(); c.moveTo(bx + 150, 600); c.quadraticCurveTo(bx + 180, 820, bx + 140, 1010); c.lineTo(bx + 330, 1010); c.lineTo(bx + 330, 600); c.fill(); } });
  p.forma([[bx - 84, 634, 1], [bx + 84, 634, 1], [bx + 50, 790], [bx, 920, 1], [bx - 50, 790]], "#ffffff"); p.forma([[bx - 22, 680, 1], [bx + 22, 680, 1], [bx + 15, 716, 1], [bx + 34, 850], [bx, 916, 1], [bx - 34, 850], [bx - 15, 716, 1]], "#e2483f");
  for (const s of [-1, 1]) { p.forma([[bx + s * 86, 630, 1], [bx + s * 150, 676], [bx + s * 132, 730, 1], [bx + s * 156, 752, 1], [bx + s * 10, 960, 1], [bx + s * 50, 790]], "#6a79bd"); p.forma([[bx + s * 12, 664, 1], [bx + s * 84, 622, 1], [bx + s * 90, 690, 1], [bx + s * 34, 712, 1]], "#ffffff", { w: 11 }); }
  // tarjeta de visitante
  p.con(bx - 184, 756, -0.06, () => { p.linea([[0, -76], [0, -48]], 9, TINTA, 1); p.forma([[-62, -52, 1], [62, -52, 1], [62, 52, 1], [-62, 52, 1]], "#fffdf4", { w: 11 }); const c = p.c; c.fillStyle = "#e2483f"; c.fillRect(-55, -45, 110, 34); c.fillStyle = "#fffdf4"; c.font = "24px 'Righteous', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VISITA", 0, -27); c.fillStyle = TINTA; c.font = "56px 'Righteous', sans-serif"; c.fillText("7", 0, 22); });
  p.con(hx, hy, q.ladea * 0.06 + q.giro * 0.02, () => {
    const k = q.giro * 22;
    for (const s of [-1, 1]) { p.ovalo(s * 150 - k * 0.5, 24, 25, 38, piel, 12, s * 0.12); p.linea([[s * 156 - k * 0.5, 10], [s * 142 - k * 0.5, 24], [s * 152 - k * 0.5, 38]], 8); }
    p.forma([[-140, -70], [-92, -158], [0, -178], [92, -158], [140, -70], [148, 30], [130, 120], [72, 184], [0, 198], [-72, 184], [-130, 120], [-148, 30]], piel, { dentro: (c) => { c.fillStyle = sombra(piel); c.beginPath(); c.moveTo(106, -190); c.quadraticCurveTo(134, 60, 40, 210); c.lineTo(190, 210); c.lineTo(190, -190); c.fill(); } });
    // casco de pelo perfecto, con brillo de plástico
    p.forma([[-146, -6, 1], [-172, -86], [-156, -186], [-92, -244], [10, -262], [110, -238], [168, -168], [170, -78], [148, -6, 1], [136, -74], [110, -112], [20, -98], [-66, -122, 1], [-112, -84], [-136, -52]], "#ffd45e", { dentro: (c) => { c.fillStyle = "rgba(190,90,60,.34)"; c.beginPath(); c.moveTo(-66, -122); c.quadraticCurveTo(60, -130, 180, -190); c.lineTo(190, 0); c.lineTo(-40, 0); c.fill(); c.fillStyle = "#fff6cf"; c.beginPath(); c.ellipse(28, -208, 74, 12, 0.1, 0, 7); c.fill(); } });
    p.linea([[-66, -122], [-92, -176], [-84, -226]], 10); p.linea([[-58, -128], [40, -142], [140, -180]], 9); p.linea([[-60, -140], [30, -172], [110, -206]], 8);
    const f: Cara = { piel, ojo: 35, sep: 54, y: -10, iris: "#4aa3c8", parpado: 0.36, ceja: "#d79a35", cejaW: 15, cejaL: 42, labio: "", bocaY: 110, bocaW: 76, nariz: () => {} };
    ojos(p, f, q); p.linea([[k + 2, 6], [k + 22, 52], [k - 6, 64]], 11, TINTA, 0.4); boca(p, f, q, { lado: 2 }); p.linea([[k * 1.1 - 12, 170], [k * 1.1 + 12, 172]], 9);
    if (q.animo === "alegre" && q.boca === 0) { const e = Math.max(0, Math.sin(q.t * 2.2)) ** 8 * 34; p.con(66 + k, 92, 0.4, () => p.forma([[0, -e, 1], [e * 0.2, -e * 0.2], [e, 0, 1], [e * 0.2, e * 0.2], [0, e, 1], [-e * 0.2, e * 0.2], [-e, 0, 1], [-e * 0.2, -e * 0.2]], "#ffffff", { w: e > 6 ? 7 : 0 })); }
  });
  const manga = (A: [number, number], C: [number, number], M: [number, number], f: "abierta" | "indice" | "puno" | "agarra", r: number, s = 1) => { brazo(p, A, C, M, 104, traje); p.con(M[0], M[1], r, () => p.forma([[-42, -18, 1], [42, -18, 1], [44, 14, 1], [-44, 14, 1]], "#ffffff", { w: 10 })); mano(p, M[0] + Math.sin(r) * 48, M[1] - Math.cos(r) * 48, r, piel, f, s, 0.98); };
  const S: [number, number] = [bx + 246, 780];
  if (q.gesto === "senala") manga(S, [bx + 360, 850], [bx + 318, 800 - G * 180], "indice", 0.1);
  else if (q.gesto === "piensa" || q.gesto === "silencio") manga(S, [bx + 330, 900], [bx + 110 + 120 * (1 - G), 800 - G * 150], "indice", -0.35);
  else if (q.gesto === "encoge" || q.gesto === "brazos") { manga(S, [bx + 360, 880], [bx + 340, 800 - G * 80], "abierta", 0.5); manga([bx - 246, 780], [bx - 360, 880], [bx - 340, 800 - G * 80], "abierta", -0.5, -1); }
  else if (q.gesto === "papel") { const M: [number, number] = [bx + 262, 830 - G * 110]; p.con(M[0] + 20, M[1] - 120, 0.1, () => { p.forma([[-92, -116, 1], [92, -116, 1], [92, 116, 1], [-92, 116, 1]], "#ffc23c"); p.forma([[-78, -100, 1], [78, -100, 1], [78, 104, 1], [-78, 104, 1]], "#fffdf4", { w: 8 }); for (let i = 0; i < 5; i++) p.linea([[-54, -62 + i * 32], [52 - (i % 2) * 26, -62 + i * 32]], 8, "#8d7bbd", 1); }); manga(S, [bx + 350, 900], M, "agarra", 0.06); }
}

const QUIEN: Record<Quien, (p: Pluma, q: Postura, capa: "atras" | "delante") => void> = { wes, kraus, dot, grant };
/** Pinta a alguien en su lienzo de 1000 x 1000. */
export function pinta(c: CanvasRenderingContext2D, quien: Quien, q: Postura, capa: "atras" | "delante" = "atras") {
  const e = c.canvas.width / 1000; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(e, 0, 0, e, 0, 0); c.lineJoin = c.lineCap = "round"; QUIEN[quien](new Pluma(c), q, capa);
}
