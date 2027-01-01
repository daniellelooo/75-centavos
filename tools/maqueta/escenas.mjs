// Comprueba que cada escena aparte (cebo, llaves, otro lado, redada y sobre) sale en su sitio con la partida guardada,
// se puede saltar con Esc y no se repite al recargar.   node tools/maqueta/escenas.mjs <carpeta> [cebo,llaves2,otro1,...]
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, solo = ""] = process.argv.slice(2); mkdirSync(dir, { recursive: true }); const BASE = process.env.BASE ?? "http://localhost:5190", RUTA = process.env.RUTA ?? "/maqueta/", W = +(process.env.W ?? 1280), H = +(process.env.H ?? 720);
const cebo = ["Satélite KESTREL-4", "Radar de largo alcance", "Presupuesto de misiles"], nada = { fugas: [], salvos: 0, sospecha: 0, corte: false, saltada: true }, sin = { llaves: { 2: nada, 3: nada, 5: nada } };
// hechas: misiones resueltas; marca: cómo se sabe que quedó vista; clase: lo que delata a la escena en pantalla
const CASOS = {
  otro1: { hechas: 5, intro: 1, cierres: 1, marca: (s) => s.vistas?.includes("otro1") },
  otro2: { hechas: 10, intro: 2, cierres: 2, marca: (s) => s.vistas?.includes("otro2"), mas: { decisiones: { cebo, ...sin } } },
  otro3: { hechas: 15, intro: 3, cierres: 3, marca: (s) => s.vistas?.includes("otro3") },
  otro4: { hechas: 20, intro: 4, cierres: 4, marca: (s) => s.vistas?.includes("otro4") },
  cebo: { hechas: 9, intro: 2, cierres: 1, briefed: true, marca: (s) => !!s.decisiones?.cebo },
  llaves2: { hechas: 9, intro: 2, cierres: 1, briefed: true, resuelve: true, marca: (s) => !!s.decisiones?.llaves?.[2], mas: { decisiones: { cebo } } },
  llaves3: { hechas: 14, intro: 3, cierres: 2, marca: (s) => !!s.decisiones?.llaves?.[3] },
  llaves5: { hechas: 24, intro: 5, cierres: 4, briefed: true, resuelve: true, marca: (s) => !!s.decisiones?.llaves?.[5] },
  redada: { hechas: 25, intro: 5, cierres: 4, marca: (s) => s.vistas?.includes("redada"), mas: { vistas: ["deduccion5", "rastreo5"], trace: { 5: { hops: 4, total: 4, left: 9000, errors: 0 } } } },
  sobre: { hechas: 30, intro: 6, cierres: 5, marca: (s) => s.vistas?.includes("sobre"), mas: { vistas: ["deduccion6", "rastreo6"], trace: { 6: { hops: 4, total: 4, left: 9000, errors: 0 } } } },
};
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); let mal = 0;
for (const [n, k] of Object.entries(CASOS)) {
  if (solo && !solo.split(",").includes(n)) continue;
  const c = await b.newContext({ viewport: { width: W, height: H } }), p = await c.newPage(), errores = []; await p.routeWebSocket(/localhost:5190/, () => {});
  p.on("pageerror", (e) => errores.push(e.message)); p.on("console", (m) => m.type() === "error" && errores.push(m.text()));
  await c.addInitScript((s) => { if (!localStorage.getItem("75centavos.save.v1")) { localStorage.setItem("75centavos.save.v1", s); localStorage.setItem("75centavos.settings.v1", JSON.stringify({ texto: "entero", sfxVol: 0 })); } },
    JSON.stringify({ version: 1, done: k.hechas, briefed: !!k.briefed, picked: false, drafts: {}, hintsUsed: {}, attempts: {}, review: {}, introSeen: true, actIntro: k.intro, actComplete: false, training: {}, playMs: 3e6, cierres: k.cierres, ...k.mas }));
  const guardado = () => p.evaluate(() => JSON.parse(localStorage.getItem("75centavos.save.v1") ?? "{}"));
  const mira = () => p.evaluate(() => { const v = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, q = window.maqueta; return { fase: q?.phase, saltar: v(".saltar"), pronto: !!document.querySelector(".saltar"), tarjeta: v(".tarjeta"), elige: v(".elige"), cristal: v(".cristal.on"), acto: v(".acto"), ficha: v(".expediente"), hoja: v(".tr-hoja"), main: q?.libre ? q.main : null }; });
  const abre = async () => { await p.goto(BASE + RUTA); await p.waitForSelector(".portada button", { timeout: 60000 }); await p.waitForTimeout(500); if (!(await p.$(".portada button[data-r=seguir]"))) return false; await p.click(".portada button[data-r=seguir]"); return true; };
  /** Juega hasta que salga una escena saltable (o hasta poder moverse / cerrar el acto, si es la segunda vuelta). */
  const avanza = async (segunda) => {
    const fin = Date.now() + 70000; let visto = 0;
    while (Date.now() < fin) {
      const s = await mira(); if (s.saltar) return "escena"; if (s.pronto) { await p.waitForTimeout(150); continue; } // ya empezó: el botón de saltar sale a los pocos segundos
      if (segunda && (s.acto || s.ficha || s.hoja || (s.main && !k.resuelve))) return s.acto ? "acto siguiente" : s.ficha ? "cierre de acto" : s.hoja ? "deducción del acto" : `se puede jugar (${s.fase})`; // la hoja de preguntas viene después de la escena: si sale, la escena no se repitió
      if (s.cristal) { const sol = await p.evaluate(async () => { const { MISSIONS } = await import("/src/game/missions.ts"); return MISSIONS.find((m) => m.id === window.maqueta.phase).hints.at(-1); }); await p.click(".cm-content"); await p.keyboard.press("Meta+A"); await p.keyboard.press("Backspace"); await p.keyboard.insertText(sol); await p.keyboard.press("Control+Enter"); await p.waitForSelector(".cristal.resuelto", { timeout: 15000 }); await p.click(".run"); await p.waitForTimeout(500); visto++; if (segunda) { const t = Date.now() + 14000; while (Date.now() < t) { const q = await mira(); if (q.saltar) return "escena"; if (q.tarjeta) await p.keyboard.press("Space"); await p.waitForTimeout(120); if (q.fase !== s.fase) break; } return "misión resuelta"; } continue; }
      if (s.elige) { await p.waitForTimeout(520); await p.keyboard.press("1"); } else if (s.tarjeta) await p.keyboard.press("Space"); else if (s.main) await p.evaluate((m) => void window.maqueta.goTo(m), s.main); else await p.keyboard.press("Space");
      await p.waitForTimeout(160);
    }
    return "se acabó el tiempo";
  };
  await abre(); const una = await avanza(false); let ms = 0, marcada = false;
  if (una === "escena") { await p.waitForTimeout(2600); await p.screenshot({ path: `${dir}/${n}.jpg`, type: "jpeg", quality: 74 }); const t = Date.now(); while (Date.now() - t < 30000 && !(marcada = !!k.marca(await guardado()))) { if ((await mira()).saltar) await p.keyboard.press("Escape"); await p.waitForTimeout(150); } ms = Date.now() - t; }
  await p.waitForTimeout(700); const dos = (await abre()) ? await avanza(true) : "historia completa", bien = una === "escena" && marcada && dos !== "escena" && dos !== "se acabó el tiempo" && !errores.length; if (!bien) { mal++; await p.screenshot({ path: `${dir}/${n}-mal.jpg`, type: "jpeg", quality: 74 }); }
  console.log(n.padEnd(8), bien ? "bien" : "MAL ", `| primera vez: ${una} | saltada en ${(ms / 1000).toFixed(1)} s, marcada: ${marcada} | al recargar: ${dos}`, errores.length ? "| ERRORES " + errores.slice(0, 2).join(" / ") : ""); await c.close();
}
await b.close(); console.log(mal ? `${mal} casos mal` : "todo bien"); process.exit(mal ? 1 : 0);
