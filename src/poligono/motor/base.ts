// Lo que comparten todos los materiales: la rejilla de la imagen pequeña, las luces por grupos y la niebla.
import * as THREE from "three";
THREE.ColorManagement.enabled = false;

export type V3 = [number, number, number];
/** Ocho grupos de luz por cuarto. Cada vértice guarda cuánto recibe de cada grupo y aquí vive su color de ahora. */
export const G = {
  uRes: { value: new THREE.Vector2(412, 258) }, uSalto: { value: 1 }, uAfin: { value: 0.45 }, uEspejo: { value: 1 },
  uLuz: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
  uNiebla: { value: new THREE.Vector3(0.02, 0.05, 0.06) }, uNieblaD: { value: new THREE.Vector3(7, 20, 1) },
  uLintP: { value: new THREE.Vector3() }, uLintD: { value: new THREE.Vector3(0, 0, 1) }, uLintC: { value: new THREE.Vector3() },
  uReflejo: { value: null as THREE.Texture | null }, uHayR: { value: 0 }, uT: { value: 0 },
};

export const azar = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const hex = (c: string): V3 => { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; };
export const color = (c: string | V3 | undefined): V3 => (c === undefined ? [1, 1, 1] : typeof c === "string" ? hex(c) : c);
export const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
export const entre = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const suave = (t: number) => { const x = entre(t, 0, 1); return x * x * (3 - 2 * x); };
export const angulo = (a: number) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

/** Trozo común de los sombreadores de vértices: lleva cada punto a la rejilla de la imagen pequeña. */
export const SALTO = /* glsl */`
uniform vec2 uRes; uniform float uSalto; uniform float uEspejo;
vec4 salta(vec4 p) { if (p.w > .05) { vec2 g = uRes * uSalto * .5; p.xy = floor(p.xy / p.w * g + .5) / g * p.w; } return p; }`;
export const LINTERNA = /* glsl */`
uniform vec3 uLintP; uniform vec3 uLintD; uniform vec3 uLintC;
vec3 linterna(vec3 p, vec3 n) { vec3 d = p - uLintP; float q = length(d); d /= max(q, .001); float c = smoothstep(.86, .975, dot(d, uLintD)); return uLintC * c * (max(0., dot(n, -d)) * .75 + .25) * (.08 + .92 * smoothstep(.35, 2., q)) / (1. + q * q * .06); }`;
export const NIEBLA = /* glsl */`
uniform vec3 uNiebla; uniform vec3 uNieblaD;
vec3 hombro(vec3 c) { return c / (1. + .2 * c * c); }
vec3 niebla(vec3 c, float d) { return mix(c, uNiebla, clamp((d - uNieblaD.x) / (uNieblaD.y - uNieblaD.x), 0., 1.) * uNieblaD.z); }`;
