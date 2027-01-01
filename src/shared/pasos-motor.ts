// Ejecución paso a paso. Se analiza el código del jugador con acorn y se le intercalan avisos sin añadir
// líneas: tras cada instrucción se apunta en qué línea va y qué hay en cada variable. Lo corre el mismo
// ejecutor que corrige las misiones, así que lo que se ve a cámara lenta es lo que de verdad pasó.
import { parse, type Node } from "acorn";
import { translateError } from "../game/errors";
import { runSandboxed, runSandboxedAsync, type RunOutput } from "../game/sandbox";
import type { Cajon, Grabacion, Momento, Nota } from "./pasos";

type N = Node & Record<string, any>; // eslint-disable-line
/** Una variable a la vista: nombre, ámbito en palabras y si es una función (no aparece hasta pasar por su línea). */
interface Var { n: string; fn?: boolean }
interface Ambito { nombre: string; vars: Var[]; /** el método tiene this */ con?: boolean }

const IDENT = /^[A-Za-z_$][\w$]*$/;
const FUN = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

// ------------------------------------------------------------------ valores en corto
const clase = (v: object) => { const c = Object.getPrototypeOf(v)?.constructor?.name; return c && c !== "Object" ? c : ""; };
/** Un valor como se escribiría en JavaScript, recortado para que quepa en la etiqueta de un cajón. */
export function corto(v: unknown, hondo = 0, libre = false): string {
  // si entero cabe en una ficha, entero; si no, se recorta
  if (!hondo && !libre && v && typeof v === "object" && !(Array.isArray(v) && v.length > 24)) { const t = corto(v, 0, true); if (t.length <= 72) return t; }
  if (typeof v === "string") { const t = v.length > 46 ? `${v.slice(0, 44)}…` : v; return JSON.stringify(t); }
  if (typeof v === "function") return /^class\b/.test(Function.prototype.toString.call(v)) ? "clase" : "función";
  if (typeof v === "bigint") return `${v}n`;
  if (v === null || typeof v !== "object") return String(v);
  const o = v as Record<string, unknown> & { tagName?: string; id?: string; className?: string };
  if (typeof (o as { then?: unknown }).then === "function") return "promesa";
  if (typeof o.tagName === "string") return `<${o.tagName.toLowerCase()}${o.id ? ` id="${o.id}"` : o.className ? ` class="${o.className}"` : ""}>`;
  if (v instanceof Error) return `Error: ${v.message}`;
  const lista = Array.isArray(v) || (typeof (o as { length?: unknown }).length === "number" && typeof (o as { item?: unknown }).item === "function");
  if (lista) {
    const a = Array.from(v as ArrayLike<unknown>); if (!a.length) return "[]"; if (hondo > 1) return "[…]";
    // se enseñan los que quepan: el final interesa más que el medio cuando la lista va creciendo
    const t = a.map((x) => corto(x, hondo + 1, libre)), max = libre ? Infinity : hondo ? 24 : 46; let k = 0, w = 0; while (k < t.length && (w += t[k].length + 2) <= max) k++;
    return k >= t.length ? `[${t.join(", ")}]` : k < 2 ? `[${t[0].slice(0, max)}${t[0].length > max ? "…" : ""}, … ${a.length} en total]` : `[${t.slice(0, k - 1).join(", ")}, … ${t[t.length - 1]}]`;
  }
  if (v instanceof Map || v instanceof Set) return `${clase(v)} (${v.size})`;
  // los getters no se leen: mirar una variable no puede ejecutar código del jugador
  const todo = Object.entries(Object.getOwnPropertyDescriptors(o)).filter(([, d]) => d.enumerable && "value" in d).map(([k, d]) => [k, d.value] as const), nombre = clase(v);
  const pares = todo.filter(([, x]) => typeof x !== "function"), metodos = todo.filter(([, x]) => typeof x === "function").map(([k]) => `${k}()`);
  if (hondo > 1) return nombre || "{…}";
  const cuerpo = [...pares.map(([k, x]) => `${IDENT.test(k) ? k : JSON.stringify(k)}: ${corto(x, hondo + 1, libre)}`), ...metodos].join(", ");
  const t = !libre && cuerpo.length > 64 ? `${cuerpo.slice(0, 62)}…` : cuerpo;
  return `${nombre ? `${nombre} ` : ""}${t ? `{ ${t} }` : "{}"}`;
}

