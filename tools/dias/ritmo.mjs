// Graba la primera misión a velocidad real, jugada con pausas de persona, para revisar ritmo y animaciones.
// node tools/dias/ritmo.mjs <carpeta> [misión=1]
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, m = "1"] = process.argv.slice(2), n = +m - 1; const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }), c = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir, size: { width: 1280, height: 720 } } }), p = await c.newPage(), T = Date.now(), di = (t) => console.log(((Date.now() - T) / 1000).toFixed(1).padStart(5), t);
await p.routeWebSocket(/localhost:5190/, () => {}); p.on("pageerror", (e) => di("ERROR " + e.message)); if (n) await p.addInitScript((k) => { if (window === top) localStorage.setItem("eternal.diez-dias.v1", JSON.stringify({ version: 1, done: k, briefed: false, introSeen: true, actIntro: 3, finished: false, drafts: {}, hintsUsed: {}, attempts: {}, playMs: 0, extra: {} })); }, n);
await p.goto("http://localhost:5190/diez-dias/"); await p.waitForFunction("window.J"); await p.waitForTimeout(3200); di("empieza"); await p.click(".portada .boton"); let ult = "";
while (Date.now() - T < 105000) {
  const s = await p.evaluate(() => { const v = (q) => [...document.querySelectorAll(q)].find((x) => x.getClientRects().length); return { dia: !!v(".dia"), flecha: !!v(".dialogo") && !!v(".di-s"), t: v(".di-t")?.textContent ?? "", pc: J.trabajando && J.donde === "pc" && !J.o.cam.viajando, n: J.n, tab: !!v(".tablero") }; });
  if (s.n > n || s.tab) { di("fin"); await p.waitForTimeout(1500); break; }
  if (s.flecha && s.t !== ult) { ult = s.t; di(s.t.slice(0, 70)); await p.waitForTimeout(500 + s.t.length * 9); await p.keyboard.press("Space"); }
  else if (s.pc) { di("en el PC"); await p.waitForTimeout(700); await p.click("text=Lupa"); const r = await p.locator(".nav-p").first().boundingBox(); await p.mouse.move(r.x + r.width * 0.5, r.y + 60, { steps: 12 }); await p.mouse.move(r.x + r.width * 0.5, r.y + 128, { steps: 16 }); await p.waitForTimeout(700); await p.click("text=Lupa"); await p.evaluate(() => J.pc.editor.pon(J.mision.hints.at(-1))); await p.waitForTimeout(500); await p.click(".b95.corre"); di("correr"); await p.waitForFunction("!J.trabajando", null, { timeout: 8000 }); di("resuelta"); }
  else await p.waitForTimeout(90);
}
await c.close(); console.log(await p.video().path()); await b.close();
