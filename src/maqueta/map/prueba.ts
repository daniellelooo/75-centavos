// Solo desarrollo: maqueta/mapa.html?act=3 (&solo=1 se juega sola, &deducir=1 abre la deducción, &poco=1 empieza con 30 s).
import "@fontsource/besley/latin-500.css";
import "@fontsource/besley/latin-500-italic.css";
import "@fontsource/besley/latin-600.css";
import "@fontsource/besley/latin-800.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "../style.css";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MISSIONS } from "../../game/missions";
import { snd, startAudio } from "../audio/sound";
import { Post } from "../engine/post";
import { Camera, V } from "../game/camera";
import { buildWorld } from "../set/basement";
import { curtain, pressAdvance, say, wait } from "../ui/ui";
import { buildTable } from "./table";
import { runDeduction } from "./deduce";
import { runTrace, type MapCtx } from "./trace";

const Q = new URLSearchParams(location.search), act = +(Q.get("act") ?? 1), auto = Q.get("solo") === "1";
await Promise.all(["800 40px Besley", "600 20px Besley", "500 20px Besley", "italic 500 20px Besley", '600 20px "IBM Plex Mono"'].map((f) => document.fonts.load(f)));
const r = new THREE.WebGLRenderer({ canvas: document.querySelector<HTMLCanvasElement>("#vista")!, antialias: false, powerPreference: "high-performance" });
r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.autoClear = false; r.shadowMap.autoUpdate = false;
const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture, post = new Post(r), cam = new Camera(() => ({ pos: V(0, 10, 15), look: V(0, 0, 0), fov: 25 }), false);
let scene = new THREE.Scene(), up: ((dt: number, t: number) => void) | undefined, n = 0, T = 0, last = 0; const ratio = Math.min(devicePixelRatio, 2);
const size = () => { r.setPixelRatio(ratio); r.setSize(innerWidth, innerHeight, false); cam.cam.aspect = innerWidth / innerHeight; post.resize(Math.round(innerWidth * ratio), Math.round(innerHeight * ratio), ratio > 1.3); }; size(); window.addEventListener("resize", size);
r.setAnimationLoop((ms) => { const dt = Math.min(0.05, (ms - last) / 1000); last = ms; T += dt; n++; up?.(dt, T); cam.update(dt, post); r.shadowMap.needsUpdate = n % 2 === 0; post.render(scene, cam.cam, T); });
window.addEventListener("keydown", (e) => { if (e.key === " ") pressAdvance(); }); window.addEventListener("pointerdown", () => { startAudio(); pressAdvance(); });
const c: MapCtx = { view: (s, u) => { if (s) scene = s; up = u; }, cut: (s, t) => cam.cut(s, t), screen: (v) => cam.screen(v), shake: (k) => (cam.shake = k), talk: async (l) => { for (const x of l) await say(x, auto); }, curtain, wait, snd, calm: false, auto, env };
let out: unknown;
{ const t = performance.now(); buildTable(act, env).dispose(); console.log("armar la mesa", Math.round(performance.now() - t), "ms"); }
if (Q.get("deducir")) {
  scene = new THREE.Scene(); scene.environment = env; scene.environmentIntensity = 0.16; const w = buildWorld(scene, act), i = MISSIONS.map((m) => m.act).lastIndexOf(act); w.setMission(MISSIONS[i], i + 1); up = (dt, t) => w.update(dt, t); await curtain(false); out = await runDeduction(act, w, c);
} else out = await runTrace(act, Q.get("poco") ? 999000 : 0, c);
Object.assign(window, { resultado: out }); console.log("resultado", JSON.stringify(out));
