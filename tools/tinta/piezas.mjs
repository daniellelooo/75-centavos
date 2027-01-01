// Saca las imágenes de fuera del juego: la que se comparte (public/og-la-consulta.jpg, 1200x630) y la lámina de la portada del
// sitio (public/img/portada/la-consulta.webp, 1280x720). node tools/tinta/piezas.mjs <carpeta de trabajo> [social] [lamina]
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir = "/tmp/piezas", ...only] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); process.on("SIGTERM", () => process.exit(1));
const shoot = async (page, w, h, clip) => { const x = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }), p = await x.newPage(); p.on("pageerror", (e) => console.log("error", e.message)); await p.routeWebSocket(/./, () => {}); await p.goto(`http://localhost:5190/la-consulta/?pagina=${page}`); await p.waitForTimeout(3000); await p.addStyleTag({ content: "#sobre,#capa{display:none!important}" }); await p.screenshot({ path: `${dir}/${page}.png`, clip: { x: 0, y: 0, width: w, height: clip ?? h } }); await x.close(); };
if (!only.length || only.includes("social")) { await shoot("social", 1200, 675, 630); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/social.png`, "-vf", "scale=1200:630:flags=lanczos", "-q:v", "5", "public/og-la-consulta.jpg"]); console.log("public/og-la-consulta.jpg", Math.round(statSync("public/og-la-consulta.jpg").size / 1024), "KB"); }
/** WebP con el codificador del propio navegador (el ffmpeg de esta máquina no lo trae). */
const webp = async (from, to, w, h, q) => { const p = await b.newPage(), d = await p.evaluate(async ([src, w, h, q]) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, w, h); return c.toDataURL("image/webp", q).split(",")[1]; }, [`data:image/png;base64,${readFileSync(from).toString("base64")}`, w, h, q]); writeFileSync(to, Buffer.from(d, "base64")); await p.close(); console.log(to, Math.round(statSync(to).size / 1024), "KB"); };
if (!only.length || only.includes("lamina")) { await shoot("lamina", 1280, 720); await webp(`${dir}/lamina.png`, "public/img/portada/la-consulta.webp", 1280, 720, 0.8); }
await b.close();
