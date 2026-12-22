// El sótano: paredes, mesa de Sam, máquinas y luces. Medidas en metros; Sam mira hacia -z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import * as T from "./tex";
import { capsule, mesh as sdf, smin } from "./sdf";
import { glass } from "./crt";
import { hand, silhouette } from "./ruth";
import type { Mission } from "../shared/core";

const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
export interface Spot { id: string; name: string; hit: THREE.Object3D; eye: THREE.Vector3; look: THREE.Vector3; fov?: number }
export const DESK = 0.745;

export function build(scene: THREE.Scene, renderer: THREE.WebGLRenderer, crtMat: THREE.Material, mission: Mission, doc: { title: string; body: string }) {
  RectAreaLightUniformsLib.init();
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const add = <O extends THREE.Object3D>(o: O, p: THREE.Object3D = scene, x = 0, y = 0, z = 0): O => { o.position.set(x, y, z); p.add(o); return o; };
  const m = (geo: THREE.BufferGeometry, mat: THREE.Material, p: THREE.Object3D = scene, x = 0, y = 0, z = 0, cast = true) => { const o = add(new THREE.Mesh(geo, mat), p, x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
  const rbox = (w: number, h: number, d: number, r = 0.008, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);
  const cyl = (a: number, b: number, h: number, s = 32) => new THREE.CylinderGeometry(a, b, h, s);
  const spots: Spot[] = [];
  const hit = (id: string, name: string, w: number, h: number, d: number, p: THREE.Vector3, eye: THREE.Vector3, look = p, fov?: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); o.visible = false; o.position.copy(p); o.userData.id = id; o.updateMatrixWorld(); spots.push({ id, name, hit: o, eye, look, fov }); };

  // ---------------------------------------------------------------- materiales
  const wood = T.wood(), block = T.block(), floor = T.floor(), grain = T.grain(), yel = T.yellowed();
  const beige = std({ map: yel, roughness: 0.56, bumpMap: grain, bumpScale: 0.35 });
  const shell = std({ color: "#a89d80", roughness: 0.55, bumpMap: grain, bumpScale: 0.25 });
  const beigeD = std({ map: yel, color: "#a99f88", roughness: 0.62, bumpMap: grain, bumpScale: 0.35 });
  const black = std({ color: "#15161a", roughness: 0.48, bumpMap: grain, bumpScale: 0.3 });
  const steel = std({ color: "#8b8f92", roughness: 0.34, metalness: 0.9 });
  const enamel = std({ color: "#c9c4b4", roughness: 0.5, bumpMap: grain, bumpScale: 0.2 });
  const green = std({ color: "#1e3a30", roughness: 0.32, metalness: 0.25, bumpMap: grain, bumpScale: 0.1 });

  // ---------------------------------------------------------------- cuarto
  const wallM = std({ map: block.map, bumpMap: block.bump, bumpScale: 2.2, roughness: 0.82, color: "#8fa094", side: THREE.DoubleSide });
  const wall = (w: number, h: number, holes: [number, number, number, number][]) => {
    const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(w, 0), new THREE.Vector2(w, h), new THREE.Vector2(0, h)]);
    for (const [x, y, a, b] of holes) s.holes.push(new THREE.Path([new THREE.Vector2(x, y), new THREE.Vector2(x, y + b), new THREE.Vector2(x + a, y + b), new THREE.Vector2(x + a, y)]));
    const g = new THREE.ShapeGeometry(s), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 1.6, uv.getY(i) / 1.6); return g;
  };
  const DX = -2.75, DW = 0.94, DH = 2.08, WX = -0.95, WY = 2.02, WW = 2.0, WH = 0.5, ZB = -4;
  m(wall(8, 2.9, [[DX + 4, 0, DW, DH], [WX + 4, WY, WW, WH]]), wallM, scene, -4, 0, ZB);
  m(wall(8, 2.9, []), wallM, scene, 4, 0, 2.7).rotation.y = Math.PI;
  m(wall(6.7, 2.9, []), wallM, scene, -4, 0, 2.7).rotation.y = Math.PI / 2;
  m(wall(6.7, 2.9, []), wallM, scene, 4, 0, ZB).rotation.y = -Math.PI / 2;
  floor.map.repeat.set(8 / 1.2, 6.7 / 1.2); floor.rough.repeat.copy(floor.map.repeat);
  m(new THREE.PlaneGeometry(8, 6.7), std({ map: floor.map, roughnessMap: floor.rough, roughness: 1 }), scene, 0, 0, -0.65, false).rotation.x = -Math.PI / 2;
  m(new THREE.PlaneGeometry(8, 6.7), std({ color: "#3f423d", roughness: 1 }), scene, 0, 2.9, -0.65, false).rotation.x = Math.PI / 2;
  const base = std({ color: "#1b1d1c", roughness: 0.6 });
  m(new THREE.BoxGeometry(1.25, 0.11, 0.02), base, scene, -3.375, 0.055, ZB + 0.01); m(new THREE.BoxGeometry(5.81, 0.11, 0.02), base, scene, 1.095, 0.055, ZB + 0.01);
  for (const x of [-3.99, 3.99]) m(new THREE.BoxGeometry(0.02, 0.11, 6.7), base, scene, x, 0.055, -0.65);
  // tuberías
  const pipe = std({ color: "#6d6a60", roughness: 0.55, metalness: 0.35 });
  for (const [z, r, y] of [[-3.35, 0.075, 2.72], [-3.1, 0.035, 2.76], [-1.1, 0.05, 2.75]]) { const p = m(cyl(r, r, 8, 20), pipe, scene, 0, y, z); p.rotation.z = Math.PI / 2; for (const x of [-2.4, -0.6, 1.4, 3.1]) m(new THREE.TorusGeometry(r * 1.12, 0.012, 8, 24), steel, scene, x, y, z).rotation.y = Math.PI / 2; }
  m(cyl(0.05, 0.05, 2.75, 20), pipe, scene, 1.32, 1.37, -3.9);

  // ---------------------------------------------------------------- ventana alta con lluvia
  const rain = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, flash: { value: 0 } },
    vertexShader: "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v; uniform float t,flash;
      float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}
      vec3 street(vec2 p){ vec3 c=mix(vec3(.018,.032,.05),vec3(.06,.095,.13),p.y);
        c+=vec3(.55,.75,.95)*exp(-dot((p-vec2(.70,.62))*vec2(3.2,1.7),(p-vec2(.70,.62))*vec2(3.2,1.7))*9.)*1.25;
        c+=vec3(1.,.5,.2)*exp(-dot((p-vec2(.2,.35))*vec2(4.,1.4),(p-vec2(.2,.35))*vec2(4.,1.4))*16.)*.35;
        c*=1.-.75*smoothstep(.27,.2,p.y+.03*sin(p.x*30.)); return c; }
      void main(){ vec2 p=v; vec2 off=vec2(0.); float edge=0.;
        for(int i=0;i<3;i++){ float s=18.+float(i)*13.; vec2 g=vec2(p.x*s,p.y*s*.16); float col=floor(g.x); float sp=.35+h(vec2(col,float(i)))*.9; float y=g.y+t*sp*.6+h(vec2(col,3.))*9.; float cy=floor(y); vec2 f=vec2(fract(g.x)-.5-.25*(h(vec2(col,cy))-.5),fract(y)); float on=step(.5,h(vec2(col*1.7,cy)));
          float d=smoothstep(.16,.0,abs(f.x))*smoothstep(0.,.05,f.y)*smoothstep(1.,.05,f.y)*on; off+=vec2(f.x*d*.5,d*.16); edge+=d*.18; }
        vec2 dg=p*vec2(90.,24.); vec2 id=floor(dg); vec2 df=fract(dg)-.5; float r=.12+.26*h(id); float dr=smoothstep(r,r*.5,length(df))*step(.45,h(id+7.)); off+=df*dr*.35;
        vec3 c=street(p+off)*(1.+edge)+flash*vec3(.6,.75,1.)*1.5; gl_FragColor=vec4(c,1.); }`,
  });
  add(new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), rain), scene, WX + WW / 2, WY + WH / 2, ZB - 0.16);
  const frame = std({ color: "#3b4442", roughness: 0.5, metalness: 0.3 });
  for (const y of [WY, WY + WH]) m(new THREE.BoxGeometry(WW + 0.08, 0.045, 0.2), frame, scene, WX + WW / 2, y, ZB - 0.06);
  for (let i = 0; i <= 4; i++) m(new THREE.BoxGeometry(0.035, WH, 0.12), frame, scene, WX + (WW * i) / 4, WY + WH / 2, ZB - 0.08);

  // ---------------------------------------------------------------- puerta de cristal y pasillo
  const door = new THREE.Group(); add(door, scene, DX, 0, ZB - 0.03);
  const doorM = std({ color: "#231a12", roughness: 0.85, map: wood.map });
  for (const [w, h, x, y] of [[0.13, DH, 0.065, DH / 2], [0.13, DH, DW - 0.065, DH / 2], [DW - 0.26, 0.13, DW / 2, DH - 0.065], [DW - 0.26, 0.82, DW / 2, 0.41]]) m(new THREE.BoxGeometry(w, h, 0.045), doorM, door, x, y, 0);
  m(new THREE.SphereGeometry(0.03, 20, 14), steel, door, DW - 0.07, 0.98, 0.06); m(cyl(0.012, 0.012, 0.07), steel, door, DW - 0.07, 0.98, 0.03).rotation.x = Math.PI / 2;
  const frost = new THREE.ShaderMaterial({
    uniforms: { map: { value: silhouette(17) }, x: { value: 2 }, near: { value: 1 }, lum: { value: 0.13 }, open: { value: 0 } }, side: THREE.DoubleSide,
    vertexShader: "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v; uniform sampler2D map; uniform float x,near,lum,open; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){ vec2 g=floor(v*vec2(150.,250.)); vec2 j=(vec2(h(g),h(g+3.))-.5); vec2 p=v+j*.018;
        vec2 f=vec2((p.x-x)/near*.68/1.128+.505,(p.y*1.13+.82)/(1.84*near)+.087); f=clamp(f,0.,1.); float a=texture2D(map,f).a*(1.-open);
        vec3 c=mix(vec3(.36,.47,.42),vec3(.86,.98,.82),smoothstep(-.1,1.1,p.y)); c*=(.35+.9*smoothstep(-.1,.95,p.y))*(.62+.38*smoothstep(.62,.1,abs(p.x-.42))); c+=j.x*.06;
        c=mix(c,vec3(.012,.017,.016),a*.965); gl_FragColor=vec4(c*lum*mix(1.,.35,open),1.); }`,
  });
  const pane = add(new THREE.Mesh(new THREE.PlaneGeometry(DW - 0.26, 1.13), frost), door, DW / 2, 0.82 + 0.565, 0.004);
  for (const [w, x, y] of [[0.05, DX - 0.025, DH / 2], [0.05, DX + DW + 0.025, DH / 2]]) m(new THREE.BoxGeometry(w, DH + 0.05, 0.16), frame, scene, x, y, ZB);
  m(new THREE.BoxGeometry(DW + 0.1, 0.05, 0.16), frame, scene, DX + DW / 2, DH + 0.025, ZB);
  // pasillo: pared, luz fluorescente y suelo encerado
  const [hc, hg] = T.canvas(512, 768);
  const gr = hg.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#dfeee0"); gr.addColorStop(0.45, "#a7bfae"); gr.addColorStop(0.55, "#55705f"); gr.addColorStop(0.84, "#33453b"); gr.addColorStop(0.86, "#141a17"); gr.addColorStop(1, "#5f7267"); hg.fillStyle = gr; hg.fillRect(0, 0, 512, 768);
  hg.strokeStyle = "rgba(0,0,0,.16)"; hg.lineWidth = 2; for (let y = 0; y < 660; y += 44) { hg.beginPath(); hg.moveTo(0, y); hg.lineTo(512, y); hg.stroke(); for (let x = (y / 44) % 2 ? 0 : 44; x < 512; x += 88) { hg.beginPath(); hg.moveTo(x, y); hg.lineTo(x, y + 44); hg.stroke(); } }
  hg.filter = "blur(5px)"; hg.drawImage(hc, 0, 0); hg.filter = "none";
  const hall = new THREE.MeshBasicMaterial({ map: T.texture(hc), color: "#b9c4bb" });
  add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.9), hall), scene, DX + DW / 2 - 0.2, 1.35, ZB - 1.5);
  const ruthM = new THREE.MeshBasicMaterial({ map: silhouette(0), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
  const ruth = add(new THREE.Mesh(new THREE.PlaneGeometry(1.128, 1.84), ruthM), scene, DX + DW / 2 + 0.06, 0.92 - 0.16, ZB - 0.02);
  const hallL = new THREE.SpotLight("#cfeedd", 0, 13, 0.4, 0.4, 1.6); hallL.position.set(DX + DW / 2 + 0.1, 2.0, ZB - 3.2); hallL.target.position.set(DX + DW / 2 + 0.35, 0, ZB + 1.7); scene.add(hallL, hallL.target);
  hallL.castShadow = true; hallL.shadow.mapSize.set(1024, 1024); hallL.shadow.camera.near = 0.4; hallL.shadow.camera.far = 9; hallL.shadow.bias = -0.001; hallL.shadow.radius = 3;
  ruth.castShadow = true;

  // ---------------------------------------------------------------- mesa de Sam
  const desk = new THREE.Group(); scene.add(desk);
  const woodM = std({ map: wood.map, roughnessMap: wood.rough, roughness: 1.0, bumpMap: wood.rough, bumpScale: 0.5 });
  m(rbox(2.0, 0.036, 0.92, 0.006), woodM, desk, 0, DESK - 0.018, 0.08);
  const metal = std({ color: "#5b625d", roughness: 0.5, metalness: 0.4, bumpMap: grain, bumpScale: 0.2 });
  for (const x of [-0.76, 0.76]) { m(rbox(0.42, 0.66, 0.8, 0.01), metal, desk, x, 0.37, 0.06); for (const y of [0.18, 0.4, 0.6]) m(rbox(0.38, 0.18, 0.02, 0.006), metal, desk, x, y, 0.47); }
  m(new THREE.BoxGeometry(1.1, 0.5, 0.02), metal, desk, 0, 0.45, -0.32);

  // monitor
  const mon = new THREE.Group(); add(mon, desk, 0.03, DESK, -0.13); mon.rotation.x = -0.045;
  const SW = 0.34, SH = 0.255, CY = 0.262;
  const bez = new THREE.Shape(); const rrect = (s: THREE.Shape | THREE.Path, w: number, h: number, r: number, cy = 0) => { const x = -w / 2, y = cy - h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); };
  rrect(bez, 0.45, 0.385, 0.022, -0.018); const ho = new THREE.Path(); rrect(ho, SW + 0.012, SH + 0.012, 0.024); bez.holes.push(ho);
  const fixUv = (g: THREE.BufferGeometry, k: number) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k, u.getY(i) * k); return g; };
  m(fixUv(new THREE.ExtrudeGeometry(bez, { depth: 0.03, bevelEnabled: true, bevelSize: 0.009, bevelThickness: 0.009, bevelSegments: 5, curveSegments: 10 }), 2), beige, mon, 0, CY, 0.016);
  // embudo oscuro entre el marco y el cristal
  const lip = new THREE.Shape(); rrect(lip, SW + 0.02, SH + 0.02, 0.026); const lh = new THREE.Path(); rrect(lh, SW - 0.012, SH - 0.012, 0.02); lip.holes.push(lh);
  m(new THREE.ExtrudeGeometry(lip, { depth: 0.008, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.006, bevelSegments: 4 }), std({ color: "#17140f", roughness: 0.42 }), mon, 0, CY, 0.022);
  const body = new RoundedBoxGeometry(0.45, 0.385, 0.34, 4, 0.03); { const p = body.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getZ(i) < 0 ? 0.74 : 1; p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * (k < 1 ? 0.8 : 1)); } body.computeVertexNormals(); }
  m(body, beigeD, mon, 0, CY - 0.018, -0.166);
  for (let i = 0; i < 11; i++) m(new THREE.BoxGeometry(0.2, 0.003, 0.005), black, mon, 0, CY + 0.171 - i * 0.0035, -0.05 - i * 0.015, false);
  m(cyl(0.1, 0.14, 0.035, 40), beigeD, mon, 0, 0.03, -0.08); m(rbox(0.3, 0.018, 0.26, 0.007), beigeD, mon, 0, 0.009, -0.08);
  const scr = add(new THREE.Mesh(glass(SW, SH, 0.016), crtMat), mon, 0, CY, 0.012);
  m(cyl(0.009, 0.009, 0.012, 24), black, mon, 0.186, CY - 0.182, 0.058).rotation.x = Math.PI / 2; m(cyl(0.009, 0.009, 0.012, 24), black, mon, 0.158, CY - 0.182, 0.058).rotation.x = Math.PI / 2;
  const led = m(new THREE.SphereGeometry(0.0034, 10, 8), new THREE.MeshBasicMaterial({ color: "#2a0c04" }), mon, 0.13, CY - 0.182, 0.056, false);
  { const [bc, bg] = T.canvas(256, 64); bg.fillStyle = "#26231d"; bg.fillRect(0, 0, 256, 64); bg.fillStyle = "#cfc6ad"; bg.font = `700 34px ${T.TYPE}`; bg.textAlign = "center"; bg.fillText("LBL-VAX", 128, 44); m(new THREE.BoxGeometry(0.056, 0.014, 0.002), std({ map: T.texture(bc), roughness: 0.4, metalness: 0.4 }), mon, -0.17, CY - 0.182, 0.0555, false); }
  const glow = new THREE.RectAreaLight("#ff9a2e", 0, SW, SH); glow.position.set(0, CY, 0.075); glow.lookAt(0, CY, 1); mon.add(glow);
  // la RectAreaLight no hereda bien el giro del padre: se orienta al final
  scene.updateMatrixWorld(true);

  // teclado
  const kb = new THREE.Group(); add(kb, desk, 0.03, DESK, 0.27); kb.rotation.x = 0.0;
  const kbB = new RoundedBoxGeometry(0.47, 0.034, 0.185, 4, 0.011); { const p = kbB.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) - 0.2 * (p.getZ(i) + 0.02) * 0.45); kbB.computeVertexNormals(); }
  m(kbB, beige, kb, 0, 0.019, 0);
  m(new THREE.BoxGeometry(0.436, 0.004, 0.118), black, kb, 0, 0.0325, 0.002).rotation.x = 0.09;
  const rows: [string, string, number][][] = [
    [["Backquote", "`", 1], ..."1234567890".split("").map((d): [string, string, number] => [`Digit${d}`, d, 1]), ["Minus", "-", 1], ["Equal", "=", 1], ["Backspace", "DEL", 2]],
    [["Tab", "TAB", 1.5], ..."QWERTYUIOP".split("").map((d): [string, string, number] => [`Key${d}`, d, 1]), ["BracketLeft", "[", 1], ["BracketRight", "]", 1], ["Backslash", "\\", 1.5]],
    [["CapsLock", "CAPS", 1.8], ..."ASDFGHJKL".split("").map((d): [string, string, number] => [`Key${d}`, d, 1]), ["Semicolon", ";", 1], ["Quote", "'", 1], ["Enter", "RETURN", 2.2]],
    [["ShiftLeft", "SHIFT", 2.3], ..."ZXCVBNM".split("").map((d): [string, string, number] => [`Key${d}`, d, 1]), ["Comma", ",", 1], ["Period", ".", 1], ["Slash", "/", 1], ["ShiftRight", "SHIFT", 2.7]],
    [["ControlLeft", "CTRL", 2], ["Space", "", 8.5], ["ControlRight", "CTRL", 2]],
  ];
  const [kc, kg] = T.canvas(1024, 1024); kg.fillStyle = "#fff"; kg.fillRect(0, 0, 1024, 1024);
  const keyTex = T.texture(kc), keyL = std({ map: keyTex, color: "#cdc3a8", roughness: 0.6 }), keyD = std({ map: keyTex, color: "#8d8877", roughness: 0.6 });
  const keys = new Map<string, { o: THREE.Mesh; y: number; v: number }>();
  let kn = 0;
  rows.forEach((row, r) => {
    const tot = row.reduce((a, k) => a + k[2], 0), U = 0.0285; let x = -(tot * U) / 2;
    if (r === 4) x -= 0.01;
    for (const [code, lab, w] of row) {
      const g = new RoundedBoxGeometry(w * U - 0.0035, 0.013, 0.0195, 2, 0.0028), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal;
      const cx = (kn % 10) * 100 + 12, cy = Math.floor(kn / 10) * 100 + 12; kn++;
      kg.fillStyle = "#2a261e"; kg.textAlign = "center"; kg.font = `700 ${lab.length > 1 ? 20 : 44}px ${T.TYPE}`; kg.fillText(lab, cx + 40, cy + (lab.length > 1 ? 46 : 54));
      const W2 = w * U - 0.0035;
      for (let i = 0; i < p.count; i++) {
        const top = n.getY(i) > 0.5, ux = (p.getX(i) / Math.min(W2, 0.03)) + 0.5, uz = p.getZ(i) / 0.0195 + 0.5;
        u.setXY(i, top && ux > 0 && ux < 1 ? (cx + ux * 80) / 1024 : 0.0005, top && ux > 0 && ux < 1 ? 1 - (cy + uz * 80) / 1024 : 0.9995);
        if (p.getY(i) > 0) { p.setX(i, p.getX(i) - Math.sign(p.getX(i)) * 0.0022); p.setZ(i, p.getZ(i) * 0.82); }
      }
      g.computeVertexNormals();
      const z = -0.045 + r * 0.0235, y = 0.042 - (z + 0.045) * 0.09;
      const o = m(g, w > 1.2 && code !== "Space" ? keyD : keyL, kb, x + (w * U) / 2, y, z); o.rotation.x = 0.07;
      keys.set(code, { o, y, v: 0 }); x += w * U;
    }
  });
  keyTex.needsUpdate = true;
  { const pts = [V(0.1, 0.02, -0.09), V(0.14, 0.012, -0.16), V(0.22, 0.008, -0.2), V(0.2, 0.012, -0.32)]; m(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.0035, 8), black, kb); }

  // lámpara de brazo
  const lamp = new THREE.Group(); add(lamp, desk, -0.6, DESK, -0.2);
  m(cyl(0.085, 0.092, 0.02, 48), green, lamp, 0, 0.01, 0); m(cyl(0.016, 0.02, 0.03), steel, lamp, 0, 0.034, 0);
  const bar = (a: THREE.Vector3, b: THREE.Vector3, r: number, mat: THREE.Material) => { const o = m(cyl(r, r, a.distanceTo(b), 12), mat, lamp); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); };
  const A = V(0, 0.04, 0), B = V(-0.13, 0.34, -0.06), C = V(0.14, 0.52, 0.08);
  for (const d of [-0.011, 0.011]) { const o = V(0, 0, d); bar(A.clone().add(o), B.clone().add(o), 0.0048, steel); bar(B.clone().add(o), C.clone().add(o), 0.0048, steel); }
  for (const p of [A, B, C]) { const j = m(cyl(0.013, 0.013, 0.036, 20), black, lamp, p.x, p.y, p.z); j.rotation.x = Math.PI / 2; }
  const head = new THREE.Group(); add(head, lamp, C.x + 0.015, C.y - 0.02, C.z + 0.01); head.rotation.set(0.3, 0, 0.32);
  const prof = [[0.001, 0.03], [0.022, 0.03], [0.026, 0.0], [0.034, -0.012], [0.052, -0.03], [0.072, -0.062], [0.086, -0.105], [0.088, -0.108]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
  m(new THREE.LatheGeometry(prof, 56), new THREE.MeshStandardMaterial({ color: "#1e3a30", roughness: 0.3, metalness: 0.25 }), head);
  add(new THREE.Mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x * 0.975, p.y - 0.001)), 56), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffc983").multiplyScalar(1.35), side: THREE.BackSide })), head);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe2b0").multiplyScalar(6) })), head, 0, -0.06, 0);
  const lampL = new THREE.SpotLight("#ffc48a", 2.9, 5, 1.12, 0.75, 2); add(lampL, head, 0, -0.05, 0);
  lampL.target.position.set(0.02, -1, 0.05); head.add(lampL.target);
  lampL.castShadow = true; lampL.shadow.mapSize.set(2048, 2048); lampL.shadow.camera.near = 0.09; lampL.shadow.camera.far = 4; lampL.shadow.bias = -0.0006; lampL.shadow.normalBias = 0.004; lampL.shadow.radius = 5;
  const bounce = new THREE.PointLight("#ffb070", 0.24, 4.2, 2); add(bounce, scene, -0.15, 1.02, 0.25);

  // teléfono
  const tel = new THREE.Group(); add(tel, desk, 0.62, DESK, 0.1); tel.rotation.y = -0.42;
  const cream = std({ color: "#a39a83", roughness: 0.36, bumpMap: grain, bumpScale: 0.12 });
  const tb = new RoundedBoxGeometry(0.19, 0.08, 0.21, 5, 0.016); { const p = tb.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, 0.04 - (p.getZ(i) + 0.105) * 0.24); tb.computeVertexNormals(); } m(tb, cream, tel, 0, 0.042, 0);
  for (let i = 0; i < 12; i++) { const z = 0.0 + Math.floor(i / 3) * 0.0215; const k = m(rbox(0.017, 0.009, 0.0145, 0.003), enamel, tel, -0.026 + (i % 3) * 0.026, 0.0835 - (z + 0.105) * 0.24, z); k.rotation.x = 0.235; }
  const hs = m(sdf((p) => { let d = capsule(p, [-0.075, 0.03, 0], [0.075, 0.03, 0], 0.0145, 0.0145); for (const s of [-1, 1]) d = smin(d, Math.max(Math.hypot(p[0] - s * 0.088, p[2]) - 0.029, Math.abs(p[1] - 0.012) - 0.017), 0.022); return d; }, [-0.13, -0.02, -0.045], [0.13, 0.06, 0.045], 0.0032), cream, tel, 0, 0.088, -0.062);
  const phoneLed = m(new THREE.SphereGeometry(0.005, 12, 8), new THREE.MeshBasicMaterial({ color: "#2a0705" }), tel, 0.074, 0.058, 0.085, false);
  { const c: THREE.Vector3[] = []; for (let i = 0; i <= 620; i++) { const t = i / 620, a = t * Math.PI * 2 * 38; const cx = -0.1 - Math.sin(t * Math.PI) * 0.09, cz = -0.06 + t * 0.13, cy = 0.075 * (1 - Math.min(1, t * 3.4)) + 0.009; c.push(V(cx + Math.cos(a) * 0.0055, cy + Math.sin(a) * 0.0055, cz)); } m(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c), 1500, 0.0014, 5), cream, tel); }

  // taza, papeles, manual, lápiz y un carrete
  const mugP = [[0, 0], [0.036, 0], [0.039, 0.004], [0.04, 0.09], [0.0375, 0.09], [0.0365, 0.008], [0, 0.008]].map(([x, y]) => new THREE.Vector2(x, y));
  const cer = std({ color: "#7c2a1f", roughness: 0.22 }); const mug = new THREE.Group(); add(mug, desk, 0.4, DESK, 0.36); mug.rotation.y = -0.5;
  m(new THREE.LatheGeometry(mugP, 48), cer, mug); m(new THREE.TorusGeometry(0.025, 0.0055, 12, 30, Math.PI), cer, mug, 0.038, 0.046, 0).rotation.z = -Math.PI / 2; m(new THREE.CircleGeometry(0.037, 40), new THREE.MeshBasicMaterial({ color: "#0c0603" }), mug, 0, 0.072, 0).rotation.x = -Math.PI / 2;
  const [pc, pg] = T.paperBase(600, 780, "#ddd6c4"); pg.fillStyle = "rgba(40,36,30,.6)"; for (let i = 0; i < 27; i++) { let x = 44; while (x < 520) { const w = T.rr(16, 74); if (T.rnd() > 0.2) pg.fillRect(x, 60 + i * 25, w, 7); x += w + 13; } }
  const listing = std({ map: T.texture(pc), roughness: 0.9 });
  for (let i = 0; i < 4; i++) { const o = m(new THREE.BoxGeometry(0.215, 0.0012, 0.28), listing, desk, -0.37 + i * 0.004, DESK + 0.001 + i * 0.0014, 0.36 - i * 0.005); o.rotation.y = 0.2 + i * 0.05; }
  const pen = new THREE.Group(); add(pen, desk, -0.4, DESK + 0.0095, 0.36); pen.rotation.y = 0.75; m(cyl(0.0036, 0.0036, 0.15, 6), std({ color: "#c08a1e", roughness: 0.4 }), pen).rotation.z = Math.PI / 2; const tip = m(new THREE.ConeGeometry(0.0036, 0.014, 6), std({ color: "#d9b88a" }), pen, 0.082, 0, 0); tip.rotation.z = -Math.PI / 2;
  for (const [c, y, r] of [["#8a4a22", 0.02, 0.1], ["#2f4a5c", 0.058, -0.05], ["#8d8a80", 0.092, 0.16]] as [string, number, number][]) { m(rbox(0.23, 0.036, 0.29, 0.003), std({ color: c, roughness: 0.75, bumpMap: grain }), desk, 0.78, DESK + y, -0.2).rotation.y = r; m(new THREE.BoxGeometry(0.222, 0.028, 0.284), std({ color: "#c9c0a8", roughness: 1 }), desk, 0.785, DESK + y, -0.198).rotation.y = r; }
  const reelG = (r: number) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); for (let i = 0; i < 3; i++) { const h = new THREE.Path(), a = (i * Math.PI * 2) / 3; h.absellipse(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.2, r * 0.27, 0, Math.PI * 2, true, a); s.holes.push(h); } const c = new THREE.Path(); c.absarc(0, 0, r * 0.17, 0, Math.PI * 2, true); s.holes.push(c); return new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false, curveSegments: 40 }); };

  // factura y nota de Ruth
  const inv = m(new THREE.PlaneGeometry(0.135, 0.18), std({ map: T.invoice(doc), roughness: 0.9, side: THREE.DoubleSide }), scene);
  const noteO = m(new THREE.PlaneGeometry(0.13, 0.112), std({ map: T.note(mission.task), roughness: 0.92, side: THREE.DoubleSide }), scene); noteO.visible = false;
  const rHand = hand(); rHand.visible = false; scene.add(rHand);

  // ---------------------------------------------------------------- VAX
  const ledsM = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, busy: { value: 0 } }, vertexShader: "varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v; uniform float t,busy; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} void main(){ vec2 g=v*vec2(26.,9.); vec2 i=floor(g),f=fract(g)-.5; float s=1.5+h(i)*5.*(1.+busy*2.); float on=step(.52-busy*.15,h(i+floor(t*s))); float d=smoothstep(.27,.16,length(f*vec2(1.,1.))); vec3 c=mix(vec3(1.,.11,.03),vec3(1.,.5,.08),step(.8,h(vec2(i.y,4.)))); if(i.y<1.) c=vec3(.2,1.,.3); gl_FragColor=vec4(vec3(.006)+c*d*(on*2.6+.05),1.); }` });
  const reels: THREE.Object3D[] = [], vax = new THREE.Group(); add(vax, scene, 2.55, 0, -3.5);
  const cab = std({ color: "#8d8b80", roughness: 0.46, bumpMap: grain, bumpScale: 0.2 }), blue = std({ color: "#25486b", roughness: 0.4 });
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group(); add(g, vax, -0.8 + i * 0.8, 0, 0);
    m(rbox(0.77, 1.72, 0.8, 0.012), cab, g, 0, 0.9, 0); m(new THREE.BoxGeometry(0.72, 0.08, 0.78), black, g, 0, 0.04, 0);
    m(rbox(0.75, 0.13, 0.02, 0.004), blue, g, 0, 1.665, 0.402);
    if (i === 0) { m(rbox(0.66, 0.34, 0.02, 0.005), black, g, 0, 1.33, 0.4); add(new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.2), ledsM), g, 0, 1.34, 0.4115); for (let k = 0; k < 16; k++) m(rbox(0.018, 0.034, 0.016, 0.004), k % 4 === 3 ? enamel : blue, g, -0.27 + k * 0.036, 1.19, 0.414); for (let k = 0; k < 13; k++) m(new THREE.BoxGeometry(0.62, 0.007, 0.012), black, g, 0, 0.25 + k * 0.056, 0.403, false); }
    else {
      m(rbox(0.67, 0.98, 0.02, 0.006), black, g, 0, 1.07, 0.398);
      for (const [x, y, r] of [[-0.155, 1.31, 0.145], [0.155, 1.31, 0.145]]) { const o = new THREE.Group(); add(o, g, x, y, 0.425); m(reelG(r), std({ color: "#b9bcc0", roughness: 0.22, metalness: 0.65 }), o, 0, 0, 0); m(cyl(r * 0.86, r * 0.86, 0.014, 48), std({ color: "#1f1310", roughness: 0.25 }), o, 0, 0, -0.009).rotation.x = Math.PI / 2; m(cyl(0.022, 0.022, 0.02, 24), blue, o, 0, 0, 0.006).rotation.x = Math.PI / 2; reels.push(o); }
      for (const x of [-0.17, 0.17]) m(new THREE.BoxGeometry(0.075, 0.4, 0.012), std({ color: "#07080a", roughness: 0.12 }), g, x, 0.84, 0.407); m(rbox(0.11, 0.09, 0.05, 0.006), steel, g, 0, 1.06, 0.42);
      for (let k = 0; k < 4; k++) { const l = m(new THREE.BoxGeometry(0.02, 0.012, 0.006), new THREE.MeshBasicMaterial({ color: k === i ? "#ff5a1c" : "#2b0d06" }), g, -0.06 + k * 0.04, 1.545, 0.411, false); if (k === i) (l.material as THREE.MeshBasicMaterial).color.multiplyScalar(2); }
    }
  }
  const vaxL = new THREE.PointLight("#ff5a22", 0.2, 2.4, 2); add(vaxL, scene, 1.75, 1.35, -2.75);

  // ---------------------------------------------------------------- impresora de matriz
  const pr = new THREE.Group(); add(pr, scene, 3.35, 0, -1.15); pr.rotation.y = -Math.PI / 2;
  for (const x of [-0.31, 0.31]) for (const z of [-0.2, 0.2]) m(cyl(0.012, 0.012, 0.7, 12), steel, pr, x, 0.35, z); m(rbox(0.7, 0.025, 0.5, 0.005), metal, pr, 0, 0.7, 0); m(rbox(0.64, 0.02, 0.42, 0.005), metal, pr, 0, 0.22, 0);
  m(rbox(0.62, 0.14, 0.4, 0.018), shell, pr, 0, 0.785, 0); m(rbox(0.6, 0.075, 0.13, 0.014), shell, pr, 0, 0.885, 0.125); m(rbox(0.6, 0.075, 0.1, 0.014), shell, pr, 0, 0.885, -0.145); m(new THREE.BoxGeometry(0.56, 0.03, 0.17), black, pr, 0, 0.86, -0.01);
  const roller = m(cyl(0.021, 0.021, 0.54, 24), std({ color: "#101112", roughness: 0.7 }), pr, 0, 0.893, -0.035); roller.rotation.z = Math.PI / 2;
  const carriage = m(rbox(0.055, 0.045, 0.05, 0.006), black, pr, -0.2, 0.905, 0.018); m(cyl(0.004, 0.004, 0.54, 8), steel, pr, 0, 0.898, 0.03).rotation.z = Math.PI / 2;
  const [fc, fg] = T.canvas(760, 900), paperT = T.texture(fc);
  const printed: string[] = [];
  const drawPaper = (shift: number) => {
    fg.fillStyle = "#e9e4d4"; fg.fillRect(0, 0, 760, 900);
    for (let i = -1; i < 11; i++) { fg.fillStyle = "rgba(96,140,112,.23)"; fg.fillRect(56, i * 100 + (900 - shift) % 100, 648, 50); }
    for (let i = -1; i < 24; i++) { const y = i * 40 + ((((900 - shift) % 40) + 40) % 40); fg.fillStyle = "#17150f"; for (const x of [26, 734]) { fg.beginPath(); fg.arc(x, y, 8, 0, 7); fg.fill(); } }
    fg.fillStyle = "rgba(60,50,30,.3)"; for (let y = 0; y < 900; y += 8) { fg.fillRect(52, y, 1.5, 4); fg.fillRect(706, y, 1.5, 4); }
    fg.fillStyle = "#232026"; fg.textAlign = "left"; fg.font = "72px VT323, monospace";
    printed.forEach((l, i) => { const y = 892 - shift + i * 72 + 0; if (y > -80 && y < 960) fg.fillText(l, 92, y); });
    paperT.needsUpdate = true;
  };
  drawPaper(0);
  const pg2 = new THREE.PlaneGeometry(0.42, 0.497, 1, 24); { const p = pg2.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 0.497 + 0.5; p.setZ(i, -0.02 - t * t * 0.13); p.setY(i, t * 0.47); } pg2.computeVertexNormals(); }
  m(pg2, std({ map: paperT, roughness: 0.92, side: THREE.DoubleSide }), pr, 0, 0.9, -0.012);
  for (let i = 0; i < 9; i++) m(new THREE.BoxGeometry(0.42, 0.006, 0.29), std({ color: i % 2 ? "#cfc9b8" : "#ddd7c6", roughness: 1 }), pr, T.rr(-0.004, 0.004), 0.234 + i * 0.0068, 0);
  const prL = new THREE.SpotLight("#ffd9a4", 0, 3, 0.62, 0.8, 2); add(prL, scene, 2.55, 2.15, -0.75); prL.target.position.set(3.35, 1.05, -1.15); scene.add(prL.target);

  // ---------------------------------------------------------------- paredes con cosas
  const pic = (t: THREE.Texture, w: number, h: number, rough = 0.85) => m(new THREE.PlaneGeometry(w, h), std({ map: t, roughness: rough, side: THREE.DoubleSide }), scene);
  const cal = new THREE.Group(); add(cal, scene, -3.985, 1.86, -2.5); cal.rotation.y = Math.PI / 2;
  const calPage = m(new THREE.PlaneGeometry(0.36, 0.484).translate(0, -0.242, 0), std({ map: T.calendar(), roughness: 0.85, side: THREE.DoubleSide }), cal, 0, 0, 0.014); m(new THREE.BoxGeometry(0.37, 0.018, 0.014), black, cal, 0, 0.002, 0.012);
  const board = pic(T.chalkboard(), 1.9, 1.01, 0.95); board.position.set(-3.975, 1.55, -0.75); board.rotation.y = Math.PI / 2;
  for (const [w, h, y, z] of [[1.98, 0.045, 1.03, 0], [1.98, 0.045, 2.075, 0], [0.045, 1.09, 1.55, -0.97], [0.045, 1.09, 1.55, 0.97]]) m(new THREE.BoxGeometry(0.03, h, w), doorM, scene, -3.97, y, -0.75 + z); m(new THREE.BoxGeometry(0.08, 0.015, 1.9), doorM, scene, -3.93, 1.01, -0.75);
  const post = pic(T.poster(), 0.5, 0.7); post.geometry.translate(0, -0.35, 0); post.position.set(-1.15, 1.86, ZB + 0.02);
  const ck = pic(T.cork(), 1.3, 0.845, 1); ck.position.set(0.5, 1.55, 2.675); ck.rotation.y = Math.PI; for (const [w, h, x, y] of [[1.38, 0.045, 0.5, 1.99], [1.38, 0.045, 0.5, 1.11], [0.045, 0.9, -0.17, 1.55], [0.045, 0.9, 1.17, 1.55]]) m(new THREE.BoxGeometry(w, h, 0.03), doorM, scene, x, y, 2.67);
  // estante de cintas
  const sh = new THREE.Group(); add(sh, scene, 3.78, 0, 1.2); for (const z of [-0.6, 0.6]) m(new THREE.BoxGeometry(0.34, 2.0, 0.03), metal, sh, 0, 1.0, z);
  const caseCols = ["#24303c", "#5a2a20", "#2f4a3a", "#8a8372", "#1c1c20", "#6c5a30"];
  for (let r = 0; r < 5; r++) { m(new THREE.BoxGeometry(0.34, 0.02, 1.2), metal, sh, 0, 0.25 + r * 0.42, 0); for (let k = 0; k < 24; k++) { if (T.rnd() < 0.14) continue; const o = m(cyl(0.142, 0.142, 0.034, 28), std({ color: caseCols[Math.floor(T.rnd() * 6)], roughness: 0.5 }), sh, 0, 0.402 + r * 0.42, -0.55 + k * 0.047); o.rotation.x = Math.PI / 2 + T.rr(-0.02, 0.02); m(new THREE.BoxGeometry(0.004, 0.07, 0.022), std({ color: "#cfc7ae", roughness: 1 }), o, -0.141, 0, 0, false).rotation.set(Math.PI / 2, 0, 0); } }
  // mesa de Ruth, detrás a la izquierda
  const rd = new THREE.Group(); add(rd, scene, -3.2, 0, 1.55); rd.rotation.y = Math.PI / 2; m(rbox(1.6, 0.036, 0.8, 0.006), woodM, rd, 0, DESK - 0.018, 0); for (const x of [-0.58, 0.58]) m(rbox(0.4, 0.68, 0.72, 0.01), metal, rd, x, 0.37, 0);
  const m2 = mon.clone(); m2.children = m2.children.filter((c) => !(c as THREE.RectAreaLight).isRectAreaLight); m2.position.set(-0.1, DESK, -0.12); m2.rotation.set(-0.045, 0, 0); m2.traverse((o) => { if ((o as THREE.Mesh).material === crtMat) (o as THREE.Mesh).material = std({ color: "#0b0e0e", roughness: 0.08 }); }); rd.add(m2);
  m(new THREE.LatheGeometry(mugP, 40), std({ color: "#2f6a52", roughness: 0.25 }), rd, 0.36, DESK, 0.16); m(rbox(0.24, 0.05, 0.3, 0.004), std({ color: "#b7ad92", roughness: 0.9 }), rd, 0.45, DESK + 0.025, -0.14);

  // ---------------------------------------------------------------- luz fría de la calle
  const moon = new THREE.SpotLight("#86b4e6", 46, 12, 0.5, 0.6, 2); moon.position.set(0.95, 3.75, -6.6); moon.target.position.set(-0.55, 0, -1.55); scene.add(moon, moon.target);
  moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); moon.shadow.camera.near = 2; moon.shadow.camera.far = 9; moon.shadow.bias = -0.0012; moon.shadow.radius = 4;
  scene.add(new THREE.HemisphereLight("#4a6178", "#1f1912", 2.3));
  const eyes = new THREE.PointLight("#d8d3c4", 0, 4.5, 1.7); scene.add(eyes);
  // haces en el aire
  const beamM = (col: string, k: number) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color(col) }, k: { value: k } }, vertexShader: "varying vec2 v; varying vec3 n,e; void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}", fragmentShader: "varying vec2 v; varying vec3 n,e; uniform vec3 c; uniform float k; void main(){float a=pow(abs(dot(normalize(n),normalize(e))),2.2)*pow(max(v.y,0.),1.6); gl_FragColor=vec4(c*k*a,1.);}" });
  const cone = add(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.42, 0.44, 48, 1, true).translate(0, -0.3, 0), beamM("#ffa54e", 0.085)), head); cone.renderOrder = 5;
  const [sc, sg] = T.canvas(256, 256); { const l = sg.createLinearGradient(0, 0, 0, 256); l.addColorStop(0, "rgba(150,195,240,.5)"); l.addColorStop(1, "rgba(150,195,240,0)"); for (let i = 0; i < 4; i++) { sg.fillStyle = l; sg.filter = "blur(6px)"; sg.fillRect(14 + i * 60, 0, 42, 256); } }
  const shaftT = T.texture(sc);
  for (let i = 0; i < 5; i++) { const g = new THREE.BufferGeometry(); const y = WY + 0.06 + i * 0.09, x0 = WX, x1 = WX + WW, dx = -1.05, dz = 3.1, yb = y - 2.2; g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, ZB, x1, y, ZB, x1 + dx, yb, ZB + dz, x0 + dx, yb, ZB + dz], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const s = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); s.renderOrder = 4; scene.add(s); }
  // polvo en suspensión
  const dn = 260, dp = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) { dp[i * 3] = T.rr(-1.1, 0.7); dp[i * 3 + 1] = T.rr(0.8, 2.1); dp[i * 3 + 2] = T.rr(-1.3, 0.35); }
  const dustG = new THREE.BufferGeometry(); dustG.setAttribute("position", new THREE.BufferAttribute(dp, 3)); const [dc, dg] = T.canvas(32, 32); const dr = dg.createRadialGradient(16, 16, 0, 16, 16, 16); dr.addColorStop(0, "rgba(255,235,205,1)"); dr.addColorStop(1, "rgba(255,235,205,0)"); dg.fillStyle = dr; dg.fillRect(0, 0, 32, 32);
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ size: 0.0045, map: T.texture(dc), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(dust);

  // reflejos generales: una habitación oscura con una luz cálida y otra fría
  { const e = new THREE.Scene(); e.background = new THREE.Color("#07090c"); const q = (c: string, k: number, w: number, h: number, p: THREE.Vector3) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); o.position.copy(p); o.lookAt(0, 0, 0); e.add(o); }; q("#ffa860", 9, 1.3, 1.1, V(-2.4, 1.5, -0.4)); q("#86b4e6", 3.2, 4, 0.9, V(0.4, 2.4, -4)); q("#bfe6d0", 1.1, 1, 2, V(-3, 0.2, -3.4)); q("#1c2024", 1, 9, 5, V(0, 0, 4.5)); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, 0.03).texture; scene.environmentIntensity = 0.42; }

  // ---------------------------------------------------------------- sitios a los que se puede mirar o ir
  hit("terminal", "Tu terminal", 0.52, 0.44, 0.3, V(0.03, DESK + 0.24, -0.1), V(0, 0, 0));
  hit("telefono", "El teléfono", 0.26, 0.16, 0.26, V(0.62, DESK + 0.06, 0.1), V(0.42, 1.18, 0.72), V(0.6, 0.79, 0.08), 38);
  hit("puerta", "Ruth, al otro lado de la puerta", 1.0, 2.1, 0.2, V(DX + DW / 2, 1.05, ZB), V(-1.85, 1.5, -1.9), V(DX + DW / 2 + 0.05, 1.32, ZB));
  hit("calendar", "El calendario", 0.12, 0.62, 0.5, V(-3.95, 1.62, -2.5), V(-3.05, 1.6, -2.36), V(-3.98, 1.6, -2.5), 40);
  hit("chalk", "La pizarra", 0.12, 1.1, 1.9, V(-3.95, 1.55, -0.75), V(-2.05, 1.52, -0.6), V(-3.98, 1.5, -0.75));
  hit("poster", "El póster", 0.56, 0.74, 0.1, V(-1.15, 1.5, ZB + 0.04), V(-1.05, 1.52, -2.85), V(-1.15, 1.5, ZB), 42);
  hit("vax", "La VAX", 2.4, 1.8, 0.9, V(2.55, 0.9, -3.5), V(2.3, 1.5, -1.65), V(2.5, 1.2, -3.2));
  hit("printer", "La impresora", 0.6, 0.85, 0.75, V(3.35, 0.95, -1.15), V(2.62, 1.5, -1.05), V(3.4, 1.08, -1.15), 44);
  hit("tapes", "Las cintas de respaldo", 0.45, 2.1, 1.3, V(3.75, 1.05, 1.2), V(2.35, 1.45, 1.0), V(3.78, 1.2, 1.2));
  hit("cork", "El corcho", 1.4, 0.95, 0.12, V(0.5, 1.55, 2.65), V(0.45, 1.55, 1.35), V(0.5, 1.53, 2.67), 46);
  hit("ruth-terminal", "La mesa de Ruth", 0.9, 0.75, 1.7, V(-3.25, 1.0, 1.55), V(-2.25, 1.5, 1.45), V(-3.35, 0.98, 1.6));

  return { spots, mon, scr, kb, keys, led, glow, lampL, bounce, tel, hs, phoneLed, inv, noteO, rHand, door, pane, frost, ruth, ruthM, hall, hallL, rain, ledsM, vaxL, reels, pr, prL, carriage, roller, printed, drawPaper, cal, calPage, post, dust, moon, eyes, DX, DW, SH, SW, CY };
}
export type Room = ReturnType<typeof build>;
