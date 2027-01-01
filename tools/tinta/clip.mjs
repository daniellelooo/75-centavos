// Clip de la portada del sitio: Fenton pide montones, se teclea GROUP BY y las tarjetas se agrupan. Sale en public/clips/la-consulta.mp4.
// El reloj de la página lo lleva este guion, cuadro a cuadro: el vídeo queda fluido aunque la máquina esté ocupada.
// node tools/tinta/clip.mjs <carpeta de trabajo> [solo]   («solo» vuelve a montar con los cuadros que ya hay)
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import { corta } from "../landing/graba.mjs";
const [dir = "/tmp/clip", solo] = process.argv.slice(2), FPS = 30, Z = 1.5, W = 1280, H = 720;
if (!solo) {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); process.on("SIGTERM", () => process.exit(1));
  const x = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: Z }), p = await x.newPage(); p.on("pageerror", (e) => console.log("error", e.message)); await p.routeWebSocket(/./, () => {});
  const marks = {}, shots = []; let n = 0; await p.clock.install({ time: new Date("2027-01-01T10:00:00") }); await p.goto("http://localhost:5190/la-consulta/?paso=lc7-antes&hasta=lc7"); await p.clock.pauseAt(new Date("2027-01-01T10:00:06"));
  const phase = () => p.evaluate(() => window.tinta?.phase), tick = (ms = 1000 / FPS) => p.clock.runFor(Math.round(ms)), until = async (f, max = 400) => { for (let i = 0; i < max && !(await f()); i++) { await tick(); await new Promise((r) => setTimeout(r, 4)); } };
  const roll = async (s, f) => { for (let i = 0; i < s * FPS; i++) { await f?.(i); await tick(); const file = `${dir}/${String(n).padStart(5, "0")}.jpg`; await p.screenshot({ path: file, type: "jpeg", quality: 94 }); shots.push({ f: file, t: n++ / FPS }); } }, mark = (k) => { marks[k] = +(n / FPS).toFixed(2); console.log(k, marks[k]); };
  const heard = () => p.evaluate(() => document.querySelector("#lectura").textContent), wait = async (n) => { for (let i = 0; i < n; i++) await tick(); };
  await until(async () => (await phase()) === "historia"); await wait(20);
  // hasta la viñeta de Fenton, la última de la página
  for (let k = 0; k < 20 && !/montones/.test(await heard()); k++) { await p.keyboard.press("ArrowRight"); for (let i = 0; i < 24 && !/montones/.test(await heard()); i++) await tick(); }
  mark("fenton"); await roll(2.6); mark("pasa"); await p.keyboard.press("ArrowRight"); await roll(0.9);
  await until(async () => (await phase()) === "escribir"); await wait(34); mark("papel"); await roll(0.3);
  const q = [..."\nGROUP BY ciudad;"]; await p.keyboard.press("Meta+ArrowDown"); await p.keyboard.press("Backspace"); mark("teclea"); await roll(q.length / 12, async (i) => { if (i % 2.5 < 1) { const c = q.shift(); if (c === "\n") await p.keyboard.press("Enter"); else if (c) await p.keyboard.type(c); } }); for (const c of q.splice(0)) await p.keyboard.type(c); await roll(0.4);
  mark("corre"); await p.keyboard.press("Meta+Enter"); await roll(0.6); await until(async () => (await phase()) === "mesa"); mark("mesa"); for (let s = 0; s < 9 && (await phase()) === "mesa"; s++) { await roll(1); mark(`mesa+${s + 1}`); } await roll(0.5);
  writeFileSync(`${dir}/cuadros.json`, JSON.stringify({ shots, marks })); await b.close();
}
const { shots, marks: m } = JSON.parse(readFileSync(`${dir}/cuadros.json`, "utf8")); console.log(shots.length, "cuadros", JSON.stringify(m));
// trozos: [desde, hasta, velocidad, recorte en píxeles del cuadro]. Primero un máster casi sin pérdida y luego dos pasadas a tamaño fijo:
// la trama de puntos pesa mucho y, sin eso, el clip pasa de 800 KB.
corta(shots, dir, [
  [0.1, 2.1, 1, [1096, 579, 824, 464]], [m.pasa, m.pasa + 0.72, 1],
  [m.teclea - 0.1, m.corre, 1, [728, 14, 826, 465]],
  [m.corre + 0.26, m.mesa + 1.75, 1.8], [m.mesa + 1.75, m.mesa + 2.8, 1], [m.mesa + 2.8, m["mesa+5"] + 0.1, 1.25],
], `${dir}/maestro.mp4`, { ancho: 960, alto: 540, fps: FPS, crf: 15 });
const KB = 740, secs = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", `${dir}/maestro.mp4`]), rate = Math.floor((KB * 8) / secs), out = "public/clips/la-consulta.mp4";
for (const pass of [1, 2]) execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", `${dir}/maestro.mp4`, "-vf", "hqdn3d=2:1.5:5:5", "-c:v", "libx264", "-preset", "slow", "-tune", "animation", "-b:v", `${rate}k`, "-pass", String(pass), "-passlogfile", `${dir}/pase`, "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", ...(pass === 1 ? ["-f", "mp4", "/dev/null"] : [out])]);
console.log(out, secs.toFixed(1), "s", Math.round(statSync(out).size / 1024), "KB");
