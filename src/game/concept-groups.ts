// Grupos de conceptos: las 78 misiones tienen cada una su concepto, pero la tarjeta de
// "concepto nuevo" solo sale cuando se estrena un grupo (3 a 6 veces por historia).
// El orden de GROUPS es el de los iconos en tools/art/concept_icons.py.

export interface ConceptGroup {
  key: string;
  title: string;
  /** Una línea que explica la idea, para la tarjeta y el álbum. */
  line: string;
}

export const GROUPS: ConceptGroup[] = [
  { key: "variables", title: "Variables", line: "Cajas con nombre donde guardas un valor para usarlo después." },
  { key: "textos", title: "Textos", line: "Cortar, buscar, pegar y transformar letras y palabras." },
  { key: "decisiones", title: "Decisiones", line: "if y else: el programa toma un camino u otro según una condición." },
  { key: "bucles", title: "Bucles", line: "Repetir algo muchas veces sin escribirlo muchas veces." },
  { key: "arrays", title: "Listas", line: "Muchos valores en fila, cada uno con su posición desde 0." },
  { key: "funciones", title: "Funciones", line: "Una máquina con nombre: recibe datos y devuelve un resultado." },
  { key: "objetos", title: "Objetos", line: "Fichas con propiedades: nombre, valor, y todo lo que haga falta." },
  { key: "metodos", title: "Filtrar y transformar", line: "filter, map, sort y compañía: trabajar con listas enteras de una vez." },
  { key: "closures", title: "Closures", line: "Funciones que recuerdan lo que había a su alrededor cuando nacieron." },
  { key: "clases", title: "Clases", line: "El molde para fabricar objetos que se parecen." },
  { key: "async", title: "Esperar", line: "Promesas y await: hacer algo cuando llegue la respuesta." },
  { key: "errores", title: "Errores y pruebas", line: "try, catch y throw: atrapar lo que falla y comprobar que todo funciona." },
  { key: "fechas", title: "Fechas y números", line: "Días, meses, años y cifras con el formato justo." },
  { key: "pagina", title: "Leer la página", line: "querySelector: encontrar y cambiar lo que se ve en pantalla." },
  { key: "eventos", title: "Eventos", line: "Reaccionar a clics, teclas y formularios." },
  { key: "crear", title: "Crear elementos", line: "Fabricar partes nuevas de la página y quitarlas." },
  { key: "consultas", title: "Consultas", line: "SELECT y WHERE: pedirle a la base de datos justo lo que buscas." },
  { key: "agregados", title: "Contar y sumar", line: "COUNT, SUM, GROUP BY: resumir miles de filas en unas pocas." },
  { key: "join", title: "Unir tablas", line: "JOIN: cruzar dos tablas por lo que tienen en común." },
  { key: "algoritmos", title: "Fuerza bruta", line: "Probar todas las posibilidades hasta dar con la buena." },
];

/** Grupo de cada misión, por id. */
export const MISSION_GROUP: Record<string, string> = {
  // 75 Centavos
  m1: "variables", m2: "variables", m3: "textos", m4: "decisiones", m5: "bucles",
  m6: "arrays", m7: "bucles", m8: "funciones", m9: "funciones", m10: "funciones",
  m11: "objetos", m12: "objetos", m13: "metodos", m14: "metodos", m15: "metodos",
  m16: "closures", m17: "closures", m18: "closures", m19: "closures", m20: "closures",
  m21: "clases", m22: "clases", m23: "clases", m24: "clases", m25: "clases",
  m26: "async", m27: "async", m28: "async", m29: "errores", m30: "async",
  // Diez días
  dd1: "pagina", dd2: "pagina", dd3: "pagina", dd4: "pagina", dd5: "eventos", dd6: "eventos",
  dd7: "eventos", dd8: "eventos", dd9: "crear", dd10: "crear", dd11: "eventos", dd12: "crear",
  // La consulta
  lc1: "consultas", lc2: "consultas", lc3: "consultas", lc4: "consultas", lc5: "consultas", lc6: "agregados",
  lc7: "agregados", lc8: "agregados", lc9: "join", lc10: "join", lc11: "consultas", lc12: "join",
  // Código Cuervo
  cc1: "textos", cc2: "textos", cc3: "textos", cc4: "textos", cc5: "objetos", cc6: "objetos",
  cc7: "objetos", cc8: "arrays", cc9: "arrays", cc10: "funciones", cc11: "algoritmos", cc12: "algoritmos",
  // Medianoche
  mn1: "textos", mn2: "decisiones", mn3: "textos", mn4: "fechas", mn5: "decisiones", mn6: "arrays",
  mn7: "fechas", mn8: "fechas", mn9: "errores", mn10: "errores", mn11: "metodos", mn12: "fechas",
};

export function groupOf(missionId: string): ConceptGroup | null {
  const key = MISSION_GROUP[missionId];
  return GROUPS.find((g) => g.key === key) ?? null;
}

export function iconIndex(key: string): number {
  return Math.max(0, GROUPS.findIndex((g) => g.key === key));
}

/** Grupos ya vistos con las primeras `done` misiones (para partidas guardadas antes de los grupos). */
export function groupsUpTo(missionIds: string[], done: number): string[] {
  const out: string[] = [];
  for (const id of missionIds.slice(0, done)) {
    const g = MISSION_GROUP[id];
    if (g && !out.includes(g)) out.push(g);
  }
  return out;
}
