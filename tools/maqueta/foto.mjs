// Fotos fijas del sótano para portadas e imágenes sociales, con la cámara y los muñecos donde se pida.
//   node tools/maqueta/foto.mjs <salida.png> "<consulta>" '<json>' [w] [h] [dpr]
//   node tools/maqueta/foto.mjs <trabajos.json>      varias; tools/maqueta/portada.json rehace la portada y la imagen social
// json: { plano: { pos, look, fov, focus, aperture }, sam|ruth|kessler: { p: [x, z], ry, gesture, mood, mira: [x, y, z], sitting, typing }, gato: { p: [x, y, z], ry, pose }, pantalla: [líneas], limpio: sin motas de polvo, letras: HTML con el título, espera, final: .webp o .jpg a tamaño real }
import { execFileSync } from "node:child_process";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const trabajos = process.argv[2].endsWith(".json") ? JSON.parse((await import("node:fs")).readFileSync(process.argv[2], "utf8")) : [{ salida: process.argv[2], consulta: process.argv[3], ...JSON.parse(process.argv[4]), w: +(process.argv[5] ?? 1280), h: +(process.argv[6] ?? 720), dpr: +(process.argv[7] ?? 2) }];
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
let p = null, antes = "";
for (const t of trabajos) {
  const clave = [t.consulta, t.w, t.h, t.dpr].join("|");
  if (clave !== antes) {
    await p?.context().close(); const c = await b.newContext({ viewport: { width: t.w ?? 1280, height: t.h ?? 720 }, deviceScaleFactor: t.dpr ?? 2 }); p = await c.newPage(); await p.routeWebSocket(/localhost:5190/, () => {}); p.on("pageerror", (e) => console.log("ERROR", e.message));
    await p.goto(`http://localhost:5190/maqueta/?${t.consulta}&fijo=1`); await p.waitForFunction(() => window.maqueta?.options?.length || document.querySelector(".tarjeta:not([hidden])"), null, { timeout: 60000 }); await p.waitForTimeout(2500); antes = clave;
    await p.addStyleTag({ content: "#ui{visibility:hidden!important}" });
  }
  await p.evaluate((o) => {
    const q = window.maqueta, v = (a) => q.cam.cam.position.clone().set(...a);
    for (const n of ["sam", "ruth", "kessler"]) { const k = o[n], f = q.figs[n]; if (!k) { if (k === null) f.root.visible = false; continue; } f.root.visible = true; f.position.set(k.p[0], k.y ?? 0, k.p[1]); f.heading = k.ry ?? 0; f.sitting = !!k.sitting; f.typing = !!k.typing; f.gesture = k.gesture ?? ""; f.mood = k.mood ?? "normal"; f.lookAt = k.mira ? v(k.mira) : null; if (k.silla) { q.world.chair.position.set(k.p[0], 0, k.p[1]); q.world.chair.rotation.y = 0; } }
    if (o.gato) q.world.michi.put(o.gato);
    if (o.pantalla) q.world.state.screen = o.pantalla;
    q.scene.traverse((n) => { if (n.isPoints) n.visible = !o.limpio; });
    const s = o.plano; void q.cam.cut(() => ({ pos: v(s.pos), look: v(s.look), fov: s.fov, focus: v(s.focus ?? s.look), aperture: s.aperture ?? 0.5 }), 0);
  }, t);
  // título encima de la foto, con las letras del juego
  await p.evaluate((l) => { document.querySelector("#letras")?.remove(); if (!l) return; const d = document.createElement("div"); d.id = "letras"; d.innerHTML = l; document.body.append(d); }, t.letras ?? "");
  await p.waitForTimeout(t.espera ?? 2600); const png = t.salida ?? `${(await import("node:os")).tmpdir()}/foto-${trabajos.indexOf(t)}.png`; await p.screenshot({ path: png, timeout: 180000 }); console.log(png);
  if (t.final?.endsWith(".webp")) execFileSync("cwebp", ["-quiet", "-m", "6", "-q", "85", "-resize", String(t.w), String(t.h), png, "-o", t.final]); else if (t.final) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", `scale=${t.w}:${t.h}:flags=lanczos`, "-q:v", "3", t.final]); if (t.final) console.log("  →", t.final);
}
await b.close();
