// Privacidad: enseña lo que de verdad hay guardado en este navegador y deja borrarlo.
import "@fontsource/bungee/latin-400.css";
import "@fontsource-variable/gabarito/wght.css";
import "../landing/cuenta";
import { apagadoPorElNavegador, cuenta, ponConteo } from "../shared/conteo";
import { inventario, nuestras } from "./guardado";

const caja = document.querySelector<HTMLElement>("#guardado")!;
function pinta(borrado = false): void {
  const cosas = inventario(localStorage);
  caja.innerHTML = cosas.length
    ? `<p><b>Ahora mismo hay esto en tu navegador:</b></p><ul class="cosas">${cosas.map((c) => `<li>${c.que}<span>${c.peso}</span></li>`).join("")}</ul><div><button type="button" class="borra">Borrar todo lo de este navegador</button></div>`
    : `<p><b>${borrado ? "Listo. En este navegador ya no queda nada nuestro." : "Ahora mismo no hay nada guardado en tu navegador."}</b></p>`;
}
caja.addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest("button"); if (!b) return;
  if (b.matches(".borra")) b.parentElement!.innerHTML = `<p>Vas a perder las partidas que no estén en una cuenta. ¿Las borramos?</p><button type="button" class="si">Sí, borrar</button><button type="button" class="no">Mejor no</button>`;
  else if (b.matches(".si")) { for (const k of nuestras(localStorage)) localStorage.removeItem(k); pinta(true); } else pinta();
});
pinta();

// el interruptor del conteo; si el navegador ya pide que no, se dice y no hay nada que apagar
const marca = document.querySelector<HTMLInputElement>("#conteo")!;
marca.checked = cuenta();
if (apagadoPorElNavegador()) { marca.disabled = true; marca.nextElementSibling!.textContent = "Tu navegador pide que no te rastreen: no te contamos"; }
marca.onchange = () => { ponConteo(marca.checked); pinta(); };
