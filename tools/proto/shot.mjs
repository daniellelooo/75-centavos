// Captura de un prototipo: node tools/proto/shot.mjs <ruta> <salida.png> [segundos] [ancho] [alto]
// Imprime errores de página y los fotogramas por segundo medidos.
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [path, out, secs = "4", w = "1440", h = "810"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto("http://localhost:5190" + path);
await p.waitForTimeout(+secs * 1000);
await p.screenshot({ path: out });
const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(Math.round(n / 1.5)); }; requestAnimationFrame(f); }));
console.log("fps", fps, "errores", errs);
await b.close();
