// Esculpe a los personajes y los guarda listos para el juego: node tools/maqueta/esculpir/esculpir.mjs [quien...]
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
import { MeshoptSimplifier } from "meshoptimizer";
import { molde, paso } from "./arcilla.mjs";
import { CADERA, CUELLO, CY, deforma, FIGURAS, HOMBRO, RODILLA } from "./disenos.mjs";
import { GATO } from "./gato.mjs";

const OUT = fileURLToPath(new URL("../../../public/maqueta/figuras/", import.meta.url)), args = process.argv.slice(2);
if (args.length !== 1) { // una por proceso, de tres en tres
  const cola = args.length ? args : [...Object.keys(FIGURAS), ...Object.keys(GATO)]; const uno = () => { const w = cola.shift(); if (w) spawn(process.execPath, [fileURLToPath(import.meta.url), w], { stdio: "inherit" }).on("exit", (c) => { if (c) process.exitCode = c; uno(); }); }; for (let i = 0; i < 3; i++) uno();
} else await hacer(args[0]);

async function hacer(quien) {
  await MeshoptSimplifier.ready; const t0 = Date.now(), F = (FIGURAS[quien] ?? GATO[quien])(), V = [], I = [], caja = { pecho: F.caja ?? [[-0.4, 0.1, -0.35], [0.4, 1.6, 0.4]] };
  const brazo = new Set(["manga", "mano", "puno", "vuelta"]);
  for (const p of F.piezas) {
    // caja de cada pieza: se busca gruesa y se ajusta
    let lo = [9, 9, 9], hi = [-9, -9, -9]; const g = 0.026, [A, B] = caja.pecho;
    for (let x = A[0]; x <= B[0]; x += g) for (let y = -0.05; y <= B[1]; y += g) for (let z = A[2]; z <= B[2]; z += g) if (p.f(x, y, z) < g * 1.1) { lo = [Math.min(lo[0], x), Math.min(lo[1], y), Math.min(lo[2], z)]; hi = [Math.max(hi[0], x), Math.max(hi[1], y), Math.max(hi[2], z)]; }
    const m = molde(p, [lo.map((v) => v - 0.04), hi.map((v) => v + 0.04)]);
    // sombra propia: cuánto tapan las demás piezas a cada vértice
    const vecinas = F.piezas.filter((q) => brazo.has(q.nombre) === brazo.has(p.nombre)), n = m.pos.length / 3, K = [[0, 0, 1], [0.8, 0, 0.6], [-0.8, 0, 0.6], [0, 0.8, 0.6], [0, -0.8, 0.6]], ao = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const P = m.pos.slice(i * 3, i * 3 + 3), N = m.nor.slice(i * 3, i * 3 + 3), a = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], b = [N[1] * a[2] - N[2] * a[1], N[2] * a[0] - N[0] * a[2], N[0] * a[1] - N[1] * a[0]], l = Math.hypot(...b), T = b.map((v) => v / l), U = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]]; let o = 0;
      for (const [u, v, w] of K) for (const t of [0.012, 0.035, 0.08]) { const q = [0, 1, 2].map((k) => P[k] + (T[k] * u + U[k] * v + N[k] * w) * t); let d = t; for (const z of vecinas) d = Math.min(d, z.f(...q)); o += Math.max(0, w * t - d) / t; }
      ao[i] = Math.max(0.3, 1 - o / 8.5);
    }
    const nueva = (i, s, uv, cara) => { V.push({ p: [m.pos[i * 3] * s, m.pos[i * 3 + 1], m.pos[i * 3 + 2]], n: [m.nor[i * 3] * s, m.nor[i * 3 + 1], m.nor[i * 3 + 2]], c: [0, 1, 2].map((k) => m.col[i * 3 + k]), ao: ao[i], uv, tipo: uv ? p.tipo * cara : 0, r: p.brillo, h: hueso(p, m.pos.slice(i * 3, i * 3 + 3), s) }); return V.length - 1; };
    const hueso = (p, q, s) => p.hueso(q).flatMap(([h, w]) => { if (h || F.huesos) return [[h, w]]; const t = paso(0.46, 0.62, q[1]); return [[0, w * (1 - t)], [16, w * t]]; }).filter((h) => h[1] > 0.004).map(([h, w]) => [s < 0 ? { 2: 5, 3: 6, 4: 7, 8: 10, 9: 11, 12: 13, 17: 18 }[h] ?? h : h, w]);
    for (const s of p.espejo ? [1, -1] : [1]) {
      const id = new Map(), da = (i, w) => { const k = i + (w ? n : 0); let q = id.get(k); if (q === undefined) { const P = m.pos.slice(i * 3, i * 3 + 3); let uv = null, cara = 1; if (p.cara) { uv = p.uv(P); cara = p.cara(m.nor.slice(i * 3, i * 3 + 3), P); } else if (p.tipo === 1) { uv = [0.5 + P[0] / 0.56, 0.5 + (P[1] - CY) / 0.56]; cara = m.nor[i * 3 + 2] > 0.12 && P[2] > 0.06 && P[1] > 0.885 ? 1 : 0; } if (p.tipo === 2) { const u = p.uv(P); uv = [u[0] + (w ? u[2] : 0), u[1]]; } q = nueva(i, s, uv, cara); id.set(k, q); } return q; };
      for (let t = 0; t < m.idx.length; t += 3) {
        let [a, b, c] = m.idx.slice(t, t + 3); const E = (i, k) => m.pos[i * 3 + k], u = [0, 1, 2].map((k) => E(b, k) - E(a, k)), v = [0, 1, 2].map((k) => E(c, k) - E(a, k)), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        if (f[0] * (m.nor[a * 3] + m.nor[b * 3] + m.nor[c * 3]) + f[1] * (m.nor[a * 3 + 1] + m.nor[b * 3 + 1] + m.nor[c * 3 + 1]) + f[2] * (m.nor[a * 3 + 2] + m.nor[b * 3 + 2] + m.nor[c * 3 + 2]) < 0) [b, c] = [c, b];
        const us = p.tipo === 2 ? [a, b, c].map((i) => p.uv(m.pos.slice(i * 3, i * 3 + 3))) : null, w = us && Math.max(...us.map((q) => q[0])) - Math.min(...us.map((q) => q[0])) > us[0][2] / 2, k = [a, b, c].map((i, j) => da(i, w && us[j][0] < 0));
        if (s > 0) I.push(k[0], k[1], k[2]); else I.push(k[0], k[2], k[1]);
      }
    }
  }
  // la forma propia de la cabeza, con sus normales (jacobiano por diferencias)
  const D = F.huesos ? (q) => q : deforma(quien), e = 1e-3;
  for (const v of V) {
    const [x, y, z] = v.p, q = D(v.p), dx = D([x + e, y, z]).map((a, k) => (a - q[k]) / e), dy = D([x, y + e, z]).map((a, k) => (a - q[k]) / e), dz = D([x, y, z + e]).map((a, k) => (a - q[k]) / e);
    const X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], A = X(dy, dz), B = X(dz, dx), C = X(dx, dy), m = [0, 1, 2].map((k) => A[k] * v.n[0] + B[k] * v.n[1] + C[k] * v.n[2]), l = Math.hypot(...m) || 1;
    v.p = q; v.n = m.map((a) => a / l);
  }
  // formato: cabecera JSON + por vértice: pos i16x4, normal i8x4, color u8x4, uv i16x2, huesos u8x4, pesos u8x4, (tipo, brillo, ao, 0) u8x4
  const n = V.length, buf = Buffer.alloc(n * 32); if (n > 65535) throw new Error("demasiados vértices");
  const srgb = (v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
  V.forEach((v, i) => {
    const o = i * 32; for (let k = 0; k < 3; k++) { buf.writeInt16LE(Math.round((v.p[k] / 2) * 32767), o + k * 2); buf.writeInt8(Math.round(Math.max(-1, Math.min(1, v.n[k])) * 127), o + 8 + k); buf.writeUInt8(srgb(v.c[k]), o + 12 + k); }
    if (v.uv) { buf.writeInt16LE(Math.round((v.uv[0] / 8) * 32767), o + 16); buf.writeInt16LE(Math.round((v.uv[1] / 8) * 32767), o + 18); }
    const h = v.h.sort((a, b) => b[1] - a[1]).slice(0, 4), s = h.reduce((a, b) => a + b[1], 0); let rest = 255; h.forEach(([b, w], k) => { const q = k === h.length - 1 ? rest : Math.min(rest, Math.round((w / s) * 255)); rest -= q; buf.writeUInt8(b, o + 20 + k); buf.writeUInt8(q, o + 24 + k); });
    buf.writeUInt8(v.tipo, o + 28); buf.writeUInt8(Math.round(v.r * 255), o + 29); buf.writeUInt8(Math.round(v.ao * 255), o + 30);
  });
  const head = Buffer.from(JSON.stringify(F.huesos ? { n, i: I.length, huesos: F.huesos } : { n, i: I.length, sx: F.sx, rz: F.rz, lx: F.lx, tono: F.tono, pesado: !!F.pesado, falda: !!F.falda, trenza: F.trenza ? D(F.trenza) : null, cejas: F.cejas ? D(F.cejas) : null, hombro: HOMBRO, cadera: CADERA, rodilla: RODILLA, cuello: CUELLO }).padEnd(508, " ")), len = Buffer.alloc(4); len.writeUInt32LE(508);
  mkdirSync(OUT, { recursive: true }); writeFileSync(OUT + quien + ".fig", gzipSync(Buffer.concat([len, head, buf, Buffer.from(new Uint16Array(I).buffer)]), { level: 9 }));
  console.log(quien, n, "vértices", I.length / 3, "triángulos", ((n * 32 + I.length * 2) / 1024) | 0, "KB", ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
