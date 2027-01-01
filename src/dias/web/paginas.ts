// Las páginas de la intranet de Nébula, mayo de 1995. Solo texto: las usan el Worker que corrige, las pruebas y el navegador del PC.
// Cada mano escribe el HTML a su manera, y esa letra es una pista: moka va en minúsculas, con comillas y dos espacios;
// el espía, en MAYÚSCULAS, sin comillas y sin cerrar los párrafos; Wes vive en <font>; lo de Kraus lo hizo un asistente.

const BASE = `body { background: #c0c0c0; color: #000; font: 18px/1.35 "Times New Roman", Times, serif; margin: 14px }
h1 { font-size: 31px; margin: 6px 0 }
h2 { font-size: 21px; margin: 12px 0 4px }
a { color: #0000ee }
table { border: 2px outset #fff }
td { border: 1px inset #999; padding: 4px 8px; vertical-align: top }
button, input, textarea { font: 16px Arial, sans-serif }`;

const pagina = (titulo: string, css: string, cuerpo: string, body = "") =>
  `<html>\n<head>\n<title>${titulo}</title>\n<style>\n${BASE}${css ? `\n${css.trim()}` : ""}\n</style>\n</head>\n<body${body}>\n${cuerpo.trim()}\n</body>\n</html>`;

export interface Portada { titular?: string; fecha?: string; logo?: [string, string]; nota?: string; claseNota?: string; ojos?: string; visitas?: string }
/** La portada de la intranet, que va cambiando con los días. */
export const portada = (o: Portada = {}) => pagina("Nébula: la casa por dentro",
  `.letra-chica { font-size: 15px }
.fantasma { color: #c0c0c0 }
.aviso { background: #ffffcc; border: 2px dashed #e00000; padding: 6px }${o.ojos ? "\n.ojo { display: inline-block }\n.abierto { width: 40px; height: 32px }" : ""}`,
  `<center>
  <img id="logo" src="${o.logo?.[0] ?? "imagenes/nebula.gif"}" alt="${o.logo?.[1] ?? "Logo de Nébula"}" width="256" height="96">
  <h1 id="titular">${o.titular ?? "Página de Prueba"}</h1>
  <i>${o.fecha ?? "Viernes 5 de mayo de 1995"}</i>
</center>
<hr>
<table width="100%">
  <tr>
    <td width="36%">
      <b>La gente</b><br>
      <a href="kraus.html">El jefe</a><br>
      <a href="wes.html">Diseño</a><br>
      <a href="dot.html">Servidores</a><br>
      <a href="cafetera.html">La cafetera</a> <img src="imagenes/nuevo.gif" alt="nuevo">
    </td>
    <td>
      <b>Novedades</b>
      <p>El baño del segundo piso ya no suena.</p>${o.nota ? `
      <p id="nota" class="${o.claseNota ?? "letra-chica fantasma"}">${o.nota}</p>` : ""}
      <p>Se busca dueño del yogur de la nevera. Se mueve.</p>
    </td>
  </tr>
</table>${o.ojos ? `\n${[...o.ojos].map((l) => `<IMG CLASS=ojo SRC=ojo.gif ALT=${l} WIDTH=1 HEIGHT=1>`).join("\n")}\n` : ""}
<p class="pie"><img src="imagenes/obras.gif" alt="en obras"> Visitas: <b>${o.visitas ?? "000012"}</b></p>`);

/** El botón trampa. Lo hizo Wes: se nota. */
export const cebo = (n = "0", nombre = "Plan secreto de Nébula") => pagina("Carpeta interna", `body { background: #ffe9a8 }`,
  `<center>
<font face="Comic Sans MS" color="#b000b0" size="6">CARPETA INTERNA</font><br>
<font color="#ff0000"><b>NO TOCAR NADA DE AQUI</b></font>
<br><br>
<button id="cebo"><font face="Comic Sans MS" size="4">${nombre}</font></button>
<br><br>
<font face="Arial">Veces que alguien tocó el botón: <b id="contador">${n}</b></font>
</center>
<hr>
<font size="3">superTitulo2_final_AHORASI.html, hecho por wes</font>`);

/** La página de la demo, con su interruptor y la tinta que solo se ve a oscuras. */
export const demoNoche = (noche = false, oculto = "miren la cafetera después de medianoche.  -- moka") => pagina("Demo, versión 1",
  `body { background: #ffffff }
.noche { background: #101040; color: #ffd800 }
.noche a { color: #8fe0cf }
.fosforo { color: #ffffff }
.noche .fosforo { color: #66ff99 }`,
  `<center>
<h1>Páginas que cobran vida</h1>
<p>Nébula 2.0. El 15 de mayo lo verán.</p>
<p><button id="interruptor">${noche ? "Prender la luz" : "Apagar la luz"}</button></p>
<p class="fosforo">${oculto}</p>
<hr>
<p><a href="portada.html">Volver a la portada</a></p>
</center>`, noche ? ' class="noche"' : "");

