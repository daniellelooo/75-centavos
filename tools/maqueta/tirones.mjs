// Tirones de una escena: cada cuadro que tarda más de 70 ms, con el segundo en que pasa. Los que se repiten en dos pasadas son del juego;
// los que no, del equipo.   node tools/maqueta/tirones.mjs "otro=4" [segundos=40] [pasadas=2]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [q = "otro=4", seg = "40", n = "2"] = process.argv.slice(2), b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
for (let i = 0; i < +n; i++) {
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }), p = await c.newPage(); await p.routeWebSocket(/localhost:5190/, () => {});
  await p.addInitScript(() => { const T = (window.__t = []); let a = performance.now(); const f = () => { const t = performance.now(); if (t - a > 70) T.push([+(a / 1000).toFixed(1), Math.round(t - a), window.maqueta?.phase ?? "carga"]); a = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await p.goto(`http://localhost:5190/maqueta/?${q}&fijo=1`); await p.waitForTimeout(+seg * 1000); const r = await p.evaluate(() => window.__t); console.log(`${q}  pasada ${i + 1}:`, r.map(([t, d, f]) => `${t}s ${d}ms (${f})`).join("  ") || "sin tirones"); await c.close();
}
await b.close();
