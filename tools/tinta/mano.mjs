// Escribe consultas a mano, tecla a tecla, con un fallo por medio, y enseña lo que contesta la máquina.
// node tools/tinta/mano.mjs <carpeta|-> [misión…]     p. ej. node tools/tinta/mano.mjs /tmp/x lc1 lc3 lc10
// node tools/tinta/mano.mjs <carpeta|-> fallos [misión…]   cuatro misiones con varios fallos típicos cada una
// Comprueba además que Intro hace línea nueva aunque haya sugerencias, que se deshace, que se pega y que se sigue con el teclado.
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
const [dir = "-", ...ids] = process.argv.slice(2), want = ids.length ? ids : ["lc1", "lc3", "lc10"]; if (dir !== "-") mkdirSync(dir, { recursive: true });
/** Lo que escribe mal quien está aprendiendo. */
const WRONG = {
  lc1: "SELECT asiento nombre\nFROM pasajeros;", lc2: "SELECT *\nFROM pasajeros\nWHERE asiento = 18C;", lc3: "SELECT asiento, nombre\nFROM pasajeros\nWHERE pago = 'EFECTIVO' OR maletas = 0;", lc4: "SELECT hora, quien\nFROM llamadas\nORDER BY hora\nLIMIT 1;",
  lc5: "SELECT ciudad\nFROM billetes;", lc6: "SELECT COUNT(*) AS cuantos, SUM(valor), AVG(valor) AS media\nFROM billetes;", lc7: "SELECT ciudad, COUNT(*) AS cuantos\nFROM billetes\nGROUP ciudad;", lc8: "SELECT ciudad, COUNT(*) AS cuantos\nFROM billetes\nWHERE COUNT(*) >= 3\nGROUP BY ciudad;",
  lc9: "SELECT nombre, lugar\nFROM turnos\nJOIN empleados;", lc10: "SELECT empleados.nombre\nFROM empleados\nLEFT JOIN turnos ON empleados.ficha = turnos.ficha\nWHERE turnos.ficha = NULL;", lc11: "UPDATE billetes\nSET parada = 'RENO-27';", lc12: "SELECT viajes.empleado, COUNT(*) AS veces\nFROM billetes\nJOIN viajes ON billetes.parada = viajes.parada\nGROUP BY viajes.empleado;",
};
/** Cuatro misiones de actos distintos con los fallos que más se repiten: falta el FROM, punto y coma en medio, columnas al revés, UPDATE sin WHERE y comillas dobles. */
const FALLOS = {
  lc2: { mal: [["falta el FROM", "SELECT *\nWHERE asiento = '18C';"], ["punto y coma en medio", "SELECT *\nFROM pasajeros;\nWHERE asiento = '18C';"], ["comillas de otro programa", "SELECT *\nFROM pasajeros\nWHERE asiento = “18C”;"]], bien: 'SELECT *\nFROM pasajeros\nWHERE asiento = "18C";' },
  lc7: { mal: [["columnas al revés", "SELECT COUNT(*) AS cuantos, ciudad\nFROM billetes\nGROUP BY ciudad;"], ["falta el FROM", "SELECT ciudad, COUNT(*) AS cuantos\nGROUP BY ciudad;"]] },
  lc9: { mal: [["columnas al revés", "SELECT turnos.lugar, empleados.nombre\nFROM turnos\nJOIN empleados ON turnos.ficha = empleados.ficha;"], ["punto y coma en medio", "SELECT empleados.nombre, turnos.lugar\nFROM turnos;\nJOIN empleados ON turnos.ficha = empleados.ficha;"]] },
  lc11: { mal: [["UPDATE sin WHERE", "UPDATE billetes\nSET parada = 'RENO-27';"], ["falta la columna", "UPDATE billetes\nSET 'RENO-27'\nWHERE serie = 'L-0418';"]], bien: 'UPDATE billetes\nSET parada = "RENO-27"\nWHERE serie = "L-0418"' },
};
const many = ids[0] === "fallos"; if (many) { const some = ids.slice(1); want.splice(0, want.length, ...(some.length ? some : Object.keys(FALLOS))); }
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] }), ctx = await b.newContext({ viewport: { width: +(process.env.ANCHO ?? 1440), height: +(process.env.ALTO ?? 810) } });
const p = await ctx.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text())); await p.routeWebSocket(/./, () => {}); process.on("SIGTERM", () => process.exit(1));
const phase = (...w) => p.waitForFunction((w) => w.includes(window.tinta?.phase), w, { timeout: 25000 }), text = () => p.evaluate(() => [...document.querySelectorAll(".cm-line")].map((l) => l.textContent).join("\n")), answer = () => p.evaluate(() => document.querySelector("#lectura").textContent), shot = (n) => (dir === "-" ? null : p.screenshot({ path: `${dir}/${n}.jpg`, type: "jpeg", quality: 82 }));
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(`   ${ok ? "bien" : "MAL "}  ${what}`); };
for (const id of want) {
  await p.goto(`http://localhost:5190/la-consulta/?paso=${id}&hasta=${id}`); await phase("escribir"); const sol = await p.evaluate(async (id) => { const { CONTENT } = await import("/src/stories/la-consulta/content.ts"); return CONTENT.missions.find((m) => m.id === id).sql.solution; }, id);
  console.log(id); let k = 0;
  for (const [what, bad_] of many ? FALLOS[id].mal : [["el fallo de siempre", WRONG[id]]]) {
    k++; await p.keyboard.press("Meta+a"); await p.keyboard.type(bad_, { delay: 22 }); await p.waitForTimeout(80); check((await text()) === bad_, `${what}: lo escrito es lo que queda en el papel` + ((await text()) === bad_ ? "" : ": " + JSON.stringify(await text())));
    await shot(`${id}-${k}-mal-escrito`); await p.keyboard.press("Meta+Enter"); await phase("mesa", "mal"); if ((await p.evaluate(() => window.tinta.phase)) === "mesa") { await p.waitForTimeout(700); await p.keyboard.press("Escape"); } await phase("mal"); await p.waitForTimeout(150); const a = await answer(); check(a.length > 20 && !/Suele faltar|mensaje original/.test(a), `contesta: ${a}`); await shot(`${id}-${k}-contesta`);
  }
  const wrong = many ? FALLOS[id].mal.at(-1)[1] : WRONG[id], good = (many && FALLOS[id].bien) || sol.replace(/^ +/gm, "");
  await p.keyboard.press("Meta+a"); await p.keyboard.press("Backspace"); await p.keyboard.press("Meta+z"); await p.waitForTimeout(60); check((await text()) === wrong, "deshacer recupera lo borrado");
  await p.keyboard.press("Meta+a"); if (id === want[0] && !many) { await p.evaluate((s) => { const d = new DataTransfer(); d.setData("text/plain", s); document.querySelector(".cm-content").dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); }, sol); } else await p.keyboard.type(good, { delay: 14 }); await p.waitForTimeout(60); check((await text()).replace(/^ +/gm, "") === good.replace(/^ +/gm, ""), (id === want[0] && !many ? "pegar" : "escribir la buena") + ((await text()).replace(/^ +/gm, "") === good.replace(/^ +/gm, "") ? "" : ": " + JSON.stringify(await text())));
  await p.keyboard.press("Control+Enter"); await phase("mesa", "bien"); if ((await p.evaluate(() => window.tinta.phase)) === "mesa") { await p.waitForTimeout(1500); await shot(`${id}-3-tarjetas`); await p.keyboard.press("Escape"); } await phase("bien"); await p.waitForTimeout(500); console.log("   la máquina:", await answer()); await shot(`${id}-4-bien`);
  await p.keyboard.press("Enter"); await p.waitForFunction(() => window.tinta.done, null, { timeout: 8000 }).then(() => check(true, "Intro sigue la historia"), () => check(false, "Intro sigue la historia"));
}
console.log(bad ? `${bad} FALLOS` : "todo bien", "· errores de consola", JSON.stringify(errs)); await b.close();
