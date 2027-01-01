// Fotos de «El caso del día» a mitad y al final. node tools/landing/caso.mjs <carpeta> [n]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs"; import { mkdirSync } from "node:fs";
const [dir, n = ""] = process.argv.slice(2); mkdirSync(dir, { recursive: true }); const b = await chromium.launch({ channel: "chrome" });
await Promise.all([[1440, 900, 1, "c"], [390, 844, 2, "m"]].map(async ([width, height, deviceScaleFactor, k]) => {
  const c = await b.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: k === "m", isMobile: k === "m" }), p = await c.newPage(); p.on("pageerror", (e) => console.log("ERROR", k, e.message)); p.on("console", (m) => m.type() === "error" && !/clerk|WebSocket/i.test(m.text()) && console.log("consola", k, m.text().slice(0, 160))); await p.routeWebSocket(/localhost:5190/, () => {});
  await p.goto("http://localhost:5190/caso/" + (n ? "?n=" + n : "")); await p.waitForSelector("#recibos:not([hidden])"); await p.waitForTimeout(700); await p.screenshot({ path: `${dir}/c1-${k}.png` });
  const L = p.locator(".linea > button"); await L.nth(1).click(); await p.click(".pregunta"); await L.nth(0).click(); await p.click(".acusa"); await L.nth(2).click(); await p.waitForTimeout(600); await p.screenshot({ path: `${dir}/c2-${k}.png`, fullPage: k === "m" });
  const total = await L.count(); for (let i = 1; i < total && !(await p.locator(".fin").count()); i++) { if (await p.locator(".linea").nth(i).evaluate((e) => e.classList.contains("libre"))) continue; if (!(await p.locator(".linea").nth(i).evaluate((e) => e.classList.contains("sel")))) await L.nth(i).click(); await p.click(".acusa"); }
  await p.waitForTimeout(900); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); await p.screenshot({ path: `${dir}/c3-${k}.png`, fullPage: true }); console.log(k, "ancho", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
}));
await b.close();
