// Qué contesta Sam: tres tiras de papel. Números, flechas o ratón. Las otras dos se caen; la elegida se queda mientras la dice.
import { snd } from "../audio/sound";
import { el, esc, wait } from "./ui";

export async function elige(opciones: string[], auto: boolean, habla: (on: boolean) => void): Promise<number> {
  const box = el("elige", opciones.map((t, i) => `<button style="--i:${i}"><kbd>${i + 1}</kbd><span>${esc(t)}</span></button>`).join("")), bs = [...box.querySelectorAll("button")]; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Qué contesta Sam"); snd.papel();
  // medio segundo de gracia: quien venía pasando líneas con la barra no contesta sin querer
  let abierto = false, listo!: (i: number) => void; const fin = new Promise<number>((ok) => (listo = ok)), toma = (i: number) => { if (abierto && bs[i]) { abierto = false; listo(i); } };
  const tecla = (e: KeyboardEvent) => {
    const n = +e.key - 1, i = bs.indexOf(document.activeElement as HTMLButtonElement), d = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (n >= 0 && n < bs.length) { e.preventDefault(); toma(n); } else if (d) { e.preventDefault(); snd.pulso(); bs[(i + d + bs.length) % bs.length].focus(); } else if ((e.key === " " || e.key === "Enter") && (e.repeat || !abierto || i < 0)) { e.preventDefault(); if (abierto && i < 0) bs[0].focus(); }
  };
  addEventListener("keydown", tecla, true); bs.forEach((b, i) => { b.onclick = () => toma(i); b.onmouseenter = () => abierto && b.focus({ preventScroll: true }); });
  await wait(auto ? 60 : 480); abierto = true; bs[0].focus({ preventScroll: true }); if (auto) setTimeout(() => toma(0), 250);
  const i = await fin; removeEventListener("keydown", tecla, true); snd.chincheta(); bs.forEach((b, n) => { b.disabled = true; b.classList.add(n === i ? "dicha" : "cae"); });
  const n = opciones[i].length; habla(true); for (let k = 0; k < n; k += 3) { snd.voz("sam"); await wait(auto ? 4 : 46); } habla(false); await wait(auto ? 40 : 380); box.classList.add("fuera"); await wait(auto ? 30 : 160); box.remove(); return i;
}
