// Clip de 75 Centavos para la portada: Sam se sienta, escribe la resta, la balanza marca 0.75 y la llamada cruza el océano.
//   node tools/landing/clip-75.mjs <carpeta> graba           graba las dos tomas cuadro por cuadro e imprime los tiempos
//   node tools/landing/clip-75.mjs <carpeta> corta [salida]  une los trozos de TROZOS en public/clips/75-centavos.mp4
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { abre } from "../videos/camara.mjs";
const [dir, modo = "graba", salida = "public/clips/75-centavos.mp4"] = process.argv.slice(2), RUTA = process.env.RUTA ?? "/maqueta/", FPS = 30; mkdirSync(dir, { recursive: true });
// [toma, desde, hasta, velocidad, recorte [x, y, ancho, alto]]; los nombres salen de las marcas que imprime «graba» y admiten «+0.4»
const TROZOS = JSON.parse(process.env.TROZOS ?? "null") ?? [
  ["a", "sienta+0.15", "sienta+2.1", 1.3], ["a", "teclea+0.05", "resuelto+0.95", 2.1, [18, 86, 960, 540]], ["a", "balanza+0.75", "balanza+4.05", 1.5],
  ["a", "balanza+4.3", "balanza+5.65", 1, [95, 82, 1120, 630]], ["b", "oceano+0.45", "oceano+2.55", 1.15]];

