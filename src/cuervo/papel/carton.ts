// La luz del libro. Un solo sombreador para todo lo que es papel: tinta plana con grano, fibra con un relieve mínimo,
// canto sin tinta, un foco con sombra que se abre con la distancia (PCSS), una segunda sombra muy ancha que hace de
// oclusión y hasta dos lámparas dentro de la escena.
import * as THREE from "three";
import { azar } from "./tinta";
import { hoja, textura, type Recorte } from "./tijera";

/** Calidad: muestras para buscar quién tapa y para suavizar, en la sombra principal y en la oclusión. */
export const CAL = { nb: 8, nf: 12, tb: 5, tf: 8, mapa: 2048, techo: 512, baja: 0.5 };
if (import.meta.env.DEV) { const q = new URLSearchParams(location.search).get("cal")?.split(",").map(Number); if (q) [CAL.nb, CAL.nf, CAL.tb, CAL.tf, CAL.mapa, CAL.techo, CAL.baja] = q as [number, number, number, number, number, number, number]; }
const MM = /* glsl */ `
#ifdef USE_INSTANCING
  mat4 mm = modelMatrix*instanceMatrix;
#else
  mat4 mm = modelMatrix;
#endif
`;
const VERT = /* glsl */ `varying vec3 vW, vN, vNo, vX, vY; varying vec2 vU, vP;
void main(){ ${MM}
  vec4 w = mm*vec4(position,1.); mat3 m = mat3(mm); vW = w.xyz; vN = m*normal; vNo = normal; vX = m[0]; vY = m[1]; vU = uv; vP = position.xy; gl_Position = projectionMatrix*viewMatrix*w; }`;
