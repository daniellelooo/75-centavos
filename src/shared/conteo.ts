// Cuenta hasta qué misión llega la gente, sin saber quién es. Cada navegador avisa una sola vez por misión: «alguien pasó la 5
// de 75 Centavos». No viaja nada más: ni un número que lo identifique, ni su código, ni la hora. Se apaga en /privacidad/ y
// respeta las señales «no rastrear» del navegador. Solo avisa desde el sitio publicado.
const CLAVE = "eternal.conteo.v1", MISIONES: Record<string, number> = { "75-centavos": 30, "diez-dias": 12, "la-consulta": 12, "codigo-cuervo": 12, medianoche: 12 };
/** n: hasta qué misión se ha contado ya; f: ya se contó que terminó; t: ya se contó que lo abrió en un teléfono. */
interface Uno { n?: number; f?: true; t?: true }
interface Estado { no?: true; j: Record<string, Uno> }

function lee(): Estado { try { const e = JSON.parse(localStorage.getItem(CLAVE) ?? "{}") as Partial<Estado>; return { ...(e.no ? { no: true as const } : {}), j: e.j && typeof e.j === "object" ? e.j : {} }; } catch { return { j: {} }; } }
function guarda(e: Estado): boolean { try { localStorage.setItem(CLAVE, JSON.stringify(e)); return true; } catch { return false; } }

const pideQueNo = () => navigator.doNotTrack === "1" || (navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
/** ¿Se está contando en este navegador? */
export const cuenta = () => !lee().no && !pideQueNo();
/** El navegador ya trae puesta la señal de «no rastrear»: aquí no se cuenta aunque el interruptor diga que sí. */
export const apagadoPorElNavegador = pideQueNo;
export function ponConteo(si: boolean): void { const e = lee(); if (si) delete e.no; else e.no = true; guarda(e); }

const publicado = () => import.meta.env.PROD && !/^(localhost|127\.|0\.0\.0\.0|\[|10\.|192\.168\.)/.test(location.hostname);
function avisa(juego: string, h: string): void {
  if (!publicado() || !cuenta()) return;
  const cuerpo = JSON.stringify({ j: juego, h });
  try { if (!navigator.sendBeacon?.("/api/pasos", new Blob([cuerpo], { type: "application/json" }))) void fetch("/api/pasos", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: cuerpo }).catch(() => undefined); } catch { /* si no se puede avisar, no pasa nada */ }
}

/** Se llama al pulsar «Empezar» o «Continuar», con las misiones que ya lleva la partida. Abrir la portada y cerrarla no es empezar. */
export function empieza(juego: string, hechas = 0): void {
  if (!(juego in MISIONES)) return;
  const e = lee(), u = (e.j[juego] ??= {}); if (u.n !== undefined) return;
  u.n = hechas; if (guarda(e) && hechas === 0) avisa(juego, "empieza");
}
/** Se llama cada vez que se guarda la partida. Solo cuenta lo que se gana aquí, misión a misión: una partida que llega de la
 *  cuenta o de antes del conteo es el punto de partida, y empezar de nuevo no suma otra vez. */
export function avanza(juego: string, hechas: number, termino = false): void {
  if (!(juego in MISIONES)) return;
  const e = lee(), u = (e.j[juego] ??= {}), antes = u.n, avisos: string[] = [];
  if (antes === undefined && !hechas) return; // todavía está en la portada
  if (antes === undefined) { u.n = hechas; if (hechas === 1) avisos.push("empieza", "m1"); else if (termino) u.f = true; }
  else if (hechas === antes + 1) { u.n = hechas; avisos.push(`m${hechas}`); }
  else if (hechas > antes) { u.n = hechas; if (termino) u.f = true; }
  if (termino && !u.f) { u.f = true; avisos.push("fin"); }
  if (u.n === antes && !avisos.length) return;
  // si no se puede recordar que ya se contó, no se cuenta: saldría repetido en cada visita
  if (guarda(e)) for (const h of avisos) avisa(juego, h);
}
/** Alguien abrió el juego en un teléfono, donde no se puede jugar. */
export function desdeTelefono(juego: string): void {
  if (!(juego in MISIONES)) return; const e = lee(), u = (e.j[juego] ??= {}); if (u.t) return; u.t = true; if (guarda(e)) avisa(juego, "telefono");
}
export { MISIONES };
