// Los programas que la impresora soltó a tiras («ordenar»). Van antes de escribir uno parecido.

export interface Revuelto { /** Qué hace el programa y qué debe imprimir. */ q: string; lineas: string[]; /** Cómo salen de la impresora. */ mezcla: number[]; bien: string }
/** Antes de escribir uno parecido, se ordena uno entero: el mismo esqueleto con otros datos. */
export const REVUELTOS: Record<string, Revuelto> = {
  m7: {
    q: "La impresora soltó este programa de Ruth a tiras. Guarda en `largas` las visitas de más de 30 minutos y tiene que imprimir `[49,47]`. Ponlas en orden.",
    lineas: ["let minutos = [12, 49, 3, 47];", "let largas = [];", "for (let i = 0; i < minutos.length; i++) {", "  if (minutos[i] > 30) {", "    largas.push(minutos[i]);", "  }", "}", "console.log(largas);"],
    mezcla: [4, 7, 2, 0, 6, 3, 1, 5],
    bien: "Lista vacía, bucle, pregunta y `push`. Con las horas de madrugada es el mismo esqueleto.",
  },
  m18: {
    q: "Otra vez la impresora. Este programa fabrica avisos: le das un nombre y te devuelve una función que solo pide la hora. Tiene que imprimir `hunter entra a las 02:51`.",
    lineas: ["function crearAviso(nombre) {", "  return (hora) => {", '    return nombre + " entra a las " + hora;', "  };", "}", 'const avisar = crearAviso("hunter");', 'console.log(avisar("02:51"));'],
    mezcla: [6, 2, 4, 0, 5, 1, 3],
    bien: "La función de dentro recuerda el nombre. Tu filtro hará lo mismo con la palabra.",
  },
  m28: {
    q: "Kessler lo imprimió para leerlo en el tren y se le cayó. Pregunta a cada nodo, uno tras otro, y cuenta cuántos siguen abiertos. Tiene que imprimir `1`.",
    lineas: ["async function contar(lista) {", "  let abiertos = 0;", "  for (const nodo of lista) {", "    const r = await preguntarNodo(nodo);", "    if (r.activo) abiertos = abiertos + 1;", "  }", "  return abiertos;", "}", 'contar(["LBL", "Bremen"]).then((n) => console.log(n));'],
    mezcla: [4, 8, 6, 2, 0, 7, 3, 1, 5],
    bien: "Primero se pregunta y se espera, después se mira la respuesta. En la tuya guardas nombres en vez de contarlos.",
  },
};
