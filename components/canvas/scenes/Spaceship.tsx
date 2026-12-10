"use client";

import { forwardRef, useMemo } from "react";
import * as THREE from "three";

/**
 * Nave procedural (primitivas): fuselaje afilado, alas en flecha, cabina y dos
 * motores con brillo para el bloom. Apunta hacia -z. Largo ≈ 14 unidades.
 */
const Spaceship = forwardRef<THREE.Group>(function Spaceship(_, ref) {
  const hull = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#8b909c", metalness: 0.85, roughness: 0.32 }),
    [],
  );
  const dark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#2a2e38", metalness: 0.7, roughness: 0.45, side: THREE.DoubleSide }),
    [],
  );
  const glass = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#0d1422", metalness: 1, roughness: 0.08, emissive: "#1d3355" }),
    [],
  );
  const engine = useMemo(() => new THREE.MeshBasicMaterial({ color: "#9fd0ff", toneMapped: false }), []);

  const wing = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(7, 3.8);
    shape.lineTo(7, 5.2);
    shape.lineTo(0, 3.2);
    shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  return (
    <group ref={ref}>
      {/* Fuselaje */}
      <mesh material={hull} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.5]}>
        <coneGeometry args={[1.2, 9, 8]} />
      </mesh>
      <mesh material={hull} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 4]}>
        <cylinderGeometry args={[1.2, 1.5, 3, 8]} />
      </mesh>
      {/* Cabina */}
      <mesh material={glass} position={[0, 0.85, -1.2]} scale={[0.75, 0.5, 1.9]}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      {/* Alas */}
      <mesh geometry={wing} material={dark} position={[0.9, -0.2, -1]} />
      <mesh geometry={wing} material={dark} position={[-0.9, -0.2, -1]} scale={[-1, 1, 1]} />
      {/* Aleta dorsal */}
      <mesh material={dark} position={[0, 1.4, 4]} rotation={[0.5, 0, 0]}>
        <boxGeometry args={[0.18, 2.4, 1.6]} />
      </mesh>
      {/* Motores */}
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, -0.2, 4.4]}>
          <mesh material={dark} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.55, 0.65, 3, 10]} />
          </mesh>
          <mesh material={engine} position={[0, 0, 1.55]}>
            <circleGeometry args={[0.5, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
});

export default Spaceship;
