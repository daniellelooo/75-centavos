// Mide el sonido sin altavoces: lo dibuja en un OfflineAudioContext y da pico y nivel medio en dBFS.
// node tools/maqueta/sonido.mjs [voces]   (sin argumento mide todo)
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const b = await chromium.launch({ channel: "chrome" }), p = await b.newPage();
await p.routeWebSocket(/./, () => {}); p.on("pageerror", (e) => console.log("ERROR", e.message));
await p.goto("http://localhost:5190/tools/maqueta/figuras.html?quien=sam");
const res = await p.evaluate(async (solo) => {
  let ctx, beats = []; const real = window.setInterval; window.setInterval = (f) => (beats.push(f), 0);
  window.AudioContext = function () { return ctx; };
  let k = 0;
  const run = async (len, act, phase, calls, only) => {
    ctx = new OfflineAudioContext(1, 32000 * len, 32000); beats = [];
    const m = await import(`/src/maqueta/audio/sound.ts?prueba=${k++}`); m.ambiente(act, phase); 
    const jobs = [...(calls ?? [])]; 
    for (let t = 0.25; t < len; t += 0.25) ctx.suspend(t).then(() => { if (!only) beats.forEach((f) => f()); void ctx.resume(); });
    for (const [t, f] of jobs) ctx.suspend(t + 0.0101).then(() => { f(m.snd, m); void ctx.resume(); });
    m.startAudio(); const d = (await ctx.startRendering()).getChannelData(0); return d;
  };
  const db = (x) => (20 * Math.log10(Math.max(x, 1e-6))).toFixed(1), st = (d, a = 0, z = d.length) => { let pk = 0, s = 0; for (let i = a; i < z; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; s += v * v; } return `pico ${db(pk)}  medio ${db(Math.sqrt(s / (z - a)))}`; };
  const out = [];
  for (const act of [1, 2, 3, 4, 5, 6]) for (const ph of ["dia", "noche", "mapa"]) { if (solo === "voces") continue; const a = 32000 * 6; out.push(`acto ${act} ${ph.padEnd(5)} todo: ${st(await run(22, act, ph), a)}   sin música: ${st(await run(12, act, ph, [], true), a)}`); }
  // efectos sobre el ambiente más fuerte (acto 5): el pico real que vería la salida
  const names = ["paso", "tecla", "papel", "silla", "mal", "bien", "matriz", "chincheta", "timbre", "alarma", "puerta", "giro", "gato"];
  if (solo !== "voces") for (const n of names) out.push(`${n.padEnd(10)} ${st(await run(7, 5, "noche", [[4, (s) => s[n]()]], true), 32000 * 4, 32000 * 5)}`);
  for (const w of ["sam", "ruth", "kessler"]) out.push(`voz ${w.padEnd(8)} ${st(await run(7, 4, "dia", [...Array(20)].map((_, i) => [4 + i * 0.05, (s) => s.voz(w)]), true), 32000 * 4, 32000 * 5)}`);
  out.push(`todo a la vez ${st(await run(7, 5, "noche", [[4, (s) => { for (const n of names) s[n](); s.voz("kessler"); }]]), 32000 * 4)}`);
  const c = await run(12, 1, "dia", [[6, (_, m) => m.ambiente(5, "noche")]]); const jump = (a, z) => { let j = 0; for (let i = a * 32000 + 1; i < z * 32000; i++) j = Math.max(j, Math.abs(c[i] - c[i - 1])); return j.toFixed(3); }; out.push(`cambio 1 dia -> 5 noche en 6 s: salto máximo entre muestras 5-6 s ${jump(5, 6)}, 6-7 s ${jump(6, 7)}, 11-12 s ${jump(11, 12)}, ${st(c)}`);
  const mu = await run(8, 5, "noche", [[4, (_, m) => m.setMuted(true)]]); out.push(`silenciado ${st(mu, 32000 * 6)}`); window.setInterval = real; return out;
}, process.argv[2] ?? "");
console.log(res.join("\n")); await b.close();