/** Las sombras se calculan aparte a media resolución, con la profundidad al lado para no mezclar una hoja con la de atrás. */
const VERT_S = /* glsl */ `varying vec3 vW, vN; void main(){ ${MM} vec4 w = mm*vec4(position,1.); vW = w.xyz; vN = mat3(mm)*normal; gl_Position = projectionMatrix*viewMatrix*w; }`;
const FRAG_S = /* glsl */ `
uniform sampler2D uSombra, uTecho; uniform mat4 uSombraM, uTechoM; uniform mat3 uSombraV, uTechoV; uniform vec3 uSombraT, uTechoT, uLuz; varying vec3 vW, vN;
float az(vec2 p){ return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
vec2 vogel(float i, float n, float a){ float r = sqrt((i+.5)/n), t = i*2.39996323+a; return r*vec2(cos(t),sin(t)); }
// T = ancho, alto y fondo del cono ortográfico; la pendiente del plano evita que una hoja se dé sombra a sí misma.
float tapa(sampler2D s, mat4 M, mat3 V, vec3 T, vec3 w, vec3 n, float pen, float mn, float mx, float a, float sesgo, int nb, int nf){
  vec3 q = (M*vec4(w+n*sesgo,1.)).xyz; if(q.x<.001||q.y<.001||q.x>.999||q.y>.999||q.z>1.) return 1.;
  vec3 nl = V*n; vec2 g = clamp(nl.xy/max(abs(nl.z),.06), -7., 7.)*sign(nl.z)*T.xy/T.z; float z = q.z-.0006, sm=0., c=0.;
  for(int i=0;i<nb;i++){ vec2 o = vogel(float(i),float(nb),a)*mx*.8; float d = texture2D(s,q.xy+o).r; if(d < z+dot(o,g)){ sm += d; c += 1.; } }
  if(c<.5) return 1.; float r = clamp((z-sm/c)*T.z*pen/T.x, mn, mx), l=0.;
  for(int i=0;i<nf;i++){ vec2 o = vogel(float(i),float(nf),a)*r; l += step(z+dot(o,g), texture2D(s,q.xy+o).r); }
  return l/float(nf);
}
void main(){
  vec3 n = normalize(vN); float a = az(gl_FragCoord.xy)*6.2831853, nl = dot(n,uLuz);
  float s = nl>0. ? tapa(uSombra,uSombraM,uSombraV,uSombraT,vW,n,.17,.00045,.016,a,.006,NB,NF) : 0., o = tapa(uTecho,uTechoM,uTechoV,uTechoT,vW,n,.9,.006,.05,a+1.7,.02,TB,TF);
  float d = clamp(1./gl_FragCoord.w/60.,0.,.9999)*255.; gl_FragColor = vec4(s, o, floor(d)/255., fract(d));
}`;
const FRAG = /* glsl */ `
uniform sampler2D uMapa, uFibra, uBaja; uniform vec2 uBajaK; uniform vec3 uFondo, uLuz, uLuzC, uCielo, uSuelo, uPapel, uDorso; uniform vec4 uFoco; uniform vec3 uPuntoP[2]; uniform vec4 uPuntoC[2]; uniform float uBrillo, uGrano, uTapa, uSepia;
varying vec3 vW, vN, vNo, vX, vY; varying vec2 vU, vP;
void main(){
  vec4 f = texture2D(uFibra, vP*.62); bool frente = vNo.z>.5, atras = vNo.z<-.5; vec3 b = frente ? texture2D(uMapa,vU).rgb : atras ? uDorso : uPapel;
  float ink = 1.-min(min(b.r,b.g),b.b); b = mix(b, uPapel, smoothstep(.52,.95,f.a)*ink*uGrano); b *= .955+.09*f.r;
  vec3 n0 = normalize(vN), n = normalize(n0 + (normalize(vX)*(f.g-.5)+normalize(vY)*(f.b-.5))*((frente||atras)?.34:0.));
  float z = 1./gl_FragCoord.w, e = fwidth(z)*1.6+.008, W = 0.; vec2 q = gl_FragCoord.xy*uBajaK-.5, q0 = floor(q), fr = q-q0, so = vec2(0.); ivec2 lim = textureSize(uBaja,0)-1;
  for(int i=0;i<4;i++){ vec2 k = vec2(i&1,i>>1); vec4 t = texelFetch(uBaja, clamp(ivec2(q0+k),ivec2(0),lim), 0); float dz = abs((floor(t.b*255.+.5)+t.a)/255.*60.-z), p = (mix(1.-fr.x,fr.x,k.x)*mix(1.-fr.y,fr.y,k.y)+.02)*(exp(-dz/e)+1e-4/(1.+dz*40.)); so += t.rg*p; W += p; }
  so /= W; float nl = dot(n,uLuz), oc = mix(1., so.y, uTapa), foco = 1.-smoothstep(uFoco.w*.5, uFoco.w*1.35, distance(vW.xz,uFoco.xz)*.92+max(0.,vW.y-3.)*.1);
  vec3 luz = uLuzC*(max(nl,0.)*so.x + max(-nl,0.)*.10)*foco + mix(uSuelo,uCielo,n.y*.5+.5)*mix(.42,1.,oc)*mix(.3,1.,foco);
  for(int i=0;i<2;i++){ vec3 d = uPuntoP[i]-vW; float L = length(d); luz += uPuntoC[i].rgb*(max(dot(n,d/L),0.)*.85+.15)*pow(max(0.,1.-L/max(uPuntoC[i].w,.001)),2.)*mix(.5,1.,oc); }
  vec3 col = b*mix(luz, vec3(1.), uBrillo); float g = dot(col,vec3(.3,.59,.11)); col = mix(col, mix(vec3(.055,.085,.17),vec3(.9,.95,1.),g), uSepia);
  col = mix(col, uFondo, smoothstep(8.5,15.5,length(vW.xz)));
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}`;

