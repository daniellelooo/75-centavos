// Capturas del juego. node tools/poligono/foto.mjs <carpeta> <guion.mjs> [ancho] [alto] [dpr]   El guion exporta una función (page, foto) => …
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, guion, w = "1440", h = "900", dpr = "2", url = "http://localhost:5190/medianoche/"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
try {
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }), p = await c.newPage(); await p.routeWebSocket(/localhost:5190/, () => {});
  p.on("pageerror", (e) => console.log("ERROR", e.message, (e.stack ?? "").split("\n")[1] ?? "")); p.on("console", (m) => { const t = m.text(); if (m.type() === "error" || m.type() === "warning" || t.startsWith("·") || t.startsWith("cuarto")) console.log(m.type(), t.slice(0, 900)); });
  const f = (await import(guion.startsWith("/") ? guion : `${process.cwd()}/${guion}`)).default; await p.goto(url, { waitUntil: "load" }); await f(p, async (n, o = {}) => { for (let i = 0; i < 3; i++) { try { await p.screenshot({ path: `${dir}/${n}.png`, timeout: 45000, ...o }); return; } catch (e) { console.log("· foto", n, "otra vez"); } } }, c);
} finally { await b.close(); }
