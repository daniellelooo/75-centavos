// Diez días — Mountain View, mayo de 1995. Nébula prometió a la prensa páginas que cobran vida y quedan diez días.
// Dos misterios a la vez: quién firma como moka las notas escondidas en las páginas, y quién le cuenta la demo a Coloso.
// Todas las misiones corren sobre una página (sandbox "dom"): seleccionar y cambiar (acto 1), responder a quien toca
// o escribe (acto 2) y construir la demo (acto 3). Las páginas están en src/dias/web/paginas.ts.
import type { StoryContent, StoryMission } from "../types";
import type { RunOutput } from "../../game/sandbox";
import type { CheckResult, TestCase } from "../../game/types";
import { bloc, buscador, cebo, consola, demoNoche, plaga, portada, prensa, registro } from "../../dias/web/paginas";

const caso = (label: string, html: string): TestCase => ({ label, globals: () => ({ __html: html }) });
type P = Record<string, unknown>;
const ok = (feedback: string): CheckResult => ({ pass: true, feedback });
const no = (feedback: string): CheckResult => ({ pass: false, feedback });

/** Lo que devolvió la sonda, o el motivo por el que no se pudo probar la página. */
function leer(o: RunOutput): P | string {
  if (!o.ok) {
    const m = o.error?.message ?? "desconocido";
    if (/null/.test(m)) return `Tu código buscó algo que no está en la página (salió null). Revisa el nombre con la lupa y no olvides el # o el punto. El error fue: ${m}`;
    return `Tu código dio un error: ${m}`;
  }
  const p = o.values.__probe as P | undefined;
  if (p && typeof p === "object" && "__err" in p) return `Al probar la página pasó esto: ${String(p.__err)}.`;
  return p ?? {};
}
/** Revisa cada caso; el primero que falle da el mensaje. */
const cada = (outs: RunOutput[], fn: (p: P, o: RunOutput, i: number) => string | null, bien: string): CheckResult => {
  for (const [i, o] of outs.entries()) { const p = leer(o); if (typeof p === "string") return no(p); const m = fn(p, o, i); if (m) return no(m); }
  return ok(bien);
};
const logged = (o: RunOutput, s: string) => o.logs.some((l) => l.trim() === s);
const STARTER = "// Escribe tu código debajo de esta línea\n";

const TITULOS = ["Página de Prueba", "Mi primera página web"];
const CLASES = ["letra-chica fantasma", "fantasma noticia grande"];
const LOGOS: [string, string][] = [["http://www.coloso.com/nebula.gif", "nebula.gif"], ["http://ftp.coloso.com/espejo/nebula95.gif", "nebula95.gif"]];
const PALABRAS = ["SALADEJUNTAS", "COLOSO"];
const PUERTA = ["09:05 tarjeta 2;12:40 tarjeta 1;23:10 tarjeta 7", "08:50 tarjeta 3;23:10 tarjeta 7;23:25 tarjeta 7;10:15 tarjeta 4"];

