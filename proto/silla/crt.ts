// El monitor: un editor de verdad pintado en el tubo. El texto vive en un <textarea>
// oculto (así funcionan deshacer, pegar, acentos y lectores de pantalla) y aquí se dibuja.
import * as THREE from "three";
import type { Mission } from "../shared/core";
import { canvas, texture, type Ctx } from "./tex";
import { reflection } from "./ruth";

const W = 1200, H = 900, FS = 48, CW = 19.2, LH = 45, X0 = 92, Y0 = 74;
const COLS = Math.floor((W - X0 * 2) / CW);
const CODE_ROW = 2, CODE_ROWS = 7, OUT_ROW = 10, OUT_ROWS = 6, FOOT_ROW = 17;
type Kind = "normal" | "tenue" | "fuerte" | "mal" | "bien";
interface Out { text: string; kind: Kind }
const TONE: Record<Kind, string> = { normal: "#dcdcdc", tenue: "#a0a0a0", fuerte: "#ffffff", mal: "#ffffff", bien: "#ffffff" };

export function fold(text: string, cols: number): string[] {
  const out: string[] = [];
  for (const raw of text.split("\n")) {
    let l = "";
    for (const w of raw.split(" ")) { if (l && l.length + w.length > cols) { out.push(l.trimEnd()); l = ""; } l += w + " "; }
    out.push(l.trimEnd());
  }
  return out;
}

export class Crt {
  readonly input: HTMLTextAreaElement;
  readonly mat: THREE.ShaderMaterial;
  private g: Ctx;
  private tex: THREE.CanvasTexture;
  private out: Out[] = [];
  private page: "apagado" | "manual" | "editor" = "apagado";
  private dirty = true;
  private blink = 0;
  private lastBlink = -1;
  private top = 0;
  private badLine = 0;
  private hint = 0;
  private busy = false;
  power = 0;
  target = 0;
  onRun: (code: string) => void = () => {};
  onManual: () => void = () => {};
  onLeave: () => void = () => {};