// ------------------------------------------------------------------ análisis
const nombres = (p: N | null, out: string[] = []): string[] => {
  if (!p) return out;
  if (p.type === "Identifier") out.push(p.name);
  else if (p.type === "ObjectPattern") for (const q of p.properties) nombres(q.type === "RestElement" ? q.argument : q.value, out);
  else if (p.type === "ArrayPattern") for (const q of p.elements) nombres(q, out);
  else if (p.type === "AssignmentPattern") nombres(p.left, out);
  else if (p.type === "RestElement") nombres(p.argument, out);
  return out;
};
const hijos = (n: N): N[] => Object.values(n).flatMap((v) => (Array.isArray(v) ? v : [v])).filter((v) => v && typeof v === "object" && typeof v.type === "string");
/** Los var suben hasta su función; los de let, const, class y function se quedan en su bloque. */
function vars(n: N, out: string[] = []): string[] {
  if (n.type === "VariableDeclaration" && n.kind === "var") for (const d of n.declarations) nombres(d.id, out);
  for (const h of hijos(n)) if (!FUN.has(h.type) && h.type !== "ClassBody") vars(h, out);
  return out;
}
const delBloque = (cuerpo: N[]): Var[] => cuerpo.flatMap((s) =>
  s.type === "VariableDeclaration" && s.kind !== "var" ? s.declarations.flatMap((d: N) => nombres(d.id)).map((n: string) => ({ n }))
    : s.type === "FunctionDeclaration" ? [{ n: s.id.name, fn: true }] : s.type === "ClassDeclaration" ? [{ n: s.id.name }] : []);

/** Se puede leer otra vez sin que pase nada: variables, propiedades y posiciones de una lista. */
const legible = (n: N): boolean => n.type === "Identifier" || n.type === "ThisExpression" || n.type === "Literal" || (n.type === "MemberExpression" && legible(n.object) && (!n.computed || legible(n.property) || (n.property.type === "BinaryExpression" && legible(n.property.left) && legible(n.property.right))));
/** Los trozos de una expresión que se cambian por su valor para enseñarla con los números puestos. */
function huecos(n: N, out: N[] = []): N[] {
  if (FUN.has(n.type) || ["ClassExpression", "UpdateExpression", "AssignmentExpression", "TemplateLiteral", "TaggedTemplateExpression", "ObjectExpression", "ArrayExpression", "AwaitExpression"].includes(n.type)) return out;
  if (n.type === "Identifier" || n.type === "MemberExpression") { if (legible(n)) out.push(n); else if (n.type === "MemberExpression") { huecos(n.object, out); if (n.computed) huecos(n.property, out); } return out; }
  if (n.type === "CallExpression" || n.type === "NewExpression") { if (n.callee.type === "MemberExpression") huecos(n.callee.object, out); for (const a of n.arguments) huecos(a, out); return out; }
  for (const h of hijos(n)) huecos(h, out);
  return out;
}
const conCuentas = (n: N): boolean => ["BinaryExpression", "LogicalExpression", "ConditionalExpression"].includes(n.type) || (n.type !== "TemplateLiteral" && !FUN.has(n.type) && n.type === "UnaryExpression");

const usa = (codigo: string, v: string) => new RegExp(`(?<![\\w$.])${v.replace(/\$/g, "\\$")}(?![\\w$])`).test(codigo);

