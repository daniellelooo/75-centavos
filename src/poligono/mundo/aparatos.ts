// Las máquinas que cambian con el código del jugador: tambores, calendario, letrero de bombillos, pases, turnos, pizarra.
import * as THREE from "three";
import { suelta, type Pincel } from "../motor/pintura";
import { cuadro } from "../motor/obra";
import { entre, type V3 } from "../motor/base";
import type { Cuarto } from "./cuarto";

export interface Aparato { m: THREE.Mesh & { brillo(v: number): void }; p: Pincel; w: number; h: number; sube(): void; brillo(v: number): void }
/** Cuelga en el cuarto una superficie que se puede repintar. */
export function aparato(c: Cuarto, n: string, w: number, h: number, mw: number, mh: number, p: V3, ry = 0, rx = 0, luz = 1): Aparato {
  const t = suelta(w, h), m = cuadro(t.t, mw, mh, luz); m.rotation.order = "YXZ"; m.position.set(...p); m.rotation.set(rx, ry, 0); m.name = n; c.pon(m); c.cosas[n] = m; return { m, p: t.p, w, h, sube: t.sube, brillo: (v) => m.brillo(v) };
}
const VT = "VT323", GO = "Goldman", num = (n: number) => String(n).padStart(2, "0");

/** Pantalla de tubo con renglones. Los que empiezan con ! salen en ámbar. */
export class Pantalla {
  a: Aparato; constructor(c: Cuarto, n: string, p: V3, ry = 0, e = 1, readonly k = "#5dffae") { this.a = aparato(c, n, 128, 104, 0.318 * e, 0.256 * e, p, ry); this.pon(["LISTO"]); }
  pon(ls: string[], cursor = true) { const { p } = this.a; p.f("#04150f"); const px = ls.length > 7 ? 13 : 16; ls.forEach((l, i) => p.t(l.replace(/^!/, ""), 7, 12 + i * (px - 1), l.startsWith("!") ? "#ffcf5a" : this.k, px, VT, "left")); if (cursor) p.r(7, 7 + ls.length * (px - 1), 6, 9, this.k); for (let y = 0; y < 104; y += 2) p.r(0, y, 128, 1, "rgba(0,0,0,.25)"); this.a.sube(); return this; }
  apaga() { this.a.p.f("#0a1413"); this.a.sube(); }
}

/** La pantalla viva de un monitor puesto en x, y, z con giro ry. */
export const enCrt = (c: Cuarto, n: string, x: number, y: number, z: number, ry = 0, e = 1, k?: string) => new Pantalla(c, n, [x + Math.sin(ry) * 0.2 * e, y + 0.237 * e, z + Math.cos(ry) * 0.2 * e], ry, e, k);
/** Lo mismo, en una repisa de pared. */
export const enRepisa = (c: Cuarto, n: string, x: number, z: number, ry = 0, y = 0.98, k?: string) => enCrt(c, n, x + Math.sin(ry) * 0.18, y, z + Math.cos(ry) * 0.18, ry, 0.95, k);

