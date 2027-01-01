// La prensa: toma las planchas y las imprime. Trama de puntos en las dos tintas de color, negro con borde
// de tinta, registro corrido y grano de papel. Cada acto lleva sus tintas, y el cambio de página es una
// trama que crece y deja ver la siguiente.
import { theme, type ThemeName } from "./ink";

type V3 = [number, number, number];
export interface Inks { paper: V3; a: V3; b: V3 }
export const INKS: Record<ThemeName, Inks> = {
  uno: { paper: [0.945, 0.902, 0.806], a: [0.922, 0.648, 0.157], b: [0.745, 0.278, 0.176] },
  dos: { paper: [0.928, 0.905, 0.832], a: [0.912, 0.662, 0.196], b: [0.122, 0.405, 0.435] },
  tres: { paper: [0.938, 0.9, 0.828], a: [0.815, 0.239, 0.157], b: [0.204, 0.278, 0.443] },
  enero: { paper: [0.962, 0.935, 0.868], a: [0.884, 0.352, 0.2], b: [0.345, 0.632, 0.706] },
  noche71: { paper: [0.898, 0.9, 0.866], a: [0.815, 0.239, 0.157], b: [0.153, 0.243, 0.404] },
};

const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; uv.y = 1.-uv.y; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D plates, prev, azar; uniform vec2 res, floodAt, trDir; uniform float dpr, boil, flood, mis, tr, dark;
uniform vec3 pa0, pb0, pp0, pa1, pb1, pp1;
// ruido de una tabla de números al azar: una lectura por muestra en vez de calcular cuatro
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return texture(azar,(i+f+.5)/1024.).r; }
float dots(vec2 px,float ang,float size,float t){
  if(t<.02) return 0.; if(t>.97) return 1.;
  float s=sin(ang),c=cos(ang); vec2 q=mat2(c,-s,s,c)*px/size; vec2 g=fract(q)-.5;
  float d=length(g), aa=.9/size;
  if(t<.5){ float r=sqrt(t/3.14159); return 1.-smoothstep(r-aa,r+aa,d); }
  vec2 g2=fract(q+.5)-.5; float r2=sqrt((1.-t)/3.14159); return smoothstep(r2-aa,r2+aa,length(g2));
}
void main(){
  vec2 R = res/dpr, px = uv*R;
  vec2 w = vec2(n(px*.09+boil*17.),n(px*.09+boil*31.+50.))-.5;
  vec2 w2 = vec2(n(px*.6+boil*7.),n(px*.6+90.))-.5;
  vec2 u = uv+(w*1.5+w2*.7)/R, ua = u+vec2(-1.6,1.2)*mis/R, ub = u+vec2(1.5,-1.)*mis/R;
  float m = 1., k, a, b;
  if(tr<1.){
    float along = dot(uv-.5,trDir)+.5, t = clamp(tr*1.8-along*.8,0.,1.);
    vec2 g = fract(mat2(.92,-.39,.39,.92)*px/26.)-.5;
    m = smoothstep(.02,-.02,length(g)-t*.76);
    k = mix(texture(prev,u).r,texture(plates,u).r,m); a = mix(texture(prev,ua).g,texture(plates,ua).g,m); b = mix(texture(prev,ub).b,texture(plates,ub).b,m);
  } else { k = texture(plates,u).r; a = texture(plates,ua).g; b = texture(plates,ub).b; }
  if(flood>.001){
    float fd = distance(px, floodAt) + (n(px*.02)-.5)*120. + (n(px*.11)-.5)*26., fl = 1.-smoothstep(flood-1.5,flood+1.5,fd);
    if(fl>0.){ vec4 mk = texture(plates,uv); if(mk.b>.007 && mk.b<.018 && mk.r<.03) fl=0.; }
    a = max(a, fl);
  }
  float g = n(px*1.7), g3 = n(px*.35+9.), fib = n(px*vec2(.05,1.1));
  k = smoothstep(.42,.58,k+(g-.5)*.12);
  a = dots(px,.26,4.6,a); b = dots(px,.95,4.6,b);
  k *= 1.-.07*smoothstep(.62,.9,g);
  a *= 1.-.16*smoothstep(.5,.95,g3); b *= 1.-.16*smoothstep(.5,.95,n(px*.31+40.));
  vec3 PP = mix(pp0,pp1,m), col = PP-(g-.5)*.022-(fib-.5)*.022, KK = vec3(.070,.058,.066)+(g-.5)*.012;
  col *= mix(vec3(1.), mix(pa0,pa1,m)/PP, a);
  col *= mix(vec3(1.), mix(pb0,pb1,m)/PP, b);
  col = mix(col, KK, k);
  vec2 v = uv-.5; col *= 1.-dot(v,v)*.16;
  o = vec4(mix(col,KK,dark),1.);
}`;

export interface PrintOpts { boil: number; flood: number; floodAt: [number, number]; mis: number; tr: number; trDir: [number, number]; dark: number }

export class Press {
  gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex: WebGLTexture[] = [];
  private size = ["", ""];
  private cur = 0;
  private inks: [Inks, Inks] = [INKS.uno, INKS.uno];
  constructor(public canvas: HTMLCanvasElement) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("Este navegador no tiene WebGL2");
    this.gl = gl;
    const pr = gl.createProgram()!;
    for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(t)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture()!;
      this.tex.push(t);
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    }
    const N = 1024, rnd = new Uint8Array(N * N); for (let i = 0; i < rnd.length; i += 65536) crypto.getRandomValues(rnd.subarray(i, i + 65536));
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, rnd);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.REPEAT);
    gl.uniform1i(gl.getUniformLocation(pr, "azar"), 2);
    for (const n of ["plates", "prev", "res", "dpr", "boil", "flood", "floodAt", "mis", "tr", "trDir", "dark", "pa0", "pb0", "pp0", "pa1", "pb1", "pp1"]) this.u[n] = gl.getUniformLocation(pr, n);
  }
  /** Cambia las tintas. La página que se va conserva las suyas durante la transición. */
  setTheme(name: ThemeName) { theme.name = name; this.inks = [this.inks[1], INKS[name]]; }
  /** Guarda la página actual como "la anterior" para poder fundirla con la que viene. */
  keep() { this.cur = 1 - this.cur; this.inks = [this.inks[1], this.inks[1]]; }
  upload(src: HTMLCanvasElement) {
    const gl = this.gl;
    if (this.canvas.width !== src.width || this.canvas.height !== src.height) { this.canvas.width = src.width; this.canvas.height = src.height; }
    gl.activeTexture(gl.TEXTURE0 + this.cur);
    const s = `${src.width}x${src.height}`; if (this.size[this.cur] === s) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, src); else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); this.size[this.cur] = s; }
  }
  print(scale: number, o: PrintOpts) {
    const gl = this.gl, u = this.u, [p, q] = this.inks, w = this.canvas.width, h = this.canvas.height;
    gl.viewport(0, 0, w, h);
    gl.uniform1i(u.plates, this.cur); gl.uniform1i(u.prev, 1 - this.cur);
    gl.uniform2f(u.res, w, h); gl.uniform1f(u.dpr, scale); gl.uniform1f(u.boil, o.boil); gl.uniform1f(u.flood, o.flood);
    gl.uniform2f(u.floodAt, ...o.floodAt); gl.uniform1f(u.mis, o.mis); gl.uniform1f(u.tr, o.tr); gl.uniform2f(u.trDir, ...o.trDir); gl.uniform1f(u.dark, o.dark);
    gl.uniform3f(u.pa0, ...p.a); gl.uniform3f(u.pb0, ...p.b); gl.uniform3f(u.pp0, ...p.paper);
    gl.uniform3f(u.pa1, ...q.a); gl.uniform3f(u.pb1, ...q.b); gl.uniform3f(u.pp1, ...q.paper);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
