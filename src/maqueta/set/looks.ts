// Cómo se ve cada acto y cada hora: estación, tiempo que hace, cielo y luces.
export type Clima = "lluvia" | "hojas" | "helada" | "nieve" | "tormenta" | "verano";
export interface ActLook {
  placa: string; mes: number; anio: number; clima: Clima;
  /** Color de la hierba (tono, saturación, luz). */
  hierba: [number, number, number];
  hojas: string[];
  /** Cielo de día: arriba, horizonte y mesa bajo la maqueta. De noche: lo mismo. */
  dia: [string, string, string]; noche: [string, string, string];
  sol: string; fuerza: number;
}
export const LOOKS: ActLook[] = [
  { placa: "Berkeley, agosto de 1986", mes: 8, anio: 1986, clima: "lluvia", hierba: [0.27, 0.42, 0.24], hojas: ["#3f6638", "#4b763f", "#375a34"], dia: ["#4b6b7c", "#8fabad", "#63807f"], noche: ["#070c1a", "#1c2d48", "#1d2436"], sol: "#ffe2b4", fuerza: 0.75 },
  { placa: "Berkeley, septiembre de 1986", mes: 9, anio: 1986, clima: "hojas", hierba: [0.16, 0.42, 0.29], hojas: ["#c4622a", "#d98a32", "#a8452a", "#d9a441"], dia: ["#6f93a4", "#dcb48c", "#b58a68"], noche: ["#0d0a1b", "#3a2646", "#2b1d2d"], sol: "#ffcf8a", fuerza: 1.15 },
  { placa: "Berkeley, diciembre de 1986", mes: 12, anio: 1986, clima: "helada", hierba: [0.22, 0.16, 0.36], hojas: [], dia: ["#4a5f7d", "#94a6b8", "#5d7088"], noche: ["#060c22", "#1b3862", "#182744"], sol: "#ffe9d2", fuerza: 0.7 },
  { placa: "Berkeley, enero de 1987", mes: 1, anio: 1987, clima: "nieve", hierba: [0.58, 0.18, 0.8], hojas: [], dia: ["#6b8dad", "#a9c3d6", "#7e9db6"], noche: ["#0a1630", "#2c4e7c", "#233c5e"], sol: "#e9f1ff", fuerza: 0.95 },
  { placa: "Berkeley, marzo de 1987", mes: 3, anio: 1987, clima: "tormenta", hierba: [0.3, 0.4, 0.2], hojas: ["#4c6b3f", "#5f7f48"], dia: ["#2b343f", "#5d6a70", "#3b454b"], noche: ["#05080f", "#1a2636", "#161e29"], sol: "#c9d8e0", fuerza: 0.42 },
  { placa: "Berkeley, junio de 1987", mes: 6, anio: 1987, clima: "verano", hierba: [0.27, 0.6, 0.33], hojas: ["#4f8a3c", "#63a045", "#3f7a38"], dia: ["#5b9cb8", "#b4d6c6", "#7fb0a4"], noche: ["#0c1034", "#35467e", "#24294e"], sol: "#fff0c4", fuerza: 1.3 },
];

export interface Luz {
  noche: boolean;
  dir: { pos: [number, number, number]; color: string; i: number };
  hemi: { sky: string; ground: string; i: number };
  /** Luz grande de frente, la que entra por el techo cortado. */
  key: { color: string; i: number; pos: [number, number, number] };
  lamps: number; calle: number; haz: { color: string; i: number };
  cielo: [string, string, string]; env: number; polvo: number;
}
export function luzDe(act: number, phase: "dia" | "noche", clock: string): Luz {
  const L = LOOKS[act - 1], h = +clock.slice(0, 2) + +clock.slice(3) / 60, f = L.fuerza;
  // cada noche tiene su luna: azul, de cosecha, helada, sobre nieve, tapada por la tormenta y de verano
  const LUNA: [string, number, string, string, number, string][] = [
    ["#7fa6ff", 7, "#6190ff", "#e2b9a0", 95, "#4c68b0"], ["#ffbd8a", 6, "#e88a5a", "#d9a0a8", 90, "#7a5a94"], ["#86b4ff", 6.5, "#5f9bff", "#ffb48a", 105, "#4a6cae"],
    ["#cfe2ff", 9.5, "#9fc4ff", "#b9cdf0", 125, "#7f9fda"], ["#9cc0c4", 2.6, "#6d989c", "#a9b8a8", 62, "#4d6a70"], ["#9a9dff", 7.5, "#8078ff", "#c9a4d8", 88, "#5d58b4"]];
  const [luna, li, haz, kc, ki, hs] = LUNA[act - 1];
  if (phase === "noche") return {
    noche: true, dir: { pos: [-6.5, 10, -13], color: luna, i: li },
    hemi: { sky: hs, ground: "#2a1c1a", i: L.clima === "nieve" ? 0.5 : 0.36 }, key: { color: kc, i: ki, pos: [8.5, 13.5, 9.5] },
    lamps: 1.18, calle: 1, haz: { color: haz, i: act === 5 ? 0.8 : 1.3 }, cielo: L.noche, env: 0.07, polvo: 1,
  };
  const tarde = h >= 15, media = h >= 12.5 && !tarde;
  const pos: [number, number, number] = tarde ? [8.5, 7.6, -11.5] : media ? [2.5, 12.5, -11] : [-7.5, 9.5, -11.5];
  const frio = L.clima === "nieve" || L.clima === "helada", mezcla = tarde && f > 0.6 ? (frio ? "#ffd2b4" : "#ffb066") : L.sol;
  return {
    noche: false, dir: { pos, color: mezcla, i: 11.5 * f * (tarde ? 1.1 : 1) },
    hemi: { sky: L.clima === "nieve" || L.clima === "helada" ? "#d4e4ff" : "#dfeaf2", ground: "#8a6a4c", i: 0.8 + f * 0.25 },
    key: { color: frio ? (tarde ? "#f4e9ea" : "#e9f0ff") : tarde && f > 0.6 ? "#ffd3a0" : "#fff0dc", i: (290 + f * 130) * (L.clima === "tormenta" ? 0.66 : 1), pos: tarde ? [10.5, 12, 8] : [6.5, 14.5, 9.5] },
    lamps: L.clima === "tormenta" ? 0.95 : L.clima === "helada" ? 0.75 : 0.42, calle: 0, haz: { color: mezcla, i: 1.5 * f }, cielo: L.dia, env: 0.24, polvo: 0.8,
  };
}