/** Tres tambores con números, como los de una caja fuerte vieja. Una letra los traba. */
export class Tambores {
  a: Aparato; v = [0, 0, 0]; malo: (string | null)[] = [null, null, null]; verde = false;
  constructor(c: Cuarto, p: V3, ry: number) { this.a = aparato(c, "tambores", 132, 72, 0.66, 0.36, p, ry, 0, 0.95); this.pinta(); }
  pinta() { const { p } = this.a; p.f("#2b3338"); p.bisel(0, 0, 132, 72, "#7d8a90", "#11171a"); ["DÍA", "MES", "AÑO"].forEach((n, i) => { const x = 7 + i * 41; p.t(n, x + 18, 9, "#e8dcae", 11, "Play"); p.r(x, 17, 36, 44, "#14181a"); p.c.save(); p.c.beginPath(); p.c.rect(x + 2, 19, 32, 40); p.c.clip(); const b = this.malo[i]; if (b !== null) { p.r(x + 2, 19, 32, 40, "#5a1612"); p.t(b.length > 4 ? b.slice(0, 4) : b, x + 18, 40, "#ffb0a0", b.length > 3 ? 14 : 18, GO); } else { const v = this.v[i], f = Math.floor(v), q = v - f; for (const [k, y] of [[f, 40 - q * 40], [f + 1, 80 - q * 40]] as const) { p.r(x + 2, y - 20, 32, 40, "#efe6cc"); p.r(x + 2, y + 19, 32, 1, "#8a7f62"); p.t(num(((k % 100) + 100) % 100), x + 18, y + 1, "#1c1a16", 25, GO); } const g = p.c.createLinearGradient(0, 19, 0, 59); g.addColorStop(0, "rgba(0,0,0,.7)"); g.addColorStop(0.3, "rgba(0,0,0,0)"); g.addColorStop(0.7, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.7)"); p.c.fillStyle = g; p.c.fillRect(x + 2, 19, 32, 40); } p.c.restore(); }); p.o(124, 66, 3, this.verde ? "#7dffb0" : "#ff5a3c"); this.a.sube(); }
}

/** El reloj maestro: fichas que caen, como las de un aeropuerto. */
export class Maestro {
  a: Aparato; dia = "LUNES"; fecha = "1 ENE"; anio = "1900"; ant = ""; q = 1; mal = false;
  constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "maestro", 168, 108, 1.26, 0.81, p, ry, 0, 0.95); this.pinta(); }
  pinta() { const { p } = this.a; p.f("#4a2c18"); p.bisel(0, 0, 168, 108, "#9a6a3e", "#1e1008"); p.r(6, 6, 156, 96, "#15181a"); const ficha = (x: number, y: number, w: number, h: number, t: string, px: number, k = "#f2ead0", ca = 1) => { p.r(x, y, w, h, this.mal ? "#4a1410" : "#26292c"); p.c.save(); if (ca < 1) { p.c.translate(x + w / 2, y + h / 2); p.c.scale(1, Math.max(0.06, Math.abs(ca * 2 - 1))); p.c.translate(-x - w / 2, -y - h / 2); } p.t(t, x + w / 2, y + h / 2 + 1, k, px, GO); p.c.restore(); p.r(x, y + h / 2, w, 1, "#0b0c0d"); p.r(x, y, w, 1, "#4a4f53"); }; ficha(12, 12, 86, 24, this.dia, 15); ficha(102, 12, 54, 24, this.fecha, 14, "#ffd24a"); for (let i = 0; i < 4; i++) { const t = this.q < 0.5 && this.ant ? this.ant[i] : this.anio[i], cam = this.ant && this.ant[i] !== this.anio[i]; ficha(12 + i * 37, 42, 33, 52, t ?? "?", 38, "#fff8e0", cam ? this.q : 1); } this.a.sube(); }
}

/** Letrero de bombillos con regla de columnas. */
export class Letrero {
  a: Aparato; ls: string[] = ["", ""]; constructor(c: Cuarto, n: string, p: V3, readonly W: number, mw: number, ry = 0, readonly k = "#ffb52e", readonly filas = 2, luz = 1) { const h = 18 * filas + 8; this.a = aparato(c, n, W, h, mw, (mw * h) / W, p, ry, 0, luz); this.pinta(); }
  pon(...l: string[]) { this.ls = l; this.pinta(); return this; }
  pinta(regla = false, malas: number[] = []) { const { p, w, h } = this.a; p.f("#120c06"); for (let y = 3; y < h; y += 3) for (let x = 3; x < w; x += 3) p.r(x, y, 1, 1, "#2e1f0c"); this.ls.slice(0, this.filas).forEach((t, j) => { const y = 13 + j * 18; [...t].forEach((ch, i) => { const x = 8 + i * 9; if (x > w - 6) return; if (malas.includes(i) && j === 0) p.r(x - 1, y - 8, 9, 16, "#5a140c"); p.t(ch, x + 3.5, y, this.k, 18, VT); }); }); if (regla) for (let i = 0; i <= 10; i++) p.r(6 + i * 9, h - 4, 1, 3, "#8dffc4"); p.bisel(0, 0, w, h, "#4a4038", "#0a0806"); this.a.sube(); }
}

/** El tablero de pases con un bombillo por tarjeta. */
export class Pasera {
  a: Aparato; est = Array<number>(8).fill(0); readonly quien = ["BEATRIZ", "WILSON", "CAMILO", "HERNANDO", "ASEO", "VISITA 41", "VISITA 42", "VISITA 00"];
  constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "pasera", 160, 112, 1.2, 0.84, p, ry, 0, 0.95); this.pinta(); }
  pinta() { const { p } = this.a; p.f("#3a4a4c"); p.bisel(0, 0, 160, 112, "#8aa0a0", "#141d1e"); for (let i = 0; i < 8; i++) { const x = 6 + (i % 4) * 38, y = 8 + Math.floor(i / 4) * 51; p.r(x, y, 34, 46, "#1a2324"); p.r(x + 2, y + 9, 30, 35, i === 7 ? "#ffd9e6" : "#f2efe0"); p.r(x + 2, y + 9, 30, 6, i > 4 ? "#c2406a" : "#1f6f6a"); p.t(this.quien[i], x + 17, y + 22, "#1c1a16", 9, VT); p.r(x + 6, y + 28, 22, 1, "#8a8676"); p.r(x + 6, y + 32, 16, 1, "#8a8676"); p.o(x + 17, y + 5, 3, ["#4a1a14", "#ff4a34", "#6dff9c"][this.est[i]]); } this.a.sube(); }
}

