// Capturas de Retos y Perfil, en escritorio y teléfono. node tools/landing/paginas.mjs <carpeta> [retos|reto|perfil|todo]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, cual = "todo"] = process.argv.slice(2), b = await chromium.launch({ channel: "chrome" });
const abre = async (w, h, url, avance = true) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 600, hasTouch: w < 600 }), p = await c.newPage(); await p.routeWebSocket(/localhost:5190/, () => {}); p.on("pageerror", (e) => console.log("ERROR", url, e.message)); p.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && console.log("CONSOLA", m.text().slice(0, 300)));
  if (avance) await p.addInitScript(() => { const g = (k, v) => localStorage.setItem(k, JSON.stringify(v)); g("eternal.retos.v1", { resueltos: { fahrenheit: 1, "es-par": 1, "mayor-de-tres": 1, fizzbuzz: 1, "suma-hasta": 1, maximo: 1 }, codigo: {} }); g("75centavos.save.v1", { version: 1, done: 30, introSeen: true, playMs: 21e6 }); g("eternal.diez-dias.v1", { version: 1, done: 12, introSeen: true, finished: true, playMs: 4.1e6 }); g("eternal.la-consulta.v1", { version: 1, done: 4, introSeen: true, playMs: 1.2e6 }); g("eternal.tazas.v1", ["75-centavos", "diez-dias"]); });
  await p.goto("http://localhost:5190" + url); await p.waitForTimeout(900); const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ancho > 0) console.log("SE SALE", url, w, ancho); return p;
};
const foto = (p, n, full = true) => p.screenshot({ path: `${dir}/p-${n}.jpg`, type: "jpeg", quality: 80, fullPage: full });
const T = {
  retos: async () => { await foto(await abre(1440, 900, "/retos/"), "retos"); await foto(await abre(390, 844, "/retos/", false), "retos-m"); },
  reto: async () => {
    const p = await abre(1440, 900, "/retos/#/palindromo"); await p.click("[data-pista]"); await p.click("[data-run]"); await p.waitForTimeout(900); await foto(p, "reto-mal", false);
    const q = await abre(1440, 900, "/retos/#/romanos"); await q.evaluate(() => 0); await q.click(".cm-content"); await q.keyboard.press("Meta+A"); await q.keyboard.type("function aRomano(n) {\nreturn n", { delay: 0 }); await q.click("[data-run]"); await q.waitForTimeout(900); await foto(q, "reto-3", false); await foto(await abre(390, 844, "/retos/#/fizzbuzz"), "reto-m");
  },
  perfil: async () => { await foto(await abre(1440, 900, "/perfil/"), "perfil"); await foto(await abre(1440, 900, "/perfil/", false), "perfil-nuevo"); await foto(await abre(390, 844, "/perfil/"), "perfil-m"); },
};
await Promise.all((cual === "todo" ? Object.keys(T) : [cual]).map((k) => T[k]())); await b.close(); console.log("listo");
