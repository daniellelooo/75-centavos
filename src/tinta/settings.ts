// Ajustes de La consulta. Clave propia, aparte de la partida.
const KEY = "eternal.tinta.ajustes.v1";
export type TextSpeed = "lenta" | "normal" | "ya";
export interface Settings { music: number; fx: number; speed: TextSpeed; size: number; calm: boolean; cards: boolean }
const base: Settings = { music: 0.6, fx: 0.8, speed: "normal", size: 1, calm: matchMedia("(prefers-reduced-motion: reduce)").matches, cards: true };
let saved: Partial<Settings> = {};
try { saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Settings>; } catch { /* sin guardado: valen los de fábrica */ }
export const settings: Settings = { ...base, ...saved };
export function saveSettings() { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* modo privado: no se guarda */ } }
/** Milisegundos por palabra al salir el texto. */
export const wordMs = () => ({ lenta: 105, normal: 48, ya: 0 })[settings.speed];
