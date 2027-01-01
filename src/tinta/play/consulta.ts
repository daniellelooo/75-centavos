// La página donde se pregunta: busto con el encargo, ficha de lección y el teletipo. Se escribe en el papel, la máquina
// contesta debajo, y por el medio la consulta se hace con tarjetas en la mesa.
import { cold, hot, K, once, PAPER, type Ctx, type P, type ThemeName } from "../ink";
import type { Mood } from "../cast/face";
import type { Who } from "../cast/people";
import type { SqlTable } from "../../game/sandbox-sql";
import { auto, mission as find, MISSIONS, phase, save, story } from "../game";
import { settings } from "../settings";
import { sound } from "../sound";
import { AUTO, block, clearLayer, FAST, hot as button, jolt, layer, now, onResize, params, redraw, say, show, sleep, splash, view, VH, VW, type Scene } from "../stage";
import { Keys, type Key } from "../ui/keys";
import { Bust } from "./bust";
import { makeEditor, type Editor } from "./editor";
import { full, judge, type Verdict } from "./judge";
import { Mesa } from "./mesa";
import { ask, type Table } from "./sql";
import { CARD, carriage, type Column, column, indexCard, machine, MEMO, memo, rise, SHEET } from "./teletype";
import { trace } from "./trace";

export interface QueryOpts {
  theme: ThemeName;
  /** Cabecera impresa: fecha y sitio. */
  head: string;
  /** Sin mesa (la del final no puede enseñar el nombre antes de tiempo). */
  noCards?: boolean;
  /** Tapa los nombres de una columna hasta que la consulta esté bien. */
  mask?: string;
  /** Quien mira mientras se escribe, si no es quien da el encargo. */
  who?: Who;
}
export const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
/** `código` y *fuerza* en los textos de la ficha. */
export const rich = (s: string) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*([^*]+)\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
const MOOD: Record<string, Mood> = { normal: "habla", alegre: "sonrie", risa: "risa", serio: "decidida", preocupado: "duda", sorpresa: "sorpresa" };
export const num = (v: unknown) => (typeof v === "number" && !Number.isInteger(v) ? String(Math.round(v * 100) / 100) : v === null || v === undefined ? "NULL" : String(v));
/** Palabras que ya se han enseñado hasta una misión: son las teclas del teletipo. */
function words(id: string): string[] {
  const n = MISSIONS.findIndex((m) => m.id === id), base: [number, string][] = [[0, "SELECT"], [0, "FROM"], [1, "*"], [1, "WHERE"], [1, "="], [1, "' '"], [2, "AND"], [3, "ORDER BY"], [3, "DESC"], [3, "LIMIT"], [4, "DISTINCT"], [5, "COUNT(*)"], [5, "SUM( )"], [5, "AS"], [6, "GROUP BY"], [7, "HAVING"], [7, ">="], [8, "JOIN"], [8, "ON"], [9, "LEFT"], [9, "IS NULL"], [10, "UPDATE"], [10, "SET"]], sol = MISSIONS[n].sql!.solution.toUpperCase();
  const need = base.filter(([k, w]) => k <= n && (w === "' '" ? sol.includes("'") : w.endsWith("( )") ? sol.includes(w.slice(0, 4)) : new RegExp(`(^|\\W)${w.replace(/[*()]/g, "\\$&")}(\\W|$)`).test(sol))).map(([, w]) => w); return [...need, ","].slice(0, 11);
}

