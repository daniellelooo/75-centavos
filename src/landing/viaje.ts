// El premio de quien encuentra las cinco tazas: siempre fue la misma. Una estampilla por parada, con el dibujo de cada juego.
const PARADAS: [anio: number, lugar: string, valor: string, texto: string, alt: string][] = [
  [1942, "Inglaterra", "2 ½ d", "Se le cayó a un profesor en un refugio, con los aviones encima. En vez de botarla, la giró y siguió bebiendo. En marzo se la regaló a Iris, que le escribió su nombre debajo.", "La taza roja recortada en papel, recién golpeada"],
  [1971, "En un avión", "11 ¢", "Iris la olvidó en un vuelo. Nora, la azafata, la guardó y le pintó unas alas. Una noche de lluvia le sirvió café en ella a un pasajero muy callado, que también bebió por el otro lado.", "La taza roja dibujada con tinta, en la mano del pasajero"],
  [1986, "Berkeley", "75 ¢", "Las alas se borraron de tanto lavarla. Nadie sabe cómo llegó al estante de un laboratorio: Sam buscaba otra cosa, leyó lo que decía debajo y se la quedó.", "La taza roja de juguete, en un estante"],
  [1995, "Mountain View", "32 ¢", "Sam se mudó e hizo una venta de garaje. Dot la compró por 75 centavos y se la dio a Lena: nadie roba una taza rota.", "La taza roja de caricatura, en la mano de Dot"],
  [1999, "Bogotá", "$ 1.000", "La empresa de Lena quebró y vendieron todo por cajas. En una que llegó a un banco venía la taza. Don Wilson la probó y se la pasó a Camilo a la medianoche.", "La taza roja hecha con pocos polígonos"],
];
export const viaje = () => `<section class="viaje" aria-labelledby="viaje-t"><i class="fragil" aria-hidden="true">Frágil</i><h2 id="viaje-t">El viaje de la taza</h2><p>Encontraste cinco tazas. Siempre fue la misma.</p>
  <ol>${PARADAS.map(([a, l, v, t, alt], i) => `<li class="v${i}"><figure class="sello"><img src="/img/taza/${a}.webp" width="480" height="560" alt="${alt}" loading="lazy" /><figcaption><b>${l}</b><span>${v}</span></figcaption></figure><div><h3>${a}</h3><p>${t}</p></div></li>`).join("")}</ol>
  <p class="tuya"><b>Ahora la tienes tú.</b> Se bebe por el otro lado.</p></section>`;
