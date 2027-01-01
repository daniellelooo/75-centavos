// El director: lleva la historia misión a misión y mueve decorado, figuras, cámara y papeles.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { groupOf } from "../../game/concept-groups";
import { DEDUCTIONS } from "../../game/deductions";
import { ACTS, MISSIONS } from "../../game/missions";
import { stageOf } from "../../game/stage";
import { resetSave } from "../../game/state";
import type { Line, Mission } from "../../game/types";
import { cargarFiguras, Figure, type Mood } from "../actors/figure";
import { Walker } from "../actors/walker";
import { ambiente, setVolume, snd, startAudio } from "../audio/sound";
import { Post, turnosDeSombra } from "../engine/post";
import { canvasTex, MONO, SERIF } from "../engine/textures";
import { settings } from "../../game/settings";
import { accountName } from "../../game/cloud";
import { formatTime, totalTime } from "../../game/playtime";
import { empieza } from "../../shared/conteo";
import { MENTORS, type MentorKey } from "../../game/mentors";
import { trainingBefore, type TrainingSet } from "../../game/training";
import { floja } from "../cebo/datos";
import { elCebo } from "../cebo/escena";
import { lasLlaves } from "../llaves/escena";
import { runDeduction } from "../map/deduce";
import { runTrace, type MapCtx } from "../map/trace";
import { elRecibo, elSobre, enEscena, otroLado, type OtroCtx, redada, saltaEscena } from "../otro/escenas";
import { buildWorld, SCREEN, type World } from "../set/basement";
import { buildHouse } from "../set/houses";
import { Nav } from "../set/nav";
import { elige } from "../ui/elige";
import { confirmBox, cover, endCard, notebook, pauseMenu } from "../ui/menus";
import { openTerminal, type Terminal } from "../ui/terminal";
import { actCard, balloon, balloons, curtain, goal, isTalking, pressAdvance, say, showRumbo, showTag, toast, wait } from "../ui/ui";
import { Camera, V } from "./camera";
import { chatter, windowLine } from "./charla";
import type { Ctx, P2, Shot, V3, Who } from "./contracts";
import { FINALES } from "./finales";
import { MENTOR_TALK } from "./mentor-lines";
import { cuenta } from "./cuenta";
import { anota, AUTO, CEBO, DIRECT, guardaTaza, hayTaza, LLAVES, OTRO, persist, porCerrar, RECIBO, save, TEST, vista } from "./progress";
import { ecos, PREGUNTAS } from "./respuestas";
import { VIGNETTES } from "./vignettes";

const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FAST = AUTO && new URLSearchParams(location.search).get("prisa") === "1";
/** Las pruebas rápidas de una misión se saltan la práctica, salvo con &practica=1. */
const SKIP = TEST && new URLSearchParams(location.search).get("practica") !== "1";
const K = FAST ? 0.35 : 1;
const lapse = (ms: number) => wait(ms * K);

// ------------------------------------------------------------------ motor
const canvas = document.querySelector<HTMLCanvasElement>("#vista")!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const scene = new THREE.Scene(), post = new Post(renderer), sombras = turnosDeSombra(renderer);
let world: World, nav: Nav, T = 0;
await cargarFiguras();
const figs: Record<Who, Figure> = { sam: new Figure("sam"), ruth: new Figure("ruth"), kessler: new Figure("kessler"), margarita: new Figure("margarita"), gus: new Figure("gus"), rochy: new Figure("rochy") };
const walkers = {} as Record<Who, Walker>;
const names: Who[] = ["sam", "ruth", "kessler", "margarita", "gus", "rochy"];
const others = names.slice(1);
let hits: THREE.Mesh[] = [], casa = false;

/** Monta el sótano de un acto o la casa de un mentor. El director trata a los dos igual; lo propio
 *  del sótano (pistas, impresora) solo se usa en misiones. */
function mount(act: number, house?: MentorKey) {
  for (const n of names) figs[n].root.removeFromParent(); // las figuras no se tiran con el decorado
  world?.dispose(); sombras.olvida(); casa = !!house;
  scene.background = new THREE.Color("#07060a"); scene.environment = env; scene.environmentIntensity = 0.16;
  world = house ? (buildHouse(scene, house, act) as World) : buildWorld(scene, act); if (!house) world.taza.pon(hayTaza()); nav = new Nav(world.solid);
  nav.others = () => names.filter((n) => n !== "sam" && figs[n].root.visible).map((n) => [figs[n].position.x, figs[n].position.z]);
  for (const n of names) { scene.add(figs[n].root); walkers[n] = new Walker(figs[n], nav, () => snd.paso()); }
  hits = [...world.spots.map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s.box.s)); m.position.set(...s.box.p); m.name = s.id; m.updateMatrixWorld(); return m; }),
    ...others.map((n) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.9)); m.name = n; return m; })];
  { const [x, z] = world.marks.puerta.p, m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.3, 1.3)); m.position.set(x - 0.45, 1.15, z); m.name = "puerta"; m.updateMatrixWorld(); hits.push(m); }
}

