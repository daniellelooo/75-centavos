// La última consulta no tiene encargo: la partida del jugador, hecha tarjetas, y todas las tablas del caso.
import { hot, type ThemeName } from "../ink";
import type { Mood } from "../cast/face";
import { translateSqlError } from "../../game/sandbox-sql";
import { TODO } from "../../stories/la-consulta/data";
import { CONTENT } from "../../stories/la-consulta/content";
import { MISSIONS, own, phase, story } from "../game";
import { sound } from "../sound";
import { AUTO, block, clearLayer, jolt, layer, redraw, say, show, sleep, splash } from "../stage";
import { clueText } from "../ui/pistas";
import { esc, num, Query, rich } from "./consulta";
import { makeEditor, type Editor } from "./editor";
import { full, line, where } from "./judge";
import { ask } from "./sql";
import { CARD, MEMO, SHEET } from "./teletype";
import { slip } from "./tropiezos";

/** La nota lleva cuatro ideas: necesita algo más de alto que un encargo. */
const COL = { h: MEMO.h + 20, y: CARD.y + 20, ch: CARD.h - 20 };

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
/** La partida como base de datos. Se monta de nuevo en cada consulta: nadie puede estropearla. */
function mine(): string {
  const d = story.data, rows = MISSIONS.slice(0, Math.max(1, d.done)).map((m, i) => `(${i + 1}, ${q(m.title)}, ${m.act}, ${q(m.concept)}, ${Math.max(1, d.attempts[m.id] ?? 1)}, ${d.hintsUsed[m.id] ?? 0})`), clues = own.clues.map((c) => `(${q(clueText(c).replace(/[*`]/g, ""))})`);
  return `${TODO} CREATE TABLE partida (n INTEGER, consulta TEXT, acto INTEGER, idea TEXT, intentos INTEGER, pistas INTEGER); INSERT INTO partida VALUES ${rows.join(", ")}; CREATE TABLE sospecha (nombre TEXT); ${own.suspect ? `INSERT INTO sospecha VALUES (${q(own.suspect)});` : ""} CREATE TABLE libreta (apunte TEXT); ${clues.length ? `INSERT INTO libreta VALUES ${clues.join(", ")};` : ""}`;
}
const TABLES: Record<string, string[]> = { partida: ["n", "consulta", "acto", "idea", "intentos", "pistas"], sospecha: ["nombre"], libreta: ["apunte"], pasajeros: ["asiento", "nombre", "pago", "trayecto", "maletas"], llamadas: ["hora", "persona", "mensaje"], billetes: ["serie", "valor", "ciudad", "parada"], empleados: ["ficha", "nombre", "puesto"], turnos: ["ficha", "lugar"], viajes: ["empleado", "parada"] };
const ASKS: [string, string][] = [
  ["¿Cuál me costó más?", "SELECT consulta, intentos\nFROM partida\nORDER BY intentos DESC\nLIMIT 3;"], ["¿Cuántas hice sin pistas?", "SELECT COUNT(*) AS sin_pistas\nFROM partida\nWHERE pistas = 0;"],
  ["¿Cuánto insistí por acto?", "SELECT acto, SUM(intentos) AS intentos\nFROM partida\nGROUP BY acto;"], ["¿A quién señalé yo?", "SELECT nombre\nFROM sospecha;"],
];
const WORDS = ["SELECT", "FROM", "*", "WHERE", "ORDER BY", "COUNT(*)", "SUM( )", "GROUP BY", "JOIN", "' '", ","];

export async function freeDesk(o: { theme: ThemeName; leave: string }): Promise<void> {
  let scene!: Query, ed!: Editor, busy = false, n = 0, end!: () => void; const gone = new Promise<void>((r) => { end = r; }), setup = mine(), real = (await ask(setup, Object.keys(TABLES).map((t) => `SELECT * FROM ${t} LIMIT 1`)))?.map((t) => t.columns) ?? [];
  const names = Object.keys(TABLES).map((t, i) => ({ name: t, cols: real[i]?.length ? real[i] : TABLES[t] }));
  await show(() => (scene = new Query("TERMINAL 1 · CONSULTA LIBRE · ENERO 1975", "", "nora", "TU PARTIDA", COL)), { kind: "hoja", theme: o.theme }); block(true); phase("libre"); sound.music("trabajo");
  const root = document.createElement("div"); root.className = "consulta"; root.innerHTML = `<section class="encargo" aria-label="Ideas para preguntar"><p>Toca una idea o escribe la tuya:</p><div class="ideas">${ASKS.map(([t], i) => `<button type="button" class="idea" data-i="${i}">${t}</button>`).join("")}</div></section>
    <section class="ficha" aria-label="Tablas"><div class="pestanas"><span class="pestana activa sola">TABLAS</span></div><div class="ficha-cuerpo" tabindex="0">${names.map((t) => `<h3>${t.name}</h3><p>${t.cols.map((x) => `<code>${esc(x)}</code>`).join(", ")}</p>`).join("")}</div></section><div class="escribe"></div><div class="respuesta" role="log" aria-live="polite" tabindex="0" aria-label="Respuesta de la máquina"></div>`;
  for (const [s, r] of [[".encargo", [MEMO.x + 16, MEMO.y + 34, MEMO.w - 30, COL.h - 38]], [".ficha", [CARD.x, COL.y - 32, CARD.w, COL.ch + 32]], [".escribe", [SHEET.tx - 34, SHEET.edit, SHEET.tw + 44, SHEET.editH]], [".respuesta", [SHEET.tx - 6, SHEET.out, SHEET.tw + 20, SHEET.outH]]] as [string, number[]][]) root.querySelector<HTMLElement>(s)!.style.cssText = `left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`;
  layer.append(root); ed = makeEditor(root.querySelector(".escribe")!, "", Object.fromEntries(names.map((t) => [t.name, t.cols])), { run: () => void go(), change: () => undefined, key: () => sound.sfx("tecla") });
  for (const b of root.querySelectorAll<HTMLButtonElement>(".idea")) b.addEventListener("click", () => { sound.sfx("papel"); ed.set(ASKS[Number(b.dataset.i)][1]); ed.view.focus(); });
  let x = 524; const free = 868 - (WORDS.length - 1) * 10, len = WORDS.reduce((a, w) => a + w.length + 2.4, 0); for (const w of WORDS) { const wd = (free * (w.length + 2.4)) / len; scene.keys.add(w, x, 675, wd, 31, () => ed.insert(w), { mono: true, size: 17, hint: `Escribir ${w === "' '" ? "comillas" : w === "," ? "una coma" : w}` }); x += wd + 10; }
  scene.keys.add(o.leave, 528, 731, 230, 42, () => end(), { size: 22 }); scene.keys.add("BORRAR", 780, 731, 150, 42, () => { ed.set(""); ed.view.focus(); }, { hint: "Dejar el papel en blanco" }); const run = scene.keys.add("EJECUTAR", 1110, 731, 282, 42, () => void go(), { col: () => hot(), size: 23, hint: "Ejecutar la consulta (Control o Comando y Entrar)" });
  scene.bust.say("Ahora te toca a ti. *Pregunta* por ti.", "sonrie"); if (!AUTO) ed.view.focus();

  function comment(code: string): [string, Mood] {
    const a = Object.values(story.data.attempts).reduce((s, v) => s + v, 0);
    if (/\bsospecha\b/i.test(code)) return own.suspect === "HALSTON" ? ["Lo viste *antes* que nadie.", "sorpresa"] : own.suspect ? ["Yo también pensé en Grady. Un rato.", "duda"] : ["No señalaste a nadie. Qué prudencia.", "sonrie"];
    if (/\bpartida\b/i.test(code)) return a <= 14 ? ["Casi todo a la primera. Das un poco de miedo.", "sorpresa"] : a <= 34 ? [`Preguntaste *${a}* veces. Ninguna sobró.`, "sonrie"] : [`*${a}* intentos. Y aquí estás. Eso es lo que cuenta.`, "sonrie"];
    const l: [string, Mood][] = [["Ya hablas con ella.", "sonrie"], ["Sin mirar el manual.", "risa"], ["Eso no lo sabía ni yo.", "sorpresa"], ["A ella también le gusta que le pregunten.", "sonrie"]]; return l[n % l.length];
  }
  async function go() {
    if (busy) return; const code = ed.code(); if (!code.trim()) { scene.bust.say("Está en blanco. Escribe algo.", "duda"); return; } busy = true; n++; ed.error(null); scene.keys.set(run, { off: true, label: "..." }); sound.sfx("motor"); const out = root.querySelector<HTMLDivElement>(".respuesta")!; out.innerHTML = "";
    const put = (h: string, cls = "") => { const p = document.createElement("div"); p.className = cls; p.innerHTML = h; out.append(p); out.scrollTop = out.scrollHeight; }, tick = async () => { sound.sfx("imprime"); scene.printing = 0.1; await sleep(22); scene.printing = 0.9; await sleep(22); }; const r = (await ask(setup, [code]))?.[0];
    if (!r) { put("<b>La máquina se ha quedado pensando.</b> Haz la consulta más corta.", "rojo"); scene.bust.hush(); }
    else if (r.error) { const e = translateSqlError(r.error), s = slip(code, r.error, Object.fromEntries(names.map((t) => [t.name, t.cols]))), title = s?.title ?? e.title; ed.error((s?.at !== undefined ? line(code, s.at) : where(code, r.error)) ?? null); await tick(); put(`<b>${esc(full(title))}</b>`, "rojo"); await tick(); put(rich(s?.hint ?? e.hint)); put(`La máquina dice: ${esc(r.error)}`, "menor"); scene.bust.say("Casi. Mira lo que te ha dicho.", "duda"); sound.sfx("mal"); jolt(0.4); say(`${full(title)} ${s?.hint ?? e.hint}`); }
    else if (!r.columns.length) { await tick(); put("<b>HECHO.</b> Aquí los cambios no se guardan: cada consulta empieza con las tarjetas en su sitio."); scene.bust.say("Ni Grady podría romperla.", "risa"); }
    else { const el = document.createElement("table"); el.className = "salida"; const isN = (i: number) => typeof r.rows[0]?.[i] === "number"; el.innerHTML = `<thead><tr>${r.columns.map((c, i) => `<th${isN(i) ? ' class="n"' : ""}>${esc(c)}</th>`).join("")}</tr></thead><tbody></tbody>`; out.append(el); await tick(); for (const row of r.rows.slice(0, 60)) { el.tBodies[0].insertRow().innerHTML = row.map((v, i) => `<td${isN(i) ? ' class="n"' : ""}>${esc(num(v))}</td>`).join(""); out.scrollTop = out.scrollHeight; await tick(); } put(`${r.rows.length} ${r.rows.length === 1 ? "FILA" : "FILAS"}.`, "menor"); const [t, m] = comment(code); scene.bust.say(t, m); sound.sfx("bien"); splash(1250, 750, 620); }
    scene.printing = -1; scene.keys.set(run, { off: false, label: "EJECUTAR" }); redraw(); busy = false; ed.view.focus();
  }
  if (AUTO) void (async () => { await sleep(1500); root.querySelectorAll<HTMLButtonElement>(".idea")[0].click(); await sleep(500); await go(); await sleep(1800); root.querySelectorAll<HTMLButtonElement>(".idea")[3].click(); await sleep(400); await go(); await sleep(1800); end(); })();
  await gone; block(false); clearLayer(); scene.bust.free(); void CONTENT;
}
