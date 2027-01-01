// Clip de Diez días: juega la primera misión con pausas de persona. node tools/landing/clip-dias.mjs <carpeta> ; imprime los tiempos para elegir los trozos.
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import { writeFileSync } from "node:fs";
import { graba } from "./graba.mjs";
const [dir] = process.argv.slice(2), b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.routeWebSocket(/localhost:5190/, () => {}); await p.goto("http://localhost:5190/diez-dias/"); await p.waitForFunction("window.J"); await p.waitForTimeout(2500);
const g = await graba(p, dir), di = (t) => console.log(g.ahora().toFixed(1).padStart(5), t); await p.waitForTimeout(1500); await p.click(".portada .boton"); let ult = "";
while (g.ahora() < 70) {
  const s = await p.evaluate(() => { const v = (q) => [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); return { flecha: !!v(".dialogo") && !!v(".di-s"), t: v(".di-t")?.textContent ?? "", pc: J.trabajando && J.donde === "pc" && !J.o.cam.viajando, n: J.n }; });
  if (s.n > 0) { di("fin"); await p.waitForTimeout(900); break; }
  if (s.flecha && s.t !== ult) { ult = s.t; di(s.t.slice(0, 60)); await p.waitForTimeout(900); await p.keyboard.press("Space"); }
  else if (s.pc) { di("PC"); await p.waitForTimeout(500); const cod = await p.evaluate(() => J.mision.hints.at(-1)); const ed = p.locator(".cm-content").first(); await ed.click(); await p.keyboard.press("Meta+A"); await p.keyboard.press("Backspace"); di("escribe"); await p.keyboard.type(cod.split("\n").map((x) => x.trimStart()).join("\n"), { delay: 24 }); di("escrito"); await p.waitForTimeout(400); await p.click(".b95.corre"); di("correr"); await p.waitForFunction("!J.trabajando", null, { timeout: 9000 }); di("resuelta"); }
  else await p.waitForTimeout(60);
}
await g.para(); writeFileSync(`${dir}/tiempos.json`, JSON.stringify(g.cuadros)); console.log(g.cuadros.length, "cuadros"); await b.close();
