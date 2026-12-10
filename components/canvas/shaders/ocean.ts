import * as THREE from "three";
import { glslNoise } from "./noise";

/**
 * Océano con olas Gerstner (suma de 4 ondas) en el vertex shader, normales
 * analíticas, reflejo fresnel del cielo, brillo especular y espuma en crestas.
 * Las ondas se evalúan en coordenadas de mundo, así el plano puede moverse.
 * Ondas: (dirX, dirZ, steepness, wavelength). La suma de steepness debe ser < 1.
 */
export const STORM_WAVES = [
  new THREE.Vector4(1.0, 0.35, 0.26, 95),
  new THREE.Vector4(0.6, 1.0, 0.22, 48),
  new THREE.Vector4(-0.45, 1.0, 0.18, 26),
  new THREE.Vector4(0.25, -1.0, 0.12, 14),
];

export function createOceanMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uTime: { value: 0 },
        uWaves: { value: STORM_WAVES },
        uDeep: { value: new THREE.Color("#0d0f1c") },
        uShallow: { value: new THREE.Color("#2c3550") },
        uSky: { value: new THREE.Color("#5a576f") },
        uSunColor: { value: new THREE.Color("#c3c9ff") },
        uLightDir: { value: new THREE.Vector3(-0.3, 0.45, -0.85).normalize() },
        uFlash: { value: 0 },
      },
    ]),
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform vec4 uWaves[4];
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vHeight;
      #include <fog_pars_vertex>

      vec3 gerstner(vec4 w, vec3 p, inout vec3 tangent, inout vec3 binormal) {
        float k = 6.28318 / w.w;
        float c = sqrt(9.8 / k);
        vec2 d = normalize(w.xy);
        float f = k * (dot(d, p.xz) - c * uTime);
        float a = w.z / k;
        float s = sin(f);
        float co = cos(f);
        tangent += vec3(-d.x * d.x * w.z * s, d.x * w.z * co, -d.x * d.y * w.z * s);
        binormal += vec3(-d.x * d.y * w.z * s, d.y * w.z * co, -d.y * d.y * w.z * s);
        return vec3(d.x * a * co, a * s, d.y * a * co);
      }

      void main() {
        vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
        vec3 tangent = vec3(1.0, 0.0, 0.0);
        vec3 binormal = vec3(0.0, 0.0, 1.0);
        vec3 disp = vec3(0.0);
        for (int i = 0; i < 4; i++) disp += gerstner(uWaves[i], p, tangent, binormal);
        p += disp;
        vWorldPos = p;
        vHeight = disp.y;
        vNormal = normalize(cross(binormal, tangent));
        vec4 mvPosition = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uShallow;
      uniform vec3 uSky;
      uniform vec3 uSunColor;
      uniform vec3 uLightDir;
      uniform float uFlash;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vHeight;
      #include <fog_pars_fragment>
      ${glslNoise}

      void main() {
        vec3 n = normalize(vNormal);
        // Detalle fino de la superficie (rizos) perturbando la normal.
        float ripple = snoise(vec3(vWorldPos.xz * 0.09, uTime * 0.35));
        n = normalize(n + vec3(ripple * 0.08, 0.0, snoise(vec3(vWorldPos.zx * 0.08, uTime * 0.3)) * 0.08));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(n, viewDir), 0.0), 4.0);
        vec3 base = mix(uDeep, uShallow, clamp(vHeight * 0.12 + 0.45, 0.0, 1.0));
        vec3 col = mix(base, uSky * (1.0 + uFlash * 2.0), fresnel * 0.85);

        float spec = pow(max(dot(reflect(-uLightDir, n), viewDir), 0.0), 90.0);
        col += uSunColor * spec * 0.9;

        float foamNoise = snoise(vec3(vWorldPos.xz * 0.12, uTime * 0.5)) * 0.5 + 0.5;
        float foam = smoothstep(3.2, 6.0, vHeight + foamNoise * 1.6);
        col = mix(col, vec3(0.82, 0.83, 0.9), foam * 0.75);

        gl_FragColor = vec4(col, 1.0);
        #include <fog_fragment>
      }
    `,
    fog: true,
  });
}
