// Fotos de los tres mentores de juguete para Retos: de cuerpo entero y de busto con cada ánimo. node tools/landing/mentores.mjs
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs"; import { mkdirSync, rmSync, writeFileSync } from "node:fs"; import { execFileSync } from "node:child_process"; import { tmpdir } from "node:os";
const T = tmpdir() + "/mentor.png", D = "public/img/mentores"; mkdirSync(D, { recursive: true });
const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] }), p = await b.newPage(); p.on("pageerror", (e) => console.log("ERROR", e.message)); await p.goto("http://localhost:5190/tools/landing/mentores.html"); await p.waitForFunction("window.listo", null, { timeout: 20000 });
const POSE = { margarita: ["saluda", "alegre"], gus: ["cruzado", "normal"], rochy: ["", "alegre"] };
for (const [q, [g, a]] of Object.entries(POSE)) for (const [nombre, animo, gesto, busto] of [[q, a, g, false], ...["normal", "sorpresa", "serio", "alegre"].map((m) => [`${q}-${m}`, m, "", true])]) {
  const u = await p.evaluate((x) => window.foto(...x), [q, animo, gesto, busto]); writeFileSync(T, Buffer.from(u.split(",")[1], "base64")); execFileSync("cwebp", ["-quiet", "-q", "84", "-alpha_q", "90", "-resize", busto ? "420" : "500", "0", T, "-o", `${D}/${nombre}.webp`]);
}
rmSync(T, { force: true }); await b.close(); console.log("listo");
