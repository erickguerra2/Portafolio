"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { frameSample } from "@/lib/keyframes";
import { createCloudMaterial, mulberry32 } from "../shaders/clouds";

const WHITE = new THREE.Color("#ffffff");

type Props = { count?: number };

/** Capa de nubes que la cámara atraviesa durante el ascenso (y ≈ 50–100). */
export default function Clouds({ count = 70 }: Props) {
  const material = useMemo(() => createCloudMaterial(), []);

  const { matrices, seeds } = useMemo(() => {
    const rand = mulberry32(42);
    const dummy = new THREE.Object3D();
    const m: THREE.Matrix4[] = [];
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Más densidad cerca del corredor de la cámara (x ≈ 0, z ≈ -40…-120).
      const nearPath = i < count * 0.4;
      const x = nearPath ? (rand() - 0.5) * 160 : (rand() - 0.5) * 900;
      const z = nearPath ? -150 + rand() * 140 : -600 + rand() * 650;
      const y = 52 + rand() * 48;
      const w = 120 + rand() * 140;
      dummy.position.set(x, y, z);
      dummy.scale.set(w, w * (0.4 + rand() * 0.2), 1);
      dummy.updateMatrix();
      m.push(dummy.matrix.clone());
      s[i] = rand();
    }
    return { matrices: m, seeds: s };
  }, [count]);

  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    // El tono de las nubes sigue a la atmósfera: gris azulado de noche, blanco de día.
    const f = frameSample.fog;
    const day = Math.min(1, (0.2126 * f.r + 0.7152 * f.g + 0.0722 * f.b) * 1.6);
    material.uniforms.uLight.value.copy(f).lerp(WHITE, 0.1 + 0.5 * day);
    material.uniforms.uShadow.value.copy(f).multiplyScalar(0.72);
    material.uniforms.uOpacity.value = 0.65 + 0.35 * day;
  });

  return (
    <instancedMesh
      args={[undefined, material, count]}
      frustumCulled={false}
      ref={(mesh) => {
        if (!mesh) return;
        matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
        mesh.instanceMatrix.needsUpdate = true;
      }}
    >
      <planeGeometry>
        <instancedBufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </planeGeometry>
    </instancedMesh>
  );
}
