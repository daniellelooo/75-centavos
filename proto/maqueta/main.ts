// La maqueta: una misión entera dentro de un diorama. Arranque, cámara, control y guion.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { M1, PICKUP, EFFECT, type Line } from "../shared/core";
import { findMission } from "../../src/game/missions";
import { buildWorld, SCREEN, type Spot } from "./world";
import { Figure, type Mood } from "./figure";
import { Post } from "./post";
import { Nav, type P2 } from "./nav";
import { snd, startAudio } from "./sound";
import { el, goal, isTalking, openTerminal, pressAdvance, say, showTag, wait as pause, type Terminal } from "./ui";

const Q = new URLSearchParams(location.search);
const AUTO = Q.get("auto") === "1", DIRECT = Q.get("en") === "codigo";
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const K = AUTO ? 0.72 : 1; // la demostración va algo más deprisa
const wait = (ms: number) => pause(ms * K);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

await Promise.all(["800 40px Besley", "600 20px Besley", "500 20px Besley", '600 20px "IBM Plex Mono"', '500 20px "IBM Plex Mono"'].map((f) => document.fonts.load(f).catch(() => [])));

const canvas = document.querySelector<HTMLCanvasElement>("#vista")!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#07060a");
{ const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.16; }
const world = buildWorld(scene), post = new Post(renderer);
const cam = new THREE.PerspectiveCamera(20, 1, 0.3, 90);

const sam = new Figure("sam"), ruth = new Figure("ruth");
sam.position.set(-0.7, 0, 2.55); sam.heading = 0.2; sam.root.rotation.y = 0.2;
ruth.position.set(-4.4, 0, 0.75); ruth.heading = 1.3; ruth.root.rotation.y = 1.3;
scene.add(sam.root, ruth.root);
const RUTH_BOX: [number, number, number, number] = [-4.55, 0.6, -4.25, 0.9];
const nav = new Nav([...world.solid, RUTH_BOX]);
const heldBill = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.31), world.bill.material); heldBill.position.set(0.09, -0.12, 0.05); heldBill.rotation.set(-1.0, 0.15, 0); heldBill.visible = false; heldBill.castShadow = true; sam.hold(heldBill);

type Phase = "portada" | "ruth" | "buscar" | "terminal" | "escena" | "fin";
let phase: Phase = "portada";

// ------------------------------------------------------------------ cámara
interface Shot { pos: THREE.Vector3; look: THREE.Vector3; fov: number; focus?: THREE.Vector3; aperture?: number }
const now: Required<Shot> = { pos: V(15, 13, 26), look: V(-0.6, 0.4, -1), fov: 20, focus: V(0, 1, 0), aperture: 1 };
let shot: () => Shot, from: Required<Shot> | null = null, mt = 1, md = 1;
const mouse = V(0, 0, 0);
const ease = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** Pasa a otro plano en unos segundos, con arranque y frenada. */
const cut = (s: () => Shot, secs: number) => { shot = s; from = { pos: now.pos.clone(), look: now.look.clone(), fov: now.fov, focus: now.focus.clone(), aperture: now.aperture }; mt = 0; md = CALM ? 0.01 : secs * K; return wait(CALM ? 30 : secs * 1000); };
const follow = V(0, 0, 0).copy(sam.position);
const wide = (): Shot => { const a = (CALM ? 0.5 : 0.5 + Math.sin(T * 0.11) * 0.16); return { pos: V(-1 + Math.sin(a) * 31, 17.2, -1.6 + Math.cos(a) * 31), look: V(-3.0, -0.9, 0.6), fov: 25, focus: V(-1, 0.8, -1), aperture: 0.8 }; };
let drop = 0;
const play = (): Shot => {
  drop += ((phase === "escena" ? 1 : 0) - drop) * 0.06; // al hablar, el encuadre deja sitio a la tarjeta
  const l = V(follow.x * 0.72 - 0.35 + drop * 0.3, 0.95, follow.z * 0.5 - 0.95 + drop * 1.1);
  return { pos: l.clone().add(V(7.2 + mouse.x * 0.9, 9.4 - mouse.y * 0.5, 14.6)), look: l, fov: 23.5, focus: V(follow.x * 0.8, 0.9, follow.z * 0.7 - 0.9), aperture: 0.42 };
};
/** Plano de conversación: de lado a los dos, para que se vean las caras, con sitio abajo para la tarjeta. */
const two = (a: Figure, b: Figure): (() => Shot) => {
  const m = a.position.clone().add(b.position).multiplyScalar(0.5), d = b.position.clone().sub(a.position).setY(0).normalize(), n = V(-d.z, 0, d.x);
  if (n.z + n.x * 0.5 < 0) n.negate(); n.applyAxisAngle(V(0, 1, 0), 0.16).multiplyScalar(6.6);
  return () => ({ pos: V(m.x + n.x + mouse.x * 0.3, 2.35, m.z + n.z), look: V(m.x, 0.78, m.z), fov: 20, focus: V(m.x, 1.1, m.z), aperture: 0.9 });
};
/** El cristal llena la pantalla con un marco justo: se calcula para cualquier tamaño de ventana. */
const desk = (): Shot => {
  const W = innerWidth, H = innerHeight, side = W > 1000, h = Math.min(H * 0.75, (side ? W * 0.565 : W * 0.86) * (SCREEN.h / SCREEN.w));
  const vis = (SCREEN.h * H) / h, d = vis / 2 / Math.tan((10 * Math.PI) / 180), cx = side ? W * 0.355 : W / 2;
  const x = SCREEN.x - ((cx - W / 2) / H) * vis, y = SCREEN.y - 0.035 + (0.005 * vis);
  return { pos: V(x, y, SCREEN.z + d), look: V(x, y, SCREEN.z), fov: 20, focus: V(x, y, SCREEN.z), aperture: 0.5 };
};
shot = wide;