export class Query implements Scene {
  edge: string; bust: Bust; keys = new Keys(); run!: Key; cards!: Key; printing = -1;
  private bg: HTMLCanvasElement | null = null; private z = 0;
  constructor(private head: string, private n: string, who: Who, private title?: string, public col: Column = { h: MEMO.h, y: CARD.y, ch: CARD.h }) {
    this.edge = PAPER; this.bust = new Bust(who, { q: [[28, 30], [448, 24], [450, 262], [26, 268]], at: [118, 142], k: 0.5, bg: () => (who === "fenton" ? cold() : hot()), wedge: [[250, 0, 1], [470, 0, 1], [470, 290, 1], [340, 290, 1]] as P[], balloon: [318, 142], max: 190 });
  }
  step(t: number) { const a = this.bust.step(t); return a || this.printing >= 0; }
  draw(c: Ctx, _t: number) {
    if (!this.bg || this.z !== view.z) { this.z = view.z; this.bg = once(VW, VH, view.z, (b) => { b.fillStyle = PAPER; b.fillRect(0, 0, VW, VH); machine(b, this.head); memo(b, this.n, this.title, this.col.h); indexCard(b, this.col.y, this.col.ch); }); }
    c.fillStyle = PAPER; c.fillRect(-400, -400, VW + 800, VH + 800); c.drawImage(this.bg, 0, 0, VW, VH); if (view.y > 1) rise(c); if (this.printing >= 0) carriage(c, this.printing, 0); this.bust.draw(c); this.keys.draw(c);
  }
  leave() { if (this.bg) this.bg.width = 1; this.bg = null; }
  /** Coloca el texto en sus papeles. Se repite si se cambia el tamaño de la letra a mitad. */
  lay(root: HTMLElement) { const { h, y, ch } = this.col; for (const [s, [a, b, c, d]] of Object.entries({ ".encargo": [MEMO.x + 16, MEMO.y + 36, MEMO.w - 30, h - 40], ".ficha": [CARD.x, y - 32, CARD.w, ch + 32], ".escribe": [SHEET.tx - 34, SHEET.edit, SHEET.tw + 44, SHEET.editH], ".respuesta": [SHEET.tx - 6, SHEET.out, SHEET.tw + 20, SHEET.outH] })) root.querySelector<HTMLElement>(s)!.style.cssText = `left:${a}px;top:${b}px;width:${c}px;height:${d}px`; }
  /** Vuelve a repartir la columna cuando cambia la letra; devuelve cómo dejar de atenderlo. */
  reflow(root: () => HTMLElement, col: () => Column) { const go = () => { this.col = col(); this.leave(); if (root().isConnected) this.lay(root()); redraw(); }; window.addEventListener("tinta:letra", go); return () => window.removeEventListener("tinta:letra", go); }
}