const missions: StoryMission[] = [
  {
    id: "dd1", act: 1, title: "Faltan 10", concept: "querySelector y textContent", giver: "kraus", sandbox: "dom",
    lesson: {
      title: "Buscar algo en la página y cambiarlo",
      body: 'Una página está hecha de etiquetas, y algunas llevan un nombre propio: id="cartel". Con document.querySelector("#cartel") la encuentras; el # quiere decir "la que se llama así". Guárdala en una variable y usa .textContent para leer su texto o para ponerle otro.',
      example: 'let cartel = document.querySelector("#cartel");\nconsole.log(cartel.textContent); // lo lee\ncartel.textContent = "Hola";     // lo cambia',
    },
    task: 'Pasa la lupa por el título grande de la portada para saber cómo se llama. Búscalo con document.querySelector, muestra con console.log el texto que tiene ahora y después cámbialo por "Bienvenidos a Nébula".',
    starter: STARTER, borrowed: [], capture: [],
    cases: TITULOS.map((t) => caso(`título "${t}"`, portada({ titular: t }))),
    probe: '({ t: __text("#titular") })',
    check: (outs) => cada(outs, (p, o, i) => {
      const t = String(p.t);
      if (t === TITULOS[i]) return "El título sigue igual. Para cambiarlo: la variable, .textContent, un igual y el texto nuevo entre comillas.";
      if (t !== "Bienvenidos a Nébula") return /nebula/i.test(t.normalize("NFD").replace(/[̀-ͯ]/g, "")) && t !== "Bienvenidos a Nébula" && /Bienvenidos/i.test(t) ? `El título quedó como "${t}". Falta la tilde o alguna mayúscula: "Bienvenidos a Nébula".` : `El título quedó como "${t}", y Kraus pidió "Bienvenidos a Nébula", igualito.`;
      if (logged(o, TITULOS[i])) return null;
      if (logged(o, "Bienvenidos a Nébula")) return "Mostraste el título cuando ya lo habías cambiado. Primero console.log con el texto viejo, después el cambio.";
      if (i > 0) return "En otra página, con otro título, no salió su texto. Muestra el textContent del título, no una frase escrita a mano.";
      return "Falta ver el texto que tenía antes: console.log(la variable.textContent), antes de cambiarlo.";
    }, "El título cambió y nadie tocó el HTML. Así empieza una página viva."),
    hints: [
      "Con la lupa encendida, pasa el ratón por el título: verás su etiqueta con id=\"titular\". Ese es el nombre que va después del #.",
      'Son tres líneas: una variable con document.querySelector("#titular"), un console.log de su textContent y, al final, darle a ese textContent el texto nuevo.',
      'let titular = document.querySelector("#titular");\nconsole.log(titular.textContent);\ntitular.textContent = "Bienvenidos a Nébula";',
    ],
    briefing: [
      { who: "kraus", mood: "alegre", text: "¡Lena! Bienvenida a Nébula. Te tocó la mejor silla de la oficina y la peor página de internet." },
      { who: "kraus", text: "En diez días viene la prensa. Les prometí páginas que cobran vida, y esa de ahí dice «Página de Prueba»." },
      { who: "kraus", mood: "alegre", text: "Mis diez ingenieros inventaron un lenguaje para cambiarlas. Se llama Moka. Eres la primera persona que lo usa." },
      { who: "wes", text: "Psst. El manual son unas fotocopias con manchas de café. Está colgado en tu monitor. Suerte." },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "¡Funciona! Bonito título. Oye… «Faltan 10» no lo escribiste tú, ¿verdad?" },
      { who: "kraus", mood: "serio", text: "¿Quién cambió mi portada? Ah, ya sé. Uno de mis diez ingenieros. Son muy graciosos." },
      { who: "wes", text: "Llevo un año aquí y nunca he visto a ninguno de los diez." },
    ],
  },
  {
    id: "dd2", act: 1, title: "Tinta invisible", concept: "classList y style", giver: "wes", sandbox: "dom",
    lesson: {
      title: "Clases y estilos",
      body: 'El aspecto de una etiqueta sale de sus clases. classList.remove("nombre") le quita una y classList.add("nombre") le pone otra, sin tocar las demás. Para un detalle suelto está style: style.color, style.fontSize y otros.',
      example: 'let cartel = document.querySelector("#cartel");\ncartel.classList.remove("viejo");\ncartel.classList.add("grande");\ncartel.style.color = "blue";',
    },
    task: 'Hay un párrafo escrito con la misma tinta gris del fondo. Encuéntralo con la lupa. Quítale la clase fantasma, ponle la clase aviso y haz que su letra sea "red". Si tiene otras clases, no se las borres.',
    starter: STARTER, borrowed: [], capture: [],
    cases: CLASES.map((c, i) => caso(i ? "otra nota, con más clases" : "la nota de hoy", portada({ titular: "Faltan 9", fecha: "Sábado 6 de mayo de 1995", nota: "no somos diez.  -- moka", claseNota: c }))),
    probe: '(() => { const n = document.querySelector("#nota"); return { c: n.className.split(/\\s+/), color: String(n.style.color || "") }; })()',
    check: (outs) => cada(outs, (p, _o, i) => {
      const c = p.c as string[], otras = CLASES[i].split(" ").filter((x) => x !== "fantasma");
      if (otras.some((x) => !c.includes(x))) return `Se perdió la clase ${otras.find((x) => !c.includes(x))}. className = "..." las pisa todas: usa classList.remove y classList.add.`;
      if (c.includes("fantasma")) return "El párrafo todavía tiene la clase fantasma, por eso no se ve. Quítasela con classList.remove.";
      if (!c.includes("aviso")) return 'Ya no es un fantasma, pero le falta la clase aviso: classList.add("aviso").';
      if (!p.color) return "Falta el color de la letra: style.color, un igual y \"red\".";
      if (String(p.color).toLowerCase() !== "red") return `La letra quedó "${String(p.color)}". Wes la quiere "red", entre comillas.`;
      return null;
    }, "Ahí estaba, a plena vista y del color del fondo."),
    hints: [
      "Con la lupa, recorre el hueco entre las dos noticias. También puedes arrastrar el ratón como si fueras a copiar: el texto aparece seleccionado.",
      'El párrafo se llama nota. Guárdalo en una variable y usa tres líneas: classList.remove, classList.add y style.color.',
      'let nota = document.querySelector("#nota");\nnota.classList.remove("fantasma");\nnota.classList.add("aviso");\nnota.style.color = "red";',
    ],
    briefing: [
      { who: "wes", text: "Es sábado. Kraus dice que el fin de semana es «un concepto»." },
      { who: "wes", mood: "sorpresa", text: "Mira la portada de hoy: entre las dos noticias hay un hueco. Un hueco no ocupa sitio, Lena. Ahí hay algo." },
      { who: "wes", text: "Arrastra el ratón por encima, como para copiar. O pásale la lupa." },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "«No somos diez. Moka». ¿El lenguaje firma notas?" },
      { who: "kraus", mood: "sorpresa", text: "¿Qué miran? Son diez ingenieros. Diez. Trabajan en el sótano. Son muy tímidos." },
      { who: "wes", mood: "serio", text: "Lena… este edificio no tiene sótano." },
    ],
  },
  {
    id: "dd3", act: 1, title: "El logo del vecino", concept: "Atributos: getAttribute y setAttribute", giver: "dot", sandbox: "dom",
    lesson: {
      title: "Leer y cambiar atributos",
      body: 'Lo que va dentro de la etiqueta son sus atributos. En una imagen, src dice de dónde sale y alt la describe con palabras. getAttribute("src") te da el valor que tiene; setAttribute("src", "nuevo") lo cambia. Y dos textos se pegan con +.',
      example: 'let foto = document.querySelector("#foto");\nlet archivo = foto.getAttribute("alt");\nfoto.setAttribute("src", "fotos/" + archivo);',
    },
    task: 'Muestra con console.log el src que tiene hoy el logo: esa es la prueba. Después haz que salga de nuestra casa: la carpeta "imagenes/" seguida del nombre del archivo, que está en su alt. Al final, cambia el alt por "Logo de Nébula".',
    starter: STARTER, borrowed: [], capture: [],
    cases: LOGOS.map((l, i) => caso(i ? "otro logo prestado" : "la portada de hoy", portada({ titular: "Faltan 8", fecha: "Domingo 7 de mayo de 1995", logo: l }))),
    probe: '(() => { const l = document.querySelector("#logo"); return { src: l.getAttribute("src"), alt: l.getAttribute("alt") }; })()',
    check: (outs) => cada(outs, (p, o, i) => {
      const [src, archivo] = LOGOS[i], bien = `imagenes/${archivo}`, s = String(p.src);
      if (s === src) return "El logo todavía se lo pedimos a Coloso. Cambia su src con setAttribute(\"src\", ...).";
      if (s === `imagenes/${src}`) return "Le pusiste la carpeta delante a la dirección completa de Coloso. El nombre corto del archivo está en el alt.";
      if (/Logo de N/.test(s)) return "Cambiaste el alt antes de usarlo, y el nombre del archivo se perdió. Guárdalo primero en una variable.";
      if (s === `imagenes${archivo}`) return "Falta la barra entre la carpeta y el archivo: \"imagenes/\".";
      if (i > 0 && s === `imagenes/${LOGOS[0][1]}`) return "Escribiste el nombre del archivo a mano, y en otra página el logo se llama distinto. Léelo del alt con getAttribute.";
      if (s !== bien) return `El src quedó "${s}" y debería ser "${bien}".`;
      if (p.alt !== "Logo de Nébula") return `El alt quedó "${String(p.alt)}". Debe decir "Logo de Nébula", con tilde.`;
      if (!logged(o, src)) return logged(o, bien) ? "Mostraste la dirección nueva. La prueba es la vieja: console.log del src antes de cambiarlo." : "Falta la prueba: muestra con console.log el src que tenía el logo antes de tocarlo.";
      return null;
    }, "El logo ya sale de casa, y quedó anotado de dónde salía."),
    hints: [
      "Pasa la lupa por el logo: verás su id, su src y su alt. El src es la dirección de Coloso; el alt, el nombre corto del archivo.",
      'Primero lee y después cambia: console.log(logo.getAttribute("src")), guarda el alt en una variable, pon el src nuevo con "imagenes/" + esa variable, y deja el alt para el final.',
      'let logo = document.querySelector("#logo");\nconsole.log(logo.getAttribute("src"));\nlet archivo = logo.getAttribute("alt");\nlogo.setAttribute("src", "imagenes/" + archivo);\nlogo.setAttribute("alt", "Logo de Nébula");',
    ],
    briefing: [
      { who: "dot", text: "Hola. Dot, servidores. No he dormido, así que hablo poco." },
      { who: "dot", mood: "serio", text: "Tu portada le pide el logo a otra computadora. Cada vez que alguien la abre, esa computadora se entera." },
      { who: "dot", text: "Es de Coloso. Los que quieren comprarnos por lo que cuesta un sofá." },
    ],
    debrief: [
      { who: "dot", mood: "alegre", text: "Mejor. Ahora sale de mi máquina, que es fea pero es nuestra." },
      { who: "dot", mood: "serio", text: "Ese enlace no se puso solo. Para cambiar la portada hay que estar dentro de la oficina." },
      { who: "dot", text: "Aquí somos cuatro gatos. Fíjate en cómo escribe cada uno." },
    ],
  },
  {
    id: "dd4", act: 1, title: "Doce ojos", concept: "querySelectorAll y forEach", giver: "wes", sandbox: "dom",
    lesson: {
      title: "Muchos a la vez",
      body: 'querySelectorAll(".foto") encuentra todas las etiquetas con la clase foto (el punto quiere decir clase) y te da una lista. Con forEach haces algo con cada una, en orden. Lo que quieras juntar va en una variable creada antes del recorrido.',
      example: 'let fotos = document.querySelectorAll(".foto");\nlet nombres = "";\nfotos.forEach((foto) => {\n  foto.classList.add("vista");\n  nombres += foto.getAttribute("alt");\n});\nconsole.log(nombres);',
    },
    task: "Hay doce imágenes de un solo punto al pie de la portada, todas de la misma clase, y cada una esconde una letra en su alt. Recórrelas con forEach: ponle a cada una la clase abierto y ve juntando las letras en una variable. Al terminar, muestra la palabra completa con console.log.",
    starter: STARTER, borrowed: [], capture: [],
    cases: PALABRAS.map((w, i) => caso(i ? "otra portada, con otra palabra" : "la portada de anoche", portada({ titular: "Faltan 8", fecha: "Domingo 7 de mayo de 1995", ojos: w }))),
    probe: '({ n: __count(".ojo"), a: __count(".ojo.abierto") })',
    check: (outs) => cada(outs, (p, o, i) => {
      const w = PALABRAS[i], n = Number(p.n), a = Number(p.a);
      if (!n) return "Las imágenes perdieron la clase ojo. Usa classList.add, que no borra las que ya tenían.";
      if (!a) return "Ningún ojo se abrió. A cada imagen hay que ponerle la clase abierto, dentro del recorrido.";
      if (a < n) return `Se abrieron ${a} de ${n}. querySelector se queda con la primera; querySelectorAll las trae todas.`;
      if (logged(o, w)) return o.logs.length > 1 ? `La palabra está, pero salió en ${o.logs.length} líneas. Deja un solo console.log, después del forEach.` : null;
      if (o.logs.length >= w.length) return "Estás mostrando letra por letra. Júntalas en una variable con += y muéstrala una vez, fuera del forEach.";
      if (o.logs.join("") === [...w].reverse().join("")) return "La palabra salió al revés: junta con letras += nueva, no nueva + letras.";
      if (i > 0 && logged(o, PALABRAS[0])) return "Escribiste la palabra a mano; en otra portada las letras son otras. Júntalas desde los alt.";
      if (!o.logs.length) return "Los ojos se abrieron. Ahora falta la palabra: junta los alt en una variable y muéstrala con console.log al final.";
      return `Salió "${o.logs.join(" ")}" y las letras de los alt, en orden, dicen otra cosa.`;
    }, "Doce ojos abiertos y una palabra que alguien dejó a la vista sin querer."),
    hints: [
      "Pasa la lupa por el pie de la página, justo debajo de la tabla: las imágenes tienen la clase ojo. Con querySelectorAll(\".ojo\") las tienes todas.",
      "Antes del forEach crea una variable con un texto vacío. Dentro: classList.add(\"abierto\") y sumar el alt con +=. Después, fuera de las llaves, el console.log.",
      'let ojos = document.querySelectorAll(".ojo");\nlet palabra = "";\nojos.forEach((ojo) => {\n  ojo.classList.add("abierto");\n  palabra += ojo.getAttribute("alt");\n});\nconsole.log(palabra);',
    ],
    briefing: [
      { who: "wes", mood: "serio", text: "Son las once y no me puedo ir. En la portada se ven tres imágenes, pero el navegador dice que cargó quince." },
      { who: "wes", mood: "sorpresa", text: "Doce miden un punto por un punto. ¿Quién pone imágenes que no se ven?" },
      { who: "dot", text: "Alguien que quiere saber cuándo miras." },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "¡Nos están mirando! Y las letras dicen… SALA DE JUNTAS." },
      { who: "dot", mood: "serio", text: "Cada ojo le avisa a alguien cuándo se abre la página y desde qué máquina. Lo de las letras es para no perder la cuenta." },
      { who: "wes", text: "¿Y qué pasa en la sala de juntas?" },
      { who: "dot", text: "De día, nada. Eso es lo que me preocupa." },
    ],
  },
  {
    id: "dd5", act: 2, title: "El cebo", concept: "Eventos: addEventListener y click", giver: "wes", sandbox: "dom",
    lesson: {
      title: "Escuchar los clics",
      body: 'Un botón no hace nada hasta que alguien lo escucha. boton.addEventListener("click", () => { ... }) guarda unas instrucciones y las corre cada vez que lo tocan. Cuidado al sumar: textContent siempre es texto; conviértelo en número con Number( ).',
      example: 'let boton = document.querySelector("#sumar");\nlet total = document.querySelector("#total");\nboton.addEventListener("click", () => {\n  total.textContent = Number(total.textContent) + 5;\n});',
    },
    task: "Haz que cada clic en el botón del plan secreto le sume 1 al número de abajo. Tiene que contar todos los clics, no solo el primero.",
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("el contador en 0", cebo("0")), caso("el contador en 41", cebo("41", "Otro plan secreto"))],
    probe: '(() => { const a = __text("#contador"); __click("#cebo"); const b = __text("#contador"); __click("#cebo"); __click("#cebo"); return { a, b, c: __text("#contador") }; })()',
    check: (outs) => cada(outs, (p, _o, i) => {
      const ini = i ? 41 : 0, a = String(p.a), b = String(p.b), c = String(p.c);
      if (a !== String(ini)) return `El contador cambió solo, antes de que nadie tocara el botón (quedó en ${a}). Lo de sumar va dentro del addEventListener.`;
      if (b === a) return 'Se tocó el botón y el contador no se movió. Falta boton.addEventListener("click", () => { ... }).';
      if (b === `${ini}1`) return i ? `Con 41, un clic dejó "411": eso es pegar textos. Usa Number( ) antes de sumar.` : 'Un clic dejó "01": eso es pegar textos. Convierte el contador con Number( ) antes de sumar.';
      if (b === "NaN") return "Salió NaN (no es un número). Se convierte el textContent del contador, no la etiqueta entera.";
      if (b !== String(ini + 1)) return i ? `El contador empezaba en ${ini} y después de un clic quedó en ${b}. Parte del número que ya está en la página.` : `Después de un clic debería decir 1 y dice ${b}.`;
      if (c !== String(ini + 3)) return `Con tres clics debería decir ${ini + 3} y dice ${c}. Lee el número de la página dentro de la función, en cada clic.`;
      return null;
    }, "El botón escucha. Ahora solo hay que esperar a que alguien no aguante las ganas."),
    hints: [
      "Con la lupa: el botón se llama cebo y el número, contador. Guarda los dos en variables.",
      'El molde es cebo.addEventListener("click", () => { ... }). Dentro, el textContent del contador pasa a ser Number(ese mismo textContent) + 1.',
      'let cebo = document.querySelector("#cebo");\nlet contador = document.querySelector("#contador");\ncebo.addEventListener("click", () => {\n  contador.textContent = Number(contador.textContent) + 1;\n});',
    ],
    briefing: [
      { who: "wes", mood: "alegre", text: "Tengo un plan. Ponemos un botón que diga «Plan secreto» y contamos cuántas veces lo tocan." },
      { who: "dot", mood: "alegre", text: "Es el peor plan que he oído en mi vida. Me encanta." },
      { who: "wes", text: "Ya hice la página. Solo le falta… todo lo de Moka." },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "¡Tres! Anoche, a las once y diez, alguien tocó el botón tres veces." },
      { who: "kraus", mood: "serio", text: "¿Qué botón? Ah. Ese. Bueno, uno fue mío. Decía «secreto»." },
      { who: "grant", mood: "alegre", text: "¿Interrumpo? Grant, vengo de parte de los inversores. Llevo dos semanas aquí. Sigan, sigan: yo solo miro." },
    ],
  },
  {
    id: "dd6", act: 2, title: "Modo noche", concept: "classList.toggle y contains", giver: "kraus", sandbox: "dom",
    lesson: {
      title: "Encender y apagar",
      body: 'classList.toggle("clase") es un interruptor: pone la clase si no está y la quita si está. classList.contains("clase") pregunta si la tiene y contesta true o false, así que sirve en un if. La página entera es document.body.',
      example: 'puerta.addEventListener("click", () => {\n  puerta.classList.toggle("abierta");\n  if (puerta.classList.contains("abierta")) {\n    cartel.textContent = "Pase";\n  } else {\n    cartel.textContent = "Toque";\n  }\n});',
    },
    task: 'Cada clic en el botón pone o quita la clase noche en document.body. Y el botón avisa de lo que hará el próximo clic: "Prender la luz" cuando está de noche y "Apagar la luz" cuando está de día.',
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("la página de día", demoNoche(false)), caso("la página que empieza de noche", demoNoche(true))],
    probe: '(() => { const e = () => [document.body.classList.contains("noche"), __text("#interruptor")]; const a = e(); __click("#interruptor"); const b = e(); __click("#interruptor"); const c = e(); __click("#interruptor"); return { a, b, c, d: e() }; })()',
    check: (outs) => cada(outs, (p, _o, i) => {
      const E = (["a", "b", "c", "d"] as const).map((k) => p[k] as [boolean, string]), ini = !!i, tx = (n: boolean) => (n ? "Prender la luz" : "Apagar la luz");
      if (E[0][0] !== ini) return "La página cambió sin que nadie tocara el botón. El toggle va dentro del addEventListener.";
      if (E[1][0] === ini) return ini ? "La página empezaba de noche y el clic no la pasó a día. toggle quita la clase si ya estaba; add, no." : 'Se tocó el botón y la página no se oscureció: document.body.classList.toggle("noche").';
      if (E[2][0] !== ini) return "El primer clic sirve, pero el segundo no lo deshace. Para ir y volver usa toggle, no add.";
      for (const k of [1, 2, 3]) if (E[k][1] !== tx(E[k][0])) return E[k][1] === tx(!E[k][0]) ? `Está ${E[k][0] ? "de noche" : "de día"} y el botón dice "${E[k][1]}". Van al revés: el botón anuncia el próximo clic, y la pregunta se hace después del toggle.` : `Después del clic número ${k}, el botón dice "${E[k][1]}" y debería decir "${tx(E[k][0])}".`;
      return null;
    }, "Clic, oscuro. Clic, claro. Y a oscuras se lee algo que de día no estaba."),
    hints: [
      "El botón se llama interruptor. Dentro del clic van dos cosas: primero el toggle en document.body, después decidir qué dice el botón.",
      'Después del toggle, un if con document.body.classList.contains("noche"): si es verdad, el botón dice "Prender la luz"; si no, "Apagar la luz".',
      'let boton = document.querySelector("#interruptor");\nboton.addEventListener("click", () => {\n  document.body.classList.toggle("noche");\n  if (document.body.classList.contains("noche")) {\n    boton.textContent = "Prender la luz";\n  } else {\n    boton.textContent = "Apagar la luz";\n  }\n});',
    ],
    briefing: [
      { who: "kraus", mood: "alegre", text: "¡La prensa escribe de noche! Quiero un botón que apague la luz de la página. ¡Clic, oscuro! ¡Clic, claro!" },
      { who: "grant", text: "Encantador. ¿Y para qué sirve, exactamente?" },
      { who: "kraus", mood: "risa", text: "¡Para que digan «oh»!" },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "«Miren la cafetera después de medianoche». ¡Tinta que solo se ve a oscuras! Moka otra vez." },
      { who: "wes", text: "Hay una cámara que apunta a la cafetera, para no hacer el viaje en vano. Es lo más útil de todo internet." },
    ],
  },
  {
    id: "dd7", act: 2, title: "Alguien escribe", concept: "El evento input y value", giver: "dot", sandbox: "dom",
    lesson: {
      title: "Mientras se escribe",
      body: 'Un recuadro de texto avisa con el evento "input" cada vez que cambia, letra por letra. Lo que tiene escrito está en .value, no en textContent. Y .length cuenta las letras de cualquier texto.',
      example: 'let campo = document.querySelector("#campo");\ncampo.addEventListener("input", () => {\n  eco.textContent = campo.value;\n  largo.textContent = campo.value.length;\n});',
    },
    task: "Cada vez que alguien escriba en el bloc, copia en el recuadro amarillo lo que hay escrito en ese momento y pon en el contador cuántas letras lleva.",
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("el bloc de la oficina", bloc()), caso("otro bloc igual", bloc("Bloc de la cafetería"))],
    probe: '(() => { const r = [[__text("#espejo"), __text("#letras")]]; for (const t of ["ho", "hola", "hola a todos", ""]) { __type("#bloc", t); r.push([__text("#espejo"), __text("#letras")]); } return { r }; })()',
    check: (outs) => cada(outs, (p) => {
      const r = p.r as [string, string][], esc = ["", "ho", "hola", "hola a todos", ""];
      if (r[1][0] === "" && r[1][1] === "0") return 'Se escribió en el bloc y no pasó nada. Revisa que escuches "input" en bloc, y que copies bloc.value: el textContent de un campo siempre está vacío.';
      for (let k = 1; k < 5; k++) {
        const [t, n] = r[k], T = esc[k];
        if (t === "undefined") return "El recuadro dice undefined. Lo escrito en un campo está en .value.";
        if (t !== T) return k === 4 ? "Al borrar todo, el recuadro se quedó con lo de antes. Copia siempre lo que haya, aunque esté vacío." : t === "" ? "El recuadro amarillo quedó vacío. Lo escrito está en bloc.value; textContent de un campo siempre está vacío." : t.length > T.length ? "El texto se va acumulando. Cada vez se reemplaza entero: espejo.textContent = bloc.value." : `Con "${T}" escrito, el recuadro dice "${t}".`;
        if (n !== String(T.length)) return n === "0" ? "El contador sigue en 0. Ponle bloc.value.length dentro del mismo evento." : n === "undefined" ? "El contador dice undefined. Las letras se cuentan así: bloc.value.length." : `Con "${T}" escrito, el contador dice ${n} y son ${T.length}.`;
      }
      return null;
    }, "Ahora se ve todo lo que se escribe, hasta lo que se borra."),
    hints: [
      "Con la lupa: el campo es bloc, el recuadro amarillo es espejo y el número es letras.",
      'bloc.addEventListener("input", () => { ... }) y dentro dos líneas: el textContent del espejo es bloc.value, y el de las letras, bloc.value.length.',
      'let bloc = document.querySelector("#bloc");\nlet espejo = document.querySelector("#espejo");\nlet letras = document.querySelector("#letras");\nbloc.addEventListener("input", () => {\n  espejo.textContent = bloc.value;\n  letras.textContent = bloc.value.length;\n});',
    ],
    briefing: [
      { who: "dot", text: "El bloc compartido. Toda la oficina escribe en el mismo campo, y lo que se borra, se pierde." },
      { who: "dot", mood: "serio", text: "Quiero ver lo que se escribe mientras se escribe. No lo que queda." },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "¡Yo no toqué nada! ¡Se escribió solo!" },
      { who: "dot", mood: "serio", text: "«Estimados». Así se le escribe a un cliente, no a un compañero." },
      { who: "dot", mood: "serio", text: "Alguien de aquí adentro le está contando la demo a Coloso." },
    ],
  },
  {
    id: "dd8", act: 2, title: "Apagón", concept: "El teclado: keydown y e.key", giver: "wes", sandbox: "dom",
    lesson: {
      title: "Escuchar el teclado",
      body: 'Las teclas avisan con el evento "keydown" en document. La función recibe un aviso con los detalles, que casi todo el mundo llama e: e.key dice qué tecla fue ("a", "Enter", "Escape"). Con un if decides qué hacer con cada una.',
      example: 'document.addEventListener("keydown", (e) => {\n  if (e.key === "Enter") {\n    luz.classList.add("encendida");\n  }\n});',
    },
    task: 'Sin luz, el ratón no responde. Haz que al pulsar la tecla m se abra la consola (quítale la clase dormida) y que al pulsar Escape se vuelva a cerrar (pónsela otra vez). Las demás teclas no deben hacer nada.',
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("la consola de moka", consola()), caso("otra consola, con más clases", consola("vieja"))],
    probe: '(() => { const e = () => document.querySelector("#consola").classList.contains("dormida"); const r = [e()]; for (const k of ["x", "m", "m", "q", "Escape", "Escape", "m"]) { __key(k); r.push(e()); } return { r, c: document.querySelector("#consola").className }; })()',
    check: (outs) => cada(outs, (p, _o, i) => {
      const r = p.r as boolean[];
      if (!r[0]) return "La consola se abrió sola, sin pulsar nada. Lo de quitar la clase va dentro del addEventListener.";
      if (!r[1]) return "Se abrió al pulsar la x. Falta el if que mira e.key: solo debe abrirse con la m.";
      if (r[2]) return 'Se pulsó la m y la consola sigue cerrada. Revisa document.addEventListener("keydown", (e) => { ... }) y que compares e.key === "m".';
      if (r[3]) return "Al pulsar la m otra vez, se cerró. Con la m siempre se abre: usa remove, no toggle.";
      if (r[4]) return "Una tecla cualquiera la cerró. Solo Escape debe cerrarla.";
      if (!r[5]) return 'Escape no la cerró. Otro if con e.key === "Escape" (con E mayúscula) y classList.add("dormida").';
      if (!r[6]) return "Pulsar Escape dos veces la volvió a abrir. Para cerrar usa add, no toggle.";
      if (r[7]) return "Después de cerrarla con Escape, la m ya no la abre.";
      if (i > 0 && !String(p.c).includes("vieja")) return "La consola perdió una de sus otras clases. Usa classList, no className.";
      return null;
    }, "La consola se abre. Del otro lado hay alguien escribiendo."),
    hints: [
      "Se escucha en document, no en un botón: las teclas son de toda la página. La consola se llama consola.",
      'document.addEventListener("keydown", (e) => { ... }) y dentro dos if: con "m", classList.remove("dormida"); con "Escape", classList.add("dormida").',
      'let consola = document.querySelector("#consola");\ndocument.addEventListener("keydown", (e) => {\n  if (e.key === "m") {\n    consola.classList.remove("dormida");\n  }\n  if (e.key === "Escape") {\n    consola.classList.add("dormida");\n  }\n});',
    ],
    briefing: [
      { who: "wes", mood: "serio", text: "¿Lena? Soy Wes, te llamo del pasillo. Se fue la luz en toda la cuadra. Tu PC tiene batería: no lo apagues." },
      { who: "wes", mood: "sorpresa", text: "Y… tu pantalla acaba de cambiar sola, ¿verdad? La veo brillar desde aquí." },
    ],
    debrief: [
      { who: "dot", text: "Hola. Moka soy yo. No hay diez ingenieros: hay diez noches." },
      { who: "dot", text: "Kraus les prometió un equipo a los inversores. El equipo somos esta taza y yo." },
      { who: "dot", mood: "alegre", text: "Te dejaba notas porque eres la única que lee las páginas en vez de mirarlas." },
      { who: "dot", mood: "serio", text: "Lo de los ojos no fui yo. Mis etiquetas van en minúsculas." },
    ],
  },
  {
    id: "dd9", act: 3, title: "La lista de visitas", concept: "createElement y append", giver: "dot", sandbox: "dom",
    lesson: {
      title: "Fabricar etiquetas",
      body: 'document.createElement("li") fabrica una etiqueta nueva, pero todavía no está en la página. Le pones su texto y la agregas a su lugar con append. Dentro de un for...of lo repites con cada dato de una lista.',
      example: 'let nombres = ["Ana", "Beto"];\nlet lista = document.querySelector("#lista");\nfor (let nombre of nombres) {\n  let punto = document.createElement("li");\n  punto.textContent = nombre;\n  lista.append(punto);\n}',
    },
    task: 'Por cada texto de entradas, crea un li, ponle ese texto y agrégalo a la lista. Las visitas de la noche interesan más: si el texto empieza por 23, ponle además la clase raro. Para saberlo: texto.startsWith("23").',
    starter: '// Ya está hecho: entradas es una lista de textos, como "23:10 tarjeta 7"\nlet entradas = document.querySelector("#registro").textContent.split(";");\nlet lista = document.querySelector("#visitas");\n\n// Escribe tu código debajo de esta línea\n',
    borrowed: [], capture: [],
    cases: PUERTA.map((d, i) => caso(i ? "otra semana" : "esta semana", registro(d))),
    probe: '({ t: [...document.querySelectorAll("#visitas li")].map((l) => l.textContent.trim()), r: [...document.querySelectorAll("#visitas li")].map((l) => l.classList.contains("raro")), sueltos: __count("li") })',
    check: (outs) => cada(outs, (p, _o, i) => {
      const t = p.t as string[], r = p.r as boolean[], E = PUERTA[i].split(";");
      if (!t.length) return Number(p.sueltos) ? "Los li quedaron fuera de la lista. Agrégalos a lista, con lista.append( )." : "La lista sigue vacía. Crear la etiqueta no basta: hay que agregarla con lista.append(etiqueta).";
      if (t.length === 1 && E.length > 1) return "Solo quedó un renglón. Crea un li nuevo dentro del for, en cada vuelta; si es siempre el mismo, solo se mueve de sitio.";
      if (t.length !== E.length) return `Salieron ${t.length} renglones y las entradas son ${E.length}.`;
      if (t.some((x) => !x)) return "Hay renglones vacíos. Dale a cada li su textContent antes de agregarlo.";
      const mal = t.findIndex((x, k) => x !== E[k]); if (mal >= 0) return `El renglón ${mal + 1} dice "${t[mal]}" y debería decir "${E[mal]}".`;
      const q = r.findIndex((x, k) => x !== E[k].startsWith("23"));
      if (q >= 0) return r.every((x) => !x) ? 'La lista está, pero nadie quedó marcado. Con un if (texto.startsWith("23")) ponle la clase raro.' : r.every((x) => x) ? "Marcaste a todos. Solo son raros los que empiezan por 23: falta el if." : `El renglón "${E[q]}" ${r[q] ? "quedó marcado y no es de noche" : "es de las once de la noche y no quedó marcado"}.`;
      return null;
    }, "La puerta ya se puede leer. Y siempre a las once y diez aparece la misma tarjeta."),
    hints: [
      "Un for...of sobre entradas. En cada vuelta: fabricar el li, darle el texto y agregarlo a lista.",
      'Antes de agregarlo, un if (texto.startsWith("23")) con renglon.classList.add("raro") dentro.',
      'let entradas = document.querySelector("#registro").textContent.split(";");\nlet lista = document.querySelector("#visitas");\n\nfor (let texto of entradas) {\n  let renglon = document.createElement("li");\n  renglon.textContent = texto;\n  if (texto.startsWith("23")) {\n    renglon.classList.add("raro");\n  }\n  lista.append(renglon);\n}',
    ],
    briefing: [
      { who: "dot", text: "La puerta de la sala de juntas anota cada entrada: la hora y la tarjeta. Así, en crudo, no hay quien lo lea." },
      { who: "dot", mood: "alegre", text: "Hazme una lista en la página. Y no la escribas a mano: anoche le enseñé a Moka a fabricar etiquetas." },
    ],
    debrief: [
      { who: "wes", mood: "sorpresa", text: "Las 23:10 otra vez. Tarjeta 7. ¿Quién tiene la tarjeta 7?" },
      { who: "dot", mood: "serio", text: "Las nuestras van del 1 al 4. Las demás son de visita." },
      { who: "wes", text: "Pues alguien la lleva colgada. Solo hay que mirar." },
    ],
  },
  {
    id: "dd10", act: 3, title: "Plaga", concept: "Delegar: e.target y remove", giver: "wes", sandbox: "dom",
    lesson: {
      title: "Un solo oyente para todos",
      body: 'Los clics suben: si tocas un botón, también se entera la caja que lo contiene. Por eso basta con escuchar a la caja, y sirve hasta para botones que aún no existen. e.target es lo que tocaron de verdad, parentElement es la caja que lo envuelve y remove() la borra.',
      example: 'mesa.addEventListener("click", (e) => {\n  if (e.target.classList.contains("romper")) {\n    e.target.parentElement.remove();\n  }\n});',
    },
    task: "Cerrar los anuncios uno por uno no sirve: salen más. Pon un solo oyente de clic en la caja que los contiene a todos. Si lo que tocaron es una equis (clase cerrar), borra el anuncio entero. Si tocaron otra cosa, no borres nada.",
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("la demo infestada", plaga()), caso("otros anuncios", plaga(["VENDA SU MODEM", "COLOSO YA GANO"]))],
    probe: '(() => { const q = document.querySelector("#pantalla"), n = () => __count(".anuncio"), r = [n()]; __click(".anuncio span"); r.push(n()); __click(".anuncio .cerrar"); r.push(n()); const a = document.createElement("div"); a.className = "anuncio tarde"; a.innerHTML = "<button class=\\"cerrar\\">X</button><span>OTRO</span>"; q.append(a); r.push(n()); __click(".tarde .cerrar"); r.push(n(), __count(".tarde"), __count("#pantalla")); return { r, x: __count(".cerrar") }; })()',
    check: (outs) => cada(outs, (p) => {
      const [a, texto, equis, mas, tarde, queda, caja] = p.r as number[];
      if (!caja) return "Se borró la pantalla entera. parentElement de la equis es su anuncio; el de otra cosa puede ser la caja de todos. Mira primero si tocaron una equis.";
      if (texto < a) return "Tocaron el texto de un anuncio, no la equis, y el anuncio se borró igual. Falta el if con e.target.classList.contains(\"cerrar\").";
      if (equis === a) return Number(p.x) < a ? "Desapareció la equis, pero el anuncio sigue ahí. Borra a su padre: e.target.parentElement.remove()." : 'Tocaron una equis y no se cerró nada. Escucha en la caja: pantalla.addEventListener("click", (e) => { ... }).';
      if (equis !== a - 1) return `Con una sola equis desaparecieron ${a - equis} anuncios. Solo debe irse el que la contiene.`;
      if (tarde === mas || queda) return "Los anuncios que ya estaban se cierran, pero uno que llegó después no. En vez de escuchar a cada botón, escucha a la caja que los contiene.";
      return null;
    }, "Un solo oyente y se cierran todos: los que están y los que vienen."),
    hints: [
      "Con la lupa: la caja de todos es pantalla. Cada anuncio tiene dentro una equis con la clase cerrar.",
      'pantalla.addEventListener("click", (e) => { ... }). Dentro, un if (e.target.classList.contains("cerrar")) y, si es verdad, e.target.parentElement.remove().',
      'let pantalla = document.querySelector("#pantalla");\npantalla.addEventListener("click", (e) => {\n  if (e.target.classList.contains("cerrar")) {\n    e.target.parentElement.remove();\n  }\n});',
    ],
    briefing: [
      { who: "wes", mood: "sorpresa", text: "¡Lena, la página de la demo! ¡Está llena de anuncios de Coloso! ¡Cierro uno y salen dos!" },
      { who: "dot", mood: "serio", text: "A mano no vas a ganar. Hay que enseñarle a la caja a cerrarlos." },
    ],
    debrief: [
      { who: "dot", mood: "serio", text: "Mira el código de esos anuncios. Mayúsculas, sin comillas. Ya conocemos esa letra." },
      { who: "wes", text: "La misma de los doce ojos. Quien sea, sabe que se le acaba el tiempo." },
    ],
  },
  {
    id: "dd11", act: 3, title: "El formulario", concept: "Formularios: submit y preventDefault", giver: "kraus", sandbox: "dom",
    lesson: {
      title: "Frenar un formulario",
      body: 'Cuando se envía, un formulario manda los datos a la dirección de su action y la página se recarga. El evento "submit" avisa justo antes, y e.preventDefault() lo frena. Después lees los campos con .value y decides tú qué pasa.',
      example: 'pedido.addEventListener("submit", (e) => {\n  e.preventDefault();\n  aviso.textContent = "Apuntado: " + plato.value;\n});',
    },
    task: 'Cuando envíen el formulario, frénalo para que no mande nada. Si el nombre está vacío, escribe en el párrafo de respuesta "Falta el nombre". Si no, escribe "Gracias, " seguido del nombre.',
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("el registro de la prensa", prensa()), caso("el registro de la radio", prensa("Registro de radio"))],
    probe: '(() => { const r = []; for (const n of ["Ana Ruiz", "", "Teo"]) { __type("#nombre", n); r.push([__submit("#prensa"), __text("#respuesta")]); } return { r }; })()',
    check: (outs) => cada(outs, (p) => {
      const r = p.r as [boolean, string][];
      if (r.every(([f, t]) => !f && !t)) return 'Se envió el formulario y tu código no se enteró. Escucha al formulario, no al botón: prensa.addEventListener("submit", (e) => { ... }).';
      if (!r[0][0] || !r[2][0]) return "El formulario se fue igual, con todos los datos. Falta e.preventDefault() al principio.";
      if (!r[1][0]) return "Con el nombre vacío el formulario se va. e.preventDefault() tiene que correr siempre, antes del if.";
      const [a, v, t] = r.map((x) => x[1]);
      if (v !== "Falta el nombre") return /^Gracias/.test(v) ? "Con el nombre vacío también da las gracias. Pregunta primero: if (nombre.value === \"\")." : `Con el nombre vacío la respuesta dice "${v}" y debería decir "Falta el nombre".`;
      if (a === "Gracias, Ana Ruiz" && t === "Gracias, Teo") return null;
      if (/undefined|object/i.test(a)) return `La respuesta dice "${a}". Lo escrito está en nombre.value.`;
      if (a === "Falta el nombre") return "Con un nombre escrito, sigue diciendo que falta. Lee nombre.value dentro del evento, no antes.";
      if (a === "Gracias,Ana Ruiz") return 'Falta el espacio después de la coma: "Gracias, ".';
      return `Con "Ana Ruiz" la respuesta dice "${a}" y debería decir "Gracias, Ana Ruiz".`;
    }, "El formulario ya no le cuenta nada a nadie."),
    hints: [
      "Con la lupa: el formulario es prensa, el campo es nombre y el párrafo vacío de abajo es respuesta. Mira también a dónde apunta su action.",
      'prensa.addEventListener("submit", (e) => { ... }). Primera línea: e.preventDefault(). Después, un if con nombre.value === "" y un else.',
      'let prensa = document.querySelector("#prensa");\nlet nombre = document.querySelector("#nombre");\nlet respuesta = document.querySelector("#respuesta");\nprensa.addEventListener("submit", (e) => {\n  e.preventDefault();\n  if (nombre.value === "") {\n    respuesta.textContent = "Falta el nombre";\n  } else {\n    respuesta.textContent = "Gracias, " + nombre.value;\n  }\n});',
    ],
    briefing: [
      { who: "kraus", mood: "serio", text: "Mañana vienen cuarenta periodistas y el formulario se traga los nombres. La lista me llega vacía." },
      { who: "kraus", text: "¿A dónde se van? Los nombres tienen que ir a alguna parte, Lena." },
    ],
    debrief: [
      { who: "dot", mood: "serio", text: "El action apunta a Coloso. Nombres, correos, todo. Saben quién viene y qué va a ver." },
      { who: "wes", mood: "serio", text: "Ya basta. La letra, la hora y la tarjeta. ¿Lo decimos?" },
    ],
  },
  {
    id: "dd12", act: 3, title: "La demo", concept: "Buscar mientras se escribe", giver: "kraus", sandbox: "dom",
    lesson: {
      title: "Todas las piezas juntas",
      body: 'Ya las tienes todas: escuchar "input", leer .value, recorrer con querySelectorAll y forEach, y encender o apagar una clase. Dos ayudas: toLowerCase() pasa un texto a minúsculas e includes("algo") dice si lo contiene. Y toggle acepta una condición: toggle("gris", true) la pone, toggle("gris", false) la quita.',
      example: 'let titulo = "Viaje a la LUNA".toLowerCase();\nconsole.log(titulo.includes("luna")); // true\ncaja.classList.toggle("vacia", total === 0);',
    },
    task: "Cada vez que escriban en el buscador, recorre los renglones de la lista: los que contengan lo escrito se quedan a la vista y a los demás se les pone la clase oculto. Da igual si escriben en mayúsculas o en minúsculas.",
    starter: STARTER, borrowed: [], capture: [],
    cases: [caso("el archivo de Nébula", buscador()), caso("otro archivo", buscador(["Acta de enero", "Plano del segundo piso", "Acta de FEBRERO"]))],
    probe: '(() => { const ver = () => [...document.querySelectorAll("#archivos li")].map((l) => !l.classList.contains("oculto")), T = [...document.querySelectorAll("#archivos li")].map((l) => l.textContent), r = {}; r.antes = ver(); for (const q of ["demo", "ACTA", "a", "coloso", "zzz", ""]) { __type("#busca", q); r[q || "vacio"] = ver(); } return { T, r }; })()',
    check: (outs) => cada(outs, (p) => {
      const T = (p.T as string[]).map((x) => x.toLowerCase()), r = p.r as Record<string, boolean[]>, debe = (q: string) => T.map((t) => t.includes(q.toLowerCase())), igual = (a: boolean[], b: boolean[]) => a.every((x, i) => x === b[i]), todos = T.map(() => true);
      if (!T.length) return "La lista perdió sus renglones. No los borres: solo ponles o quítales la clase oculto.";
      if (!igual(r.antes, todos)) return "Hay renglones ocultos antes de que nadie escriba. El recorrido va dentro del evento input.";
      if (igual(r.demo, debe("demo").map((x) => !x)) && !igual(r.demo, debe("demo"))) return "Está al revés: escondes los que sí contienen lo escrito. La clase oculto es para los que no lo contienen: pon un ! delante.";
      if (igual(r.zzz, todos)) return 'Se buscó "zzz", que no está en ningún renglón, y siguen todos a la vista. Revisa el addEventListener("input", ...) y la clase oculto.';
      for (const q of ["demo", "ACTA", "coloso"]) if (!igual(r[q], debe(q))) { const i = r[q].findIndex((x, k) => x !== debe(q)[k]); return r[q][i] ? `Se buscó "${q}" y se quedó a la vista "${(p.T as string[])[i]}", que no lo contiene.` : `Se buscó "${q}" y se escondió "${(p.T as string[])[i]}". Pasa los dos textos a minúsculas con toLowerCase() antes de comparar.`; }
      if (!igual(r.a, debe("a"))) return "Al cambiar la búsqueda, algunos no volvieron a aparecer. Hay que quitarles la clase oculto a los que ahora sí la cumplen.";
      if (!igual(r.vacio, todos)) return "Al borrar lo escrito deberían volver todos. Un texto vacío está dentro de cualquier texto, así que no hace falta un caso aparte.";
      return null;
    }, "El buscador responde letra por letra. La sala entera contiene la respiración."),
    hints: [
      "El buscador se llama busca y los renglones son los li de archivos: querySelectorAll(\"#archivos li\"). Escucha \"input\" en busca.",
      'Dentro: guarda busca.value.toLowerCase(). En el forEach, mira si el textContent del renglón, también en minúsculas, lo incluye. Con toggle("oculto", !loIncluye) queda en una línea.',
      'let busca = document.querySelector("#busca");\nlet renglones = document.querySelectorAll("#archivos li");\nbusca.addEventListener("input", () => {\n  let texto = busca.value.toLowerCase();\n  renglones.forEach((renglon) => {\n    let esta = renglon.textContent.toLowerCase().includes(texto);\n    renglon.classList.toggle("oculto", !esta);\n  });\n});',
    ],
    briefing: [
      { who: "kraus", mood: "risa", text: "¡Señoras y señores! ¡Con ustedes, páginas que cobran vida!" },
      { who: "kraus", mood: "serio", text: "Lena. El buscador no busca. Hay cuarenta personas mirando. Arréglalo ya. Y sonríe." },
      { who: "dot", mood: "alegre", text: "Respira. Ya sabes todas las piezas. Solo falta ponerlas juntas." },
    ],
    debrief: [
      { who: "kraus", mood: "sorpresa", text: "«Entrega para Coloso. Tarjeta 7». ¿Tarjeta…? ¡Grant!" },
      { who: "grant", mood: "serio", text: "Esto… puede ser un error del programa." },
      { who: "dot", mood: "alegre", text: "No. El programa funciona perfecto. Lo probó ella." },
    ],
  },
];

