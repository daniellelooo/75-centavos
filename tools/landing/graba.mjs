// Graba una página a velocidad real con los cuadros del propio navegador y une trozos en un mp4 sin sonido para las placas
// de la portada o los videos. Uso: const g = await graba(page, carpeta); ...jugar...; await g.para(); g.corta([[3, 5.5], [20, 23]], "public/clips/x.mp4")
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
export async function graba(p, dir, { calidad = 93 } = {}) {
  rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); const cdp = await p.context().newCDPSession(p), cuadros = [], t0 = Date.now() / 1000; let n = 0;
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => { const f = `${dir}/${String(n++).padStart(5, "0")}.jpg`; cuadros.push({ f, t: metadata.timestamp - t0 }); writeFileSync(f, Buffer.from(data, "base64")); void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {}); });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: calidad, everyNthFrame: 1 });
  return {
    cuadros, ahora: () => Date.now() / 1000 - t0, para: () => cdp.send("Page.stopScreencast"),
    corta: (trozos, salida, o) => corta(cuadros, dir, trozos, salida, o),
  };
}

/** trozos: [desde, hasta, velocidad = 1, recorte = [x, y, ancho, alto]] en segundos desde que empezó a grabar. */
export function corta(cuadros, dir, trozos, salida, { ancho = 960, alto = 540, fps = 30, crf = 27 } = {}) {
  const entradas = []; let total = 0;
  const filtros = trozos.map(([a, b, v = 1, r], i) => {
    const k = cuadros.filter((c) => c.t >= a && c.t < b).sort((x, y) => x.t - y.t).filter((c, n, q) => !n || c.t > q[n - 1].t), l = k.map((c, n) => `file '${c.f}'\nduration ${(((k[n + 1]?.t ?? b) - c.t) / v).toFixed(4)}`); total += (b - k[0].t) / v;
    writeFileSync(`${dir}/trozo${i}.txt`, l.join("\n") + `\nfile '${k.at(-1).f}'\n`); entradas.push("-f", "concat", "-safe", "0", "-i", `${dir}/trozo${i}.txt`);
    return `[${i}]fps=${fps},trim=0:${((b - k[0].t) / v).toFixed(3)},setpts=PTS-STARTPTS${r ? `,crop=${r[2]}:${r[3]}:${r[0]}:${r[1]}` : ""},scale=${ancho}:${alto}:flags=lanczos,setsar=1[t${i}]`;
  });
  execFileSync("ffmpeg", ["-v", "error", "-y", ...entradas, "-filter_complex", filtros.join(";") + ";" + trozos.map((_, i) => `[t${i}]`).join("") + `concat=n=${trozos.length}:v=1:a=0,format=yuv420p[v]`, "-map", "[v]", "-c:v", "libx264", "-preset", "slower", "-crf", String(crf), "-movflags", "+faststart", "-an", salida]);
  console.log(salida, total.toFixed(1) + " s", Math.round(statSync(salida).size / 1024) + " KB");
}
