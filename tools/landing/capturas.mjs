// Capturas de la portada en cada parada. node tools/landing/capturas.mjs <carpeta> [ancho] [alto] [paradas,separadas,por,comas] [dpr] [con partida empezada: 1]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, w = "1440", h = "900", cuales = "calle,setenta-y-cinco,diez-dias,la-consulta,codigo-cuervo,medianoche,retos", dpr = "1", avance] = process.argv.slice(2);
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }), c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }), p = await c.newPage();
await p.routeWebSocket(/localhost:5190/, () => {}); p.on("pageerror", (e) => console.log("ERROR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("CONSOLA", m.text().slice(0, 400)));
if (avance) await p.addInitScript(() => { const g = (k, v) => localStorage.setItem(k, JSON.stringify(v)); g("75centavos.save.v1", { version: 1, done: 30, introSeen: true }); g("eternal.diez-dias.v1", { version: 1, done: 12, introSeen: true, finished: true }); g("eternal.la-consulta.v1", { version: 1, done: 4, introSeen: true }); g("eternal.tazas.v1", ["75-centavos", "diez-dias"]); });
await p.goto("http://localhost:5190/"); await p.waitForFunction("window.casa?.lista()", null, { timeout: 25000 }); await p.waitForTimeout(900);
for (const q of cuales.split(",")) {
  await p.evaluate((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); window.scrollTo({ top: scrollY + r.top + (id === "calle" ? 0 : Math.max(0, (r.height - innerHeight) / 2)), behavior: "instant" }); }, q); await p.waitForTimeout(q === "calle" ? 700 : 1900);
  await p.screenshot({ path: `${dir}/l-${q}.jpg`, type: "jpeg", quality: 84 }); console.log(q, Math.round(await p.evaluate("window.casa.fps()")), "fps");
}
await b.close();
