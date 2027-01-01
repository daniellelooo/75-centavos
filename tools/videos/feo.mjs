// Toma K, «lo feo»: la misma escena en cada etapa del juego. node tools/videos/feo.mjs <carpeta> <carpeta con las versiones viejas compiladas> [borrador]
// Las versiones se sacan de git: 28774eb (1 de octubre, píxeles), c1bd00f (22 de diciembre) y ae30709 (24 de diciembre, caras en punta).
import http from "node:http"; import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs"; import { extname, join } from "node:path";
import { abre } from "./camara.mjs";
const [dir, viejas, modo] = process.argv.slice(2), B = modo === "borrador", O = { ancho: 1280, alto: 720, dpr: B ? 0.5 : 1.5, fps: B ? 10 : 30, dir }, mudo = { mudo: true }; mkdirSync(dir, { recursive: true });
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
const sirve = (d) => { const s = http.createServer((q, r) => { let f = join(viejas, d, decodeURIComponent(q.url.split("?")[0])); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, "index.html"); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }); r.end(readFileSync(f)); }).listen(0); return { url: `http://localhost:${s.address().port}`, cierra: () => s.close() }; };
const fin = async (c, s) => { console.log(c.resumen.join("  "), c.errores.length ? c.errores.slice(0, 2) : ""); await c.cierra(); s?.cierra(); };
// se quedan donde están: mientras se graba no avanza el diálogo
const QUIETOS = () => { const s = window.setTimeout; window.setTimeout = (f, d, ...a) => (window.__quietos && d >= 300 ? 0 : s(f, d, ...a)); };
const TOMAS = [
  async () => { // aquel juego era de 480 x 270 y solo crecía por enteros: esta ventana lo deja a tres, justo
    const s = sirve("dp1"), c = await abre({ ...O, ancho: 1440, alto: 810, dpr: B ? 0.5 : 1920 / 1440 }); await c.ve(s.url + "/"); await c.p.waitForTimeout(2500); await c.corre(1.2, mudo); await c.empieza("K1-primera-version"); await c.corre(2.4); await c.p.keyboard.press("Enter"); await c.p.mouse.click(720, 495); await c.corre(4.2); for (let i = 0; i < 3; i++) { await c.p.keyboard.press("Enter"); await c.corre(1.5); } await c.corta(); await fin(c, s); },
  // las mismas dos caras en diciembre, en punta y hoy
  ...[["dv2", "K2-diciembre"], ["dv3", "K3-caras-en-punta"], ["", "K4-hoy"]].map(([d, n]) => async () => { const s = d ? sirve(d) : null, c = await abre({ ...O, antes: QUIETOS }); await c.ve(`${s?.url ?? ""}/maqueta/?auto=1&m=m1&intro=1`); await c.p.waitForFunction("window.maqueta", null, { timeout: 20000 }); await c.p.waitForTimeout(2500); await c.hasta(() => [...document.querySelectorAll("#ui *")].some((e) => !e.children.length && e.getClientRects().length && /El laboratorio cobra/.test(e.textContent)), null, 30, mudo); await c.p.addStyleTag({ content: "#ui{visibility:hidden!important}" });
    // la cámara se queda cerca de las dos caras; el encuadre es el mismo en las tres versiones
    await c.p.evaluate(() => { const m = window.maqueta, a = m.figs.sam.position, b = m.figs.ruth.position, v = (x, y, z) => a.clone().set(x, y, z), x = (a.x + b.x) / 2, z = (a.z + b.z) / 2; void m.cam.cut({ pos: v(x + 0.12, 1.16, z + 2.5), look: v(x, 1.04, z), fov: 26, aperture: 0.5 }, 0); m.cam.cut = () => Promise.resolve(); window.__quietos = true; });
    await c.empieza(n); await c.corre(5); await c.corta(); await fin(c, s); }),
];
const cola = process.argv[5] ? [...process.argv[5]].map((n) => TOMAS[+n - 1]) : [...TOMAS]; await Promise.all([0, 1].map(async () => { for (let t; (t = cola.shift()); ) await t().catch((e) => console.log("falló:", e.message.split("\n")[0])); })); process.exit(0);
