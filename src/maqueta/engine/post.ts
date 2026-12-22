// Revelado: oclusión en las esquinas, desenfoque de miniatura, resplandor y virado final.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

const VERT = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const DEPTH = `uniform sampler2D tD;uniform float near,far;
float vz(vec2 u){float d=texture2D(tD,u).x;return near*far/(far-d*(far-near));}`;
const mat = (fragmentShader: string, u: Record<string, unknown>) =>
  new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader, depthTest: false, depthWrite: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])) });

export class Post {
  private scene: THREE.WebGLRenderTarget;
  private ao: THREE.WebGLRenderTarget;
  private ao2: THREE.WebGLRenderTarget;
  private comp: THREE.WebGLRenderTarget;
  private blur: THREE.WebGLRenderTarget;
  private out: THREE.WebGLRenderTarget;
  private bloom: UnrealBloomPass;
  private q = new FullScreenQuad();
  focus = 20;
  /** Cuánto desenfoca lo que queda fuera de foco. */
  aperture = 1;
  fade = 1;
  ambar = 0;

  private mAO = mat(`varying vec2 v;${DEPTH}uniform vec2 px;uniform float th,asp;
    vec3 P(vec2 u){float z=vz(u);vec2 n=u*2.-1.;return vec3(n.x*th*asp*z,n.y*th*z,-z);}
    float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){vec3 p=P(v);if(-p.z>far*.9){gl_FragColor=vec4(1.);return;}
      vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));
      vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
      float r=.55,o=0.,k=h(gl_FragCoord.xy)*6.283;float s=r/(-p.z*th);
      for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;float an=k+float(i)*2.4;vec2 q=v+vec2(cos(an)/asp,sin(an))*s*.5*f;
        vec3 e=P(q)-p;float l=length(e);o+=max(0.,dot(e/l,n)-.09)*smoothstep(r*1.6,r*.2,l);}
      gl_FragColor=vec4(clamp(1.-o/14.*2.1,0.,1.));}`, { tD: null, near: 1, far: 1, px: new THREE.Vector2(), th: 1, asp: 1 });
  private mBlur = mat(`varying vec2 v;uniform sampler2D tA;${DEPTH}uniform vec2 px;
    void main(){float z=vz(v),s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 u=v+vec2(float(x),float(y))*px;float k=exp(-abs(vz(u)-z)*6.);s+=texture2D(tA,u).x*k;w+=k;}gl_FragColor=vec4(s/w);}`, { tA: null, tD: null, near: 1, far: 1, px: new THREE.Vector2() });
  private mComp = mat(`varying vec2 v;uniform sampler2D tC,tA;${DEPTH}uniform float focus,ap;
    void main(){vec3 c=texture2D(tC,v).rgb;float a=texture2D(tA,v).x;c*=mix(vec3(.16,.09,.13),vec3(1.),a);
      float z=vz(v);float k=clamp((abs(z-focus)-focus*.055)/(focus*.32),0.,1.)*ap;gl_FragColor=vec4(min(c,vec3(24.)),k);}`, { tC: null, tA: null, tD: null, near: 1, far: 1, focus: 20, ap: 1 });
  private mDof = mat(`varying vec2 v;uniform sampler2D tC;uniform float asp,rad;
    void main(){vec4 c=texture2D(tC,v);vec3 s=c.rgb;float w=1.;
      for(int i=0;i<36;i++){float f=sqrt((float(i)+.5)/36.),a=float(i)*2.39996;vec4 t=texture2D(tC,v+vec2(cos(a)/asp,sin(a))*f*rad);
        float k=smoothstep(f-.18,f+.02,max(t.a,min(c.a,t.a+.25)));s+=t.rgb*k;w+=k;}
      gl_FragColor=vec4(s/w,c.a);}`, { tC: null, asp: 1, rad: 0.011 });
  private mMix = mat(`varying vec2 v;uniform sampler2D tC,tB;void main(){vec4 c=texture2D(tC,v),b=texture2D(tB,v);gl_FragColor=vec4(mix(c.rgb,b.rgb,smoothstep(.06,.3,max(c.a,b.a*.5))),1.);}`, { tC: null, tB: null });
  private mOut = mat(`varying vec2 v;uniform sampler2D tC;uniform float t,fade,amb;
    vec3 aces(vec3 x){x*=.74;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t)*43758.5);}
    void main(){vec3 c=texture2D(tC,v).rgb;vec2 q=v-.5;c*=1.-dot(q,q)*.95;c=aces(c);
      float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c+=vec3(-.004,.004,.02)*(1.-l)*(1.-l);
      c=pow(max(c,0.),vec3(1./2.2));c+=(h(v*917.)-.5)*.018;gl_FragColor=vec4(c*fade,1.);}`, { tC: null, t: 0, fade: 1, amb: 0 });

  constructor(private r: THREE.WebGLRenderer) {
    const rt = (o: THREE.RenderTargetOptions = {}) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
    this.scene = rt({ samples: 4, depthBuffer: true, depthTexture: new THREE.DepthTexture(1, 1, THREE.UnsignedIntType) });
    this.ao = rt(); this.ao2 = rt(); this.comp = rt(); this.blur = rt(); this.out = rt();
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.75, 1.15);
  }

  /** Con muchos píxeles por punto basta la mitad de muestras de suavizado. */
  resize(w: number, h: number, dense = false) {
    this.scene.samples = dense ? 2 : 4;
    const hw = Math.ceil(w / 2), hh = Math.ceil(h / 2);
    this.scene.setSize(w, h); this.comp.setSize(w, h); this.out.setSize(w, h);
    this.ao.setSize(hw, hh); this.ao2.setSize(hw, hh); this.blur.setSize(hw, hh); this.bloom.setSize(hw, hh);
    this.mAO.uniforms.px.value.set(1 / hw, 1 / hh); this.mBlur.uniforms.px.value.set(1 / hw, 1 / hh);
  }

  private pass(m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) { this.q.material = m; this.r.setRenderTarget(to); this.q.render(this.r); }

  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, t: number) {
    const r = this.r;
    r.setRenderTarget(this.scene); r.clear(); r.render(scene, cam);
    const D = this.scene.depthTexture;
    for (const m of [this.mAO, this.mBlur, this.mComp]) { m.uniforms.tD.value = D; m.uniforms.near.value = cam.near; m.uniforms.far.value = cam.far; }
    this.mAO.uniforms.th.value = Math.tan((cam.fov * Math.PI) / 360); this.mAO.uniforms.asp.value = cam.aspect;
    this.pass(this.mAO, this.ao);
    this.mBlur.uniforms.tA.value = this.ao.texture; this.pass(this.mBlur, this.ao2);
    Object.assign(this.mComp.uniforms.tC, { value: this.scene.texture }); this.mComp.uniforms.tA.value = this.ao2.texture;
    this.mComp.uniforms.focus.value = this.focus; this.mComp.uniforms.ap.value = this.aperture;
    this.pass(this.mComp, this.comp);
    this.mDof.uniforms.tC.value = this.comp.texture; this.mDof.uniforms.asp.value = cam.aspect; this.pass(this.mDof, this.blur);
    this.mMix.uniforms.tC.value = this.comp.texture; this.mMix.uniforms.tB.value = this.blur.texture; this.pass(this.mMix, this.out);
    this.bloom.render(r, this.comp, this.out, 0, false);
    this.mOut.uniforms.tC.value = this.out.texture; this.mOut.uniforms.t.value = t % 10; this.mOut.uniforms.fade.value = this.fade;
    this.pass(this.mOut, null);
  }
}
