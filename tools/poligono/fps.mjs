// Cuadros por segundo sin tope, en los cuartos pesados y en los momentos pesados (hablar, programar, los voladores).
// node tools/poligono/fps.mjs [ancho=1440] [alto=900] [dpr=2] [vueltas=2]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [w = "1440", h = "900", dpr = "2", vueltas = "2"] = process.argv.slice(2), b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio", "--disable-frame-rate-limit", "--disable-gpu-vsync"] });
try {
  const c = await b.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }), p = await c.newPage(); await p.routeWebSocket(/localhost:5190/, () => {}); await p.addInitScript(() => { try { sessionStorage.setItem("eternal.poligono.marca", "1"); } catch { /* nada */ } });
  const mide = () => p.evaluate(() => new Promise((ok) => { const L = []; let a = performance.now(); const t = a, f = () => { const q = performance.now(); L.push(q - a); a = q; if (q - t < 2500) requestAnimationFrame(f); else { L.sort((x, y) => x - y); ok([Math.round(L.length / ((q - t) / 1000)), L[Math.floor(L.length * 0.99)], L[L.length - 1]]); } }; requestAnimationFrame(f); }));
  const S = [["computo", "mn1", -0.4, 1.5, -2.4], ["pasillo", "mn4", 1.4, 0.2, 1.5], ["archivo", "mn3", 0.6, 1.2, -2.4], ["hall", "mn5", 0.4, 1.4, -2.6], ["oficinas", "mn7", 0, 1.2, -2.6], ["piso4", "mn9", 1.2, 1.4, 2.2], ["boveda", "mn10", -1, 0.8, 2.6], ["azotea", "final", 0.6, 0.4, 3.1]], T = {};
  for (let v = 0; v < +vueltas; v++) for (const [s, e, x, z, r] of S) {
    await p.goto(`http://localhost:5190/medianoche/?sala=${s}&etapa=${e}&x=${x}&z=${z}&r=${r}`); await p.waitForFunction("window.J?.modo === 'libre'", null, { timeout: 90000 }); await p.waitForTimeout(1200); (T[s] ??= []).push(await mide());
    if (s === "hall") { await p.evaluate(() => { void J.di([["camilo", "Una línea larga para medir mientras alguien habla y la cámara está cerca de la cara.", "alegre"]]); }); await p.waitForTimeout(900); (T["hall, hablando"] ??= []).push(await mide()); }
    if (s === "azotea") { await p.evaluate(() => { J.sala.datos.vol = 2.4; }); await p.waitForTimeout(1500); (T["azotea, con voladores"] ??= []).push(await mide()); }
    if (s === "computo") { await p.evaluate(() => { for (const q of ["pase", "hoja"]) J.apunta(q); void J.mision("mn1"); }); for (let i = 0; i < 40 && !(await p.evaluate(() => !!document.querySelector(".taller:not(.oculto)"))); i++) { await p.keyboard.press("Space"); await p.waitForTimeout(120); } await p.waitForTimeout(900); (T["computo, programando"] ??= []).push(await mide()); }
  }
  console.log(`${w}x${h} dpr ${dpr}, carga del equipo: ${(await import("node:os")).loadavg().map((x) => x.toFixed(0)).join(" ")}`); for (const [s, L] of Object.entries(T)) console.log(s.padEnd(24), L.map(([f, n, m]) => `${String(f).padStart(4)} fps (99 % en ${n.toFixed(1)} ms, peor ${m.toFixed(0)} ms)`).join("   "));
} finally { await b.close(); }
