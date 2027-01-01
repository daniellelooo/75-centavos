// Lo que contesta la máquina: errores explicados, comentario de quien dio el encargo y tabla de pruebas.
import { diagnostico, type Diagnostico } from "../../shared/diagnostico";
import { missingNameHint, nameHint, typoHint } from "../../game/errors";
import { caseReports, hardcodeHint } from "../../game/report";
import type { Mission } from "../../game/types";
import { taskHtml } from "../../ui/example";
import type { Verdict } from "../game/execute";
import { esc, NAMES } from "./ui";

/** Quién comenta un fallo: quien dio el encargo, o Sam de noche. Las frases son las del juego actual. */
const VOICE: Record<Mission["giver"], { who: "ruth" | "kessler" | "sam"; open: string[] }> = {
  ruth: { who: "ruth", open: ["Eso no cuadra, Sam.", "Mmm. Revísalo.", "Casi. Pero no.", "La máquina no miente: algo falta."] },
  kessler: { who: "kessler", open: ["Así no me sirve.", "Otra vez, Sam.", "Eso no es lo que pedí."] },
  terminal: { who: "sam", open: ["No. Algo se me escapa.", "Eso no es. Otra vez.", "Respira. Léelo de nuevo."] },
};

const logs = (v: Verdict) => v.logs.slice(0, 40).map((l) => `<p class="log">${esc(l)}</p>`).join("");
const tip = (html: string) => `<p class="consejo">${html}</p>`;

/** Erratas típicas y nombres que pide el encargo y no aparecen. */
function names(m: Mission, code: string): string {
  const t = typoHint(code), probed = m.probe?.match(/typeof\s+([A-Za-z_$][\w$]*)/)?.[1], n = nameHint(code, [...m.capture, ...(probed ? [probed] : [])]);
  return (t ? tip(esc(t)) : "") + (n ? tip(esc(n)) : "");
}

/** Si el fallo es uno de los tropiezos de siempre, cuál y cómo se arregla. */
export const tropiezo = (m: Mission, v: Verdict, code: string): Diagnostico | null => {
  if (v.reload) return null; const g = m.cases[0]?.globals() ?? {}, existen = [...Object.keys(g), ...m.borrowed.map((b) => b.split(/[\s=(]/)[0])];
  return diagnostico({ codigo: code, error: v.error ? { mensaje: v.error.raw ?? "", linea: v.line } : null, pide: m.capture, valores: v.outs[0]?.values, dado: [m.starter, ...m.borrowed].join("\n"), existen, funciones: Object.keys(g).filter((k) => typeof g[k] === "function"), dicho: v.feedback });
};
const queda = (d: Diagnostico) => (d.asi ? `<div class="arreglo"><span>Queda así</span><pre>${esc(d.asi)}</pre></div>` : "");

export function failHtml(m: Mission, v: Verdict, code: string, n: number, d: Diagnostico | null = null): string {
  if (v.error && d) {
    const l = d.linea ?? v.line, at = v.error.at && v.error.at.line === l ? v.error.at : null, t = l ? code.split("\n")[l - 1] ?? "" : "";
    return logs(v) + `<p class="mal"><b>${l ? `No entiendo la línea ${l}` : "No lo entiendo"}</b></p>` + (t ? `<pre class="donde">${esc(t)}${at ? `\n${" ".repeat(Math.max(0, at.column - 1))}^` : ""}</pre>` : "") + `<p class="clave">${taskHtml(d.dice)}</p>${queda(d)}` + (v.error.raw ? `<p class="tenue">JavaScript lo dice así: ${esc(v.error.raw)}</p>` : "");
  }
  if (v.error) {
    const { title, hint, raw, at } = v.error, where = v.line ? ` en la línea ${v.line}` : "";
    const missing = raw?.match(/(\w+) is not defined|Can't find variable: (\w+)/);
    const known = m.borrowed.map((b) => b.split(/[\s=]/)[0]).concat(Object.keys(m.cases[0]?.globals() ?? {}));
    const mh = missing ? missingNameHint(missing[1] ?? missing[2], code, known) : null;
    return logs(v) + `<p class="mal"><b>Error${where}: ${esc(title)}</b></p>` +
      (at ? `<pre class="donde">${esc(at.text)}\n${" ".repeat(Math.max(0, at.column - 1))}^</pre><p>${esc(at.why)}</p>` : `<p>${esc(hint)}</p>`) +
      (raw ? `<p class="tenue">JavaScript lo dice así: ${esc(raw)}</p>` : "") + (mh ? tip(taskHtml(mh)) : "") + names(m, code) +
      (v.reload ? `<p><button class="recargar">Recargar la página</button></p>` : "");
  }
  const voz = VOICE[m.giver], reps = m.cases.length > 1 ? caseReports(m, v.outs).sort((a, b) => +a.pass - +b.pass) : []; // las que fallan, arriba
  let h = logs(v) + `<p class="mal"><b>${NAMES[voz.who]}:</b> ${/^Todavía/.test(d?.dice ?? "") ? "" : `${esc(voz.open[(n - 1) % voz.open.length])} `}${taskHtml(d ? d.dice : v.feedback)}</p>${d ? queda(d) : ""}`;
  if (reps.length) {
    h += `<table class="pruebas"><caption>Tu código se probó con estos datos</caption><thead><tr><th scope="col">Prueba</th><th scope="col">Imprimió</th><th scope="col">Resultado</th></tr></thead><tbody>${reps.map((r) =>
      `<tr class="${r.pass ? "si" : "no"}"><td>${esc(r.label)}${r.inputs && r.inputs !== r.label ? `<small>${esc(r.inputs)}</small>` : ""}</td><td>${esc(r.printed)}</td><td>${r.pass ? "Pasa" : "Falla"}${!r.pass && r.feedback && r.feedback !== v.feedback ? `<small>${taskHtml(r.feedback)}</small>` : ""}</td></tr>`).join("")}</tbody></table>`;
    if (reps.some((r) => r.pass) && reps.some((r) => !r.pass)) h += tip("Acierta con unas pruebas y falla con otras. Los datos cambian en cada prueba para comprobar que tu código sirve en general, no solo para un caso.");
  }
  if (d) return h;
  const hc = hardcodeHint(code, m); if (hc) h += tip(taskHtml(hc));
  // ${} dentro de comillas normales: el error más común con las plantillas
  if (/(["'])[^"'`\n]*\$\{[^"'`\n]*\1/.test(code)) h += tip("Usaste ${...} dentro de comillas normales. Solo funciona con la comilla invertida (`), que está en las teclas de abajo o con Ctrl + '. También puedes unir con +: \"Cuenta: \" + cuenta");
  return h + names(m, code);
}

/** No cuentan espacios, comentarios ni el valor exacto de números y textos. */
const shape = (code: string) => code.replace(/\/\/.*$/gm, "").replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "S").replace(/\b\d+(\.\d+)?\b/g, "0").replace(/[\s;]+/g, "");

export function passHtml(m: Mission, v: Verdict, code: string): string {
  const ref = m.hints[m.hints.length - 1] ?? "";
  return logs(v) + `<p class="bien"><b>${esc(v.feedback)}</b></p>` +
    (m.cases.length > 1 ? `<p class="tenue">Probado con ${m.cases.length} casos: ${m.cases.map((c) => esc(c.label)).join(", ")}.</p>` : "") +
    (ref && shape(ref) !== shape(code) ? `<details><summary>Otra forma de hacerlo</summary><pre>${esc(ref)}</pre><p class="tenue">La tuya también vale: lo que importa es que haga lo que debe.</p></details>` : "");
}
