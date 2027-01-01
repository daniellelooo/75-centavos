// Abre la pausa, la libreta y las opciones en mitad de cada clase de página y comprueba que al cerrar todo sigue donde estaba.
// node tools/tinta/menus.mjs <carpeta|-> [mision] [lc1-antes] [lc6-careo] [a1-tablero]…      (BASE=http://localhost:5196 para una compilación)
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir = "-", ...want] = process.argv.slice(2), todo = (id) => !want.length || want.includes(id); if (dir !== "-") mkdirSync(dir, { recursive: true });
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio"] }); process.on("SIGTERM", () => process.exit(1));
const x = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await x.newPage(), errs = []; let bad = 0, was, s; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); await p.routeWebSocket(/./, () => {});
const at = (q) => p.goto(`${process.env.BASE ?? "http://localhost:5190"}/la-consulta/${q}`), rest = (ms) => p.waitForTimeout(ms), is = (ok, t) => { if (!ok) bad++; console.log(ok ? "bien" : "MAL ", t); }, shot = async (n) => { if (dir !== "-") await p.screenshot({ path: `${dir}/${n}.jpg`, type: "jpeg", quality: 84 }); };
const see = () => p.evaluate(() => { const a = document.activeElement; return { phase: window.tinta.phase, step: window.tinta.step, menu: !!document.querySelector("#capa[inert]"), focus: a?.closest(".cm-editor") ? "papel" : a?.getAttribute("aria-label") || a?.textContent?.trim().slice(0, 30) || a?.tagName, text: document.querySelector(".cm-content")?.innerText ?? "", lectura: document.querySelector("#lectura")?.textContent ?? "" }; });
const press = (n) => p.getByRole("button", { name: n, exact: true }).first().click();

// en una misión, escribiendo
if (todo("mision")) {
await at("?paso=lc7&hasta=lc7"); await p.waitForFunction(() => window.tinta?.phase === "escribir"); await rest(900); await p.keyboard.type("SELECT ciudad"); was = await see(); is(was.focus === "papel", "la misión empieza con el cursor en el papel");
await p.mouse.move(640, 20); await rest(300); await press("Pausa, libreta y opciones (Escape)"); await rest(500); s = await see(); is(s.menu, "misión: la pausa se abre con la pestaña de arriba"); await shot("pausa-mision");
await press("OPCIONES"); await rest(500); await shot("opciones-mision"); await press("LETRA: ENORME"); await rest(150); await press("LISTO"); await rest(400); await p.keyboard.press("Escape"); await rest(500); s = await see(); is(!s.menu && s.text === was.text, "misión: al volver, el papel sigue igual"); is(s.focus === "papel", `misión: el cursor vuelve al papel (${s.focus})`);
await p.keyboard.type(", COUNT(*)"); s = await see(); is(s.text.includes("SELECT ciudad, COUNT(*)"), `misión: se sigue escribiendo donde se dejó (${JSON.stringify(s.text.slice(-40))})`); const clip = await p.evaluate(() => { const e = document.querySelector(".encargo"); return e.scrollHeight - e.clientHeight; }); is(clip < 3, `misión: con la letra cambiada a mitad el encargo cabe entero (${clip})`); await shot("mision-enorme");
await p.keyboard.press("Escape"); await rest(200); s = await see(); is(!s.menu && s.focus !== "papel", "misión: un Escape saca el cursor del papel"); await p.keyboard.press("Tab"); await p.keyboard.press("Tab"); s = await see(); is(s.focus !== "papel" && s.focus !== "BODY", `misión: y el tabulador sigue por los botones (${s.focus})`); await p.keyboard.press("Escape"); await rest(500); s = await see(); is(s.menu, `misión: otro Escape abre la pausa (foco en ${s.focus})`); if (s.menu) { await p.keyboard.press("Escape"); await rest(400); }
await p.mouse.move(640, 20); await rest(300); await press("Pausa, libreta y opciones (Escape)"); await rest(300); await press("OPCIONES"); await rest(300); await press("LETRA: NORMAL"); await p.keyboard.press("Escape"); await rest(300); s = await see(); is(!s.menu, "opciones: Escape vuelve al juego");
}

// en una página de historia, en un careo, en el tablero y en la mesa de tarjetas
for (const [id, phase, wait] of [["lc1-antes", "historia", 2600], ["lc6-careo", "careo", 9000], ["a1-tablero", "tablero", 1800], ["a3-pruebas", "pruebas", 1800], ["a2-mapa", "mapa", 1500]]) {
  if (!todo(id)) continue;
  await at(`?paso=${id}&hasta=${id}`); await p.waitForFunction(() => window.tinta?.step); const t0 = Date.now(); while (Date.now() - t0 < 14000 && (await see()).phase !== phase) { await p.keyboard.press("ArrowRight"); await rest(200); } await rest(Math.min(wait, 1800)); was = await see();
  await p.keyboard.press("Escape"); await rest(500); s = await see(); is(s.menu, `${phase}: Escape abre la pausa`); await shot(`pausa-${phase}`); await press("LIBRETA"); await rest(400); await p.keyboard.press("Escape"); await rest(400); s = await see(); is(!s.menu && s.phase === was.phase && s.step === was.step, `${phase}: y al cerrar sigue en el mismo sitio`);
}
console.log(bad ? `${bad} mal` : "todo bien", "· errores", JSON.stringify(errs)); await b.close();
