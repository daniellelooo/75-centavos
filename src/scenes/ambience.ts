// Ambiente de cualquier cuarto: sombras de contacto bajo los muebles, la sombra que
// deja la pared sobre el suelo y un viñeteado suave en los bordes. La sombra va en
// escalones lisos, para que se vea pixelada y no difuminada.
import Phaser from "phaser";

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}


let n = 0;

export function buildAmbience(
  scene: Phaser.Scene,
  opts: { w: number; h: number; floorTop: number; solids: Rect[]; vignette?: number },
): void {
  const { w, h, floorTop, solids } = opts;
  const key = `ambience-${n++}`;
  const tex = scene.textures.createCanvas(key, w, h)!;
  const ctx = tex.getContext();
  const img = ctx.createImageData(w, h);
  const shade = new Float32Array(w * h);

  // sombra de la pared: el suelo junto al zócalo queda en penumbra
  for (let y = floorTop; y < Math.min(h, floorTop + 10); y++) {
    const v = 0.55 * Math.pow(1 - (y - floorTop) / 10, 1.4);
    for (let x = 0; x < w; x++) shade[y * w + x] = Math.max(shade[y * w + x], v);
  }
  // sombras de contacto: cada mueble proyecta una mancha hacia abajo y a la derecha
  for (const s of solids) {
    if (s.w > w * 0.8) continue; // paredes y barandas largas, no
    const x0 = s.x - 1, x1 = s.x + s.w + 3, y0 = s.y + 1, y1 = s.y + s.h + 4;
    for (let y = Math.max(0, y0); y < Math.min(h, y1); y++) {
      for (let x = Math.max(0, x0); x < Math.min(w, x1); x++) {
        const dx = x < s.x ? (s.x - x) / 2 : x > s.x + s.w ? (x - s.x - s.w) / 4 : 0;
        const dy = y > s.y + s.h ? (y - s.y - s.h) / 4 : 0;
        const v = 0.6 * Math.max(0, 1 - Math.hypot(dx, dy));
        shade[y * w + x] = Math.max(shade[y * w + x], v);
      }
    }
  }
  // viñeteado: las esquinas un poco más oscuras
  const vig = opts.vignette ?? 0;
  for (let y = 0; y < h && vig > 0; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * 2 - 1, ny = (y / h) * 2 - 1;
      const d = Math.max(0, Math.hypot(nx * 0.9, ny) - 0.75) / 0.6;
      shade[y * w + x] = Math.max(shade[y * w + x], vig * Math.min(1, d));
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const v = shade[y * w + x];
      if (v <= 0) continue;
      const i = (y * w + x) * 4;
      // tres escalones lisos: en pixel art se lee mejor que un tramado
      const step = Math.floor(v * 4) / 4;
      const a = step * 0.42;
      if (a <= 0) continue;
      img.data[i] = 20;
      img.data[i + 1] = 16;
      img.data[i + 2] = 44;
      img.data[i + 3] = Math.round(255 * a);
    }
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
  // encima del suelo y por debajo de los muebles (que empiezan en 100)
  scene.add.image(0, 0, key).setOrigin(0, 0).setDepth(2);
  scene.events.once("shutdown", () => scene.textures.remove(key));
}
