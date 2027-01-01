// Juega Diez días de verdad en Chrome: habla, escribe la solución, toca la página, resuelve el corcho y guarda capturas.
// node tools/dias/play.mjs <carpeta> [desde=1] [hasta=12] [prisa=8] [ancho=1280] [alto=720]   (hasta=13 incluye el final)
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import { mkdirSync } from "node:fs";
const [dir, desde = "1", hasta = "12", prisa = "8", w = "1280", h = "720"] = process.argv.slice(2), D = +desde - 1, H = +hasta; mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }), p = await b.newPage({ viewport: { width: +w, height: +h } }), errs = [], T0 = Date.now(), seg = () => ((Date.now() - T0) / 1000).toFixed(0);
await p.routeWebSocket(/localhost:5190/, () => {}); p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && !/Content Security Policy|404/.test(m.text()) && errs.push(m.text()));
await p.addInitScript(([n]) => { if (window !== top) return; if (!localStorage.getItem("eternal.diez-dias.v1") && n) localStorage.setItem("eternal.diez-dias.v1", JSON.stringify({ version: 1, done: n, briefed: false, introSeen: true, actIntro: n > 7 ? 3 : n > 3 ? 2 : 1, finished: false, drafts: {}, hintsUsed: {}, attempts: {}, playMs: 0, extra: n > 6 ? { teoria: "Dot" } : {} })); }, [D]);
await p.goto(`http://localhost:5190/diez-dias/?prisa=${prisa}`); await p.waitForFunction("window.J", null, { timeout: 20000 });
let k = 0, firma = "", visto = Date.now(); // de cada tipo de momento bastan unas pocas imágenes por misión: sacarlas es lo más lento
const van = {}, foto = async (n, max = 2) => { const q = `${mision}-${n}`; if ((van[q] = (van[q] ?? 0) + 1) > max) return; await p.screenshot({ path: `${dir}/${String(mision).padStart(2, "0")}-${String(++k).padStart(3, "0")}-${n}.jpg`, type: "jpeg", quality: 84, caret: "initial" }); };
let mision = D + 1;
const marco = () => p.frames().find((f) => f !== p.mainFrame() && f.url() === "about:srcdoc");
// clic de verdad, con el ratón, en algo de la página de dentro
const toca = async (sel) => { const f = marco(), r = await f.evaluate((q) => { const b = document.querySelector(q)?.getBoundingClientRect(); return b && [b.x + b.width / 2, b.y + b.height / 2, innerWidth]; }, sel), m = await p.locator(".nav-p").first().boundingBox(); if (!r) return console.log("  no está", sel); const k = m.width / r[2]; await p.mouse.move(m.x + r[0] * k - 5, m.y + r[1] * k - 5); await p.mouse.click(m.x + r[0] * k, m.y + r[1] * k); await p.waitForTimeout(70); };
const pagina = async (fn) => { const f = marco(); if (f) await fn(f).catch((e) => console.log("  marco:", String(e.message).split("\n")[0])); };
await p.waitForTimeout(1800); await foto("portada"); let fin = false;
while (!fin && Date.now() - T0 < 170000) {
  const s = await p.evaluate(() => { const v = (q) => [...document.querySelectorAll(q)].find((n) => n.getClientRects().length && !n.closest("[hidden]")), J = window.J, t = (n) => n?.textContent?.trim() ?? ""; return { portada: !!v(".portada"), dia: !!v(".dia"), revista: !!v(".revista"), velo: !!v(".velo"), punto: !!v(".punto"), elige: v(".di-o button") ? t(v(".di-o")) : "", dice: v(".dialogo") ? t(v(".di-n")) + ": " + t(v(".di-t")) : "", tablero: !!v(".tablero") && J.donde === "corcho" && !J.o.cam.viajando, pide: v(".nav-t.si") ? t(v(".nav-t p")) : "", trabaja: J.trabajando && J.donde === "pc" && !J.o.cam.viajando, n: J.n, piensa: v(".globo") ? t(v(".globo")) : "", donde: J.donde }; });
  mision = Math.min(13, s.n + 1); const f = JSON.stringify([s.portada, s.dia, s.revista, s.velo, s.punto, s.elige, s.dice.slice(0, 60), s.tablero, s.pide.replace(/\d+/g, "#"), s.trabaja, s.n]); if (f !== firma) { firma = f; visto = Date.now(); } else if (Date.now() - visto > 25000) { console.log("ATASCADO", f); await foto("atasco"); break; }
  if (s.n >= H && !s.revista && H < 13) { await foto("siguiente"); break; }
  if (s.portada) { await p.click(".portada .boton", { timeout: 1500 }).catch(() => undefined); await p.waitForTimeout(500); }
  else if (s.revista) { await p.waitForTimeout(900); await foto("revista"); fin = true; }
  else if (s.dia) { await p.waitForTimeout(450); await foto("dia"); await p.keyboard.press("Space"); await p.waitForTimeout(500); }
  else if (s.velo) { await p.waitForTimeout(400); await foto("panel"); await p.click(".velo .boton"); await p.waitForTimeout(300); }
  else if (s.punto) { await foto("punto"); await p.click(".punto"); await p.waitForTimeout(300); }
  else if (s.elige) { await p.waitForTimeout(200); await foto("elige"); await p.click(".di-o button >> nth=0"); await p.waitForTimeout(150); }
  else if (s.dice) { await p.keyboard.press("Space"); await p.waitForTimeout(160); await foto(`dice-${s.dice.split(":")[0]}`, 1); await p.keyboard.press("Space"); await p.waitForTimeout(120); }
  else if (s.tablero) {
    await p.waitForTimeout(400); await foto("corcho"); await p.evaluate(async () => { const G = await import("/src/dias/guion.ts"), T = [...document.querySelectorAll(".ta-l .tira")], A = [G.LETRAS, G.ESCRIBE, G.ACUSA].find((a) => a.titulo === document.querySelector(".tablero h2").textContent), mal = A.tiras.find((t) => t.va), z = [...document.querySelectorAll(".ta-z")]; const b0 = T.find((b) => b.textContent === mal.texto); b0.click(); z[A.zonas.findIndex((q) => q.id !== mal.va)].click(); await new Promise((r) => setTimeout(r, 300)); for (const t of A.tiras) { const b = T.find((x) => x.textContent === t.texto); if (!b.classList.contains("sel")) b.click(); z[A.zonas.findIndex((q) => q.id === t.va)].click(); await new Promise((r) => setTimeout(r, 60)); } }); await p.waitForTimeout(260); await foto("corcho-listo"); await p.waitForTimeout(900);
  }
  else if (s.pide) {
    const q = s.pide; await foto("prueba", 3);
    if (/botón: tócalo/.test(q)) { await toca("#cebo"); await toca("#cebo"); }
    else if (/Apágale la luz/.test(q)) await toca("#interruptor");
    else if (/Mueve el ratón/.test(q)) { const r = await p.locator(".nav-p").first().boundingBox(); for (let i = 0; i < 90; i++) await p.mouse.move(r.x + 20 + ((i * 17) % (r.width - 40)), r.y + 60 + Math.abs(Math.sin(i / 9)) * (r.height - 120)); await foto("ojos"); }
    else if (/Recarga/.test(q)) { await p.click("text=Recargar"); await p.waitForTimeout(500); await foto("cafe", 3); }
    else if (/en el bloc/.test(q)) { await toca("#bloc"); await p.keyboard.type("hola a todos", { delay: 25 }); }
    else if (/tecla m/.test(q)) { await p.keyboard.press("m"); await p.waitForTimeout(400); }
    else if (/Ciérralos/.test(q)) await toca(".anuncio:last-child .cerrar, .cerrar");
    else if (/envíalo vacío/.test(q)) { await toca("form button, form [type=submit]"); await toca("#nombre"); await p.keyboard.type("Ana Ruiz", { delay: 15 }); await toca("form button, form [type=submit]"); }
    else if (/coloso en el buscador/.test(q)) { await toca("#busca"); await p.keyboard.type("coloso", { delay: 30 }); }
    else if (/nota para mí/.test(q)) await p.click(".nav-t button");
    await p.waitForTimeout(200);
  }
  else if (s.trabaja) {
    await p.waitForTimeout(300); await foto(`pc-${s.n + 1}`); await p.evaluate(() => { const J = window.J, m = J.mision; J.pc.editor.pon(m.hints[m.hints.length - 1]); }); await p.waitForTimeout(150); await p.click(".b95.corre"); await p.waitForTimeout(700); await foto(`bien-${s.n + 1}`); console.log(`${seg()}s misión ${s.n + 1} escrita`); await p.waitForTimeout(900);
  }
  else { if (s.piensa && s.piensa !== globalThis.ult) { globalThis.ult = s.piensa; await foto("piensa"); } await p.waitForTimeout(140); }
}
const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t < 1000 ? requestAnimationFrame(f) : r(n); }; requestAnimationFrame(f); }));
console.log(`${seg()}s, ${k} capturas, fps ${fps}, errores:`, errs.length ? errs : "ninguno"); await b.close();