/** Devuelve el mismo código, con las mismas líneas, y los avisos intercalados. */
export function instrumentar(codigo: string, previo = "", prestados: string[] = []): string {
  const todo = previo ? `${previo}\n${codigo}` : codigo, salto = previo ? previo.split("\n").length : 0;
  const ast = parse(todo, { ecmaVersion: "latest", sourceType: "script", locations: true, allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true }) as N;
  const puntos: { en: number; t: string; fin: boolean; i: number }[] = [];
  /** fin: cierra algo que termina ahí, así que va antes de lo que se abre en el mismo sitio. */
  const pon = (en: number, t: string, fin = false) => puntos.push({ en, t, fin, i: puntos.length });
  const linea = (n: N) => n.loc!.start.line - salto;
  /** Lo que se ve desde aquí, de fuera adentro; si dos se llaman igual, gana el de dentro. */
  const ver = (sc: Ambito[]) => {
    const ya = new Set<string>(), out: string[][] = [];
    for (const a of [...sc].reverse()) {
      const g: string[] = []; out.unshift(g);
      if (a.con && !ya.has("this")) { ya.add("this"); g.push(`["this",${JSON.stringify(a.nombre)},()=>this]`); }
      for (const v of a.vars) if (!ya.has(v.n)) { ya.add(v.n); g.push(`[${JSON.stringify(v.n)},${JSON.stringify(a.nombre)},()=>${v.n}${v.fn ? ",1" : ""}]`); }
    }
    return `[${out.flat().join(",")}]`;
  };
  /** La función en la que se está, para decir quién devuelve. */
  const quien = (sc: Ambito[]) => [...sc].reverse().find((a) => a.nombre.endsWith(")") || a.nombre.startsWith("new ") || a.nombre === "función")?.nombre ?? "";
  /** Receta para escribir una expresión con los valores puestos: los trozos fijos, los nombres y cómo leer cada uno. */
  const receta = (n: N, delante?: { hueco: N; signo: string }) => {
    const hs = huecos(n).sort((a, b) => a.start - b.start); if (n.end - n.start > 90) return "";
    const fijos: string[] = [], lee: N[] = []; let p = n.start; if (delante) { fijos.push(""); lee.push(delante.hueco); }
    hs.forEach((h, i) => { fijos.push((delante && !i ? ` ${delante.signo} ` : "") + todo.slice(p, h.start)); lee.push(h); p = h.end; });
    if (!lee.length) return ""; fijos.push((delante && !hs.length ? ` ${delante.signo} ` : "") + todo.slice(p, n.end));
    return `[${JSON.stringify(fijos.map((f) => f.replace(/\s+/g, " ")))},${JSON.stringify(lee.map((h) => todo.slice(h.start, h.end)))},[${lee.map((h) => `()=>${todo.slice(h.start, h.end)}`).join(",")}]]`;
  };
  const fuente = (n: N) => JSON.stringify(todo.slice(n.start, n.end).replace(/\s+/g, " ").slice(0, 60));

  const bloque = (cuerpo: N[], sc: Ambito[], nombre: string) => { const mio = [...sc, { nombre, vars: delBloque(cuerpo) }]; for (const s of cuerpo) sentencia(s, mio); return mio; };
  /** El cuerpo de un if o de un bucle: si no lleva llaves, se las pone. */
  const cuerpo = (n: N, sc: Ambito[], nombre: string, alEntrar = "") => {
    if (n.type === "BlockStatement") { if (alEntrar) pon(n.start + 1, alEntrar); bloque(n.body, sc, nombre); }
    else { pon(n.start, `{${alEntrar}`); sentencia(n, sc); pon(n.end, "}", true); }
  };
  const activo = (n: N) => linea(n) > 0;
  const condicion = (test: N, l: number, sc: Ambito[]) => { expresion(test, sc); if (l > 0) { pon(test.start, `__paso.si(${l},(`); pon(test.end, `),${fuente(test)},${ver(sc)},${receta(test) || 0})`, true); } };

  function funcion(f: N, sc: Ambito[], nombre: string, metodo = false) {
    const params = f.params.flatMap((p: N) => nombres(p)) as string[], bl = f.body.type === "BlockStatement";
    const dentro: Ambito = { nombre, vars: [...params, ...(bl ? vars(f.body).filter((v) => !params.includes(v)) : [])].map((n) => ({ n })), con: metodo };
    const mio = [...sc, dentro]; for (const p of f.params) expresion(p, mio);
    const l = linea(f);
    if (bl) { const suyo = [...mio, { nombre, vars: delBloque(f.body.body) }]; if (l > 0) pon(f.body.start + 1, `__paso.entra(${l},${JSON.stringify(nombre)},${ver(mio)});`); for (const s of f.body.body) sentencia(s, suyo); }
    else { expresion(f.body, mio); const k = linea(f.body); if (k > 0) { pon(f.body.start, `__paso.da(${k},(`); pon(f.body.end, `),${ver(mio)},${JSON.stringify(nombre)},${((conCuentas(f.body) || f.body.type === "CallExpression") && receta(f.body)) || 0})`, true); } }
  }
  function claseDe(c: N, sc: Ambito[]) {
    if (c.superClass) expresion(c.superClass, sc); const suya = c.id?.name ?? "clase";
    for (const m of c.body.body) {
      if (m.computed) expresion(m.key, sc);
      if (m.type === "MethodDefinition") funcion(m.value, sc, m.kind === "constructor" ? `new ${suya}` : `${suya}.${m.key.name ?? "método"}()`, true);
      else if (m.type === "PropertyDefinition" && m.value) expresion(m.value, sc);
    }
  }
  function expresion(n: N, sc: Ambito[], nombre = "") {
    if (FUN.has(n.type)) return funcion(n, sc, n.id?.name ? `${n.id.name}()` : nombre ? `${nombre}()` : "función");
    if (n.type === "ClassExpression") return claseDe(n, sc);
    if (n.type === "AwaitExpression" && activo(n)) { expresion(n.argument, sc); pon(n.argument.start, `__paso.espera(${linea(n)},(`); pon(n.argument.end, `),${ver(sc)},${fuente(n.argument)})`, true); return; }
    if (n.type === "Property" && (n.method || n.kind !== "init")) return funcion(n.value, sc, `${n.key.name ?? "método"}()`, true);
    for (const h of hijos(n)) expresion(h, sc);
  }
  function sentencia(s: N, sc: Ambito[]) {
    const l = linea(s), on = l > 0, mide = (r: string) => on && r && pon(s.start, `__paso.mide(${l},${r});`), despues = (extra = "") => on && pon(s.end, `;__paso(${l},${ver(sc)}${extra});`, true);
    switch (s.type) {
      case "VariableDeclaration":
        if (s.declarations.length === 1 && s.declarations[0].init && conCuentas(s.declarations[0].init)) mide(receta(s.declarations[0].init));
        for (const d of s.declarations) { expresion(d.id, sc); if (d.init) expresion(d.init, sc, d.id.name); } despues(); break;
      case "ExpressionStatement": {
        const x = s.expression as N; if (x.type === "AssignmentExpression" && x.operator !== "=" && legible(x.left)) mide(receta(x.right, { hueco: x.left, signo: x.operator.slice(0, -1) })); else if (x.type === "AssignmentExpression" && conCuentas(x.right)) mide(receta(x.right));
        expresion(x, sc); if (!s.directive) despues(); break; }
      case "FunctionDeclaration": if (on) pon(s.end, `;__paso.nace(${l},${JSON.stringify(s.id.name)},${ver(sc)});`, true); funcion(s, sc, `${s.id.name}()`); break;
      case "ClassDeclaration": claseDe(s, sc); despues(); break;
      case "ReturnStatement":
        if (s.argument) { expresion(s.argument, sc); if (on) { pon(s.argument.start, `__paso.da(${l},(`); pon(s.argument.end, `),${ver(sc)},${JSON.stringify(quien(sc))},${(conCuentas(s.argument) && receta(s.argument)) || 0})`, true); } }
        else if (on) pon(s.start, `__paso(${l},${ver(sc)});`); break;
      case "ThrowStatement": expresion(s.argument, sc); if (on) { pon(s.argument.start, `__paso.lanza(${l},(`); pon(s.argument.end, `),${ver(sc)})`, true); } break;
      case "BreakStatement": case "ContinueStatement": if (on) pon(s.start, `__paso(${l},${ver(sc)});`); break;
      case "IfStatement":
        condicion(s.test, l, sc); cuerpo(s.consequent, sc, "bloque");
        if (s.alternate) { if (s.alternate.type === "IfStatement") sentencia(s.alternate, sc); else cuerpo(s.alternate, sc, "bloque"); } break;
      case "ForStatement": {
        const mio = s.init?.type === "VariableDeclaration" ? [...sc, { nombre: "bucle", vars: s.init.declarations.flatMap((d: N) => nombres(d.id)).map((n: string) => ({ n })) }] : sc;
        if (s.init) { if (s.init.type === "VariableDeclaration") for (const d of s.init.declarations) { if (d.init) expresion(d.init, sc); } else expresion(s.init, sc); }
        if (s.test) condicion(s.test, l, mio); if (s.update) expresion(s.update, mio);
        cuerpo(s.body, mio, "bucle", !s.test && on ? `__paso(${l},${ver(mio)});` : ""); break;
      }
      case "ForOfStatement": case "ForInStatement": {
        const v = s.left.type === "VariableDeclaration" ? s.left.declarations.flatMap((d: N) => nombres(d.id)) : [], mio = [...sc, { nombre: "bucle", vars: v.map((n: string) => ({ n })) }];
        expresion(s.right, sc); cuerpo(s.body, mio, "bucle", on ? `__paso.vuelta(${l},${ver(mio)});` : ""); break;
      }
      case "WhileStatement": condicion(s.test, l, sc); cuerpo(s.body, sc, "bucle"); break;
      case "DoWhileStatement": cuerpo(s.body, sc, "bucle"); condicion(s.test, linea(s.test), sc); break;
      case "BlockStatement": bloque(s.body, sc, "bloque"); break;
      case "TryStatement":
        bloque(s.block.body, sc, "bloque");
        if (s.handler) { const mio = [...sc, { nombre: "catch", vars: nombres(s.handler.param).map((n) => ({ n })) }]; if (linea(s.handler) > 0) pon(s.handler.body.start + 1, `__paso.cae(${linea(s.handler)},${ver(mio)});`); bloque(s.handler.body.body, mio, "catch"); }
        if (s.finalizer) bloque(s.finalizer.body, sc, "bloque"); break;
      case "SwitchStatement": {
        expresion(s.discriminant, sc); const mio = [...sc, { nombre: "bloque", vars: s.cases.flatMap((c: N) => delBloque(c.consequent)) }];
        if (on) pon(s.start, `__paso(${l},${ver(sc)});`); for (const c of s.cases) for (const x of c.consequent) sentencia(x, mio); break;
      }
      case "LabeledStatement": if (["ForStatement", "ForOfStatement", "ForInStatement", "WhileStatement", "DoWhileStatement"].includes(s.body.type)) sentencia(s.body, sc); break;
      default: break;
    }
  }
  const usados = prestados.filter((p) => IDENT.test(p) && usa(codigo, p));
  bloque(ast.body, [{ nombre: "máquina", vars: usados.map((n) => ({ n })) }, { nombre: "programa", vars: vars(ast).map((n) => ({ n })) }], "programa");
  // se insertan de atrás hacia delante; en el mismo sitio, primero lo que cierra (de dentro afuera) y luego lo que abre
  const orden = puntos.sort((a, b) => a.en - b.en || Number(b.fin) - Number(a.fin) || a.i - b.i);
  let out = "", p = 0; for (const q of orden) { out += todo.slice(p, q.en) + q.t; p = q.en; }
  return out + todo.slice(p);
}

