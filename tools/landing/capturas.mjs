// Imagen para compartir y respaldo sin 3D de la portada. Uso: PLAYWRIGHT=<ruta a playwright/index.mjs> node tools/landing/capturas.mjs <carpeta>
const { chromium } = await import(process.env.PLAYWRIGHT ?? "playwright"); const out = process.argv[2], b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu"] });
for (const [n, w, h, css] of [["og", 1200, 630, ".barra,.botonera,.nota,.texto p,.boton{display:none!important}.portada>.texto{top:150px!important;padding-top:0;width:530px!important}.texto h1{font-size:52px!important}"], ["edificio", 1920, 1080, ".barra,.botonera,main,footer{display:none!important}"]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } }); await p.goto("http://localhost:5190/"); await p.waitForFunction(() => window.casa?.lista(), null, { timeout: 40000 }); await p.addStyleTag({ content: css }); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${n}.png` }); await p.close();
}
await b.close();
