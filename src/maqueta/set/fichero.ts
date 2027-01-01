// El fichero de madera que hay junto al monitor. Mientras se trabaja es un mueble más; en la cámara lenta cada
// variable ocupa un cajón: la etiqueta de latón lleva el nombre y la ficha que se pone de pie, lo que guarda.
import * as THREE from "three";
import type { Cajon } from "../../shared/pasos";
import { Kit, rbox, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import type { Taller } from "./taller";

const FILAS = 6, W = 0.262, D = 0.33, PASO = 0.088, BASE = 0.113, FRENTE = 0.033;
const ALTO = BASE + FILAS * PASO + 0.02;
/** Ficha y etiqueta, en metros y en puntos de lienzo. */
const FW = 0.226, FH = 0.05, LW = 0.198, LH = 0.0255, PX = 3300, LUZ = 0.6;
const ease = (k: number) => 1 - (1 - k) ** 3, back = (k: number) => 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2;

/** Parte un valor largo por los espacios para que quepa en `n` letras por renglón. */
function renglones(t: string, n: number): string[] {
  const out: string[] = []; let l = "";
  for (let p of t.split(" ")) {
    if (l && l.length + 1 + p.length > n) { out.push(l); l = ""; }
    while (p.length > n) { out.push(p.slice(0, n)); p = p.slice(n); }
    l = l ? `${l} ${p}` : p;
  }
  return l ? [...out, l] : out;
}
const tinta = (v: string) => (v[0] === '"' ? "#2c6a34" : /^-?[\d.]/.test(v) || v === "NaN" || v === "Infinity" ? "#1d4f80" : /^(true|false|null|undefined)$/.test(v) ? "#a2301f" : "#33263a");

interface Fila { key: string; x: number; z: number; etiqueta: THREE.Mesh; fichas: [THREE.Mesh, THREE.Mesh]; /** tiempo desde que empezó lo último que le pasó */ t: number; dur: number; que: "nada" | "nace" | "cambia" | "vacia"; brillo: number; valor: string }

export function fichero(tt: Taller, p: V3) {
  const { k, dyn, mat } = tt, [X, Y, Z] = p, roble = "#bd8450", oscuro = "#7d4f2e";
  // ---------------------------------------------------------------- el mueble
  k.at({ p }, () => {
    for (const s of [-1, 1]) k.add(rbox(0.013, ALTO, D, 0.005), mat.madera, roble, { p: [s * (W / 2 - 0.0065), ALTO / 2, -D / 2] });
    k.add(rbox(W + 0.012, 0.018, D + 0.012, 0.007, 3), mat.madera, roble, { p: [0, ALTO + 0.005, -D / 2 + 0.002] });
    k.add(rbox(W - 0.02, ALTO - 0.02, 0.012, 0.003), mat.mate, "#5a3a24", { p: [0, ALTO / 2, -D + 0.05] });
    for (let i = 0; i <= FILAS; i++) k.add(rbox(W - 0.02, 0.006, D - 0.06, 0.002), mat.madera, i ? oscuro : roble, { p: [0, BASE + i * PASO - 0.003, -D / 2 + 0.02] });
    // cajón grande de abajo, con su tirador
    k.add(rbox(W - 0.032, BASE - 0.022, 0.02, 0.006), mat.madera, "#cb935c", { p: [0, BASE / 2, -0.008] });
    k.add(new THREE.SphereGeometry(0.011, 14, 10), mat.metal, "#d6a648", { p: [0, BASE / 2, 0.012] });
    for (const s of [-1, 1]) k.add(rbox(0.03, 0.01, D - 0.03, 0.004), mat.madera, oscuro, { p: [s * (W / 2 - 0.03), 0.002, -D / 2] });
  });
  // ---------------------------------------------------------------- los seis cajones, en una sola llamada por pintura
  const ck = new Kit(), cw = W - 0.03;
  ck.add(rbox(cw, FRENTE, 0.012, 0.004), mat.madera, "#d6a06a", { p: [0, FRENTE / 2, 0] });
  ck.add(rbox(cw - 0.01, 0.004, 0.2, 0.001, 1), mat.madera, oscuro, { p: [0, 0.004, -0.1] });
  for (const s of [-1, 1]) ck.add(rbox(0.005, 0.024, 0.2, 0.001, 1), mat.madera, oscuro, { p: [s * (cw / 2 - 0.004), 0.014, -0.1] });
  for (const s of [-1, 1]) { ck.add(rbox(LW + 0.012, 0.0032, 0.006, 0.0012), mat.metal, "#e0b04c", { p: [0, FRENTE / 2 + s * (LH / 2 + 0.0006), 0.0075] }); ck.add(rbox(0.004, LH + 0.004, 0.006, 0.0012), mat.metal, "#e0b04c", { p: [s * (LW / 2 + 0.004), FRENTE / 2, 0.0075] }); }
  ck.add(rbox(LW + 0.006, LH, 0.002, 0.0005, 1), mat.mate, "#a98f63", { p: [0, FRENTE / 2, 0.0062] });
  const cajones = (ck.build(false).children as THREE.Mesh[]).map((m) => { const im = new THREE.InstancedMesh(m.geometry, m.material, FILAS); im.receiveShadow = true; im.frustumCulled = false; dyn.add(im); return im; });

  // ---------------------------------------------------------------- etiquetas y fichas
  const papel = (w: number, h: number) => {
    const t = T.canvasTex(Math.round(w * PX), Math.round(h * PX), () => {});
    // casi toda la luz es suya: se lee igual de noche que con el sol de la tarde
    return new THREE.MeshStandardMaterial({ map: t, color: "#5c5650", emissive: "#fff6e6", emissiveMap: t, emissiveIntensity: LUZ, roughness: 1, side: THREE.DoubleSide });
  };
  const gE = new THREE.PlaneGeometry(LW, LH), gF = new THREE.PlaneGeometry(FW, FH); gF.translate(0, FH / 2, 0);
  let filas: Fila[] | null = null;
  const crea = () => (filas ??= Array.from({ length: FILAS }, () => {
    const etiqueta: THREE.Mesh = new THREE.Mesh(gE, papel(LW, LH)), fichas: [THREE.Mesh, THREE.Mesh] = [new THREE.Mesh(gF, papel(FW, FH)), new THREE.Mesh(gF, papel(FW, FH))];
    for (const m of [etiqueta, ...fichas]) { m.visible = false; dyn.add(m); }
    return { key: "", x: 0, z: 0, etiqueta, fichas, t: 9, dur: 0.3, que: "nada", brillo: 0, valor: "" } satisfies Fila;
  }));
  const lienzo = (m: THREE.Mesh) => (m.material as THREE.MeshStandardMaterial).map as THREE.CanvasTexture;

  const rotula = (f: Fila, c: Cajon) => T.redraw(lienzo(f.etiqueta), (q, w, h) => {
    q.fillStyle = c.ambito === "máquina" ? "#d5dde0" : c.ambito === "programa" ? "#fbf2dc" : "#f6dfa4"; q.fillRect(0, 0, w, h);
    const de = c.ambito === "máquina" ? "de la máquina" : c.ambito === "programa" ? "" : c.ambito === "bucle" ? "del bucle" : c.ambito === "bloque" ? "del bloque" : c.ambito === "catch" ? "del catch" : `de ${c.ambito}`;
    q.textBaseline = "middle"; let s = 56; q.font = `600 ${s}px ${T.MONO}`; while (q.measureText(c.nombre).width > w - 40 && s > 40) q.font = `600 ${--s}px ${T.MONO}`;
    q.fillStyle = "#2b2230"; q.fillText(c.nombre, 18, h / 2 + 2, w - 36); const ancho = q.measureText(c.nombre).width;
    q.font = `italic 500 44px ${T.SERIF}`; if (de && 18 + ancho + 30 + q.measureText(de).width < w - 14) { q.fillStyle = "#6d5232"; q.textAlign = "right"; q.fillText(de, w - 16, h / 2 + 2); q.textAlign = "left"; }
  });
  const escribe = (m: THREE.Mesh, v: string) => T.redraw(lienzo(m), (q, w, h) => {
    q.fillStyle = "#fbf4e2"; q.fillRect(0, 0, w, h);
    q.fillStyle = "#e7b3a6"; q.fillRect(0, 13, w, 3); q.fillStyle = "#c9d8dc"; for (let y = 54; y < h; y += 38) q.fillRect(0, y, w, 2);
    q.fillStyle = tinta(v); q.textBaseline = "middle";
    const [s, n] = v.length <= 7 ? [112, 7] : v.length <= 14 ? [82, 14] : v.length <= 21 ? [56, 21] : renglones(v, 26).length <= 2 ? [46, 26] : [39, 30];
    const ls = renglones(v, n).slice(0, 3), alto = s * 1.16; q.font = `600 ${s}px ${T.MONO}`;
    ls.forEach((l, i) => q.fillText(l, 24, (h + 12) / 2 + (i - (ls.length - 1) / 2) * alto, w - 36));
  });

  /** Enseña esas variables. `dur` son los segundos que hay para la animación; con 0 queda puesto al momento. */
  const muestra = (lista: Cajon[], dur: number): { abre: number; cambia: number } => {
    const fs = crea(), id = (c: Cajon) => `${c.ambito}|${c.nombre}`, vivos = lista.slice(-FILAS), ids = new Set(vivos.map(id)), r = { abre: 0, cambia: 0 };
    const pasa = (f: Fila, que: Fila["que"]) => { f.que = que; f.t = dur ? 0 : 9; f.dur = Math.max(0.06, Math.min(0.42, dur)); };
    for (const f of fs) if (f.key && !ids.has(f.key)) { f.key = ""; f.valor = ""; pasa(f, "vacia"); }
    for (const c of vivos) {
      let f = fs.find((q) => q.key === id(c));
      if (!f) {
        f = fs.find((q) => !q.key && q.que !== "vacia") ?? fs.find((q) => !q.key)!; f.key = id(c); f.valor = c.valor; rotula(f, c); escribe(f.fichas[0], c.valor); f.etiqueta.visible = f.fichas[0].visible = true; f.fichas[1].visible = false; pasa(f, "nace"); r.abre++;
      } else if (f.valor !== c.valor) {
        f.valor = c.valor; f.fichas.reverse(); escribe(f.fichas[0], c.valor); f.fichas[0].visible = true; f.fichas[1].visible = dur > 0; pasa(f, "cambia"); f.brillo = 1; r.cambia++;
      }
    }
    return r;
  };

  const m4 = new THREE.Matrix4(); let activo = 0, quiere = 0, vivo = true;
  const coloca = (i: number, z: number) => { m4.makeTranslation(X, Y + BASE + i * PASO, Z + z); for (const c of cajones) c.setMatrixAt(i, m4); };
  for (let i = 0; i < FILAS; i++) coloca(i, -0.008); for (const c of cajones) c.instanceMatrix.needsUpdate = true;
  return {
    alto: ALTO, muestra,
    /** Enciende o apaga la cámara lenta: la luz se acerca al mueble. */
    usa(on: boolean) { quiere = on ? 1 : 0; vivo = true; if (!on && filas) muestra([], 0.3); },
    /** Cuánto está encendido, de 0 a 1. */
    get activo() { return activo; },
    update(dt: number) {
      if (!vivo || !filas) return;
      activo += (quiere - activo) * Math.min(1, dt * 5); let quieto = quiere === 0 && activo < 0.01;
      // la primera fila es la de arriba
      filas.forEach((f, n) => {
        const i = FILAS - 1 - n, y = Y + BASE + i * PASO; f.t += dt; const k = Math.min(1, f.t / f.dur), [a, b] = f.fichas; if (k < 1) quieto = false;
        // el cajón sale, hace lo suyo y se queda asomado mientras guarda algo
        const sale = f.que === "nada" ? -0.008 : f.que === "vacia" ? 0.004 - 0.012 * ease(k) : 0.004 + 0.044 * Math.sin(Math.min(1, k) * Math.PI) ** 0.7 * (f.que === "nace" ? 1 : 0.62);
        coloca(i, sale); f.etiqueta.position.set(X, y + FRENTE / 2, Z + sale + 0.0078);
        for (const m of f.fichas) m.position.set(X, y + FRENTE - 0.002, Z + sale - 0.006);
        if (f.que === "nace") a.rotation.x = -1.5 * (1 - back(k));
        else if (f.que === "cambia") { b.rotation.x = 1.54 * ease(Math.min(1, k * 1.25)); if (k > 0.8) b.visible = false; a.rotation.x = -0.9 * (1 - back(Math.max(0, k * 1.4 - 0.4))); }
        else if (f.que === "vacia") { a.rotation.x = -1.55 * ease(k); b.visible = false; if (k >= 1) { a.visible = f.etiqueta.visible = false; f.que = "nada"; } }
        f.brillo = Math.max(0, f.brillo - dt * 1.1); (a.material as THREE.MeshStandardMaterial).emissiveIntensity = LUZ + f.brillo * 0.16;
      });
      for (const c of cajones) c.instanceMatrix.needsUpdate = true; if (quieto) { activo = 0; vivo = false; }
    },
  };
}
export type Fichero = ReturnType<typeof fichero>;
/** Dónde se apoya: a la derecha del monitor, a ras del cristal. */
export const SITIO_FICHERO: V3 = [-2.507, 0.715, -2.888];
