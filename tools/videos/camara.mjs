// Graba los juegos cuadro por cuadro con el reloj de la página en la mano: el video sale liso aunque el equipo esté ocupado.
// La página vive con un reloj propio (cuadros, temporizadores, fecha, animaciones CSS y videos). Mientras no se graba, ese reloj
// sigue al de verdad; al grabar avanza 1/fps por foto. Lo que corre en un Worker (el código del jugador) va a su aire.
//   const c = await abre({ ancho: 540, alto: 526, dpr: 2 }); await c.ve("/diez-dias/"); await c.empieza("toma-a"); await c.corre(2); await c.clic(".boton"); await c.escribe("let x = 1;"); await c.corta();
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { chromium } from "/Users/lelo/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";

const RELOJ = () => {
  if (window.__reloj) return; const R = { raf: requestAnimationFrame.bind(window), ahora: performance.now.bind(performance) }, F = Date, base = F.now();
  let t = 0, id = 1e6, manual = false, antes = R.ahora(); const cuadros = new Map(), tempos = new Map(), vivas = new Map();
  performance.now = () => t; window.Date = class extends F { constructor(...a) { a.length ? super(...a) : super(base + t); } static now() { return base + t; } };
  window.requestAnimationFrame = (f) => (cuadros.set(++id, f), id); window.cancelAnimationFrame = (i) => { cuadros.delete(i); };
  const pon = (f, ms, a, cada) => (tempos.set(++id, { f, a, at: t + Math.max(0, +ms || 0), cada }), id), quita = (i) => { tempos.delete(i); };
  window.setTimeout = (f, ms, ...a) => pon(f, ms, a, 0); window.setInterval = (f, ms, ...a) => pon(f, ms, a, Math.max(4, +ms || 4)); window.clearTimeout = window.clearInterval = quita;
  const corre = (f, a) => { try { typeof f === "function" && f(...a); } catch (e) { console.error(e); } };
  async function avanza(dt) {
    const fin = t + dt;
    for (let n = 0; n < 4000; n++) { let k = 0, x = null; for (const [i, y] of tempos) if (y.at <= fin && (!x || y.at < x.at)) { k = i; x = y; } if (!x) break; t = Math.max(t, x.at); if (x.cada) x.at = t + x.cada; else tempos.delete(k); corre(x.f, x.a); await null; }
    t = fin; const fs = [...cuadros.values()]; cuadros.clear(); for (const f of fs) corre(f, [t]); await null;
    if (!manual) return;
    for (const a of document.getAnimations({ subtree: true })) { let v = vivas.get(a); if (!v) { if (a.playState !== "running") continue; v = { t0: t - (a.currentTime ?? 0) / (a.playbackRate || 1) }; vivas.set(a, v); a.pause(); } const q = (t - v.t0) * a.playbackRate, f = a.effect?.getComputedTiming().endTime ?? 0; if (q >= f || q < 0) { vivas.delete(a); a.finish(); } else a.currentTime = q; }
    for (const v of document.querySelectorAll("video")) { if (!v.__v && !v.paused) { v.__v = t - v.currentTime * 1000; v.pause(); } if (v.__v !== undefined && v.duration) { const q = ((t - v.__v) / 1000) % v.duration; if (Math.abs(q - v.currentTime) > 0.01) await new Promise((r) => { v.onseeked = r; v.currentTime = q; R.raf(() => R.raf(r)); }); } }
  }
  const libre = () => { const n = R.ahora(); if (!manual) void avanza(Math.min(100, n - antes)); antes = n; R.raf(libre); }; R.raf(libre);
  window.__reloj = { avanza, manual(si) { manual = si; if (!si) for (const [a] of vivas) a.play(); vivas.clear(); } };
};

