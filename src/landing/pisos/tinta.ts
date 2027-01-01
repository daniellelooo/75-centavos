// El piso de La consulta, impreso como el juego: todo son láminas de tinta (negro, mostaza y teja) y una prensa
// les pone trama de puntos, registro corrido y papel.
import * as THREE from "three";
import { balloon, word } from "../../tinta/letters";
import { figure, type Figure } from "../../tinta/cast/figures";
import { at, cold, grade, hatch, hot, ink, K, line, once, PAPER, poly, rng, skin, slab, stroke, type Ctx } from "../../tinta/ink";
import { INKS } from "../../tinta/press";
import { LABELS, paperWindow, poster } from "../../tinta/places/room";
import { cardBox, cabinet, cup, lamp, phone, reel, teletype } from "../../tinta/props/things";
import type { Lienzo } from "../../dias/mundo/dibujo";
import { D, H, W, X0, X1, Z0, Z1 } from "../medidas";
import type { Piso } from "./piso";

/** Unidades de dibujo por metro. */
const U = 213;
const v3 = (c: [number, number, number]) => new THREE.Vector3(...c);

/** La misma prensa del juego, para meterla dentro del edificio. */
function prensa(L: Lienzo) {
  return new THREE.ShaderMaterial({
    depthFunc: THREE.LessEqualDepth,
    uniforms: { tC: { value: L.a.textures[0] }, tD: { value: L.a.depthTexture }, res: { value: new THREE.Vector2() }, esc: { value: 1 }, punto: { value: 4.6 }, hierve: { value: 0 }, pp: { value: v3(INKS.uno.paper) }, pa: { value: v3(INKS.uno.a) }, pb: { value: v3(INKS.uno.b) } },
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D tC,tD;uniform vec2 res;uniform float esc,punto,hierve;uniform vec3 pp,pa,pb;
      float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float trama(vec2 px,float a,float t){if(t<.02)return 0.;if(t>.97)return 1.;float s=sin(a),c=cos(a);vec2 q=mat2(c,-s,s,c)*px/punto,g=fract(q)-.5;float aa=.9/punto/esc;
        if(t<.5){float r=sqrt(t/3.14159);return 1.-smoothstep(r-aa,r+aa,length(g));}vec2 g2=fract(q+.5)-.5;float r2=sqrt((1.-t)/3.14159);return smoothstep(r2-aa,r2+aa,length(g2));}
      void main(){float pr=texture2D(tD,v).r;if(pr>=1.)discard;gl_FragDepth=pr;
        vec2 R=res/esc,px=v*R,w=vec2(n(px*.09+hierve*17.),n(px*.09+hierve*31.+50.))-.5,w2=vec2(n(px*.6+hierve*7.),n(px*.6+90.))-.5,u=v+(w*1.3+w2*.6)*(punto/4.6)/R,m=vec2(1.5,1.1)*(punto/4.6)/R;
        float k=texture2D(tC,u).r,a=texture2D(tC,u-m).g,b=texture2D(tC,u+m).b,g=n(px*1.7),f=n(px*vec2(.05,1.1));
        k=smoothstep(.4,.6,k+(g-.5)*.12)*(1.-.07*smoothstep(.62,.9,g));a=trama(px,.26,a)*(1.-.16*smoothstep(.5,.95,n(px*.35+9.)));b=trama(px,.95,b)*(1.-.16*smoothstep(.5,.95,n(px*.31+40.)));
        vec3 c=pp-(g-.5)*.022-(f-.5)*.022;c*=mix(vec3(1.),pa/pp,a);c*=mix(vec3(1.),pb/pp,b);gl_FragColor=vec4(mix(c,vec3(.07,.058,.066)+(g-.5)*.012,k),1.);}`,
  });
}

export function tinta(r: THREE.WebGLRenderer, L: Lienzo, y: number): Piso {
  const s = new THREE.Scene(), g = new THREE.Group(), m = prensa(L); g.position.y = y; s.add(g);
  const plancha = (cv: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.premultiplyAlpha = true; return t; };
  const tinte = (o: { mapa?: THREE.Texture; c?: [number, number, number]; suelto?: boolean }) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, transparent: !!o.suelto, blending: o.suelto ? THREE.CustomBlending : THREE.NoBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { tM: { value: o.mapa ?? null }, c: { value: new THREE.Vector3(...(o.c ?? [1, 0, 0])) } }, defines: o.mapa ? { MAPA: 1 } : {},
    vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `layout(location=1) out highp vec4 gInfo;varying vec2 u;uniform sampler2D tM;uniform vec3 c;void main(){gInfo=vec4(0.);
      #ifdef MAPA
      gl_FragColor=texture2D(tM,u);if(gl_FragColor.a<.02)discard;
      #else
      gl_FragColor=vec4(c,1.);
      #endif
    }`,
  });
  const NEGRO = tinte({}), lamina = (w: number, h: number, mat: THREE.Material, p: [number, number, number], ry = 0, orden = 0) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); o.position.set(...p); o.rotation.y = ry; o.renderOrder = orden; g.add(o); return o; };
  /** Lámina dibujada en unidades de página, con el origen arriba a la izquierda. */
  const dibuja = (w: number, h: number, z: number, f: (c: Ctx) => void, suelto = false) => tinte({ mapa: plancha(once(w, h, z, f)), suelto });

  // ---- pared del fondo: tubos, la ventana de papel que pintó Pat y el cartel de rutas
  const aw = W * U, ah = H * U;
  lamina(W, H, dibuja(aw, ah, 1.35, (c) => {
    c.fillStyle = skin(0.34); c.fillRect(0, 0, aw, ah); poly(c, PAPER, [[760, 60], [900, 60], [1230, ah], [440, ah]]); hatch(c, K, [[0, 0, 1], [aw, 0, 1], [aw, 96, 1], [0, 96, 1]], 0.05, 15, 5, 3); c.fillStyle = K; c.fillRect(0, 0, aw, 34);
    for (const [q, w, col] of [[62, 24, cold(0.9)], [98, 12, hot()]] as const) { c.fillStyle = K; c.fillRect(0, q - w / 2 - 5, aw, w + 11); c.fillStyle = col; c.fillRect(0, q - w / 2, aw, w * 0.5); for (let x = 150; x < aw; x += 330) { c.fillStyle = K; c.fillRect(x, q - w / 2 - 10, 26, w + 20); } }
    at(c, 700, 158, 0.86, () => paperWindow(c)); at(c, 962, 150, 0.98, () => poster(c)); poly(c, K, [[0, ah - 30], [aw, ah - 32], [aw, ah], [0, ah]]);
  }), [0, H / 2, Z0 + 0.01]);
  // tabique del ascensor: negro con rayado
  const lado = dibuja(560, ah, 1, (c) => { c.fillStyle = K; c.fillRect(0, 0, 560, ah); hatch(c, cold(0.9), [[40, 120, 1], [520, 120, 1], [520, ah - 60, 1], [40, ah - 60, 1]], 0.9, 30, 5, 4); });
  for (const x of [X0 + 0.005, X0 - 0.235]) lamina(D - 1.75, H, lado, [x, H / 2, Z0 + (D - 1.75) / 2], Math.PI / 2); lamina(0.24, H, NEGRO, [X0 - 0.12, H / 2, Z1 - 1.745]); lamina(0.24, H - 2.25, NEGRO, [X0 - 0.12, H - (H - 2.25) / 2, Z1 - 0.005]); lamina(1.75, H - 2.25, NEGRO, [X0 + 0.005, H - (H - 2.25) / 2, Z1 - 0.875], Math.PI / 2);
  // suelo de baldosas, con el charco de luz de la lámpara
  const suelo = dibuja(W * 150, D * 150, 1.2, (c) => { const a = W * 150, b = D * 150; c.fillStyle = PAPER; c.fillRect(0, 0, a, b); for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) { const q = Math.hypot((i - 5.9) / 5.4, (j - 3.6) / 4); poly(c, q > 0.98 ? K : cold(q > 0.66 ? 0.95 : 0.55), [[i * 90, j * 94.3], [(i + 1) * 90, j * 94.3], [(i + 1) * 90, (j + 1) * 94.3], [i * 90, (j + 1) * 94.3]]); } hatch(c, K, [[0, 0, 1], [a, 0, 1], [a, 62, 1], [0, 62, 1]], 0.02, 13, 6, 5); });
  { const o = lamina(W, D, suelo, [0, 0.015, 0]); o.rotation.set(-Math.PI / 2, 0, 0); }

  // ---- bloques: la cara de delante va dibujada y los costados son negro puro
  const bloque = (x: number, z: number, w: number, h: number, d: number, cara: THREE.Material, tapa: THREE.Material = NEGRO, y0 = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [NEGRO, NEGRO, tapa, NEGRO, cara, NEGRO]); o.position.set(x, y0 + h / 2, z); g.add(o); return o; };
  // la máquina: tres armarios con sus carretes
  const ruedas: THREE.Mesh[] = [], aro = dibuja(104, 104, 2, (c) => { c.translate(52, 52); reel(c, 48, 0); }, true);
  for (let i = 0; i < 3; i++) {
    const x = -2.98 + i * 0.96; bloque(x, Z0 + 0.42, 0.93, 2.45, 0.8, dibuja(200, 520, 1.6, (c) => { cabinet(c, 0, i); if (i === 1) { c.save(); c.translate(36, 420); c.rotate(-0.06); slab(c, PAPER, [[0, 0], [136, -2], [136, 66], [0, 68]], 4); word(c, "NO TOCAR", 12, 12, { size: 17, weight: 0.17 }); word(c, "GRADY", 36, 40, { size: 14, color: hot() }); c.restore(); } }));
    for (const [a, b, k] of [[66, 82, 1], [134, 190, -1]]) { const o = lamina(0.48, 0.48, aro, [x - 0.465 + a * 0.00465, 2.45 - b * 0.00471, Z0 + 0.828], 0, 1); o.userData.k = k * (1 + i * 0.13); ruedas.push(o); }
  }
  // las cajas de tarjetas, hasta el techo, con su escalera
  bloque(2.72, Z0 + 0.36, 1.72, 2.62, 0.7, dibuja(366, 558, 1.5, (c) => { poly(c, K, [[0, 0], [366, 0], [366, 558], [0, 558]]); const q = rng(9); for (let f = 0; f < 5; f++) { let x = 12; for (let i = 0; i < 3; i++) { const w = 98 + Math.floor(q() * 8), h = 78 + Math.floor(q() * 7); at(c, x, 14 + f * 109 + 86 - h, 1, () => cardBox(c, w, h, LABELS[(f * 3 + i * 2) % LABELS.length], f * 3 + i)); x += w + 16; } slab(c, cold(0.9), [[0, 102 + f * 109], [366, 101 + f * 109], [366, 114 + f * 109], [0, 115 + f * 109]], 4); } }));
  lamina(0.56, 2.66, dibuja(120, 566, 1.4, (c) => { for (const d of [0, 62]) { stroke(c, K, 17, [[40 + d, 560], [12 + d * 0.9, 10]], "firme"); stroke(c, hot(), 7, [[40 + d, 560], [12 + d * 0.9, 10]], "firme"); } for (let i = 0; i < 9; i++) { const u = (i + 0.7) / 9.4, x = 38 - u * 28; stroke(c, K, 13, [[x, 556 - u * 540], [x + 62 - u * 6, 556 - u * 540]], "firme", i); stroke(c, hot(), 5, [[x, 556 - u * 540], [x + 62 - u * 6, 556 - u * 540]], "firme", i); } }, true), [2.52, 1.3, Z0 + 0.98], 0, 2).rotation.x = -0.1;
  // la mesa del teletipo
  const tapa = dibuja(460, 150, 1.4, (c) => slab(c, hot(0.95), [[0, 0], [460, 0], [460, 150], [0, 150]], 9)), canto = dibuja(460, 34, 1.4, (c) => { slab(c, hot(0.95), [[0, 0], [460, 0], [460, 34], [0, 34]], 6); });
  bloque(0.72, -0.62, 2.16, 0.15, 0.72, canto, tapa, 0.72); for (const x of [-0.24, 1.68]) for (const z of [-0.9, -0.34]) bloque(x, z, 0.13, 0.72, 0.13, NEGRO);
  const pieza = (w: number, h: number, z: number, p: [number, number, number], f: (c: Ctx) => void, orden = 3) => lamina(w / U, h / U, dibuja(w, h, z, f, true), [p[0], p[1] + h / U / 2, p[2]], 0, orden);
  pieza(230, 260, 1.5, [0.78, 0.86, -0.62], (c) => at(c, 115, 256, 0.64, () => teletype(c, 120, 5))); pieza(100, 72, 1.6, [-0.12, 0.86, -0.5], (c) => at(c, 50, 70, 0.44, () => phone(c))); pieza(90, 100, 1.6, [1.56, 0.86, -0.46], (c) => at(c, 34, 97, 0.5, () => cup(c)));
  pieza(230, 120, 1.4, [0.72, 2.18, -0.3], (c) => at(c, 115, 24, 0.94, () => lamp(c, 24))); lamina(0.03, 0.42, NEGRO, [0.72, 2.88, -0.3]);
  pieza(160, 320, 1.4, [0.74, 0, 0.1], (c) => { slab(c, K, [[22, 26], [138, 24], [146, 150], [14, 152]], 6); stroke(c, cold(), 6, [[36, 136], [34, 60], [60, 42], [118, 44]], "ambos"); stroke(c, K, 15, [[80, 150], [80, 286]], "firme"); for (const d of [-58, 0, 58]) stroke(c, K, 12, [[80, 280], [80 + d, 312]], "firme"); });

  // ---- la gente: recortada, de pie
  // con un filo de papel alrededor para que no se pierda contra las máquinas
  const gente = (q: Figure, x: number, z: number, e = 0.68, flip = false) => pieza(350 * e, 680 * e, 1.5, [x, 0.01, z], (c) => {
    const z0 = 1.5, cuerpo = once(350 * e, 680 * e, z0, (k) => at(k, 160 * e, 668 * e, e, () => figure(k, q, { rim: true }), 0, flip)), filo = once(350 * e, 680 * e, z0, (k) => { for (let i = 0; i < 14; i++) k.drawImage(cuerpo, Math.cos(i * 0.449) * 6, Math.sin(i * 0.449) * 6, 350 * e, 680 * e); k.globalCompositeOperation = "source-in"; k.fillStyle = PAPER; k.fillRect(0, 0, 999, 999); });
    c.drawImage(filo, 0, 0, 350 * e, 680 * e); c.drawImage(cuerpo, 0, 0, 350 * e, 680 * e);
  }, 4 + Math.round(z * 2));
  gente("fenton", -1.5, 0.35, 0.76); gente("nora", -0.5, 0.75, 0.72); gente("pat", 1.72, 0.6, 0.72);
  const nube = pieza(470, 200, 1.7, [-0.05, 2.0, 0.9], (c) => balloon(c, "¿Quién iba en el asiento 18C?", 235, 78, 380, [150, 196], { size: 31, weight: 0.2 }), 9); nube.scale.setScalar(0.001);
  void grade; void ink; void line;

  let hierve = 0, reloj = 0, sale = 0; const res = new THREE.Vector2();
  return {
    y, s, sombra: false,
    llega() { sale = 0.001; },
    saluda() { /* los dibujos de tinta no saludan: ya hierven */ },
    toca(dt, t) {
      reloj += dt; if (reloj > 0.21) { reloj = 0; hierve = (hierve + 1) % 5; } for (const o of ruedas) o.rotation.z = -t * 0.9 * (o.userData.k as number);
      if (sale > 0 && sale < 1) { sale = Math.min(1, sale + dt * 2.6); const u = sale - 1, e = 1 + 2.4 * u * u * u + 1.4 * u * u; nube.scale.setScalar(Math.max(0.001, e)); }
    },
    pinta(cam, caja, pxu) {
      const u = m.uniforms, d = r.getPixelRatio(); r.getDrawingBufferSize(res); u.res.value.copy(res); u.esc.value = d; u.hierve.value = hierve; u.punto.value = Math.min(4.6, Math.max(2.3, (pxu / d) * 0.042)); L.render(s, cam, { planos: null, m, caja });
    },
  };
}
void X1;
