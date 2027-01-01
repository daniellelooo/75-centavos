// Las cinco estampillas del viaje de la taza (public/img/taza/AAAA.webp, 480x560), cada una sacada del dibujo de su propio juego.
// Con el servidor de desarrollo prendido: node tools/landing/tazas.mjs <carpeta de trabajo> [1942 1971 1986 1995 1999]
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir = "/tmp/tazas", ...solo] = process.argv.slice(2), URL = process.env.BASE ?? "http://localhost:5190"; mkdirSync(dir, { recursive: true }); mkdirSync("public/img/taza", { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); process.on("SIGTERM", () => process.exit(1));
const abre = async (ruta, w = 480, h = 560, guarda = {}) => {
  const x = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 }), p = await x.newPage(); p.on("pageerror", (e) => console.log("error", ruta, e.message));
  await p.addInitScript((g) => { localStorage.setItem("eternal.mobile-ok", "1"); for (const k in g) localStorage.setItem(k, g[k]); }, guarda); await p.routeWebSocket(/localhost:5190/, () => {}); await p.goto(URL + ruta); return p;
};
const baja = (anio, png) => writeFileSync(`${dir}/${anio}.png`, Buffer.from(png.split(",")[1], "base64"));

const DE = {
  // ---- papel recortado: el refugio, el cielo con los aviones y la taza recién golpeada en la banca
  async 1942() {
    const p = await abre("/privacidad/"); baja(1942, await p.evaluate(async () => {
      const { T, plano, sombra, raya, disco, caja, azar } = await import("/src/cuervo/papel/tinta.ts"), cv = document.createElement("canvas"); cv.width = 960; cv.height = 1120; const c = cv.getContext("2d");
      const capa = (f, d = 9, alfa = 0.55) => { const k = document.createElement("canvas"); k.width = 960; k.height = 1120; const x = k.getContext("2d"); x.scale(2, 2); f(x); c.save(); c.shadowColor = `rgba(4,8,20,${alfa})`; c.shadowBlur = d * 2.4; c.shadowOffsetY = d; c.shadowOffsetX = d * 0.45; c.drawImage(k, 0, 0); c.restore(); };
      const arco = (r, y) => `M0 0H480V560H0ZM${240 - r} 560V${y}A${r} ${r} 0 0 0 ${240 - r} ${y}`, hueco = (x, r, y, col, f) => { const d = new Path2D("M0 0H480V560H0Z"); d.addPath(new Path2D(`M${240 - r} 560V${y}A${r} ${r} 0 0 1 ${240 + r} ${y}V560Z`)); x.fillStyle = col; x.fill(d, "evenodd"); x.save(); x.clip(d, "evenodd"); f?.(x); x.restore(); };
      const r = azar(7);
      capa((x) => { caja(x, 0, 0, 480, 560, T.noche); for (let i = 0; i < 46; i++) disco(x, r() * 480, r() * 330, 0.8 + r() * 1.3, T.escarcha); }, 0);
      capa((x) => { x.globalAlpha = 0.34; plano(x, "M150 420L60 60L128 48Z", T.hielo); plano(x, "M330 420L392 30L324 40Z", T.hielo); }, 0);
      const avion = (x, px, py, k, g) => { x.save(); x.translate(px, py); x.rotate(g); x.scale(k, k); plano(x, "M-3 -34C-3 -42 3 -42 3 -34L4 -10L46 2V9L4 8L3 26L14 32V37L0 34L-14 37V32L-3 26L-4 8L-46 9V2L-4 -10Z", T.gris); raya(x, "M0 -32V30", T.pizarra, 1.4); x.restore(); };
      capa((x) => { avion(x, 150, 168, 0.74, 0.5); avion(x, 176, 236, 0.6, 0.5); avion(x, 318, 178, 0.95, 0.5); avion(x, 352, 250, 0.62, 0.5); }, 5);
      capa((x) => { plano(x, "M0 400L70 366L110 372L120 344L146 342L150 370L230 356L262 372L300 350L312 316L324 350L380 360L480 388V560H0Z", T.pizarra); sombra(x, "M0 400L70 366L110 372L120 344L146 342L150 370L230 356L262 372L300 350L312 316L324 350L380 360L480 388V560H0Z", "rayas", T.tinta, 0.5); }, 6);
      capa((x) => hueco(x, 158, 236, T.tinta, (y) => { for (let i = 0; i < 12; i++) raya(y, `M${i * 44 - 10} 0V560`, T.noche, 5); }), 12);
      capa((x) => hueco(x, 194, 232, T.azul, (y) => sombra(y, "M0 0H480V560H0Z", "lapiz", T.tinta, 0.85, "M0 0H250V560H0Z")), 12);
      capa((x) => hueco(x, 226, 226, T.pino, (y) => { for (let i = 0; i < 10; i++) { disco(y, 14 + (i % 2) * 8, 40 + i * 58, 3, T.salvia); disco(y, 462 - (i % 2) * 8, 40 + i * 58, 3, T.salvia); } }), 12);
      // el farol que cuelga y su luz
      capa((x) => { raya(x, "M240 0V58", T.noche, 4); plano(x, "M214 74L266 74L258 126L222 126Z", T.mostaza); plano(x, "M206 76L240 52L274 76Z", T.ciruela); caja(x, 218, 124, 44, 9, T.ciruela, 2); raya(x, "M231 76L234 124M249 76L246 124", T.ocre, 2.4); }, 8);
      c.save(); c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(480, 210, 20, 480, 210, 560); g.addColorStop(0, "rgba(255,206,110,.62)"); g.addColorStop(0.35, "rgba(226,160,60,.2)"); g.addColorStop(1, "rgba(226,160,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 960, 1120); c.restore();
      // la banca
      capa((x) => { caja(x, -10, 470, 500, 100, T.madera); sombra(x, "M-10 470H490V560H-10Z", "lapiz", T.ciruela, 0.9, "M-10 486H490V560H-10Z"); caja(x, -10, 462, 500, 20, T.tabla, 2); raya(x, "M-4 510C120 504 200 520 300 510S440 516 490 508", T.ciruela, 2.2); }, 14);
      // la taza, grande, y el pedazo que saltó
      capa((x) => { x.translate(226, 470); x.scale(1, 1); raya(x, "M84 -128C190 -150 196 -24 78 -36", T.rojo, 34); const d = "M-100 -190L-2 -190L10 -158L24 -134L44 -150L66 -178L100 -190L86 0L-86 0Z"; plano(x, d, T.rojo); sombra(x, d, "lapiz", T.vino, 0.95, "M-120 -210L-26 -210L-18 20L-120 20Z"); raya(x, "M-1 -187L11 -158L24 -135L43 -150L64 -177", T.nieve, 7); raya(x, "M66 -138L58 -44", "#f08a80", 13); }, 13);
      capa((x) => { x.translate(398, 444); x.rotate(0.42); plano(x, "M-30 -20L30 -22L16 8L2 26L-12 12Z", T.rojo); raya(x, "M-29 -18L-12 12L2 25L16 8L29 -20", T.nieve, 5); }, 7);
      return cv.toDataURL("image/png");
    }));
    await p.context().close();
  },
  // ---- tinta: la mano del pasajero, la ventanilla y la lluvia
  async 1971() {
    const p = await abre("/privacidad/"); baja(1971, await p.evaluate(async () => {
      const [{ Press }, I, { cup }, { holdCup }] = await Promise.all(["/src/tinta/press.ts", "/src/tinta/ink.ts", "/src/tinta/props/things.ts", "/src/tinta/props/hands.ts"].map((m) => import(m))), { at, hot, cold, K, PAPER, fill, rays, blob, clip, closed, stroke, hatch } = I;
      const fin = document.createElement("canvas"), press = new Press(fin); press.setTheme("noche71"); press.setTheme("noche71");
      const [pl, c] = I.canvas(960, 1120); c.scale(2, 2); c.fillStyle = hot(); c.fillRect(0, 0, 480, 560); fill(c, K, [[0, 0, 1], [150, 0, 1], [64, 560, 1], [0, 560, 1]]);
      // ventanilla con la tormenta
      const marco = blob(318, 158, 128, 138, 12, 0.006), vidrio = blob(318, 158, 100, 110, 12, 0.006); fill(c, PAPER, marco); stroke(c, K, 9, [...marco, marco[0]], "firme"); fill(c, K, vidrio);
      clip(c, closed(vidrio), () => { for (let i = 0; i < 26; i++) { const x = 190 + ((i * 47) % 270), y = 30 + ((i * 83) % 250), l = 24 + (i % 4) * 11; stroke(c, i % 3 ? cold(0.9) : PAPER, 4, [[x, y], [x - l * 0.34, y + l]], "ambos", i); } stroke(c, PAPER, 9, [[372, 30], [344, 96], [366, 104], [330, 184], [350, 190], [318, 262]], "sale", 4); });
      at(c, 196, 528, 1.5, () => holdCup(c, "hombre", () => cup(c, false, 300)));
      press.upload(pl); press.print(2, { boil: 1, flood: 0, floodAt: [0, 0], mis: 1, tr: 1, trDir: [1, 0], dark: 0 }); return fin.toDataURL("image/png");
    }));
    await p.context().close();
  },
  // ---- maqueta: el estante del laboratorio, con la luz del sótano
  async 1986() {
    const p = await abre("/maqueta/?m=m2&intro=0"); await p.waitForFunction(() => window.maqueta?.world?.taza, null, { timeout: 60000 }); await p.waitForTimeout(4000);
    await p.addStyleTag({ content: "body > *:not(canvas):not(#app):not(#juego) { visibility: hidden !important } canvas { visibility: visible !important }" });
    const q = await p.evaluate(() => { const m = window.maqueta, v = m.world.taza.caja(), c = v.min.clone().add(v.max).multiplyScalar(0.5).project(m.cam.cam); return [(c.x * 0.5 + 0.5) * innerWidth, (0.5 - c.y * 0.5) * innerHeight]; });
    await p.mouse.click(...q); await p.waitForTimeout(6500); await p.screenshot({ path: `${dir}/1986.png` }); await p.context().close();
  },
  // ---- caricatura: Dot, que la compró en la venta de garaje
  async 1995() {
    const p = await abre("/privacidad/"); baja(1995, await p.evaluate(async () => {
      const [{ pinta, POSTURA }, { COL }] = await Promise.all(["/src/dias/gente/reparto.ts", "/src/dias/mundo/estampados.ts"].map((m) => import(m))), cv = document.createElement("canvas"); cv.width = 960; cv.height = 1120; const c = cv.getContext("2d");
      c.fillStyle = COL.turquesa; c.fillRect(0, 0, 960, 1120); c.save(); c.translate(480, 560); c.fillStyle = COL.menta; for (let i = 0; i < 14; i++) { c.rotate((Math.PI * 2) / 14); c.beginPath(); c.moveTo(0, 0); c.lineTo(-90, -1000); c.lineTo(90, -1000); c.fill(); } c.restore();
      const m = document.createElement("canvas"); m.width = m.height = 1500; pinta(m.getContext("2d"), "dot", { ...POSTURA, animo: "alegre", boca: 2, gesto: "taza", g: 1, mx: 0.3, my: 0.2, sube: 0.4 }, "atras"); c.drawImage(m, -560, -470, 1740, 1740); return cv.toDataURL("image/png");
    }));
    await p.context().close();
  },
  // ---- consola: la taza de pocos polígonos, girando en el bolsillo de Camilo
  async 1999() {
    const p = await abre("/medianoche/?sala=computo"); await p.waitForFunction(() => window.J?.c, null, { timeout: 60000 }); await p.waitForTimeout(2500);
    await p.evaluate(async () => { const { Visor } = await import("/src/poligono/mundo/objetos.ts"), v = new Visor("taza"), e = document.createElement("div"); e.style.cssText = "position:fixed;inset:-4px"; document.body.append(e); v.quieto = true; v.giro = 0.42; v.alza = 0.34; window.J.otra = v.vista(e); const pinta = () => { window.J.otra = v.vista(e); requestAnimationFrame(pinta); }; pinta(); });
    await p.addStyleTag({ content: "body > *:not(#pantalla) { visibility: hidden !important }" }); await p.waitForTimeout(1500); await p.screenshot({ path: `${dir}/1999.png` }); await p.context().close();
  },
};
const lista = solo.length ? solo : Object.keys(DE);
for (const a of lista) {
  await DE[a](); const p = await b.newPage(), d = await p.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = 480; c.height = 560; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(i, 0, 0, 480, 560); return c.toDataURL("image/webp", 0.84).split(",")[1]; }, `data:image/png;base64,${readFileSync(`${dir}/${a}.png`).toString("base64")}`);
  writeFileSync(`public/img/taza/${a}.webp`, Buffer.from(d, "base64")); await p.close(); console.log(a, Math.round(statSync(`public/img/taza/${a}.webp`).size / 1024), "KB");
}
await b.close();