function updateCam(dt: number) {
  const s = shot(), f = s.focus ?? s.look, ap = s.aperture ?? 1;
  if (mt < 1 && from) {
    mt = Math.min(1, mt + dt / md); const k = ease(mt);
    now.pos.lerpVectors(from.pos, s.pos, k); now.look.lerpVectors(from.look, s.look, k); now.focus.lerpVectors(from.focus, f, k);
    now.fov = THREE.MathUtils.lerp(from.fov, s.fov, k); now.aperture = THREE.MathUtils.lerp(from.aperture, ap, k);
  } else { now.pos.copy(s.pos); now.look.copy(s.look); now.focus.copy(f); now.fov = s.fov; now.aperture = ap; }
  cam.position.copy(now.pos); cam.lookAt(now.look); cam.fov = now.fov;
  const d = V(0, 0, 0); cam.getWorldDirection(d);
  cam.near = Math.max(0.1, now.pos.distanceTo(now.look) * 0.08); cam.updateProjectionMatrix();
  post.focus = Math.max(0.2, now.focus.clone().sub(now.pos).dot(d)); post.aperture = now.aperture;
}

// ------------------------------------------------------------------ andar
const keys = new Set<string>();
let path: P2[] = [], arrive: (() => void) | null = null, control = false, stepT = 0;
const SPEED = AUTO ? 3.5 : 2.7;
function moveSam(dt: number) {
  let dx = 0, dz = 0;
  if (control) {
    const r = +(keys.has("arrowright") || keys.has("d")) - +(keys.has("arrowleft") || keys.has("a")), u = +(keys.has("arrowup") || keys.has("w")) - +(keys.has("arrowdown") || keys.has("s"));
    if (r || u) { // relativo a la cámara
      const a = Math.atan2(7.2, 14.6), l = Math.hypot(r, u); dx = (r * Math.cos(a) - u * Math.sin(a)) / l; dz = (-r * Math.sin(a) - u * Math.cos(a)) / l; path = []; arrive = null;
    }
  }
  if (!dx && !dz && path.length) {
    const [x, z] = path[0], ex = x - sam.position.x, ez = z - sam.position.z, d = Math.hypot(ex, ez);
    if (d < SPEED * dt * 1.2) { sam.position.set(x, 0, z); path.shift(); if (!path.length) { const a = arrive; arrive = null; sam.walking = 0; a?.(); return; } } else { dx = ex / d; dz = ez / d; }
  }
  const moving = !!(dx || dz);
  if (moving) {
    const s = SPEED * dt, free = path.length ? ([sam.position.x + dx * s, sam.position.z + dz * s] as P2) : nav.step(sam.position.x, sam.position.z, dx * s, dz * s);
    sam.position.x = free[0]; sam.position.z = free[1]; sam.heading = Math.atan2(dx, dz); sam.lookAt = null; sam.gesture = "";
    stepT += dt; if (stepT > 0.3) { stepT = 0; snd.paso(); }
  }
  sam.walking += ((moving ? 1 : 0) - sam.walking) * Math.min(1, dt * 14);
}
const walk = (to: P2) => new Promise<void>((r) => { path = nav.path([sam.position.x, sam.position.z], to); if (!path.length) r(); else arrive = r; });
const face = (f: Figure, x: number, z: number) => { f.heading = Math.atan2(x - f.position.x, z - f.position.z); };
/** Los dos hablando: se miran, pero con el cuerpo abierto hacia la cámara, como en un escenario. */
const stage = (a: Figure, b: Figure) => {
  const s = two(a, b), c = s().pos;
  for (const [f, o] of [[a, b], [b, a]]) {
    face(f, o.position.x, o.position.z); const d = Math.atan2(c.x - f.position.x, c.z - f.position.z) - f.heading;
    f.heading += Math.atan2(Math.sin(d), Math.cos(d)) * 0.42; f.lookAt = V(o.position.x * 0.8 + c.x * 0.2, 1.15, o.position.z * 0.8 + c.z * 0.2);
  }
  return s;
};

