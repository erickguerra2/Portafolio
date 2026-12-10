"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";
import { warpIntensity } from "@/lib/keyframes";
import { mulberry32 } from "../shaders/clouds";

const DEPTH = 700;

type Props = { count?: number };

/**
 * Salto warp: estelas de estrellas alrededor del eje de la cámara que se
 * estiran con la intensidad del warp (y con la velocidad real del scroll).
 */
export default function WarpTunnel({ count = 900 }: Props) {
  const lines = useRef<THREE.LineSegments>(null);
  const travel = useRef(0);

  const { geometry, material } = useMemo(() => {
    const rand = mulberry32(2024);
    const pos = new Float32Array(count * 2 * 3);
    const tail = new Float32Array(count * 2);
    const tint = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = 6 + Math.pow(rand(), 0.6) * 70;
      const z = -rand() * DEPTH;
      const t = rand();
      for (let j = 0; j < 2; j++) {
        const k = i * 2 + j;
        pos[k * 3] = Math.cos(a) * r;
        pos[k * 3 + 1] = Math.sin(a) * r;
        pos[k * 3 + 2] = z;
        tail[k] = j;
        tint[k] = t;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aTail", new THREE.BufferAttribute(tail, 1));
    g.setAttribute("aTint", new THREE.BufferAttribute(tint, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTravel: { value: 0 },
        uStretch: { value: 0 },
        uIntensity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uTravel;
        uniform float uStretch;
        attribute float aTail;
        attribute float aTint;
        varying float vAlpha;
        varying float vTint;
        void main() {
          vec3 p = position;
          // Las estelas avanzan hacia la cámara (+z local) y se reciclan al pasar.
          p.z = mod(p.z + uTravel, ${DEPTH.toFixed(1)}) - ${DEPTH.toFixed(1)};
          p.z -= aTail * uStretch;
          vAlpha = mix(1.0, 0.0, aTail) * smoothstep(-${DEPTH.toFixed(1)}, -${(DEPTH * 0.6).toFixed(1)}, p.z);
          vTint = aTint;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uIntensity;
        varying float vAlpha;
        varying float vTint;
        void main() {
          vec3 col = mix(vec3(0.62, 0.74, 1.0), vec3(1.0, 0.86, 0.66), step(0.85, vTint));
          gl_FragColor = vec4(col * 1.6, vAlpha * uIntensity);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame(({ camera }, delta) => {
    const w = warpIntensity(scrollStore.progress);
    if (lines.current) {
      lines.current.visible = w > 0.001;
      lines.current.position.copy(camera.position);
      lines.current.quaternion.copy(camera.quaternion);
    }
    if (w <= 0.001) return;
    const boost = Math.min(2, Math.abs(scrollStore.velocity) * 0.04);
    travel.current += delta * (120 + 900 * w) * (1 + boost);
    material.uniforms.uTravel.value = travel.current;
    material.uniforms.uStretch.value = 4 + 160 * w * (1 + boost * 0.5);
    material.uniforms.uIntensity.value = w;
  });

  return <lineSegments ref={lines} geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />;
}
