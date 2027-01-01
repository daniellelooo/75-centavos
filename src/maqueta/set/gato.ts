// Byte, el gato. Esculpido en tools/maqueta/esculpir/gato.mjs: una cabeza que va en dos cuerpos, sentado y
// enroscado. Respira, sigue cosas con la cabeza, mueve orejas y cola, y de vez en cuando se lava o bosteza.
import * as THREE from "three";
import { cargarFiguras, material, moldes } from "../actors/figure";
import { clamp, doblar, Resorte, Resorte3, suave } from "../actors/cuerpo";
import { rnd, type V3 } from "../engine/build";
import { canvasTex, redraw, type Ctx } from "../engine/textures";

export type Pose = "enroscado" | "sentado";
export interface SitioGato { p: V3; ry: number; pose: Pose }
type Acto = "" | "lava" | "bosteza" | "saluda" | "asoma";
const TAMANO = 0.7, NARANJA = "#ee8f3c", RAYA = "#b9561c", CREMA = "#fff0d8", TINTA = "#2a1712";

/** Cara: abre = cuánto abre los ojos (0 a 1), mira = pupilas a un lado y arriba o abajo, feliz = ojos cerrados hacia arriba. */
function pinta(c: Ctx, abre: number, mx: number, my: number, feliz: boolean) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = NARANJA; c.fillRect(0, 0, 512, 512); c.lineCap = c.lineJoin = "round";
  const crema = c.createRadialGradient(256, 330, 20, 256, 330, 118); crema.addColorStop(0, CREMA); crema.addColorStop(0.72, CREMA); crema.addColorStop(0.8, "rgba(255,240,216,0)");
  c.save(); c.translate(256, 330); c.scale(1, 0.78); c.translate(-256, -330); c.fillStyle = crema; c.fillRect(100, 160, 312, 320); c.restore();
  c.fillStyle = CREMA; c.beginPath(); c.moveTo(232, 300); c.quadraticCurveTo(250, 250, 256, 196); c.quadraticCurveTo(262, 250, 280, 300); c.fill();
  c.fillStyle = RAYA; for (const s of [-1, 1]) for (const [y, l] of [[318, 46], [350, 36]]) { c.beginPath(); c.moveTo(256 + s * 206, y - 9); c.quadraticCurveTo(256 + s * 180, y - 4, 256 + s * (206 - l), y + 4); c.quadraticCurveTo(256 + s * 180, y + 12, 256 + s * 206, y + 11); c.fill(); }
  for (const s of [-1, 1]) {
    c.save(); c.translate(256 + s * 92, 256); c.scale(1.2, 1.2); c.strokeStyle = c.fillStyle = TINTA;
    if (feliz || abre < 0.12) { c.lineWidth = 10; c.beginPath(); if (feliz) c.arc(0, 16, 32, Math.PI * 1.14, Math.PI * 1.86); else c.arc(0, -16, 34, Math.PI * 0.16, Math.PI * 0.84); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(s * 30, feliz ? 2 : 2); c.lineTo(s * 43, feliz ? -6 : -5); c.stroke(); c.restore(); continue; }
    c.rotate(s * (-0.09 + (1 - abre) * 0.3)); const W = 41, H = 45, baja = (1 - abre) * H * 1.25, forma = () => { c.beginPath(); c.moveTo(-W, 6); c.bezierCurveTo(-W, -H * 0.8 + baja, -W * 0.5, -H + baja, 0, -H + baja); c.bezierCurveTo(W * 0.5, -H + baja, W, -H * 0.8 + baja, W, 6); c.bezierCurveTo(W, H * 0.8, W * 0.5, H, 0, H); c.bezierCurveTo(-W * 0.5, H, -W, H * 0.8, -W, 6); c.closePath(); };
    c.save(); forma(); c.clip(); const g = c.createLinearGradient(0, -H, 0, H); g.addColorStop(0, "#4f7d1f"); g.addColorStop(0.45, "#9cc33a"); g.addColorStop(1, "#ecec8a"); c.fillStyle = g; c.fillRect(-60, -60, 120, 120);
    const x = mx * 11 - s * 3, y = my * 9 + 1; c.fillStyle = "#160d10"; c.beginPath(); c.ellipse(x, y, 20, 32, 0, 0, 7); c.fill();
    c.fillStyle = "rgba(40,22,20,.3)"; c.fillRect(-60, -60, 120, 60 - H + baja + 15);
    c.fillStyle = "#fff"; c.beginPath(); c.ellipse(x + 9, y - 15, 9.5, 11, 0.2, 0, 7); c.fill(); c.globalAlpha = 0.8; c.beginPath(); c.arc(x - 9, y + 17, 5, 0, 7); c.fill(); c.restore();
    forma(); c.lineWidth = 7; c.stroke(); c.lineWidth = 11; c.beginPath(); c.moveTo(-W, 2); c.bezierCurveTo(-W, -H * 0.85 + baja, -W * 0.5, -H + baja, 0, -H + baja); c.bezierCurveTo(W * 0.5, -H + baja, W, -H * 0.85 + baja, W, 2); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(s * W, 0); c.lineTo(s * (W + 13), -11); c.stroke(); c.restore();
  }
}