// ------------------------------------------------------------------ hablar
const MOODS = new Set(["normal", "sorpresa", "serio", "alegre"]);
async function talk(lines: Line[], gest?: Figure["gesture"]) {
  for (const l of lines) {
    const f = l.who === "ruth" ? ruth : l.who === "sam" ? sam : null, o = f === ruth ? sam : ruth;
    if (f) { f.mood = (MOODS.has(l.mood ?? "") ? l.mood : "normal") as Mood; f.speaking = true; f.gesture = gest ?? ""; o.speaking = false;  }
    const p = say(l, AUTO); if (f) setTimeout(() => (f.speaking = false), Math.min(2600, 300 + l.text.length * (AUTO ? 12 : 20)));
    await p; if (f) { f.speaking = false; f.mood = "normal"; f.gesture = ""; }
  }
}

// ------------------------------------------------------------------ guion
let near: { id: string; label: string; x: number; y: number; z: number } | null = null;
const search = PICKUP.search!;

async function scene1() { // encargo de Ruth
  phase = "escena"; control = false; goal(null);
  void cut(stage(ruth, sam), 1.1);
  await wait(CALM || AUTO ? 200 : 600);
  await talk(M1.briefing);
  ruth.lookAt = sam.lookAt = null; ruth.heading = -1.2; ruth.gesture = "piensa";
  void cut(play, 1.2); phase = "buscar"; control = true; goal(search.goal);
}
async function inspect(s: Spot) {
  phase = "escena"; control = false; face(sam, s.look[0], s.look[2]); sam.lookAt = V(...s.look); await wait(180);
  if (s.id === "calendar") {
    void cut(() => ({ pos: V(1.9, 2.75, 1.6), look: V(-1.05, 1.62, -4.2), fov: 24, focus: V(-1.02, 1.9, -4.3), aperture: 1 }), 0.9);
    sam.gesture = "senala"; await wait(500); world.state.calTarget = 1; snd.papel(); await wait(500);
    await talk([PICKUP.lines[0]]); snd.papel(); world.state.billTaken = true; heldBill.visible = true; sam.gesture = "papel"; sam.heading = 0.5; sam.lookAt = null; world.state.calTarget = 0; await wait(300);
    await talk(PICKUP.lines.slice(1), "papel"); void cut(play, 1);
    phase = "terminal"; goal("Lleva la factura a tu terminal."); sam.gesture = "";
  } else {
    sam.gesture = s.id === "ruth-terminal" ? "" : "piensa";
    if (s.id === "ruth-terminal") face(ruth, sam.position.x, sam.position.z);
    await talk(search.misses[s.id], s.id === "ruth-terminal" ? "" : "piensa"); phase = "buscar";
  }
  sam.lookAt = null; control = true;
}