/** Cuatro febreros a la vista. */
export class Febreros {
  a: Aparato; dias = [28, 28, 28, 28]; readonly anios = [1900, 1996, 1999, 2000]; mal = [false, false, false, false]; sel = -1;
  constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "febreros", 176, 116, 1.32, 0.87, p, ry, 0, 0.95); this.pinta(); }
  pinta() { const { p } = this.a; p.f("#1a2444"); p.bisel(0, 0, 176, 116, "#d9a441", "#4a3410"); this.anios.forEach((a, k) => { const x = 7 + (k % 2) * 83, y = 7 + Math.floor(k / 2) * 53; p.r(x, y, 79, 49, this.sel === k ? "#fff" : "#f2efe0"); p.r(x + 1, y + 1, 77, 10, this.mal[k] ? "#c4281f" : "#1f4f9a"); p.t(`FEB ${a}`, x + 39, y + 6.5, "#fff", 11, VT); for (let d = 1; d <= 29; d++) { const i = (d - 1) % 7, j = Math.floor((d - 1) / 7), cx = x + 4 + i * 10.5, cy = y + 13 + j * 7; if (d <= this.dias[k]) { p.r(cx, cy, 9, 6, d === 29 ? "#ffb52e" : "#cfd6dc"); p.r(cx + 2, cy + 2, 4, 2, d === 29 ? "#8a2a10" : "#6a7684"); } else { p.r(cx, cy, 9, 6, "#e6e0cc"); p.l(cx + 1, cy + 1, cx + 8, cy + 5, "#c4281f", 1); } } }); this.a.sube(); }
}

/** Una ventana con persiana: tantas láminas como días. */
export class Persiana {
  a: Aparato; n = 0; ab = 0; rota = false; constructor(c: Cuarto, i: number, p: V3, readonly mes: string) { this.a = aparato(c, `per${i}`, 44, 80, 0.8, 1.45, p, 0, 0, 0.8); this.pinta(); }
  pinta() { const { p } = this.a; p.c.clearRect(0, 0, 44, 80); const N = Math.round(this.n); if (this.rota) { p.f("#5a4a72"); for (let i = 0; i < 9; i++) p.l(0, i * 9 + 4, 44, i * 9 + (i % 2 ? -6 : 12), "#8f7aae", 3); } else if (N <= 0) { p.f("#6a5886"); for (let y = 0; y < 80; y += 3) { p.r(0, y, 44, 1, "#8f7aae"); p.r(0, y + 2, 44, 1, "#43345c"); } } else { const P = 78 / 31; for (let i = 0; i < 31; i++) { const y = 1 + i * P; if (i < N) { const al = Math.max(0.7, P * (1 - this.ab * 0.72)); p.r(0, y, 44, al, "#b9a2d8"); } else p.r(0, y, 44, P, "#43345c"); } } p.r(21, 0, 1, 80, "#2c2040"); this.a.sube(); }
}

