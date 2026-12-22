// Prueba del rastreo: node tools/maqueta/mapa.mjs <carpeta> <act> <bien|mal|corte|deducir> [cada_s] [tope_s]
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, act = "1", mode = "bien", every = "1.5", top = "50"] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.routeWebSocket(/./, () => {});
const errs = []; p.on("console", (m) => m.text().startsWith("armar") && console.log(m.text())); p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto(`http://localhost:5190/maqueta/mapa.html?act=${act}&${mode === "bien" ? "solo=1" : mode === "deducir" ? "deducir=1" : "poco=1"}`);
const t0 = Date.now(); let i = 0, res, lastKey = 0; const fps = [];
while (Date.now() - t0 < +top * 1000) {
  await p.waitForTimeout(+every * 1000);
  await p.screenshot({ path: `${dir}/${act}-${mode}-${String(i++).padStart(3, "0")}.jpg`, type: "jpeg", quality: 78 });
  if (i % 6 === 0) fps.push(await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 700 ? requestAnimationFrame(f) : r(Math.round(n / 0.7)); }; requestAnimationFrame(f); })));
  if (mode !== "bien") { // contesta mal o bien leyendo la hoja, con el teclado
    await p.keyboard.press(" ");
    if (Date.now() - lastKey > 2500 && (await p.$(".tr-hoja:not(.fuera)"))) { lastKey = Date.now(); await p.keyboard.press(String(1 + Math.floor(Math.random() * 3))); }
  }
  res = await p.evaluate(() => window.resultado); if (res !== undefined) break;
}
console.log(act, mode, "resultado", JSON.stringify(res), ((Date.now() - t0) / 1000).toFixed(0) + "s", "fps", fps.join(" "), "errores", [...new Set(errs)]); await b.close();
