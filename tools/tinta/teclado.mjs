// Resuelve los acertijos solo con el teclado (Tab, Intro y flecha), como quien no usa ratón, y avisa de lo que no se alcanza.
// node tools/tinta/teclado.mjs <carpeta|-> [paso…]      (BASE=http://localhost:5196 para una compilación)
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir = "-", ...want] = process.argv.slice(2); if (dir !== "-") mkdirSync(dir, { recursive: true });
/** pulsa: elige todo lo que case y comprueba. rondas: qué notas pide cada foto. Sin nada: va probando cada cosa que se puede tocar. */
const PLAN = {
  "a1-busca": {}, "lc1-senala": {}, "lc2-careo": {}, "lc3-predice": { rondas: [[/pago EFECTIVO.*maletas 0$/]] }, "a1-tablero": { rondas: [[/escalera/i, /flaps|alas|grados/i, /clip/i]] },
  "lc6-careo": {}, "lc8-predice": { rondas: [[/billetes [3-9]$/]] }, "a2-mapa": { pulsa: /^(RENO|BOISE|PORTLAND|SACRAMENTO)/ }, "a2-cartel": {}, "a2-busca": {}, "a2-tablero": { rondas: [[/Alaska|madre/i], [/pilotando/i], [/llave/i]] },
  "lc10-predice": { rondas: [[/GRADY|HALSTON|RUIZ/]] }, "lc11-luz": {}, "a3-sospecha": { rondas: [[/./]], uno: true }, "a3-tablero": { rondas: [[/clip/i, /pie|arrastra|cojea|huella/i, /taza/i]] }, "lc12-letras": {}, "a3-pruebas": {}, "a3-anagrama": { letras: "HALSTON" },
};
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); process.on("SIGTERM", () => process.exit(1)); let bad = 0; const errs = [];
for (const [id, how] of Object.entries(PLAN)) {
  if (want.length && !want.includes(id)) continue; const x = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await x.newPage(), t0 = Date.now(); p.on("pageerror", (e) => errs.push(`${id}: ${e.message}`)); p.on("console", (m) => m.type() === "error" && errs.push(`${id}: ${m.text()}`)); await p.routeWebSocket(/./, () => {});
  await p.goto(`${process.env.BASE ?? "http://localhost:5190"}/la-consulta/?paso=${id}&hasta=${id}`); await p.waitForFunction(() => window.tinta?.step); await p.waitForTimeout(700);
  const st = () => p.evaluate(() => ({ done: !!window.tinta.done, phase: window.tinta.phase, beat: JSON.parse(localStorage.getItem("eternal.la-consulta.tinta.v1") ?? "{}").beat ?? 0 }));
  const seen = (q) => p.evaluate((q) => [...document.querySelectorAll(q)].filter((e) => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").map((e) => e.getAttribute("aria-label") || e.textContent), q);
  let tabs = 0; const focused = () => p.evaluate(() => { const a = document.activeElement; return a?.tagName === "BUTTON" ? a.getAttribute("aria-label") || a.textContent : ""; });
  const go = async (is) => { for (let i = 0; i < 48; i++) { const f = await focused(); if (f && is(f)) return true; await p.keyboard.press("Tab"); tabs++; } return false; }, hit = async (is) => { if (!(await go(is))) return false; await p.keyboard.press("Enter"); await p.waitForTimeout(110); return true; };
  let round = 0, tried = new Set(), stuck = 0, last = -1, lost = ""; if (dir !== "-") { await p.keyboard.press("Tab"); await p.waitForTimeout(200); await p.screenshot({ path: `${dir}/${id}.jpg`, type: "jpeg", quality: 80 }); }
  while (Date.now() - t0 < 42000) {
    const s = await st(); if (s.done) break; if (s.beat !== last) { last = s.beat; tried = new Set(); stuck = 0; }
    if (how.letras && s.phase === "anagrama") { for (const ch of how.letras) await hit((f) => f === `Letra ${ch}`); for (let i = 0; i < 12 && !(await st()).done; i++) { await p.waitForTimeout(350); await p.keyboard.press("ArrowRight"); } break; }
    const list = await seen("#capa button.punto"), check = (await seen("#capa button")).find((n) => /^(COMPROBAR|ELEGIR)$/.test(n));
    if (how.rondas && list.length && how.rondas[round]) { for (const re of how.rondas[round]) for (const n of list.filter((n) => re.test(n)).slice(0, how.uno ? 1 : 99)) if (!(await hit((f) => f === n))) lost = n; if (!(await hit((f) => /^(COMPROBAR|ELEGIR)$/.test(f)))) lost = "COMPROBAR"; round++; for (let i = 0; i < 16; i++) { await p.waitForTimeout(300); const z = await st(); if (z.done || z.beat !== s.beat) break; await p.keyboard.press("ArrowRight"); } await p.waitForTimeout(300); continue; }
    const next = (how.rondas ? [] : list).filter((n) => !tried.has(n) && (!how.pulsa || how.pulsa.test(n)))[0];
    if (next) { tried.add(next); if (!(await hit((f) => f === next))) lost = next; await p.waitForTimeout(260); continue; }
    await p.keyboard.press("ArrowRight"); await p.waitForTimeout(260); if (++stuck > 26 && !how.rondas) { tried = new Set(); stuck = 0; } void check;
  }
  const s = await st(); if (!s.done) bad++; console.log(s.done ? "bien" : "MAL ", id.padEnd(13), `${((Date.now() - t0) / 1000).toFixed(1)} s · ${tabs} tabulaciones${lost ? ` · no se alcanza «${lost}»` : ""}${s.done ? "" : ` · se queda en ${s.phase}, ${JSON.stringify(await seen("#capa button"))}`}`); await x.close();
}
console.log(bad ? `${bad} sin resolver` : "todo se resuelve con el teclado", "· errores", JSON.stringify(errs)); await b.close();