// ------------------------------------------------------------------ planos
const mouse = V(0, 0, 0), follow = V(-0.7, 0, 2.5);
const wide = (): Shot => { const a = CALM ? 0.5 : 0.5 + Math.sin(T * 0.11) * 0.16; return { pos: V(-1 + Math.sin(a) * 31, 17.2, -1.6 + Math.cos(a) * 31), look: V(-3.0, -0.9, 0.6), fov: 25, focus: V(-1, 0.8, -1), aperture: 0.8 }; };
const play = (): Shot => {
  const l = V(follow.x * 0.72 - 0.35, 0.95, follow.z * 0.5 - 0.95);
  return { pos: l.clone().add(V(7.2 + mouse.x * 0.9, 9.4 - mouse.y * 0.5, 14.6)), look: l, fov: 23.5, focus: V(follow.x * 0.8, 0.9, follow.z * 0.7 - 0.9), aperture: 0.42 };
};
/** El cristal llena la pantalla con un marco justo: se calcula para cualquier tamaño de ventana. */
const desk = (): Shot => {
  const W = innerWidth, H = innerHeight, side = W > 1000, h = Math.min(H * 0.75, (side ? W * 0.565 : W * 0.86) * (SCREEN.h / SCREEN.w));
  const vis = (SCREEN.h * H) / h, d = vis / 2 / Math.tan((10 * Math.PI) / 180), cx = side ? W * 0.355 : W / 2;
  const x = SCREEN.x - ((cx - W / 2) / H) * vis, y = SCREEN.y - 0.035 + 0.005 * vis;
  return { pos: V(x, y, SCREEN.z + d), look: V(x, y, SCREEN.z), fov: 20, focus: V(x, y, SCREEN.z), aperture: 0.5 };
};
const cam = new Camera(wide, CALM);
const cut = (s: Shot | (() => Shot), secs: number) => cam.cut(s, secs * K);
const ray = new THREE.Raycaster();
/** ¿Se ve la cara desde ahí? */
const clear = (from: THREE.Vector3, to: THREE.Vector3) => { const d = to.clone().sub(from), l = d.length(); ray.set(from, d.normalize()); ray.far = l - 0.45; const r = !ray.intersectObjects(scene.children.filter((o) => !names.some((n) => figs[n].root === o)), true).some((h) => { const m = (h.object as THREE.Mesh).material as THREE.Material; return h.object.visible && m && !m.transparent; }); ray.far = Infinity; return r; };
const inside = (p: THREE.Vector3) => p.x > -6.7 && p.z > -4.2;
/** Busca un sitio de cámara alrededor de un punto, empezando por el ángulo preferido. */
function around(c: THREE.Vector3, base: number, dist: number, height: number): THREE.Vector3 {
  let fallback: THREE.Vector3 | null = null;
  for (const o of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15]) {
    const p = V(c.x + Math.sin(base + o) * dist, height, c.z + Math.cos(base + o) * dist);
    if (!inside(p)) continue; fallback ??= p; if (clear(p, V(c.x, 1.15, c.z))) return p;
  }
  return fallback ?? V(c.x + 1.5, height, c.z + dist);
}
/** De lado a los dos, para que se vean las caras, con sitio abajo para la tarjeta. */
/** Dos o tres en plano: se encuadra de un extremo al otro. */
function group(cast: Figure[]): () => Shot {
  const l = [...cast].sort((p, q) => p.position.x - q.position.x); return twoShot(l[0], l[l.length - 1], l.slice(1, -1));
}
function twoShot(a: Figure, b: Figure, mid: Figure[] = []): () => Shot {
  const m = a.position.clone().add(b.position).multiplyScalar(0.5), d = b.position.clone().sub(a.position), gap = Math.min(3, d.length());
  let an = Math.atan2(-d.z, d.x); if (Math.cos(an) < 0) an += Math.PI; an = Math.atan2(Math.sin(an), Math.cos(an));
  const p = around(m, THREE.MathUtils.clamp(an, -0.9, 0.9) + 0.14, 4.6 + gap * 1.3, 1.9), t0 = T;
  // cuerpo abierto hacia la cámara y la mirada en el otro: así se ven las dos caras
  for (const [f, o] of [[a, mid[0] ?? b], [b, mid[0] ?? a], ...mid.map((m) => [m, a])]) { const to = Math.atan2(o.position.x - f.position.x, o.position.z - f.position.z), c = Math.atan2(p.x - f.position.x, p.z - f.position.z), q = Math.atan2(Math.sin(c - to), Math.cos(c - to)); f.heading = to + q * 0.6; f.lookAt = V(o.position.x * 0.62 + p.x * 0.38, 1.15, o.position.z * 0.62 + p.z * 0.38); }
  return () => ({ pos: V(p.x + mouse.x * 0.25, p.y, p.z - (CALM ? 0 : Math.min(0.5, (T - t0) * 0.03))), look: V(m.x, 0.84, m.z), fov: 20, focus: V(m.x, 1.1, m.z), aperture: 0.9 });
}
/** Primer plano de quien habla, un poco de lado, con un acercamiento muy lento. */
function single(f: Figure): () => Shot {
  const h = V(f.position.x, 1.18, f.position.z), an = f.root.rotation.y, d = Math.atan2(Math.sin(an), Math.cos(an));
  const p = around(h, d + (Math.cos(d + 0.45) > Math.cos(d - 0.45) ? 0.45 : -0.45), 3.7, 1.42), t0 = T, dir = h.clone().sub(p).normalize();
  // si el único hueco para la cámara queda a su espalda, se gira hasta que se le vea la cara
  const c = Math.atan2(p.x - h.x, p.z - h.z), q = Math.atan2(Math.sin(an - c), Math.cos(an - c));
  if (Math.abs(q) > 0.75) { f.heading = c + Math.sign(q) * 0.55; snap(f); f.lookAt = null; }
  // y si la cabeza miraba a otra parte (el monitor, la ventana), vuelve al frente
  if (f.lookAt) { const l = Math.atan2(f.lookAt.x - h.x, f.lookAt.z - h.z); if (Math.abs(Math.atan2(Math.sin(l - c), Math.cos(l - c))) > 1.3) f.lookAt = null; }
  return () => { const k = CALM ? 0 : Math.min(0.45, (T - t0) * 0.05); return { pos: V(p.x + dir.x * k + mouse.x * 0.1, p.y, p.z + dir.z * k), look: V(h.x, 0.98, h.z), fov: 20, focus: h, aperture: 1 }; };
}

// ------------------------------------------------------------------ figuras
const face = (f: Figure, x: number, z: number) => { f.heading = Math.atan2(x - f.position.x, z - f.position.z); };
const snap = (f: Figure) => { f.root.rotation.y = f.heading; };
function put(who: Who, p: P2, heading: number, gesture: Figure["gesture"] = "") {
  const f = figs[who]; walkers[who].stop(); f.position.set(p[0], 0, p[1]); f.heading = heading; snap(f); f.gesture = gesture; f.lookAt = null; f.sitting = f.typing = f.speaking = false; f.mood = "normal"; f.walking = 0; f.root.visible = true;
}
const atMark = (who: Who, mark: string) => { const m = world.marks[mark]; put(who, m.p, m.heading, m.gesture); };
/** Los que hablan se miran, con el cuerpo algo abierto hacia la cámara, como en un escenario. */
function gather(cast: Figure[]) {
  for (const f of cast) {
    const o = cast.filter((x) => x !== f); if (!o.length) continue;
    const x = o.reduce((s, q) => s + q.position.x, 0) / o.length, z = o.reduce((s, q) => s + q.position.z, 0) / o.length;
    face(f, x, z); const open = Math.atan2(Math.sin(0.35 - f.heading), Math.cos(0.35 - f.heading)); f.heading += open * 0.32; f.lookAt = V(x, 1.15, z); f.gesture = "";
  }
}
const MOODS = new Set(["normal", "sorpresa", "serio", "alegre", "preocupado", "risa"]);
const isWho = (w: string): w is Who => names.includes(w as Who);

/** Un diálogo filmado: plano de los dos y, al cambiar de voz, corte a quien habla. */
async function talk(lines: Line[], o: { film?: boolean; gesture?: Figure["gesture"] } = {}): Promise<void> {
  const cast = [...new Set(lines.map((l) => l.who).filter(isWho))].filter((w) => figs[w].root.visible), film = o.film !== false;
  let last: Who | null = null, first = true;
  for (const l of lines) {
    const w = isWho(l.who) && figs[l.who].root.visible ? l.who : null, f = w ? figs[w] : null;
    if (film && cast.length > 1 && w && w !== last && !first) void cut(single(f!), 0);
    if (f) { f.mood = (MOODS.has(l.mood ?? "") ? l.mood : "normal") as Mood; if (o.gesture) f.gesture = o.gesture; }
    if (l.giro) { snd.giro?.(); cam.shake = 1.4; }
    await say(l, AUTO, (on) => { if (f) f.speaking = on; });
    if (f) { f.speaking = false; f.mood = "normal"; if (o.gesture) f.gesture = ""; }
    if (w) last = w; first = false;
  }
}
/** Un diálogo con lo que se nota de lo ya contestado y, si toca, con una respuesta a elegir en medio. */
async function charla(clave: string, lines: Line[], o: { film?: boolean } = {}): Promise<void> {
  const l = ecos(clave, lines, save.decisiones?.respuestas), q = PREGUNTAS[clave]; if (!q) return talk(l, o);
  const hasta = Math.min(q.tras, l.length), antes = [...l.slice(0, hasta), ...(q.antes ?? [])], resto = l.slice(hasta + q.quita); let i = save.decisiones?.respuestas?.[q.id];
  if (i !== undefined) return talk([...antes, q.opciones[i].dice, ...q.opciones[i].replica, ...resto], o);
  await talk(antes, o); const s = figs.sam; void cut(single(s), o.film === false ? 0.6 : 0);
  i = await elige(q.opciones.map((x) => x.dice.text), AUTO, (on) => { s.mood = (on ? q.opciones[i ?? 0].dice.mood ?? "normal" : "normal") as Mood; s.speaking = on; }, antes.filter((x) => x.who !== "sam").at(-1));
  const d = (save.decisiones ??= {}); (d.respuestas ??= {})[q.id] = i; if (q.id === "frase") d.frase = q.opciones[i].dice.text; persist();
  const r = q.opciones[i].replica, w = r[0].who; if (isWho(w) && figs[w].root.visible) void cut(single(figs[w]), 0); await talk([...r, ...resto], o);
}
/** Junta a Sam con quienes hablan en esas líneas (entrando por la puerta si no estaban) y habla. */
async function scene_(lines: Line[], clave = ""): Promise<void> {
  const cast = [...new Set<Who>(["sam", ...[...lines, ...(PREGUNTAS[clave]?.antes ?? [])].map((l) => l.who).filter(isWho)])];
  const base = { sam: [-1.45, -0.55], ruth: [-0.35, -0.95], kessler: cast.includes("ruth") ? [0.75, -0.35] : [-0.25, -0.75], margarita: [-0.35, -0.95], gus: [-0.35, -0.95], rochy: [-0.35, -0.95] } as Record<Who, P2>;
  const late = cast.filter((w) => !figs[w].root.visible);
  for (const w of cast) if (!late.includes(w)) put(w, base[w], figs[w].heading);
  gather(cast.filter((w) => !late.includes(w)).map((w) => figs[w])); for (const w of cast) snap(figs[w]);
  if (late.length) {
    void cut(play, 0); follow.set(-3.5, 0, 1.6);
    for (const w of late) { atMark(w, "puerta"); snd.puerta?.(); await walkers[w].walk(base[w], 3.1); }
    gather(cast.map((w) => figs[w]));
  }
  void cut(cast.length > 1 ? group(cast.map((w) => figs[w])) : single(figs.sam), 0); for (const w of cast) snap(figs[w]);
  await lapse(450); await charla(clave, lines);
}