/** Pone la página de una misión y no vuelve hasta que la consulta está bien. Devuelve la tabla impresa. */
export async function query(id: string, o: QueryOpts): Promise<SqlTable> {
  const m = find(id), n = MISSIONS.indexOf(m) + 1, d = story.data, setup = String(m.cases[0].globals().__setup), giver = (o.who ?? m.giver) as Who, tables = m.borrowed.map((b) => { const q = /^(\w+) \((.+)\)$/.exec(b)!; return { name: q[1], cols: q[2].split(", ") }; });
  let samples: Table[] = []; void ask(setup, tables.flatMap((t) => [`SELECT * FROM ${t.name} LIMIT 3`, `SELECT COUNT(*) FROM ${t.name}`])).then((r) => { samples = r ?? []; if (tab === "tablas") paint(); });
  let scene!: Query, root!: HTMLDivElement, ed!: Editor, tab = "leccion", busy = false, done: ((t: SqlTable) => void) | null = null, last: Verdict | null = null, lastCode = "", line = 0, closed = false;
  const lines = m.briefing.map((l) => ({ who: l.who as Who, text: l.text, mood: MOOD[l.mood ?? "normal"] }));
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;

  const speak = (i: number) => { line = i; const l = lines[i]; if (!l) return; scene.bust.turn(l.who, l.mood); scene.bust.say(l.text, l.mood); if (i + 1 < lines.length) setTimeout(() => { if (!closed && line === i && !last) speak(i + 1); }, FAST ? 50 : 1500 + l.text.split(" ").length * (260 + (settings.speed === "lenta" ? 90 : 0))); };
  const hints = () => d.hintsUsed[id] ?? 0;
  function paint() {
    for (const b of root.querySelectorAll<HTMLButtonElement>(".pestana")) { const on = b.dataset.t === tab; b.classList.toggle("activa", on); b.setAttribute("aria-selected", String(on)); } const box = $<HTMLDivElement>(".ficha-cuerpo"); box.scrollTop = 0; box.classList.remove("ancha");
    if (tab === "leccion") box.innerHTML = `<h3>${esc(m.lesson.title)}</h3><p>${rich(m.lesson.body)}</p><pre aria-label="Ejemplo con otra tabla">${esc(m.lesson.example)}</pre>`;
    else if (tab === "tablas") box.innerHTML = tables.map((t, i) => { const s = samples[i * 2], c = samples[i * 2 + 1]; return `<h3>${t.name}</h3>${s?.columns.length ? `<table><thead><tr>${s.columns.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${s.rows.map((r) => `<tr>${r.map((v) => `<td>${esc(num(v))}</td>`).join("")}</tr>`).join("")}</tbody></table><p class="menor">Las tres primeras de ${num(c?.rows[0]?.[0])} tarjetas.</p>` : `<p>${t.cols.map((x) => `<code>${x}</code>`).join(", ")}</p>`}`; }).join(""), box.classList.toggle("ancha", box.scrollWidth > box.clientWidth + 2);
    else { const h = hints(); box.innerHTML = m.hints.slice(0, h).map((x, i) => (i === m.hints.length - 1 ? `<h3>Pista ${i + 1}: la consulta entera</h3><pre>${esc(x)}</pre>` : `<h3>Pista ${i + 1}</h3><p>${rich(x)}</p>`)).join("") + (h < m.hints.length ? `<button type="button" class="pedir">${h ? "Otra pista" : "Pedir una pista"} (${h + 1} de ${m.hints.length})</button>${h === m.hints.length - 1 ? `<p class="menor">La última trae la consulta escrita.</p>` : h ? "" : `<p class="menor">No pasa nada por pedirlas. Van de menos a más.</p>`}` : ""); box.querySelector(".pedir")?.addEventListener("click", () => { d.hintsUsed[id] = hints() + 1; save(); sound.sfx("papel"); paint(); box.scrollTop = 1e4; (box.querySelector(".pedir") as HTMLElement | null)?.focus(); }); }
  }
  const open = (t: string) => { tab = t; paint(); };

  async function mount(first: boolean) {
    layer.replaceChildren(); scene.keys.list = [];
    root = document.createElement("div"); root.className = "consulta"; root.innerHTML = `<section class="encargo" aria-label="Encargo"><p>${rich(m.task)}</p></section>
      <section class="ficha" aria-label="Ficha"><div role="tablist" class="pestanas">${[["leccion", "LECCIÓN"], ["tablas", "TABLAS"], ["pistas", "PISTAS"]].map(([t, l]) => `<button type="button" role="tab" class="pestana" data-t="${t}">${l}</button>`).join("")}</div><div class="ficha-cuerpo" tabindex="0"></div></section>
      <div class="escribe"></div><div class="respuesta" role="log" aria-live="polite" tabindex="0" aria-label="Respuesta de la máquina"></div>`;
    scene.lay(root);
    layer.append(root); for (const b of root.querySelectorAll<HTMLButtonElement>(".pestana")) b.addEventListener("click", () => { sound.sfx("papel"); open(b.dataset.t!); });
    ed = makeEditor($(".escribe"), first ? d.drafts[id] ?? m.starter : lastCode, Object.fromEntries(tables.map((t) => [t.name, t.cols])), { run: () => void go(), change: (t) => { d.drafts[id] = t; story.write(); }, key: () => sound.sfx("tecla") });
    let x = 524; const W = words(id), free = 1392 - x - (W.length - 1) * 10, len = W.reduce((a, w) => a + w.length + 2.4, 0); for (const w of W) { const wd = Math.min(150, (free * (w.length + 2.4)) / len); scene.keys.add(w, x, 675, wd, 31, () => ed.insert(w), { mono: true, size: 17, hint: `Escribir ${w === "' '" ? "comillas" : w === "," ? "una coma" : w}` }); x += wd + 10; }
    scene.cards = scene.keys.add("TARJETAS", 700, 731, 170, 42, () => void again(), { off: true, hint: "Ver otra vez las tarjetas de la última consulta" }); scene.keys.add("BORRAR", 528, 731, 150, 42, () => { ed.set(m.starter); ed.view.focus(); }, { hint: "Dejar el papel como al principio" }); scene.run = scene.keys.add("EJECUTAR", 1110, 731, 282, 42, () => void (last?.pass ? finish() : go()), { col: () => hot(), size: 23, hint: "Ejecutar la consulta (Control o Comando y Entrar)" });
    const b = button(26, 24, 424, 244, "Repetir lo que han dicho", () => speak((line + 1) % lines.length)); b.tabIndex = 0; paint(); if (!first && last) await print(last, true);
  }
  const finish = () => { if (done && last?.table) { const f = done; done = null; closed = true; f(last.table); } };
  async function deal(code: string, speed: number) { const t = await trace(code, setup); if (!t) return; const keep = ed.code(); lastCode = keep; root.remove(); let mesa!: Mesa; await show(() => (mesa = new Mesa(t, speed)), { kind: "corte" }); phase("mesa"); await mesa.play(); await show(() => scene, { kind: "corte" }); }
  async function again() { if (busy || !last) return; busy = true; await deal(lastCode || ed.code(), 1.2); await mount(false); busy = false; }

  async function go() {
    if (busy || last?.pass) return; busy = true; phase("ejecutando"); const code = ed.code(); d.attempts[id] = (d.attempts[id] ?? 0) + 1; d.drafts[id] = code; save(); ed.error(null); scene.keys.set(scene.run, { off: true, label: "..." }); const out = $(".respuesta"); out.innerHTML = ""; sound.sfx("motor");
    const v = await judge(m, code), firstTime = lastCode !== code; last = v; lastCode = code;
    if (!v.error && settings.cards && !o.noCards && !FAST && firstTime) { await deal(code, (d.attempts[id] ?? 1) > 1 ? 1.5 : 1); await mount(false); } else { scene.keys.set(scene.cards, { off: !!v.error || !!o.noCards }); await print(v, false); }
    busy = false; if (v.pass) { phase("bien"); } else { phase("mal"); ed.view.focus(); }
  }
  /** Imprime la respuesta renglón a renglón. */
  async function print(v: Verdict, _again: boolean) {
    const out = $(".respuesta"), put = (h: string, cls = "") => { const p = document.createElement("div"); p.className = cls; p.innerHTML = h; out.append(p); out.scrollTop = out.scrollHeight; return p; }, tick = async (ms = 42) => { sound.sfx("imprime"); for (let i = 0; i < 2; i++) { scene.printing = i ? 0.96 : 0.1; await sleep(ms / 2); } };
    out.innerHTML = ""; scene.keys.set(scene.cards, { off: !!v.error || !!o.noCards }); scene.keys.set(scene.run, { off: true, label: "..." });
    if (v.error) { ed.error(v.error.line ?? null); await tick(); put(`<b>${esc(full(v.error.title))}</b>`, "rojo"); await tick(); put(rich(v.error.hint)); if (v.error.raw) { await tick(); put(`La máquina dice: ${esc(v.error.raw)}`, "menor"); } if (v.reload) put(`<button type="button" class="pedir" onclick="location.reload()">Recargar</button>`); scene.bust.turn(giver, "duda"); scene.bust.hush(); jolt(0.5); sound.sfx("mal"); }
    else {
      const t = v.table, hide = o.mask ? (t?.columns.findIndex((c) => c.toLowerCase() === o.mask) ?? -1) : -1, sealed = !!o.mask && v.pass;
      if (t) { const el = document.createElement("table"); el.className = "salida"; el.innerHTML = `<thead><tr>${t.columns.map((c, i) => `<th${typeof t.rows[0]?.[i] === "number" ? ' class="n"' : ""}>${esc(c)}</th>`).join("")}</tr></thead><tbody></tbody>`; out.append(el); await tick(); const body = el.tBodies[0]; for (const r of t.rows.slice(0, 60)) { const tr = body.insertRow(); tr.innerHTML = r.map((x, i) => `<td${typeof x === "number" ? ' class="n"' : ""}>${i === hide || sealed ? `<i class="tapado" aria-label="tapado">${typeof x === "number" ? "00" : "0000000"}</i>` : esc(num(x))}</td>`).join(""); out.scrollTop = out.scrollHeight; await tick(t.rows.length > 8 ? 34 : 60); } put(`${t.rows.length} ${t.rows.length === 1 ? "FILA" : "FILAS"}.${sealed ? " Fenton tapa el papel con la mano." : hide >= 0 ? " Fenton tapa los nombres con la mano: primero, que la pregunta esté bien." : ""}`, "menor"); }
      await tick(); const p = put(v.pass ? `<b>${esc(v.note)}</b>` : rich(esc(v.note)).replace(/&amp;/g, "&"), v.pass ? "bien" : "rojo"); p.scrollIntoView({ block: "nearest" }); if (v.tip) { await tick(); put(rich(v.tip), "menor").scrollIntoView({ block: "nearest" }); }
      if (v.pass) { splash(1250, 750, 820); sound.sfx("bien"); const q = m.debrief[0]; scene.bust.turn(q.who as Who, MOOD[q.mood ?? "normal"]); scene.bust.say(q.text, MOOD[q.mood ?? "normal"]); } else { scene.bust.turn(giver, "duda"); if (v.say) scene.bust.say(v.say, "duda"); else scene.bust.hush(); sound.sfx("mal"); }
    }
    scene.printing = -1; say(v.error ? `${full(v.error.title)} ${v.error.hint}` : `${v.note} ${v.say ?? v.tip ?? ""}`); scene.keys.set(scene.run, { off: false, label: v.pass ? "SEGUIR" : "EJECUTAR" }); if (v.pass) { scene.run.el.focus({ preventScroll: true }); ed.view.contentDOM.contentEditable = "false"; } redraw();
  }

  auto.step = id; await show(() => (scene = new Query(`TERMINAL 1 · CONSULTA ${n} DE ${MISSIONS.length} · ${o.head}`, `Nº ${n}`, giver, undefined, column(m.task))), { kind: "hoja", theme: o.theme });
  block(true); await mount(true); speak(0); phase("escribir"); sound.music("trabajo"); if (!AUTO) ed.view.focus(); const fit = () => redraw(), still = scene.reflow(() => root, () => column(m.task)); onResize.add(fit);
  const result = new Promise<SqlTable>((r) => { done = r; });
  if (AUTO) void (async () => { await sleep(1400); const bad = params.get("fallo") === "1" && m.sql!.solution.includes("FROM"); if (bad) { ed.set(m.sql!.solution.replace("FROM", "FORM")); await sleep(300); await go(); await sleep(900); } ed.set(m.hints[m.hints.length - 1]); await sleep(500); await go(); await sleep(1500); finish(); })();
  const t = await result; onResize.delete(fit); still(); block(false); clearLayer(); scene.bust.free(); void now; void K; return t;
}
