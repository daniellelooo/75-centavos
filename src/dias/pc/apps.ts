// Lo que hay en el PC además del trabajo: correo de la oficina, campo minado, tu página, fondos y papelera.
import { MIA, mia } from "../web/paginas";
import { boton, h, suena, type Ventana } from "./escritorio";
import { ICONOS } from "./iconos";
import type { PC } from "./pc";

interface Carta { /** misión desde la que está */ n: number; de: string; asunto: string; texto: string }
const CARTAS: Carta[] = [
  { n: 0, de: "Barnaby Kraus", asunto: "Bienvenida", texto: "Estimada Lena:\n\nBienvenida a Nébula, la empresa que va a cambiar internet en diez días.\n\nReglas de la casa:\n1. El microondas es mío.\n2. El fin de semana es un concepto.\n3. Mis diez ingenieros no existen para que los molestes. Quiero decir: existen, y no los molestes.\n\nUn abrazo,\nBarnaby Kraus\n(dictado a mi asistente, que también es mi sobrino)" },
  { n: 0, de: "Wes", asunto: "hola vecina", texto: "hola!! soy el del otro lado del tabique.\n\nsi oyes ruidos raros es mi música. si no oyes nada, es que se me cayó el café en el equipo otra vez.\n\nla máquina de la cafetería se traga las monedas de 25. hay que pegarle arriba a la izquierda.\n\nwes" },
  { n: 1, de: "Barnaby Kraus", asunto: "Re: sábado", texto: "Lena:\n\nRecibí tu pregunta sobre si mañana se trabaja.\n\nMañana es un día. Hoy también.\n\nKraus" },
  { n: 2, de: "Dot", asunto: "(sin asunto)", texto: "el servidor de la portada se reinicia a las 04:00.  no es un fallo.  soy yo.\n\nno hace falta que contestes.  de hecho, mejor no." },
  { n: 3, de: "Wes", asunto: "QUINCE", texto: "conté otra vez. el navegador dice QUINCE imágenes.\n\nen la portada hay tres. lena, yo no seré ingeniero pero sé contar hasta tres.\n\nno duermo." },
  { n: 4, de: "G. HOLLIS", asunto: "PRESENTACION", texto: "ESTIMADOS:\n\nMI NOMBRE ES GRANT HOLLIS Y VENGO DE PARTE DE LOS INVERSORES. HAGAN COMO SI NO ESTUVIERA.\n\nNECESITO SABER A QUE HORA SE VACIA LA OFICINA. ES POR EL AIRE ACONDICIONADO.\n\nATENTAMENTE,\nG. HOLLIS" },
  { n: 4, de: "Barnaby Kraus", asunto: "El botón secreto", texto: "A todo el personal:\n\n¿Quién hizo un botón que dice «Plan secreto» y por qué no hace nada?\n\nLo pregunto por curiosidad general.\n\nKraus" },
  { n: 5, de: "Dot", asunto: "cafetera", texto: "la cámara funciona.  el café, no siempre.\n\nkraus cree que se llena sola.  déjalo creer." },
  { n: 6, de: "Wes", asunto: "mi nueva página", texto: "le puse otro fuego. ahora son CUATRO fuegos.\n\nmi mamá ya escribió dos veces en el libro de visitas.\n\n(cambié el color de pelo, no digas nada, quiero ver quién se da cuenta)" },
  { n: 6, de: "G. HOLLIS", asunto: "CONSULTA", texto: "ESTIMADA LENA:\n\n¿LA DEMO ES EL 15 A LAS 10:00 O A LAS 10:30? ¿QUE SE VA A VER PRIMERO?\n\nES PURA CURIOSIDAD DE INVERSOR.\n\nATENTAMENTE,\nG. HOLLIS" },
  { n: 8, de: "Barnaby Kraus", asunto: "El apagón", texto: "A todo el personal:\n\nLo de anoche fue un corte de luz en toda la cuadra y no una señal del destino, como dice mi sobrino.\n\nMis diez ingenieros trabajaron a oscuras sin quejarse. Ni una palabra. Como siempre.\n\nKraus" },
  { n: 8, de: "Dot", asunto: "gracias", texto: "llevaba nueve noches hablando sola.\n\nel manual lo escribí yo, por eso tiene manchas de café.  la de la hoja 8 es de esta taza." },
  { n: 9, de: "COLOSO, S.A.", asunto: "OFERTA FINAL", texto: "SR. KRAUS:\n\nREITERAMOS NUESTRA OFERTA POR SU EMPRESA: UN SOFA DE TRES PLAZAS, EN BUEN ESTADO, O SU VALOR EN EFECTIVO.\n\nLAS PAGINAS QUE SE MUEVEN SON UNA MODA. EL SOFA ES PARA SIEMPRE.\n\nVALIDO HASTA EL 15 DE MAYO." },
  { n: 10, de: "Mamá", asunto: "Re: Re: ¿comiste?", texto: "Hija:\n\nVi en las noticias que internet se va a acabar. ¿Eso es lo que tú haces?\n\nCome algo que no salga de una máquina.\n\nTe quiero. Posdata: ¿cómo se adjunta una foto?" },
  { n: 11, de: "Wes", asunto: "HOY", texto: "me puse camisa.\n\nCAMISA, lena.\n\nsi todo sale mal fue un honor compartir tabique contigo." },
];
export const cartasHasta = (n: number) => CARTAS.filter((c) => c.n <= n).length;

