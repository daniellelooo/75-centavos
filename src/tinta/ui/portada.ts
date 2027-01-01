// La portada del tebeo, el índice para volver a leer y la contraportada.
import { at, blob, closed, clip, cold, fill, hot, K, line, once, onHot, outline, PAPER, poly, rays, slab, spatter, stroke, type Ctx, type P } from "../ink";
import { figure } from "../cast/figures";
import { drawPerson } from "../cast/people";
import { cupFound, findCup, MISSIONS, own, phase, restart, story } from "../game";
import { caption, word, wordWidth } from "../letters";
import { freeDesk } from "../play/libre";
import { punches } from "../props/card";
import { bill, cup, plane, rain, teletype } from "../props/things";
import { settings } from "../settings";
import { empieza } from "../../shared/conteo";
import { sound } from "../sound";
import { AUTO, block, clearLayer, jolt, now, params, redraw, show, sleep, view, VH, VW, type Scene } from "../stage";
import { indexOf, reread, STEPS } from "../story";
import { Keys } from "./keys";
import { close, open, options, Sheet, title } from "./menu";
import { overlay, top } from "../stage";

const print = (c: Ctx, t: string, x: number, y: number, size: number, col = K) => { c.font = `700 ${size}px "Courier Prime"`; c.fillStyle = col; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillText(t, x, y); };
/** Paracaídas de gajos con sus cuerdas. El origen está en los hombros del que cae. */
function chute(c: Ctx) {
  for (const x of [-210, -140, -70, 0, 70, 140, 210]) line(c, PAPER, 4, x, -246, x * 0.06, -8, x); const top: P[] = [[-226, -236, 1], [-214, -330], [-130, -412], [0, -440], [130, -412], [214, -330], [226, -236, 1]], dome: P[] = [...top, [188, -258], [150, -236, 1], [112, -256], [75, -234, 1], [38, -256], [0, -234, 1], [-38, -256], [-75, -234, 1], [-112, -256], [-150, -236, 1], [-188, -258]];
  outline(c, dome, 16, PAPER, 2); fill(c, PAPER, dome); clip(c, closed(dome), () => { for (const [a, b, q] of [[-226, -150, -66], [-75, 0, -12], [75, 150, 40]] as const) fill(c, cold(), [[a, -230, 1], [q - 8, -446], [q + 18, -446], [b, -230, 1]]); fill(c, K, [[130, -440], [226, -340], [240, -220, 1], [176, -230, 1], [150, -340], [60, -440]]); }); outline(c, dome, 7, K, 4);
}
/** La tarjeta gigante del menú: agujeros de verdad con el título perforado. */
function big(c: Ctx, x: number, y: number, w: number, h: number, blurb: boolean) {
  const b: P[] = [[x + 44, y, 1], [x + w, y - 6, 1], [x + w + 6, y + h, 1], [x - 6, y + h + 4, 1], [x, y + 42, 1]]; c.save(); c.translate(12, 14); fill(c, K, b); c.restore(); fill(c, PAPER, b); outline(c, b, 8, K, 3); print(c, "LA CONSULTA · SAN JOSÉ, CALIFORNIA · OCTUBRE DE 1974", x + 60, y + 30, 17); const s = "LA CONSULTA 1974 SELECT NOMBRE FROM PASAJEROS WHERE ASIENTO = '18C'";
  c.fillStyle = K; [...s].forEach((ch, i) => { for (const r of punches(ch)) { const q = r === 12 ? 0 : r === 11 ? 1 : r + 2; if (q < 4) c.fillRect(x + 34 + i * ((w - 60) / s.length), y + 42 + q * 12, 5.6, 8.4); } }); if (blurb) { print(c, "Tres actos, doce consultas y un nombre.", x + 38, y + 198, 21); print(c, "Se aprende SQL de verdad. Se guarda solo.", x + 38, y + 224, 21); }
}
class Cover implements Scene {
  edge = K; keys = new Keys(); private z = 0; private bg!: HTMLCanvasElement; private man!: HTMLCanvasElement; private girl: HTMLCanvasElement[] = []; private at = 0;
  constructor(private bare = false, private seen = false, private social = false) {}
  step(t: number) { if (settings.calm || t - this.at < 80) return false; this.at = t; return true; }
  private make() {
    if (this.z === view.z) return; this.leave(); this.z = view.z;
    this.bg = once(VW, VH, view.z, (c) => {
      c.fillStyle = K; c.fillRect(0, 0, VW, VH); rays(c, hot(), 1030, 372, 452, 1020, 46, 5, 0.03); fill(c, hot(), blob(1030, 372, 420, 412, 18, 0.02, 3));
      // nubes de tormenta y el avión que se va
      for (const [x, y, k, col] of [[40, 470, 1.1, cold()], [420, 520, 0.9, cold(0.66)], [760, 560, 1.2, cold()], [1330, 560, 1.1, cold(0.66)]] as const) { const q: P[] = [[x - 260 * k, y + 400, 1], [x - 260 * k, y + 50], [x - 190 * k, y - 30 * k], [x - 110 * k, y - 20 * k], [x - 60 * k, y - 90 * k], [x + 40 * k, y - 96 * k], [x + 92 * k, y - 30 * k], [x + 180 * k, y - 34 * k], [x + 250 * k, y + 40], [x + 260 * k, y + 400, 1]]; outline(c, q, 12, PAPER, x); fill(c, col, q); outline(c, q, 5, K, x); }
      at(c, 1216, 120, 0.3, () => plane(c, true), -0.1); spatter(c, K, 1030, 372, 400, 60, 9);
    });
    this.man = once(560, 860, view.z * 0.62, (c) => { c.translate(280, 470); chute(c); at(c, 0, 330, 0.62, () => figure(c, "hombre", { rim: true }), 0.05); });
    this.girl = [false, true].map((blink) => once(760, 760, view.z, (c) => { c.translate(330, 420); c.scale(-1.5, 1.5); drawPerson(c, "nora", { mood: "decidida", look: [0.75, -0.75], turn: 0.3, tilt: -0.05, light: "lado", alt: "credencial", blink }); }));
  }
  draw(c: Ctx, t: number) {
    this.make(); c.fillStyle = K; c.fillRect(-400, -400, VW + 800, VH + 800); c.drawImage(this.bg, 0, 0, VW, VH); if (!settings.calm) { c.save(); c.beginPath(); c.rect(0, 0, VW, VH); c.clip(); rain(c, VW, VH, t, 46, PAPER, 0.2); c.restore(); }
    // billetes que se escapan y el hombre que cae
    [[806, 392, 0.3, 1], [676, 300, 0.25, 2], [956, 300, 0.27, 3], [700, 452, 0.34, 4]].forEach(([x, y, k, s]) => at(c, x + Math.sin(t / 900 + s * 2) * 10, y + Math.cos(t / 700 + s) * 7, k, () => bill(c, "20", "L-0418"), Math.sin(t / 1100 + s * 1.7) * 0.5 + s * 0.4)); const a = settings.calm ? 0.06 : Math.sin(t / 1500) * 0.07 + 0.03; c.save(); c.translate(842, 60); c.rotate(a); c.drawImage(this.man, -174, -74, 347, 533); c.restore();
    c.drawImage(this.girl[t % 5200 < 130 && !settings.calm ? 1 : 0], 740, 196, 760, 760); this.letters(c); if (this.social) { big(c, 34, 562, 742, 176, false); print(c, "Aprende SQL jugando una novela gráfica.", 72, 676, 28); print(c, "Gratis, en español y desde el navegador.", 72, 713, 28); } else if (!this.bare) { big(c, 34, 536, 742, 250, !this.seen); this.keys.draw(c); }
  }
  private letters(c: Ctx) {
    const z = Math.min(182, (182 * 640) / wordWidth("CONSULTA", { size: 182, weight: 0.21 })); poly(c, K, [[36, 36], [172, 34], [174, 170], [38, 172]]); slab(c, PAPER, [[26, 24], [160, 22], [162, 158], [28, 160]], 6); word(c, "Nº 1", 46, 40, { size: 46, weight: 0.2, color: hot() }); print(c, "OCT. 1974", 42, 116, 19); print(c, "GRATIS", 42, 142, 19);
    for (const [d, col, w] of [[9, K, 0.3], [9, hot(), 0.21], [0, K, 0.34], [0, PAPER, 0.21]] as const) { word(c, "LA", 192 + d, 34 + d, { size: z * 0.62, color: col, weight: w, seed: 8 }); word(c, "CONSULTA", 40 + d, 176 + d * 1.1, { size: z, color: col, weight: w, seed: 8 }); }
    caption(c, "Saltó de un avión con 200.000 dólares. Ella le pregunta a una máquina *quién fue*.", 42, 186 + z * 1.16, 470, { size: 27, color: onHot(), weight: 0.15 }, hot());
  }
  leave() { for (const q of [this.bg, this.man, ...this.girl]) if (q) q.width = 1; this.z = 0; }
}
/** Solo el dibujo, sin botones. Con `social`, la tarjeta dice de qué va: es la imagen que se comparte. */
export const poster = (social = false) => show(() => new Cover(true, false, social), { kind: "corte", theme: "tres" });

