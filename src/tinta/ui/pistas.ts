// Lo que se apunta en la libreta de Nora, con sus palabras.
export const CLUES: Record<string, string> = {
  cartel: "En la pared, las rutas de la aerolínea. Regalo de la casa.",
  clip: "La corbata del 18C no lleva nudo. Lleva un *clip*.",
  taza: "Mi taza tiene un desconchón. Se bebe por el *otro* lado.",
  ruiz: "Otro pasajero pagó igual que él: *Ruiz*.",
  nudo: "Halston llevó uniforme veinte años. Nunca aprendió a hacerse el *nudo*.",
  sueldo: "No es un ladrón con prisa. Es alguien con *otro sueldo*.",
  ruta: "Portland, Boise, Reno, Sacramento. La ruta de los *martes*.",
  hueco: "En el archivo falta una tarjeta: la *0042*.",
  huellas: "Huellas mojadas. Un pie se *arrastra*. Al lado, un punto redondo.",
  llave: "Ni un arañazo en la cerradura. Entraron con *llave*. Hay cuatro.",
  silla: "Tres sillas vacías aquella noche: Grady, Halston y Ruiz.",
  celo: "La 0042 ha vuelto con un agujero *tapado*. Ahora dice Denver.",
};
export const clueText = (id: string) => CLUES[id] ?? id;
