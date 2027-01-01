// Juega sola La consulta, de un paso a otro, y avisa de errores y de atascos.
// node tools/tinta/play.mjs <carpeta|-> [desde] [hasta] [cada_s] [parámetros]
//   node tools/tinta/play.mjs - prologo ep-verdad 0 "prisa=1"           la historia entera, a toda prisa y sin capturas
//   node tools/tinta/play.mjs /tmp/x lc1-antes lc2-careo 1.5            con capturas cada segundo y medio, a ritmo normal
//   node tools/tinta/play.mjs /tmp/x lc3 lc3 1 "fallo=1"                una misión con una consulta mal antes de la buena
// Para escribir tecla a tecla, como una persona, está mano.mjs; para cerrar a medias y volver, recarga.mjs.
// Tamaño: ANCHO=1920 ALTO=1080. Otra dirección (una compilación servida aparte): BASE=http://localhost:5196. Los pasos están en src/tinta/story.ts. Bloquea la recarga de Vite: se puede editar a la vez.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir = "-", from = "prologo", to = from, every = "0", extra = ""] = process.argv.slice(2), shots = dir !== "-" && +every > 0; if (shots) mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage({ viewport: { width: +(process.env.ANCHO ?? 1440), height: +(process.env.ALTO ?? 810) } }); await p.routeWebSocket(/./, () => {});
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); process.on("SIGTERM", () => { console.log("cortada", errs); process.exit(1); });
await p.goto(`${process.env.BASE ?? "http://localhost:5190"}/la-consulta/?auto=1&paso=${from}&hasta=${to}${extra ? "&" + extra : ""}`);
const t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(1); let i = 0, last = "", since = Date.now(), low = 99; const trail = [];
for (;;) {
  await p.waitForTimeout(shots ? +every * 1000 : 250); const s = await p.evaluate(() => ({ ...window.tinta, fps: window.tintaFps?.() ?? 0 })).catch(() => ({})); if (s.fps && Date.now() - t0 > 3000) low = Math.min(low, s.fps);
  if (shots) await p.screenshot({ path: `${dir}/${String(i++).padStart(3, "0")}-${s.step ?? "x"}-${s.phase ?? "x"}.jpg`, type: "jpeg", quality: 78 });
  const now = `${s.step}/${s.phase}`; if (now !== last) { trail.push(`${sec()}s ${now}`); last = now; since = Date.now(); }
  if (s.done || errs.some((e) => /Uncaught|undefined|not a function|null/.test(e)) || Date.now() - since > 60000) { console.log(trail.join("\n")); console.log(s.done ? "TERMINADA" : errs.length ? "ERROR" : "ATASCADA", "en", now, "·", sec(), "s · fps mínimo", low); break; }
}
console.log("resueltas", await p.evaluate(() => JSON.parse(localStorage.getItem("eternal.la-consulta.v1") ?? "{}").done), "· errores", JSON.stringify([...new Set(errs)])); await b.close();