// ------------------------------------------------------------------ grabación
export interface Encargo {
  codigo: string; previo?: string; globals?: Record<string, unknown>; html?: string; async?: boolean; maximo?: number; accion?: string;
}
const ultima = (a: { l: number }[], l: number) => { for (let i = a.length - 1; i >= 0; i--) if (a[i].l === l) return i; return -1; };
class Basta extends Error { constructor() { super("basta"); this.name = "Basta"; } }
type Ver = [string, string, () => unknown, 1?][];
type Receta = [fijos: string[], nombres: string[], lee: (() => unknown)[]] | 0;

export async function grabarAqui(o: Encargo): Promise<Grabacion> {
  const momentos: Momento[] = [], maximo = o.maximo ?? 600, nacidas = new Set<string>(); let impresas = 0, antes = new Map<string, string>(), lleno = false, mirando = false;
  let codigo: string;
  try { codigo = instrumentar(o.codigo, o.previo, Object.entries(o.globals ?? {}).filter(([, v]) => typeof v !== "function").map(([k]) => k)); }
  catch (e) { const t = translateError("SyntaxError", (e as Error).message); return { momentos, salida: [], error: `${t.title}. ${t.hint}` }; }
  /** La expresión con sus valores; solo los cortos: el resto se queda con su nombre. */
  const cocina = (r: Receta | undefined): string | undefined => {
    if (!r || mirando) return undefined; mirando = true; let cambia = false;
    const t = r[2].map((f, i) => { try { const v = f(); if (v !== null && (typeof v === "object" || typeof v === "function")) return r[1][i]; const q = corto(v); if (q.length > 30) return r[1][i]; cambia ||= q !== r[1][i]; return typeof v === "number" && v < 0 && /\S$/.test(r[0][i]) ? `(${q})` : q; } catch { return r[1][i]; } });
    mirando = false; return cambia ? r[0].map((f, i) => f + (t[i] ?? "")).join("") : undefined;
  };
  let medidas: { l: number; t: string }[] = [];
  const apunta = (linea: number, ver: Ver, nota?: Nota, vale?: string) => {
    if (mirando) return; // leer un valor nunca se graba
    if (momentos.length >= maximo) { lleno = true; throw new Basta(); }
    mirando = true;
    const cajones: Cajon[] = [], ahora = new Map<string, string>();
    for (const [nombre, ambito, lee, fn] of ver) {
      if (fn && !nacidas.has(nombre)) continue;
      let v: unknown; try { v = lee(); } catch { continue; } // todavía no existe: su línea no ha corrido
      if (v === undefined && nombre === "this") continue;
      const valor = corto(v), k = `${ambito}|${nombre}`, c: Cajon = { nombre, valor, ambito };
      if (!antes.has(k)) c.nuevo = true; else if (antes.get(k) !== valor) c.cambio = true;
      ahora.set(k, valor); cajones.push(c);
    }
    antes = ahora; mirando = false;
    momentos.push({ linea, cajones, salida: impresas, ...(nota && { nota }), ...(vale && { vale }) });
  };
  const paso = Object.assign((l: number, v: Ver) => { const k = ultima(medidas, l), m = k >= 0 ? medidas[k].t : undefined; if (k >= 0) medidas.length = k; apunta(l, v, undefined, m); }, {
    mide: (l: number, r: Receta) => { const t = cocina(r); if (t) medidas.push({ l, t }); if (medidas.length > 400) medidas = medidas.slice(-200); },
    si: (l: number, ok: unknown, t: string, v: Ver, r?: Receta) => { const m = cocina(r); apunta(l, v, { tipo: ok ? "si" : "no", texto: t }, m); return ok; },
    entra: (l: number, n: string, v: Ver) => apunta(l, v, { tipo: "entra", texto: n }),
    vuelta: (l: number, v: Ver) => apunta(l, v, { tipo: "vuelta", texto: "" }),
    nace: (l: number, n: string, v: Ver) => { nacidas.add(n); apunta(l, v); },
    da: (l: number, x: unknown, v: Ver, n: string, r?: Receta) => { if (!mirando) { const m = cocina(r); apunta(l, v, { tipo: "devuelve", texto: corto(x), de: n }, m); } return x; },
    espera: (l: number, x: unknown, v: Ver, t: string) => { apunta(l, v, { tipo: "espera", texto: t }); return x; },
    lanza: (l: number, x: unknown, v: Ver) => { apunta(l, v, { tipo: "lanza", texto: corto(x) }); return x; },
    cae: (l: number, v: Ver) => apunta(l, v, { tipo: "cae", texto: "" }),
  });
  // lo que ya había en la máquina antes de la primera línea
  const inicio: Cajon[] = Object.entries(o.globals ?? {}).filter(([k, v]) => typeof v !== "function" && IDENT.test(k) && usa(o.codigo, k)).map(([nombre, v]) => ({ nombre, valor: corto(v), ambito: "máquina" }));
  for (const c of inicio) antes.set(`${c.ambito}|${c.nombre}`, c.valor);
  const g = globalThis as { __paso?: unknown }, comun = { code: codigo, onLog: () => void impresas++, probe: o.accion };
  g.__paso = paso; let out: RunOutput;
  try {
    if (o.html !== undefined) { const { runDom } = await import("../game/sandbox-dom"); out = runDom({ ...comun, html: o.html }); }
    else { const e = { ...comun, globals: o.globals ?? {}, capture: [] }; out = o.async ? await runSandboxedAsync(e) : runSandboxed(e); }
  } finally { delete g.__paso; }
  const r: Grabacion = { momentos, salida: out.logs, ...(inicio.length && { inicio }) };
  // lo que se imprimió después del último aviso (un temporizador de una sola línea) también cuenta
  if (momentos.length && !lleno && momentos[momentos.length - 1].salida < out.logs.length) { const u = momentos[momentos.length - 1]; momentos.push({ ...u, cajones: u.cajones.map(({ nombre, valor, ambito }) => ({ nombre, valor, ambito })), salida: out.logs.length, nota: undefined }); }
  if (lleno) r.cortada = true;
  else if (out.error) { const t = translateError(out.error.name, out.error.message), salto = o.previo ? o.previo.split("\n").length : 0; r.error = `${t.title}. ${t.hint}`; if (out.error.line && out.error.line > salto) r.lineaError = out.error.line - salto; }
  return r;
}
