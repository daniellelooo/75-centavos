// Juega 75 Centavos de verdad, desde cero: ratón, teclado y partida guardada en un perfil aparte. Sin ?auto.
//   node tools/maqueta/juega.mjs <carpeta> [hasta=fin] [estado.json]     p. ej. node tools/maqueta/juega.mjs /tmp/j m10
// Falla a propósito un intento en varias misiones, recarga a mitad de tres, salta unos interludios y mira otros.
// Con estado.json retoma la partida que dejó ahí la última vez (lo escribe al acabar o al atascarse).
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir, hasta = "fin", estado = ""] = process.argv.slice(2); mkdirSync(dir, { recursive: true });
const ANCHO = +(process.env.W ?? 1280), ALTO = +(process.env.H ?? 720), BASE = process.env.BASE ?? "http://localhost:5190", RUTA = process.env.RUTA ?? "/maqueta/";
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] });
const c = await b.newContext({ viewport: { width: ANCHO, height: ALTO }, acceptDownloads: true, ...(estado && existsSync(estado) ? { storageState: estado } : {}) }), p = await c.newPage();
await p.routeWebSocket(/localhost:5190/, () => {}); await c.addInitScript(() => { if (!localStorage.getItem("75centavos.settings.v1")) localStorage.setItem("75centavos.settings.v1", JSON.stringify({ texto: "rapido", sfxVol: 0.5 })); });
const errores = [], raro = []; p.on("pageerror", (e) => errores.push("pageerror " + e.message)); p.on("console", (m) => m.type() === "error" && errores.push("console " + m.text()));
const t0 = Date.now(), seg = () => String(Math.round((Date.now() - t0) / 1000)).padStart(4) + "s", di = (...a) => console.log(seg(), ...a); let nf = 0;
const foto = async (n) => p.screenshot({ path: `${dir}/${String(nf++).padStart(3, "0")}-${n}.jpg`, type: "jpeg", quality: 72 });
const deja = async () => { if (estado) writeFileSync(estado, JSON.stringify(await c.storageState())); };
process.on("SIGTERM", async () => { di("cortada"); await deja().catch(() => {}); process.exit(1); });

const entra = async () => { await p.goto(BASE + RUTA); await p.waitForSelector(".portada button", { timeout: 60000 }); await p.waitForTimeout(600); };
const mira = () => p.evaluate(() => {
  const v = (s) => { const e = document.querySelector(s); return !!e && !e.hidden && e.getClientRects().length > 0; }, q = window.maqueta, L = q?.otra?.userData?.cinta, t = document.querySelector(".tarjeta");
  return { fase: q?.phase ?? "", done: q?.done ?? -1, main: q?.libre ? q.main : null, tarjeta: v(".tarjeta") ? t.innerText.replace(/\s+/g, " ") : "", elige: document.querySelectorAll(".elige button").length, hoja: v(".tr-hoja"), ficha: v(".expediente"), saltar: v(".saltar"), rubrica: v(".rubrica"), portada: v(".portada"), cristal: v(".cristal.on"),
    guia: v(".llaves-guia") ? document.querySelector(".llaves-guia").innerText : "", toca: !!L?.toca?.(0.05), corre: !!L && L.s > 0.01 && !L.fin && !L.corte, llaves: !!L, acto: v(".acto h2") ? document.querySelector(".acto h2").innerText : "" };
});
/** Datos de la misión abierta, leídos del propio juego. */
const mision = () => p.evaluate(async () => {
  const [{ MISSIONS }, { TRAINING }, { REVUELTOS }] = await Promise.all([import("/src/game/missions.ts"), import("/src/game/training.ts"), import("/src/maqueta/game/revueltos.ts")]), t = document.querySelector(".cristal").getAttribute("aria-label").replace("Terminal. ", "");
  const m = [...MISSIONS, ...TRAINING.flatMap((s) => s.exercises)].find((x) => x.title === t); return { id: m.id, kind: m.kind ?? "", sol: m.hints.at(-1), predict: m.predict?.answer, spot: m.spot?.answer, tiras: REVUELTOS[m.id]?.lineas.length ?? 0 };
});
/** Punto de la pantalla donde está lo que toca usar. */
const donde = (id) => p.evaluate((i) => { const q = window.maqueta, s = q.world.spots.find((x) => x.id === i), V = q.cam.cam.position.clone(); if (s) V.set(...s.box.p); else if (q.figs[i]) V.copy(q.figs[i].position).setY(0.95); else if (i === "puerta") V.set(q.world.marks.puerta.p[0] - 0.3, 1.2, q.world.marks.puerta.p[1]); else return null; const [x, y] = q.cam.screen(V); return { x, y }; }, id);
const pausa = (ms) => p.waitForTimeout(ms);
/** Espera a que la cámara se quede quieta, como quien mira antes de hacer clic. */
const quieta = () => p.evaluate(async () => { const c = window.maqueta.cam.cam.position; let a = c.clone(), n = 0; for (let i = 0; i < 60 && n < 3; i++) { await new Promise((r) => setTimeout(r, 90)); n = a.distanceTo(c) < 0.03 ? n + 1 : 0; a = c.clone(); } });