/** Monta una figura del gato con sus huesos. */
function monta(quien: string, mat: THREE.Material) {
  const { m, g } = moldes.get(quien)!, raiz = new THREE.Group(), H = m.huesos!, b = H.map(() => new THREE.Bone());
  H.forEach(([x, y, z, p], i) => { const o = p < 0 ? [0, 0, 0] : H[p]; b[i].position.set(x - o[0], y - o[1], z - o[2]); (p < 0 ? raiz : b[p]).add(b[i]); });
  const malla = new THREE.SkinnedMesh(g, mat); malla.castShadow = malla.receiveShadow = true; raiz.add(malla); raiz.updateMatrixWorld(true); malla.bind(new THREE.Skeleton(b)); malla.boundingSphere = g.boundingSphere; malla.boundingBox = g.boundingBox;
  return { raiz, b, H };
}
const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), A = v(), B = v(), POLO = v();

export function gato() {
  const cat = new THREE.Group(); cat.scale.setScalar(TAMANO); let pose: Pose = "sentado", fijo: [number, number] | null = null, listo: ((dt: number, t: number) => void) | null = null, acto: Acto = "", desde = 0, sigue = rnd(5, 9), sube = 0, reloj = 0;
  const pide = (a: Acto) => { acto = a; desde = reloj; };
  const arma = () => {
    const tex = canvasTex(512, 512, (c) => pinta(c, 1, 0, 0, false)), mat = material(tex, null), S = monta("byte-sentado", mat), R = monta("byte-rosca", mat), C = monta("byte-cabeza", mat); cat.add(S.raiz, R.raiz); C.raiz.scale.setScalar(1.13);
    // bigotes, lengua y boca abierta van con la cabeza
    const pelo = new THREE.MeshStandardMaterial({ color: "#fffaf0", roughness: 0.5 }), cab = C.b[0];
    for (const s of [-1, 1]) for (const [y, a, l] of [[0.112, 0.16, 0.15], [0.1, -0.04, 0.16], [0.088, -0.24, 0.135]]) { const x = new THREE.Mesh(new THREE.ConeGeometry(0.0032, l, 5), pelo), d = v(s * Math.cos(a), Math.sin(a), 0.16).normalize(); x.quaternion.setFromUnitVectors(v(0, 1, 0), d); x.position.set(s * 0.066, y, 0.218).addScaledVector(d, l / 2); cab.add(x); }
    const boca = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshStandardMaterial({ color: "#7c2226", roughness: 0.5 })), lengua = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), new THREE.MeshStandardMaterial({ color: "#f08c8c", roughness: 0.4 })); cab.add(boca, lengua); lengua.position.set(0, 0.078, 0.232);
    const yaw = new Resorte(), pit = new Resorte(), rol = new Resorte(), lomo = new Resorte(), pata = new Resorte3(v()), orejas = [new Resorte(), new Resorte()], tira = [0, 0], cola = Array.from({ length: 5 }, () => new Resorte());
    const reposo = [3, 5].map((i) => { const [x, y, z] = S.H[i], s = x > 0 ? 1 : -1; return { h: v(x, y, z), p: v(s * 0.064, 0.075, 0.143) }; }), l1 = v(...(S.H[3].slice(0, 3) as V3)).distanceTo(v(...(S.H[4].slice(0, 3) as V3))), l2 = v(...(S.H[4].slice(0, 3) as V3)).distanceTo(reposo[0].p);
    pata.y.copy(reposo[1].p);
    const dobl0: number[] = [], q0 = reposo.map((r, i) => { const q = new THREE.Quaternion(); POLO.set(0, 0, -1); dobl0[i] = doblar(r.h, r.p, POLO, l1, l2, true, 1.15, q)[0]; return q.invert(); });
    let mira: [number, number] = [0, 0], nMira = 0, nPesta = 2, ojo = 1, pintado = "", nOreja = [2, 5], golpeCola = 0, nCola = 3;
    listo = (dt, t) => {
      const r = pose === "enroscado", dur = { "": 0, lava: 5.2, bosteza: 2.6, saluda: 2.2, asoma: 5 }[acto], u = t - desde; S.raiz.visible = !r; R.raiz.visible = r;
      const padre = (r ? R.b[1] : S.b[2]); if (C.raiz.parent !== padre) padre.add(C.raiz);
      if (acto && u > dur) { acto = ""; sigue = t + rnd(9, 20); }
      if (!acto && t > sigue) pide(r ? "asoma" : Math.random() < 0.62 ? "lava" : "bosteza");
      const env = acto ? suave(0, 0.45, u) * (1 - suave(dur - 0.5, dur, u)) : 0, sopla = Math.sin(t * (r ? 1.25 : 1.7));
      // cabeza: mira a un sitio, se queda, y mira a otro
      if (t > nMira) { nMira = t + rnd(1.6, 4.8); mira = Math.random() < 0.35 ? [0, 0] : [rnd(-0.75, 0.75), rnd(-0.14, 0.2)]; }
      let y = mira[0], p = mira[1], z = mira[0] * -0.12, abre = 1, feliz = false, b = 0, lame = 0;
      if (fijo && !acto) { [y, p] = fijo; z = y * -0.12; }
      if (Math.abs(sube) > 0.3) { y = 0; p = -Math.sign(sube) * 0.34; }
      if (acto === "saluda") { y = 0; p = -0.16; z = 0.2 * Math.sin(u * 3); feliz = env > 0.6; }
      if (acto === "bosteza") { b = suave(0.35, 0.95, u) * (1 - suave(1.7, 2.2, u)); y *= 0.3; p = -0.42 * b + 0.12 * suave(2, 2.4, u); abre = 1 - b * 1.1; }
      if (acto === "lava") { lame = Math.max(0, Math.sin(u * 7.4)); y = -0.34 * env; p = 0.26 * env + lame * -0.13 * env; z = 0.1 * env; abre = 1 - env * 1.05; }
      if (r) { const alza = acto === "asoma" ? env : 0; y = alza * (u > 2.4 ? 0.45 : -0.25); p = -0.05 - alza * 0.22; z = 0.12 * (1 - alza); abre = alza * 0.85; }
      yaw.paso(y, dt, r ? 1.4 : 2.3, 0.8); pit.paso(p, dt, acto === "lava" ? 4 : 2.2, 0.75); rol.paso(z, dt, 1.8, 0.75); C.raiz.rotation.set(pit.y + sopla * 0.008, yaw.y + (r ? 0.42 : 0), rol.y - (r ? 0.1 : 0), "YXZ");
      if (r) C.raiz.position.set(0, -0.055 + (acto === "asoma" ? env * 0.075 : 0) + sopla * 0.002, 0);
      // orejas: tic suelto, y giran hacia donde mira
      for (const i of [0, 1]) { if (t > nOreja[i]) { nOreja[i] = t + rnd(2.5, 8); tira[i] = 1; } tira[i] *= Math.exp(-dt * 7); const s = i ? -1 : 1; orejas[i].paso(b * 0.5 + tira[i] * 0.45 * Math.sin(t * 34) + (acto === "lava" ? 0.12 * env : 0), dt, 7, 0.45); C.b[1 + i].rotation.set(-orejas[i].y * 0.5, yaw.v * -0.05, s * -orejas[i].y * 0.7); }
      // cuerpo: respira y acompaña a la cabeza
      if (r) { R.b[0].scale.set(1 + sopla * 0.008, 1 + sopla * 0.032, 1 + sopla * 0.008); }
      else {
        lomo.paso(yaw.y * 0.16 + rol.y * 0.1, dt, 1.5, 0.85); S.b[1].rotation.set(sopla * 0.012 - b * 0.1 + (acto === "lava" ? env * 0.07 : 0), lomo.y, -lomo.y * 0.25); S.b[0].rotation.y = lomo.y * 0.2; S.b[1].scale.set(1 + sopla * 0.007, 1, 1 + sopla * 0.012);
        C.raiz.position.set(0, -0.045, 0);
        // manos: apoyadas en el suelo; la derecha sube a lavarse o a saludar
        const D = reposo[1].p; A.copy(D); if (acto === "lava") A.lerp(B.set(-0.035, 0.6 - lame * 0.018, 0.29), env); if (acto === "saluda") A.lerp(B.set(-0.2, 0.56 + Math.sin(u * 9) * 0.045, 0.25), env);
        pata.paso(A, dt, 3.4, 0.8); S.b[1].updateWorldMatrix(true, false); S.raiz.updateWorldMatrix(true, false);
        for (const i of [0, 1]) { // del suelo al espacio del pecho, para que no patine al respirar
          const up = S.b[3 + i * 2], low = S.b[4 + i * 2], P = S.raiz.localToWorld(B.copy(i ? pata.y : reposo[0].p)); S.b[1].worldToLocal(P); POLO.set(i ? -0.35 * env : 0, 0, -1); QA.identity();
          const [d] = doblar(up.position, P, POLO, l1, l2, true, 1.15, QA); up.quaternion.copy(QA).multiply(q0[i]); QB.setFromAxisAngle(POLO.set(1, 0, 0), d - dobl0[i]); low.quaternion.copy(q0[i]).invert().multiply(QB).multiply(q0[i]);
        }
      }
      // cola: una onda que sale de la base y llega tarde a la punta, con algún coletazo
      if (t > nCola) { nCola = t + rnd(3, 8); golpeCola = 1; } golpeCola *= Math.exp(-dt * 1.6);
      const n = r ? 4 : 5, k0 = r ? 2 : 7, amp = r ? 0.035 + golpeCola * 0.12 : 0.055 + golpeCola * 0.16; for (let i = 0; i < n; i++) { const q = i / (n - 1), bone = (r ? R : S).b[k0 + i]; cola[i].paso(Math.sin(t * 1.9 - i * 0.75) * amp * (0.25 + q * 1.3), dt, 3, 0.8); bone.rotation.set(0, cola[i].y, 0); if (i === n - 1) bone.rotation.x = -Math.max(0, cola[i].y) * 0.8; }
      // cara
      if (t > nPesta) { nPesta = t + (Math.random() < 0.3 ? 0.4 : rnd(2.4, 6)); ojo = 0; } ojo = Math.min(1, ojo + dt * 5.5); // el parpadeo del gato es lento
      const a = Math.round(clamp(abre * (r ? 1 : Math.abs(ojo * 2 - 1)), 0, 1) * 5) / 5, mx = Math.round(clamp((y - yaw.y) * 2, -1, 1) * 2) / 2, my = Math.round(clamp(p * 1.6, -1, 1) * 2) / 2, id = `${a}${mx}${my}${feliz}`; if (id !== pintado) { pintado = id; redraw(tex, (c) => pinta(c, a, mx, my, feliz)); }
      boca.visible = b > 0.03; boca.scale.set(0.75 + b * 0.35, 0.2 + b * 1.25, 0.6); boca.position.set(0, 0.098 - b * 0.028, 0.222); lengua.visible = b > 0.3 || (acto === "lava" && env > 0.8 && lame > 0.25); lengua.scale.set(1, b > 0.3 ? 0.8 : 0.7, b > 0.3 ? 0.7 : 1 + lame * 0.7); lengua.position.set(0, b > 0.3 ? 0.055 : 0.086, 0.236);
    };
  };
  void cargarFiguras(["byte-cabeza", "byte-sentado", "byte-rosca"]).then(arma, () => undefined);
  return {
    cat,
    put(s: SitioGato) { cat.position.set(...s.p); cat.rotation.y = s.ry; pose = s.pose; acto = ""; sigue = reloj + rnd(5, 10); },
    /** Le hace caso a quien lo toca: levanta la mano, o la cabeza si dormía. */
    saluda() { pide(pose === "enroscado" ? "asoma" : "saluda"); },
    hace(a: Acto) { pide(a); },
    /** Lo que ocupa, para saber si lo tocan. */
    caja(b: THREE.Box3) { cat.getWorldPosition(POLO); const s = cat.getWorldScale(A).x; return b.setFromCenterAndSize(B.copy(POLO).setY(POLO.y + s * (pose === "sentado" ? 0.5 : 0.24)), A.set(s * 0.8, s * (pose === "sentado" ? 1 : 0.5), s * 0.8)); },
    /** Lo que sigue con la cabeza: [giro, altura], o null para que mire a su aire. */
    sigue(a: [number, number] | null) { fijo = a; },
    /** Hacia dónde se mueve el suelo en que está (el ascensor): mira hacia allá. */
    set sube(x: number) { sube = x; },
    update(dt: number, t: number) { void t; dt = Math.min(dt, 0.05); reloj += dt; listo?.(dt, reloj); },
  };
}