// ------------------------------------------------------------------ andar libre
interface Option { id: string; label: string; at: P2; tip: THREE.Vector3; reach: number; main?: boolean }
let options: Option[] = [], choose: ((id: string) => void) | null = null, near: Option | null = null, busy = false;
const spot = (id: string) => world.spots.find((s) => s.id === id)!;
const optSpot = (id: string, main = false, label = ""): Option => { const s = spot(id); return { id, label: label || s.label, at: s.stand, tip: V(s.box.p[0], s.box.p[1] + s.box.s[1] / 2 + 0.12, s.box.p[2]), reach: 0.95, main }; };
const optFig = (who: Who, label: string, main = false): Option => { const p = figs[who].position; return { id: who, label, at: [p.x, p.z], tip: V(p.x, 1.95, p.z), reach: 1.35, main }; };
/** El jugador anda por el cuarto hasta que usa algo. */
function roam(list: () => Option[]): Promise<string> {
  options = list(); busy = false;
  if (AUTO) void (async () => { await lapse(350); const m = options.find((o) => o.main) ?? options[0]; await goTo(m.id); })();
  return new Promise((r) => { choose = (id) => { choose = null; busy = true; walkers.sam.dir = [0, 0]; walkers.sam.stop(); options = []; showTag(null); showRumbo(null); r(id); }; });
}
async function goTo(id: string) {
  const a = options.find((q) => q.id === id); if (!a) return;
  const p = figs.sam.position, w = walkers.sam, v = AUTO ? (FAST ? 9 : 3.8) : 3;
  if (isWho(id)) { const f = figs[id].position, d = Math.hypot(p.x - f.x, p.z - f.z); if (d > 1.15) await w.walk([f.x + ((p.x - f.x) / d) * 1.05, f.z + ((p.z - f.z) / d) * 1.05], v); }
  else await w.walk(a.at, v);
  if (choose && options.includes(a)) choose(id);
}

// ------------------------------------------------------------------ papel en la mano
const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.31), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.85 }));
paper.position.set(0.09, -0.12, 0.05); paper.rotation.set(-1.0, 0.15, 0); paper.visible = false; paper.castShadow = true; figs.sam.hold(paper);
function carry(title: string, body: string) {
  const m = paper.material; m.map?.dispose();
  m.map = canvasTex(384, 496, (c) => { c.fillStyle = "#fbf3df"; c.fillRect(0, 0, 384, 496); c.fillStyle = "#2c2a33"; c.font = `800 26px ${SERIF}`; c.fillText(title.slice(0, 24), 26, 52); c.font = `600 17px ${MONO}`; body.split("\n").slice(0, 15).forEach((l, i) => c.fillText(l.slice(0, 32), 26, 96 + i * 25)); });
  m.needsUpdate = true; paper.visible = true;
}

// ------------------------------------------------------------------ una misión
const other = (m: Mission): Who => (m.giver === "kessler" ? "kessler" : "ruth");
async function chat(id: string, m: Mission, ask?: Line[]) {
  const f = figs[id as Who]; gather([figs.sam, f]); void cut(twoShot(figs.sam, f), 0.8); await lapse(500);
  await talk(ask ?? [chatter(id as "ruth" | "kessler", m, save.decisiones?.respuestas)], { film: false });
  figs.sam.lookAt = f.lookAt = null; void cut(play, 0.9);
}
/** Lo que siempre se puede mirar aunque no toque: la ventana y los compañeros. */
const extras = (skip: string[] = []): Option[] => [
  ...(["ruth", "kessler"] as const).filter((w) => figs[w].root.visible && !skip.includes(w)).map((w) => optFig(w, w === "ruth" ? "Hablar con Ruth" : "Hablar con Kessler")),
  ...(skip.includes("window") ? [] : [optSpot("window")]),
];
async function extra(id: string, m: Mission) {
  if (isWho(id)) return chat(id, m);
  if (id === "window") { figs.sam.gesture = "brazos"; void closeUp("window", 1.1); await talk([{ who: "sam", text: windowLine(m.act, m.phase === "noche") }], { film: false }); figs.sam.gesture = ""; void cut(play, 0.9); }
}
const closeUp = (id: string, secs = 1) => { const c = spot(id).close; return cut({ pos: V(...c.pos), look: V(...c.look), fov: c.fov, focus: V(...c.look), aperture: 0.9 }, secs); };

async function briefing(m: Mission) {
  if (m.giver === "terminal") {
    goal("Siéntate a la terminal.", m.title);
    for (;;) { const id = await roam(() => [optSpot("terminal", true), ...extras()]); if (id === "terminal") break; await extra(id, m); }
    goal(null); face(figs.sam, SCREEN.x, SCREEN.z); void closeUp("terminal", 1); await lapse(500);
    if (figs.ruth.root.visible) { figs.ruth.lookAt = V(SCREEN.x, 1.1, SCREEN.z); }
    await charla(`${m.id}.briefing`, m.briefing, { film: m.briefing.some((l) => l.who === "ruth") });
  } else {
    const w = other(m); goal(w === "ruth" ? "Habla con Ruth." : "Habla con Kessler.", m.title, save.done ? "" : "Haz clic en Ruth o camina con las flechas.");
    for (;;) {
      const id = await roam(() => [optFig(w, w === "ruth" ? "Hablar con Ruth" : "Hablar con Kessler", true), optSpot("terminal"), ...extras([w])]);
      if (id === w) break;
      if (id === "terminal") await talk([{ who: "sam", text: `Primero debería hablar con ${w === "ruth" ? "Ruth" : "Kessler"}. Sabe qué hay que hacer.` }], { film: false }); else await extra(id, m);
    }
    goal(null); const cast = [...new Set<Who>(["sam", w, ...m.briefing.map((l) => l.who).filter(isWho)])].filter((x) => figs[x].root.visible);
    gather(cast.map((x) => figs[x])); void cut(group(cast.map((x) => figs[x])), 1); await lapse(700);
    await charla(`${m.id}.briefing`, m.briefing);
    for (const x of cast) figs[x].lookAt = null;
    if (w === "ruth" && m.phase === "dia") { const k = world.marks.ruth; figs.ruth.heading = k.heading; figs.ruth.gesture = k.gesture ?? ""; }
  }
  save.briefed = true; save.picked = false; persist();
}

