// En un teléfono el juego no se puede jugar (se mueve con teclado y se programa escribiendo):
// en vez de dejar un escenario cortado, se dice claro y se ofrece guardar el enlace.
import { desdeTelefono } from "./conteo";

const KEY = "eternal.mobile-ok";
const idDe = (titulo: string) => titulo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-");

export function isPhoneLike(): boolean {
  const coarse = matchMedia("(pointer: coarse)").matches && !matchMedia("(any-pointer: fine)").matches;
  return coarse || Math.min(window.innerWidth, window.innerHeight) < 500;
}

export function mountMobileGate(title: string): void {
  if (!isPhoneLike() || sessionStorage.getItem(KEY)) return;
  desdeTelefono(idDe(title));
  const box = document.createElement("div");
  box.className = "mobile-gate";
  box.innerHTML = `
    <div class="mg-card">
      <small>ETERNAL GAMES</small>
      <h1>${title}</h1>
      <p>Este juego se juega en un computador: te mueves con el teclado y programas escribiendo código de verdad.</p>
      <p>Guárdate el enlace y ábrelo cuando estés frente a uno.</p>
      <button class="mg-copy" type="button">Copiar el enlace</button>
      <a class="mg-home" href="/">Ver las historias</a>
      <button class="mg-anyway" type="button">Tengo teclado: jugar igual</button>
    </div>`;
  document.body.append(box);
  document.documentElement.classList.add("gated");
  const copy = box.querySelector(".mg-copy") as HTMLButtonElement;
  copy.onclick = async () => {
    const url = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        copy.textContent = "Enlace copiado";
      }
    } catch {
      copy.textContent = url;
    }
  };
  (box.querySelector(".mg-anyway") as HTMLButtonElement).onclick = () => {
    sessionStorage.setItem(KEY, "1");
    box.remove();
    document.documentElement.classList.remove("gated");
    window.dispatchEvent(new Event("resize"));
  };
}
