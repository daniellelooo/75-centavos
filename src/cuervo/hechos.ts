// Lo que se va apuntando. Al final, con esto se descarta a cada uno.
export const HECHOS = {
  reloj: { corto: "las once y siete", texto: "El Cuervo transmite siempre a las once y siete. A esa hora, el reloj de la biblioteca, que va atrasado, da las once." },
  tiro: { corto: "el tiro de la chimenea", texto: "Por el tiro de la chimenea, lo que suena en la biblioteca se oye arriba, en el palomar." },
  palomas: { corto: "las palomas y la llave", texto: "Desde diciembre, las palomas se despiertan a las once y no ponen huevos. También falta la llave de repuesto del palomar." },
  hale: { corto: "Hale, la noche del pudín", texto: "La noche del pudín, cuando el reloj dio las once, Hale estaba con Iris. El Cuervo transmitió a esa misma hora." },
  tilly: { corto: "Tilly, a las once", texto: "Tilly copió al Cuervo delante de Iris, letra a letra. Nadie transmite y copia a la vez." },
  abney: { corto: "la señora Abney, en la escalera", texto: "La señora Abney baja del palomar antes de las once. Iris vio su sombra en la escalera." },
  penrose: { corto: "Penrose y su tetera", texto: "A las once, Penrose estaba abajo, discutiendo con la tetera." },
  gorra: { corto: "una gorra a las once", texto: "A las once en punto, alguien con gorra y un papel bajo el brazo subía hacia el tejado. En la casa hay dos gorras." },
  lapiz: { corto: "el lápiz azul", texto: "Una nota sin firma recomendó a Iris. Estaba escrita con lápiz azul." },
  diario: { corto: "la primera columna", texto: "La clave del día es la primera columna del crucigrama. El periódico lo lleva a toda Inglaterra." },
} as const;
export type Hecho = keyof typeof HECHOS;