async function pickup(m: Mission) {
  const pk = stageOf(m.id).pickup; if (!pk || save.picked) return;
  void cut(play, 1); if (pk.at === "phone") world.state.ring = 1;
  const bell = pk.at === "phone" ? setInterval(() => { world.state.ring = world.state.ring ? 0 : 1; if (world.state.ring) snd.timbre(); }, 1100) : 0;
  goal(pk.search?.goal ?? `${pk.label}.`, m.title, save.done ? "" : "Haz clic en lo que quieras mirar de cerca.");
  const label = pk.search ? "" : pk.label;
  for (;;) {
    const id = await roam(() => pk.search
      ? [optSpot(pk.at, true), ...Object.keys(pk.search.misses).filter((q) => world.spots.some((s) => s.id === q)).map((q) => optSpot(q)), ...(figs.ruth.root.visible ? [optFig("ruth", "Preguntar a Ruth")] : [])]
      : [optSpot(pk.at, true, label), optSpot("terminal"), ...extras()]);
    const f = figs.sam;
    if (id === pk.at) break;
    if (id === "terminal") { await talk([{ who: "sam", text: `Me faltan los datos. ${pk.label}.` }], { film: false }); continue; }
    if (id === "ruth" && pk.search) { await chat("ruth", m, pk.search.ask); continue; }
    if (!pk.search?.misses[id]) { await extra(id, m); continue; }
    const s = spot(id); face(f, s.look[0], s.look[2]); f.lookAt = V(...s.look); f.gesture = "piensa";
    if (id === "ruth-terminal") face(figs.ruth, f.position.x, f.position.z);
    void closeUp(id, 0.9); await lapse(350); await talk(pk.search.misses[id], { film: false }); f.lookAt = null; f.gesture = ""; void cut(play, 0.8);
  }
  clearInterval(bell); world.state.ring = 0; goal(null);
  const s = spot(pk.at), f = figs.sam; face(f, s.look[0], s.look[2]); f.lookAt = V(...s.look);
  void closeUp(pk.at, 1); f.gesture = pk.at === "phone" ? "telefono" : "senala"; if (pk.at === "phone") world.state.offHook = true;
  await lapse(600);
  if (pk.at === "calendar") { world.state.calTarget = 1; snd.papel(); await lapse(500); }
  await talk(pk.lines, { film: false }); world.state.offHook = false; f.gesture = ""; f.lookAt = null;
  if (pk.at === "calendar") { world.state.billTaken = true; world.state.calTarget = 0; }
  if (pk.doc) { carry(pk.doc.title, pk.doc.body); f.heading = 0.5; f.gesture = "papel"; snd.papel(); await lapse(500); }
  save.picked = true; persist(); void cut(play, 1);
}

let term: Terminal | null = null, diving = false;
/** Sentarse y programar. Devuelve lo que imprimió el programa, o null si se levanta. */
async function code(m: Mission): Promise<string[] | null> {
  const f = figs.sam; goal(null); snd.silla(); diving = true;
  put("sam", [SCREEN.x, -2.14], Math.PI); world.chair.rotation.y = 0; world.chair.position.set(SCREEN.x, 0, -2.14); f.sitting = f.typing = true; paper.visible = false;
  world.state.screen = ["LBL-VAX", "", ">"]; void cut(desk, 1.7); await lapse(1150);
  world.chair.visible = f.root.visible = false; if (figs.ruth.position.distanceTo(V(SCREEN.x, 0, -1.6)) < 1.9) hidden.add("ruth");
  await lapse(500);
  term = openTerminal(m, (v) => { world.state.vax = v.pass ? 5 : 1; world.state.alarm = v.pass ? 0 : 1; if (!v.pass) cam.shake = 1.5; setTimeout(() => (world.state.alarm = 0), 260); }, world.fichero);
  if (AUTO) void term.solve(FAST);
  const v = await term.done; term.destroy(); await wait(210); term = null; // que el cristal se apague antes de cambiar de plano
  diving = false; hidden.clear();
  world.chair.visible = f.root.visible = true; f.typing = false; setTimeout(() => (world.state.vax = 1), 2500);
  if (!v) { put("sam", [SCREEN.x, -1.4], 0.4); world.chair.rotation.y = 0.5; void cut(play, 1.1); return null; }
  world.state.screen = ["> " + (v.logs[0] ?? ""), "", ">"]; return v.logs;
}
const hidden = new Set<Who>();

// ------------------------------------------------------------------ escena al resolver
const ticks = new Set<(dt: number, t: number) => void>();
/** Intro, espacio o clic durante la escena la aceleran: quien ya la vio no tiene que esperar. */
let rush = 1, showing = false;
const hurry = () => { if (showing) rush = 7; };
function context(m: Mission, logs: string[]): { c: Ctx; end: () => void } {
  const added: THREE.Object3D[] = [], mine = new Set<(dt: number, t: number) => void>();
  const c: Ctx = {
    mission: m, logs, world, figs, scene, snd, calm: CALM, cut,
    wait: (ms) => new Promise<void>((r) => { let left = (ms * K) / 1000; const f = (dt: number) => { left -= dt * rush; if (left <= 0) { ticks.delete(f); mine.delete(f); r(); } }; ticks.add(f); mine.add(f); }), talk: (l) => talk(l), closeUp,
    tween: (secs, fn) => new Promise((r) => { if (CALM) { fn(1); r(); return; } let k = 0; const f = (dt: number) => { k = Math.min(1, k + (dt * rush) / (secs * K)); fn(k * k * (3 - 2 * k)); if (k >= 1) { ticks.delete(f); mine.delete(f); r(); } }; ticks.add(f); mine.add(f); }),
    tick: (fn) => { ticks.add(fn); mine.add(fn); return () => { ticks.delete(fn); mine.delete(fn); }; },
    add: (o) => { scene.add(o); added.push(o); return o; },
    walk: (who, to, speed) => walkers[who].walk(to, FAST ? 9 : speed), face: (who, x, z) => face(figs[who], x, z),
    bark: (at, text, ms = 1900) => balloon(text, () => cam.screen(typeof at === "string" ? V(figs[at].position.x, 1.75, figs[at].position.z) : V(...(at as V3))), ms * K),
    print: async (lines) => { world.setPrint(["", ...lines]); world.state.print = 0; world.state.printLen = 0; const n = setInterval(() => snd.matriz(), 115); await lapse(1700); clearInterval(n); },
  };
  return { c, end: () => { mine.forEach((f) => ticks.delete(f)); for (const o of added) { o.removeFromParent(); o.traverse((x) => { const q = x as THREE.Mesh; q.geometry?.dispose(); for (const z of [q.material].flat()) z?.dispose(); }); } } };
}
async function payoff(m: Mission, logs: string[]) {
  const { c, end } = context(m, logs), fx = stageOf(m.id).effect ?? {}, own = VIGNETTES[m.id];
  put("sam", [-2.3, -1.2], 0.6); world.chair.rotation.y = 0.5;
  rush = 1; showing = true;
  try {
    if (own) await own(c);
    else {
      if (fx.alarm) { world.state.alarm = 1; snd.alarma?.(); cam.shake = 1.5; setTimeout(() => (world.state.alarm = 0), 900); }
      if (fx.print) { put("sam", [2.3, 0.35], 1.9); figs.sam.lookAt = V(3.5, 1.1, -0.6); await closeUp("printer", 0); await c.print([fx.print]); }
      for (const [who, text] of fx.barks ?? []) if (isWho(who) && figs[who].root.visible) { void cut(single(figs[who]), 0); figs[who].mood = "alegre"; await c.bark(who, text, 2100); figs[who].mood = "normal"; }
    }
  } catch (e) { console.error(`escena ${m.id}`, e); }
  showing = false; rush = 1; end();
}
async function clue(m: Mission) {
  await closeUp("cork", 0); snd.chincheta(); await world.pinClue(m.clue); await lapse(1500);
}

