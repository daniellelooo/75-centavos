// Los tropiezos de quien escribe código por primera vez: coma decimal, falta let, comillas donde no van, Console con
// mayúscula... Si se reconoce uno, se dice en una frase qué pasa y cómo queda la línea. Si no se está seguro, se calla.
import { locateSyntax } from "../game/syntax";

export interface Diagnostico { /** Qué pasa, en una frase. Lo que va entre ` es código. */ dice: string; /** La línea ya corregida. */ asi?: string; linea?: number }
export interface Datos {
  codigo: string;
  /** El error de JavaScript, si lo hubo. */
  error?: { mensaje: string; linea?: number } | null;
  /** Nombres que pide la tarea, lo que valen al acabar y lo que ya venía escrito. */
  pide?: string[]; valores?: Record<string, unknown>; dado?: string;
  /** Lo que la misión presta: nombres que ya existen y cuáles son funciones. */
  existen?: string[]; funciones?: string[];
  /** Lo que contesta la corrección, por si compara dos textos. */
  dicho?: string;
}
type Regla = [RegExp, (m: RegExpMatchArray, linea: string, pide: string[]) => { dice: string; asi?: string } | null];

const PALABRAS = "let|const|var|if|for|while|function|return|else|class|new|async|await|typeof|switch|case|do|try|catch|throw|import|export";
const NUM = String.raw`-?\d+(?:\.\d+)?`, ID = String.raw`[A-Za-zÁ-úñÑ_$][\wÁ-úñÑ$]*`;
/** La línea sin comentario y con los textos tapados, para no buscar dentro de ellos. Conserva el largo. */
const tapa = (s: string) => s.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, (t) => t[0] + "·".repeat(Math.max(0, t.length - 2)) + t[0]).replace(/\/\/.*$/, "");
const une = (...p: string[]) => p.map((x, i) => (i ? x[0].toUpperCase() + x.slice(1) : x)).join("");
function distancia(a: string, b: string): number {
  let f = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; }
  return f[b.length];
}