const guarda = (k: string, v: string) => { try { localStorage.setItem(`eternal.dias.${k}`, v); } catch { /* sin almacenamiento */ } };
const lee = (k: string) => { try { return localStorage.getItem(`eternal.dias.${k}`); } catch { return null; } };

export class Apps {
  private correo?: Ventana; private minas?: Ventana; private miaV?: Ventana; private fondos?: Ventana; private basura?: Ventana;
  private bCorreo: HTMLButtonElement;
  private dia = 0;
  private leidas = new Set<string>(JSON.parse(lee("leidas") ?? "[]") as string[]);
  constructor(private pc: PC) {
    const E = pc.esc; E.entrada("Correo", "correo", () => this.abreCorreo()); E.entrada("Mi página", "pagina", () => this.abreMia()); E.entrada("Campo minado", "minas", () => this.abreMinas()); E.entrada("Fondos", "pincel", () => this.abreFondos()); E.entrada("Papelera", "basura", () => this.abreBasura());
    this.bCorreo = boton("", "b95 nav-correo", () => this.abreCorreo(), "correo"); this.bCorreo.setAttribute("aria-label", "Correo"); this.bCorreo.title = "Correo"; E.el.querySelector(".hora")!.before(this.bCorreo); E.el.dataset.fondo = lee("fondo") ?? "garabatos";
  }
  /** Llegan las cartas de este momento. */
  reparte(n: number) { this.dia = n; this.punto(); }
  private punto() { const q = CARTAS.filter((c) => c.n <= this.dia && !this.leidas.has(c.asunto + c.n)).length; this.bCorreo.lastChild!.textContent = q ? String(q) : ""; this.bCorreo.classList.toggle("nuevo", q > 0); this.bCorreo.setAttribute("aria-label", q ? `Correo, ${q} sin leer` : "Correo"); }
  abreCorreo() {
    const v = (this.correo ??= this.pc.esc.ventana({ id: "correo", titulo: "Correo de Nébula", icono: "correo", x: 110, y: 74, w: 800, h: 520 })); v.cuerpo.replaceChildren(); const d = h("div", "correo"), l = h("div", "co-l"), t = h("div", "texto"); d.append(l, t); v.cuerpo.append(d);
    const mias = CARTAS.filter((c) => c.n <= this.dia).reverse(), ve = (c: Carta, b: HTMLButtonElement) => { l.querySelectorAll(".on").forEach((n) => n.classList.remove("on")); b.classList.add("on", "leido"); this.leidas.add(c.asunto + c.n); guarda("leidas", JSON.stringify([...this.leidas])); this.punto(); t.replaceChildren(Object.assign(h("h3"), { textContent: c.asunto }), Object.assign(h("small"), { textContent: `De: ${c.de}` }), ...c.texto.split("\n\n").map((x) => { const p = h("p"); p.style.whiteSpace = "pre-wrap"; p.textContent = x; return p; })); t.scrollTop = 0; };
    const bs = mias.map((c) => { const b = boton("", this.leidas.has(c.asunto + c.n) ? "leido" : "", () => { suena.fn("tic"); ve(c, b); }); b.append(Object.assign(h("b"), { textContent: c.de }), Object.assign(h("span"), { textContent: c.asunto })); l.append(b); return b; }); v.abre(); const i = Math.max(0, mias.findIndex((c) => !this.leidas.has(c.asunto + c.n))); if (bs[i]) ve(mias[i], bs[i]);
  }
  abreFondos() {
    const v = (this.fondos ??= this.pc.esc.ventana({ id: "fondos", titulo: "Fondos", icono: "pincel", x: 330, y: 150, w: 420, h: 300 })); v.cuerpo.replaceChildren(); const d = h("div", "fondos"); v.cuerpo.append(d);
    for (const [k, t, c] of [["garabatos", "Garabatos", "#17a99e"], ["ladrillo", "Ladrillo", "#6a3fb0"], ["nubes", "Nubes", "#6ac3ee"], ["noche", "Noche", "#1d1250"]]) { const b = boton(t, this.pc.esc.el.dataset.fondo === k ? "on" : "", () => { suena.fn("tic"); this.pc.esc.el.dataset.fondo = k; guarda("fondo", k); d.querySelectorAll(".on").forEach((n) => n.classList.remove("on")); b.classList.add("on"); }); b.style.background = c; d.append(b); } v.abre();
  }
  abreBasura() {
    const v = (this.basura ??= this.pc.esc.ventana({ id: "basura", titulo: "Papelera", icono: "basura", x: 250, y: 130, w: 520, h: 360 })); v.cuerpo.replaceChildren(); const t = h("div", "texto"); v.cuerpo.append(t);
    t.innerHTML = `<h3>4 cosas que alguien tiró</h3><small>De la persona que usaba este PC antes que tú</small><p><b>renuncia_borrador.txt</b><br>Estimado Sr. Kraus: renuncio. Aquí no hay diez ingenieros.</p><p><b>renuncia_final.txt</b><br>Estimado Sr. Kraus: renuncio por motivos personales.</p><p><b>renuncia_final_AHORASI.txt</b><br>(el archivo está vacío, pero tiene una mancha)</p><p><b>nota.html</b><br>&lt;p&gt;suerte.  la próxima persona va a saber leer.  -- moka&lt;/p&gt;</p>`; v.abre();
  }
  /** Campo minado de nueve por nueve. */
  abreMinas() {
    const v = (this.minas ??= this.pc.esc.ventana({ id: "minas", titulo: "Campo minado", icono: "minas", x: 330, y: 110, w: 352, h: 452 })); v.cuerpo.replaceChildren(); const N = 9, M = 10, d = h("div", "minas"), cab = h("div", "mi-h"), faltan = h("span"), otra = boton("Otra", "b95", () => this.abreMinas()), g = h("div", "mi-t"); cab.append(faltan, otra); d.append(cab, g, h("span", "", "Clic derecho: bandera")); v.cuerpo.append(d);
    let minas: Set<number> | null = null, fin = false, abiertas = 0; const ban = new Set<number>(), ve = new Set<number>(), vec = (i: number) => { const o: number[] = [], x = i % N, y = (i / N) | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < N && y + b >= 0 && y + b < N) o.push(i + a + b * N); return o; }, celdas: HTMLButtonElement[] = [], dice = (t: string) => { faltan.textContent = t; }, COLOR = ["", "#0b5bd3", "#2f7a3a", "#d1321f", "#4c2a8a", "#8c1f2c", "#0b6b64", "#2a1550", "#555"];
    const abre = (i: number) => { if (fin || ban.has(i) || ve.has(i)) return; if (!minas) { minas = new Set(); const no = new Set([i, ...vec(i)]); while (minas.size < M) { const k = Math.floor(Math.random() * N * N); if (!no.has(k)) minas.add(k); } }
      if (minas.has(i)) { fin = true; suena.fn("mal"); for (const k of minas) { celdas[k].classList.add("v"); celdas[k].replaceChildren(Object.assign(new Image(), { src: ICONOS.minas, alt: "mina" })); } celdas[i].style.background = "#ff6b57"; dice("Explotó. Kraus ni se enteró."); return; }
      const pila = [i]; while (pila.length) { const k = pila.pop()!; if (ve.has(k) || ban.has(k)) continue; ve.add(k); abiertas++; const n = vec(k).filter((q) => minas!.has(q)).length; celdas[k].classList.add("v"); if (n) { celdas[k].textContent = String(n); celdas[k].style.color = COLOR[n]; } else pila.push(...vec(k)); } suena.fn("tic"); if (abiertas === N * N - M) { fin = true; suena.fn("bien"); dice("Limpio. Diez minas, como diez ingenieros."); } };
    for (let i = 0; i < N * N; i++) { const b = boton("", "", () => abre(i)); b.setAttribute("aria-label", `Casilla ${(i % N) + 1}, ${((i / N) | 0) + 1}`); b.addEventListener("contextmenu", (e) => { e.preventDefault(); if (fin || ve.has(i)) return; if (ban.has(i)) ban.delete(i); else ban.add(i); b.textContent = ban.has(i) ? "P" : ""; b.style.color = "#e2483f"; suena.fn("tac"); dice(`Minas: ${M - ban.size}`); }); celdas.push(b); g.append(b); } dice(`Minas: ${M}`); v.abre();
  }
  /** Una página en blanco para inventar: HTML arriba, Moka abajo. Se guarda sola. */
  abreMia() {
    const v = (this.miaV ??= this.pc.esc.ventana({ id: "mia", titulo: "Mi página", icono: "pagina", x: 486, y: 30, w: 526, h: 650 })); v.cuerpo.replaceChildren(); const d = h("div", "mia"), a = h("textarea"), b = h("textarea"), f = h("div"); a.value = lee("mia.html") ?? MIA.html; b.value = lee("mia.moka") ?? MIA.moka; for (const t of [a, b]) { t.spellcheck = false; t.addEventListener("input", () => { suena.fn("tecla"); guarda("mia.html", a.value); guarda("mia.moka", b.value); }); t.addEventListener("keydown", (e) => { if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); t.setRangeText("  ", t.selectionStart, t.selectionEnd, "end"); } if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void ver(); } }); }
    a.setAttribute("aria-label", "HTML de tu página"); b.setAttribute("aria-label", "Código Moka de tu página"); const aviso = h("span", "ed-x"), ver = async () => { suena.fn("tic"); aviso.textContent = ""; const r = await this.pc.pon({ url: "http://www.nebula.com/mia.html", html: mia(a.value), codigo: b.value }, false); aviso.textContent = r.error ? `Error: ${r.error.m}` : r.logs.length ? r.logs[r.logs.length - 1] : "Publicada."; };
    f.append(boton("Publicar", "b95 corre", () => void ver()), boton("Empezar de cero", "b95", () => { a.value = MIA.html; b.value = MIA.moka; guarda("mia.html", a.value); guarda("mia.moka", b.value); }), aviso); d.append(h("label", "", "HTML: lo que hay en la página"), a, h("label", "", "Moka: lo que pasa cuando la tocan"), b, f); v.cuerpo.append(d); v.abre(); void ver();
  }
}
