"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { glslNoise } from "../../shaders/noise";
import { skyChunk } from "./sky";

type Props = {
  /** Visibilidad 0 → 1 del frame (fundido de entrada). */
  visible: () => number;
  lowPower?: boolean;
};

const RADIUS = 1500;

/**
 * Cielo del Nuevo hogar: cúpula con nebulosas y Vía Láctea, una galaxia
 * espiral y un gigante gaseoso con anillos. Todo vive en un grupo que sigue a
 * la cámara, así que se comporta como si estuviera en el infinito.
 */
export default function Sky({ visible, lowPower = false }: Props) {
  const group = useRef<THREE.Group>(null);

  const dome = useMemo(
    () =>
      new THREE.ShaderMaterial({
        defines: { SKY_OCTAVES: lowPower ? 3 : 5 },
        uniforms: { uTime: { value: 0 }, uVisible: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uVisible;
          varying vec3 vDir;
          ${skyChunk}
          void main() {
            gl_FragColor = vec4(skyColor(normalize(vDir)) * uVisible, 1.0);
          }
        `,
        side: THREE.BackSide,
        depthWrite: false,
        transparent: true,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    [lowPower],
  );

  const galaxy = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uVisible: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uVisible;
          varying vec2 vUv;
          ${glslNoise}
          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float r = length(p);
            float a = atan(p.y, p.x) + uTime * 0.01;
            float n = snoise(vec3(p * 4.0, 1.7)) * 0.5 + snoise(vec3(p * 9.0, 3.1)) * 0.25;
            // Dos brazos en espiral logarítmica.
            float arms = pow(0.5 + 0.5 * cos(2.0 * (a - 3.2 * log(r + 0.03)) + n * 1.4), 3.0);
            float disc = exp(-r * 3.6) * smoothstep(1.0, 0.6, r);
            float core = exp(-r * r * 70.0);
            vec3 col = vec3(0.45, 0.6, 1.0) * arms * disc * (0.7 + 0.5 * n) * 1.4;
            col += vec3(1.0, 0.78, 0.55) * (core * 2.2 + exp(-r * 9.0) * 0.5);
            float dots = smoothstep(0.55, 0.95, snoise(vec3(p * 38.0, 5.0))) * arms * disc;
            col += vec3(0.8, 0.75, 1.0) * dots * 1.2;
            gl_FragColor = vec4(col * uVisible, 1.0);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        toneMapped: false,
      }),
    [],
  );

  const planet = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uVisible: { value: 0 }, uLight: { value: new THREE.Vector3(-1, 0.25, -0.45).normalize() } },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vLocal;
          varying vec3 vView;
          void main() {
            vLocal = position;
            vNormal = normalize(mat3(modelMatrix) * normal);
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vView = normalize(cameraPosition - wp.xyz);
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uVisible;
          uniform vec3 uLight;
          varying vec3 vNormal;
          varying vec3 vLocal;
          varying vec3 vView;
          ${glslNoise}
          void main() {
            vec3 n = normalize(vLocal);
            float turb = snoise(vec3(n.x * 4.0, n.y * 2.0, n.z * 4.0)) * 0.035;
            float lat = n.y + turb;
            float bands = 0.5 + 0.5 * sin(lat * 18.0 + snoise(vec3(lat * 5.0, 0.0, 1.0)) * 1.2);
            float fine = snoise(vec3(lat * 40.0, n.x * 2.0, n.z * 2.0)) * 0.5 + 0.5;
            vec3 col = mix(vec3(0.5, 0.36, 0.3), vec3(0.78, 0.68, 0.55), bands);
            col = mix(col, vec3(0.6, 0.48, 0.55), fine * 0.2);
            float storm = exp(-pow(length(n - normalize(vec3(0.3, -0.25, 0.9))) / 0.09, 2.0));
            col = mix(col, vec3(0.85, 0.4, 0.3), storm * 0.8);
            float diff = smoothstep(-0.05, 0.75, dot(normalize(vNormal), uLight));
            float rim = pow(1.0 - max(0.0, dot(normalize(vNormal), vView)), 3.0);
            vec3 lit = col * (diff * 0.85 + 0.04) + vec3(0.5, 0.4, 0.9) * rim * 0.35 * (0.25 + diff);
            gl_FragColor = vec4(lit * uVisible, 1.0);
          }
        `,
        fog: false,
      }),
    [],
  );

  const ring = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uVisible: { value: 0 } },
        vertexShader: /* glsl */ `
          varying vec2 vPos;
          void main() { vPos = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uVisible;
          varying vec2 vPos;
          float h(float x) { return fract(sin(x * 91.7) * 43758.5); }
          void main() {
            float r = length(vPos);
            float t = (r - 1.3) / (2.3 - 1.3);
            float rings = 0.55 + 0.45 * sin(t * 90.0) * sin(t * 23.0 + 1.0);
            float gaps = smoothstep(0.02, 0.05, abs(t - 0.62)) * smoothstep(0.01, 0.03, abs(t - 0.3));
            float edge = smoothstep(0.0, 0.08, t) * smoothstep(1.0, 0.85, t);
            float grain = 0.8 + 0.2 * h(floor(t * 300.0));
            // Sombra del planeta sobre el anillo (lado opuesto a la luz).
            float shadow = 1.0 - 0.85 * smoothstep(1.05, 0.95, abs(vPos.y)) * step(0.0, vPos.x);
            vec3 col = mix(vec3(0.55, 0.48, 0.45), vec3(0.85, 0.78, 0.7), rings) * shadow;
            float alpha = rings * gaps * edge * grain * 0.6;
            gl_FragColor = vec4(col, alpha * uVisible);
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false,
      }),
    [],
  );

  useFrame(({ camera, clock }) => {
    const v = visible();
    if (group.current) {
      group.current.visible = v > 0.001;
      group.current.position.copy(camera.position);
    }
    dome.uniforms.uTime.value = clock.elapsedTime;
    dome.uniforms.uVisible.value = v;
    galaxy.uniforms.uTime.value = clock.elapsedTime;
    galaxy.uniforms.uVisible.value = v;
    planet.uniforms.uVisible.value = v;
    ring.uniforms.uVisible.value = v;
  });

  return (
    <group ref={group}>
      <mesh material={dome} renderOrder={-3} frustumCulled={false}>
        <sphereGeometry args={[RADIUS, 64, 32]} />
      </mesh>

      {/* Galaxia espiral, inclinada, arriba a la izquierda. */}
      <mesh
        material={galaxy}
        position={[-520, 640, -1050]}
        rotation={[0.9, 0.35, 0.6]}
        scale={[430, 430, 1]}
        renderOrder={-2}
      >
        <planeGeometry />
      </mesh>

      {/* Gigante gaseoso con anillos asomando sobre el horizonte. */}
      <group position={[600, 110, -1200]} rotation={[0.25, -0.4, 0.32]}>
        <mesh material={planet} renderOrder={-1}>
          <sphereGeometry args={[210, 64, 48]} />
        </mesh>
        <mesh material={ring} rotation={[-Math.PI / 2 + 0.18, 0, 0]} scale={210} renderOrder={0}>
          <ringGeometry args={[1.3, 2.3, 160, 1]} />
        </mesh>
      </group>
    </group>
  );
}