// ------------------------------------------------------------------ práctica con los mentores
const optDoor = (label: string, main: boolean): Option => { const p = world.marks.puerta.p; return { id: "puerta", label, at: p, tip: V(p[0], 2.0, p[1]), reach: 1.1, main }; };
/** Entre algunas misiones mandan a Sam a practicar: tres ejercicios en casa de un mentor. */
async function training(m: Mission): Promise<void> {
  const set = trainingBefore(m.id); if (!set || (save.training[set.id] ?? -1) > set.exercises.length) return;
  const who = other(m), info = MENTORS[set.mentor];
  if (save.training[set.id] === undefined) {
    goal(who === "ruth" ? "Habla con Ruth." : "Habla con Kessler.", set.title);
    for (;;) { const id = await roam(() => [optFig(who, who === "ruth" ? "Hablar con Ruth" : "Hablar con Kessler", true), ...extras([who])]); if (id === who) break; await extra(id, m); }
    goal(null); gather([figs.sam, figs[who]]); void cut(twoShot(figs.sam, figs[who]), 1); await lapse(600); await talk(set.sendoff);
    save.training[set.id] = 0; persist(); void cut(play, 1);
  }
  if (save.training[set.id] < set.exercises.length) {
    goal(`Ve ${info.to}.`, set.title);
    for (;;) { const id = await roam(() => [optDoor("Salir", true), ...extras()]); if (id === "puerta") break; await extra(id, m); }
    goal(null); snd.puerta(); await curtain(true, info.travel, 0.7 * K); await lapse(1100);
    await visit(set, m.act);
    snd.puerta(); await curtain(true, "Vuelta al laboratorio", 0.7 * K); mount(m.act); dress(m); atMark("sam", "samInicio"); void cut(play, 0); await lapse(800); await curtain(false, "", 0.8 * K);
  }
  gather([figs.sam, figs[who]]); await scene_(set.back);
  save.training[set.id] = set.exercises.length + 1; persist(); void cut(play, 0);
}
async function visit(set: TrainingSet, act: number): Promise<void> {
  const who = set.mentor, talkOf = MENTOR_TALK[who], say1 = (text: string): Line => ({ who, text });
  mount(act, who); ambiente(act, "dia"); for (const n of names) figs[n].root.visible = false;
  atMark("sam", "samInicio"); atMark(who, "mentor"); paper.visible = false; follow.copy(figs.sam.position); void cut(wide, 0); await curtain(false, "", 0.9 * K); await lapse(900);
  void cut(play, 2); await lapse(1300);
  const speak = async (l: Line[]) => { gather([figs.sam, figs[who]]); void cut(twoShot(figs.sam, figs[who]), 0.9); await lapse(500); await talk(l); figs.sam.lookAt = figs[who].lookAt = null; void cut(play, 0.8); };
  if (!save.training[set.id]) { const p = figs[who].position; await walkers.sam.walk([p.x + 0.9, p.z + 0.5], 3); await speak(set.welcome); }
  while (save.training[set.id] < set.exercises.length) {
    const ex = set.exercises[save.training[set.id]]; goal(`Ejercicio ${save.training[set.id] + 1} de ${set.exercises.length}: ${ex.title}`, info(who));
    const id = await roam(() => [optSpot("terminal", true), optFig(who, `Hablar con ${info(who)}`), ...Object.entries(talkOf.flavor).filter(([k]) => world.spots.some((s) => s.id === k)).map(([k, f]) => optSpot(k, false, f.label))]);
    if (id === who) { await speak([say1(talkOf.next(ex.title))]); continue; }
    if (id !== "terminal") { void closeUp(id, 0.9); await lapse(400); await talk(talkOf.flavor[id].lines, { film: false }); void cut(play, 0.8); continue; }
    if (!(await code(ex))) continue;
    put("sam", [-1.9, -0.9], 0.5); put(who, [-0.8, -1.1], -0.4); gather([figs.sam, figs[who]]); snap(figs.sam); snap(figs[who]);
    void cut(twoShot(figs.sam, figs[who]), 0); await lapse(400); await talk(ex.debrief.map((l) => ({ ...l, who })));
    save.training[set.id] += 1; persist(); void cut(play, 0.8);
  }
  await speak(set.farewell); goal("Vuelve al laboratorio.", set.title);
  for (;;) { const id = await roam(() => [optDoor("Salir", true), optFig(who, `Hablar con ${info(who)}`)]); if (id === "puerta") break; await speak([say1(talkOf.done)]); }
  goal(null);
}
const info = (k: MentorKey) => MENTORS[k].name;

