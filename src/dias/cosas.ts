// Lo que hay sobre la mesa y alrededor: se puede tocar cuando Lena levanta la vista.
import * as THREE from "three";
import type { Juego } from "./juego";
import { suena } from "./pc/escritorio";
import { h } from "./pc/escritorio";

interface Cosa { nombre: string; p: [number, number, number]; r: number; dice?: string[]; suena?: string; hace?: (j: Juego) => void }
const COSAS: Cosa[] = [
  { nombre: "Volver al PC", p: [-0.13, 1.045, 0], r: 0.24, hace: (j) => void j.va("pc") },
  { nombre: "Lámpara de lava", p: [-0.95, 0.95, -0.3], r: 0.14, suena: "burbuja", dice: ["Sube, baja, sube. Es la que más trabaja aquí.", "Si la miras cinco minutos seguidos, se te ocurre una idea. Ya van dos horas.", "La etiqueta dice «no mover cuando esté caliente». Siempre está caliente."] },
  { nombre: "Bolígrafos", p: [-0.62, 0.84, -0.02], r: 0.09, suena: "tapa", dice: ["Tres bolígrafos. Escriben dos.", "El coral es de Wes. No sabe que lo tengo."] },
  { nombre: "Vaso de café", p: [0.56, 0.81, 0.12], r: 0.08, suena: "gota", dice: ["Café de ayer.", "Puede que de anteayer.", "Ya no es café. Es un experimento."] },
  { nombre: "Teléfono", p: [0.94, 0.8, -0.16], r: 0.14, suena: "telefono", dice: ["Nadie llama. Usan el correo, que es lo moderno.", "Era para Kraus. Una tienda de sofás.", "Una voz dijo «estimados» y colgó."] },
  { nombre: "Cactus", p: [0.78, 0.9, -0.42], r: 0.13, suena: "pincho", dice: ["El cactus es el único que duerme.", "Lo riego una vez al mes. O sea, cuando me acuerdo.", "Pincha. Está perfecto."] },
  { nombre: "Discos de instalación", p: [0.66, 0.8, -0.38], r: 0.08, suena: "tapa", dice: ["Seis discos para instalar el navegador. Falta el cuatro. Siempre falta el cuatro."] },
  { nombre: "Ventilador", p: [1.06, 1.55, -0.6], r: 0.14, suena: "tic", hace: (j) => { const x = j.extra(); x.aire = x.aire === "no" ? "" : "no"; j.o.aire(x.aire !== "no"); j.ui.piensa(x.aire === "no" ? "Qué silencio." : "Mejor así.", 1.8); } },
  { nombre: "Libreta de pistas", p: [-1.23, 1.07, 0.1], r: 0.34, hace: (j) => j.ui.alLibreta() },
  { nombre: "Ventana", p: [3.35, 1.72, -5.5], r: 0.95, dice: ["California. Dicen que hay playa.", "Desde aquí se ve el estacionamiento y un pedazo de futuro.", "Una paloma nos mira. Seguro que también es de Coloso."] },
  { nombre: "Cuarto de servidores", p: [-4, 1.5, -5.5], r: 0.8, dice: ["«No abrir, hace frío». Y por debajo de la puerta sale olor a café.", "La luz de ahí no se apaga nunca."] },
  { nombre: "El letrero", p: [-0.9, 2.3, -5.5], r: 0.8, dice: ["El letrero costó más que los computadores.", "Nébula: 4 empleados, 10 ingenieros. Las cuentas no dan."] },
];
export function cosas(j: Juego) {
  const rot = h("div", "rotulo"), veces = new Map<string, number>(); rot.hidden = true; document.body.append(rot); let cerca: Cosa | null = null; const v = new THREE.Vector3(), q = new THREE.Vector3(), lienzo = j.o.r.domElement; let rx = -1, ry = -1;
  const libre = () => j.donde === "silla" && !j.escena && !j.ui.hablando && !document.querySelector(".velo,.portada,.dia:not([hidden])");
  const busca = (x: number, y: number) => { let m: Cosa | null = null, d = 1e9; for (const c of COSAS) { v.set(...c.p).project(j.o.cam.cam); if (v.z > 1) continue; q.set(c.p[0], c.p[1] + c.r, c.p[2]).project(j.o.cam.cam); const px = (v.x * 0.5 + 0.5) * j.o.W, py = (0.5 - v.y * 0.5) * j.o.H, r = Math.max(22, Math.abs(q.y - v.y) * 0.5 * j.o.H), k = Math.hypot(px - x, py - y) / r; if (k < 1 && k < d) { d = k; m = c; } } return m; };
  window.addEventListener("pointermove", (e) => { rx = e.clientX; ry = e.clientY; j.o.cam.raton = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 }; });
  const antes = j.cada; j.cada = (dt, t) => { antes(dt, t); const c = libre() && rx >= 0 ? busca(rx, ry) : null; if (c !== cerca) { cerca = c; rot.hidden = !c; lienzo.style.cursor = c ? "pointer" : ""; if (c) rot.textContent = c.nombre; } if (c) { v.set(c.p[0], c.p[1] + c.r * 0.9, c.p[2]).project(j.o.cam.cam); rot.style.left = `${Math.max(110, Math.min(innerWidth - 110, (v.x * 0.5 + 0.5) * j.o.W))}px`; rot.style.top = `${Math.max(64, (0.5 - v.y * 0.5) * j.o.H)}px`; } };
  lienzo.addEventListener("click", (e) => { if (!libre()) return; const c = busca(e.clientX, e.clientY); if (!c) return; suena.fn(c.suena ?? "tic"); c.hace?.(j); if (c.dice) { const n = veces.get(c.nombre) ?? 0; veces.set(c.nombre, n + 1); j.ui.piensa(c.dice[n % c.dice.length], 3.6); } });
  // de vez en cuando alguien cruza la oficina
  const ronda = () => { setTimeout(() => { if (libre() && !document.hidden) { const g = j.o.gente, p = [g.wes, g.kraus, g.wes, g.dot][Math.floor(Math.random() * 4)], d = Math.random() < 0.5 ? -1 : 1; if (!p.visible) void p.pasa(-1.6 * d, 1.6 * d, 0.7 + Math.random() * 0.4); } ronda(); }, 28000 + Math.random() * 20000); }; ronda();
}
