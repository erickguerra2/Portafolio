"use client";

import dynamic from "next/dynamic";

/** El canvas depende de WebGL/window: se carga solo en el navegador. */
const Experience = dynamic(() => import("./canvas/Experience"), { ssr: false });

export default function ClientExperience() {
  return <Experience />;
}