let term: Terminal | null = null, diving = false;
async function code() {
  phase = "escena"; control = false; diving = true; goal(null); snd.silla();
  sam.heading = Math.PI; world.chair.rotation.y = 0; sam.position.set(-3.05, 0, -1.8); sam.sitting = true; heldBill.visible = false; sam.typing = true;
  world.state.screen = ["LBL-VAX", "", ">"];
  void cut(desk, DIRECT ? 0.01 : 1.7); await wait(DIRECT ? 60 : CALM ? 60 : 1150);
  world.chair.visible = false; sam.root.visible = false; world.state.screen = [];
  await wait(DIRECT ? 100 : 550);
  term = openTerminal((v) => { world.state.vax = v.pass ? 5 : 1; world.state.alarm = v.pass ? 0 : 1; setTimeout(() => (world.state.alarm = 0), 260); });
  if (AUTO) { await wait(500); await term.type(M1.hints[M1.hints.length - 1]); await wait(250); void term.run(); }
  const v = await term.done; term.destroy(); term = null; diving = false;
  sam.root.visible = world.chair.visible = true; sam.typing = false;
  if (!v) { sam.sitting = false; sam.position.set(-3.05, 0, -1.45); world.chair.rotation.y = 0.5; heldBill.visible = true; void cut(play, 1.1); phase = "terminal"; control = true; goal("Lleva la factura a tu terminal."); return; }
  world.state.screen = ["> " + v.logs[0], "", ">"];
  await success();
}

async function success() {
  const printerShot = (): Shot => ({ pos: V(4.75, 2.35, 3.0), look: V(3.0, 1.02, -0.65), fov: 26, focus: V(3.4, 1.2, -0.6), aperture: 0.6 });
  sam.sitting = false; sam.position.set(1.6, 0, -1.0); sam.heading = 1.1; sam.lookAt = V(3.5, 1.2, -0.6);
  world.setPrint(["", EFFECT.print ?? ""]);
  void cut(printerShot, 1.6); world.state.flicker = CALM ? 0 : 0.55; await wait(1100);
  world.state.print = 0; const pr = setInterval(() => snd.matriz(), 115);
  // Ruth cruza el cuarto a mirar
  ruth.gesture = ""; ruth.position.set(1.0, 0, -2.3); ruthTo = [2.5, -0.95];
  await wait(1900); clearInterval(pr); world.state.vax = 1.6;
  ruth.heading = 0.75; ruth.lookAt = V(3.5, 1.2, -0.6); await wait(250);
  await talk((EFFECT.barks ?? []).map(([who, text]) => ({ who: who as Line["who"], text, mood: "alegre" })));
  // la pista, al corcho
  void cut(() => ({ pos: V(-0.4, 2.9, 1.4), look: V(-2.9, 2.0, -4.4), fov: 22, focus: V(-2.8, 2.1, -4.35), aperture: 1 }), 1.3);
  await wait(CALM ? 100 : 1050); world.clue.visible = true; clueT = 0; snd.chincheta(); await wait(900);
  sam.position.set(-1.35, 0, -0.9); ruth.position.set(-0.25, 0, -1.15); ruthTo = null; ruth.walking = 0;
  void cut(stage(sam, ruth), 1.2); await wait(CALM ? 50 : 700);
  await talk(M1.debrief);
  world.state.ring = 1; snd.timbre(); const ring = setInterval(() => { world.state.ring = world.state.ring ? 0 : 1; if (world.state.ring) snd.timbre(); }, 1100);
  sam.mood = "sorpresa"; sam.heading = -2.2; sam.lookAt = V(-2, 0.8, -2.7); ruth.gesture = "senala"; ruth.lookAt = V(-2, 0.8, -2.7); ruth.heading = -2.0;
  await wait(500);
  const next = findMission("m2")!; await talk([next.briefing[0]], "senala"); sam.mood = "normal";
  phase = "fin"; void cut(wide, 3); await wait(1500);
  const end = el("fin", `<p>El teléfono sigue sonando. Lo siguiente:</p><h2>${next.title}</h2><button>Volver a empezar</button>`);
  end.querySelector("button")!.onclick = () => { clearInterval(ring); location.reload(); };
}
let ruthTo: P2 | null = null, clueT = 9;