// ------------------------------------------------------------------ la historia
const present = (m: Mission): Who[] => {
  const day = m.phase === "dia", st = stageOf(m.id), says = (w: Who) => [...m.briefing, ...(st.pickup?.lines ?? [])].some((l) => l.who === w);
  return ["sam", ...(day || st.ruthAtNight || says("ruth") ? ["ruth" as const] : []), ...(m.giver === "kessler" || says("kessler") ? ["kessler" as const] : [])];
};
function dress(m: Mission) {
  world.setMission(m, save.done); ambiente(m.act, m.phase); paper.visible = false;
  const on = present(m); for (const n of names) figs[n].root.visible = false;
  if (on.includes("ruth")) atMark("ruth", m.phase === "noche" ? "ruthNoche" : "ruth");
  if (on.includes("kessler")) atMark("kessler", "kessler");
  world.chair.position.set(SCREEN.x, 0, -1.82); world.chair.rotation.y = 0.5; world.state.screen = [">"];
}
async function mission(m: Mission) {
  if (!save.briefed) { if (!SKIP) await training(m); await briefing(m); }
  // antes de fabricar los archivos hay que decidir cómo se llaman
  if (m.id === "m10" && !DIRECT && !save.decisiones?.cebo) { const d = (save.decisiones ??= {}); await aparte(async (x) => { d.cebo = await elCebo(m.act, x); }); persist(); ambiente(m.act, m.phase); void cut(play, 0); await curtain(false, "", 0.8 * K); }
  await pickup(m);
  const doc = stageOf(m.id).pickup?.doc; if (doc && !paper.visible) carry(doc.title, doc.body);
  let logs: string[] | null = null;
  void cut(play, 1);
  // nadie se queda plantado delante de la silla
  const seat = spot("terminal").stand;
  for (const w of ["ruth", "kessler"] as const) { const p = figs[w].position; if (figs[w].root.visible && Math.hypot(p.x - seat[0], p.z - seat[1]) < 1.35) void walkers[w].walk(w === "ruth" ? [0.1, -0.7] : [0.9, -0.2], 2.6).then(() => { face(figs[w], seat[0], seat[1]); figs[w].lookAt = null; }); }
  while (!logs) {
    goal("Siéntate a la terminal.", m.title);
    const id = await roam(() => [optSpot("terminal", true), ...extras()]);
    if (id === "terminal") logs = await code(m); else await extra(id, m);
  }
  goal(null); await payoff(m, logs);
  if (await llaves(m, "medio")) await curtain(false, "", 0.8 * K);
  await scene_(m.debrief, `${m.id}.debrief`);
  if (await llaves(m, "despues")) { void cut(wide, 0); await curtain(false, "", 0.8 * K); }
  await clue(m);
  save.done += 1; save.cierres = m.act - 1; save.briefed = save.picked = false;
  const g = groupOf(m.id); save.concepts ??= [];
  if (g && !save.concepts.includes(g.key)) { save.concepts.push(g.key); void toast("Concepto nuevo", g.title); }
  else if ((save.attempts[m.id] ?? 1) <= 1 && !save.hintsUsed[m.id]) void toast("A la primera", m.title);
  persist();
}
const mapCtx: MapCtx = {
  env, view: (s, up) => { other3D = s; upd3D = up ?? null; }, cut: (s, t) => cam.cut(s, t), screen: (v) => cam.screen(v), shake: (k) => (cam.shake = k),
  talk: (l) => talk(l, { film: false }), curtain: (on, t, s) => curtain(on, t, (s ?? 0.6) * K), wait: lapse, snd, calm: CALM, auto: AUTO,
};
const otroCtx: OtroCtx = { ...mapCtx, prisa: () => rush / K, calma: () => (rush = 1), rayo: (x, y) => { ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam.cam); return ray.ray; }, retrata: (w, h, s, shot) => retrata(w, h, s, shot) };
/** Una escena lejos del sótano. Empieza y termina con la cortina echada. */
async function aparte(fn: (c: OtroCtx) => Promise<void>) {
  goal(null); rush = 1; showing = true;
  try { await fn(otroCtx); } finally { showing = false; rush = 1; void cut(wide, 0); }
}
/** Las noches en que el intruso pide algo que sí importa, y en qué momento de la misión. */
const NOCHES: Record<string, string> = { m10: "despues", m15: "antes", m25: "medio" };
async function llaves(m: Mission, cuando: string): Promise<boolean> {
  if (NOCHES[m.id] !== cuando || save.decisiones?.llaves?.[m.act]) return false;
  const d = (save.decisiones ??= {}); await aparte(async (x) => { (d.llaves ??= {})[m.act] = await lasLlaves(m.act, x); });
  persist(); ambiente(m.act, m.phase); return true;
}
/** La foto del último día: Ruth, Sam, Kessler y Byte en el sótano. Con `posa` se ve cómo se hace; si no, se dispara con la cortina echada. */
async function retrato(posa: boolean): Promise<HTMLCanvasElement> {
  const shot: Shot = { pos: V(-0.12, 1.22, 4.05), look: V(-0.12, 0.86, -0.8), fov: 28, focus: V(-0.12, 1, -0.7), aperture: 0.5 }, { sam, ruth, kessler } = figs;
  if (posa) await curtain(true, "", 0.5 * K);
  for (const [f, id, x, z, h] of [[ruth, "ruth", -0.95, -0.85, 0.16], [sam, "sam", -0.14, -0.68, 0.02], [kessler, "kessler", 0.7, -0.88, -0.14]] as [Figure, Who, number, number, number][]) { f.root.visible = true; put(id, [x, z], h); Object.assign(f, { gesture: "", mood: f === kessler ? "serio" : "alegre", lookAt: V(-0.12, 1.3, 4), sitting: false, typing: false, agarra: null }); }
  kessler.gesture = "cruzado"; world.michi.put({ p: [0.3, 0, 0.0], ry: 0.06, pose: "sentado" }); await cut(() => shot, 0);
  if (posa) {
    await lapse(300); await curtain(false, "", 0.5 * K);
    await talk([{ who: "ruth", text: "Una foto. Tiene temporizador, así que quietos.", mood: "alegre" }, { who: "kessler", text: "¿Y qué hago con la cara?", mood: "serio" }, { who: "ruth", text: "Esa vale.", mood: "alegre" }], { film: false });
    ruth.mood = sam.mood = "alegre"; kessler.mood = "serio"; ruth.gesture = "saluda"; for (let i = 0; i < 3; i++) { snd.pulso(); await lapse(520); }
  } else await wait(900);
  // el flas: lo de cerca se aclara y el fondo se queda en su noche
  const im = document.createElement("canvas"), c = im.getContext("2d")!, o = retrata(560, 560, scene, shot), g = c.createRadialGradient(280, 300, 90, 280, 300, 400); im.width = im.height = 560;
  c.filter = "brightness(1.28) contrast(.96) saturate(1.06)"; c.drawImage(o, 0, 0); c.filter = "none"; g.addColorStop(0, "rgba(255, 240, 214, .2)"); g.addColorStop(1, "rgba(40, 24, 20, .12)"); c.globalCompositeOperation = "soft-light"; c.fillStyle = g; c.fillRect(0, 0, 560, 560); c.globalCompositeOperation = "screen"; c.fillStyle = "#1a1410"; c.fillRect(0, 0, 560, 560);
  if (posa) { snd.chincheta(); const d = document.createElement("div"); d.className = "destello"; document.body.append(d); setTimeout(() => d.remove(), 1000); await lapse(1100); }
  for (const f of [sam, ruth, kessler]) { f.gesture = ""; f.mood = "normal"; f.lookAt = null; } return im;
}
/** Las opciones de la portada que no son jugar. Dice si ya las atendió. */
async function aparteDeJugar(r: string): Promise<boolean> {
  if (r === "cuaderno") { await notebook(); return true; }
  if (r === "recibo") { await curtain(true, "", 0.6 * K); const im = await retrato(false); await aparte((x) => elRecibo(x, cuenta(save, formatTime(totalTime())), im, accountName() ?? "")); await curtain(false, "", 0.9 * K); return true; }
  return false;
}
let other3D: THREE.Scene | null = null, upd3D: ((dt: number, t: number) => void) | null = null;
async function finale(act: number) {
  const d = DEDUCTIONS[act], f = FINALES[act]; let penalty = 0, otra = false, foto: HTMLCanvasElement | null = null;
  if (d && !vista(`deduccion${act}`)) { await scene_(d.intro); penalty = await runDeduction(act, world, mapCtx); await talk(d.outro, { film: false }); anota(`deduccion${act}`); }
  // lo que pasó con las llaves y con el cebo cambia el tiempo que aguanta en línea; de las dos cosas, se dice una
  const ll = save.decisiones?.llaves?.[act], cebo = act === 2 ? save.decisiones?.cebo ?? [] : [], sosa = floja(cebo), limpia = !!ll && !ll.fugas.length && !ll.saltada && !ll.corte;
  const aviso = act === 5 ? "" : ll?.corte ? "Con tanto ruido anda nervioso. Hoy colgará antes." : sosa ? `${sosa.pega} Hoy colgará antes.` : cebo.length ? "Lleva una hora con tus carpetas. Hoy tardará más en colgar." : limpia ? "Sigue peleando con la línea. Hoy tardará más en colgar." : "";
  if (act !== 5) penalty += (ll?.corte ? 15000 : limpia ? -8000 : 0) + (sosa ? 8000 * cebo.filter((t) => floja([t])).length : cebo.length ? -6000 : 0);
  if (aviso && !vista(`rastreo${act}`)) await talk([{ who: "ruth", text: aviso }], { film: false });
  for (;;) {
    await curtain(true, "", 0.7 * K); ambiente(act, "mapa");
    // si se recargó con el rastreo ya hecho, vale el que se hizo
    const old = save.trace?.[act], r = old && !otra && vista(`rastreo${act}`) ? { ...old, cut: old.hops < old.total } : await runTrace(act, penalty, mapCtx);
    other3D = upd3D = null; void cut(wide, 0); otra = true;
    if (!old || r.hops > old.hops || (r.hops === old.hops && r.left > old.left)) (save.trace ??= {})[act] = { hops: r.hops, total: r.total, left: r.left, errors: r.errors };
    anota(`rastreo${act}`);
    if (act === 5 && !vista("redada")) { await aparte((x) => redada(x, save.decisiones)); anota("redada"); }
    // la conversación, ya de vuelta en el sótano
    await curtain(false, "", 0.7 * K); await scene_(f.dialog, `final${act}.dialogo`);
    if (act === 6) {
      const ya = vista("sobre"); if (ya) await curtain(true, "", 0.6 * K);
      foto = await retrato(!ya); if (!ya) { await aparte(elSobre); anota("sobre"); } await curtain(false, "", 1.2 * K);
    }
    if (f.epilogue) { void cut(wide, 4); await lapse(1500); await talk(ecos(`final${act}.epilogo`, f.epilogue, save.decisiones?.respuestas), { film: false }); }
    save.actComplete = true; save.cierres = act; persist(); void cut(wide, 2.5); goal(null);
    if ((await endCard(act, f, r, AUTO)) !== "repetir") break;
    penalty = 0;
  }
  if (foto) { const im = foto; await aparte((x) => elRecibo(x, cuenta(save, formatTime(totalTime())), im, accountName() ?? "")); await curtain(false, "", K); }
}
async function openAct(m: Mission) {
  const a = ACTS[m.act - 1]; await curtain(true, "", 0.6 * K);
  if (world.act !== m.act) mount(m.act);
  dress(m); void cut(wide, 0); put("sam", ...([world.marks.samInicio.p, world.marks.samInicio.heading] as const));
  await actCard(a.n, a.title, a.date, AUTO); await curtain(false, "", 1.2 * K);
  await talk(a.opening, { film: false }); save.actIntro = m.act; save.introSeen = true; save.cierres = m.act - 1; persist(); void cut(play, 2.4);
}
export async function run(): Promise<void> {
  const first = MISSIONS[Math.min(porCerrar() ? save.done - 1 : save.done, MISSIONS.length - 1)];
  mount(first.act); dress(first); atMark("sam", "samInicio"); loop(); await curtain(false, "", 0.9);
  for (;;) {
    if (!TEST) {
      ambiente(first.act, first.phase); void cut(wide, 1.5);
      const r = await cover(AUTO); startAudio(); setVolume(settings.sfxVol); ambiente(first.act, first.phase);
      if (await aparteDeJugar(r)) continue;
      if (r === "nueva") { if (!(await confirmBox("Empezar de nuevo", "Se borra la partida guardada en este navegador: misiones, pistas y código escrito.", "Borrar y empezar"))) continue; resetSave(); }
    } else if (AUTO) await cover(true);
    if (CEBO) { await aparte(async (x) => console.info("cebo", JSON.stringify(((save.decisiones ??= {}).cebo = await elCebo(2, x))))); await curtain(false, "", K); }
    if (LLAVES) { await aparte(async (x) => console.info("llaves", JSON.stringify(await lasLlaves(+LLAVES!, x)))); await curtain(false, "", K); }
    if (RECIBO) { const im = await retrato(RECIBO === "posa"); await aparte((x) => elRecibo(x, cuenta(save, formatTime(totalTime())), im)); await curtain(false, "", K); }
    if (OTRO) { await aparte(OTRO === "redada" ? (x) => redada(x, save.decisiones) : OTRO === "sobre" ? elSobre : (x) => otroLado(+OTRO!, x, save.decisiones)); await curtain(false, "", K); }
    break;
  }
  if (!TEST) empieza("75-centavos", save.done); // el conteo anónimo: alguien pulsó «Empezar» o «Continuar»
  let prev: Mission | null = null;
  // se recargó con el acto resuelto y sin haber visto cómo acaba: se retoma ahí
  const medio = porCerrar(); if (medio) {
    const u = MISSIONS[save.done - 1]; phase = `cierre${medio}`; await curtain(true, "", 0.6 * K); if (world.act !== medio) mount(medio); dress(u); void cut(play, 0); atMark("sam", u.phase === "noche" ? "samNoche" : "samInicio");
    await curtain(false, "", 0.9 * K); await finale(medio);
  }
  for (let m = MISSIONS[save.done]; m; m = MISSIONS[save.done]) {
    phase = m.id;
    if (m.act > save.actIntro) { if (m.act > 1 && !vista(`otro${m.act - 1}`)) { await aparte((x) => otroLado(m.act - 1, x, save.decisiones)); anota(`otro${m.act - 1}`); } await openAct(m); }
    else if (world.act !== m.act || (prev && prev.phase !== m.phase)) { await curtain(true, m.clock, 0.7 * K); if (world.act !== m.act) mount(m.act); dress(m); atMark("sam", m.phase === "noche" ? "samNoche" : "samInicio"); void cut(play, 0); await lapse(900); await llaves(m, "antes"); void cut(play, 0); await curtain(false, "", 0.9 * K); }
    else { dress(m); if (!prev) atMark("sam", m.phase === "noche" ? "samNoche" : "samInicio"); else put("sam", [-1.45, -0.55], 0.4); void cut(play, prev ? 0 : 2); if (DIRECT) save.briefed = save.picked = true; else if (await llaves(m, "antes")) { void cut(play, 0); await curtain(false, "", 0.9 * K); } } // se recargó justo esa noche
    await mission(m);
    if (MISSIONS[save.done]?.act !== m.act) await finale(m.act);
    prev = m;
  }
  phase = "fin"; void cut(wide, 3); atMark("ruth", "ruth");
  for (;;) { const r = await cover(false); if (!(await aparteDeJugar(r)) && (await confirmBox("Empezar de nuevo", "Se borra la partida guardada en este navegador: misiones, pistas y código escrito.", "Borrar y empezar"))) { resetSave(); location.reload(); } }
}

