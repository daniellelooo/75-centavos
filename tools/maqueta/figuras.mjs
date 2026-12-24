// Capturas del banco de figuras en una sola pasada: node tools/maqueta/figuras.mjs <carpeta> nombre=consulta ...
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, ...shots] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all([0, 1, 2].map(async (k) => {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.routeWebSocket(/./, () => {}); p.on("pageerror", (e) => console.log("ERROR", e.message)); p.on("console", (m) => m.type() === "error" && !m.text().includes("404") && console.log("ERROR", m.text().slice(0, 500)));
  for (const x of shots.filter((_, i) => i % 3 === k)) { const i = x.indexOf("="); await p.goto(`http://localhost:5190/tools/maqueta/figuras.html?${x.slice(i + 1)}`); await p.waitForFunction(() => window.llamadas !== undefined); await p.waitForTimeout(1300); await p.screenshot({ path: `${dir}/${x.slice(0, i)}.jpg`, type: "jpeg", quality: 88 }); }
}));
await b.close();
