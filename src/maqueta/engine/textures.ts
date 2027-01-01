// Papeles, pizarra, linóleo y vetas: dibujados en lienzo, sin imágenes externas.
import * as THREE from "three";
import { rnd } from "./build";

export type Ctx = CanvasRenderingContext2D;
export const SERIF = "Besley, Georgia, serif";
export const MONO = '"IBM Plex Mono", Menlo, monospace';

export function canvasTex(w: number, h: number, draw: (c: Ctx) => void): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export const redraw = (t: THREE.CanvasTexture, draw: (c: Ctx, w: number, h: number) => void) => {
  const cv = t.image as HTMLCanvasElement;
  draw(cv.getContext("2d")!, cv.width, cv.height);
  t.needsUpdate = true;
};
const repeat = (t: THREE.CanvasTexture, x: number, y: number) => {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(x, y);
  return t;
};

const speckle = (c: Ctx, w: number, h: number, n: number, colors: string[], max = 2) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[Math.floor(rnd(0, colors.length))];
    c.globalAlpha = rnd(0.1, 0.5);
    const s = rnd(0.5, max);
    c.fillRect(rnd(0, w), rnd(0, h), s, s);
  }
  c.globalAlpha = 1;
};

/** Veta clara: el color lo pone la pintura de cada pieza. */
export const wood = () =>
  repeat(canvasTex(512, 512, (c) => {
    c.fillStyle = "#e9e2d8"; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 150; i++) {
      const y = rnd(0, 512), a = rnd(1, 7), k = rnd(0.004, 0.012);
      c.strokeStyle = rnd() < 0.7 ? "#8d7a66" : "#fffaf0";
      c.globalAlpha = rnd(0.06, 0.32); c.lineWidth = rnd(0.6, 3);
      c.beginPath();
      for (let x = 0; x <= 512; x += 16) c.lineTo(x, y + Math.sin(x * k * 6.28 + i) * a);
      c.stroke();
    }
    c.globalAlpha = 1;
  }), 1, 1);

export const lino = () =>
  canvasTex(2048, 1312, (c) => {
    const n = 128;
    for (let y = 0; y * n < 1312; y++) for (let x = 0; x < 16; x++) {
      const dark = (x + y) % 2, k = rnd(-5, 5);
      c.fillStyle = dark ? `hsl(${88 + k} 11% ${47 + k * 0.6}%)` : `hsl(${42 + k} 27% ${65 + k * 0.7}%)`;
      c.fillRect(x * n, y * n, n, n);
      c.save(); c.beginPath(); c.rect(x * n, y * n, n, n); c.clip(); c.translate(x * n, y * n);
      for (let i = 0; i < 26; i++) {
        c.strokeStyle = dark ? "#c8cdb8" : "#8c7a5a"; c.globalAlpha = rnd(0.05, 0.22); c.lineWidth = rnd(0.7, 3);
        const a = rnd(0, n), b = rnd(0, n);
        c.beginPath(); c.moveTo(a, b); c.lineTo(a + rnd(-22, 22), b + rnd(-8, 8)); c.stroke();
      }
      c.restore(); c.globalAlpha = 0.55; c.strokeStyle = "#3a352b"; c.lineWidth = 2; c.strokeRect(x * n, y * n, n, n); c.globalAlpha = 1;
    }
    // rozaduras de sillas y pasos
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = "#2a251e"; c.globalAlpha = rnd(0.05, 0.2); c.lineWidth = rnd(1, 4);
      const x = rnd(0, 2048), y = rnd(0, 1312);
      c.beginPath(); c.arc(x, y, rnd(20, 90), rnd(0, 6), rnd(0, 6) + 0.6); c.stroke();
    }
    c.globalAlpha = 1;
  });

export const plaster = () =>
  repeat(canvasTex(512, 512, (c) => {
    c.fillStyle = "#e8e6e0"; c.fillRect(0, 0, 512, 512);
    speckle(c, 512, 512, 9000, ["#fff", "#a8a498", "#cfcabd"], 3);
    for (let i = 0; i < 9; i++) {
      const g = c.createRadialGradient(0, 0, 4, 0, 0, rnd(50, 150));
      g.addColorStop(0, "rgba(90,84,66,.16)"); g.addColorStop(1, "rgba(90,84,66,0)");
      c.save(); c.translate(rnd(0, 512), rnd(0, 512)); c.fillStyle = g; c.fillRect(-150, -150, 300, 300); c.restore();
    }
  }), 1, 1);

