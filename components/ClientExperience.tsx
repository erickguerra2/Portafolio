"use client";

import { useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

/** El canvas depende de WebGL/window: se carga solo en el navegador. */
const Experience = dynamic(() => import("./canvas/Experience"), { ssr: false });

let webglSupport: boolean | null = null;
function hasWebGL() {
  if (webglSupport === null) {
    try {
      const canvas = document.createElement("canvas");
      webglSupport = !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
const subscribe = () => () => {};

export default function ClientExperience() {
  const webgl = useSyncExternalStore(subscribe, hasWebGL, () => true);

  if (!webgl) {
    // Respaldo sin WebGL: un cielo estático que va de la noche al espacio.
    return (
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_10%,#1b2440_0%,transparent_55%),radial-gradient(ellipse_at_80%_90%,#2a1f3a_0%,transparent_50%),linear-gradient(180deg,#05070d,#0b1020_60%,#05070d)]"
      />
    );
  }
  return <Experience />;
}
