// La partida: la común de todas las historias (misiones, borradores, pistas) y lo propio del cómic
// (por qué página va, qué hay en la libreta, qué se dedujo), en una clave aparte.
import { StoryState } from "../story/state";
import { CONTENT } from "../stories/la-consulta/content";

export const story = new StoryState("la-consulta");
export const MISSIONS = CONTENT.missions;
export const mission = (id: string) => MISSIONS.find((m) => m.id === id)!;
const KEY = "eternal.la-consulta.tinta.v1", CUPS = "eternal.tazas.v1";
interface Own { /** Próximo paso de la historia. */ step: string; /** Hasta qué paso se ha llegado (para volver a leer). */ top: number; clues: string[]; board: Record<string, string[]>; suspect: string; answers: Record<string, string> }
const fresh = (): Own => ({ step: "", top: 0, clues: [], board: {}, suspect: "", answers: {} });
function load(): Own { try { return { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Own>) }; } catch { return fresh(); } }
export const own: Own = load();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(own)); } catch { /* modo privado: se juega igual */ } story.write(); }
export function restart() { Object.assign(own, fresh()); story.reset(); save(); }
/** Apunta una pista en la libreta. Devuelve si es nueva. */
export function note(id: string): boolean { if (own.clues.includes(id)) return false; own.clues.push(id); save(); return true; }

/** La taza roja escondida: una lista de historias común a todos los juegos. */
export const cupFound = () => { try { return (JSON.parse(localStorage.getItem(CUPS) ?? "[]") as string[]).includes("la-consulta"); } catch { return false; } };
export function findCup(): boolean { try { const l = JSON.parse(localStorage.getItem(CUPS) ?? "[]") as string[]; if (l.includes("la-consulta")) return false; localStorage.setItem(CUPS, JSON.stringify([...l, "la-consulta"])); return true; } catch { return false; } }

/** Misión resuelta: cuenta para el perfil y la portada. */
export function solved(id: string) { const i = MISSIONS.findIndex((m) => m.id === id); if (i + 1 > story.data.done) story.data.done = i + 1; story.data.briefed = false; save(); }
story.meta = () => { if (story.data.finished) return { rango: "Historia completada" }; const m = MISSIONS[Math.min(story.data.done, MISSIONS.length - 1)], a = CONTENT.acts[m.act - 1]; return { rango: `Acto ${a.n}: ${a.title}` }; };

/** Estado para el recorrido automático y las pruebas. */
export const auto = { phase: "inicio", step: "", done: false, at: 0, /** Páginas terminadas de contar. */ pages: 0 };
(window as unknown as { tinta: typeof auto }).tinta = auto;
export const onPhase = new Set<(p: string) => void>();
export const phase = (p: string) => { auto.phase = p; auto.at = performance.now(); for (const f of onPhase) f(p); };
