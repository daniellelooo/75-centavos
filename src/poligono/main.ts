import "@fontsource/play/400.css"; import "@fontsource/play/700.css"; import "@fontsource/goldman/400.css"; import "@fontsource/goldman/700.css"; import "@fontsource/share-tech-mono"; import "@fontsource/vt323";
import * as THREE from "three";
import { G } from "./motor/base"; import { Consola } from "./motor/consola"; import { armaPila } from "./motor/pintura"; import { Persona } from "./motor/gente"; import { ELENCO } from "./motor/vestuario"; import { Cuarto } from "./mundo/cuarto"; import { COMPUTO } from "./mundo/computo";

await Promise.all(["400 20px Play", "700 20px Play", "700 20px Goldman", "20px 'Share Tech Mono'", "20px VT323"].map((f) => document.fonts.load(f)));
const lienzo = document.createElement("canvas"); lienzo.id = "pantalla"; lienzo.style.cssText = "position:fixed;left:0;top:0;image-rendering:pixelated"; document.body.append(lienzo);
const consola = new Consola(lienzo); armaPila();
const gente = Object.fromEntries(Object.entries(ELENCO).map(([k, f]) => [k, new Persona(f)])) as Record<string, Persona>;
const t0 = performance.now(), cuarto = new Cuarto(COMPUTO).armaYa(); console.log("cuarto", Math.round(performance.now() - t0), "ms", cuarto.h.vertices, "vértices");
const cam = new THREE.PerspectiveCamera(50, 1.6, 0.08, 60); let fija = false;
const pon = (p: number[], a: number[], f: number) => { cam.position.set(p[0], p[1], p[2]); cam.lookAt(a[0], a[1], a[2]); cam.fov = f; cam.updateProjectionMatrix(); fija = true; };
let ant = performance.now(); addEventListener("resize", () => consola.mide());
const cuadro = () => { const ya = performance.now(), dt = Math.min(0.05, (ya - ant) / 1000); ant = ya; G.uT.value += dt; const t = G.uT.value; cuarto.toca(dt, t); for (const p of cuarto.gente) { p.paso2(dt, t); cuarto.alumbra(p, dt); } if (!fija) { const c = cuarto.camara(gente.camilo.pos.x, gente.camilo.pos.z); cam.position.set(...c.p); cam.lookAt(...c.a); cam.fov = c.f; cam.updateProjectionMatrix(); } cuarto.activa(t); consola.pinta([{ esc: cuarto.esc, cam, espejo: cuarto.d.reflejo ? cuarto.raiz : null }]); requestAnimationFrame(cuadro); };
cuarto.entra(gente.camilo.pon(0.4, 1.5, -2.4), gente.beatriz.pon(1.0, 1.9, -2.0), gente.wilson.pon(-1.9, 1.3, 0.9)); gente.camilo.gesto = "alegre"; cuadro();
Object.assign(window, { P: { consola, gente, cuarto, cam, pon, G, THREE, Persona } });