/** Cambia los = sueltos de una condición por ===. */
const compara = (l: string) => l.replace(/(\b(?:if|while)\s*\()(.*)(\)\s*\{?.*)$/, (_, a, c, z) => a + c.replace(/([^=!<>])=(?![=>])/g, "$1===") + z);
const ASIGNA_EN_SI = /\b(?:if|while)\s*\(.*[^=!<>]=(?![=>]).*\)/;
/** Líneas que JavaScript ni siquiera puede leer. */
const ESCRITURA: Regla[] = [
  [/´/, (_, l) => ({ dice: "Eso es una tilde (´), no una comilla. La comilla invertida está en las teclas de abajo.", asi: l.replace(/´/g, "`") })],
  [/^\s*for\s*\(([^;]*),([^;]*),([^;]*)\)/, (m, l) => ({ dice: "Las tres partes del `for` se separan con punto y coma.", asi: l.replace(/\(([^;]*),([^;]*),([^;]*)\)/, `(${m[1]};${m[2]};${m[3]})`) })],
  [/^\s*(?:\}\s*)?(?:else\s+)?(if|while|for)\s+([^(\s].*?)\s*(\{?)\s*$/, (m, l) => ({ dice: m[1] === "for" ? "Las tres partes del `for` van entre paréntesis." : `La condición del \`${m[1]}\` va entre paréntesis.`, asi: l.replace(new RegExp(String.raw`\b${m[1]}\s+(.*?)\s*(\{?)\s*$`), `${m[1]} ($1) $2`).trimEnd() })],
  [ASIGNA_EN_SI, (_, l) => ({ dice: "Para comparar se usan tres iguales. Uno solo sirve para guardar.", asi: compara(l) })],
  [/[“”«»‘’]/, (_, l) => ({ dice: "Esas comillas son de procesador de texto. En código van las rectas.", asi: l.replace(/[“”«»]/g, '"').replace(/[‘’]/g, "'") })],
  [new RegExp(String.raw`^\s*(${PALABRAS})\b`, "i"), (m, l) => (m[1] === m[1].toLowerCase() ? null : { dice: `\`${m[1].toLowerCase()}\` va en minúsculas.`, asi: l.replace(m[1], m[1].toLowerCase()) })],
  [/\bconsole[\s,-]+log\b/, (m, l) => ({ dice: "Entre `console` y `log` va un punto.", asi: l.replace(m[0], "console.log") })],
  [/=\s*\$?\s*(\d{1,3}(?:\.\d{3})+),(\d+)\s*;?\s*$/, (m, l) => ({ dice: "Los números van sin separador de miles y con punto en los decimales.", asi: l.replace(/=.*$/, `= ${m[1].replace(/\./g, "")}.${m[2]};`) })],
  [/=\s*\$?\s*(\d{1,3}(?:,\d{3})+)(\.\d+)?\s*;?\s*$/, (m, l) => ({ dice: "Los números se escriben seguidos, sin coma de miles.", asi: l.replace(/=.*$/, `= ${m[1].replace(/,/g, "")}${m[2] ?? ""};`) })],
  [/=\s*\$?\s*(\d+),(\d+)\s*;?\s*$/, (m, l) => ({ dice: "Los decimales van con punto, no con coma.", asi: l.replace(/=.*$/, `= ${m[1]}.${m[2]};`) })],
  [new RegExp(String.raw`\$\s*(${NUM})`), (m, l) => ({ dice: "El signo `$` no es parte del número.", asi: l.replace(m[0], m[1]) })],
  [/^\s*(let|const)\s+(["'])·+\2\s*=/, (_, l) => ({ dice: "El nombre de una variable va sin comillas.", asi: l.replace(/^(\s*\w+\s+)(["'])(.+?)\2/, "$1$3") })],
  [new RegExp(String.raw`^\s*(let|const)\s+(${NUM})\s*=\s*(${ID})\s*;?\s*$`), (m) => ({ dice: "Va al revés: primero el nombre y después el valor.", asi: `${m[1]} ${m[3]} = ${m[2]};` })],
  [new RegExp(String.raw`^\s*(let|const)\s+(${ID})\s*={2,3}`), (_, l) => ({ dice: "Para guardar un valor se usa un solo `=`. Con dos se compara.", asi: l.replace(/={2,3}/, "=") })],
  [new RegExp(String.raw`^\s*(let|const)\s+(${ID})\s*:`), (_, l) => ({ dice: "Para guardar un valor se usa `=`, no dos puntos.", asi: l.replace(/\s*:\s*/, " = ") })],
  [new RegExp(String.raw`^\s*(let|const)\s+(${ID})\s*=\s*;?\s*$`), (m) => ({ dice: `Falta el valor de \`${m[2]}\`: va después del \`=\`.` })],
  [new RegExp(String.raw`^\s*(let|const)\s+(${ID})\s+(${ID})(?:\s+(${ID}))?\s*=`), (m, l, pide) => { const n = m.slice(2, 5).filter(Boolean), k = pide.find((p) => n.includes(p)) ?? une(...n); return { dice: `El nombre de una variable no puede llevar espacios.`, asi: l.replace(/^(\s*(?:let|const)\s+)[^=]*=/, `$1${k} =`) }; }],
  [new RegExp(String.raw`^\s*(let|const)\s+(${ID})\s+(["'\d\[{-].*)$`), (m, l) => ({ dice: `Entre \`${m[2]}\` y su valor falta un \`=\`.`, asi: l.replace(new RegExp(String.raw`^(\s*(?:let|const)\s+${ID.replace(/\\/g, "\\")})\s+`), "$1 = ") })],
  [new RegExp(String.raw`^\s*(?!(?:${PALABRAS})\b)(${ID})\s+(${ID})\s*=(?!=)`), (m, l) => ({ dice: `JavaScript no conoce la palabra \`${m[1]}\`. Las variables se crean con \`let\`.`, asi: l.replace(m[1], "let") })],
  [/\bconsole\.log\s+([^(\s].*?)\s*;?\s*$/, (_, l) => ({ dice: "Lo que quieres mostrar va entre paréntesis.", asi: l.replace(/console\.log\s+(.*?)\s*;?\s*$/, "console.log($1);") })],
  [/\bconsole\.log\s*([[{])([^()]*)[\]}]\s*;?\s*$/, (_, l) => ({ dice: "Lo que quieres mostrar va entre paréntesis ( ), no entre corchetes ni llaves.", asi: l.replace(/console\.log\s*[[{](.*)[\]}]\s*;?\s*$/, "console.log($1);") })],
  [/;\s*\)\s*;?\s*$/, (_, l) => ({ dice: "El punto y coma va fuera del paréntesis, al final de la línea.", asi: l.replace(/;\s*\)\s*;?\s*$/, ");") })],
  [new RegExp(String.raw`\(\s*(${ID}(?:\s+${ID})+)\s*\)`), (m, l) => ({ dice: "Los textos van entre comillas.", asi: l.replace(m[1], `"${m[1]}"`) })],
  [new RegExp(String.raw`=\s*(${ID}(?:\s+${ID})+)\s*;?\s*$`), (m, l) => (new RegExp(String.raw`\b(?:${PALABRAS})\b`).test(m[1]) ? null : { dice: "Los textos van entre comillas.", asi: l.replace(m[1], `"${m[1]}"`) })],
  [new RegExp(String.raw`(["'])·*\1\s+(${ID}|${NUM})|(${ID}|${NUM})\s+(["'])·*\4`), (m, l) => { const i = m.index!, t = l.slice(i, i + m[0].length), q = m[1] ?? m[4], corte = m[1] ? t.lastIndexOf(q) + 1 : t.indexOf(q); return new RegExp(String.raw`\b(?:${PALABRAS})\b`).test(tapa(t)) ? null : { dice: /\([^)]*$/.test(l.slice(0, i)) ? "Entre un texto y lo que sigue hace falta una coma." : "Para unir un texto con otra cosa hace falta un `+`.", asi: l.slice(0, i) + t.slice(0, corte).trimEnd() + (/\([^)]*$/.test(l.slice(0, i)) ? ", " : " + ") + t.slice(corte).trimStart() + l.slice(i + m[0].length) }; }],
  [/^(\s*(?:let|const)\s+[\w$]+\s*=\s*[^;]+?)\s+(console\.log\(.*)$/, (_, l) => ({ dice: "Ahí hay dos instrucciones seguidas. Pon cada una en su línea.", asi: l.replace(/\s+(console\.log\()/, ";\n$1") })],
  [new RegExp(String.raw`(?:=|\()\s*(${ID})\s+(${ID})\b`), (m) => (new RegExp(String.raw`\b(?:${PALABRAS}|of|in|instanceof)\b`).test(`${m[1]} ${m[2]}`) ? null : { dice: `Entre \`${m[1]}\` y \`${m[2]}\` falta algo. Si es un texto, va entero entre comillas.` })],
  [/[^:]:\s*$/, (_, l) => ({ dice: "Las líneas acaban en punto y coma, no en dos puntos.", asi: l.replace(/:\s*$/, ";") })],
];

const sinComentarios = (c: string) => c.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const creadas = (c: string) => [...sinComentarios(c).matchAll(/\b(?:let|const|var|function|class)\s+([A-Za-zÁ-úñÑ_$][\wÁ-úñÑ$]*)/g)].map((m) => m[1]);
const cambia = (l: string, de: string, a: string) => l.replace(new RegExp(String.raw`(?<![\w$])${de.replace(/\$/g, "\\$")}(?![\w$])`), a);

function escritura(d: Datos, pide: string[]): Diagnostico | null {
  const at = locateSyntax(d.codigo); if (!at) return null; const ls = d.codigo.split("\n");
  const ya = d.error!.mensaje.match(/'([^']+)' has already been declared/);
  if (ya && !/^\s*for\b/.test(at.text)) return { linea: at.line, dice: `\`${ya[1]}\` ya está creada más arriba. Para cambiar su valor, quita el \`let\`.`, asi: at.text.trim().replace(/^(let|const|var)\s+/, "") };
  // el fallo puede venir de la línea de antes: se miran las dos, y solo vale un arreglo que de verdad lo quita
  for (const n of [at.line, at.line - 1]) {
    const l = ls[n - 1]; if (!l?.trim()) continue; const t = tapa(l);
    for (const [re, fn] of ESCRITURA) {
      const m = t.match(re), r = m && fn(m, l.replace(/\s*\/\/.*$/, ""), pide); if (!r) continue;
      if (r.asi !== undefined) { const otra = locateSyntax([...ls.slice(0, n - 1), r.asi, ...ls.slice(n)].join("\n")); if (otra && otra.line <= n) continue; }
      return { linea: n, dice: r.dice, asi: r.asi?.trim() };
    }
  }
  return null;
}

function nombres(d: Datos, pide: string[]): Diagnostico | null {
  const { mensaje } = d.error!, n = d.error!.linea, ls = d.codigo.split("\n"), l = (n && ls[n - 1]) || "", t = tapa(l), aqui = (dice: string, asi?: string): Diagnostico => ({ dice, asi: asi?.trim(), linea: n });
  const antes = mensaje.match(/Cannot access '([^']+)' before/);
  if (antes) { const k = ls.findIndex((x) => new RegExp(String.raw`\b(let|const|class)\s+${antes[1]}\b`).test(tapa(x))) + 1; return k > (n ?? 0) && n ? aqui(`El programa se lee de arriba abajo: usas \`${antes[1]}\` en la línea ${n} y la creas en la ${k}. Cámbialas de orden.`) : null; }
  const noEs = mensaje.match(/console\.(\w+) is not a function/); if (noEs) return aqui("Para mostrar algo se escribe `console.log`, en minúsculas.", l.replace(/console\.\w+/, "console.log"));
  const x = mensaje.match(/(\S+) is not defined/)?.[1]; if (!x) return null; const hay = [...creadas(d.codigo), ...(d.existen ?? [])], pega = x.match(/^(let|const|var)(.+)$/);
  if (/^\$\d/.test(x)) return aqui("El signo `$` no es parte del número.", l.replace(x, x.slice(1)));
  if (pega && new RegExp(String.raw`^\s*${x}\s*=`).test(t)) return aqui(`Falta un espacio entre \`${pega[1]}\` y \`${pega[2]}\`.`, l.replace(x, `${pega[1]} ${pega[2]}`));
  if (x === "log" && /console[\s,-]+log/.test(t)) return aqui("Entre `console` y `log` va un punto.", l.replace(/console[\s,-]+log/, "console.log"));
  if (new RegExp(String.raw`\b${x}\.\w+`).test(t) && distancia(x.toLowerCase(), "console") <= 2) return aqui(x.toLowerCase() === "console" ? "`console` va en minúsculas." : `Se escribe \`console\`, no \`${x}\`.`, l.replace(new RegExp(String.raw`\b${x}\.\w+`), "console.log"));
  if (/^(print(ln)?|imprimir|imprime|mostrar|muestra|escribir|escribe|echo|log|write|alerta)$/i.test(x) && new RegExp(String.raw`\b${x}\s*\(`).test(t)) return aqui("Para mostrar algo en la pantalla se usa `console.log`.", cambia(l, x, "console.log"));
  if (new RegExp(String.raw`\bfor\s*\(\s*${x}\s*=`).test(t)) return aqui("La variable del `for` también se crea con `let`.", l.replace(/\bfor\s*\(\s*/, "for (let "));
  const igual = hay.find((h) => h.toLowerCase() === x.toLowerCase()); if (igual) return aqui(`Se llama \`${igual}\`. Las mayúsculas cuentan: para JavaScript, \`${x}\` es otra cosa.`, cambia(l, x, igual));
  const casi = hay.find((h) => h.length > 3 && distancia(h, x) <= 2); if (casi) return aqui(`Se llama \`${casi}\`, y aquí dice \`${x}\`.`, cambia(l, x, casi));
  if (new RegExp(String.raw`^\s*${x.replace(/\$/g, "\\$")}\s*=(?!=)`).test(t) && !hay.includes(x)) return aqui(`La primera vez que nombras una variable, la línea empieza con \`let\`.`, `let ${l.trim()}`);
  if (pide.includes(x) && hay.length && !hay.includes(x)) return aqui(`Nadie ha creado \`${x}\` todavía. Empieza con \`let ${x} = ...\``);
  return null;
}

/** `for (...);` o `if (...);`: el punto y coma justo detrás del paréntesis que cierra la condición. */
function cortada(t: string): boolean {
  const m = t.match(/^\s*(?:for|while|if)\s*\(/); if (!m) return false; let n = 1, i = m[0].length; for (; i < t.length && n; i++) n += t[i] === "(" ? 1 : t[i] === ")" ? -1 : 0;
  return !n && /^\s*;/.test(t.slice(i));
}
/** En qué se diferencian dos textos casi iguales. */
export function diferencia(a: string, b: string): string | null {
  if (a === b || distancia(a, b) > 3) return null; const min = (s: string) => s.toLowerCase(), sin = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""), hueco = (s: string) => s.replace(/\s+/g, ""), i = [...a].findIndex((c, k) => c !== b[k]), k = i < 0 ? Math.min(a.length, b.length) : i, pal = (s: string) => s.slice(s.lastIndexOf(" ", k - 1) + 1).split(" ")[0].replace(/[:;,.]+$/, "");
  if (hueco(a) === hueco(b)) return `${a.length < b.length ? "Falta" : "Sobra"} un espacio${k ? ` después de \`${a.slice(0, k).trimEnd().split(" ").pop()}\`` : " al principio"}.`;
  if (min(a) === min(b)) return `Cambia una mayúscula: \`${pal(a)}\` tiene que ser \`${pal(b)}\`.`;
  if (sin(a) === sin(b)) return `Falta una tilde o la eñe: \`${pal(a)}\` tiene que ser \`${pal(b)}\`.`;
  return pal(a) && pal(b) && pal(a) !== pal(b) ? `Dice \`${pal(a)}\` y tiene que decir \`${pal(b)}\`.` : null;
}
/** Un \`while\` que nadie hace avanzar. */
function sinFin(c: string): Diagnostico | null {
  const ls = c.split("\n"), i = ls.findIndex((l) => /^\s*while\s*\(/.test(l)), x = ls[i]?.match(/while\s*\(\s*([A-Za-z_$][\w$]*)\s*[<>!=]/)?.[1]; if (!x) return null;
  const resto = tapa(ls.slice(i + 1).join("\n").replace(/\/\/.*$/gm, "")); return new RegExp(String.raw`(?<![\w$.])${x}\s*(?:\+\+|--|[-+*/]?=(?!=))|(?:\+\+|--)${x}\b`).test(resto) ? null : { linea: i + 1, dice: `Dentro del \`while\` nadie cambia \`${x}\`: la condición se cumple siempre y el programa no acaba nunca.` };
}

function resultado(d: Datos, pide: string[]): Diagnostico | null {
  const limpio = sinComentarios(d.codigo).trim(), v = d.valores ?? {}, hay = creadas(d.codigo), ls = d.codigo.split("\n"), donde = (re: RegExp) => { const i = ls.findIndex((l) => re.test(l)); return i < 0 ? undefined : i + 1; };
  if (!limpio) return { dice: pide[0] && !d.dado?.includes(pide[0]) ? `Todavía no has escrito nada. La primera línea empieza así: \`let ${pide[0]} =\` y después el valor.` : "Todavía no has escrito nada." };
  const suelto = limpio.match(new RegExp(String.raw`^(${NUM})\s*;?$`)); if (suelto && pide[0]) return { linea: donde(/\d/), dice: "Ese número se pierde si no le pones nombre.", asi: `let ${pide[0]} = ${suelto[1]};` };
  for (const p of pide) {
    const q = ls.findIndex((l) => new RegExp(String.raw`\b${p}\s*=\s*(["'])\s*${NUM}\s*\1`).test(l));
    if (typeof v[p] === "string" && q >= 0) return { linea: q + 1, dice: `Con comillas, \`${p}\` guarda un texto. Sin ellas guarda un número, y con los números se hacen cuentas.`, asi: ls[q].trim().replace(/(["'])\s*(-?[\d.]+)\s*\1/, "$2") };
  }
  for (const [i, l] of ls.entries()) {
    const t = tapa(l), aqui = (dice: string, asi: string): Diagnostico => ({ linea: i + 1, dice, asi: asi.trim() }), nombre = l.match(/\$\{([^}]*)\}/)?.[1] ?? "nombre";
    if (/(["'])(?:(?!\1)[^\n])*\$\{(?:(?!\1)[^\n])*\1/.test(l) && !/`/.test(l)) return aqui(`\`\${${nombre}}\` solo funciona entre comillas invertidas. Entre comillas normales se queda escrito tal cual.`, l.replace(/(["'])((?:(?!\1)[^\n])*\$\{(?:(?!\1)[^\n])*)\1/, "`$2`"));
    const pl = l.match(/`[^`]*`/)?.[0]; if (pl && !pl.includes("${")) { const a = pl.match(/\$\(([\w$.]+)\)/), b = pl.match(/\{([\w$.]+)\}/); if (a) return aqui("Dentro de la plantilla, la variable va entre llaves, no entre paréntesis.", l.replace(a[0], `\${${a[1]}}`)); if (b) return aqui("Falta el `$` delante de la llave.", l.replace(b[0], `\${${b[1]}}`)); }
    const sola = t.match(new RegExp(String.raw`^\s*(${ID})\s*([-+*/])\s*(${ID}|${NUM})\s*;?\s*$`)); if (sola) return aqui(`Esa línea hace la cuenta, pero no guarda el resultado en ninguna parte.`, `${sola[1]} = ${sola[1]} ${sola[2]} ${sola[3]};`);
    if (ASIGNA_EN_SI.test(t)) return aqui("Para comparar se usan tres iguales. Uno solo guarda, y la condición se cumple siempre.", compara(l));
    if (cortada(t)) return aqui("Ese punto y coma corta la línea antes de tiempo: lo que va entre llaves se queda fuera.", l.replace(/\)\s*;\s*(\{?)/, ") $1"));
    const f = (d.funciones ?? []).find((n) => new RegExp(String.raw`\b(?:if|while)\s*\(.*(?<![\w$.])${n}(?!\s*\(|[\w$])`).test(t)); if (f) return { linea: i + 1, dice: `\`${f}\` es una función: para que conteste hacen falta los paréntesis, \`${f}(...)\`.` };
  }
  const textos = d.dicho?.match(/"([^"\n]{3,})"[.;,]?\s+[Dd]ebía (?:decir|ser) "([^"\n]{3,})"/), dif = textos && diferencia(textos[1], textos[2]); if (dif) return { dice: dif };
  const falta = pide.filter((p) => v[p] === undefined && !hay.includes(p)), nuevas = hay.filter((h) => !pide.includes(h) && !(d.dado ?? "").includes(h));
  if (falta.length === 1 && nuevas.length === 1 && pide.length === 1) return { linea: donde(new RegExp(String.raw`\b${nuevas[0]}\b`)), dice: nuevas[0].toLowerCase() === falta[0].toLowerCase() ? `Creaste \`${nuevas[0]}\`, y la tarea pide \`${falta[0]}\`. Las mayúsculas cuentan.` : `Creaste \`${nuevas[0]}\`, y la tarea pide que se llame \`${falta[0]}\`.` };
  for (const h of [...pide, ...hay]) { const i = ls.findIndex((l) => new RegExp(String.raw`console\.log\(\s*(["'\`])${h}\1\s*\)`).test(l)); if (i >= 0 && hay.includes(h) && !new RegExp(String.raw`console\.log\([^"'\`)]*\b${h}\b`).test(d.codigo)) return { linea: i + 1, dice: `Entre comillas se imprime la palabra tal cual. Sin comillas, lo que guarda \`${h}\`.`, asi: ls[i].trim().replace(/(["'`])(.+?)\1/, "$2") }; }
  return null;
}

/** El tropiezo que explica el fallo, si es uno de los de siempre. */
export function diagnostico(d: Datos): Diagnostico | null {
  const pide = d.pide ?? [], ls = d.codigo.split("\n"), sin = ls.findIndex((l) => /^\s*(let|const)\s*=(?!=)/.test(tapa(l)));
  // fuera del modo estricto, `let = 5` es legal: se mira aparte
  if (sin >= 0) { const k = ls[sin].trim().split(/[\s=]/)[0]; return { linea: sin + 1, dice: `Falta el nombre entre \`${k}\` y el \`=\`.`, asi: ls[sin].trim().replace(/^(let|const)\s*=/, `$1 ${pide[0] ?? "nombre"} =`) }; }
  if (!d.error) return resultado(d, pide); if (/Tiempo agotado/.test(d.error.mensaje)) return sinFin(d.codigo);
  return /SyntaxError|has already been declared|Invalid left-hand side/.test(d.error.mensaje) ? escritura(d, pide) : nombres(d, pide);
}
