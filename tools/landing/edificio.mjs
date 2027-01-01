// Fotografía el edificio de la portada. Dos salidas: la imagen fija para cuando el equipo no puede con el 3D
// (public/img/portada/edificio.webp, 1920x1080) y la que sale al compartir la página (public/og-eternal-games.jpg, 1200x630).
// node tools/landing/edificio.mjs [fija] [social]   (sin nada, las dos)
import { statSync, writeFileSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const pide = process.argv.slice(2), b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
const ROTULO = `<div id="rotulo"><b>Aprende a programar resolviendo un caso</b><p>Cinco juegos de detectives, cada uno dibujado a su manera. Gratis y en español.</p></div>`;
const ESTILO = `body > *:not(#edificio):not(#rotulo) { visibility: hidden !important; } #edificio { visibility: visible !important; }
#rotulo { position: fixed; z-index: 9; left: 60px; top: 62px; width: 640px; color: #1d1340; } #rotulo b { display: block; width: 560px; font: 400 66px/1.02 "Bungee", sans-serif; } #rotulo p { text-wrap: balance; } #rotulo p { margin: 26px 0 0; width: 560px; font: 700 31px/1.22 "Gabarito Variable", sans-serif; }`;
async function toma(w, h, dpr, salida, tipo, calidad, rotulo) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr }); await p.routeWebSocket(/./, () => {}); p.on("pageerror", (e) => console.log("error", e.message));
  await p.goto("http://localhost:5190/"); await p.addStyleTag({ content: ESTILO }); if (rotulo) await p.evaluate((t) => document.body.insertAdjacentHTML("beforeend", t), ROTULO);
  await p.waitForFunction("window.casa?.lista()", null, { timeout: 25000 }); await p.waitForTimeout(6000);
  const foto = (await p.screenshot({ type: "png" })).toString("base64"), q = await b.newPage();
  const d = await q.evaluate(async ([src, w, h, tipo, k]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, w, h); return c.toDataURL(tipo, k).split(",")[1]; }, [`data:image/png;base64,${foto}`, w, h, tipo, calidad]);
  writeFileSync(salida, Buffer.from(d, "base64")); console.log(salida, Math.round(statSync(salida).size / 1024), "KB"); await p.close(); await q.close();
}
await Promise.all([!pide.length || pide.includes("fija") ? toma(1920, 1080, 1.5, "public/img/portada/edificio.webp", "image/webp", 0.78) : 0, !pide.length || pide.includes("social") ? toma(1200, 630, 2, "public/og-eternal-games.jpg", "image/jpeg", 0.86, true) : 0]); await b.close();
