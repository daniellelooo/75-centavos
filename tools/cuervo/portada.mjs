// Las imágenes de Código Cuervo para la portada del sitio y para compartir, hechas con el juego de verdad.
// node tools/cuervo/portada.mjs            escribe public/img/portada/codigo-cuervo.webp y public/og-codigo-cuervo.jpg
// node tools/cuervo/portada.mjs --prueba=carpeta   solo deja ahí los PNG, para mirarlos
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
const prueba = process.argv.find((a) => a.startsWith("--prueba="))?.slice(9), cual = process.argv.find((a) => a.startsWith("--solo="))?.slice(7), dir = prueba ?? mkdtempSync(`${tmpdir()}/cuervo-`); mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
/** Cada estampa: página, reparto, ánimos, cámara y lo que se dibuja encima. */
const ESTAMPAS = {
  portada: { w: 1280, h: 720, hoja: "biblioteca:noche", r: { tilly: [-4.05, 1, "jarras"], abney: [-2.75, 1], iris: [-1.2, 1, "piensa"], penrose: [0.55, -1, "sirve"], hale: [2.3, -1, "atras"], finch: [4.05, -1, "ofrece"] }, animo: { tilly: "alegre", abney: "normal", iris: "serio", penrose: "alegre", hale: "serio", finch: "alegre" }, toma: { de: [-0.9, 5.3, 12.6], a: [0.02, 1.28, -0.1], fov: 29 } },
  compartir: { w: 1200, h: 630, hoja: "biblioteca:noche", r: { iris: [-0.95, 1, "piensa"], penrose: [0.8, -1, "sirve"], finch: [2.75, -1, "ofrece"] }, animo: { iris: "serio", penrose: "alegre", finch: "alegre" }, toma: { de: [-2.1, 4.3, 11.2], a: [-1.15, 1.42, 0], fov: 29 }, titulo: true },
};
for (const [n, e] of Object.entries(ESTAMPAS)) {
  if (cual && !cual.split(",").includes(n)) continue; const p = await b.newPage({ viewport: { width: e.w, height: e.h }, deviceScaleFactor: 2 }); await p.routeWebSocket(/localhost:5190/, () => {}); p.on("pageerror", (x) => console.log("ERROR", x.message.slice(0, 300)));
  await p.goto("http://localhost:5190/codigo-cuervo/"); await p.waitForFunction(() => window.J, null, { timeout: 150000 });
  await p.evaluate(async (e) => {
    const J = window.J, L = J.L; J.ui.raiz.style.opacity = "0"; L.cabeza = 0; J.T.fija = true;
    await J.ponFps(e.hoja, e.r); for (const [q, a] of Object.entries(e.animo)) J.T.en.get(q)?.siente(a); L.va(e.toma, 0);
    if (e.titulo) { const { recortadas } = await import("/src/cuervo/portada.ts"), { T, plano, texto } = await import("/src/cuervo/papel/tinta.ts"), k = 2, cv = document.createElement("canvas"); cv.width = innerWidth * k; cv.height = innerHeight * k; cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9"; document.body.append(cv); const c = cv.getContext("2d"); c.scale(k, k); c.lineCap = c.lineJoin = "round";
      const g = c.createLinearGradient(0, 0, 620, 0); g.addColorStop(0, "rgba(8,13,26,.86)"); g.addColorStop(0.6, "rgba(8,13,26,.6)"); g.addColorStop(1, "rgba(8,13,26,0)"); c.fillStyle = g; c.fillRect(0, 0, 620, innerHeight); recortadas(c, "CÓDIGO", 262, 196, 96, () => T.rojo, 3); recortadas(c, "CUERVO", 262, 304, 96, () => T.azul, 8);
      c.save(); c.translate(52, 356); c.rotate(-0.012); c.shadowColor = "rgba(4,8,20,.5)"; c.shadowBlur = 14; c.shadowOffsetY = 6; plano(c, "M0 2L424 0L427 128L2 131Z", T.nieve); c.shadowColor = "transparent"; for (const [i, l] of ["Inglaterra, 1941. Un traidor escribe", "en clave desde dentro de la casa.", "Aprende JavaScript leyéndolo."].entries()) { c.font = `${i === 2 ? 700 : 600} 23px Cabin`; c.fillStyle = i === 2 ? T.rojo : T.tinta; c.textAlign = "left"; c.fillText(l, 24, 40 + i * 33); } c.restore(); void texto; }
  }, e);
  await p.waitForTimeout(2600); await p.screenshot({ path: `${dir}/${n}.png`, timeout: 150000 }); await p.close();
}
await b.close();
if (!prueba) { const f = (a, s, o) => { execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/${a}.png`, ...o, s]); console.log(s, Math.round(statSync(s).size / 1024), "KB"); }; f("portada", `${dir}/chica.png`, ["-vf", "scale=1280:720:flags=lanczos"]); execFileSync("cwebp", ["-quiet", "-q", "84", `${dir}/chica.png`, "-o", "public/img/portada/codigo-cuervo.webp"]); console.log("public/img/portada/codigo-cuervo.webp", Math.round(statSync("public/img/portada/codigo-cuervo.webp").size / 1024), "KB"); f("compartir", "public/og-codigo-cuervo.jpg", ["-vf", "scale=1200:630:flags=lanczos", "-q:v", "3"]); }