/** Resuelve la terminal abierta como lo haría una persona (rápida). */
const terminal = async () => {
  const m = await mision(), fallar = ["m2", "m5", "m9", "m13", "m18", "m22", "m27"].includes(m.id); await pausa(700);
  if (await p.isVisible(".cristal .reto")) {
    if (m.predict !== undefined) { const ops = await p.$$(".opciones button"); await (fallar ? ops.find((_, i) => i !== 0) ?? ops[0] : await p.$(`.opciones [data-i="${m.predict}"]`)).click(); await p.click(".tras .seguir", { timeout: 6000 }); }
    else if (m.spot !== undefined) { await p.click(`.registro [data-i="${m.spot === 0 ? 1 : 0}"]`); await pausa(200); await p.click(`.registro [data-i="${m.spot}"]`); await p.click(".tras .seguir"); }
    else { // tiras: con el teclado, menos en m18, que va con el ratón
      if (fallar) { await p.click(".probar"); await pausa(700); }
      for (let n = 0; n < m.tiras; n++) {
        const i = await p.evaluate((k) => [...document.querySelectorAll(".tiras li")].findIndex((l) => +l.dataset.i === k), n); if (i === n) continue;
        if (m.id === "m18") { const a = await (await p.$$(".tiras li"))[i].boundingBox(), z = await (await p.$$(".tiras li"))[n].boundingBox(); await p.mouse.move(a.x + 60, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 60, z.y + z.height * 0.3, { steps: 12 }); await pausa(60); await p.mouse.move(a.x + 60, z.y + z.height * 0.2, { steps: 3 }); await p.mouse.up(); await pausa(220); }
        else { await p.focus(`.tiras li[data-i="${n}"] button`); await p.keyboard.press("Space"); for (let k = i; k > n; k--) { await p.keyboard.press("ArrowUp"); await pausa(30); } await p.keyboard.press("Space"); }
      }
      await pausa(200); await foto(`${m.id}-tiras`); await p.click(".probar"); await p.waitForFunction(() => document.querySelector(".probar")?.textContent === "Escribir el programa", null, { timeout: 8000 }).catch(() => raro.push(`${m.id}: las tiras no quedaron en orden`)); await p.click(".probar");
    }
    await p.waitForSelector(".taller:not([hidden])", { timeout: 6000 });
  }
  const escribe = async (t) => { await p.click(".cm-content"); await p.keyboard.press("Meta+A"); await p.keyboard.press("Backspace"); await p.keyboard.insertText(t); await pausa(120); };
  if (fallar) { await escribe(m.sol.replace(/;?\s*$/, "") + "\nconsole.lg(1);"); await p.click(".taller .run"); await p.waitForFunction(() => /No entiendo|Error|cuadra|Ruth|Sam|Kessler/.test(document.querySelector(".salida")?.innerText ?? ""), null, { timeout: 8000 }); await pausa(500); await foto(`${m.id}-fallo`); }
  await escribe(m.sol); if (m.id.length % 2) await p.click(".taller .run"); else await p.keyboard.press("Control+Enter");
  const ok = await p.waitForSelector(".cristal.resuelto", { timeout: 15000 }).then(() => true, () => false);
  if (!ok) { await foto(`${m.id}-no`); raro.push(`${m.id}: la solución no pasa. ${(await p.innerText(".salida")).slice(0, 160)}`); await escribe(m.sol); await p.click(".taller .run"); await p.waitForSelector(".cristal.resuelto", { timeout: 15000 }); }
  if (["m3", "m5", "m16", "m21", "m28"].includes(m.id)) { await p.click(".despacio"); await p.waitForSelector(".lenta:not([hidden])", { timeout: 9000 }); await pausa(500); for (let i = 0; i < 9; i++) { await p.keyboard.press("ArrowRight"); await pausa(70); } await foto(`${m.id}-lenta`); await p.keyboard.press("Escape"); await pausa(300); }
  await p.click(".taller .run"); di("  resuelta", m.id, m.kind); await pausa(500);
};