function fibra(): THREE.Texture {
  const n = 512, c = hoja(n, n).getContext("2d", { willReadFrequently: true })!, r = azar(41); c.fillStyle = "#808080"; c.fillRect(0, 0, n, n);
  const vueltas = (f: () => void) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) { c.save(); c.translate(dx, dy); f(); c.restore(); } };
  for (let i = 0; i < 260; i++) { const x = r() * n, y = r() * n, R = 14 + r() * 60, v = r() > 0.5 ? 255 : 0, a = 0.03 + r() * 0.05; vueltas(() => { const g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, `rgba(${v},${v},${v},${a})`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2); }); }
  for (let i = 0; i < 2400; i++) { const x = r() * n, y = r() * n, an = r() * 6.28, L = 8 + r() * 26, cu = (r() - 0.5) * 12, v = r() > 0.42 ? 255 : 20, a = 0.05 + r() * 0.16, w = 0.6 + r() * 0.9, mx = x + (Math.cos(an) * L) / 2 - Math.sin(an) * cu, my = y + (Math.sin(an) * L) / 2 + Math.cos(an) * cu; c.strokeStyle = `rgba(${v},${v},${v},${a})`; c.lineWidth = w; vueltas(() => { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, x + Math.cos(an) * L, y + Math.sin(an) * L); c.stroke(); }); }
  const h = c.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n * 4), H = (x: number, y: number) => h[(((y + n) % n) * n + ((x + n) % n)) * 4]!;
  // El grano de la piedra de litografía: ruido fino que solo se nota donde hay tinta.
  const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = r(); const G = (x: number, y: number) => g[((y + n) % n) * n + ((x + n) % n)]!;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4, k = (G(x, y) * 2 + G(x + 1, y) + G(x, y + 1) + G(x - 1, y) + G(x, y - 1)) / 6; o[i] = H(x, y); o[i + 1] = 128 + Math.max(-127, Math.min(127, (H(x - 1, y) - H(x + 1, y)) * 1.5)); o[i + 2] = 128 + Math.max(-127, Math.min(127, (H(x, y + 1) - H(x, y - 1)) * 1.5)); o[i + 3] = Math.max(0, Math.min(255, (k * 0.75 + (H(x, y) / 255) * 0.25 - 0.5) * 420 + 128)); }
  const t = new THREE.DataTexture(o, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true; return t;
}

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Cámara de sombra: guarda la profundidad vista desde la luz. */
class Foco {
  readonly cam = new THREE.OrthographicCamera(); readonly rt: THREE.WebGLRenderTarget; readonly M = new THREE.Matrix4(); readonly V = new THREE.Matrix3(); readonly T = V(); dir = V(0, 1, 0);
  constructor(px: number) { const d = new THREE.DepthTexture(px, px, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; this.rt = new THREE.WebGLRenderTarget(px, px, { format: THREE.RedFormat, depthTexture: d, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); this.cam.layers.set(1); }
  apunta(c: THREE.Vector3, r: number, fondo: number): void {
    const k = this.cam; k.left = k.bottom = -r; k.right = k.top = r; k.near = 0.1; k.far = fondo; k.position.copy(c).addScaledVector(this.dir, fondo * 0.5); k.up.set(0, Math.abs(this.dir.y) > 0.98 ? 0 : 1, Math.abs(this.dir.y) > 0.98 ? -1 : 0); k.lookAt(c); k.updateMatrixWorld(); k.updateProjectionMatrix();
    this.M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(k.projectionMatrix).multiply(k.matrixWorldInverse); this.V.setFromMatrix4(k.matrixWorldInverse); this.T.set(2 * r, 2 * r, fondo - 0.1);
  }
}

export interface Ambiente { dir: [number, number, number]; luz: number; fuerza: number; cielo: number; suelo: number; amb: number; foco: number; sepia?: number; /** Cuánta luz cálida recibe quien habla. */ cara?: number }
export const AMBIENTES = {
  lampara: { dir: [-4.4, 8.2, 6.8], luz: 0xfff7ee, fuerza: 1.16, cielo: 0xa6bbdc, suelo: 0xbfc5da, amb: 0.47, foco: 8 },
  noche: { dir: [4.6, 8.2, 5.6], luz: 0xd3e0f8, fuerza: 0.9, cielo: 0x7c98c6, suelo: 0x6c82b0, amb: 0.45, foco: 7.8, cara: 2 },
  manana: { dir: [5.2, 7.4, 6.2], luz: 0xffffff, fuerza: 1.02, cielo: 0xc3d8ee, suelo: 0xc9d3e4, amb: 0.5, foco: 8.6, cara: 0.6 },
  alarma: { dir: [-2.2, 9.4, 3.2], luz: 0xffdccf, fuerza: 0.6, cielo: 0x52669e, suelo: 0x68506f, amb: 0.38, foco: 6.4, cara: 2 },
} satisfies Record<string, Ambiente>;
export type NombreAmbiente = keyof typeof AMBIENTES;

export class Carton {
  readonly u: Record<string, THREE.IUniform>; private foco = new Foco(CAL.mapa); private techo = new Foco(CAL.techo); private hondo: THREE.ShaderMaterial; private somb: THREE.ShaderMaterial; private baja = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); sucio = 2; private blanca = textura(hoja(2, 2));
  private centro = V(0, 1, 0); private radio = 6.4; private hacia: Ambiente = AMBIENTES.lampara; private ahora = { dir: V(...AMBIENTES.lampara.dir).normalize(), luz: new THREE.Color(), cielo: new THREE.Color(), suelo: new THREE.Color(), foco: 7.4, sepia: 0 };
  constructor() {
    const px = (this.blanca.image as HTMLCanvasElement).getContext("2d")!; px.fillStyle = "#f7fafc"; px.fillRect(0, 0, 2, 2);
    this.techo.dir.set(0.12, 1, 0.42).normalize();
    this.u = {
      uFibra: { value: fibra() }, uSombra: { value: this.foco.rt.depthTexture }, uTecho: { value: this.techo.rt.depthTexture }, uSombraM: { value: this.foco.M }, uTechoM: { value: this.techo.M }, uSombraV: { value: this.foco.V }, uTechoV: { value: this.techo.V }, uSombraT: { value: this.foco.T }, uTechoT: { value: this.techo.T },
      uLuz: { value: this.ahora.dir }, uLuzC: { value: V() }, uCielo: { value: V() }, uSuelo: { value: V() }, uFoco: { value: new THREE.Vector4(0, 0, 0, 7.4) }, uPuntoP: { value: [V(0, -99, 0), V(0, -99, 0)] }, uPuntoC: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uFondo: { value: new THREE.Color(0x080d1a) }, uTapa: { value: 1 }, uSepia: { value: 0 }, uBaja: { value: this.baja.texture }, uBajaK: { value: new THREE.Vector2(0.5, 0.5) },
    };
    this.hondo = new THREE.ShaderMaterial({ vertexShader: `void main(){ ${MM} gl_Position = projectionMatrix*viewMatrix*(mm*vec4(position,1.)); }`, fragmentShader: "void main(){ gl_FragColor = vec4(1.); }", side: THREE.DoubleSide, colorWrite: false });
    this.somb = new THREE.ShaderMaterial({ vertexShader: VERT_S, fragmentShader: FRAG_S, uniforms: this.u, defines: { NB: CAL.nb, NF: CAL.nf, TB: CAL.tb, TF: CAL.tf } });
    this.pon(AMBIENTES.lampara, 1);
  }
  material(tex?: THREE.Texture, o: { brillo?: number; grano?: number; papel?: number; dorso?: number } = {}): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...this.u, uMapa: { value: tex ?? this.blanca }, uBrillo: { value: o.brillo ?? 0 }, uGrano: { value: o.grano ?? 0.12 }, uPapel: { value: new THREE.Color(o.papel ?? 0xf7fafc) }, uDorso: { value: new THREE.Color(o.dorso ?? 0xe9eff5) } } });
  }
  /** Una pieza recortada, lista para pegar. */
  malla(r: Recorte, o: { brillo?: number; grano?: number; sombra?: boolean; papel?: number } = {}): THREE.Mesh { const m = new THREE.Mesh(r.geo, this.material(r.tex, o)); if (o.sombra !== false) m.layers.enable(1); return m; }
  get cara(): number { return this.hacia.cara ?? 1; }
  ambiente(a: Ambiente | NombreAmbiente): void { this.hacia = typeof a === "string" ? AMBIENTES[a] : a; }
  pon(a: Ambiente | NombreAmbiente, k = 1): void { this.ambiente(a); this.paso(0, k); }
  lampara(i: 0 | 1, p: THREE.Vector3 | null, color = 0xffc76b, fuerza = 0.9, radio = 3.4): void { const c = new THREE.Color(color).multiplyScalar(fuerza); (this.u.uPuntoP!.value as THREE.Vector3[])[i]!.copy(p ?? V(0, -99, 0)); (this.u.uPuntoC!.value as THREE.Vector4[])[i]!.set(c.r, c.g, c.b, p ? radio : 0); }
  enfoca(c: THREE.Vector3, r: number): void { if (this.centro.distanceToSquared(c) > 1e-5 || Math.abs(r - this.radio) > 1e-3) { this.centro.copy(c); this.radio = r; this.sucio = 2; } }
  paso(dt: number, k = 1 - Math.exp(-dt * 3.2)): void {
    const a = this.ahora, h = this.hacia, d = V(...h.dir).normalize(); if (a.dir.distanceToSquared(d) > 1e-6) { a.dir.lerp(d, k).normalize(); this.sucio = 2; }
    a.luz.lerp(new THREE.Color(h.luz).multiplyScalar(h.fuerza), k); a.cielo.lerp(new THREE.Color(h.cielo).multiplyScalar(h.amb), k); a.suelo.lerp(new THREE.Color(h.suelo).multiplyScalar(h.amb), k); a.foco += (h.foco - a.foco) * k; a.sepia += ((h.sepia ?? 0) - a.sepia) * k;
    (this.u.uLuzC!.value as THREE.Vector3).set(a.luz.r, a.luz.g, a.luz.b); (this.u.uCielo!.value as THREE.Vector3).set(a.cielo.r, a.cielo.g, a.cielo.b); (this.u.uSuelo!.value as THREE.Vector3).set(a.suelo.r, a.suelo.g, a.suelo.b); (this.u.uFoco!.value as THREE.Vector4).set(0, 0, 0.2, a.foco); this.u.uSepia!.value = a.sepia;
  }
  mide(w: number, h: number): void { const a = Math.max(2, Math.round(w * CAL.baja)), b = Math.max(2, Math.round(h * CAL.baja)); this.baja.setSize(a, b); (this.u.uBajaK!.value as THREE.Vector2).set(a / w, b / h); }
  /** Las dos sombras de lo que ve la cámara, a media resolución. */
  penumbra(r: THREE.WebGLRenderer, s: THREE.Scene, cam: THREE.Camera, trozo?: THREE.Vector4): void { const u = this.u.uBaja!; if (trozo) { const q = this.u.uBajaK!.value as THREE.Vector2; this.baja.scissorTest = true; this.baja.scissor.set(Math.floor(trozo.x * q.x), Math.floor(trozo.y * q.y), Math.ceil(trozo.z * q.x) + 1, Math.ceil(trozo.w * q.y) + 1); } u.value = null; s.overrideMaterial = this.somb; r.setRenderTarget(this.baja); r.clear(); r.render(s, cam); r.setRenderTarget(null); s.overrideMaterial = null; u.value = this.baja.texture; }
  sombras(r: THREE.WebGLRenderer, s: THREE.Scene): void {
    if (this.sucio <= 0) return; this.sucio--; this.foco.dir.copy(this.ahora.dir); this.foco.apunta(this.centro, this.radio, 26); this.techo.apunta(V(0, 1, 0), 6.6, 22);
    const antes = r.getRenderTarget(); s.overrideMaterial = this.hondo;
    for (const f of [this.foco, this.techo]) { r.setRenderTarget(f.rt); r.clear(); r.render(s, f.cam); }
    s.overrideMaterial = null; r.setRenderTarget(antes);
  }
}