/** Enseña la portada y devuelve desde dónde se juega. */
export async function cover(): Promise<string> {
  for (;;) {
    let s!: Cover, end!: (v: string) => void; const pick = new Promise<string>((r) => { end = r; }); const i = indexOf(own.step), going = i > 0 && !story.data.finished, seen = story.data.finished || i > 0; phase("portada"); await show(() => (s = new Cover(false, seen)), { kind: "trama", theme: "tres" }); block(true); sound.music("portada"); sound.place(null);
    const act = STEPS[i]?.act ?? 0, K1 = s.keys, k = (t: string, x: number, y: number, w: number, h: number, size: number, f: () => void, col?: () => string) => K1.add(t, x, y, w, h, f, { size, col });
    const first = going ? k(`SEGUIR · ${act ? `ACTO ${act}` : "PRÓLOGO"}`, 70, 614, 340, 70, 36, () => end(own.step), () => hot()) : k(story.data.finished ? "LEER DESDE EL PRINCIPIO" : "EMPEZAR", 70, 614, 340, 70, 38, () => (story.data.finished ? ask(() => end("nuevo")) : end("prologo")), () => hot());
    k("OPCIONES", 434, 614, 146, 70, 25, () => open(() => options(close))); k("SALIR", 604, 614, 138, 70, 25, () => { location.href = "/"; }); if (seen) { k("VOLVER A LEER", 70, 712, 206, 48, 23, () => open(() => shelf((id) => { close(); end(`leer:${id}`); }))); if (story.data.finished) k("CONSOLA LIBRE", 300, 712, 206, 48, 23, () => end("consola")); else k("DESDE EL PRINCIPIO", 300, 712, 240, 48, 23, () => ask(() => end("nuevo"))); }
    if (!AUTO) first.el.focus({ preventScroll: true }); else void sleep(1200).then(() => first.el.click()); const v = await pick; block(false); clearLayer(); sound.sfx("papel"); if (v.startsWith("leer:")) { await reread(v.slice(5)); continue; } if (v === "consola") { await freeDesk({ theme: "enero", leave: "VOLVER" }); continue; } if (v === "nuevo") { restart(); empieza("la-consulta", story.data.done); return "prologo"; } empieza("la-consulta", story.data.done); return v;
  }
}
/** Antes de borrar, se pregunta. */
function ask(yes: () => void) { open(() => { const s = new Sheet((c) => { c.fillStyle = hot(); c.fillRect(-400, -400, VW + 800, VH + 800); rays(c, K, 720, 400, 420, 1100, 40, 3, 0.04); poly(c, K, [[294, 224], [1170, 218], [1174, 606], [290, 612]]); slab(c, PAPER, [[276, 206], [1150, 200], [1154, 586], [272, 592]], 9); title(c, "¿DESDE CERO?", 330, 252, 88, K, hot()); print(c, "Se borran tus consultas, tus pistas y por dónde vas", 334, 410, 24); print(c, "en esta historia. Las demás no se tocan.", 334, 442, 24); }); overlay(s); s.keys.add("NO, VOLVER", 334, 488, 340, 64, close, { size: 30, col: () => hot() }).el.focus({ preventScroll: true }); s.keys.add("SÍ, EMPEZAR", 706, 488, 340, 64, () => { close(); yes(); }, { size: 30 }); }); }
/** Índice de escenas ya leídas. */
function shelf(go: (id: string) => void) {
  const max = story.data.finished ? STEPS.length : Math.max(own.top, indexOf(own.step)), list = STEPS.map((x, i) => ({ ...x, i })).filter((x) => x.comic && x.i <= max), cols = [[0, 1], [2], [3], [4]].map((a) => list.filter((x) => a.includes(x.act)));
  const s = new Sheet((c) => { c.fillStyle = PAPER; c.fillRect(-400, -400, VW + 800, VH + 800); fill(c, K, [[-400, -400, 1], [VW + 400, -400, 1], [VW + 400, 96, 1], [-400, 138, 1]]); title(c, "VOLVER A LEER", 44, 24, 74); cols.forEach((q, j) => { if (!q.length) return; word(c, ["ACTO 1", "ACTO 2", "ACTO 3", "DESPUÉS"][j], 44 + j * 348, 154, { size: 32, weight: 0.19, color: hot() }); }); }, K); overlay(s);
  cols.forEach((q, j) => q.forEach((x, n) => s.keys.add(x.label.toUpperCase(), 44 + j * 348, 204 + n * 46, 322, 32, () => go(x.id), { size: 18 }))); s.keys.add("CERRAR", 1180, 26, 216, 48, close, { size: 25, col: () => hot() }).el.focus({ preventScroll: true }); void top;
}