// ------------------------------------------------------------------ entrada
let phase = "", menu = false;
const keys = new Set<string>();
const free = () => !!choose && !busy && !menu && !isTalking() && !term;
async function pause() {
  if (!free()) return; menu = true; keys.clear();
  const r = await pauseMenu();
  if (r === "cuaderno") await notebook(); else if (r === "portada") location.reload();
  menu = false;
}
window.addEventListener("keydown", (e) => {
  if (term || menu || (e.target as HTMLElement).closest?.("button, input")) return; const k = e.key.toLowerCase();
  if (k.startsWith("arrow") || k === " ") e.preventDefault();
  if (k === "escape" && enEscena()) return saltaEscena();
  if (isTalking()) { if ([" ", "enter", "e"].includes(k) && !e.repeat) pressAdvance(); return; }
  if (showing && [" ", "enter", "e"].includes(k)) return hurry();
  if (!free()) return;
  if (k === "escape") return void pause();
  if (k === "c") { menu = true; void notebook().then(() => (menu = false)); return; }
  if ([" ", "enter", "e"].includes(k)) { if (!e.repeat && near) choose!(near.id); return; }
  keys.add(k);
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());
window.addEventListener("pointermove", (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1, 0));
const pick = (e: PointerEvent) => {
  for (const h of hits) if (isWho(h.name)) { const p = figs[h.name].position; h.position.set(p.x, 0.9, p.z); h.updateMatrixWorld(); }
  ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam.cam);
  const ids = new Set(options.map((a) => a.id)), id = ray.intersectObjects(hits.filter((h) => ids.has(h.name)))[0]?.object.name ?? null;
  return !hayTaza() && !other3D && !casa && ray.ray.intersectsBox(world.taza.caja()) ? "taza" : id;
};
/** La taza roja: no está en ninguna lista, hay que verla. Sam se la queda en su mesa. */
async function hallazgo() {
  busy = true; keys.clear(); walkers.sam.dir = [0, 0]; const { sam, ruth } = figs, hayRuth = ruth.root.visible;
  await walkers.sam.walk([-5.75, -2.35], 3); face(sam, -6.5, -2.87); snd.chincheta(); await cut({ pos: V(-5.42, 2.3, -2.02), look: V(-6.47, 2.0, -2.87), fov: 20, focus: V(-6.47, 2.0, -2.87), aperture: 0.8 }, 0.9);
  await talk([{ who: "sam", text: "Una taza roja. Le falta un trozo justo donde se bebe." }, { who: "sam", text: "Debajo pone: «Iris. Se bebe por el otro lado»." }], { film: false });
  await talk(hayRuth ? [{ who: "ruth", mood: "risa", text: "No irás a usarla." }, { who: "sam", mood: "alegre", text: "Por el otro lado." }] : [{ who: "sam", mood: "alegre", text: "Me la quedo." }], { film: false });
  guardaTaza(); world.taza.pon(true); void toast("Hay una en cada historia", "La taza desportillada"); void cut(play, 0.9); busy = false;
}
canvas.addEventListener("pointermove", (e) => (canvas.style.cursor = free() && pick(e) ? "pointer" : "default"));
canvas.addEventListener("pointerdown", (e) => {
  if (!isTalking()) hurry();
  startAudio(); if (isTalking()) return pressAdvance(); if (!free()) return;
  const id = pick(e); if (id === "taza") return void hallazgo(); if (id) return void goTo(id);
  if (ray.ray.intersectsBox(world.michi.caja(new THREE.Box3()))) { snd.gato(); world.michi.saluda(); return; }
  const p = ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), V(0, 0, 0)); if (!p) return;
  void walkers.sam.walk([p.x, p.z], 3);
});

