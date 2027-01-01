// La consola: dibuja todo en una imagen de unos 260 renglones, la pasa a color de 15 bits con tramado y la amplía en cuadros enteros.
import * as THREE from "three";
import { G } from "./base";

export interface Zona { x: number; y: number; w: number; h: number }
export interface Vista { esc: THREE.Scene; cam: THREE.PerspectiveCamera; zona?: Zona | null; /** grupo que se voltea para el reflejo del piso */ espejo?: THREE.Object3D | null; fondo?: THREE.Color; antes?: () => void; /** lienzo de la interfaz donde se copia lo pintado, para verlo encima de una ventana */ copia?: HTMLCanvasElement }

const FIN = /* glsl */`
uniform sampler2D tI; uniform float uNegro, uFalla, uFlash, uT, uVin; uniform vec3 uTinte; uniform vec2 uTam;
varying vec2 vU;
float h1(float x) { return fract(sin(x * 91.7) * 4375.5); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); vec2 q = vec2(p);
  if (uFalla > 0.) { float f = floor(q.y / (3. + 9. * h1(floor(uT * 14.)))); float s = h1(f + floor(uT * 18.)); if (s < uFalla * .6) q.x = mod(q.x + (h1(f * 3.1) - .5) * 90. * uFalla, uTam.x); }
  vec3 c = texelFetch(tI, ivec2(q), 0).rgb;
  if (uFalla > 0. && h1(floor(q.y / 7.) + floor(uT * 9.)) < uFalla * .18) c = c.brg * 1.3;
  vec2 v = (q + .5) / uTam - .5; c *= 1. - dot(v, v) * uVin;
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.16); c = clamp(c, 0., 1.); c = mix(c, c * c * (3. - 2. * c), .42) * 1.06 * uTinte + uFlash; c *= 1. - uNegro;
  int i = (p.x & 3) + (p.y & 3) * 4;
  int b[16] = int[16](-4, 0, -3, 1, 2, -2, 3, -1, -3, 1, -4, 0, 3, -1, 2, -2);
  vec3 n = clamp(c * 255. + float(b[i]) * 1.15 + 2., 0., 255.); n = floor(n / 8.);
  gl_FragColor = vec4(n / 31., 1.);
}`;

