// El mundo dibujado: color plano con una sola sombra de corte seco, línea de tinta sacada de los contornos
// y un trazo que no es perfecto (la pintura se sale un poco de la línea, como en las celdas pintadas a mano).
// Los personajes son dibujos en dos dimensiones que se pintan en una segunda pasada, entre medias del decorado.
import * as THREE from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

/** Color tal cual se escribe, sin pasar por espacios de luz: aquí un color es pintura. */
export const pintura = (hex: string) => new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
const FOCOS = 5;

/** Ruido suave que se repite: un canal para ondular, otro para el pincel seco. */
function ruido(): THREE.DataTexture {
  const N = 256, out = new Uint8Array(N * N * 4); let s = 9; const h = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let ch = 0; ch < 4; ch++) {
    const acc = new Float32Array(N * N); let amp = 1, tot = 0;
    for (const cel of ch < 2 ? [64, 32, 16] : [16, 8, 4, 2]) {
      const m = N / cel, g = Float32Array.from({ length: m * m }, h);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const fx = x / cel, fy = y / cel, i = Math.floor(fx), j = Math.floor(fy), e = (t: number) => t * t * (3 - 2 * t), u = e(fx - i), v = e(fy - j), q = (a: number, b: number) => g[(a % m) + (b % m) * m];
        acc[x + y * N] += amp * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v);
      }
      tot += amp; amp *= 0.5;
    }
    for (let i = 0; i < N * N; i++) out[i * 4 + ch] = Math.round(Math.min(1, Math.max(0, (acc[i] / tot - 0.5) * 1.7 + 0.5)) * 255);
  }
  const t = new THREE.DataTexture(out, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const RUIDO = ruido();

/** Luz de la escena, común a todo: un sol, el tono de la zona clara, el de la sombra y unas lámparas de borde seco. */
export const LUZ = {
  uSol: { value: new THREE.Vector3(0.5, 0.8, 0.6).normalize() },
  uClaro: { value: pintura("#ffffff") },
  uOscuro: { value: pintura("#b79be0") },
  uTinte: { value: new THREE.Vector4(0, 0, 0, 0) },
  uFoco: { value: Array.from({ length: FOCOS }, () => new THREE.Vector4(0, 0, 0, 0.001)) },
  uFocoC: { value: Array.from({ length: FOCOS }, () => new THREE.Vector4(1, 1, 1, 0)) },
  tR: { value: RUIDO as THREE.Texture },
  /** Desde dónde se mide la profundidad, y a qué escala: en la portada la cámara está lejísimos. */
  uZ: { value: new THREE.Vector2(0, 1) },
};
const blanco = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();

/** Pintura mate; con `mapa`, un estampado. `propia`: brilla con luz propia (pantallas, neones). */
export function materia(o: { mapa?: THREE.Texture; propia?: number; doble?: boolean } = {}): THREE.ShaderMaterial {
  if (o.mapa) { o.mapa.colorSpace = THREE.NoColorSpace; o.mapa.needsUpdate = true; }
  const m = new THREE.ShaderMaterial({
    vertexColors: true, lights: true, side: o.doble ? THREE.DoubleSide : THREE.FrontSide,
    uniforms: { ...THREE.UniformsUtils.merge([THREE.UniformsLib.lights]), ...LUZ, tM: { value: o.mapa ?? blanco }, propia: { value: o.propia ?? 0 } },
    vertexShader: `#include <common>
      #include <shadowmap_pars_vertex>
      attribute vec2 dato;uniform vec2 uZ;varying vec3 vC,vN,vW;varying vec2 vU,vI;varying float vZ;
      void main(){vC=color;vU=uv;vI=dato;
        #include <beginnormal_vertex>
        #include <defaultnormal_vertex>
        #include <begin_vertex>
        #include <project_vertex>
        vec4 worldPosition=modelMatrix*vec4(transformed,1.);
        #include <shadowmap_vertex>
        vW=worldPosition.xyz;vN=mat3(modelMatrix)*objectNormal;vZ=(-mvPosition.z-uZ.x)*uZ.y;}`,
    fragmentShader: `#include <common>
      #include <bsdfs>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      #include <shadowmask_pars_fragment>
      layout(location=1) out highp vec4 gInfo;
      varying vec3 vC,vN,vW;varying vec2 vU,vI;varying float vZ;
      uniform sampler2D tM,tR;uniform vec3 uSol,uClaro,uOscuro;uniform vec4 uTinte;uniform vec4 uFoco[${FOCOS}],uFocoC[${FOCOS}];uniform float propia;
      void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;
        vec2 q=abs(n.y)>.7?vW.xz:abs(n.x)>.7?vW.zy:vW.xy;
        vec4 a=texture2D(tR,q*.42),b=texture2D(tR,vec2(q.x*.8+q.y*.6,(q.y*.8-q.x*.6)*.16)*2.2);
        float g=(a.r-.5)*.5+(b.b-.5)*.34;
        vec4 tx=texture2D(tM,vU);if(tx.a<.5)discard;vec3 base=vC*tx.rgb;
        float l=smoothstep(-.015,.015,dot(n,uSol)-.1+g*.3)*smoothstep(.42,.58,getShadowMask()+g*.35);
        vec3 c=mix(base*uOscuro,base*uClaro,l);c=mix(c,uTinte.rgb,uTinte.a);
        for(int i=0;i<${FOCOS};i++){vec3 d=uFoco[i].xyz-vW;float r=length(d)/uFoco[i].w+g*.14;float m=step(-.25,dot(n,normalize(d)));
          float k=(smoothstep(1.012,.988,r)*.55+smoothstep(.612,.588,r)*.45)*m*uFocoC[i].w;c=mix(c,base*uFocoC[i].rgb,k);}
        vec3 h=normalize(uSol+normalize(cameraPosition-vW));c=mix(c,vec3(1.),step(.985-vI.y*.03,dot(n,h)+g*.02)*step(.01,vI.y)*.75*l);
        c=mix(c,base,propia);c*=1.+(b.a-.5)*.045*(1.-propia);
        gl_FragColor=vec4(c,1.);gInfo=vec4(n.xy,vI.x,vZ);}`,
  });
  return m;
}

/** Dibujo plano (personajes, humo, carteles sueltos): se pinta con su propia línea y el decorado de delante lo tapa. */
export function calcomania(t: THREE.Texture, o: { suma?: boolean; z?: number } = {}): THREE.ShaderMaterial {
  t.colorSpace = THREE.NoColorSpace;
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
    uniforms: { uZ: LUZ.uZ, tM: { value: t }, tI: ESCENA.tI, lienzo: ESCENA.lienzo, tinte: { value: pintura("#ffffff") }, sombra: { value: new THREE.Vector4(0, 0, 0, 0) }, alfa: { value: 1 }, mas: { value: o.suma ? 1 : 0 }, hueco: { value: o.z ?? 0.02 } },
    vertexShader: "uniform vec2 uZ;varying vec2 vU;varying float vZ;void main(){vU=uv;vec4 m=modelViewMatrix*vec4(position,1.);vZ=(-m.z-uZ.x)*uZ.y;gl_Position=projectionMatrix*m;}",
    fragmentShader: `layout(location=1) out highp vec4 gInfo;varying vec2 vU;varying float vZ;uniform sampler2D tM,tI;uniform vec2 lienzo;uniform vec3 tinte;uniform vec4 sombra;uniform float alfa,mas,hueco;
      void main(){vec4 c=texture2D(tM,vU);if(c.a<.01||vZ>texture2D(tI,gl_FragCoord.xy/lienzo).w+hueco)discard;
        vec3 r=c.rgb*tinte;r=mix(r,sombra.rgb*c.a,sombra.a);gl_FragColor=vec4(r*alfa,c.a*alfa*(1.-mas));gInfo=vec4(vZ,0.,0.,1.);}`,
  });
}
const ESCENA = { tI: { value: null as THREE.Texture | null }, lienzo: { value: new THREE.Vector2(1, 1) } };

