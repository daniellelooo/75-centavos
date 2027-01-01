// Toma L1, Diez días: la portada, Lena pide algo, se escribe y la página cambia. node tools/videos/dias.mjs <carpeta> [cuadrada|vertical|ancha]
import { abre } from "./camara.mjs";
const [dir, forma = "cuadrada"] = process.argv.slice(2), F = { cuadrada: [720, 702, 1.5], vertical: [720, 1280, 1.5], ancha: [1280, 720, 1.5] }[forma];
const c = await abre({ ancho: F[0], alto: F[1], dpr: F[2], dir }); await c.ve("/diez-dias/?prisa=1"); await c.p.waitForFunction("window.J", null, { timeout: 20000 }); await c.p.waitForTimeout(2200);
await c.empieza(`L1-diez-dias-${forma}`); await c.corre(2.6); await c.clic(".portada .boton", 3.2); await c.corta(); console.log(c.resumen.join("\n"), c.errores.length ? c.errores : "sin errores"); await c.cierra();