export async function abre({ ancho = 540, alto = 526, dpr = 2, fps = 30, dir = "/tmp/tomas", antes, movil = false, calidad = 93, vf = "" } = {}) {
  mkdirSync(dir, { recursive: true }); const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--mute-audio", "--hide-scrollbars"] });
  const x = await b.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: dpr, hasTouch: movil, isMobile: movil }), p = await x.newPage(), errores = []; p.on("pageerror", (e) => errores.push(e.message));
  await p.routeWebSocket(/localhost:5190/, () => {}); await p.addInitScript(RELOJ); await p.addInitScript(() => { try { localStorage["eternal.mobile-ok"] = "1"; } catch { /* marco sin almacenamiento */ } }); if (antes) await p.addInitScript(antes); const s = await x.newCDPSession(p);
  let ff = null, n = 0, nombre = ""; const resumen = [];
  const foto = async (sx = 0, sy = 0) => { const { data } = await s.send("Page.captureScreenshot", { format: "jpeg", quality: calidad, optimizeForSpeed: true, clip: { x: sx, y: sy, width: ancho, height: alto, scale: dpr } }); n++; if (!ff.stdin.write(Buffer.from(data, "base64"))) await new Promise((r) => ff.stdin.once("drain", r)); };
  const c = {
    p, errores, resumen, get cuadros() { return n; },
    async ve(ruta) { await p.goto(ruta.startsWith("http") ? ruta : "http://localhost:5190" + ruta); await p.evaluate(() => document.fonts.ready.then(() => undefined)); },
    /** Empieza un archivo: desde aquí el tiempo solo avanza con `corre`. */
    async empieza(nom) { nombre = `${dir}/${nom}.mp4`; n = 0; await p.evaluate(() => window.__reloj.manual(true)); ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "mjpeg", "-i", "-", "-vf", (vf ? vf + "," : "") + "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p", "-c:v", "libx264", "-preset", "fast", "-crf", "15", "-movflags", "+faststart", nombre], { stdio: ["pipe", "inherit", "inherit"] }); },
    /** Deja pasar segundos del juego, con una foto por cuadro. Con `mudo` no se graba (para adelantar). */
    async corre(seg, { mudo = false } = {}) { const k = Math.max(1, Math.round(seg * fps)); for (let i = 0; i < k; i++) { const [sx, sy] = await p.evaluate((d) => { window.__reloj.avanza(d); return [scrollX, scrollY]; }, 1000 / fps); if (ff && !mudo) await foto(sx, sy); } },
    /** Corre hasta que se cumpla algo en la página (o se acabe el plazo). */
    async hasta(f, arg, max = 12, o) { for (let i = 0; i < max * 5; i++) { if (await p.evaluate(f, arg)) return true; await c.corre(0.2, o); } return false; },
    async clic(sel, tras = 0.3) { await p.evaluate((q) => { const e = [...document.querySelectorAll(q)].find((z) => z.getClientRects().length); if (!e) throw new Error("no está " + q); const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2, button: 0, pointerId: 1, pointerType: "mouse", isPrimary: true, view: window }; for (const [T, k] of [[PointerEvent, "pointerdown"], [MouseEvent, "mousedown"], [PointerEvent, "pointerup"], [MouseEvent, "mouseup"], [MouseEvent, "click"]]) e.dispatchEvent(new T(k, o)); }, sel); await c.corre(tras); },
    async tecla(k, tras = 0.12) { await p.keyboard.press(k); await c.corre(tras); },
    /** Teclea como una persona: más lento en los signos y con una pausa al cambiar de línea. */
    async escribe(txt, ritmo = 0.085) { let i = 0; for (const ch of txt) { await p.keyboard.press(ch === "\n" ? "Enter" : ch); i++; await c.corre(ritmo * (ch === "\n" ? 3 : /[(){}"'`;=<>]/.test(ch) ? 1.7 : i % 5 === 0 ? 1.35 : 0.9)); } },
    async corta() { ff.stdin.end(); await new Promise((r) => ff.once("close", r)); resumen.push(`${nombre.split("/").pop()} ${(n / fps).toFixed(1)} s`); ff = null; await p.evaluate(() => window.__reloj.manual(false)); return nombre; },
    async cierra() { await b.close(); },
  };
  return c;
}
