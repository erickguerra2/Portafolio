"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";

/**
 * Escena de prueba de la Fase 1: valida que el progreso del scroll llega al
 * render loop. El color de fondo y la rotación del objeto dependen del progreso.
 * Se reemplaza por las escenas reales en las fases 2 y 3.
 */
const ACT_COLORS = ["#0b0f1a", "#05070d", "#000000", "#2a2d3e", "#1d3b2a"].map(
  (c) => new THREE.Color(c),
);

export default function TestRig() {
  const mesh = useRef<THREE.Mesh>(null);
  const bg = useRef(new THREE.Color(ACT_COLORS[0]));

  useFrame((state, delta) => {
    const { progress, act, actProgress } = scrollStore;
    const next = ACT_COLORS[Math.min(act + 1, ACT_COLORS.length - 1)];
    bg.current.copy(ACT_COLORS[act]).lerp(next, actProgress);
    state.scene.background = bg.current;

    if (mesh.current) {
      mesh.current.rotation.x = progress * Math.PI * 4;
      mesh.current.rotation.y += delta * 0.2;
    }
    state.camera.position.z = THREE.MathUtils.damp(
      state.camera.position.z,
      6 - progress * 2,
      4,
      delta,
    );
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[3, 4, 5]} intensity={2} color="#f2c879" />
      <mesh ref={mesh}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.8} roughness={0.25} flatShading />
      </mesh>
    </>
  );
}
