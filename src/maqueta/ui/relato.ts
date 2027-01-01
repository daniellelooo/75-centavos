// Lo que se lee debajo del programa en la cámara lenta: una frase por paso, con los nombres y los valores de verdad.
import type { Cajon, Grabacion } from "../../shared/pasos";

const esc = (s: string) => s.replace(/[&<>]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[x]!);
const c = (s: string) => `<code>${esc(s)}</code>`;
const de = (n: string) => (n === "función" ? "La función" : n.startsWith("new ") ? `La clase ${c(n.slice(4))}` : c(n));
const con = (qs: Cajon[]) => qs.map((q) => `${c(q.nombre)} = ${c(q.valor)}`).join(", ");
const esFun = (a: string) => a === "función" || a.startsWith("new ") || a.endsWith("()");
const junta = (a: string[]) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} y ${a[a.length - 1]}`);

/** Qué pasa en el momento `i`. `linea` es el texto de esa línea del programa. */
export function relato(g: Grabacion, i: number, linea: string): string {
  const m = g.momentos[i], antes = g.momentos[i - 1], n = m.nota, out: string[] = [], previos = g.momentos.slice(0, i);
  /** Lo que guardaba la última vez que se la vio: al volver de una función las variables reaparecen, pero no son noticia. */
  const visto = (q: Cajon) => { for (let k = i - 1; k >= 0; k--) { const a = g.momentos[k].cajones.find((a) => a.nombre === q.nombre && a.ambito === q.ambito); if (a) return a.valor; } return undefined; };
  // tras un `return` en una función que se llama a sí misma vuelven las variables de la llamada de antes: tampoco
  const devuelta = antes?.nota?.tipo === "devuelve" ? antes.nota.de : undefined;
  let mueve = m.cajones.filter((q) => (q.cambio && q.ambito !== devuelta) || (q.nuevo && q.ambito !== "máquina" && visto(q) !== q.valor));
  // `this` y la variable de fuera son el mismo objeto: con decirlo una vez basta
  const yo = mueve.find((q) => q.nombre === "this"); if (yo) mueve = mueve.filter((q) => q === yo || q.valor !== yo.valor);
  const gemelas = (q: Cajon) => (/^[[{A-Z]/.test(q.valor) && q.cambio ? mueve.filter((r) => r.cambio && r.valor === q.valor) : [q]);
  const declara = (x: string) => new RegExp(`function\\s*\\*?\\s*${x.replace("$", "\\$")}\\b|\\b${x.replace("$", "\\$")}\\s*=\\s*(async\\s*)?(function\\b|\\(|[\\w$]+\\s*=>)`).test(linea);
  const guarda = (q: Cajon) => {
    if (q.valor === "función") return declara(q.nombre) ? `Se guarda la función ${c(q.nombre)}. No corre hasta que alguien la llame.` : `${c(q.nombre)} guarda la función que acaba de recibir. Tampoco corre hasta que alguien la llame.`;
    if (q.valor === "clase") return `Se guarda la clase ${c(q.nombre)}: es el molde, todavía no hay ningún objeto hecho con ella.`;
    const g2 = gemelas(q); if (g2.length > 1) return g2[0] === q ? `${junta(g2.map((r) => c(r.nombre)))} apuntan a lo mismo, así que cambian a la vez: ${c(q.valor)}.` : "";
    const a = q.cambio ? (antes?.cajones ?? g.inicio)?.find((a) => a.nombre === q.nombre && a.ambito === q.ambito)?.valor : undefined, es = m.vale && !n && mueve.length === 1 && !/[{[]/.test(q.valor[0] + q.valor.slice(-1).replace(/[\]}]/, "{")) ? `, que es ${c(m.vale)}` : "";
    if (a === undefined) return q.valor === "undefined" ? `${c(q.nombre)} existe, pero está vacía: ${c("undefined")}.` : `${c(q.nombre)} guarda ${c(q.valor)}${es}.`;
    return a.length + q.valor.length < 40 ? `${c(q.nombre)} pasa de ${c(a)} a ${c(q.valor)}${es}.` : `${c(q.nombre)} cambia: ahora es ${c(q.valor)}.`;
  };
  const bucle = /\b(for|while)\b/.test(linea), pendiente = /\bsetTimeout\s*\(|\bsetInterval\s*\(|\.then\s*\(/.test(linea), sale = g.salida.slice(antes?.salida ?? 0, m.salida);
  // un encargo que quedó pendiente (setTimeout, then) y ahora corre
  const volvio = pendiente && previos.some((q) => q.linea === m.linea);

  if (n?.tipo === "entra") {
    const ps = m.cajones.filter((q) => q.ambito === n.texto && q.nombre !== "this"), suyo = ps.length ? ` con ${con(ps)}` : "";
    // lo que una función recuerda de donde nació: no es parámetro suyo ni está a la vista de todos
    const memoria = m.cajones.filter((q) => q.nuevo && esFun(q.ambito) && q.ambito !== n.texto && q.nombre !== "this" && !/^(función|clase)$/.test(q.valor) && visto(q) !== undefined);
    const dentro = antes?.cajones.some((q) => q.ambito.startsWith("new ") && q.ambito !== n.texto);
    out.push(n.texto.startsWith("new ") ? (dentro ? `${c("super")} pasa primero por la clase ${c(n.texto.slice(4))}${suyo}.` : `Empieza a construirse un objeto ${c(n.texto.slice(4))}${suyo}.`) : `${volvio ? "Llegó la respuesta. " : ""}Entra en ${n.texto === "función" ? "la función" : c(n.texto)}${suyo}.`);
    const este = m.cajones.find((q) => q.nombre === "this"), fuera = este && m.cajones.filter((q) => q !== este && q.valor === este.valor);
    if (este && n.texto.startsWith("new ")) out.push(`Aquí dentro, ${c("this")} es ese objeto.`); else if (fuera?.length === 1) out.push(`Aquí ${c("this")} es ${c(fuera[0].nombre)}.`);
    if (memoria.length) out.push(`Recuerda ${con(memoria)} de la vez que se creó.`);
  } else if (n?.tipo === "vuelta") { const q = mueve[0] ?? m.cajones.find((q) => q.nuevo), ya = previos.some((p) => p.linea === m.linea && p.nota?.tipo === "vuelta"); out.push(`${ya ? "Otra vuelta" : "Primera vuelta"}${q ? `: ${c(q.nombre)} es ${c(q.valor)}` : ""}.`); }
  else {
    // una función de una sola línea recibe su dato y contesta en el mismo paso
    const fn = n?.tipo === "devuelve" && !(antes?.linea === m.linea && antes.nota?.tipo === "entra") ? m.cajones.filter((q) => (q.nuevo || q.cambio) && q.ambito === n.de && /=>/.test(linea)) : [];
    if (n?.tipo !== "cae") { if (previos.some((p) => p.nota?.tipo === "espera" && p.linea === m.linea) && !n && mueve.length) out.push("Llegó la respuesta."); out.push(...mueve.filter((q) => !fn.includes(q)).map(guarda)); }
    if (n?.tipo === "si" || n?.tipo === "no") {
      const s = m.vale && !/^(true|false)$/.test(m.vale) ? m.vale : n.texto, si = n.tipo === "si", ya = previos.some((p) => p.linea === m.linea && p.nota?.tipo === "si");
      out.push(`${c(s)} es ${c(String(si))}: ${bucle ? (si ? (ya ? "otra vuelta." : "entra en el bucle.") : ya ? "sale del bucle." : "no llega a entrar.") : si ? "entra." : "no entra."}`);
    } else if (n?.tipo === "devuelve") {
      const r = n.texto === "función" ? "una función" : c(n.texto), cuenta = m.vale && m.vale !== n.texto ? m.vale : "";
      if (volvio && n.texto === "undefined") out.push("Ahora sí corre lo que había quedado pendiente.");
      else if (fn.length) out.push(n.texto === "undefined" && sale.length ? `Con ${con(fn)}.` : cuenta ? `Con ${con(fn)}: ${c(cuenta)} es ${r}.` : `Con ${con(fn)}, responde ${r}.`);
      else out.push(`${de(n.de ?? "función")} devuelve ${r}${cuenta ? `, que es ${c(cuenta)}` : ""}.`);
    } else if (n?.tipo === "espera") {
      const f = /^([\w$]+)\(/.exec(n.texto)?.[1], propia = f && g.momentos.some((q) => q.nota?.tipo === "entra" && q.nota.texto === `${f}()`);
      out.push(propia ? `Espera aquí a que ${c(`${f}()`)} termine.` : "Pide la respuesta y espera en esta línea. Cuando llegue, sigue por donde iba.");
    } else if (n?.tipo === "lanza") out.push(`Lanza un error: ${c(n.texto)}.`);
    else if (n?.tipo === "cae") { const q = mueve.find((q) => q.nuevo); out.push(`La respuesta fue un error, pero el programa no se rompe: lo recoge ${c("catch")}${q ? ` y lo guarda en ${c(q.nombre)}` : ""}.`); }
  }
  if (sale.length) out.push(`Imprime ${sale.slice(0, 2).map((l) => c(l.length > 46 ? `${l.slice(0, 45)}…` : l)).join(" y ")}${sale.length > 2 ? "…" : ""}.`);
  const dicho = out.filter(Boolean); if (dicho.length) return dicho.join(" ");
  if (/\bbreak\b/.test(linea)) return `${c("break")}: sale del bucle.`; if (/\bcontinue\b/.test(linea)) return `${c("continue")}: salta a la vuelta siguiente.`;
  if (pendiente) return /\.then/.test(linea) ? "Pide la respuesta, deja dicho qué hacer cuando llegue y sigue de largo." : "Deja el encargo para más tarde y sigue de largo, sin esperar.";
  if (antes?.nota?.tipo === "devuelve") return antes.nota.texto === "undefined" ? "Termina la función y el programa vuelve a esta línea." : `Vuelve a la línea que llamó, con la respuesta ${antes.nota.texto === "función" ? "" : c(antes.nota.texto)}`.trim() + ".";
  if (antes?.cajones.some((q) => esFun(q.ambito) && !m.cajones.some((r) => r.ambito === q.ambito))) return "Termina la función y el programa vuelve a esta línea.";
  return /\bconsole\.log/.test(linea) ? "Imprime una línea vacía." : "Hecho. Ninguna variable cambia.";
}