if (modo === "graba") {
  const SOLO = process.env.SOLO ?? "ab", marcas = SOLO === "ab" ? { a: {}, b: {} } : { ...JSON.parse(readFileSync(`${dir}/marcas.json`, "utf8")), [SOLO]: {} }, mudo = { mudo: true }, LIMPIO = ".objetivo,.aviso,.etiqueta,.rumbo,.tr-hoja,.tr-reloj,.tr-cinta,.papeles,.teclas,.tarjeta,.saltar{opacity:0!important}",
    // en la portada el clip mide 640 de ancho: en el cristal solo queda el código, con letra que se lea a ese tamaño
    LETRA = ".taller :is(.tarea,.cargado,.mandos button:not(.run),.cm-gutters),.taller .salida>:not(.log){display:none!important}.cristal .taller{padding:54px 44px 40px!important;gap:22px!important}.cristal .cm-editor{font-size:28px!important}.cristal .run{font-size:28px!important;outline:0!important}.cristal .salida{font-size:44px!important;min-height:1.6em!important}";
  const m = (t, n) => { marcas[t][n] = +(c.cuadros / FPS).toFixed(2); console.log(t, n, marcas[t][n]); }; let c;
  // --- a: la misión del descuadre
  if (SOLO.includes("a")) { c = await abre({ ancho: 1280, alto: 720, dpr: 1, fps: FPS, dir, calidad: 96 }); await c.ve(`${RUTA}?m=m2&en=codigo&fijo=1`); await c.p.addStyleTag({ content: LIMPIO + LETRA }); await c.p.waitForFunction(() => window.maqueta?.options?.includes("terminal"), null, { timeout: 60000 }); await c.p.waitForTimeout(2500);
  await c.empieza("a"); await c.corre(0.4); m("a", "sienta"); await c.p.evaluate(() => void window.maqueta.goTo("terminal")); await c.hasta(() => !!document.querySelector(".cristal.on"), null, 12); await c.corre(0.5); m("a", "terminal");
  await c.p.evaluate(() => { document.querySelector(".cm-content").focus(); }); await c.p.keyboard.press("Meta+A"); await c.p.keyboard.press("Backspace"); await c.corre(0.35); m("a", "teclea");
  await c.escribe("let diferencia = facturado - pagado;\nconsole.log(diferencia);", 0.05); await c.corre(0.3); m("a", "ejecuta"); await c.p.keyboard.press("Control+Enter"); await c.hasta(() => !!document.querySelector(".cristal.resuelto"), null, 12); m("a", "resuelto"); await c.corre(1.1); await c.p.evaluate(() => document.querySelector(".taller .run").click()); m("a", "balanza"); await c.corre(8.5); await c.corta(); console.log(c.errores); await c.cierra(); }
  // --- b: el rastreo del primer acto, hasta que la llamada cruza el océano
  if (SOLO.includes("b")) { const save = JSON.stringify({ version: 1, done: 5, briefed: false, picked: false, drafts: {}, hintsUsed: {}, attempts: {}, review: {}, introSeen: true, actIntro: 1, actComplete: false, training: {}, playMs: 0, cierres: 0, vistas: ["deduccion1"] });
  c = await abre({ ancho: 1280, alto: 720, dpr: 1, fps: FPS, dir, calidad: 96, antes: `if(!localStorage.getItem("75centavos.save.v1"))localStorage.setItem("75centavos.save.v1", ${JSON.stringify(save)})` }); await c.ve(`${RUTA}?fijo=1`); await c.p.addStyleTag({ content: LIMPIO }); await c.p.waitForSelector(".portada button[data-r=seguir]", { timeout: 60000 }); await c.p.click(".portada button[data-r=seguir]");
  let hoja = 0, graba = false; for (let i = 0; i < 900; i++) {
    const s = await c.p.evaluate(async () => { const { TRACES } = await import("/src/game/trace.ts"), h = document.querySelector(".tr-hoja:last-of-type h3"), t = document.querySelector(".tarjeta"), q = h && TRACES[1].questions.find((x) => x.ask === h.textContent); return { carta: !!t && !t.hidden, n: q ? TRACES[1].questions.indexOf(q) + 1 : 0, r: q?.answer }; });
    if (s.carta) { if (graba && hoja === 4) break; await c.p.keyboard.press("Space"); }
    if (s.n === 4 && !graba) { graba = true; await c.empieza("b"); }
    if (s.n > hoja) { await (graba ? c.corre(0.5) : c.p.waitForTimeout(600)); await c.p.evaluate((n) => document.querySelector(`.tr-hoja:last-of-type [data-i="${n}"]`)?.click(), s.r); hoja = s.n; if (graba) m("b", "oceano"); }
    await (graba ? c.corre(0.1) : c.p.waitForTimeout(100)); if (graba && c.cuadros > FPS * 14) break;
  }
  await c.corta(); console.log(c.errores); await c.cierra(); }
  writeFileSync(`${dir}/marcas.json`, JSON.stringify(marcas)); console.log(JSON.stringify(marcas));
} else {
  const marcas = JSON.parse(readFileSync(`${dir}/marcas.json`, "utf8")), seg = (t, x) => (typeof x === "number" ? x : (() => { const [n, d = "0"] = x.split("+"); return marcas[t][n] + +d; })()); let total = 0;
  const tr = TROZOS.map(([t, a, z, v = 1, r]) => ({ t, a: seg(t, a), z: seg(t, z), v, r })), fl = tr.map(({ a, z, v, r }, i) => { total += (z - a) / v; return `[${i}]trim=${a}:${z},setpts=(PTS-STARTPTS)/${v},fps=${FPS}${r ? `,crop=${r[2]}:${r[3]}:${r[0]}:${r[1]}` : ""},scale=960:540:flags=lanczos,setsar=1[t${i}]`; });
  execFileSync("ffmpeg", ["-v", "error", "-y", ...tr.flatMap(({ t }) => ["-i", `${dir}/${t}.mp4`]), "-filter_complex", fl.join(";") + ";" + tr.map((_, i) => `[t${i}]`).join("") + `concat=n=${tr.length}:v=1:a=0,format=yuv420p[v]`, "-map", "[v]", "-c:v", "libx264", "-preset", "veryslow", "-crf", process.env.CRF ?? "24", "-movflags", "+faststart", "-an", salida]);
  console.log(salida, total.toFixed(1) + " s", Math.round(statSync(salida).size / 1024) + " KB");
}
