// Fotogramas por segundo sin tope a 1440x900 con dpr 2 y la calidad más alta fija.
//   node tools/maqueta/fps.mjs "m=m1" "m=m5" "otro=1" "llaves=2" ...   [SEG=6 segundos por medida] [ESPERA=7]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const SEG = +(process.env.SEG ?? 6), ESPERA = +(process.env.ESPERA ?? 7), W = +(process.env.W ?? 1440), H = +(process.env.H ?? 900), DPR = +(process.env.DPR ?? 2), nivel = process.env.NIVEL ?? "1";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio", "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
for (const q of process.argv.slice(2)) {
  const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR }), p = await c.newPage(), errores = []; await p.routeWebSocket(/localhost:5190/, () => {});
  p.on("pageerror", (e) => errores.push(e.message)); p.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  await p.goto(`http://localhost:5190/maqueta/?${q}&fijo=${nivel}`); await p.waitForFunction(() => window.maqueta?.phase !== undefined, null, { timeout: 60000 }); await p.waitForTimeout(ESPERA * 1000);
  // por tramos de medio segundo: interesa el peor, no solo la media
  const r = await p.evaluate((s) => new Promise((ok) => { const info = window.maqueta.renderer.info; info.autoReset = false; const t0 = performance.now(), t = []; let n = 0, c = t0; const f = () => { n++; const a = performance.now(); if (a - c > 500) { t.push(Math.round((n * 1000) / (a - c))); n = 0; c = a; } if (a - t0 < s * 1000) requestAnimationFrame(f); else { info.reset(); requestAnimationFrame(() => ok({ media: Math.round(t.reduce((x, y) => x + y, 0) / t.length), peor: Math.min(...t), ratio: window.maqueta.ratio, dibujos: info.render.calls, mil: Math.round(info.render.triangles / 1000) })); } }; requestAnimationFrame(f); }), SEG);
  console.log(q.padEnd(16), `media ${String(r.media).padStart(4)}  peor ${String(r.peor).padStart(4)}  x${r.ratio}  ${r.dibujos} llamadas, ${r.mil} mil triángulos`, errores.length ? "ERRORES " + errores.slice(0, 2).join(" | ") : ""); await c.close();
}
await b.close();