export const CONTENT: StoryContent = {
  intro: [
    { who: "narrador", text: "California, mayo de 1995. Las páginas de internet son papel: se leen, y ya." },
    { who: "narrador", text: "Una empresa muy pequeña prometió que iban a cobrar vida. Le quedan diez días." },
  ],
  acts: [
    { n: 1, title: "Papel quieto", date: "Viernes 5 de mayo de 1995", opening: [] },
    { n: 2, title: "Alguien toca", date: "Lunes 8 de mayo de 1995", opening: [{ who: "wes", text: "Lunes. Técnicamente no nos hemos ido desde el viernes." }] },
    { n: 3, title: "La demo", date: "Viernes 12 de mayo de 1995", opening: [{ who: "dot", text: "Volvió la luz. Quedan tres días, y ahora somos tres los que sabemos que no somos diez." }] },
  ],
  missions,
  ending: [
    { who: "kraus", mood: "serio", text: "La prensa quiere dos cosas. Una, hablar con mis diez ingenieros." },
    { who: "kraus", text: "Les dije la verdad. Que es una, que se llama Dot, y que le debo diez noches de sueño." },
    { who: "dot", mood: "sorpresa", text: "¿Y la otra?" },
    { who: "kraus", mood: "alegre", text: "¡El nombre! «Moka» no vende. Java está de moda. ¿Y si le ponemos JavaScript?" },
    { who: "dot", mood: "serio", text: "No se parece en nada a Java." },
    { who: "kraus", mood: "risa", text: "¡Por eso mismo! Nadie los va a confundir jamás." },
  ],
};
