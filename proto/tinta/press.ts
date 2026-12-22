// La prensa: toma las planchas y las imprime. Trama de puntos en ámbar y azul, negro
// con borde de tinta, registro corrido y grano de papel.
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; uv.y = 1.-uv.y; gl_Position = vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D plates; uniform vec2 res; uniform float dpr, boil, flood; uniform vec2 floodAt; uniform float mis;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float dots(vec2 px,float ang,float size,float t){
  if(t<.02) return 0.; if(t>.97) return 1.;
  float s=sin(ang),c=cos(ang); vec2 q=mat2(c,-s,s,c)*px/size; vec2 g=fract(q)-.5;
  float d=length(g);
  float r = t<.5 ? sqrt(t/3.14159) : 0.; float aa=.9/size;
  if(t<.5) return 1.-smoothstep(r-aa,r+aa,d);
  vec2 g2=fract(q+.5)-.5; float r2=sqrt((1.-t)/3.14159); return smoothstep(r2-aa,r2+aa,length(g2));
}
void main(){
  vec2 px = uv*res/dpr;
  vec2 w = vec2(n(px*.09+boil*17.),n(px*.09+boil*31.+50.))-.5;
  vec2 w2 = vec2(n(px*.6+boil*7.),n(px*.6+90.))-.5;
  vec2 off = (w*1.5+w2*.7)/ (res/dpr);
  vec2 u = uv+off;
  float k = texture(plates,u).r;
  float a = texture(plates,u+vec2(-1.6,1.2)*mis/(res/dpr)).g;
  float b = texture(plates,u+vec2(1.5,-1.)*mis/(res/dpr)).b;
  float fd = distance(px, floodAt) + (n(px*.02)-.5)*120. + (n(px*.11)-.5)*26.;
  float fl = step(.001,flood)*(1.-smoothstep(flood-1.5,flood+1.5,fd));
  float mk = texture(plates,uv).b; if(mk>.007 && mk<.018 && texture(plates,uv).r<.03) fl=0.;
  a = max(a, fl);
  float g = n(px*1.7), g3 = n(px*.35+9.), fib = n(px*vec2(.05,1.1));
  k = smoothstep(.42,.58,k+(g-.5)*.12);
  a = dots(px,.26,4.6,a); b = dots(px,.95,4.6,b);
  k *= 1.-.07*smoothstep(.62,.9,g)*1.; 
  a *= 1.-.16*smoothstep(.5,.95,g3); b *= 1.-.16*smoothstep(.5,.95,n(px*.31+40.));
  vec3 paper = vec3(.937,.892,.795) - (g-.5)*.022 - (fib-.5)*.022;
  vec3 A = vec3(.965,.565,.10), B = vec3(.235,.40,.56), KK = vec3(.066,.058,.066)+(g-.5)*.012;
  vec3 col = paper;
  col *= mix(vec3(1.), A/vec3(.94,.90,.82), a);
  col *= mix(vec3(1.), B/vec3(.94,.90,.82), b);
  col = mix(col, KK, k);
  vec2 v = uv-.5; col *= 1.-dot(v,v)*.16;
  o = vec4(col,1.);
}`;

export class Press {
  gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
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
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    for (const n of ["res", "dpr", "boil", "flood", "floodAt", "mis"]) this.u[n] = gl.getUniformLocation(pr, n);
  }
  print(src: HTMLCanvasElement, scale: number, o: { boil: number; flood: number; floodAt: [number, number]; mis: number }) {
    const gl = this.gl;
    if (this.canvas.width !== src.width || this.canvas.height !== src.height) {
      this.canvas.width = src.width;
      this.canvas.height = src.height;
    }
    gl.viewport(0, 0, src.width, src.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.uniform2f(this.u.res, src.width, src.height);
    gl.uniform1f(this.u.dpr, scale);
    gl.uniform1f(this.u.boil, o.boil);
    gl.uniform1f(this.u.flood, o.flood);
    gl.uniform2f(this.u.floodAt, o.floodAt[0], o.floodAt[1]);
    gl.uniform1f(this.u.mis, o.mis);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
