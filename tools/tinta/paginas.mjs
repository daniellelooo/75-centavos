// Fotografía cada página de viñetas ya completa, y cada página que se toca: para revisar el tebeo entero de un vistazo.
// node tools/tinta/paginas.mjs <salida.jpg> <desde> <hasta> [columnas] [ritmo]     (en vez de <desde>, pasos sueltos con comas; junta todas en una hoja de contactos)
// LETRA=1.28 la misma vuelta con la letra enorme; ANCHO y ALTO, otra ventana
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [out, from, to = from, cols = "3", pace = "4"] = process.argv.slice(2), W = +(process.env.ANCHO ?? 1440), H = +(process.env.ALTO ?? 810);
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: W, height: H } }); await p.routeWebSocket(/./, () => {});
const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); process.on("SIGTERM", () => process.exit(1));
await p.addInitScript((LETRA) => localStorage.setItem("eternal.tinta.ajustes.v1", JSON.stringify({ speed: "ya", size: +LETRA })), process.env.LETRA ?? 1);
const shots = [], snap = async (n) => { shots.push([n, (await p.screenshot({ type: "jpeg", quality: 84 })).toString("base64")]); }; const t0 = Date.now();
for (const [a, z] of from.includes(",") ? from.split(",").map((s) => [s, s]) : [[from, to]]) {
let pages = 0, key = ""; await p.goto(`${process.env.BASE ?? "http://localhost:5190"}/la-consulta/?auto=1&paso=${a}&hasta=${z}&ritmo=${pace}`);
while (Date.now() - t0 < +(process.env.TOPE ?? 54) * 1000 && shots.length < 40) {
  const s = await p.evaluate(() => ({ ...window.tinta })).catch(() => null); if (!s) continue; const k = `${s.step}/${s.phase}`;
  if (s.pages > pages) { pages = s.pages; await p.waitForTimeout(430); await snap(k); } else if (k !== key && !["historia", "inicio", "ejecutando", "mal"].includes(s.phase)) { key = k; await p.waitForTimeout(900); await snap(k); } else if (s.done || errs.length) break; key = k; await p.waitForTimeout(40);
}
}
const q = await b.newPage({ viewport: { width: 1800, height: 900 } }); await q.setContent(`<body style="margin:0;background:#222;font:15px monospace;color:#fff"><div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px">${shots.map(([n, d], i) => `<div><img style="width:100%;display:block" src="data:image/jpeg;base64,${d}">${i + 1} ${n}</div>`).join("")}</div>`); await q.waitForTimeout(300);
await q.screenshot({ path: out, type: "jpeg", quality: 82, fullPage: true }); console.log(shots.length, "páginas ·", ((Date.now() - t0) / 1000).toFixed(0), "s · errores", JSON.stringify([...new Set(errs)])); await b.close();
