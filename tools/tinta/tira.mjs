// Varias capturas seguidas de una dirección, en una sola imagen: node tools/tinta/tira.mjs <ruta> <salida.jpg> <seg,seg,...> [ancho] [alto] [columnas]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [path, out, secs, w = "1440", h = "810", cols = "2"] = process.argv.slice(2), T = secs.split(",").map(Number);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); await p.routeWebSocket(/./, () => {});
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => ["error", "warning"].includes(m.type()) && errs.push(m.text()));
await p.goto("http://localhost:5190" + path); const t0 = Date.now(), shots = [];
for (const t of T) { await p.waitForTimeout(Math.max(0, t * 1000 - (Date.now() - t0))); shots.push((await p.screenshot({ type: "jpeg", quality: 80 })).toString("base64")); }
const g = await b.newPage({ viewport: { width: 1600, height: 900 } }), cw = Math.floor(1600 / +cols) - 6;
await g.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;align-items:flex-start;gap:6px">${shots.map((s) => `<img style="width:${cw}px" src="data:image/jpeg;base64,${s}">`).join("")}</body>`); await g.waitForTimeout(150);
await g.screenshot({ path: out, type: "jpeg", quality: 84, fullPage: true }); console.log("errores", [...new Set(errs)].slice(0, 6)); await b.close();
