// El banco de «El caso del día»: programas cortos con una sola línea culpable. Van de lunes (fácil) a domingo (difícil).
export interface Caso { nivel: number; titulo: string; historia: string; codigo: string; /** línea culpable, desde 1 */ culpable: number; /** cómo debía ser; vacío si la línea sobra */ arreglo: string; porque: string; /** otras líneas que también se pueden acusar con razón */ otras?: [number, string][] }
const c = (nivel: number, titulo: string, historia: string, culpable: number, arreglo: string, porque: string, codigo: string, otras?: [number, string][]): Caso => ({ nivel, titulo, historia, culpable, arreglo, porque, codigo: codigo.trim(), otras });

export const CASOS: Caso[] = [
  // ---------------------------------------------------------------- lunes: guardar y hacer cuentas
  c(1, "La propina", "Una cuenta de 50 con 5 de propina salió carísima.", 1, `let cuenta = 50;`, "Entre comillas, 50 es un texto. A un texto no se le suma: se le pega lo que venga al lado, y 50 con 5 queda 505.", `
let cuenta = "50";
let propina = 5;
let total = cuenta + propina;
console.log(total);`, [[3, `let total = Number(cuenta) + propina;`]]),
  c(1, "La camisa en rebaja", "La camisa tenía 20 de rebaja y terminó costando más.", 3, `precio = precio - rebaja;`, "Una rebaja se resta. La línea 3 la estaba sumando.", `
let precio = 80;
let rebaja = 20;
precio = precio + rebaja;
console.log(precio);`),
  c(1, "La torta de Ana", "Ana cumple un año más hoy, pero la torta dice la edad de ayer.", 2, `edad = edad + 1;`, "La línea 2 hizo la suma y no la guardó en ninguna parte. Una cuenta que no se guarda se pierde.", `
let edad = 29;
edad + 1;
let texto = "Feliz cumpleaños " + edad;
console.log(texto);`),
  c(1, "El pan de doce", "Doce porciones para cuatro amigos, y a cada uno le tocó una miga.", 3, `let cadaUno = porciones / amigos;`, "La división estaba al revés: repartía los amigos entre las porciones.", `
let porciones = 12;
let amigos = 4;
let cadaUno = amigos / porciones;
console.log(cadaUno);`),
  c(1, "El cartel sin aire", "El cartel de bienvenida salió con las palabras pegadas.", 3, `let saludo = "Hola " + nombre;`, "Al pegar textos no aparece ningún espacio solo. Hay que escribirlo dentro de las comillas.", `
let nombre = "Marta";
let ciudad = "Cali";
let saludo = "Hola" + nombre;
console.log(saludo + " de " + ciudad);`),
  c(1, "Cambio de apartamento", "Ana y Luis cambiaron de apartamento y los dos terminaron en el 502.", 5, `luis = antes;`, "Cuando le toca a Luis, el apartamento de Ana ya cambió. El número viejo estaba guardado en antes y nadie lo usó.", `
let ana = 301;
let luis = 502;
let antes = ana;
ana = luis;
luis = ana;
console.log(ana, luis);`),
  c(1, "El taxímetro", "Ocho kilómetros a 3 cada uno, más 10 de arranque. El taxista pidió 54.", 3, `let total = km * 3 + arranque;`, "El paréntesis metió el arranque dentro de la multiplicación, y se cobró tres veces.", `
let km = 8;
let arranque = 10;
let total = (km + arranque) * 3;
console.log(total);`),
  c(1, "Receta para seis", "La receta era para dos. La pasaron a seis y los huevos dejaron de ser un número.", 3, `huevos = huevos * veces;`, "Con comillas, \"veces\" es la palabra y no la variable. Un número por una palabra da NaN: no es un número.", `
let huevos = 3;
let veces = 6 / 2;
huevos = huevos * "veces";
console.log(huevos);`),
  // ---------------------------------------------------------------- martes: decidir
  c(2, "La puerta del bar", "Dejaron entrar a una persona de 15 años.", 3, `if (edad >= 18) {`, "La pregunta era si tenía más de 8. Faltó un 1 delante, y quince pasa de sobra.", `
let edad = 15;
let entra = false;
if (edad > 8) {
  entra = true;
}
console.log(entra);`),
  c(2, "Cien justos", "El envío es gratis desde 100. Esta compra es de 100 justos y se lo cobraron.", 3, `if (compra >= 100) {`, "Con > hay que pasarse de 100. Para que 100 justos también cuente, se usa >=.", `
let compra = 100;
let envio = 12;
if (compra > 100) {
  envio = 0;
}
console.log(compra + envio);`),
  c(2, "El paraguas", "Llueve a cántaros y el programa dice que dejes el paraguas en casa.", 3, `if (llueve) {`, "llueve vale true, sin comillas. La línea 3 lo compara con el texto \"true\", que es otra cosa.", `
let llueve = true;
let consejo = "Deja el paraguas";
if (llueve === "true") {
  consejo = "Lleva el paraguas";
}
console.log(consejo);`),
  c(2, "El despertador", "Es domingo y el despertador sonó a las seis.", 2, `if (dia === "lunes") {`, "Un solo = no pregunta: guarda. La línea 2 convirtió el domingo en lunes.", `
let dia = "domingo";
if (dia = "lunes") {
  console.log("Suena a las 6");
} else {
  console.log("Hoy se duerme");
}`),
  c(2, "El boletín", "Sacó 95 puntos y en el boletín aparece una B.", 4, `else if (puntos >= 80) nota = "B";`, "La A sí se puso, pero la línea 4 volvió a preguntar: 95 también es más de 80, y la cambió por una B.", `
let puntos = 95;
let nota = "C";
if (puntos >= 90) nota = "A";
if (puntos >= 80) nota = "B";
console.log(nota);`),
  c(2, "El semáforo", "El semáforo está en rojo y los carros siguieron pasando.", 3, `if (luz === "Rojo") {`, "Para la máquina, Rojo y rojo son palabras distintas. Una mayúscula basta para que no se reconozcan.", `
let luz = "Rojo";
let accion = "seguir";
if (luz === "rojo") {
  accion = "parar";
}
console.log(accion);`, [[1, `let luz = "rojo";`]]),
  c(2, "El cajero generoso", "Tenía 150, pidió 200 y el cajero se los entregó.", 3, `if (saldo >= retiro) {`, "El cajero solo preguntó si había algo de dinero, no si alcanzaba para el retiro.", `
let saldo = 150;
let retiro = 200;
if (saldo > 0) {
  saldo = saldo - retiro;
}
console.log(saldo);`),
  c(2, "La entrada de la abuela", "Menores de 5 y mayores de 65 entran gratis. A la abuela, de 70, le cobraron.", 3, `if (edad < 5 || edad > 65) {`, "Con && tenía que ser menor de 5 y mayor de 65 a la vez, y eso no existe. Hacía falta || , que significa «o».", `
let edad = 70;
let precio = 20;
if (edad < 5 && edad > 65) {
  precio = 0;
}
console.log(precio);`),
  // ---------------------------------------------------------------- miércoles: repetir
  c(3, "El quinto piso", "El edificio tiene 5 pisos y el cartero nunca llega al último.", 2, `for (let piso = 1; piso <= 5; piso++) {`, "Con piso < 5 la vuelta del 5 no ocurre. Para incluirlo se usa <=.", `
let visitados = 0;
for (let piso = 1; piso < 5; piso++) {
  visitados++;
}
console.log(visitados);`),
  c(3, "La alcancía", "Guardó 10 cada semana durante cuatro semanas. En la alcancía hay 10.", 3, `  ahorro = ahorro + 10;`, "Cada vuelta tiraba lo que había y dejaba 10 nuevos. Para acumular hay que sumar a lo que ya estaba.", `
let ahorro = 0;
for (let semana = 1; semana <= 4; semana++) {
  ahorro = 10;
}
console.log(ahorro);`),
  c(3, "Despegue adelantado", "El cohete salió cuando la cuenta iba en 2.", 2, `for (let n = 3; n >= 1; n--) {`, "La condición n > 1 corta justo antes del 1. Con >= la cuenta llega hasta el final.", `
let cuenta = "";
for (let n = 3; n > 1; n--) {
  cuenta = cuenta + n + " ";
}
console.log(cuenta + "Despegue");`),
  c(3, "Solo los pares", "Había que sumar los pares del 1 al 6. La suma no es 12.", 3, `  if (n % 2 === 0) {`, "El resto de dividir entre 2 es 0 en los pares y 1 en los impares. Estaba sumando los otros.", `
let suma = 0;
for (let n = 1; n <= 6; n++) {
  if (n % 2 === 1) {
    suma = suma + n;
  }
}
console.log(suma);`),
  c(3, "El eco", "El eco debía repetir tres veces. Repitió una de más.", 3, `while (veces < 3) {`, "veces empieza en 0, así que 0, 1, 2 y 3 son cuatro vueltas. Con < se queda en tres.", `
let eco = "";
let veces = 0;
while (veces <= 3) {
  eco = eco + "hola ";
  veces++;
}
console.log(eco.trim());`, [[2, `let veces = 1;`]]),
  c(3, "Siete por cuatro", "Calculó 7 por 4 a punta de sumas y le salió 35.", 1, `let total = 0;`, "Arrancó con un 7 puesto y luego sumó cuatro más. Las sumas empiezan en 0.", `
let total = 7;
for (let i = 1; i <= 4; i++) {
  total = total + 7;
}
console.log(total);`, [[2, `for (let i = 1; i < 4; i++) {`]]),
  c(3, "Todo por cero", "Multiplicó 1, 2, 3, 4 y 5. El resultado fue cero.", 1, `let resultado = 1;`, "Cualquier cosa por 0 es 0, desde la primera vuelta. Una multiplicación empieza en 1.", `
let resultado = 0;
for (let n = 1; n <= 5; n++) {
  resultado = resultado * n;
}
console.log(resultado);`),
  c(3, "La ronda del vigilante", "Tenía que revisar las puertas 2, 4, 6 y 8. Revisó una que no existe.", 2, `for (let puerta = 2; puerta <= 8; puerta += 2) {`, "Empezaba en la puerta 0 y paraba antes de la 8. El principio y el final de un bucle se revisan siempre.", `
let revisadas = [];
for (let puerta = 0; puerta < 8; puerta += 2) {
  revisadas.push(puerta);
}
console.log(revisadas.join(", "));`),
  // ---------------------------------------------------------------- jueves: listas
  c(4, "El primero de la fila", "Nora llegó primero, pero llamaron a Pedro.", 2, `let turno = fila[0];`, "Las listas se cuentan desde 0: el primero es fila[0] y fila[1] es el segundo.", `
let fila = ["Nora", "Pedro", "Inés"];
let turno = fila[1];
fila.push("Tomás");
console.log("Pase, " + turno);`),
  c(4, "Falta alguien", "Falta el último invitado, y el programa no sabe quién es.", 2, `let ultimo = invitados[invitados.length - 1];`, "Hay tres invitados, pero sus lugares son 0, 1 y 2. El último está en length - 1.", `
let invitados = ["Ana", "Beto", "Caro"];
let ultimo = invitados[invitados.length];
console.log("Falta " + ultimo);`),
  c(4, "El más alto", "Buscaban al más alto del equipo y eligieron al más bajo.", 4, `  if (a > mayor) {`, "El signo estaba al revés: cambiaba de elegido cada vez que encontraba a alguien más bajo.", `
let alturas = [171, 180, 162];
let mayor = alturas[0];
for (let a of alturas) {
  if (a < mayor) {
    mayor = a;
  }
}
console.log(mayor);`),
  c(4, "Un promedio imposible", "Tres notas de 4, y el promedio da 6.", 6, `console.log(suma / notas.length);`, "Dividía siempre entre 2, pero las notas son tres. notas.length sabe cuántas hay.", `
let notas = [4, 4, 4];
let suma = 0;
for (let n of notas) {
  suma = suma + n;
}
console.log(suma / 2);`),
  c(4, "La lista del mercado", "Borró la leche de la lista y lo que desapareció fue el pan.", 3, `lista.splice(donde, 1);`, "donde ya es el lugar exacto de la leche. Al restarle 1 borraba la de al lado.", `
let lista = ["pan", "leche", "queso"];
let donde = lista.indexOf("leche");
lista.splice(donde - 1, 1);
console.log(lista.join(", "));`),
  c(4, "Nada es caro", "Hay dos productos de más de 50 y el filtro no encuentra ninguno.", 3, `  return p > 50;`, "Con llaves, la función tiene que devolver la respuesta con return. Sin eso, a todos les contesta que no.", `
let precios = [20, 80, 55, 10];
let caros = precios.filter((p) => {
  p > 50;
});
console.log(caros.length);`),
  c(4, "Precios dobles", "Duplicaron todos los precios y la lista quedó igual.", 2, `precios = precios.map((p) => p * 2);`, "map no cambia la lista: entrega una nueva. Nadie la guardó y se perdió.", `
let precios = [10, 20, 30];
precios.map((p) => p * 2);
console.log(precios.join(", "));`),
  c(4, "El pasaporte", "El pasaporte está en la maleta y el programa jura que no.", 4, `  if (cosa === "pasaporte") lleva = true;`, "Lo encontró, pero siguió buscando: el libro no es un pasaporte, y borró la respuesta con un false.", `
let maleta = ["ropa", "pasaporte", "libro"];
let lleva = false;
for (let cosa of maleta) {
  lleva = cosa === "pasaporte";
}
console.log(lleva);`),
  // ---------------------------------------------------------------- viernes: funciones
  c(5, "La función callada", "La suma se hizo, pero nadie se enteró.", 2, `  return a + b;`, "Una función que no usa return trabaja y se queda callada: lo que entrega es undefined.", `
function sumar(a, b) {
  a + b;
}
let total = sumar(2, 3);
console.log(total);`),
  c(5, "El vuelto", "Pagó 50 por algo de 35 y quedó debiendo.", 6, `console.log(vuelto(pago, precio));`, "La función espera primero el pago y después el precio. Se los dieron en el otro orden.", `
function vuelto(pago, precio) {
  return pago - precio;
}
let precio = 35;
let pago = 50;
console.log(vuelto(precio, pago));`),
  c(5, "La camisa roja", "Hay una camisa roja en la lista y el programa dice que no.", 4, ``, "La línea 4 se rendía al ver la primera camisa que no era roja. Para decir que no, hay que mirarlas todas.", `
function hayRojo(colores) {
  for (let c of colores) {
    if (c === "rojo") return true;
    else return false;
  }
  return false;
}
console.log(hayRojo(["azul", "rojo"]));`),
  c(5, "Siempre Ana", "Llegue quien llegue, el portero saluda a Ana.", 3, `  return "Hola, " + quien;`, "El nombre que llega está en quien. La función lo ignoró y usó la variable de afuera.", `
let nombre = "Ana";
function saludar(quien) {
  return "Hola, " + nombre;
}
console.log(saludar("Beto"));`),
  c(5, "El doble de cuatro", "El doble de 4 no es 16.", 2, `  return n * 2;`, "n por n es el cuadrado. El doble es n por 2. Con el 2 dan lo mismo, y por eso nadie lo había notado.", `
function doble(n) {
  return n * n;
}
let resultado = doble(4);
console.log(resultado);`),
  c(5, "El termómetro", "El agua hierve a 212 grados Fahrenheit, que son 100 Celsius. Este termómetro no está de acuerdo.", 2, `  return (f - 32) * 5 / 9;`, "Sin paréntesis, primero se multiplica y se divide, y al final se resta. Había que restar antes.", `
function aCelsius(f) {
  return f - 32 * 5 / 9;
}
let agua = aCelsius(212);
console.log(agua);`),
  c(5, "Lo de siempre", "Si no dice cuántos, la casa sirve un café. Hoy no le sirvieron nada.", 1, `function pedir(cuantos = 1) {`, "El valor que va en el paréntesis se usa cuando no mandan nada. Estaba en 0.", `
function pedir(cuantos = 0) {
  return cuantos + " café";
}
let pedido = pedir();
console.log(pedido);`),
  c(5, "El precio que no sube", "Subieron el precio a 15 y en la caja siguen cobrando 10.", 3, `  precio = 15;`, "Con let, la función creó otra variable con el mismo nombre, que desapareció al terminar. La de afuera nunca se enteró.", `
let precio = 10;
function subir() {
  let precio = 15;
}
subir();
console.log(precio);`),
  // ---------------------------------------------------------------- sábado: fichas y textos
  c(6, "Las vidas del gato", "Michi perdió una vida y el contador sigue en 7.", 2, `gato.vidas = gato.vidas - 1;`, "Escribió vida en lugar de vidas. En vez de quejarse, la máquina le creó una propiedad nueva.", `
let gato = { nombre: "Michi", vidas: 7 };
gato.vida = gato.vidas - 1;
console.log(gato.vidas);`),
  c(6, "El espacio de Ana", "Ana escribió bien su correo, pero se le fue un espacio al principio y no la dejan entrar.", 3, `let igual = escrito.trim() === guardado;`, "Un espacio también es una letra para la máquina. trim() quita los de los bordes antes de comparar.", `
let escrito = " ana@correo.com";
let guardado = "ana@correo.com";
let igual = escrito === guardado;
console.log(igual);`),
  c(6, "El queso sin precio", "El queso sí está en la carta, pero en la caja no le encuentran precio.", 3, `let cuesta = precios[pedido];`, "Con punto busca algo que se llame pedido. Con corchetes busca lo que pedido tiene adentro: queso.", `
let precios = { pan: 2, queso: 9 };
let pedido = "queso";
let cuesta = precios.pedido;
console.log(cuesta);`),
  c(6, "Las iniciales", "Gabriel Mora firma GM. La máquina firmó otra cosa.", 3, `let iniciales = nombre[0] + apellido[0];`, "La primera letra de una palabra está en el lugar 0, también en el apellido.", `
let nombre = "Gabriel";
let apellido = "Mora";
let iniciales = nombre[0] + apellido[1];
console.log(iniciales);`),
  c(6, "El carrito", "Tres panes de 5 y un queso de 10 no suman 15.", 6, `for (let p of carrito) total += p.precio * p.cantidad;`, "Sumó un precio por producto, sin mirar cuántos llevaba de cada uno.", `
let carrito = [
  { precio: 5, cantidad: 3 },
  { precio: 10, cantidad: 1 },
];
let total = 0;
for (let p of carrito) total += p.precio;
console.log(total);`),
  c(6, "La carrera", "Gana el menor tiempo. Le dieron la medalla al que tardó 100 segundos.", 2, `tiempos.sort((a, b) => a - b);`, "sort ordena como en el diccionario: 100 va antes que 80 porque empieza por 1. Para números hay que decirle cómo comparar.", `
let tiempos = [9, 80, 100];
tiempos.sort();
console.log("Ganó el de " + tiempos[0]);`),
  c(6, "Roma al revés", "La palabra roma al revés es amor, y salió algo más adelante.", 3, `for (let i = palabra.length - 1; i >= 0; i--) {`, "roma tiene 4 letras, en los lugares 0 a 3. Empezó en el 4, donde no hay nada.", `
let palabra = "roma";
let alReves = "";
for (let i = palabra.length; i >= 0; i--) {
  alReves += palabra[i];
}
console.log(alReves);`),
  c(6, "Las vocales de Ana", "«Ana come» tiene cuatro vocales. El programa contó tres.", 4, `  if ("aeiou".includes(letra.toLowerCase())) vocales++;`, "La A de Ana es mayúscula y no estaba en la lista de minúsculas. Se pasa a minúscula antes de preguntar.", `
let texto = "Ana come";
let vocales = 0;
for (let letra of texto) {
  if ("aeiou".includes(letra)) vocales++;
}
console.log(vocales);`),
  // ---------------------------------------------------------------- domingo: las que engañan a cualquiera
  c(7, "La copia que no era", "Guardó una copia de la lista antes de cambiarla. La copia también cambió.", 2, `let copia = [...lista];`, "Con = no se copia la lista: se le pone un segundo nombre a la misma. Los tres puntos sí crean una aparte.", `
let lista = [1, 2, 3];
let copia = lista;
lista.push(4);
console.log(copia.length);`),
  c(7, "Tres décimas", "Una décima más dos décimas son tres décimas. La máquina dice que no.", 3, `let justo = Math.abs(a + b - 0.3) < 0.001;`, "La máquina guarda los decimales con un error diminuto: 0.1 + 0.2 da 0.30000000000000004. Se pregunta si están muy cerca.", `
let a = 0.1;
let b = 0.2;
let justo = a + b === 0.3;
console.log(justo);`),
  c(7, "Cero a cero", "El partido va 0 a 0 y el marcador dice que no hay datos.", 2, `let texto = goles ?? "sin datos";`, "|| cambia cualquier valor que parezca vacío, y 0 lo parece. ?? solo actúa cuando de verdad no hay nada.", `
let goles = 0;
let texto = goles || "sin datos";
console.log(texto);`),
  c(7, "La primera de la fila", "Inés es la primera de la fila y el programa dice que no está.", 3, `if (lugar !== -1) {`, "indexOf contestó 0: está de primera. Pero en una pregunta el 0 cuenta como no. Lo que avisa que falta es -1.", `
let fila = ["Inés", "Raúl"];
let lugar = fila.indexOf("Inés");
if (lugar) {
  console.log("Está en la fila");
} else {
  console.log("No está");
}`),
  c(7, "Ventas raras", "Dos ventas, de 5 y de 7. El total salió con letras.", 2, `let total = ventas.reduce((s, x) => s + x.v, 0);`, "Sin decirle dónde empezar, reduce arranca con la primera venta entera, que es un objeto. El 0 del final es el punto de partida.", `
let ventas = [{ v: 5 }, { v: 7 }];
let total = ventas.reduce((s, x) => s + x.v);
console.log(total);`),
  c(7, "El cero que se escapó", "Borró todos los ceros de la lista. Quedó uno.", 2, `for (let i = datos.length - 1; i >= 0; i--) {`, "Al borrar uno, los demás se corren un lugar y el siguiente se salta la revisión. Recorriendo de atrás hacia adelante no pasa.", `
let datos = [0, 0, 5];
for (let i = 0; i < datos.length; i++) {
  if (datos[i] === 0) datos.splice(i, 1);
}
console.log(datos.join(", "));`, [[3, `  if (datos[i] === 0) datos.splice(i--, 1);`]]),
  c(7, "Diez contra nueve", "Ana hizo 10 puntos y Beto 9. Ganó Beto.", 3, `let gana = Number(ana) > Number(beto) ? "Ana" : "Beto";`, "Los puntos llegaron como texto, y los textos se comparan letra por letra: el 1 de 10 va antes que el 9.", `
let ana = "10";
let beto = "9";
let gana = ana > beto ? "Ana" : "Beto";
console.log(gana);`, [[1, `let ana = 10;`], [2, `let beto = 9;`]]),
  c(7, "Lo que sobra", "Tres amigos pagan 100 entre todos, 33 cada uno. ¿Por qué sobran 67?", 4, `let sobra = cuenta - cada * amigos;`, "Solo descontó lo que puso un amigo. Los otros dos también pagaron.", `
let cuenta = 100;
let amigos = 3;
let cada = Math.floor(cuenta / amigos);
let sobra = cuenta - cada;
console.log(sobra);`),
];
