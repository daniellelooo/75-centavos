// Cuadros por segundo de la portada sin límite de pantalla. node tools/landing-fps.mjs [ancho] [alto] [dpr]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [w = "1440", h = "900", dpr = "1"] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio", "--disable-frame-rate-limit", "--disable-gpu-vsync"] }), c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }), p = await c.newPage();
await p.routeWebSocket(/localhost:5190/, () => {}); await p.goto("http://localhost:5190/"); await p.waitForFunction("window.casa?.lista()", null, { timeout: 25000 }); await p.waitForTimeout(1500);
const mide = () => p.evaluate(() => new Promise((ok) => { let n = 0; const t0 = performance.now(); const f = () => { n++; const t = performance.now() - t0; t > 2200 ? ok(Math.round((n * 1000) / t)) : requestAnimationFrame(f); }; requestAnimationFrame(f); }));
const o = {}; for (const q of ["calle", "setenta-y-cinco", "diez-dias", "la-consulta", "medianoche"]) { await p.evaluate((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top + (id === "calle" ? 0 : Math.max(0, (r.height - innerHeight) / 2)), behavior: "instant" }); }, q); await p.waitForTimeout(1500); o[q] = await mide(); }
console.log(`${w}x${h} @${dpr}`, JSON.stringify(o), "llamadas", await p.evaluate("window.casa.llamadas()")); await b.close();