let ultFase = "", ultDone = -1, firma = "", desde = Date.now(), pulsada = false, clicMal = 0, recargadas = new Set(), tInicio = Date.now(); const actos = [];
await entra(); await foto("portada"); await p.click(".portada button[data-r=seguir]");
for (;;) {
  const s = await mira();
  if (s.fase !== ultFase) {
    const q = await p.evaluate(() => ({ ...window.maqueta.renderer.info.memory, mb: Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1048576) })); // por si algo se queda sin soltar
    di(s.fase, `(${Math.round((Date.now() - tInicio) / 1000)} s la anterior; ${q.geometries} geometrías, ${q.textures} texturas, ${q.mb} MB)`); tInicio = Date.now(); ultFase = s.fase; if (hasta !== "fin" && +s.fase.slice(1) > +hasta.slice(1)) break; }
  if (s.acto && actos.at(-1) !== s.acto) { actos.push(s.acto); await foto(`acto-${actos.length}`); }
  if (errores.length && !s.avisado) for (const e of errores.splice(0)) { di("  ERROR", e.slice(0, 200)); raro.push("consola: " + e.slice(0, 200)); }
  const f = JSON.stringify([s.fase, s.main, s.tarjeta, s.elige, s.hoja, s.ficha, s.rubrica, s.portada, s.cristal, s.guia, s.corre]); if (f !== firma) { firma = f; desde = Date.now(); }
  if (Date.now() - desde > 75000) { await foto("atascada"); di("ATASCADA", f); raro.push("atascada en " + f); break; }

  if (s.llaves) { // la noche de las llaves: la barra, justo cuando pasa lo que no debe leer
    const q = /Pruébalas/.test(s.guia) ? true : s.corre && s.toca; if (q !== pulsada) { pulsada = q; await p.keyboard[q ? "down" : "up"]("Space"); if (q && Math.random() < 0.25) await foto("llaves"); }
    if (s.tarjeta && !s.corre) { await p.keyboard.up("Space"); pulsada = false; await p.keyboard.press("Space"); await pausa(90); } else await pausa(22); continue;
  }
  if (s.rubrica) { await p.fill(".rubrica input", "Alguien"); await pausa(900); await foto("recibo"); const [d] = await Promise.all([p.waitForEvent("download", { timeout: 15000 }).catch(() => null), p.click(".rubrica button:has-text('Guardar')")]); if (d) await d.saveAs(`${dir}/recibo.jpg`); else raro.push("el recibo no se descargó"); await p.click(".rubrica button:has-text('Volver')"); await pausa(1500); continue; }
  if (s.portada && s.fase === "fin") { await pausa(1500); await foto("fin"); di("FIN"); break; }
  if (s.cristal) {
    try { await terminal(); } catch (e) { await foto("roto"); await deja(); di("  ROTO", s.fase, String(e.message ?? e).split("\n")[0]); raro.push(`${s.fase}: la terminal no respondió a «${String(e.message ?? e).split("\n")[0]}»`); break; }
    await deja(); continue;
  }
  if (s.elige) { await pausa(560); await foto(`${s.fase}-elige`); await p.keyboard.press(String(1 + Math.floor(Math.random() * s.elige))); await pausa(900); continue; }
  if (s.tarjeta) { await p.keyboard.press("Space"); await pausa(90); continue; }
  if (/Sella|Queda/.test(s.guia)) { for (let k = 0; k < 3; k++) { await p.keyboard.press(["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"][Math.floor(Math.random() * 4)]); await pausa(120); } await p.keyboard.press("Space"); await pausa(900); if (Math.random() < 0.5) await foto("cebo"); continue; }
  if (s.hoja) {
    const i = await p.evaluate(async () => { const [{ DEDUCTIONS }, { TRACES }] = await Promise.all([import("/src/game/deductions.ts"), import("/src/game/trace.ts")]), t = document.querySelector(".tr-hoja h3")?.innerText.trim(), q = [...Object.values(DEDUCTIONS).flatMap((d) => d?.questions ?? []), ...Object.values(TRACES).flatMap((d) => d.questions)].find((x) => (x.q ?? x.ask).trim() === t); return q ? q.answer : 0; });
    const k = await p.$(`.tr-hoja:last-of-type [data-i="${i}"]:not(:disabled):not(.bien)`); if (k) { if (Math.random() < 0.15) await foto(s.fase + "-hoja"); await k.click({ timeout: 2500 }).catch(async () => { const n = await k.$eval("kbd", (x) => x.textContent).catch(() => ""); if (n) await p.keyboard.press(n); }); } await pausa(260); continue;
  }
  if (s.ficha) { await pausa(500); await foto("ficha"); await p.click(".expediente button[data-r=seguir]"); await pausa(700); await deja(); continue; }
  if (s.saltar) { const pares = actos.length % 2 === 0; if (pares) { await foto("salto"); await p.keyboard.press("Escape"); } await pausa(700); continue; }
  if (s.main) {
    if (["m4", "m12", "m23"].includes(s.fase) && !recargadas.has(s.fase)) { recargadas.add(s.fase); di("  recarga a mitad de", s.fase); await entra(); await p.click(".portada button[data-r=seguir]"); await pausa(800); continue; }
    if (s.done !== ultDone) { ultDone = s.done; await pausa(300); await foto(s.fase); }
    await quieta(); if (!(await p.evaluate((m) => window.maqueta.libre && window.maqueta.main === m, s.main))) continue;
    const at = await donde(s.main); if (at && at.x > 4 && at.y > 4 && at.x < ANCHO - 4 && at.y < ALTO - 4) { await p.mouse.move(at.x, at.y); await p.mouse.click(at.x, at.y); } else if (at) { // fuera de la pantalla: tiene que salir el papelito del borde
      const papelito = await p.waitForSelector(".rumbo:not([hidden])", { timeout: 4000 }).catch(() => null); if (papelito) { await foto(`${s.fase}-rumbo`); await papelito.click({ timeout: 2000 }).catch(() => raro.push(`${s.fase}: el papelito de ${s.main} no se dejó pulsar`)); } else raro.push(`${s.fase}: ${s.main} queda fuera de la pantalla (${Math.round(at.x)}, ${Math.round(at.y)}) y nada lo señala`);
    }
    const fue = await p.waitForFunction((m) => window.maqueta.main !== m || !window.maqueta.libre, s.main, { timeout: 7000 }).then(() => true, () => false);
    if (!fue) { clicMal++; raro.push(`${s.fase}: el clic en ${s.main} no llegó; se usa el atajo`); await p.evaluate((i) => void window.maqueta.goTo(i), s.main); } await pausa(250); continue;
  }
  await p.keyboard.press("Space"); await pausa(300); // vigilias y escenas: se aceleran como haría cualquiera
}
const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); const f = () => { n++; performance.now() - t < 1500 ? requestAnimationFrame(f) : r(Math.round(n / 1.5)); }; requestAnimationFrame(f); }));
await deja(); di("actos", actos.join(" / ")); di("fps al final", fps); di("raro", raro.length ? "\n  - " + [...new Set(raro)].join("\n  - ") : "nada"); await b.close();
