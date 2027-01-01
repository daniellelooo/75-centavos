// El botón de cuenta de la barra: sin sesión, "Entrar"; con sesión, el avatar de Clerk y tu perfil.
import { entrar, getClerk, hasAccounts } from "../shared/auth";

const hueco = document.querySelector<HTMLElement>("#cuenta");
async function pinta(): Promise<void> {
  if (!hueco || !hasAccounts()) return;
  const clerk = await getClerk(); if (!clerk) return;
  if (clerk.isSignedIn) { hueco.innerHTML = `<a class="me" href="/perfil/">Mi perfil</a><span id="avatar"></span>`; clerk.mountUserButton(hueco.querySelector("#avatar") as HTMLDivElement, { afterSignOutUrl: "/" } as never); }
  else { hueco.innerHTML = `<button class="enter" type="button">Entrar</button>`; (hueco.querySelector(".enter") as HTMLButtonElement).onclick = () => void entrar({ forceRedirectUrl: "/perfil/" }); }
}
void (async () => { await pinta(); const clerk = await getClerk(); let antes = clerk?.isSignedIn; clerk?.addListener(() => { if (clerk.isSignedIn !== antes) { antes = clerk.isSignedIn; void pinta(); } }); })();