// ------------------------------------------------------------------ bucle
/** Escalones de calidad, de más a menos: [píxeles por punto, ligero]. Se empieza por el que toca a la pantalla. */
const CALIDAD: [number, number][] = ([[1.5, 0], [1.25, 0], [1, 0], [1, 1], [0.8, 1], [0.8, 2], [0.65, 2]] as [number, number][]).filter(([r]) => r <= Math.max(1, devicePixelRatio));
/** Para medir: `?fijo=1` deja quieto el primer escalón de calidad (2 el segundo...) y no limita los fotogramas. */
const FIJO = +(new URLSearchParams(location.search).get("fijo") ?? 0);
const nivelIni = () => (settings.graficos === "ligera" ? CALIDAD.findIndex(([, l]) => l) : 0);
const LAMPARA = V(-3.78, 1.42, -2.72), lim = (x: number) => Math.min(1, Math.max(0, x));
let lejos = 0, nivel = FIJO ? FIJO - 1 : nivelIni(), ratio = 1, slow = 0.0167, n = 0, held = false, antes = 0, pintado = 0, calma = 0, subidas = 0;
const resize = () => { const W = innerWidth, H = innerHeight, [r, ligero] = CALIDAD[nivel]; ratio = r; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); cam.cam.aspect = W / H; post.resize(renderer.domElement.width, renderer.domElement.height, ratio > 1.3, ligero); sombras.cada = ligero + 1; };
/** Una imagen suelta a otro tamaño: se cambia el lienzo, se pinta, se copia y se deja como estaba, todo antes del siguiente fotograma. */
function retrata(w: number, h: number, s: THREE.Scene, shot: Shot): HTMLCanvasElement {
  const im = document.createElement("canvas"), c = cam.cam.clone(), { focus, aperture, fade } = post; im.width = w; im.height = h; c.aspect = w / h; c.fov = shot.fov; c.position.copy(shot.pos); c.lookAt(shot.look); c.updateProjectionMatrix(); c.updateMatrixWorld();
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); post.resize(w, h, false, CALIDAD[nivel][1]); post.focus = shot.pos.distanceTo(shot.focus ?? shot.look); post.aperture = shot.aperture ?? 1; post.fade = 1; renderer.shadowMap.needsUpdate = true; post.render(s, c, T); im.getContext("2d")!.drawImage(renderer.domElement, 0, 0);
  Object.assign(post, { focus, aperture, fade }); resize(); post.render(other3D ?? scene, cam.cam, T); return im;
}
const calidad = (a: number) => { nivel = a; slow = 0.0167; n = 0; calma = 0; resize(); };
window.addEventListener("resize", resize);
document.addEventListener("graficos", () => { subidas = 0; calidad(nivelIni()); });
function loop() {
  resize(); const clock = new THREE.Timer();
  renderer.setAnimationLoop((ms) => {
    // en pantallas de 120 Hz o más se pinta uno de cada dos: se ve igual y el equipo no se calienta
    const paso = ms - antes; antes = ms; if (!FIJO && paso < 9.6 && ms - pintado < 12.5) return; pintado = ms;
    clock.update(ms); const raw = clock.getDelta(), dt = Math.min(raw, 0.05); T += dt; n++;
    // si el equipo no llega, se baja la calidad antes que los fotogramas; si luego va sobrado, se prueba a volver
    if (!FIJO && settings.graficos === "auto" && n > 30) {
      slow += (Math.min(raw, 0.05) - slow) * 0.04; calma = slow < 0.0175 ? calma + raw : 0;
      if (n > 70 && slow > 0.0186 && nivel < CALIDAD.length - 1) calidad(nivel + 1);
      else if (calma > 25 && nivel > 0 && subidas < 2) { subidas++; calidad(nivel - 1); }
    }
    // flechas, relativas a la cámara; al soltarlas se para
    const r = +(keys.has("arrowright") || keys.has("d")) - +(keys.has("arrowleft") || keys.has("a")), u = +(keys.has("arrowup") || keys.has("w")) - +(keys.has("arrowdown") || keys.has("s"));
    if (free() && (r || u)) { const a = Math.atan2(7.2, 14.6), l = Math.hypot(r, u); walkers.sam.dir = [(r * Math.cos(a) - u * Math.sin(a)) / l, (-r * Math.sin(a) - u * Math.cos(a)) / l]; walkers.sam.speed = 2.7; held = true; }
    else if (held) { walkers.sam.dir = [0, 0]; held = false; }
    for (const f of [...ticks]) f(dt, T);
    for (const w of names) { const on = figs[w].root; if (hidden.has(w)) on.visible = false; else if (hidden.size === 0 && on.userData.oculta) on.visible = true; on.userData.oculta = hidden.has(w); if (on.visible) { walkers[w].update(dt); figs[w].update(dt); } }
    // al sentarse, la cámara entra por encima del hombro: Sam se quita justo antes de atravesarlo
    if (diving && !term && figs.sam.root.visible && cam.cam.position.distanceTo(V(figs.sam.position.x, 1.15, figs.sam.position.z)) < 3.1) figs.sam.root.visible = world.chair.visible = false;
    if (choose) follow.lerp(figs.sam.position, 1 - Math.exp(-dt * 3.2));
    world.state.dive += ((term || diving ? 1 : 0) - world.state.dive) * Math.min(1, dt * 4);
    // en los planos cortos, la lámpara del escritorio quemaría la cara de quien esté debajo: se baja como haría un fotógrafo
    let cerca = 0; for (const w of names) if (figs[w].root.visible) { const p = figs[w].position; cerca = Math.max(cerca, lim((2.1 - Math.hypot(p.x - LAMPARA.x, 1.15 - LAMPARA.y, p.z - LAMPARA.z)) / 0.8) * lim((7.5 - cam.cam.position.distanceTo(p)) / 3)); }
    world.state.cerca = cerca; world.dustMat.uniforms.px.value = ratio;
    if (other3D) upd3D?.(dt, T); else world.update(dt, T);
    cam.update(dt, post);
    near = null;
    if (free()) { let bd = 9; for (const a of options) { const d = Math.hypot(a.at[0] - figs.sam.position.x, a.at[1] - figs.sam.position.z) - (a.main ? 0.6 : 0); if (d < a.reach && d < bd) { bd = d; near = a; } } }
    if (near) { const [x, y] = cam.screen(near.tip); showTag(near.label, x, Math.max(90, y)); } else showTag(null);
    // lo que toca hacer no cabe en la pantalla (la puerta, casi siempre): un papelito en el borde dice hacia dónde queda
    const meta = free() ? options.find((o) => o.main) : undefined, [mx, my] = meta ? cam.screen(V(meta.tip.x, meta.tip.y * 0.6, meta.tip.z)) : [0, 0];
    lejos = meta && meta !== near && (mx < 24 || my < 60 || mx > innerWidth - 24 || my > innerHeight - 24) ? lejos + dt : 0;
    if (meta && lejos > 1.1) showRumbo(meta.label, mx, my, () => void goTo(meta.id)); else showRumbo(null);
    for (const b of balloons) { const [x, y] = b.at(), w = b.el.offsetWidth / 2 + 14, h = b.el.offsetHeight + 14; b.el.style.transform = `translate(${Math.round(Math.min(innerWidth - w, Math.max(w, x)))}px, ${Math.round(Math.max(h, y))}px) translate(-50%, -100%)`; }
    if (term) { const a = cam.screen(V(SCREEN.x - SCREEN.w / 2, SCREEN.y - 0.035 + SCREEN.h / 2, SCREEN.z - 0.02)), b = cam.screen(V(SCREEN.x + SCREEN.w / 2, SCREEN.y - 0.035 - SCREEN.h / 2, SCREEN.z - 0.02)); term.place({ x: a[0] - 5, y: a[1] - 4, w: b[0] - a[0] + 10, h: b[1] - a[1] + 8 }); }
    sombras.toca(other3D ?? scene);
    post.render(other3D ?? scene, cam.cam, T);
  });
}
/** Para las pruebas: en qué punto va la partida. */
Object.assign(window, { maqueta: { get phase() { return phase; }, get done() { return save.done; }, get ratio() { return ratio; }, get options() { return options.map((o) => o.id); }, get main() { return options.find((o) => o.main)?.id ?? null; }, get libre() { return free(); }, get info() { return renderer.info.render; }, goTo, figs, get world() { return world; }, cam, renderer, post, scene, get otra() { return other3D; } } });
