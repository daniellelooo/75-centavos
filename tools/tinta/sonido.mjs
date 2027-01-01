// Mide el sonido de La consulta sin altavoces: pico y nivel medio en dBFS de cada tema, efecto, voz y ambiente.
// node tools/tinta/sonido.mjs [carpeta]   (con carpeta, además guarda cada tema en WAV)
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const dir = process.argv[2]; if (dir) mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true }), p = await b.newPage(); await p.routeWebSocket(/./, () => {}); p.on("pageerror", (e) => console.log("ERROR", e.message)); p.on("console", (m) => m.type() === "error" && console.log("consola", m.text()));
await p.goto("http://localhost:5190/tools/tinta/lamina.html?que=uno&n=nora");
const r = await p.evaluate(async (wav) => {
  const S = await import("/src/tinta/sound.ts"), E = await import("/src/tinta/sound/effects.ts"), R = 44100, out = [], files = {};
  const run = async (len, f) => { const ac = new OfflineAudioContext(2, R * len, R), w = S.wire(ac); f(w, ac); return ac.startRendering(); };
  const db = (x) => (20 * Math.log10(Math.max(x, 1e-6))).toFixed(1).padStart(6), stat = (buf, a = 0) => { const d = buf.getChannelData(0); let pk = 0, s = 0, n = 0, low = 0, lp = 0; for (let i = Math.round(a * R); i < d.length; i++) { const v = d[i]; pk = Math.max(pk, Math.abs(v)); s += v * v; lp += (v - lp) * 0.042; low += (v - lp) ** 2; n++; } return `pico ${db(pk)}  medio ${db(Math.sqrt(s / n))}  medios ${db(Math.sqrt(low / n))}`; };
  for (const n of ["portada", "noche71", "uno", "dos", "tres", "enero", "careo"]) for (const soft of [false, true]) { if (soft && ["portada", "careo"].includes(n)) continue; const t = performance.now(), buf = await run(30, (w) => { w.band.start(n, 0.1); w.band.soft = soft; w.band.fill(29.5); }); out.push(`tema ${n.padEnd(9)}${soft ? "suave" : "     "} ${stat(buf, 1)}  (${Math.round(performance.now() - t)} ms en dibujar 30 s)`); if (wav && !soft) files[n] = Array.from(buf.getChannelData(0), (v) => Math.round(Math.max(-1, Math.min(1, v)) * 32767)); }
  for (const n of Object.keys(E.FX)) out.push(`efecto ${n.padEnd(11)} ${stat(await run(2.4, (w) => E.FX[n](w.hands, 0.1)))}`);
  for (const n of ["nora", "pat", "fenton", "halston", "ibarra", "hombre"]) out.push(`voz ${n.padEnd(10)} ${stat(await run(1.2, (w) => E.mumble(w.hands, 0.1, n, 4)))}`);
  for (const n of ["sala", "avion", "lluvia", "calle"]) out.push(`ambiente ${n.padEnd(8)} ${stat(await run(6, (w) => E.ambience(w.hands, n, w.amb)), 2)}`);
  const all = await run(12, (w) => { w.band.start("dos", 0.1); w.band.fill(11.5); E.ambience(w.hands, "lluvia", w.amb); let t = 2; for (const n of Object.keys(E.FX)) { E.FX[n](w.hands, t); t += 0.35; } }); out.push(`todo a la vez ${stat(all, 2)}`); return { out, files };
}, !!dir);
console.log(r.out.join("\n")); for (const [n, d] of Object.entries(r.files)) { const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + d.length * 2, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(d.length * 2, 40); writeFileSync(`${dir}/${n}.wav`, Buffer.concat([h, Buffer.from(Int16Array.from(d).buffer)])); }
await b.close();