/** El bloc que comparten todos los de la oficina. */
export const bloc = (titulo = "Bloc compartido") => pagina(titulo,
  `#espejo { background: #ffffcc; border: 2px inset #fff; min-height: 64px; padding: 8px; font-size: 24px }
#bloc { width: 94% }`,
  `<h2>${titulo}</h2>
<p>Lo que escribas aquí lo ve toda la oficina.</p>
<input id="bloc" value="" placeholder="escribe algo">
<h2>Se está escribiendo:</h2>
<p id="espejo"></p>
<p>Letras: <b id="letras">0</b></p>`);

/** La consola de moka: la que se abre en pleno apagón. */
export const consola = (extra = "") => pagina("moka 0.4",
  `body { background: #000000; color: #66ff99; font: 18px "Courier New", monospace }
.dormida { display: none }
#consola { border: 1px solid #66ff99; padding: 10px }`,
  `<p>nebula, modo de batería. el ratón no responde.</p>
<p>moka 0.4:  pulsa m para abrir,  Escape para cerrar.</p>
<div id="consola" class="${extra ? `${extra} ` : ""}dormida">
  <p>hola.  pensé que no ibas a llegar.</p>
</div>`);

/** El registro de la puerta de la sala de juntas. */
export const registro = (datos: string) => pagina("Puerta de la sala de juntas",
  `#registro { font: 15px "Courier New", monospace; background: #fff; padding: 6px; border: 2px inset #fff }
#visitas { font: 18px "Courier New", monospace }
.raro { color: #e00000; font-weight: bold }`,
  `<h2>Puerta de la sala de juntas</h2>
<p>En crudo:</p>
<p id="registro">${datos}</p>
<p>En limpio:</p>
<ul id="visitas">
</ul>`);

const ANUNCIOS = ["COLOSO COMPRA TU IDEA", "GANE UN FAX", "PAGINAS QUIETAS: MAS SEGURAS", "USTED ES EL VISITANTE 1.000.000"];
/** La demo llena de anuncios. Los escribió el espía. */
export const plaga = (textos = ANUNCIOS) => pagina("Demo, versión 2",
  `body { background: #ffffff }
#pantalla { position: relative; min-height: 380px }
.anuncio { background: #ffd800; border: 3px outset #fff; padding: 8px 10px; margin: 8px 0; font: bold 17px Arial, sans-serif }
.cerrar { float: right }`,
  `<h1>Páginas que cobran vida</h1>
<div id="pantalla">
${textos.map((t) => `<DIV CLASS=anuncio><BUTTON CLASS=cerrar>X</BUTTON><SPAN>${t}</SPAN></DIV>`).join("\n")}
</div>`);

/** El formulario de la prensa: pregunta quién viene y se lo cuenta a quien no debe. */
export const prensa = (titulo = "Registro de prensa") => pagina(titulo,
  `#respuesta { font-size: 22px; min-height: 30px }`,
  `<H2>${titulo}</H2>
<P>Demo de Nébula, lunes 15 de mayo, 10:00.
<FORM ID=prensa ACTION=http://www.coloso.com/recibe>
	<P>Nombre: <INPUT ID=nombre SIZE=22>
	<INPUT TYPE=submit VALUE=Registrarme>
</FORM>
<P ID=respuesta></P>`);

export const ARCHIVOS = ["Fotos del picnic de 1994", "Demo: guion de la presentación", "Entrega para Coloso, 15 de mayo: la demo completa. Tarjeta 7", "Menú de la cafetería", "Lista de la prensa", "Recibo de diez sillas para diez ingenieros", "Canción del karaoke de Wes", "Carta a los inversores"];
/** El archivo que se busca delante de la prensa. */
export const buscador = (archivos = ARCHIVOS) => pagina("Archivo de Nébula",
  `body { background: #ffffff }
#busca { width: 70%; font-size: 20px }
.oculto { display: none }
li { margin: 5px 0; font-size: 18px }`,
  `<h1>Archivo de Nébula</h1>
<p>Buscar: <input id="busca" value=""></p>
<ul id="archivos">
${archivos.map((a) => `  <li>${a}</li>`).join("\n")}
</ul>`);

