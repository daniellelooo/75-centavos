// Fuera del sótano: el corte del terreno, el jardín según la estación, el cielo y lo que cae de él.
import * as THREE from "three";
import { plate, rbox, rcyl, rnd, tube, turned, type V3 } from "../engine/build";
import * as T from "../engine/textures";
import { LOOKS, type Luz } from "./looks";
import type { Taller } from "./taller";

export function jardin(act: number, { k, dyn, mat, glow, bulb }: Taller) {
  const L = LOOKS[act - 1], nieve = L.clima === "nieve", seco = L.hojas.length === 0;
  const strataTex = T.strata(); strataTex.wrapS = THREE.RepeatWrapping;
  const earth = new THREE.MeshStandardMaterial({ map: strataTex, bumpMap: strataTex, bumpScale: 4, roughness: 1 });
  const soil = (x0: number, x1: number, z0: number, z1: number) => {
    const g = new THREE.BoxGeometry(x1 - x0, 2.6, z1 - z0, 24, 6, 24); g.translate((x0 + x1) / 2, 0.85, (z0 + z1) / 2);
    const p = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 6, (p.getY(i) + 0.45) / 2.6);
    const m = new THREE.Mesh(g, earth); m.castShadow = m.receiveShadow = true; dyn.add(m);
  };
  soil(-9.7, 7.35, -8.4, -4.85); soil(-9.7, -7.35, -4.85, 4.85);
  const sendero = (x: number, z: number) => Math.abs(z + 7.1 + Math.sin(x * 0.4) * 0.12) < 0.42;
  // hierba
  const blade = new THREE.ConeGeometry(0.016, 0.16, 3, 1, true); blade.translate(0, 0.07, 0);
  const NG = 15000, grass = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ roughness: 0.9 }), NG), mx = new THREE.Matrix4(), col = new THREE.Color(), q = new THREE.Quaternion();
  const [H, S, Li] = L.hierba, largo = act === 6 ? 1.35 : nieve ? 0.62 : 1;
  for (let i = 0; i < NG; i++) {
    const b = i < NG * 0.74, x = b ? rnd(-9.68, 7.33) : rnd(-9.68, -7.37), z = b ? rnd(-8.38, -4.87) : rnd(-4.87, 4.83);
    mx.compose(new THREE.Vector3(x, b && sendero(x, z) ? 1.9 : 2.14, z), q.setFromEuler(new THREE.Euler(rnd(-0.4, 0.4), rnd(0, 6), rnd(-0.4, 0.4))), new THREE.Vector3(1.1, rnd(0.6, 1.5) * largo, 1.1));
    grass.setMatrixAt(i, mx); grass.setColorAt(i, col.setHSL(H + rnd(-0.045, 0.045), S + rnd(-0.08, 0.08), Li * rnd(0.75, 1.2)));
  }
  grass.receiveShadow = true; dyn.add(grass);
  const suelo = nieve ? "#dfe9f4" : L.clima === "helada" ? "#5d624f" : act === 2 ? "#5a5228" : act === 6 ? "#3f6a28" : "#33461f";
  k.add(new THREE.BoxGeometry(17, 0.02, 3.5), mat.mate, suelo, { p: [-1.18, 2.15, -6.62] }); k.add(new THREE.BoxGeometry(2.3, 0.02, 9.7), mat.mate, suelo, { p: [-8.52, 2.15, 0] });
  for (let x = -9.3; x < 7; x += 0.72) k.add(rbox(rnd(0.6, 0.68), 0.06, rnd(0.7, 0.8), 0.02), mat.pintura, nieve ? ["#c5d0dc", "#d3dce6", "#b3bfcc"][(rnd() * 3) | 0] : ["#7a8088", "#868c92", "#70767f"][(rnd() * 3) | 0], { p: [x, 2.17, -7.1 + Math.sin(x * 0.4) * 0.12], r: [0, rnd(-0.05, 0.05), 0] });
  // montones de nieve blanda
  if (nieve) for (let i = 0; i < 70; i++) {
    const b = i < 50, x = b ? rnd(-9.4, 7) : rnd(-9.4, -7.6), z = b ? (rnd() < 0.5 ? rnd(-8.2, -7.6) : rnd(-6.5, -5.1)) : rnd(-4.7, 4.6), g = new THREE.SphereGeometry(rnd(0.2, 0.55), 16, 8); g.scale(1, rnd(0.18, 0.34), 0.8);
    k.add(g, mat.mate, "#eef4fb", { p: [x, 2.15, z] });
  }
  // árbol, arbustos
  const leaves = (x: number, y: number, z: number, r: number, c: string) => {
    const g = new THREE.IcosahedronGeometry(r, 4), p = g.getAttribute("position") as THREE.BufferAttribute, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.12 * Math.sin((v.x * 15) / Math.sqrt(r) + x) * Math.sin((v.y * 16) / Math.sqrt(r)) * Math.cos((v.z * 14) / Math.sqrt(r) + z) + rnd(-0.015, 0.015)); p.setXYZ(i, v.x, v.y * 0.82, v.z); }
    g.computeVertexNormals(); k.add(g, mat.mate, c, { p: [x, y, z] });
  };
  const rama = (p: V3[], r: number) => { k.add(tube(p, r, 14, 7), mat.madera, seco ? "#6f5c4b" : "#8d735a"); if (nieve) k.add(tube(p.map(([a, b, c]) => [a, b + r * 0.75, c] as V3), r * 0.75, 14, 6), mat.mate, "#f2f7fc"); };
  rama([[-8.4, 2, -6.9], [-8.3, 3, -6.85], [-8.5, 4, -6.7], [-8.35, 4.9, -6.6]], 0.15); rama([[-8.45, 3.6, -6.75], [-7.9, 4.2, -6.5], [-7.6, 4.7, -6.4]], 0.07);
  if (seco) for (const [a, b, c] of [[-9.1, 4.7, -6.5], [-8.9, 5.5, -7.0], [-7.7, 5.5, -6.5], [-8.2, 5.8, -6.6], [-7.0, 5.1, -6.0], [-8.7, 5.1, -5.9]]) { const o: V3 = a < -8.4 ? [-8.46, 3.9, -6.7] : [-8.3, 4.4, -6.62]; rama([o, [(o[0] + a) / 2, (o[1] + b) / 2 + 0.14, (o[2] + c) / 2], [a, b, c]], 0.04); rama([[(o[0] + a) / 2, (o[1] + b) / 2 + 0.14, (o[2] + c) / 2], [a + 0.25, b - 0.12, c + 0.35]], 0.02); }
  else for (const [x, y, z, r] of [[-8.4, 5.2, -6.6, 0.95], [-7.6, 4.95, -6.3, 0.72], [-9.1, 4.75, -6.5, 0.66], [-8.2, 4.6, -5.8, 0.6], [-8.3, 5.75, -6.9, 0.6]]) leaves(x, y, z, act === 5 ? r * 0.72 : r, L.hojas[(rnd() * L.hojas.length) | 0]);
  const verde = act === 2 ? "#7a7434" : act === 6 ? "#4c8a3a" : seco ? "#4c5a44" : "#41653a";
  for (const [x, z, r] of [[-6.2, -5.7, 0.34], [-1.7, -5.6, 0.36], [-1.2, -5.8, 0.26], [5.4, -5.8, 0.4], [6.2, -5.7, 0.3], [-8.6, 2.3, 0.44], [-8.9, 3.1, 0.34]]) {
    leaves(x, 2.3, z, r, verde);
    if (nieve) { const g = new THREE.SphereGeometry(r * 0.96, 18, 8, 0, 6.3, 0, 1.25); g.scale(1, 0.84, 1); k.add(g, mat.mate, "#f2f7fc", { p: [x, 2.33, z] }); }
    if (act === 6 || act === 5) for (let i = 0; i < (act === 6 ? 16 : 6); i++) { const a = rnd(0, 6.3), e = rnd(0.2, 1.3); k.add(new THREE.SphereGeometry(0.035, 8, 6), mat.mate, ["#f6d1de", "#fff3d9", "#e8839c"][i % 3], { p: [x + Math.cos(a) * Math.cos(e) * r, 2.3 + Math.sin(e) * r * 0.84, z + Math.sin(a) * Math.cos(e) * r] }); }
  }
  if (act === 6) for (let i = 0; i < 90; i++) { const x = rnd(-9.5, 7), z = rnd() < 0.5 ? rnd(-6.4, -5) : rnd(-8.1, -7.7); k.add(rcyl(0.006, 0.006, 0.17, 0.001, 5), mat.mate, "#4c8a3a", { p: [x, 2.14, z] }); k.add(new THREE.SphereGeometry(0.032, 8, 6), mat.mate, ["#fff6df", "#f2c641", "#e2675a"][i % 3], { p: [x, 2.33, z] }); }
  // hojas ya caídas
  if (act === 2) for (let i = 0; i < 420; i++) { const b = i < 310, x = b ? rnd(-9.5, 7.2) : rnd(-9.5, -7.5), z = b ? rnd(-8.2, -5) : rnd(-4.8, 4.7); k.add(new THREE.CircleGeometry(rnd(0.03, 0.055), 5), mat.mate, L.hojas[i % 4], { p: [x, b && sendero(x, z) ? 2.21 : 2.27, z], r: [-1.57 + rnd(-0.4, 0.4), rnd(-0.4, 0.4), rnd(0, 6)] }); }
  // farola
  k.add(rcyl(0.13, 0.09, 0.25), mat.metal, "#28322f", { p: [1.35, 2.15, -6.35] });
  k.add(tube([[1.35, 2.3, -6.35], [1.35, 4.2, -6.35], [1.35, 4.75, -6.3], [1.2, 4.95, -6.1], [1.05, 4.93, -5.95]], 0.04, 30, 8), mat.metal, "#28322f");
  k.add(turned([[0.2, 0], [0.19, 0.05], [0.08, 0.15], [0.03, 0.2], [0, 0.2]]), mat.metal, "#28322f", { p: [1.03, 4.8, -5.93] });
  if (nieve) k.add(new THREE.SphereGeometry(0.19, 16, 8, 0, 6.3, 0, 1.2), mat.mate, "#f2f7fc", { p: [1.03, 4.85, -5.93], s: [1, 0.7, 1] });
  const foco = glow("#ffe6bd", 7); bulb(0.085, [1.03, 4.79, -5.93], foco);
  const street = new THREE.PointLight("#ffdba6", 16, 9, 1.8); street.position.set(1.03, 4.6, -5.9); dyn.add(street);
  // valla
  for (let x = -9.4; x < 7.2; x += 0.42) { k.add(plate([[-0.06, 0], [0.06, 0], [0.06, 0.62], [0, 0.7], [-0.06, 0.62]], 0.03, 0.006), mat.madera, "#cfc4ae", { p: [x, 2.12, -8.22], r: [0, 0, rnd(-0.03, 0.03)] }); if (nieve) k.add(new THREE.SphereGeometry(0.066, 10, 6), mat.mate, "#f4f9ff", { p: [x, 2.79, -8.21], s: [1, 0.7, 0.8] }); }
  for (const y of [2.32, 2.62]) { k.add(rbox(16.8, 0.06, 0.03, 0.01), mat.madera, "#b5a88f", { p: [-1.2, y, -8.25] }); if (nieve) k.add(rbox(16.8, 0.045, 0.06, 0.02), mat.mate, "#f4f9ff", { p: [-1.2, y + 0.045, -8.24] }); }

  // ---------------------------------------------------------------- cielo y mesa
  const dome = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, n: { value: 0 }, f: { value: 0 }, t: { value: 0 } },
    vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}",
    fragmentShader: `varying vec3 d;uniform vec3 a,b;uniform float n,f,t;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      float s(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),q.x),q.y);}
      void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(b,a,smoothstep(0.,.55,y));vec2 u=e.xz/(e.y+.35)*2.2+t*.006;
      float w=s(u)*.5+s(u*2.1)*.3+s(u*4.3)*.2;c+=(1.-n)*smoothstep(.48,.8,w)*smoothstep(0.,.15,y)*.16;
      vec2 g=e.xz/(e.y+.6)*70.;c+=n*step(.994,h(floor(g)))*smoothstep(.5,.1,length(fract(g)-.5))*smoothstep(.02,.3,y)*.8;c+=f*vec3(.5,.56,.7);gl_FragColor=vec4(c,1.);}`,
  });
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), dome); cielo.frustumCulled = false; cielo.renderOrder = -10; dyn.add(cielo);
  const mesa = new THREE.ShaderMaterial({
    uniforms: { c: { value: new THREE.Color() }, b: { value: new THREE.Color() }, n: { value: 0 }, f: { value: 0 } },
    vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    // sombra de contacto alrededor de la peana y fundido con el horizonte
    fragmentShader: `varying vec2 p;uniform vec3 c,b;uniform float n,f;void main(){float r=length(p);vec2 q=abs(p)-vec2(9.1,7.2);float d=length(max(q,0.))+min(max(q.x,q.y),0.);
      vec3 o=mix(c,b,smoothstep(16.,58.,r));o*=mix(1.,.28,exp(-max(d,0.)*mix(.75,.4,n)));o*=1.+(1.-n)*.22*exp(-dot(p-vec2(5.,-11.),p-vec2(5.,-11.))*.006);o+=f*.12;gl_FragColor=vec4(o,1.);}`,
  });
  const table = new THREE.Mesh(new THREE.CircleGeometry(74, 64), mesa); table.rotation.x = -Math.PI / 2; table.position.set(-1.1, -1.035, -1.6); dyn.add(table);

  // ---------------------------------------------------------------- lo que cae
  const inX = (b: boolean) => (b ? rnd(-9.6, 7.3) : rnd(-9.6, -7.4)), inZ = (b: boolean) => (b ? rnd(-8.3, -4.9) : rnd(-4.9, 4.8));
  const fuerte = L.clima === "tormenta";
  const rainMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, a: { value: 1 } },
    vertexShader: `attribute float s,e;uniform float t;varying float v;void main(){float f=fract(s*7.3+t*(${fuerte ? "1.9" : "1.25"}+s*.4));float y=6.6-f*4.45;vec3 p=position;p.y=max(2.16,y+e*${fuerte ? ".42" : ".24"});p.x+=f*${fuerte ? ".75" : ".18"}-e*${fuerte ? ".07" : ".01"};v=smoothstep(0.,.35,f)*(.35+.65*e);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: "varying float v;uniform float a;void main(){gl_FragColor=vec4(.76,.86,1.,v*.4*a);}",
  });
  if (L.clima === "lluvia" || fuerte) {
    const N = fuerte ? 3200 : 1500, p = new Float32Array(N * 6), s = new Float32Array(N * 2), e = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) { const b = i < N * 0.72, x = inX(b), z = inZ(b), v = rnd(); p.set([x, 0, z, x, 0, z], i * 6); s.set([v, v], i * 2); e.set([0, 1], i * 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 1)); g.setAttribute("e", new THREE.BufferAttribute(e, 1));
    const m = new THREE.LineSegments(g, rainMat); m.frustumCulled = false; dyn.add(m);
  }
  // copos, hojas o luciérnagas: la misma nube de puntos con otro aire
  const tipo = nieve ? 0 : act === 2 ? 1 : act === 6 ? 2 : act === 3 ? 0 : -1;
  const airMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, px: { value: 1 }, on: { value: 1 } },
    vertexShader: `attribute float s;uniform float t,px;varying float v,r;varying float a;void main(){vec3 p=position;float f=fract(s*9.1+t*${["(.07+s*.05)", "(.05+s*.04)", "0."][Math.max(0, tipo)]});r=t*(1.+s*3.)+s*9.;v=s;
      ${tipo === 2 ? "p.y=2.5+s*1.6+sin(t*.5+s*40.)*.3;p.x+=sin(t*.31+s*70.)*.7;p.z+=cos(t*.27+s*30.)*.35;a=pow(.5+.5*sin(t*1.7+s*60.),4.);" : "p.y=2.18+(1.-f)*4.4;p.x+=sin(t*.8+s*50.)*.3+f*.5;p.z+=cos(t*.6+s*30.)*.2;a=smoothstep(0.,.1,f)*smoothstep(1.,.96,f);"}
      vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*${["(40.+s*46.)", "115.", "80."][Math.max(0, tipo)]}/-m.z*(projectionMatrix[1][1]/4.6);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying float v,r,a;uniform float on;void main(){vec2 q=gl_PointCoord-.5;${tipo === 1
      ? "float c=cos(r),s=sin(r);q=mat2(c,-s,s,c)*q;q.y*=1.6+1.2*sin(r*.7);float k=smoothstep(.46,.4,length(q)+abs(q.x)*.35);vec3 o=v<.33?vec3(.76,.33,.1):v<.66?vec3(.87,.52,.13):vec3(.62,.2,.1);gl_FragColor=vec4(o,k*a*on);"
      : tipo === 2 ? "float d=length(q);gl_FragColor=vec4(vec3(.95,1.,.45)*3.,(smoothstep(.12,.04,d)+smoothstep(.5,.0,d)*.25)*a*on);" : "gl_FragColor=vec4(vec3(1.),smoothstep(.5,.2,length(q))*a*.92*on);"}}`,
  });
  if (tipo >= 0) {
    const N = [act === 3 ? 0 : 1500, 130, 70][tipo], p = new Float32Array(N * 3), s = new Float32Array(N);
    for (let i = 0; i < N; i++) { const b = i < N * 0.72; p.set([inX(b), 0, inZ(b)], i * 3); s[i] = rnd(); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("s", new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(g, airMat); m.frustumCulled = false; if (N) dyn.add(m);
  }
  return {
    rainMat, airMat,
    light(z: Luz) {
      dome.uniforms.a.value.set(z.cielo[0]); dome.uniforms.b.value.set(z.cielo[1]); mesa.uniforms.c.value.set(z.cielo[2]); mesa.uniforms.b.value.set(z.cielo[1]);
      dome.uniforms.n.value = mesa.uniforms.n.value = z.noche ? 1 : 0; street.intensity = 16 * z.calle; street.visible = z.calle > 0;
      foco.color.copy(foco.userData.base).multiplyScalar(z.calle ? 1 : 0.09); rainMat.uniforms.a.value = z.noche ? 1 : 1.25; if (tipo === 2) airMat.uniforms.on.value = z.noche ? 1 : 0;
    },
    update(t: number, flash: number) { rainMat.uniforms.t.value = airMat.uniforms.t.value = dome.uniforms.t.value = t; dome.uniforms.f.value = mesa.uniforms.f.value = flash; },
  };
}