/** Contraportada: FIN, lo que ha costado y qué se puede hacer ahora. */
export async function backCover(): Promise<void> {
  for (;;) {
    const a = Object.values(story.data.attempts).reduce((x, y) => x + y, 0), h = Object.values(story.data.hintsUsed).reduce((x, y) => x + y, 0); let end!: (v: string) => void; const pick = new Promise<string>((r) => { end = r; }); let has = cupFound();
    const s: Scene & { keys: Keys } = { edge: PAPER, keys: new Keys(), draw(c) {
      c.fillStyle = PAPER; c.fillRect(-400, -400, VW + 800, VH + 800); const q: P[] = [[28, 28, 1], [890, 24, 1], [820, 784, 1], [26, 786, 1]]; clip(c, closed(q), () => { c.fillStyle = hot(); c.fillRect(0, 0, VW, VH); rays(c, K, 440, 420, 360, 900, 40, 3, 0.035); at(c, 430, 748, 1.72, () => teletype(c, 214, 0)); c.save(); c.translate(430, 200); c.rotate(-0.01); c.font = '700 168px "Courier Prime"'; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = K; c.fillText("FIN", 0, 90); c.textAlign = "left"; c.restore(); }); outline(c, q, 9);
      word(c, "CASO CERRADO", 918, 66, { size: 52, weight: 0.2 }); [`${MISSIONS.length} consultas resueltas`, `${Math.max(a, 12)} veces le preguntaste`, h ? `${h} ${h === 1 ? "pista pedida" : "pistas pedidas"}` : "Ninguna pista pedida", own.suspect === "HALSTON" ? "Señalaste a Halston a la primera" : own.suspect ? "Señalaste a Grady. Él te perdona" : "No señalaste a nadie"].forEach((l, i) => print(c, l, 918, 168 + i * 34, 22)); print(c, has ? "Taza roja: encontrada" : "Falta una cosa roja por encontrar", 918, 168 + 4 * 34, 22, has ? K : cold(1, 0.4)); at(c, 1330, 764, has ? 0.5 : 0.34, () => cup(c, true)); this.keys.draw(c);
    } };
    phase("portada"); await show(() => s, { kind: "negro", theme: "enero" }); block(true); sound.music("portada"); sound.place(null); const k = (t: string, i: number, f: () => void, col?: () => string) => s.keys.add(t, 916, 348 + i * 84, 400, 60, f, { size: 28, col });
    const one = k("OTRAS HISTORIAS", 0, () => { location.href = "/"; }, () => hot()); k("CONSOLA LIBRE", 1, () => end("consola")); k("VOLVER A LEER", 2, () => open(() => shelf((id) => { close(); end(`leer:${id}`); }))); k("PORTADA", 3, () => end("")); const { hot: button } = await import("../stage"); button(1286, 686, 100, 90, "Una taza roja desportillada", () => { if (findCup()) { has = true; sound.sfx("sello"); jolt(0.6); } redraw(); }); if (!AUTO) one.el.focus({ preventScroll: true }); if (AUTO && params.get("hasta") !== "fin") return;
    const v = await pick; block(false); clearLayer(); if (!v) return; if (v === "consola") await freeDesk({ theme: "enero", leave: "VOLVER" }); else await reread(v.slice(5));
  }
}
void now; void stroke;
