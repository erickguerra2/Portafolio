"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { frameSample, positionCurve, targetCurve } from "@/lib/keyframes";

/**
 * Mueve la cámara a lo largo de las curvas de keyframes según el progreso del
 * scroll (frameSample.curveT), con amortiguación y un parallax leve con el mouse.
 */
export default function CameraRig() {
  const camera = useThree((s) => s.camera);
  const pos = useRef(new THREE.Vector3());
  const target = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3());
  const pointer = useRef({ x: 0, y: 0 });
  const initialized = useRef(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const t = frameSample.curveT;
    positionCurve.getPoint(t, pos.current);
    targetCurve.getPoint(t, target.current);

    // Parallax sutil (proporcional a la escala de la escena).
    pos.current.x += pointer.current.x * 3;
    pos.current.y -= pointer.current.y * 1.5;

    if (!initialized.current) {
      camera.position.copy(pos.current);
      lookAt.current.copy(target.current);
      initialized.current = true;
    }

    const dt = Math.min(delta, 0.1);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pos.current.x, 3.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pos.current.y, 3.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pos.current.z, 3.5, dt);
    lookAt.current.x = THREE.MathUtils.damp(lookAt.current.x, target.current.x, 3, dt);
    lookAt.current.y = THREE.MathUtils.damp(lookAt.current.y, target.current.y, 3, dt);
    lookAt.current.z = THREE.MathUtils.damp(lookAt.current.z, target.current.z, 3, dt);
    camera.lookAt(lookAt.current);
  });

  return null;
}
