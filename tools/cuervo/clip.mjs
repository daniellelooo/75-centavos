// El clip de la portada: se abre el libro, Tilly trae un mensaje, se escribe la función y la máquina lo lee. En la portada se
// ve a 640 de ancho, así que aquí la letra de los diálogos va más grande que en el juego.
// node tools/cuervo/clip.mjs graba <carpeta>      juega la misión 4 y guarda los cuadros con sus tiempos
// node tools/cuervo/clip.mjs corta <carpeta> '[[desde,hasta,velocidad,[x,y,ancho,alto]],...]' [salida.mp4] [crf]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { corta, graba } from "../landing/graba.mjs";
const [que, dir, trozos, salida, crf] = process.argv.slice(2);
if (que === "corta") { corta(JSON.parse(readFileSync(`${dir}/tiempos.json`, "utf8")), dir, JSON.parse(trozos), salida ?? "public/clips/codigo-cuervo.mp4", { crf: Number(crf ?? 27) }); process.exit(0); }
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), url = "http://localhost:5190/codigo-cuervo/?prisa=0.7";
await p.routeWebSocket(/localhost:5190/, () => {}); await p.goto(url); await p.waitForFunction("window.J", null, { timeout: 120000 });
await p.evaluate(() => { const J = window.J, D = J.S.data; D.done = 3; D.introSeen = true; D.actIntro = 1; D.extra = { ...(D.extra ?? {}), paso: "mapas", vueltas: "1", hechos: "palomas" }; J.S.write(); }); await p.goto(url); await p.waitForFunction("window.J", null, { timeout: 120000 });
await p.evaluate(() => { const J = window.J; J.L.cabeza = 0; J.ui.tapas.style.display = "none"; document.querySelector(".portada").style.opacity = "0"; J.ui.raiz.append(Object.assign(document.createElement("style"), { textContent: ".tira .sig { display: none; } .tira p { font-size: 35px !important; } .pest { font-size: 23px !important; } .tira { padding-top: 36px !important; }" })); }); await p.waitForTimeout(3500);
const g = await graba(p, dir), di = (t) => console.log(g.ahora().toFixed(1).padStart(5), t); await p.waitForTimeout(900); di("abre"); await p.evaluate(() => document.querySelector(".portada .rojo").click()); let ult = "", ya = false;
while (g.ahora() < 120) {
  const s = await p.evaluate(() => ({ fase: window.J.fase, t: document.querySelector(".tira.ve p")?.textContent ?? "", ok: window.J.cu.resuelto, pista: window.J.pista }));
  if (s.fase === "codigo" && !ya) { ya = true; di("máquina"); await p.waitForTimeout(600); const c = s.pista.solucion; await p.click('.cuad .bt:has-text("Entendido")', { timeout: 3000 }).catch(() => {}); await p.evaluate(() => window.J.cu.ed.pon("")); const ed = p.locator(".cm-content").first(); await ed.click(); di("escribe"); await p.evaluate((c) => new Promise((ok) => { let i = 0; const f = () => { i = Math.min(c.length, i + 3); window.J.cu.ed.pon(c.slice(0, i)); if (i < c.length) requestAnimationFrame(f); else ok(); }; f(); }), c); di("escrito"); await p.waitForTimeout(700); await p.click(".cuad .corre"); di("probar"); await p.waitForFunction("window.J.cu.resuelto", null, { timeout: 40000 }); di("resuelta"); await p.waitForTimeout(1500); await p.click(".cuad .sigue"); di("seguir"); continue; }
  if (s.fase === "dialogo" && s.t && s.t !== ult) { ult = s.t; di(s.t.slice(0, 70)); await p.waitForTimeout(2600); if (/Como siempre/.test(s.t)) break; for (let i = 0; i < 4; i++) { await p.keyboard.press("Space"); await p.waitForTimeout(260); if (await p.evaluate((t) => document.querySelector(".tira.ve p")?.textContent !== t, s.t)) break; } continue; }
  await p.waitForTimeout(60);
}
await p.waitForTimeout(400); await g.para(); writeFileSync(`${dir}/tiempos.json`, JSON.stringify(g.cuadros)); console.log(g.cuadros.length, "cuadros"); await b.close();