function use(id: string) {
  if (phase === "ruth" && id === "ruth") void scene1();
  else if (phase === "buscar") {
    if (id === "ruth") void (async () => { phase = "escena"; control = false; void cut(stage(ruth, sam), 0.9); await talk(search.ask); void cut(play, 1); sam.lookAt = ruth.lookAt = null; ruth.heading = -1.2; ruth.gesture = "piensa"; phase = "buscar"; control = true; })();
    else { const s = world.spots.find((q) => q.id === id); if (s) void inspect(s); }
  } else if (phase === "terminal" && id === "terminal") void code();
}
const active = (): { id: string; label: string; at: P2; tip: THREE.Vector3; reach: number }[] => {
  const r = { id: "ruth", label: phase === "ruth" ? "Hablar con Ruth" : "Preguntar a Ruth", at: [ruth.position.x, ruth.position.z] as P2, tip: V(ruth.position.x, 1.95, ruth.position.z), reach: 1.35 };
  if (phase === "ruth") return [r];
  const m = (s: Spot) => ({ id: s.id, label: s.label, at: s.stand, tip: V(s.box.p[0], s.box.p[1] + s.box.s[1] / 2 + 0.12, s.box.p[2]), reach: 0.95 });
  if (phase === "buscar") return [r, ...world.spots.filter((s) => s.id !== "terminal").map(m)];
  if (phase === "terminal") return world.spots.filter((s) => s.id === "terminal").map(m);
  return [];
};
const goTo = async (id: string) => {
  const a = active().find((q) => q.id === id); if (!a) return;
  if (id === "ruth") { if (Math.hypot(sam.position.x - a.at[0], sam.position.z - a.at[1]) > 1.15) await walk([a.at[0] + 1.02, a.at[1] + 0.42]); } else await walk(a.at);
  use(id);
};

// ------------------------------------------------------------------ entrada
window.addEventListener("keydown", (e) => {
  if (term) return; const k = e.key.toLowerCase();
  if (k.startsWith("arrow") || k === " ") e.preventDefault();
  if (phase === "portada") return;
  if ([" ", "enter", "e"].includes(k)) { if (e.repeat) return; if (isTalking()) pressAdvance(); else if (near && control) { path = []; use(near.id); } return; }
  keys.add(k);
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
window.addEventListener("blur", () => keys.clear());
window.addEventListener("pointermove", (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1, 0));
const ray = new THREE.Raycaster(), hits = world.spots.map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s.box.s)); m.position.set(...s.box.p); m.name = s.id; m.updateMatrixWorld(); return m; });
const ruthHit = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.9)); ruthHit.name = "ruth"; ruthHit.position.set(ruth.position.x, 0.9, ruth.position.z); ruthHit.updateMatrixWorld();
const pick = (e: PointerEvent) => { ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2), cam); const ids = new Set(active().map((a) => a.id)); return ray.intersectObjects([...hits, ruthHit].filter((h) => ids.has(h.name)))[0]?.object.name ?? null; };
canvas.addEventListener("pointermove", (e) => (canvas.style.cursor = control && pick(e) ? "pointer" : "default"));
canvas.addEventListener("pointerdown", (e) => {
  startAudio(); if (isTalking()) return pressAdvance(); if (!control) return;
  const id = pick(e); if (id) return void goTo(id);
  const p = ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), 0), V(0, 0, 0)); if (!p) return;
  if (Math.hypot(p.x - world.cat.position.x, p.z - world.cat.position.z) < 0.5) snd.gato();
  void walk([p.x, p.z]);
});

