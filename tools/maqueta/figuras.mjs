// Capturas del banco de figuras en una sola pasada: node tools/maqueta/figuras.mjs <carpeta> nombre=consulta ...
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, ...shots] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.routeWebSocket(/./, () => {}); p.on("pageerror", (e) => console.log("ERROR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("ERROR", m.text()));
for (const x of shots) { const i = x.indexOf("="); await p.goto(`http://localhost:5190/tools/maqueta/figuras.html?${x.slice(i + 1)}`); await p.waitForTimeout(2300); await p.screenshot({ path: `${dir}/${x.slice(0, i)}.jpg`, type: "jpeg", quality: 85 }); }
await b.close();
