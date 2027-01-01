// El marco aislado donde vive la página: la carga, corre el código del jugador en ella y reparte lo que cuenta.
import MOTOR from "./motor.js?raw";
import { GIFS } from "./gifs";

export type Aviso = { t: string } & Record<string, unknown>;
const IMAGENES: [string, string][] = [
  ['[src^="imagenes/nebula"]', GIFS.logo], ['[src^="http://"]', GIFS.logoViejo], ['[src$="obras.gif"]', GIFS.obras], ['[src$="nuevo.gif"]', GIFS.nuevo], ['[src$="ojo.gif"]', GIFS.ojo],
  ...["correo", "cafe", "fuego", "flecha", "mundo", "candado", "disco", "premio"].map((n): [string, string] => [`[src$="${n}.gif"]`, GIFS[n]]),
];
const ESTILO = IMAGENES.map(([s, u]) => `img${s}{content:url("${u}")}`).join("\n");
// nada de lo que hay dentro puede salir a internet: ni imágenes, ni envíos, ni enlaces
const CSP = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'unsafe-eval'; form-action 'none'">`;

export class Marco {
  readonly el = document.createElement("iframe");
  private ficha = "";
  private oyentes = new Set<(a: Aviso) => void>();
  private n = 0;
  /** El HTML tal como está escrito, para «Ver código fuente». */
  html = "";
  constructor() {
    this.el.setAttribute("sandbox", "allow-scripts allow-forms"); this.el.title = "Página web"; this.el.className = "pagina";
    addEventListener("message", (e) => { const d = e.data as Aviso & { nebula?: string }; if (e.source !== this.el.contentWindow || !d || d.nebula !== this.ficha) return; for (const f of [...this.oyentes]) f(d); });
  }
  oye(f: (a: Aviso) => void): () => void { this.oyentes.add(f); return () => this.oyentes.delete(f); }
  manda(t: string, d: Record<string, unknown> = {}) { this.el.contentWindow?.postMessage({ nebula: this.ficha, t, ...d }, "*"); }
  /** Espera el primer aviso que cumpla la condición. */
  hasta(f: (a: Aviso) => boolean, ms = 0): Promise<Aviso | null> { return new Promise((ok) => { let r = 0; const fin = (a: Aviso | null) => { quita(); clearTimeout(r); ok(a); }, quita = this.oye((a) => { if (f(a)) fin(a); }); if (ms) r = window.setTimeout(() => fin(null), ms); }); }
  async carga(html: string): Promise<void> {
    this.html = html; this.ficha = Math.random().toString(36).slice(2); const ya = this.hasta((a) => a.t === "listo", 4000);
    this.el.srcdoc = html.replace(/<head>/i, () => `<head>${CSP}<style>${ESTILO}</style><script>${MOTOR.replace("__FICHA__", this.ficha)}</script>`); await ya;
  }
  /** Corre el código en la página que está puesta. */
  async corre(codigo: string): Promise<{ logs: string[]; error: { m: string; linea: number } | null }> {
    const logs: string[] = [], quita = this.oye((a) => { if (a.t === "log") logs.push(String(a.m)); else if (a.t === "alerta") logs.push(`[aviso] ${String(a.m)}`); }), fin = this.hasta((a) => a.t === "corrio", 3000);
    this.manda("corre", { codigo }); const r = await fin; quita(); return { logs, error: (r?.error as { m: string; linea: number } | null) ?? null };
  }
  /** Un efecto que avisa al terminar. */
  async haz(t: string, d: Record<string, unknown> = {}, ms = 20000): Promise<void> { const k = ++this.n, fin = this.hasta((a) => a.t === "hecho" && a.k === k, ms); this.manda(t, { ...d, k }); await fin; }
  async lee(sel?: string): Promise<string | null> { const k = ++this.n, r = this.hasta((a) => a.t === "leido" && a.k === k, 1500); this.manda("lee", { sel, k }); return ((await r)?.v as string | null) ?? null; }
}
