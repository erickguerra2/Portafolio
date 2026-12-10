"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { scrollStore } from "@/lib/scrollStore";
import Atmosphere from "./Atmosphere";
import CameraRig from "./CameraRig";
import Effects from "./Effects";
import MountainScene from "./scenes/MountainScene";
import Clouds from "./scenes/Clouds";
import Starfield from "./scenes/Starfield";
import GlobeScene from "./scenes/GlobeScene";
import WarpTunnel from "./scenes/WarpTunnel";
import OceanScene from "./scenes/OceanScene";
import HomeworldScene from "./scenes/HomeworldScene";

/** Muestra su contenido solo mientras el progreso está dentro de [from, to]. */
function Stage({ from, to, children }: { from: number; to: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current) {
      const p = scrollStore.progress;
      ref.current.visible = p >= from && p <= to;
    }
  });
  return <group ref={ref}>{children}</group>;
}

/** Canvas 3D fijo detrás del contenido scrolleable. */
export default function Experience() {
  const [dpr, setDpr] = useState(1.5);
  const [lowPower, setLowPower] = useState(false);

  return (
    <div className="fixed inset-0 -z-10" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ fov: 50, near: 0.5, far: 3000, position: [0, 16, 70] }}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor
          onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))}
          onDecline={() => {
            setDpr(1);
            setLowPower(true);
          }}
        />
        <AdaptiveDpr pixelated={false} />

        {/* Atmosphere primero: calcula la muestra de keyframes que leen los demás. */}
        <Atmosphere />
        <CameraRig />
        <Starfield count={lowPower ? 2500 : 5000} />

        <Stage from={0} to={0.3}>
          <MountainScene segments={lowPower ? 160 : 256} />
          <Clouds count={lowPower ? 40 : 70} />
        </Stage>

        <GlobeScene samples={lowPower ? 28000 : 45000} />
        <WarpTunnel count={lowPower ? 500 : 900} />

        <Stage from={0.53} to={0.88}>
          <OceanScene segments={lowPower ? 150 : 256} />
        </Stage>

        <Stage from={0.84} to={1}>
          <HomeworldScene plants={lowPower ? 220 : 420} sparkles={lowPower ? 120 : 260} lowPower={lowPower} />
        </Stage>

        {!lowPower && <Effects />}
      </Canvas>
    </div>
  );
}
