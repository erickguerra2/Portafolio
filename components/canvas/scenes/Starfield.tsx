"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { frameSample } from "@/lib/keyframes";
import { mulberry32 } from "../shaders/clouds";

type Props = { count?: number };

/** Cúpula de estrellas que acompaña a la cámara; su opacidad depende de la altitud. */
export default function Starfield({ count = 5000 }: Props) {
  const points = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const rand = mulberry32(99);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      const R = 1400;
      pos[i * 3] = r * Math.cos(th) * R;
      pos[i * 3 + 1] = u * R;
      pos[i * 3 + 2] = r * Math.sin(th) * R;
      // Ligera variación de temperatura de color.
      c.setHSL(0.58 + (rand() - 0.5) * 0.15, 0.35, 0.65 + rand() * 0.35);
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({
      size: 1.6,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      fog: false,
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame(({ camera }) => {
    material.opacity = frameSample.stars;
    if (points.current) {
      points.current.visible = frameSample.stars > 0.01;
      points.current.position.copy(camera.position);
    }
  });

  return <points ref={points} geometry={geometry} material={material} renderOrder={-2} frustumCulled={false} />;
}