// ------------------------------------------------------------------ bucle
let ratio = Math.min(devicePixelRatio, 2), T = 0, slow = 0.0167, n = 0;
const resize = () => { const W = innerWidth, H = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); cam.aspect = W / H; post.resize(Math.round(W * ratio), Math.round(H * ratio), ratio > 1.3); world.dustMat.uniforms.px.value = ratio; };
window.addEventListener("resize", resize); resize();
const proj = (v: THREE.Vector3) => { const q = v.clone().project(cam); return [(q.x * 0.5 + 0.5) * innerWidth, (0.5 - q.y * 0.5) * innerHeight]; };
const clock = new THREE.Timer();
renderer.setAnimationLoop((ms) => {
  clock.update(ms); const raw = clock.getDelta(), dt = Math.min(raw, 0.05); T += dt; n++;
  // si el equipo no llega, se baja la resolución antes que los fotogramas
  if (n > 45) { slow += (Math.min(raw, 0.05) - slow) * 0.03; if (n > 110 && slow > 0.0183 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); slow = 0.0167; n = 0; resize(); } }
  moveSam(dt);
  if (ruthTo) { const dx = ruthTo[0] - ruth.position.x, dz = ruthTo[1] - ruth.position.z, d = Math.hypot(dx, dz); if (d < 0.05) { ruthTo = null; } else { ruth.position.x += (dx / d) * dt * 1.7; ruth.position.z += (dz / d) * dt * 1.7; ruth.heading = Math.atan2(dx, dz); } }
  ruth.walking += ((ruthTo ? 0.85 : 0) - ruth.walking) * Math.min(1, dt * 12);
  follow.lerp(sam.position, 1 - Math.exp(-dt * 3.2));
  world.state.dive += ((term || diving ? 1 : 0) - world.state.dive) * Math.min(1, dt * 4);
  sam.update(dt); ruth.update(dt); world.update(dt, T); updateCam(dt);
  if (clueT < 1) { clueT = Math.min(1, clueT + dt * 5); world.clue.scale.setScalar(1 + (1 - clueT) * 0.7); world.clue.position.z = -4.38 + (1 - clueT) * 0.5; }
  near = null;
  if (control) { let bd = 9; for (const a of active()) { const d = Math.hypot(a.at[0] - sam.position.x, a.at[1] - sam.position.z); if (d < a.reach && d < bd) { bd = d; near = { id: a.id, label: a.label, x: a.tip.x, y: a.tip.y, z: a.tip.z }; } } }
  if (near) { const [x, y] = proj(V(near.x, near.y, near.z)); showTag(near.label, x, Math.max(90, y)); } else showTag(null);
  if (term) { const a = proj(V(SCREEN.x - SCREEN.w / 2, SCREEN.y - 0.035 + SCREEN.h / 2, SCREEN.z - 0.02)), b = proj(V(SCREEN.x + SCREEN.w / 2, SCREEN.y - 0.035 - SCREEN.h / 2, SCREEN.z - 0.02)); term.place({ x: a[0] - 5, y: a[1] - 4, w: b[0] - a[0] + 10, h: b[1] - a[1] + 8 }); }
  renderer.shadowMap.needsUpdate = n % 2 === 0; // las figuras posan a 14 por segundo: no hace falta más
  post.render(scene, cam, T);
});

// ------------------------------------------------------------------ arranque
async function begin() {
  phase = "escena"; void cut(play, 2.4); await wait(CALM ? 50 : 2000);
  phase = "ruth"; goal("Habla con Ruth."); control = true;
}
/** Se juega sola, con las mismas acciones que haría una persona. */
async function demo() {
  await wait(1500); cover?.classList.add("fuera"); await begin();
  const until = async (p: Phase) => { while (phase !== p) await wait(60); };
  await goTo("ruth"); await until("buscar"); await wait(300);
  await goTo("calendar"); await until("terminal"); await wait(500); await goTo("terminal");
}
let cover: HTMLElement | null = null;
if (DIRECT) { world.state.billTaken = true; void code(); }
else {
  cover = el("portada", `<h1>75 Centavos</h1><p>Aprende JavaScript resolviendo un caso inspirado en hechos reales.</p>${AUTO ? "" : "<button>Empezar</button>"}`);
  if (AUTO) void demo();
  else { const b = cover.querySelector("button")!; b.focus(); b.onclick = () => { startAudio(); cover!.classList.add("fuera"); setTimeout(() => cover?.remove(), 700); canvas.tabIndex = -1; canvas.focus(); void begin(); }; }
}
/** Para las pruebas: en qué punto va la partida. */
Object.assign(window, { maqueta: { get phase() { return phase; }, get ratio() { return ratio; }, ruth: () => proj(V(ruth.position.x, 1.2, ruth.position.z)), get info() { return renderer.info.render; }, goTo } });
