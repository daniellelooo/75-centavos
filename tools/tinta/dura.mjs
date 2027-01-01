// Cuánto dura la historia a ritmo de lectura, sin esperar una hora: el reloj de la página lo adelanta este guion.
// Cada frase se queda 0,5 s más 0,19 s por palabra; las tarjetas van a su velocidad normal. No cuenta lo que tarda la gente en
// escribir las consultas ni en pensar los acertijos: eso lo da aparte, calculado con el largo de cada consulta.
// node tools/tinta/dura.mjs [desde] [hasta]     (BASE=http://localhost:5196 para una compilación)
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [from = "prologo", to = "ep-verdad"] = process.argv.slice(2), b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); process.on("SIGTERM", () => { report("cortada"); process.exit(1); });
const p = await b.newPage({ viewport: { width: 480, height: 270 } }), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); await p.routeWebSocket(/./, () => {});
await p.clock.install({ time: new Date("2027-01-01T10:00:00") }); await p.goto(`${process.env.BASE ?? "http://localhost:5190"}/la-consulta/?auto=1&puntos=1&paso=${from}&hasta=${to}`); await p.clock.pauseAt(new Date("2027-01-01T10:00:04"));
const ACT = (s) => (/^(prologo|a1|lc[1-4](-|$))/.test(s) ? "prólogo y acto 1" : /^(a2|lc[5-8](-|$))/.test(s) ? "acto 2" : /^(a3|lc9|lc1[0-2])/.test(s) ? "acto 3" : "epílogo"), acts = {}, kinds = {}, missions = {}; let t = 0, last = { step: from, phase: "inicio" }; const mmss = (ms) => `${Math.floor(ms / 60000)}:${String(Math.round((ms % 60000) / 1000)).padStart(2, "0")}`;
function report(how) { console.log(how, "en", last.step, "· total", mmss(t)); console.log("por actos", Object.entries(acts).map(([k, v]) => `${k} ${mmss(v)}`).join(" · ")); console.log("por clase", Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${mmss(v)}`).join(" · ")); console.log("errores", JSON.stringify(errs)); }
const real = Date.now(); while (Date.now() - real < 560000) {
  const s = await p.evaluate(() => ({ step: window.tinta?.step ?? "", phase: window.tinta?.phase ?? "", done: window.tinta?.done })); if (s.step) last = s; if (s.done) { report("TERMINADA"); break; }
  const ms = s.phase === "ejecutando" ? 60 : 400; await p.clock.runFor(ms); if (s.phase === "ejecutando") await new Promise((r) => setTimeout(r, 25)); t += ms; acts[ACT(last.step)] = (acts[ACT(last.step)] ?? 0) + ms; kinds[last.phase] = (kinds[last.phase] ?? 0) + ms; if (/^lc\d+$/.test(last.step)) missions[last.step] = (missions[last.step] ?? 0) + ms;
}
await b.close();