/** Placa de números rojos: ascensor, turnos. */
export class Placa {
  a: Aparato; constructor(c: Cuarto, n: string, p: V3, mw: number, ry = 0, readonly w = 128, readonly h = 44, readonly k = "#ff5a3c", luz = 1) { this.a = aparato(c, n, w, h, mw, (mw * h) / w, p, ry, 0, luz); this.pon(""); }
  pon(t: string, sub = "", k = this.k) { const { p, w, h } = this.a; p.f("#160806"); p.bisel(0, 0, w, h, "#8a7a5a", "#2a1c10"); const px = entre(Math.floor((w - 12) / Math.max(1, t.length) / 0.56), 12, h - (sub ? 18 : 8)); p.t(t, w / 2, sub ? (h - 12) / 2 + 2 : h / 2 + 1, k, px, GO); if (sub) p.t(sub, w / 2, h - 9, "#ffd9a0", 13, VT); this.a.sube(); return this; }
}

/** Un cartel quieto que se pinta una vez. */
export const cartel = (c: Cuarto, n: string, w: number, h: number, mw: number, p: V3, ry: number, f: (p: Pincel) => void, luz = 0.95) => { const a = aparato(c, n, w, h, mw, (mw * h) / w, p, ry, 0, luz); f(a.p); a.sube(); return a; };
/** Lista de ocupantes con su edad. */
export class Ocupantes {
  a: Aparato; constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "ocupantes", 72, 104, 0.5, 0.72, p, ry, 0, 1); this.pon([]); }
  pon(l: [string, string, number][]) { const { p } = this.a; p.f("#06140e"); p.bisel(0, 0, 72, 104, "#8aa09a", "#141d1a"); p.r(4, 4, 64, 12, "#1f6f6a"); p.t("OCUPANTES", 36, 10.5, "#eafff2", 12, VT); l.forEach(([a, b, k], i) => { const y = 25 + i * 18, c = ["#5dffae", "#ff7a5a", "#ffcf5a"][k]; p.t(a, 7, y, c, 12, VT, "left"); p.t(b, 66, y + 8, c, 15, VT, "right"); }); this.a.sube(); }
}

/** La pizarra de la guardería, con tiza. */
export class Pizarra {
  a: Aparato; constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "pizarra", 208, 128, 1.95, 1.2, p, ry, 0, 0.95); this.pon("", []); }
  pon(t: string, f: [string, string, number][]) { const { p } = this.a; p.f("#9a6a3c"); p.r(5, 5, 198, 118, "#1e4a3c"); p.manchas(12, "#3f7462", 0.3, 8, 30); p.t(t, 104, 17, "#fff6e0", 16, VT); f.forEach(([a, b, e], i) => { const y = 34 + i * (f.length > 6 ? 12.5 : 15); p.t(a, 14, y, "#ffe9a8", 15, VT, "left"); p.t(b, 168, y, e === 1 ? "#a8ffc8" : e === 2 ? "#ff9a8a" : "#dfe9e4", 15, VT, "right"); if (e === 1) { p.l(178, y, 182, y + 4, "#a8ffc8", 2); p.l(182, y + 4, 191, y - 6, "#a8ffc8", 2); } else if (e === 2) { p.l(178, y - 5, 189, y + 5, "#ff9a8a", 2); p.l(189, y - 5, 178, y + 5, "#ff9a8a", 2); } }); this.a.sube(); }
}

