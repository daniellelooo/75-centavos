// Medianoche. En un teléfono primero se avisa y no se carga nada del mundo; en un computador arranca la consola.
import "@fontsource/play/400.css"; import "@fontsource/play/700.css"; import "@fontsource/goldman/400.css"; import "@fontsource/goldman/700.css"; import "@fontsource/share-tech-mono"; import "@fontsource/vt323";
import "./ui/ui.css";
import { mountMobileGate } from "../shared/mobile-gate";
import { viste } from "./ui/piel";

viste(); mountMobileGate("Medianoche");
const aviso = document.querySelector(".mobile-gate"), arranca = () => void import("./juego/arranque").then((m) => m.arranca());
if (!aviso) arranca(); else new MutationObserver((_, o) => { if (aviso.isConnected) return; o.disconnect(); arranca(); }).observe(document.body, { childList: true });
