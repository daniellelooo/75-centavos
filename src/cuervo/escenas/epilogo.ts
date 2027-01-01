// La última página, sin terminar: la casa todavía en lápiz, la gente ya recortada y una figura que falta por cortar.
import { GENTE, type Quien } from "../gente";
import { pintaFigura, pintaSombra } from "../gente/figura";
import type { Carton } from "../papel/carton";
import { aire } from "../papel/aire";
import { Pliego } from "../papel/pliego";
import { azar, caja, disco, plano, raya, sombra, T, texto } from "../papel/tinta";
import { hoja, recorta, type Ctx } from "../papel/tijera";
import { CRUCIS } from "../ui/crucigrama";
import type { Cosa } from "./tipos";
import { AD, AW, margen, trama } from "./comun";

const LA = "#7b8aa0", SU = "#b4c0ce", AZ = "#2f6fc6", HOJA = "#f2f6fa";
const corta = (c: Ctx, d: string, k = LA, w = 2.2) => { c.save(); c.setLineDash([9, 7]); raya(c, d, k, w); c.restore(); };
const nota = (c: Ctx, t: string, x: number, y: number, g = 0) => texto(c, t, x, y, 19, LA, { peso: 500, giro: g });
/** Un recorte pegado en la hoja, con su sombra corta. */
const pega = (c: Ctx, x: number, y: number, g: number, w: number, h: number, f: () => void, k: string = T.nieve) => { c.save(); c.translate(x, y); c.rotate(g); caja(c, -w / 2 + 4, -h / 2 + 5, w, h, "rgba(26,44,82,.24)"); caja(c, -w / 2, -h / 2, w, h, k); f(); c.restore(); };
function casa(c: Ctx): void {
  const d = "M-352 0L-352 -198L-360 -198L-330 -254L-150 -254L0 -366L150 -254L330 -254L360 -198L352 -198L352 0Z"; plano(c, d, HOJA); c.save(); c.clip(new Path2D(d)); trama(c, -370, -370, 740, 370, "lapiz", SU, 0.34, 0, 1.6); c.restore(); raya(c, "M-352 -2L-352 -198L-360 -198L-330 -254L-150 -254L0 -366L150 -254L330 -254L360 -198L352 -198L352 -2M-352 -198L-138 -198M352 -198L138 -198M-138 -2L-138 -262M138 -2L138 -262", LA, 2.4); raya(c, "M-346 -6L-346 -190M-130 -4L-130 -252M0 -356L-132 -258M0 -356L132 -258", SU, 1.5); corta(c, "M0 -350L0 -4"); nota(c, "doblar", 30, -286, -1.57);
  const v = (x: number, y: number, w: number, h: number, s = false) => { if (s) { c.save(); c.globalAlpha = 0.95; caja(c, x - w / 2, y - h, w, h, "#f2c14b"); trama(c, x - w / 2, y - h, w, h, "lapiz", "#b97a16", 0.9, 30); c.restore(); } raya(c, `M${x - w / 2} ${y}L${x - w / 2} ${y - h}L${x + w / 2} ${y - h}L${x + w / 2} ${y}ZM${x} ${y}L${x} ${y - h}M${x - w / 2} ${y - h / 2}L${x + w / 2} ${y - h / 2}M${x - w / 2 - 6} ${y + 5}L${x + w / 2 + 6} ${y + 5}`, LA, 2); };
  for (const x of [-312, -74, 180, 312]) v(x, -124, 40, 56); for (const x of [-180, -74, 74, 180, 246, 312]) v(x, -28, 40, 56); v(-180, -124, 46, 60, true); v(74, -124, 46, 60, true); v(246, -124, 42, 58, true); v(-268, -28, 64, 56, true); v(-46, -228, 40, 44, true); raya(c, "M-24 0L-24 -66L24 -66L24 0M-30 -66L0 -84L30 -66Z", LA, 2.2);
}
export async function epilogo(c: Carton, o: { n: number }): Promise<{ pl: Pliego; cosas: Record<string, Cosa> }> {
  await aire(); const finch = hoja(760, 840), fx = finch.getContext("2d")!; fx.scale(3, 3); fx.translate(120, 268); const borde = hoja(760, 840), bx = borde.getContext("2d")!; bx.scale(3, 3); bx.translate(120, 268); pintaFigura(fx, GENTE.finch, "reposo", { quita: ["diario"] }); for (let i = 0; i < 20; i++) { bx.save(); bx.translate(Math.cos(i * 0.314) * 4, Math.sin(i * 0.314) * 4); pintaSombra(bx, GENTE.finch, "reposo", T.nieve, { quita: ["diario"] }); bx.restore(); }
  const pl = new Pliego(c, (x) => {
    caja(x, -AW, -AD, AW * 2, AD * 2, HOJA); trama(x, -AW, -AD, AW * 2, AD * 2, "puntos", SU, 0.34, 0, 2); for (let i = -500; i <= 500; i += 50) raya(x, `M${i} ${-AD}L${i} ${AD}`, "rgba(123,138,160,.13)", 1); for (let j = -300; j <= 300; j += 50) raya(x, `M${-AW} ${j}L${AW} ${j}`, "rgba(123,138,160,.13)", 1); corta(x, "M-430 -150L430 -150M-430 -138L430 -138", SU);
    // Dónde se pega cada uno. En el sexto sitio no hay nadie.
    for (const a of [-360, -236, -96, 104, 240]) { raya(x, `M${a - 30} 62L${a + 30} 62L${a + 24} 78L${a - 24} 78Z`, LA, 1.6); for (let i = -20; i < 22; i += 9) raya(x, `M${a + i} 76L${a + i + 8} 64`, SU, 1.5); } raya(x, "M340 62L400 62L394 78L346 78Z", LA, 1.8); corta(x, "M346 58C336 40 346 18 370 18C394 18 404 40 394 58", LA, 2); nota(x, "pegar", 370, 104);
    const C = CRUCIS.cuatro, F = C.filas, q = 21, W = F[0]!.length * q; pega(x, -366, 222, -0.07, W + 34, F.length * q + 54, () => { texto(x, "CRUCIGRAMA", 0, -(F.length * q) / 2 - 6, 17, T.noche, { f: "Bowlby One", peso: 400 }); F.forEach((f, a) => [...f].forEach((l, b) => { const X = -W / 2 + b * q, Y = -(F.length * q) / 2 + 8 + a * q; caja(x, X, Y, q, q, T.noche); if (l === ".") return; caja(x, X + 1, Y + 1, q - 2, q - 2, b === 0 ? "#dcebfb" : "#fff"); texto(x, l, X + q / 2, Y + 16.4, 16, AZ); })); }, "#e9eff5");
    for (const [t, a, b, g] of [["EL CONVOY", -116, 214, 0.05], ["CAMBIA DE RUTA", -98, 250, -0.03]] as const) pega(x, a, b, g, t.length * 15 + 22, 29, () => { [...t].forEach((l, i) => { texto(x, l, (i - (t.length - 1) / 2) * 15, 7, 19, T.tinta, { f: "Inconsolata" }); raya(x, `M${(i - t.length / 2) * 15} -14L${(i - t.length / 2) * 15} 14`, T.hielo, 1); }); });
    // Una pluma y el acebo del pudín.
    x.save(); x.translate(96, 236); x.rotate(-0.5); plano(x, "M-62 10C-46 -18 20 -26 66 -12C40 8 -20 20 -62 10Z", "#93a7bf"); sombra(x, "M-62 10C-46 -18 20 -26 66 -12C40 8 -20 20 -62 10Z", "lapiz", T.pizarra, 0.9, undefined, 60); raya(x, "M-88 22L62 -11", T.nieve, 2.6); raya(x, "M10 -18L2 -8M-14 -12L-20 0M34 -18L28 -8", HOJA, 3); x.restore(); for (const g of [-0.7, 0.5, 1.9]) { x.save(); x.translate(52, 300); x.rotate(g); plano(x, "M0 0C4 -8 10 -6 14 -12C18 -6 26 -10 30 -4C36 -2 36 2 30 4C26 10 18 6 14 12C10 6 4 8 0 0Z", T.pino); x.restore(); } for (const [a, b] of [[50, 298], [58, 304], [57, 294]] as const) disco(x, a, b, 4.6, T.rojo);
    // Finch no está pegado. Está guardado entre las hojas.
    x.save(); x.translate(214, 262); x.rotate(1.42); x.scale(0.72, 0.72); x.globalAlpha = 0.25; x.drawImage(borde, -114, -258, 253.3, 280); x.globalAlpha = 1; x.drawImage(borde, -120, -268, 253.3, 280); x.drawImage(finch, -120, -268, 253.3, 280); x.restore(); margen(x, o.n);
  });
  pl.muro = { z: -1.6, al: 101 }; await aire(); pl.dobla(-1.6, 101, [-368, -372, 368, 0], casa, { k: 2.6 });
  const E = 0.66; for (const [q, x, pose, dir, fuera] of [["tilly", -3.6, "alza", 1, []], ["abney", -2.36, "reposo", 1, []], ["penrose", 1.04, "alza", -1, []], ["hale", 2.4, "saluda", -1, []]] as const) { await aire(); const f = GENTE[q as Quien]; pl.pie(x, 0.7, recorta([-84, -f.alto * E - 16, 84, 0], (c2) => { c2.scale(E * dir, E); pintaFigura(c2, f, pose, { quita: [...fuera] }); }, { k: 4.4, pie: true, margen: 2.4 }), { atras: true }); }
  // Iris: dibujada, sin cortar.
  await aire(); pl.pie(-0.96, 0.7, recorta([-74, -186, 74, 0], (x) => {
    caja(x, -68, -180, 136, 180, "#fbfdff", 3); corta(x, "M-60 -172L60 -172L60 -6L-60 -6Z", LA, 2); const b = hoja(900, 1000), y = b.getContext("2d")!; y.scale(4, 4); y.translate(112, 238); for (let i = 0; i < 14; i++) { y.save(); y.translate(Math.cos(i * 0.449) * 2, Math.sin(i * 0.449) * 2); pintaSombra(y, GENTE.iris, "reposo", LA); y.restore(); } pintaSombra(y, GENTE.iris, "reposo", "#fbfdff"); y.globalAlpha = 0.34; y.filter = "grayscale(1)"; pintaFigura(y, GENTE.iris, "reposo"); y.filter = "none"; x.drawImage(b, -112 * E, -238 * E - 6, 225 * E, 250 * E); const r = azar(3); for (let i = 0; i < 5; i++) raya(x, `M${-50 + r() * 14} ${-20 - i * 30}l${10 + r() * 8} ${-3 + r() * 6}`, SU, 1.4);
  }, { k: 4.4, pie: true }), { atras: true });
  return { pl, cosas: {} };
}
