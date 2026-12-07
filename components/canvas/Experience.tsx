"use client";

import { Canvas } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { useState } from "react";
import TestRig from "./TestRig";

/** Canvas 3D fijo detrás del contenido scrolleable. */
export default function Experience() {
  const [dpr, setDpr] = useState(1.5);

  return (
    <div className="fixed inset-0 -z-10" aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ fov: 45, near: 0.1, far: 2000, position: [0, 0, 6] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <PerformanceMonitor
          onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))}
          onDecline={() => setDpr(1)}
        />
        <AdaptiveDpr pixelated={false} />
        <TestRig />
      </Canvas>
    </div>
  );
}
