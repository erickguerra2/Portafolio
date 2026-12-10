import * as THREE from "three";
import { glslNoise } from "./noise";

/**
 * Material de nubes/humo para InstancedMesh de planos:
 * - billboard por instancia (siempre mira a la cámara, conserva la escala),
 * - alfa con fBm animado y borde suave,
 * - desvanecimiento cerca de la cámara (para atravesarlas sin "pop"),
 * - integra la niebla de la escena (FogExp2).
 * Requiere el atributo de instancia `aSeed` (float).
 */
export function createCloudMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uLight: { value: new THREE.Color("#ffffff") },
        uShadow: { value: new THREE.Color("#8a8f99") },
        uOpacity: { value: 1 },
        uNearFade: { value: new THREE.Vector2(4, 40) },
      },
    ]),
    vertexShader: /* glsl */ `
      attribute float aSeed;
      varying vec2 vUv;
      varying float vSeed;
      varying float vDepth;
      #include <fog_pars_vertex>
      void main() {
        vUv = uv;
        vSeed = aSeed;
        vec3 center = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        float sx = length(instanceMatrix[0].xyz);
        float sy = length(instanceMatrix[1].xyz);
        vec4 mvPosition = modelViewMatrix * vec4(center, 1.0);
        mvPosition.xy += position.xy * vec2(sx, sy);
        vDepth = -mvPosition.z;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uLight;
      uniform vec3 uShadow;
      uniform float uOpacity;
      uniform vec2 uNearFade;
      varying vec2 vUv;
      varying float vSeed;
      varying float vDepth;
      #include <fog_pars_fragment>
      ${glslNoise}
      float fbm3(vec3 p) {
        float s = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) { s += snoise(p) * a; p *= 2.07; a *= 0.5; }
        return s;
      }
      void main() {
        vec2 p = vUv - 0.5;
        float r = length(p * vec2(1.0, 1.7));
        float shape = smoothstep(0.5, 0.08, r);
        float n = fbm3(vec3(vUv * 2.3 + vSeed * 13.0, uTime * 0.035 + vSeed * 3.0));
        float a = smoothstep(0.05, 0.65, shape * (0.6 + n));
        a *= smoothstep(uNearFade.x, uNearFade.y, vDepth);
        vec3 col = mix(uShadow, uLight, clamp(vUv.y * 0.9 + n * 0.7, 0.0, 1.0));
        gl_FragColor = vec4(col, a * uOpacity);
        #include <fog_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    fog: true,
  });
}

/** Generador pseudoaleatorio determinista (mismo layout en cada carga). */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
