import "@fontsource/besley/latin-500.css";
import "@fontsource/besley/latin-500-italic.css";
import "@fontsource/besley/latin-600.css";
import "@fontsource/besley/latin-800.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "./style.css";
import { initCloud } from "../game/cloud";
import "../game/playtime";
import { mountMobileGate } from "../shared/mobile-gate";
import { run } from "./game/director";
import { TEST } from "./game/progress";

// las texturas se pintan con estas letras: hay que esperarlas
await Promise.all(["800 40px Besley", "600 20px Besley", "500 20px Besley", "italic 500 20px Besley", '600 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"'].map((f) => document.fonts.load(f).catch(() => [])));
if (!TEST) { mountMobileGate("75 Centavos"); void initCloud(() => document.dispatchEvent(new Event("cuenta"))); }
await run();