export class Lienzo {
  readonly a: THREE.WebGLRenderTarget;
  readonly b: THREE.WebGLRenderTarget;
  private q = new FullScreenQuad();
  readonly m: THREE.ShaderMaterial;
  /** Capa de los dibujos planos. */
  readonly planos = new THREE.Scene();
  /** dentro: se pinta encima de otra escena ya pintada, respetando lo que tiene delante (los pisos de la portada). */
  constructor(private r: THREE.WebGLRenderer, dentro = false) {
    const rt = (depth: boolean) => { const t = new THREE.WebGLRenderTarget(4, 4, { count: 2, depthBuffer: depth, generateMipmaps: false }); t.textures[0].colorSpace = THREE.NoColorSpace; const i = t.textures[1]; i.type = THREE.HalfFloatType; i.minFilter = i.magFilter = THREE.NearestFilter; return t; };
    this.a = rt(true); this.b = rt(false); ESCENA.tI.value = this.a.textures[1]; if (dentro) this.a.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.m = new THREE.ShaderMaterial({
      depthTest: dentro, depthWrite: dentro, depthFunc: dentro ? THREE.LessEqualDepth : THREE.AlwaysDepth, defines: dentro ? { DENTRO: 1 } : {},
      uniforms: { tD: { value: this.a.depthTexture }, tC: { value: this.a.textures[0] }, tI: { value: this.a.textures[1] }, tB: { value: this.b.textures[0] }, tZ: { value: this.b.textures[1] }, tR: LUZ.tR, px: { value: new THREE.Vector2() }, asp: { value: 1 }, ancho: { value: 3 }, pulso: { value: 1 }, tinta: { value: pintura("#2a1550") }, lejos: { value: pintura("#6d4fa6") }, velo: { value: new THREE.Vector4(0, 0, 0, 0) }, apaga: { value: 0 }, iris: { value: new THREE.Vector4(0.5, 0.5, 2, 0) } },
      vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: `varying vec2 v;uniform sampler2D tC,tI,tB,tZ,tR;uniform vec2 px;uniform float asp,ancho,apaga,pulso;uniform vec3 tinta,lejos;uniform vec4 velo,iris;
        
        #ifdef DENTRO
        uniform sampler2D tD;
        #endif
        void main(){
          #ifdef DENTRO
          float pr=texture2D(tD,v).r;if(pr>=1.)discard;gl_FragDepth=pr;
          #endif
          vec2 s=vec2(v.x*asp,v.y);vec4 n=texture2D(tR,s*1.3),f=texture2D(tR,s*3.1+.37);
          vec2 w=((n.rg-.5)*px*ancho*2.3+(f.rg-.5)*px*ancho*.9)*pulso,p=v+w;vec4 c=texture2D(tI,p);
          float e=0.,k=0.,zo=1e3,R=ancho*(.62+.85*f.b)*mix(1.18,.56,smoothstep(.9,5.5,c.w));
          for(int i=0;i<18;i++){float h=sqrt((float(i)+.5)/18.),a=float(i)*2.39996;vec4 t=texture2D(tI,p+vec2(cos(a),sin(a))*h*R*px);
            if(abs(t.z-c.z)>.5){e+=1.;zo=min(zo,min(t.w,c.w));}
            else if(i<9&&c.z>.5){float d=dot(t.xy-c.xy,t.xy-c.xy);if(d>.3||abs(t.w-c.w)>.11*c.w+.03){k+=1.;zo=min(zo,min(t.w,c.w));}}}
          float li=max(smoothstep(.01,.16,e/18.),smoothstep(.02,.3,k/9.)*.92);
          vec3 col=texture2D(tC,v+(n.ba-.5)*px*ancho*1.9*pulso).rgb;
          vec4 b=texture2D(tB,v);float zb=b.a>.04?texture2D(tZ,v).x:1e3;
          vec3 ti=mix(tinta,lejos,smoothstep(2.2,7.,min(zo,20.)));
          float de=step(zo,zb);col=mix(col,ti,li*(1.-de));col=col*(1.-b.a)+b.rgb;col=mix(col,ti,li*de);
          col=mix(col,velo.rgb,velo.a);
          float ir=length((v-iris.xy)*vec2(asp,1.))+ (n.r-.5)*.02;col=mix(col,tinta,smoothstep(iris.z-.002,iris.z+.002,ir));
          gl_FragColor=vec4(col*(1.-apaga),1.);}`,
    });
  }
  resize(w: number, h: number) {
    this.a.setSize(w, h); this.b.setSize(w, h); const u = this.m.uniforms; u.px.value.set(1 / w, 1 / h); u.asp.value = w / h; u.ancho.value = Math.max(1.5, h / 330); ESCENA.lienzo.value.set(w, h);
  }
  /** caja: el trozo de pantalla que ocupa, en píxeles [x, y, ancho, alto]. */
  render(s: THREE.Scene, cam: THREE.Camera, o: { /** null: no hay dibujos sueltos */ planos?: THREE.Object3D | null; m?: THREE.ShaderMaterial; caja?: THREE.Vector4 } = {}) {
    const r = this.r, planos = o.planos === undefined ? this.planos : o.planos; for (const t of [this.a, this.b]) { t.scissorTest = !!o.caja; if (o.caja) t.scissor.copy(o.caja); } r.setRenderTarget(this.a); r.setClearColor("#000000", 1); r.clear(); r.render(s, cam);
    if (planos) { r.setRenderTarget(this.b); r.setClearColor("#000000", 0); r.clear(); r.render(planos, cam); }
    this.q.material = o.m ?? this.m; r.setRenderTarget(null); if (o.caja) { const d = r.getPixelRatio(), c = o.caja; r.setScissorTest(true); r.setScissor(c.x / d, c.y / d, c.z / d, c.w / d); } this.q.render(r); if (o.caja) r.setScissorTest(false);
  }
}
