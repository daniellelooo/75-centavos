// Juega solo la maqueta y saca capturas: node tools/maqueta/play.mjs <carpeta> <desde> <hasta> [cada_s] [lento]
// p. ej. node tools/maqueta/play.mjs /tmp/x m1 m5 1.5   (bloquea la recarga de Vite: se puede editar a la vez)
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, from = "m1", to = from, every = "2", slow] = process.argv.slice(2);
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.routeWebSocket(/./, () => {});
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
await p.goto(`http://localhost:5190/maqueta/?auto=1&m=${from}&intro=1${slow ? "" : "&prisa=1"}${process.env.PRACTICA ? "&practica=1" : ""}`);
process.on("SIGTERM", () => { console.log("cortada", errs); process.exit(1); });
const n = (s) => +s.slice(1), end = n(to), t0 = Date.now(); let i = 0, last = "", since = Date.now(), min = 99;
for (;;) {
  await p.waitForTimeout(+every * 1000);
  const s = await p.evaluate(() => ({ done: window.maqueta?.done ?? -1, phase: window.maqueta?.phase ?? "" }));
  if (+every > 0) await p.screenshot({ path: `${dir}/${String(i++).padStart(3, "0")}-${s.phase || "x"}.jpg`, type: "jpeg", quality: 70 });
  if (errs.some((e) => /Uncaught|undefined|not a function/.test(e))) { console.log("ERROR en", s.phase); break; }
  if (s.phase !== last) { console.log(((Date.now() - t0) / 1000).toFixed(0) + "s", s.phase); last = s.phase; since = Date.now(); }
  if (s.phase === "fin" || n(s.phase || "m0") > end || Date.now() - since > (slow ? 400000 : 190000)) { console.log("fin en", s.phase, "resueltas", s.done, Date.now() - since > 189000 ? "ATASCADA" : ""); break; }
}
const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(Math.round(n / 1.5)); }; requestAnimationFrame(f); }));
console.log("fps", fps, "errores", [...new Set(errs)]); await b.close();
