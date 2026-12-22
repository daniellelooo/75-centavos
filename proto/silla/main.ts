// Prototipo B: "La silla de Sam". Primera persona, de noche, en el sótano de Berkeley.
import "@fontsource/vt323/latin-400.css";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { EFFECT, M1, PICKUP, execute, type Line } from "../shared/core";
import { STAGE } from "../../src/game/stage";
import { Crt } from "./crt";
import { build, DESK, type Spot } from "./room";
import { Sound } from "./audio";
import { canvas, texture } from "./tex";

const q = new URLSearchParams(location.search);
const AUTO = q.get("auto") === "1", DIRECT = q.get("en") === "codigo";
const CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sleep = (s: number) => new Promise<void>((r) => setTimeout(r, s * 1000));

await document.fonts.load("48px VT323");
const view = $<HTMLCanvasElement>("#vista"), voice = $("#voz"), nameEl = $("#nombre"), veil = $("#fundido"), cover = $<HTMLButtonElement>("#portada");
const renderer = new THREE.WebGLRenderer({ canvas: view, antialias: false, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#04060a"); scene.fog = new THREE.FogExp2("#0a1118", 0.055);
const cam = new THREE.PerspectiveCamera(46, 16 / 9, 0.03, 30);

// lo que refleja el cristal del tubo: la habitación a la espalda de Sam
const [rc, rg] = canvas(256, 256);
{ rg.fillStyle = "#020303"; rg.fillRect(0, 0, 256, 256); const b = (x: number, y: number, r: number, c: string) => { const k = rg.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, c); k.addColorStop(1, "transparent"); rg.fillStyle = k; rg.fillRect(0, 0, 256, 256); }; b(34, 78, 90, "rgba(255,170,90,.30)"); b(28, 66, 17, "rgba(255,225,180,1)"); b(214, 60, 70, "rgba(70,100,130,.25)"); b(128, 236, 120, "rgba(120,70,30,.28)"); }
const crt = new Crt(M1, texture(rc));
const R = build(scene, renderer, crt.mat, M1, PICKUP.doc!);
const sfx = new Sound();

// ------------------------------------------------------------------ postproceso
const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
const comp = new EffectComposer(renderer, target);
comp.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.34, 0.62, 0.92); comp.addPass(bloom);
comp.addPass(new OutputPass());
const film = new ShaderPass({ uniforms: { tDiffuse: { value: null }, t: { value: 0 }, dark: { value: 0 } }, vertexShader: "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform float t,dark; float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    void main(){ vec2 d=v-.5; float r=dot(d,d); vec2 o=d*r*.0045; vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b);
      float l=dot(c,vec3(.3,.6,.1)); c=mix(c,c*vec3(.93,1.,1.07),(1.-smoothstep(0.,.32,l))*.7); c*=1.-smoothstep(.12,.62,r)*.62;
      c+=(h(gl_FragCoord.xy+fract(t)*vec2(317.,191.))-.5)*.034*(1.1-l*.7); gl_FragColor=vec4(c*(1.-dark),1.); }` });
comp.addPass(film);
let ratio = Math.min(devicePixelRatio, 1.5);
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); comp.setPixelRatio(ratio); comp.setSize(w, h);
  bloom.setSize((w * ratio) / 2, (h * ratio) / 2); cam.aspect = w / h; cam.updateProjectionMatrix();
}
window.addEventListener("resize", resize); resize();

// ------------------------------------------------------------------ cámara
interface Pose { p: THREE.Vector3; yaw: number; pitch: number; fov: number; free: number }
const aim = (p: THREE.Vector3, l: THREE.Vector3, fov = 46, free = 1): Pose => { const d = l.clone().sub(p); return { p: p.clone(), yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)), fov, free }; };
const SEAT = aim(V(0.02, 1.235, 1.0), V(-0.02, 1.06, -0.6), 50);
const wide = aim(V(0.55, 1.5, 2.2), V(-1.0, 1.0, -1.3), 50, 0.2);
const DOOR = aim(V(-1.0, 1.36, 0.1), V(-2.02, 1.33, -4), 17.5, 0.1);
const scrPos = () => { scene.updateMatrixWorld(); return { p: R.scr.getWorldPosition(V(0, 0, 0)), n: V(0, 0, 1).transformDirection(R.scr.matrixWorld) }; };
function termPose(): Pose { const { p, n } = scrPos(), fov = 30, vh = Math.max(R.SH / 0.6, 0.79 / cam.aspect), d = vh / (2 * Math.tan((fov * Math.PI) / 360)); return aim(p.clone().addScaledVector(n, d).add(V(0, -0.012, 0)), p.clone().add(V(0, -0.012, 0)), fov, 0.03); }
const DARK = (): Pose => { const { p, n } = scrPos(); return aim(p.clone().addScaledVector(n, 0.62).add(V(0.02, 0.05, 0)), p.clone().add(V(0, 0, 0)), 36, 0.05); };
const cur: Pose = { ...wide, p: wide.p.clone() };
let look = { x: 0, y: 0 }, ptr = { x: 0, y: 0, px: 0, py: 0 }, move: { a: Pose; b: Pose; t: number; d: number; walk: number; done: () => void } | null = null, bob = 0;
function go(to: Pose, d: number, walk = 0): Promise<void> {
  move?.done(); if (AUTO) d *= 0.66;
  let yaw = to.yaw; while (yaw - cur.yaw > Math.PI) yaw -= Math.PI * 2; while (yaw - cur.yaw < -Math.PI) yaw += Math.PI * 2;
  const b = { ...to, yaw };
  if (CALM) { Object.assign(cur, b, { p: b.p.clone() }); return Promise.resolve(); }
  if (walk) sfx.steps(walk, (d * 1000) / (walk + 0.6), 0.2, 0.16);
  return new Promise((done) => { move = { a: { ...cur, p: cur.p.clone() }, b, t: 0, d, walk, done }; });
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const anims = new Set<(dt: number) => boolean>();
function tween(d: number, f: (k: number) => void, e = ease): Promise<void> { if (CALM && d > 0.5) d = 0.25; return new Promise((r) => { let t = 0; const fn = (dt: number) => { t = Math.min(1, t + dt / d); f(e(t)); renderer.shadowMap.needsUpdate = true; if (t === 1) { r(); return false; } return true; }; anims.add(fn); }); }
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ------------------------------------------------------------------ voz
let skip: (() => void) | null = null, sayId = 0;
const WHO: Record<string, string> = { ruth: "Ruth", sam: "Sam" };
function put(who: string, text: string) { voice.replaceChildren(); if (WHO[who]) { const b = document.createElement("b"); b.className = who; b.textContent = WHO[who]; voice.append(b); } const s = document.createElement("span"); if (!WHO[who]) s.className = who; s.textContent = text; voice.append(s); voice.classList.add("ver"); }
async function say(l: Line | { who: string; text: string }) {
  const id = ++sayId; put(l.who, l.text);
  const ms = AUTO ? 420 + l.text.length * 8 : 1500 + l.text.length * 52;
  await new Promise<void>((r) => { const t = setTimeout(r, ms); skip = () => { clearTimeout(t); r(); }; });
  skip = null; if (id === sayId) voice.classList.remove("ver"); await sleep(AUTO ? 0.05 : 0.16);
}
const hush = () => { sayId++; voice.classList.remove("ver"); };
let idle = 0;
const remind = () => { idle = 0; const id = ++sayId; put("meta", PICKUP.search!.goal); setTimeout(() => { if (id === sayId) hush(); }, 5200); };

// ------------------------------------------------------------------ estado
type State = "portada" | "escena" | "buscar" | "terminal" | "mesa" | "telefono" | "fin";
let state: State = "portada", at: Spot | null = null, hover: Spot | null = null, found = false, askN = 0, spin = 0, tapeOn = false, ringing = false, doorA = 0, fails = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const usable = (s: Spot) => (state === "buscar" ? s.id !== "telefono" && (s.id !== "terminal") : state === "mesa" ? s.id === "terminal" : state === "telefono" ? s.id === "telefono" : false);
function pick(): Spot | null { ray.setFromCamera(ndc, cam); const os = R.spots.filter((s) => usable(s) && s !== at).map((s) => s.hit); const h = ray.intersectObjects(os, false)[0]; return h ? R.spots.find((s) => s.hit === h.object)! : null; }
const setDoor = (a: number) => { doorA = a; R.door.rotation.y = -a; R.frost.uniforms.open.value = Math.min(1, a * 2.2); R.hallL.intensity = a > 0.02 ? 30 : 0; R.ruthM.opacity = a > 0.05 ? 1 : 0; R.ruth.visible = a > 0.05; };
R.ruthM.transparent = true;
setDoor(0); R.frost.uniforms.x.value = 3;

const papers = {
  /** La factura y la nota, de pie a los lados de la pantalla. */
  stand(k: THREE.Mesh, side: number) { const { p } = scrPos(); k.position.set(p.x + side * (side > 0 ? 0.272 : 0.27), DESK + (side > 0 ? 0.255 : 0.3), p.z + 0.062); k.rotation.set(-0.06, side * -0.13, side * -0.022); k.scale.setScalar(1); },
};
async function fly(o: THREE.Mesh, to: () => void, d: number, arc = 0.12) { const p0 = o.position.clone(), r0 = o.quaternion.clone(), s0 = o.scale.x; to(); const p1 = o.position.clone(), r1 = o.quaternion.clone(), s1 = o.scale.x; await tween(d, (k) => { o.position.lerpVectors(p0, p1, k); o.position.y += Math.sin(k * Math.PI) * arc; o.quaternion.slerpQuaternions(r0, r1, k); o.scale.setScalar(lerp(s0, s1, k)); }); }
R.inv.position.set(-3.977, 1.58, -2.5); R.inv.rotation.y = Math.PI / 2; R.inv.scale.setScalar(1.35);

async function opening() {
  state = "escena"; sfx.start(); cover.classList.add("fuera"); $("#sonido").hidden = false; sfx.chair();
  await go(DARK(), AUTO ? 1.9 : 3.4, 2);
  // Ruth aparece en el cristal apagado, a la espalda de Sam
  sfx.step(0.2); const u = crt.mat.uniforms; u.uShift.value = 0.34;
  void tween(AUTO ? 0.8 : 1.6, (k) => { u.uRuth.value = k; u.uShift.value = lerp(0.34, 0.12, k); });
  await sleep(AUTO ? 0.5 : 1.1);
  await say(M1.briefing[0]);
  void tween(1.1, (k) => { u.uRuth.value = 1 - k; u.uShift.value = lerp(0.12, -0.6, k); }); sfx.steps(4, 420, 0.2, 0.09);
  await sleep(AUTO ? 0.35 : 0.8);
  crt.target = 1; crt.show("manual"); sfx.crtOn(); await sleep(AUTO ? 0.5 : 1.2);
  sfx.door(); setDoor(1.35); renderer.shadowMap.needsUpdate = true;
  await go(DOOR, AUTO ? 1.1 : 2.1);
  await say(M1.briefing[1]);
  await say(M1.briefing[2]);
  sfx.door(); R.frost.uniforms.x.value = 0.5; await tween(AUTO ? 0.6 : 1.1, (k) => setDoor(1.35 * (1 - k)));
  void tween(2.4, (k) => { R.frost.uniforms.x.value = lerp(0.5, 0.62, k); R.frost.uniforms.near.value = lerp(1, 0.94, k); });
  state = "buscar"; at = null; await go(SEAT, AUTO ? 0.9 : 1.7); if (!AUTO) remind();
}

async function visit(s: Spot) {
  if (move || state === "escena") return;
  const before = state; hush(); idle = 0; nameEl.style.opacity = "0";
  if (s.id === "terminal") return enterTerminal();
  if (s.id === "telefono") return answer();
  state = "escena"; const from = cur.p.distanceTo(s.eye);
  await go(aim(s.eye, s.look, s.fov ?? 46, 0.32), AUTO ? 1.5 : Math.min(2.6, 0.9 + from * 0.42), Math.max(1, Math.round(from / 0.7)));
  at = s;
  if (before === "buscar") {
    if (s.id === PICKUP.at) return take();
    const S = PICKUP.search!;
    if (s.id === "puerta") { await say(S.ask[askN++ % S.ask.length]); }
    else if (S.misses[s.id]) {
      if (s.id === "poster") { sfx.paper(); void tween(0.8, (k) => { R.post.rotation.x = -0.5 * Math.sin(k * Math.PI * 0.5); }); }
      for (const l of S.misses[s.id]) await say(l);
      if (s.id === "poster") void tween(0.6, (k) => { R.post.rotation.x = -0.5 * (1 - k); });
    }
  }
  state = before;
}
async function back() { if (move || state === "escena") return; if (state === "terminal") { crt.blur(); state = "mesa"; at = null; await go(SEAT, 0.9); return; } if (at) { at = null; hush(); const d = cur.p.distanceTo(SEAT.p); await go(SEAT, Math.min(2.4, 0.9 + d * 0.4), Math.max(1, Math.round(d / 0.7))); } }

async function take() {
  state = "escena"; found = true;
  sfx.paper(); await tween(AUTO ? 0.6 : 1.0, (k) => { R.calPage.rotation.x = -2.05 * k; });
  await say(PICKUP.lines[0]);
  sfx.paper();
  await fly(R.inv, () => { const f = V(0, 0, -1).applyQuaternion(cam.quaternion); R.inv.position.copy(cam.position).addScaledVector(f, 0.36).add(V(0, -0.012, 0)); R.inv.quaternion.copy(cam.quaternion); R.inv.scale.setScalar(1); }, AUTO ? 0.6 : 0.9, 0.03);
  void tween(0.7, (k) => { R.calPage.rotation.x = -2.05 * (1 - k); });
  await say(PICKUP.lines[1]);
  void fly(R.inv, () => { R.inv.position.set(-0.02, 0.6, 0.62); R.inv.rotation.set(-0.9, 0, 0); }, 0.6, 0);
  at = null; const down = aim(V(-0.03, 1.3, 0.86), V(-0.2, DESK, 0.12), 42, 0.12);
  await go(down, AUTO ? 1.6 : 2.6, 4);
  R.inv.rotation.set(-1.2, 0, 0.1); R.inv.position.set(0.12, 0.9, 0.7);
  void fly(R.inv, () => { R.inv.position.set(0.31, DESK + 0.004, 0.16); R.inv.rotation.set(-Math.PI / 2, 0, -0.12); }, 0.6, 0.02); sfx.paper();
  // la mano de Ruth deja la nota
  const H = R.rHand, N = R.noteO, hx = (x: number, y: number) => { H.position.set(x - 0.165, DESK + 0.004 + y, 0.155); H.rotation.set(0.05, 0.16, y * 0.6); N.position.set(x + 0.0, DESK + 0.0045 + y * 0.7, 0.165); N.rotation.set(-Math.PI / 2, 0, 0.1); };
  H.visible = N.visible = true; hx(-1.0, 0.13);
  await tween(AUTO ? 0.8 : 1.3, (k) => hx(lerp(-1.0, -0.25, k), 0.13 * (1 - k) ** 2));
  sfx.paper(); await sleep(AUTO ? 0.35 : 0.8);
  void tween(AUTO ? 0.7 : 1.2, (k) => { H.position.x = lerp(-0.415, -1.25, k); H.position.y = DESK + 0.004 + 0.1 * k; }).then(() => { H.visible = false; });
  await sleep(AUTO ? 0.25 : 1.4);
  void enterTerminal();
}
async function enterTerminal(first = true) {
  state = "escena"; at = null;
  if (first) { void fly(R.inv, () => papers.stand(R.inv, 1), 0.9, 0.05); void fly(R.noteO, () => papers.stand(R.noteO, -1), 0.9, 0.05); }
  await go(termPose(), AUTO ? 1 : 1.3); state = "terminal"; crt.focus();
  if (AUTO) void autoType();
}
crt.onLeave = () => void back();
crt.onRun = async (code) => {
  crt.setBusy(true); sfx.relay(); await sleep(0.35);
  const v = await execute(M1, code); const logs = v.logs.slice(0, 2).map((l) => ({ text: l, kind: "fuerte" as const }));
  if (!v.pass) { fails++; sfx.fail(); crt.report([...logs, { text: v.feedback, kind: "mal" }], v.line ?? 0); if (!CALM) void tween(0.5, (k) => { lampK = 1 - 0.35 * Math.sin(k * 21) * (1 - k); }); return; }
  sfx.ok(); crt.report([...logs, { text: v.feedback, kind: "bien" }]); crt.blur(); state = "escena";
  await sleep(AUTO ? 0.8 : 1.7); void finale();
};
let lampK = 1;
async function finale() {

  tapeOn = true; sfx.tape(); R.ledsM.uniforms.busy.value = 1;
  void tween(1.2, (k) => { R.prL.intensity = 3.4 * k; });
  await go(aim(V(2.5, 1.42, -1.12), V(3.36, 1.1, -1.15), 40, 0.12), AUTO ? 1.7 : 2.7, 3);
  R.printed.push(EFFECT.print ?? ""); sfx.print(1, 0.75);
  await tween(0.8, (k) => { R.carriage.position.x = -0.2 + 0.32 * k; }, (t) => t);
  sfx.print(3, 0.24); for (let i = 1; i <= 4; i++) { await tween(0.16, (k) => { R.drawPaper((i - 1 + k) * 72); R.roller.rotation.x += 0.05; }); await sleep(0.05); }
  void tween(0.5, (k) => { R.carriage.position.x = 0.12 - 0.32 * k; });
  for (const [w, t] of EFFECT.barks ?? []) await say({ who: w, text: t });
  void go(SEAT, AUTO ? 1.5 : 2.4, 3);
  for (const l of M1.debrief) await say(l);
  ringing = true; sfx.ring(); state = "telefono"; const t = R.spots.find((s) => s.id === "telefono")!;
  await go(aim(V(0.1, 1.24, 0.95), V(0.5, 0.86, 0.1), 44, 0.4), AUTO ? 0.8 : 1.4);
  idle = 0; if (AUTO) { await sleep(0.6); void answer(); } void t;
}
async function answer() {
  if (state !== "telefono") return; state = "escena"; const s = R.spots.find((x) => x.id === "telefono")!;
  await go(aim(s.eye, s.look, 40, 0.1), AUTO ? 0.6 : 1); ringing = false; sfx.stopRing(); sfx.lift(); sfx.drone();
  const p = R.hs.position.clone(); void tween(0.9, (k) => { R.hs.position.set(p.x - 0.05 * k, p.y + 0.42 * k, p.z + 0.32 * k); R.hs.rotation.set(0.5 * k, 0.4 * k, -0.7 * k); });
  void tween(2.5, (k) => { lampK = 1 - 0.55 * k; });
  for (const l of STAGE.m2.pickup!.lines) await say(l);
  state = "fin"; await tween(AUTO ? 0.7 : 1.4, (k) => { film.uniforms.dark.value = k; });
  const end = document.createElement("div"); end.id = "cierre"; end.innerHTML = `<h1>75 Centavos</h1><button type="button">Volver a sentarse</button>`; document.body.append(end); end.querySelector("button")!.onclick = () => location.reload(); requestAnimationFrame(() => end.classList.add("ver"));
}

// ------------------------------------------------------------------ entrada
function press(code: string) { const k = R.keys.get(code); if (k) { k.v = 1; renderer.shadowMap.needsUpdate = true; } sfx.key(); }
window.addEventListener("keydown", (e) => {
  if (state === "terminal") { if (e.key === "Escape") { e.preventDefault(); void back(); return; } if (!e.repeat) press(e.code); if (document.activeElement !== crt.input && !(document.activeElement instanceof HTMLButtonElement)) crt.focus(); return; }
  if (document.activeElement instanceof HTMLButtonElement) return;
  if (skip && (e.key === " " || e.key === "Enter")) { e.preventDefault(); skip(); return; }
  if (e.key === "Escape") return void back();
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const l = R.spots.filter((s) => usable(s) && s !== at); if (!l.length || move) return; const i = (l.indexOf(kbd!) + (e.key === "ArrowRight" ? 1 : l.length - 1)) % l.length; kbd = l[Math.max(0, i)]; hover = kbd; const t = aim(cur.p, kbd.look.lengthSq() ? kbd.look : kbd.hit.position, 46, 1); void go(t, 0.55); showName(kbd, innerWidth / 2, innerHeight / 2); }
  if (e.key === "Enter" && kbd && usable(kbd)) { const s = kbd; kbd = null; void visit(s); }
});
let kbd: Spot | null = null;
const uvOfScreen = () => { ray.setFromCamera(ndc, cam); return ray.intersectObject(R.scr, false)[0]?.uv; };
function showName(s: Spot | null, x: number, y: number) { nameEl.style.opacity = s ? "1" : "0"; if (s) { nameEl.textContent = s.name; const w = nameEl.offsetWidth; nameEl.style.transform = `translate(${Math.min(innerWidth - w - 14, x + 18)}px, ${Math.max(10, y - 34)}px)`; } }
window.addEventListener("pointermove", (e) => { kbd = null; idle = 0; ptr = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1, px: e.clientX, py: e.clientY }; ndc.set(ptr.x, -ptr.y); });
document.addEventListener("pointerleave", () => { ptr.x *= 0.7; });
view.addEventListener("pointerdown", (e) => {
  ndc.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); e.preventDefault();
  if (skip) { skip(); return; }
  if (state === "terminal") { const uv = uvOfScreen(); if (uv) crt.click(uv); else crt.focus(); return; }
  if (state === "mesa" && uvOfScreen()) { void enterTerminal(false); return; }
  const s = pick(); if (s) void visit(s); else if (at) void back();
});
cover.addEventListener("click", () => { if (state === "portada") void opening(); });
$("#sonido").addEventListener("click", (e) => { sfx.mute(!sfx.muted); const b = e.currentTarget as HTMLButtonElement; b.textContent = sfx.muted ? "Activar sonido" : "Silenciar"; b.setAttribute("aria-pressed", String(sfx.muted)); view.focus(); });

// ------------------------------------------------------------------ demostración automática
async function autoType() {
  await sleep(0.7); crt.show("editor"); await sleep(0.2);
  const type = async (s: string, ms: number) => { for (const ch of s) { const i = crt.input; i.setRangeText(ch, i.selectionStart, i.selectionEnd, "end"); crt.touch(); press(ch === "\n" ? "Enter" : ch === " " ? "Space" : /[a-z]/i.test(ch) ? `Key${ch.toUpperCase()}` : /\d/.test(ch) ? `Digit${ch}` : "Period"); await sleep(ms); } };
  await type("let facturado;\nconsole.log(facturado);", 0.02); crt.onRun(crt.code); await sleep(1.6);
  crt.input.value = M1.starter; crt.input.setSelectionRange(99, 99); await type(M1.hints[M1.hints.length - 1], 0.025); crt.onRun(crt.code);
}
async function autoPlay() { ndc.set(0, 0); await sleep(0.7); await opening(); await sleep(0.25); void visit(R.spots.find((s) => s.id === PICKUP.at)!); }

// ------------------------------------------------------------------ bucle
let last = performance.now(), slow = 0, frames = 0, spent = 0, flash = 0, nextFlash = 9;
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; const t = now / 1000;
  for (const f of anims) if (!f(dt)) anims.delete(f);
  if (move) { const m = move; m.t = Math.min(1, m.t + dt / m.d); const k = ease(m.t); cur.p.lerpVectors(m.a.p, m.b.p, k); cur.yaw = lerp(m.a.yaw, m.b.yaw, k); cur.pitch = lerp(m.a.pitch, m.b.pitch, k); cur.fov = lerp(m.a.fov, m.b.fov, k); cur.free = lerp(m.a.free, m.b.free, k); bob = m.walk ? Math.abs(Math.sin(m.t * Math.PI * m.walk)) * 0.018 * Math.sin(m.t * Math.PI) : 0; if (m.t === 1) { move = null; m.done(); } }
  const f = AUTO ? 0 : cur.free, kx = 1 - Math.exp(-dt * 6.5);
  look.x += (-ptr.x * 0.62 * f - look.x) * kx; look.y += (-ptr.y * 0.3 * f - look.y) * kx;
  if (!move && !AUTO && (state === "buscar" || state === "mesa") && !at && Math.abs(ptr.x) > 0.8) cur.yaw -= Math.sign(ptr.x) * (Math.abs(ptr.x) - 0.8) * 5 * dt * 1.4;
  const br = CALM ? 0 : 1;
  cam.position.copy(cur.p); cam.position.y += -bob + Math.sin(t * 1.1) * 0.0022 * br * Math.min(1, cur.free * 3 + 0.12); cam.position.x += Math.sin(t * 0.63) * 0.0018 * br * Math.min(1, cur.free * 3);
  // lejos de la lámpara la vista se acostumbra a la oscuridad
  { const far = Math.min(1, Math.max(0, (cur.p.distanceTo(SEAT.p) - 1.1) / 1.4)) * (state === "portada" || state === "fin" ? 0 : 1); R.eyes.intensity += ((R.prL.intensity > 0.5 ? 0.25 : 2.1) * far - R.eyes.intensity) * (1 - Math.exp(-dt * 2.4)); R.eyes.position.set(cam.position.x + Math.cos(cur.yaw) * -0.35, cam.position.y + 0.42, cam.position.z + Math.sin(cur.yaw) * 0.35); }
  cam.rotation.set(cur.pitch + look.y, cur.yaw + look.x, 0, "YXZ");
  const nf = cam.aspect < 1.4 ? cur.fov * Math.min(1.5, 1.4 / cam.aspect) : cur.fov; if (Math.abs(nf - cam.fov) > 0.001 && cur.free > 0.04) { cam.fov = nf; cam.updateProjectionMatrix(); } else if (Math.abs(cur.fov - cam.fov) > 0.001) { cam.fov = cur.fov; cam.updateProjectionMatrix(); }
  crt.update(dt, CALM ? 0 : t); const on = crt.power;
  R.glow.intensity = on * 5.2 * crt.mat.uniforms.uFlick.value; (R.led.material as THREE.MeshBasicMaterial).color.setRGB(0.1 + on * 3, 0.03 + on * 0.5, 0.01);
  R.lampL.intensity = 2.9 * lampK; R.bounce.intensity = 0.24 * lampK;
  R.rain.uniforms.t.value = CALM ? 0 : t; R.ledsM.uniforms.t.value = t; R.vaxL.intensity = 0.2 + 0.04 * Math.sin(t * 9) * br;
  if (!CALM && t > nextFlash) { flash = 1; nextFlash = t + 16 + Math.random() * 22; } flash *= Math.exp(-dt * 7); R.rain.uniforms.flash.value = flash * (0.6 + 0.4 * Math.sin(t * 70)); R.moon.intensity = 46 * (1 + flash * 2.4);
  spin += ((tapeOn ? 5.5 : 0) - spin) * dt * 1.4; R.reels.forEach((r, i) => { r.rotation.z -= spin * dt * (i % 2 ? 0.8 : 1.15) * (Math.sin(t * 0.9 + (i >> 1) * 2) > -0.55 ? 1 : -0.5); });
  (R.phoneLed.material as THREE.MeshBasicMaterial).color.setRGB(ringing && Math.sin(t * 13) > 0 ? 6 : 0.12, ringing && Math.sin(t * 13) > 0 ? 0.35 : 0.02, 0.02); if (ringing && !CALM) R.hs.rotation.z = Math.sin(t * 75) * 0.006 * (t % 3 < 1.4 ? 1 : 0);
  for (const k of R.keys.values()) if (k.v > 0) { k.v = Math.max(0, k.v - dt * 7); k.o.position.y = k.y - 0.0046 * Math.min(1, k.v * 1.6); }
  if (!CALM) { const a = R.dust.geometry.attributes.position; for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) + Math.sin(t * 0.3 + i) * 0.00012 - 0.00004); a.setX(i, a.getX(i) + Math.cos(t * 0.21 + i * 1.7) * 0.0001); if (a.getY(i) < 0.75) a.setY(i, 2.1); } a.needsUpdate = true; film.uniforms.t.value = t % 10; }
  if (!kbd) { cam.updateMatrixWorld(); hover = move || skip || AUTO ? null : pick(); showName(hover, ptr.px, ptr.py); }
  view.className = state === "terminal" ? (crt.manual ? "sobre" : "texto") : hover ? "sobre" : "";
  if (state === "buscar" && !AUTO && !at) { idle += dt; if (idle > 16) remind(); }
  comp.render(dt);
  // si el equipo no llega, se baja la resolución antes que los fotogramas
  frames++; spent += now - prev; prev = now; if (frames === 45) { if (spent / frames > 21 && document.visibilityState === "visible") { if (++slow > 1 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); slow = 0; resize(); } } else slow = 0; frames = 0; spent = 0; }
}
let prev = performance.now();
renderer.shadowMap.needsUpdate = true;
renderer.compile(scene, cam);
renderer.setAnimationLoop(frame);
void tween(1.4, (k) => { veil.style.opacity = String(1 - k); });
if (DIRECT) { found = true; crt.power = crt.target = 1; crt.show(q.get("manual") ? "manual" : "editor"); cover.classList.add("fuera"); $("#sonido").hidden = false; R.noteO.visible = true; papers.stand(R.inv, 1); papers.stand(R.noteO, -1); Object.assign(cur, termPose()); state = "terminal"; crt.focus(); window.addEventListener("pointerdown", () => sfx.start(), { once: true }); window.addEventListener("keydown", () => sfx.start(), { once: true }); renderer.shadowMap.needsUpdate = true; }
else if (AUTO) void autoPlay();
void found; void doorA;
if (import.meta.env.DEV) Object.assign(window, { silla: { foto: () => { frame(performance.now()); return view.toDataURL('image/jpeg', 0.93); }, avanza: (n: number) => { for (let i = 0; i < n; i++) frame(last + 50); }, para: (si: boolean) => renderer.setAnimationLoop(si ? null : frame), R, cur, cam, crt, go, aim, V, setDoor, visit, renderer, estado: () => state, ratio: () => ratio, fija: (r: number) => { ratio = r; slow = -99; resize(); }, tomar: (p: Pose) => { move = null; Object.assign(cur, p); }, film, scene } });
