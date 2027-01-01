// Cuenta de Eternal Games con Clerk: Google o correo. Jugar sin cuenta sigue
// siendo posible; la cuenta sirve para guardar en la nube y tener perfil.
import type { Clerk } from "@clerk/clerk-js";
import { AVISO_CUPO } from "./cupo";

const KEY = import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY as string | undefined;
let loading: Promise<Clerk | null> | null = null;

/** Hay cuentas configuradas en este despliegue. */
export const hasAccounts = () => !!KEY;

/** ¿Este navegador ya entró? Clerk deja la marca en una cookie (0 es sin sesión) y vuelve de Google con la suya en la dirección. */
export const conSesion = () => /(?:^|;\s*)__client_uat[^=]*=(?!0(?:;|$))/.test(document.cookie) || /__clerk|sso-callback/.test(location.href);

/** Carga Clerk una sola vez. Sin clave configurada, no hay cuentas. */
export function getClerk(): Promise<Clerk | null> {
  if (!KEY) return Promise.resolve(null);
  loading ??= import("./clerk").then((m) => m.carga(KEY)).catch((e) => { console.warn(e); loading = null; return null; });
  return loading;
}

/** La cuenta, solo si este navegador ya entró: quien llega por primera vez no baja medio mega para nada. */
export const siHaySesion = () => (conSesion() ? getClerk() : Promise.resolve(null));

/** ¿Se pueden crear cuentas nuevas? Ante cualquier fallo, se asume que sí. */
async function cupoLlenoAhora(): Promise<boolean> {
  try {
    const r = await fetch("/api/cupo");
    if (!r.ok) return false;
    return (await r.json()).lleno === true;
  } catch {
    return false;
  }
}

/**
 * Abre la ventana para entrar. Si ya no caben cuentas nuevas, antes avisa que se
 * puede jugar sin sesión (el progreso queda en el navegador) y deja entrar a quien
 * ya tiene cuenta.
 */
export async function entrar(opts: Record<string, unknown> = {}): Promise<void> {
  const clerk = await getClerk();
  if (!clerk) return;
  if (clerk.isSignedIn) { const a = opts.forceRedirectUrl; if (typeof a === "string" && a !== location.href) location.assign(a); else location.reload(); return; }
  if (!(await cupoLlenoAhora())) {
    clerk.openSignIn(opts as never);
    return;
  }
  if (await avisoCupo()) clerk.openSignIn(opts as never);
}

/** Aviso con la marca. Resuelve true si la persona ya tiene cuenta. */
function avisoCupo(): Promise<boolean> {
  return new Promise((resolve) => {
    const d = document.createElement("dialog");
    d.className = "aviso-cupo";
    d.innerHTML = `
      <style>
        .aviso-cupo { max-width: 460px; padding: 28px 30px; border: 0; border-radius: 22px; box-shadow: 0 8px 0 #1c1038;
          background: #fff8ec; color: #1c1038; font-family: "Gabarito Variable", system-ui, sans-serif; }
        .aviso-cupo::backdrop { background: rgba(28, 16, 56, 0.72); }
        .aviso-cupo h2 { margin: 0 0 12px; font-size: 26px; font-weight: 800; }
        .aviso-cupo p { margin: 0 0 22px; font-size: 18px; line-height: 1.45; }
        .aviso-cupo .botones { display: flex; gap: 12px; flex-wrap: wrap; }
        .aviso-cupo button { font: inherit; font-size: 17px; font-weight: 700; padding: 11px 18px; cursor: pointer; border-radius: 12px; color: #1c1038; }
        .aviso-cupo .seguir { background: #ffcc1a; border: 2px solid #1c1038; }
        .aviso-cupo .entrar { background: transparent; border: 2px solid #1c1038; }
      </style>
      <h2></h2><p></p>
      <div class="botones"><button class="seguir" type="button"></button><button class="entrar" type="button"></button></div>`;
    (d.querySelector("h2") as HTMLElement).textContent = AVISO_CUPO.titulo;
    (d.querySelector("p") as HTMLElement).textContent = AVISO_CUPO.texto;
    const seguir = d.querySelector(".seguir") as HTMLButtonElement;
    const yaTengo = d.querySelector(".entrar") as HTMLButtonElement;
    seguir.textContent = AVISO_CUPO.seguir;
    yaTengo.textContent = AVISO_CUPO.entrar;
    let respuesta = false;
    seguir.onclick = () => d.close();
    yaTengo.onclick = () => { respuesta = true; d.close(); };
    d.addEventListener("close", () => { d.remove(); resolve(respuesta); });
    document.body.appendChild(d);
    d.showModal();
  });
}

/** Token de sesión para las funciones del servidor (o null sin sesión). */
export async function token(): Promise<string | null> {
  const clerk = await getClerk();
  return (await clerk?.session?.getToken()) ?? null;
}

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const t = await token();
  const r = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(t ? { Authorization: `Bearer ${t}` } : {}), ...(init.headers ?? {}) },
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(body.error ?? `error ${r.status}`), { status: r.status });
  return body as T;
}

export interface Perfil {
  alias: string;
  nombre: string;
  publico: boolean;
}
