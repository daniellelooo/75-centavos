// Toma L, los otros juegos: L2 La consulta (la portada y el hombre en la escalera), L3 Código Cuervo (el libro que se abre) y L4
// Medianoche (la consola que arranca). node tools/videos/otros.mjs <carpeta> <consulta|cuervo|medianoche> [cuadrada|vertical|ancha]
import { abre } from "./camara.mjs";
const [dir, que, forma = que === "consulta" ? "ancha" : "cuadrada"] = process.argv.slice(2), F = { cuadrada: [720, 702, 1.5], vertical: [720, 1280, 1.5], ancha: [1280, 720, 1.5] }[forma];
const c = await abre({ ancho: F[0], alto: F[1], dpr: F[2], dir }), { p } = c;
if (que === "consulta") {
  await c.ve("/la-consulta/"); await p.waitForFunction("window.tinta", null, { timeout: 30000 }); await p.waitForTimeout(2600);
await c.empieza(`L2-la-consulta-${forma}`); await c.corre(2.2); await p.keyboard.press("Enter"); await c.corre(0.9);
  // se adelanta sin grabar hasta la última viñeta del prólogo: el hombre en la escalera, con la lluvia
  const oye = () => p.evaluate(() => document.querySelector("#lectura")?.textContent ?? ""); for (let i = 0; i < 40 && !/peldaño/i.test(await oye()); i++) { await p.keyboard.press("ArrowRight"); for (let k = 0; k < 20 && !/peldaño/i.test(await oye()); k++) await c.corre(1 / 30, { mudo: true }); }
  await c.corre(5.4); await c.corta();
} else if (que === "cuervo") {
  await c.ve("/codigo-cuervo/"); await p.waitForFunction("window.J", null, { timeout: 40000 }); await p.waitForTimeout(3200);
  await c.empieza(`L3-codigo-cuervo-${forma}`); await c.corre(2); await c.clic(".portada .rojo", 6.4); await c.corta();
} else {
  await c.ve("/medianoche/"); await p.waitForTimeout(1200);
  await c.empieza(`L4-medianoche-${forma}`); await c.corre(8); await c.corta();
}
console.log(c.resumen.join("\n"), c.errores.length ? c.errores : "sin errores"); await c.cierra();
