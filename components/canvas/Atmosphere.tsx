"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";
import { frameSample, sampleKeyframes } from "@/lib/keyframes";

/** Dirección del sol del amanecer: bajo en el horizonte, detrás de los volcanes. */
export const SUN_POSITION = new THREE.Vector3(-260, 70, -700);
const WHITE = new THREE.Color("#ffffff");

/**
 * Calcula la muestra de keyframes del frame (frameSample) y aplica niebla,
 * fondo y luces. Debe montarse antes que las demás piezas que leen frameSample.
 */
export default function Atmosphere() {
  const scene = useThree((s) => s.scene);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);

  useEffect(() => {
    const fog = new THREE.FogExp2("#000000", 0.004);
    const bg = new THREE.Color();
    scene.fog = fog;
    scene.background = bg;
    return () => {
      scene.fog = null;
      scene.background = null;
    };
  }, [scene]);

  useFrame(() => {
    const s = sampleKeyframes(scrollStore.progress, frameSample);
    const fog = scene.fog as THREE.FogExp2 | null;
    if (fog) {
      fog.color.copy(s.fog);
      fog.density = s.fogDensity;
    }
    (scene.background as THREE.Color | null)?.copy(s.bg);
    if (sun.current) {
      sun.current.intensity = s.sun;
      sun.current.color.copy(s.sunColor);
    }
    if (hemi.current) {
      hemi.current.color.copy(s.bg).lerp(WHITE, 0.3);
      hemi.current.intensity = 0.35 + s.sun * 0.1;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#8ea2c8", "#07080c", 0.4]} />
      <directionalLight ref={sun} position={SUN_POSITION} color="#ffb25e" intensity={1.5} />
      {/* Luz fría de relleno ("luna") desde el frente. */}
      <directionalLight position={[120, 160, 300]} color="#6f86b8" intensity={0.35} />
    </>
  );
}
