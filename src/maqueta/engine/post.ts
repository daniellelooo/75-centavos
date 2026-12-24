// Revelado: oclusión en las esquinas, desenfoque de miniatura, resplandor y virado final.
// Solo la escena y el último paso van a resolución completa; todo lo demás se hace a la mitad o menos.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const VERT = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const DEPTH = `uniform sampler2D tD;uniform float near,far;
float vz(vec2 u){float d=texture2D(tD,u).x;return near*far/(far-d*(far-near));}`;
/** Color ya oscurecido por la oclusión, y cuánto está fuera de foco. */
const FOCO = `uniform float focus,ap;float coc(float z){return clamp((abs(z-focus)-focus*.055)/(focus*.32),0.,1.)*ap;}
vec3 oclu(vec3 c,float a){return min(c*mix(vec3(.16,.09,.13),vec3(1.),a),vec3(24.));}`;
const mat = (fragmentShader: string, u: Record<string, unknown>, defines: Record<string, number> = {}) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, defines, depthTest: false, depthWrite: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])) });
const BRILLOS = 5;

// Las lámparas tienen alcance: donde no llegan, no se calcula nada de ellas.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight,/g, "if ( directLight.visible ) RE_Direct( directLight,");

export class Post {
  private scene: THREE.WebGLRenderTarget;
  private ao: THREE.WebGLRenderTarget;
  private ao2: THREE.WebGLRenderTarget;
  private half: THREE.WebGLRenderTarget;
  private blur: THREE.WebGLRenderTarget;
  private brillo: THREE.WebGLRenderTarget[] = [];
  private q = new FullScreenQuad();
  focus = 20;
  /** Cuánto desenfoca lo que queda fuera de foco. */
  aperture = 1;
  fade = 1;
  ambar = 0;
  private ligero = 0;
  private fondo = new THREE.Color();

  private mAO = mat(`varying vec2 v;${DEPTH}uniform vec2 px;uniform float th,asp;
    vec3 P(vec2 u){float z=vz(u);vec2 n=u*2.-1.;return vec3(n.x*th*asp*z,n.y*th*z,-z);}
    float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){vec3 p=P(v);if(-p.z>far*.9){gl_FragColor=vec4(1.);return;}
      vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      float r=.55,o=0.,k=h(gl_FragCoord.xy)*6.283;float s=r/(-p.z*th);
      for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N);float an=k+float(i)*2.4;vec2 q=v+vec2(cos(an)/asp,sin(an))*s*.5*f;
        vec3 e=P(q)-p;float l=length(e);o+=max(0.,dot(e/l,n)-.09)*smoothstep(r*1.6,r*.2,l);}
      gl_FragColor=vec4(clamp(1.-o/float(N)*2.1,0.,1.),-p.z,0.,1.);}`, { tD: null, near: 1, far: 1, px: new THREE.Vector2(), th: 1, asp: 1 }, { N: 10 });
  /** Limpia el grano de la oclusión; la distancia viene en el segundo canal, sin volver a leer la profundidad. */
  private mBlur = mat(`varying vec2 v;uniform sampler2D tA;uniform vec2 px;
    void main(){vec2 c=texture2D(tA,v).xy;float s=c.x,w=1.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){if(x==0&&y==0)continue;vec2 q=texture2D(tA,v+vec2(float(x),float(y))*px*1.5).xy;float k=exp(-abs(q.y-c.y)*6.);s+=q.x*k;w+=k;}
      gl_FragColor=vec4(s/w);}`, { tA: null, px: new THREE.Vector2() });
  private mHalf = mat(`varying vec2 v;uniform sampler2D tC,tA;${DEPTH}${FOCO}
    void main(){gl_FragColor=vec4(oclu(texture2D(tC,v).rgb,texture2D(tA,v).x),coc(vz(v)));}`, { tC: null, tA: null, tD: null, near: 1, far: 1, focus: 20, ap: 1 });
  private mDof = mat(`varying vec2 v;uniform sampler2D tC;uniform float asp,rad;
    void main(){vec4 c=texture2D(tC,v);vec3 s=c.rgb;float w=1.;
      for(int i=0;i<N;i++){float f=sqrt((float(i)+.5)/float(N)),a=float(i)*2.39996;vec4 t=texture2D(tC,v+vec2(cos(a)/asp,sin(a))*f*rad);
        float k=smoothstep(f-.18,f+.02,max(t.a,min(c.a,t.a+.25)));s+=t.rgb*k;w+=k;}
      gl_FragColor=vec4(s/w,c.a);}`, { tC: null, asp: 1, rad: 0.011 }, { N: 26 });
  private mBaja = mat(`varying vec2 v;uniform sampler2D tC;uniform vec2 px;uniform float corte;
    vec3 g(vec2 o){vec3 c=texture2D(tC,v+o*px).rgb;return corte>0.?c*smoothstep(corte,corte+.12,dot(c,vec3(.2126,.7152,.0722))):c;}
    void main(){gl_FragColor=vec4(g(vec2(0.))*.5+(g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.)))*.125,1.);}`, { tC: null, px: new THREE.Vector2(), corte: 0 });
  private mSube = mat(`varying vec2 v;uniform sampler2D tC;uniform vec2 px;
    vec3 g(float x,float y){return texture2D(tC,v+vec2(x,y)*px).rgb;}
    void main(){gl_FragColor=vec4((g(-2.,0.)+g(2.,0.)+g(0.,2.)+g(0.,-2.)+2.*(g(-1.,1.)+g(1.,1.)+g(1.,-1.)+g(-1.,-1.)))/12.,1.);}`, { tC: null, px: new THREE.Vector2() });
  private mOut = mat(`varying vec2 v;uniform sampler2D tC,tA,tB,tG;${DEPTH}${FOCO}uniform float t,fade,glow;
    vec3 aces(vec3 x){x*=.74;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t)*43758.5);}
    void main(){vec4 b=texture2D(tB,v);vec3 c=oclu(texture2D(tC,v).rgb,texture2D(tA,v).x);
      c=mix(c,b.rgb,smoothstep(.06,.3,max(coc(vz(v)),b.a*.5)))+texture2D(tG,v).rgb*glow;
      vec2 q=v-.5;c*=1.-dot(q,q)*.95;c=aces(c);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c+=vec3(-.004,.004,.02)*(1.-l)*(1.-l);
      c=pow(max(c,0.),vec3(1./2.2));c+=(h(v*917.)-.5)*.018;gl_FragColor=vec4(c*fade,1.);}`, { tC: null, tA: null, tB: null, tG: null, tD: null, near: 1, far: 1, focus: 20, ap: 1, t: 0, fade: 1, glow: 0.24 });

  constructor(private r: THREE.WebGLRenderer) {
    const rt = (o: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.scene = rt({ samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
    this.ao = rt({ format: THREE.RGFormat }); this.ao2 = rt({ format: THREE.RGFormat }); this.half = rt(); this.blur = rt();
    for (let i = 0; i < BRILLOS; i++) this.brillo.push(rt());
    this.mSube.blending = THREE.AdditiveBlending; this.mSube.transparent = true;
  }

  /** Con muchos píxeles por punto basta la mitad de muestras de suavizado. `ligero` 1 recorta oclusión y desenfoque; 2 los quita. */
  resize(w: number, h: number, dense = false, ligero = 0) {
    this.ligero = ligero;
    const samples = dense || ligero ? 2 : 4; if (this.scene.samples !== samples) { this.scene.dispose(); this.scene.samples = samples; }
    for (const [m, n] of [[this.mAO, ligero ? 6 : 10], [this.mDof, ligero ? 14 : 26]] as const) if (m.defines.N !== n) { m.defines.N = n; m.needsUpdate = true; }
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    this.scene.setSize(w, h);
    for (const t of [this.ao, this.ao2, this.half, this.blur]) t.setSize(hw, hh);
    this.brillo.forEach((t, i) => t.setSize(Math.max(2, hw >> (i + 1)), Math.max(2, hh >> (i + 1))));
    this.mAO.uniforms.px.value.set(1 / hw, 1 / hh); this.mBlur.uniforms.px.value.set(1 / hw, 1 / hh);
  }

  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.q.material = m; this.r.setRenderTarget(to); this.q.render(this.r); }

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, t: number) {
    const r = this.r;
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, cam);
    const D = this.scene.depthTexture, C = this.scene.texture;
    for (const m of [this.mAO, this.mHalf, this.mOut]) { m.uniforms.tD.value = D; m.uniforms.near.value = cam.near; m.uniforms.far.value = cam.far; }
    for (const m of [this.mHalf, this.mOut]) { m.uniforms.tC.value = C; m.uniforms.tA.value = this.ao2.texture; m.uniforms.focus.value = this.focus; m.uniforms.ap.value = this.aperture; }
    this.mAO.uniforms.th.value = Math.tan((cam.fov * Math.PI) / 360); this.mAO.uniforms.asp.value = cam.aspect;
    if (this.ligero < 2) { this.pass(this.mAO, this.ao); this.mBlur.uniforms.tA.value = this.ao.texture; this.pass(this.mBlur, this.ao2); }
    else { r.getClearColor(this.fondo); const a = r.getClearAlpha(); r.setClearColor("#ffffff", 1); r.setRenderTarget(this.ao2); r.clear(); r.setClearColor(this.fondo, a); }
    this.pass(this.mHalf, this.ligero < 2 ? this.half : this.blur);
    if (this.ligero < 2) { this.mDof.uniforms.tC.value = this.half.texture; this.mDof.uniforms.asp.value = cam.aspect; this.pass(this.mDof, this.blur); }
    // resplandor: baja por niveles y vuelve a subir sumando
    let de = this.blur; const b = this.mBaja.uniforms, s = this.mSube.uniforms;
    this.brillo.forEach((a, i) => { b.tC.value = de.texture; b.px.value.set(1 / de.width, 1 / de.height); b.corte.value = i ? 0 : 1.15; this.pass(this.mBaja, a); de = a; });
    for (let i = BRILLOS - 1; i > 0; i--) { const a = this.brillo[i]; s.tC.value = a.texture; s.px.value.set(1 / a.width, 1 / a.height); this.pass(this.mSube, this.brillo[i - 1]); }
    const o = this.mOut.uniforms; o.tB.value = this.blur.texture; o.tG.value = this.brillo[0].texture; o.t.value = t % 10; o.fade.value = this.fade;
    this.pass(this.mOut, null);
  }
}

/** Reparte las sombras: en cada fotograma se rehace la de una sola luz, por turnos. */
export function turnosDeSombra(r: THREE.WebGLRenderer) {
  let de: THREE.Scene | null = null, luces: THREE.Light[] = [], i = 0;
  return {
    /** Un turno de cada `cada` fotogramas: en equipos justos las sombras se mueven a saltos, pero la imagen no. */
    cada: 1,
    /** El decorado ha cambiado: se rehacen todas. */
    olvida() { de = null; },
    toca(s: THREE.Scene) {
      r.shadowMap.needsUpdate = true;
      if (s !== de) { de = s; luces = []; s.traverse((o) => { const l = o as THREE.DirectionalLight; if (l.isLight && l.castShadow) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; luces.push(l); } }); return; }
      if (luces.length && i++ % this.cada === 0) (luces[Math.floor(i / this.cada) % luces.length] as THREE.DirectionalLight).shadow.needsUpdate = true;
    },
  };
}
