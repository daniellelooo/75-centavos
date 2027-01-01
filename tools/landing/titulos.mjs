// Rotula a pincel el título de La consulta para su placa de la portada. node tools/landing/titulos.mjs
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs"; import { writeFileSync, rmSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { tmpdir } from "node:os";
const T = tmpdir() + "/titulo.png";
const b = await chromium.launch({ channel: "chrome" }), p = await b.newPage(); await p.goto("http://localhost:5190/tools/landing/titulos.html"); await p.waitForFunction("window.listo"); const u = await p.evaluate("window.listo"); await b.close();
writeFileSync(T, Buffer.from(u.split(",")[1], "base64")); execFileSync("cwebp", ["-quiet", "-q", "88", "-alpha_q", "90", T, "-o", "public/img/portada/titulo-la-consulta.webp"]); rmSync(T); console.log("listo");
