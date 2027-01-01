// Captura de una dirección del servidor local: node tools/tinta/foto.mjs <ruta> <salida> [segundos] [ancho] [alto]
// Imprime errores y fotogramas por segundo. Bloquea la recarga de Vite para poder editar a la vez.
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [path, out, secs = "1", w = "1440", h = "810"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.routeWebSocket(/./, () => {});
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => ["error", "warning"].includes(m.type()) && errs.push(m.text()));
await p.goto("http://localhost:5190" + path); await p.waitForTimeout(+secs * 1000);
await p.screenshot({ path: out, type: out.endsWith("jpg") ? "jpeg" : "png", ...(out.endsWith("jpg") ? { quality: 82 } : {}) });
console.log("errores", [...new Set(errs)].slice(0, 6)); await b.close();
