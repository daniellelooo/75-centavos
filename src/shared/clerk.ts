// Clerk entero (medio mega): se baja aparte, solo cuando hay sesión o cuando alguien quiere entrar. Ver auth.ts.
import "@fontsource-variable/gabarito/wght.css";
import { Clerk } from "@clerk/clerk-js";
import { esES } from "@clerk/localizations";

/** La ventana de entrar, con la marca: tarjeta crema, tinta morada y botón amarillo. */
const appearance = {
  variables: {
    colorPrimary: "#ffcc1a", colorPrimaryForeground: "#1c1038", colorBackground: "#fff8ec", colorForeground: "#1c1038", colorMutedForeground: "#5b4f78", colorMuted: "#ffefd2", colorInput: "#ffffff", colorInputForeground: "#1c1038", colorNeutral: "#1c1038", colorBorder: "#1c1038", colorRing: "#ff5a3c", colorDanger: "#c8321a",
    colorModalBackdrop: "rgba(28, 16, 56, 0.72)", borderRadius: "14px", fontSize: "16px", fontFamily: '"Gabarito Variable", system-ui, sans-serif', fontFamilyButtons: '"Gabarito Variable", system-ui, sans-serif',
  },
  // el amarillo de la marca no se lee como texto sobre crema
  elements: { footerActionLink: { color: "#1c1038", fontWeight: 700, textDecoration: "underline" }, formFieldAction: { color: "#1c1038" }, formResendCodeLink: { color: "#1c1038" } },
};

/** Textos propios: el nombre de la colección en vez del nombre técnico del recurso. */
const localization = {
  ...esES,
  // tuteo en todo el modal (esES mezcla usted y tú)
  formFieldInputPlaceholder__emailAddress: "Escribe tu correo",
  formFieldInputPlaceholder__emailAddress_username: "Escribe tu correo o tu usuario",
  formFieldInputPlaceholder__password: "Escribe tu contraseña",
  formFieldInputPlaceholder__firstName: "Tu nombre",
  formFieldInputPlaceholder__lastName: "Tu apellido",
  formFieldInputPlaceholder__backupCode: "Escribe tu código de respaldo",
  signIn: {
    ...esES.signIn,
    start: {
      ...esES.signIn?.start,
      title: "Entrar a Eternal Games",
      subtitle: "Guarda tu partida en la nube y sigue desde cualquier computador.",
      actionLink: "Regístrate",
    },
  },
  signUp: {
    ...esES.signUp,
    start: { ...esES.signUp?.start, title: "Crear tu cuenta", subtitle: "Gratis. Tu partida queda guardada en la nube." },
  },
};

export async function carga(clave: string): Promise<Clerk> {
  const domain = atob(clave.split("_")[2]).slice(0, -1);
  await new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = `https://${domain}/npm/@clerk/ui@1/dist/ui.browser.js`; s.async = true; s.crossOrigin = "anonymous";
    s.onload = () => resolve(); s.onerror = () => reject(new Error("no cargó la interfaz de Clerk")); document.head.appendChild(s);
  });
  const clerk = new Clerk(clave);
  await clerk.load({ ui: { ClerkUI: (window as unknown as { __internal_ClerkUICtor: unknown }).__internal_ClerkUICtor }, localization, appearance, telemetry: false } as Parameters<Clerk["load"]>[0]);
  return clerk;
}
