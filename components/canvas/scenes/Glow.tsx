"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

type Props = {
  position: THREE.Vector3 | [number, number, number];
  scale: number;
  color: string;
  /** Devuelve la intensidad del frame (0 = invisible). */
  intensity: () => number;
  /** Tamaño relativo del núcleo brillante. */
  core?: number;
};

/** Resplandor aditivo tipo sol (billboard que siempre mira a la cámara). */
export default function Glow({ position, scale, color, intensity, core = 4 }: Props) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uGlow: { value: 1 },
          uColor: { value: new THREE.Color(color) },
          uCore: { value: core },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform float uGlow;
          uniform vec3 uColor;
          uniform float uCore;
          varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float halo = pow(max(0.0, 1.0 - d), 2.6);
            float coreLight = pow(max(0.0, 1.0 - d * uCore), 3.0);
            gl_FragColor = vec4(uColor * (halo * 0.9 + coreLight * 2.5) * uGlow, 1.0);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    [color, core],
  );

  useFrame(({ camera }) => {
    const v = intensity();
    material.uniforms.uGlow.value = v;
    if (mesh.current) {
      mesh.current.visible = v > 0.001;
      mesh.current.quaternion.copy(camera.quaternion);
    }
  });

  return (
    <mesh ref={mesh} position={position} scale={scale} material={material} renderOrder={-1}>
      <planeGeometry />
    </mesh>
  );
}