  constructor(private mission: Mission, reflRoom: THREE.Texture) {
    const [c, g] = canvas(W, H);
    this.g = g;
    this.tex = texture(c); this.tex.generateMipmaps = true;
    this.input = document.createElement("textarea");
    Object.assign(this.input, { className: "entrada", spellcheck: false, value: mission.starter, autocomplete: "off" });
    this.input.setAttribute("autocapitalize", "off");
    this.input.setAttribute("autocorrect", "off");
    this.input.setAttribute("aria-label", `Editor de JavaScript. ${mission.task}`);
    document.body.append(this.input);
    this.input.addEventListener("input", () => { this.badLine = 0; this.touch(); });
    document.addEventListener("selectionchange", () => this.touch());
    this.input.addEventListener("keydown", (e) => this.key(e));
    this.mat = new THREE.ShaderMaterial({
      uniforms: { map: { value: this.tex }, room: { value: reflRoom }, ruth: { value: reflection() }, uRuth: { value: 0 }, uShift: { value: 0 }, uOn: { value: 0 }, uTime: { value: 0 }, uFlick: { value: 1 } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vC;
        void main(){ vUv=uv; vN=normal; vP=position; vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform sampler2D map,room,ruth; uniform float uRuth,uShift,uOn,uTime,uFlick; varying vec2 vUv; varying vec3 vN,vP,vC;
        void main(){
          vec2 uv=vUv; vec2 q=uv-.5;
          vec3 V=normalize(vC-vP), N=normalize(vN);
          float open=smoothstep(.0,.35,uOn), tall=mix(.006,1.,smoothstep(.25,.75,uOn));
          vec2 s=vec2(q.x/max(open,.02), q.y/tall)+.5;
          float inside=step(0.,s.x)*step(s.x,1.)*step(0.,s.y)*step(s.y,1.);
          float px=fwidth(uv.y)*300.;
          float scan=mix(.80+.28*sin(uv.y*300.*6.2831), 1., clamp(px*1.7-.25,0.,1.));
          float t=texture2D(map,s).r;
          float halo=textureLod(map,s,3.2).r*.55+textureLod(map,s,5.2).r*.8;
          float lum=pow(t,1.25)*scan*1.55+halo*.17;
          float roll=.93+.07*sin(uv.y*3.-uTime*1.3);
          vec3 amber=mix(vec3(1.,.42,.055),vec3(1.,.66,.22),clamp(t*t,0.,1.));
          float vig=1.-dot(q,q)*.75;
          vec3 col=amber*lum*roll*vig*uFlick*inside*open;
          col+=vec3(1.,.42,.06)*(.022*open*tall*vig)*uFlick*inside;
          col+=vec3(1.,.72,.35)*(1.-tall)*inside*open*3.;
          // cristal: oscuro, con la habitación reflejada
          vec3 R=reflect(-V,N); vec2 ruv=vec2(.5)+vec2(-R.x,R.y)/max(R.z,.05)*1.05;
          float fres=.05+.95*pow(1.-max(dot(N,V),0.),5.);
          vec3 r=texture2D(room,clamp(ruv,0.,1.)).rgb*(fres*3.4);
          vec2 fuv=(ruv-vec2(.5+uShift,.5))*vec2(1.12)+.47;
          vec4 f=texture2D(ruth,clamp(fuv,0.,1.));
          r=mix(r,f.rgb*.17,f.a*uRuth);
          col+=r+vec3(.0035,.0042,.0046);
          gl_FragColor=vec4(col,1.);
        }`,
    });
  }
  get code() { return this.input.value; }
  touch() { this.dirty = true; this.blink = 0; }
  show(p: "manual" | "editor") { this.page = p; this.dirty = true; if (p === "editor") this.focus(); }
  get manual() { return this.page === "manual"; }
  focus() { this.input.focus({ preventScroll: true }); if (!this.input.dataset.ini) { this.input.dataset.ini = "1"; const n = this.input.value.length; this.input.setSelectionRange(n, n); } }
  blur() { this.input.blur(); }
  setBusy(b: boolean) { this.busy = b; if (b) this.out = [{ text: "ejecutando...", kind: "tenue" }]; this.dirty = true; }
  report(lines: Out[], bad = 0) { this.busy = false; this.out = lines; this.badLine = bad; this.dirty = true; }
  private run() { if (!this.busy) this.onRun(this.code); }
  private key(e: KeyboardEvent) {
    if (this.manual) { if (e.key === "Enter") { e.preventDefault(); this.show("editor"); this.onManual(); } return; }
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this.run(); return; }
    if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); this.input.setRangeText("  ", this.input.selectionStart, this.input.selectionEnd, "end"); this.touch(); return; }
    if (e.key === "F1") { e.preventDefault(); this.show("manual"); return; }
    if (e.key === "F2") { e.preventDefault(); this.giveHint(); }
  }
  giveHint() {
    const h = this.mission.hints[Math.min(this.hint++, this.mission.hints.length - 1)];
    this.report([{ text: "Pista", kind: "tenue" }, { text: h, kind: "normal" }], this.badLine);
  }
  /** Clic en el cristal: coloca el cursor o pulsa una orden de la última línea. */
  click(uv: THREE.Vector2) {
    const x = uv.x * W, row = Math.floor(((1 - uv.y) * H - Y0 + 6) / LH), col = Math.round((x - X0) / CW);
    if (this.manual) { this.show("editor"); this.onManual(); return; }
    if (row >= FOOT_ROW - 1) { if (col < 21) this.run(); else if (col < 31) this.giveHint(); else if (col < 43) this.show("manual"); else this.onLeave(); return; }
    this.focus();
    const ls = this.code.split("\n"), l = Math.min(ls.length - 1, Math.max(0, row - CODE_ROW + this.top));
    const p = ls.slice(0, l).reduce((a, s) => a + s.length + 1, 0) + Math.min(ls[l].length, Math.max(0, col - 3));
    this.input.setSelectionRange(p, p); this.touch();
  }
  private put(t: string, col: number, row: number, tone: string) { this.g.fillStyle = tone; for (let i = 0; i < t.length; i++) this.g.fillText(t[i], X0 + (col + i) * CW, Y0 + row * LH); }
  private inv(t: string, col: number, row: number) { this.g.fillStyle = "#d0d0d0"; this.g.fillRect(X0 + (col - 0.4) * CW, Y0 + row * LH + 4, (t.length + 0.8) * CW, LH - 4); this.put(t, col, row, "#000"); }
  update(dt: number, t: number) {
    const u = this.mat.uniforms;
    this.power += Math.sign(this.target - this.power) * Math.min(Math.abs(this.target - this.power), dt * 1.25);
    u.uOn.value = this.power; u.uTime.value = t;
    u.uFlick.value = 0.975 + Math.sin(t * 57) * 0.012 + Math.sin(t * 7.3) * 0.013;
    this.blink += dt;
    const b = Math.floor(this.blink * 1.9) % 2;
    if (b !== this.lastBlink) { this.lastBlink = b; this.dirty = true; }
    if (this.dirty) { this.dirty = false; this.draw(b === 0); this.tex.needsUpdate = true; }
  }
  private draw(cursor: boolean) {
    const g = this.g;
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    if (this.page === "apagado") return;
    g.font = `${FS}px VT323, monospace`; g.textBaseline = "top"; g.textAlign = "left";
    if (this.manual) {
      const L = this.mission.lesson;
      this.inv(L.title, 0.4, 0);
      let r = 1.6;
      const clean = L.body.replace(/`/g, "");
      for (const l of fold(clean, COLS)) this.put(l, 0, r++, "#dedede");
      r += 0.5;
      for (const l of L.example.split("\n")) this.put(l, 3, r++, "#ffffff");
      this.inv("Intro", 0.4, FOOT_ROW - 0.4); this.put("empezar", 7, FOOT_ROW - 0.4, "#bdbdbd");
      return;
    }
    this.put(this.mission.title, 0, 0, "#ffffff"); const cc = this.mission.concept; this.put(cc, COLS - cc.length, 0, "#a8a8a8");
    g.fillStyle = "#5a5a5a"; g.fillRect(X0, Y0 + LH * 1.35, W - X0 * 2, 3); g.fillRect(X0, Y0 + LH * (CODE_ROW + CODE_ROWS + 0.4), W - X0 * 2, 3);
    const ls = this.code.split("\n"), a = this.input.selectionStart, z = this.input.selectionEnd;
    const curLine = this.code.slice(0, z).split("\n").length - 1;
    if (curLine < this.top) this.top = curLine; if (curLine >= this.top + CODE_ROWS) this.top = curLine - CODE_ROWS + 1;
    const wide = COLS - 3, curCol = z - (this.code.lastIndexOf("\n", z - 1) + 1), shift = Math.max(0, curCol - wide + 1);
    let off = 0;
    ls.forEach((l, i) => {
      const row = CODE_ROW + i - this.top;
      if (row >= CODE_ROW && row < CODE_ROW + CODE_ROWS) {
        const sh = i === curLine ? shift : 0, n = String(i + 1).padStart(2);
        if (this.badLine === i + 1) this.inv(n, 0, row); else this.put(n, 0, row, "#868686");
        const s0 = Math.max(0, a - off) - sh, s1 = Math.min(l.length + (z > off + l.length ? 1 : 0), z - off) - sh;
        if (a !== z && s1 > s0 && z > off && a <= off + l.length) { g.fillStyle = "#6c6c6c"; g.fillRect(X0 + (3 + Math.max(0, s0)) * CW, Y0 + row * LH - 1, (Math.min(wide, s1) - Math.max(0, s0)) * CW, LH - 4); }
        const cm = l.indexOf("//");
        for (let k = sh; k < Math.min(l.length, sh + wide); k++) this.put(l[k], 3 + k - sh, row, cm >= 0 && k >= cm ? "#a2a2a2" : "#f4f4f4");
        if (i === curLine && cursor && !this.busy) { g.fillStyle = "#fff"; g.fillRect(X0 + (3 + curCol - sh) * CW, Y0 + row * LH + 5, CW - 1, LH - 8); if (l[curCol]) this.put(l[curCol], 3 + curCol - sh, row, "#000"); }
      }
      off += l.length + 1;
    });
    let r = OUT_ROW;
    for (const o of this.out) for (const l of fold(o.text, COLS)) { if (r >= OUT_ROW + OUT_ROWS) break; this.put(l, 0, r++, TONE[o.kind]); }
    let c = 0.4;
    for (const [k, n] of [["Ctrl+Intro", "ejecutar"], ["F2", "pista"], ["F1", "manual"], ["Esc", "atrás"]]) { this.inv(k, c, FOOT_ROW - 0.4); this.put(n, c + k.length + 0.9, FOOT_ROW - 0.4, "#bdbdbd"); c += k.length + n.length + 2.6; }
  }
}

/** Cristal del tubo: casquete suave con las esquinas redondeadas. */
export function glass(w: number, h: number, bulge: number): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h, 40, 30), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2), y = p.getY(i) / (h / 2);
    p.setXYZ(i, p.getX(i) * (1 - 0.022 * y * y), p.getY(i) * (1 - 0.026 * x * x), bulge * (1 - (x * x + y * y) / 2));
    v.set((bulge * x) / (w / 2), (bulge * y) / (h / 2), 1).normalize(); n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