/** Corte del terreno: capas de tierra, piedras y raíces. */
export const strata = () =>
  canvasTex(1024, 512, (c) => {
    const layers = ["#3b2a1d", "#5b3f29", "#7b5636", "#6b4a32", "#8a6846", "#59463a"];
    let y = 0;
    layers.forEach((col, i) => {
      const h = [46, 90, 110, 80, 110, 90][i];
      c.fillStyle = col; c.beginPath(); c.moveTo(0, 512); c.lineTo(0, y);
      for (let x = 0; x <= 1024; x += 32) c.lineTo(x, y + Math.sin(x * 0.012 + i * 2) * 9 + rnd(-3, 3));
      c.lineTo(1024, 512); c.fill(); y += h;
    });
    speckle(c, 1024, 512, 7000, ["#20150e", "#a5835c", "#d2b48a"], 5);
    for (let i = 0; i < 70; i++) {
      c.fillStyle = ["#8f877b", "#6d675f", "#b3a894"][i % 3]; c.globalAlpha = 0.9;
      c.beginPath(); c.ellipse(rnd(0, 1024), rnd(110, 505), rnd(5, 20), rnd(4, 12), rnd(0, 3), 0, 7); c.fill();
    }
    c.strokeStyle = "#cbb08a"; c.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      let x = rnd(0, 1024), yy = 4; c.globalAlpha = 0.75; c.lineWidth = rnd(1.5, 4);
      c.beginPath(); c.moveTo(x, yy);
      for (let k = 0; k < 7; k++) { x += rnd(-16, 16); yy += rnd(8, 22); c.lineTo(x, yy); }
      c.stroke();
    }
    c.globalAlpha = 1;
  });

export const greenbar = (lines: string[] = []) =>
  canvasTex(512, 768, (c) => paintGreenbar(c, 512, 768, lines));
export function paintGreenbar(c: Ctx, w: number, h: number, lines: string[], big = false) {
  c.fillStyle = "#f6f1e2"; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) { c.fillStyle = "#cfe3cd"; c.fillRect(34, y, w - 68, 32); }
  c.fillStyle = "#8c8574";
  for (let y = 12; y < h; y += 24) { c.beginPath(); c.arc(15, y, 4, 0, 7); c.arc(w - 15, y, 4, 0, 7); c.fill(); }
  c.fillStyle = "#2c2a33"; c.textBaseline = "middle";
  if (big) { c.font = `600 42px ${MONO}`; lines.forEach((l, i) => c.fillText(l, 52, 80 + i * 64)); }
  else {
    c.font = `600 19px ${MONO}`;
    for (let y = 16; y < h; y += 32) c.fillText(lines[(y / 32) | 0] ?? `${(8 + rnd(0, 12)) | 0}:${(10 + rnd(0, 49)) | 0}  ${["ruth", "kessler", "becario3", "sam"][(rnd() * 4) | 0].padEnd(9)} ${rnd(1, 40).toFixed(1)} s`, 50, y);
  }
}

const MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const LAMINA: Record<number, [string, string, string, string]> = {
  8: ["#26365f", "#c46a4a", "#f0b56a", "#1c2a44"], 9: ["#7a4a3a", "#d98a42", "#f3cf8a", "#5b2f22"], 12: ["#16264a", "#3f6a94", "#cfe0ea", "#eef4f8"],
  1: ["#5f86a8", "#a9c6d8", "#eef4f8", "#f7fbfd"], 3: ["#3a4a55", "#6f8a86", "#b9cbb8", "#3f5b44"], 6: ["#2f86b0", "#8cc9c4", "#f6e2a0", "#3f7a38"],
};
/** Hoja del mes. En agosto de 1986 lleva rodeado el día 31, el del cierre. */
export const calendar = (mes = 8, anio = 1986) =>
  canvasTex(512, 768, (c) => {
    const [c0, c1, c2, monte] = LAMINA[mes] ?? LAMINA[8], dias = new Date(anio, mes, 0).getDate(), primero = (new Date(anio, mes - 1, 1).getDay() + 6) % 7;
    c.fillStyle = "#f4ecd9"; c.fillRect(0, 0, 512, 768);
    const g = c.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
    c.fillStyle = g; c.fillRect(24, 40, 464, 290);
    c.fillStyle = "#fff4d0"; c.beginPath(); c.arc(mes === 6 ? 380 : 140, 120, mes === 12 ? 20 : 34, 0, 7); c.fill();
    c.fillStyle = monte; c.beginPath(); c.moveTo(24, 330); c.lineTo(24, 250);
    [[110, 200], [190, 255], [290, 170], [400, 250], [488, 205]].forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(488, 330); c.fill();
    c.fillStyle = "#b5332c"; c.fillRect(24, 344, 464, 66);
    c.fillStyle = "#fff6e6"; c.font = `800 40px ${SERIF}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(`${MES[mes - 1]} ${anio}`, 256, 379);
    c.font = `600 27px ${SERIF}`;
    for (let d = 1; d <= dias; d++) {
      const k = d + primero - 1, x = 60 + (k % 7) * 65, y = 440 + Math.floor(k / 7) * 54;
      c.fillStyle = k % 7 >= 5 ? "#b5332c" : "#2c2a33"; c.fillText(String(d), x, y);
      if (mes === 8 && d === 31) { c.strokeStyle = "#b5332c"; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y, 29, 23, 0.2, 0, 7); c.stroke(); }
    }
  });

export const chalk = () =>
  canvasTex(1024, 560, (c) => {
    c.fillStyle = "#23392f"; c.fillRect(0, 0, 1024, 560);
    for (let i = 0; i < 26; i++) { c.fillStyle = "#dfe8dd"; c.globalAlpha = 0.03; c.save(); c.translate(rnd(0, 1024), rnd(0, 560)); c.rotate(rnd(-0.5, 0.5)); c.fillRect(-150, -26, 300, 52); c.restore(); }
    c.globalAlpha = 0.88; c.strokeStyle = "#eef2e6"; c.fillStyle = "#eef2e6"; c.lineWidth = 4;
    c.beginPath(); c.arc(300, 280, 34, 0, 7); c.stroke();
    for (const [a, b] of [[120, 74], [190, 122], [262, 170]]) { c.beginPath(); c.ellipse(300, 280, a, b, -0.16, 0, 7); c.stroke(); }
    c.strokeStyle = "#f3cf72"; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(420, 262, 330, 92, 0.22, 2.4, 6.6); c.stroke(); c.setLineDash([]);
    c.fillStyle = "#f3cf72"; c.beginPath(); c.arc(720, 380, 12, 0, 7); c.fill();
    c.lineWidth = 3; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(728, 380 + i * 3); c.lineTo(800, 404 + i * 11); c.stroke(); }
    c.fillStyle = "#eef2e6"; c.font = `italic 500 42px ${SERIF}`;
    c.fillText("r = a(1 - e²)", 706, 104); c.fillText("T² = k a³", 740, 172); c.fillText("e = 0.967", 760, 240);
    c.globalAlpha = 1;
  });

export const poster = () =>
  canvasTex(512, 720, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, "#0f1c3a"); g.addColorStop(1, "#34527a");
    c.fillStyle = g; c.fillRect(0, 0, 512, 720);
    speckle(c, 512, 560, 260, ["#fff", "#ffe7b0"], 4);
    c.save(); c.translate(330, 180); c.rotate(-0.62);
    const t = c.createLinearGradient(0, 0, -400, 0); t.addColorStop(0, "#fff3cf"); t.addColorStop(1, "rgba(240,180,90,0)");
    c.fillStyle = t; c.beginPath(); c.moveTo(0, -22); c.quadraticCurveTo(-200, -60, -420, -96); c.lineTo(-420, 96); c.quadraticCurveTo(-200, 50, 0, 22); c.fill();
    c.fillStyle = "#fffbe9"; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); c.restore();
    c.fillStyle = "#e8a23c"; c.fillRect(0, 580, 512, 140);
    c.fillStyle = "#14213d"; c.textAlign = "center"; c.font = `800 78px ${SERIF}`; c.fillText("Halley", 256, 655);
    c.font = `600 30px ${SERIF}`; c.fillText("1986", 256, 696);
  });

export const invoice = () =>
  canvasTex(512, 660, (c) => {
    c.fillStyle = "#fbf3df"; c.fillRect(0, 0, 512, 660);
    c.fillStyle = "#2c2a33"; c.font = `800 34px ${SERIF}`; c.fillText("Factura", 40, 74);
    c.font = `600 22px ${MONO}`; c.fillText("Agosto de 1986", 40, 116);
    c.fillStyle = "#c9bfa6"; for (let i = 0; i < 9; i++) c.fillRect(40, 170 + i * 34, 300 + ((i * 53) % 120), 9);
    c.strokeStyle = "#b5332c"; c.lineWidth = 6; c.strokeRect(30, 510, 452, 90);
    c.fillStyle = "#2c2a33"; c.font = `600 36px ${MONO}`; c.fillText("TOTAL $2387.50", 60, 567);
  });

/** Pantalla ámbar: renglones de texto. */
export function paintScreen(c: Ctx, w: number, h: number, lines: string[], cursor: boolean) {
  const g = c.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w * 0.66);
  g.addColorStop(0, "#3a1c04"); g.addColorStop(1, "#170a02");
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "#ffb52e"; c.font = `600 27px ${MONO}`; c.textBaseline = "top";
  lines.forEach((l, i) => c.fillText(l, 34, 30 + i * 37));
  if (cursor) c.fillRect(34 + (lines[lines.length - 1]?.length ?? 0) * 16.3, 30 + (lines.length - 1) * 37, 15, 28);
  c.fillStyle = "rgba(0,0,0,.2)"; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
}

export const rug = () =>
  canvasTex(1024, 640, (c) => {
    const f = (i: number, col: string) => { c.fillStyle = col; c.fillRect(i, i, 1024 - 2 * i, 640 - 2 * i); };
    f(0, "#6f2a22"); f(26, "#c98a3b"); f(42, "#7d2f27"); f(110, "#d3a45a"); f(120, "#28453f");
    c.fillStyle = "#c98a3b";
    for (let x = 76; x < 1000; x += 48) for (const y of [76, 564]) { c.save(); c.translate(x, y); c.rotate(0.785); c.fillRect(-10, -10, 20, 20); c.restore(); }
    for (let y = 124; y < 540; y += 48) for (const x of [76, 948]) { c.save(); c.translate(x, y); c.rotate(0.785); c.fillRect(-10, -10, 20, 20); c.restore(); }
    c.translate(512, 320);
    for (const [r, col] of [[170, "#b5533a"], [130, "#d3a45a"], [96, "#7d2f27"], [50, "#e0c07c"]] as [number, string][]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(-r * 1.7, 0); c.lineTo(0, -r); c.lineTo(r * 1.7, 0); c.lineTo(0, r); c.fill();
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = 0; y < 640; y += 3) { c.fillStyle = y % 2 ? "rgba(0,0,0,.09)" : "rgba(255,240,210,.05)"; c.fillRect(0, y, 1024, 1.5); }
    speckle(c, 1024, 640, 6000, ["#000", "#ffe9c0"], 3);
  });

/** Punto noruego: fondo crudo con motas y un canesú de estrellas. Un azulejo da media vuelta al cuerpo. */
export const noruego = () =>
  canvasTex(768, 768, (c) => {
    const N = 96, q = 768 / N, crudo = "#e8dcc1", azul = "#2b3a58", rojo = "#a5392f";
    // fila 0 arriba; el canesú cae entre y = 0.66 y y = 0.80 de la figura, que son las filas 55 a 79
    const punto = (x: number, y: number): string => {
      if (y < 54 || y > 80) return y % 6 === 2 && (x + (y % 12 < 6 ? 0 : 4)) % 8 === 2 ? azul : crudo;
      if (y === 54 || y === 80) return x % 2 ? azul : crudo;
      if (y === 56 || y === 78) return (x % 4 < 2) ? rojo : azul; if (y === 55 || y === 79 || y === 57 || y === 77) return azul;
      const a = Math.abs((x % 16) - 8), b = Math.abs(y - 67), estrella = (u: number, v: number) => u >= 1 && u <= 3 && v > u && v <= u + 4;
      return estrella(a, b) || estrella(b, a) || (a === 8 && (b === 0 || b === 1)) || (a === 7 && b === 8) ? crudo : azul;
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      c.fillStyle = punto(x, y); c.fillRect(x * q, y * q, q, q);
      // cada punto es una uve
      c.globalAlpha = 0.17; c.strokeStyle = "#1b1410"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x * q + 0.6, y * q); c.lineTo(x * q + q / 2, y * q + q); c.lineTo(x * q + q - 0.6, y * q); c.stroke(); c.globalAlpha = 1;
    }
  });
export const checks = () =>
  repeat(canvasTex(128, 128, (c) => {
    c.fillStyle = "#1d6a5c"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#124a42"; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64);
    c.fillStyle = "rgba(190,235,215,.35)"; c.fillRect(62, 0, 3, 128); c.fillRect(0, 62, 128, 3);
  }), 9, 5);