export interface Turno { t: string; m: string; mal?: boolean; ya?: boolean }
/** El tablero de turnos del hall, con la fila de lo que está esperando. */
export class Turnos {
  a: Aparato; constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "turnos", 190, 86, 1.78, 0.805, p, ry, 0, 1.05); this.pon("99", []); }
  pon(n: string, f: Turno[], q = 1, sub = "CAJA 2") { const { p } = this.a; p.f("#0b0f2a"); p.bisel(0, 0, 190, 86, "#d9a441", "#4a3410"); p.r(5, 5, 78, 76, "#1a0705"); p.t("TURNO", 44, 14, "#ffd9a0", 14, VT); p.c.save(); p.c.beginPath(); p.c.rect(5, 20, 78, 48); p.c.clip(); p.t(n, 44, 45 + (1 - q) * 46, "#ff5a3c", n.length > 2 ? 32 : 42, GO); p.c.restore(); p.t(sub, 44, 74, "#ffd9a0", 13, VT); f.slice(0, 5).forEach((x, i) => { const y = 7 + i * 15; p.r(88, y, 97, 13, x.ya ? "#123a2a" : x.mal ? "#5a140c" : "#1b2450"); p.t(x.t, 92, y + 7, x.mal ? "#ffb39a" : "#ffe9a8", 14, VT, "left"); p.t(x.m, 182, y + 7, "#dfe8ff", 14, VT, "right"); }); this.a.sube(); return this; }
}
/** Las cuarenta sucursales, un bombillo por cada una. */
export class Sucursales {
  a: Aparato; est = Array<number>(40).fill(0); constructor(c: Cuarto, p: V3, ry: number, readonly mw: number) { this.a = aparato(c, "sucursales", 184, 92, mw, mw / 2, p, ry, 0, 1); this.pinta(); }
  pinta() { const { p } = this.a; p.f("#171233"); p.bisel(0, 0, 184, 92, "#e0c8f4", "#3a2a58"); p.t("CUARENTA SUCURSALES", 92, 10, "#ffe9c0", 15, VT); const k = ["#3a3160", "#ffb52e", "#7dffb0", "#ff5a3c"]; this.est.forEach((e, i) => { const x = 14 + (i % 10) * 17.3, y = 26 + Math.floor(i / 10) * 17; p.o(x, y, 6.5, "#0c0922"); p.o(x, y, 5, k[e]); if (e) p.r(x - 2, y - 3, 2, 2, "#fff8e0"); }); this.a.sube(); }
}
/** El tablero de fusibles abierto: cuatro puestos y el total. */
export class Fusiblera {
  a: Aparato; readonly n: [string, number][] = [["TERMINAL", 8], ["LUCES", 12], ["FACHADA", 18], ["ASCENSOR", 22]]; constructor(c: Cuarto, p: V3, ry: number) { this.a = aparato(c, "fusiblera", 72, 102, 0.58, 0.82, p, ry, 0, 0.95); this.pon([null, null, null, null]); }
  pon(v: (number | null)[], salto = false, si = false) { const { p } = this.a; p.f("#2c3350"); p.bisel(0, 0, 72, 102, "#8a94c0", "#12162c"); this.n.forEach(([n, m], i) => { const y = 5 + i * 21, x = v[i]; p.t(`${n} ${m}`, 36, y + 4, "#dfe4ff", 11, VT); p.r(8, y + 9, 56, 10, "#12162c"); p.r(4, y + 11, 5, 6, "#c9a24a"); p.r(63, y + 11, 5, 6, "#c9a24a"); if (x !== null && x !== undefined) { p.r(12, y + 9, 48, 10, salto && x < m ? "#6a1a12" : "#e9e2cc"); p.r(12, y + 9, 7, 10, "#c9a24a"); p.r(53, y + 9, 7, 10, "#c9a24a"); p.t(String(x), 36, y + 14.5, "#3a1a10", 12, VT); } }); p.r(8, 90, 56, 8, si ? "#1f8a4f" : salto ? "#c4281f" : "#12162c"); p.t(si ? "CORRIENTE" : salto ? "SALTÓ" : `TOTAL ${v.reduce<number>((a, x) => a + (x ?? 0), 0)}`, 36, 94.5, "#fff", 11, VT); this.a.sube(); }
}
/** La cortina de la guardería con una sombra que se mece detrás. */
export class Cortina {
  a: Aparato[]; hay = true; private ult = -1; constructor(c: Cuarto, p: V3, mw: number, mh: number) { this.a = [1, -1].map((s) => aparato(c, `cortina${s}`, 96, 60, mw, mh, [p[0] + s * 0.02, p[1], p[2]], (s * Math.PI) / 2, 0, 0.95)); this.pinta(0); }
  pinta(t: number) { const k = Math.floor(t * 9); if (k === this.ult) return; this.ult = k; const w = Math.sin(t * 1.7) * 0.13; for (const a of this.a) { const { p } = a; p.f("#ffd98a"); const g = p.c.createRadialGradient(48, 34, 6, 48, 34, 52); g.addColorStop(0, "#fff3c8"); g.addColorStop(1, "#f0a860"); p.c.fillStyle = g; p.c.fillRect(0, 0, 96, 60); if (this.hay) { p.c.save(); if (a === this.a[1]) { p.c.translate(96, 0); p.c.scale(-1, 1); } p.c.translate(50, 62); p.c.rotate(w); p.c.fillStyle = "#b8643c"; const o = (x: number, y: number, rx: number, ry: number) => { p.c.beginPath(); p.c.ellipse(x, y, rx, ry, 0, 0, 7); p.c.fill(); }; p.c.fillRect(-19, -44, 4, 42); p.c.fillRect(-19, -46, 9, 3); o(-5, -33, 8.5, 9); o(-11, -40, 4.5, 4.5); o(-3, -12, 12, 15); o(8, -7, 10, 6); p.c.fillRect(-20, -18, 30, 3); p.c.restore(); } for (let i = 0; i < 12; i++) { p.r(i * 8, 0, 2, 60, "rgba(190,90,60,.34)"); p.r(i * 8 + 4, 0, 2, 60, "rgba(255,255,240,.3)"); } p.r(0, 0, 96, 3, "#c8543c"); a.sube(); } }
}
/** Lo que alguien escribe con el dedo en un vidrio empañado. Por dentro se lee al revés. */
export class Vaho {
  a: Aparato; private pts: [number, number, boolean][] = []; constructor(c: Cuarto, p: V3, readonly mw = 0.5) { this.a = aparato(c, "vaho", 48, 48, mw, mw, p, 0, 0, 1); this.a.m.visible = false; const L = (x0: number, y0: number, x1: number, y1: number, n: number, sube = false) => { for (let i = 0; i <= n; i++) this.pts.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, sube && !i]); }; L(28, 8, 11, 29, 12, true); L(11, 29, 37, 29, 10); L(29, 17, 29, 42, 11, true); }
  pon(k: number) { const { p } = this.a; this.a.m.visible = k > 0; p.c.clearRect(0, 0, 48, 48); const n = Math.round(k * this.pts.length); p.c.save(); p.c.translate(48, 0); p.c.scale(-1, 1); for (let i = 0; i < n; i++) { const [x, y] = this.pts[i]; p.o(x, y, 3.2, "#eaf3ff"); } p.c.restore(); this.a.sube(); }
}
/** El teclado de la bóveda. */
export class Ocho {
  a: Aparato; constructor(c: Cuarto, p: V3, ry = 0) { this.a = aparato(c, "ocho", 100, 84, 0.7, 0.588, p, ry, 0, 1); this.pon("", 0); }
  pon(t: string, e: 0 | 1 | 2) { const { p } = this.a; p.f("#39466e"); p.bisel(0, 0, 100, 84, "#a8b8e0", "#141a30"); p.r(6, 6, 88, 22, "#04120c"); p.t(t.padEnd(8, "-"), 50, 18, ["#7dffb0", "#ff6a4c", "#ffe27a"][e], 22, VT); for (let i = 0; i < 12; i++) { const x = 20 + (i % 3) * 22, y = 32 + Math.floor(i / 3) * 12.5; p.r(x, y, 17, 10, "#dfe6fa"); p.r(x, y + 9, 17, 1, "#7f8ab4"); p.t("123456789 0 "[i], x + 9, y + 5.5, "#1b2450", 11, VT); } this.a.sube(); return this; }
}
/** La pantallita del cajero. */
export class Caja { a: Aparato; constructor(c: Cuarto, p: V3, mw: number) { this.a = aparato(c, "cajero", 84, 58, mw, (mw * 58) / 84, p, 0, 0, 1.05); this.pon(["HOLA"]); } pon(l: string[], k = "#9fe4ff") { const { p } = this.a; p.f("#0a2250"); l.forEach((t, i) => p.t(t.replace(/^!/, ""), 42, 11 + i * 12.5, t.startsWith("!") ? "#ffe27a" : k, 13, VT)); this.a.sube(); return this; } }
