// El botón de cuenta de la barra: sin sesión, "Entrar"; con sesión, el avatar de Clerk y tu perfil.
import { conSesion, entrar, getClerk, hasAccounts } from "../shared/auth";

const hueco = document.querySelector<HTMLElement>("#cuenta");
function boton(): void { hueco!.innerHTML = `<button class="enter" type="button">Entrar</button>`; const b = hueco!.querySelector(".enter") as HTMLButtonElement; b.onclick = async () => { b.disabled = true; b.textContent = "Abriendo..."; await entrar({ forceRedirectUrl: "/perfil/" }); b.disabled = false; b.textContent = "Entrar"; void sigue(); }; }
async function pinta(): Promise<void> {
  if (!hueco || !hasAccounts()) return;
  if (!conSesion()) return boton();
  const clerk = await getClerk(); if (!clerk) return;
  if (clerk.isSignedIn) { hueco.innerHTML = `<a class="me" href="/perfil/">Mi perfil</a><span id="avatar"></span>`; clerk.mountUserButton(hueco.querySelector("#avatar") as HTMLDivElement, { afterSignOutUrl: "/" } as never); } else boton();
}
/** Con la cuenta ya cargada, la barra cambia sola al entrar o salir. */
let oye = false; async function sigue(): Promise<void> { if (oye) return; oye = true; const clerk = await getClerk(); let antes = clerk?.isSignedIn; clerk?.addListener(() => { if (clerk.isSignedIn !== antes) { antes = clerk.isSignedIn; void pinta(); } }); }
void pinta().then(() => { if (hasAccounts() && conSesion()) void sigue(); });