// ---------------------------------------------------------------- páginas por las que se puede pasear
export const kraus = () => pagina("El jefe", `body { background: #ffffff }`,
  `<!-- Página hecha por el asistente del Sr. Kraus. Revisada por el Sr. Kraus. Revisada otra vez. -->
<h1 align="center">Barnaby Kraus</h1>
<p align="center"><i>Fundador, presidente, visionario y dueño del microondas</i></p>
<hr>
<table align="center">
  <tr><td><b>Empresas fundadas</b></td><td>4</td></tr>
  <tr><td><b>Empresas que siguen abiertas</b></td><td>1 (esta)</td></tr>
  <tr><td><b>Ingenieros a su cargo</b></td><td>10 (diez)</td></tr>
  <tr><td><b>Frase favorita</b></td><td>"El fin de semana es un concepto"</td></tr>
</table>
<p align="center"><img src="imagenes/premio.gif" alt="premio"><br>Premio al Mejor Apretón de Manos, feria de Las Vegas, 1993</p>
<p align="center"><a href="portada.html">Volver</a></p>`);
export const wes = () => pagina("~*~ LA PAGINA DE WES ~*~", `body { background: #101040; color: #ffffff }\na { color: #ffd800 }`,
  `<center>
<font face="Comic Sans MS" color="#ff66cc" size="6">~*~ WES ~*~</font><br>
<font color="#66ff99" size="4">diseñador / DJ / casi dentista</font><br><br>
<img src="imagenes/fuego.gif"><img src="imagenes/fuego.gif"><font color="#ffd800" size="5"> EN OBRAS </font><img src="imagenes/fuego.gif"><img src="imagenes/fuego.gif"><br>
<img src="imagenes/obras.gif">
<br><br>
<font color="#ffffff">Mi color de pelo esta semana: <b>pregunta mejor mañana</b></font>
<br><br>
<font color="#66ff99">LIBRO DE VISITAS</font><br>
<font size="3">"linda pagina hijo" -- mamá<br>"quita el fuego" -- D.<br>"linda pagina hijo" -- mamá, otra vez</font>
<br><br>
<a href="portada.html"><font color="#ffd800">volver a lo aburrido</font></a>
</center>`);
export const dot = () => pagina("servidores", `body { background: #ffffff }`,
  `<!-- ojo:  si lees esto, ya eres de las mías. -->
<p id="aviso">servidores.</p>
<p id="horario">horario:  sí.</p>
<p>si algo falla, no fui yo.  si algo funciona, tampoco.</p>
<p>la taza roja es mía.  ya sé que está rota.  por eso sé que es la mía.</p>
<!-- ojo:  la cafetera se llena sola a las 00:14.  o eso cree kraus. -->
<p><a href="portada.html">volver</a></p>`);
export const cafetera = (texto = "Ahora mismo: medio llena") => pagina("La cafetera", `body { background: #000000; color: #c0c0c0 }\na { color: #8fe0cf }`,
  `<center>
<h2>La cafetera, en directo</h2>
<p id="camara"></p>
<p id="estado">${texto}</p>
<p>Recarga la página para ver si hay café sin levantarte.</p>
<p><a href="portada.html">Volver</a></p>
</center>`);
/** La casa de Coloso: la misma letra que los anuncios. */
export const coloso = () => pagina("COLOSO", `body { background: #ffffff }`,
  `<CENTER>
<H1>COLOSO</H1>
<P><B>PAGINAS QUIETAS DESDE 1991</B>
<HR WIDTH=60%>
<P>UNA PAGINA QUE SE MUEVE ES UNA PAGINA QUE SE ROMPE.
<P>PROXIMAMENTE: EL 15 DE MAYO, UNA GRAN NOTICIA.
<P><A HREF=portada.html>SALIR</A>
</CENTER>`);
/** El informe que Grant mandó adjunto. */
export const informe = () => pagina("INFORME", `body { background: #ffffff }`,
  `<H2>INFORME DE VISITA</H2>
<P>Estimados:
<P>La empresa va bien. El jefe sonríe mucho. Hay diez sillas de ingeniero y ninguna está gastada.
<TABLE WIDTH=90%>
<TR><TD>Empleados vistos<TD>4
<TR><TD>Hora de salida del consultor<TD>18:00
</TABLE>
<P>Atentamente, G. HOLLIS`);
export const noHay = (u: string) => pagina("404", "", `<h1>404</h1>
<p>No hay ninguna página en <b>${u.replace(/[<>&]/g, "")}</b>.</p>
<p>Si buscabas algo, alguien ya lo apagó.</p>
<p><a href="portada.html">Volver a la portada</a></p>`);
/** La página vacía de la jugadora. */
export const MIA = { html: `<h1 id="titulo">Mi página</h1>\n<p id="texto">Hola, internet.</p>\n<button id="boton">Tócame</button>`, moka: `let boton = document.querySelector("#boton");\nlet titulo = document.querySelector("#titulo");\n\nboton.addEventListener("click", () => {\n  titulo.textContent = "Funciona";\n  document.body.style.background = "gold";\n});` };
export const mia = (html: string) => pagina("Mi página", `body { background: #ffffff }`, html);
