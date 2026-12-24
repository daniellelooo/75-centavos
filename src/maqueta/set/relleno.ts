// Luz solo para las figuras: de noche el cuarto se queda oscuro, pero las caras se leen.
// Se suma en su material (relleno cálido desde la cámara y contraluz de luna), así las sigue
// a donde vayan y no aclara ni el suelo ni las paredes.
import * as THREE from "three";

const U = { rellenoC: { value: new THREE.Color("#ffd9b4") }, rellenoI: { value: 0 }, contraC: { value: new THREE.Color("#7fa6ff") }, contraI: { value: 0 } };
const listos = new WeakSet<THREE.Material>();

function prepara(m: THREE.Material) {
  if (listos.has(m) || !(m instanceof THREE.MeshPhysicalMaterial || m.userData.figura)) return;
  listos.add(m); const antes = m.onBeforeCompile, clave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r); Object.assign(s.uniforms, U);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 rellenoC,contraC;uniform float rellenoI,contraI;")
      .replace("#include <opaque_fragment>", `{ vec3 rv = normalize(vViewPosition); float rk = .3 + .7 * max(dot(normal, normalize(vec3(.35, .4, .85))), 0.);
        float rb = pow(1. - max(dot(normal, rv), 0.), 3.) * smoothstep(-.1, .7, normal.y * .7 - normal.x * .6);
        outgoingLight += diffuseColor.rgb * rellenoC * rellenoI * rk + (diffuseColor.rgb * .7 + .3) * contraC * contraI * rb; }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => clave + "|relleno"; m.needsUpdate = true;
}

/** `propios` son los grupos del decorado: a esos no se les pone. */
export function relleno(scene: THREE.Scene, propios: THREE.Object3D[]) {
  let espera = 0;
  return {
    set(color: string, i: number, contra: string, ci: number) { U.rellenoC.value.set(color); U.rellenoI.value = i; U.contraC.value.set(contra); U.contraI.value = ci; },
    update(dt: number) {
      espera -= dt; if (espera > 0) return; espera = 0.5;
      for (const c of scene.children) if ((c as THREE.Group).isGroup && !propios.includes(c)) c.traverse((o) => { for (const m of [(o as THREE.Mesh).material].flat()) if (m) prepara(m); });
    },
  };
}