export class Consola {
  readonly lienzo: HTMLCanvasElement; readonly r: THREE.WebGLRenderer;
  W = 412; H = 258; k = 7; dpr = 2; ancho = 0; alto = 0;
  negro = 0; falla = 0; flash = 0; vin = 0.55; tinte = new THREE.Vector3(1, 1, 1);
  private rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  private rr = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  private fin: THREE.ShaderMaterial; private ef = new THREE.Scene(); private cf = new THREE.Camera();
  constructor(lienzo: HTMLCanvasElement) {
    this.lienzo = lienzo;
    this.r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, alpha: false, powerPreference: "high-performance" });
    this.r.outputColorSpace = THREE.LinearSRGBColorSpace; this.r.autoClear = false; this.r.info.autoReset = false;
    this.fin = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tI: { value: this.rt.texture }, uNegro: { value: 0 }, uFalla: { value: 0 }, uFlash: { value: 0 }, uT: G.uT, uVin: { value: 0.5 }, uTinte: { value: this.tinte }, uTam: { value: new THREE.Vector2() } }, vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: FIN });
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    const m = new THREE.Mesh(g, this.fin); m.frustumCulled = false; this.ef.add(m); this.mide();
  }
  mide() {
    this.dpr = window.devicePixelRatio || 1; this.ancho = innerWidth; this.alto = innerHeight;
    const A = Math.round(innerWidth * this.dpr), B = Math.round(innerHeight * this.dpr);
    this.k = Math.max(1, Math.floor(B / 236)); this.W = Math.ceil(A / this.k); this.H = Math.ceil(B / this.k);
    this.r.setPixelRatio(1); this.r.setSize(this.W, this.H, false); this.rt.setSize(this.W, this.H); this.rr.setSize(this.W, this.H);
    this.lienzo.style.width = `${(this.W * this.k) / this.dpr}px`; this.lienzo.style.height = `${(this.H * this.k) / this.dpr}px`;
    (this.fin.uniforms.uTam.value as THREE.Vector2).set(this.W, this.H);
    document.documentElement.style.setProperty("--px", `${this.k / this.dpr}px`);
  }
  /** Píxeles de la consola por píxel de la página. */
  get esc() { return this.dpr / this.k; }
  private marco(z?: Zona | null) {
    if (!z) return [0, 0, this.W, this.H] as const;
    const e = this.esc, x = Math.round(z.x * e), y = Math.round(z.y * e), w = Math.max(8, Math.round(z.w * e)), h = Math.max(8, Math.round(z.h * e));
    return [x, this.H - y - h, w, h] as const;
  }
  aspecto(z?: Zona | null) { const m = this.marco(z); return m[2] / m[3]; }
  private pone(t: THREE.WebGLRenderTarget, m: readonly [number, number, number, number]) { t.viewport.set(...(m as [number, number, number, number])); t.scissor.set(...(m as [number, number, number, number])); t.scissorTest = true; this.r.setRenderTarget(t); }
  /** Un objeto suelto al doble de detalle que el mundo, copiado al lienzo de su ventana: lo que lleva escrito se tiene que leer. */
  private lamina(v: Vista) {
    const r = this.r, z = v.zona!, e = Math.min((1.95 / this.k), this.W / z.w, this.H / z.h), w = Math.max(8, Math.round(z.w * e)), h = Math.max(8, Math.round(z.h * e)), u = this.fin.uniforms, c = v.copia!;
    G.uRes.value.set(w, h); v.antes?.(); G.uHayR.value = 0; G.uReflejo.value = null; if (Math.abs(v.cam.aspect - w / h) > 1e-4) { v.cam.aspect = w / h; v.cam.updateProjectionMatrix(); }
    this.pone(this.rt, [0, 0, w, h]); r.setClearColor(v.fondo ?? new THREE.Color(0), 1); r.clear(); r.render(v.esc, v.cam); for (const n of ["uNegro", "uFalla", "uFlash", "uVin"]) u[n].value = 0; r.setRenderTarget(null); r.setViewport(0, 0, this.W, this.H); r.render(this.ef, this.cf);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } c.getContext("2d")?.drawImage(r.domElement, 0, r.domElement.height - h, w, h, 0, 0, w, h);
  }
  pinta(vistas: Vista[], fondo = 0x04090c) {
    const r = this.r; r.info.reset(); for (const v of vistas) if (v.copia) this.lamina(v); vistas = vistas.filter((v) => !v.copia);
    this.rt.viewport.set(0, 0, this.W, this.H); this.rt.scissorTest = false; r.setRenderTarget(this.rt); r.setClearColor(fondo, 1); r.clear();
    for (const v of vistas) {
      const m = this.marco(v.zona); G.uRes.value.set(m[2], m[3]); v.antes?.();
      const a = m[2] / m[3]; if (Math.abs(v.cam.aspect - a) > 1e-4) { v.cam.aspect = a; v.cam.updateProjectionMatrix(); }
      const f = v.fondo ?? new THREE.Color(G.uNiebla.value.x, G.uNiebla.value.y, G.uNiebla.value.z);
      if (v.espejo) {
        this.pone(this.rr, m); r.setClearColor(f, 1); r.clear(); G.uHayR.value = 0; G.uReflejo.value = null; G.uEspejo.value = -1; v.espejo.scale.y = -1;
        v.esc.updateMatrixWorld(true); r.render(v.esc, v.cam); v.espejo.scale.y = 1; G.uEspejo.value = 1; v.esc.updateMatrixWorld(true); G.uHayR.value = 1; G.uReflejo.value = this.rr.texture;
      } else { G.uHayR.value = 0; G.uReflejo.value = null; }
      this.pone(this.rt, m); r.setClearColor(f, 1); r.clear(); r.render(v.esc, v.cam);
    }
    const u = this.fin.uniforms; u.uNegro.value = this.negro; u.uFalla.value = this.falla; u.uFlash.value = this.flash; u.uVin.value = this.vin;
    r.setRenderTarget(null); r.setViewport(0, 0, this.W, this.H); r.render(this.ef, this.cf);
  }
  /** De un punto del mundo a la página. */
  aPagina(p: THREE.Vector3, cam: THREE.PerspectiveCamera, z?: Zona | null) {
    const v = p.clone().project(cam), m = this.marco(z), e = this.esc;
    return { x: (m[0] + (v.x * 0.5 + 0.5) * m[2]) / e, y: (this.H - m[1] - (v.y * 0.5 + 0.5) * m[3]) / e, z: v.z, ve: v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 };
  }
  /** De la página a la pantalla normalizada de la cámara. */
  aRayo(px: number, py: number, z?: Zona | null) { const m = this.marco(z), e = this.esc; return new THREE.Vector2(((px * e - m[0]) / m[2]) * 2 - 1, ((this.H - py * e - m[1]) / m[3]) * 2 - 1); }
}
