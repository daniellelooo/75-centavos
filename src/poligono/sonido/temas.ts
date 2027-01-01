// La música, escrita como en un secuenciador de la época: cada letra es un paso, "-" alarga la nota y "." calla.
// Todo es propio, salvo dos melodías de dominio público: «Noche de paz» (1818), que en el apagón suena lenta y triste, y la canción de cuna de Brahms (1868).
export interface Pista { i: string; n: string; v: number; /** de izquierda a derecha */ p?: number; /** cuánto retumba */ r?: number; /** semitonos */ t?: number; /** cuánto se deja sonar cada nota */ l?: number; /** vibrato: veces por segundo y centésimas de semitono */ vib?: [number, number] }
export interface Tema {
  /** para que los doce suenen igual de fuerte en un portátil */ g: number; bpm: number; /** pasos por tiempo */ paso: number; compas: number; pistas: Pista[]; amb?: [string, number][]; /** retraso de los pasos impares, para que camine */ cojea?: number }
export type Nota = [paso: number, largo: number, midis: number[], fuerza: number];

const L: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (s: string) => { const m = /^([a-g])(#|b)?(\d)$/.exec(s); if (!m) throw new Error(`Nota rara: ${s}`); return (Number(m[3]) + 1) * 12 + L[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0); };
/** Lee una pista. Golpes: x fuerte, o suave. */
export function lee(n: string, compas: number): { notas: Nota[]; pasos: number } {
  const ts: string[] = []; n.split("|").map((b) => b.trim()).filter(Boolean).forEach((b, i) => { const q = b.split(/\s+/); if (q.length !== compas) throw new Error(`El compás ${i + 1} tiene ${q.length} pasos y deben ser ${compas}: ${b}`); ts.push(...q); });
  const notas: Nota[] = []; ts.forEach((t, i) => { if (t === "-") { const u = notas[notas.length - 1]; if (u && u[0] + u[1] === i) u[1]++; return; } if (t === ".") return; notas.push(t === "x" ? [i, 1, [0], 1] : t === "o" ? [i, 1, [0], 0.5] : [i, 1, t.split("+").map(midi), 1]); }); return { notas, pasos: ts.length };
}
const nada = (n: number, c = 8) => `${Array(n).fill(Array(c).fill(".").join(" ")).join(" | ")} | `;
const rep = (s: string, n: number) => `${Array(n).fill(s.trim().replace(/\|\s*$/, "")).join(" | ")} | `;
/** Reparte unos acordes, uno por compás, en un mismo ritmo. */
const ritmo = (acordes: string, r: string) => `${acordes.trim().split(/\s+/).map((a) => r.replace(/x/g, a)).join(" | ")} | `;
const largo = (c: number) => `x${" -".repeat(c - 1)}`;

export const TEMAS: Record<string, Tema> = {
  // La fachada con la lluvia: recuerdo de un año que se acaba.
  portada: { g: 1.0, bpm: 74, paso: 2, compas: 8, amb: [["lluvia", 0.26]], pistas: [
    { i: "piano", v: 0.44, p: -0.15, r: 0.4, l: 3, n: `d3 a3 c4 e4 f4 e4 c4 a3 | bb2 f3 a3 d4 f4 d4 a3 f3 | g2 d3 f3 a3 bb3 a3 f3 d3 | a2 e3 g3 d4 e4 c#4 g3 e3 | d3 a3 c4 e4 a4 e4 c4 a3 | bb2 f3 a3 c4 d4 c4 a3 f3 | e3 g3 bb3 d4 a2 e3 g3 c#4 | d3 a3 d4 e4 f4 - - - |
      f3 a3 c4 e4 a4 e4 c4 a3 | e3 g3 c4 d4 g4 d4 c4 g3 | d3 a3 c4 f4 a4 f4 c4 a3 | bb2 f3 a3 d4 f4 d4 a3 f3 | g2 d3 bb3 d4 f4 d4 bb3 d3 | c3 g3 bb3 e4 g4 e4 bb3 g3 | f3 a3 c4 e4 g4 e4 c4 a3 | a2 e3 g3 c#4 e4 c#4 g3 e3` },
    { i: "caja", v: 0.3, p: 0.2, r: 0.6, l: 2, t: 12, n: `a4 - - - - - g4 f4 | f4 - - e4 d4 - - - | d4 - e4 - f4 - g4 - | e4 - - - c#4 - - - | a4 - - - - - c5 a4 | g4 - f4 - - - d4 - | e4 - - - c#4 - - - | d4 - - - - - - - | ${nada(8)}` },
    { i: "flauta", v: 0.17, p: 0.1, r: 0.5, vib: [5, 9], n: `${nada(8)} c5 - - a4 - - c5 - | g4 - - - - - e4 g4 | a4 - - f4 - - a4 - | f4 - - - - - d4 f4 | g4 - - bb4 - - d5 - | c5 - bb4 - g4 - e4 - | a4 - - - - - - - | a4 - g4 - e4 - c#4 -` },
    { i: "cuerdas", v: 0.13, r: 0.5, n: `${nada(4)} ${ritmo("d4+f4+a4 d4+f4+a4", largo(8))} d4+g4+bb4 - - - c#4+e4+g4 - - - | ${ritmo("d4+f4+a4 a3+c4+e4 g3+c4+e4 a3+c4+f4 a3+d4+f4 bb3+d4+g4 bb3+e4+g4 a3+c4+f4 a3+c#4+g4", largo(8))}` },
    { i: "bajo", v: 0.34, n: `d2 - - - - - - - | bb1 - - - - - - - | g1 - - - - - - - | a1 - - - - - - - | d2 - - - - - - - | bb1 - - - - - - - | e2 - - - a1 - - - | d2 - - - - - - - | f2 - - . . f2 - - | e2 - - . . e2 - - | d2 - - . . d2 - - | bb1 - - . . bb1 - - | g1 - - . . g1 - - | c2 - - . . c2 - - | f2 - - . . f2 - - | a1 - - . . a1 - -` },
    { i: "bombo", v: 0.3, n: `${nada(8)} ${rep("x . . . . x . .", 8)}` }, { i: "aro", v: 0.1, p: 0.25, r: 0.4, n: `${nada(8)} ${rep(". . . . x . . .", 8)}` }, { i: "semillas", v: 0.07, p: -0.3, n: `${nada(8)} ${rep("o x o x o x o x", 8)}` },
  ] },
  // El turno de siempre: música de oficina con un poco de sueño.
  sotano: { g: 2.24, bpm: 106, paso: 2, compas: 8, amb: [["tubo", 0.07]], pistas: [
    { i: "piano", v: 0.25, p: -0.2, r: 0.2, l: 1.1, n: ritmo("e3+g3+b3+d4 g3+b3+c4+e4 f3+a3+c4+e4 f3+a3+b3+e4 g3+b3+d4 g3+bb3+c#4+e4 f3+a3+c4+e4 f3+a3+b3+d4", "x . . x . . x .") },
    { i: "bajo", v: 0.34, n: "c2 - - g2 g2 - - c2 | a1 - - e2 e2 - - a1 | d2 - - a2 a2 - - d2 | g1 - - d2 d2 - - g1 | e2 - - b1 b1 - - e2 | a1 - - e2 e2 - - a1 | d2 - - a2 a2 - - d2 | g1 - - d2 d2 - f2 g2" },
    { i: "marimba", v: 0.28, p: 0.25, r: 0.25, l: 1.6, n: `. . e4 g4 b4 - g4 - | a4 - . e4 - . . . | . . f4 a4 c5 - a4 - | b4 - . e4 - . . . | . . g4 b4 d5 - b4 - | c#5 - bb4 - g4 - e4 - | f4 - . a4 - . g4 f4 | e4 - . d4 - . . . | ${nada(8)} . . . . . . g4 a4 | c5 - . b4 - . a4 - | . . . . . . f4 a4 | b4 - . a4 - . f4 - | . . . . . . b4 d5 | e5 - . c#5 - . a4 - | c5 - a4 - f4 - a4 - | g4 - . . b3 - . . | ${nada(8)}` },
    { i: "aro", v: 0.08, p: 0.3, r: 0.25, n: "x . . x . . x . | . . x . x . . ." }, { i: "semillas", v: 0.07, p: -0.3, n: "x o x o x o x o" },
  ] },
  // Todo apagado. «Noche de paz» como si la cinta se estuviera quedando sin pilas.
  apagon: { g: 1.58, bpm: 50, paso: 2, compas: 6, amb: [["cuarto", 0.5], ["tubo", 0.03]], pistas: [
    { i: "zumbido", v: 0.2, r: 0.2, n: `${rep("d2 - - - - - | - - - - - - | - - - - - - | - - - - - -", 2)} bb1 - - - - - | - - - - - - | a1 - - - - - | - - - - - - | d2 - - - - - | - - - - - - | - - - - - - | - - - - - -` },
    { i: "organo", v: 0.085, p: 0.35, r: 1, vib: [0.4, 34], n: `a4 - - bb4 a4 - | f4 - - - - - | a4 - - bb4 a4 - | f4 - - - - - | e5 - - - e5 - | c#5 - - - - - | d5 - - - d5 - | a4 - - - - - | bb4 - - - bb4 - | d5 - - c#5 bb4 - | a4 - - bb4 a4 - | f4 - - - - - | ${nada(4, 6)}` },
    { i: "piano", v: 0.17, p: -0.3, r: 0.9, l: 4, n: `. . . . . . | . . d5 . . . | . . . . . . | . . . . c#5 . | . . . . . . | . . a5 . . . | . . . . . . | e5 . . . f5 .` },
    { i: "bombo", v: 0.26, r: 0.3, n: "x . o . . . | . . . . . ." },
  ] },
  // Entre estantes: andar de puntillas, con un reloj de testigo.
  archivo: { g: 1.88, bpm: 94, paso: 2, compas: 8, cojea: 0.16, amb: [["cuarto", 0.3]], pistas: [
    { i: "pizz", v: 0.34, p: -0.1, r: 0.35, n: "g2 . d3 . g3 . d3 . | f2 . d3 . g3 . d3 . | eb2 . bb2 . g3 . bb2 . | d2 . a2 . f#3 . a2 . | g2 . d3 . bb3 . d3 . | c3 . g3 . eb3 . g3 . | a2 . eb3 . g3 . eb3 . | d3 . a2 . f#2 . d2 ." },
    { i: "flauta", v: 0.15, p: 0.2, r: 0.4, l: 0.8, vib: [5, 7], n: `. . d4 eb4 d4 . bb3 . | . . d4 eb4 f4 . d4 . | . . g4 . f4 eb4 d4 . | c4 . d4 . . . . . | . . d4 eb4 d4 . g4 . | . . eb4 f4 g4 . eb4 . | c#4 . eb4 . g4 . bb4 . | a4 . f#4 . d4 . . . | ${nada(16)}`, t: 12 },
    { i: "marimba", v: 0.2, p: 0.35, r: 0.35, n: `${nada(8)} . . . . . . d5 . | . . . . . bb4 a4 g4 | . . . . . . bb4 . | . . . . a4 . . . | . . . . . . d5 . | . . . . c5 bb4 g4 . | . . . . . . c#5 . | d5 . . . . . . . | ${nada(8)}` },
    { i: "tictac", v: 0.16, p: 0.1, n: "x . o . x . o ." },
  ] },
  // El vestíbulo enorme y vacío, con la lluvia del otro lado del vidrio.
  hall: { g: 1.68, bpm: 84, paso: 2, compas: 8, amb: [["lluvia", 0.3]], pistas: [
    { i: "marimba", v: 0.24, p: -0.25, r: 0.5, l: 1.5, n: "a3 e4 b3 e4 c4 e4 b3 e4 | f3 c4 a3 e4 c4 e4 a3 c4 | d3 a3 f3 c4 e4 c4 f3 a3 | e3 b3 g#3 d4 b3 d4 g#3 b3" },
    { i: "bajo", v: 0.3, n: "a1 - - - . . e2 - | f1 - - - . . c2 - | d2 - - - . . a1 - | e2 - - - . b1 e1 -" },
    { i: "flauta", v: 0.16, p: 0.15, r: 0.65, vib: [4.6, 10], n: `c5 - - b4 a4 - e4 - | a4 - - - - - - . | f4 - - e4 d4 - a4 - | g#4 - - - b4 - - . | c5 - - b4 a4 - c5 - | e5 - - - - - c5 - | d5 - c5 - a4 - f4 - | e4 - - - g#4 - b4 - | ${nada(16)}` },
    { i: "cuerdas", v: 0.1, r: 0.6, n: `${nada(8)} ${rep(ritmo("c4+e4+b4 c4+e4+a4 c4+f4+a4 b3+d4+g#4", largo(8)), 4)}` },
    { i: "campana", v: 0.1, p: 0.3, r: 0.9, n: `${nada(16)} e5 . . . . . . . | . . . . c5 . . . | a4 . . . . . . . | . . . . b4 . . . | e5 . . . . . . . | . . . . f5 . . . | d5 . . . . . . . | e5 . . . . . . .` }, { i: "tictac", v: 0.07, p: -0.1, r: 0.3, n: "x . . . o . . ." },
  ] },
  // Oficinas a oscuras: pasos que se oyen de más.
  oficinas: { g: 2.24, bpm: 92, paso: 4, compas: 16, amb: [["lluvia", 0.2], ["viento", 0.13]], pistas: [
    { i: "bajo", v: 0.34, n: "c2 - . c2 . . eb2 - . . f2 . g2 . eb2 . | c2 - . c2 . . g2 - . . f2 . eb2 . bb1 . | ab1 - . ab1 . . c2 - . . eb2 . f2 . eb2 . | ab1 - . ab1 . . eb2 - . . c2 . bb1 . ab1 . | f1 - . f1 . . ab1 - . . c2 . eb2 . c2 . | f1 - . f1 . . c2 - . . ab1 . g1 . f1 . | g1 - . g1 . . b1 - . . d2 . f2 . d2 . | g1 - . g1 . . f2 - . . d2 . b1 . g1 ." },
    { i: "cuerdas", v: 0.11, r: 0.55, n: ["eb4+g4+bb4", "eb4+g4+c5", "f4+ab4+c5", "f4+g4+b4"].map((a) => `${a}${" -".repeat(15)} |${" -".repeat(16)}`).join(" | ") },
    { i: "piano", v: 0.22, p: 0.25, r: 0.6, l: 2.5, n: `. . . . . . g4+bb4 . . . . . . . . . | . . . . . . . . . . g4 . . . d5 . | . . . . . . g4+c5 . . . . . . . . . | . . . . . . . . . . eb5 . . . c5 . | . . . . . . ab4+c5 . . . . . . . . . | . . . . . . . . . . bb4 . . . ab4 . | . . . . . . f4+b4 . . . . . . . . . | . . . . . . . . g4 . . . . . . . | ${nada(8, 16)}` },
    { i: "bombo", v: 0.3, n: "x . . . . . . . . . x . . . . . | x . . . . . . x . . x . . . . ." }, { i: "aro", v: 0.1, p: -0.3, r: 0.5, n: ". . . . x . . . . . . . x . . o" }, { i: "plato", v: 0.04, p: 0.3, n: "x . o . x . o . x . o . x . o o" },
  ] },
  // Música de ascensor. Doña Beatriz ya se la sabe: la flauta entra en el tercer compás.
  ascensor: { g: 1.88, bpm: 112, paso: 2, compas: 8, amb: [["motor", 0.16]], pistas: [
    { i: "piano", v: 0.26, p: -0.2, r: 0.15, l: 1, n: "e3+a3+c4 . . e3+a3+c4 . . e3+a3+c4 . | f3+bb3+d4 . . f3+bb3+d4 . . e3+bb3+d4 . | e3+a3+c4 . . e3+a3+c4 . . e3+a3+c4 . | f3+a3+c4 . . f3+a3+c4 . . f3+b3+d4 . | f3+bb3+d4 . . f3+bb3+d4 . . f3+bb3+d4 . | e3+bb3+d4 . . e3+bb3+d4 . . e3+bb3+c4 . | g3+c4+e4 . . g3+c4+e4 . . f#3+c4+e4 . | f3+bb3+d4 . . f3+bb3+d4 . . e3+bb3+c4 ." },
    { i: "bajo", v: 0.3, n: "f2 - - c2 c2 - - f2 | g2 - - d2 c2 - - c2 | f2 - - c2 c2 - - f2 | d2 - - a1 g1 - - g1 | g2 - - d2 d2 - - g2 | c2 - - g2 g2 - - c2 | a1 - - e2 d2 - - d2 | g1 - - d2 c2 - - c2" },
    { i: "flauta", v: 0.2, p: 0.2, r: 0.3, l: 0.95, vib: [5.4, 11], n: `${nada(2)} c5 - - a4 - c5 - a4 | d5 - c5 b4 - - g4 - | bb4 - - a4 - bb4 - d5 | c5 - - - - - . . | c5 - a4 - f#4 - a4 - | bb4 - g4 - e4 - . . | a4 - - c5 - a4 - c5 | f5 - e5 d5 - - bb4 - | c5 - - a4 - c5 - d5 | f5 - d5 - b4 - g4 - | bb4 - - d5 - f5 - d5 | e5 - - - c5 - . . | e5 - d5 c5 - - a4 - | g4 - bb4 - c5 - . . | ${nada(8)}` },
    { i: "semillas", v: 0.08, p: 0.3, n: "x o x o x o x o" }, { i: "aro", v: 0.07, p: -0.35, r: 0.2, n: "x . . x . . x . | . . x . x . . ." },
  ] },
  // La canción de cuna de Brahms en una caja de música.
  cuna: { g: 1.5, bpm: 78, paso: 2, compas: 6, amb: [["lluvia", 0.1]], pistas: [
    { i: "caja", v: 0.34, p: 0.12, r: 0.55, l: 2, t: 5, n: `. . . . e4 e4 | g4 - - e4 e4 - | g4 - - - e4 g4 | c5 - b4 - - a4 | a4 - g4 - d4 e4 | f4 - d4 - d4 e4 | f4 - - - d4 f4 | b4 a4 g4 - b4 - | c5 - - - c4 c4 | c5 - - - a4 f4 | g4 - - - e4 c4 | f4 - g4 - a4 - | g4 - - - c4 c4 | c5 - - - a4 f4 | g4 - - - e4 c4 | f4 - e4 - d4 - | c4 - - - - - | ${nada(3, 6)}` },
    { i: "caja", v: 0.15, p: -0.2, r: 0.5, l: 2, t: 5, n: `. . . . . . | c3 . g3+e4 . g3+e4 . | c3 . g3+e4 . g3+e4 . | f3 . a3+c4 . a3+c4 . | c3 . g3+e4 . g3+e4 . | g3 . b3+f4 . b3+f4 . | g3 . b3+f4 . b3+f4 . | g3 . b3+f4 . b3+f4 . | c3 . g3+e4 . g3+e4 . | f3 . a3+c4 . a3+c4 . | c3 . g3+e4 . g3+e4 . | g3 . b3+f4 . b3+f4 . | c3 . g3+e4 . g3+e4 . | f3 . a3+c4 . a3+c4 . | c3 . g3+e4 . g3+e4 . | g3 . b3+f4 . b3+f4 . | c3 . g3+e4 . c3 . | ${nada(3, 6)}` },
    { i: "cuerdas", v: 0.05, r: 0.6, n: `${rep("f3+c4 - - - - - | - - - - - - | - - - - - - | - - - - - -", 5)}` },
  ] },
  // Las diez y veinte: hay cansancio, hay compañía y queda trabajo.
  noche: { g: 1.12, bpm: 68, paso: 2, compas: 8, amb: [["lluvia", 0.16]], pistas: [
    { i: "piano", v: 0.4, p: -0.15, r: 0.4, l: 3, n: "eb3 bb3 d4 f4 g4 f4 d4 bb3 | g2 d3 f3 bb3 d4 bb3 f3 d3 | ab2 eb3 g3 c4 eb4 c4 g3 eb3 | bb2 f3 ab3 eb4 f4 d4 ab3 f3 | c3 g3 bb3 eb4 g4 eb4 bb3 g3 | ab2 eb3 g3 c4 eb4 c4 g3 eb3 | f2 c3 ab3 c4 eb4 g4 eb4 c4 | bb2 f3 ab3 d4 f4 d4 ab3 f3" },
    { i: "flauta", v: 0.15, p: 0.15, r: 0.55, vib: [4.8, 10], n: `g4 - - - - - f4 g4 | bb4 - - - - - - . | c5 - - bb4 ab4 - g4 - | f4 - - - - - - . | g4 - - - - - bb4 c5 | eb5 - - - d5 - c5 - | bb4 - - ab4 g4 - f4 - | f4 - - - - - . . | ${nada(16)}` },
    { i: "cuerdas", v: 0.1, r: 0.55, n: `${nada(8)} ${ritmo("bb3+d4+g4 bb3+d4+f4 c4+eb4+g4 bb3+f4+ab4 bb3+eb4+g4 c4+eb4+g4 c4+eb4+f4 bb3+d4+ab4", largo(8))} ${nada(8)}` },
    { i: "caja", v: 0.18, p: 0.3, r: 0.6, l: 2, t: 12, n: `${nada(16)} . . . . g4 - bb4 - | . . . . f4 - d4 - | . . . . g4 - c5 - | . . . . bb4 - ab4 - | . . . . g4 - eb4 - | . . . . c5 - bb4 - | . . . . c5 - g4 - | f4 - - - . . . .` },
    { i: "bajo", v: 0.28, n: "eb2 - - - - - - - | g1 - - - - - - - | ab1 - - - - - - - | bb1 - - - - - bb1 - | c2 - - - - - - - | ab1 - - - - - - - | f1 - - - - - - - | bb1 - - - - - bb1 -" }, { i: "tictac", v: 0.06, p: 0.1, r: 0.2, n: "x . o . x . o ." },
  ] },
  // Veinte toneladas de puerta.
  boveda: { g: 1.41, bpm: 96, paso: 2, compas: 8, amb: [["cuarto", 0.5]], pistas: [
    { i: "pizz", v: 0.34, r: 0.5, n: "e2 . e2 f2 e2 . g2 f2 | e2 . e2 f2 e2 . d2 . | e2 . e2 f2 e2 . g2 a2 | bb2 . a2 . g2 . f2 ." }, { i: "zumbido", v: 0.16, r: 0.3, n: `e2 - - - - - - - | ${rep("- - - - - - - -", 3)}` },
    { i: "coro", v: 0.1, r: 0.8, n: `${nada(4)} ${["e3+b3+e4+g4", "f3+c4+f4+a4", "e3+b3+e4+g4", "d3+a3+d4+f4"].map((a) => `${a}${" -".repeat(7)} |${" -".repeat(8)}`).join(" | ")} | ${nada(4)}` },
    { i: "hierro", v: 0.1, p: 0.35, r: 0.8, n: ". . . . . . . . | . . . . . . x . | . . . . . . . . | . . . o . . x ." }, { i: "tambora", v: 0.34, r: 0.5, n: "x . . . . . . . | . . . . . . . . | x . . . . . o . | . . . . . . . ." }, { i: "tictac", v: 0.09, p: -0.25, r: 0.3, n: "x x . x . x x ." },
    { i: "marimba", v: 0.17, p: -0.3, r: 0.6, n: `${nada(8)} . . b4 . . . . . | . . c5 b4 . . . . | . . b4 . g4 . . . | f4 . . . . . . . | . . b4 . . . . . | . . c5 d5 . . . . | . . bb4 . a4 . . . | g4 . f4 . . . . .` },
  ] },
  // Doce menos cuarto en el techo: la ciudad entera mirando el reloj.
  azotea: { g: 2.11, bpm: 118, paso: 4, compas: 16, amb: [["viento", 0.2], ["ciudad", 0.3]], pistas: [
    { i: "pulso", v: 0.19, p: -0.2, r: 0.3, n: ["d3 a3 d4 f4 a4 f4 d4 a3", "d3 a3 d4 f4 a4 f4 d4 a3", "bb2 f3 bb3 d4 f4 d4 bb3 f3", "bb2 f3 bb3 d4 f4 d4 bb3 f3", "f3 c4 f4 a4 c5 a4 f4 c4", "f3 c4 f4 a4 c5 a4 f4 c4", "c3 g3 c4 e4 g4 e4 c4 g3", "a2 e3 a3 c#4 e4 c#4 a3 e3"].map((a) => `${a} ${a}`).join(" | ") },
    { i: "bajo", v: 0.32, n: ["d2", "d2", "bb1", "bb1", "f2", "f2", "c2", "a1"].map((a) => `${a} . . ${a} . . ${a} . ${a} . . ${a} . . ${a} .`).join(" | ") },
    { i: "cuerdas", v: 0.13, r: 0.55, n: `${nada(8, 16)} ${ritmo("a4+d5 a4+d5 bb4+d5 bb4+f5 a4+c5 c5+f5 g4+e5 g4+c#5", largo(16))} ${ritmo("d4+a4 d4+a4 d4+bb4 f4+bb4 f4+a4 f4+c5 e4+g4 e4+a4", largo(16))}` },
    { i: "caja", v: 0.17, p: 0.3, r: 0.6, l: 2, t: 12, n: `${nada(16, 16)} a4 - - - f4 - - - a4 - - - - - - - | . . . . d4 - - - f4 - - - a4 - - - | bb4 - - - a4 - - - f4 - - - - - - - | . . . . f4 - - - d4 - - - f4 - - - | c5 - - - a4 - - - f4 - - - - - - - | . . . . a4 - - - c5 - - - f5 - - - | e5 - - - d5 - - - c5 - - - g4 - - - | e4 - - - - - - - c#4 - - - - - - -` },
    { i: "bombo", v: 0.3, n: "x . . . x . . . x . . . x . . ." }, { i: "plato", v: 0.05, p: 0.25, n: ". . x . . . x . . . x . . o x ." }, { i: "tictac", v: 0.1, r: 0.3, n: "x . . . o . . . x . . . o . . ." },
  ] },
  // Cumbia de fin de año.
  fiesta: { g: 2.37, bpm: 98, paso: 4, compas: 16, amb: [["ciudad", 0.35]], pistas: [
    { i: "acordeon", v: 0.2, p: 0.12, r: 0.22, l: 0.92, n: `a4 - c5 - e5 - - e5 - - d5 - c5 - b4 - | c5 - - a4 - - . . . . . . . . . . | g#4 - b4 - d5 - - d5 - - c5 - b4 - a4 - | b4 - - g#4 - - . . . . . . . . . . | e4 - g#4 - b4 - - d5 - - c5 - b4 - g#4 - | b4 - - - e5 - - - d5 - c5 - b4 - g#4 - | a4 - - c5 - - e5 - - - . . . . . . | . . . . . . . . a4 - b4 - c5 - d5 - |
      f5 - - f5 - - e5 - d5 - - - f5 - e5 - | e5 - - e5 - - d5 - c5 - - - . . . . | d5 - - d5 - - c5 - b4 - - - d5 - c5 - | c5 - - - - - . . . . . . a4 - c5 - | d5 - - f5 - - a5 - - - g5 - f5 - e5 - | e5 - - c5 - - e5 - - - . . . . . . | g#5 - - e5 - - d5 - - - b4 - d5 - b4 - | a4 - - - - - - - . . . . . . . . | ${nada(8, 16)}` },
    { i: "piano", v: 0.2, p: -0.25, r: 0.15, l: 1.2, n: `${ritmo("a3+c4+e4 a3+c4+e4 g#3+b3+e4 g#3+b3+e4 g#3+b3+d4 g#3+b3+d4 a3+c4+e4 a3+c4+e4 a3+d4+f4 a3+c4+e4 g#3+b3+d4 a3+c4+e4 a3+d4+f4 a3+c4+e4 g#3+b3+d4 a3+c4+e4 a3+c4+e4 a3+c4+e4 g#3+b3+e4 g#3+b3+e4 g#3+b3+d4 g#3+b3+d4 a3+c4+e4 a3+c4+e4", ". . x . . . x . . . x . . . x .")}` },
    { i: "bajo", v: 0.4, n: ["a1 e2 a2", "a1 c2 e2", "e2 b1 e2", "e2 g#1 b1", "e2 b1 e2", "e2 d2 b1", "a1 e2 a2", "a1 c2 e2", "d2 a1 d2", "a1 e2 a2", "e2 b1 g#1", "a1 c2 e2", "d2 a1 d2", "a1 e2 a2", "e2 b1 g#1", "a1 e2 a1", "a1 e2 a2", "a1 c2 e2", "e2 b1 e2", "e2 g#1 b1", "e2 b1 e2", "e2 d2 b1", "a1 e2 a2", "a1 c2 e2"].map((b) => { const [x, y, z] = b.split(" "); return `${x} - - - . . . . ${y} - - - ${z} - - -`; }).join(" | ") },
    { i: "flauta", v: 0.13, p: 0.3, r: 0.35, l: 0.9, vib: [5.5, 10], n: `${nada(16, 16)} e5 - - - c5 - a4 - . . . . . . . . | . . . . . . . . a4 - c5 - e5 - a5 - | g#5 - - - e5 - b4 - . . . . . . . . | . . . . . . . . g#4 - b4 - d5 - e5 - | d5 - - - b4 - g#4 - . . . . . . . . | . . . . . . . . e5 - d5 - b4 - g#4 - | a4 - - - - - - - . . . . . . . . | . . . . . . . . . . . . . . . .` },
    { i: "guacharaca", v: 0.14, p: -0.35, n: "x . o o x . o o x . o o x . o o" }, { i: "semillas", v: 0.1, p: 0.35, n: "o . x . o . x . o . x . o . x ." }, { i: "llamador", v: 0.2, p: 0.25, r: 0.15, n: ". . x . . . x . . . x . . . x ." }, { i: "alegre", v: 0.24, p: -0.15, r: 0.15, n: ". . . . . . . o . . . . . . . . | . . . . . . . o . . . o x . x o" }, { i: "tambora", v: 0.36, n: "x . . . . . . . x . . . . . o . | x . . . . . . . x . . x . . x ." }, { i: "cencerro", v: 0.05, p: 0.4, r: 0.15, n: "x . . . x . . . x . . . x . . ." },
  ] },
};
